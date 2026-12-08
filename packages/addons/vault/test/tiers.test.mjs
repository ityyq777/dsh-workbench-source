/**
 * 四档形态回归：一个尺寸段一个独立壳，各档渲染出真正不同的结构。
 *
 * 断言只看真渲染出来的 DOM 事实（文本 + class），不读源码字符串：
 * 1) 每档的骨架（表格 / 两栏 / 卡片行 / 单列列表）确实不同；
 * 2) 同一个 api 句柄连续挂四档只发一次列表请求——状态在壳之上，换档不重发请求。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createContext, runInContext } from "node:vm";
import { createReact } from "../../../../scripts/data-ui-harness.mjs";

const root = process.cwd();
const CLIENT = resolve(root, "packages/addons/vault/client");
const VIEWS = resolve(CLIENT, "views");

/**
 * 一个视图的四个壳要跑在同一个沙箱里：宿主打包后它们共享 `ui/store.cjs`、
 * 各页 state.cjs 的模块级状态（面板栈、请求台账），换档才能真的不重发请求。
 * 这里用一份 cache 顺序加载多个入口，等价于同一份 bundle。
 */
function loadShared(entries, deps, globals = {}) {
  const sandbox = createContext(Object.assign({
    console, Promise, Set, Map, WeakMap, JSON, Object, Array, String, Number, Boolean,
    Error, RegExp, Date, Math, Symbol, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }, globals));
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} };
    cache.set(file, mod);
    const stubRequire = (name) => {
      if (Object.prototype.hasOwnProperty.call(deps, name)) return deps[name];
      if (name.startsWith(".")) return load(resolve(dirname(file), name));
      if (name.startsWith("lucide-react/")) return { default: function Icon() { return null; } };
      throw new Error("Unexpected runtime dependency: " + name);
    };
    runInContext("(function (module, exports, require) {" + readFileSync(file, "utf8") + "\n})", sandbox)(
      mod,
      mod.exports,
      stubRequire,
    );
    return mod.exports;
  }
  return entries.map(load);
}

const SHELLS = {
  secrets: {
    wide: resolve(VIEWS, "secrets.cjs"),
    mid: resolve(VIEWS, "secrets/mid.cjs"),
    compact: resolve(VIEWS, "secrets/compact.cjs"),
    narrow: resolve(VIEWS, "secrets/narrow.cjs"),
  },
  sets: {
    wide: resolve(VIEWS, "sets.cjs"),
    mid: resolve(VIEWS, "sets/mid.cjs"),
    compact: resolve(VIEWS, "sets/compact.cjs"),
    narrow: resolve(VIEWS, "sets/narrow.cjs"),
  },
  groups: {
    wide: resolve(VIEWS, "groups.cjs"),
    mid: resolve(VIEWS, "groups/mid.cjs"),
    compact: resolve(VIEWS, "groups/compact.cjs"),
    narrow: resolve(VIEWS, "groups/narrow.cjs"),
  },
  status: {
    wide: resolve(VIEWS, "status.cjs"),
    narrow: resolve(VIEWS, "status/narrow.cjs"),
  },
};

function text(node) {
  if (Array.isArray(node)) return node.map(text).join("");
  if (node === null || node === undefined || typeof node !== "object") return String(node ?? "");
  if (typeof node.type === "function") return "";
  return text(node.children);
}

function classes(node, out = []) {
  if (Array.isArray(node)) { node.forEach((n) => classes(n, out)); return out; }
  if (node === null || node === undefined || typeof node !== "object") return out;
  if (typeof node.type === "function") return out;
  if (typeof node.props?.className === "string") out.push(...node.props.className.split(/\s+/).filter(Boolean));
  return classes(node.children, out);
}

function attrs(node, out = []) {
  if (Array.isArray(node)) { node.forEach((n) => attrs(n, out)); return out; }
  if (node === null || node === undefined || typeof node !== "object") return out;
  if (typeof node.type === "function") return out;
  if (node.props) out.push(node.props);
  return attrs(node.children, out);
}

const labelOf = (props) => props["aria-label"] || props.title || "";
const hasLabel = (tree, label) => attrs(tree).some((p) => labelOf(p).includes(label));

/** 桩 api：全部视图共用一份，用来证明换档不重发列表请求。 */
function stubApi() {
  const rows = [
    { id: "s1", name: "p1", kind: "password", updatedAt: Date.now(), lastUsedAt: Date.now(), meta: '{"note":"note-1"}' },
    { id: "s2", name: "p2", kind: "token", updatedAt: Date.now(), lastUsedAt: 0, meta: "{}" },
  ];
  const items = [
    { id: "set-1", name: "集合一", description: "描述一", secretCount: 2, groupCount: 1 },
    { id: "set-2", name: "集合二", description: "描述二", secretCount: 0, groupCount: 0 },
  ];
  const groups = [
    { id: "grp-1", name: "组一", description: "组描述一", setIds: ["set-1"] },
    { id: "grp-2", name: "组二", description: "", setIds: [] },
  ];
  const calls = [];
  const api = {
    calls,
    call(name) {
      calls.push(name);
      if (name === "vault.status") {
        return Promise.resolve({ locked: false, initialized: true, secretCount: rows.length, groupCount: groups.length, legacy: null });
      }
      if (name === "vault.secretList") return Promise.resolve({ items: rows });
      if (name === "vault.setList") return Promise.resolve({ items: items });
      if (name === "vault.groupList") return Promise.resolve({ items: groups });
      if (name === "vault.setGet") return Promise.resolve({ id: "set-1", name: "集合一", secrets: rows.slice(0, 1), groups: [] });
      // 明文取用仍然要走 vault.secretReveal：拆壳不该改变取明文的通道。
      if (name === "vault.secretReveal") return Promise.resolve({ secret: "hunter2" });
      return Promise.resolve({});
    },
  };
  return api;
}

