/**
 * 首页栏目分组回归测试（不启动 DSH、不开浏览器）：
 *
 * A. 宿主契约：registerDomain 的 category 被解析进 listDomains；未声明/空串/未知 id
 *    一律落兜底栏目且只打日志、不阻断注册。
 * B. 栏目表：publicCategories() 顺序稳定、中英文齐全、有且只有一个兜底栏目。
 * C. 首页渲染：用最小 React stub 真实渲染壳首页，验证按栏目分段、段内保持注册顺序、
 *    空栏目不渲染、未知栏目落「其他」、宿主没下发栏目定义时回退单网格。
 * D. 卡片三态：默认 standard、切 small 不再渲染版本与说明、切 list 每卡仍带版本与说明、
 *    组内顺序不变、选择写进 localStorage 并在下次渲染保持、非法值与无 localStorage 回落 standard。
 */
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createContext, runInContext } from "node:vm";

const root = new URL("../../../", import.meta.url).pathname;
const home = mkdtempSync(join(tmpdir(), "wb-home-cats-"));
process.env.WB_HOME = home;

// ── A + B：宿主侧 ──
async function hostSide() {
  const cleanups = [];
  let host = null;
  const warns = [];
  const origWarn = console.warn;
  console.warn = (...args) => { warns.push(args.join(" ")); };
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
  try {
    const shell = await import("../../../packages/shell/lib/index.js");
    shell.apply(fakeCtx);
    assert.ok(host, "宿主应 provide workbench 服务");

    const def = (id, extra) => ({ id, title: id, version: "0.0.1", tables: [], ...extra });
    host.registerDomain(def("wb-addon-alpha", { category: "work" }));
    host.registerDomain(def("wb-addon-beta", { category: "nope" }));
    host.registerDomain(def("wb-addon-gamma", { category: "   " }));
    host.registerDomain(def("wb-addon-delta"));

    const byId = new Map(host.listDomains().map((d) => [d.id, d]));
    assert.equal(byId.get("wb-addon-alpha").category, "work", "命中栏目应原样返回");
    assert.equal(byId.get("wb-addon-beta").category, "other", "未知栏目应落兜底");
    assert.equal(byId.get("wb-addon-gamma").category, "other", "空白栏目应落兜底");
    assert.equal(byId.get("wb-addon-delta").category, "other", "未声明栏目应落兜底");
    assert.ok(byId.has("wb-addon-beta"), "未知栏目不得阻断注册");

    const catLogs = warns.filter((w) => w.includes("栏目"));
    assert.ok(catLogs.some((w) => w.includes("未知栏目") && w.includes("nope")), "未知栏目应打日志并带上原值");
    assert.ok(catLogs.some((w) => w.includes("未声明")), "未声明栏目应打日志");
    assert.ok(!catLogs.some((w) => w.includes("wb-addon-alpha")), "命中栏目不应打日志");

  } finally {
    console.warn = origWarn;
  }
  const { publicCategories, resolveCategory } = await import("../../../packages/shell/lib/infra/categories.js");
  const cats = publicCategories();
  assert.equal(cats.length, 6, "栏目表应为 6 个栏目");
  assert.deepEqual(cats.map((c) => c.id), ["work", "comm", "assets", "finance", "auto", "other"], "栏目顺序即首页顺序");
  assert.equal(cats.filter((c) => c.fallback).length, 1, "有且只有一个兜底栏目");
  assert.equal(cats[cats.length - 1].fallback, true, "兜底栏目应排在最后");
  for (const c of cats) {
    assert.equal(typeof c.title.zh, "string", c.id + " 缺中文名");
    assert.ok(c.title.zh.length > 0, c.id + " 中文名为空");
    assert.equal(typeof c.title.en, "string", c.id + " 缺英文名");
  }
  assert.equal(resolveCategory(undefined).status, "missing");
  assert.equal(resolveCategory("").status, "missing");
  assert.equal(resolveCategory("work").status, "ok");
  assert.equal(resolveCategory("work").id, "work");
  assert.deepEqual(resolveCategory("zzz"), { id: "other", status: "unknown", declared: "zzz" });

  for (const fn of cleanups.reverse()) fn();
}

