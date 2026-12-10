/**
 * 同步调度器回归：假时钟推进，不发真实请求。
 * 覆盖间隔换算、循环开关、启动补同步、并发去重、非法值回落与保存即重排。
 */
import assert from "node:assert/strict";
import { normalizeIntervalMinutes, createSyncScheduler } from "../../../packages/shell/lib/infra/sync/schedule.js";
import { preferenceValue } from "../../../packages/shell/lib/actions/backup-schemes.js";

const MINUTE = 60_000;

/** 假时钟：手动推进、记录排期；fire 里的 await 用 setImmediate 放行。 */
function fakeClock() {
  let now = 1_000_000_000;
  let seq = 0;
  const pending = new Map();
  const flush = async () => {
    for (let i = 0; i < 5; i += 1) await new Promise((resolve) => setImmediate(resolve));
  };
  return {
    now: () => now,
    setTimer: (fn, ms) => {
      const id = ++seq;
      pending.set(id, { at: now + ms, fn });
      return id;
    },
    clearTimer: (id) => pending.delete(id),
    pending: () => [...pending.values()],
    async advance(ms) {
      const target = now + ms;
      for (;;) {
        const due = [...pending.entries()].filter(([, item]) => item.at <= target).sort((a, b) => a[1].at - b[1].at)[0];
        if (!due) break;
        const [id, item] = due;
        pending.delete(id);
        now = item.at;
        item.fn();
        await flush();
      }
      now = target;
      await flush();
    },
    async settle() {
      await flush();
    },
  };
}

function harness({ config = {}, canSync = true, result = { ok: true } } = {}) {
  const clock = fakeClock();
  const calls = [];
  const cfg = { onStartup: true, loopEnabled: true, intervalMinutes: 1, ...config };
  const changes = [];
  const scheduler = createSyncScheduler({
    readConfig: () => ({ ...cfg }),
    canSync: () => (typeof canSync === "function" ? canSync() : canSync),
    run: async (reason) => {
      calls.push(reason);
      return typeof result === "function" ? result(reason) : result;
    },
    now: clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
    onChange: (status) => changes.push(status),
  });
  return { scheduler, clock, calls, cfg, changes };
}

// ① 间隔换算：越界与非数字都回落默认 1 分钟，小数向下取整。
assert.equal(normalizeIntervalMinutes(1), 1);
assert.equal(normalizeIntervalMinutes(30), 30);
assert.equal(normalizeIntervalMinutes(720), 720);
assert.equal(normalizeIntervalMinutes(721), 1);
assert.equal(normalizeIntervalMinutes(0), 1);
assert.equal(normalizeIntervalMinutes(-5), 1);
assert.equal(normalizeIntervalMinutes(2.9), 2);
assert.equal(normalizeIntervalMinutes("15"), 15);
assert.equal(normalizeIntervalMinutes("abc"), 1);
assert.equal(normalizeIntervalMinutes(undefined), 1);

// ② 偏好校验：开关接受布尔与常见文本，间隔只收 1–720 的整数。
assert.equal(preferenceValue("cloud.syncOnStartup", false), false);
assert.equal(preferenceValue("cloud.syncLoopEnabled", "true"), true);
assert.equal(preferenceValue("cloud.syncIntervalMinutes", 5), 5);
for (const bad of [0, 721, 1.5, "x", null]) {
  assert.throws(() => preferenceValue("cloud.syncIntervalMinutes", bad), /无效的宿主偏好值/);
}
for (const bad of ["maybe", 2, null]) {
  assert.throws(() => preferenceValue("cloud.syncLoopEnabled", bad), /无效的宿主偏好值/);
}

// ③ 开启循环：按间隔排期，到点触发一轮，触发后重新排下一轮。
{
  const { scheduler, clock, calls } = harness({ config: { intervalMinutes: 3 } });
  scheduler.start();
  const status = scheduler.status();
  assert.equal(status.enabled, true);
  assert.equal(status.interval_minutes, 3);
  assert.equal(status.next_run_at, clock.now() + 3 * MINUTE);
  assert.equal(clock.pending().length, 1);
  await clock.advance(3 * MINUTE);
  assert.deepEqual(calls, ["interval"]);
  assert.equal(scheduler.status().last_trigger, "interval");
  assert.equal(scheduler.status().next_run_at, clock.now() + 3 * MINUTE);
  await clock.advance(3 * MINUTE);
  assert.deepEqual(calls, ["interval", "interval"]);
}

// ④ 关闭循环：不排定时器、状态为暂停，推进再久也不触发。
{
  const { scheduler, clock, calls } = harness({ config: { loopEnabled: false } });
  scheduler.start();
  assert.equal(scheduler.status().enabled, false);
  assert.equal(scheduler.status().next_run_at, null);
  assert.equal(scheduler.status().skipped_reason, "loop_disabled");
  assert.equal(clock.pending().length, 0);
  await clock.advance(60 * MINUTE);
  assert.deepEqual(calls, []);
}

