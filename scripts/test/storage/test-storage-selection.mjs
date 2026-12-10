// 储物记录页选择模式的回归测试：宽档/表格档从顶栏进选择模式，
// 点卡片勾选、长按（contextmenu）进选择、批量删除确认与失败保留勾选。
// 复用 data-ui-harness 的迷你 React，跑 client.src.cjs 的真注册组件。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const pkg = require(resolve(ROOT, "packages/addons/storage/package.json"));
const clientFile = resolve(ROOT, "packages/addons/storage/client/client.src.cjs");

const tick = () => new Promise((done) => setTimeout(done, 0));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));

function boot() {
  const rt = createReact();
  let addon = null;
  loadCjs(
    clientFile,
    { react: rt.React },
    {
      window: {
        innerWidth: 1200,
        addEventListener() {},
        removeEventListener() {},
        __WB_HOST__: { registerAddon(next) { addon = next; } },
      },
      document: {
        getElementById() { return null; },
        querySelector() { return null; },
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
  { id: "s1", name: "抽纸", brand: "维达", unit: "包", location: "客厅柜子", stock: "3", remark: "", imgList: [], tagIds: [], createTime: "2026-11-01 10:00", updateTime: "2026-11-05 10:00" },
  { id: "s2", name: "七号电池", brand: "", unit: "节", location: "书房抽屉", stock: "12", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-03 10:00" },
  { id: "s3", name: "胶带", brand: "", unit: "", location: "", stock: "1~2", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-02 10:00" },
];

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
        const rows = opts.rows || ROWS;
        return Promise.resolve({ ok: true, result: { records: rows.slice(), total: rows.length, pages: 1, current: 1, pageSize: 16 } });
      }
      if (action === "storage.bulkDelete") {
        if (opts.fail) return Promise.resolve({ ok: false, error: "删不掉" });
        return Promise.resolve({ ok: true, result: { deleted: params.ids.length, skipped: 0, ids: params.ids } });
      }
      if (action === "storage.delete") return Promise.resolve({ ok: true, result: {} });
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
// 按可见文字找按钮（ui.Button 渲染成 <button>，文字在子节点里）。
function buttonByText(tree, label) {
  return findAll(tree, (node) => node.type === "button" && textOf(node).trim() === label)[0];
}
function buttonByLabel(tree, label) {
  return findAll(tree, (node) => node.type === "button" && node.props && node.props["aria-label"] === label)[0];
}
function checkboxes(tree) { return findAll(tree, (node) => node.type === "input" && node.props && node.props.type === "checkbox"); }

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

console.log("storage 选择模式");

function recordsOf(addon) { return addon.views.find((item) => item.id === "storage"); }

async function mountWide(props) {
  const booted = boot();
  const rt = await render(booted, recordsOf(booted.addon).component, Object.assign({ lang: "zh" }, props));
  return { tree: rt.tree, rt, booted };
}

await check("宽档默认不在选择模式；进选择后卡片变勾选框、出现选择操作条", async () => {
  const api = makeApi();
  const { tree, booted } = await mountWide({ api });
  assert.equal(checkboxes(tree).length, 0, "默认不应有勾选框");
  buttonByLabel(tree, "选择").props.onClick();
  await settle(booted);
  const after = booted.rt.tree;
  assert.equal(checkboxes(after).length, 3, "选择模式应给每行一个勾选框");
  assert.ok(byClass(after, "wbi-selbar").length === 1, "缺选择操作条");
  assert.equal(buttonByText(after, "删除所选").props.disabled, true, "没勾选时删除应禁用");
  // 勾选框顶替了步进器：选择模式下不该再就地改数量。
  assert.equal(byClass(after, "wbi-qty").length, 0, "选择模式不该保留步进器");
});

await check("点卡片勾选/取消，计数跟着走；退出选择清空", async () => {
  const api = makeApi();
  const { booted } = await mountWide({ api });
  buttonByLabel(booted.rt.tree, "选择").props.onClick();
  await settle(booted);
  const items = () => byClass(booted.rt.tree, "wbi-item");
  items()[0].props.onClick();
  await settle(booted);
  items()[2].props.onClick();
  await settle(booted);
  assert.equal(checkboxes(booted.rt.tree).filter((node) => node.props.checked).length, 2);
  assert.match(textOf(byClass(booted.rt.tree, "wbi-selbar-count")[0]), /2/);
  buttonByText(booted.rt.tree, "退出选择").props.onClick();
  await settle(booted);
  assert.equal(checkboxes(booted.rt.tree).length, 0, "退出选择应清空勾选");
});

await check("长按（contextmenu）直接进选择并勾上那行", async () => {
  const api = makeApi();
  const { booted } = await mountWide({ api });
  const row = byClass(booted.rt.tree, "wbi-item")[1];
  let prevented = false;
  row.props.onContextMenu({ preventDefault() { prevented = true; } });
  await settle(booted);
  assert.ok(prevented, "长按应阻止默认菜单");
  const boxes = checkboxes(booted.rt.tree);
  assert.equal(boxes.length, 3, "长按应进选择模式");
  assert.deepEqual(boxes.map((node) => node.props.checked), [false, true, false]);
});

await check("勾两件删除：先确认（列出名字），取消不删；确认发 storage.bulkDelete 并退出选择", async () => {
  const api = makeApi();
  const { booted } = await mountWide({ api });
  buttonByLabel(booted.rt.tree, "选择").props.onClick();
  await settle(booted);
  byClass(booted.rt.tree, "wbi-item")[0].props.onClick();
  await settle(booted);
  byClass(booted.rt.tree, "wbi-item")[1].props.onClick();
  await settle(booted);
  buttonByText(booted.rt.tree, "删除所选").props.onClick();
  await settle(booted);
  const dialog = findAll(booted.rt.tree, (node) => node.props && node.props.role === "dialog")[0];
  assert.ok(dialog, "应弹删除确认");
  assert.match(textOf(dialog), /2 件/, "确认里应写清件数");
  assert.match(textOf(dialog), /抽纸/, "确认里应列出物品名");
  buttonByText(dialog, "取消").props.onClick();
  await settle(booted);
  assert.equal(api.calls.filter((call) => call.action === "storage.bulkDelete").length, 0, "取消不应发删除");
  assert.equal(checkboxes(booted.rt.tree).filter((node) => node.props.checked).length, 2, "取消应保留勾选");
  buttonByText(booted.rt.tree, "删除所选").props.onClick();
  await settle(booted);
  const confirm = findAll(booted.rt.tree, (node) => node.props && node.props.role === "dialog")[0];
  buttonByText(confirm, "删除所选").props.onClick();
  await settle(booted);
  const bulk = api.calls.filter((call) => call.action === "storage.bulkDelete");
  assert.equal(bulk.length, 1);
  assert.deepEqual(bulk[0].params.ids.sort(), ["s1", "s2"]);
  assert.equal(checkboxes(booted.rt.tree).length, 0, "删完应退出选择模式");
});

await check("全选本页 + 空勾选点删除给提示", async () => {
  const api = makeApi();
  const { booted } = await mountWide({ api });
  buttonByLabel(booted.rt.tree, "选择").props.onClick();
  await settle(booted);
  buttonByText(booted.rt.tree, "删除所选").props.onClick();
  await settle(booted);
  assert.ok(textOf(booted.rt.tree).includes("先勾选要删的物品"), "空勾选删除应提示");
  buttonByText(booted.rt.tree, "全选本页").props.onClick();
  await settle(booted);
  assert.equal(checkboxes(booted.rt.tree).filter((node) => node.props.checked).length, 3, "全选本页应勾上本页全部");
});

await check("批量删除失败：勾选保留并给出原因", async () => {
  const api = makeApi({ fail: true });
  const { booted } = await mountWide({ api });
  buttonByLabel(booted.rt.tree, "选择").props.onClick();
  await settle(booted);
  byClass(booted.rt.tree, "wbi-item")[0].props.onClick();
  await settle(booted);
  buttonByText(booted.rt.tree, "删除所选").props.onClick();
  await settle(booted);
  const dialog = findAll(booted.rt.tree, (node) => node.props && node.props.role === "dialog")[0];
  buttonByText(dialog, "删除所选").props.onClick();
  await settle(booted);
  assert.equal(checkboxes(booted.rt.tree).filter((node) => node.props.checked).length, 1, "失败应保留勾选");
  assert.match(textOf(booted.rt.tree), /删不掉/, "应给出失败原因");
});

await check("表格档同样有选择模式，行首是勾选框", async () => {
  const api = makeApi();
  const booted = boot();
  const table = recordsOf(booted.addon).display.find((item) => item.id === "table").component;
  await render(booted, table, { lang: "zh", api });
  buttonByLabel(booted.rt.tree, "选择").props.onClick();
  await settle(booted);
  const boxes = checkboxes(booted.rt.tree);
  assert.equal(boxes.length, 3, "表格档选择模式应每行一个勾选框");
  byClass(booted.rt.tree, "wbi-trow")[2].props.onClick();
  await settle(booted);
  assert.equal(checkboxes(booted.rt.tree).filter((node) => node.props.checked).length, 1, "点行应勾选");
  buttonByText(booted.rt.tree, "删除所选").props.onClick();
  await settle(booted);
  const dialog = findAll(booted.rt.tree, (node) => node.props && node.props.role === "dialog")[0];
  buttonByText(dialog, "删除所选").props.onClick();
  await settle(booted);
  const bulk = api.calls.filter((call) => call.action === "storage.bulkDelete");
  assert.equal(bulk.length, 1);
  assert.deepEqual(bulk[0].params.ids, ["s3"]);
});

if (failures.length) {
  console.log("\nstorage 选择模式 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\nstorage 选择模式 PASS");
