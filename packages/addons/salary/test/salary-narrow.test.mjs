/**
 * 工资插件「一个尺寸段一个独立壳」的真渲染断言。
 *
 * 覆盖四件事：
 * 1. 变体声明契约：四档宽度 + short 矮屏，每条变体指向不同的组件文件，顺序保证窄档最后命中。
 * 2. 各档壳真渲染出不同结构：390 卡片流（两列/单列）、899 中档六列表格、1356 宽档八列表格、
 *    844×390 落到记录 short 壳（五列表格 + 顶栏，不铺卡片流）。
 * 3. 结构差异不靠容器查询：样式里 @container 只剩像素规则，金额列仍 tabular-nums 右对齐。
 * 4. 状态与请求在壳之上：换壳不重发请求、不丢选中、不丢筛选与抽屉栈。
 *
 * 用最小 React hooks 运行时渲染，不做像素比对；断言只落在渲染树与样本文本上。
 */
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import Module from "node:module";
import assert from "node:assert/strict";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));

const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request.startsWith("lucide-react/icons/")) return { default: function StubIcon() { return { type: "svg", props: {}, children: [] }; } };
  if (request === "react") return HOST.react;
  return origLoad.call(this, request, parent, isMain);
};

const records = [
  {
    id: "sal_2", payDate: "2026-10-15", cycle: "monthly", employmentType: "regular",
    incomePeriod: "2026-10", grossPay: 12280, netPay: 10672.36, incomeTax: 175.44,
    basePay: 11000, performancePay: 1000, allowance: 200, performanceBonus: 80,
    pension: 640, medical: 160, unemployment: 40, housingFund: 960, note: "",
    updatedAt: "2026-10-15T10:00:00.000Z",
  },
  {
    id: "sal_1", payDate: "2026-09-15", cycle: "daily", employmentType: "parttime",
    incomePeriod: "2026-09", grossPay: 9720, netPay: 8189.17, incomeTax: 98.63,
    basePay: 9000, performancePay: 500, allowance: 220, performanceBonus: 0,
    pension: 480, medical: 120, unemployment: 30, housingFund: 720, note: "",
    updatedAt: "2026-09-15T10:00:00.000Z",
  },
];

const RESPONSES = {
  "salary.status": { records: 2, latestDate: "2026-10-15", latestNetPay: 10672.36, currentYear: 2026, currentYearNetPay: 18861.53, currentYearRecords: 2, year: 2026, years: [2026] },
  "salary.recordList": { items: records, total: records.length, year: 2026 },
};

class Hooks {
  constructor() { this.slots = []; this.deps = []; this.cursor = 0; this.effects = []; this.dirty = false; }
  reset() { this.cursor = 0; this.effects = []; }
  useState(init) {
    const i = this.cursor++;
    if (!(i in this.slots)) this.slots[i] = typeof init === "function" ? init() : init;
    const self = this;
    return [this.slots[i], (value) => { self.slots[i] = typeof value === "function" ? value(self.slots[i]) : value; self.dirty = true; }];
  }
  useEffect(fn, deps) {
    const i = this.cursor++;
    const first = !(i in this.deps);
    const changed = first || JSON.stringify(this.deps[i]) !== JSON.stringify(deps);
    this.deps[i] = deps;
    if (changed) this.effects.push(fn);
  }
  useMemo(fn) { return fn(); }
  useCallback(fn) { return fn; }
  useRef(value) { return { current: value }; }
}

function makeReact(hooks) {
  return {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState: (v) => hooks.useState(v),
    useEffect: (fn, deps) => hooks.useEffect(fn, deps),
    useMemo: (fn) => hooks.useMemo(fn),
    useCallback: (fn) => hooks.useCallback(fn),
    useRef: (v) => hooks.useRef(v),
    Fragment: "Fragment",
    forwardRef: (render) => render,
    createContext: () => ({ Provider: (p) => p, Consumer: () => null }),
    useContext: () => ({}),
    useId: () => "id",
  };
}

async function render(component, props, api) {
  const hooks = new Hooks();
  const React = makeReact(hooks);
  let tree = null;
  for (let pass = 0; pass < 6; pass += 1) {
    hooks.dirty = false;
    hooks.reset();
    tree = component({ ...props, React, api });
    for (const effect of hooks.effects) effect();
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (!hooks.dirty) break;
  }
  return tree;
}

