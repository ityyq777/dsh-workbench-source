/**
 * 宿主「事件队列」页的回归（不启动 DSH）：
 * 1. wb.eventOverview / eventList / eventDeliveryList / eventSubscriptionList 能读到真实队列数据；
 * 2. wb.eventReplay 把死信投递退回队列并立刻派发成功；
 * 3. wb.eventCleanup 只删已终结且早于保留天数的事件；
 * 4. 页面组件能在 SSR 下渲染（不白屏、不把对象当组件）。
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const require = createRequire(import.meta.url);
const home = mkdtempSync(join(tmpdir(), "wb-queue-page-"));
process.env.WB_HOME = home;
// 就绪窗口压到几百毫秒：既能真实跑一次「系统就绪」广播，又不会拖慢本测试。
process.env.WB_HOST_READY_QUIET_MS = "300";
process.env.WB_HOST_READY_FALLBACK_MS = "1200";
const cleanups = [];
let host = null;

const fakeCtx = {
  webServer: { register: () => () => {} },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => () => {} },
  agents: { get: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, message, timeoutMs) {
  const deadline = Date.now() + (timeoutMs || 3000);
  for (;;) {
    const hit = await fn();
    if (hit) return hit;
    if (Date.now() > deadline) throw new Error("等待超时：" + message);
    await sleep(20);
  }
}

let failed = false;
try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  if (!host) throw new Error("workbench service not provided");

  let probeApi = null;
  // 运行时订阅集合：测试中途改这个数组，验证下一条事件立即按新集合投递。
  let probeSubs = ["probe.tick"];
  host.registerDomain({
    id: "wb-addon-queue-probe",
    title: "队列探针",
    version: "0.0.0-test",
    tables: [],
    views: [],
    events: {
      // probe.tick 既是自己发的节拍，也订阅别人的同类事件：两种身份可以同时存在。
      publishes: [
        { type: "probe.ping", description: "探针自己发的节拍" },
        { type: "probe.tick", description: "探针发出的节拍" },
        { type: "probe.orphan", description: "没有订阅方的事件" },
      ],
      subscriptionAction: "probe.eventSubscriptions",
    },
    setup(api) {
      probeApi = api;
      // 订阅查询入口：无入参，返回此刻订阅的完整事件类型集合。
      api.action("probe.eventSubscriptions", {
        origins: ["plugin"],
        execute: () => ({ types: probeSubs }),
      });
      // 消费入口统一叫 probe.onEvent：宿主把订阅到的类型都投到这里，插件按 type 分派。
      api.action("probe.onEvent", {
        origins: ["plugin"],
        execute: (args) => ({ ok: true, type: args.type }),
      });
    },
  });

  // 0. 空队列：总览必须把每个状态都给成 0。
  // 曾经这里只返回出现过的状态键，页面读 stats.events.queued 拿到 undefined，
  // 点开「事件队列」整页崩掉（Cannot read properties of undefined (reading 'queued')）。
  const emptyOverview = (await host.invoke("wb.eventOverview", {})).result;
  for (const key of ["queued", "done", "dead"]) {
    assert(emptyOverview.events[key] === 0, "空队列时事件 " + key + " 应为 0，实际 " + JSON.stringify(emptyOverview.events));
  }
  for (const key of ["pending", "running", "done", "dead"]) {
    assert(emptyOverview.deliveries[key] === 0, "空队列时投递 " + key + " 应为 0，实际 " + JSON.stringify(emptyOverview.deliveries));
  }

  // 0.1 系统就绪：宿主在所有域注册完、静默窗口结束后广播一次 host.ready。
  // 一个进程只能有一条；没人订阅，所以直接 done 且不产生投递。
  const readyList = await waitFor(async () => {
    const r = (await host.invoke("wb.eventList", { type: "host.ready" })).result;
    // 广播的收件人要等 drain 展开：等它从 queued 收尾成 done 再断言。
    return r.total >= 1 && r.items[0].status !== "queued" ? r : null;
  }, "宿主应在静默窗口后广播 host.ready");
  assert(readyList.total === 1, "host.ready 只能有一条，实际 " + readyList.total);
  const readyRow = readyList.items[0];
  assert(readyRow.source === "host", "host.ready 的推送方应为 host");
  assert(readyRow.mode === "broadcast", "host.ready 的投递方式应为 broadcast");
  assert(readyRow.status === "done", "无人订阅的 host.ready 应直接 done");
  const readyPayload = JSON.parse(readyRow.payload);
  assert(Array.isArray(readyPayload.domains) && readyPayload.domains.includes("wb-addon-queue-probe"), "载荷应列出已注册域");
  assert(typeof readyPayload.version === "string" && readyPayload.version.length > 0, "载荷应带宿主版本");
  assert(typeof readyPayload.at === "number", "载荷应带发出时间");

  // 1. 推两条：一条被消费，一条无订阅者直接 done。
  probeApi.events.push("probe.tick", { n: 1 });
  probeApi.events.push("probe.orphan", { n: 2 });
  await waitFor(async () => {
    const r = (await host.invoke("wb.eventOverview", {})).result;
    return (r.events.done || 0) >= 3 && (r.deliveries.done || 0) >= 1;
  }, "事件与投递应落库");

  const overview = (await host.invoke("wb.eventOverview", {})).result;
  assert(overview.events.done === 3, "host.ready + 两条探针事件都应为 done，实际 " + JSON.stringify(overview.events));
  assert(overview.deliveries.done === 1, "只有订阅者那条产生投递");
  assert("subscriptions" in overview === false, "总览不应再有登记表口径的 subscriptions");
  assert(overview.queryDomains === 1, "应统计到 1 个声明了订阅查询入口的域，实际 " + overview.queryDomains);
  assert(overview.probes >= 1, "查询结果应落可对账快照");
  assert(overview.types.some((x) => x.type === "probe.tick"), "类型分布应包含 probe.tick");

  const list = (await host.invoke("wb.eventList", { pageSize: 20 })).result;
  assert(list.total === 3 && list.items.length === 3, "事件列表应有 3 条（含 host.ready）");
  assert(list.items[0].payload.includes("probe") || list.items[0].payload.startsWith("{"), "payload 应为预览串");

  const filtered = (await host.invoke("wb.eventList", { type: "probe.orphan" })).result;
  assert(filtered.total === 1 && filtered.items[0].type === "probe.orphan", "按类型过滤应命中一条");

  const deliveries = (await host.invoke("wb.eventDeliveryList", { status: "done" })).result;
  assert(deliveries.total === 1, "按状态过滤投递应命中一条");
  assert(deliveries.items[0].event_type === "probe.tick", "投递应 join 出事件类型");
  assert(deliveries.items[0].action === "probe.onEvent", "投递应带消费 action");

  const subs = (await host.invoke("wb.eventSubscriptionList", {})).result;
  const queryRow = subs.queries.find((x) => x.domain === "wb-addon-queue-probe");
  assert(queryRow, "订阅对账应列出声明了查询入口的域");
  assert(queryRow.action === "probe.eventSubscriptions", "应展示查询入口");
  assert(queryRow.consumer === "probe.onEvent", "应展示消费入口");
  assert(JSON.stringify(queryRow.types) === JSON.stringify(["probe.tick"]), "应展示最近一次查询结果");
  assert(queryRow.subscribed === true && queryRow.degraded === false, "查询成功应标记为已订阅");
  assert(typeof queryRow.queriedAt === "number" && queryRow.queriedAt > 0, "应展示最近查询时间");
  assert(subs.total === 1 && subs.items.length === 1, "没有查询入口的域不应出现在订阅对账里");

  // 插件授权清单：声明的发布与监听都要露出来，未声明的推送与订阅直接报错。
  const domains = (await host.invoke("wb.eventDomains", {})).result.domains;
  // 宿主卡片固定置顶，和业务插件同一套三行对账口径。
  const hostCard = domains[0];
  assert(hostCard && hostCard.domain === "host" && hostCard.host === true, "插件页签第一条应是宿主卡片");
  const { HOST_EVENT_DECLS } = await import("../../../packages/shell/lib/infra/host-events-decl.js");
  assert(
    JSON.stringify(hostCard.publishes.map((p) => p.type).sort()) === JSON.stringify(HOST_EVENT_DECLS.map((d) => d.type).sort()),
    "宿主卡片的发布清单应与 HOST_EVENT_DECLS 完全一致",
  );
  for (const decl of HOST_EVENT_DECLS) {
    const hit = hostCard.publishes.find((p) => p.type === decl.type);
    assert(hit && hit.sent >= 1, "清单里的类型至少真发过一次：" + decl.type);
    assert(hit.mode === "broadcast", "host.ready 应标记为广播");
  }
  assert(hostCard.receives.length === 0 && hostCard.listens.length === 0, "宿主不收定向事件、也不监听业务事件");
  assert(hostCard.title === "宿主", "宿主卡片标题应为宿主");
  const probe = domains.find((d) => d.domain === "wb-addon-queue-probe");
  assert(probe, "插件清单应包含探针域");
  assert(probe.publishes.some((p) => p.type === "probe.ping"), "应列出声明的发布事件");
  assert(probe.query && probe.query.action === "probe.eventSubscriptions", "对账应带查询入口与最近结果");
  assert(JSON.stringify(probe.query.types) === JSON.stringify(["probe.tick"]), "对账应带最近一次查询集合");
  assert(probe.listens.some((l) => l.type === "probe.tick" && l.registered && l.actions.includes("probe.eventSubscriptions")), "应列出运行时订阅与查询入口");
  assert(probe.subscriptions.some((x) => x.action === "probe.eventSubscriptions"), "订阅应指向查询入口，而不是登记表 action");
  let deniedPush = null;
  try {
    probeApi.events.push("probe.undeclared", {});
  } catch (e) {
    deniedPush = e;
  }
  assert(deniedPush && String(deniedPush.message).includes("未声明"), "未声明的事件不许发布");
  // api.events.subscribe 已整体移除：老调用点必须迁移到 subscriptionAction。
  assert(typeof probeApi.events.subscribe === "undefined", "setup api 不应再暴露 events.subscribe");
  // 声明静态 subscriptions 视为非法，注册阶段直接报错。
  let legacyError = null;
  try {
    host.registerDomain({
      id: "wb-addon-legacy-probe",
      title: "旧订阅探针",
      version: "0.0.0-test",
      tables: [],
      views: [],
      events: { subscriptions: [{ type: "probe.tick" }] },
      setup() {},
    });
  } catch (e) {
    legacyError = e;
  }
  assert(legacyError && String(legacyError.message).includes("subscriptions 已移除"), "静态订阅声明应被拒绝");

  // 运行时改订阅：不需要重启或重新登记，下一条事件立即按新集合投递。
  probeSubs = [];
  probeApi.events.push("probe.tick", { n: 9 });
  await sleep(120);
  const afterChange = (await host.invoke("wb.eventList", { type: "probe.tick" })).result;
  const changedEvent = afterChange.items.find((x) => x.payload.includes('\"n\":9'));
  assert(changedEvent && changedEvent.status === "done", "改订阅后的事件应完成收尾（无收件人即 done）");
  const changedDeliveries = (await host.invoke("wb.eventDeliveryList", { domain: "wb-addon-queue-probe" })).result;
  assert(
    changedDeliveries.items.every((x) => x.event_id !== changedEvent.id),
    "退订后不应再为该域生成投递",
  );
  probeSubs = ["probe.tick"];

  // 2. 造一条死信投递，重投后应立刻派发成功。
  const db = new DatabaseSync(join(home, "workbench.db"));
  const now = Date.now();
  const eventId = "replay-event";
  const deliveryId = "replay-delivery";
  db.prepare("INSERT INTO host_event (id, type, source, payload, status, created_at) VALUES (?,?,?,?,?,?)").run(
    eventId, "probe.tick", "host", JSON.stringify({ n: 3 }), "dead", now,
  );
  db.prepare(
    "INSERT INTO host_event_delivery (id, event_id, domain, action, status, attempts, next_at, last_error, updated_at) VALUES (?,?,?,?,?,?,?,?,?)",
  ).run(deliveryId, eventId, "wb-addon-queue-probe", "probe.onEvent", "dead", 5, now, "模拟失败", now);
  db.close();

  const replay = (await host.invoke("wb.eventReplay", { deliveryId })).result;
  assert(replay.ok && replay.deliveryId === deliveryId, "重投应返回投递 id");
  await waitFor(async () => {
    const r = (await host.invoke("wb.eventDeliveryList", { domain: "wb-addon-queue-probe" })).result;
    const row = r.items.find((x) => x.id === deliveryId);
    return row && row.status === "done" && row.attempts === 1;
  }, "重投后应派发成功且尝试次数为 1");

  const replayAgain = await host.invoke("wb.eventReplay", { deliveryId }).catch((e) => e);
  assert(replayAgain instanceof Error || (replayAgain && replayAgain.error), "已成功的投递不允许再重投");

  // 3. 清理：30 天前的终态事件会被删，最近的不动。
  const db2 = new DatabaseSync(join(home, "workbench.db"));
  db2.prepare("INSERT INTO host_event (id, type, source, payload, status, created_at) VALUES (?,?,?,?,?,?)").run(
    "old-event", "probe.tick", "host", "{}", "done", now - 30 * 24 * 3600 * 1000,
  );
  db2.prepare(
    "INSERT INTO host_event_delivery (id, event_id, domain, action, status, attempts, next_at, last_error, updated_at) VALUES (?,?,?,?,?,?,?,?,?)",
  ).run("old-delivery", "old-event", "wb-addon-queue-probe", "probe.onEvent", "done", 1, now, "", now);
  db2.close();

  const cleaned = (await host.invoke("wb.eventCleanup", { olderThanDays: 7 })).result;
  assert(cleaned.deleted >= 1, "应至少清理 1 条旧事件");
  const afterClean = (await host.invoke("wb.eventList", { pageSize: 50 })).result;
  assert(!afterClean.items.some((x) => x.id === "old-event"), "旧事件应已删除");
  assert(afterClean.items.some((x) => x.id === "replay-event"), "最近的事件应保留");
  const orphanDelivery = (await host.invoke("wb.eventOverview", {})).result;
  assert(orphanDelivery.events.done >= 2, "清理后最近事件仍在");

  // 3b. 列表只给 200 字预览；完整载荷必须走 wb.eventGet（事件页载荷浮层依赖它）。
  const bigPayload = JSON.stringify({ domains: Array.from({ length: 40 }, (_, i) => "wb-addon-probe-" + i), note: "x".repeat(120) });
  const db3 = new DatabaseSync(join(home, "workbench.db"));
  db3.prepare("INSERT INTO host_event (id, type, source, payload, status, created_at) VALUES (?,?,?,?,?,?)").run(
    "big-event", "host.ready", "host", bigPayload, "done", now,
  );
  db3.close();
  const listed = (await host.invoke("wb.eventList", { pageSize: 50 })).result;
  const bigRow = listed.items.find((x) => x.id === "big-event");
  assert(bigRow && bigRow.payloadTruncated === true, "长载荷应标记 payloadTruncated");
  assert(bigRow.payload.endsWith("…") && bigRow.payload.length === 201, "列表载荷应截到 200 字加省略号");
  const full = (await host.invoke("wb.eventGet", { id: "big-event" })).result;
  assert(full.payload === bigPayload, "wb.eventGet 必须返回完整载荷");
  assert(JSON.parse(full.payload).domains.length === 40, "完整载荷应仍是合法 JSON");
  assert(full.type === "host.ready" && full.source === "host", "wb.eventGet 应带类型与来源");
  const missingEvent = await host.invoke("wb.eventGet", { id: "nope" }).catch((e) => e);
  assert(String((missingEvent && missingEvent.message) || missingEvent).includes("找不到事件"), "不存在的事件应报错");

  // 4. 页面能在 SSR 下渲染：全部请求挂着也应出骨架，不崩。
  globalThis.document = { head: { appendChild() {} }, getElementById: () => null, createElement: () => ({ setAttribute() {} }) };
  globalThis.window = globalThis;
  const React = (await import("react")).default;
  const { renderToString } = await import("react-dom/server");
  const { queuePage } = await import("../../../packages/shell/client/pages/queue/event-queue-page.cjs");
  const jsxRuntime = await import("react/jsx-runtime");
  const apiStub = { post: () => new Promise(() => {}) };
  let html = "";
  try {
    html = renderToString(
      React.createElement(function Wrapper() {
        return queuePage({
          jsx: { jsx: jsxRuntime.jsx, jsxs: jsxRuntime.jsxs },
          React,
          api: apiStub,
          lang: "zh",
          t: (k) => k,
          head: (title) => React.createElement("h2", null, title),
        });
      }),
    );
  } catch (e) {
    throw new Error("页面渲染崩溃：" + String((e && e.stack) || e));
  }
  assert(html.includes("wbq-stats"), "应渲染统计条，实际：" + html.slice(0, 200));
  assert(html.includes("wbq-tabs"), "应渲染页签");
  assert(!html.includes("React error"), "不应出现 React 报错");

  // 5. 宿主 action 路由回的是 { ok, result }，页面必须取 result 再用；
  //    直接把整包当数据用，空/非空都会显示成空表（曾经的「队列还是空的」）。
  const { readResult } = await import("../../../packages/shell/client/pages/queue/event-queue-page.cjs");
  assert(
    JSON.stringify(readResult({ ok: true, result: { events: { done: 7 } } })) === JSON.stringify({ events: { done: 7 } }),
    "readResult 应取出 result",
  );
  assert(readResult({ events: { done: 1 } }).events.done === 1, "没有 result 包络时原样返回");
  let badEnvelope = null;
  try {
    readResult({ ok: false, error: "业务插件未注册该 action：wb.eventOverview" });
  } catch (e) {
    badEnvelope = e;
  }
  assert(badEnvelope && String(badEnvelope.message).includes("未注册"), "ok:false 应抛错而不是当数据用");

  const queuePageSrc = readFileSync(new URL("../../../packages/shell/client/pages/queue/event-queue-page.cjs", import.meta.url), "utf8");
  assert(/\.then\(readResult\)/.test(queuePageSrc), "队列页的请求必须经 readResult 解包");

  // 路由必须渲染组件外壳而不是直接调用页面函数，否则页面 hooks 会挂到
  // WorkbenchPage 的 hook 链上，切路由时 React 抛 #310（曾经的线上白屏）。
  const clientSrc = [
    readFileSync(new URL("../../../packages/shell/client/client.src.cjs", import.meta.url), "utf8"),
    readFileSync(new URL("../../../packages/shell/client/pages/workbench/page.cjs", import.meta.url), "utf8"),
  ].join("\n");
  assert(clientSrc.includes("QueueHost"), "队列路由必须挂在 QueueHost 组件外壳上，由它按屏宽裁决变体壳");
  assert(!/return QueuePage\.queuePage\(/.test(clientSrc), "队列路由不得直接调用 queuePage()");
  // 设置页第三波起不再固定渲染宽档 ConfigView，而是交给宿主变体裁决：
  // 挂载 PageHost 并声明 pageId: "config"，由它按屏宽选宽档双栏或窄档折叠目录。
  // 这里按挂载调用的实参形状断言（h 是 react.createElement 的别名，与 jsx.jsx 等价），
  // 而不是断言某个具体宽档组件名——组件从哪来是 PageHost 的裁决结果，不是路由的职责。
  const hostMounts = [...clientSrc.matchAll(/(?:\bjsx\.jsx|\bh)\(\s*HostVariants\.PageHost\s*,\s*\{([\s\S]*?)\}\);/g)]
    .map((m) => m[1]);
  assert(
    hostMounts.some((args) => /pageId:\s*"config"/.test(args)),
    "配置路由必须用 HostVariants.PageHost 挂载并传 pageId: \"config\"",
  );
  assert(!clientSrc.includes("HostPages.ConfigView"), "配置路由不得再写死宽档 ConfigView");
  assert(!/return HostPages\.configPage\(/.test(clientSrc), "配置路由不得直接调用 configPage()");

  // 6. 载荷详情浮层：格式化口径、截断与「复用共享外壳」的约束。
  const payloadMod = require("../../../packages/shell/client/pages/queue/event-payload-overlay.cjs");
  const pretty = payloadMod.formatPayload('{"domains":["wb-addon-mail","wb-addon-tasks"],"n":2}');
  assert(pretty.valid, "合法 JSON 应判为有效");
  assert(pretty.text.includes("\n  \"domains\""), "JSON 必须按 2 空格缩进，实际：" + pretty.text);
  assert(pretty.parsed && pretty.parsed.n === 2, "应保留解析后的对象供共享 Json 渲染");
  const broken = payloadMod.formatPayload("{not json");
  assert(!broken.valid, "非法 JSON 应标注无效");
  assert(broken.text === "{not json", "非法 JSON 必须原样展示，不能清空");
  assert(payloadMod.formatPayload("42").text === "42", "标量载荷不加引号");
  assert(payloadMod.formatPayload(null).text === "null", "空载荷给 null");
  const big = payloadMod.clip("x".repeat(120 * 1024));
  assert(big.clipped && big.text.length === 100 * 1024, "超 100KB 应截断到 100KB");

  const overlaySrc = readFileSync(new URL("../../../packages/shell/client/pages/queue/event-payload-overlay.cjs", import.meta.url), "utf8");
  assert(/require\("(?:\.\.\/)+addons\/lib\/overlay\.cjs"\)/.test(overlaySrc), "浮层外壳必须复用共享 overlay.cjs");
  assert(/createCommon\("wbq"\)/.test(overlaySrc) && /\.Json/.test(overlaySrc), "JSON 正文必须复用共享 Json 渲染");
  assert(/navigator\.clipboard/.test(overlaySrc) && /execCommand\("copy"\)/.test(overlaySrc), "复制要有剪贴板 API 与降级路径");
  assert(/payloadState/.test(queuePageSrc) && /setPayload\(r\)/.test(queuePageSrc), "载荷格应可点开浮层");
  assert(/wb\.eventGet/.test(queuePageSrc), "截断的载荷必须再取一次完整原文");
  assert(/payloadTruncated/.test(overlaySrc) && /queue_payload_loading/.test(overlaySrc), "浮层应处理截断预览与加载态");
  assert(/wbq-payload-btn/.test(queuePageSrc), "载荷格必须渲染成按钮以便键盘触发");
  assert(/PayloadOverlay/.test(queuePageSrc) && /setPayload\(null\)/.test(queuePageSrc), "浮层关闭后应清空选中项");

  // 真实渲染一遍浮层：长 JSON 要出现在 <pre> 里，非法载荷要带「不是合法 JSON」的文案位。
  const { PayloadOverlay } = payloadMod;
  const overlayHtml = renderToString(
    React.createElement(PayloadOverlay, {
      React,
      jsx: { jsx: jsxRuntime.jsx, jsxs: jsxRuntime.jsxs },
      t: (k) => k,
      entry: { type: "host.ready", source: "host", created_at: Date.now(), payload: '{"domains":["wb-addon-mail"]}' },
      onClose: () => {},
    }),
  );
  assert(overlayHtml.includes("wbq-pdialog") && overlayHtml.includes("role=\"dialog\""), "浮层应渲染出对话框外壳");
  assert(overlayHtml.includes("host.ready"), "头部应显示事件类型");
  assert(overlayHtml.includes("wb-addon-mail") && overlayHtml.includes("wbq-json"), "正文应显示格式化 JSON");
  assert(overlayHtml.includes("queue_payload_copy") && overlayHtml.includes("queue_payload_close"), "底部应有复制与关闭");
  const loadingHtml = renderToString(
    React.createElement(PayloadOverlay, {
      React,
      jsx: { jsx: jsxRuntime.jsx, jsxs: jsxRuntime.jsxs },
      t: (k) => k,
      entry: { id: "big-event", type: "host.ready", source: "host", payload: '{"domains":["wb-', payloadTruncated: true },
      load: () => Promise.resolve('{"domains":["wb-addon-mail"]}'),
      onClose: () => {},
    }),
  );
  assert(loadingHtml.includes("queue_payload_loading") && !loadingHtml.includes("queue_payload_not_json"), "截断预览不能报「不是合法 JSON」，应先显示读取中");
  const warnHtml = renderToString(
    React.createElement(PayloadOverlay, {
      React,
      jsx: { jsx: jsxRuntime.jsx, jsxs: jsxRuntime.jsxs },
      t: (k) => k,
      entry: { type: "probe.raw", source: "wb-addon-probe", payload: "{oops" },
      onClose: () => {},
    }),
  );
  assert(warnHtml.includes("queue_payload_not_json"), "非法载荷应显示「不是合法 JSON」提示");

  console.log("EVENT QUEUE PAGE TEST PASS");
} catch (error) {
  failed = true;
  console.error("EVENT QUEUE PAGE TEST FAIL: " + String((error && error.stack) || error));
} finally {
  for (const fn of cleanups.reverse()) {
    try { fn(); } catch { /* 收尾失败不影响结论 */ }
  }
  try { rmSync(home, { recursive: true, force: true }); } catch { /* 临时目录清不掉也不影响结论 */ }
}
process.exit(failed ? 1 : 0);
