/**
 * 客户端模块冒烟：用最小 DOM/React stub 加载宿主与三个业务客户端。
 * 不启动浏览器，只验证 DSH 模块形态、__WB_HOST__ 桥和 registerAddon。
 */
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { installSharedTable } from "../../shared/shared-table.mjs";

function reactStub() {
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
  // 插槽落点用 Component 继承出错误边界，stub 必须提供可用 .call 的构造器。
  function Component(props) { this.props = props; this.state = {}; }
  Component.prototype.setState = function (next) { this.state = Object.assign({}, this.state, next); };
  return {
    Component,
    createElement,
    useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn(), useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }), Fragment: "Fragment",
    // store 订阅改走 useSyncExternalStore：桩里直接读一次快照，订阅不触发重渲染。
    useSyncExternalStore: (_sub, get) => get(),
    forwardRef: (render) => render,
    createContext: (v) => ({ Provider: (p) => p, Consumer: () => null, _currentValue: v }),
    useContext: () => ({}), useId: () => "id",
  };
}
const react = reactStub();
const jsx = { jsx: react.createElement, jsxs: react.createElement, Fragment: "Fragment" };
const styles = [];
const document = {
  documentElement: { lang: "zh" },
  head: { appendChild: (el) => styles.push(el) },
  getElementById: () => null,
  createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
};
const sandbox = {
  console, setTimeout, clearTimeout, fetch: async () => ({ json: async () => ({ ok: true, domains: [] }) }),
  EventSource: function () { this.addEventListener = () => {}; },
  navigator: { language: "zh-CN" }, document,
};
sandbox.window = sandbox;
createContext(sandbox);
// 插件产物里的共享控件走 window.__WB_SHARED__，Node 里没有宿主，挂同一份实现。
installSharedTable(sandbox, { react, "react/jsx-runtime": jsx }, { document });
const errors = [];
const origError = console.error;
console.error = (...a) => { errors.push(a.join(" ")); origError(...a); };

function load(file, id) {
  runInContext(readFileSync(file, "utf8"), sandbox, { filename: file });
  const factory = sandbox.__ModuleLoader__.modules[id];
  if (typeof factory !== "function") throw new Error("module not loaded: " + id);
  return factory((name) => name === "react" ? react : name === "react/jsx-runtime" ? jsx : ({}));
}

