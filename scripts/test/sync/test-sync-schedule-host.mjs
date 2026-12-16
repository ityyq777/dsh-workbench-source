/**
 * 同步调度配置的宿主级回归（不启动 DSH）：
 * 配置页新增三项能否读写、非法值是否被拒、/sync/status.schedule 是否跟着变，
 * 以及改间隔后宿主自动化规则（每 N 分钟同步云端）的触发器与下次时间是否跟随。
 * 用临时 WB_HOME，绝不碰生产库。
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-sync-schedule-"));
process.env.WB_HOME = home;
const cleanups = [];
let host = null;
let webRoute = null;
const fakeCtx = {
  webServer: { register: (route) => { webRoute = route; return () => {}; } },
  tools: { register() {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register() {} },
  agents: { get: () => undefined },
  provide: (_name, value) => { host = value; },
  effect: (fn) => { const dispose = fn(); if (typeof dispose === "function") cleanups.push(dispose); },
};

async function api(method, path, body) {
  let status = 0;
  let payload = null;
  const req = {
    method,
    url: path,
    headers: {},
    async *[Symbol.asyncIterator]() {
      if (body !== undefined) yield Buffer.from(JSON.stringify(body));
    },
  };
  const res = { writeHead(code) { status = code; }, end(text) { payload = JSON.parse(String(text)); } };
  await webRoute.handler(req, res);
  return { status, payload };
}

async function call(action, args) {
  const r = await host.invoke(action, args ?? {}, "ui");
  assert.ok(!r.isError, action + " 失败：" + JSON.stringify(r));
  return r.result;
}

/**
 * 等宿主那条「每 N 分钟同步云端」的内置规则跟到预期状态。
 *
 * 规则的触发器参数是配置现算的，改配置后要重拉宿主清单才会更新；拉取是异步单飞，
 * 所以这里轮询而不是断言一次。超时直接把当前规则打出来，失败原因一眼可见。
 */
