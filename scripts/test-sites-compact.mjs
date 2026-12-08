// 站点窄档自检：宽档仍是「左树 + 表格」，窄档把目录收进面板栈、表格换成卡片。
// 只验结构接线（哪棵树、面板里放了什么），真实像素在预览页与真宿主里看。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const { loadCjs } = await import("./data-ui-harness.mjs");

const sites = [
  {
    id: "s1",
    siteName: "示例站",
    defaultLink: "https://example.com",
    description: "演示用站点",
    createTime: "2026-01-02",
    updateTime: "2026-03-04",
    tags: [{ id: "t1", name: "工具" }],
    siteLinks: [{ link: "https://example.com", description: "首页", isDefault: true }],
    dirs: [],
  },
  {
    id: "s2",
    siteName: "无标签站",
    defaultLink: "",
    createTime: "2026-02-02",
    updateTime: "2026-02-02",
    tags: [],
    siteLinks: [],
    dirs: [{ id: "d1", path: [{ name: "根" }, { name: "子" }] }],
  },
];

/**
 * 最小渲染环境：够跑一遍 SitesViewBody 的渲染分支。
 * 只收 variant：近/宽形态由宿主按 client.src.cjs 的 display 声明裁决，组件只认变体 id；
 * 这里固定传一份「宽档、细指针」描述符，验证组件不再自己按宽度或指针推断形态。
 */
function harness(variant) {
  const h = (type, props, ...kids) => ({ type, props: props || {}, kids: kids.flat(Infinity).filter((x) => x != null) });
  let idx = 0;
  const slots = [];
  let effects = [];
  const React = {
    useState(v) { const i = idx++; if (!(i in slots)) slots[i] = v; return [slots[i], (x) => { slots[i] = typeof x === "function" ? x(slots[i]) : x; }]; },
    useRef(v) { const i = idx++; if (!(i in slots)) slots[i] = { current: v }; return slots[i]; },
    useEffect(fn) { effects.push(fn); },
    useMemo(fn) { return fn(); },
    Fragment: Symbol("Fragment"),
    createElement: h,
  };
  // 模块内部的 require("react") 必须换成这份假 React，否则 hook 会打到真实 dispatcher（null）。
  const widgets = loadCjs(path.join(root, "packages/addons/sites/client/views/sites-body.cjs"), { react: React });
  const SitesViewBody = widgets.SitesViewBody;
  const api = {
    subscribe() { return function () {}; },
    call(name) {
      if (name === "sites.list") return Promise.resolve({ ok: true, result: { records: sites, total: 2 } });
      if (name === "siteNodes.children") return Promise.resolve({ ok: true, result: [] });
      if (name === "siteNodes.path") return Promise.resolve({ ok: true, result: [] });
      return Promise.resolve({ ok: true, result: null });
    },
  };
  // 一轮渲染 = 渲染 + 跑副作用 + 等异步数据回来，最多三轮。
  const render = () => {
    idx = 0;
    effects = [];
    const display = { width: 1280, height: 800, pointer: "fine", hover: true, platform: "web" };
    return SitesViewBody({ h, React, api, variant, display, lang: "zh", cfg: {} });
  };
  const paint = async () => {
    let tree = render();
    for (let round = 0; round < 4; round += 1) {
      const list = effects.slice();
      effects = [];
      list.forEach((fn) => { fn(); });
      await new Promise((r) => setTimeout(r, 0));
      tree = render();
    }
    return tree;
  };
  return { render, paint };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };
// 按类名 token 精确匹配：wbs-card 不能把 wbs-cards 也算进来。
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));
const textOf = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : kidsOf(n).map(textOf).join(""));

test("宽档保持左树 + 表格，不出现卡片与目录 sheet", async () => {
  const env = harness("default");
  const tree = await env.paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "wide");
  // 分栏是组件，左右两栏在 props 里，要进 props 才看得到。
  const split = walk(tree).find((n) => n.props && n.props.left && n.props.right);
  assert.ok(split, "宽档应由共享分栏壳承载左右两栏");
  assert.equal(byClass(split.props.left, "wbs-tree").length, 1, "左栏是目录树");
  assert.equal(byClass(split.props.right, "wbs-table").length, 1, "右栏是表格");
  assert.equal(byClass(split.props.right, "wbs-cards").length, 0, "宽档不渲染卡片列表");
});

const panelStore = (tree) => walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function").props.store;
const moreEntry = (tree) => byClass(tree, "wbs-topbar-slim").flatMap((n) => walk(n))
  .find((n) => n.type === "button" && n.props?.["aria-label"] === "更多");

test("窄档主平面：不放目录树、不摆表格，一行一张卡片", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "compact");
  assert.equal(byClass(tree, "wbs-table").length, 0, "窄档不能再出横向滚动的大表");
  assert.equal(byClass(tree, "wbs-tree").length, 0, "目录树必须收进抽屉，不能压在列表上方");
  assert.equal(byClass(tree, "wbsplit").length, 0, "窄档不摆分栏");
  const cards = byClass(tree, "wbs-card");
  assert.equal(cards.length, 2, "每条站点一张卡片");
  cards.forEach((card) => {
    assert.ok(textOf(card), "卡片要有可读标题");
    assert.equal(walk(card).filter((n) => n.type === "button").length, 1, "卡片上只留一个入口");
    assert.equal(byClass(card, "wbs-tagstrip").length, 0, "标签收进抽屉，不再挤在卡片上");
  });
});

test("窄档顶栏只有一行：路径 + 搜索 + 更多，目录在「⋯」抽屉里", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  const topbar = byClass(tree, "wbs-topbar");
  assert.equal(topbar.length, 1, "顶栏只渲染一条");
  assert.ok(String(topbar[0].props.className).includes("wbs-topbar-slim"));
  assert.equal(kidsOf(topbar[0]).filter((x) => x).length, 3, "一行里只有路径、搜索、更多");
  assert.equal(byClass(tree, "wbs-topactions").length, 0, "旧的横排操作条不该再出现");
  assert.equal(byClass(tree, "wbs-search").length, 0, "搜索框不再常驻顶栏");
  // 目录入口搬进「⋯」抽屉，点它把左树整棵推进面板栈（同一份实现）。
  const store = panelStore(tree);
  moreEntry(tree).props.onClick();
  assert.equal(store.depth(), 1);
  assert.equal(store.top().kind, "bottom");
  const menuBody = store.top().render({ close() {}, store });
  const dirRow = byClass(menuBody, "wbs-panelrow").find((r) => textOf(r).includes("目录"));
  assert.ok(dirRow, "「⋯」抽屉里要有目录入口");
  dirRow.props.onClick();
  const dirBody = store.top().render({ close() {}, store });
  assert.equal(byClass(dirBody, "wbs-tree").length, 1, "目录抽屉里是宽档那棵树");
});

test("点卡片进整屏抽屉，而不是把链接表塞进卡片里", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  const store = panelStore(tree);
  const card = byClass(tree, "wbs-card")[0];
  card.props.onClick({ preventDefault() {}, stopPropagation() {} });
  assert.equal(store.depth(), 1);
  assert.equal(store.top().kind, "full", "详情是整屏抽屉");
  assert.equal(store.top().title, "示例站");
  // 详情里仍是同一份链接表，标签只在抽屉里出现。
  const detail = store.top().render({ close() {}, store });
  assert.equal(byClass(detail, "wbs-sheet").length, 1, "详情是抽屉外壳，不是卡片内展开");
  assert.ok(textOf(detail).includes("工具"), "标签跟描述一起收进详情抽屉");
});
