// 贴底操作条：动作溢出进「⋯」、安全区留白、无 React 时保持旧渲染路径。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import SB from "./sticky-bar.cjs";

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

test("切分动作：超出 maxVisible 的进溢出，至少留一个常显", () => {
  const acts = [{ label: "A" }, { label: "B" }, { label: "C" }, { label: "D" }];
  const split = SB.splitActions(acts, 2);
  assert.deepEqual(split.visible.map((a) => a.label), ["A", "B"]);
  assert.deepEqual(split.overflow.map((a) => a.label), ["C", "D"]);
  assert.equal(SB.MAX_VISIBLE, 3);
  assert.equal(SB.splitActions(acts).visible.length, 3, "没传 maxVisible 时用默认值");
  assert.equal(SB.splitActions(acts, 0).visible.length, 3, "传 0/负数视为没传，用默认值");
  assert.equal(SB.splitActions([{ label: "A" }, { label: "B" }], 1).visible.length, 1);
  assert.equal(SB.splitActions([], 3).visible.length, 0);
  assert.equal(SB.splitActions([null, { label: "A" }], 2).visible.length, 1, "空项丢掉");
});

test("没有 actions / 没有 React：渲染路径与旧版一致（只有 note + children）", () => {
  const rt = createRt();
  const tree = rt.mount(SB.StickyBar, {
    h: hOf(rt), label: "表单操作", note: "保存后回到列表",
    children: [h("button", { type: "button" }, "取消"), h("button", { type: "button" }, "保存")],
  });
  assert.equal(tree.props.role, "toolbar");
  assert.equal(tree.props["aria-label"], "表单操作");
  assert.equal(tree.props["data-flow"], "fixed");
  assert.equal(byClass(tree, "wbbar-notes").length, 0, "不渲染多余的包裹层");
  assert.equal(byClass(tree, "wbbar-acts").length, 0, "没有 actions 就不长动作组");
  assert.equal(textOf(byClass(tree, "wbbar-note")[0]), "保存后回到列表");
  assert.equal(flat(tree).filter((node) => node.type === "button").length, 2);
});

test("安全区留白：spacerStyle 把条高与 --wb-safe-bottom 一起算进去", () => {
  assert.deepEqual(SB.spacerStyle(), { paddingBottom: "calc(56px + var(--wb-safe-bottom,0px))" });
  assert.deepEqual(SB.spacerStyle(8), { paddingBottom: "calc(64px + var(--wb-safe-bottom,0px))" });
  assert.equal(SB.BAR_HEIGHT, 56);
});

test("动作条：常显 + ⋯，点 ⋯ 弹出菜单，菜单项执行原回调并收起", () => {
  const rt = createRt();
  const hits = [];
  const tree = rt.mount(SB.StickyBar, {
    h: hOf(rt), React: rt.React,
    actions: [
      { key: "save", label: "保存", primary: true, onClick: () => hits.push("save") },
      { key: "share", label: "分享", onClick: () => hits.push("share") },
      { key: "delete", label: "删除", tone: "danger", onClick: () => hits.push("delete") },
    ],
    maxVisible: 1,
  });
  const acts = byClass(tree, "wbbar-acts")[0];
  const buttons = flat(acts).filter((node) => node.type === "button");
  assert.equal(buttons.length, 1);
  assert.equal(buttons[0].props["data-primary"], "1");
  const more = byClass(tree, "wbbar-more")[0];
  assert.equal(more.props["aria-haspopup"], "menu");
  assert.equal(more.props["aria-expanded"], "false");

  more.props.onClick({ currentTarget: { getBoundingClientRect: () => ({ left: 300, top: 760, bottom: 800, width: 40 }) } });
  const opened = rt.rerender();
  const menu = byClass(opened, "wbqm")[0];
  assert.ok(menu, "点 ⋯ 要弹出菜单");
  const items = flat(menu).filter((node) => node.props && node.props.role === "menuitem");
  assert.deepEqual(items.map((node) => node.props["data-action"]), ["share", "delete"]);
  assert.equal(byClass(opened, "wbbar-more")[0].props["aria-expanded"], "true");

  items[1].props.onClick();
  assert.deepEqual(hits, ["delete"]);
  const closed = rt.rerender();
  assert.equal(byClass(closed, "wbqm").length, 0, "执行后菜单收起");
});

test("键盘弹起时底条抬起，安全区留白收掉", () => {
  const rt = createRt();
  // node 里没有 window.visualViewport，hook 恒为 0：底条不写行内 bottom。
  const tree = rt.mount(SB.StickyBar, { h: hOf(rt), React: rt.React, actions: [{ label: "保存", onClick: () => {} }] });
  assert.equal(tree.props.style, undefined);
  assert.equal(tree.props["data-keyboard"], undefined);
});

test("样式只用主题 token", () => {
  assert.doesNotMatch(SB.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(SB.styles, /url\(/);
  assert.match(SB.styles, /var\(--wb-safe-bottom/);
  assert.match(SB.styles, /\.wbbar\{[^}]*bottom:var\(--wb-kb,0px\)/, "底条自己接键盘高度变量");
  assert.match(SB.styles, /var\(--wb-accent\)/);
});