function walk(tree, visitor) {
  if (!tree || typeof tree !== "object") return;
  if (Array.isArray(tree)) { tree.forEach((item) => walk(item, visitor)); return; }
  visitor(tree);
  (tree.children || []).forEach((child) => walk(child, visitor));
}

function classNames(tree) {
  const found = new Set();
  walk(tree, (node) => {
    const className = node.props && node.props.className;
    if (typeof className === "string") className.split(/\s+/).forEach((name) => name && found.add(name));
  });
  return found;
}

function findAll(tree, predicate) {
  const hits = [];
  walk(tree, (node) => { if (predicate(node)) hits.push(node); });
  return hits;
}

function textOf(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("|");
  if (typeof node !== "object") return "";
  return (node.children || []).map(textOf).join("|");
}

function findPanelHost(tree) {
  const panelHost = require(ROOT + "packages/addons/lib/panel-host.cjs");
  return findAll(tree, (node) => node.type === panelHost.PanelHost)[0] || null;
}

const HOST = { react: null, h: null, registerAddon(addon) { HOST.addon = addon; } };
const styles = [];
global.window = { __WB_HOST__: HOST };
global.document = { head: { appendChild: (el) => styles.push(el) }, getElementById: () => null, createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }) };

HOST.react = makeReact(new Hooks());
HOST.h = (type, props, ...children) => ({ type, props: props || {}, children });
globalThis.__ADDON_VERSION__ = "0.0.0";
require(ROOT + "packages/addons/salary/client/client.src.cjs");

const variants = require(ROOT + "packages/addons/lib/display-variants.cjs");
const views = new Map(HOST.addon.views.map((view) => [view.id, view]));

// ── 1. 变体声明：一个尺寸段一个独立壳 ─────────────────────────────────────────
{
  const recordsView = views.get("records");
  const statsView = views.get("stats");
  assert.ok(recordsView && statsView, "记录与统计视图都已注册");

  assert.deepEqual(recordsView.display.map((v) => v.id), ["short", "mid", "compact", "narrow"], "记录变体顺序：矮屏在前、宽度从宽到窄");
  assert.deepEqual(statsView.display.map((v) => v.id), ["mid", "compact", "narrow"], "统计变体顺序：从宽到窄");

  assert.equal(recordsView.display[0].when.maxHeight, 560, "short 以矮屏为判据");
  assert.equal(recordsView.display[0].when.minWidth, 760, "short 只接管不窄的矮屏，窄屏仍走卡片流");
  assert.deepEqual(statsView.display.map((v) => v.when.maxWidth), [899, 759, 519], "统计三档阈值");
  assert.deepEqual(recordsView.display.slice(1).map((v) => v.when.maxWidth), [899, 759, 519], "记录宽度三档阈值");

  // 每条变体必须指向自己的组件文件；宽档回落 view.component，也必须是独立的宽壳。
  for (const view of [recordsView, statsView]) {
    const components = view.display.map((v) => v.component).concat(view.component);
    assert.equal(new Set(components).size, components.length, view.id + " 每条变体与宽档都是不同组件");
    for (const variant of view.display) {
      assert.equal(typeof variant.component, "function", view.id + "." + variant.id + " 指向真组件");
      assert.ok(!Object.prototype.hasOwnProperty.call(variant, "when") || Object.keys(variant.when).length > 0, variant.id + " 有判据");
    }
  }

  // 记录四档的裁决：short 用两叶拿 2 分，压过同分的宽度档；宽度不足 760 时让位。
  const recordsAt = (width, height) => variants.resolveVariant(recordsView, { width, height }).id;
  assert.equal(recordsAt(1356, 800), "default", "1356 宽档不命中变体，回落八列表格壳");
  assert.equal(recordsAt(900, 800), "default", "900 是宽档下界");
  assert.equal(recordsAt(899, 800), "mid", "≤899 命中中档壳");
  assert.equal(recordsAt(760, 800), "mid", "760 仍在中档");
  assert.equal(recordsAt(759, 800), "compact", "≤759 命中紧凑壳");
  assert.equal(recordsAt(520, 800), "compact", "520 仍是紧凑壳");
  assert.equal(recordsAt(519, 800), "narrow", "≤519 命中窄壳，不被紧凑档抢走");
  assert.equal(recordsAt(844, 390), "short", "844×390 手机横屏命中矮屏壳");
  assert.equal(recordsAt(1280, 520), "short", "1280×520 矮窗命中矮屏壳");
  assert.equal(recordsAt(390, 500), "narrow", "390×500 太窄，矮屏壳让位窄壳");

  const statsAt = (width, height) => variants.resolveVariant(statsView, { width, height }).id;
  assert.equal(statsAt(1356, 800), "default", "统计 1356 走宽档");
  assert.equal(statsAt(899, 800), "mid", "统计 ≤899 命中中档");
  assert.equal(statsAt(759, 800), "compact", "统计 ≤759 命中紧凑档");
  assert.equal(statsAt(519, 800), "narrow", "统计 ≤519 命中窄档");
  assert.equal(statsAt(1280, 520), "default", "统计没有矮屏壳，1280×520 仍是宽档");
}

