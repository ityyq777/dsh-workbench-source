// 邮件形态壳自检：宽档三栏、紧凑档与窄档屏式壳，各自是独立组件。
// 形态由宿主变体裁决（views[].display），这里直接挂载命中的那个壳，不塞 props.variant。
// 只验结构接线（哪棵树、面板里放了什么），真实像素与手势在预览页与真宿主里看。
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const root = process.cwd();
const Wide = require(path.join(root, "packages/addons/mail/client/views/messages.cjs"));
const Compact = require(path.join(root, "packages/addons/mail/client/views/shell/compact.cjs"));
const Narrow = require(path.join(root, "packages/addons/mail/client/views/shell/narrow.cjs"));
const common = require(path.join(root, "packages/addons/mail/client/ui/common.cjs"));
const Query = require(path.join(root, "packages/addons/lib/client/query.cjs"));
const ConversationList = require(path.join(root, "packages/addons/mail/client/views/shell/conversation.cjs")).ConversationList;

const items = [1, 2].map((i) => ({ id: "m" + i, uid: i, subject: "S" + i, accountId: "a", mailbox: "INBOX", flags: "", fromName: "Alice", from: "a@test", accountName: "工作邮箱", dateAt: new Date(2026, 9, 20 - i, 9).getTime() }));

/** 造一个最小渲染环境：只够跑一遍壳的渲染分支。壳不知道自己是哪一档，也不量宽度。 */
function harness(props) {
  const h = (type, p, ...kids) => ({ type, props: p || {}, kids: kids.flat(Infinity).filter((x) => x != null) });
  let idx = 0;
  const slots = [];
  const React = {
    useState(v) { const i = idx++; if (!(i in slots)) slots[i] = v; return [slots[i], (x) => { slots[i] = typeof x === "function" ? x(slots[i]) : x; }]; },
    useRef(v) { const i = idx++; return (slots[i] = slots[i] || { current: v }); },
    useEffect() {},
    useLayoutEffect() {},
    useMemo(fn) { return fn(); },
    useCallback(fn) { return fn; },
    useSyncExternalStore(_sub, get) { return get(); },
    Fragment: Symbol(),
  };
  // 每个壳一份 api：会话状态按 api 弱引用，用例之间不串。
  const api = {
    async call(name) {
      if (name === "wb.configCenterGet") return { domain: "mail", items: [], groups: [], values: { "list.pageSize": 20 }, overrides: {} };
      return {};
    },
  };
  const prevQuery = Query.useQuery;
  const prevLoad = common.useLoad;
  // 与共享查询层同形：只有 refetch/invalidate（没有 refresh），刷新链路走它才不会假绿。
  Query.useQuery = () => ({ refetch() {}, invalidate() {}, loading: false, data: { items, hasMore: false, nextCursor: null } });
  common.useLoad = (_R, _api, name) => ({ refresh() {}, data: { items: name === "mail.mailboxList" ? [{ id: "INBOX", name: "INBOX" }] : [{ id: "a", name: "工作邮箱" }] } });
  const render = (shell) => {
    idx = 0;
    return shell(Object.assign({ h, React, api, lang: "zh" }, props));
  };
  const restore = () => { Query.useQuery = prevQuery; common.useLoad = prevLoad; };
  return { h, React, render, restore };
}

const kidsOf = (n) => (Array.isArray(n?.kids) ? n.kids : Array.isArray(n?.props?.children) ? n.props.children : n?.props?.children != null ? [n.props.children] : []);
const walk = (n, out = []) => { if (typeof n === "object" && n) { out.push(n); kidsOf(n).forEach((c) => walk(c, out)); } return out; };
// 按类名 token 精确匹配：wbml-rail 不能把 wbml-rail-card 也算进来。
const byClass = (tree, cls) => walk(tree).filter((n) => String(n.props?.className || "").split(/\s+/).includes(cls));

test("宽档壳：左栏 + 列表两列，行用宽档栅格，不出现屏式顶栏", () => {
  const env = harness({});
  try {
    const tree = env.render(Wide);
    assert.equal(byClass(tree, "wbml-page")[0]?.props?.["data-wb-layout"], "wide");
    assert.equal(byClass(tree, "wbml-shell-wide").length, 1, "宽档挂自己的壳类");
    assert.equal(byClass(tree, "wbml-layout").length, 1);
    assert.equal(byClass(tree, "wbml-rail").length, 1, "宽档左栏常驻");
    assert.equal(byClass(tree, "wbml-rows-wide").length, 1, "宽行由壳类决定，不再靠容器查询");
    assert.equal(byClass(tree, "wbmlc-bar").length, 0, "宽档不该出现屏式顶栏");
    assert.equal(byClass(tree, "wbml-row-slim").length, 0, "宽档不用瘦行");
  } finally {
    env.restore();
  }
});

