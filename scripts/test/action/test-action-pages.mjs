/**
 * 「Action」合并页（列表 + 审计）的渲染冒烟测试（不启动 DSH）。
 *
 * 背景：Action 权限页与审计日志页合并成同一个「Action」入口的两个页签——
 * 「列表」= 原 Action 权限，审计 = 原审计日志。这里守住四件事：
 *
 * 1. 模块导出组件壳，路由分支按组件挂载 ActionPagesView（直接调工厂会把 hook 挂到
 *    WorkbenchPage 上，切路由时抛 React #310）；
 * 2. 默认落在「列表」页签，审计面板惰性挂载（它挂载时会读一次配置中心）；
 * 3. initialTab="audit"（旧 route 标识 audit 的兼容入口）直接选中「审计」页签，列表面板 hidden 不卸载；
 * 4. 路由与首页入口都只剩一份：client.src.cjs 单分支同时接管 actions/audit，
 *    manageCards 不再有独立审计卡。
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const React = require("react");
const jsxRuntime = require("react/jsx-runtime");
const { renderToString } = require("react-dom/server");
const ActionPages = require("../../../packages/shell/client/pages/action/action-page.cjs");

// 共享视图渲染时会读 document（样式注入、焦点复位），Node 里给个最小实现。
globalThis.document = globalThis.document || {
  getElementById: () => null,
  createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
  head: { appendChild() {} },
};

const deps = {
  jsx: jsxRuntime,
  React: React,
  api: { post: async () => ({ ok: true, result: { values: {}, domains: [], actions: [] } }) },
  lang: "zh",
  t: (key) => key,
  head: (title, desc, icon) => jsxRuntime.jsx("div", { className: "wb-page-head", "data-icon": icon, children: title + "|" + (desc || "") }),
  onBack() {},
  display: { width: 1280 },
};

// 1. 形状：必须导出组件壳，且路由分支用元素挂载（直接调用工厂就会把 hook 挂到宿主页上）。
assert.equal(typeof ActionPages.ActionPagesView, "function", "必须导出 ActionPagesView 组件壳");
assert.deepEqual(ActionPages.TAB_IDS, ["list", "audit"], "页签顺序：列表在前、审计在后");
const clientSource = fs.readFileSync(
  new URL("../../../packages/shell/client/pages/workbench/page.cjs", import.meta.url),
  "utf8",
);
assert.ok(clientSource.includes("require(\"../action/action-page.cjs\").ActionPagesView"), "路由分支必须按组件挂载 ActionPagesView");
assert.ok(/route === "actions" \|\| route === "audit"/.test(clientSource), "actions 与 audit 两个旧路径必须落到同一个合并页");
assert.ok(!/ActionPages\.actionPages\(\s*\{/.test(clientSource), "路由分支不得直接调用工厂（会抛 React #310）");
const systemPages = fs.readFileSync(
  new URL("../../../packages/shell/client/chrome/system-pages.cjs", import.meta.url),
  "utf8",
);
assert.ok(!/card\("audit"/.test(systemPages), "首页管理卡不得再有独立审计入口");
assert.ok(/card\("actions", "[^"]*", t\("tab_action"\), t\("action_desc"\)\)/.test(systemPages), "首页只剩一张 Action 卡");

function render(props) {
  return renderToString(jsxRuntime.jsx(ActionPages.ActionPagesView, Object.assign({}, deps, props)));
}

// 2. 默认落在「列表」页签；审计面板惰性挂载。
const list = render({});
assert.ok(list.includes("wb-action-page"), "合并页必须有 .wb-action-page 容器");
assert.ok(list.includes("wb-page-tabs"), "合并页必须渲染页签栏");
assert.ok(list.includes("wb-action-tab-list") && list.includes("wb-action-tab-audit"), "两枚页签都要有 id");
assert.ok(/id="wb-action-tab-list"[^>]*aria-selected="true"/.test(list), "默认选中的必须是「列表」页签");
assert.ok(list.includes("wb-action-panel-list"), "列表页签必须渲染列表面板");
assert.ok(!list.includes('id="wb-action-panel-audit"'), "审计面板在第一次切过去之前不得挂载");
assert.ok(list.includes("wb-page-head"), "合并页必须保留页头");
assert.ok(list.includes('data-wb-variant="action.wide"'), "1280 宽落到合并页宽档壳");

// 3. 兼容入口：initialTab="audit"（旧 route 标识 audit）直接选中「审计」页签，列表面板 hidden 不卸载。
const audit = render({ initialTab: "audit" });
assert.ok(/id="wb-action-tab-audit"[^>]*aria-selected="true"/.test(audit), "initialTab=audit 时必须选中审计页签");
assert.ok(/id="wb-action-panel-list"[^>]*hidden/.test(audit), "审计页签下列表面板必须隐藏而不是卸载");
assert.ok(audit.includes("wb-action-panel-audit"), "审计页签必须挂载审计面板");

// 4. 三档壳：390 宽落到合并页窄档，顶栏只有返回 + 标题，页签另起一行。
const narrow = render({ display: { width: 390 } });
assert.ok(narrow.includes('data-wb-variant="action.narrow"'), "390 宽落到合并页窄档壳");
assert.ok(narrow.includes("wbh-top-title"), "窄档顶栏要有标题");
assert.ok(narrow.includes("wbh-action-tabs"), "窄档页签单独一行");
assert.ok(narrow.includes("wbh-action-body"), "窄档内容区");
assert.ok(!/wb-page-head/.test(narrow), "窄档不渲染宽档页头");

console.log("ACTION PAGES TEST PASS {tabs:2, default:list, lazyAudit:true, auditEntry:true, narrow:true}");
