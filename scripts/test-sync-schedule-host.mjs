/**
 * 同步调度配置的宿主级回归（不启动 DSH）：
 * 配置页新增三项能否读写、非法值是否被拒、/sync/status.schedule 是否跟着变。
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

try {
  const shell = await import("../packages/shell/lib/index.js");
  await shell.apply(fakeCtx);
  assert.ok(host && webRoute, "宿主未注册 workbench 或 HTTP 路由");

  // ① 配置项已在「云端」组，默认值与渲染类型正确。
  const state = await call("wb.configGet", {});
  const byId = new Map(state.items.map((item) => [item.id, item]));
  for (const [id, type, value] of [
    ["cloud.syncOnStartup", "boolean", true],
    ["cloud.syncLoopEnabled", "boolean", true],
    ["cloud.syncIntervalMinutes", "number", 1],
  ]) {
    const item = byId.get(id);
    assert.ok(item, "缺少配置项：" + id);
    assert.equal(item.type, type, id + " 控件类型不对");
    assert.equal(item.group, "云端", id + " 不在云端分组");
    assert.equal(state.values[id], value, id + " 默认值不对");
  }
  assert.equal(byId.get("cloud.syncIntervalMinutes").min, 1);
  assert.equal(byId.get("cloud.syncIntervalMinutes").max, 720);

  // ② 保存后立刻反映到 /sync/status.schedule，不需要重启或等待。
  let status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.ok(status.schedule, "sync/status 未带 schedule");
  assert.equal(status.schedule.enabled, false, "未登录时循环同步不应该被排上");
  assert.equal(status.schedule.skipped_reason, "not_logged_in");
  assert.equal(status.schedule.interval_minutes, 1);

  await call("wb.configSet", { values: { "cloud.syncIntervalMinutes": 7 } });
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.interval_minutes, 7, "改间隔后状态未同步");

  // ③ 关闭循环开关：状态变成暂停，原因指向开关。
  await call("wb.configSet", { values: { "cloud.syncLoopEnabled": false } });
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.enabled, false);
  assert.equal(status.schedule.skipped_reason, "loop_disabled");
  assert.equal(status.schedule.next_run_at, null);

  // ④ 非法间隔被拒绝，且不会写坏配置。
  let rejected = "";
  try {
    await host.invoke("wb.configSet", { values: { "cloud.syncIntervalMinutes": 0 } }, "ui");
  } catch (error) {
    rejected = String((error && error.message) || error);
  }
  assert.match(rejected, /cloud\.syncIntervalMinutes/, "0 分钟应被拒绝，实际：" + rejected);
  assert.equal((await call("wb.configGet", {})).values["cloud.syncIntervalMinutes"], 7);

  // ⑤ 重置回默认值后调度配置跟着回落。
  await call("wb.configReset", { ids: ["cloud.syncIntervalMinutes", "cloud.syncLoopEnabled"] });
  const after = await call("wb.configGet", {});
  assert.equal(after.values["cloud.syncIntervalMinutes"], 1);
  assert.equal(after.values["cloud.syncLoopEnabled"], true);
  status = (await api("GET", "/workbench/api/sync/status")).payload;
  assert.equal(status.schedule.interval_minutes, 1);
  assert.equal(status.schedule.enabled, false);
  assert.equal(status.schedule.skipped_reason, "not_logged_in");

  console.log("同步调度宿主回归通过：配置读写 / 非法值拒绝 / 重置回落 / sync-status.schedule 实时跟随");
} finally {
  for (const dispose of cleanups.reverse()) {
    try { dispose(); } catch { /* ignore */ }
  }
  rmSync(home, { recursive: true, force: true });
}
