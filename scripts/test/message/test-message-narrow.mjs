// 消息模块窄屏 v2 的回归测试：真注册 + 真渲染，断言看得见的行为。
//
// 覆盖：两视图各三档变体声明与设备命中、四档壳根形态、行内展开即已读（不 push）、
// 长文才 push 全屏阅读页、批量删除的二次确认、同来源分组与三档组内条数差异、
// 统计窄档 KPI 两列 / 口径面板，以及「换壳不重发请求」。
// 惯例：不对视图源码做 indexOf/includes 顺序断言；React 垫片只用 scripts/shared/react-shim.mjs。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const engine = require(resolve(ROOT, "packages/addons/lib/display-variants.cjs"));
const matrix = require(resolve(ROOT, "scripts/fixtures/device-matrix.json"));
const pkg = require(resolve(ROOT, "packages/addons/message/package.json"));

const rt = createReact();
let addon = null;
loadCjs(
  resolve(ROOT, "packages/addons/message/client/client.src.cjs"),
  { react: rt.React },
  { window: { __WB_HOST__: { registerAddon(next) { addon = next; } } }, __ADDON_VERSION__: pkg.version },
);

assert.ok(addon, "message 客户端没有注册 addon");
const views = Object.fromEntries(addon.views.map((item) => [item.id, item]));
assert.ok(views.inbox && views.stats, "message 缺少 inbox / stats 视图");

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
function byButtonText(tree, text) {
  return walk(tree).filter((n) => n.type === "button" && JSON.stringify(n.children || []).includes(text));
}
function texts(tree) {
  // 垫片把 h(.., .., "文本") 包成数组，所以字符串可能藏在多层 children 里，必须递归收集。
  const out = [];
  const collect = (node) => {
    if (node == null) return;
    if (Array.isArray(node)) { for (const item of node) collect(item); return; }
    if (typeof node === "string") { if (node) out.push(node); return; }
    if (typeof node !== "object") return;
    collect(node.children);
  };
  collect(tree);
  return out;
}

const now = Date.now();
const RECORDS = [
  { id: "m1", title: "构建完成", body: "第一行\n第二行", level: "success", source: "host", createdAt: now - 1000, read: false, readAt: null, meta: "" },
  { id: "m2", title: "长文", body: "x".repeat(400), level: "info", source: "tasks", createdAt: now - 5000, read: true, readAt: 1, meta: "" },
  { id: "g1", title: "站点 A", body: "a", level: "info", source: "sites", createdAt: now - 6000, read: true, readAt: 1, meta: "" },
  { id: "g2", title: "站点 B", body: "b", level: "info", source: "sites", createdAt: now - 7000, read: true, readAt: 1, meta: "" },
  { id: "g3", title: "站点 C", body: "c", level: "info", source: "sites", createdAt: now - 8000, read: true, readAt: 1, meta: "" },
  { id: "g4", title: "站点 D", body: "d", level: "info", source: "sites", createdAt: now - 9000, read: true, readAt: 1, meta: "" },
  { id: "g5", title: "站点 E", body: "e", level: "info", source: "sites", createdAt: now - 10000, read: true, readAt: 1, meta: "" },
];
const STATS = {
  generatedAt: now,
  days: 14,
  totals: { total: 7, unread: 1, read: 6 },
  byLevel: [{ level: "info", total: 6, unread: 0 }, { level: "success", total: 1, unread: 1 }],
  bySource: [{ source: "sites", total: 5 }, { source: "host", total: 1 }],
  trend: [{ date: "2026-12-01", count: 2 }, { date: "2026-12-02", count: 5 }],
  oldestUnread: RECORDS[0],
};

function makeApi(calls) {
  return {
    subscribe() { return () => {}; },
    call(action, params) {
      calls.push({ action, params });
      if (action === "message.list") {
        // 每条记录给一份副本：store 会就地改 read 状态，共用原数组会让后一个用例看到前一个用例的副作用。
        return Promise.resolve({ result: { records: RECORDS.map((rec) => Object.assign({}, rec)), total: RECORDS.length, pageNumber: 1, pageSize: 20, unread: 1 } });
      }
      if (action === "message.stats") return Promise.resolve({ result: STATS });
      return Promise.resolve({ result: { updated: 1, unread: 0, ids: (params && params.ids) || [] } });
    },
  };
}

