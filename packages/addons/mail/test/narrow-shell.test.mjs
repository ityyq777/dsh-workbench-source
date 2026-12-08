// 注册壳的形态接线自检：走真 client.src.cjs → registerAddon → 视图组件这条路，
// 证明「一个尺寸段一个独立壳」这条链是通的。
//
// 为什么单独写一条：scripts/test-mail-compact.mjs 直接调用某个壳文件并自己塞 props.variant，
// 绕过了注册壳，抓不到「声明写错/漏声明/两档指同一个组件」这类问题。这里用假宿主录下
// registerAddon 的入参，断言 messages/compose 真的声明了 mid/compact/narrow 三档、每档组件
// 互不相同、宽档靠缺省回落；再用真组件逐档渲染，看结构是不是真的分了壳。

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

const D = require(path.join(root, 'packages/addons/lib/display-variants.cjs'));
const Session = require(path.join(root, 'packages/addons/mail/client/views/shell/session.cjs'));
const Query = require(path.join(root, 'packages/addons/lib/client/query.cjs'));
const common = require(path.join(root, 'packages/addons/mail/client/ui/common.cjs'));
const lockGate = require(path.join(root, 'packages/addons/mail/client/ui/lock-gate.cjs'));
// 面板栈是壳自己建在会话状态里的，渲染树里看不到 store；这里录下 createStore 的返回值，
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

/** 每个用例一份新 api：会话状态按 api 弱引用，用例之间不会串。 */
function makeApi() {
  return {
    async call(name) {
      if (name === 'wb.configCenterGet') return { domain: 'mail', items: [], groups: [], values: { 'list.pageSize': 20 }, overrides: {} };
      return {};
    },
  };
}

// 真注册：入口文件在 require 时读 window.__WB_HOST__ 并调用 registerAddon。
require(path.join(root, 'packages/addons/mail/client/client.src.cjs'));

const kidsOf = (n) => {
  const own = n && n.children;
  const c = own && own.length ? own : n && n.props && n.props.children;
  return c == null ? [] : Array.isArray(c) ? c : [c];
};
const walk = (n, out = []) => {
  if (n && typeof n === 'object') { out.push(n); kidsOf(n).flat(9).forEach((c) => walk(c, out)); }
  return out;
};
const cls = (n) => String((n.props && n.props.className) || '').split(/\s+/).filter(Boolean);
const byClass = (tree, name) => walk(tree).filter((n) => cls(n).includes(name));
const textOf = (n) => {
  if (n == null) return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(textOf).join('');
  return kidsOf(n).map(textOf).join('');
};
const ariaOf = (n) => (n && n.props && n.props['aria-label']) || '';

const viewOf = (id) => addon.views.find((v) => v.id === id);

/** 按宿主裁决结果挂载：variant 为 default 时用宽档入口，其余取对应变体的壳组件。 */
function render(viewId, variantId, props) {
  const view = viewOf(viewId);
  const comp = !variantId || variantId === 'default'
    ? view.component
    : view.display.find((d) => d.id === variantId).component;
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  const base = { api: makeApi(), lang: 'zh', viewParams: {} };
  if (variantId && variantId !== 'default') base.variant = variantId;
  return rt.mount(comp, Object.assign(base, props));
}

test('注册壳声明四档阶梯：三档各一个独立壳，宽档不声明靠缺省回落', () => {
  const ladder = { mid: 899, compact: 759, narrow: 519 };
  for (const id of ['messages', 'compose']) {
    const view = viewOf(id);
    assert.ok(view, id + ' 视图要注册');
    assert.ok(Array.isArray(view.display), id + ' 换树的视图必须声明 display 变体');
    assert.deepEqual(view.display.map((v) => v.id), ['mid', 'compact', 'narrow'],
      id + ' 从宽到窄声明：同分时 resolveVariant 取靠后一条');
    const comps = [view.component].concat(view.display.map((v) => v.component));
    assert.equal(new Set(comps).size, 4, id + ' 四档必须是四个互不相同的组件');
    for (const variant of view.display) {
      assert.equal(variant.when.maxWidth, ladder[variant.id], variant.id + ' 的阈值只在这里出现一次');
      assert.deepEqual(Object.keys(variant.when), ['maxWidth'], '变体只按宽度分档，不掺指针/方向');
    }
  }
});

test('设备矩阵裁决：390/500/320 落窄档，673 落紧凑档，844/834 落中档，≥900 落宽档', () => {
  const expect = { 320: 'narrow', 390: 'narrow', 500: 'narrow', 673: 'compact', 759: 'compact',
    760: 'mid', 834: 'mid', 844: 'mid', 899: 'mid', 900: 'default', 1112: 'default', 1280: 'default' };
  for (const id of ['messages', 'compose']) {
    const view = viewOf(id);
    for (const width of Object.keys(expect).map(Number)) {
      const hit = D.resolveVariant(view, { width, height: 800, pointer: 'coarse' });
      assert.equal(hit.id, expect[width], id + ' 在 ' + width + 'px 应落到 ' + expect[width]);
    }
  }
});

