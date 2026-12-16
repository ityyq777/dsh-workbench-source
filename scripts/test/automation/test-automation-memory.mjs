/**
 * 内置规则内存化的行为测试。
 *
 * 三条不变量：
 * 1) 注册内置规则只写内存，不往 host_automation_rule / host_automation_meta 落内置定义；
 * 2) 用户的启停与参数覆盖是「本机偏好」，重启后仍在（重建引擎再注册一次即可对上）；
 * 3) 老库里的内置规则行会被迁成偏好并删除，用户自建规则零变化。
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const { openDb } = await import("../../../packages/core/lib/index.js");
const {
  createAutomation,
  HOST_AUTOMATIONS,
  HOST_AUTOMATION_DOMAIN,
  HOST_AUTOMATION_MANIFEST,
} = await import("../../../packages/shell/lib/infra/automation/index.js");
const registry = await import("../../../packages/shell/lib/infra/automation/registry.js");

// 归属表：action → 登记它的域，真实环境由宿主 action 注册表提供。
const OWNERS = {
  "mail.messageList": "wb-addon-mail",
  "mail.eventSubscriptions": "wb-addon-mail",
  "audit.prune": "wb-shell",
  "resources.scan": "wb-shell",
};
const actionOwnerOf = (name) => OWNERS[String(name)] || "";

// 清单 action → 它返回的规则清单；重建引擎时同一份还能再拉一次。
const MANIFESTS = {};

const DECL = {
  key: "daily-unread-digest",
  title: "每天 09:00 汇总未读邮件",
  trigger: { kind: "dailyAt", time: "09:00", tz: "Asia/Shanghai" },
  action: { name: "mail.messageList", args: { unread: true, limit: 20 } },
  defaultEnabled: true,
  editableArgs: true,
};

function makeEngine(db, domains = ["wb-addon-mail"]) {
  const calls = [];
  const engine = createAutomation({
    db,
    invoke: async (action, args) => {
      // 清单 action 是对账调用，不计入「规则执行」的调用记录。
      if (Object.prototype.hasOwnProperty.call(MANIFESTS, action)) return { result: MANIFESTS[action] };
      calls.push({ action, args });
      return { result: { ok: true } };
    },
    hasDomain: (id) => domains.indexOf(id) >= 0,
    actionOwnerOf,
  });
  return { engine, calls };
}

/** 登记 mail 域清单指针并立刻拉一次（等价于宿主 setup 落定后的那条拉取）。 */
async function register(engine, decls = [DECL]) {
  MANIFESTS["mail.automationRules"] = { rules: decls };
  engine.registerManifest({
    domainId: "wb-addon-mail",
    domainVersion: "0.6.5",
    manifestAction: "mail.automationRules",
    // caca91ff 起事件订阅改为运行时查询：域声明 subscriptionAction，静态 subscriptions 数组已删除。
    subscriptionAction: "mail.eventSubscriptions",
  });
  const out = await engine.pullManifest("wb-addon-mail");
  // 坏清单要抛出来：整份拒绝是这套契约的行为，不是静默跳过。
  if (!out.ok) throw new Error(out.error);
  return { registered: out.registered || [], paused: out.paused || [] };
}

function countRow(db, sql, params = []) {
  return db.prepare(sql).get(...params).n;
}

test("注册只进内存：规则表与 meta 都不留内置定义", async () => {
  registry.reset();
  const db = openDb(":memory:");
  const { engine } = makeEngine(db);
  const out = await register(engine);
  assert.equal(out.registered.length, 1);
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_rule WHERE origin='plugin'"), 0);
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_meta WHERE key LIKE 'builtin%'"), 0);
  // 规则确实可查、可调度。
  const rule = engine.getRule("auto:wb-addon-mail:daily-unread-digest");
  assert.ok(rule);
  assert.equal(rule.origin, "plugin");
  assert.equal(rule.ownerDomain, "wb-addon-mail");
  assert.equal(rule.enabled, true);
});

test("启停与参数覆盖写成本机偏好，重启后仍生效", async () => {
  registry.reset();
  const db = openDb(":memory:");
  const first = makeEngine(db);
  await register(first.engine);
  const id = "auto:wb-addon-mail:daily-unread-digest";
  await first.engine.updateRule({ id, enabled: false, actionArgs: { unread: true, limit: 5 } });
  const meta = db.prepare("SELECT value FROM host_automation_meta WHERE key=?").get("builtin-overrides:wb-addon-mail");
  assert.ok(meta, "覆盖要写进本机偏好");
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_rule WHERE origin='plugin'"), 0);

  // 模拟进程重启：内存清空，同一个库上重新注册。
  registry.reset();
  const second = makeEngine(db);
  await register(second.engine);
  const rule = second.engine.getRule(id);
  assert.equal(rule.enabled, false, "停用状态重启后保持");
  assert.deepEqual(rule.actionArgs, { unread: true, limit: 5 }, "用户改过的参数重启后保持");
});

