/**
 * 客户端模块冒烟：用最小 DOM/React stub 加载宿主与三个业务客户端。
 * 不启动浏览器，只验证 DSH 模块形态、__WB_HOST__ 桥和 registerAddon。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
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

// 签入仓库的客户端产物必须保留中文原文：esbuild 默认 charset=ascii，会把所有文案写成
// "\u8FD8\u6CA1\u6709\u5185\u5BB9"，产物进仓库后没人读得懂，改文案只能靠解码猜。
// 正则里的码位区间（[\u4e00-\u9fff]）本来就该写转义，所以只拦「引号后紧跟中文转义」这一种形态，
// 控制字符、BOM、双向控制符也照旧用转义。构建脚本里另有一道同规则的断言，这里是产物侧的复核。
const ESCAPED_CJK = /"\\u[4-9][0-9a-fA-F]{3}/;
function assertReadable(file) {
  const hit = readFileSync(file, "utf8").match(ESCAPED_CJK);
  if (hit) throw new Error(file + " 里的中文被写成了转义：" + hit[0] + "（构建时 charset 没写 utf8？）");
}

function load(file, id) {
  runInContext(readFileSync(file, "utf8"), sandbox, { filename: file });
  const factory = sandbox.__ModuleLoader__.modules[id];
  if (typeof factory !== "function") throw new Error("module not loaded: " + id);
  return factory((name) => name === "react" ? react : name === "react/jsx-runtime" ? jsx : ({}));
}

try {
  const clientFiles = ["packages/shell/client/client.js"].concat(
    readdirSync("packages/addons")
      .map((name) => "packages/addons/" + name + "/lib/client.js")
      .filter((file) => existsSync(file)),
  );
  for (const file of clientFiles) assertReadable(file);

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
  // 否则断言停在外壳元素上、看不到外壳内部的页头。
  // 账号与审计页另有一层 PreferenceView：它挂载时异步读一次配置中心，桩里没有真实定时器，
  // 直接把已知的 preferences 交给它的 component，断言仍落在真实的页面组件输出上。
    // Action 权限页多一层状态容器（actions-page.cjs 的 HostActionsPage）：它持有所选域与抽屉栈，
  // 桩里没有宽度，展开后落到宽档壳 actionsWide，页头仍由 deps.head 渲染。
  const HOST_SHELLS = new Set(["PageHost", "HostDataPage", "homeWide", "viewsWide", "dataWide", "queueWide", "auditWide", "accountWide", "actionsWide", "actionWide"]);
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
      if (name === "ActionPagesView") { page = callWithOwnState(page.type, page.props); continue; }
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
    // 宿主页壳用的是 h(type, props, children) 的三参写法：桩的 createElement 把子树放在
    // element.children 上，而 jsx() 生成的在 props.children 上，两条都要走。
    for (const child of [node.props?.children, node.children].flat(Infinity)) yield* nodes(child);
  }
  for (const tab of ["tab_action", "tab_account"]) {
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
    // 合并页把版面交给变体壳：页头与页签现在由宽档壳（dataWide）画，合并页本身只挂
    // HostDataPage。浅渲染不进入函数组件，所以这里按 HOST_SHELLS 逐层展开，
    // 断言才落回真实的页头与页签元素上。
    const expandShells = (element) => {
      if (!element || typeof element !== "object") return element;
      if (typeof element.type === "function" && HOST_SHELLS.has(element.type.name)) {
        return expandShells(element.type(element.props));
      }
      if (!element.props || element.props.children === undefined) return element;
      const children = [element.props.children].flat(Infinity).map(expandShells);
      return Object.assign({}, element, { props: Object.assign({}, element.props, { children }) });
    };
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
      return [...nodes(expandShells(body.type(body.props)))];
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
  // 页签文案：宽档壳用 h(type, props, children) 三参写，桩把子树放在 element.children 上，
  // 所以取文案要同时看 props.children 与 children[0]。
  const labelOf = (node) => node.props?.children ?? (Array.isArray(node.children) && node.children.length === 1 ? node.children[0] : undefined);
  const dataTabs = () => dataNodes.filter(n => n.type === "button" && n.props?.role === "tab");
  let tabs = dataTabs();
  if (tabs.length !== 2) throw new Error("data page tabs = " + tabs.length);
  if (labelOf(tabs[0]) !== "tab_data_browse" || labelOf(tabs[1]) !== "tab_data_backup") throw new Error("unexpected data page tabs: " + JSON.stringify(tabs.map(labelOf)));
  // aria-selected 在 DOM 里是字符串（"true"/"false"），与 data-parts 的页签写法一致。
  if (String(tabs[0].props["aria-selected"]) !== "true") throw new Error("merged data page should default to the browse tab");
  // 默认浏览页签只读数据表，不挂备份面板（备份面板挂载时会读配置中心）。
  const panelClass = (n) => String((n.props && n.props.className) || "");
  if (!dataNodes.some(n => panelClass(n).includes("wb-data-pane") && !n.props.hidden)) throw new Error("browse panel missing");
  if (dataNodes.some(n => panelClass(n).includes("wb-data-pane") && n.props.hidden === false && n.props.id === "wb-data-panel-backup")) throw new Error("backup panel mounted before its tab is opened");
  tabs[1].props.onClick();
  dataNodes = dataPageNodes();
  tabs = dataTabs();
  if (String(tabs[1].props["aria-selected"]) !== "true") throw new Error("backup tab not selected after click");
  const panelOf = id => dataNodes.find(n => n.props?.id === id);
  if (!panelOf("wb-data-panel-backup") || panelOf("wb-data-panel-backup").props.hidden) throw new Error("backup panel not shown");
  if (!panelOf("wb-data-panel-data") || !panelOf("wb-data-panel-data").props.hidden) throw new Error("browse panel should be hidden");
  // ←/→ 在页签间切换。
  const tablist = dataNodes.find(n => n.props?.role === "tablist" && n.props?.className === "wb-page-tabs");
  if (!tablist) throw new Error("data page tablist missing");
  tablist.props.onKeyDown({ key: "ArrowLeft", preventDefault() {} });
  dataNodes = dataPageNodes();
  if (String(dataTabs()[0].props["aria-selected"]) !== "true") throw new Error("ArrowLeft did not switch back to browse");
  dataNodes.find(n => n.props?.className === "wb-back").props.onClick();
  if (![...nodes(renderPage())].some(n => n.props?.className === "wb-hero")) throw new Error("return home failed from data page");
  if (!entryOf("tab_data")) throw new Error("data entry lost after returning home");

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
