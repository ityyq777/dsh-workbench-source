// 储物记录页/统计页四档壳的回归测试：跑 client.src.cjs 的真实注册，按设备矩阵裁决变体，
// 再用真注册的壳渲染，断言看得见的结构、换档不重发请求，以及数量就地增减的提交与回滚。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const engine = require(resolve(ROOT, "packages/addons/lib/display-variants.cjs"));
const matrix = require(resolve(ROOT, "scripts/fixtures/device-matrix.json"));
const pkg = require(resolve(ROOT, "packages/addons/storage/package.json"));
const clientFile = resolve(ROOT, "packages/addons/storage/client/client.src.cjs");

const tick = () => new Promise((done) => setTimeout(done, 0));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

// 每个用例独立 boot：迷你 React 的 hook 帧按调用顺序复用，同一个运行时里换根组件会拿到
// 上一个根的 store；重新加载客户端能同时隔离 store 与样式注入。
function boot() {
  const rt = createReact();
  let addon = null;
  loadCjs(
    clientFile,
    { react: rt.React },
    {
      window: {
        innerWidth: 390,
        addEventListener() {},
        removeEventListener() {},
        __WB_HOST__: { registerAddon(next) { addon = next; } },
      },
      document: {
        getElementById() { return null; },
        createElement() { return { id: "", textContent: "", setAttribute() {} }; },
        head: { appendChild() {} },
        addEventListener() {},
        removeEventListener() {},
      },
      __ADDON_VERSION__: pkg.version,
    },
  );
  assert.ok(addon, "storage 客户端没有注册 addon");
  return { rt, addon };
}

async function render(booted, Component, props) {
  const { rt } = booted;
  rt.mount(Component, props);
  for (let i = 0; i < 16; i += 1) {
    await tick();
    rt.rerender();
  }
  return rt;
}

async function settle(booted) {
  for (let i = 0; i < 10; i += 1) {
    await tick();
    booted.rt.rerender();
  }
}