test('宽档（缺省）真渲染三栏：左栏 + 列表 + 详情，行是宽档栅格', () => {
  const tree = render('messages', 'default');
  const page = byClass(tree, 'wbml-page')[0];
  assert.ok(page, '没有命中变体时按宽档渲染，不能默认猜窄档');
  assert.equal(page.props['data-wb-layout'], 'wide');
  assert.ok(cls(page).includes('wbml-shell-wide'), '宽档壳挂自己的壳类');
  assert.equal(byClass(tree, 'wbml-layout').length, 1, '宽档是一层栅格');
  assert.equal(byClass(tree, 'wbml-rail').length, 1);
  assert.equal(byClass(tree, 'wbmlc-screen').length, 0);
  assert.equal(byClass(tree, 'wbml-rows-wide').length, 1, '宽档列表用宽行类，而不是容器查询');
  assert.equal(byClass(tree, 'wbml-list-row').length, 2);
  assert.equal(byClass(tree, 'wbml-row-slim').length, 0, '宽档不用瘦行');
  assert.equal(byClass(tree, 'wbml-snippet').length, 2, '宽档行里带摘要');
});

test('中档真渲染两栏：左栏 + 主列；选中后详情顶替主列且没有「展开阅读」', () => {
  const api = makeApi();
  const list = render('messages', 'mid', { api });
  const page = byClass(list, 'wbml-page')[0];
  assert.equal(page.props['data-wb-layout'], 'mid');
  assert.ok(cls(page).includes('wbml-shell-mid'));
  assert.equal(byClass(list, 'wbml-layout-mid').length, 1, '中档壳自己的栅格类');
  assert.equal(byClass(list, 'wbml-listpane').length, 1);
  assert.equal(byClass(list, 'wbml-detail-solo').length, 0, '没选中邮件时主列是列表');
  // 选中一封：详情整列接管，列表让位。
  Session.sessionFor(api).actions.open(items[0]);
  const reading = rt.rerender();
  assert.equal(byClass(reading, 'wbml-detail-solo').length, 1, '中档详情占满主列');
  assert.equal(byClass(reading, 'wbml-listpane').length, 0, '同一时间主列只放一件事');
  assert.equal(byClass(reading, 'wbml-shell-wide').length, 0, '中档不借用宽档壳');
  assert.equal(byClass(reading, 'wbml-expand').length, 0, '中档没有第三栏，不摆「展开阅读」按钮');
});

test('紧凑档真渲染屏式壳：没有左栏与页容器，行仍带摘要', () => {
  const tree = render('messages', 'compact');
  const screen = byClass(tree, 'wbmlc-screen')[0];
  assert.ok(screen, '紧凑档用屏 + 面板栈');
  assert.equal(screen.props['data-wb-layout'], 'compact');
  assert.ok(cls(byClass(tree, 'wbml-shell-compact')[0]).includes('wbml-shell'), '屏式壳挂自己的壳类');
  assert.equal(byClass(tree, 'wbml-page').length, 0, '屏式壳不再套宽档页容器');
  assert.equal(byClass(tree, 'wbml-rail').length, 0, '左栏收进抽屉，主平面没有它');
  assert.equal(byClass(tree, 'wbml-list-row').length, 2);
  assert.equal(byClass(tree, 'wbml-rows-wide').length, 0, '屏式壳不用宽行');
  assert.equal(byClass(tree, 'wbml-snippet').length, 2, '紧凑档还放得下摘要');
});

test('窄档真渲染极简屏：瘦行一封一行，顶栏只有一个入口两个图标', () => {
  const tree = render('messages', 'narrow');
  const screen = byClass(tree, 'wbmlc-screen')[0];
  assert.equal(screen.props['data-wb-layout'], 'narrow');
  assert.equal(byClass(tree, 'wbml-shell-narrow').length, 1, '窄档壳类挂在整屏上');
  assert.equal(byClass(tree, 'wbml-rail').length, 0);
  assert.equal(byClass(tree, 'wbml-page').length, 0);
  const bars = byClass(tree, 'wbmlc-bar');
  assert.equal(bars.length, 1, '窄档顶栏只有一行');
  assert.equal(byClass(bars[0], 'wbmlc-chip').length, 0, '顶栏不该有 chip 横滑带');
  assert.deepEqual(walk(bars[0]).map(ariaOf).filter(Boolean), ['文件夹与筛选', '搜索邮件', '更多操作'],
    '顶栏只保留一个入口和两个图标按钮');
  const rows = byClass(tree, 'wbml-row-slim');
  assert.equal(rows.length, 2, '窄档每封邮件占一行');
  for (const row of rows) {
    assert.equal(byClass(row, 'wbml-snippet').length, 0, '摘要不塞回行内');
    assert.equal(byClass(row, 'wbml-attachment').length, 0, '附件也不塞回行内');
    assert.equal(kidsOf(row).filter((k) => k && typeof k === 'object').length, 4,
      '一行只有状态图标、发件人、主题、时间四个元素');
  }
});

