// 站点目录树前端行为：无根行、移动模式纯图标按钮控制拖拽、三种落点参数正确。
// 用 scripts/shared/data-ui-harness.mjs 的迷你 React 就地挂载真实 view 源码，不启动浏览器。
import { loadCjs, createReact } from "../../shared/data-ui-harness.mjs";

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}

const calls = [];
const children = {
  0: [
    { id: "n-work", name: "工作", parent_id: "0" },
    { id: "n-life", name: "生活", parent_id: "0" },
  ],
  "n-work": [{ id: "n-backend", name: "后端", parent_id: "n-work" }],
  "n-life": [],
};

const api = {
  call(action, args) {
    calls.push({ action: action, args: args || {} });
    if (action === "wb.configCenterGet")
      return Promise.resolve({ ok: true, result: { values: { "list.pageSize": 16 }, declared: { items: [] } } });
    if (action === "siteNodes.children") return Promise.resolve({ ok: true, result: children[String(args.id)] || [] });
    if (action === "sites.capabilities") return Promise.resolve({ ok: true, result: { tags: false } });
    if (action === "siteNodes.path") return Promise.resolve({ ok: true, result: [{ id: String(args.id), name: args.id === "n-work" ? "工作" : "生活" }] });
    if (action === "sites.list") return Promise.resolve({ ok: true, result: { items: [], total: 0, pageNumber: 1, pageSize: 20, hasMore: false } });
    if (action === "siteNodes.move") return Promise.resolve({ ok: true, result: { ok: true } });
    return Promise.resolve({ ok: true, result: {} });
  },
  subscribe() {
    return function () {};
  },
};

let registered = null;
const documentStub = {
  getElementById() {
    return null;
  },
  createElement() {
    return {
      setAttribute() {},
      appendChild() {},
      textContent: "",
      style: {},
    };
  },
  head: { appendChild() {} },
  body: { appendChild() {}, removeChild() {} },
  addEventListener() {},
  removeEventListener() {},
};
const windowStub = {
  __WB_HOST__: {
    registerAddon(def) {
      registered = def;
    },
  },
};

const rt = createReact();
loadCjs(
  new URL("../../../packages/addons/sites/client/client.src.cjs", import.meta.url).pathname,
  { react: rt.React },
  {
    window: windowStub,
    document: documentStub,
    __ADDON_VERSION__: "1.0.0-test",
    fetch: undefined,
    setTimeout,
    clearTimeout,
  },
);

assert(registered && Array.isArray(registered.views), "view 注册成功");
const view = registered.views.find(function (v) {
  return v.id === "sites";
});
assert(view && typeof view.component === "function", "找到站点记录视图");

const flush = function () {
  return new Promise(function (r) {
    setTimeout(r, 0);
  });
};

function walk(node, out) {
  if (node === null || node === undefined) return out;
  if (Array.isArray(node)) {
    node.forEach(function (n) {
      walk(n, out);
    });
    return out;
  }
  if (typeof node !== "object") {
    out.push(node);
    return out;
  }
  out.push(node);
  (node.children || []).forEach(function (c) {
    walk(c, out);
  });
  return out;
}

function cls(node) {
  var c = node.props && node.props.className;
  return typeof c === "string" ? c : "";
}

function byClass(tree, prefix) {
  return walk(tree, []).filter(function (n) {
    return cls(n).split(" ")[0] === prefix;
  });
}

function byText(tree, text) {
  return walk(tree, []).filter(function (n) {
    return typeof n === "string" && n === text;
  });
}

function fire(el, name, extra) {
  var fn = el && el.props && el.props[name];
  assert(typeof fn === "function", "元素缺少事件 " + name);
  return fn(Object.assign({ preventDefault() {}, stopPropagation() {} }, extra || {}));
}

const props = { api: api, lang: "zh" };
rt.mount(view.component, props);
for (let i = 0; i < 6; i++) {
  await flush();
  rt.rerender();
}
const tree = rt.tree;

// ① 目录树不再渲染「全部」根行（入口留在面包屑）
assert(byClass(tree, "wbs-caret").every(function (n) { return !cls(n).includes("plain"); }), "树里没有根节点行");
const scoped = byClass(tree, "wbs-tree")[0];
assert(!walk(scoped, []).some(function (n) { return n === "全部站点"; }), "树里没有「全部站点」行");
const crumbsEl = byClass(tree, "wbs-crumbs")[0];
const homeCrumb = byClass(crumbsEl, "wbs-crumb").find(function (n) { return cls(n).includes("home"); });
assert(homeCrumb && homeCrumb.props["aria-label"] === "全部站点", "根入口保留在面包屑（房子图标按钮）");
assert(typeof crumbsEl.props.onWheel === "function", "面包屑可横向滚动查看深路径");
const nodes = byClass(tree, "wbs-node");
assert(nodes.length === 2, "根级两个目录各一行，得到 " + nodes.length);

// ② 移动模式关闭时不可拖、没有放置区
assert(nodes.every(function (n) { return n.props.draggable === false; }), "关闭时节点不可拖");
assert(byClass(tree, "wbs-rootdrop").length === 0, "关闭时没有根级放置区");

