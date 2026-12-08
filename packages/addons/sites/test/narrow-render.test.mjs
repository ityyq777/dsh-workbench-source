// 站点四个形态壳的自检：每个尺寸段一个壳，壳里只读状态，不按宽度改结构。
// 这里逐个壳直接渲染，断言的是真渲染出来的 DOM（哪些容器在、几行几列、面板里放了什么），
// 不对源码做字串/顺序断言；真实像素仍在预览页与真宿主里看。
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
 * 渲染环境：用仓库共享的迷你 React 垫片就地展开函数组件，这样断言到的是真渲染出来的结构。
 * 壳的选择已经由宿主按 client.src.cjs 的 display 声明裁决，这里直接渲染指定的壳。
 */
async function harness(moduleFile, exportName) {
  const { createReact } = await import("../../../../scripts/shared/react-shim.mjs");
  const rt = createReact();
  const mod = loadCjs(path.join(root, "packages/addons/sites/client", moduleFile), { react: rt.React });
  const Shell = mod[exportName];
  const api = {
    subscribe() { return function () {}; },
    call(name) {
      if (name === "sites.list") return Promise.resolve({ ok: true, result: { records: sites, total: 2 } });
      if (name === "siteNodes.children") return Promise.resolve({ ok: true, result: [] });
      if (name === "siteNodes.path") return Promise.resolve({ ok: true, result: [] });
      return Promise.resolve({ ok: true, result: null });
    },
  };
  const props = { h: rt.React.createElement, React: rt.React, api, lang: "zh", cfg: {} };
  // 一轮渲染 = 渲染 + 跑副作用 + 等异步数据回来，最多四轮。
  const paint = async () => {
    let tree = rt.mount(Shell, props);
    for (let round = 0; round < 4; round += 1) {
      await new Promise((r) => setTimeout(r, 0));
      tree = rt.rerender();
    }
    return tree;
  };
  const refresh = async () => {
    await new Promise((r) => setTimeout(r, 0));
    return rt.rerender();
  };
  return { paint, refresh };
}

// 垫片不摊平数组 children（真 React 会），所以这里把嵌套数组一并拍平再遍历。
const flat = (list) => (Array.isArray(list) ? list.reduce((acc, x) => acc.concat(flat(x)), []) : [list]);
const kidsOf = (n) => flat(Array.isArray(n?.children) ? n.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => {
  if (Array.isArray(n)) { n.forEach((c) => walk(c, out)); return out; }
  if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); }
  return out;
};
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));
const textOf = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : kidsOf(n).map(textOf).join(""));
const tierOf = (tree) => byClass(tree, "wbs-root")[0].props["data-wb-tier"];

test("宽档壳：目录树 + 表格两栏，底栏是分页", async () => {
  const tree = await (await harness("views/layouts/shell-wide.cjs", "SitesWide")).paint();
  assert.equal(tierOf(tree), "wide", "根节点标注宽档");
  const side = byClass(tree, "wbsplit-side")[0];
  const pane = byClass(tree, "wbsplit-main")[0];
  assert.ok(side && pane, "宽档由共享分栏壳承载左右两栏");
  assert.equal(byClass(side, "wbs-tree").length, 1, "左栏是目录树");
  assert.equal(byClass(pane, "wbs-table").length, 1, "右栏是表格");
  assert.equal(byClass(tree, "wbs-card").length, 0, "宽档不渲染卡片流");
  assert.equal(byClass(tree, "wbs-row").length, 0, "宽档不渲染行列表");
  const main = byClass(tree, "wbs-main")[0];
  const last = kidsOf(main)[kidsOf(main).length - 1];
  assert.ok(String(last.props?.className || "").includes("wbs-pager"), "分页是主区最后一个孩子");
});

test("中档壳：表格保留但不分栏，目录只能从抽屉打开", async () => {
  const tree = await (await harness("views/layouts/shell-mid.cjs", "SitesMid")).paint();
  assert.equal(tierOf(tree), "mid");
  assert.equal(walk(tree).filter((n) => n.props && n.props.left && n.props.right).length, 0, "中档不挂共享分栏");
  assert.equal(byClass(tree, "wbs-table").length, 1, "中档仍然用表格");
  assert.equal(byClass(tree, "wbs-tree").length, 0, "主平面不摆目录树");
  const heads = walk(byClass(tree, "wbs-table")[0]).filter((n) => n.type === "th").map(textOf).join("|");
  assert.ok(heads.includes("更新"), "中档保留更新时间列");
  assert.ok(!heads.includes("创建"), "中档去掉创建时间列");
  assert.equal(byClass(tree, "wbpanel-host").length, 1, "中档挂在面板栈上，细节走抽屉");
});