// ── C：客户端渲染 ──
function reactStub() {
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
  // 插槽落点用类组件做错误边界（slot-outlet.cjs 读 react.Component），stub 必须给一个。
  function Component(props) { this.props = props || {}; this.state = {}; }
  Component.prototype.setState = function (next) {
    this.state = Object.assign({}, this.state, typeof next === "function" ? next(this.state) : next);
  };
  return {
    createElement,
    Component,
    useState: (v) => [typeof v === "function" ? v() : v, () => {}],
    useEffect: () => {}, useMemo: (fn) => fn(), useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }), Fragment: "Fragment",
    // store 订阅改走 useSyncExternalStore：桩里直接读快照。
    useSyncExternalStore: (_sub, get) => get(),
    forwardRef: (render) => render,
    createContext: (v) => ({ Provider: (p) => p, Consumer: () => null, _currentValue: v }),
    useContext: () => ({}), useId: () => "id",
  };
}

function nodes(node) {
  const out = [];
  (function walk(n) {
    if (!n || typeof n !== "object") return;
    out.push(n);
    for (const child of [n.props?.children].flat(Infinity)) walk(child);
  })(node);
  return out;
}

/** 造一个最小浏览器沙箱，加载壳客户端并渲染首页。 */
async function renderHome({ domains, categories, lang, storage, config, width }) {
  const react = reactStub();
  // useEffect 立即执行：让 useAddonStore 的 refreshAddons 真正发出请求。
  // 只执行副作用、不执行清理：清理会把「等请求回来再 setState」的 alive 标记提前置假。
  react.useEffect = (fn) => { fn(); };
  const jsx = { jsx: react.createElement, jsxs: react.createElement, Fragment: "Fragment" };
  const document = {
    // 宿主页形态由 boxOf() 量的宽度决定：没有 .wb-root 可量时退到 documentElement.clientWidth，
    // 所以这里必须给出宽度，否则三档永远落在宽档（no-display 回落宽档）。
    documentElement: { lang: lang || "zh", clientWidth: width || 1400, clientHeight: 900 },
    head: { appendChild: () => {} },
    getElementById: () => null,
    createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
  };
  let domainsPayload = { ok: true, domains: [], shellVersion: "0.8.2" };
  if (domains) domainsPayload = { ok: true, domains, shellVersion: "0.8.2" };
  if (categories) domainsPayload.categories = categories;
  // 卡片刻度（0.26.0 起）以宿主配置 ui.homeCardMode 为唯一真相：这里用一份内存配置假装服务端。
  const configValues = Object.assign({}, config || {});
  const configSets = [];
  const sandbox = {
    console, setTimeout, clearTimeout,
    fetch: async (url, init) => {
      const path = String(url);
      // 宿主配置的 action 也走 /domains/wb-shell/actions/*，必须先于「取插件列表」那条判断。
      if (path.includes("wb.configGet")) {
        return { json: async () => ({ ok: true, result: { values: Object.assign({}, configValues), overrides: Object.assign({}, configValues) } }) };
      }
      if (path.includes("wb.configSet")) {
        const body = JSON.parse((init && init.body) || "{}");
        Object.assign(configValues, body.values || {});
        configSets.push(body.values || {});
        return { json: async () => ({ ok: true, result: { values: configValues, overrides: configValues } }) };
      }
      if (path.includes("/workbench/api/domains")) return { json: async () => domainsPayload };
      return { json: async () => ({ ok: true }) };
    },
    EventSource: function () { this.addEventListener = () => {}; this.close = () => {}; },
    navigator: { language: lang || "zh-CN" },
    // 外壳要订阅设备描述符：真实浏览器有这些监听口，桩里补上最小实现。
    addEventListener() {},
    removeEventListener() {},
    matchMedia: () => null,
    // 宽度决定命中哪一档首页壳（500→窄档、700→紧凑档、1400→宽档）。
    innerWidth: width || 1400,
    innerHeight: 900,
    getComputedStyle: () => ({ getPropertyValue: () => "", paddingTop: "0px", paddingRight: "0px", paddingBottom: "0px", paddingLeft: "0px" }),
    requestAnimationFrame: () => 0,
    cancelAnimationFrame() {},
    ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
    document,
    // 首页卡片三态要读/写本机偏好；不传时模拟「没有 localStorage 的环境」。
    localStorage: storage || { getItem: () => null, setItem: () => {} },
  };
  sandbox.window = sandbox;
  createContext(sandbox);
  runInContext(readFileSync(join(root, "packages/shell/client/client.js"), "utf8"), sandbox, { filename: "client.js" });
  const factory = sandbox.__ModuleLoader__.modules["dsh-workbench"];
  assert.ok(typeof factory === "function", "壳客户端模块应可加载");
  const mod = factory((name) => (name === "react" ? react : name === "react/jsx-runtime" ? jsx : {}));
  let mainSlot = null;
  const ctx = {
    effect: (fn) => { const d = fn(); if (typeof d === "function") return d; },
    locale: { register: () => () => {}, bind: () => (k) => k },
    theme: { subscribe: () => () => {} },
    slots: {
      inject: (name, cb) => { if (cb) cb(); },
      register: (slot, slotRender) => { if (slot && slot.name === "main") mainSlot = slotRender; return () => {}; },
    },
  };
  mod.apply(ctx);
  assert.ok(typeof mainSlot === "function", "应注册 main 插槽");
  // 受控 useState：跨多次渲染保留状态，才能观察 refreshAddons 之后的首页。
  const states = [];
  let cursor = 0;
  react.useState = (initial) => {
    const i = cursor++;
    if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
    return [states[i], (value) => { states[i] = typeof value === "function" ? value(states[i]) : value; }];
  };
  // 首页正文由 homeCards 组件渲染，函数组件要再展开一层才能看到内部 DOM。
  function renderPage() {
    cursor = 0;
    let page = mainSlot();
    for (let depth = 0; depth < 5 && typeof page.type === "function"; depth += 1) page = page.type(page.props);
    return page;
  }
  // 首帧后把 fetch 的回包跑完，再渲染真正的首页（effect 会随每次渲染重跑，多等两轮更稳）。
  renderPage();
  await new Promise((r) => setTimeout(r, 40));
  const page = renderPage();
  await new Promise((r) => setTimeout(r, 40));
  return { page, render: renderPage, configValues, configSets };
}

