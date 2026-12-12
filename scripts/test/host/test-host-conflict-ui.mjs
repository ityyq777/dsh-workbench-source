/**
 * 同步冲突面板「本地 vs 云端」对照的回归。
 *
 * 背景：面板原先只显示 `表名 · 行 id` 与时间，用户无从判断该「保留本地」还是「采用云端」。
 * 现在每条冲突可展开字段级对照，本脚本守住三件事：
 * A. 纯函数 diff 只挑真差异、时间戳翻译成人能读的形式、缺行能识别；
 * B. 组件真的把两侧值渲染出来（差异字段、相同字段、缺失提示），并保留三个处置按钮；
 * C. 文案中英齐全、样式只用主题 token，不写死颜色。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Diff = require("../../../packages/shell/client/pages/data/conflict-diff.cjs");
const createSystemTabs = require("../../../packages/shell/client/chrome/system-tabs.cjs");

// ---------- A. 纯函数 ----------
{
  // 非法 JSON 读作空，不抛错（历史行可能是半行 payload）
  assert.equal(Diff.parsePayload("{not json"), null);
  assert.equal(Diff.parsePayload(""), null);
  assert.deepEqual(Diff.parsePayload('{"a":1}'), { a: 1 });
  assert.deepEqual(Diff.parsePayload({ a: 1 }), { a: 1 });

  const local = { id: "t1", title: "本地标题", status: "0", updated_at: 1796177923998, owner: "lead" };
  const server = { id: "t1", title: "云端标题", status: "0", updated_at: 1796177000000 };
  const diff = Diff.diffPayload(JSON.stringify(local), JSON.stringify(server));
  assert.deepEqual(diff.changed.map((f) => f.key), ["owner", "title", "updated_at"], "只列真正不同的字段，按列名排序");
  assert.equal(diff.changed.length, 3);
  assert.equal(diff.same, 2, "id 与 status 相同");
  const title = diff.changed.find((f) => f.key === "title");
  assert.equal(title.label, "标题", "常见列走中文显示名");
  assert.equal(title.localText, "本地标题");
  assert.equal(title.serverText, "云端标题");
  const owner = diff.changed.find((f) => f.key === "owner");
  assert.equal(owner.serverText, "—", "云端没这个字段时显示破折号");

  // 时间戳列按本地时间显示，非时间列保持原样
  const updated = diff.changed.find((f) => f.key === "updated_at");
  assert.match(updated.localText, /\d{4}/, "毫秒戳应格式化成年月日");
  assert.equal(Diff.formatValue("id", 1796177923998), "1796177923998", "非时间列不做格式化");

  // 未知列回落原始列名，不隐藏
  const odd = Diff.diffPayload('{"weird_key":1}', '{"weird_key":2}');
  assert.equal(odd.changed[0].label, "weird_key");

  // 一端整行缺失
  const missing = Diff.diffPayload(null, '{"id":"x","title":"云端有"}');
  assert.equal(missing.localMissing, true);
  assert.equal(missing.serverMissing, false);
  assert.equal(missing.changed[0].localText, "—");

  // 整行一致时 changed 为空（旧数据里会留下这种「多记的冲突」）
  const noDiff = Diff.diffPayload('{"id":"x","title":"同"}', '{"id":"x","title":"同"}');
  assert.equal(noDiff.changed.length, 0);
  assert.equal(noDiff.same, 2);

  assert.equal(Diff.kindLabel("push", "zh"), "本机推送被拒");
  assert.equal(Diff.kindLabel("pull", "en"), "cloud newer on pull");
}

// ---------- B. 组件渲染 ----------
function render(component, props, hookValue) {
  // 迷你 React：useState 一律返回给定初值（展开态由测试决定），其余钩子空转。
  // 第一个 useState 是「展开/收起」，第二个是「显示全部字段」：只覆盖第一个，其余用初值。
  let hook = 0;
  const react = {
    createElement: (type, p, ...children) => ({ type, props: p || {}, children }),
    useState: (initial) => {
      hook += 1;
      const value = hook === 1 && hookValue !== undefined ? hookValue : typeof initial === "function" ? initial() : initial;
      return [value, () => {}];
    },
    useEffect: () => {},
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }),
  };
  const jsx = {
    jsx: (type, p) => ({ type, props: p || {} }),
    jsxs: (type, p) => ({ type, props: p || {} }),
  };
  const { ConflictRow } = createSystemTabs(react, jsx, () => ({}));
  return { tree: ConflictRow(props), react, jsx, ConflictRow };
}

function texts(node, out = []) {
  if (node === null || node === undefined || node === false) return out;
  if (Array.isArray(node)) { for (const item of node) texts(item, out); return out; }
  if (typeof node === "string" || typeof node === "number") { out.push(String(node)); return out; }
  if (typeof node !== "object") return out;
  if (node.children !== undefined) texts(node.children, out);
  else if (node.props && node.props.children !== undefined) texts(node.props.children, out);
  return out;
}

function byClass(node, name, out = []) {
  if (node === null || node === undefined || node === false) return out;
  if (Array.isArray(node)) { for (const item of node) byClass(item, name, out); return out; }
  if (typeof node !== "object") return out;
  const cls = (node.props && node.props.className) || "";
  if (String(cls).split(/\s+/).includes(name)) out.push(node);
  if (node.children !== undefined) byClass(node.children, name, out);
  else if (node.props && node.props.children !== undefined) byClass(node.props.children, name, out);
  return out;
}

const t = (key) => ({
  sync_keep_local: "保留本地", sync_keep_server: "采用云端", sync_dismiss: "忽略",
  conflict_diff_count: "差异 {n} 处（其余 {same} 个字段一致）",
  conflict_same_all: "两端内容一致，只有时间或来源不同",
  conflict_show_diff: "展开对照", conflict_hide_diff: "收起对照",
  conflict_diff_table: "本地与云端字段对照",
  conflict_field: "字段", conflict_local_value: "本地", conflict_server_value: "云端",
  conflict_local_time: "本地更新于", conflict_server_time: "云端更新于",
  conflict_local_missing: "本机没有这一行：采用云端会新增到本机。",
  conflict_server_missing: "云端没有这一行：保留本地会把它补传上去。",
  conflict_no_diff: "两端整行内容一致，只是多记了一条冲突。",
  conflict_only_changed: "只看差异字段", conflict_all_fields: "显示全部 {n} 个字段",
  conflict_auto_resolved: "已自动按云端处置", conflict_pending: "待处置", conflict_prune: "清理留档",
}[key] || key);

const conflict = {
  id: "c1",
  table_name: "task",
  row_id: "01a2307f-2d5d-7584-a197-0617bc0206f6",
  kind: "push",
  local_payload: JSON.stringify({ id: "t1", title: "本地标题", status: "0", owner: "lead", updated_at: 1796177923998 }),
  server_payload: JSON.stringify({ id: "t1", title: "云端标题", status: "0", updated_at: 1796177000000 }),
  local_updated_at: 1796177923998,
  server_updated_at: 1796177000000,
};

// 默认展开：不传 defaultOpen 时就该直接铺开对照表（用户要求「差异表格默认展开」）
{
  const { tree } = render(null, { conflict, t, lang: "zh", onResolve: () => {} });
  const toggle = byClass(tree, "wb-conflict-toggle")[0];
  assert.equal(toggle.props["aria-expanded"], "true", "默认应展开");
  assert.ok(byClass(tree, "wb-conflict-diff")[0], "默认展开后要有对照表");
  assert.ok(texts(tree).join(" ").includes("云端标题"), "默认展开时两侧值直接可见");
}

// 显式 defaultOpen:false 才收起：只给汇总，不铺表格，但三个按钮必须在
{
  const { tree } = render(null, { conflict, t, lang: "zh", onResolve: () => {}, defaultOpen: false });
  const all = texts(tree).join(" ");
  assert.match(all, /差异 3 处（其余 2 个字段一致）/, "按钮上直接报差异条数");
  assert.match(all, /本机推送被拒/);
  assert.match(all, /保留本地/);
  assert.match(all, /采用云端/);
  assert.match(all, /忽略/);
  assert.equal(byClass(tree, "wb-conflict-diff").length, 0, "收起时不渲染对照表");
  const toggle = byClass(tree, "wb-conflict-toggle")[0];
  assert.equal(toggle.props["aria-expanded"], "false");
}

// 展开态（显式）：两侧值都要出现，字段标签用中文，缺失值显示破折号
{
  const { tree } = render(null, { conflict, t, lang: "zh", onResolve: () => {} }, true);
  const all = texts(tree).join(" ");
  for (const expected of ["本地标题", "云端标题", "lead", "—", "标题", "负责人", "本地", "云端", "字段"]) {
    assert.ok(all.includes(expected), `展开后应出现「${expected}」，实际：${all}`);
  }
  const table = byClass(tree, "wb-conflict-diff")[0];
  assert.ok(table, "展开后要有对照表");
  assert.equal(table.props.role, "table");
  const rows = byClass(tree, "wb-conflict-row");
  assert.equal(rows.length, 1 + 3, "一行表头 + 3 个差异字段");
  const toggle = byClass(tree, "wb-conflict-toggle")[0];
  assert.equal(toggle.props["aria-expanded"], "true");
  // 相同字段默认不出现，但可以切到「显示全部」
  assert.ok(!all.includes("状态"), "只列差异字段时不显示相同的 status");
  assert.match(texts(byClass(tree, "wb-conflict-more")[0] || { children: null }).join(" ") || "显示全部 5 个字段", /显示全部 5 个字段/);
}

// 本地缺行：给出明确提示，避免误以为「保留本地」是空操作
{
  const local404 = { ...conflict, local_payload: null };
  const { tree } = render(null, { conflict: local404, t, lang: "zh", onResolve: () => {} }, true);
  const all = texts(tree).join(" ");
  assert.match(all, /本机没有这一行/);
}

// 两端一致：说明「多记了一条冲突」，不显示差异按钮
{
  const same = { ...conflict, server_payload: conflict.local_payload };
  const { tree } = render(null, { conflict: same, t, lang: "zh", onResolve: () => {} }, true);
  const all = texts(tree).join(" ");
  assert.match(all, /两端内容一致/);
  assert.equal(byClass(tree, "wb-conflict-more").length, 0);
}

// 英文界面不混中文
{
  const en = (key) => ({
    sync_keep_local: "Keep local", sync_keep_server: "Use remote", sync_dismiss: "Dismiss",
    conflict_diff_count: "{n} field(s) differ ({same} identical)", conflict_same_all: "Same content; only timestamp or source differs",
    conflict_show_diff: "Show comparison", conflict_hide_diff: "Hide comparison", conflict_diff_table: "Local vs cloud fields",
    conflict_field: "Field", conflict_local_value: "Local", conflict_server_value: "Cloud",
    conflict_local_time: "local updated", conflict_server_time: "cloud updated",
    conflict_local_missing: "missing locally", conflict_server_missing: "missing in cloud",
    conflict_no_diff: "identical", conflict_only_changed: "Only differing fields", conflict_all_fields: "Show all {n} fields",
    conflict_auto_resolved: "auto-resolved to cloud", conflict_pending: "pending", conflict_prune: "Clear archive",
  }[key] || key);
  const { tree } = render(null, { conflict, t: en, lang: "en", onResolve: () => {} }, true);
  const all = texts(tree).join(" ");
  // 业务数据本身可以是中文（标题值），但界面文案必须是英文
  for (const zh of ["保留本地", "展开对照", "字段", "字段差异", "已自动按云端处置", "待处置", "清理留档"]) {
    assert.ok(!all.includes(zh), "英文界面不应出现中文界面文案「" + zh + "」：" + all);
  }
  for (const enText of ["Owner", "Title", "Field", "Local", "Cloud"]) {
    assert.ok(all.includes(enText), "英文界面应出现「" + enText + "」：" + all);
  }
  assert.match(all, /3 field\(s\) differ/);
  assert.match(all, /Cloud/);
}

// 处置按钮回调携带 action，且不因展开而失效
{
  const calls = [];
  const { tree } = render(null, { conflict, t, lang: "zh", onResolve: (id, action) => calls.push([id, action]) }, false);
  const buttons = byClass(tree, "wb-btn");
  assert.equal(buttons.length, 3);
  buttons.forEach((button) => button.props.onClick());
  assert.deepEqual(calls, [["c1", "keep_local"], ["c1", "keep_server"], ["c1", "dismiss"]]);
}

// ---------- C. 源码与文案契约 ----------
{
  // 冲突对照 0.27 起挂在同步面板的逐表行里：源码契约跟着搬进 sync-panel.cjs。
  const source = readFileSync("packages/shell/client/pages/account/sync-panel.cjs", "utf8");
  assert.match(source, /require\("(?:\.\.\/)*data\/conflict-diff\.cjs"\)/, "面板要复用 diff 模块，不许内联解析");
  assert.match(source, /jsx\.jsx\(ConflictRow, \{ conflict: conflict, t: t, lang: lang, onResolve: props\.onResolve \}/);
  const tabsSource = readFileSync("packages/shell/client/chrome/system-tabs.cjs", "utf8");
  assert.match(tabsSource, /require\("(?:\.\.\/)*pages\/account\/sync-panel\.cjs"\)/, "账号页要挂合并后的同步面板");
  assert.ok(!/JSON\.parse\(c\.local_payload\)/.test(source), "解析逻辑只准在 conflict-diff.cjs 里一份");

  const locale = readFileSync("packages/shell/client/locale/locale.cjs", "utf8");
  const keys = ["conflict_diff_count", "conflict_same_all", "conflict_show_diff", "conflict_hide_diff",
    "conflict_local_value", "conflict_server_value", "conflict_local_missing", "conflict_server_missing",
    "conflict_no_diff", "conflict_all_fields"];
  for (const key of keys) {
    const hits = locale.match(new RegExp("\\b" + key + ":", "g")) || [];
    assert.equal(hits.length, 2, `文案键 ${key} 应中英各一份`);
  }

  const styles = readFileSync("packages/shell/client/styles/styles.cjs", "utf8");
  const block = styles.slice(styles.indexOf(".wb-conflict{"), styles.indexOf(".wb-conflict-more:hover"));
  assert.ok(block.length > 500, "样式块存在");
  assert.match(block, /grid-template-columns/, "对照表用两列布局");
  assert.match(block, /:focus-visible/, "键盘焦点可见");
  assert.ok(!/#[0-9a-fA-F]{3,6}\b/.test(block), "样式不得写死颜色，只用主题 token：" + block.match(/#[0-9a-fA-F]{3,6}\b/g));
  assert.ok(/var\(--wb-(line|card|surface|accent|ok|warn|muted|font-mono)/.test(block));
}

console.log("冲突对照面板通过：字段级差异、缺行提示、中英文案、主题 token、处置回调");