// ── 2. 样式契约：容器查询只剩像素，金额列守对齐 ───────────────────────────────
{
  const css = styles.map((el) => el.textContent).join("\n");
  assert.ok(css.includes(".wbsal-kpis-2") && css.includes(".wbsal-kpis-3"), "KPI 列数由档级类名给");
  assert.ok(css.includes(".wbsal-detail-2") && css.includes(".wbsal-detail-4"), "详情列数由档级类名给");
  assert.ok(/\.wbsal-table th,\.wbsal-table td\{[^}]*text-align:right[^}]*font-variant-numeric:tabular-nums/.test(css), "表格金额列右对齐 + tabular-nums");
  assert.ok(/\.wbsal-card-net\{[^}]*font-variant-numeric:tabular-nums/.test(css), "卡片金额保留 tabular-nums");

  // 结构规则不允许再写在容器查询里：抽查容器块内没有 grid-template-columns / flex-direction / display:none。
  const containers = [];
  const marker = "@container wbsal (max-width:";
  for (let at = css.indexOf(marker); at >= 0; at = css.indexOf(marker, at + 1)) {
    const open = css.indexOf("{", at);
    let depth = 0;
    let end = open;
    for (; end < css.length; end += 1) {
      if (css[end] === "{") depth += 1;
      else if (css[end] === "}") { depth -= 1; if (depth === 0) break; }
    }
    containers.push(css.slice(open + 1, end));
  }
  assert.ok(containers.length >= 1, "仍保留像素型 @container");
  for (const block of containers) {
    assert.ok(!/grid-template-columns/.test(block), "@container 不参与列数");
    assert.ok(!/flex-direction/.test(block), "@container 不参与主轴");
    assert.ok(!/display:none/.test(block), "@container 不参与显隐");
  }
}

// ── 3. 记录各档壳：真渲染出不同结构 ──────────────────────────────────────────
const recordsStore = require(ROOT + "packages/addons/salary/client/views/records/store.cjs");
const RecordsWide = require(ROOT + "packages/addons/salary/client/views/records.cjs");
const RecordsMid = require(ROOT + "packages/addons/salary/client/views/records/mid.cjs");
const RecordsCompact = require(ROOT + "packages/addons/salary/client/views/records/compact.cjs");
const RecordsNarrow = require(ROOT + "packages/addons/salary/client/views/records/narrow.cjs");
const RecordsShort = require(ROOT + "packages/addons/salary/client/views/records/short.cjs");

function makeRecordsApi() {
  const calls = [];
  return {
    calls,
    call: async (action, args) => {
      calls.push({ action, args });
      return { ok: true, result: RESPONSES[action] || {} };
    },
  };
}

const baseProps = { lang: "zh", h: HOST.h, title: "工资记录" };

function tables(tree) {
  return findAll(tree, (node) => node.type === "table");
}
function tableHeaders(tree) {
  const first = tables(tree)[0];
  return first ? findAll(first, (node) => node.type === "th") : [];
}
function rows(tree) {
  return findAll(tree, (node) => typeof (node.props && node.props.className) === "string" && /\bwbsal-record-row\b/.test(node.props.className));
}

