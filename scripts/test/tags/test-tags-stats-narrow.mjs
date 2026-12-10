// 标签统计窄档（≤519）的回归测试：真注册、真渲染，断言「KPI 两列 + 使用排行单列 + 口径面板」
// 这三条结构结论，而不是对源码做字符串或顺序断言。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const pkg = require(resolve(ROOT, "packages/addons/tags/package.json"));

const rt = createReact();
let addon = null;
loadCjs(
  resolve(ROOT, "packages/addons/tags/client/client.src.cjs"),
  { react: rt.React },
  { window: { __WB_HOST__: { registerAddon(next) { addon = next; } } }, __ADDON_VERSION__: pkg.version },
);
assert.ok(addon, "tags 客户端没有注册 addon");
const stats = addon.views.find((item) => item.id === "stats");
assert.ok(stats, "tags 没有注册 stats 视图");
const narrowShell = (stats.display || []).find((item) => item.id === "narrow");
assert.ok(narrowShell, "stats 缺少 narrow 变体");

const tick = () => new Promise((done) => setTimeout(done, 0));

function walk(node, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) { for (const n of node) walk(n, out); return out; }
  if (typeof node !== "object") return out;
  out.push(node);
  for (const c of node.children || []) walk(c, out);
  return out;
}
function classes(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(" ").filter(Boolean) : [];
}
function byClass(tree, cls) { return walk(tree).filter((n) => classes(n).includes(cls)); }

const REPORT = {
  totals: { tags: 5, used: 3, mappings: 8, items: 4 },
  rates: { usedRatio: 0.6 },
  breakdowns: { usage: [{ key: "0", label: "0", count: 2 }], itemTypes: [] },
  rankings: { topTags: [{ id: "t1", name: "工作", count: 5 }, { id: "t2", name: "生活", count: 2 }] },
  lists: { stale: [], recent: [] },
  trend: [],
  warnings: [],
  generatedAt: "2026-12-09 10:00",
};

const api = {
  subscribe() { return () => {}; },
  call(action) {
    if (action === "wb.configCenterGet") return Promise.resolve({ ok: true, result: {} });
    if (action === "tags.statsReport") return Promise.resolve({ ok: true, result: REPORT });
    return Promise.resolve({ ok: true, result: {} });
  },
};

async function mount(props) {
  rt.frames.length = 0; // 垫片已改为每组件一帧 hook 槽，清帧表等同旧的清 hook 表
  rt.frameIdx = 0;
  rt.mount(narrowShell.component, props);
  for (let i = 0; i < 12; i += 1) {
    await tick();
    rt.rerender();
  }
  return rt.tree;
}

const failures = [];
async function check(name, fn) {
  try {
    await fn();
    console.log("  ✓ " + name);
  } catch (error) {
    failures.push({ name, error });
    console.log("  ✗ " + name + "\n    " + (error && error.message));
  }
}

console.log("tags 统计页窄档结构");

await check("没有 api 也能渲染根节点，并给出骨架而不是空白", async () => {
  const tree = await mount({ lang: "zh" });
  assert.equal(tree.props["data-wb-layout"], "narrow", "data-wb-layout 不是 narrow");
  assert.ok(classes(tree).includes("wbg-stats-narrow"), "缺 wbg-stats-narrow 根类名");
  assert.ok(byClass(tree, "wbg-skel").length >= 1, "首屏缺骨架");
});

await check("KPI 两列：四张计数卡装在 wbg-kpis-2 里", async () => {
  const tree = await mount({ lang: "zh", api });
  const grid = byClass(tree, "wbg-kpis-2");
  assert.equal(grid.length, 1, "缺两列 KPI 网格");
  const kpis = byClass(tree, "wbg-kpi");
  assert.equal(kpis.length, 4, "KPI 卡数量应为 4，实际 " + kpis.length);
  const text = JSON.stringify(kpis.map((node) => walk(node).map((n) => n.children).flat().join("")));
  assert.ok(text.includes("5"), "标签总数没渲染出来");
});

await check("使用排行单列：每条一行、可点击跳到记录页", async () => {
  const navigations = [];
  const tree = await mount({ lang: "zh", api, onNavigate: (view, params) => navigations.push({ view, params }) });
  const rows = byClass(tree, "wbg-narrow-rank");
  assert.equal(rows.length, 2, "排行行数不对：" + rows.length);
  assert.ok(byClass(tree, "wbg-narrow-fill").length >= 1, "缺引用占比横条");
  rows[0].props.onClick();
  assert.equal(navigations.length, 1, "点击没有触发跳转");
  assert.equal(navigations[0].view, "tags");
  assert.equal(navigations[0].params.text, "工作");
});

await check("口径面板：点口径按钮弹出 bottom 面板，含时间范围与口径说明", async () => {
  const tree = await mount({ lang: "zh", api });
  const trigger = walk(tree).find((n) => n.type === "button" && n.props && n.props["aria-label"] === "口径");
  assert.ok(trigger, "缺口径按钮");
  trigger.props.onClick();
  rt.rerender();
  const panel = byClass(rt.tree, "wbg-panel-caliber");
  assert.equal(panel.length, 1, "口径面板没有打开");
  const choices = byClass(rt.tree, "wbg-choice");
  assert.equal(choices.length, 5, "时间范围选项应为 5 档，实际 " + choices.length);
  assert.ok(byClass(rt.tree, "wbg-notes").length >= 1, "缺口径说明");
});

if (failures.length) {
  console.log("\ntags 统计页窄档测试 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\ntags 统计页窄档测试 PASS");
