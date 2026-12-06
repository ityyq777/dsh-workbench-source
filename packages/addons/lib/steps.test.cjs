// 共享步骤条与分阶段弹窗外壳测试：步骤状态、可回跳/禁用、逐步校验与提交前全量复核。
"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const stepper = require("./stepper.cjs");
const staged = require("./staged-dialog.cjs");

const h = React.createElement;

function stepsHtml(props) {
  return renderToStaticMarkup(h(stepper.Steps, Object.assign({ h: h }, props)));
}

// 数出某个 data-state 出现几次，用来断言「哪几步处于什么状态」。
function countState(html, state) {
  return (html.match(new RegExp('data-state="' + state + '"', "g")) || []).length;
}

test("步骤状态：当前/已完成/已访问/未访问四态按索引判定", () => {
  assert.equal(stepper.stepState(1, 1, 2), "current");
  assert.equal(stepper.stepState(0, 1, 2), "done");
  assert.equal(stepper.stepState(2, 1, 2), "visited");
  assert.equal(stepper.stepState(3, 1, 2), "todo");
});

test("步骤条：当前步带 aria-current，已完成步显示 ✓，未访问步禁用", () => {
  const out = stepsHtml({
    steps: [{ key: "a", label: "内容" }, { key: "b", label: "归属" }, { key: "c", label: "确认" }],
    current: 1,
    maxVisited: 2,
    onJump: function () {},
    label: "创建步骤",
  });
  assert.match(out, /aria-label="创建步骤"/);
  assert.equal(countState(out, "current"), 1);
  assert.equal(countState(out, "done"), 1);
  assert.equal(countState(out, "visited"), 1);
  assert.equal(countState(out, "todo"), 0);
  assert.match(out, /aria-current="step"/);
  assert.match(out, /✓/);
  assert.match(out, /2 \/ 3|2 · 归属/);
});

test("步骤条：invalid 支持按索引或步骤 key 标红，optional 标注可选", () => {
  const byIndex = stepsHtml({
    steps: [{ key: "a", label: "内容" }, { key: "b", label: "归属" }],
    current: 1,
    maxVisited: 1,
    invalid: [true],
  });
  assert.equal((byIndex.match(/data-invalid="true"/g) || []).length, 1);
  const byKey = stepsHtml({
    steps: [{ key: "a", label: "内容" }, { key: "b", label: "标签", optional: true }],
    current: 1,
    maxVisited: 1,
    invalid: { a: true },
  });
  assert.equal((byKey.match(/data-invalid="true"/g) || []).length, 1);
  assert.match(byKey, /可选/);
});

test("步骤条：整体 disabled 时所有步骤按钮禁用", () => {
  const out = stepsHtml({
    steps: [{ key: "a", label: "一" }, { key: "b", label: "二" }],
    current: 0,
    maxVisited: 1,
    disabled: true,
  });
  assert.equal((out.match(/disabled=""/g) || []).length, 2);
});

test("逐步校验：没有 validate 视为通过，返回字符串即不通过", () => {
  assert.equal(staged.validateStep({ key: "a" }), "");
  assert.equal(staged.validateStep({ key: "a", validate: function () {} }), "");
  assert.equal(staged.validateStep({ key: "a", validate: function () { return ""; } }), "");
  assert.equal(staged.validateStep({ key: "a", validate: function () { return "名称不能为空"; } }), "名称不能为空");
});

test("提交前全量复核：返回第一处不通过的步骤，全通过返回 null", () => {
  const steps = [
    { key: "a", validate: function () { return ""; } },
    { key: "b", validate: function () { return "金额不合法"; } },
    { key: "c", validate: function () { return "条件不合法"; } },
  ];
  assert.deepEqual(staged.firstFailing(steps), { index: 1, key: "b", message: "金额不合法" });
  assert.equal(staged.firstFailing([{ key: "a" }, { key: "b", validate: function () { return ""; } }]), null);
});

test("分阶段弹窗：非末步渲染「下一步」，末步才渲染保存文案与进度", () => {
  const Dialog = staged.createStagedDialog({ maskClass: "x-mask", dialogClass: "x-modal" });
  const steps = [
    { key: "a", label: "内容", render: function (hh) { return hh("p", null, "第一步内容"); } },
    { key: "b", label: "确认", render: function (hh) { return hh("p", null, "第二步内容"); } },
  ];
  const first = renderToStaticMarkup(
    h(Dialog, { steps: steps, onClose: function () {}, onSubmit: function () {}, submitText: "创建" }),
  );
  assert.match(first, /第一步内容/);
  assert.doesNotMatch(first, /第二步内容/);
  assert.match(first, /下一步/);
  assert.match(first, /1 \/ 2/);
  assert.doesNotMatch(first, /创建\b(?!中)/);

  const last = renderToStaticMarkup(
    h(Dialog, { steps: steps, initialStep: 1, onClose: function () {}, onSubmit: function () {}, submitText: "保存" }),
  );
  assert.match(last, /第二步内容/);
  assert.match(last, /上一步/);
  assert.match(last, /保存/);
  assert.match(last, /2 \/ 2/);
});

