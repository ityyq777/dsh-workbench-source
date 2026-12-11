/**
 * 宿主「数据」「配置」两页的渲染冒烟测试（不启动 DSH）。
 *
 * 背景：`createDataView()` 返回的是 `{ DataView, DOMAIN }`，不是组件本身；
 * 直接把它塞进 jsx 会触发 React #130（元素类型是对象），整个工作台白屏。
 *
 * A. 结构断言：用假 jsx 搭出两页的元素树，逐个节点断言 type 是字符串或函数。
 * B. 真 React 渲染：用 react-dom/server 真渲染加载态、配置就绪态（含开关与数字输入）
 *    与错误态，能抓出 hook 用法、Props 契约这类「假 jsx 看不出」的问题。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const HostPages = require("../../../packages/shell/client/host-pages.cjs");
const DomainsMod = require("../../../packages/shell/client/host-config-domains.cjs");
const React = require("react");
const jsxRuntime = require("react/jsx-runtime");
const { renderToString } = require("react-dom/server");

// data-view 在渲染时会把样式挂到 document.head，Node 里给个最小实现。
globalThis.document = globalThis.document || {
  getElementById: () => null,
  createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
  head: { appendChild() {} },
};

const fakeJsx = {
  jsx: (type, props, key) => ({ type, props: props || {}, key }),
  jsxs: (type, props, key) => ({ type, props: props || {}, key }),
};

function reactStub() {
  return {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }),
    Fragment: "Fragment",
  };
}

function walk(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit);
    return;
  }
  visit(node);
  const children = node.props && node.props.children !== undefined ? node.props.children : node.children;
  walk(children, visit);
}

function assertRenderable(tree, pageName, minNodes = 4) {
  let count = 0;
  walk(tree, (node) => {
    if (node.type === undefined) return;
    count += 1;
    assert.ok(
      typeof node.type === "string" || typeof node.type === "function",
      pageName + " 出现无法渲染的元素类型（" + typeof node.type + "）：" + String(node.type),
    );
  });
  assert.ok(count >= minNodes, pageName + " 应该渲染出元素树，实际仅 " + count + " 个节点");
}

const deps = {
  jsx: fakeJsx,
  React: reactStub(),
  api: { post: async () => ({ ok: true, result: {} }) },
  lang: "zh",
  t: (key) => key,
  head: (title, desc) => fakeJsx.jsx("div", { className: "wb-page-head" }, title + (desc || "")),
};

// A. 结构：加载态两页
assertRenderable(HostPages.dataPage(deps), "数据页");
assertRenderable(HostPages.configPage(deps), "配置页");

const readyState = {
  ready: true,
  items: [
    { id: "audit.recordReads", group: "审计", label: "记录读取", description: "是否记录读操作", type: "boolean" },
    { id: "audit.retentionDays", group: "审计", label: "保留天数", description: "默认 180", type: "number", min: 7, max: 3650, step: 1 },
  ],
  values: { "audit.recordReads": true, "audit.retentionDays": 120 },
  overrides: { "audit.retentionDays": 120 },
  error: "",
};
const noopView = { state: readyState, busy: false, toast: "", onSave: () => {}, onReset: () => {} };
const readyTree = HostPages.configBody(deps, noopView);
assertRenderable(readyTree, "配置页就绪态", 4);
// 合并后宿主配置不再是页面顶层的卡片，而是主从面板目录首项的右栏内容：
// 假 jsx 看不到组件内部，直接拿到 host.pane 断言它仍然完整渲染。
const readyPanel = elements(readyTree, n => n.type === DomainsMod.DomainsConfig)[0];
assert.ok(readyPanel, "配置页必须挂载主从面板");
assert.ok(readyPanel.host && readyPanel.host.key, "宿主项必须作为目录项交给主从面板");
assert.equal(readyPanel.host.key, "wb-shell", "宿主项使用固定 key，避免和业务域撞键");
assert.ok(readyPanel.host.pane, "宿主项必须带右栏内容");
assertRenderable(readyPanel.host.pane, "宿主配置面板", 3);
assert.ok(
  elements(readyPanel.host.pane, n => n.props?.title === "审计").length > 0,
  "宿主项右栏必须把审计分组交给折叠面板",
);

// 业务域配置区块：宿主 action 回执是 { ok, result } 外壳，页面必须先解包，
// 否则会把外壳当数据读 undefined.declared，整块配置区在渲染期抛错（曾经真的踩过）。
assert.equal(
  DomainsMod.unwrapReply({ ok: true, result: { domains: [{ domain: "wb-addon-tasks" }] } }, "wb.configCenterDomains").domains.length,
  1,
  "配置区块必须解开 result 外壳再读 domains",
);
assert.deepEqual(DomainsMod.unwrapReply({ domains: [] }, "x"), { domains: [] }, "直接返回业务数据时应原样透传");
assert.throws(() => DomainsMod.unwrapReply({ ok: false, error: "域 wb-addon-x 没有声明配置" }, "x"), /没有声明配置/, "失败回执要抛出可读错误");
// 插件配置区块按声明条件过滤：条件不满足的项不渲染、整组隐藏后不留空折叠块。
const domainT = {
  loading: "loading", noItems: "none", groupDefault: "其它", groupMeta: "{n} 项", localOnly: "local",
  resetDefault: "恢复默认", schemeNone: "默认", schemeDefaultHint: "", schemeSyncedHint: "",
  schemeConfirmDelete: "", schemeFromDefault: "", directory: "域",
};
const paneData = {
  domain: "wb-addon-demo",
  declared: {
    groups: [{ key: "g", title: "组", order: 0 }],
    items: [
      { key: "switch.on", name: "开关", group: "g", uiType: "switch", valueType: "boolean", default: false, order: 0 },
      { key: "num.n", name: "数字", group: "g", uiType: "slider", valueType: "number", default: 1, min: 0, max: 9, order: 1,
        condition: { dependent_config_key: "switch.on", condition_value: true } },
    ],
    localOnly: false,
  },
  values: { "switch.on": false, "num.n": 3 },
  overrides: { "num.n": 3 }, schemes: [], activeSchemeId: null,
};
const paneProps = { t: domainT, data: paneData, busy: false, lang: "zh", onSave() {}, onReset() {}, onScheme() {} };
const paneClosed = DomainsMod.domainPane(paneProps);
assert.equal(elements(paneClosed, n => n.props?.className === "wbh-config-row").length, 1, "条件不满足的插件配置项不应渲染");
paneData.values["switch.on"] = true;
const paneOpen = DomainsMod.domainPane(paneProps);
assert.equal(elements(paneOpen, n => n.props?.className === "wbh-config-row").length, 2, "条件满足后插件配置项回来");

let hasDomainsBlock = false;
walk(HostPages.configBody(deps, noopView), (node) => { if (node.type === DomainsMod.DomainsConfig) hasDomainsBlock = true; });
assert.ok(hasDomainsBlock, "配置页必须挂载业务域配置区块，否则插件配置下线后无处可配");
assert.ok(
  elements(HostPages.configBody(deps, noopView), n => n.type === require("../../../packages/shell/client/cloud-settings.cjs")).length === 0,
  "云端设置卡必须移进宿主项，不能再作为页面顶层卡片",
);

// B. 真 React 渲染
const realDeps = {
  jsx: jsxRuntime,
  React,
  api: { post: async () => ({ ok: true, result: {} }) },
  lang: "zh",
  t: (key) => key,
  head: (title, desc) => React.createElement("div", { className: "wb-page-head" }, title + "|" + (desc || "")),
};

const dataHtml = renderToString(HostPages.dataPage(realDeps));
assert.ok(dataHtml.includes("wbh-data"), "数据页应渲染出共享数据视图：" + dataHtml.slice(0, 200));
assert.ok(dataHtml.includes("wb-page-head"), "数据页应带页头");

const configHtml = renderToString(HostPages.configBody(realDeps, noopView));
assert.ok(configHtml.includes("wbctl-switch"), "配置页应渲染共享开关控件");
assert.ok(configHtml.includes("wbctl-num"), "配置页应渲染共享数字输入");
assert.ok(configHtml.includes('role="switch"'), "开关应是 role=switch");
assert.ok(configHtml.includes('value="120"'), "数字输入应带出当前值");
assert.ok(configHtml.includes("wb-disc"), "宿主各板块应统一使用共享折叠面板");
assert.ok(configHtml.includes("wbh-config-group"), "宿主折叠块复用主从面板的分组钩子");

// 宿主三个板块（审计/数据备份/云端）都要收进折叠面板，云端用 bare 模式避免双层卡片。
const foldedState = {
  ready: true,
  items: [
    { id: "audit.recordReads", group: "审计", label: "记录读取", type: "boolean" },
    { id: "backup.exportFormat", group: "数据备份", label: "默认导出格式", type: "select" },
    { id: "cloud.syncOnStartup", group: "云端", label: "启动后补同步", type: "boolean" },
  ],
  values: {}, overrides: {}, schemes: [], scheme: null, error: "",
};
const foldedHtml = renderToString(HostPages.configBody(realDeps, { state: foldedState, busy: false, toast: "", onSave: () => {}, onReset: () => {} }));
assert.ok((foldedHtml.match(/class="wb-disc/g) || []).length >= 3, "审计/数据备份/云端三块都应是折叠面板：" + foldedHtml.slice(0, 300));
assert.ok(foldedHtml.includes("数据备份") && foldedHtml.includes("审计") && foldedHtml.includes("cloud_card_title"), "三个板块标题都要在折叠头里");
assert.ok(foldedHtml.includes("wbh-cloud-block"), "云端块在折叠面板内用 bare 模式渲染");

function ConfigPageWrapper() {
  return HostPages.configPage(realDeps);
}
const loadingHtml = renderToString(React.createElement(ConfigPageWrapper));
assert.ok(loadingHtml.includes("wb-page-head"), "配置页加载态应带页头");

const errorHtml = renderToString(
  HostPages.configBody(realDeps, { state: { ready: true, items: [], values: {}, overrides: {}, error: "读取配置失败" }, busy: false, toast: "", onSave: () => {}, onReset: () => {} }),
);
assert.ok(errorHtml.includes("读取配置失败"), "错误态应显示错误文案");

// 配置页必须以组件外壳交给路由渲染，直接调用会污染 WorkbenchPage 的 hook 链（React #310）。
assert(typeof HostPages.ConfigView === "function", "host-pages 应导出 ConfigView 组件外壳");
assert(
  jsxRuntime.jsx(HostPages.ConfigView, {}).type === HostPages.ConfigView,
  "ConfigView 应能作为组件类型交给 jsx 渲染",
);

// 备份页按表勾选：默认预选与导出请求使用同一组表；临时表列出来但勾不动。
const addons = [
  {
    id: "one", title: "one", version: "1", backup: { export: true },
    tableDefs: [{ name: "rows", label: "行", persistence: "persistent" }, { name: "logs", label: "日志", persistence: "ephemeral" }],
  },
  { id: "two", title: "two", version: "1", backup: { export: true }, tableDefs: [{ name: "items", label: "条目", persistence: "persistent" }] },
];
const backupTab = require("../../../packages/shell/client/backup-tab.cjs")(reactStub(), fakeJsx).BackupTab;
const previousFetch = globalThis.fetch;
const urls = [];
globalThis.fetch = async (url) => { urls.push(url); return { ok: false, status: 400, json: async () => ({}) }; };
try {
  const cases = [
    [null, "zip", { "one.rows": true, "one.logs": false, "two.items": true }, "one.rows,two.items"],
    [["two.items"], "json", { "one.rows": false, "one.logs": false, "two.items": true }, "two.items"],
    [[], "csv", { "one.rows": false, "one.logs": false, "two.items": false }, ""],
  ];
  for (const [ids, fmt, expected, refs] of cases) {
    const beforeOpen = urls.length;
    const tree = backupTab({ addons, t: deps.t, preferences: { "backup.tableIds": ids, "backup.exportFormat": fmt } });
    const checks = {}, radios = [];
    let run;
    walk(tree, (n) => {
      if (n.props && n.props["data-table"]) {
        let checked = false;
        walk(n, (m) => { if (m.type === "input" && m.props.type === "checkbox") checked = !!m.props.checked; });
        checks[n.props["data-table"]] = checked;
      }
      if (n.props?.role === "radio") radios.push(n.props["aria-checked"]);
      if (n.type === "button" && n.props.onClick?.name === "doExport") run = n.props;
    });
    assert.equal(urls.length, beforeOpen, "打开页面不自动导出");
    assert.deepEqual(checks, expected);
    assert.deepEqual(radios, ["zip", "json", "csv", "txt"].map((f) => f === fmt));
    run.onClick();
    if (refs) assert.equal(urls.at(-1), `/workbench/api/backup/export?tables=${refs}&format=${fmt}`);
    else assert.equal(urls.length, beforeOpen, "未选择表时不能提交导出");
  }
} finally { globalThis.fetch = previousFetch; }

// 账号与同步页打开后按方案读取列表；登录、同步与冲突裁决都是写操作，不能随方案自动执行。
const calls = [];
const syncApi = { get: async (path) => { calls.push(path); return path === "/account" ? { logged_in: true, mode: "shared" } : { ok: true }; }, post() { throw new Error("打开页面时发生写入"); } };
const hooks = { ...reactStub(), useEffect: (fn) => fn() };
const accountTab = require("../../../packages/shell/client/system-tabs.cjs")(hooks, fakeJsx, () => syncApi).AccountTab;
for (const limit of [7, 20, 100]) {
  accountTab({ t: deps.t, preferences: limit === 20 ? {} : { "cloud.conflictLimit": limit } });
  await Promise.resolve();
  assert.ok(calls.includes("/sync/conflicts?limit=" + limit));
}
// 配置卡读取已保存模式，选择草稿不写入；只有保存按钮提交连接参数。
const CloudSettings = require("../../../packages/shell/client/cloud-settings.cjs");
assert.ok(configHtml.includes("wbh-cloud-block"), "配置页必须挂载云端类型编辑器（折叠块内 bare 渲染）");
function mountHooks() {
  const state = [];
  let cursor = 0, first = true;
  const react = { ...reactStub(), useState(initial) {
    const slot = cursor++;
    if (!(slot in state)) state[slot] = initial;
    return [state[slot], next => { state[slot] = typeof next === 'function' ? next(state[slot]) : next; }];
  }, useEffect(fn) { if (first) fn(); } };
  return { react, render(fn) { cursor = 0; const tree = fn(); first = false; return tree; } };
}
function elements(tree, match) { const hits = []; walk(tree, n => { if (match(n)) hits.push(n.props); }); return hits; }
for (const saved of [undefined, 'none', 'private', 'shared']) {
  const mode = saved || 'none', mount = mountHooks(), writes = [];
  const api = { get: async () => ({ ok: true, mode: saved, private: { url: 'https://test.invalid', has_secret: true } }),
    post: async (url, body) => { writes.push({ url, body }); return { ok: true, mode: body.mode }; } };
  const render = () => mount.render(() => CloudSettings({ ...deps, api, React: mount.react }));
  const first = render();
  assert.ok(elements(first, n => n.props?.children === 'cloud_save')[0].disabled);
  await Promise.resolve();
  const loaded = render();
  assert.equal(elements(loaded, n => n.props?.['aria-pressed'] === true)[0].children, 'cloud_mode_' + mode);
  elements(loaded, n => n.props?.children === 'cloud_mode_private')[0].onClick();
  const draft = render();
  assert.equal(elements(draft, n => n.props?.type === 'password')[0].value, '');
  assert.deepEqual(writes, []);
  elements(draft, n => n.props?.children === 'cloud_save')[0].onClick();
  assert.deepEqual(writes, [{ url: '/cloud/config', body: { mode: 'private', private: { url: 'https://test.invalid', secret: '', deviceName: '' } } }]);
}
// 云端偏好与「云端类型」合并成一张卡：配置页不再单独出「云端」卡，行注入卡内；
// 循环关闭时间隔锁住并给原因，仅本机时整组策略不可用——合并后仍要能看出「为什么不能改」。
const cfgState = {
  ready: true, error: "", schemes: [], scheme: null, overrides: {}, toast: "",
  items: [
    { id: "backup.exportFormat", type: "select", group: "数据备份", label: "默认导出格式", description: "", default: "zip" },
    { id: "cloud.conflictLimit", type: "number", group: "云端", label: "冲突列表条数", description: "", default: 20, min: 1, max: 100 },
    { id: "cloud.syncOnStartup", type: "boolean", group: "云端", label: "启动后补同步", description: "", default: false },
    { id: "cloud.syncLoopEnabled", type: "boolean", group: "云端", label: "循环同步", description: "", default: false },
    { id: "cloud.syncIntervalMinutes", type: "number", group: "云端", label: "循环间隔（分钟）", description: "", default: 1, min: 1, max: 720, condition: { dependent_config_key: "cloud.syncLoopEnabled", condition_value: true } },
  ],
  values: { "backup.exportFormat": "zip", "cloud.conflictLimit": 20, "cloud.syncOnStartup": false, "cloud.syncLoopEnabled": false, "cloud.syncIntervalMinutes": 1 },
};
const cfgView = { state: cfgState, busy: false, toast: "", onSave() {}, onReset() {}, onScheme() {} };
const cfgTree = HostPages.configBody(deps, cfgView);
const cfgHost = elements(cfgTree, n => n.type === DomainsMod.DomainsConfig)[0].host;
const cfgPane = cfgHost.pane;
assert.equal(elements(cfgPane, n => n.props?.children === "云端").length, 0, "「云端」分组不应再单独出卡");
assert.ok(elements(cfgPane, n => n.props?.title === "数据备份").length, "其它分组仍要独立成折叠块");
const cloudCardEl = elements(cfgPane, n => n.type === CloudSettings)[0];
assert.ok(cloudCardEl && typeof cloudCardEl.preferenceRows === "function", "云端类型卡应接收偏好行");
// 条件不满足 → 整行不渲染（不是禁用）；条件满足后回来，已保存值仍在。
const closedRows = cloudCardEl.preferenceRows({});
assert.equal(elements(closedRows, n => n.props?.label === "循环间隔（分钟）").length, 0, "循环关闭时间隔行必须隐藏");
cfgState.values["cloud.syncLoopEnabled"] = true;
const openRows = cloudCardEl.preferenceRows({});
const intervalCtl = elements(openRows, n => n.props?.label === "循环间隔（分钟）")[0];
assert.ok(intervalCtl, "循环打开后间隔行出现");
assert.equal(intervalCtl.disabled, false, "循环打开后间隔可改");
// 上下文键：cloud.mode 由云端卡注入，条件未满足时按隐藏处理（不闪）。
const contextRows = HostPages.configRows(deps, cfgView, [
  { id: "cloud.conflictLimit", type: "number", group: "云端", label: "冲突列表条数", description: "", default: 20, min: 1, max: 100,
    condition: { dependent_config_key: "cloud.mode", condition_value: ["private", "shared"] } },
], { context: { "cloud.mode": "none" } });
assert.equal(contextRows.length, 0, "上下文键不满足时必须隐藏");
const ctxOpen = HostPages.configRows(deps, cfgView, [
  { id: "cloud.conflictLimit", type: "number", group: "云端", label: "冲突列表条数", description: "", default: 20, min: 1, max: 100,
    condition: { dependent_config_key: "cloud.mode", condition_value: ["private", "shared"] } },
], { context: { "cloud.mode": "private" } });
assert.equal(ctxOpen.length, 1, "上下文键命中后应展示");
// 旧的整组禁用能力保留（插件页等仍可显式禁用）。
const offRows = HostPages.configRows(deps, cfgView, cfgState.items.filter(i => i.group === "云端"), { disabled: true });
assert.equal(elements(offRows, n => n.props?.label === "循环同步")[0].disabled, true, "显式 disabled 时整组禁用");

// 合并卡的条件展示：仅本机时整段「同步策略」隐藏（只留说明），有云端时渲染行并把
// 模式作为上下文键传下去（cloud.mode 白名单），避免页面再手写一份判断。
for (const saved of [undefined, 'none', 'private', 'shared']) {
  const mount = mountHooks();
  const api = {
    get: async (path) => path === '/cloud/config'
      ? { ok: true, mode: saved, private: { url: 'https://test.invalid', has_secret: true } }
      : { ok: true, schedule: { enabled: false, interval_minutes: 1, skipped_reason: 'loop_disabled' } },
    post: async () => ({ ok: true }),
  };
  const seen = [];
  const render = () => mount.render(() => CloudSettings({
    ...deps, api, React: mount.react,
    preferenceRows: (options) => {
      seen.push(options || {});
      return (options && options.context && options.context['cloud.mode'] === 'none')
        ? [] : [mount.react.createElement('div', { className: 'strategy-row' })];
    },
  }));
  render(); await Promise.resolve(); const loaded = render();
  const mode = saved || 'none';
  // 行由声明条件决定：策略段始终问一次表单，仅本机时拿到空数组，只留一句说明。
  assert.ok(seen.length >= 1, '策略段应始终交给共享表单：' + saved);
  assert.equal(seen[seen.length - 1].context && seen[seen.length - 1].context['cloud.mode'], mode, '云端模式要作为上下文键传入');
  assert.equal(elements(loaded, n => n.props?.children === 'cloud_sync_none_hint').length, mode === 'none' ? 1 : 0, '仅本机只留说明');
  assert.equal(elements(loaded, n => n.props?.className === 'wb-hint wbh-schedule-line').length, mode === 'none' ? 0 : 1, '仅本机不显示调度状态行');
}

// 切换类型要先于保存生效：已保存 private、草稿切到仅本机时，策略行必须立刻收起（不必等保存）。
{
  const mount = mountHooks();
  const api = {
    get: async (path) => path === '/cloud/config'
      ? { ok: true, mode: 'private', private: { url: 'https://test.invalid', has_secret: true } }
      : { ok: true, schedule: { enabled: true, interval_minutes: 5, next_run_at: Date.now() + 60000 } },
    post: async () => ({ ok: true }),
  };
  const seen = [];
  const render = () => mount.render(() => CloudSettings({
    ...deps, api, React: mount.react,
    preferenceRows: (options) => {
      seen.push(options || {});
      return (options && options.context && options.context['cloud.mode'] === 'none')
        ? [] : [mount.react.createElement('div', { className: 'strategy-row' })];
    },
  }));
  render(); await Promise.resolve();
  const loaded = render();
  assert.equal(seen[seen.length - 1].context['cloud.mode'], 'private');
  elements(loaded, n => n.props?.children === 'cloud_mode_none')[0].onClick();
  const switched = render();
  assert.equal(seen[seen.length - 1].context['cloud.mode'], 'none', '切到仅本机后上下文立即变化（草稿即生效）');
  assert.equal(elements(switched, n => n.props?.children === 'cloud_sync_none_hint').length, 1, '切到仅本机后要给出说明');
}

for (const [mode, logged] of [['none', false], ['private', true], ['shared', false], ['shared', true]]) {
  const mount = mountHooks();
  const api = { get: async path => path === '/account' ? { ok: true, mode, logged_in: logged } : { ok: true }, post() { throw new Error('打开账号页不能发起写入'); } };
  const tab = require('../../../packages/shell/client/system-tabs.cjs')(mount.react, fakeJsx, () => api).AccountTab;
  let jumped = false;
  const render = () => mount.render(() => tab({ t: deps.t, openConfig() { jumped = true; } }));
  render(); await Promise.resolve(); const page = render();
  assert.equal(elements(page, n => n.type === CloudSettings).length, 0);
  elements(page, n => n.props?.children === 'cloud_open_config')[0].onClick(); assert.ok(jumped);
  for (const [name, visible] of [['login', mode === 'shared' && !logged], ['logout', mode === 'shared' && logged]])
    assert.equal(elements(page, n => n.type === 'button' && n.props.children === name).length, Number(visible));
  // 立即同步按钮 0.27 起收进 SyncPanel（同步与冲突合并面板）：假 jsx 不展开函数组件，改判面板是否挂上。
  assert.equal(elements(page, n => typeof n.type === 'function' && n.type.name === 'SyncPanel').length, Number(logged), '已登录才挂同步面板');
}
// 首屏：/account 还没回来（云端地址配错时会很久）也要先把本机部分画出来。
// 事故形态是整页只剩一个「…」，用户既看不到云端类型也看不到本机设备。
{
  const mount = mountHooks();
  const api = {
    get: (path) => path === '/device'
      ? Promise.resolve({ ok: true, cloud_mode: 'private', device_id: 'd1' })
      : new Promise(() => {}),
    post() { throw new Error('打开账号页不能发起写入'); },
  };
  const tab = require('../../../packages/shell/client/system-tabs.cjs')(mount.react, fakeJsx, () => api).AccountTab;
  const first = mount.render(() => tab({ t: deps.t, openConfig() {} }));
  const texts = JSON.stringify(first);
  assert.ok(texts.includes('cloud_connecting'), '首屏云端段必须显示「正在连接」');
  assert.equal(elements(first, n => n.props?.['data-wb-state'] === 'cloud-pending').length, 1, '首屏要有连接中卡片');
  assert.equal(elements(first, n => typeof n.type === 'function' && n.type.name === 'DeviceCard').length, 1, '首屏要有本机设备卡');
  assert.equal(elements(first, n => n.type === 'input').length, 0, '首屏不该先摆登录表单（还不知道云端类型）');
  // /account 直接失败（不是后端返回 ok:false，而是请求本身挂掉）：也要落到可重试的失败卡。
  const failMount = mountHooks();
  const failApi = { get: (path) => path === '/device' ? Promise.resolve({ ok: true }) : Promise.reject(new Error('network down')), post() { throw new Error('no write'); } };
  const failTab = require('../../../packages/shell/client/system-tabs.cjs')(failMount.react, fakeJsx, () => failApi).AccountTab;
  failMount.render(() => failTab({ t: deps.t, openConfig() {} }));
  await Promise.resolve();
  const failed = failMount.render(() => failTab({ t: deps.t, openConfig() {} }));
  const failTexts = JSON.stringify(failed);
  assert.ok(failTexts.includes('cloud_read_failed'), '/account 请求失败要有失败卡');
  assert.ok(failTexts.includes('network down'), '失败卡要写出原因');
  assert.ok(failTexts.includes('cloud_retry'), '失败卡要能重试');
}
// 窄档账号页：摘要卡与「收起登录表单」开关从一开始就在结构里，宽度只由 [data-wb-lt760] 的 CSS 决定，
// 所以宽档规则不命中、外观不变；这里钉住结构，窄档样式在 test:host-narrow-pages 里一并核对。
{
  const mount = mountHooks();
  const api = { get: async path => path === '/account' ? { ok: true, mode: 'shared', logged_in: false } : { ok: true }, post() { throw new Error('打开账号页不能发起写入'); } };
  const tab = require('../../../packages/shell/client/system-tabs.cjs')(mount.react, fakeJsx, () => api).AccountTab;
  mount.render(() => tab({ t: deps.t, openConfig() {} }));
  await Promise.resolve();
  let page = mount.render(() => tab({ t: deps.t, openConfig() {} }));
  const summary = elements(page, n => n.props?.className === 'wb-card wb-acct-summary');
  assert.equal(summary.length, 1, '未登录也要有窄档摘要卡');
  assert.ok(JSON.stringify(summary[0]).includes('not_logged_in'), '摘要先回答「登录了没」');
  assert.ok(JSON.stringify(summary[0]).includes('sync_never'), '摘要要写上次同步（没同步过也要写出来）');
  const loginToggle = elements(page, n => n.type === 'button' && n.props?.className === 'wb-btn ghost wb-acct-login-toggle');
  assert.equal(loginToggle.length, 1, '登录表单要能收起');
  assert.equal(loginToggle[0]['aria-expanded'], false);
  assert.equal(elements(page, n => n.props?.className === 'wb-acct-login')[0]['data-collapsed'], '1', '登录表单默认收起');
  loginToggle[0].onClick();
  page = mount.render(() => tab({ t: deps.t, openConfig() {} }));
  assert.equal(elements(page, n => n.props?.className === 'wb-acct-login')[0]['data-collapsed'], '0', '点一次就展开登录表单');
  assert.equal(elements(page, n => n.type === 'button' && n.props?.className === 'wb-btn ghost wb-acct-login-toggle')[0]['aria-expanded'], true);
}

assert.ok(configHtml.includes("wbh-cfg-schemes"), "配置页应复用共享方案条");
// 首屏（业务域目录还没回来）就应该能操作宿主配置：目录里先只有宿主项且默认选中。
assert.ok(configHtml.includes('id="wbh-domain-tab-wb-shell"'), "首屏目录必须先渲染宿主项");
assert.ok(/id="wbh-domain-tab-wb-shell"[^>]*aria-selected="true"/.test(configHtml), "宿主项默认选中");
// C. 插件页：路由传进来的是宿主页面的 POST 通道（只有 api.post），必须先经 hostApi 适配。
const addonsPage = require("../../../packages/shell/client/addons-page.cjs");
assert.equal(typeof HostPages.hostApi, "function", "host-pages 应导出 hostApi 适配器");

const postOnlyApi = { post: async () => ({ ok: true, result: { rows: [{ id: "wb-addon-tasks", title: "任务", version: "5.5.3", installed: "5.5.3", update: { source: "npm", package: "dsh-workbench-tasks" }, managed: true }] } }) };
const adapted = HostPages.hostApi(postOnlyApi);
assert.equal(typeof adapted.call, "function", "hostApi 应把 POST 通道适配出 api.call");
assert.ok(!adapted.post, "hostApi 只暴露 call，避免页面混用两条通道");

// 用真 React 渲染加载态：页面必须在只有 POST 通道的 api 下也能渲染，不能抛 api.call is not a function。
function AddonsPageWrapper() {
  return addonsPage({ jsx: jsxRuntime, React, api: HostPages.hostApi(postOnlyApi), t: (key) => key, lang: "zh", head: (title, desc) => React.createElement("div", { className: "wb-page-head" }, title + "|" + (desc || "")) });
}
const addonsHtml = renderToString(React.createElement(AddonsPageWrapper));
assert.ok(addonsHtml.includes("wb-page-head"), "插件页应带页头");
assert.ok(addonsHtml.includes("wb-addons-bar"), "插件页应渲染统计条（加载态也在）：" + addonsHtml.slice(0, 160));
assert.ok(addonsHtml.includes("wb-addons-stats"), "统计条里要显示已注册插件数");
assert.ok(!addonsHtml.includes("wb-backup-toolbar"), "插件页不应复用备份页的工具栏类名");
// 共享 Btn 只读 props.children（第三个 jsx 参数是 key），漏传会渲染成空按钮——实机踩过一次。
const listHtml = renderToString(React.createElement(AddonsPageWrapper));
assert.ok(!/class="wb-btn[^"]*"><\/button>/.test(listHtml), "插件页不能渲染空按钮：" + listHtml.slice(0, 200));

// 共享 Btn/Notice 必须把子节点放进 props.children：调用方传的 h 可能是 react/jsx-runtime 的 jsx，
// 它的第三个参数是 key，用位置参数传文字会被当成 key 丢掉（宿主插件页的空按钮就是这么来的）。
const wbCommon = require("../../../packages/addons/lib/client-common.cjs")("wb");
const btnHtml2 = renderToString(jsxRuntime.jsx(wbCommon.Btn, { h: jsxRuntime.jsx, children: "复制命令" }));
assert.ok(btnHtml2.includes("复制命令"), "共享 Btn 在 jsx 运行时下也要渲染文字：" + btnHtml2);
const noticeHtml2 = renderToString(jsxRuntime.jsx(wbCommon.Notice, { h: jsxRuntime.jsx, text: "提示" }));
assert.ok(noticeHtml2.includes("提示"), "共享 Notice 在 jsx 运行时下也要渲染文字：" + noticeHtml2);
const fieldHtml2 = renderToString(jsxRuntime.jsx(wbCommon.Field, { h: jsxRuntime.jsx, label: "名称", children: "内容" }));
assert.ok(fieldHtml2.includes("名称") && fieldHtml2.includes("内容"), "共享 Field 在 jsx 运行时下也要渲染标签与内容：" + fieldHtml2);

// 业务域配置区块：主从布局（左侧域目录 + 右侧单域），左侧徽标与键盘切换、右侧分组折叠。
const domCopy = DomainsMod.COPY.zh;
const domainList = [
  { domain: "wb-addon-tasks", itemCount: 22, groupCount: 5, schemeCount: 2, activeSchemeId: "s1", activeSchemeName: "我的任务方案", overrideCount: 3, localOnly: false },
  { domain: "wb-addon-mail", itemCount: 11, groupCount: 6, schemeCount: 0, activeSchemeId: null, activeSchemeName: null, overrideCount: 0, localOnly: false },
];
let picked = "";
const dirTree = DomainsMod.domainDirectory({ t: domCopy, list: domainList, selected: "wb-addon-tasks", onSelect: (d) => { picked = d; } });
const tabs = [];
walk(dirTree, (node) => { if (node.props && node.props.role === "tab") tabs.push(node); });
assert.equal(tabs.length, 2, "域目录应与域一一对应：" + tabs.length);
assert.equal(tabs[0].props["aria-selected"], true, "选中的域必须 aria-selected=true");
assert.equal(tabs[0].props.tabIndex, 0, "选中项应可 Tab 聚焦");
assert.equal(tabs[1].props.tabIndex, -1, "未选中项不进 Tab 序列");
const dirText = JSON.stringify(tabs.map((n) => n.props.children));
assert.ok(dirText.includes("我的任务方案"), "目录项应显示当前方案名：" + dirText.slice(0, 160));
assert.ok(dirText.includes("已改 3 项"), "目录项应显示已改动项数徽标：" + dirText.slice(0, 160));
tabs[0].props.onKeyDown({ key: "ArrowDown", preventDefault() {} });
assert.equal(picked, "wb-addon-mail", "上下键应切换选中的域");
picked = "";
tabs[1].props.onKeyDown({ key: "Home", preventDefault() {} });
assert.equal(picked, "wb-addon-tasks", "Home 应回到第一个域");

// 目录首项是宿主：默认选中、键盘可从宿主进入业务域，宿主项带 is-host 便于和插件域区分。
const mergedList = [{ key: "wb-shell", label: "宿主", meta: "", badge: 0, host: true }].concat(
  domainList.map((d) => ({ key: d.domain, label: d.domain.replace(/^wb-addon-/, ""), meta: d.activeSchemeName || "默认值", badge: d.overrideCount })),
);
const mergedTabs = [];
walk(DomainsMod.domainDirectory({ t: domCopy, list: mergedList, selected: "wb-shell", onSelect: (k) => { picked = k; } }), (n) => {
  if (n.props && n.props.role === "tab") mergedTabs.push(n);
});
assert.equal(mergedTabs.length, 3, "目录应含宿主 + 两个业务域");
assert.equal(mergedTabs[0].props["aria-selected"], true, "宿主项默认选中");
assert.ok(String(mergedTabs[0].props.className).includes("is-host"), "宿主项要带 is-host");
picked = "";
mergedTabs[0].props.onKeyDown({ key: "ArrowDown", preventDefault() {} });
assert.equal(picked, "wb-addon-tasks", "从宿主项按下方向键进入第一个业务域");

const snapshot = {
  domain: "wb-addon-tasks",
  declared: {
    groups: [{ key: "list", title: "列表", order: 1 }],
    items: [
      { key: "list.pageSize", name: "每页条数", description: "列表分页大小", group: "list", uiType: "slider", valueType: "number", default: 12, min: 5, max: 100, step: 1 },
      { key: "list.compact", name: "紧凑模式", group: "list", uiType: "switch", valueType: "boolean", default: false },
    ],
  },
  values: { "list.pageSize": 20, "list.compact": true },
  overrides: { "list.pageSize": 20 },
  schemes: [],
  activeSchemeId: null,
  localOnly: false,
};
const paneHtml = renderToString(React.createElement(DomainsMod.domainPane, {
  t: domCopy, lang: "zh", busy: false, data: snapshot,
  schemeCopy: {}, onSave: () => {}, onReset: () => {}, onScheme: () => {},
}));
assert.ok(paneHtml.includes("列表"), "右栏应渲染分组标题：" + paneHtml.slice(0, 200));
assert.ok(paneHtml.includes("每页条数") && paneHtml.includes("紧凑模式"), "右栏应渲染组内配置项");
assert.ok(paneHtml.includes("wb-disc"), "分组应复用共享折叠面板（<details class=wb-disc>）");
assert.ok(paneHtml.includes("恢复默认"), "被覆盖的配置项应给出恢复默认入口");

// 懒加载口径：只对选中的域发 wb.configCenterGet，mount 时不能把每个域都拉一遍。
const domainsSrc = require("node:fs").readFileSync(new URL("../../../packages/shell/client/host-config-domains.cjs", import.meta.url), "utf8");
assert.ok(!/domains\.forEach\(function \(item\) \{ loadDomain/.test(domainsSrc), "不得在 mount 时并发读取所有域");
assert.ok(domainsSrc.includes("if (data[selected]) return;"), "切回已加载的域应命中缓存，不再请求");
assert.ok(domainsSrc.includes('var HOST_KEY = "wb-shell"'), "宿主项使用固定 key");
assert.ok(domainsSrc.includes("React.useState(hostKey)"), "打开页面默认选中宿主项");
assert.ok(!domainsSrc.includes("localStorage"), "不再记忆上次选中的域：每次打开配置页都先看到宿主配置");
assert.ok(domainsSrc.includes("if (!selected || selected === hostKey) return;"), "宿主项的数据由 host-pages 读取，不能发 configCenterGet");

// 主从布局样式：窄屏退化到 chips、只用主题 token。
const hostCss = require("../../../packages/shell/client/styles.cjs");
assert.ok(hostCss.includes(".wbh-domains-split{display:grid;grid-template-columns:minmax(0,212px) minmax(0,1fr)"), "左栏应为 212px 级固定列");
assert.ok(hostCss.includes("@media (max-width:900px)") && hostCss.includes(".wbh-domain-list{flex-direction:row"), "≤900px 应退化为横向 chips");
assert.ok(hostCss.includes(".wb-disc>summary"), "折叠面板共享样式必须随宿主样式一起注入");
// 只检查本次新增的主从布局样式：颜色必须全部走主题 token，不能写死色值。
const splitCss = hostCss.split("\n").filter((line) => /\.wbh-domain(?:-split|-list|-item|-pane)/.test(line)).join("\n");
assert.ok(splitCss.length > 200, "主从布局样式应已注入：" + splitCss.length);
assert.ok(!/#[0-9a-f]{3,8}\b/i.test(splitCss), "主从布局样式不得出现固定色值：" + splitCss);
assert.ok(/color-mix\(in oklab,var\(--wb-accent\)/.test(splitCss) || splitCss.includes("var(--wb-card)"), "选中态与背景应使用主题 token");

console.log("HOST PAGES TEST PASS：页面渲染、插件页、方案条、备份勾选与实际导出参数、云端冲突查询和手工边界");
