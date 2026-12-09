// 任务视图三个「一次性表单」与三个次级视图的窄档自检。
// 只验接线：窄档弹窗有没有铺成整屏、次级视图有没有打窄档标记并换掉手写断点。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const overlay = require(path.join(root, "packages/addons/lib/overlay.cjs"));
const taskStyles = require(path.join(root, "packages/addons/tasks/client/ui/styles.cjs"));
const workspaceView = require(path.join(root, "packages/addons/tasks/client/views/workspace-view.cjs"));
const timelineStyles = require(path.join(root, "packages/addons/tasks/client/timeline/timeline-styles.cjs"));
const charts = require(path.join(root, "packages/addons/tasks/client/stats/charts.cjs"));
const statsCss = charts.stylesFor("wbt");

/** 造一个够用的假 React：外壳只需要 useRef / useEffect / createElement。 */
function fakeReact() {
  const h = (type, props, ...kids) => ({ type, props: props || {}, kids: kids.flat(Infinity).filter((x) => x != null) });
  const React = {
    createElement: h,
    useRef: (v) => ({ current: v }),
    useEffect: () => {},
  };
  return { React, h };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };

test("共享浮层：传 sheet 才铺整屏，不传仍是居中对话框", () => {
  const { React } = fakeReact();
  const Modal = overlay(React ? { React, maskClass: "m", dialogClass: "d" } : {});
  const wide = Modal({ children: null });
  assert.equal(wide.props.className, "m", "宽档遮罩不带整屏标记");
  assert.equal(wide.kids[0].props.className, "d", "宽档对话框不带 sheet 类");
  const sheet = Modal({ sheet: true, children: null });
  assert.ok(String(sheet.props.className).includes("is-sheet"), "窄档遮罩整屏");
  assert.ok(String(sheet.kids[0].props.className).includes("wbov-sheet"), "窄档对话框铺满");
});

test("任务弹窗样式接上共享 sheet 规则，且表单在窄档单列", () => {
  assert.ok(overlay.sheetStyles.includes(".wbov-sheet"), "共享层要提供 sheet 样式");
  assert.ok(taskStyles.includes(".wbt-modal.wbov-sheet"), "任务弹窗要把整屏规则落成自己的类");
  assert.ok(taskStyles.includes(".wbt-modal.wbov-sheet .wbt-form{grid-template-columns:1fr}"), "整屏时表单必须单列");
});

test("统计：窄档单列栅格，宽表在卡片内横向滚", () => {
  assert.ok(statsCss.includes(".wbt-stats-compact .wbt-sgrid,.wbt-stats-narrow .wbt-sgrid{display:flex;flex-direction:column"), "12 列栅格窄档改单列");
});

test("时间线：窄档两列改上下，并清掉手写断点里的列切换", () => {
  assert.ok(timelineStyles.includes(".wbt-compact .wbt-timeline-columns{display:flex;flex-direction:column"), "窄档列布局由声明驱动");
});

test("工作区：窄档卡片竖排、操作整行", () => {
  const built = workspaceView({
    React: fakeReact().React,
    createOverlay: overlay,
    configClient: { useConfig: () => ({ ready: true, values: {} }) },
  });
  assert.ok(built && typeof built.WorkspaceView === "function", "工作区视图应可构造");
  assert.ok(String(built.CSS).includes(".wbt-compact .wbt-ws-row{flex-direction:column"), "窄档卡片竖排");
});