test("老库迁移：内置行迁成偏好后删除，用户规则一条不动", async () => {
  registry.reset();
  const db = openDb(":memory:");
  const now = Date.now();
  db.prepare(
    "INSERT INTO host_automation_rule(id,name,enabled,trigger_type,trigger_config,action_name,action_args,next_run_at,created_at,updated_at,origin,owner_domain,rule_key,origin_version) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
  ).run(
    "auto:wb-addon-mail:daily-unread-digest",
    "旧内置规则",
    0,
    "schedule",
    JSON.stringify(DECL.trigger),
    "mail.messageList",
    JSON.stringify({ unread: true, limit: 3 }),
    null,
    now,
    now,
    "plugin",
    "wb-addon-mail",
    "daily-unread-digest",
    "0.6.4",
  );
  db.prepare(
    "INSERT INTO host_automation_rule(id,name,enabled,trigger_type,trigger_config,action_name,action_args,next_run_at,created_at,updated_at) " +
      "VALUES(?,?,?,?,?,?,?,?,?,?)",
  ).run("rule_user", "我的规则", 1, "schedule", '{"kind":"interval","everyMinutes":30}', "mail.messageList", "{}", null, now, now);
  db.prepare("INSERT INTO host_automation_meta(key,value) VALUES(?,?)").run(
    "builtin:wb-addon-mail",
    JSON.stringify({ version: "0.6.4", keys: ["daily-unread-digest"] }),
  );

  // 建引擎即触发迁移。
  const { engine } = makeEngine(db);
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_rule WHERE origin='plugin'"), 0, "旧内置行应被删除");
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_meta WHERE key LIKE 'builtin:%'"), 0);
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_rule WHERE id='rule_user'"), 1, "用户规则不动");

  await register(engine);
  const rule = engine.getRule("auto:wb-addon-mail:daily-unread-digest");
  assert.equal(rule.enabled, false, "老库里停用的内置规则迁移后仍停用");
  assert.deepEqual(rule.actionArgs, { unread: true, limit: 3 }, "老库里的参数覆盖应迁成本机偏好");
});

test("三种触发都能到点执行，运行记录落合成 id", async () => {
  registry.reset();
  const db = openDb(":memory:");
  const { engine, calls } = makeEngine(db);
  await register(engine, [
    { ...DECL, key: "interval-rule", trigger: { kind: "interval", everyMinutes: 30 } },
    { ...DECL, key: "daily-rule" },
    { ...DECL, key: "event-rule", trigger: { kind: "event", event: "mail.messages-synced" } },
  ]);
  // 把两条定时规则的到点时间改到过去，模拟时间推进。
  for (const rule of engine.listRules()) {
    if (rule.triggerType !== "event") registry.patchRuntime(rule.id, { nextRunAt: Date.now() - 1000 });
  }
  await engine.tick();
  assert.equal(countRow(db, "SELECT COUNT(*) AS n FROM host_automation_run"), 2, "两条定时规则都该跑");
  const runIds = db.prepare("SELECT DISTINCT rule_id FROM host_automation_run").all().map((row) => row.rule_id);
  assert.ok(runIds.every((id) => String(id).indexOf("auto:wb-addon-mail:") === 0), "运行记录落在合成 id 上");

  // 事件触发：注册了 event 声明的域收到同名事件时执行。
  engine.onEvent({ domainId: "wb-addon-mail", event: "mail.messages-synced", data: {} });
  assert.ok(calls.length >= 3, "事件触发的内置规则也应执行");
});

test("秒级间隔：everySeconds 30 能算出下次时间，低于 30 秒直接拒绝", async () => {
  registry.reset();
  const db = openDb(":memory:");
  const { engine } = makeEngine(db);
  const before = Date.now();
  await register(engine, [{ ...DECL, key: "fast-fetch", trigger: { kind: "interval", everySeconds: 30 } }]);
  const rule = engine.getRule("auto:wb-addon-mail:fast-fetch");
  assert.ok(rule.nextRunAt >= before + 29000, "下次时间应在 30 秒后");
  assert.ok(rule.nextRunAt <= before + 35000);
  // 通用触发器下限（5 秒）先拦一层。
  await assert.rejects(
    () => register(engine, [{ ...DECL, key: "too-fast", trigger: { kind: "interval", everySeconds: 1 } }]),
    /间隔需为 5–604800 秒/,
  );
  // 内置规则另有 30 秒下限：比引擎心跳更快的间隔永远不会更早执行。
  await assert.rejects(
    () => register(engine, [{ ...DECL, key: "too-fast", trigger: { kind: "interval", everySeconds: 10 } }]),
    /内置规则周期不得快于 30 秒/,
  );
  // 分钟级间隔（最小 1 分钟）高于下限，照常接受。
  await register(engine, [{ ...DECL, key: "every-min", trigger: { kind: "interval", everyMinutes: 1 } }]);
  assert.ok(engine.getRule("auto:wb-addon-mail:every-min"), "每分钟一次的内置规则应可注册");
});

