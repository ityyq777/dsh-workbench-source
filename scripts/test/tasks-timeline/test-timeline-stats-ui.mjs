// 时间线统计区块的结构回归：不依赖浏览器，直接用 charts.cjs 渲染节点树。
// 覆盖中英文文案、空库、排行行与展开成员、条数选择、截断提示、零值收敛与趋势 KPI。
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { makeCharts } = require("../../../packages/addons/tasks/client/stats/charts.cjs");
const section = require("../../../packages/addons/tasks/client/stats/timeline-section.cjs");
const { buildSection, text } = section;

const ch = makeCharts("wbt");
const walk = (node, out = []) => {
  if (node == null || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((kid) => walk(kid, out)); return out; }
  out.push(node);
  const kids = node.props ? node.props.children : null;
  if (Array.isArray(kids)) kids.forEach((kid) => walk(kid, out));
  else if (kids != null) walk(kids, out);
  // Card 的 right 槽（条数选择器）不在 children 里，单独遍历。
  if (node.props && node.props.right) walk(node.props.right, out);
  return out;
};
const texts = (nodes) => nodes.flatMap((n) => {
  const p = n.props || {};
  return [p.children, p.text, p.label, p.title, p.note, p.hint, p.value].flat(Infinity).filter((v) => typeof v === "string" || typeof v === "number").map(String);
});
const byClass = (nodes, cls) => nodes.filter((n) => n.props && String(n.props.className || "").split(/\s+/).includes(cls));
const buttonText = (btn) => texts(walk(btn)).join("");

const rows = [
  { id: "tl-1", title: "Delivery line", taskCount: 3, openCount: 1, doneCount: 2, shutdownCount: 0, overdueCount: 1, doneRate: 66.7, lastActivityDate: "2026-11-09" },
  { id: "tl-2", title: "Empty line", taskCount: 0, openCount: 0, doneCount: 0, shutdownCount: 0, overdueCount: 0, doneRate: null, lastActivityDate: null },
];
const base = {
  totals: { timelines: 2, timelinesWithTasks: 1, emptyTimelines: 1, emptyRatio: 50, tasks: 3, assignedTasks: 3, unassignedTasks: 0, coverage: 100 },
  top: { limit: 20, total: 1, returned: 2, truncated: false, records: rows },
  distribution: [{ key: "0", label: "0（空线）", count: 1 }, { key: "2-5", label: "2–5", count: 1 }],
  overdue: { limit: 20, returned: 1, lineCount: 1, truncated: false, lines: [{ id: "tl-1", title: "Delivery line", taskCount: 3, overdueCount: 1, lastActivityDate: "2026-11-09" }], taskCount: 1 },
};

// 1) 中文 KPI 与口径提示；条数选择器默认 20、选项 10/20/50/100。
{
  const nodes = walk(buildSection(base, { ch, t: text("zh"), lang: "zh" }));
  const flat = texts(nodes);
  for (const label of ["时间线", "有任务", "Delivery line", "归属覆盖率", "规模分布", "逾期时间线"]) assert.ok(flat.includes(label), "缺文案 " + label);
  assert.ok(flat.some((s) => String(s).includes("已重启任务不计入")));
  assert.ok(flat.some((s) => String(s).includes("未归属 0 条")));
  const buttons = nodes.filter((n) => n.props && n.props.type === "button");
  assert.equal(buttons.length, 2, "每条线一个可展开按钮");
  assert.equal(buttonText(buttons[0]), "Delivery line", "按钮里图标之外必须是可读标题");
  assert.equal(buttons.every((b) => b.props["aria-expanded"] === false), true);
  assert.ok(String(buttons[0].props["aria-label"]).startsWith("展开成员"), "按钮要有展开语义");
  // 条数选择器：defaultValue 与选项固定，供「数量需要限制」验收。
  // 条数选择器已换成共享下拉：当前值与选项都以 props 形式交给控件，展开后的浮层由控件自己画。
  const selects = nodes.filter((n) => n.props && n.props["aria-label"] === "排行显示条数");
  assert.equal(selects.length, 1, "排行卡头部只有一个条数选择器");
  assert.equal(String(selects[0].props.value), "20");
  assert.deepEqual(walk(selects[0].props.children).filter((n) => n.type === "option").map((o) => o.props.value), ["10", "20", "50", "100"]);
  // 总量回显：默认未截断时只说共多少条，不出现「显示前」。
  const count = byClass(nodes, "wbt-tl-count")[0];
  assert.ok(count, "需要一行总量回显");
  assert.equal(texts(walk(count)).join(""), "共 1 条有任务的时间线");
  assert.equal(byClass(nodes, "wbt-tl-trunc").length, 0);
}