async function waitHostSyncRule(predicate, label) {
  const deadline = Date.now() + 3000;
  let rule = null;
  while (Date.now() < deadline) {
    const list = (await call("host.automation.ruleList", {})).items;
    rule = list.find((item) => item.id === "auto:wb-shell:syncLoop") || null;
    if (rule && predicate(rule)) return rule;
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new Error("宿主循环同步规则未按预期更新（" + label + "）：" + JSON.stringify(rule));
}

try {
  const shell = await import("../../../packages/shell/lib/index.js");
  await shell.apply(fakeCtx);
  assert.ok(host && webRoute, "宿主未注册 workbench 或 HTTP 路由");

  // ① 配置项已在「云端」组，默认值与渲染类型正确；两个开关默认关闭。
  const state = await call("wb.configGet", {});
  const byId = new Map(state.items.map((item) => [item.id, item]));
  for (const [id, type, value] of [
    ["cloud.syncOnStartup", "boolean", false],
    ["cloud.syncLoopEnabled", "boolean", false],
    ["cloud.syncIntervalMinutes", "number", 1],
  ]) {
    const item = byId.get(id);
    assert.ok(item, "缺少配置项：" + id);
    assert.equal(item.type, type, id + " 控件类型不对");
    // 同步调度三项同属「云端同步」叶分组（分组键 backup.cloud）；断分组键是为了确认它们没被拆散，
    // 客户端正是按这个键把该组换成账户页的云端设置卡。
    assert.equal(item.group, "backup.cloud", id + " 不在「云端同步」分组");
    assert.equal(state.values[id], value, id + " 默认值不对");
  }
  assert.equal(byId.get("cloud.syncIntervalMinutes").min, 1);
  assert.equal(byId.get("cloud.syncIntervalMinutes").max, 720);

  // ② 默认不排期：配置读得到，调度器直接给出暂停原因。
  let status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.ok(status.schedule, "sync/status 未带 schedule");
  assert.equal(status.schedule.enabled, false, "默认关闭时不应排期");
  assert.equal(status.schedule.skipped_reason, "loop_disabled");
  assert.equal(status.schedule.next_run_at, null);
  assert.equal(status.schedule.interval_minutes, 1);

  // ③ 改间隔仍写进偏好；循环没开时状态保持暂停，但数值要实时跟随。
  await call("wb.configSet", { values: { "cloud.syncIntervalMinutes": 7 } });
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.interval_minutes, 7, "改间隔后状态未同步");
  assert.equal(status.schedule.skipped_reason, "loop_disabled");

  // ④ 打开循环但未登录：不能排期，原因应指向登录态而不是开关。
  await call("wb.configSet", { values: { "cloud.syncLoopEnabled": true } });
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.enabled, false);
  assert.equal(status.schedule.skipped_reason, "not_logged_in");
  assert.equal(status.schedule.next_run_at, null);

  // ⑤ 非法间隔被拒绝，且不会写坏配置。
  let rejected = "";
  try {
    await host.invoke("wb.configSet", { values: { "cloud.syncIntervalMinutes": 0 } }, "ui");
  } catch (error) {
    rejected = String((error && error.message) || error);
  }
  assert.match(rejected, /cloud\.syncIntervalMinutes/, "0 分钟应被拒绝，实际：" + rejected);
  assert.equal((await call("wb.configGet", {})).values["cloud.syncIntervalMinutes"], 7);

  // ⑥ 改间隔必须落到宿主规则本身：清单重拉后 triggerConfig 与 next_run_at 都要跟随。
  //    这条同时是「双轨」缺口的回归——以前只有调度器那一侧重排，自动化引擎里还留着旧触发器。
  const seededRule = await waitHostSyncRule(
    (rule) => rule.triggerConfig && rule.triggerConfig.everyMinutes === 7,
    "打开循环后应出现每 7 分钟一条",
  );
  assert.equal(seededRule.triggerType, "schedule", "宿主循环规则是间隔触发");
  assert.equal(seededRule.actionName, "host.syncRun", "规则调用宿主同步入口");
  assert.equal(seededRule.enabled, true, "宿主循环规则默认启用");
  const switchedAt = Date.now();
  await call("wb.configSet", { values: { "cloud.syncIntervalMinutes": 9 } });
  const rescheduled = await waitHostSyncRule(
    (rule) => rule.triggerConfig && rule.triggerConfig.everyMinutes === 9,
    "改间隔后规则触发器要跟着变",
  );
  const delay = rescheduled.nextRunAt - switchedAt;
  assert.ok(
    delay > 8 * 60_000 && delay < 10 * 60_000,
    "next_run_at 必须按新间隔重算（实际差 " + delay + "ms，说明还在沿用旧时刻）",
  );
  // 改回 7 分钟，后面「关循环 / 重置默认」两步仍按原口径断言。
  await call("wb.configSet", { values: { "cloud.syncIntervalMinutes": 7 } });

  // ⑦ 关回循环：暂停原因回到开关本身。
  await call("wb.configSet", { values: { "cloud.syncLoopEnabled": false } });
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.skipped_reason, "loop_disabled");

  // ⑧ 重置回默认值后调度配置跟着回落（两个开关都回 false）。
  await call("wb.configReset", { ids: ["cloud.syncIntervalMinutes", "cloud.syncOnStartup", "cloud.syncLoopEnabled"] });
  const after = await call("wb.configGet", {});
  assert.equal(after.values["cloud.syncIntervalMinutes"], 1);
  assert.equal(after.values["cloud.syncOnStartup"], false);
  assert.equal(after.values["cloud.syncLoopEnabled"], false);
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.interval_minutes, 1);
  assert.equal(status.schedule.enabled, false);
  assert.equal(status.schedule.skipped_reason, "loop_disabled");

  console.log("同步调度宿主回归通过：默认关闭 / 配置读写 / 登录态门槛 / 非法值拒绝 / 宿主规则触发器跟随间隔 / 重置回落 / sync-status.schedule 实时跟随");
} finally {
  for (const dispose of cleanups.reverse()) {
    try { dispose(); } catch { /* ignore */ }
  }
  rmSync(home, { recursive: true, force: true });
}