test("云同步面看不到内置规则：自动化表不进任何插件的同步清单", async () => {
  const fs = await import("node:fs");
  // network 已按职责拆到 infra/network/ 子目录，同步清单在 sync-core.ts。
  const syncCoreTs = fs.readFileSync(new URL("../../../packages/shell/src/infra/network/sync-core.ts", import.meta.url), "utf8");
  const indexTs = fs.readFileSync(new URL("../../../packages/shell/src/index.ts", import.meta.url), "utf8");
  // 同步只遍历已注册业务域（插件 DomainDef），宿主的自动化备份伪域不在其中。
  assert.ok(syncCoreTs.indexOf("domains.values()") >= 0, "同步清单只来自己注册的域");
  assert.ok(!/registerDomain\(\s*(function\s+)?automationBackupDomain/.test(indexTs), "备份伪域不得被注册成真实域");
  // 没有任何业务插件的表清单里出现自动化三张表。
  const dir = new URL("../../../packages/addons/", import.meta.url);
  let hits = 0;
  for (const name of fs.readdirSync(dir)) {
    const file = new URL(name + "/lib/index.js", dir);
    if (!fs.existsSync(file)) continue;
    const src = fs.readFileSync(file, "utf8");
    for (const line of src.split("\n")) {
      if (/tables:\s*\[/.test(line) && /automation_/.test(line)) hits += 1;
    }
  }
  assert.equal(hits, 0, "插件不得把自动化表放进自己的同步清单");
});

test("宿主域 wb-shell：清单只认宿主自有 action，且不因不在 domains 里判成「已卸载」", async () => {
  registry.reset();
  const db = openDb(":memory:");
  MANIFESTS[HOST_AUTOMATION_MANIFEST] = { rules: HOST_AUTOMATIONS, version: "test" };
  // 宿主的接线：wb-shell 不进 business domains，只有 hasDomain 认它。
  const engine = createAutomation({
    db,
    invoke: async (action, args) => {
      if (Object.prototype.hasOwnProperty.call(MANIFESTS, action)) return { result: MANIFESTS[action] };
      return { result: { ok: true, action, args } };
    },
    hasDomain: (id) => id === HOST_AUTOMATION_DOMAIN,
    actionOwnerOf,
  });
  engine.registerManifest({
    domainId: HOST_AUTOMATION_DOMAIN,
    domainVersion: "test",
    manifestAction: HOST_AUTOMATION_MANIFEST,
  });
  const out = await engine.pullManifest(HOST_AUTOMATION_DOMAIN);
  assert.equal(out.ok, true, out.error);
  assert.deepEqual(out.registered.sort(), ["auditPrune", "resourcesScan"]);
  // 规则可查、状态是内置规则（不是「插件已卸载」），说明 wb-shell 没被 hasDomain 漏掉。
  const rule = engine.getRule("auto:" + HOST_AUTOMATION_DOMAIN + ":auditPrune");
  assert.ok(rule, "审计清理规则应已注册");
  assert.equal(rule.originState, "active");
  assert.equal(rule.actionName, "audit.prune");
  const listed = engine.listRules().filter((item) => item.ownerDomain === HOST_AUTOMATION_DOMAIN);
  assert.equal(listed.length, 2);
  assert.ok(listed.every((item) => item.originState === "active"));

  // 插件 action 不属宿主域：清单整份拒绝，已生效的定义保持不变。
  MANIFESTS[HOST_AUTOMATION_MANIFEST] = {
    rules: [{ ...HOST_AUTOMATIONS[0], key: "bad", action: { name: "tasks.list", args: {} } }],
  };
  const rejected = await engine.pullManifest(HOST_AUTOMATION_DOMAIN);
  assert.equal(rejected.ok, false);
  assert.match(rejected.error, /只能调用声明方本域 action/);
  assert.equal(engine.getRule("auto:" + HOST_AUTOMATION_DOMAIN + ":auditPrune").originState, "active", "拉取失败保留上一版");
});
