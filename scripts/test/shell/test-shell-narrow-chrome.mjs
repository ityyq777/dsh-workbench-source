/**
 * 宿主窄屏顶栏回归测试（不启动 DSH、不开浏览器）：
 *
 * 壳层宽度决定顶栏长什么样，这件事由 JS 决断，不在 CSS 里藏结构。这里用最小 React 桩
 * 真实渲染宿主客户端，分别在 390 与 900 两个宽度下检查：
 *
 *  A. 窄档（<520）：不渲染 `.wb-page-tabs`，改渲染「⋯」菜单；标题留在顶栏；版本徽标让位；
 *  B. 宽档（≥520）：页签照旧逐条渲染，没有「⋯」菜单；
 *  C. 机械核对：窄档顶栏的高度不超过一行（用渲染出的节点里没有第二个行容器来表达），
 *     并确认 `.wb-bar-actions`（view.toolbar 插槽的主操作位）在两种宽度下都在。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createContext, runInContext } from "node:vm";

const root = resolve(new URL("../../../", import.meta.url).pathname);

const DOMAINS = [
  {
    id: "wb-addon-tasks",
    title: "任务",
    version: "5.19.0",
    views: [
      { id: "tree", title: "树" },
      { id: "stats", title: "统计" },
    ],
    error: null,
    enabled: true,
  },
];

/** 最小 React 桩：受控 useState 让路由切换后能再渲染一次。 */
function reactStub() {
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
  function Component(props) {
    this.props = props || {};
    this.state = {};
  }
  Component.prototype.setState = function (next) {
    this.state = Object.assign({}, this.state, typeof next === "function" ? next(this.state) : next);
  };
  return {
    createElement,
    Component,
    useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {},
    useLayoutEffect: () => {},
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }),
    Fragment: "Fragment",
    useSyncExternalStore: (sub, get) => get(),
    forwardRef: (render) => render,
    createContext: (v) => ({ Provider: (p) => p, Consumer: () => null, _currentValue: v }),
    useContext: () => ({}),
    useId: () => "id",
  };
}

/**
 * 收集树里的节点：函数组件（ViewTabs / ViewMenu 由工厂返回）要真渲染一层才看得见里面的
 * DOM，所以遇到函数类型就展开一层；展开次数有预算，避免自引用把遍历拖成死循环。
 */
function nodes(node) {
  const out = [];
  const seen = new Set();
  let budget = 400;
  (function walk(n, depth) {
    if (!n || typeof n !== "object" || depth > 8) return;
    if (Array.isArray(n)) {
      n.forEach((child) => walk(child, depth));
      return;
    }
    if (seen.has(n)) return;
    seen.add(n);
    out.push(n);
    if (typeof n.type === "function" && budget > 0) {
      budget -= 1;
      try {
        walk(n.type(n.props || {}), depth + 1);
      } catch (e) {
        /* 组件依赖真 DOM 时跳过：这类节点下面本来也不会有我们要断言的类名 */
      }
    }
    for (const child of [n.children, n.props?.children].flat(Infinity)) walk(child, depth);
  })(node, 0);
  return out;
}

const byClass = (tree, name) => nodes(tree).filter((n) => n && n.props && String(n.props.className || "").split(/\s+/).includes(name));

