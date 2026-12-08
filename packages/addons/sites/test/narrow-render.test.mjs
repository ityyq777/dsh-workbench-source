// 站点窄档「抽屉优先」自检：主平面一次只做一件事，二级信息全进共享面板栈。
// 这里只跑结构接线（哪个容器、面板里放了什么），真实像素在预览页与真宿主里看。
import test from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const { loadCjs } = await import("../../../../scripts/data-ui-harness.mjs");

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
    siteName: "第二个站",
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
 * 只收 variant：形态由宿主按 client.src.cjs 的 display 声明裁决，组件不再读 display；
 * 这里故意固定传一份「宽档、细指针」描述符，用来证明判定确实只看 variant。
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
  // 一轮渲染 = 渲染 + 跑副作用 + 等异步数据回来，最多四轮。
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
  return { paint };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));
const textOf = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : kidsOf(n).map(textOf).join(""));
const panelStore = (tree) => walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function").props.store;

test("variant 缺省或为 default 时保持宽档：目录树 + 表格两栏", async () => {
  for (const variant of [undefined, "default"]) {
    const tree = await harness(variant).paint();
    assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "wide", "缺省变体不能回落到窄档");
    const split = walk(tree).find((n) => n.props && n.props.left && n.props.right);
    assert.ok(split, "宽档由共享分栏壳承载左右两栏");
    assert.equal(byClass(split.props.left, "wbs-tree").length, 1, "左栏是目录树");
    assert.equal(byClass(split.props.right, "wbs-table").length, 1, "右栏是表格");
    assert.equal(byClass(tree, "wbs-card").length, 0, "宽档不渲染卡片流");
  }
});

test("compact 变体：主平面不放目录树与表格，目录只在抽屉里出现", async () => {
  const tree = await harness("compact").paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "compact");
  assert.equal(byClass(tree, "wbs-tree").length, 0, "主平面不得摆目录树");
  assert.equal(byClass(tree, "wbs-table").length, 0, "窄档不渲染表格");
  assert.equal(walk(tree).filter((n) => n.props && n.props.left && n.props.right).length, 0, "窄档不挂共享分栏");
  // 抽屉里才有树：从「⋯」菜单打开目录时，左树被整棵推入面板栈。
  const store = panelStore(tree);
  const menuRow = byClass(tree, "wbs-panelrow");
  assert.equal(menuRow.length, 0, "抽屉未打开时主平面上没有抽屉内容");
  assert.equal(store.depth(), 0);
});

test("窄档顶栏只有一行：路径 + 搜索 + 更多", async () => {
  const tree = await harness("compact").paint();
  const topbar = byClass(tree, "wbs-topbar");
  assert.equal(topbar.length, 1, "顶栏只渲染一条");
  assert.ok(String(topbar[0].props.className).includes("wbs-topbar-slim"), "窄档用单行顶栏");
  const rowKids = kidsOf(topbar[0]).filter((x) => x);
  assert.equal(rowKids.length, 3, "一行里只有路径、搜索、更多三个入口");
  const labels = rowKids.filter((n) => n.type === "button").map((n) => n.props["aria-label"]);
  assert.deepEqual(labels, ["搜索", "更多"], "右侧两个图标入口");
  // 常驻搜索输入框不该再出现在顶栏里。
  assert.equal(byClass(topbar[0], "wbs-search").length, 0, "窄档顶栏不常驻搜索框");
});

test("窄档卡片只有一个操作入口，点整卡进整屏抽屉", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  const cards = byClass(tree, "wbs-card");
  assert.equal(cards.length, 2, "每条站点一张卡片");
  cards.forEach((card) => {
    assert.equal(walk(card).filter((n) => n.type === "button").length, 1, "卡片上只留一个入口");
    // 副信息只保留一条：时间或链接数，不同时堆两行。
    assert.ok(byClass(card, "wbs-card-meta").length <= 1, "卡片只有一行副信息");
    assert.equal(byClass(card, "wbs-tagstrip").length, 0, "标签收进抽屉，不再挤在卡片上");
  });
  // 点卡片本体 → 整屏详情抽屉（kind:"full"）。
  const store = panelStore(tree);
  const card = cards[0];
  card.props.onClick({ preventDefault() {}, stopPropagation() {} });
  assert.equal(store.depth(), 1);
  assert.equal(store.top().kind, "full");
  assert.equal(store.top().title, "示例站");
  store.pop("sites-detail");
});

test("「⋯」抽屉是底部半屏，逐行一个动作", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  const store = panelStore(tree);
  const moreBtn = byClass(tree, "wbs-topbar-slim").flatMap((n) => walk(n))
    .find((n) => n.type === "button" && n.props["aria-label"] === "更多");
  moreBtn.props.onClick();
  assert.equal(store.depth(), 1);
  const top = store.top();
  assert.equal(top.kind, "bottom", "更多是底部半屏抽屉");
  const body = top.render({ close() {}, store });
  const rows = byClass(body, "wbs-panelrow");
  assert.equal(rows.length, 4, "行：新建站点 / 目录 / 搜索与筛选 / 选择");
  assert.deepEqual(rows.map((r) => textOf(byClass(r, "wbs-panelrow-label")[0]).trim()),
    ["新建站点", "目录", "搜索与筛选", "选择"]);
});

test("目录抽屉里选中即关，并把「全部站点」摆成第一行", async () => {
  const env = harness("compact");
  const tree = await env.paint();
  const store = panelStore(tree);
  const moreBtn = byClass(tree, "wbs-topbar-slim").flatMap((n) => walk(n))
    .find((n) => n.type === "button" && n.props["aria-label"] === "更多");
  moreBtn.props.onClick();
  const menuBody = store.top().render({ close() {}, store });
  const dirRow = byClass(menuBody, "wbs-panelrow").find((r) => textOf(r).includes("目录"));
  dirRow.props.onClick();
  assert.equal(store.depth(), 1, "菜单换成目录抽屉，而不是叠两层");
  const dirBody = store.top().render({ close() {}, store });
  assert.equal(store.top().kind, "bottom");
  assert.equal(byClass(dirBody, "wbs-tree").length, 1, "目录抽屉里是同一棵树");
  const rootRow = byClass(dirBody, "wbs-node-root")[0];
  assert.ok(rootRow, "抽屉第一行是「全部站点」");
  rootRow.props.onClick();
  assert.equal(store.depth(), 0, "选中目录后抽屉自动关闭");
});
