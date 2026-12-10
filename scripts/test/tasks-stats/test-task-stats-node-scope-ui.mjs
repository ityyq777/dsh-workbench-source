// 统计页「任务节点」选择器：树形展开、搜索过滤、键盘操作、选中回调与页面接线。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";

const require = createRequire(import.meta.url);
const Picker = require("../../../packages/addons/tasks/client/stats/node-scope-picker.cjs");

const tree = [
  { id: "g1", name: "组一", type: "0", children: [
    { id: "t1", name: "表一", type: "1", children: [] },
    { id: "g1a", name: "子组", type: "0", children: [{ id: "t2", name: "表二", type: "1", children: [] }] },
  ] },
  { id: "t3", name: "表三", type: "1", children: [] },
];
const labels = { trigger: "任务节点", all: "全部", search: "搜索任务组或任务表", empty: "没有匹配的任务节点" };

// 1) 扁平化：根「全部」在最前，子节点按树序展开，深度与路径可读。
const rows = Picker.flatten(tree, "全部");
assert.deepEqual(rows.map((r) => r.id), ["1", "g1", "t1", "g1a", "t2", "t3"]);
assert.deepEqual(rows.map((r) => r.depth), [0, 0, 1, 1, 2, 0]);
assert.equal(rows[4].path, "组一 / 子组 / 表二");
assert.equal(rows[0].type, "root");
assert.equal(rows[2].type, "1");
assert.equal(Picker.flatten([], "全部").length, 1, "empty tree still offers the root");
// 宿主真实形状：taskNodes.tree 首元素就是根节点（id=1），不能和合成的「全部」重复。
const hostRows = Picker.flatten([{ id: "1", name: "全部任务组", type: "0", children: [
  { id: "g1", name: "组一", type: "0", children: [{ id: "t1", name: "表一", type: "1", children: [] }] },
] }], "全部");
assert.deepEqual(hostRows.map((r) => r.id), ["1", "g1", "t1"], "host root is not listed twice");
assert.equal(hostRows.filter((r) => r.id === "1").length, 1);
assert.equal(hostRows[2].path, "全部任务组 / 组一 / 表一", "paths keep the root prefix");

// 2) 关闭态 SSR：只渲染触发按钮，语义是 combobox 弹层而不是原生 select。
const closed = renderToStaticMarkup(React.createElement(Picker, { tree, value: "", labels }));
assert.ok(closed.includes('aria-haspopup="listbox"'));
assert.ok(closed.includes('aria-expanded="false"'));
assert.ok(closed.includes("任务节点"));
assert.ok(closed.includes("全部"));
assert.ok(!closed.includes('role="listbox"'), "list stays hidden until opened");

// 3) 交互逻辑用导出的纯函数验证：搜索命中路径、方向键循环、回车取当前项。
const all = Picker.flatten(tree, "全部");
assert.deepEqual(Picker.filterRows(all, "").map((r) => r.id), ["1", "g1", "t1", "g1a", "t2", "t3"]);
assert.deepEqual(Picker.filterRows(all, "子组").map((r) => r.id), ["g1a", "t2"], "searching a group name also finds its tables");
assert.deepEqual(Picker.filterRows(all, "表二").map((r) => r.id), ["t2"]);
assert.deepEqual(Picker.filterRows(all, "  表三  ").map((r) => r.id), ["t3"], "query is trimmed");
assert.deepEqual(Picker.filterRows(all, "组一").map((r) => r.id), ["g1", "t1", "g1a", "t2"], "path prefix matches the whole branch");
assert.deepEqual(Picker.filterRows(all, "不存在"), []);
assert.equal(Picker.moveActive(all, "", "1", 1), "g1", "first ArrowDown lands on the first child");
assert.equal(Picker.moveActive(all, "g1", "1", 1), "t1");
assert.equal(Picker.moveActive(all, "t3", "1", 1), "1", "ArrowDown wraps back to the root");
assert.equal(Picker.moveActive(all, "1", "1", -1), "t3", "ArrowUp wraps from the root to the last row");
assert.equal(Picker.moveActive([], "", "1", 1), "", "no candidates means no movement");
assert.equal(Picker.moveActive(all, "", "t2", 1), "t3", "movement starts from the current selection");

