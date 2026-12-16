// 标签记录页四档壳的回归测试：跑 client.src.cjs 的真实注册，按设备矩阵裁决变体，
// 再用真注册的壳渲染出根节点与结构差异（宽档表格 / 紧凑表 + 侧栏 / 双列卡 / 单列卡）。
// 断言只看得见的结果：变体声明、解析结果、渲染出的 DOM 结构与请求次数。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const engine = require(resolve(ROOT, "packages/addons/lib/display-variants.cjs"));
const matrix = require(resolve(ROOT, "scripts/fixtures/device-matrix.json"));
const pkg = require(resolve(ROOT, "packages/addons/tags/package.json"));
const clientFile = resolve(ROOT, "packages/addons/tags/client/client.src.cjs");

const tick = () => new Promise((done) => setTimeout(done, 0));

/** 同一套迷你 React（插件模块已捕获它的 hook 实现）；每次挂载前清空 hook 表，
 *  让不同壳的 hook 槽位互不串位，与真 React 按组件实例隔离的口径一致。
 *  配置门与列表请求都是 Promise，所以挂载后要推几轮微任务再重渲染。 */
const rt = createReact();
async function mountFresh(Component, props) {
  rt.frames.length = 0; // 垫片已改为每组件一帧 hook 槽，清帧表等同旧的清 hook 表
  rt.frameIdx = 0;
  rt.mount(Component, props);
  for (let i = 0; i < 12; i += 1) {
    await tick();
    rt.rerender();
  }
  return { rt, tree: rt.tree };
}

function loadAddon() {
  let addon = null;
  loadCjs(
    clientFile,
    { react: rt.React },
    { window: { __WB_HOST__: { registerAddon(next) { addon = next; } } }, __ADDON_VERSION__: pkg.version },
  );
  assert.ok(addon, "tags 客户端没有注册 addon");
  return addon;
}

const addon = loadAddon();
const view = (addon.views || []).find((item) => item.id === "tags");
assert.ok(view, "tags 没有注册记录视图");
const variants = Array.isArray(view.display) ? view.display : [];
const byId = Object.fromEntries(variants.map((item) => [item.id, item]));

function displayOf(id) {
  const device = matrix.devices.find((d) => d.id === id);
  assert.ok(device, "设备矩阵缺少 " + id);
  return engine.describeFromBox({ width: device.width, height: device.height }, device);
}

const ROWS = [
  { id: "t1", name: "工作", count: 3, group: "项目", color: 1, createTime: "2026-11-01 10:00" },
  { id: "t2", name: "生活", count: 1, group: "", color: -1, createTime: "2026-11-02 10:00" },
];

/** 假 api：配置中心回空快照，标签列表回固定两行；记录调用次数以便断言换档不重发。 */
function makeApi(options) {
  const opts = options || {};
  const calls = [];
  const api = {
    calls,
    subscribe() { return () => {}; },
    call(action, params) {
      calls.push({ action, params });
      if (action === "wb.configCenterGet") return Promise.resolve({ ok: true, result: {} });
      if (action === "tags.list") {
        if (opts.fail) return Promise.resolve({ ok: false, error: "boom" });
        const rows = opts.rows || ROWS;
        return Promise.resolve({ ok: true, result: { items: rows.slice(), total: rows.length, pageNumber: 1, pageSize: 20, hasMore: false, groups: [{ name: "项目", count: 1 }] } });
      }
      return Promise.resolve({ ok: true, result: {} });
    },
  };
  return api;
}

function walk(node, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) { for (const n of node) walk(n, out); return out; }
  if (typeof node !== "object") return out;
  out.push(node);
  for (const c of node.children || []) walk(c, out);
  return out;
}
function findAll(tree, pred) { return walk(tree).filter(pred); }
function classes(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(" ").filter(Boolean) : [];
}
function byClass(tree, cls) { return findAll(tree, (n) => classes(n).includes(cls)); }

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

console.log("tags 记录页四档壳");

await check("记录视图声明三条变体：mid / compact / narrow，宽档兜底在组件上", async () => {
  assert.equal(variants.length, 3, "变体数量应为 3，实际 " + variants.length);
  assert.deepEqual(Array.from(variants, (item) => item.id), ["mid", "compact", "narrow"]);
  assert.equal(typeof view.component, "function", "缺宽档兜底 component");
});

await check("三条变体组件互不相同，也与宽档兜底不同", async () => {
  const shells = Array.from(variants, (item) => item.component);
  shells.forEach((component, i) => {
    assert.equal(typeof component, "function", variants[i].id + " 缺 component");
  });
  assert.equal(new Set(shells).size, 3, "存在两个尺寸段复用同一个壳组件");
  shells.forEach((component, i) => {
    assert.notEqual(component, view.component, variants[i].id + " 与宽档兜底用了同一个组件");
  });
});

await check("谓词宽度严格递减，最窄一档写在最后", async () => {
  const widths = Array.from(variants, (item) => item.when && item.when.maxWidth);
  assert.deepEqual(widths, [899, 759, 519]);
  for (let i = 1; i < widths.length; i += 1) {
    assert.ok(widths[i] < widths[i - 1], "第 " + (i + 1) + " 条变体不比上一条窄");
  }
});

