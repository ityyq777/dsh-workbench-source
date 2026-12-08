/**
 * 工资记录页窄档真渲染断言：宿主解析出 compact/narrow 变体时不再出现表格，改成
 * 「按月分区 + 卡片流」，明细/年度/更多操作都从抽屉入口进来；变体缺省（宽档）仍保留表格。
 * 形态只由 props.variant 决定，用例不再伪造 display.width，也不依赖容器实测。
 * 用最小 React hooks 运行时渲染，不做像素比对。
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
  { id: "sal_2", payDate: "2026-10-15", cycle: "monthly", employmentType: "regular", grossPay: 12280, netPay: 10672.36, incomeTax: 175.44, note: "" },
  { id: "sal_1", payDate: "2026-09-15", cycle: "daily", employmentType: "parttime", grossPay: 9720, netPay: 8189.17, incomeTax: 98.63, note: "" },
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
    const prev = this.deps[i];
    const changed = !prev || JSON.stringify(prev) !== JSON.stringify(deps);
    this.deps[i] = deps;
    if (changed) this.effects.push(fn);
  }
  useMemo(fn) { return fn(); }
  useCallback(fn) { return fn; }
  useRef(value) { return { current: value }; }
}

function makeReact(hooks) {
  const createElement = (type, props, ...children) => ({ type, props: props || {}, children });
  return {
    createElement,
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

async function render(component, props, api, hooks = new Hooks()) {
  const React = makeReact(hooks);
  let tree = null;
  for (let pass = 0; pass < 4; pass += 1) {
    hooks.dirty = false;
    hooks.reset();
    tree = component({ ...props, React, api });
    for (const effect of hooks.effects) effect();
    await new Promise((resolve) => setTimeout(resolve, 0));
    if (!hooks.dirty) break;
  }
  return tree;
}

/** 递归收集类名与节点，迷你 React 不展开函数组件，但展开它们的 children。 */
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

const HOST = { react: null, h: null, registerAddon(addon) { HOST.addon = addon; } };
const styles = [];
global.window = { __WB_HOST__: HOST };
global.document = { head: { appendChild: (el) => styles.push(el) }, getElementById: () => null, createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }) };

HOST.react = makeReact(new Hooks());
HOST.h = (type, props, ...children) => ({ type, props: props || {}, children });
globalThis.__ADDON_VERSION__ = "0.0.0";
require(ROOT + "packages/addons/salary/client/client.src.cjs");

const recordsView = HOST.addon.views.find((view) => view.id === "records");
assert.ok(recordsView, "记录视图已注册");

// 形态声明是契约：所有变体都指回同一个入口组件，阈值只出现在声明里。
// 顺序 compact 在 narrow 之前（引擎同分取后写者，≤519 才会落到 narrow）；
// records 另有 short（矮屏），写在最前面，让宽度类变体在同分时优先。
const variants = require(ROOT + "packages/addons/lib/display-variants.cjs");
for (const view of HOST.addon.views) {
  assert.ok(Array.isArray(view.display), view.id + " 声明了 views[].display 变体");
  const ids = view.display.map((variant) => variant.id);
  assert.deepEqual(ids, view.id === "records" ? ["short", "compact", "narrow"] : ["compact", "narrow"], view.id + " 变体顺序");
  for (const variant of view.display) assert.equal(variant.component, view.component, view.id + " 的所有变体都指向同一个入口组件");
  const at = (width) => variants.resolveVariant(view, { width: width, height: 844 }).id;
  assert.equal(at(1280), "default", view.id + " 宽档不命中变体，回落 view.component");
  assert.equal(at(760), "default", view.id + " 760 是宽档下界");
  assert.equal(at(759), "compact", view.id + " ≤759 命中 compact");
  assert.equal(at(520), "compact", view.id + " 520 仍是 compact");
  assert.equal(at(519), "narrow", view.id + " ≤519 命中 narrow，不会被 compact 抢走");
  // 手机横屏 844×390：宽度越过 759，但矮屏不该继续渲染三列表格。
  const landscape = variants.resolveVariant(view, { width: 844, height: 390 }).id;
  assert.equal(landscape, view.id === "records" ? "short" : "default", view.id + " 844×390 的裁决");
}

// 样式契约：容器查询只剩像素细节，KPI 两列由变体类名驱动，表格金额列仍是等宽数字。
const css = styles.map((el) => el.textContent).join("\n");
assert.ok(css.includes(".wbsal-kpis-2"), "KPI 两列有独立的档级类名");
assert.ok(/\.wbsal-table th,\.wbsal-table td\{[^}]*font-variant-numeric:tabular-nums/.test(css), "宽档表格金额列用 tabular-nums 对齐");
const Records = require(ROOT + "packages/addons/salary/client/views/records.cjs");
const panelHost = require(ROOT + "packages/addons/lib/panel-host.cjs");
const api = {
  call: async (action) => ({ ok: true, result: RESPONSES[action] || {} }),
};