// 2) 展开成员：chip 分片展示，只渲染该线；空线完成率显示破折号。
{
  const nodes = walk(buildSection(base, { ch, t: text("zh"), lang: "zh", openId: "tl-1", members: { "tl-1": [{ id: "a", title: "A" }, { id: "b", title: "B" }, { id: "c", title: "C" }] } }));
  const buttons = nodes.filter((n) => n.props && n.props.type === "button");
  assert.equal(buttons[0].props["aria-expanded"], true);
  assert.equal(buttons[1].props["aria-expanded"], false);
  assert.ok(buttons[0].props["aria-label"].startsWith("收起成员"));
  const chips = byClass(nodes, "wbt-tl-chip");
  assert.equal(chips.length, 3, "成员改成分片展示");
  assert.deepEqual(chips.map((c) => c.props.children), ["A", "B", "C"]);
  assert.ok(texts(nodes).includes("成员 3"));
  const memberBlock = byClass(nodes, "wbt-tl-members")[0];
  assert.ok(memberBlock);
  // 零值收敛：0 的格子带 wbt-tl-zero，逾期 >0 给红色徽标。
  const zeroCells = byClass(nodes, "wbt-tl-zero");
  assert.ok(zeroCells.length >= 2, "0 值需要弱化");
  assert.equal(byClass(nodes, "wbt-tl-badge").length, 1, "只有逾期 >0 才出徽标");
  // 完成率进度条：66.7% 落在 ≥60 档（ok），宽度与数值一致。
  const fill = byClass(nodes, "wbt-tl-rate-fill")[0];
  assert.equal(fill.props.style.width, "66.7%");
  assert.ok(byClass(nodes, "wbt-tl-rate").some((n) => n.props.className.split(/\s+/).includes("ok")));
}

// 3) 成员分片上限：超过 10 个只显示 10 个 chip + 「还有 N 条」。
{
  const many = Array.from({ length: 25 }, (_, i) => ({ id: "t" + i, title: "任务 " + i }));
  const nodes = walk(buildSection(base, { ch, t: text("zh"), lang: "zh", openId: "tl-1", members: { "tl-1": many } }));
  assert.equal(byClass(nodes, "wbt-tl-chip").length, section.MEMBER_CHIP_LIMIT);
  assert.ok(texts(nodes).includes("还有 15 条"));
}

// 4) 空库：只显示无时间线提示，不渲染排行表与分布。
{
  const empty = { totals: { timelines: 0, timelinesWithTasks: 0, emptyTimelines: 0, emptyRatio: null, tasks: 0, assignedTasks: 0, unassignedTasks: 0, coverage: null }, top: { limit: 20, total: 0, returned: 0, truncated: false, records: [] }, distribution: [] };
  const nodes = walk(buildSection(empty, { ch, t: text("zh"), lang: "zh" }));
  assert.ok(texts(nodes).some((s) => String(s).includes("还没有时间线")));
  assert.equal(nodes.some((n) => n.props && String(n.props.className || "").includes("wbt-table")), false);
  assert.equal(nodes.some((n) => n.type === "table"), false);
  const cards = nodes.filter((n) => n.key === "tldist" || n.key === "tloverdue");
  assert.equal(cards.length, 0);
}

// 5) 英文界面不泄漏中文，KPI 标签本地化。
{
  const nodes = walk(buildSection(base, { ch, t: text("en"), lang: "en" }));
  const flat = texts(nodes);
  for (const label of ["Timelines", "With tasks", "Empty", "Coverage", "Size distribution", "Overdue timelines"]) assert.ok(flat.includes(label), "缺英文文案 " + label);
  assert.equal(flat.some((s) => /[\u4e00-\u9fa5]/.test(String(s))), false, "英文界面出现中文：" + flat.filter((s) => /[\u4e00-\u9fa5]/.test(String(s))).join("|"));
}

// 6) 截断提示与趋势 KPI：truncated 时明确「显示前 M 条」，并回显总条数。
{
  const cut = { ...base, top: { ...base.top, total: 105, returned: 20, truncated: true }, trend: { from: "2026-11-01", to: "2026-11-10", newTimelines: 2, newTasks: 5, doneTasks: 3 } };
  const nodes = walk(buildSection(cut, { ch, t: text("zh"), lang: "zh" }));
  const count = byClass(nodes, "wbt-tl-count")[0];
  const countText = texts(walk(count)).join("");
  assert.ok(countText.includes("共 105 条有任务的时间线"), "总条数要显式回显：" + countText);
  assert.ok(countText.includes("显示前 " + rows.length + " 条"), "截断时要说明显示前多少条：" + countText);
  const trendCard = nodes.find((n) => n.key === "tltrend");
  assert.ok(trendCard);
  const trendTexts = texts(walk(trendCard));
  assert.ok(trendTexts.includes("新增时间线") && trendTexts.includes("新增任务") && trendTexts.includes("完成任务"));
}

// 7) 样式契约：新样式只用主题 token、覆盖粘顶表头与窄屏。
{
  const source = require("node:fs").readFileSync(require.resolve("../../../packages/addons/tasks/client/stats/charts.cjs"), "utf8");
  assert.ok(source.includes(".@-tl-table thead th{position:sticky"), "表头要粘顶");
  assert.ok(source.includes(".@-tl-row.alt td"), "需要斑马纹");
  assert.ok(source.includes(".@-tl-rate.full .@-tl-rate-fill"), "完成率要有满档颜色");
  assert.ok(source.includes(":where([data-wb-lt760]) .@-tl-table{min-width:620px}"), "窄屏要横向可滚（走宿主阶梯属性）");
  assert.ok(!/@media\s*\(\s*max-width/.test(source), "插件样式不得再写视口断点");
  // 新增的 -tl- 规则里不允许出现裸色值（十六进制只准出现在 var() 的兜底里）。
  const block = source.slice(source.indexOf('".@-tl-limit{'), source.indexOf('".@-tl-limit{') + 6000);
  const bare = block.replace(/var\(--[^)]*\)/g, "TOKEN").match(/#[0-9a-fA-F]{3,8}/g) || [];
  assert.deepEqual(bare, [], "禁止写死色值：" + bare.join(","));
}

console.log("TIMELINE STATS UI PASS", { zhButtons: 2, emptyCards: 0, chips: section.MEMBER_CHIP_LIMIT });