await check("设备矩阵按 899 / 759 / 519 命中记录页对应壳", async () => {
  const expected = [
    ["desktop", null],
    ["tablet-portrait", "mid"],
    ["tablet-small-portrait", "compact"],
    ["phone-portrait", "narrow"],
    ["split-half", "narrow"],
  ];
  for (const [device, id] of expected) {
    const out = engine.resolveVariant(view, displayOf(device));
    if (id === null) {
      assert.equal(out.id, "default", device + " 应回落到宽档，实际 " + out.id);
      assert.equal(out.component, view.component);
    } else {
      assert.equal(out.id, id, device + " 应命中 " + id + "，实际 " + out.id);
      assert.equal(out.component, byId[id].component);
    }
  }
});

await check("四档壳各自渲染出根类名与 data-wb-records", async () => {
  const shells = [["wide", view.component]].concat(variants.map((item) => [item.id, item.component]));
  for (const [id, Component] of shells) {
    const { tree } = await mountFresh(Component, { lang: "zh", api: makeApi() });
    assert.equal(tree.props["data-wb-records"], id, id + " 档 data-wb-records 不对");
    assert.ok(classes(tree).includes("wbg-records-" + id), id + " 档缺根类名 wbg-records-" + id);
  }
});

await check("宽档是真表格：表头 + 两行 + 分页，且没有卡片分区", async () => {
  const api = makeApi();
  const { tree } = await mountFresh(view.component, { lang: "zh", api });
  assert.equal(byClass(tree, "wbg-listhead").length, 1, "宽档缺表头");
  assert.equal(byClass(tree, "wbg-row").length, 2, "宽档行数不对");
  assert.ok(byClass(tree, "wbg-pager").length >= 1, "宽档缺分页条");
  assert.equal(byClass(tree, "wbg-gsec").length, 0, "宽档不该出现卡片分区");
});

await check("紧凑表档：表格 + 右侧栏，没有全选表头", async () => {
  const { tree } = await mountFresh(byId.mid.component, { lang: "zh", api: makeApi() });
  assert.equal(byClass(tree, "wbg-mid").length, 1, "紧凑表档缺两栏容器");
  assert.ok(byClass(tree, "wbg-side").length >= 1, "紧凑表档缺右侧栏");
  assert.ok(byClass(tree, "wbg-table").length >= 1, "紧凑表档缺表格");
  assert.equal(byClass(tree, "wbg-listhead").length, 0, "紧凑表档不该有全选表头");
});

await check("双列档：两列卡片分区，与单列档的类名不同", async () => {
  const { tree } = await mountFresh(byId.compact.component, { lang: "zh", api: makeApi() });
  assert.ok(byClass(tree, "wbg-gsec").length >= 1, "双列档缺分组分区");
  const grids = byClass(tree, "wbg-cards");
  assert.ok(grids.length >= 1, "双列档缺卡片容器");
  assert.ok(grids.every((node) => classes(node).includes("two")), "双列档卡片容器缺 two 类");
  assert.ok(byClass(tree, "wbg-bottom").length >= 1, "双列档缺底条");
});

await check("单列档：单列卡片 + 分组头计数 + 底条", async () => {
  const { tree } = await mountFresh(byId.narrow.component, { lang: "zh", api: makeApi() });
  const cards = byClass(tree, "wbg-cards");
  assert.ok(cards.length >= 1, "单列档缺卡片容器");
  assert.ok(cards.every((node) => !classes(node).includes("two")), "单列档不该是两列");
  assert.ok(byClass(tree, "wbg-ghead").length >= 1, "单列档缺分组头");
  assert.ok(byClass(tree, "wbg-bottom").length >= 1, "单列档缺底条");
  assert.equal(byClass(tree, "wbg-card").length, 2, "单列档卡片数不对");
});

await check("数据状态在壳之上：同 api 换档不重发 tags.list", async () => {
  const api = makeApi();
  await mountFresh(byId.narrow.component, { lang: "zh", api });
  const listCalls = api.calls.filter((item) => item.action === "tags.list").length;
  await mountFresh(byId.compact.component, { lang: "zh", api });
  const after = api.calls.filter((item) => item.action === "tags.list").length;
  assert.equal(listCalls, 1, "首次挂载应只请求一次，实际 " + listCalls);
  assert.equal(after, 1, "换档后又重发了 tags.list（" + after + " 次）");
});

await check("空态与错误态：空库出空态，失败保留重试入口", async () => {
  const empty = (await mountFresh(byId.narrow.component, { lang: "zh", api: makeApi({ rows: [] }) })).tree;
  assert.ok(byClass(empty, "wbstate-inline").length >= 1, "空库缺空态");
  const failed = (await mountFresh(byId.narrow.component, { lang: "zh", api: makeApi({ fail: true }) })).tree;
  assert.ok(findAll(failed, (n) => n.props && n.props["data-kind"] === "error" && classes(n).includes("wbstate-inline")).length >= 1, "失败缺行内错误条");
  const retry = findAll(failed, (n) => n.type === "button" && n.children && String(n.children.join("")).includes("重试"));
  assert.ok(retry.length >= 1, "失败缺重试按钮");
});

if (failures.length) {
  console.log("\ntags 记录页变体测试 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\ntags 记录页变体测试 PASS");
