// 单行横滑条：分组 chips、吸附、边缘渐隐与滚轮映射。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import SS from "./scroll-strip.cjs";

let H = null; // 当前用例的元素工厂（createRt 里绑定）
function hOf(rt) { H = rt.React.createElement; return H; }
function h(type, props) { return H.apply(null, arguments); }
function createRt() { const rt = createReact(); H = rt.React.createElement; return rt; }

function flat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => flat(item, out)); return out; }
  if (typeof node.type === "function") return flat(node.type(node.props || {}), out);
  out.push(node);
  const kids = node.props && node.props.children !== undefined ? node.props.children : node.children;
  flat(kids, out);
  return out;
}

function cls(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(/\s+/) : [];
}

function byClass(tree, name) {
  return flat(tree).filter((node) => cls(node).includes(name));
}

/** 取出元素下所有文本（垫片把 children 一律套进 props.children）。 */
function textOf(node) {
  const kids = node && (node.props && node.props.children !== undefined ? node.props.children : node.children);
  const out = [];
  (function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && value !== undefined && typeof value !== "object") out.push(String(value));
    else if (value && typeof value === "object") walk(value.props && value.props.children !== undefined ? value.props.children : value.children);
  })(kids);
  return out.join("");
}

test("滚轮映射：纵向滚轮按 1:1 走横向，显式横滚优先", () => {
  assert.equal(SS.wheelDelta({ deltaX: 0, deltaY: 30 }), 30);
  assert.equal(SS.wheelDelta({ deltaX: -40, deltaY: 5 }), -40);
  assert.equal(SS.wheelDelta({}), 0);
});

test("边缘状态：不可滚、到起头、到末尾、两端都有", () => {
  assert.deepEqual(SS.edgeState({ scrollLeft: 0, scrollWidth: 300, clientWidth: 300 }), { scrollable: false, edge: "none" });
  assert.deepEqual(SS.edgeState({ scrollLeft: 0, scrollWidth: 600, clientWidth: 300 }), { scrollable: true, edge: "end" });
  assert.deepEqual(SS.edgeState({ scrollLeft: 300, scrollWidth: 600, clientWidth: 300 }), { scrollable: true, edge: "start" });
  assert.deepEqual(SS.edgeState({ scrollLeft: 120, scrollWidth: 600, clientWidth: 300 }), { scrollable: true, edge: "both" });
});

test("分组 chips：组名 + 计数式 chip，组与组之间自动分隔", () => {
  const rt = createRt();
  const picked = [];
  const tree = rt.mount(SS.ScrollStrip, {
    h: hOf(rt), React: rt.React, label: "日期", snap: true,
    activeKey: "t2", onSelect: (key) => picked.push(key),
    groups: [
      { key: "today", label: "今天", items: [{ key: "t1", label: "09:00" }, { key: "t2", label: "14:00" }] },
      { key: "tomorrow", label: "明天", items: [{ key: "t3", label: "10:00" }] },
    ],
  });
  assert.equal(byClass(tree, "wbstrip-group").length, 2);
  assert.equal(textOf(byClass(tree, "wbstrip-group-label")[0]), "今天");
  const chips = byClass(tree, "wbstrip-chip");
  assert.equal(chips.length, 3);
  assert.equal(chips[1].props["data-active"], "1", "activeKey 命中的那枚是选中态");
  assert.equal(chips[0].props["data-active"], "0");
  chips[2].props.onClick();
  assert.deepEqual(picked, ["t3"], "没给 onClick 时走 onSelect(key)");

  const strip = byClass(tree, "wbstrip")[0];
  assert.equal(strip.props["data-snap"], "1", "传了 snap 才吸附");
  const inner = byClass(tree, "wbstrip-inner")[0];
  assert.equal(inner.props.role, "group");
  assert.equal(inner.props.tabIndex, 0, "键盘可达");
});

test("不传 groups：children 原样横排（日期条/页签的旧用法不变）", () => {
  const rt = createRt();
  const e = hOf(rt);
  const tree = rt.mount(SS.ScrollStrip, {
    h: hOf(rt), React: rt.React, label: "页签",
    children: [
      e("button", { type: "button", key: "a", className: "seg" }, "全部"),
      e("button", { type: "button", key: "b", className: "seg" }, "未完成"),
    ],
  });
  assert.equal(byClass(tree, "wbstrip-group").length, 0);
  assert.equal(byClass(tree, "wbstrip-inner")[0].props["aria-label"], "页签");
  assert.equal(flat(tree).filter((node) => cls(node).includes("seg")).length, 2);
  assert.equal(byClass(tree, "wbstrip")[0].props["data-snap"], undefined);
});

test("Chip：分段切换用 role=tab 时给 aria-selected，不用 aria-pressed", () => {
  const rt = createRt();
  const tab = rt.mount(SS.Chip, { h: hOf(rt), role: "tab", active: true, children: "本周" });
  assert.equal(tab.props.role, "tab");
  assert.equal(tab.props["aria-selected"], "true");
  assert.equal(tab.props["aria-pressed"], undefined);
  const plain = rt.mount(SS.Chip, { h: hOf(rt), active: false, children: "本月" });
  assert.equal(plain.props["aria-pressed"], "false");
  assert.equal(plain.props["aria-selected"], undefined);
});

test("样式：只用主题 token，横滑不外溢、带吸附与渐隐", () => {
  assert.doesNotMatch(SS.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(SS.styles, /url\(/);
  assert.match(SS.styles, /overscroll-behavior-x:contain/);
  assert.match(SS.styles, /scroll-snap-type:x proximity/);
  assert.match(SS.styles, /mask-image/);
  assert.match(SS.styles, /var\(--wb-accent\)/);
});
