import { test } from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";

const { ensureSchema } = await import("../lib/db/db.js");
const { createConnector } = await import("../lib/domain/connector.js");
const { exportConnectorData, importConnectorData } = await import("../lib/infra/backup.js");

const calls = [];
const secrets = new Map([["sec1", "tok-123"]]);

const host = {
  async call(action, args) {
    calls.push({ action, args });
    if (action === "vault.secretList") return { result: { items: [...secrets.keys()].map((id) => ({ id, name: "token" })) } };
    if (action === "vault.lease") return { result: { secret: secrets.get(args.id) || "" } };
    if (action === "message.send") return { result: { ok: true, id: "m1" } };
    return { result: { ok: true } };
  },
};

function make() {
  const db = new DatabaseSync(":memory:");
  ensureSchema(db);
  const c = createConnector({ db, host });
  return { db, c };
}

test("RSS 来源抓取、去重与投递", async () => {
  const { db, c } = make();
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    async text() {
      return `<?xml version="1.0"?><rss><channel><item><title>Hello &amp; world</title><link>https://e.test/1</link><description><![CDATA[<p>Body</p>]]></description><pubDate>Wed, 12 Nov 2025 10:00:00 GMT</pubDate><guid>g1</guid></item></channel></rss>`;
    },
  });
  const { id } = c.sourceCreate({ name: "feed", driver: "rss", config: { url: "https://e.test/feed.xml", limit: 10 }, scheduleSec: 900, sink: "message" });
  const r = await c.sourceRun({ id });
  assert.equal(r.fetched, 1);
  assert.equal(r.inserted, 1);
  const items = c.listItems({}).items;
  assert.equal(items.length, 1);
  assert.equal(items[0].title, "Hello & world");
  assert.ok(calls.some((x) => x.action === "message.send" && x.args.dedupeKey.includes(id)));
  const again = await c.sourceRun({ id });
  assert.equal(again.skipped, 1);
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM connector_item").get().n, 1);
  assert.equal(c.listSources({}).items[0].state.deliveryEnabled, true);
});

test("来源与运行变化广播 connector.changed，负载不泄漏配置和凭据", async () => {
  const db = new DatabaseSync(":memory:");
  ensureSchema(db);
  const events = [];
  const c = createConnector({ db, host, emit: (event, data) => events.push({ event, data }) });
  globalThis.fetch = async () => ({
    ok: true,
    status: 200,
    async text() {
      return `<?xml version="1.0"?><rss><channel><item><title>Event</title><guid>ev-1</guid></item></channel></rss>`;
    },
  });
  const { id } = c.sourceCreate({ name: "event-feed", driver: "rss", config: { url: "https://e.test/event.xml" }, scheduleSec: 900, secretId: "sec1" });
  c.sourceUpdate({ id, enabled: false });
  await c.sourceBind({ id, secretId: "sec1" });
  c.sourceDelivery({ id, enabled: false });
  await c.sourceRun({ id, force: true });
  c.sourceDelete({ id });
  const changed = events.filter((x) => x.event === "connector.changed").map((x) => x.data.kind);
  assert.deepEqual(changed, ["source-created", "source-updated", "source-updated", "source-updated", "run-finished", "source-deleted"]);
  const wire = JSON.stringify(events);
  assert.ok(!wire.includes("tok-123") && !wire.includes("sec1"), "事件只带标识与状态，不带凭据引用或明文");
  assert.ok(!wire.includes("https://e.test/event.xml"), "事件不带来源配置");
});

test("Webhook 入站校验 token、去重、投递", async () => {
  const { c } = make();
  const { id } = c.sourceCreate({ name: "hook", driver: "webhook", config: {} });
  await c.sourceBind({ id, secretId: "sec1" });
  const req = {
    headers: { "x-webhook-token": "tok-123" },
    query: { source: id },
    body: Buffer.from(JSON.stringify({ id: "evt-1", title: "Deploy", body: "done", url: "https://e.test/d" })),
  };
  const out = await c.handleInbound(req);
  assert.equal(out.ok, true);
  assert.equal(out.kind, "inserted");
  const items = c.listItems({ sourceId: id }).items;
  assert.equal(items[0].title, "Deploy");
  await assert.rejects(() => c.handleInbound({ ...req, headers: { "x-webhook-token": "bad" } }), /token 无效/);
});

