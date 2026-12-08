// 邮件窄档自检：宽档仍是三栏，窄档换成「一屏一件事」的屏 + 面板栈。
// 形态由宿主变体裁决（views[].display），这里只给组件塞 props.variant，不再假装自己量宽度。
// 这里只验结构接线（哪棵树、面板里放了什么），真实像素与手势在预览页与真宿主里看。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const Messages = require(path.join(root, "packages/addons/mail/client/views/messages.cjs"));
const common = require(path.join(root, "packages/addons/mail/client/ui/common.cjs"));
const Query = require(path.join(root, "packages/addons/lib/client/query.cjs"));

const items = [1, 2].map((i) => ({ id: "m" + i, uid: i, subject: "S" + i, accountId: "a", mailbox: "INBOX", flags: "", fromName: "Alice", from: "a@test", accountName: "工作邮箱", dateAt: new Date(2026, 9, 20 - i, 9).getTime() }));

/** 造一个最小渲染环境：只够跑一遍 Inbox 的渲染分支。形态只由宿主下发的 variant 决定。 */
function harness(props) {
  const h = (type, props, ...kids) => ({ type, props: props || {}, kids: kids.flat(Infinity).filter((x) => x != null) });
  let idx = 0;
  const slots = [];
  const React = {
    useState(v) { const i = idx++; if (!(i in slots)) slots[i] = v; return [slots[i], (x) => { slots[i] = typeof x === "function" ? x(slots[i]) : x; }]; },
    useRef(v) { const i = idx++; return (slots[i] = slots[i] || { current: v }); },
    useEffect() {},
    Fragment: Symbol(),
  };
  const api = {
    async call(name) {
      if (name === "wb.configCenterGet") return { domain: "mail", items: [], groups: [], values: { "list.pageSize": 20 }, overrides: {} };
      return {};
    },
  };
  const prevQuery = Query.useQuery;
  const prevLoad = common.useLoad;
  Query.useQuery = () => ({ refresh() {}, loading: false, data: { items, hasMore: false, nextCursor: null } });
  common.useLoad = (_R, _api, name) => ({ refresh() {}, data: { items: name === "mail.mailboxList" ? [{ id: "INBOX", name: "INBOX" }] : [{ id: "a", name: "工作邮箱" }] } });
  const render = () => {
    idx = 0;
    const outer = Messages(Object.assign({ h, React, api, lang: "zh" }, props));
    return outer.type({ ...outer.props, accountId: ["", () => {}] });
  };
  const restore = () => { Query.useQuery = prevQuery; common.useLoad = prevLoad; };
  return { h, React, render, restore };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };
// 按类名 token 精确匹配：wbml-rail 不能把 wbml-rail-card 也算进来。
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));

test("形态由宿主变体裁决：variant=compact 走窄档，缺省走宽档，与 display 无关", () => {
  // 窄档不是组件自己按 display.width 判出来的：宿主 resolveVariant 命中 views[].display
  // 里的 compact 后把 variant 透传下来，组件只认这个字段。
  const narrow = harness({ variant: "compact", display: { pointer: "fine", width: 1280, height: 800 } });
  try {
    const tree = narrow.render();
    assert.equal(byClass(tree, "wbmlc-screen")[0]?.props?.["data-wb-layout"], "compact",
      "宿主裁决出 compact 后，组件不该再按 display 宽度判回宽档");
    assert.equal(byClass(tree, "wbml-page").length, 0, "窄档不渲染宽档页容器");
  } finally {
    narrow.restore();
  }

  const wide = harness({});
  try {
    const tree = wide.render();
    assert.equal(byClass(tree, "wbml-page")[0]?.props?.["data-wb-layout"], "wide",
      "variant 缺省时按宽档渲染，不能默认按窄档猜");
    assert.equal(byClass(tree, "wbmlc-screen").length, 0, "宽档不该出现窄档屏");
    assert.equal(byClass(tree, "wbml-layout").length, 1, "宽档仍是左栏 + 列表两列");
    assert.equal(byClass(tree, "wbml-rail").length, 1, "宽档左栏常驻");
  } finally {
    wide.restore();
  }
});

test("宽档仍是三栏：左栏 + 列表 + 详情容器都在", () => {
  const env = harness({});
  try {
    const tree = env.render();
    assert.equal(byClass(tree, "wbml-page")[0].props["data-wb-layout"], "wide");
    assert.equal(byClass(tree, "wbml-rail").length, 1);
    assert.equal(byClass(tree, "wbmlc-bar").length, 0, "宽档不该出现窄档顶栏");
  } finally {
    env.restore();
  }
});

test("窄档列表屏：顶栏只有一行，左栏与筛选都收进抽屉", () => {
  const env = harness({ variant: "compact" });
  try {
    const tree = env.render();
    const screen = byClass(tree, "wbmlc-screen")[0];
    assert.equal(screen.props["data-wb-layout"], "compact");
    assert.equal(byClass(tree, "wbml-rail").length, 0, "左栏必须收进面板，不能继续挤压列表");
    const bar = byClass(tree, "wbmlc-bar")[0];
    assert.ok(bar, "窄档要有顶栏");
    // 顶栏一行三件：文件夹入口 + 搜索 + 更多。不再有 chip 横滑带，也不再有常驻输入框。
    assert.equal(byClass(bar, "wbmlc-chip").length, 0, "顶栏不该再有 chip 横滑带");
    assert.equal(byClass(bar, "wbmlc-search").length, 0, "搜索框不该常驻顶栏，进抽屉");
    assert.equal(byClass(bar, "wbmlc-folder").length, 1, "顶栏左侧只有一个文件夹入口");
    assert.equal(byClass(bar, "wbmlc-icon").length, 2, "顶栏右侧只有搜索与更多两个图标");
    // 未读筛选仍在，只是搬进了「文件夹与筛选」抽屉里。
    const store = tree.props.store;
    assert.ok(store && typeof store.push === "function", "窄档出口是共享面板宿主");
    byClass(bar, "wbmlc-folder")[0].props.onClick();
    const top = store.top();
    assert.equal(top.title, "文件夹与筛选");
    const sheet = top.render({ close() {} });
    assert.ok(walk(sheet).some((n) => n.props?.label === "未读"), "未读筛选在抽屉里");
  } finally {
    env.restore();
  }
});

test("窄档文件夹入口把左栏推进面板栈，而不是另写一套筛选器", () => {
  const env = harness({ variant: "compact" });
  try {
    const tree = env.render();
    const entry = byClass(tree, "wbmlc-folder")[0];
    assert.ok(entry && entry.props.onClick, "顶栏左侧要是可点的文件夹入口");
    entry.props.onClick();
    const host = walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function");
    assert.ok(host, "窄档出口必须是共享面板宿主");
    assert.equal(host.props.store.depth(), 1, "点文件夹入口应压入一个面板");
    const top = host.props.store.top();
    assert.equal(top.kind, "bottom");
    assert.equal(top.title, "文件夹与筛选");
    // 面板内容就是宽档那套左栏，同一份实现。
    const node = top.render({ close() {} });
    assert.ok(String(node.props.className || "").includes("wbmlc-sheet"));
    assert.equal(byClass(node, "wbml-rail").length, 1);
  } finally {
    env.restore();
  }
});
