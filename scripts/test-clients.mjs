/**
 * 客户端模块冒烟：用最小 DOM/React stub 加载宿主与三个业务客户端。
 * 不启动浏览器，只验证 DSH 模块形态、__WB_HOST__ 桥和 registerAddon。
 */
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";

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
  function renderPage() { cursor = 0; const el = mainSlot(); return el.type(el.props); }
  function* nodes(node) {
    if (!node || typeof node !== "object") return;
    yield node;
    for (const child of [node.props?.children].flat(Infinity)) yield* nodes(child);
  }
  for (const tab of ["tab_actions", "tab_backup", "tab_audit", "tab_account"]) {
    const entry = [...nodes(renderPage())].find(n => n.type === "button" && [...nodes(n)].some(c => c.props?.children === tab));
    if (!entry) throw new Error("missing home entry: " + tab);
    entry.props.onClick();
    const page = [...nodes(renderPage())];
    if (!page.some(n => n.type === "h2" && n.props.children === tab)) throw new Error("missing heading: " + tab);
    page.find(n => n.props?.className === "wb-back").props.onClick();
    if (![...nodes(renderPage())].some(n => n.props?.className === "wb-hero")) throw new Error("return home failed: " + tab);
  }
  // 插件页升级风险提示：版本操作区上方必须可见，且「打开数据备份」能直达备份页；
  // 返回首页后插件页入口仍在（验收里「返回后仍可检查更新和切换版本」）。
  function entryOf(label) {
    return [...nodes(renderPage())].find(n => n.type === "button" && [...nodes(n)].some(c => c.props?.children === label));
  }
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
  backupLink.props.onClick();
  const backupPage = [...nodes(renderPage())];
  if (!backupPage.some(n => n.type === "h2" && n.props.children === "tab_backup")) throw new Error("backup link did not open backup page");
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