const ROWS = [
  { id: "s1", name: "抽纸", brand: "维达", unit: "包", location: "客厅柜子", stock: "3", remark: "快用完", imgList: [], tagIds: [], createTime: "2026-11-01 10:00", updateTime: "2026-11-05 10:00" },
  { id: "s2", name: "七号电池", brand: "", unit: "节", location: "书房抽屉", stock: "12", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-03 10:00" },
  { id: "s3", name: "胶带", brand: "", unit: "", location: "", stock: "1~2", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-02 10:00" },
];

const STATS = {
  total: 3,
  tagged: 1,
  withImages: 0,
  brands: 1,
  units: 2,
  countedStock: 2,
  lowStock: 1,
  lowStockThreshold: 3,
  locations: [{ name: "客厅柜子", count: 1 }, { name: "书房抽屉", count: 1 }],
  recent: ROWS.slice(0, 2),
};

function makeApi(options) {
  const opts = options || {};
  const calls = [];
  return {
    calls,
    subscribe() { return () => {}; },
    call(action, params) {
      calls.push({ action, params: JSON.parse(JSON.stringify(params || {})) });
      if (action === "wb.configCenterGet") {
        return Promise.resolve({ ok: true, result: { values: { "list.pageSize": 16, "ui.lowStockThreshold": 3 } } });
      }
      if (action === "storage.capabilities") return Promise.resolve({ ok: true, result: { tags: true } });
      if (action === "storage.list") {
        if (opts.fail) return Promise.resolve({ ok: false, error: "列表挂了" });
        const rows = opts.rows || ROWS;
        return Promise.resolve({ ok: true, result: { records: rows.slice(), total: rows.length, pages: 1, current: 1, pageSize: 16 } });
      }
      if (action === "storage.update") {
        if (opts.updateFails) return Promise.resolve({ ok: false, error: "写不进去" });
        return Promise.resolve({ ok: true, result: {} });
      }
      if (action === "storage.stats") {
        if (opts.fail) return Promise.resolve({ ok: false, error: "统计挂了" });
        return Promise.resolve({ ok: true, result: STATS });
      }
      return Promise.resolve({ ok: true, result: {} });
    },
  };
}

function walk(node, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) { for (const item of node) walk(item, out); return out; }
  if (typeof node !== "object") return out;
  out.push(node);
  for (const child of node.children || []) walk(child, out);
  return out;
}
function findAll(tree, pred) { return walk(tree).filter(pred); }
function classes(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(" ").filter(Boolean) : [];
}
function byClass(tree, cls) { return findAll(tree, (node) => classes(node).includes(cls)); }
function textOf(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object") return textOf(node.children);
  return "";
}
function buttonByLabel(tree, label) {
  return findAll(tree, (node) => node.type === "button" && node.props && node.props["aria-label"] === label)[0];
}
function inputOf(node) { return findAll(node, (item) => item.type === "input")[0]; }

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

console.log("storage 窄屏四档壳与数量就地编辑");

// 变体声明与设备矩阵裁决不需要渲染，用同一份入口即可。
const registry = boot();
const recordsView = registry.addon.views.find((item) => item.id === "storage");
const statsView = registry.addon.views.find((item) => item.id === "stats");
assert.ok(recordsView, "storage 没有注册记录视图");
assert.ok(statsView, "storage 没有注册统计视图");

function displayOf(id) {
  const device = matrix.devices.find((item) => item.id === id);
  assert.ok(device, "设备矩阵缺少 " + id);
  return engine.describeFromBox({ width: device.width, height: device.height }, device);
}
function pick(view, device) { return engine.resolveVariant(view, displayOf(device)); }

// 组件必须从「这一次 boot 的 addon」取：客户端模块捕获的是自己那份 React 运行时，
// 拿上一次 boot 的函数挂到新运行时上会读不到 hook 帧。
function recordsOf(addon) { return addon.views.find((item) => item.id === "storage"); }
function statsOf(addon) { return addon.views.find((item) => item.id === "stats"); }

async function mountTree(select, props) {
  const booted = boot();
  const rt = await render(booted, select(booted.addon), props);
  return { tree: rt.tree, rt, booted };
}

await check("记录视图声明 table / mid / narrow 三条变体，最窄的写在最后", async () => {
  const variants = recordsView.display || [];
  assert.equal(variants.map((item) => item.id).join(","), "table,mid,narrow");
  const widths = variants.map((item) => item.when && item.when.maxWidth);
  assert.equal(widths.join(","), "899,759,519");
  for (let i = 1; i < widths.length; i += 1) assert.ok(widths[i] < widths[i - 1], "第 " + (i + 1) + " 条不比上一条窄");
});

await check("记录视图四档壳组件互不相同，也与宽档兜底不同", async () => {
  const shells = (recordsView.display || []).map((item) => item.component);
  assert.equal(typeof recordsView.component, "function");
  shells.forEach((component, i) => assert.equal(typeof component, "function", recordsView.display[i].id + " 缺 component"));
  assert.equal(new Set(shells).size, shells.length, "存在两个档位复用同一个壳");
  shells.forEach((component, i) => assert.notEqual(component, recordsView.component, recordsView.display[i].id + " 与宽档兜底同组件"));
});

await check("统计视图声明 mid / narrow，宽档兜底", async () => {
  const variants = statsView.display || [];
  assert.equal(variants.map((item) => item.id).join(","), "mid,narrow");
  assert.equal(variants.map((item) => item.when.maxWidth).join(","), "759,519");
  const shells = variants.map((item) => item.component);
  assert.equal(new Set(shells).size, shells.length);
  shells.forEach((component) => assert.notEqual(component, statsView.component));
});

await check("设备矩阵按 899 / 759 / 519 命中记录页对应壳", async () => {
  const expected = [
    ["desktop", "default"],
    ["tablet-portrait", "table"],
    ["phone-landscape", "table"],
    ["tablet-small-portrait", "mid"],
    ["phone-portrait", "narrow"],
    ["phone-small", "narrow"],
    ["split-half", "narrow"],
  ];
  const byId = Object.fromEntries((recordsView.display || []).map((item) => [item.id, item]));
  for (const [device, id] of expected) {
    const out = pick(recordsView, device);
    assert.equal(out.id, id, device + " 应命中 " + id + "，实际 " + out.id);
    if (id !== "default") assert.equal(out.component, byId[id].component);
  }
});

await check("统计页按 759 / 519 命中对应壳", async () => {
  assert.equal(pick(statsView, "desktop").id, "default");
  assert.equal(pick(statsView, "tablet-portrait").id, "default");
  assert.equal(pick(statsView, "tablet-small-portrait").id, "mid");
  assert.equal(pick(statsView, "phone-portrait").id, "narrow");
  assert.equal(pick(statsView, "split-half").id, "narrow");
});

await check("四档记录壳各自渲染出根类名与 data-wb-records", async () => {
  const shells = [["wide", (addon) => recordsOf(addon).component]].concat(["table", "mid", "narrow"].map((id) => [id, (addon) => recordsOf(addon).display.find((item) => item.id === id).component]));
  for (const [id, select] of shells) {
    const { tree } = await mountTree(select, { lang: "zh", api: makeApi() });
    assert.equal(tree.props["data-wb-records"], id, id + " 档 data-wb-records 不对");
    assert.ok(classes(tree).includes("wbi-records-" + id), id + " 档缺根类名 wbi-records-" + id);
  }
});

await check("宽档：自动填充卡片网格 + 常驻搜索框", async () => {
  const { tree } = await mountTree((addon) => recordsOf(addon).component, { lang: "zh", api: makeApi() });
  const grids = byClass(tree, "wbi-cards");
  assert.equal(grids.length, 1, "宽档缺卡片容器");
  assert.ok(classes(grids[0]).includes("is-grid"), "宽档应是自动填充网格");
  assert.equal(byClass(tree, "wbi-item").length, 3, "宽档卡片数不对");
  assert.equal(findAll(tree, (node) => node.type === "input" && node.props && node.props.type === "search").length, 1, "宽档应有常驻搜索框");
});

await check("表格档：表头 + 行 + 右侧详情栏，搜索仍在顶栏", async () => {
  const { tree } = await mountTree((addon) => recordsOf(addon).display[0].component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(tree, "wbi-table").length, 1, "表格档缺表格");
  assert.equal(byClass(tree, "wbi-thead").length, 1, "表格档缺表头");
  assert.equal(byClass(tree, "wbi-trow").length, 3, "表格档行数不对");
  assert.ok(byClass(tree, "wbi-side").length >= 1, "表格档缺右侧详情栏");
  assert.equal(findAll(tree, (node) => node.type === "input" && node.props && node.props.type === "search").length, 1, "表格档应有搜索框");
});

await check("中档：两列卡片，没有表格", async () => {
  const { tree } = await mountTree((addon) => recordsOf(addon).display[1].component, { lang: "zh", api: makeApi() });
  const grids = byClass(tree, "wbi-cards");
  assert.equal(grids.length, 1, "中档缺卡片容器");
  assert.ok(classes(grids[0]).includes("is-two"), "中档应是两列");
  assert.equal(byClass(tree, "wbi-table").length, 0, "中档不该出现表格");
});

await check("窄档：单列卡 + 贴底条（新增/设置），没有常驻搜索框", async () => {
  const { tree } = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(tree, "wbi-narrow").length, 1, "窄档缺窄屏容器");
  const grids = byClass(tree, "wbi-cards");
  assert.equal(grids.length, 1);
  assert.ok(!classes(grids[0]).includes("is-two"), "窄档不该是两列");
  assert.ok(byClass(tree, "wbbar").length >= 1, "窄档缺贴底操作条");
  assert.equal(findAll(tree, (node) => node.type === "input" && node.props && node.props.type === "search").length, 0, "窄档搜索应进整屏面板");
  assert.ok(byClass(tree, "wbi-qty").length >= 2, "窄档每张卡都要有数量步进器");
});

