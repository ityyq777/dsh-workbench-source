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
const ui = Tree.findNode(tree, "ui");
assert.equal(ui.items.length, 1, "父分组的直属项只算自己的项");
assert.equal(ui.children.length, 1, "父分组应挂子分组");
assert.equal(ui.count, 3, "项数应含整棵子树（父组 1 项 + 两层子组各 1 项）");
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

/* ---------- 5. 扁平化：折叠态只藏子孙 ---------- */
const rows = Tree.flatten(tree, () => true);
assert.deepEqual(rows.map((r) => [r.node.key, r.depth]), [
  ["ui", 0], ["ui.home", 1], ["ui.home.hero", 2], ["data", 0], [Tree.LOOSE_KEY, 0],
], "全展开时按先序给出可见行与层级");
const folded = Tree.flatten(tree, (node) => node.key !== "ui");
assert.deepEqual(folded.map((r) => r.node.key), ["ui", "data", Tree.LOOSE_KEY], "收起父节点应藏起整棵子树");

/* ---------- 6. 树导航组件：role/aria 与折叠三角 ---------- */
const renderTree = (props) => renderToString(React.createElement(Tree.ConfigTree, Object.assign({
  label: "配置分组",
  rows: rows,
  selected: "ui.home",
  onSelect() {},
  onToggle() {},
  countText: (node) => node.count + " 项",
}, props)));
const treeHtml = renderTree();
assert.ok(treeHtml.includes('role="tree"'), "容器应是 role=tree");
assert.equal((treeHtml.match(/role="treeitem"/g) || []).length, 5, "每个可见行是一个 treeitem");
assert.ok(treeHtml.includes('aria-level="3"'), "深层节点应带 aria-level");
assert.ok(treeHtml.includes('aria-selected="true"'), "选中节点应 aria-selected=true");
assert.equal((treeHtml.match(/aria-selected="true"/g) || []).length, 1, "同一时刻只有一个选中节点");
assert.ok(treeHtml.includes('aria-expanded="true"'), "有子节点的行应给出展开态");
assert.ok(treeHtml.includes("wbh-cfg-caret"), "有子节点的行应有折叠三角");
assert.ok(treeHtml.includes("3 项"), "行上应显示子树项数");

/* ---------- 7. 节点面板：面包屑 + 直属行 + 子组入口 ---------- */
const renderPane = (props) => renderToString(React.createElement(Tree.ConfigNodePane, Object.assign({
  roots: tree.roots,
  node: ui,
  crumbs: Tree.pathOf(tree, "ui"),
  rows: [React.createElement("div", { key: "row", className: "wbh-config-row" }, "行")],
  copy: { rootTitle: "配置分组", childrenTitle: "子分组", crumbLabel: "配置层级", metaFormat: "{n} 项" },
  onSelect() {},
}, props)));
const paneHtml = renderPane();
assert.ok(paneHtml.includes("wbh-cfg-crumbs"), "应渲染面包屑");
assert.ok(paneHtml.includes("wbh-config-row"), "应渲染直属配置行");
assert.ok(paneHtml.includes("wbh-cfg-child") && paneHtml.includes("首页"), "应给出子分组入口并带上子组标题");
assert.ok(paneHtml.includes("3 项"), "节点标题旁应显示子树项数");
const rootHtml = renderPane({ node: null, crumbs: [], rows: null });
assert.ok(!rootHtml.includes("wbh-config-row"), "根视图没有直属行");
assert.ok(rootHtml.includes("界面") && rootHtml.includes("数据"), "根视图列出顶层分组入口：" + rootHtml.slice(0, 200));

console.log("CONFIG TREE TEST PASS：建树、剪枝、防环兜底、扁平化与树/节点面板渲染");
