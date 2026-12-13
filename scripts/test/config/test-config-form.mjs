/**
 * 声明驱动配置表单的单元测试：只给声明，不启动宿主也不走页面。
 *
 * 覆盖：uiType → 控件映射（含宿主旧 `type` 别名）、select 的 labelKey 取词、
 * 条件过滤（含上下文键）、整组禁用与单行锁定原因、恢复默认链接、空组丢弃。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ConfigForm = require("../../../packages/shell/client/pages/config/config-form.cjs");
const React = require("react");
const { renderToString } = require("react-dom/server");

const t = (key) => key;
const base = { React, t, lang: "zh", busy: false };

function render(props) {
  return renderToString(React.createElement("div", null, props));
}

/* ---------- 1. 控件映射 ---------- */
const items = [
  { key: "a.switch", uiType: "switch", name: "开关", description: "说明" },
  { key: "a.slider", uiType: "slider", name: "滑块", min: 1, max: 9 },
  { key: "a.select", uiType: "select", name: "下拉", options: [{ value: "zip", labelKey: "backup_fmt_zip" }, { value: "json", label: "JSON" }] },
  { key: "a.multi", uiType: "multiselect", name: "多选", options: [{ value: "recent", label: "最近" }, { value: "stale", label: "陈旧" }] },
  { key: "a.input", uiType: "input", name: "文本", maxLength: 8 },
  { key: "a.textarea", uiType: "textarea", name: "长文本" },
  { key: "a.modules", uiType: "modules", name: "模块" },
];
const values = {
  "a.switch": true,
  "a.slider": 3,
  "a.select": "zip",
  "a.multi": ["recent"],
  "a.input": "x",
  "a.textarea": "y",
  "a.modules": null,
};
const html = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, { items, values })));

assert.ok(html.includes("wbh-config-row"), "行外壳复用 wbh-config-row");
assert.ok(html.includes('type="checkbox"'), "开关与多选都落到 checkbox");
assert.ok(html.includes("backup_fmt_zip"), "select 的 labelKey 由 t 取词");
assert.ok(html.includes("wbh-config-checks"), "多选使用共享清单样式");
assert.ok(html.includes("wbh-config-textarea"), "textarea 单独样式");
assert.ok(html.includes("wbh-modules"), "modules 落到模块清单");
assert.ok(html.includes("config_modules"), "模块清单标题走共享取词");

/* ---------- 2. 宿主旧 type 别名 ---------- */
const aliased = [
  { id: "b.bool", type: "boolean", label: "开关" },
  { id: "b.num", type: "number", label: "数字", min: 0, max: 5 },
  { id: "b.sel", type: "select", label: "下拉", options: ["zip", "json"] },
  { id: "b.mods", type: "modules", label: "模块" },
];
const aliasHtml = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: aliased,
  values: { "b.bool": false, "b.num": 1, "b.sel": "zip", "b.mods": null },
})));
assert.ok(aliasHtml.includes('type="checkbox"'), "boolean 别名 → 开关");
assert.ok(aliasHtml.includes("wbh-config-checks") === false, "select 不再被当成多选");
assert.ok(aliasHtml.includes("wbh-modules"), "modules 别名透传");

/* ---------- 3. 条件过滤（含上下文键） ---------- */
const conditioned = [{ key: "c.only", uiType: "switch", name: "仅云端", condition: { dependent_config_key: "cloud.mode", condition_value: ["private", "shared"] } }];
const hidden = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: conditioned, values: {}, context: { "cloud.mode": "none" },
})));
const shown = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: conditioned, values: {}, context: { "cloud.mode": "private" },
})));
assert.ok(!hidden.includes("wbh-config-row"), "条件不满足整行不渲染");
assert.ok(shown.includes("wbh-config-row"), "上下文满足时渲染");

/* ---------- 4. 禁用与锁定原因 ---------- */
const locked = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [{ key: "d.interval", uiType: "slider", name: "间隔", min: 1, max: 60 }],
  values: { "d.interval": 5 },
  disabledIds: { "d.interval": "先开启循环同步" },
})));
assert.ok(locked.includes("wbh-row-lock"), "锁定原因单独一行");
assert.ok(locked.includes("先开启循环同步"), "锁定原因文本透出");
assert.ok(/wbh-config-row off/.test(locked), "整行加 off 类");