{
  recordsStore.reset();
  const api = makeRecordsApi();

  // 宽档 1356：八列表格，两笔记录两行。
  const wide = await render(RecordsWide, { ...baseProps, api }, api);
  assert.ok(classNames(wide).has("wbsal-table"), "1356 宽档渲染表格");
  assert.equal(tables(wide).length, 2, "宽档按发薪月分两张表");
  assert.equal(tableHeaders(wide).length, 8, "宽档表头八列");
  assert.equal(rows(wide).length, 2, "1356 宽档两行记录");
  assert.ok(classNames(wide).has("wbsal-toolbar"), "宽档工具条一行");
  assert.ok(!classNames(wide).has("wbsal-card-item"), "宽档不渲染卡片流");
  assert.ok(!classNames(wide).has("wbsal-chips"), "宽档不挂筛选 chip");

  // 中档 899：六列表格 + 两列详情（选中同一笔后内联展开）。
  recordsStore.set({ openId: "sal_2" });
  const mid = await render(RecordsMid, { ...baseProps, api }, api);
  assert.equal(tableHeaders(mid).length, 6, "中档表头六列（去掉社保/个税）");
  assert.equal(rows(mid).length, 2, "中档两行记录");
  assert.ok(classNames(mid).has("wbsal-detail-2"), "中档展开详情两列");
  assert.ok(!classNames(mid).has("wbsal-card-item"), "中档仍用表格");

  recordsStore.set({ openId: "" });
  // 390 窄档：不渲染表格，两笔一条不落地变成卡片；两列/单列由壳类名决定。
  const narrow = await render(RecordsNarrow, { ...baseProps, api }, api);
  const narrowNames = classNames(narrow);
  assert.ok(!narrowNames.has("wbsal-table"), "390 不渲染表格");
  assert.equal(findAll(narrow, (node) => node.type === "button" && /wbsal-card-item/.test(node.props.className || "")).length, 2, "390 两张卡片");
  assert.ok(narrowNames.has("wbsal-topbar"), "390 顶栏一行");
  assert.ok(narrowNames.has("wbsal-cards-wrap"), "390 卡片流按月分区");

  // 紧凑档 759：同一份卡片流，但壳类名是两列（.wbsal-cards-2）。
  const compact = await render(RecordsCompact, { ...baseProps, api }, api);
  assert.ok(!classNames(compact).has("wbsal-table"), "759 不渲染表格");
  assert.equal(findAll(compact, (node) => node.type === "button" && /wbsal-card-item/.test(node.props.className || "")).length, 2, "759 两张卡片");
  assert.ok(classNames(compact).has("wbsal-cards-2"), "紧凑档卡片两列");
  assert.ok(classNames(compact).has("wbsal-topbar"), "紧凑档顶栏一行");

  // 844×390 命中矮屏壳：五列表格 + 顶栏，不铺卡片流。
  const short = await render(RecordsShort, { ...baseProps, api }, api);
  assert.ok(classNames(short).has("wbsal-table"), "矮屏壳保留表格");
  assert.equal(tableHeaders(short).length, 5, "矮屏壳五列（发薪日/实发/应发/个税/箭头）");
  assert.equal(rows(short).length, 2, "矮屏壳两行记录");
  assert.ok(classNames(short).has("wbsal-topbar"), "矮屏壳用紧凑顶栏省高度");
  assert.ok(!classNames(short).has("wbsal-card-item"), "矮屏壳不是卡片流");

  // 状态在壳之上：换壳不重发请求、不丢选中。
  const callsAfterFirst = api.calls.length;
  await render(RecordsCompact, { ...baseProps, api }, api);
  await render(RecordsWide, { ...baseProps, api }, api);
  assert.equal(api.calls.length, callsAfterFirst, "换壳不重发 salary.status / salary.recordList");

  recordsStore.set({ openId: "sal_2" });
  const midOpen = await render(RecordsMid, { ...baseProps, api }, api);
  assert.ok(classNames(midOpen).has("wbsal-detail"), "中档保留选中行并内联展开详情");
  const wideOpen = await render(RecordsWide, { ...baseProps, api }, api);
  assert.ok(classNames(wideOpen).has("wbsal-detail-4"), "换到宽档后选中仍在，详情改四列");
  assert.equal(recordsStore.get().openId, "sal_2", "选中记录存在壳之上");
}