test("紧凑档壳：屏 + 面板栈，左栏进抽屉，行仍带摘要", () => {
  const env = harness({});
  try {
    const tree = env.render(Compact);
    const screen = byClass(tree, "wbmlc-screen")[0];
    assert.equal(screen.props["data-wb-layout"], "compact");
    assert.equal(byClass(tree, "wbml-shell-compact").length, 1, "紧凑档挂自己的壳类");
    assert.equal(byClass(tree, "wbml-page").length, 0, "屏式壳不套宽档页容器");
    assert.equal(byClass(tree, "wbml-rail").length, 0, "左栏必须收进面板，不能继续挤压列表");
    const bar = byClass(tree, "wbmlc-bar")[0];
    assert.ok(bar, "屏式壳要有顶栏");
    assert.equal(byClass(bar, "wbmlc-chip").length, 0, "顶栏不该再有 chip 横滑带");
    assert.equal(byClass(bar, "wbmlc-search").length, 0, "搜索框不该常驻顶栏，进抽屉");
    assert.equal(byClass(bar, "wbmlc-folder").length, 1, "顶栏左侧只有一个文件夹入口");
    assert.equal(byClass(bar, "wbmlc-icon").length, 2, "顶栏右侧只有搜索与更多两个图标");
    const list = walk(tree).find((n) => n.type === ConversationList);
    assert.ok(list, "紧凑档列表交给会话行");
    assert.equal(list.props.m.items.length, 2, "两封都在");
    assert.equal(list.props.preview, true, "紧凑档还放得下摘要");
    // 未读筛选仍在，只是搬进了「文件夹与筛选」抽屉里。
    byClass(bar, "wbmlc-folder")[0].props.onClick();
    const host = walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function");
    assert.ok(host, "屏式壳的出口必须是共享面板宿主");
    assert.equal(host.props.store.depth(), 1, "点文件夹入口应压入一个面板");
    const top = host.props.store.top();
    assert.equal(top.kind, "bottom");
    assert.equal(top.title, "文件夹与筛选");
    const sheet = top.render({ close() {} });
    assert.match(String(sheet.props.className || ""), /wbmlc-sheet/, "抽屉内容是 sheet 布局");
    assert.equal(byClass(sheet, "wbml-rail").length, 1, "抽屉里就是宽档那套左栏，同一份实现");
    assert.ok(walk(sheet).some((n) => n.props?.label === "未读"), "未读筛选在抽屉里");
  } finally {
    env.restore();
  }
});

test("窄档壳：单列单页，行是头像 + 两行主题的会话行", () => {
  const env = harness({});
  try {
    const tree = env.render(Narrow);
    const screen = byClass(tree, "wbmlc-screen")[0];
    assert.equal(screen.props["data-wb-layout"], "narrow");
    assert.equal(byClass(tree, "wbml-shell-narrow").length, 1, "窄档挂自己的壳类");
    assert.equal(byClass(tree, "wbml-rail").length, 0);
    const list = walk(tree).find((n) => n.type === ConversationList);
    assert.ok(list, "窄档列表交给会话行");
    assert.equal(list.props.m.items.length, 2, "窄档每封邮件一行");
    assert.equal(list.props.preview, false, "摘要回详情页，不塞进行内");
    assert.equal(byClass(tree, "wbml-row-slim").length, 0, "瘦行已并入会话行");
    const bar = byClass(tree, "wbmlc-bar")[0];
    assert.equal(byClass(bar, "wbmlc-folder").length, 1);
    assert.equal(byClass(bar, "wbmlc-icon").length, 2);
    byClass(bar, "wbmlc-folder")[0].props.onClick();
    const host = walk(tree).find((n) => n.props && n.props.store && typeof n.props.store.push === "function");
    assert.ok(host, "窄档同样挂在共享面板栈上");
    assert.equal(host.props.store.top().title, "文件夹与筛选");
  } finally {
    env.restore();
  }
});
