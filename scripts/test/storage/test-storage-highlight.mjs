// 储物记录页的关键词高亮：命中范围必须与 storage.list 的搜索口径一致
//（名称 / 品牌 / 位置 / 备注），单位与标签名不参与搜索，因此也不高亮。
// 旧 StorageCard 已并入四档壳共用的 parts.ItemRow，这里按新行验证。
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

const ROW = {
  id: "it_1",
  name: "【示例】抽纸",
  brand: "维达 Tissues",
  unit: "包",
  location: "客厅柜子",
  remark: "抽纸快用完了，记得补货",
  stock: "3",
  imgList: [],
  tagIds: [],
  createTime: "2026-11-01 10:00",
  updateTime: "2026-11-05 10:00",
};

function makeApi() {
  return {
    subscribe() { return () => {}; },
    call(action) {
      if (action === "wb.configCenterGet") {
        return Promise.resolve({ ok: true, result: { values: { "list.pageSize": 16, "ui.lowStockThreshold": 3 } } });
      }
      if (action === "storage.capabilities") return Promise.resolve({ ok: true, result: { tags: true } });
      if (action === "storage.list") {
        return Promise.resolve({ ok: true, result: { records: [Object.assign({}, ROW)], total: 1, pages: 1, current: 1, pageSize: 16 } });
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
function textOf(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object") return textOf(node.children);
  return "";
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

console.log("storage 搜索高亮");

function recordsOf(addon) { return addon.views.find((item) => item.id === "storage"); }

/** 渲染宽档，把关键词打进搜索框并回车（搜索口径与 storage.list 的 instr(lower()) 一致）。 */
async function search(keyword) {
  const booted = boot();
  const rt = booted.rt;
  rt.mount(recordsOf(booted.addon).component, { lang: "zh", api: makeApi() });
  for (let i = 0; i < 16; i += 1) {
    await tick();
    rt.rerender();
  }
  const input = findAll(rt.tree, (node) => node.type === "input" && node.props && node.props.type === "search")[0];
  assert.ok(input, "宽档应有搜索框");
  input.props.onChange({ target: { value: keyword } });
  rt.rerender();
  input.props.onKeyDown({ key: "Enter", preventDefault() {} });
  for (let i = 0; i < 12; i += 1) {
    await tick();
    rt.rerender();
  }
  const marks = findAll(rt.tree, (node) => node.type === "mark");
  return { booted, marks: marks.map((node) => textOf(node)) };
}

await check("名称命中：关键词在名称里被 mark 包住", async () => {
  const { marks } = await search("抽纸");
  assert.deepEqual(marks.filter((text) => text === "抽纸").length >= 1, true, "名称至少命中一次：" + marks.join("|"));
  assert.ok(marks.every((text) => text), "mark 内容不应为空");
});

await check("品牌命中：只高亮品牌值", async () => {
  const { marks } = await search("维达");
  assert.deepEqual(marks, ["维达"], "只应命中品牌：" + marks.join("|"));
});

await check("位置命中", async () => {
  const { marks } = await search("客厅");
  assert.deepEqual(marks, ["客厅"], "只应命中位置：" + marks.join("|"));
});

await check("大小写：ASCII 折叠与 SQLite instr(lower()) 一致", async () => {
  const { marks } = await search("tissues");
  assert.deepEqual(marks, ["Tissues"], "大小写不敏感但保留原文：" + marks.join("|"));
});

await check("单位与标签名不参与搜索，不应出现 mark", async () => {
  const pack = await search("包");
  assert.equal(pack.marks.length, 0, "单位不应高亮：" + pack.marks.join("|"));
});

await check("清空关键词后没有任何 mark，行恢复原样", async () => {
  const { booted } = await search("抽纸");
  const input = findAll(booted.rt.tree, (node) => node.type === "input" && node.props && node.props.type === "search")[0];
  input.props.onKeyDown({ key: "Escape", preventDefault() {} });
  for (let i = 0; i < 12; i += 1) {
    await tick();
    booted.rt.rerender();
  }
  const marks = findAll(booted.rt.tree, (node) => node.type === "mark");
  assert.equal(marks.length, 0, "清空后不应有高亮");
});

if (failures.length) {
  console.log("\nstorage 搜索高亮 FAIL：" + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + "\n  " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\nstorage 搜索高亮 PASS");
