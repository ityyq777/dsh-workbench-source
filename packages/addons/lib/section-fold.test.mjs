// 可折叠分区：计数、默认展开策略、按 key 记忆展开状态。
"use strict";

import test from "node:test";
import assert from "node:assert/strict";
import { createReact } from "../../../scripts/shared/react-shim.mjs";
import SF from "./section-fold.cjs";

let H = null; // 当前用例的元素工厂（createRt 里绑定）
function hOf(rt) { H = rt.React.createElement; return H; }
function h(type, props) { return H.apply(null, arguments); }
function createRt() { const rt = createReact(); H = rt.React.createElement; return rt; }

function flat(node, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) { node.forEach((item) => flat(item, out)); return out; }
  if (typeof node.type === "function") return flat(node.type(node.props || {}), out);
  out.push(node);
  const kids = node.props && node.props.children !== undefined ? node.props.children : node.children;
  flat(kids, out);
  return out;
}

function cls(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(/\s+/) : [];
}

function byClass(tree, name) {
  return flat(tree).filter((node) => cls(node).includes(name));
}

/** 取出元素下所有文本（垫片把 children 一律套进 props.children）。 */
function textOf(node) {
  const kids = node && (node.props && node.props.children !== undefined ? node.props.children : node.children);
  const out = [];
  (function walk(value) {
    if (Array.isArray(value)) value.forEach(walk);
    else if (value !== null && value !== undefined && typeof value !== "object") out.push(String(value));
    else if (value && typeof value === "object") walk(value.props && value.props.children !== undefined ? value.props.children : value.children);
  })(kids);
  return out.join("");
}

function fakeStorage(seed = {}) {
  const data = new Map(Object.entries(seed));
  return {
    getItem: (key) => (data.has(key) ? data.get(key) : null),
    setItem: (key, value) => data.set(key, String(value)),
    data,
  };
}

test("默认展开策略：first（默认只开第一段）/ always / never，显式 defaultOpen 优先", () => {
  assert.equal(SF.defaultOpenFor({ index: 0 }), true);
  assert.equal(SF.defaultOpenFor({ index: 1 }), false);
  assert.equal(SF.defaultOpenFor({ index: 1, strategy: "always" }), true);
  assert.equal(SF.defaultOpenFor({ index: 0, strategy: "never" }), false);
  assert.equal(SF.defaultOpenFor({ index: 0, strategy: "never", defaultOpen: true }), true);
  assert.equal(SF.defaultOpenFor({ index: 0, defaultOpen: false }), false);
});

test("存储键：共享前缀 wb-fold:，可再按视图分作用域", () => {
  assert.equal(SF.KEY_PREFIX, "wb-fold:");
  assert.equal(SF.foldKey("today"), "wb-fold:today");
  assert.equal(SF.foldKey("today", "tasks-compact"), "wb-fold:tasks-compact:today");
});

test("读写展开状态：没有记录返回 null，读失败静默", () => {
  const storage = fakeStorage();
  assert.equal(SF.readFold("wb-fold:x", storage), null);
  assert.equal(SF.writeFold("wb-fold:x", true, storage), true);
  assert.equal(SF.readFold("wb-fold:x", storage), true);
  assert.equal(SF.writeFold("wb-fold:x", false, storage), true);
  assert.equal(SF.readFold("wb-fold:x", storage), false);
  const broken = { getItem() { throw new Error("denied"); }, setItem() { throw new Error("denied"); } };
  assert.equal(SF.readFold("wb-fold:x", broken), null);
  assert.equal(SF.writeFold("wb-fold:x", true, broken), false);
  assert.equal(SF.readFold(null, storage), null);
});