try {
  const hostMod = load("packages/shell/client/client.js", "dsh-workbench");
  if (!hostMod || hostMod.name !== "workbench") throw new Error("bad host module");
  // 宿主客户端必须把 react-dom 留给运行时共享表（DSH 18.3.1）：
  // 内联会把 development 版带进产物、并与宿主那份互不兼容，这里守住这条边界。
  const hostSource = readFileSync("packages/shell/client/client.js", "utf8");
  if (/react-dom\.(development|production)\.js/.test(hostSource)) throw new Error("host client inlined react-dom");
  if (hostSource.indexOf('require("react-dom")') < 0) throw new Error('host client must require("react-dom") from host table');
  let mainSlot;
  const ctx = {
    effect: (fn) => { const d = fn(); if (typeof d === "function") return d; },
    locale: { register: () => () => {}, bind: () => (k) => k },
    slots: { inject: (name, cb) => { if (cb) cb(); }, register: (slot, render) => { if (slot.name === "main") mainSlot = render; return () => {}; } },
  };
  hostMod.apply(ctx);
  // 浅渲染实际主入口，保留路由 state，并执行首页和返回按钮真正的 onClick。
  const states = [];
  let cursor = 0;
  react.useState = initial => {
    const i = cursor++;
    if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
    return [states[i], value => { states[i] = typeof value === "function" ? value(states[i]) : value; }];
  };
  // 宿主内置页现在由 PageHost 按屏宽裁决到一个变体壳；宽档的壳是纯函数（首页沿用它原有的
  // 渲染路径），浅渲染不会自动进入函数组件，这里把这两层显式展开，断言仍然落在真实组件输出上。
  //
  // 这里的桩没有 display（首帧量不到宽度），PageHost 会按 host-variants.cjs 的
  // resolveHostVariant 返回宽档壳；所以凡是本测试点进去的页面，宽档壳都要登记进来，
  // 否则断言停在外壳元素上、看不到外壳内部的页头。插件页的宽档壳 addonsWide 只是
  // 一层转发（addonsWide → addonsPage），页头仍由 addonsPage 的 deps.head 渲染。
  // 账号与审计页另有一层 PreferenceView：它挂载时异步读一次配置中心，桩里没有真实定时器，
  // 直接把已知的 preferences 交给它的 component，断言仍落在真实的页面组件输出上。
    // Action 权限页多一层状态容器（actions-page.cjs 的 HostActionsPage）：它持有所选域与抽屉栈，
  // 桩里没有宽度，展开后落到宽档壳 actionsWide，页头仍由 deps.head 渲染。
  const HOST_SHELLS = new Set(["PageHost", "homeWide", "viewsWide", "dataWide", "queueWide", "addonsWide", "auditWide", "accountWide", "actionsWide"]);
  // 页面状态容器（actions-page.cjs 的 HostActionsPage、audit-page.cjs 的 HostAuditPage）各有
  // 自己的 useState 序列：与首页共用一个槽数组会把「已选域」「筛选条件」读到路由 state 上，
  // 所以给每次展开配一份独立状态池，只让路由 state 继续用宿主那份。
  function callWithOwnState(fn, props) {
    const pool = [];
    let i = 0;
    const local = Object.create(react);
    local.useState = initial => {
      const k = i++;
      if (!(k in pool)) pool[k] = typeof initial === "function" ? initial() : initial;
      return [pool[k], value => { pool[k] = typeof value === "function" ? value(pool[k]) : value; }];
    };
    return fn(Object.assign({}, props, { React: local }));
  }
  function renderPage() {
    cursor = 0;
    const el = mainSlot();
    let page = el.type(el.props);
    while (page && typeof page.type === "function") {
      const name = page.type.name;
      if (name === "HostActionsPage") { page = callWithOwnState(page.type, page.props); continue; }
      if (HOST_SHELLS.has(name)) { page = page.type(page.props); continue; }
      if (name === "PreferenceView" && typeof page.props.component === "function") {
        page = callWithOwnState(page.props.component, Object.assign({}, page.props, { preferences: {} }));
        continue;
      }
      break;
    }
    return page;
  }
  function* nodes(node) {
    if (!node || typeof node !== "object") return;
    yield node;
    for (const child of [node.props?.children].flat(Infinity)) yield* nodes(child);
  }
  for (const tab of ["tab_actions", "tab_audit", "tab_account"]) {
    const entry = [...nodes(renderPage())].find(n => n.type === "button" && [...nodes(n)].some(c => c.props?.children === tab));
    if (!entry) throw new Error("missing home entry: " + tab);
    entry.props.onClick();
    const page = [...nodes(renderPage())];
    if (!page.some(n => n.type === "h2" && n.props.children === tab)) throw new Error("missing heading: " + tab);
    page.find(n => n.props?.className === "wb-back").props.onClick();
    if (![...nodes(renderPage())].some(n => n.props?.className === "wb-hero")) throw new Error("return home failed: " + tab);
  }
  function entryOf(label) {
    return [...nodes(renderPage())].find(n => n.type === "button" && [...nodes(n)].some(c => c.props?.children === label));
  }
  // 合并页按组件挂载（DataPagesView）：浅渲染只展开到组件元素，不进入组件内部，
  // 这里按真实 props 调一次；并用独立的状态槽，避免与首页 WorkbenchPage 的 useState 索引串号。
  const dataStates = [];
  function mountData() {
    const page = [...nodes(renderPage())];
    const body = page[0];
    if (!body || typeof body.type !== "function") throw new Error("merged data page must be mounted as a component");
    const savedUseState = react.useState;
    let cursor2 = 0;
    react.useState = initial => {
      const i = cursor2++;
      if (!(i in dataStates)) dataStates[i] = typeof initial === "function" ? initial() : initial;
      return [dataStates[i], value => { dataStates[i] = typeof value === "function" ? value(dataStates[i]) : value; }];
    };
    try {
      return [...nodes(body.type(body.props))];
    } finally {
      react.useState = savedUseState;
    }
  }
  function dataPageNodes() {
    const list = mountData();
    if (!list.some(n => n.type === "h2" && n.props.children === "tab_data")) throw new Error("missing heading: tab_data");
    return list;
  }
  // 「数据」与「数据备份」合并为一页两页签：首页不再有独立备份入口，默认落在「浏览」页签。
  if (entryOf("tab_backup")) throw new Error("home still has a separate backup entry");
  const dataEntry = entryOf("tab_data");
  if (!dataEntry) throw new Error("missing home entry: tab_data");
  // 每次从别的路由重新进入数据页，都相当于组件重新挂载：清掉上一次留下的页签状态。
  dataStates.length = 0;
  dataEntry.props.onClick();
  let dataNodes = dataPageNodes();
  const dataTabs = () => dataNodes.filter(n => n.type === "button" && n.props?.role === "tab");
  let tabs = dataTabs();
  if (tabs.length !== 2) throw new Error("data page tabs = " + tabs.length);
  if (tabs[0].props.children !== "tab_data_browse" || tabs[1].props.children !== "tab_data_backup") throw new Error("unexpected data page tabs");
  if (tabs[0].props["aria-selected"] !== true) throw new Error("merged data page should default to the browse tab");
  // 默认浏览页签只读数据表，不挂备份面板（备份面板挂载时会读配置中心）。
  if (!dataNodes.some(n => n.props?.className === "wb-data-pane" && !n.props.hidden)) throw new Error("browse panel missing");
  if (dataNodes.some(n => n.props?.className === "wb-data-pane" && n.props.hidden === false && n.props.id === "wb-data-panel-backup")) throw new Error("backup panel mounted before its tab is opened");
  tabs[1].props.onClick();
  dataNodes = dataPageNodes();
  tabs = dataTabs();
  if (tabs[1].props["aria-selected"] !== true) throw new Error("backup tab not selected after click");
  const panelOf = id => dataNodes.find(n => n.props?.id === id);
  if (!panelOf("wb-data-panel-backup") || panelOf("wb-data-panel-backup").props.hidden) throw new Error("backup panel not shown");
  if (!panelOf("wb-data-panel-data") || !panelOf("wb-data-panel-data").props.hidden) throw new Error("browse panel should be hidden");
  // ←/→ 在页签间切换。
  const tablist = dataNodes.find(n => n.props?.role === "tablist" && n.props?.className === "wb-page-tabs");
  if (!tablist) throw new Error("data page tablist missing");
  tablist.props.onKeyDown({ key: "ArrowLeft", preventDefault() {} });
  dataNodes = dataPageNodes();
  if (dataTabs()[0].props["aria-selected"] !== true) throw new Error("ArrowLeft did not switch back to browse");
  dataNodes.find(n => n.props?.className === "wb-back").props.onClick();
  if (![...nodes(renderPage())].some(n => n.props?.className === "wb-hero")) throw new Error("return home failed from data page");
  if (!entryOf("tab_data")) throw new Error("data entry lost after returning home");
  // 插件页升级风险提示：版本操作区上方必须可见，且「打开数据备份」能直达备份页签；
  // 返回首页后插件页入口仍在（验收里「返回后仍可检查更新和切换版本」）。
  const addonsEntry = entryOf("tab_addons");
  if (!addonsEntry) throw new Error("missing home entry: tab_addons");
  addonsEntry.props.onClick();
  // 页面主体是函数组件（AddonsBody），浅渲染不会进到它内部，这里按真实 props 调一次。
  const pageNodes = [...nodes(renderPage())];
  if (!pageNodes.some(n => n.type === "h2" && n.props.children === "tab_addons")) throw new Error("missing heading: tab_addons");
  // 页面主体是 .wb-inner 的最后一个子节点（前面是 pageHead），按真实 props 调一次。
  const inner = pageNodes.find(n => n.props && n.props.className === "wb-inner wb-wide");
  const bodyEl = inner && [inner.props.children].flat(Infinity).slice(-1)[0];
  if (!bodyEl || typeof bodyEl.type !== "function") throw new Error("plugin page has no body component");
  states.length = 0;
  cursor = 0;
  const bodyTree = bodyEl.type(bodyEl.props);
  const risk = [...nodes(bodyTree)].find(n => n.props?.className === "wb-notice warn wb-addons-risk");
  if (!risk) throw new Error("plugin page missing upgrade risk tip");
  const backupLink = [...nodes(risk)].find(n => n.type === "button" && n.props?.["data-addons-backup-link"] === "1");
  if (!backupLink) throw new Error("upgrade risk tip missing backup link");
  dataStates.length = 0;
  backupLink.props.onClick();
  const backupPage = dataPageNodes();
  const backupTabs = backupPage.filter(n => n.type === "button" && n.props?.role === "tab");
  if (backupTabs.length !== 2 || backupTabs[1].props["aria-selected"] !== true) throw new Error("backup link did not select the backup tab");
  backupPage.find(n => n.props?.className === "wb-back").props.onClick();
  if (!entryOf("tab_addons")) throw new Error("plugin page entry lost after returning from backup");
  entryOf("tab_addons").props.onClick();
  const againNodes = [...nodes(renderPage())];
  const againInner = againNodes.find(n => n.props && n.props.className === "wb-inner wb-wide");
  const againBody = againInner && [againInner.props.children].flat(Infinity).slice(-1)[0];
  states.length = 0;
  cursor = 0;
  if (!againBody || typeof againBody.type !== "function" || ![...nodes(againBody.type(againBody.props))].some(n => n.props?.className === "wb-notice warn wb-addons-risk")) throw new Error("risk tip lost after re-entering plugin page");
  againNodes.find(n => n.props?.className === "wb-back").props.onClick();

  const host = sandbox.__WB_HOST__;
  if (!host || typeof host.registerAddon !== "function") throw new Error("host bridge missing");

  const registered = [];
  const realRegister = host.registerAddon;
  host.registerAddon = (mod) => { registered.push(mod); return realRegister(mod); };

  const mods = [
    ["packages/addons/tasks/lib/client.js", "dsh-workbench-tasks", "wb-addon-tasks", "tasks"],
    ["packages/addons/tags/lib/client.js", "dsh-workbench-tags", "wb-addon-tags", "tags"],
    ["packages/addons/sites/lib/client.js", "dsh-workbench-sites", "wb-addon-sites", "sites"],
    ["packages/addons/storage/lib/client.js", "dsh-workbench-storage", "wb-addon-storage", "storage"],
    ["packages/addons/message/lib/client.js", "dsh-workbench-message", "wb-addon-message", "inbox"],
  ];
  for (const [file, id, addonId, viewId] of mods) {
    const mod = load(file, id);
    if (!mod || mod.name !== id) throw new Error("bad module " + id);
    if (!Array.isArray(mod.inject)) throw new Error("bad inject " + id);
    mod.apply({});
    const hit = registered.find((r) => r.id === addonId);
    if (!hit) throw new Error("not registered: " + addonId);
    if (!hit.views.some((v) => v.id === viewId)) throw new Error("view missing: " + viewId);
    if (!hit.views.some((v) => v.id === "stats")) throw new Error("stats view missing: " + addonId);
    if (hit.views[0].id !== "stats") throw new Error("stats view must stay first: " + addonId);
    if (hit.views[1] && hit.views[1].id !== viewId) throw new Error("list view must stay second: " + addonId);
    if (!hit.views.every((v) => typeof v.component === "function")) throw new Error("bad component: " + addonId);
  }
  if (errors.length) throw new Error("console.error: " + errors.join(" | "));
  console.log("CLIENT TEST PASS", { modules: Object.keys(sandbox.__ModuleLoader__.modules), registered: registered.map((r) => r.id), styles: styles.length });
} finally {
  console.error = origError;
}
