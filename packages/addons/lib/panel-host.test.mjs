// 面板栈：层级校验、高度档、标题/副标题/回退、关闭动画开关与键盘让位。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import PS from "./panel-host.cjs";
import rules from "./panel-rules.cjs";
import keyboard from "./keyboard-inset.cjs";

let H = null; // 当前用例的元素工厂（createRt 里绑定）
function hOf(rt) { H = rt.React.createElement; return H; }
function h(type, props) { return H.apply(null, arguments); }
function createRt() { const rt = createReact(); H = rt.React.createElement; return rt; }

function flat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => flat(item, out)); return out; }
  out.push(node);
  const kids = node.children || (node.props && node.props.children) || [];
  (Array.isArray(kids) ? kids : [kids]).forEach((item) => flat(item, out));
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

test("栈语义：push/pop 幂等、自动 id、onClose 只触发一次", () => {
  const store = PS.createStore();
  assert.equal(store.depth(), 0);
  let closed = 0;
  const first = store.push({ title: "目录", kind: "bottom", onClose: () => { closed += 1; } });
  assert.match(first.id, /^panel-\d+$/, "缺 id 时自动生成");
  assert.equal(store.depth(), 1);
  assert.equal(store.pop(first.id), first);
  assert.equal(store.pop(first.id), null, "重复关闭返回 null");
  assert.equal(closed, 1, "onClose 只跑一次");
  const a = store.push({ id: "a" });
  const b = store.push({ id: "b" });
  assert.equal(store.top().id, "b");
  assert.equal(store.pop("a").id, "a", "可以关中间层");
  assert.equal(store.depth(), 1);
  assert.equal(store.find("b"), b);
  assert.equal(store.find("zzz"), null);
  store.closeAll();
  assert.equal(store.depth(), 0);
});

test("层级校验：底部面板上不许再开面板，整屏上不许开右侧推动层", () => {
  const store = PS.createStore();
  store.push({ id: "filter", kind: "bottom", title: "筛选" });
  const nested = rules.panelViolation(store.top(), { kind: "bottom", title: "详情" });
  assert.equal(nested.code, "PANEL_ON_SHEET");
  assert.equal(nested.level, "error");
  assert.match(nested.message, /先关掉它/);

  const over = rules.panelViolation(store.top(), { kind: "full", title: "详情" });
  assert.equal(over.code, "PANEL_OVER_SHEET", "压整屏只是没先关掉，记 warn");
  assert.equal(over.level, "warn");

  const full = { kind: "full", title: "详情" };
  assert.equal(rules.panelViolation(full, { kind: "right" }).code, "RIGHT_ON_LAYER");
  assert.equal(rules.panelViolation(full, { kind: "bottom" }), null);
  assert.equal(rules.panelViolation(null, { kind: "right" }), null, "基础层之上允许右侧推动");
});

test("层级校验：默认只告警仍入栈（既有调用方不回归），strict 才抛错且不入栈", () => {
  const errors = [];
  const warns = [];
  const originalError = console.error;
  const originalWarn = console.warn;
  console.error = (text) => errors.push(text);
  console.warn = (text) => warns.push(text);
  try {
    const loose = PS.createStore();
    loose.push({ id: "s1", kind: "bottom" });
    loose.push({ id: "s2", kind: "bottom" });
    assert.equal(loose.depth(), 2, "宽松模式照样入栈");
    assert.equal(loose.lastViolation().code, "PANEL_ON_SHEET");
    assert.equal(errors.length, 1, "同一个错误只报一次");
    loose.push({ id: "f1", kind: "full" });
    assert.equal(warns.length, 1, "整屏压底部面板只告警");

    const strict = PS.createStore([], { strict: true });
    strict.push({ id: "s1", kind: "bottom" });
    assert.throws(() => strict.push({ id: "s2", kind: "bottom" }), /PANEL_ON_SHEET/);
    assert.equal(strict.depth(), 1, "抛错时栈保持原样");
    assert.equal(strict.canPush({ kind: "bottom" }).code, "PANEL_ON_SHEET", "canPush 只问不压");
  } finally {
    console.error = originalError;
    console.warn = originalWarn;
  }
});