// 4) 页面接线：nodeId 默认不发、选择器挂在工具栏右槽、热力图跟着节点走、空态与提示有文案。
const stats = readFileSync(new URL("../../../packages/addons/tasks/client/views/stats.cjs", import.meta.url), "utf8");
assert.ok(stats.includes('require("../stats/node-scope-picker.cjs")'), "stats page imports the picker");
// 取数状态已提到 stats/store/index.cjs：报告参数由 reportArgs 拼，断言语义不变（根节点必须不传 nodeId）。
const store = require("../../../packages/addons/tasks/client/stats/store/index.cjs");
const baseState = { range: "30d", custom: null, dimension: "all", nodeId: "" };
assert.deepEqual(store.reportArgs(baseState).args, { dimension: "all", range: "30d" }, "root keeps sending no nodeId (zero regression)");
assert.equal("nodeId" in store.reportArgs(baseState).args, false, "根节点连键都不出现，避免后端按空串过滤");
assert.deepEqual(store.reportArgs({ ...baseState, nodeId: "t1" }).args, { dimension: "all", range: "30d", nodeId: "t1" }, "选中节点后 range 与 nodeId 同一请求");
// 行为面：setNodeId 立即重取一次 statsReport，参数里带 nodeId；结束后 reset 不污染其它用例。
store.reset();
const nodeCalls = [];
const nodeApi = { call: async (action, args) => { nodeCalls.push({ action, args }); return { result: { totals: {} } }; } };
store.setNodeId(nodeApi, "t1", { top: 5 });
for (let i = 0; i < 6; i += 1) await Promise.resolve();
assert.equal(nodeCalls.length, 1, "选择节点只发一次请求");
assert.equal(nodeCalls[0].action, "tasks.statsReport");
assert.deepEqual(nodeCalls[0].args, { dimension: "all", range: "30d", nodeId: "t1", top: 5 });
store.reset();
assert.ok(stats.includes("right: opts.inlineNodePicker === false ? null : nodePicker()"), "picker sits in the toolbar right slot");
assert.ok(stats.includes("h(NodeScopePicker, {"), "右槽渲染的就是任务节点选择器");
assert.ok(stats.includes("nodeId: nodeId, onNavigate: props.onNavigate"), "heatmap receives the node scope");
assert.ok(stats.includes('data.scope && !data.scope.isRoot'), "page echoes the active scope");
assert.ok(stats.includes("t.nodeScopeTreeFail"), "tree failure degrades instead of blocking the range");
assert.ok(stats.includes("nodeId ? t.noDataScope : t.noData"), "scoped empty state explains itself");
for (const key of ["nodeScope", "nodeScopeAll", "nodeScopeSearch", "nodeScopeEmpty", "nodeScopeTreeFail", "noDataScope"]) {
  assert.equal((stats.match(new RegExp("\\b" + key + ":\\s", "g")) || []).length, 2, "copy declared for zh and en: " + key);
}
assert.ok(stats.includes("store.refresh(api, loadExtra())"), "changing the node refetches the report");
assert.ok(stats.includes("[dimension, nodeId, range, custom]"), "重取依赖覆盖节点范围");

// 5) 热力图缓存键必须带节点范围，否则「全部」与子树会互相污染。
const heatmap = readFileSync(new URL("../../../packages/addons/tasks/client/stats/heatmap.cjs", import.meta.url), "utf8");
assert.ok(heatmap.includes("var key = year + \"|\" + scopeKey;"));
assert.ok(heatmap.includes('if (scopeKey) args.nodeId = scopeKey;'));
assert.ok(heatmap.includes("[props.api,props.active,year,key,scopeKey,cache,refresh]"));

// 6) 样式只走主题 token：新增的 .wbt-nsp-* 规则不允许出现裸色值。
const charts = readFileSync(new URL("../../../packages/addons/tasks/client/stats/charts.cjs", import.meta.url), "utf8");
const cssStart = charts.indexOf('".@-nsp{');
const cssEnd = charts.indexOf('":where([data-wb-lt760]) .@-nsp-trigger');
assert.ok(cssStart > 0 && cssEnd > cssStart, "picker styles exist");
const cssBlock = charts.slice(cssStart, cssEnd);
for (const token of ["--dsw-alias-brand-primary", "--dsw-alias-bg-layer-1", "--dsw-alias-border-l2", "--dsw-alias-label-primary"]) {
  assert.ok(cssBlock.includes(token), "picker css uses theme token " + token);
}
assert.ok(cssBlock.includes(":focus-visible"), "keyboard focus is visible");
assert.ok(cssBlock.includes("-nsp-row.keyboard"), "arrow-key highlight is styled");

console.log("TASK STATS NODE SCOPE UI PASS", { rows: rows.length, closed: true, wiring: 8, tokens: 4 });
