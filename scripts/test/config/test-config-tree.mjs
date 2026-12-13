/**
 * 配置分组树的单元测试：只给声明，不启动宿主也不走页面。
 *
 * 覆盖：扁平声明 → 多级树（parent 指向上级）、子树项数、为空子树剪枝、
 * 归属不明的项收进「通用」合成叶、上级不存在/自指/成环时的兜底、
 * 扁平化（折叠态）、面包屑路径，以及树导航组件与节点面板的渲染契约。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Tree = require("../../../packages/shell/client/pages/config/config-tree.cjs");
const React = require("react");
const { renderToString } = require("react-dom/server");

const item = (key, group) => ({ key: key, name: key, group: group, uiType: "switch", valueType: "boolean" });

/* ---------- 1. 扁平声明的兼容与排序 ---------- */
const flat = Tree.normGroups([{ key: "b", title: "乙", order: 2 }, { key: "a", title: "甲", order: 1 }], "zh");
assert.deepEqual(flat.map((g) => g.key), ["a", "b"], "分组应按 order 排序");
// 宿主回执用的是 { id, label }，同一份建树代码要能吃两种形状。
assert.deepEqual(
  Tree.normGroups([{ id: "x", label: "叉" }], "en").map((g) => [g.key, g.title]),
  [["x", "叉"]],
  "应兼容宿主的 { id, label } 形状",
);
assert.deepEqual(
  Tree.normGroups([{ key: "a", title: "甲" }, { key: "a", title: "又甲" }, { key: "" }], "zh").map((g) => g.key),
  ["a"],
  "重复与空 key 应丢弃",
);

/* ---------- 2. 多级树、子树项数与直属项的区分 ---------- */
const groups = [
  { key: "ui", title: "界面", order: 0 },
  { key: "ui.home", title: "首页", order: 1, parent: "ui" },
  { key: "ui.home.hero", title: "首屏", order: 2, parent: "ui.home" },
  { key: "data", title: "数据", order: 3 },
];
const items = [
  item("ui.text", "ui"),
  item("ui.home.title", "ui.home"),
  item("ui.home.hero.image", "ui.home.hero"),
  item("data.pageSize", "data"),
  item("orphan.x", "nope"),
];
const tree = Tree.buildTree(groups, items, { lang: "zh", looseTitle: "通用" });
assert.deepEqual(tree.roots.map((n) => n.key), ["ui", "data", Tree.LOOSE_KEY], "顶层按声明顺序，归属不明的项收进合成叶");
const uiNode = Tree.findNode(tree, "ui");
assert.equal(uiNode.items.length, 1, "父分组的直属项只算自己的项");
assert.equal(uiNode.children.length, 1, "父分组应挂子分组");
assert.equal(uiNode.count, 3, "项数应含整棵子树（父组 1 项 + 两层子组各 1 项）");
assert.equal(Tree.findNode(tree, "ui.home.hero").count, 1, "叶子节点的项数就是自己的项数");
assert.equal(Tree.findNode(tree, Tree.LOOSE_KEY).title, "通用", "合成叶标题取 looseTitle");
assert.deepEqual(
  Tree.pathOf(tree, "ui.home.hero").map((n) => n.title),
  ["界面", "首页", "首屏"],
  "面包屑应给出从根到当前节点的标题链",
);
assert.deepEqual(Tree.pathOf(tree, "nope"), [], "不存在的节点没有路径");

/* ---------- 3. 空子树剪枝与 keepEmpty ---------- */
const emptyGroups = [
  { key: "a", title: "甲" },
  { key: "a.child", title: "甲的空的子组", parent: "a" },
  { key: "b", title: "乙" },
];
const pruned = Tree.buildTree(emptyGroups, [item("x.y", "b")], { lang: "zh" });
assert.deepEqual(pruned.roots.map((n) => n.key), ["b"], "没有项也没有子项的子树应整枝剪掉");
const kept = Tree.buildTree(emptyGroups, [item("x.y", "b")], { lang: "zh", keepEmpty: true });
assert.deepEqual(kept.roots.map((n) => n.key), ["a", "b"], "keepEmpty 时保留空分组，便于显示「暂无配置」");
const pinned = Tree.buildTree(emptyGroups, [item("x.y", "b")], { lang: "zh", keepKeys: ["a"] });
assert.deepEqual(pinned.roots.map((n) => n.key), ["a", "b"], "keepKeys 的分组即使没有可见项也保留，交给专用视图渲染");