test("高度档：half/large 走 density 变量，数字夹在 30%–92%", () => {
  assert.equal(rules.panelHeight({ height: "half" }), "var(--wb-panel-h-half,62%)");
  assert.equal(rules.panelHeight({ height: "large" }), "var(--wb-panel-h-max,92%)");
  assert.equal(rules.panelHeight({ height: "72%" }), "72%");
  assert.equal(rules.panelHeight({ height: 10 }), "30%", "太低会盖不住内容");
  assert.equal(rules.panelHeight({ height: 200 }), "92%", "不能顶到整屏（那是 full 的活）");
  assert.equal(rules.panelHeight({}), null);
});

test("渲染：标题 + 副标题 + 回退 + 关闭 + 遮罩，副标题在标题下方一层", () => {
  const rt = createRt();
  const store = PS.createStore();
  store.push({
    id: "detail", kind: "bottom", title: "任务详情", subtitle: "共 12 条 · 已选 3",
    height: "large", back: true,
    render: () => h("div", { className: "body-x" }, "内容"),
  });
  const tree = rt.mount(PS.PanelHost, { h: hOf(rt), React: rt.React, store, children: h("div", { className: "base" }) });
  const layer = byClass(tree, "wbpanel")[0];
  assert.equal(layer.props["data-kind"], "bottom");
  assert.equal(layer.props["data-panel-id"], "detail");
  assert.equal(layer.props.style["--wbpanel-h"], "var(--wb-panel-h-max,92%)", "高度档写在面板层");
  const titles = byClass(layer, "wbpanel-titles")[0];
  assert.ok(titles, "有副标题时标题外面包一层");
  assert.equal(textOf(byClass(layer, "wbpanel-title")[0]), "任务详情");
  assert.equal(textOf(byClass(layer, "wbpanel-sub")[0]), "共 12 条 · 已选 3");
  const back = byClass(layer, "wbpanel-back")[0];
  assert.equal(back.props["aria-label"], "返回");
  assert.ok(byClass(layer, "wbpanel-close")[0]);
  assert.ok(byClass(layer, "wbpanel-mask")[0].props.onClick, "有遮罩就点得掉");
  assert.equal(byClass(layer, "wbpanel-grab").length, 1, "bottom 才有拖拽把手");
  assert.equal(byClass(layer, "body-x").length, 1);
});

test("渲染：dismissible=false 时不渲染关闭/遮罩按钮，role 退回 region", () => {
  const rt = createRt();
  const store = PS.createStore();
  store.push({ id: "busy", kind: "full", title: "同步中", dismissible: false, render: () => null });
  const tree = rt.mount(PS.PanelHost, { h: hOf(rt), React: rt.React, store, children: null });
  const layer = byClass(tree, "wbpanel")[0];
  assert.equal(byClass(layer, "wbpanel-close").length, 0);
  const mask = byClass(layer, "wbpanel-mask")[0];
  assert.equal(mask.type, "div", "不可关的遮罩是纯占位 div");
  assert.equal(mask.props["aria-hidden"], "true");
  const body = byClass(layer, "wbpanel-body")[0];
  assert.equal(body.props.role, "region");
  assert.equal(body.props["aria-modal"], undefined);
});

test("关闭动画：关闭按钮先出栈（node 里按「减少动效」走同步），掩码点击同样能关", () => {
  assert.equal(PS.CLOSE_ANIMATION_MS, 160);
  const rt = createRt();
  const store = PS.createStore();
  store.push({ id: "a", kind: "bottom", title: "A", render: () => null });
  const tree = rt.mount(PS.PanelHost, { h: hOf(rt), React: rt.React, store, closeAnimation: false, children: null });
  const layer = byClass(tree, "wbpanel")[0];
  byClass(layer, "wbpanel-close")[0].props.onClick();
  assert.equal(store.depth(), 0, "关闭按钮把面板出栈");
  store.push({ id: "b", kind: "bottom", title: "B", render: () => null });
  const tree2 = rt.rerender();
  byClass(byClass(tree2, "wbpanel")[0], "wbpanel-mask")[0].props.onClick();
  assert.equal(store.depth(), 0, "点遮罩同样关闭");
});

test("回退按钮：给了 onClick 就交回调用方，没给就关掉本层", () => {
  const rt = createRt();
  const store = PS.createStore();
  store.push({ id: "p1", kind: "bottom", title: "一层", render: () => null });
  let hits = 0;
  store.push({ id: "p2", kind: "full", title: "二层", back: { label: "回到一层", onClick: () => { hits += 1; } }, render: () => null });
  let tree = rt.mount(PS.PanelHost, { h: hOf(rt), React: rt.React, store, closeAnimation: false, children: null });
  let back = byClass(byClass(tree, "wbpanel")[1], "wbpanel-back")[0];
  assert.equal(back.props["aria-label"], "回到一层");
  back.props.onClick();
  assert.equal(hits, 1);
  assert.equal(store.depth(), 2, "自定义回退不自动出栈");

  store.push({ id: "p3", kind: "full", title: "三层", back: true, render: () => null });
  tree = rt.rerender();
  back = byClass(byClass(tree, "wbpanel")[2], "wbpanel-back")[0];
  back.props.onClick();
  assert.equal(store.depth(), 2, "默认回退 = 关掉本层");
});

