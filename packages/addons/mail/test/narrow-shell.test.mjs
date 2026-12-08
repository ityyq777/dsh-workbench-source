// 注册壳的窄档接线自检：走真 client.src.cjs → registerAddon → 视图组件这条路，
// 证明「形态由宿主裁决、组件只读 variant」这条链是通的。
//
// 为什么单独写一条：scripts/test-mail-compact.mjs 直接调用 views/messages.cjs 并自己塞
// props.variant，绕过了注册壳，抓不到「声明写错/漏声明」这类问题。这里用假宿主录下
// registerAddon 的入参，断言 messages/compose 真的声明了 compact 变体且变体与主组件是
// 同一个入口，再用真组件渲染一次：variant 为 compact 出现 wbmlc-screen 屏，variant 缺省
// 仍是 wbml-page 两列宽档。

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { createRequire } from 'node:module';
import { createReact } from '../../../../scripts/shared/react-shim.mjs';

const require = createRequire(import.meta.url);
const root = process.cwd();

// 迷你 React 垫片替掉真 react：注册壳内部的 h 来自 require("react")，只有换成垫片，
// 渲染才能在 node 里跑完并回到元素树。
const rt = createReact();
const reactPath = require.resolve('react', { paths: [path.join(root, 'packages/addons/mail/client')] });
require.cache[reactPath] = { id: reactPath, filename: reactPath, loaded: true, exports: rt.React, children: [], paths: [] };

// 假宿主：录下 addon 声明，Slot 给一个空组件（视图只在详情页的插槽落点里用到它）。
let addon = null;
globalThis.__ADDON_VERSION__ = '0.0.0-test';
globalThis.window = {
  __WB_HOST__: { registerAddon: (def) => { addon = def; }, Slot: () => null },
  // 写信编辑器会在 pagehide 时冲刷草稿；单测里没有真事件源，给一对空实现即可。
  addEventListener() {}, removeEventListener() {},
};

const Query = require(path.join(root, 'packages/addons/lib/client/query.cjs'));
const common = require(path.join(root, 'packages/addons/mail/client/ui/common.cjs'));
const lockGate = require(path.join(root, 'packages/addons/mail/client/ui/lock-gate.cjs'));
// 面板栈是视图在 useRef 里自建的，渲染树里看不到 store；这里录下 createStore 的返回值，
// 断言「点入口后栈深 +1」才有得看。
const PS = require(path.join(root, 'packages/addons/lib/panel-host.cjs'));
const realCreateStore = PS.createStore;
let lastStore = null;
PS.createStore = () => (lastStore = realCreateStore());

const items = [1, 2].map((i) => ({
  id: 'm' + i, uid: i, subject: 'S' + i, accountId: 'a', mailbox: 'INBOX', flags: '',
  fromName: 'Alice', from: 'a@test', accountName: '工作邮箱', dateAt: new Date(2026, 9, 20 - i, 9).getTime(),
}));
Query.useQuery = () => ({ refresh() {}, loading: false, data: { items, hasMore: false, nextCursor: null } });
common.useLoad = (_React, _api, name) => ({
  refresh() {},
  data: { items: name === 'mail.mailboxList' ? [{ id: 'INBOX', name: 'INBOX' }] : [{ id: 'a', name: '工作邮箱' }] },
});
// 钉住门禁：锁定时视图根本不挂载，这里只验接线，按「未锁定」放行。
lockGate.lock.use = () => ({ ready: true, locked: false, initialized: true, error: '', refresh() {} });

const api = {
  async call(name) {
    if (name === 'wb.configCenterGet') return { domain: 'mail', items: [], groups: [], values: { 'list.pageSize': 20 }, overrides: {} };
    return {};
  },
};

// 真注册：入口文件在 require 时读 window.__WB_HOST__ 并调用 registerAddon。
require(path.join(root, 'packages/addons/mail/client/client.src.cjs'));
const messagesView = addon.views.find((v) => v.id === 'messages').component;

const kidsOf = (n) => {
  const own = n && n.children;
  const c = own && own.length ? own : n && n.props && n.props.children;
  return c == null ? [] : Array.isArray(c) ? c : [c];
};
const walk = (n, out = []) => {
  if (n && typeof n === 'object') { out.push(n); kidsOf(n).flat(9).forEach((c) => walk(c, out)); }
  return out;
};
const byClass = (tree, cls) =>
  walk(tree).filter((n) => String((n.props && n.props.className) || '').split(/\s+/).includes(cls));

/** 每次渲染前清空 hook 槽位，两次渲染互不串状态。形态只由宿主下发的 variant 决定。 */
function render(props) {
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  return rt.mount(messagesView, Object.assign({ api, lang: 'zh', viewParams: {} }, props));
}