test('换档只换壳：同一个 api 下会话状态、选中邮件与面板栈都留着', () => {
  const api = makeApi();
  const st = Session.sessionFor(api);
  render('messages', 'compact', { api });
  st.actions.open(items[1]);
  st.listScroll = 240;
  st.tokens = ['cursor-a'];
  const before = rt.rerender();
  assert.equal(byClass(before, 'wbmlc-screen')[0].props['data-wb-layout'], 'compact');
  // 同一份 api 换到窄档壳：读到的是同一个 store，选中与位置不需要重新拿。
  rt.hooks.length = 0;
  rt.idx = 0;
  rt.effects.length = 0;
  const narrowTree = rt.mount(viewOf('messages').display.find((d) => d.id === 'narrow').component,
    { api, lang: 'zh', variant: 'narrow', viewParams: {} });
  assert.equal(Session.sessionFor(api), st, '换壳复用同一个会话 store');
  assert.equal(st.selId, items[1].id, '换档不丢选中邮件');
  assert.equal(st.listScroll, 240, '换档不丢滚动位置');
  assert.deepEqual(st.tokens, ['cursor-a'], '换档不回到第一页');
  const screen = byClass(narrowTree, 'wbmlc-screen')[0];
  assert.equal(screen.props['data-wb-layout'], 'narrow', '换档后渲染的是窄档自己的屏');
  assert.ok(cls(screen).includes('is-detail'), '选中邮件还在，直接接着看详情屏');
  assert.equal(byClass(narrowTree, 'wbml-list-pane').length, 0);
});