test("键盘让位：可视视口收缩多少就减多少，低于阈值不动", () => {
  assert.equal(keyboard.insetHeight({ windowHeight: 800, viewportHeight: 500, offsetTop: 0 }), 300);
  assert.equal(keyboard.insetHeight({ windowHeight: 800, viewportHeight: 740, offsetTop: 0 }), 0, "软键盘收起时不抖");
  assert.equal(keyboard.insetHeight({ windowHeight: 800, viewportHeight: 500, offsetTop: 40 }), 260, "定位偏移要扣掉");
  assert.equal(keyboard.insetHeight({ windowHeight: 800, viewportHeight: 720, offsetTop: 0 }), 80, "等于阈值仍算键盘，与宿主 measureInset 一致");
  assert.equal(keyboard.insetHeight({ windowHeight: 800, viewportHeight: 721, offsetTop: 0 }), 0);
  assert.equal(keyboard.insetHeight({}), 0);
  assert.equal(keyboard.KEYBOARD_MIN_INSET, 80);
  // 与宿主 keyboard.cjs 同签名的 measureInset(view)：宿主改成 require 这一份，公式只有一处。
  assert.equal(keyboard.measureInset({ innerHeight: 800, visualViewport: { height: 500, offsetTop: 0 } }), 300);
  assert.equal(keyboard.measureInset({ innerHeight: 800, visualViewport: { height: 760, offsetTop: 0 } }), 0);
  assert.equal(keyboard.measureInset({ innerHeight: 800 }), 0, "没有可视视口就返回 0");
  assert.equal(keyboard.measureInset(null), 0);
});

test("基础层：整屏面板出现时藏起底下的内容，避免读屏读到被盖住的列表", () => {
  const rt = createRt();
  const store = PS.createStore();
  store.push({ id: "f", kind: "full", title: "整屏", render: () => null });
  const tree = rt.mount(PS.PanelHost, { h: hOf(rt), React: rt.React, store, children: h("div", { className: "base" }) });
  const base = byClass(tree, "wbpanel-base")[0];
  assert.equal(base.props["data-veiled"], "true");
  assert.equal(base.props["aria-hidden"], "true");
});

test("样式只用主题 token，底部面板自己接 --wb-kb", () => {
  assert.match(PS.styles, /\.wbpanel\[data-kind=bottom\][^}]*bottom:var\(--wb-kb,0px\)/, "键盘高度由 lib 自己让出来");
  assert.doesNotMatch(PS.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(PS.styles, /url\(/);
  assert.match(PS.styles, /var\(--wb-card\)/);
  assert.match(PS.styles, /var\(--wbpanel-h/);
});

test("底座给唯一子视图留滚动槽，与 .wb-view-host 的兜底对齐", () => {
  // 底座是「视图宿主」的替代层：视图根从 .wb-view-host 的直接子节点挪到底座下面，
  // 宿主那条 .wb-view-host>:where(*){overflow:auto} 就命中不到了。这里断言底座自己
  // 声明了同一份兜底（限高 + 滚动），否则窄档统计页这类裸根视图会被 overflow:hidden 裁掉。
  const rule = (PS.styles.match(/\.wbpanel-base>:where\(\*\)\{([^}]*)\}/) || [])[1] || "";
  assert.ok(rule, "底座必须有针对直接子节点的兜底规则");
  assert.match(rule, /flex:1 1 auto/, "子视图撑满底座剩余高度");
  assert.match(rule, /min-height:0/, "不设 min-height:0 时内容会把盒子撑高，滚动条不出现");
  assert.match(rule, /overflow:auto/, "子视图是底座的滚动层");
  assert.match(rule, /overscroll-behavior:contain/, "滚到底不带动外层");
  // 选择器整体带 :where()：视图自己声明了 overflow 或内层滚动槽时仍按自己的走。
  assert.match(PS.styles, /\.wbpanel-base>:where\(\*\)/);
});