test("导出只含来源定义，重复导入按策略跳过", () => {
  const { db, c } = make();
  c.sourceCreate({ name: "a", driver: "rss", config: { url: "https://a.test/rss" }, scheduleSec: 0 });
  const dump = exportConnectorData({ db });
  assert.equal(dump.sources.length, 1);
  // 游标与凭据引用留在本机，行上根本没有这两列。
  assert.equal(dump.sources[0].cursor, undefined);
  assert.equal(dump.sources[0].secret_id, undefined);
  const imported = importConnectorData({ db }, dump, { policy: "newest" });
  assert.equal(imported.imported, 0);
  assert.equal(imported.skipped, 1);
});

test("HMAC 验签、时间窗、重放与 IP 允许列表", async () => {
  const { createHmac } = await import("node:crypto");
  const { c } = make();
  const { id } = c.sourceCreate({
    name: "hmac-hook",
    driver: "webhook",
    config: { authMode: "hmac", ratePerMin: 0, ipAllowlist: "10.0.0.0/8", trustProxy: true },
  });
  await c.sourceBind({ id, secretId: "sec1" });
  const body = JSON.stringify({ id: "h1", title: "HMAC", body: "ok" });
  const ts = Date.now();
  const sig = createHmac("sha256", "tok-123").update(ts + "." + body).digest("hex");
  const req = {
    headers: { "x-webhook-timestamp": String(ts), "x-webhook-signature": "sha256=" + sig, "x-forwarded-for": "10.1.2.3" },
    query: { source: id },
    remoteAddress: "127.0.0.1",
    body: Buffer.from(body),
  };
  const out = await c.handleInbound(req);
  assert.equal(out.kind, "inserted");
  await assert.rejects(() => c.handleInbound(req), /重放/);
  const bad = { ...req, headers: { ...req.headers, "x-forwarded-for": "192.168.1.1" } };
  await assert.rejects(() => c.handleInbound(bad), /IP/);
  const old = { ...req, headers: { ...req.headers, "x-webhook-timestamp": String(ts - 3600_000), "x-webhook-signature": sig } };
  await assert.rejects(() => c.handleInbound(old), /时间戳/);
});

test("Webhook 限流返回 429", async () => {
  const { c } = make();
  const { id } = c.sourceCreate({ name: "rate-hook", driver: "webhook", config: { ratePerMin: 1 } });
  await c.sourceBind({ id, secretId: "sec1" });
  const req = { headers: { "x-webhook-token": "tok-123" }, query: { source: id }, remoteAddress: "127.0.0.1", body: Buffer.from('{"id":"r1"}') };
  await c.handleInbound(req);
  await assert.rejects(() => c.handleInbound(req), /每分钟/);
});

test("备份能更新已存在的来源，且不覆盖本机游标", () => {
  const { db, c } = make();
  const src = c.sourceCreate({ name: "科技", driver: "rss", config: { url: "https://a.test/feed", limit: 20 }, scheduleSec: 600 });
  db.prepare("UPDATE connector_source_state SET cursor=? WHERE source_id=?").run("c1", src.id);

  const backup = exportConnectorData({ db });
  assert.equal(backup.sources.length, 1);
  // 造一份比本机旧的备份：newest 不该覆盖，overwrite 才覆盖。
  const older = backup.sources.map((s) => ({ ...s, name: "科技（旧）", updated_at: Number(s.updated_at) - 5000 }));

  const newest = importConnectorData({ db }, { sources: older }, { policy: "newest" });
  assert.equal(newest.imported, 0);
  assert.equal(c.sourceGet({ id: src.id }).source.name, "科技");

  const overwrite = importConnectorData({ db }, { sources: older }, { policy: "overwrite" });
  assert.equal(overwrite.imported, 1);
  assert.equal(c.sourceGet({ id: src.id }).source.name, "科技（旧）");
  // cursor 是本机状态，备份里的来源行不碰它。
  assert.equal(db.prepare("SELECT cursor FROM connector_source_state WHERE source_id=?").get(src.id).cursor, "c1");
});