const tick = () => new Promise((r) => setTimeout(r, 10));

async function mount(rt, View, tier, api) {
  const props = { api, lang: "zh", h: rt.React.createElement, React: rt.React, variant: tier };
  let tree = rt.mount(View, props);
  // 迷你 React 不自动重渲染：反复 render，等 Promise 回填后的状态稳定。
  for (let i = 0; i < 8; i += 1) {
    if (api.calls.length === 0) break;
    await tick();
    tree = rt.mount(View, props);
  }
  return tree;
}

/** 同一视图的四个壳装进同一个沙箱：store 与 state 模块级状态共享，等价于宿主的一份 bundle。 */
function loadShells(shellMap) {
  const rt = createReact();
  const names = Object.keys(shellMap);
  const mods = loadShared(names.map((n) => shellMap[n]), { react: rt.React });
  const Views = {};
  names.forEach((n, i) => { Views[n] = mods[i]; });
  return { rt, Views };
}

test("凭据页四档：宽档五列表格、中档三列、卡片档一条一行", async () => {
  const api = stubApi();
  const k = loadShells(SHELLS.secrets);

  const wide = await mount(k.rt, k.Views.wide, "wide", api);
  assert.ok(classes(wide).includes("wbv-table"), "宽档用表格");
  assert.match(text(wide), /最近使用/, "宽档保留最近使用列");
  assert.ok(classes(wide).includes("wbv-c-kind"), "宽档保留类型列");
  assert.equal(classes(wide).includes("wbv-cards"), false, "宽档不渲染卡片列表");

  const mid = await mount(k.rt, k.Views.mid, "mid", api);
  assert.ok(classes(mid).includes("wbv-table"), "中档仍是表格");
  assert.equal(text(mid).includes("最近使用"), false, "中档去掉最近使用列");
  assert.equal(classes(mid).includes("wbv-c-kind"), false, "中档去掉类型列");

  const compact = await mount(k.rt, k.Views.compact, "compact", api);
  assert.equal(classes(compact).includes("wbv-table"), false, "卡片档不渲染表格");
  assert.ok(classes(compact).includes("wbv-cards"), "卡片档用卡片列表");
  assert.equal(classes(compact).filter((c) => c === "wbv-card-row").length, 2, "两条凭据两行卡片");
  assert.ok(hasLabel(compact, "搜索与筛选"), "卡片档把搜索与筛选收进页头入口");

  const narrow = await mount(k.rt, k.Views.narrow, "narrow", api);
  assert.equal(classes(narrow).includes("wbv-table"), false, "窄档不渲染表格");
  assert.equal(classes(narrow).filter((c) => c === "wbv-card-row").length, 2, "窄档同样一条一行");
  assert.ok(hasLabel(narrow, "搜索与筛选"), "窄档保留搜索入口");
  assert.equal(text(narrow).includes("条凭据"), false, "窄档页头不铺计数");

  // 四个壳是同一个 api 上的四次挂载：列表只请求一次，说明状态活在壳之上。
  assert.equal(api.calls.filter((n) => n === "vault.secretList").length, 1, "换档不重发列表请求");
});

test("凭据集页四档：宽档两栏、中档单列列表、卡片档两种详略", async () => {
  const api = stubApi();
  const k = loadShells(SHELLS.sets);

  const wide = await mount(k.rt, k.Views.wide, "wide", api);
  assert.ok(classes(wide).includes("wbv-split"), "宽档左右分栏");
  assert.ok(classes(wide).includes("wbv-list"), "左栏是列表");

  const mid = await mount(k.rt, k.Views.mid, "mid", api);
  assert.equal(classes(mid).includes("wbv-split"), false, "中档单列");
  assert.ok(classes(mid).includes("wbv-item"), "中档条目是一行一条");

  const compact = await mount(k.rt, k.Views.compact, "compact", api);
  assert.equal(classes(compact).includes("wbv-split"), false, "卡片档单列");
  assert.ok(classes(compact).includes("wbv-cards"), "卡片档用卡片列表");
  assert.match(text(compact), /个凭据集/, "卡片档页头保留计数");

  const narrow = await mount(k.rt, k.Views.narrow, "narrow", api);
  assert.ok(classes(narrow).includes("wbv-cards"), "窄档也是卡片");
  assert.equal(text(narrow).includes("个凭据集"), false, "窄档页头不铺计数");
  assert.equal(api.calls.filter((n) => n === "vault.setList").length, 1, "换档不重发列表请求");
});

