// 长按快捷面板：位置裁决（纯函数）、渲染形态、二次确认流程与主题 token。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import QM from "./quick-menu.cjs";

const h = (rt) => rt.React.createElement;

/** 摊平整棵树（渲染结果里 children 会被数组套数组）。 */
function flat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => flat(item, out)); return out; }
  out.push(node);
  const kids = node.children || (node.props && node.props.children) || [];
  (Array.isArray(kids) ? kids : [kids]).forEach((item) => flat(item, out));
  return out;
}

function rowsOf(tree) {
  return flat(tree).filter((node) => node && node.props && node.props.role === "menuitem");
}

function pick(tree, action) {
  return flat(tree).filter((node) => node && node.props && node.props["data-action"] === action)[0];
}

test("位置裁决：视口右下角要夹回来，不把面板放到屏幕外", () => {
  const box = QM.positionOf({ x: 350, y: 630, viewport: { width: 360, height: 640 }, width: 200, height: 80 });
  assert.equal(box.left, 360 - 200 - 8);
  assert.equal(box.top, 640 - 80 - 8);
  const leftTop = QM.positionOf({ x: 2, y: 2, viewport: { width: 360, height: 640 }, width: 200, height: 80 });
  assert.equal(leftTop.left, 8);
  assert.equal(leftTop.top, 8, "按下的位置往上夹到边距");
});

test("位置裁决：有锚点矩形时贴下沿，下方放不下就翻到上沿", () => {
  const below = QM.positionOf({
    anchorRect: { left: 30, top: 100, bottom: 160, width: 300 },
    viewport: { width: 360, height: 640 }, width: 200, height: 80,
  });
  assert.equal(below.top, 162);
  assert.equal(below.placement, "below");

  const above = QM.positionOf({
    anchorRect: { left: 30, top: 560, bottom: 620, width: 300 },
    viewport: { width: 360, height: 640 }, width: 200, height: 80,
  });
  assert.equal(above.placement, "above");
  assert.equal(above.top, 560 - 80 - 2);
});

test("组件把 viewport 透传给位置裁决，宿主不必自己先夹边", () => {
  const rt = createReact();
  const tree = rt.mount(QM.QuickMenu, {
    h: h(rt), React: rt.React, width: 180,
    viewport: { width: 320, height: 480 },
    anchorRect: { left: 300, top: 100, bottom: 140, width: 20 },
    items: [{ key: "edit", label: "编辑", onSelect: () => {} }],
  });
  assert.equal(tree.props.style.left, 320 - 180 - 8 + "px", "按传入的视口宽夹到右边距");
  assert.equal(tree.props.style.width, "180px");
  assert.equal(tree.props["data-placement"], "below");
});

test("渲染形态：role=menu、每条一个 menuitem、危险项带 data-tone", () => {
  const rt = createReact();
  const tree = rt.mount(QM.QuickMenu, {
    h: h(rt), React: rt.React,
    x: 20, y: 20, label: "任务操作", width: 180,
    items: [
      { key: "edit", label: "编辑", onSelect: () => {} },
      { key: "delete", label: "删除", tone: "danger", confirm: { text: "删除后不可恢复" }, onSelect: () => {} },
    ],
    onClose: () => {},
  });
  assert.equal(tree.props.role, "menu");
  assert.equal(tree.props["aria-label"], "任务操作");
  assert.equal(tree.props.style.width, "180px");
  const rows = rowsOf(tree);
  assert.equal(rows.length, 2);
  assert.equal(rows[0].props["data-action"], "edit");
  assert.equal(rows[1].props["data-tone"], "danger");
});

test("二次确认：点危险项切成确认态，确认才真的执行，取消退回列表", () => {
  const rt = createReact();
  let done = 0;
  let closed = 0;
  const props = {
    h: h(rt), React: rt.React, x: 10, y: 10,
    items: [
      { key: "edit", label: "编辑", onSelect: () => {} },
      { key: "delete", label: "删除", tone: "danger", confirm: { text: "删除后不可恢复" }, onSelect: () => { done += 1; } },
    ],
    onClose: () => { closed += 1; },
  };
  let tree = rt.mount(QM.QuickMenu, props);
  const del = pick(tree, "delete");
  del.props.onClick();
  tree = rt.rerender();
  const note = flat(tree).filter((node) => node && node.props && node.props.role === "alert")[0];
  assert.ok(note, "确认态要有 role=alert 的说明");
  assert.match(JSON.stringify(note.children), /删除后不可恢复/);
  assert.equal(done, 0, "点危险项只切确认态，不执行");

  const cancel = pick(tree, "cancel");
  cancel.props.onClick();
  tree = rt.rerender();
  assert.equal(rowsOf(tree).length, 2, "取消退回原列表");
  assert.equal(done, 0);

  const del2 = pick(tree, "delete");
  del2.props.onClick();
  tree = rt.rerender();
  const ok = pick(tree, "confirm");
  ok.props.onClick();
  assert.equal(done, 1, "确认后执行一次");
  assert.equal(closed, 1, "执行前先关闭面板");
});

test("样式只用主题 token，不写死颜色", () => {
  assert.doesNotMatch(QM.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(QM.styles, /url\(/);
  assert.match(QM.styles, /var\(--wb-card\)/);
  assert.match(QM.styles, /var\(--wb-danger\)/);
});