// ⑤ 没有凭据：不排期，原因记为未登录；补上凭据后 reconfigure 立刻排上。
{
  let creds = false;
  const { scheduler, clock } = harness({ canSync: () => creds, config: { intervalMinutes: 2 } });
  scheduler.start();
  assert.equal(scheduler.status().enabled, false);
  assert.equal(scheduler.status().skipped_reason, "not_logged_in");
  creds = true;
  scheduler.reconfigure();
  assert.equal(scheduler.status().enabled, true);
  assert.equal(scheduler.status().skipped_reason, null);
  assert.equal(clock.pending()[0].at, clock.now() + 2 * MINUTE);
}

// ⑥ 启动补同步：就绪后只补一次；关闭开关或没有凭据时只记原因不跑。
{
  const { scheduler, clock, calls } = harness({ config: { intervalMinutes: 5 } });
  scheduler.start();
  scheduler.onHostReady();
  await clock.settle();
  assert.deepEqual(calls, ["startup"]);
  assert.equal(scheduler.status().startup_done, true);
  scheduler.onHostReady();
  await clock.settle();
  assert.deepEqual(calls, ["startup"]);
}
{
  const { scheduler, clock, calls } = harness({ config: { onStartup: false } });
  scheduler.start();
  scheduler.onHostReady();
  await clock.settle();
  assert.deepEqual(calls, []);
  assert.equal(scheduler.status().skipped_reason, "startup_disabled");
}
{
  const { scheduler, clock, calls } = harness({ canSync: false });
  scheduler.start();
  scheduler.onHostReady();
  await clock.settle();
  assert.deepEqual(calls, []);
  assert.equal(scheduler.status().skipped_reason, "startup_no_creds");
}

// ⑦ 并发去重：上一轮仍在跑时到点只记 sync_busy，不重复调用。
{
  let release;
  const gate = new Promise((resolve) => { release = resolve; });
  const calls = [];
  const clock = fakeClock();
  const scheduler = createSyncScheduler({
    readConfig: () => ({ onStartup: true, loopEnabled: true, intervalMinutes: 1 }),
    canSync: () => true,
    run: async (reason) => { calls.push(reason); await gate; return { ok: true }; },
    now: clock.now,
    setTimer: clock.setTimer,
    clearTimer: clock.clearTimer,
  });
  scheduler.start();
  scheduler.onHostReady(); // startup 进入长跑
  await clock.settle();
  assert.deepEqual(calls, ["startup"]);
  // 启动补同步还没跑完，1 分钟的间隔定时器又到点：只记原因，不再叠加一轮。
  await clock.advance(MINUTE);
  assert.equal(scheduler.status().skipped_reason, "sync_busy");
  assert.deepEqual(calls, ["startup"]);
  release();
  await clock.settle();
  assert.equal(calls.length, 1);
  assert.equal(scheduler.status().last_trigger_ok, true);
}

// ⑧ runSync 内部因 syncBusy 返回 skipped 时，状态要如实标成失败/跳过。
{
  const { scheduler, clock } = harness({ result: { ok: false, skipped: true, error: "sync already running" } });
  scheduler.start();
  scheduler.onHostReady();
  await clock.settle();
  assert.equal(scheduler.status().last_trigger_ok, false);
  assert.equal(scheduler.status().skipped_reason, "sync_busy");
}

// ⑨ 保存即重排：间隔从 10 分钟改成 2 分钟，倒计时按新值从当前时刻算起。
{
  const { scheduler, clock, cfg } = harness({ config: { intervalMinutes: 10 } });
  scheduler.start();
  await clock.advance(MINUTE);
  assert.equal(scheduler.status().next_run_at, clock.now() + 9 * MINUTE);
  cfg.intervalMinutes = 2;
  scheduler.reconfigure();
  assert.equal(scheduler.status().interval_minutes, 2);
  assert.equal(scheduler.status().next_run_at, clock.now() + 2 * MINUTE);
  assert.equal(clock.pending().length, 1);
  // 无关的重排（配置没变）不该打断当前倒计时。
  const before = scheduler.status().next_run_at;
  scheduler.reconfigure();
  assert.equal(scheduler.status().next_run_at, before);
}

// ⑩ 停止后清空排期，不再触发。
{
  const { scheduler, clock, calls } = harness({ config: { intervalMinutes: 1 } });
  scheduler.start();
  scheduler.stop();
  assert.equal(scheduler.status().enabled, false);
  assert.equal(clock.pending().length, 0);
  await clock.advance(10 * MINUTE);
  assert.deepEqual(calls, []);
}

console.log("同步调度回归通过：间隔换算 / 开关 / 启动补同步 / 并发去重 / 非法值回落 / 保存即重排");