/* ---------- 5. 恢复默认 ---------- */
const withReset = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [{ key: "e.x", uiType: "switch", name: "已被改" }],
  values: { "e.x": true },
  overrides: { "e.x": true },
  resetLabel: "恢复默认",
})));
assert.ok(withReset.includes("wb-link"), "改过的项出现恢复默认");
assert.ok(withReset.includes("恢复默认"), "恢复默认文案");
const noReset = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [{ key: "e.y", uiType: "switch", name: "未改" }],
  values: { "e.y": true },
})));
assert.ok(!noReset.includes("wb-link"), "未改的项不出现恢复默认");

/* ---------- 6. 分组、顺序与空组 ---------- */
const groups = [
  { key: "g1", title: "第一组", order: 0 },
  { key: "g2", title: "第二组", order: 1 },
];
const grouped = render(React.createElement(ConfigForm.ConfigForm, Object.assign({}, base, {
  items: [
    { key: "f.1", uiType: "switch", name: "甲", group: "g2" },
    { key: "f.2", uiType: "switch", name: "乙", group: "g1" },
    { key: "f.3", uiType: "switch", name: "丙", group: "g1", condition: { dependent_config_key: "g1.on", condition_value: true } },
  ],
  groups,
  values: { "f.1": false, "f.2": false },
})));
assert.ok(grouped.indexOf("第一组") < grouped.indexOf("第二组"), "分组按声明顺序");
assert.ok(grouped.includes("wb-card"), "默认分组外壳是卡片");
assert.ok(!grouped.includes("丙"), "条件隐藏的项不计入分组");

const emptyGroup = render(React.createElement(ConfigForm.ConfigForm, Object.assign({}, base, {
  items: [{ key: "h.1", uiType: "switch", name: "只剩隐藏项", group: "g1", condition: { dependent_config_key: "cloud.mode", condition_value: "private" } }],
  groups,
  values: {},
  context: { "cloud.mode": "none" },
})));
assert.equal(emptyGroup, "<div></div>", "整组隐藏后不留空卡");

/* ---------- 7. 自定义分组外壳 ---------- */
const custom = render(React.createElement(ConfigForm.ConfigForm, Object.assign({}, base, {
  items: [{ key: "i.1", uiType: "switch", name: "甲", group: "g1" }],
  groups,
  values: { "i.1": true },
  renderGroup: (group, rows) => React.createElement("section", { key: group.key, "data-group": group.key }, rows),
})));
assert.ok(custom.includes("data-group=\"g1\""), "自定义外壳接管分组渲染");

/* ---------- 8. action 白名单控件（uiType=actions） ---------- */
const actionItem = { id: "automation.allowedActions", uiType: "actions", type: "string[]", label: "允许调用的 action" };
const actionOptions = [
  { name: "tasks.create", domain: "wb-addon-tasks", description: "新建任务" },
  { name: "message.send", domain: "wb-addon-message", description: "发消息" },
];
const actionHtml = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [actionItem],
  values: { "automation.allowedActions": ["tasks.create", "legacy.action"] },
  actionOptions,
  onCommit: () => {},
})));
assert.ok(actionHtml.includes("wbh-config-actions"), "actions 控件有自己的外壳");
assert.ok(actionHtml.includes('role="group"'), "actions 控件是分组控件");
assert.equal((actionHtml.match(/type="checkbox"/g) || []).length, 2, "候选项各一枚 checkbox");
assert.ok(actionHtml.includes("tasks.create") && actionHtml.includes("message.send"), "候选项显示 action 名");
assert.ok(actionHtml.includes("wb-addon-tasks"), "非宿主域的候选带域标记");
assert.ok(actionHtml.includes("legacy.action"), "目录外的已选值仍显示，便于移除");
assert.ok(actionHtml.includes("config_actions_extra"), "目录外值有说明文案");
const emptyActionHtml = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [actionItem],
  values: { "automation.allowedActions": [] },
  actionOptions: [],
})));
assert.ok(emptyActionHtml.includes("config_actions_empty"), "目录取不到时给出可读提示");