await check("窄档数量就地加一：先乐观显示，再提交 storage.update", async () => {
  const api = makeApi();
  const { tree, rt, booted } = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api });
  const qty = byClass(tree, "wbi-qty")[0];
  assert.equal(inputOf(qty).props.value, "3", "初始数量应来自列表");
  buttonByLabel(qty, "增加数量").props.onClick();
  await settle(booted);
  assert.equal(inputOf(byClass(rt.tree, "wbi-qty")[0]).props.value, "4", "加一后应立刻显示 4");
  await sleep(320);
  await settle(booted);
  const updates = api.calls.filter((call) => call.action === "storage.update");
  assert.equal(updates.length, 1, "去抖后应只提交一次，实际 " + updates.length);
  assert.deepEqual(updates[0].params, { id: "s1", stock: "4" });
});

await check("连续点加号合并成一次提交", async () => {
  const api = makeApi();
  const { tree, rt, booted } = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api });
  buttonByLabel(byClass(tree, "wbi-qty")[1], "增加数量").props.onClick();
  await settle(booted);
  buttonByLabel(byClass(rt.tree, "wbi-qty")[1], "增加数量").props.onClick();
  await settle(booted);
  await sleep(320);
  await settle(booted);
  const updates = api.calls.filter((call) => call.action === "storage.update");
  assert.equal(updates.length, 1, "两次快速点击应合并成一次提交，实际 " + updates.length);
  assert.deepEqual(updates[0].params, { id: "s2", stock: "14" });
});

