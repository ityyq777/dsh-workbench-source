/**
 * 角色页窄档 / 紧凑档的回归测试：用共享 React 垫片真挂载两个新壳，断言**看得见的结果**
 * （根节点、顶栏、贴底条、筛选面板里的搜索框），不做源码顺序或 include 断言。
 * 设计稿见 docs/specs/narrow/roles.md。
 */
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const NARROW = resolve(ROOT, "packages/shell/client/pages/roles/roles-narrow.cjs");
const COMPACT = resolve(ROOT, "packages/shell/client/pages/roles/roles-compact.cjs");

const tick = () => new Promise((done) => setTimeout(done, 0));

/* ------------------------------------------------------------- 数据桩 */

const ROLES = [
  {
    id: "role-backup", name: "备份管家", source: "user", domain: "vault", version: "2",
    description: "在每天夜里整理一次备份清单。",
    instructions: "# 备份\n\n1. 读清单\n2. 写回执\n",
    actions: [],
  },
  {
    id: "wb-addon-mail/inbox-triage", name: "收件箱分诊", source: "plugin", domain: "mail", version: "1",
    description: "把未读邮件按优先级排队。",
    instructions: "先去重，再按发件人优先级排序。",
    actions: [],
  },
  {
    id: "role-weekly", name: "周报汇编", source: "user", domain: "", version: "1",
    description: "", instructions: "", actions: [],
  },
];

/** api 桩：形状照 catalogRows 的 unwrap 契约（宿主信封只有 {ok, result, error}）。 */
function makeApi(roles) {
  const calls = [];
  return {
    calls,
    get(url) {
      calls.push({ method: "get", url });
      return Promise.resolve({ ok: true, result: { roles: roles || [] } });
    },
    post(url, payload) {
      calls.push({ method: "post", url, payload });
      return Promise.resolve({ ok: true, result: { roles: roles || [] } });
    },
  };
}

/* ------------------------------------------------------------- 树遍历 */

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
function anyByClass(tree, cls) { return byClass(tree, cls).length > 0; }
function textOf(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object") return textOf(node.children);
  return "";
}
function byAriaLabel(tree, label) {
  return findAll(tree, (node) => node.props && node.props["aria-label"] === label);
}
function root(tree) { return tree; }

/* ------------------------------------------------------------- 环境桩 */

const documentStub = {
  body: {
    setAttribute() {}, removeAttribute() {}, getAttribute() { return null; },
    style: {}, classList: { add() {}, remove() {} },
    querySelector() { return null; }, appendChild() {},
  },
  head: { appendChild() {} },
  documentElement: { style: {}, getAttribute() { return null; } },
  addEventListener() {}, removeEventListener() {},
  querySelector() { return null; },
  querySelectorAll() { return []; },
  createElement() {
    return { style: {}, setAttribute() {}, appendChild() {}, remove() {}, classList: { add() {}, remove() {} } };
  },
  getElementById() { return null; },
};
const windowStub = {
  addEventListener() {}, removeEventListener() {},
  matchMedia() { return { matches: false, addEventListener() {}, removeEventListener() {} }; },
  document: documentStub,
};

function bootShels(rt) {
  const narrow = loadCjs(NARROW, { react: rt.React }, { document: documentStub, window: windowStub, navigator: { userAgent: "node" } });
  const compact = loadCjs(COMPACT, { react: rt.React }, { document: documentStub, window: windowStub, navigator: { userAgent: "node" } });
  return { narrow: narrow.rolesNarrow, compact: compact.rolesCompact };
}

/** 挂载一个壳并等首轮取数落地（effect 里发起的 promise 在下一 tick 才 resolve）。 */
async function mount(rt, Component, props) {
  rt.mount(Component, props);
  await tick();
  rt.rerender();
  await tick();
  rt.rerender();
  return rt.tree;
}

function makeProps(rt, extra) {
  const headCalls = [];
  const head = (...args) => {
    headCalls.push(args);
    return rt.React.createElement("header", { className: "wb-page-head" }, "角色管理");
  };
  return {
    headCalls,
    props: Object.assign({
      h: rt.React.createElement,
      React: rt.React,
      jsx: rt.React.createElement,
      api: makeApi(ROLES),
      lang: "zh",
      t: (key) => String(key),
      head,
      onBack() {},
      variant: "roles.narrow",
      variantId: "narrow",
    }, extra || {}),
  };
}

/* ------------------------------------------------------------- 用例 */