test('注册壳声明形态变体：messages/compose 的 compact 变体与主组件指向同一个入口', () => {
  for (const id of ['messages', 'compose']) {
    const view = addon.views.find((v) => v.id === id);
    assert.ok(view, id + ' 视图要注册');
    assert.ok(Array.isArray(view.display), id + ' 换树的视图必须声明 display 变体');
    assert.equal(view.display.length, 1, id + ' 只声明一条 compact 变体');
    const variant = view.display[0];
    assert.equal(variant.id, 'compact');
    assert.deepEqual(variant.when, { maxWidth: 899 }, '阈值与样式侧 [data-wb-lt900] 同档');
    assert.equal(variant.component, view.component,
      '变体必须指向同一个入口组件：指向窄档壳会拿不到状态模型而白屏');
  }
});

test('variant 为 compact 时渲染窄档屏，而不是宽档三栏', () => {
  const tree = render({ variant: 'compact', display: { pointer: 'fine', width: 1280, height: 800 } });
  const screen = byClass(tree, 'wbmlc-screen')[0];
  assert.ok(screen, '宿主裁决出 compact 就必须渲染 wbmlc-screen，不能再看 display 宽度判回宽档');
  assert.equal(screen.props['data-wb-layout'], 'compact');
  assert.equal(byClass(tree, 'wbml-rail').length, 0, '窄档没有左栏：文件夹要收进面板');
  assert.equal(byClass(tree, 'wbml-page').length, 0, '窄档不该同时渲染宽档页容器');
});

test('variant 缺省时仍是宽档：左栏 + 列表两列都在，窄档不是无条件生效', () => {
  const tree = render({ display: { pointer: 'coarse', width: 390, height: 844 } });
  const page = byClass(tree, 'wbml-page')[0];
  assert.ok(page, '没有变体时按宽档渲染，不能默认猜窄档');
  assert.equal(page.props['data-wb-layout'], 'wide');
  assert.equal(byClass(tree, 'wbml-layout').length, 1, '宽档仍是两列栅格（左栏 + 列表）');
  assert.equal(byClass(tree, 'wbml-rail').length, 1);
  assert.equal(byClass(tree, 'wbmlc-screen').length, 0);
});

const textOf = (n) => {
  if (n == null) return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(textOf).join('');
  return kidsOf(n).map(textOf).join('');
};

const ariaOf = (n) => (n && n.props && n.props['aria-label']) || '';

test('窄档顶栏只有一行：文件夹入口、搜索与「⋯」并排，不再有 chip 或常驻输入框', () => {
  const tree = render({ variant: 'compact' });
  const bars = byClass(tree, 'wbmlc-bar');
  assert.equal(bars.length, 1, '窄档顶栏只有一个行容器，不允许折成两行');
  const bar = bars[0];
  assert.equal(byClass(bar, 'wbmlc-chip').length, 0, '顶栏不该再有 chip 横滑带');
  assert.equal(byClass(bar, 'wbmlc-search').length, 0, '搜索不再常驻顶栏，要进抽屉');
  assert.equal(byClass(bar, 'wbmlc-folder').length, 1, '顶栏左侧要有唯一的文件夹入口');
  assert.deepEqual(walk(bar).map(ariaOf).filter(Boolean), ['文件夹与筛选', '搜索邮件', '更多操作'],
    '顶栏只保留一个入口和两个图标按钮');
  // 行也只剩一行：发件人、主题、时间、状态图标，摘要与附件名回详情页去。
  const rows = byClass(tree, 'wbml-row-slim');
  assert.equal(rows.length, 2, '窄档每封邮件占一行');
  for (const row of rows) {
    assert.equal(byClass(row, 'wbml-snippet').length, 0, '摘要不塞回行内');
    assert.equal(byClass(row, 'wbml-attachment').length, 0, '附件也不塞回行内');
    assert.equal(kidsOf(row).filter((k) => k && typeof k === 'object').length, 4,
      '一行只有状态图标、发件人、主题、时间四个元素');
  }
});

test('窄档点文件夹入口把「文件夹与筛选」推进面板栈，搜索框也在抽屉里', () => {
  const tree = render({ variant: 'compact' });
  const entry = walk(tree).find((n) => ariaOf(n) === '文件夹与筛选');
  assert.ok(entry, '顶栏要有文件夹入口');
  const store = lastStore;
  assert.ok(store, '窄档必须挂共享面板栈');
  const before = store.depth();
  entry.props.onClick();
  assert.equal(store.depth(), before + 1, '点入口要把抽屉压进面板栈，不是就地展开');
  const panel = store.top();
  assert.equal(panel.kind, 'bottom');
  assert.equal(panel.title, '文件夹与筛选');
  const drawer = panel.render({ close() {}, store, panel });
  assert.ok(String(drawer.props.className).includes('wbmlc-sheet'), '抽屉内容是 sheet 布局');
  assert.equal(byClass(drawer, 'wbml-rail').length, 1, '抽屉里是左栏那份唯一实现');
  const input = walk(drawer).find((n) => n && n.props && n.props.type === 'search');
  assert.ok(input, '搜索要收进抽屉，而不是占着主平面');
});

