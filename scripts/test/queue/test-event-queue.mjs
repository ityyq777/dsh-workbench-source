/**
 * 宿主事件队列自测：不启动 DSH，直接建临时库 + 注入假的 invoke。
 *
 * 订阅只有一个来源：各域声明的 subscriptionAction。覆盖：发布声明授权、查询型订阅、
 * 运行时改订阅立即生效、每轮每域只问一次、查询抛错/超时按未订阅降级、退订后重试中的投递
 * 标 skipped、成功投递与失败退避/死信、通配集合、定向投递语义、遗留订阅表的移除，
 * 以及宿主「系统就绪」的声明清单与静默/兜底时序。
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { setTimeout as sleep } from "node:timers/promises";

const home = mkdtempSync(join(tmpdir(), "wb-eventqueue-"));
let queue = null;
let conn = null;
let handler = async () => {};
const calls = [];
const logs = [];

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

function mustThrow(fn, messageMatch, label) {
  try {
    fn();
  } catch (error) {
    const text = String(error && error.message ? error.message : error);
    assert(text.includes(messageMatch), label + " 报错文案应包含「" + messageMatch + "」，实际：" + text);
    return;
  }
  throw new Error("断言失败：" + label + " 应该抛错");
}

function row(sql, ...args) {
  return conn.prepare(sql).get(...args);
}

async function waitFor(predicate, label, timeoutMs = 2000) {
  const started = Date.now();
  for (;;) {
    if (predicate()) return;
    if (Date.now() - started > timeoutMs) throw new Error("等待超时：" + label);
    await queue.drain();
    await sleep(5);
  }
}

/** 每个域的「此刻订阅集合」；测试通过改这张表验证运行时生效。 */
const subscriptions = new Map();
/** 查询行为注入：抛错 / 永不返回（验证超时降级）。 */
const queryMode = new Map();
const queryCounts = new Map();