// ── 4. 记录抽屉：紧凑档贴底、窄档整屏 ────────────────────────────────────────
{
  recordsStore.reset();
  const api = makeRecordsApi();
  const compact = await render(RecordsCompact, { ...baseProps, api }, api);
  const compactHost = findPanelHost(compact);
  assert.ok(compactHost && compactHost.props.store, "紧凑档挂上共享抽屉宿主");
  const card = findAll(compact, (node) => node.type === "button" && /wbsal-card-item/.test(node.props.className || ""))[0];
  assert.ok(card, "紧凑档找到可点卡片");
  card.props.onClick();
  const compactPanel = compactHost.props.store.list[compactHost.props.store.list.length - 1];
  assert.equal(compactPanel.kind, "bottom", "紧凑档明细贴底");
  assert.ok(classNames(compactPanel.render({ close() {}, store: compactHost.props.store, panel: compactPanel })).has("wbsal-drawer-body"), "抽屉里是真明细");

  recordsStore.set({ openId: "" });
  const narrow = await render(RecordsNarrow, { ...baseProps, api }, api);
  const narrowHost = findPanelHost(narrow);
  const narrowCard = findAll(narrow, (node) => node.type === "button" && /wbsal-card-item/.test(node.props.className || ""))[0];
  narrowCard.props.onClick();
  const narrowPanel = narrowHost.props.store.list[narrowHost.props.store.list.length - 1];
  assert.equal(narrowPanel.kind, "full", "窄档明细铺整屏");

  // 顶部年份入口是半屏抽屉。
  const yearBtn = findAll(narrow, (node) => typeof (node.props && node.props.className) === "string" && /wbsal-topbar-year/.test(node.props.className))[0];
  assert.ok(yearBtn, "窄档顶栏有年份入口");
  yearBtn.props.onClick();
  const yearPanel = narrowHost.props.store.list[narrowHost.props.store.list.length - 1];
  assert.equal(yearPanel.kind, "bottom", "年份是半屏抽屉");
  assert.ok(classNames(yearPanel.render({ close() {}, store: narrowHost.props.store, panel: yearPanel })).has("wbsal-pick-item"), "年份抽屉是单列选项");
}

// ── 5. 统计各档壳：KPI 列数与工具条按壳切换 ──────────────────────────────────
const statsStore = require(ROOT + "packages/addons/salary/client/views/stats/store.cjs");
const StatsWide = require(ROOT + "packages/addons/salary/client/views/stats.cjs");
const StatsMid = require(ROOT + "packages/addons/salary/client/views/stats/mid.cjs");
const StatsCompact = require(ROOT + "packages/addons/salary/client/views/stats/compact.cjs");
const StatsNarrow = require(ROOT + "packages/addons/salary/client/views/stats/narrow.cjs");

const monthsFixture = Array.from({ length: 12 }, (_, index) => ({
  month: index + 1,
  period: "2026-" + String(index + 1).padStart(2, "0"),
  records: index === 9 || index === 10 ? 1 : 0,
  basePay: index === 9 || index === 10 ? 14000 : 0,
  performancePay: index === 10 ? 2000 : 0,
  allowance: 0,
  performanceBonus: 0,
  netPay: index === 9 ? 12400 : index === 10 ? 12800 : 0,
  grossPay: index === 9 || index === 10 ? 16000 : 0,
  incomeTax: 200,
  socialTotal: 500,
  pension: 300,
  medical: 100,
  unemployment: 20,
  housingFund: 80,
}));
const statsPayload = {
  year: 2026, basis: "arrival", records: 2, months: 2,
  netTotal: 25200, grossTotal: 32000, incomeTaxTotal: 400, socialTotal: 1000,
  social: { pension: 600, medical: 200, unemployment: 40, housingFund: 160 },
  deductionTotal: 1400, avgNetPay: 12600, unassignedRecords: 0,
  monthly: monthsFixture,
  yearly: [{ bucket: "2026", count: 2, netTotal: 25200, grossTotal: 32000, netMax: 12800, grossMax: 16000, netAvg: 12600, grossAvg: 16000 }],
  quarterly: [{ bucket: "2026-Q4", count: 2, netTotal: 25200, grossTotal: 32000, netMax: 12800, grossMax: 16000, netAvg: 12600, grossAvg: 16000 }],
  priorYear: 2025,
  priorMonthly: Array.from({ length: 12 }, (_, index) => ({ month: index + 1, records: 0, netPay: 0, grossPay: 0 })),
  distribution: [{ key: "a", label: "5k 以下", count: 0 }, { key: "b", label: "5k–8k", count: 1 }],
  latestMonth: { period: "2026-10", records: 1, netPay: 12800, breakdown: { fields: {}, income: 16000, preTax: 0, social: 500, tax: 200, net: 12800 } },
  peakMonth: { month: 10 },
  lowestMonth: { month: 9 },
};