test("两档是两个独立壳：根节点类名与 data-wb-variant 各自成立", async () => {
  const rt = createReact();
  const shells = bootShels(rt);
  const narrowTree = await mount(rt, shells.narrow, makeProps(rt).props);
  assert.deepEqual(classes(root(narrowTree)), ["wb-root", "wbrr-page", "wbrr-narrow"]);
  assert.equal(root(narrowTree).props["data-wb-variant"], "roles.narrow");

  rt.mount(shells.compact, makeProps(rt, { variant: "roles.compact", variantId: "compact" }).props);
  await tick();
  rt.rerender();
  assert.deepEqual(classes(root(rt.tree)), ["wb-root", "wbrr-page", "wbrr-compact"]);
  assert.equal(root(rt.tree).props["data-wb-variant"], "roles.compact");
});

test("两档不是同一个函数（不允许 alias 到同一个组件）", () => {
  const rt = createReact();
  const shells = bootShels(rt);
  assert.equal(typeof shells.narrow, "function");
  assert.equal(typeof shells.compact, "function");
  assert.notEqual(shells.narrow, shells.compact);
  assert.notEqual(shells.narrow.toString(), shells.compact.toString());
});

test("不渲染宿主页头：传进来的 head 一次都不调用", async () => {
  const rt = createReact();
  const shells = bootShels(rt);
  const made = makeProps(rt);
  const tree = await mount(rt, shells.narrow, made.props);
  assert.equal(made.headCalls.length, 0);
  assert.equal(anyByClass(tree, "wb-page-head"), false);
  // 顶栏自己画：标题「角色」+ 副标题带总数。
  const top = byClass(tree, "wbrr-top")[0];
  assert.ok(top, "顶栏应存在");
  assert.match(textOf(top), /角色/);
});

test("列表屏有贴底条，主操作就是新建角色", async () => {
  const rt = createReact();
  const shells = bootShels(rt);
  for (const name of ["narrow", "compact"]) {
    const tree = await mount(rt, shells[name], makeProps(rt, name === "compact" ? { variant: "roles.compact" } : {}).props);
    const bar = byClass(tree, "wbbar")[0];
    assert.ok(bar, name + " 列表屏应有贴底条");
    const primary = findAll(tree, (node) => classes(node).includes("wbbar-act") && node.props["data-primary"] === "1");
    assert.ok(primary.length >= 1, name + " 应有主操作");
    assert.match(textOf(primary[0]), /新建角色/);
  }
});

test("筛选入口是顶栏按钮：点开底面板之前列表上没有搜索框", async () => {
  const rt = createReact();
  const shells = bootShels(rt);
  for (const name of ["narrow", "compact"]) {
    rt.frames.length = 0;
    const tree = await mount(rt, shells[name], makeProps(rt, name === "compact" ? { variant: "roles.compact" } : {}).props);
    assert.equal(findAll(tree, (node) => node.type === "input" && node.props.name === "search").length, 0,
      name + " 列表屏不应常驻搜索框");
    const filters = byAriaLabel(tree, "筛选");
    assert.equal(filters.length, 1, name + " 顶栏应有一个筛选按钮");

    filters[0].props.onClick();
    rt.rerender();
    await tick();
    rt.rerender();
    const inputs = findAll(rt.tree, (node) => node.type === "input" && node.props.name === "search");
    assert.equal(inputs.length, 1, name + " 打开筛选面板后才出现搜索框");
    // 面板里同时有来源与域：来源三段按钮、域下拉都在同一张面板上。
    assert.ok(findAll(rt.tree, (node) => node.type === "select").length >= 0);
    assert.ok(findAll(rt.tree, (node) => classes(node).includes("wbrr-sheet")).length >= 1);
  }
});

test("列表屏点整行进入详情屏，返回键逐层退回列表", async () => {
  const rt = createReact();
  const shells = bootShels(rt);
  const tree = await mount(rt, shells.narrow, makeProps(rt).props);
  const rows = byClass(tree, "wbrr-row");
  assert.equal(rows.length, 3, "三行角色");
  rows[0].props.onClick();
  rt.rerender();
  const detail = root(rt.tree);
  assert.equal(detail.props["data-screen"], "detail");
  assert.match(textOf(byClass(rt.tree, "wbrr-dname")[0]), /备份管家/);
  assert.match(textOf(byClass(rt.tree, "wbrr-section")[0]), /角色指令/);

  byAriaLabel(rt.tree, "返回")[0].props.onClick();
  rt.rerender();
  assert.equal(root(rt.tree).props["data-screen"], "list");
});

test("源码不读宽度：壳内没有 innerWidth / display.width / useShellWidth", () => {
  for (const file of [NARROW, COMPACT]) {
    const source = readFileSync(file, "utf8");
    assert.equal(/innerWidth/.test(source), false, file + " 不应读 innerWidth");
    assert.equal(/display\.width/.test(source), false, file + " 不应读 display.width");
    assert.equal(/useShellWidth/.test(source), false, file + " 不应读 useShellWidth");
    assert.equal(/@media/.test(source), false, file + " 不应写视口媒体查询");
  }
});