async function main() {
  const { openDb } = await import("../../../packages/core/lib/db.js");
  const { createEventQueue } = await import("../../../packages/shell/lib/infra/event-queue.js");
  conn = openDb(join(home, "workbench.db"));

  // 已安装的域：每个域都有 onEvent；slow 有查询但没消费入口，gone 完全没装。
  const installed = new Set(["wb-addon-tasks", "wb-addon-vault", "wb-addon-mail", "wb-addon-auto", "wb-addon-slow", "wb-addon-bad"]);
  const actionDefs = {
    "tasks.eventSubscriptions": { origins: ["plugin"] },
    "tasks.onEvent": { origins: ["plugin"] },
    "vault.onEvent": { origins: ["plugin"] },
    "mail.eventSubscriptions": { origins: ["plugin"] },
    "mail.onEvent": { origins: ["plugin"] },
    "auto.eventSubscriptions": { origins: ["plugin"] },
    "auto.onEvent": { origins: ["plugin"] },
    "slow.eventSubscriptions": { origins: ["plugin"] },
    "bad.eventSubscriptions": { origins: ["ui"] },
  };
  const domainOfAction = {
    "tasks.eventSubscriptions": "wb-addon-tasks",
    "mail.eventSubscriptions": "wb-addon-mail",
    "auto.eventSubscriptions": "wb-addon-auto",
    "slow.eventSubscriptions": "wb-addon-slow",
    "bad.eventSubscriptions": "wb-addon-bad",
  };

  subscriptions.set("wb-addon-tasks", ["task.created", "task.failed"]);
  subscriptions.set("wb-addon-mail", ["mail.received"]);
  subscriptions.set("wb-addon-auto", []);
  subscriptions.set("wb-addon-slow", ["site.visited"]);
  subscriptions.set("wb-addon-bad", ["task.created"]);

  queue = createEventQueue({
    db: conn,
    log: (...args) => logs.push(args.map(String).join(" ")),
    retryBaseMs: 40,
    maxAttempts: 3,
    sweepIntervalMs: 3600_000,
    deliveryTimeoutMs: 800,
    subscriptionQueryTimeoutMs: 120,
    invoke: async (action, args, origin) => {
      calls.push({ action, args, origin });
      if (action.endsWith(".eventSubscriptions")) {
        const domain = domainOfAction[action];
        queryCounts.set(action, (queryCounts.get(action) || 0) + 1);
        const mode = queryMode.get(domain);
        if (mode === "throw") throw new Error("模拟订阅查询失败");
        if (mode === "hang") await new Promise(() => {});
        return { types: subscriptions.get(domain) || [] };
      }
      return handler(action, args);
    },
    hasDomain: (domain) => installed.has(domain),
    resolveOnEvent: (domain) =>
      ["wb-addon-tasks", "wb-addon-vault", "wb-addon-mail", "wb-addon-auto"].includes(domain)
        ? { domain, action: domain.replace("wb-addon-", "") + ".onEvent" }
        : null,
    resolveAction: (_domain, action) => actionDefs[action] ?? null,
  });
  queue.start();
  // 宿主在 registerDomain 时做这两件事：声明发布清单（定向白名单）与订阅查询入口。
  queue.declare("wb-addon-tasks", [{ type: "task.created" }, { type: "task.failed" }]);
  queue.declareSubscriptionQuery("wb-addon-tasks", "tasks.eventSubscriptions");
  queue.declareSubscriptionQuery("wb-addon-mail", "mail.eventSubscriptions");
  queue.declareSubscriptionQuery("wb-addon-auto", "auto.eventSubscriptions");
  queue.declareSubscriptionQuery("wb-addon-slow", "slow.eventSubscriptions");
  queue.declareSubscriptionQuery("wb-addon-bad", "bad.eventSubscriptions");

  // 静态订阅数组与 api.events.subscribe 已整体移除：队列对象上不能再有 subscribe。
  assert(typeof queue.subscribe === "undefined", "事件队列不应再暴露 subscribe（订阅只由 subscriptionAction 回答）");

  const TASK_PUB = [{ type: "task.created" }, { type: "task.failed" }];
  const SITE_PUB = [{ type: "site.visited" }];
  const MAIL_PUB = [{ type: "mail.received" }];

  // 声明即授权：没在 publishes 里的类型推不出去。
  mustThrow(() => queue.push("task.undeclared", {}, "wb-addon-tasks", TASK_PUB), "未声明", "未声明的事件不许发布");

  // 广播：push 只落事件，投递在 drain 时按各域查询结果展开。
  const received = [];
  handler = async (action, args) => {
    received.push({ action, args });
  };
  const pushed = queue.push("task.created", { id: "t1" }, "wb-addon-tasks", TASK_PUB);
  assert(pushed.deliveries === 0, "广播 push 不应当场定收件人，实际投递 " + pushed.deliveries);
  assert(row("SELECT status FROM host_event WHERE id = ?", pushed.id).status === "queued", "push 后事件应为 queued");
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", pushed.id).status === "done", "广播投递完成");
  const taskHits = received.filter((hit) => hit.action === "tasks.onEvent");
  assert(taskHits.length === 1, "订阅 task.created 的域应收到一次，实际 " + taskHits.length);
  assert(taskHits[0].args.eventId === pushed.id && taskHits[0].args.type === "task.created", "事件字段应完整");
  assert(taskHits[0].args.payload && taskHits[0].args.payload.id === "t1", "payload 应原样送达");
  assert(taskHits[0].args.deliveryMode === "broadcast", "广播投递入参应带 deliveryMode=broadcast");
  assert(calls.every((c) => c.origin === "plugin"), "宿主必须以 plugin 来源调用查询与消费 action");
  const queryCalls = calls.filter((c) => c.action.endsWith(".eventSubscriptions"));
  assert(queryCalls.length > 0 && queryCalls.every((c) => JSON.stringify(c.args) === "{}"), "订阅查询必须无入参");
  assert(row("SELECT status FROM host_event_delivery WHERE event_id = ?", pushed.id)?.status === "done", "投递完成后状态应为 done");

  // 非阻塞：消费者慢 250ms，push 仍然立刻返回。
  handler = async () => {
    await sleep(250);
  };
  const before = Date.now();
  const slow = queue.push("task.created", { id: "t2" }, "wb-addon-tasks", TASK_PUB);
  const elapsed = Date.now() - before;
  assert(elapsed < 80, "push 不应等待消费者（耗时 " + elapsed + "ms）");
  await waitFor(() => row("SELECT status FROM host_event_delivery WHERE event_id = ?", slow.id)?.status === "done", "慢消费者");

  // 运行时改订阅：无需重启、无需重新登记，下一条事件立即按新集合投递。
  subscriptions.set("wb-addon-tasks", []);
  const afterUnsub = queue.push("task.created", { id: "t3" }, "wb-addon-tasks", TASK_PUB);
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", afterUnsub.id).status === "done", "退订后事件收尾");
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND domain = 'wb-addon-tasks'", afterUnsub.id).n === 0,
    "退订后不应再为该域生成投递",
  );
  subscriptions.set("wb-addon-tasks", ["task.created", "task.failed"]);

  // 每轮每域只问一次：同一批两个事件应在同一轮展开，查询计数各加 1。
  const tasksQueriesBefore = queryCounts.get("tasks.eventSubscriptions") || 0;
  const mailQueriesBefore = queryCounts.get("mail.eventSubscriptions") || 0;
  handler = async () => {};
  queue.push("task.created", { id: "b1" }, "wb-addon-tasks", TASK_PUB);
  queue.push("task.failed", { id: "b2" }, "wb-addon-tasks", TASK_PUB);
  await sleep(120);
  assert(
    (queryCounts.get("tasks.eventSubscriptions") || 0) - tasksQueriesBefore === 1,
    "同一轮里两个事件不应把同一域问两次，实际查询 " +
      ((queryCounts.get("tasks.eventSubscriptions") || 0) - tasksQueriesBefore) +
      " 次",
  );
  assert(
    (queryCounts.get("mail.eventSubscriptions") || 0) - mailQueriesBefore === 1,
    "每个订阅域每轮只应查一次",
  );

  // 查询抛错：按未订阅降级，不阻塞其他域、不进 dead。
  queryMode.set("wb-addon-slow", "throw");
  subscriptions.set("wb-addon-tasks", ["site.visited"]);
  handler = async () => {};
  const degraded = queue.push("site.visited", { id: "s1" }, "wb-addon-sites", SITE_PUB);
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", degraded.id).status === "done", "查询失败降级收尾");
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND domain = 'wb-addon-slow'", degraded.id).n === 0,
    "查询失败的域按未订阅处理，不应生成投递",
  );
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND domain = 'wb-addon-tasks'", degraded.id).n === 1,
    "一个域查询失败不应影响其他域投递",
  );
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE status = 'dead' AND domain = 'wb-addon-slow'").n === 0,
    "查询失败不应进死信",
  );
  assert(logs.some((line) => line.includes("事件订阅查询失败，按未订阅降级")), "查询失败应记日志");
  const probe = row("SELECT types, error FROM host_event_subscription_probe WHERE domain = 'wb-addon-slow'");
  assert(probe && probe.types === "[]" && String(probe.error).includes("模拟订阅查询失败"), "查询失败应落可对账快照");

  // 查询超时：同样按未订阅降级，快照记录超时错误。
  queryMode.set("wb-addon-slow", "hang");
  const timedOut = queue.push("site.visited", { id: "s2" }, "wb-addon-sites", SITE_PUB);
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", timedOut.id).status === "done", "查询超时降级收尾", 3000);
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND domain = 'wb-addon-slow'", timedOut.id).n === 0,
    "查询超时的域不应生成投递",
  );
  const timeoutProbe = row("SELECT error FROM host_event_subscription_probe WHERE domain = 'wb-addon-slow'");
  assert(String(timeoutProbe.error).includes("超时"), "超时错误应落快照，实际：" + timeoutProbe.error);
  queryMode.set("wb-addon-slow", "none");
  subscriptions.set("wb-addon-tasks", ["task.created", "task.failed"]);

  // 失败退避 → 死信：查询每轮重跑；消费者抛错不冒泡到 push。
  handler = async () => {
    throw new Error("模拟下游失败");
  };
  const failedPush = queue.push("task.created", { id: "t4" }, "wb-addon-tasks", TASK_PUB);
  await waitFor(() => row("SELECT status FROM host_event_delivery WHERE event_id = ?", failedPush.id)?.status === "dead", "死信");
  const dead = row("SELECT attempts, last_error FROM host_event_delivery WHERE event_id = ?", failedPush.id);
  assert(dead.attempts === 3, "应按 maxAttempts 重试到 3 次，实际 " + dead.attempts);
  assert(String(dead.last_error).includes("模拟下游失败"), "死信应保留 last_error");
  assert(row("SELECT status FROM host_event WHERE id = ?", failedPush.id).status === "dead", "全部投递失败后事件应为 dead");

  // 重试期间退订：这一条投递标 skipped，不进 dead。
  handler = async () => {
    throw new Error("模拟下游失败");
  };
  const skipPush = queue.push("task.created", { id: "t5" }, "wb-addon-tasks", TASK_PUB);
  await waitFor(
    () => Number(row("SELECT attempts FROM host_event_delivery WHERE event_id = ?", skipPush.id)?.attempts) >= 1,
    "首次投递失败",
  );
  subscriptions.set("wb-addon-tasks", []);
  await sleep(60);
  await waitFor(() => row("SELECT status FROM host_event_delivery WHERE event_id = ?", skipPush.id)?.status === "skipped", "退订跳过");
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND status = 'dead'", skipPush.id).n === 0,
    "退订跳过的投递不应进 dead",
  );
  assert(logs.some((line) => line.includes("事件投递因域退订被跳过")), "退订跳过应记日志");
  subscriptions.set("wb-addon-tasks", ["task.created", "task.failed"]);

  // 通配集合："*" 表示订阅全部广播类型（只在域自己声明的查询结果里生效）。
  let wildcardHits = 0;
  subscriptions.set("wb-addon-auto", ["*"]);
  handler = async (action) => {
    if (action === "auto.onEvent") wildcardHits += 1;
  };
  queue.push("mail.received", { id: "m1" }, "wb-addon-mail", MAIL_PUB);
  await waitFor(() => wildcardHits === 1, "通配集合投递");
  subscriptions.set("wb-addon-auto", []);

  // 查询入口校验：origins 必须恰好 plugin；未注册的 action 直接报错并按未订阅降级。
  const badPush = queue.push("task.created", { id: "t6" }, "wb-addon-tasks", TASK_PUB);
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", badPush.id).status === "done", "坏查询入口收尾");
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ? AND domain = 'wb-addon-bad'", badPush.id).n === 0,
    "origins 不合规的查询入口不应产生投递",
  );
  assert(logs.some((line) => line.includes("origins: [\"plugin\"]")), "查询入口 origins 校验应记日志");

  // 无订阅者：事件直接 done，不残留 queued。
  // 广播的收件人要等 drain 才知道：push 时只落事件，展开后没人可投才收尾成 done。
  const orphan = queue.push("site.visited", { id: "s3" }, "wb-addon-sites", SITE_PUB);
  assert(orphan.deliveries === 0, "广播 push 不应当场确定收件人");
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", orphan.id)?.status === "done", "无收件人事件收尾");
  assert(
    row("SELECT COUNT(*) AS n FROM host_event_delivery WHERE event_id = ?", orphan.id).n === 0,
    "无收件人时不应生成投递",
  );

  // 定向投递：发布方点名收件人，只按白名单直投目标域 onEvent，不看订阅集合。
  const VAULT_PUB = [
    { type: "vault.unlocked", mode: "targeted", targets: ["wb-addon-tasks", "wb-addon-vault", "wb-addon-gone", "wb-addon-slow"] },
  ];
  queue.declare("wb-addon-vault", VAULT_PUB);
  const eventsBefore = row("SELECT COUNT(*) AS n FROM host_event").n;
  mustThrow(() => queue.push("vault.unlocked", { id: "v0" }, "wb-addon-vault", VAULT_PUB), "定向事件必须指定收件人", "定向事件必须显式指定收件人");
  assert(row("SELECT COUNT(*) AS n FROM host_event").n === eventsBefore, "校验失败的定向推送不应落库");
  mustThrow(
    () => queue.push("vault.unlocked", {}, "wb-addon-vault", VAULT_PUB, { targets: ["wb-addon-sites"] }),
    "不在发布方声明的白名单内",
    "白名单外的目标",
  );
  assert(row("SELECT COUNT(*) AS n FROM host_event").n === eventsBefore, "越界定向推送不应落库");

  const targetedHits = [];
  handler = async (action, args) => {
    targetedHits.push({ action, args });
  };
  const targeted = queue.push("vault.unlocked", { vault: "main" }, "wb-addon-vault", VAULT_PUB, {
    targets: ["wb-addon-vault", "wb-addon-slow"],
  });
  assert(targeted.deliveries === 1, "已安装但没有 onEvent 入口的域名应被跳过，实际投递 " + targeted.deliveries);
  assert(row("SELECT mode FROM host_event WHERE id = ?", targeted.id).mode === "targeted", "定向事件的 mode 应落库为 targeted");
  await waitFor(() => row("SELECT status FROM host_event_delivery WHERE event_id = ?", targeted.id)?.status === "done", "定向投递完成");
  assert(targetedHits.length === 1 && targetedHits[0].action === "vault.onEvent", "应投到目标的 onEvent");
  assert(targetedHits[0].args.deliveryMode === "targeted", "定向投递入参应带 deliveryMode=targeted");
  const ghost = queue.push("vault.unlocked", { id: "v2" }, "wb-addon-vault", VAULT_PUB, { targets: ["wb-addon-gone"] });
  assert(ghost.deliveries === 0, "目标未安装时不应生成投递");
  assert(row("SELECT status FROM host_event WHERE id = ?", ghost.id).status === "done", "目标全未安装的事件应直接 done");

  // 统计口径：订阅数改成「声明了查询入口的域数」，不再读登记表。
  const stats = queue.stats();
  assert(stats.queryDomains === 5, "queryDomains 应统计声明了订阅查询入口的域，实际 " + stats.queryDomains);
  assert("subscriptions" in stats === false, "统计里不应再出现登记表口径的 subscriptions");
  assert(stats.events.done >= 5, "统计应反映事件状态：" + JSON.stringify(stats));

  // ── 宿主「系统就绪」：声明清单 + 调度收口 ──
  const { createHostReady } = await import("../../../packages/shell/lib/infra/host-ready.js");
  const { HOST_DOMAIN, HOST_READY_TYPE, HOST_EVENT_DECLS } = await import("../../../packages/shell/lib/infra/host-events-decl.js");
  assert(HOST_DOMAIN === "host", "宿主来源标识应为 host");
  assert(HOST_EVENT_DECLS.length === 1 && HOST_EVENT_DECLS[0].type === HOST_READY_TYPE, "宿主当前只声明 host.ready 一条事件");
  mustThrow(() => queue.push("host.undeclared", {}, HOST_DOMAIN, HOST_EVENT_DECLS), "未声明", "宿主推送未声明的类型");
  const readyPush = queue.push(HOST_READY_TYPE, { domains: ["wb-addon-tasks"], version: "9.9.9", at: 1 }, HOST_DOMAIN, HOST_EVENT_DECLS);
  assert(row("SELECT mode FROM host_event WHERE id = ?", readyPush.id).mode === "broadcast", "host.ready 应为广播");
  await waitFor(() => row("SELECT status FROM host_event WHERE id = ?", readyPush.id).status === "done", "host.ready 收尾");
  const hostDescribed = queue.describe(HOST_DOMAIN, { publishes: HOST_EVENT_DECLS });
  assert(hostDescribed.publishes.length === 1 && hostDescribed.publishes[0].sent === 1, "宿主清单的实发次数应为 1");
  assert(hostDescribed.query === undefined, "没有查询入口的域不应有 query 对账");

  // 假定时器：按到期时间执行，便于把「静默窗口 / 异步 setup / 兜底窗口」的时序完整断言出来。
  function fakeClock() {
    let seq = 0;
    let nextId = 1;
    const jobs = new Map();
    return {
      get now() {
        return seq;
      },
      pending: () => jobs.size,
      setTimer(fn, ms) {
        const id = nextId++;
        jobs.set(id, { at: seq + Math.max(0, ms), fn, id });
        return id;
      },
      clearTimer(id) {
        jobs.delete(id);
      },
      advance(ms) {
        const target = seq + ms;
        for (;;) {
          let pick = null;
          for (const job of jobs.values()) {
            if (job.at <= target && (!pick || job.at < pick.at || (job.at === pick.at && job.id < pick.id))) pick = job;
          }
          if (!pick) break;
          jobs.delete(pick.id);
          seq = pick.at;
          pick.fn();
        }
        seq = target;
      },
    };
  }

  function makeReady(clock, opts = {}) {
    const published = [];
    const ready = createHostReady({
      domainIds: () => opts.domains || [],
      version: "9.9.9",
      publish: (payload) => published.push(payload),
      quietMs: opts.quietMs,
      fallbackMs: opts.fallbackMs,
      now: () => clock.now,
      setTimer: (fn, ms) => clock.setTimer(fn, ms),
      clearTimer: (id) => clock.clearTimer(id),
    });
    return { ready, published };
  }

  // 1) 没有任何业务域：不发空快照，等域注册后再发（线上见过 domains: [] 的假就绪）。
  {
    const clock = fakeClock();
    const domains = [];
    const { ready, published } = makeReady(clock, { quietMs: 100, fallbackMs: 300, domains });
    clock.advance(99);
    assert(published.length === 0, "静默窗口内不应提前发");
    clock.advance(2);
    assert(published.length === 0, "一个域都没注册时不得发空快照");
    clock.advance(400);
    assert(published.length === 0, "兜底窗口到点但域仍为空：继续等，不发");
    domains.push("a");
    ready.touch();
    clock.advance(101);
    assert(published.length === 1, "域注册后静默窗口到点应发一次");
    assert(published[0].domains.length === 1 && published[0].version === "9.9.9", "载荷应带域集合与版本");
    assert(published[0].partial === false, "没有异步 setup 在飞时 partial 应为 false");
    clock.advance(1000);
    assert(published.length === 1, "就绪事件一个进程只能发一次");
  }

  // 2) 连续注册：每次 touch 都把窗口往后推，最后一批注册完才算静默。
  {
    const clock = fakeClock();
    const { ready, published } = makeReady(clock, { quietMs: 100, fallbackMs: 1000, domains: ["a"] });
    clock.advance(80);
    ready.touch();
    clock.advance(80);
    ready.touch();
    clock.advance(80);
    assert(published.length === 0, "注册静默期内不应发");
    clock.advance(30);
    assert(published.length === 1, "静默期结束应发");
  }

  // 3) 异步 setup：只要还没落定就继续等，落定后再走完静默窗口。
  {
    const clock = fakeClock();
    const { ready, published } = makeReady(clock, { quietMs: 100, fallbackMs: 500, domains: ["a"] });
    ready.setupStarted();
    ready.touch();
    clock.advance(200);
    assert(published.length === 0, "setup 未落定不应发就绪");
    ready.setupSettled();
    clock.advance(99);
    assert(published.length === 0, "setup 落定后仍要走完静默窗口");
    clock.advance(2);
    assert(published.length === 1, "setup 落定且静默后应发");
  }

  // 4) 兜底窗口：setup 永远不结束也不能把就绪无限期拖住。
  {
    const clock = fakeClock();
    const { ready, published } = makeReady(clock, { quietMs: 100, fallbackMs: 300, domains: ["a"] });
    ready.setupStarted();
    clock.advance(299);
    assert(published.length === 0, "兜底窗口前不应发");
    clock.advance(2);
    assert(published.length === 1, "兜底窗口到点必须发");
    assert(published[0].partial === true, "兜底时仍有 setup 在飞，partial 应为 true");
    ready.setupSettled();
    clock.advance(1000);
    assert(published.length === 1, "兜底发出后不再重复");
  }

  // 5) 停止后不再发（宿主卸载 / 测试收尾）。
  {
    const clock = fakeClock();
    const { ready, published } = makeReady(clock, { quietMs: 50, fallbackMs: 100 });
    ready.stop();
    clock.advance(1000);
    assert(published.length === 0, "停止后不应再发");
    ready.touch();
    clock.advance(1000);
    assert(published.length === 0, "停止后 touch 也不应重新计时");
  }

  console.log("EVENT QUEUE TEST PASS", { calls: calls.length, stats });
}

try {
  await main();
} catch (error) {
  console.error("EVENT QUEUE TEST FAIL:", error && error.stack ? error.stack : error);
  process.exitCode = 1;
} finally {
  queue?.stop();
  try {
    conn?.close();
  } catch {
    /* ignore */
  }
  rmSync(home, { recursive: true, force: true });
}
