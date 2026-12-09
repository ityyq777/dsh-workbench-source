// 整屏三态：文案三件套、动作/重试回调、骨架复用 skeleton.cjs。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import SP from "./state-panel.cjs";

let H = null; // 当前用例的元素工厂（createRt 里绑定）
function hOf(rt) { H = rt.React.createElement; return H; }
function h(type, props) { return H.apply(null, arguments); }
function createRt() { const rt = createReact(); H = rt.React.createElement; return rt; }

/** 展开式摊平：函数组件就地求值（骨架来自 skeleton.cjs，树是真实 React 元素）。 */
function deepFlat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => deepFlat(item, out)); return out; }
  if (typeof node.type === "function") return deepFlat(node.type(Object.assign({}, node.props)), out);
  out.push(node);
  const kids = node.props && node.props.children !== undefined ? node.props.children : node.children;
  deepFlat(kids, out);
  return out;
}

function cls(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(/\s+/) : [];
}

function byClass(tree, name) {
  return deepFlat(tree).filter((node) => cls(node).includes(name));
}

function textOf(node) {
  const out = [];
  (function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value === null || value === undefined) return;
    else if (typeof value !== "object") out.push(String(value));
    else if (typeof value.type === "function") walk(value.type(Object.assign({}, value.props)));
    else walk(value.props && value.props.children !== undefined ? value.props.children : value.children);
  })(node);
  return out.join("");
}

test("错误态：role=alert，标题说明动作三件套齐全，重试回调接上", () => {
  const rt = createRt();
  let retried = 0;
  const tree = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "error", onRetry: () => { retried += 1; } });
  assert.equal(tree.props["data-kind"], "error");
  assert.equal(tree.props.role, "alert");
  assert.equal(textOf(byClass(tree, "wbstate-title")[0]), "加载失败");
  assert.match(textOf(byClass(tree, "wbstate-desc")[0]), /网络/);
  const button = byClass(tree, "wbstate-act")[0];
  assert.equal(button.props["data-primary"], "1");
  assert.equal(textOf(button), "重试");
  button.props.onClick();
  assert.equal(retried, 1);
});

test("空态：标题/说明可整句覆盖，一个动作按钮", () => {
  const rt = createRt();
  let created = 0;
  const tree = rt.mount(SP.StatePanel, {
    h: hOf(rt), React: rt.React, kind: "empty",
    title: "还没有记录", description: "先建一条再回来。", actionLabel: "新建",
    onAction: () => { created += 1; },
  });
  assert.equal(tree.props.role, "status");
  assert.equal(textOf(byClass(tree, "wbstate-title")[0]), "还没有记录");
  assert.equal(textOf(byClass(tree, "wbstate-desc")[0]), "先建一条再回来。");
  const button = byClass(tree, "wbstate-act")[0];
  assert.equal(textOf(button), "新建");
  button.props.onClick();
  assert.equal(created, 1);
});

test("空态：调用方直接给节点就原样用（不给 onAction 时不生成按钮）", () => {
  const rt = createRt();
  const node = h("a", { href: "#/new", className: "link" }, "去新建");
  const tree = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "empty", action: node });
  assert.equal(byClass(tree, "wbstate-act").length, 0);
  assert.equal(byClass(tree, "link").length, 1);
  const bare = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "empty" });
  assert.equal(byClass(bare, "wbstate-acts").length, 0, "没有动作就不留空位");
});

test("离线与锁定：标题前带状态点", () => {
  const rt = createRt();
  const offline = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "offline" });
  assert.equal(byClass(offline, "wbstate-dot").length, 1);
  assert.equal(offline.props["data-kind"], "offline");
  const locked = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "locked" });
  assert.equal(byClass(locked, "wbstate-dot").length, 1);
});

test("骨架态：复用 skeleton.cjs 的卡片骨架，不另写一份占位结构", () => {
  const rt = createRt();
  const tree = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "skeleton", prefix: "wbq" });
  assert.equal(tree.props["data-kind"], "skeleton");
  assert.equal(tree.props["aria-busy"], true);
  const cards = deepFlat(tree).filter((node) => cls(node).includes("wbq-skeleton-card"));
  assert.equal(cards.length, 3, "skeleton.cjs 固定三张占位卡");
  assert.ok(deepFlat(tree).some((node) => cls(node).includes("wbq-root")), "根类名来自 skeleton.cjs 的 prefix");
  // prefix 相同只造一次骨架组件，避免每次渲染重新挂载。
  assert.equal(SP.skeletonFor("wbq"), SP.skeletonFor("wbq"));
  assert.notEqual(SP.skeletonFor("wbq"), SP.skeletonFor("wbz"));
});

test("语言：en 走英文兜底文案", () => {
  const rt = createRt();
  const tree = rt.mount(SP.StatePanel, { h: hOf(rt), React: rt.React, kind: "error", lang: "en", onRetry: () => {} });
  assert.equal(textOf(byClass(tree, "wbstate-title")[0]), "Couldn't load");
  assert.equal(textOf(byClass(tree, "wbstate-act")[0]), "Retry");
});

test("样式只用主题 token", () => {
  assert.doesNotMatch(SP.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(SP.styles, /url\(/);
  assert.match(SP.styles, /var\(--wb-danger\)/);
  assert.match(SP.styles, /var\(--wb-accent\)/);
});