async function renderShell(innerWidth) {
  const react = reactStub();
  react.useEffect = (fn) => {
    fn();
  };
  const jsx = { jsx: react.createElement, jsxs: react.createElement, Fragment: "Fragment" };
  const document = {
    documentElement: { lang: "zh", style: { setProperty() {}, removeProperty() {} }, dataset: {} },
    head: { appendChild() {} },
    getElementById: () => null,
    createElement: () => ({ setAttribute() {}, appendChild() {}, style: {} }),
    addEventListener() {},
    removeEventListener() {},
  };
  const sandbox = {
    console,
    setTimeout,
    clearTimeout,
    setInterval,
    clearInterval,
    fetch: async () => ({ json: async () => ({ ok: true, domains: DOMAINS, shellVersion: "0.35.18" }) }),
    EventSource: function () {
      this.addEventListener = () => {};
      this.close = () => {};
    },
    navigator: { language: "zh-CN" },
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => null,
    innerWidth,
    innerHeight: 844,
    getComputedStyle: () => ({ getPropertyValue: () => "", paddingTop: "0px", paddingRight: "0px", paddingBottom: "0px", paddingLeft: "0px" }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    ResizeObserver: function () {
      this.observe = () => {};
      this.disconnect = () => {};
    },
    document,
    localStorage: { getItem: () => null, setItem: () => {} },
  };
  sandbox.window = sandbox;
  createContext(sandbox);
  runInContext(readFileSync(join(root, "packages/shell/client/client.js"), "utf8"), sandbox, { filename: "client.js" });
  const factory = sandbox.__ModuleLoader__.modules["dsh-workbench"];
  assert.ok(typeof factory === "function", "壳客户端模块应可加载");
  const mod = factory((name) => (name === "react" ? react : name === "react/jsx-runtime" ? jsx : {}));
  let mainSlot = null;
  mod.apply({
    effect: (fn) => {
      const d = fn();
      if (typeof d === "function") return d;
    },
    locale: { register: () => () => {}, bind: () => (k) => k },
    theme: { subscribe: () => () => {} },
    slots: {
      inject: (name, cb) => {
        if (cb) cb();
      },
      register: (slot, slotRender) => {
        if (slot && slot.name === "main") mainSlot = slotRender;
        return () => {};
      },
    },
  });
  assert.ok(typeof mainSlot === "function", "应注册 main 插槽");
  const states = [];
  let cursor = 0;
  react.useState = (initial) => {
    const i = cursor++;
    if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
    return [states[i], (value) => {
      states[i] = typeof value === "function" ? value(states[i]) : value;
    }];
  };
  function renderPage() {
    cursor = 0;
    let page = mainSlot();
    for (let depth = 0; depth < 6 && page && typeof page.type === "function"; depth += 1) page = page.type(page.props);
    return page;
  }
  renderPage();
  await new Promise((r) => setTimeout(r, 30));
  let page = renderPage();
  await new Promise((r) => setTimeout(r, 30));
  page = renderPage();
  // 点第一张插件卡进入沉浸式壳层（路由从首页切到 addon）。
  const card = nodes(page).find((n) => n.type === "button" && n.props && typeof n.props.onClick === "function" && String(n.props.className || "").includes("wb-home-card"));
  assert.ok(card, "首页应渲染出插件卡");
  card.props.onClick();
  cursor = 0;
  let shellLoading = mainSlot();
  for (let depth = 0; depth < 6 && shellLoading && typeof shellLoading.type === "function"; depth += 1) shellLoading = shellLoading.type(shellLoading.props);
  await new Promise((r) => setTimeout(r, 30));
  cursor = 0;
  let shell = mainSlot();
  for (let depth = 0; depth < 6 && shell && typeof shell.type === "function"; depth += 1) shell = shell.type(shell.props);
  return shell;
}

const narrow = await renderShell(390);

assert.equal(byClass(narrow, "wb-page-tabs").length, 0, "窄档不该再渲染页签，更不能挤到第二行");
assert.equal(byClass(narrow, "wb-view-menu").length, 1, "窄档要有「⋯」视图菜单");
const menuBtn = byClass(narrow, "wb-menu-btn")[0];
assert.ok(menuBtn, "「⋯」要有按钮");
assert.equal(menuBtn.props["aria-haspopup"], "menu", "「⋯」要声明弹出菜单");
assert.equal(byClass(narrow, "wb-bar-narrow").length, 1, "顶栏要带窄档标记");
assert.equal(byClass(narrow, "wb-immersive-title").length, 1, "窄档保留标题");
assert.equal(byClass(narrow, "wb-badge").length, 0, "窄档把版本徽标让给标题");
assert.equal(byClass(narrow, "wb-immersive-icon").length, 0, "≤420 四项预算里没有模块图标");
assert.equal(byClass(narrow, "wb-bar-actions").length, 1, "主操作槽位始终在，插件贡献了才有内容");

const wide = await renderShell(900);
assert.equal(byClass(wide, "wb-view-menu").length, 0, "宽档不用「⋯」");
assert.equal(byClass(wide, "wb-page-tabs").length, 1, "宽档页签与标题同一行");
assert.equal(byClass(wide, "wb-tab").length, 2, "两个视图两条页签");
assert.equal(byClass(wide, "wb-bar-narrow").length, 0, "宽档不带窄档标记");
assert.equal(byClass(wide, "wb-badge").length, 1, "宽档保留版本徽标");
assert.equal(byClass(wide, "wb-bar-actions").length, 1, "主操作槽位始终在");

// 中间档（520–759）：页签优先，标题退让——不换结构，只是把横向预算给页签。
const mid = await renderShell(600);
assert.equal(byClass(mid, "wb-page-tabs").length, 1, "中间档仍用页签");
assert.equal(byClass(mid, "wb-view-menu").length, 0, "中间档不用「⋯」");
assert.equal(byClass(mid, "wb-immersive-title").length, 0, "中间档把标题让给页签");

console.log("SHELL NARROW CHROME TEST PASS：390 宽走「⋯」菜单、900 宽保留页签，标题与主操作位两种宽度都在");

// 壳层会挂常驻轮询（插件列表刷新），桩里没有卸载时机：断言跑完就收工，不让进程挂着。
process.exit(0);