// 交互：勾选/取消都回写完整数组（留空表示不额外限制，所以不做全选）。
const { itemControl } = ConfigForm;
const changes = [];
const control = itemControl(Object.assign({}, base, {
  item: actionItem, value: ["tasks.create"], actionOptions, disabled: false,
  onCommit: (next) => changes.push(next),
}));
const walk = (node, out = []) => {
  if (!node || typeof node !== "object") return out;
  out.push(node);
  for (const child of [node.props && node.props.children].flat(Infinity)) walk(child, out);
  return out;
};
const labelNodes = walk(control).filter((n) => n.type === "label");
assert.equal(labelNodes.length, 2, "两个 label");
const boxes = labelNodes.map((label) => walk(label).find((c) => c.type === "input"));
boxes[0].props.onChange();
boxes[1].props.onChange();
assert.deepEqual(changes[0], [], "取消勾选写回空数组");
assert.deepEqual(changes[1], ["tasks.create", "message.send"], "追加勾选写回完整数组");
const busyControl = itemControl(Object.assign({}, base, {
  item: actionItem, value: [], actionOptions, disabled: true, onCommit: (next) => changes.push(next),
}));
const busyBox = walk(busyControl).filter((n) => n.type === "label").map((l) => walk(l).find((c) => c.type === "input"))[0];
busyBox.props.onChange();
assert.equal(changes.length, 2, "禁用时点击不回写");

/* ---------- 9. 文本控件：落库中（busy）不锁输入，真锁定才禁用 ---------- */
// 移动端收键盘的根因就是「落库期间把正在编辑的输入框 disable」，这里把两条边界钉住。
const textItems = [{ key: "t.text", uiType: "input", name: "文本" }];
const busyTextHtml = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: textItems, values: { "t.text": "abc" }, busy: true,
})));
assert.ok(!/class="wb-input"[^>]*\sdisabled/.test(busyTextHtml), "落库期间文本输入框不被禁用");
const lockedTextHtml = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: textItems, values: { "t.text": "abc" }, disabled: true,
})));
assert.ok(/class="wb-input"[^>]*\sdisabled/.test(lockedTextHtml), "整组锁定仍禁用文本输入框");

/* ---------- 10. 说明：声明里的多行描述原样透出，默认收起 ---------- */
// 说明由声明方逐项写成完整多行文字（讲清是什么、什么时候改、改了会怎样），表单只负责收起与展开；
// 不再用「描述 + 取值范围 + 可选值」的模板拼接——那会把声明方该讲的话摊薄成同一句话。
const longDesc = "控制审计日志保留多少天。\n超过天数的记录在下一次写入时按批清理，不会立刻删除；改小后旧记录会在下一次写入时消失。";
const explainItems = [
  { key: "j.num", uiType: "slider", name: "保留天数", description: longDesc, min: 7, max: 3650 },
  { key: "j.plain", uiType: "switch", name: "无说明" },
];
const collapsed = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: explainItems,
  values: { "j.num": 30, "j.plain": true },
})));
assert.ok(collapsed.includes("wbh-config-note"), "有说明的项出现说明折叠面板");
assert.ok(!/<details[^>]*\bopen\b/.test(collapsed), "说明默认收起（details 不带 open）");
assert.ok(!collapsed.includes("wbctl-num-hint"), "范围提示不再挂在控件下方");

const opened = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: explainItems,
  values: { "j.num": 30, "j.plain": true },
  explainOpen: true,
})));
assert.ok(/<details[^>]*\bopen\b/.test(opened), "explainOpen 时折叠面板展开");
assert.ok(opened.includes("wbh-config-desc"), "展开后出现说明块");
assert.ok(opened.includes("超过天数的记录"), "多行说明原样进入说明块");
assert.ok(!opened.includes("取值范围"), "不再自动拼「取值范围」");
assert.ok(!opened.includes("wbctl-num-hint"), "展开说明后控件下方仍不重复范围");

// 没有说明就不放按钮，避免一排空按钮。
const plainRow = render(React.createElement(ConfigForm.ConfigRows, Object.assign({}, base, {
  items: [explainItems[1]],
  values: { "j.plain": true },
})));
assert.ok(!plainRow.includes("wbh-config-note"), "无可讲内容时不渲染说明面板");
// 说明入口不是「恢复默认」链接：未改过的项仍不该出现 wb-link。
assert.ok(!plainRow.includes("wb-link"), "说明入口不冒充恢复默认链接");

// 说明就是声明原文：不追加范围、不列候选值，换行与标点原样保留。
const verbatim = ConfigForm.explainOf({
  key: "k.sel", uiType: "select", name: "格式",
  description: "决定导出文件的封装方式。\n压缩包体积更小，JSON 便于人工核对。",
  options: [{ value: "zip", label: "压缩包" }, { value: "json", label: "JSON" }],
});
assert.equal(verbatim, "决定导出文件的封装方式。\n压缩包体积更小，JSON 便于人工核对。", "说明原样返回，不做拼接");
assert.equal(ConfigForm.explainOf({ key: "k.none", uiType: "switch", name: "无" }), "", "没有说明时返回空串");

console.log("CONFIG FORM TEST PASS");
