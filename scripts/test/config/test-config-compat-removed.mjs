/**
 * 0.19.x 配置兼容层下线回归（不启动 DSH）。
 *
 * 七个业务插件（tasks/tags/sites/storage/mail/message/danmaku）各自曾保留 8 个
 * <域>.configGet / configSet / configReset / configOptions / configScheme* 兼容 action，
 * 现在必须彻底消失；配置与方案只由宿主 wb.configCenter* 提供，且原有读写语义不变。
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-config-removed-"));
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

function assert(cond, msg) { if (!cond) throw new Error("ASSERT: " + msg); }

const DOMAINS = [
  ["tasks", "wb-addon-tasks", "packages/addons/tasks/lib/index.js"],
  ["tags", "wb-addon-tags", "packages/addons/tags/lib/index.js"],
  ["sites", "wb-addon-sites", "packages/addons/sites/lib/index.js"],
  ["storage", "wb-addon-storage", "packages/addons/storage/lib/index.js"],
  ["mail", "wb-addon-mail", "packages/addons/mail/lib/index.js"],
  ["message", "wb-addon-message", "packages/addons/message/lib/index.js"],
  ["danmaku", "wb-addon-danmaku", "packages/addons/danmaku/lib/index.js"],
];
const VERBS = ["configGet", "configSet", "configReset", "configOptions",
  "configSchemeCreate", "configSchemeRename", "configSchemeDelete", "configSchemeActivate"];

try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  assert(host, "workbench 服务未提供");
  for (const [, , mod] of DOMAINS) {
    const addon = await import("../../../" + mod);
    addon.apply({ workbench: host, effect: fakeCtx.effect });
  }

  const list = (await host.invoke("actions.list", { detail: true }, "ui")).result;
  const names = new Set((list.actions || []).map((a) => a.name));
  assert(names.size > 0, "actions.list 没返回 action");
  for (const [short] of DOMAINS) {
    for (const verb of VERBS) {
      const name = short + "." + verb;
      assert(!names.has(name), "旧配置兼容 action 仍在 actions.list 里：" + name);
      let helped = false;
      try { await host.invoke("actions.help", { action: name }, "ui"); } catch { helped = true; }
      assert(helped, "旧配置兼容 action 仍能被 actions.help 找到：" + name);
    }
  }
  // 宿主元 action 必须还在。
  for (const name of ["wb.configCenterGet", "wb.configCenterSet", "wb.configCenterReset",
    "wb.configCenterSchemeCreate", "wb.configCenterSchemeRename", "wb.configCenterSchemeDelete", "wb.configCenterSchemeActivate"]) {
    assert(names.has(name), "宿主配置中心 action 缺失：" + name);
  }

  // 七个域的读取都仍可用。
  for (const [, domain] of DOMAINS) {
    const got = (await host.invoke("wb.configCenterGet", { domain }, "ui")).result;
    assert(got.domain === domain, domain + " 快照域 id 不对：" + got.domain);
    assert(got.declared && Array.isArray(got.declared.items) && got.declared.items.length > 0, domain + " 缺少配置声明项");
    assert(got.values && typeof got.values === "object", domain + " 缺少生效值");
  }

  // 写入、覆盖项与重置：tasks 的 list.pageSize 走一遍。
  const domain = "wb-addon-tasks";
  const before = (await host.invoke("wb.configCenterGet", { domain }, "ui")).result;
  assert(before.values["list.pageSize"] === 12, "list.pageSize 默认应为 12，实际 " + before.values["list.pageSize"]);
  const set = (await host.invoke("wb.configCenterSet", { domain, values: { "list.pageSize": 24 } }, "ui")).result;
  assert(set.values["list.pageSize"] === 24, "写入后生效值应为 24");
  assert(set.overrides["list.pageSize"] === 24, "overrides 应记录 list.pageSize");
  assert(set.changed.some((c) => c.key === "list.pageSize"), "changed 应报告 list.pageSize");
  const reset = (await host.invoke("wb.configCenterReset", { domain, keys: ["list.pageSize"] }, "ui")).result;
  assert(reset.values["list.pageSize"] === 12, "重置后应回到默认 12");
  assert(!("list.pageSize" in reset.overrides), "重置后不应再有覆盖项");

  // 方案：新建 → 改名 → 切回默认 → 删除。
  const created = (await host.invoke("wb.configCenterSchemeCreate", { domain, name: "回归方案", from: "default" }, "ui")).result;
  assert(created.activeSchemeId && created.schemes.some((s) => s.active && s.name === "回归方案"), "新建方案应自动激活");
  const schemeId = created.activeSchemeId;
  const renamed = (await host.invoke("wb.configCenterSchemeRename", { domain, id: schemeId, name: "改名方案" }, "ui")).result;
  assert(renamed.schemes.find((s) => s.id === schemeId).name === "改名方案", "方案改名应生效");
  const back = (await host.invoke("wb.configCenterSchemeActivate", { domain, id: null }, "ui")).result;
  assert(back.activeSchemeId === null, "id=null 应回到声明默认值");
  const deleted = (await host.invoke("wb.configCenterSchemeDelete", { domain, id: schemeId }, "ui")).result;
  assert(deleted.schemes.every((s) => s.id !== schemeId), "删除后方案不应再出现");

  console.log("CONFIG COMPAT REMOVED PASS {domains: 7, legacyActions: 56, hostRoundTrip: 'set/reset/scheme'}");
} finally {
  for (const fn of cleanups.reverse()) { try { fn(); } catch { /* 清理失败不影响结论 */ } }
  rmSync(home, { recursive: true, force: true });
}