function makeStatsApi() {
  const calls = [];
  return {
    calls,
    call: async (action, args) => {
      calls.push({ action, args });
      return { ok: true, result: action === "salary.stats" ? statsPayload : {} };
    },
  };
}

{
  statsStore.reset();
  const api = makeStatsApi();
  const wide = await render(StatsWide, { ...baseProps, title: "工资统计", api }, api);
  assert.ok(classNames(wide).has("wbsal-toolbar"), "统计宽档保留口径工具条");
  assert.ok(classNames(wide).has("wbsal-kpis"), "统计宽档渲染 KPI 网格");
  assert.ok(!classNames(wide).has("wbsal-kpis-2"), "统计宽档 KPI 交给 auto-fit");
  assert.ok(classNames(wide).has("wbsal-chart") || classNames(wide).has("wbsal-linechart"), "统计宽档渲染图表");

  const mid = await render(StatsMid, { ...baseProps, title: "工资统计", api }, api);
  assert.ok(classNames(mid).has("wbsal-toolbar"), "统计中档仍用一行工具条");
  assert.ok(classNames(mid).has("wbsal-kpis-3"), "统计中档 KPI 三列");

  const compact = await render(StatsCompact, { ...baseProps, title: "工资统计", api }, api);
  assert.ok(classNames(compact).has("wbsal-toolbar"), "统计紧凑档保留一行工具条");
  assert.ok(classNames(compact).has("wbsal-kpis-2"), "统计紧凑档 KPI 两列");

  const narrow = await render(StatsNarrow, { ...baseProps, title: "工资统计", api }, api);
  const narrowNames = classNames(narrow);
  assert.ok(!narrowNames.has("wbsal-toolbar"), "统计窄档不再用多行工具条");
  assert.ok(narrowNames.has("wbsal-topbar"), "统计窄档顶栏一行");
  assert.ok(narrowNames.has("wbsal-kpis-2"), "统计窄档 KPI 两列");

  const callsAfterWide = api.calls.length;
  await render(StatsWide, { ...baseProps, title: "工资统计", api }, api);
  assert.equal(api.calls.length, callsAfterWide, "统计换壳不重发 salary.stats");

  // 窄档两个抽屉入口：年份与口径。
  const statsHost = findPanelHost(narrow);
  const statsYear = findAll(narrow, (node) => typeof (node.props && node.props.className) === "string" && /wbsal-topbar-year/.test(node.props.className))[0];
  assert.ok(statsYear, "统计窄档顶栏有年份入口");
  statsYear.props.onClick();
  const yearPanel = statsHost.props.store.list[statsHost.props.store.list.length - 1];
  assert.equal(yearPanel.kind, "bottom", "统计年份是半屏抽屉");
  assert.ok(classNames(yearPanel.render({ close() {}, store: statsHost.props.store, panel: yearPanel })).has("wbsal-pick-item"), "统计年份抽屉单列选项");

  const statsMore = findAll(narrow, (node) => typeof (node.props && node.props.className) === "string" && /wbsal-topbar-more/.test(node.props.className))[0];
  assert.ok(statsMore, "统计窄档顶栏有口径入口");
  statsMore.props.onClick();
  const caliber = statsHost.props.store.list[statsHost.props.store.list.length - 1];
  assert.equal(caliber.kind, "bottom", "统计口径是半屏抽屉");
  const caliberTree = caliber.render({ close() {}, store: statsHost.props.store, panel: caliber });
  assert.ok(/工资归月/.test(textOf(caliberTree)), "口径抽屉有工资归月");
  assert.ok(/趋势金额/.test(textOf(caliberTree)), "口径抽屉有趋势金额");
}