await check("提交失败：数量回到上次确认值，并在行内给出原因", async () => {
  const api = makeApi({ updateFails: true });
  const { tree, rt, booted } = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api });
  buttonByLabel(byClass(tree, "wbi-qty")[0], "增加数量").props.onClick();
  await settle(booted);
  assert.equal(inputOf(byClass(rt.tree, "wbi-qty")[0]).props.value, "4");
  await sleep(320);
  await settle(booted);
  assert.equal(inputOf(byClass(rt.tree, "wbi-qty")[0]).props.value, "3", "失败后应回滚到 3");
  const errs = byClass(rt.tree, "wbi-qty-err");
  assert.equal(errs.length, 1, "失败后应有行内错误提示");
  assert.match(textOf(errs[0]), /写不进去/);
});

await check("文本数量（如 1~2）不猜数值：只展示原文，加减不可用", async () => {
  const api = makeApi();
  const { tree } = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api });
  const qty = byClass(tree, "wbi-qty")[2];
  assert.ok(classes(qty).includes("is-text"), "文本数量应走只读形态");
  assert.equal(textOf(byClass(qty, "wbi-qty-text")[0]), "1~2");
  assert.equal(buttonByLabel(qty, "增加数量").props.disabled, true);
  assert.equal(buttonByLabel(qty, "减少数量").props.disabled, true);
});

await check("数据在壳之上：同 api 换档不重发 storage.list", async () => {
  const api = makeApi();
  const booted = boot();
  const narrow = booted.addon.views.find((item) => item.id === "storage").display[2].component;
  const wide = booted.addon.views.find((item) => item.id === "storage").component;
  await render(booted, narrow, { lang: "zh", api });
  const first = api.calls.filter((call) => call.action === "storage.list").length;
  await render(booted, wide, { lang: "zh", api });
  const after = api.calls.filter((call) => call.action === "storage.list").length;
  assert.equal(first, 1, "首次挂载应只请求一次，实际 " + first);
  assert.equal(after, 1, "换档后又重发了 storage.list（" + after + " 次）");
});

await check("空库出空态、失败出错误态并保留重试", async () => {
  const empty = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api: makeApi({ rows: [] }) });
  assert.ok(byClass(empty.tree, "wbi-state").length >= 1, "空库缺空态");
  const failed = await mountTree((addon) => recordsOf(addon).display[2].component, { lang: "zh", api: makeApi({ fail: true }) });
  assert.ok(byClass(failed.tree, "wbi-state").length >= 1, "失败缺状态块");
  const retry = findAll(failed.tree, (node) => node.type === "button" && node.props && classes(node).includes("wbstate-act"));
  assert.equal(retry.length, 1, "失败应给一个重试按钮");
  assert.match(textOf(retry[0]), /重试/);
});

await check("统计三档：KPI 列数与个数不同，窄档贴底条入口", async () => {
  const wide = await mountTree((addon) => statsOf(addon).component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(wide.tree, "wbi-stats-wide").length, 1);
  assert.equal(byClass(wide.tree, "wbs-kpis")[0].props["data-wbi-kpis"], "3");
  assert.equal(findAll(wide.tree, (node) => classes(node).includes("wbst-kpi")).length, 6, "宽档应给六个 KPI");
  assert.ok(byClass(wide.tree, "wbs-cols").length >= 1, "宽档缺两列布局");

  const mid = await mountTree((addon) => statsOf(addon).display[0].component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(mid.tree, "wbs-kpis")[0].props["data-wbi-kpis"], "2");
  assert.equal(findAll(mid.tree, (node) => classes(node).includes("wbst-kpi")).length, 6);

  const narrow = await mountTree((addon) => statsOf(addon).display[1].component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(narrow.tree, "wbs-kpis")[0].props["data-wbi-kpis"], "2");
  assert.equal(findAll(narrow.tree, (node) => classes(node).includes("wbst-kpi")).length, 4, "窄档只留四个 KPI");
  assert.ok(byClass(narrow.tree, "wbbar").length >= 1, "窄档缺贴底「统计口径」入口");
});

await check("统计页容器查询不再改结构：样式源码里没有 @container 布局规则", async () => {
  const { readFileSync } = await import("node:fs");
  for (const file of ["client/ui/styles.cjs", "client/stats/styles.cjs", "client/records/styles.cjs"]) {
    const source = readFileSync(resolve(ROOT, "packages/addons/storage", file), "utf8");
    assert.ok(!/@container[^{]*\{[^}]*(grid-template-columns|flex-direction|display:none)/.test(source), file + " 仍有容器查询里的结构规则");
  }
});

if (failures.length) {
  console.log("\nstorage 窄屏变体测试 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\nstorage 窄屏变体测试 PASS");