test("渲染：折叠头带计数徽标，body 是传入的分区内容", () => {
  const rt = createRt();
  const { SectionFold } = SF.createSectionFold(rt.React);
  const tree = rt.mount(SectionFold, {
    h: hOf(rt), React: rt.React, id: "today", title: "今天", count: 5, strategy: "always",
    children: h("div", { className: "rows" }, "任务行"),
  });
  assert.ok(byClass(tree, "wbfold").length >= 1, "用的是共享折叠外壳");
  assert.equal(tree.props["data-wb-fold"], "today");
  assert.equal(tree.props.open, true, "always 策略默认展开");
  assert.equal(textOf(byClass(tree, "wbfold-count")[0]), "5");
  assert.equal(textOf(byClass(tree, "rows")[0]), "任务行");
  assert.equal(byClass(tree, "wb-disc-body").length, 1, "基于 disclosure，不另写 details");
});

test("持久化：本地记着的展开态压过默认策略，toogle 时写回", () => {
  const storage = fakeStorage({ "wb-fold:tasks:tomorrow": "1" });
  const original = globalThis.localStorage;
  globalThis.localStorage = storage;
  try {
    const rt = createRt();
    const { SectionFold } = SF.createSectionFold(rt.React);
    const tree = rt.mount(SectionFold, {
      h: hOf(rt), React: rt.React, id: "tomorrow", title: "明天", storageKey: "tasks",
      strategy: "never", children: "内容",
    });
    assert.equal(tree.props.open, true, "记着展开就展开，哪怕策略是 never");

    tree.props.onToggle({ currentTarget: { open: false } });
    assert.equal(storage.getItem("wb-fold:tasks:tomorrow"), "0", "收起后写回 0");
  } finally {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  }
});

test("受控用法：传了 open 就完全交给调用方，不读也不写存储", () => {
  const storage = fakeStorage();
  const original = globalThis.localStorage;
  globalThis.localStorage = storage;
  try {
    const rt = createRt();
    const { SectionFold } = SF.createSectionFold(rt.React);
    const toggles = [];
    const tree = rt.mount(SectionFold, {
      h: hOf(rt), React: rt.React, id: "a", title: "A", storageKey: "s",
      open: false, onToggle: (next, id) => toggles.push([next, id]), children: null,
    });
    assert.equal(tree.props.open, false);
    tree.props.onToggle({ currentTarget: { open: true } });
    assert.deepEqual(toggles, [[true, "a"]]);
    assert.equal(storage.data.size, 0, "受控时不写存储");
  } finally {
    if (original === undefined) delete globalThis.localStorage;
    else globalThis.localStorage = original;
  }
});

test("样式：复用 disclosure 的样式表并追加计数徽标", () => {
  const css = Array.isArray(SF.css) ? SF.css.join("\n") : String(SF.css);
  assert.match(css, /\.wb-disc>summary/, "共享折叠样式必须带上");
  assert.match(css, /\.wbfold-count/);
  assert.doesNotMatch(css, /#[0-9a-fA-F]{3,8}\b/);
});

test("收起态摘要：hint 与计数同处折叠头右侧，不是换行文案", () => {
  // 收起分区要让人不用展开就知道里面有什么：摘要在前、计数徽标在后。
  const rt = createRt();
  const SFb = SF.createSectionFold(rt.React);
  const tree = SFb.SectionFold({
    id: "g1",
    title: "工作",
    count: 3,
    hint: "邮箱、代码仓库 等 3 个",
    strategy: "never",
    react: rt.React,
    children: "body",
  });
  const meta = byClass(tree, "wbfold-meta")[0];
  assert.ok(meta, "折叠头右侧是带布局的容器");
  const hint = byClass(tree, "wbfold-hint")[0];
  assert.equal(textOf(hint), "邮箱、代码仓库 等 3 个", "摘要原样显示");
  assert.equal(textOf(byClass(tree, "wbfold-count")[0]), "3", "计数徽标仍在");
  const plain = SFb.SectionFold({ id: "g2", title: "空", count: 0, strategy: "never", react: rt.React });
  assert.equal(byClass(plain, "wbfold-hint").length, 0, "不传 hint 就不渲染摘要位，不留空占位");
  assert.equal(textOf(byClass(plain, "wbfold-count")[0]), "0");
});