// 移动模式复用共享的「纯图标模式按钮」（lib/icon-toggle.cjs）：打开后允许拖拽
function modeToggles(node) {
  return walk(node, []).filter(function (n) {
    return n.type === "button" && n.props && String(n.props.className || "").indexOf("wbctl-icon-toggle") >= 0;
  });
}
const sw = modeToggles(tree);
assert(sw.length === 1, "目录树工具栏只有一个移动模式按钮，得到 " + sw.length);
assert(sw[0].props["aria-pressed"] === "false", "未开启时 aria-pressed=false");
assert(sw[0].props.title && String(sw[0].props.title).indexOf("拖拽") >= 0, "按钮 title 说明移动模式");
fire(sw[0], "onClick");
rt.rerender();
const tree2 = rt.tree;
assert(byClass(tree2, "wbs-node").every(function (n) { return n.props.draggable === true; }), "开启后可拖");
assert(byClass(tree2, "wbs-rootdrop").length === 1, "开启后出现根级放置区");

// ① 折叠目录：拖「生活」到「工作」上=作为子目录（moveType 0）
function findNode(name) {
  return byClass(rt.tree, "wbs-node").find(function (n) {
    return walk(n, []).some(function (x) { return x === name; });
  });
}
let life = findNode("生活");
let work = findNode("工作");
fire(life, "onDragStart", { dataTransfer: {} });
calls.length = 0;
fire(work, "onDrop");
let move = calls.filter(function (c) { return c.action === "siteNodes.move"; });
assert(move.length === 1, "拖到折叠目录发出一次 move");
assert(move[0].args.sourceId === "n-life" && move[0].args.targetId === "n-work" && move[0].args.moveType === 0, "折叠目录落点=子目录: " + JSON.stringify(move[0].args));

// ② 展开「工作」（顺便让「后端」可见），再拖「生活」上去=排到其后（moveType 2）
work = findNode("工作");
fire(byClass(work, "wbs-caret")[0], "onClick", {});
for (let i = 0; i < 3; i++) {
  await flush();
  rt.rerender();
}
assert(findNode("后端"), "展开后能看到子目录");
life = findNode("生活");
work = findNode("工作");
fire(life, "onDragStart", { dataTransfer: {} });
calls.length = 0;
fire(work, "onDrop");
move = calls.filter(function (c) { return c.action === "siteNodes.move"; });
assert(move.length === 1 && move[0].args.moveType === 2, "展开目录落点=同级之后: " + JSON.stringify(move[0] && move[0].args));

// 拖到树空白区：以最后一个根级目录为参照落回根级（moveType 2）
rt.rerender();
let backend = findNode("后端");
assert(backend, "空白区拖拽的源仍在树中");
fire(backend, "onDragStart", { dataTransfer: {} });
calls.length = 0;
fire(byClass(rt.tree, "wbs-rootdrop")[0], "onDrop");
move = calls.filter(function (c) { return c.action === "siteNodes.move"; });
assert(move.length === 1 && move[0].args.targetId === "n-life" && move[0].args.moveType === 2, "空白区落点=根级末尾: " + JSON.stringify(move[0] && move[0].args));

// 关闭移动模式后拖拽不再触发移动
const openingToggle = modeToggles(rt.tree)[0];
assert(openingToggle.props["aria-pressed"] === "true", "开启后 aria-pressed=true");
fire(openingToggle, "onClick");
rt.rerender();
const tree4 = rt.tree;
const anyNode = byClass(tree4, "wbs-node")[0];
assert(anyNode.props.draggable === false, "再次关闭后不可拖");
calls.length = 0;
fire(anyNode, "onDrop");
assert(calls.filter(function (c) { return c.action === "siteNodes.move"; }).length === 0, "关闭时落点不生效");

// ── 布局：顶栏合并、分栏可拖可折叠、分页贴底 ──
assert(byClass(rt.tree, "wbs-head").length === 0, "页面不再有独立页头");
const topbar = byClass(rt.tree, "wbs-topbar")[0];
assert(topbar, "存在顶栏");
assert(byClass(topbar, "wbs-crumbs").length === 1, "顶栏左侧是面包屑");
const actions = byClass(topbar, "wbs-topactions")[0];
assert(actions, "顶栏右侧是操作区");
assert(walk(actions, []).some(function (n) { return n === "新建站点"; }), "新建站点入口在操作区");
const mainCol = byClass(rt.tree, "wbs-main")[0];
const mainKids = mainCol.children || [];
const lastKid = mainKids[mainKids.length - 1];
assert(cls(lastKid) === "wbs-pager", "分页贴在主体最后一个位置");

function splitHandle() {
  return walk(rt.tree, []).find(function (n) {
    return n.props && n.props.role === "separator";
  });
}
const h0 = splitHandle();
assert(h0 && h0.props["aria-valuenow"] === 236, "分栏初始宽度 236");
fire(h0, "onKeyDown", { key: "ArrowRight", preventDefault: function () {} });
rt.rerender();
assert(splitHandle().props["aria-valuenow"] === 252, "键盘可调分栏宽度");