test('窄档点文件夹入口把「文件夹与筛选」推进面板栈，搜索框也在抽屉里', () => {
  const tree = render('messages', 'narrow');
  const entry = walk(tree).find((n) => ariaOf(n) === '文件夹与筛选');
  assert.ok(entry, '顶栏要有文件夹入口');
  const store = lastStore;
  assert.ok(store, '屏式壳必须挂共享面板栈');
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

test('窄档从「⋯」进入选择模式：顶栏换成选择条，批量动作进抽屉', () => {
  const tree = render('messages', 'narrow');
  const more = walk(tree).find((n) => ariaOf(n) === '更多操作');
  assert.ok(more, '顶栏右侧要有「⋯」');
  const store = lastStore;
  more.props.onClick();
  const menu = store.top().render({ close() {}, store });
  const pick = walk(menu).find((n) => n && n.props && typeof n.props.onClick === 'function' && textOf(n).trim() === '选择邮件');
  assert.ok(pick, '「⋯」抽屉里要有选择邮件入口，否则手机上进不了多选');
  pick.props.onClick();
  const next = rt.rerender();
  const bar = byClass(next, 'is-selecting')[0];
  assert.ok(bar, '选择模式要把顶栏换成选择条');
  assert.match(textOf(bar), /已选/, '选择条要显示已选封数');
  assert.equal(byClass(next, 'wbmlc-bulkbar').length, 0, '批量动作不能再做成顶栏横滑条');
  assert.doesNotMatch(textOf(bar), /移入废纸篓|标为已读/, '批量动作不该挤在主平面顶栏');
  const barMore = walk(bar).find((n) => ariaOf(n) === '批量操作');
  assert.ok(barMore, '选择模式顶栏右侧要有「⋯」承接批量动作');
  barMore.props.onClick();
  const bulkPanel = store.top();
  assert.equal(bulkPanel.kind, 'bottom');
  assert.match(textOf(bulkPanel.render({ close() {}, store })), /移入废纸篓|标为已读/, '批量动作要在抽屉里够得着');
  assert.ok(byClass(next, 'wbmlc-foot').length >= 1, '屏底仍然只承载分页这类单一动作');
});

test('有面板栈就把写信推成整屏面板，没有就退回内联编辑器', () => {
  const ReplyTools = require(path.join(root, 'packages/addons/mail/client/ui/reply-tools.cjs'));
  const store = PS.createStore();
  const originalLoad = common.useLoad;
  // 回复草稿要按发件账户邮箱算主题与收件人，账户列表里必须有 email 字段。
  common.useLoad = () => ({ refresh() {}, data: { items: [{ id: 'a', name: '工作邮箱', email: 'me@test' }] } });
  const message = Object.assign({}, items[0], { from: 'a@test', to: 'me@test', replyTo: '' });
  try {
    rt.hooks.length = 0;
    rt.idx = 0;
    rt.effects.length = 0;
    const tree = rt.mount(ReplyTools, {
      h: rt.React.createElement, React: rt.React, api: makeApi(), lang: 'zh',
      message, body: '', bodyReady: true, panels: store,
    });
    const reply = walk(tree).find((n) => n && n.type === 'button' && /回复/.test(textOf(n)));
    assert.ok(reply, '回复按钮要能渲染出来');
    reply.props.onClick();
    assert.equal(store.depth(), 1, '屏式壳要把写信推成一层面板，而不是在正文下方铺开');
    const panel = store.top();
    assert.equal(panel.kind, 'full');
    assert.equal(panel.title, '回复');
    rt.hooks.length = 0;
    rt.idx = 0;
    rt.effects.length = 0;
    const footEl = panel.footer({ close() {} });
    const foot = rt.mount(footEl.type, footEl.props);
    assert.match(textOf(foot), /发送/, '主操作要进面板 footer');
    assert.match(textOf(foot), /保存草稿/, '草稿保存也要在 footer 里够得着');
    // 宽档/中档不传面板栈：同一份工具退回内联编辑器，不推面板，功能不消失。
    const wideStore = PS.createStore();
    rt.hooks.length = 0;
    rt.idx = 0;
    rt.effects.length = 0;
    const wideTree = rt.mount(ReplyTools, {
      h: rt.React.createElement, React: rt.React, api: makeApi(), lang: 'zh',
      message, body: '', bodyReady: true, panels: null,
    });
    const wideReply = walk(wideTree).find((n) => n && n.type === 'button' && /回复/.test(textOf(n)));
    wideReply.props.onClick();
    assert.equal(wideStore.depth(), 0);
    assert.equal(store.depth(), 1, '没有面板栈就不推面板');
    assert.match(textOf(rt.rerender()), /收起草稿/, '宽档退回内联编辑器');
  } finally {
    common.useLoad = originalLoad;
  }
});

test('写信四档各自成壳：宽档两栏、中档整页单列、紧凑去掉页内标题、窄档一屏一件事', () => {
  // 写信模型会读账户邮箱（compose-model 的 initial 取 from 地址），这里换成带 email 的桩。
  const prev = common.useLoad;
  common.useLoad = (_R, _a, name) => ({
    refresh() {},
    data: { items: name === 'mail.accountList' ? [{ id: 'a', name: '工作邮箱', email: 'a@test' }] : [] },
  });
  try {
    const wide = render('compose', 'default');
    assert.equal(byClass(wide, 'wbml-shell-compose-wide').length, 1, '宽档挂宽档壳类');
    assert.equal(byClass(wide, 'wbml-compose-layout').length, 1, '宽档是「编辑器 + 投递记录」两栏');
    assert.equal(byClass(wide, 'wbmlc-screen').length, 0, '宽档不套屏式壳');

    const mid = render('compose', 'mid');
    assert.equal(byClass(mid, 'wbml-shell-compose-mid').length, 1);
    assert.equal(byClass(mid, 'wbml-compose-layout').length, 0, '中档不再分左右栏');
    assert.equal(byClass(mid, 'wbml-compose-stack').length, 1, '投递记录整块落到编辑器下方');
    assert.ok(walk(mid).some((n) => n.type === 'h2'), '中档还留页内大标题');

    const compact = render('compose', 'compact');
    assert.equal(byClass(compact, 'wbml-shell-compose-compact').length, 1);
    assert.equal(byClass(compact, 'wbml-compose-stack').length, 1);
    assert.ok(!walk(compact).some((n) => n.type === 'h2'), '宿主顶栏已有标题，紧凑档不再重复一行');
    assert.equal(byClass(compact, 'wbmlc-screen').length, 0, '紧凑档仍是整页，不是屏式壳');

    const narrow = render('compose', 'narrow');
    assert.equal(byClass(narrow, 'wbml-shell-compose-narrow').length, 1);
    assert.equal(byClass(narrow, 'wbmlc-screen').length, 1, '窄档是一屏一件事');
    assert.equal(byClass(narrow, 'wbmlc-bar').length, 1, '窄档有屏式顶栏');
    assert.equal(byClass(narrow, 'wbmlc-foot').length, 1, '发送与保存草稿在屏底');
    assert.equal(byClass(narrow, 'wbmlc-foot-actions').length, 1);
  } finally {
    common.useLoad = prev;
  }
});
