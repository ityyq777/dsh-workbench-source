// 站点紧凑档自检：宽档是「左树 + 表格」，紧凑档把目录收进整屏、表格换成两列卡片。
// 形态由宿主按 client.src.cjs 的 display 声明裁决，所以这里直接渲染对应的壳，
// 断言的是真渲染出来的容器与面板层，不读源码字串。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";

const root = process.cwd();
const { loadCjs } = await import("../../shared/data-ui-harness.mjs");
const { createReact } = await import("../../shared/react-shim.mjs");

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

/** 渲染一个壳：迷你 React 垫片就地展开函数组件，异步数据跑四轮。 */
async function harness(moduleFile, exportName) {
  const rt = createReact();
  const mod = loadCjs(path.join(root, "packages/addons/sites/client", moduleFile), { react: rt.React });
  const Shell = mod[exportName];
  const api = {
    subscribe() { return function () {}; },
    call(name, args) {
      if (name === "siteNodes.children") {
        const id = String(args && args.id != null ? args.id : "0");
        return Promise.resolve({ ok: true, result: id === "0" ? [{ id: "d1", name: "根", parentId: "0" }] : [] });
      }
      if (name === "sites.list") return Promise.resolve({ ok: true, result: { items: sites, total: 2, pageNumber: 1, pageSize: 20, hasMore: false } });
      if (name === "siteNodes.path") return Promise.resolve({ ok: true, result: [] });
      return Promise.resolve({ ok: true, result: null });
    },
  };
  const props = { h: rt.React.createElement, React: rt.React, api, lang: "zh", cfg: {} };
  const refresh = async () => {
    await new Promise((r) => setTimeout(r, 0));
    return rt.rerender();
  };
  const paint = async () => {
    let tree = rt.mount(Shell, props);
    for (let round = 0; round < 4; round += 1) tree = await refresh();
    return tree;
  };
  return { paint, refresh };
}

// 垫片不摊平数组 children（真 React 会），遍历前先拍平。
const flat = (list) => (Array.isArray(list) ? list.reduce((acc, x) => acc.concat(flat(x)), []) : [list]);
const kidsOf = (n) => flat(Array.isArray(n?.children) ? n.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => {
  if (Array.isArray(n)) { n.forEach((c) => walk(c, out)); return out; }
  if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); }
  return out;
};
// 按类名 token 精确匹配：wbs-card 不能把 wbs-cards 也算进来。
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));
const textOf = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : kidsOf(n).map(textOf).join(""));

test("宽档保持左树 + 表格，不出现卡片流", async () => {
  const tree = await (await harness("views/layouts/shell-wide.cjs", "SitesWide")).paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-tier"], "wide");
  assert.equal(byClass(tree, "wbs-tree").length, 1, "宽档左栏是目录树");
  assert.equal(byClass(tree, "wbs-table").length, 1, "宽档右栏是表格");
  assert.equal(byClass(tree, "wbs-cards").length, 0, "宽档不渲染卡片列表");
});

test("紧凑档主平面：不放目录树、不摆表格，两列站点卡", async () => {
  const tree = await (await harness("views/layouts/shell-compact.cjs", "SitesCompact")).paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-tier"], "compact");
  assert.equal(byClass(tree, "wbs-table").length, 0, "紧凑档不能再出横向滚动的大表");
  assert.equal(byClass(tree, "wbs-tree").length, 0, "目录树必须收进抽屉，不能压在列表上方");
  assert.equal(byClass(tree, "wbsplit").length, 0, "紧凑档不摆分栏");
  assert.ok(String(byClass(tree, "wbs-cards")[0].props.className).includes("cols-2"), "紧凑档两列");
  const cards = byClass(tree, "wbs-sitecard");
  assert.equal(cards.length, 2, "每条站点一张卡片");
  cards.forEach((card) => {
    assert.ok(textOf(card), "卡片要有可读标题");
    // 卡片行内只留「打开站点」一个真实入口，卡片本身是整块热区。
    assert.equal(byClass(card, "wbs-sitecard-open").length, 1, "卡片上只留一个入口");
    assert.equal(byClass(card, "wbs-tagstrip").length, 0, "标签以徽标形呈现，不再用横滑条");
  });
});

test("紧凑档顶栏只有一行：路径 + 搜索 + 更多，目录在「⋯」抽屉里", async () => {
  const env = await harness("views/layouts/shell-compact.cjs", "SitesCompact");
  let tree = await env.paint();
  const topbar = byClass(tree, "wbs-topbar");
  assert.equal(topbar.length, 1, "顶栏只渲染一条");
  assert.ok(String(topbar[0].props.className).includes("wbs-topbar-slim"));
  assert.equal(kidsOf(topbar[0]).filter((x) => x).length, 3, "一行里只有路径、搜索、更多");
  assert.equal(byClass(tree, "wbs-topactions").length, 0, "旧的横排操作条不该再出现");
  assert.equal(byClass(tree, "wbs-search").length, 0, "搜索框不再常驻顶栏");
  // 目录入口搬进「⋯」抽屉，点它把左树整棵推进面板栈（同一份实现）。
  const more = byClass(tree, "wbs-icon-only").find((n) => n.props["aria-label"] === "更多");
  assert.ok(more, "顶栏有「更多」入口");
  more.props.onClick();
  tree = await env.refresh();
  const menu = byClass(tree, "wbpanel")[0];
  assert.equal(menu.props["data-kind"], "bottom", "菜单是底部半屏");
  const dirRow = byClass(menu, "wbs-panelrow").find((r) => textOf(r).includes("目录"));
  assert.ok(dirRow, "「⋯」抽屉里要有目录入口");
  dirRow.props.onClick();
  tree = await env.refresh();
  const layers = byClass(tree, "wbpanel");
  const top = layers[layers.length - 1];
  assert.equal(top.props["data-kind"], "full", "目录是整屏 push，不在抽屉里再开一层");
  assert.equal(byClass(top, "wbs-dirrow").length, 1, "目录屏列出当前层的子目录");
});

test("点卡片进整屏详情，而不是把链接表塞进卡片里", async () => {
  const env = await harness("views/layouts/shell-compact.cjs", "SitesCompact");
  let tree = await env.paint();
  byClass(tree, "wbs-sitecard")[0].props.onClick();
  tree = await env.refresh();
  const layer = byClass(tree, "wbpanel")[0];
  assert.equal(layer.props["data-kind"], "full", "详情是整屏抽屉");
  assert.ok(textOf(layer).includes("示例站"), "详情标题是站点名");
  assert.equal(byClass(layer, "wbs-sheet").length, 1, "详情是抽屉外壳，不是卡片内展开");
  assert.ok(textOf(layer).includes("工具"), "标签跟描述一起收进详情抽屉");
});
