// 卡片列表：密度档、分组粘性头、图片位、动作溢出与「卡内操作不冒泡」。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import CL from "./card-list.cjs";

let H = null; // 当前用例的元素工厂（createRt 里绑定）
function hOf(rt) { H = rt.React.createElement; return H; }
function h(type, props) { return H.apply(null, arguments); }
function createRt() { const rt = createReact(); H = rt.React.createElement; return rt; }

/** 摊平整棵树（children 可能被数组套数组）。 */
function flat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => flat(item, out)); return out; }
  out.push(node);
  const kids = node.children || (node.props && node.props.children) || [];
  (Array.isArray(kids) ? kids : [kids]).forEach((item) => flat(item, out));
  return out;
}

/** 取直接子元素（垫片的 children 会套多层数组与 null）。 */
function kids(node) {
  const list = node && (node.children !== undefined ? node.children : node.props && node.props.children);
  const out = [];
  (function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value && typeof value === "object") out.push(value);
  })(list);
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

function metaSpans(tree) {
  return byClass(tree, "wbcard-meta").flatMap((node) => flat(node.props.children));
}

test("卡片：不传 density 时完全走旧结构（六域零回归的开关）", () => {
  const rt = createRt();
  const tree = rt.mount(CL.Card, { h: hOf(rt), title: "周报", meta: ["今天", "进行中", "高优"], body: "正文" });
  assert.equal(tree.props["data-wb-card-density"], undefined, "没有档位就不挂密度属性");
  assert.deepEqual(kids(tree).map((node) => node.props.className), ["wbcard-top", "wbcard-meta", "wbcard-body"]);
  assert.equal(metaSpans(tree).length, 3, "三个字段原样露出");
});

test("卡片：D1 只露 1 个字段，其余折成 +N；D2 露 3 个；D3 露 5 个", () => {
  const rt = createRt();
  const meta = ["今天", "进行中", "高优", "3 个子任务", "⏱ 2h"];
  const d1 = rt.mount(CL.Card, { h: hOf(rt), title: "A", meta, density: "D1" });
  assert.equal(d1.props["data-wb-card-density"], "D1");
  assert.equal(metaSpans(d1).length, 2, "1 个字段 + 1 个 +4 标记");
  assert.match(JSON.stringify(metaSpans(d1)), /\+4/);

  rt.mount(CL.Card, { h: hOf(rt), title: "B", meta, density: "d2" });
  const d2 = rt.mount(CL.Card, { h: hOf(rt), title: "B", meta, density: "d2" });
  assert.equal(d2.props["data-wb-card-density"], "D2", "档位大小写不敏感");
  assert.equal(metaSpans(d2).length, 4, "3 个字段 + 1 个 +2 标记");

  const d3 = rt.mount(CL.Card, { h: hOf(rt), title: "C", meta, density: "D3" });
  assert.equal(metaSpans(d3).length, 5, "5 个字段刚好放得下，不出现 +N");
  assert.doesNotMatch(JSON.stringify(metaSpans(d3)), /\+0/);
});

test("卡片：整卡可点，卡内动作区吃掉 click/keydown，不钻进详情", () => {
  const rt = createRt();
  let opened = 0;
  const tree = rt.mount(CL.Card, {
    h: hOf(rt), title: "报告", onClick: () => { opened += 1; },
    actions: [h("button", { type: "button", className: "wbcard-btn" }, "完成")],
  });
  const actions = byClass(tree, "wbcard-actions")[0];
  assert.ok(actions, "动作区要在");
  const event = { stopped: 0, stopPropagation() { this.stopped += 1; } };
  actions.props.onClick(event);
  assert.equal(event.stopped, 1, "click 必须被吞掉");
  actions.props.onKeyDown(event);
  assert.equal(event.stopped, 2, "键盘激活同样不能冒泡到整卡");
  tree.props.onClick();
  assert.equal(opened, 1, "点卡片本体仍然进详情");
});

test("卡片：D3 只常显 1 个动作，多余的交给 onActionsOverflow（不悄悄吞按钮）", () => {
  const rt = createRt();
  const acts = ["编辑", "置顶", "删除"].map((label) => h("button", { type: "button", className: "wbcard-btn" }, label));
  let overflow = null;
  const tree = rt.mount(CL.Card, {
    h: hOf(rt), title: "X", density: "D3", actions: acts,
    onActionsOverflow: (rest) => { overflow = rest; },
  });
  const buttons = flat(byClass(tree, "wbcard-actions")[0]).filter((node) => node.type === "button");
  assert.equal(buttons.length, 2, "1 个常显 + ⋯");
  assert.equal(buttons[1].props["aria-label"], "更多动作");
  const event = { stopped: 0, stopPropagation() { this.stopped += 1; } };
  buttons[1].props.onClick(event);
  assert.equal(overflow.length, 2, "多出来的两个动作原样交出");
  assert.equal(event.stopped, 1);

  // 没接回调时不能丢动作：三个全部渲染。
  const plain = rt.mount(CL.Card, { h: hOf(rt), title: "Y", density: "D3", actions: acts });
  assert.equal(flat(byClass(plain, "wbcard-actions")[0]).filter((node) => node.type === "button").length, 3);
});

