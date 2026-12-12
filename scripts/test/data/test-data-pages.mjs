/**
 * 「数据」合并页（浏览 + 数据备份）的渲染冒烟测试（不启动 DSH）。
 *
 * 背景：0.25.0 把两个页面合并后，路由分支直接调用了 dataPages() 工厂，工厂内部的
 * useState 记到了 WorkbenchPage 账上，首页切到数据页时 hook 数量变化，抛 React #310、
 * 整页白屏。修复后合并页必须按组件挂载（DataPagesView），这里守住三件事：
 *
 * 1. 模块导出的是组件壳，路由分支只能 jsx.jsx(DataPagesView, …)、不能直接调用工厂；
 * 2. 服务端渲染默认落在「浏览」页签，备份面板不挂载（惰性），来回收配置中心的问题不会复发；
 * 3. initialTab="backup"（#/backup 兼容入口、插件页「先备份」）直接选中备份页签，
 *    浏览面板 hidden，备份面板挂 PreferenceView 的加载态。
 *
 * 边界：仓库没有 jsdom/react-test-renderer，React #310 是「两次渲染之间 hook 数量变化」的
 * 客户端行为，服务端单次渲染抓不到；这条只能靠实机切路由验证，测试只守住上面的结构契约。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const React = require("react");
const jsxRuntime = require("react/jsx-runtime");
const { renderToString } = require("react-dom/server");
const DataPages = require("../../../packages/shell/client/pages/data/data-pages.cjs");

// data-view 渲染时会把样式挂到 document.head，Node 里给个最小实现。
globalThis.document = globalThis.document || {
  getElementById: () => null,
  createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
  head: { appendChild() {} },
};

const deps = {
  jsx: jsxRuntime,
  React: React,
  api: { post: async () => ({ ok: true, result: { values: {} } }) },
  lang: "zh",
  t: (key) => key,
  head: (title, desc, icon) => jsxRuntime.jsx("div", { className: "wb-page-head", "data-icon": icon, children: title + "|" + (desc || "") }),
  addons: [],
};

// 1. 形状：必须导出组件壳，且路由分支用元素挂载（直接调用工厂就会把 hook 挂到宿主页上）。
assert.equal(typeof DataPages.DataPagesView, "function", "必须导出 DataPagesView 组件壳");
assert.deepEqual(DataPages.TABS, ["data", "backup"], "页签顺序：浏览在前、备份在后");
const clientSource = require("node:fs").readFileSync(
  new URL("../../../packages/shell/client/client.js", import.meta.url),
  "utf8",
);
assert.ok(
  clientSource.includes("DataPages.DataPagesView"),
  "路由分支必须按组件挂载 DataPagesView",
);
assert.ok(
  !/DataPages\.dataPages\(\s*\{/.test(clientSource),
  "路由分支不得直接调用 DataPages.dataPages()（工厂内含 hooks，会抛 React #310）",
);

function render(props) {
  return renderToString(jsxRuntime.jsx(DataPages.DataPagesView, Object.assign({}, deps, props)));
}

// 2. 默认落在「浏览」页签；备份面板惰性挂载（不出现 panel-backup）。
const browse = render({});
assert.ok(browse.includes("wb-data-page"), "合并页必须有 .wb-data-page 容器");
assert.ok(browse.includes("wb-page-tabs"), "合并页必须渲染页签栏");
assert.ok(browse.includes("wb-data-tab-data") && browse.includes("wb-data-tab-backup"), "两枚页签都要有 id");
assert.ok(browse.includes('aria-selected="true"'), "必须有一枚页签处于选中态");
assert.ok(
  browse.indexOf('id="wb-data-tab-data" aria-selected="true"') >= 0 ||
    /id="wb-data-tab-data"[^>]*aria-selected="true"/.test(browse),
  "默认选中的必须是「浏览」页签",
);
assert.ok(browse.includes("wb-data-panel-data"), "浏览面板必须渲染");
assert.ok(!browse.includes('id="wb-data-panel-backup"'), "备份面板在第一次切过去之前不得挂载");
assert.ok(!browse.includes("wb-data-tab-data\" aria-selected=\"true\" tabindex=\"-1\""), "选中页签要能 Tab 到");
const browseHead = browse.match(/wb-page-head/);
assert.ok(browseHead, "合并页必须保留页头");

// 3. 兼容入口：initialTab="backup" 直接选中备份页签，浏览面板 hidden，备份面板挂加载态。
const backup = render({ initialTab: "backup" });
assert.ok(/id="wb-data-tab-backup"[^>]*aria-selected="true"/.test(backup), "initialTab=backup 时必须选中备份页签");
assert.ok(/id="wb-data-panel-data"[^>]*hidden/.test(backup), "备份页签下浏览面板必须隐藏而不是卸载");
assert.ok(backup.includes("wb-data-panel-backup"), "备份页签必须挂载备份面板");
assert.ok(!/id="wb-data-panel-backup"[^>]*hidden/.test(backup), "备份页签下备份面板必须可见");
assert.ok(backup.includes("loading"), "PreferenceView 未读到配置前应渲染加载态");

console.log("DATA PAGES TEST PASS {tabs:2, default:browse, lazyBackup:true, backupEntry:true}");
