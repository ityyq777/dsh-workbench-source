// 共享下拉选择控件测试：选项摊平、值归一化、渲染形态与主题 token。
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const DS = require("./dropdown-select.cjs");

const h = React.createElement;

function html(props, ...children) {
  return renderToStaticMarkup(h(DS.Select, props, ...children));
}

test("选项摊平：option 子节点、数组、optgroup、字符串都能变成选项表", () => {
  const options = DS.collectOptions(
    [
      h("option", { value: "" }, "全部"),
      [h("option", { key: "a", value: 20 }, "20 条")],
      h("optgroup", { key: "g", label: "分组" }, h("option", { key: "b", value: "x" }, "X")),
      "裸字符串",
      null,
      false,
    ],
    []
  );
  assert.deepEqual(options, [
    { value: "", label: "全部", disabled: false },
    { value: "20", label: "20 条", disabled: false },
    { value: "x", label: "X", disabled: false },
    { value: "裸字符串", label: "裸字符串", disabled: false },
  ]);
});

test("选项归一化：字符串与对象混用，值统一成字符串（与原生 select 一致）", () => {
  assert.deepEqual(DS.normalize(["a", 2, { value: 3, label: "三" }, { value: "d", disabled: true }]), [
    { value: "a", label: "a", disabled: false },
    { value: "2", label: "2", disabled: false },
    { value: "3", label: "三", disabled: false },
    { value: "d", label: "d", disabled: true },
  ]);
  assert.deepEqual(DS.normalize(undefined), []);
});

test("渲染：按钮即根元素，combobox 语义与选中项文案", () => {
  const out = html({ value: "1", className: "wbt-select", id: "status" }, h("option", { value: "0" }, "待办"), h("option", { value: "1" }, "进行中"));
  // 外层 display:contents 壳不参与布局，真正可点的是里面那个 button
  assert.match(out, /^<span class="wbdd"><button[^>]*type="button"/);
  assert.match(out, /class="wbdd-trigger wbt-select"/);
  assert.match(out, /aria-haspopup="listbox"/);
  assert.match(out, /aria-expanded="false"/);
  assert.match(out, /id="status"/);
  assert.match(out, />进行中</);
  assert.match(out, /class="wbdd-chev"/);
  // 未展开时不应渲染浮层
  assert.doesNotMatch(out, /wbdd-menu/);
});

test("渲染：未命中选项时回落到 placeholder 并标出空态", () => {
  const out = html({ value: "zzz", placeholder: "请选择状态" }, h("option", { value: "0" }, "待办"));
  assert.match(out, /wbdd-trigger--empty/);
  assert.match(out, />请选择状态</);
});

test("渲染：disabled 按钮不可点，title 回落为当前文案", () => {
  const out = html({ value: "0", disabled: true }, h("option", { value: "0" }, "只读"));
  assert.match(out, /disabled/);
  assert.match(out, /title="只读"/);
});

test("样式：只用主题 token，不写死颜色，且不带外部连接", () => {
  const css = DS.styles.join("\n");
  assert.match(css, /var\(--wb-border\)/);
  assert.match(css, /var\(--wb-accent\)/);
  assert.match(css, /var\(--wb-card\)/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/);
  assert.doesNotMatch(css, /url\(/);
});