function findPanelHost(tree) {
  let hit = null;
  walk(tree, (node) => { if (!hit && node.type === panelHost.PanelHost) hit = node; });
  return hit;
}

// 窄面板（compact，≤759）：没有表格、有卡片与抽屉入口，点卡推整屏抽屉。
{
  const tree = await render(Records, { api, lang: "zh", title: "工资记录", h: HOST.h, variant: "compact" }, api);
  const names = classNames(tree);
  assert.ok(!names.has("wbsal-table"), "窄档不渲染表格");
  assert.ok(!names.has("wbsal-record-row"), "窄档不渲染表格行");
  assert.ok(names.has("wbsal-topbar"), "窄档顶栏一行（标题 + 年度 + 更多）");
  assert.ok(names.has("wbsal-card-item"), "窄档每笔一条卡片");
  assert.ok(names.has("wbsal-card-net"), "卡片上保留实发金额");
  assert.ok(names.has("wbsal-month"), "卡片按发薪月分区");

  const host = findPanelHost(tree);
  assert.ok(host, "记录页挂上了共享抽屉宿主");
  assert.ok(host.props.store, "抽屉宿主拿到抽屉栈");

  // 卡片即主入口：点一张卡，抽屉栈里应当出现一条整屏明细。
  let card = null;
  walk(tree, (node) => { if (!card && typeof node.type === "string" && node.type === "button" && /wbsal-card-item/.test(node.props.className || "")) card = node; });
  assert.ok(card, "找到可点的卡片");
  card.props.onClick();
  assert.equal(host.props.store.list.length, 1, "点卡片推一个抽屉");
  assert.equal(host.props.store.list[0].kind, "full", "明细抽屉是整屏抽屉");
  const panel = host.props.store.list[0];
  const panelTree = panel.render({ close() {}, store: host.props.store, panel });
  assert.ok(classNames(panelTree).has("wbsal-drawer-body"), "抽屉里是单列明细");
  const footer = panel.footer({ close() {}, store: host.props.store, panel });
  assert.ok(classNames(footer).has("wbsal-drawer-actions"), "抽屉动作条固定在 footer");

  // 顶栏「年份」入口也是半屏抽屉，里面是可点的年份单列。
  let yearBtn = null;
  walk(tree, (node) => {
    const className = node.props && node.props.className;
    if (!yearBtn && typeof className === "string" && /wbsal-topbar-year/.test(className)) yearBtn = node;
  });
  assert.ok(yearBtn, "顶栏有年份入口");
  const beforeYear = host.props.store.list.length;
  yearBtn.props.onClick();
  const yearPanel = host.props.store.list[host.props.store.list.length - 1];
  assert.equal(host.props.store.list.length, beforeYear + 1, "点年份入口推一个抽屉");
  assert.equal(yearPanel.kind, "bottom", "年份是半屏抽屉");
  const yearTree = yearPanel.render({ close() {}, store: host.props.store, panel: yearPanel });
  assert.ok(classNames(yearTree).has("wbsal-pick-item"), "年份抽屉里是单列选项");

  // 顶栏「更多」入口推的是半屏抽屉。
  let more = null;
  walk(tree, (node) => {
    const className = node.props && node.props.className;
    if (!more && typeof className === "string" && /wbsal-topbar-more/.test(className)) more = node;
  });
  assert.ok(more, "顶栏有更多操作入口");
  more.props.onClick();
  const bottom = host.props.store.list[host.props.store.list.length - 1];
  assert.equal(bottom.kind, "bottom", "更多操作是半屏抽屉");
}

// 手机（narrow，≤519）：与 compact 同一棵卡片树，KPI 之外不再并排信息。
{
  const tree = await render(Records, { api, lang: "zh", title: "工资记录", h: HOST.h, variant: "narrow" }, api);
  const names = classNames(tree);
  assert.ok(!names.has("wbsal-table"), "narrow 不渲染表格");
  assert.ok(names.has("wbsal-card-item"), "narrow 每笔一条卡片");
  assert.ok(names.has("wbsal-topbar"), "narrow 顶栏一行");
}

// 宽档（变体缺省）：仍然是表格形态，卡片与窄档顶栏都不出现。
{
  const tree = await render(Records, { api, lang: "zh", title: "工资记录", h: HOST.h }, api);
  const names = classNames(tree);
  assert.ok(names.has("wbsal-table"), "宽档仍用表格");
  assert.ok(names.has("wbsal-toolbar"), "宽档保留一行工具条");
  assert.ok(!names.has("wbsal-card-item"), "宽档不渲染卡片流");
}