/* ---------- 4. 声明坏掉时的兜底：上级不存在 / 自指 / 成环 ---------- */
const broken = Tree.buildTree([
  { key: "a", title: "甲", parent: "missing" },
  { key: "b", title: "乙", parent: "b" },
  { key: "c", title: "丙", parent: "d" },
  { key: "d", title: "丁", parent: "c" },
], [item("k.a", "a"), item("k.b", "b"), item("k.c", "c"), item("k.d", "d")], { lang: "zh" });
const brokenRoots = broken.roots.map((n) => n.key);
assert.ok(brokenRoots.includes("a") && brokenRoots.includes("b"), "上级不存在/自指的节点退回顶层");
assert.ok(brokenRoots.includes("c") || brokenRoots.includes("d"), "成环时必须断开一条边，不能两个节点互为父子");
// 成环的两节点断掉一条边即可恢复成一棵树：两个节点都还在，只是不再互为父子。
["a", "b", "c", "d"].forEach((key) => {
  const node = Tree.findNode(broken, key);
  assert.ok(node, "坏声明也不能丢节点：" + key);
  const path = Tree.pathOf(broken, key).map((each) => each.key);
  assert.equal(new Set(path).size, path.length, "面包屑链上不能重复出现同一个节点（成环会重复）：" + key);
});

/* ---------- 5. 同层条目按 order 交错：分组卡片与配置项共用一条序列 ---------- */
const mixGroups = [
  { key: "ui", title: "界面", order: 0 },
  { key: "ui.home", title: "首页", order: 2, parent: "ui" },
];
const mixItems = [
  item("ui.theme", "ui"),
  item("ui.density", "ui"),
  item("ui.home.title", "ui.home"),
];
mixItems[0].order = 1;
mixItems[1].order = 3;
mixItems[2].order = 0;
const mixed = Tree.buildTree(mixGroups, mixItems, { lang: "zh" });
const rootEntries = Tree.findNode(mixed, "ui").entries.map((e) => [e.kind, e.kind === "group" ? e.node.key : e.item.key]);
assert.deepEqual(rootEntries, [
  ["item", "ui.theme"],    // order 1
  ["group", "ui.home"],    // order 2
  ["item", "ui.density"],  // order 3
], "同层条目应按 order 交错排列：" + JSON.stringify(rootEntries));
// 没写 order 的条目等价于 Infinity：排在有 order 的后面，且不会丢。
const noOrder = Tree.buildTree(
  [{ key: "a", title: "甲" }, { key: "a.c", title: "子组", parent: "a" }],
  [item("a.x", "a")],
  { lang: "zh" },
);
assert.deepEqual(
  Tree.findNode(noOrder, "a").entries.map((e) => [e.kind, e.kind === "group" ? e.node.key : e.item.key]),
  [["group", "a.c"], ["item", "a.x"]],
  "无 order 时按声明先后稳定排序",
);

/* ---------- 6. 节点面板：面包屑 + 条目按声明顺序铺开 ---------- */
const renderPane = (props) => renderToString(React.createElement(Tree.ConfigNodePane, Object.assign({
  roots: tree.roots,
  node: uiNode,
  crumbs: Tree.pathOf(tree, "ui"),
  renderRow: (it) => React.createElement("div", { key: it.key, className: "wbh-config-row" }, it.key),
  copy: { rootTitle: "配置分组", crumbLabel: "配置层级", metaFormat: "{n} 项", empty: "该分组没有配置项。" },
  onSelect() {},
}, props)));
const paneHtml = renderPane();
assert.ok(paneHtml.includes("wbh-cfg-crumbs"), "应渲染面包屑");
assert.ok(paneHtml.includes("wbh-config-row"), "应渲染直属配置行");
assert.ok(paneHtml.includes("wbh-cfg-group-card") && paneHtml.includes("首页"), "子分组应渲染成入口卡片并带上标题");
assert.ok(paneHtml.includes("3 项"), "节点标题旁应显示子树项数");
const rootHtml = renderPane({ node: null, crumbs: [] });
assert.ok(rootHtml.includes("界面") && rootHtml.includes("数据"), "根视图列出顶层分组卡片：" + rootHtml.slice(0, 200));
const cloudHtml = renderPane({ custom: React.createElement("div", { className: "wbh-cloud-block" }, "云同步") });
assert.ok(cloudHtml.includes("wbh-cloud-block") && !cloudHtml.includes("wbh-cfg-group-card"), "custom 时整块替换条目区");

console.log("CONFIG TREE TEST PASS：建树、剪枝、防环兜底、同层交错与节点面板渲染");