test("分阶段弹窗：错误信息走 role=alert，提交中按钮全部禁用", () => {
  const Dialog = staged.createStagedDialog({ maskClass: "y-mask", dialogClass: "y-modal" });
  const out = renderToStaticMarkup(
    h(Dialog, {
      steps: [{ key: "a", label: "内容", render: function (hh) { return hh("p", null, "内容"); } }],
      submitting: true,
      error: "名称不能为空",
      onClose: function () {},
      onSubmit: function () {},
      submitText: "保存",
    }),
  );
  assert.match(out, /role="alert"/);
  assert.match(out, /名称不能为空/);
  assert.equal((out.match(/disabled=""/g) || []).length, 2);
});

test("分阶段弹窗：单步表单不渲染步骤条", () => {
  const Dialog = staged.createStagedDialog({ maskClass: "z-mask", dialogClass: "z-modal" });
  const out = renderToStaticMarkup(
    h(Dialog, {
      steps: [{ key: "only", label: "仅一步", render: function (hh) { return hh("p", null, "字段"); } }],
      onClose: function () {},
      onSubmit: function () {},
    }),
  );
  assert.doesNotMatch(out, /wbctl-steps/);
  assert.match(out, /字段/);
});

// ——遮罩/底板/步骤条可读性：这几条是「分阶段弹窗透底与标题截断」的回归锁——
test("分阶段弹窗：共享外壳给遮罩与底板加上兜底类名", () => {
  const Dialog = staged.createStagedDialog({ maskClass: "m-mask", dialogClass: "m-modal" });
  const out = renderToStaticMarkup(
    h(Dialog, {
      steps: [{ key: "a", label: "内容", render: function (hh) { return hh("p", null, "字段"); } }],
      onClose: function () {},
      onSubmit: function () {},
    }),
  );
  assert.match(out, /class="m-mask wbctl-mask"/);
  assert.match(out, /class="m-modal wbctl-dialog"/);
});

test("遮罩与底板样式：遮罩加深并模糊，底板先铺实色页面底再叠卡片色", () => {
  const css = staged.styles.join("\n");
  // 遮罩走双类名，压过各插件自己的 .xxx-modal 单类规则（不依赖样式拼接顺序）。
  assert.match(css, /\.wbctl-mask\.wbctl-mask\{[^}]*58%[^}]*backdrop-filter:blur\(4px\)/);
  assert.match(css, /\.wbctl-dialog\.wbctl-dialog\{[^}]*background-color:var\(--dsw-alias-bg-layer-1[^}]*linear-gradient\(var\(--wb-card/);
  assert.match(css, /backdrop-filter:blur\(12px\)/);
});

test("步骤条样式：标题不收缩不省略，提示让位并单独省略，窄屏只藏提示", () => {
  const css = stepper.styles.join("\n");
  const label = css.match(/\.wbctl-step-label\{([^}]*)\}/)[1];
  const hint = css.match(/\.wbctl-step-hint\{([^}]*)\}/)[1];
  assert.match(label, /flex:0 0 auto/);
  assert.doesNotMatch(label, /text-overflow:ellipsis/);
  assert.match(hint, /text-overflow:ellipsis/);
  assert.match(css, /\[data-wb-lt760\]\) \.wbctl-step-list\{flex-wrap:wrap\}/);
  assert.ok(css.includes(".wbctl-step-hint, :where([data-wb-lt760]) .wbctl-step-opt{display:none}"));
  assert.match(css, /\[data-wb-lt520\]\)[^@]*\.wbctl-step-label\{white-space:normal/);
});

test("Enter 归属：只有单行输入推进步骤，多行/按钮/选择器/清单搜索保留自己的回车", () => {
  function input(type, extra) {
    return Object.assign(
      {
        tagName: "INPUT",
        type: type,
        disabled: false,
        readOnly: false,
        isContentEditable: false,
        closest: function () { return null; },
      },
      extra || {},
    );
  }
  assert.equal(staged.isEnterTarget(input("text")), true);
  assert.equal(staged.isEnterTarget(input("password")), true);
  assert.equal(staged.isEnterTarget(input("")), true);
  assert.equal(staged.isEnterTarget(input("text", { disabled: true })), false);
  assert.equal(staged.isEnterTarget(input("text", { readOnly: true })), false);
  assert.equal(staged.isEnterTarget(input("checkbox")), false);
  assert.equal(staged.isEnterTarget({ tagName: "TEXTAREA", type: "" }), false);
  assert.equal(staged.isEnterTarget({ tagName: "BUTTON" }), false);
  assert.equal(staged.isEnterTarget({ tagName: "SELECT" }), false);
  assert.equal(
    staged.isEnterTarget(input("text", { isContentEditable: true })),
    false,
  );
  assert.equal(
    staged.isEnterTarget(input("text", { closest: function (sel) { return sel.indexOf("[data-role=checklist]") >= 0 ? {} : null; } })),
    false,
  );
  assert.equal(
    staged.isEnterTarget(input("text", { closest: function (sel) { return sel.indexOf("[aria-haspopup]") >= 0 ? {} : null; } })),
    false,
  );
  assert.equal(staged.isEnterTarget(null), false);
});