test('窄档从「⋯」进入选择模式：顶栏一行是退出与已选，批量动作进抽屉而不是横滑条', () => {
  const tree = render({ variant: 'compact' });
  const more = walk(tree).find((n) => ariaOf(n) === '更多操作');
  assert.ok(more, '顶栏右侧要有「⋯」');
  const store = lastStore;
  more.props.onClick();
  assert.equal(byClass(tree, 'wbmlc-screen')[0].props['data-wb-layout'], 'compact');
  const menu = store.top().render({ close() {}, store });
  const pick = walk(menu).find((n) => n && n.props && typeof n.props.onClick === 'function' && textOf(n).trim() === '选择邮件');
  assert.ok(pick, '「⋯」抽屉里要有选择邮件入口，否则手机上进不了多选');
  pick.props.onClick();
  const next = rt.rerender();
  const bar = byClass(next, 'is-selecting')[0];
  assert.ok(bar, '选择模式要把顶栏换成选择条');
  assert.match(textOf(bar), /已选/, '选择条要显示已选封数');
  assert.equal(byClass(next, 'wbmlc-bulkbar').length, 0, '批量动作不能再做成顶栏横滑条');
  assert.equal(byClass(bar, 'wbmlc-chip').length, 0);
  assert.doesNotMatch(textOf(bar), /移入废纸篓|标为已读/, '批量动作不该挤在主平面顶栏');
  const barMore = walk(bar).find((n) => ariaOf(n) === '批量操作');
  assert.ok(barMore, '选择模式顶栏右侧要有「⋯」承接批量动作');
  barMore.props.onClick();
  const bulkPanel = store.top();
  assert.equal(bulkPanel.kind, 'bottom');
  assert.match(textOf(bulkPanel.render({ close() {}, store })), /移入废纸篓|标为已读/,
    '批量动作要在抽屉里够得着');
  assert.ok(byClass(next, 'wbmlc-foot').length >= 1, '屏底仍然只承载分页这类单一动作');
});

test('窄档点「回复」把写信推成整屏面板，发送与保存草稿在 footer', () => {
  const ReplyTools = require(path.join(root, 'packages/addons/mail/client/ui/reply-tools.cjs'));
  const store = PS.createStore();
  const originalLoad = common.useLoad;
  // 回复草稿要按发件账户邮箱算主题与收件人，账户列表里必须有 email 字段。
  common.useLoad = () => ({ refresh() {}, data: { items: [{ id: 'a', name: '工作邮箱', email: 'me@test' }] } });
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  const tree = rt.mount(ReplyTools, {
    h: rt.React.createElement, React: rt.React, api, lang: 'zh',
    message: Object.assign({}, items[0], { from: 'a@test', to: 'me@test', replyTo: '' }),
    body: '', bodyReady: true, panels: store, variant: 'compact',
  });
  try {
  const reply = walk(tree).find((n) => n && n.type === 'button' && /回复/.test(textOf(n)));
  assert.ok(reply, '回复按钮要能渲染出来');
  reply.props.onClick();
  assert.equal(store.depth(), 1, '窄档要把写信推成一层面板，而不是在正文下方铺开');
  const panel = store.top();
  assert.equal(panel.kind, 'full');
  assert.equal(panel.title, '回复');
  const footEl = panel.footer({ close() {} });
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  const foot = rt.mount(footEl.type, footEl.props);
  assert.match(textOf(foot), /发送/, '主操作要进面板 footer');
  assert.match(textOf(foot), /保存草稿/, '草稿保存也要在 footer 里够得着');
  // 宽档（variant 缺省）同一份工具退回内联编辑器：不推面板，功能不消失。
  const wideStore = PS.createStore();
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  const wideTree = rt.mount(ReplyTools, {
    h: rt.React.createElement, React: rt.React, api, lang: 'zh',
    message: Object.assign({}, items[0], { from: 'a@test', to: 'me@test', replyTo: '' }),
    body: '', bodyReady: true, panels: wideStore,
  });
  const wideReply = walk(wideTree).find((n) => n && n.type === 'button' && /回复/.test(textOf(n)));
  wideReply.props.onClick();
  assert.equal(wideStore.depth(), 0, '宽档不推整屏面板，留在正文下方');
  assert.match(textOf(rt.rerender()), /收起草稿/, '宽档退回内联编辑器');
  } finally {
    common.useLoad = originalLoad;
  }
});