// 选中「工作」后折叠再展开：选中目录仍是「工作」，不因折叠丢状态
const workNode = byClass(rt.tree, "wbs-node").find(function (n) {
  return walk(n, []).some(function (x) { return x === "工作"; });
});
fire(byClass(workNode, "wbs-node-name")[0], "onClick");
for (let i = 0; i < 3; i++) {
  await flush();
  rt.rerender();
}
assert(walk(byClass(rt.tree, "wbs-crumbs")[0], []).some(function (n) { return n === "工作"; }), "选中的目录已在面包屑");

const collapseBtn = byClass(rt.tree, "wbs-tree-top")[0] && walk(byClass(rt.tree, "wbs-tree-top")[0], []).find(function (n) {
  return n.props && n.props.title === "收起目录";
});
assert(collapseBtn, "树顶有收起按钮");
fire(collapseBtn, "onClick");
rt.rerender();
assert(byClass(rt.tree, "wbs-tree").length === 0, "折叠后左树隐藏、表格区铺满");
const showBtn = walk(rt.tree, []).find(function (n) {
  return n.props && n.props.title === "展开目录";
});
assert(showBtn, "折叠后顶栏给出展开入口");
fire(showBtn, "onClick");
rt.rerender();
assert(byClass(rt.tree, "wbs-tree").length === 1, "展开后左树回来");
assert(walk(byClass(rt.tree, "wbs-crumbs")[0], []).some(function (n) { return n === "工作"; }), "折叠不丢选中目录");

// 回归：列表里有记录时才会渲染表格行。拆分后插槽曾写成裸 host.Slot，
// 变量不在作用域就整页抛 ReferenceError，把记录页打崩；这里用全新沙箱首屏就带记录。
const rowApi = {
  call(action, args) {
    if (action === "sites.list")
      return Promise.resolve({
        ok: true,
        result: {
          total: 1,
          pageNumber: 1,
          pageSize: 20,
          hasMore: false,
          items: [
            {
              id: "s-row-1",
              siteName: "示例站点",
              defaultLink: "https://example.com/",
              dirIds: [],
              siteLinks: [],
              dirs: [],
              tags: [],
              createTime: "2026-01-01 00:00:00",
              updateTime: "2026-01-02 00:00:00",
            },
          ],
        },
      });
    return api.call(action, args);
  },
  subscribe() {
    return function () {};
  },
};
const rt2 = createReact();
let registered2 = null;
loadCjs(
  new URL("../../../packages/addons/sites/client/client.src.cjs", import.meta.url).pathname,
  { react: rt2.React },
  {
    window: {
      __WB_HOST__: {
        registerAddon(def) {
          registered2 = def;
        },
      },
    },
    document: documentStub,
    __ADDON_VERSION__: "1.0.0-test",
    fetch: undefined,
    setTimeout,
    clearTimeout,
  },
);
const view2 = registered2.views.find(function (v) { return v.id === "sites"; });
rt2.mount(view2.component, { api: rowApi, lang: "zh" });
for (let i = 0; i < 4; i++) {
  await flush();
  rt2.rerender();
}
const rowNodes = walk(rt2.tree, []);
assert(rowNodes.some(function (n) { return n === "示例站点"; }), "有记录时渲染出站点行");
const actions2 = byClass(rt2.tree, "wbs-actions");
assert(actions2.length === 1, "行的操作区渲染出来");
assert(actions2[0].children.length === 5, "宿主没提供 Slot 时插槽降级为空，不吞掉其它按钮");

// 样式契约：表头 sticky、分页贴底、树内独立滚动、窄屏分栏转纵向、旧页头规则已删
const { createRequire } = await import("node:module");
const stylesText = createRequire(import.meta.url)("../../../packages/addons/sites/client/ui/styles.cjs");
assert(stylesText.includes(".wbs-table th{position:sticky"), "表头在滚动区里吸顶");
assert(stylesText.includes(".wbs-pager{flex:none"), "分页不随内容伸缩");
assert(stylesText.includes(".wbs-tree-scroll{flex:1"), "树内容独立滚动");
assert(!stylesText.includes(".wbs-head{"), "旧页头样式已删除");
assert(stylesText.includes(".wbsplit-main") && stylesText.includes(".wbs-root{") && stylesText.includes("height:100%"), "分栏与定高来自共享分栏样式与满高约定");
assert(stylesText.includes(".wbs-tagstrip{display:flex"), "标签列单行横向滚动");
assert(!/wbs-tone-/.test(stylesText) && stylesText.includes(".wbs-chip{") && stylesText.includes("var(--wbs-line)"), "标签统一跟随主题 token，不另建色板");
// 形态由宿主按 views[].display 的变体裁决（见 docs/AGENTS规范/UI/08-窄屏与移动端.md 窄屏红线第 6 条），
// 样式里不再有把两栏压成一栏的规则：窄档根本不渲染 .wbsplit。
assert(!stylesText.includes(".wbsplit{flex-direction:column}"), "分栏不再靠样式压平，形态交给变体");

console.log("SITES TREE UI PASS", { nodes: nodes.length, moveCalls: 3 });