test("卡片：有图才多包一层媒体位；没有图时直接子节点仍是 top/meta/body", () => {
  const rt = createRt();
  const withImg = rt.mount(CL.Card, {
    h: hOf(rt), title: "带图", meta: ["今天"],
    image: { src: "./a.png", alt: "缩略图", ratio: "4 / 3" },
  });
  assert.equal(kids(withImg)[0].props.className, "wbcard-media", "有图时多包一层媒体位");
  const img = flat(withImg).filter((node) => node.type === "img")[0];
  assert.ok(img, "图要走 img");
  assert.equal(img.props.alt, "缩略图");
  assert.deepEqual(img.props.style, { aspectRatio: "4 / 3" }, "固定比例，尺寸不随图片原文变化");

  const placeholder = rt.mount(CL.Card, { h: hOf(rt), title: "占位", image: {} });
  assert.equal(flat(placeholder).filter((node) => cls(node).includes("wbcard-thumb-ph")).length, 1);
});

test("卡片：状态点与徽标各走各的色调", () => {
  const rt = createRt();
  const tree = rt.mount(CL.Card, { h: hOf(rt), title: "逾期", dot: "danger", badges: ["高优", { text: "已完成", tone: "ok" }] });
  const dot = byClass(tree, "wbcard-dot")[0];
  assert.equal(dot.props["data-tone"], "danger");
  const badges = byClass(tree, "wbcard-badge");
  assert.equal(badges.length, 2);
  assert.equal(badges[1].props["data-tone"], "ok");
});

test("卡片：href 卡渲染成 a，不再叠 role=button / tabIndex", () => {
  const rt = createRt();
  const tree = rt.mount(CL.Card, { h: hOf(rt), title: "外链", href: "#/x" });
  assert.equal(tree.type, "a");
  assert.equal(tree.props.href, "#/x");
  assert.equal(tree.props.role, undefined);
  assert.equal(tree.props.tabIndex, undefined);
});

test("列表：分组渲染粘性头、组内计数与空组文案", () => {
  const rt = createRt();
  const tree = rt.mount(CL.CardList, {
    h: hOf(rt), React: rt.React,
    groups: [
      { key: "today", title: "今天", count: 2, items: [{ id: 1, title: "A" }, { id: 2, title: "B" }] },
      { key: "tomorrow", title: "明天", items: [] },
    ],
    renderItem: (row) => h(CL.Card, { h: hOf(rt), title: row.title }),
  });
  const heads = byClass(tree, "wbcard-group-head");
  assert.equal(heads.length, 2, "每组一个粘性头");
  assert.equal(textOf(byClass(tree, "wbcard-group-title")[0]), "今天");
  assert.equal(textOf(byClass(tree, "wbcard-group-count")[0]), "2");
  assert.equal(textOf(byClass(tree, "wbcard-group-count")[1]), "0", "没给 count 时用组内条数");
  assert.equal(textOf(byClass(byClass(tree, "wbcard-group")[1], "wbcard-group-empty")[0]), "暂无");
  assert.equal(byClass(tree, "wbcard-item").length, 2);
  assert.equal(tree.props["data-wb-card-density"], undefined, "列表本身不传密度就不挂档位");
});

test("列表：尾注与「没有更多」只在有数据时出现", () => {
  const rt = createRt();
  const tree = rt.mount(CL.CardList, {
    h: hOf(rt), React: rt.React, items: [{ title: "A" }],
    renderItem: (row) => h(CL.Card, { h: hOf(rt), title: row.title }),
    endLabel: "没有更多了", footnote: "共 1 条",
  });
  const bars = byClass(tree, "wbcard-list-bar");
  assert.equal(bars.length, 1);
  assert.equal(textOf(bars[0]), "没有更多了");
  assert.equal(textOf(byClass(tree, "wbcard-footnote")[0]), "共 1 条");
});

test("列表：带图骨架先占住缩略图位置", () => {
  const rt = createRt();
  const tree = rt.mount(CL.CardList, { h: hOf(rt), React: rt.React, loading: true, items: [], skeletonImage: true });
  assert.equal(byClass(tree, "wbcard-skel").length, 3);
  assert.equal(byClass(tree, "wbcard-skel-thumb").length, 3);
  const plain = rt.mount(CL.CardList, { h: hOf(rt), React: rt.React, loading: true, items: [] });
  assert.equal(byClass(plain, "wbcard-skel-thumb").length, 0);
});

test("分页裁决与骨架条数保持旧语义", () => {
  assert.equal(CL.pageState({ loading: true, count: 5 }), "loading");
  assert.equal(CL.pageState({ count: 0 }), "empty");
  assert.equal(CL.pageState({ count: 3, hasMore: true }), "more");
  assert.equal(CL.pageState({ count: 3 }), "end");
  assert.equal(CL.skeletonRows(0), 1);
  assert.equal(CL.skeletonRows(99), 6);
  assert.equal(CL.skeletonRows(), 3);
});

test("样式只用主题 token，密度数值来自 density-tokens", () => {
  assert.doesNotMatch(CL.styles, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(CL.styles, /url\(/);
  assert.match(CL.styles, /var\(--wb-card-thumb\)/);
  assert.match(CL.styles, /var\(--wb-card-pad-y\)/);
  assert.match(CL.styles, /var\(--wb-surface\)/);
});
