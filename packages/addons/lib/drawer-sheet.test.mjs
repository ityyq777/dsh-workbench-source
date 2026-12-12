// 共享抽屉容器：宿主三个详情抽屉（审计记录、视图详情、Action 权限）共用的内容骨架。
// 结构断言 + 样式防线断言：只描述看得见的结果，不断言源码写法。
import test from "node:test";
import assert from "node:assert/strict";
import DS from "./drawer-sheet.cjs";

/** 最小 h 垫片：产出 { type, props, children }，足够检查结构与文本。 */
function h(type, props, ...children) {
  return { type, props: props || {}, children };
}

/** 子节点：垫片直接收参数，React 会顺手 flatten 一层，这里按同样口径拍平。 */
const kids = (node) => (node && Array.isArray(node.children) ? node.children.flat(Infinity) : []);

function walk(node, out = []) {
  if (!node || typeof node !== "object") return out;
  out.push(node);
  kids(node).forEach((child) => walk(child, out));
  return out;
}

const classes = (node) => String((node.props && node.props.className) || "").split(/\s+/).filter(Boolean);

test("不带底条时只有一段可滚动正文", () => {
  const plain = DS.Sheet(h, { className: "wbdrawer-audit" }, h("div", { className: "wbh-card" }));
  assert.deepEqual(classes(plain), ["wbdrawer", "wbdrawer-audit"]);
  assert.equal(kids(plain).length, 1);
  assert.deepEqual(classes(kids(plain)[0]), ["wbdrawer-body"]);
  assert.equal(kids(kids(plain)[0]).length, 1);
});

test("传 footer 时正文与底条分段，底条不随正文滚动", () => {
  const withFoot = DS.Sheet(h, { footer: h("div", { className: "wbh-action-status" }, "已保存") }, h("div", { className: "wbh-card" }));
  assert.equal(kids(withFoot).length, 2);
  assert.deepEqual(classes(kids(withFoot)[1]), ["wbdrawer-foot"]);
  assert.equal(walk(withFoot).filter((n) => classes(n).includes("wbh-action-status")).length, 1);
});

test("空正文不崩、不残留多余空格", () => {
  const empty = DS.Sheet(h, {});
  assert.deepEqual(classes(empty), ["wbdrawer"]);
  assert.equal(kids(kids(empty)[0]).length, 0);
});

test("样式守住横向溢出的三条防线", () => {
  const css = DS.styles;
  assert.match(css, /\.wbdrawer\{[^}]*box-sizing:border-box/, "根节点要声明 border-box");
  assert.match(css, /\.wbdrawer \*\{box-sizing:border-box\}/, "卡片 width:100% + padding 才不会撑破父级");
  assert.match(css, /\.wbdrawer-body\{[^}]*padding:12px/, "左右留白 12px，与窄档页面本体一致");
  assert.match(css, /\.wbdrawer-body\{[^}]*overflow-wrap:anywhere/, "uuid / JSON 这类长串要折行");
  assert.match(css, /\.wbdrawer-foot\{/, "底条样式随容器一起注入");
  assert.match(css, /\.wbdrawer \.wbh-kv-value\{[^}]*white-space:normal/, "键值行改为折行，不再省略号截断");
  assert.match(css, /\.wbdrawer \.wbvi-matrix table\{[^}]*min-width:0/, "视图矩阵的 520px 下限在抽屉里取消");
});