// 统计页窄档：同样收敛成「顶栏一行 + 抽屉」，不再把口径/年度摊在工具条上。
{
  const Stats = require(ROOT + "packages/addons/salary/client/views/stats.cjs");
  const months = Array.from({ length: 12 }, (_, index) => ({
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
  }));
  const stats = {
    year: 2026, basis: "arrival", records: 2, months: 2,
    netTotal: 25200, grossTotal: 32000, incomeTax: 400, socialTotal: 1000,
    deductionTotal: 1400, avgNetPay: 12600, unassignedRecords: 0,
    monthly: months,
    yearly: [{ bucket: "2026", count: 2, netTotal: 25200, grossTotal: 32000, netMax: 12800, grossMax: 16000, netAvg: 12600, grossAvg: 16000 }],
    quarterly: [{ bucket: "2026-Q4", count: 2, netTotal: 25200, grossTotal: 32000, netMax: 12800, grossMax: 16000, netAvg: 12600, grossAvg: 16000 }],
    priorYear: 2025,
    priorMonthly: Array.from({ length: 12 }, (_, index) => ({ month: index + 1, records: 0, netPay: 0, grossPay: 0 })),
    distribution: [{ key: "a", label: "5k 以下", count: 0 }, { key: "b", label: "5k–8k", count: 1 }],
    latestMonth: { period: "2026-10", records: 1, netPay: 12800, breakdown: { fields: {}, income: 16000, preTax: 0, social: 500, tax: 200, net: 12800 } },
    peakMonth: { month: 10 },
    lowestMonth: { month: 9 },
  };
  const statsApi = { call: async (action) => ({ ok: true, result: action === "salary.stats" ? stats : {} }) };

  const narrowTree = await render(Stats, { api: statsApi, lang: "zh", title: "工资统计", h: HOST.h, variant: "narrow" }, statsApi);
  const narrowNames = classNames(narrowTree);
  assert.ok(!narrowNames.has("wbsal-toolbar"), "统计页窄档不再用多行工具条");
  assert.ok(narrowNames.has("wbsal-topbar"), "统计页窄档顶栏一行");
  assert.ok(narrowNames.has("wbsal-kpis"), "统计页正文仍然渲染");
  assert.ok(narrowNames.has("wbsal-kpis-2"), "统计页窄档 KPI 两列（档级类名）");

  const statsHost = findPanelHost(narrowTree);
  assert.ok(statsHost, "统计页挂上了共享抽屉宿主");

  // 年度入口 → 半屏抽屉，单列年份。
  let statsYear = null;
  walk(narrowTree, (node) => {
    const className = node.props && node.props.className;
    if (!statsYear && typeof className === "string" && /wbsal-topbar-year/.test(className)) statsYear = node;
  });
  assert.ok(statsYear, "统计页顶栏有年份入口");
  statsYear.props.onClick();
  const statsYearPanel = statsHost.props.store.list[statsHost.props.store.list.length - 1];
  assert.equal(statsYearPanel.kind, "bottom", "统计页年份是半屏抽屉");
  assert.ok(classNames(statsYearPanel.render({ close() {}, store: statsHost.props.store, panel: statsYearPanel })).has("wbsal-pick-item"), "年份抽屉是单列选项");

  // 口径入口 → 半屏抽屉，里面是「工资归月 / 趋势金额」两组单列。
  let statsMore = null;
  walk(narrowTree, (node) => {
    const className = node.props && node.props.className;
    if (!statsMore && typeof className === "string" && /wbsal-topbar-more/.test(className)) statsMore = node;
  });
  assert.ok(statsMore, "统计页顶栏有口径入口");
  statsMore.props.onClick();
  const caliber = statsHost.props.store.list[statsHost.props.store.list.length - 1];
  assert.equal(caliber.kind, "bottom", "统计口径是半屏抽屉");
  const textOf = (node) => {
    if (!node) return "";
    if (typeof node === "string") return node;
    if (Array.isArray(node)) return node.map(textOf).join("|");
    if (typeof node !== "object") return "";
    return (node.children || []).map(textOf).join("|");
  };
  const caliberText = textOf(caliber.render({ close() {}, store: statsHost.props.store, panel: caliber }));
  assert.ok(/工资归月/.test(caliberText), "口径抽屉有工资归月");
  assert.ok(/趋势金额/.test(caliberText), "口径抽屉有趋势金额");
  assert.ok(classNames(caliber.render({ close() {}, store: statsHost.props.store, panel: caliber })).has("wbsal-pick-item"), "口径抽屉是单列选项");

  // compact（≤759，桌面窄面板）：保留宽档工具条与 KPI 两列，只把三列压成两列的事交给类名。
  const compactTree = await render(Stats, { api: statsApi, lang: "zh", title: "工资统计", h: HOST.h, variant: "compact" }, statsApi);
  const compactNames = classNames(compactTree);
  assert.ok(compactNames.has("wbsal-toolbar"), "统计页 compact 仍用宽档工具条");
  assert.ok(compactNames.has("wbsal-kpis-2"), "统计页 compact KPI 两列");

  // 变体缺省（宽档）：KPI 交给 auto-fit，不套窄档两列。
  const wideTree = await render(Stats, { api: statsApi, lang: "zh", title: "工资统计", h: HOST.h }, statsApi);
  assert.ok(!classNames(wideTree).has("wbsal-kpis-2"), "统计页宽档 KPI 不套两列类名");
}
