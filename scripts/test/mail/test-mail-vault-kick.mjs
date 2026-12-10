/**
 * 保险箱解锁 → 邮件即时同步（不启动 DSH、不连 IMAP）：
 * 1. 邮件插件注册 plugin-only 的 mail.onEvent（统一事件入口）并订阅 vault.unlocked；
 * 2. 事件到达后消费 action 被执行、能读到返回体，且没有账户时不打服务器；
 * 2a. autosync.onUnlock 关闭时消费入口直接跳过（不进入同步），恢复后继续正常消费；
 * 3. 保险箱侧在解锁成功后推事件（静态断言；真口令路径由保险箱自己的测试覆盖）。
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-mail-vault-"));
process.env.WB_HOME = home;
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

  const mail = await import("../../../packages/addons/mail/lib/index.js");
  mail.apply({ workbench: host, effect: fakeCtx.effect });

  // 宿主的发布按声明校验：解锁事件必须由一个声明过 vault.unlocked 的域发出，
  // 这里注册最小替身域模拟保险箱插件（不改真实保险箱代码）。
  let vaultApi = null;
  host.registerDomain({
    id: "wb-addon-vault",
    title: "保险箱（测试替身）",
    description: "只声明 vault.unlocked，用于模拟解锁广播。",
    category: "other",
    events: { publishes: [{ type: "vault.unlocked", description: "保险箱解锁成功" }] },
    setup: (api) => {
      vaultApi = api;
    },
  });
  assert(vaultApi, "测试替身域应拿到 setup api");

  // 1. 消费 action 存在、只允许插件来源。
  const schema = (await host.invoke("actions.list", { detail: true, domain: "wb-addon-mail" }, "ui")).result;
  const entry = schema.actions.find((a) => a.name === "mail.onEvent");
  assert(entry, "邮件应注册统一事件入口 mail.onEvent");
  assert(!schema.actions.some((a) => a.name === "mail.onVaultUnlocked"), "不应再为解锁事件保留专用 action");
  assert(
    Array.isArray(entry.origins) && entry.origins.length === 1 && entry.origins[0] === "plugin",
    "消费 action 的 origins 必须恰好是 [\"plugin\"]，实际：" + JSON.stringify(entry.origins),
  );

  const stats = host.events.stats();
  assert(Number(stats.queryDomains) >= 1, "邮件应声明订阅查询入口");

  // 2a. 开关默认开启；关掉后消费入口直接返回可读的跳过结果，不进入同步。
  const cfg0 = (await host.invoke("wb.configCenterGet", { domain: "wb-addon-mail" })).result;
  assert(cfg0.values["autosync.onUnlock"] === true, "autosync.onUnlock 默认应为 true");
  const off = await host.invoke("wb.configCenterSet", { domain: "wb-addon-mail", values: { "autosync.onUnlock": false } });
  assert(off.result.values["autosync.onUnlock"] === false, "autosync.onUnlock 应能写库为 false");
  const skipped = await host.invoke("mail.onEvent", { type: "vault.unlocked", eventId: "off-case" });
  assert(
    skipped.result && skipped.result.skipped === true && skipped.result.reason === "unlock-sync-off",
    "关闭后应直接跳过并给出原因，实际：" + JSON.stringify(skipped.result),
  );
  const offStatus = (await host.invoke("mail.autoSyncStatus", {})).result;
  assert(Array.isArray(offStatus.accounts) && offStatus.accounts.length === 0, "跳过时不应发起账户同步");
  const on = await host.invoke("wb.configCenterSet", { domain: "wb-addon-mail", values: { "autosync.onUnlock": true } });
  assert(on.result.values["autosync.onUnlock"] === true, "configReset/configSet 应能恢复 true");

  // 2. 推解锁事件：没有账户时应正常返回、不打服务器，投递最终 done。
  vaultApi.events.push("vault.unlocked", { at: Date.now() });
  const done = await waitFor(() => {
    const s = host.events.stats();
    return s.deliveries && (s.deliveries.pending || 0) === 0 && (s.deliveries.done || 0) >= 1 ? s : null;
  }, "解锁事件应被消费完");

  const status = (await host.invoke("mail.autoSyncStatus", {})).result;
  assert(Array.isArray(status.accounts), "即时同步后仍能读自动同步状态");
  assert(status.accounts.length === 0, "测试库没有邮箱账户");

  // 3. 保险箱侧在解锁成功后推事件。
  const vaultActions = readFileSync(new URL("../../../packages/addons/vault/lib/domain/actions.js", import.meta.url), "utf8");
  assert(vaultActions.includes('api.events.push("vault.unlocked"'), "保险箱解锁成功后应推 vault.unlocked 事件");

  console.log("MAIL VAULT KICK TEST PASS (deliveries done=" + (done.deliveries.done || 0) + ")");
} catch (error) {
  failed = true;
  console.error("MAIL VAULT KICK TEST FAIL: " + String((error && error.stack) || error));
} finally {
  for (const fn of cleanups.reverse()) {
    try { fn(); } catch { /* 收尾失败不影响结论 */ }
  }
  try { rmSync(home, { recursive: true, force: true }); } catch { /* 临时目录清不掉也不影响结论 */ }
}
process.exit(failed ? 1 : 0);