test("凭据集组页四档：宽档两栏、中档单列、卡片档整行卡片", async () => {
  const api = stubApi();
  const k = loadShells(SHELLS.groups);

  const wide = await mount(k.rt, k.Views.wide, "wide", api);
  assert.ok(classes(wide).includes("wbv-split"), "宽档左右分栏");
  assert.ok(classes(wide).includes("wbv-detail"), "宽档右栏就地显示详情");

  const mid = await mount(k.rt, k.Views.mid, "mid", api);
  assert.equal(classes(mid).includes("wbv-split"), false, "中档单列");
  assert.ok(classes(mid).includes("wbv-item"), "中档条目是一行一条");

  const compact = await mount(k.rt, k.Views.compact, "compact", api);
  assert.ok(classes(compact).includes("wbv-cards"), "卡片档用卡片列表");

  const narrow = await mount(k.rt, k.Views.narrow, "narrow", api);
  assert.ok(classes(narrow).includes("wbv-cards"), "窄档也是卡片");
  assert.equal(text(narrow).includes("个凭据集组"), false, "窄档页头不铺计数");
  assert.equal(api.calls.filter((n) => n === "vault.groupList").length, 1, "换档不重发列表请求");
});

test("状态页两档：窄档统计 2×2、指纹说明折叠，宽档铺开", async () => {
  const api = stubApi();
  const k = loadShells(SHELLS.status);

  const wide = await mount(k.rt, k.Views.wide, "wide", api);
  assert.ok(classes(wide).includes("wbv-stats"), "宽档有统计卡");
  assert.equal(classes(wide).includes("wbv-stats-half"), false, "宽档统计不平铺两列");
  assert.match(text(wide), /明文只在本机解锁后可见/, "宽档页头有说明行");

  const narrow = await mount(k.rt, k.Views.narrow, "narrow", api);
  assert.ok(classes(narrow).includes("wbv-stats-half"), "窄档统计固定 2×2");
  assert.equal(text(narrow).includes("明文只在本机解锁后可见"), false, "窄档页头不留说明行");
});

// 中档没有右栏：点条目必须压一层面板，否则 760–899px 选中后看不到详情。
// 单独一套沙箱与 api：面板栈是模块级的，同一 api 上压栈会漏给后面的用例。
for (const [name, view, want] of [
  ["凭据集", "sets", "集合一"],
  ["凭据集组", "groups", "组一"],
]) {
  test(`中档点条目：${name}详情压进面板栈`, async () => {
    const api = stubApi();
    const k = loadShells(SHELLS[view]);
    const props = { api, lang: "zh", h: k.rt.React.createElement, React: k.rt.React, variant: "mid" };
    let tree = k.rt.mount(k.Views.mid, props);
    for (let i = 0; i < 4; i += 1) {
      await tick();
      tree = k.rt.mount(k.Views.mid, props);
    }
    const first = attrs(tree).find(
      (p) => String(p.className || "").indexOf("wbv-item") === 0 && typeof p.onClick === "function",
    );
    assert.ok(first, "中档条目可点");
    first.onClick();
    tree = k.rt.mount(k.Views.mid, props);
    for (let i = 0; i < 4; i += 1) {
      await tick();
      tree = k.rt.mount(k.Views.mid, props);
    }
    assert.ok(classes(tree).includes("wbpanel"), "详情压在面板栈上");
    assert.match(text(tree), new RegExp(want), "面板里是选中项的名字");

    // 凭据集详情里的「查看明文」换了壳也得走同一条面板栈（30 秒倒计时与清空剪贴板都在）。
    if (view === "sets") {
      const eye = attrs(tree).find((p) => p["aria-label"] === "查看明文" && typeof p.onClick === "function");
      assert.ok(eye, "详情里有「查看明文」入口");
      eye.onClick();
      tree = k.rt.mount(k.Views.mid, props);
      for (let i = 0; i < 4; i += 1) {
        await tick();
        tree = k.rt.mount(k.Views.mid, props);
      }
      assert.match(text(tree), /凭据明文/, "明文压进共享面板栈");
      assert.match(text(tree), /hunter2/, "面板里是取到的明文");
      assert.match(text(tree), /清空剪贴板/, "安全footer 未削弱");
      // 关闭即清空明文，也顺手收掉倒计时（否则测试进程会被 reveal 的定时器拖住）。
      const close = attrs(tree).find(
        (p) =>
          typeof p.onClick === "function" &&
          /关闭/.test(String(Array.isArray(p.children) ? p.children.join("") : p.children)),
      );
      assert.ok(close, "弹层有「关闭」");
      close.onClick();
      tree = k.rt.mount(k.Views.mid, props);
      assert.doesNotMatch(text(tree), /hunter2/, "关闭后明文从树里消失");
    }
  });
}
