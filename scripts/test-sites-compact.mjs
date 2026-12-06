// 站点窄档自检：宽档仍是「左树 + 表格」，窄档把目录收进面板栈、表格换成卡片。
// 只验结构接线（哪棵树、面板里放了什么），真实像素在预览页与真宿主里看。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const { loadCjs } = await import("./data-ui-harness.mjs");

const sites = [
  {
    id: "s1",
    siteName: "示例站",
    defaultLink: "https://example.com",
    description: "演示用站点",
    createTime: "2026-01-02",
    updateTime: "2026-03-04",
    tags: [{ id: "t1", name: "工具" }],
    siteLinks: [{ link: "https://example.com", description: "首页", isDefault: true }],
    dirs: [],
  },
  {
    id: "s2",
    siteName: "无标签站",
    defaultLink: "",
    createTime: "2026-02-02",
    updateTime: "2026-02-02",
    tags: [],
    siteLinks: [],
    dirs: [{ id: "d1", path: [{ name: "根" }, { name: "子" }] }],
  },
];

/** 最小渲染环境：够跑一遍 SitesViewBody 的渲染分支。 */
function harness(display) {
  const h = (type, props, ...kids) => ({ type, props: props || {}, kids: kids.flat(Infinity).filter((x) => x != null) });
  let idx = 0;
  const slots = [];
  let effects = [];
  const React = {
    useState(v) { const i = idx++; if (!(i in slots)) slots[i] = v; return [slots[i], (x) => { slots[i] = typeof x === "function" ? x(slots[i]) : x; }]; },
    useRef(v) { const i = idx++; if (!(i in slots)) slots[i] = { current: v }; return slots[i]; },
    useEffect(fn) { effects.push(fn); },
    useMemo(fn) { return fn(); },
    Fragment: Symbol("Fragment"),
    createElement: h,
  };
  // 模块内部的 require("react") 必须换成这份假 React，否则 hook 会打到真实 dispatcher（null）。
  const widgets = loadCjs(path.join(root, "packages/addons/sites/client/views/sites-body.cjs"), { react: React });
  const SitesViewBody = widgets.SitesViewBody;
  const api = {
    subscribe() { return function () {}; },
    call(name) {
      if (name === "sites.list") return Promise.resolve({ ok: true, result: { records: sites, total: 2 } });
      if (name === "siteNodes.children") return Promise.resolve({ ok: true, result: [] });
      if (name === "siteNodes.path") return Promise.resolve({ ok: true, result: [] });
      return Promise.resolve({ ok: true, result: null });
    },
  };
  // 一轮渲染 = 渲染 + 跑副作用 + 等异步数据回来，最多三轮。
  const render = () => { idx = 0; effects = []; return SitesViewBody({ h, React, api, display, lang: "zh", cfg: {} }); };
  const paint = async () => {
    let tree = render();
    for (let round = 0; round < 4; round += 1) {
      const list = effects.slice();
      effects = [];
      list.forEach((fn) => { fn(); });
      await new Promise((r) => setTimeout(r, 0));
      tree = render();
    }
    return tree;
  };
  return { render, paint };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };
// 按类名 token 精确匹配：wbs-card 不能把 wbs-cards 也算进来。
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));
const textOf = (n) => (typeof n === "string" || typeof n === "number" ? String(n) : kidsOf(n).map(textOf).join(""));

test("宽档保持左树 + 表格，不出现卡片与目录 sheet", async () => {
  const env = harness({ pointer: "fine", width: 1280, height: 800 });
  const tree = await env.paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "wide");
  // 分栏是组件，左右两栏在 props 里，要进 props 才看得到。
  const split = walk(tree).find((n) => n.props && n.props.left && n.props.right);
  assert.ok(split, "宽档应由共享分栏壳承载左右两栏");
  assert.equal(byClass(split.props.left, "wbs-tree").length, 1, "左栏是目录树");
  assert.equal(byClass(split.props.right, "wbs-table").length, 1, "右栏是表格");
  assert.equal(byClass(split.props.right, "wbs-cards").length, 0, "宽档不渲染卡片列表");
});

test("窄档：目录入口在顶栏，表格换成卡片，六列表格不再出现", async () => {
  const env = harness({ pointer: "coarse", width: 390, height: 844 });
  const tree = await env.paint();
  assert.equal(byClass(tree, "wbs-root")[0].props["data-wb-layout"], "compact");
  assert.equal(byClass(tree, "wbs-table").length, 0, "窄档不能再出横向滚动的大表");
  const cards = byClass(tree, "wbs-card");
  assert.equal(cards.length, 2, "每条站点一张卡片");
  assert.ok(textOf(cards[0]).includes("示例站"));
  assert.ok(textOf(cards[0]).includes("工具"), "标签保留在卡片上");
  assert.ok(textOf(cards[0]).includes("1 个链接"), "卡片给出链接/目录数量，代替被裁掉的列");
  const dirBtn = byClass(tree, "wbs-topactions").flatMap((n) => walk(n)).find((n) => n.type === "button" && textOf(n).includes("目录"));
  assert.ok(dirBtn, "顶栏要有目录入口");
});

test("目录入口把左树推进面板栈，而不是另写一套树", async () => {
  const env = harness({ pointer: "coarse", width: 390, height: 844 });
  const tree = await env.paint();
  const dirBtn = byClass(tree, "wbs-topactions").flatMap((n) => walk(n)).find((n) => n.type === "button" && textOf(n).includes("目录"));
  dirBtn.props.onClick();
  const host = walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function");
  assert.ok(host, "窄档出口必须是共享面板宿主");
  assert.equal(host.props.store.depth(), 1);
  const top = host.props.store.top();
  assert.equal(top.kind, "bottom");
  const node = top.render({ close() {} });
  assert.equal(byClass(node, "wbs-tree-sheet").length, 1);
});

test("展开链接表在窄档塞进卡片里，而不是另开一屏", async () => {
  const env = harness({ pointer: "coarse", width: 390, height: 844 });
  const tree = await env.paint();
  const linkBtn = byClass(tree, "wbs-card").flatMap((n) => walk(n)).find((n) => n.type === "button" && n.props?.["aria-label"] === "链接");
  assert.ok(linkBtn, "卡片上要有链接入口");
  linkBtn.props.onClick();
  const again = await env.paint();
  const detail = byClass(again, "wbs-card-detail");
  assert.equal(detail.length, 1);
  const subtable = byClass(again, "wbs-subtable");
  assert.equal(subtable.length, 1, "展开内容是同一份链接表");
});
