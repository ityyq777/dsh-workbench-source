/**
 * 未来排期展开（buildUpcoming）的单元测试。
 *
 * 覆盖口径：
 * 1) interval 规则从首点按间隔外推，窗口外不出现；
 * 2) dailyAt 按配置时区展开，weekdays 限定生效；
 * 3)「交给 AI」规则只给宿主排程的下一次投递，不本地外推；
 * 4) 停用 / 事件 / 手动规则只计数、不进入时间线；
 * 5) 单规则展开上限（PER_RULE_CAP）与总条数 limit 都会置 capped。
 */
import { test } from "node:test";
import assert from "node:assert/strict";

const { buildUpcoming } = await import("../../../packages/shell/lib/infra/automation/rule.js");

const HOUR = 3600000;

/** 造一条用户规则，只带展开需要的字段。 */
function rule(patch) {
  return Object.assign(
    {
      id: "r1",
      name: "规则",
      enabled: true,
      execMode: "action",
      triggerType: "schedule",
      triggerConfig: { kind: "interval", everyMinutes: 60 },
      nextRunAt: 0,
      actionName: "tasks.list",
      origin: "user",
    },
    patch || {},
  );
}

test("interval 规则按间隔外推，窗口外不出现", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const out = buildUpcoming([rule({ triggerConfig: { kind: "interval", everyMinutes: 90 } })], now, { hours: 6 });
  assert.equal(out.items.length, 4);
  out.items.forEach((item, i) => {
    assert.equal(item.at, now + (i + 1) * 90 * 60000);
    assert.equal(item.kind, "interval");
    assert.equal(item.execMode, "action");
  });
  assert.equal(out.total, 4);
  assert.equal(out.capped, false);
  assert.equal(out.scheduledRules, 1);
});

test("interval 规则优先用规则行里的 nextRunAt 作为首点", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const first = now + 10 * 60000;
  const out = buildUpcoming([rule({ nextRunAt: first })], now, { hours: 2 });
  assert.equal(out.items[0].at, first);
  assert.equal(out.items[1].at, first + HOUR);
});

test("dailyAt 按配置时区展开，weekdays 限定生效", () => {
  // 2026-03-09 是周一，08:00（上海）= 00:00 UTC。
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const config = { kind: "dailyAt", time: "09:00", tz: "Asia/Shanghai", weekdays: [1] };
  const out = buildUpcoming([rule({ triggerConfig: config })], now, { hours: 24 * 8 });
  assert.equal(out.items.length, 2, "窗口 8 天内应命中两个周一");
  for (const item of out.items) {
    // 上海 09:00 = UTC 01:00，用 UTC 判断避免测试机时区干扰。
    const d = new Date(item.at);
    assert.equal(d.getUTCHours(), 1);
    assert.equal(d.getUTCMinutes(), 0);
    assert.equal(d.getUTCDay(), 1);
    assert.equal(item.tz, "Asia/Shanghai");
  }
});

test("交给 AI 的规则只给下一次投递，不本地外推", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const at = now + 30 * 60000;
  const timing = { kind: "every", every: 30 };
  const out = buildUpcoming(
    [rule({ execMode: "agent", triggerConfig: { kind: "agent", timing }, nextRunAt: at })],
    now,
    { hours: 24 },
  );
  assert.equal(out.agentRules, 1);
  assert.equal(out.items.length, 1);
  assert.equal(out.items[0].at, at);
  assert.equal(out.items[0].kind, "agent");
  assert.equal(out.items[0].execMode, "agent");
  assert.deepEqual(out.items[0].agentTiming, timing);
});

test("AI 规则没有 future nextRunAt 时不猜时刻", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const out = buildUpcoming([rule({ execMode: "agent", nextRunAt: 0 })], now, { hours: 24 });
  assert.equal(out.agentRules, 1);
  assert.equal(out.items.length, 0);
});

test("停用、事件、手动规则只计数、不进入时间线", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const rules = [
    rule({ id: "off", enabled: false }),
    rule({ id: "ev", triggerType: "event", triggerConfig: { kind: "event", domainId: "tasks", event: "created" } }),
    rule({ id: "man", triggerType: "manual", triggerConfig: { kind: "manual" } }),
    rule({ id: "ok" }),
  ];
  const out = buildUpcoming(rules, now, { hours: 1 });
  assert.equal(out.disabledRules, 1);
  assert.equal(out.eventRules, 1);
  assert.equal(out.manualRules, 1);
  assert.equal(out.scheduledRules, 1);
  assert.deepEqual(out.items.map((i) => i.ruleId), ["ok"]);
});

test("单规则展开上限与总条数 limit 都会置 capped", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const out = buildUpcoming([rule({ triggerConfig: { kind: "interval", everyMinutes: 5 } })], now, { hours: 24 });
  assert.equal(out.items.length, 48, "单规则最多 48 条");
  assert.equal(out.capped, true);
  assert.equal(out.total, 48);

  const limited = buildUpcoming(
    [rule({ id: "a" }), rule({ id: "b", nextRunAt: now + 5 * 60000 })],
    now,
    { hours: 6, limit: 3 },
  );
  assert.equal(limited.items.length, 3);
  assert.equal(limited.capped, true);
  assert.ok(limited.total > 3);
});

test("入参收敛：hours/limit 越界截断，缺省用 24 小时与 120 条", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const out = buildUpcoming([rule({ triggerConfig: { kind: "interval", everyMinutes: 30 } })], now, {
    hours: 0,
    limit: 9999,
  });
  assert.equal(out.hours, 1, "hours 下限 1");
  assert.equal(out.until, now + HOUR);

  const defaults = buildUpcoming([], now);
  assert.equal(defaults.hours, 24);
  assert.equal(defaults.items.length, 0);
});

test("秒级轮询规则只计数、不展开时间线", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const poll = rule({
    id: "auto:wb-addon-mail:autosyncDue",
    name: "同步到期的邮件账户",
    triggerConfig: { kind: "interval", everySeconds: 30 },
    nextRunAt: now + 30000,
    origin: "plugin",
  });
  const out = buildUpcoming([poll, rule({ id: "r2" })], now, { hours: 2 });
  assert.equal(out.items.length, 2, "只有非轮询规则进入时间线（每小时 1 条）");
  assert.equal(out.items[0].ruleId, "r2");
  assert.equal(out.pollRules, 1);
  assert.deepEqual(out.pollNames, ["同步到期的邮件账户"]);
  assert.equal(out.scheduledRules, 1, "轮询规则不计入排期规则数");
  assert.equal(out.capped, false);
});

test("打开 poll 配置后秒级轮询按真实时刻展开", () => {
  const now = Date.UTC(2026, 2, 9, 0, 0, 0);
  const poll = rule({
    id: "auto:wb-addon-connector:dueSourcesRun",
    name: "抓取到期连接器来源",
    triggerConfig: { kind: "interval", everySeconds: 30 },
    nextRunAt: now + 30000,
    origin: "plugin",
  });
  const out = buildUpcoming([poll], now, { hours: 1, poll: true });
  assert.equal(out.pollRules, 0);
  assert.equal(out.scheduledRules, 1);
  assert.equal(out.items.length, 48, "仍受单规则 48 条上限约束");
  assert.equal(out.items[0].at, now + 30000);
  assert.equal(out.items[1].at - out.items[0].at, 30000);
  assert.equal(out.capped, true);
});
