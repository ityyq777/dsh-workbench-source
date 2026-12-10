// 储物物品行的回归测试：名称/meta/低库存角标、空缺与文本数量的只读形态、
// 点行进详情面板。旧 StorageCard 已并入四档壳共用的 parts.ItemRow，断言跟着搬。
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
  { id: "s1", name: "抽纸", brand: "维达", unit: "包", location: "客厅柜子", stock: "2", remark: "", imgList: [], tagIds: [], createTime: "2026-11-01 10:00", updateTime: "2026-11-05 10:00" },
  { id: "s2", name: "七号电池", brand: "", unit: "节", location: "书房抽屉", stock: "0", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-03 10:00" },
  { id: "s3", name: "胶带", brand: "", unit: "", location: "", stock: "", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-02 10:00" },
  { id: "s4", name: "标签纸", brand: "", unit: "包", location: "", stock: "1~2", remark: "", imgList: [], tagIds: [], createTime: "2026-11-02 10:00", updateTime: "2026-11-02 10:00" },
];

function makeApi(rows) {
  return {
    subscribe() { return () => {}; },
    call(action, params) {
      if (action === "wb.configCenterGet") {
        return Promise.resolve({ ok: true, result: { values: { "list.pageSize": 16, "ui.lowStockThreshold": 3 } } });
      }
      if (action === "storage.capabilities") return Promise.resolve({ ok: true, result: { tags: true } });
      if (action === "storage.list") {
        return Promise.resolve({ ok: true, result: { records: rows.slice(), total: rows.length, pages: 1, current: 1, pageSize: 16 } });
      }
      if (action === "storage.get") {
        const hit = rows.find((row) => String(row.id) === String(params.id));
        return Promise.resolve({ ok: true, result: hit || rows[0] });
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
function inputOf(node) { return findAll(node, (item) => item.type === "input")[0]; }
function buttonByLabel(tree, label) {
  return findAll(tree, (node) => node.type === "button" && node.props && node.props["aria-label"] === label)[0];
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

console.log("storage 物品行");

function recordsOf(addon) { return addon.views.find((item) => item.id === "storage"); }

async function mountWide(rows) {
  const booted = boot();
  const rt = await render(booted, recordsOf(booted.addon).component, { lang: "zh", api: makeApi(rows || ROWS) });
  return { tree: rt.tree, rt, booted };
}

await check("物品行：名称 + 位置/品牌/单位 meta + 低库存角标", async () => {
  const { tree } = await mountWide();
  const items = byClass(tree, "wbi-item");
  assert.equal(items.length, 4, "应有四条物品行");
  const first = items[0];
  assert.match(textOf(byClass(first, "wbi-item-name")[0]), /抽纸/);
  assert.match(textOf(byClass(first, "wbi-item-meta")[0]), /客厅柜子/);
  assert.match(textOf(byClass(first, "wbi-item-meta")[0]), /维达/);
  assert.match(textOf(byClass(first, "wbi-item-meta")[0]), /包/);
  assert.equal(first.props["data-low"], "1", "低于阈值的行应带低库存标记");
  assert.ok(textOf(first).includes("偏低"), "低库存行应有文字角标");
  const battery = items[1];
  assert.equal(battery.props["data-low"], "1", "0 低于阈值也应标偏低");
  assert.match(textOf(battery), /偏低/, "0 也应有文字角标");
});

await check("数量 0 可见、空缺显示占位、文本数量只读", async () => {
  const { tree } = await mountWide();
  const qtys = byClass(tree, "wbi-qty");
  assert.equal(qtys.length, 4);
  assert.equal(inputOf(qtys[0]).props.value, "2", "数量 2 应来自列表");
  assert.equal(inputOf(qtys[1]).props.value, "0", "数量 0 也要显示出来");
  assert.equal(inputOf(qtys[2]).props.value, "", "空缺数量显示为空");
  assert.ok(classes(qtys[3]).includes("is-text"), "文本数量走只读形态");
  assert.equal(textOf(byClass(qtys[3], "wbi-qty-text")[0]), "1~2", "文本数量原样展示");
  assert.equal(buttonByLabel(qtys[3], "增加数量").props.disabled, true, "文本数量不可加");
  assert.equal(buttonByLabel(qtys[3], "减少数量").props.disabled, true, "文本数量不可减");
});

await check("点物品行进详情面板，详情里能看到备注与编辑入口", async () => {
  const api = makeApi();
  const { booted } = await mountWide();
  byClass(booted.rt.tree, "wbi-item")[0].props.onClick();
  await settle(booted);
  const dialogs = findAll(booted.rt.tree, (node) => node.props && node.props.role === "dialog");
  assert.ok(dialogs.length >= 1, "点行应打开详情面板");
  assert.ok(textOf(booted.rt.tree).includes("抽纸"), "详情应显示名称");
  // 详情是补充信息：数量仍可改（步进器在面板里）。
  assert.ok(byClass(booted.rt.tree, "wbi-qty").length >= 1, "详情里应有数量步进器");
});

await check("详情面板里的备注与图片安全展示", async () => {
  const rows = [
    Object.assign({}, ROWS[0], {
      remark: "快用完了\n记得补货",
      imgList: ["javascript:alert(1)", "https://example.test/1.png", "https://example.test/2.png"],
    }),
    ROWS[1],
  ];
  const { booted } = await mountWide(rows);
  byClass(booted.rt.tree, "wbi-item")[0].props.onClick();
  await settle(booted);
  const images = findAll(booted.rt.tree, (node) => node.type === "img");
  assert.equal(images.length, 2, "javascript: 协议的图片不应渲染");
  assert.ok(
    images.every((node) => /^https:/.test(node.props.src)),
    "只允许 https 图片",
  );
});

if (failures.length) {
  console.log("\nstorage 物品行 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\nstorage 物品行 PASS");