/** 每个用例重置钩子槽再挂载：垫片按调用顺序存钩子，跨用例必须清空。 */
async function mount(Component, props, rounds = 8) {
  // 垫片按组件调用顺序分帧存 hook 槽：跨用例必须清空帧表，否则这一次会读到上一个用例的 state。
  rt.frames.length = 0;
  rt.tree = null;
  rt.mount(Component, props);
  for (let i = 0; i < rounds; i += 1) {
    await tick();
    rt.rerender();
  }
  return rt.tree;
}

function displayOf(deviceId) {
  const device = matrix.devices.find((item) => item.id === deviceId);
  assert.ok(device, "设备矩阵缺少 " + deviceId);
  return engine.describeFromBox({ width: device.width, height: device.height }, device);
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

function shellsOf(view) {
  return [["wide", view.component]].concat((view.display || []).map((item) => [item.id, item.component]));
}

console.log("message 窄屏 v2");

for (const [viewId, view] of Object.entries(views)) {
  const variants = Array.isArray(view.display) ? view.display : [];

  await check(viewId + "：300–899 声明三条变体 mid / compact / narrow，最窄档在最后", () => {
    assert.equal(variants.length, 3, viewId + " 变体数量应为 3，实际 " + variants.length);
    assert.deepEqual(Array.from(variants, (item) => item.id), ["mid", "compact", "narrow"]);
    const widths = Array.from(variants, (item) => item.when && item.when.maxWidth);
    assert.deepEqual(widths, [899, 759, 519], viewId + " 的 maxWidth 不是 899/759/519");
    for (let i = 1; i < widths.length; i += 1) {
      assert.ok(widths[i] < widths[i - 1], viewId + " 第 " + (i + 1) + " 条不比上一条窄");
    }
  });

  await check(viewId + "：四个尺寸段组件互不相同", () => {
    const components = shellsOf(view).map((item) => item[1]);
    components.forEach((component, i) => {
      assert.equal(typeof component, "function", components[i] + " 不是组件");
    });
    assert.equal(new Set(components).size, 4, viewId + " 存在两个尺寸段复用同一个壳组件");
  });

  await check(viewId + "：设备矩阵按 390 / 673 / 834 / 1280 命中对应壳", () => {
    const expect = [
      ["phone-small", "narrow"],
      ["phone-portrait", "narrow"],
      ["split-half", "narrow"],
      ["tablet-small-portrait", "compact"],
      ["tablet-portrait", "mid"],
    ];
    for (const [device, id] of expect) {
      const out = engine.resolveVariant(view, displayOf(device));
      assert.equal(out.id, id, device + " 应命中 " + id + "，实际 " + out.id);
    }
    const desktop = engine.resolveVariant(view, displayOf("desktop"));
    assert.equal(desktop.component, view.component, "桌面没有回落到宽档兜底");
  });

  await check(viewId + "：四档壳各渲染出根类名与 data-wb-layout", async () => {
    for (const [id, Component] of shellsOf(view)) {
      const tree = await mount(Component, { api: makeApi([]), lang: "zh" });
      assert.equal(tree.props["data-wb-layout"], id, viewId + " " + id + " 档 data-wb-layout 不对");
      assert.ok(classes(tree).includes("wbm-shell-" + id), viewId + " " + id + " 档缺根类名");
    }
  });
}

await check("窄档收件箱：展开就地展开正文、标记已读，不 push 任何详情页", async () => {
  const calls = [];
  const narrow = views.inbox.display.find((item) => item.id === "narrow").component;
  const tree = await mount(narrow, { api: makeApi(calls), lang: "zh" });
  assert.equal(byClass(tree, "wbm-toolbar-inbox").length, 0, "窄档不该出现桌面工具条");
  assert.equal(byClass(tree, "wbbar").length, 1, "窄档底条应常驻");

  const card = byClass(tree, "wbcard")[0];
  card.props.onClick({ preventDefault() {} });
  for (let i = 0; i < 4; i += 1) { await tick(); rt.rerender(); }

  const marks = calls.filter((item) => item.action === "message.markRead");
  assert.equal(marks.length, 1, "展开没有标记已读");
  assert.deepEqual(Array.from(marks[0].params.ids), ["m1"]);
  assert.equal(byClass(rt.tree, "wbpanel").length, 0, "展开正文时不该 push 详情页");
  const clamps = byClass(rt.tree, "wbm-msg-text").map((node) => node.props["data-clamp"]);
  assert.ok(clamps.includes("5"), "窄档展开正文应截到 5 行，实际 " + JSON.stringify(clamps));
});

await check("窄档收件箱：长文走「读全文」push 全屏阅读页，带返回栈", async () => {
  const calls = [];
  const narrow = views.inbox.display.find((item) => item.id === "narrow").component;
  const tree = await mount(narrow, { api: makeApi(calls), lang: "zh" });
  const button = byButtonText(tree, "读全文")[0];
  assert.ok(button, "长文没有「读全文」入口");
  button.props.onClick({ stopPropagation() {} });
  rt.rerender();

  const panel = byClass(rt.tree, "wbpanel")[0];
  assert.ok(panel, "长文没有 push 阅读页");
  assert.equal(panel.props["data-kind"], "full", "阅读页不是全屏面板");
  assert.equal(panel.props["data-panel-id"], "wb-message-reader-m2");
  assert.ok(byClass(rt.tree, "wbpanel-back").length >= 1, "阅读页缺返回入口");
  assert.ok(texts(rt.tree).some((text) => text.includes("x".repeat(20))), "阅读页没渲染正文");
});

await check("窄档收件箱：批量删除走二次确认并展示影响条数", async () => {
  const calls = [];
  const narrow = views.inbox.display.find((item) => item.id === "narrow").component;
  const tree = await mount(narrow, { api: makeApi(calls), lang: "zh" });

  const toggle = walk(tree).find((node) => node.props && node.props["data-wb-select-toggle"]);
  assert.ok(toggle, "缺选择模式入口");
  toggle.props.onClick({});
  rt.rerender();
  assert.ok(byClass(rt.tree, "wbbar-note").length === 1, "选择模式没有底条");

  byClass(rt.tree, "wbcard")[0].props.onClick({ preventDefault() {} });
  rt.rerender();
  assert.ok(JSON.stringify(byClass(rt.tree, "wbbar-note")).includes("已选 1 条"), "底条没有显示已选条数");

  byButtonText(rt.tree, "删除")[0].props.onClick({ stopPropagation() {} });
  rt.rerender();
  const panel = byClass(rt.tree, "wbpanel")[0];
  assert.ok(panel, "删除没有二次确认");
  assert.equal(panel.props["data-panel-id"], "wb-message-delete");
  assert.ok(texts(rt.tree).some((text) => text.includes("1") && text.includes("删除")), "确认面板没写影响条数");
  assert.equal(calls.filter((item) => item.action === "message.delete").length, 0, "还没确认就删了");

  byButtonText(rt.tree, "确认删除")[0].props.onClick({});
  for (let i = 0; i < 4; i += 1) { await tick(); rt.rerender(); }
  const deletes = calls.filter((item) => item.action === "message.delete");
  assert.equal(deletes.length, 1, "确认后没有真的删除");
  assert.deepEqual(Array.from(deletes[0].params.ids), ["m1"]);
});

await check("同来源连续 3 条折组：窄档显示 3 条、紧凑档 4 条、宽档不折", async () => {
  const narrow = views.inbox.display.find((item) => item.id === "narrow").component;
  const compact = views.inbox.display.find((item) => item.id === "compact").component;

  let tree = await mount(narrow, { api: makeApi([]), lang: "zh" });
  assert.equal(byClass(tree, "wbm-group").length, 1, "窄档没有把同来源连续消息折组");
  assert.equal(byClass(tree, "wbm-group-row").length, 3, "窄档组内应显示 3 条");

  tree = await mount(compact, { api: makeApi([]), lang: "zh" });
  assert.equal(byClass(tree, "wbm-group-row").length, 4, "紧凑档组内应显示 4 条");

  tree = await mount(views.inbox.component, { api: makeApi([]), lang: "zh" });
  assert.equal(byClass(tree, "wbm-group").length, 0, "宽档桌面列表不该折组");
  assert.equal(byClass(tree, "wbm-toolbar-inbox").length, 1, "宽档缺桌面工具条");
});

await check("中档收件箱：列表列 + 阅读列并存，点一条在右列读并标记已读", async () => {
  const calls = [];
  const mid = views.inbox.display.find((item) => item.id === "mid").component;
  const tree = await mount(mid, { api: makeApi(calls), lang: "zh" });
  assert.equal(byClass(tree, "wbm-mid-grid").length, 1, "中档没有两列网格");
  assert.equal(byClass(tree, "wbm-mid-empty").length, 1, "中档未选中时应是空态");

  byClass(tree, "wbcard")[0].props.onClick({ preventDefault() {} });
  for (let i = 0; i < 4; i += 1) { await tick(); rt.rerender(); }
  assert.equal(byClass(rt.tree, "wbm-mid-empty").length, 0, "选中后右列还是空态");
  assert.ok(byClass(rt.tree, "wbm-mid-read-body").length >= 1, "右列没有渲染正文");
  assert.equal(calls.filter((item) => item.action === "message.markRead").length, 1, "点开没有标记已读");
});

await check("统计窄档：KPI 两列 + 单列趋势，口径进底面板而不是常驻工具条", async () => {
  const calls = [];
  const narrow = views.stats.display.find((item) => item.id === "narrow").component;
  const tree = await mount(narrow, { api: makeApi(calls), lang: "zh" });
  assert.equal(byClass(tree, "wbm-kpi-2").length, 1, "窄档缺两列 KPI 网格");
  assert.equal(byClass(tree, "wbmx-kpi").length, 4, "KPI 卡数量不对");
  assert.equal(byClass(tree, "wbmx-trend").length, 1, "缺趋势图");
  assert.equal(byClass(tree, "wbm-seg").length, 0, "窄档不该有常驻分段控件");

  const trigger = byButtonText(tree, "14 天")[0];
  assert.ok(trigger, "缺口径入口");
  trigger.props.onClick({});
  rt.rerender();
  const chips = byClass(rt.tree, "wbm-chip");
  assert.equal(chips.length, 4, "口径面板应有 7/14/30/90 四档，实际 " + chips.length);
  assert.equal(byClass(rt.tree, "wbpanel")[0].props["data-kind"], "bottom", "口径面板不是底面板");

  byButtonText(rt.tree, "7 天")[0].props.onClick({});
  for (let i = 0; i < 4; i += 1) { await tick(); rt.rerender(); }
  const last = calls.filter((item) => item.action === "message.stats").pop();
  assert.equal(last.params.days, 7, "换口径没有按新天数重取");
});

await check("统计宽档：口径做成分段控件常驻，桌面一屏可换", async () => {
  const tree = await mount(views.stats.component, { api: makeApi([]), lang: "zh" });
  assert.equal(byClass(tree, "wbm-seg").length, 1, "宽档缺分段控件");
  assert.equal(byClass(tree, "wbm-kpi-2").length, 0, "宽档不该用两列 KPI");
});

await check("换壳不重发请求：窄档挂载后切宽档，message.list 仍只请求一次", async () => {
  const calls = [];
  const api = makeApi(calls);
  await mount(views.inbox.display.find((item) => item.id === "narrow").component, { api, lang: "zh" });
  assert.equal(calls.filter((item) => item.action === "message.list").length, 1, "窄档首屏请求数不对");
  await mount(views.inbox.component, { api, lang: "zh" });
  assert.equal(calls.filter((item) => item.action === "message.list").length, 1, "换壳后又重发了一次 list");
});

if (failures.length) {
  console.error("\nmessage 窄屏 v2 测试 FAIL：" + failures.length + " 项");
  for (const { name, error } of failures) console.error("- " + name + "\n  " + (error && error.stack));
  process.exit(1);
}
console.log("\nmessage 窄屏 v2 测试 PASS");