const CATS = [
  { id: "work", title: { zh: "工作与计划", en: "Work & Planning" }, fallback: false },
  { id: "comm", title: { zh: "沟通与消息", en: "Communication" }, fallback: false },
  { id: "assets", title: { zh: "资产与资料", en: "Assets & Docs" }, fallback: false },
  { id: "other", title: { zh: "其他", en: "Other" }, fallback: true },
];

const DOMAINS = [
  { id: "wb-addon-tasks", title: "任务", version: "5.2.33", category: "work", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
  { id: "wb-addon-mail", title: "邮件", version: "0.4.5", category: "comm", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
  { id: "wb-addon-tags", title: "标签", version: "1.7.5", category: "work", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
  { id: "wb-addon-mystery", title: "神秘插件", version: "1.0.0", category: "nope", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
  { id: "wb-addon-legacy", title: "旧插件", version: "0.9.0", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
];

function sectionsOf(page) {
  return nodes(page)
    .filter((n) => n.type === "section" && n.props?.className === "wb-home-cat")
    .map((n) => {
      const inner = nodes(n);
      const head = inner.find((x) => x.props?.className === "wb-home-cat-head");
      const countEl = inner.find((x) => x.props?.className === "wb-home-cat-count");
      const grid = inner.find((x) => x.type === "div" && x.props?.className === "wb-home-grid");
      const cards = [grid?.props?.children].flat(Infinity).filter((c) => c && c.type === "button");
      return {
        title: head?.props?.children?.find?.((c) => c && c.type === "h3")?.props?.children,
        count: countEl?.props?.children,
        cards: cards.map((c) => nodes(c).find((x) => x.props?.className === "wb-home-title")?.props?.children),
      };
    });
}

try {
  await hostSide();

  // 1. 中文首页：顺序取宿主栏目表，空栏目（assets）不渲染，未知/未声明落「其他」。
  const zh = sectionsOf((await renderHome({ domains: DOMAINS, categories: CATS, lang: "zh" })).page);
  assert.deepEqual(zh.map((s) => s.title), ["工作与计划", "沟通与消息", "其他"], "栏目顺序与空栏目处理不符");
  assert.deepEqual(zh.map((s) => s.count), [2, 1, 2], "栏目插件数不符");
  assert.deepEqual(zh[0].cards, ["任务", "标签"], "栏目内应保持注册顺序");
  assert.deepEqual(zh[1].cards, ["邮件"], "沟通栏目内容不符");
  assert.deepEqual(zh[2].cards, ["神秘插件", "旧插件"], "未知/未声明栏目应落「其他」");
  assert.ok(!zh.some((s) => s.title === "资产与资料"), "空栏目不应渲染");

  // 2. 英文首页用 en 文案。
  const en = sectionsOf((await renderHome({ domains: DOMAINS, categories: CATS, lang: "en" })).page);
  assert.deepEqual(en.map((s) => s.title), ["Work & Planning", "Communication", "Other"], "英文栏目名不符");

  // 3. 宿主没下发栏目定义（旧插件包/旧宿主）：回退单网格，卡片一个不少。
  const legacy = (await renderHome({ domains: DOMAINS, lang: "zh" })).page;
  assert.equal(sectionsOf(legacy).length, 0, "没有栏目定义时不应分段");
  // 只数首页那片网格（「工作台管理」区是另一个 .wb-home-grid manage，卡片类名相同）。
  const homeGrid = nodes(legacy).find((n) => n.type === "div" && n.props?.className === "wb-home-grid");
  assert.ok(homeGrid, "回退时应渲染单个平铺网格");
  const flatCards = [homeGrid.props.children].flat(Infinity).filter((c) => c && c.type === "button");
  assert.equal(flatCards.length, DOMAINS.length, "回退单网格应平铺全部插件卡片");

  // ── D：首页卡片三态与偏好记忆 ──
  const storageOf = (initial) => {
    const map = new Map(Object.entries(initial || {}));
    return {
      map,
      getItem: (k) => (map.has(k) ? map.get(k) : null),
      setItem: (k, v) => { map.set(k, String(v)); },
    };
  };
  const isHomeRoot = (n) => typeof n.props?.className === "string" && /(^| )wb-home( |$)/.test(n.props.className);
  const modeOf = (page) => nodes(page).find(isHomeRoot)?.props["data-card-mode"];
  const gridOf = (page, manage) => nodes(page).find((n) => n.type === "div" && n.props?.className === (manage ? "wb-home-grid manage" : "wb-home-grid"));
  const cardsOf = (grid) => [grid.props?.children].flat(Infinity).filter((c) => c && c.type === "button");
  const cardParts = (card) => {
    const inner = nodes(card);
    const pick = (cls) => inner.find((x) => x.props?.className === cls);
    return {
      title: pick("wb-home-title")?.props?.children,
      badge: pick("wb-badge")?.props?.children,
      desc: pick("wb-home-desc")?.props?.children,
      icon: pick("wb-home-icon") !== undefined,
      name: card.props?.["title"],
    };
  };
  const modeBtn = (page, label) => nodes(page).find((n) => n.type === "button" && n.props?.["aria-label"] === label);
  const modeLabels = ["mode_standard", "mode_small", "mode_list"];
  const expectMode = (page, want) => {
    assert.equal(modeOf(page), want, "根节点应有 data-card-mode=" + want);
    const root = nodes(page).find(isHomeRoot);
    assert.ok((" " + root.props.className + " ").includes(" mode-" + want + " "), "根节点应有修饰类 mode-" + want);
    assert.equal(modeButtons(page).length, 3, want + " 态下切换控件应有三枚按钮");
    for (const label of modeLabels) {
      const btn = modeBtn(page, label);
      assert.ok(btn, "缺少切换按钮 " + label);
      assert.equal(btn.props["aria-pressed"], label === "mode_" + want, label + " 的选中态不符");
      assert.equal(btn.props.title, label, label + " 缺 title");
      assert.ok(btn.props.onClick, label + " 应可点击");
    }
  };
  function modeButtons(page) {
    return nodes(page).filter((n) => n.type === "button" && modeLabels.includes(n.props?.["aria-label"]));
  }

  // 三态用例的域名带说明，才能验证「small 去掉说明、list 保留说明」
  const MODE_DOMAINS = [
    { id: "wb-addon-tasks", title: "任务", version: "5.2.33", category: "work", description: "任务与计划：接取、推进、统计", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
    { id: "wb-addon-tags", title: "标签", version: "1.7.5", category: "work", description: "标签与分类维护", views: [{ id: "stats", title: "统计" }], error: null, enabled: true },
  ];

  const configValues = {};
  const first = await renderHome({ domains: MODE_DOMAINS, categories: CATS, lang: "zh", config: configValues });
  expectMode(first.page, "standard");
  const standardCards = cardsOf(gridOf(first.page)).map(cardParts);
  assert.deepEqual(standardCards.map((c) => c.title), ["任务", "标签"], "standard 态栏目内顺序应保持注册顺序");
  assert.ok(standardCards.every((c) => c.icon), "standard 卡片应带图标");
  assert.ok(standardCards.every((c) => c.badge && c.desc), "standard 卡片应有版本徽标与说明");

  // 切到 small：只剩 icon + 名称，版本与说明连节点都不渲染，顺序不变；选择写进宿主配置
  modeBtn(first.page, "mode_small").props.onClick();
  // 配置写入是异步 HTTP（桩 fetch 也是 Promise），断言前先让事件循环走一轮。
  await new Promise((r) => setTimeout(r, 0));
  const small = { page: first.render() };
  expectMode(small.page, "small");
  assert.deepEqual(first.configSets.at(-1), { "ui.homeCardMode": "small" }, "选择应写进宿主配置 ui.homeCardMode");
  assert.equal(first.configValues["ui.homeCardMode"], "small", "写配置后本地状态立即生效");
  const smallCards = cardsOf(gridOf(small.page)).map(cardParts);
  assert.deepEqual(smallCards.map((c) => c.title), standardCards.map((c) => c.title), "small 态组内顺序不变");
  assert.ok(smallCards.every((c) => c.icon), "small 卡片保留图标");
  assert.ok(smallCards.every((c) => !c.badge && !c.desc), "small 卡片不应渲染版本徽标与说明");
  assert.ok(smallCards.every((c) => typeof c.name === "string" && c.name.length > 0), "small 卡片应有 title 兜底可访问名称");
  const smallManage = cardsOf(gridOf(small.page, true)).map(cardParts);
  // 管理入口卡固定 10 张：新增宿主一级页必须同时在这里登记；插件页在宿主 0.35.41 下线，
  // 0.36.0 起「资源」是宿主内置页；Action 权限与审计日志合并成一张「Action」卡后从 11 张收到 10 张。
  assert.equal(smallManage.length, 10, "管理入口卡应为 10 张");
  // 文案在测试里是 locale 桩（t 返回 key 本身），所以按 key 断言入口存在。
  assert.ok(smallManage.some((c) => String(c.title || c.name || "") === "tab_views"), "管理入口应包含视图注册页");
  assert.ok(smallManage.every((c) => !c.desc), "small 态管理入口卡也不应渲染说明");

  // 切到 list：每卡一行，版本与说明仍在，顺序不变
  modeBtn(small.page, "mode_list").props.onClick();
  await new Promise((r) => setTimeout(r, 0));
  const list = { page: first.render() };
  expectMode(list.page, "list");
  const listCards = cardsOf(gridOf(list.page)).map(cardParts);
  assert.deepEqual(listCards.map((c) => c.title), standardCards.map((c) => c.title), "list 态组内顺序不变");
  assert.ok(listCards.every((c) => c.badge && c.desc), "list 卡片应保留版本与单行说明");
  assert.equal(first.configValues["ui.homeCardMode"], "list", "list 也应写进宿主配置");

  // 重开页面（同一份宿主配置）应保持上次选择
  const reopen = await renderHome({ domains: MODE_DOMAINS, categories: CATS, lang: "zh", config: first.configValues });
  expectMode(reopen.page, "list");
  modeBtn(reopen.page, "mode_standard").props.onClick();
  await new Promise((r) => setTimeout(r, 0));
  expectMode(reopen.render(), "standard");
  assert.equal(reopen.configValues["ui.homeCardMode"], "standard", "切回标准态应写回宿主配置");

  // 非法值回落 standard；没有 localStorage 也不能抛
  const bad = await renderHome({ domains: MODE_DOMAINS, categories: CATS, lang: "zh", config: { "ui.homeCardMode": "huge" } });
  expectMode(bad.page, "standard");
  const bare = await renderHome({ domains: MODE_DOMAINS, categories: CATS, lang: "zh" });
  expectMode(bare.page, "standard");

  // ── E：首页底色开关（宿主配置 ui.homeTransparent，默认开）──
  // 默认透明：皮肤主题把 base alpha 调 0 时首页透出壁纸；关掉后与其它内置页一样铺满底色。
  // 三档壳各自写根节点，必须逐档验证，否则只改宽档会让窄屏仍是深色底。
  const homeRootOf = (page) => nodes(page).find((n) => typeof n.props?.["data-wb-variant"] === "string" && n.props["data-wb-variant"].indexOf("home.") === 0);
  const rootInfo = (page) => {
    const root = homeRootOf(page);
    assert.ok(root, "首页根节点应带 data-wb-variant");
    const cls = " " + (root.props.className || "") + " ";
    return { variant: root.props["data-wb-variant"], transparent: cls.includes(" wb-home-transparent ") };
  };
  for (const [width, variant, label] of [[1400, "home.wide", "宽档"], [700, "home.compact", "紧凑档"], [500, "home.narrow", "窄档"]]) {
    const open = await renderHome({ domains: DOMAINS, categories: CATS, lang: "zh", width });
    const info = rootInfo(open.page);
    assert.equal(info.variant, variant, label + "应命中 " + variant);
    assert.equal(info.transparent, true, label + "默认应透明（配置缺省按开）");
    const solid = await renderHome({ domains: DOMAINS, categories: CATS, lang: "zh", width, config: { "ui.homeTransparent": false } });
    assert.equal(rootInfo(solid.page).transparent, false, label + "关掉开关后不应再带 wb-home-transparent");
    assert.equal(rootInfo(solid.page).variant, variant, label + "关掉底色不影响档位裁决");
  }
  // 透明规则必须是低一级的两类选择器：只写 .wb-root 会被上面那条垫底规则盖掉，
  // 写成 .wb-root .wb-home-transparent 则永远命不中（类就在根节点自己身上）。
  const rootCss = readFileSync(resolve(process.cwd(), "packages/shell/client/styles/styles.cjs"), "utf8");
  assert.ok(rootCss.includes(".wb-root.wb-home-transparent{background:var(--dsw-alias-bg-base,transparent)}"), "首页透明应只留 base：.wb-root.wb-home-transparent{background:var(--dsw-alias-bg-base,transparent)}");
  assert.ok(!rootCss.includes(".wb-root .wb-home-transparent"), "不要写成后代选择器 .wb-root .wb-home-transparent");

  // 布局样式必须挂在根节点自身的修饰类上（.wb-root.mode-list），不是后代（.wb-root .mode-list）：
  // 首页根节点自己就带 wb-root 与 mode-*，后代选择器永远不会命中，三态会看起来完全一样。
  const modeCss = readFileSync(resolve(process.cwd(), "packages/shell/client/styles/styles.cjs"), "utf8");
  for (const mode of ["mode-small", "mode-list"]) {
    assert.ok(modeCss.includes(".wb-root." + mode + " "), "三态样式应写成根节点修饰类 .wb-root." + mode);
    assert.ok(!modeCss.includes(".wb-root ." + mode), "不要写成后代选择器 .wb-root ." + mode + "（首页根节点自己就带这两个类）");
  }

  console.log("HOME CATEGORIES TEST PASS", { sections: zh.map((s) => s.title + "(" + s.count + ")"), modes: ["standard", "small", "list"] });
} finally {
  rmSync(home, { recursive: true, force: true });
}