test("紧凑档壳：卡片流替代表格，抽屉里才有目录", async () => {
  const tree = await (await harness("views/layouts/shell-compact.cjs", "SitesCompact")).paint();
  assert.equal(tierOf(tree), "compact");
  assert.equal(byClass(tree, "wbs-table").length, 0, "紧凑档不渲染表格");
  assert.equal(byClass(tree, "wbs-tree").length, 0, "主平面不得摆目录树");
  assert.equal(byClass(tree, "wbs-card").length, 2, "两条记录渲染两张卡片");
  assert.equal(byClass(tree, "wbs-tagstrip").length, 0, "卡片的标签与描述不常显");
  const slim = byClass(tree, "wbs-topbar-slim");
  assert.equal(slim.length, 1, "顶栏只保留一行");
  assert.equal(byClass(tree, "wbs-topactions").length, 0, "紧凑档不摆宽档那排常显操作");
});

test("最窄档壳：一行一个站点，追加式加载，顶栏只留三个入口", async () => {
  const tree = await (await harness("views/layouts/shell-narrow.cjs", "SitesNarrow")).paint();
  assert.equal(tierOf(tree), "narrow");
  assert.equal(byClass(tree, "wbs-table").length, 0, "最窄档不渲染表格");
  assert.equal(byClass(tree, "wbs-card").length, 0, "最窄档不用卡片，改用紧凑行");
  assert.equal(byClass(tree, "wbs-row").length, 2, "两条记录两行");
  assert.equal(byClass(tree, "wbs-loadmore").length, 1, "没有页码，只有加载更多");
  assert.equal(byClass(tree, "wbs-pager").length, 0, "最窄档不出现分页条");
  const topbar = byClass(tree, "wbs-topbar-slim")[0];
  assert.equal(kidsOf(topbar).length, 3, "路径 + 新建 + 更多，三个入口");
});

test("「⋯」抽屉是底部半屏，目录行点开后把树推进面板栈", async () => {
  const h1 = await harness("views/layouts/shell-compact.cjs", "SitesCompact");
  let tree = await h1.paint();
  assert.equal(byClass(tree, "wbpanel").length, 0, "初始没有面板");
  const more = byClass(tree, "wbs-iconbtn").find((n) => n.props["aria-label"] === "更多");
  assert.ok(more, "顶栏有「更多」入口");
  more.props.onClick();
  tree = await h1.refresh();
  const layer = byClass(tree, "wbpanel")[0];
  assert.ok(layer, "抽屉挂到面板栈上");
  assert.equal(layer.props["data-kind"], "bottom", "菜单是底部半屏");
  const rows = byClass(layer, "wbs-panelrow");
  const dirRow = rows.find((r) => textOf(r).includes("目录"));
  assert.ok(dirRow, "菜单里有目录入口");
  dirRow.props.onClick();
  tree = await h1.refresh();
  const layers = byClass(tree, "wbpanel");
  const top = layers[layers.length - 1];
  assert.equal(top.props["data-kind"], "bottom", "目录面板也是底部半屏");
  assert.equal(byClass(top, "wbs-tree").length, 1, "目录以树的形式出现在抽屉里");
});

test("卡片点开的是整屏详情，详情里能看到默认链接与标签", async () => {
  const h2 = await harness("views/layouts/shell-compact.cjs", "SitesCompact");
  let tree = await h2.paint();
  byClass(tree, "wbs-card-more")[0].props.onClick();
  tree = await h2.refresh();
  const layer = byClass(tree, "wbpanel")[0];
  assert.ok(layer, "详情挂到面板栈上");
  assert.equal(layer.props["data-kind"], "full", "详情是整屏，不是半屏抽屉");
  assert.ok(textOf(layer).includes("示例站"), "标题是站点名");
  assert.equal(byClass(layer, "wbs-sheet").length, 1);
  assert.ok(textOf(layer).includes("工具"), "详情里能看到标签");
});
