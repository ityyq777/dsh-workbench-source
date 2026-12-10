/**
 * 共享「屏与面板栈」形态件：语义与样式红线的一次性核对。
 *
 * 这些件是全仓窄屏交互的地基（12 个插件都要接），所以三条底线必须由测试守住：
 * ①栈语义（后进先出、幂等关闭、关闭回调只跑一次）不能被各插件各自理解；
 * ②纯函数阈值（拖动关闭、滚轮映射、动作收窄）有确定边界，改了就红；
 * ③样式只能取主题 token，不许出现写死色值（AGENTS.md 界面红线第三条）。
 */
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { createReact, loadCjs } from '../../shared/data-ui-harness.mjs';

const ROOT = new URL('../../..', import.meta.url).pathname;
const LIB = join(ROOT, 'packages/addons/lib');

const PS = loadCjs(join(LIB, 'panel-host.cjs'));
const SH = loadCjs(join(LIB, 'sheet.cjs'));
const CL = loadCjs(join(LIB, 'card-list.cjs'));
const SS = loadCjs(join(LIB, 'scroll-strip.cjs'));
const SB = loadCjs(join(LIB, 'sticky-bar.cjs'));
const TC = loadCjs(join(LIB, 'toolbar-collapse.cjs'));

const rt = createReact();
const h = rt.React.createElement;

/** 把渲染树摊平成文本（垫片的 children 是数组套数组）。 */
function textOf(node) {
  if (node === null || node === undefined || node === false) return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(textOf).join(' ');
  if (node.children) return textOf(node.children);
  if (node.props && node.props.children) return textOf(node.props.children);
  return '';
}

/** 深度遍历渲染树，按谓词挑节点。 */
function findAll(node, test, out = []) {
  if (!node || typeof node === 'string' || typeof node === 'number') return out;
  if (Array.isArray(node)) {
    node.forEach((child) => findAll(child, test, out));
    return out;
  }
  if (test(node)) out.push(node);
  if (node.children) findAll(node.children, test, out);
  return out;
}

let passed = 0;
function ok(name, fn) {
  try {
    fn();
    passed += 1;
  } catch (error) {
    console.error('FAIL ' + name);
    throw error;
  }
}

// ── 面板栈：纯数据语义 ───────────────────────────────────────────────
ok('栈：push 生成缺省 id、后进先出', () => {
  const store = PS.createStore();
  const first = store.push({ title: '目录' });
  const second = store.push({ title: '筛选' });
  assert.match(first.id, /^panel-\d+$/);
  assert.equal(store.depth(), 2);
  assert.equal(store.top().id, second.id);
  store.pop();
  assert.equal(store.top().id, first.id);
  assert.equal(store.depth(), 1);
});

ok('栈：pop 指定 id 只关那一层、未知 id 返回 null', () => {
  const store = PS.createStore([
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B' },
    { id: 'c', title: 'C' },
  ]);
  assert.equal(store.pop('nope'), null);
  const removed = store.pop('a');
  assert.equal(removed.id, 'a');
  assert.deepEqual(store.list.map((item) => item.id), ['b', 'c']);
});

ok('栈：关闭回调只跑一次，重复关闭不再触发', () => {
  const store = PS.createStore();
  let calls = 0;
  store.push({ id: 'x', onClose: () => { calls += 1; } });
  store.pop('x');
  store.pop('x');
  assert.equal(calls, 1);
});

ok('栈：replace 复用栈顶 id、closeAll 清空', () => {
  const store = PS.createStore();
  store.push({ id: 'detail', title: '详情' });
  store.replace({ title: '编辑' });
  assert.equal(store.depth(), 1);
  assert.equal(store.top().id, 'detail');
  assert.equal(store.top().title, '编辑');
  store.push({ title: '另一层' });
  store.closeAll();
  assert.equal(store.depth(), 0);
  assert.equal(store.top(), null);
});

ok('栈：订阅者收到每次变化，退订后不再收到', () => {
  const store = PS.createStore();
  const seen = [];
  const off = store.subscribe((list) => seen.push(list.length));
  store.push({ id: 'a' });
  store.push({ id: 'b' });
  store.pop();
  off();
  store.push({ id: 'c' });
  assert.deepEqual(seen, [1, 2, 1]);
});

// ── 抽屉：拖动裁决阈值 ───────────────────────────────────────────────
ok('抽屉：拖过 96px 关闭，回弹不关', () => {
  assert.equal(SH.sheetDrag({ dy: 120, velocity: 0, expanded: false }).action, 'close');
  assert.equal(SH.sheetDrag({ dy: 40, velocity: 0, expanded: false }).action, 'none');
});

ok('抽屉：快速下滑按速度关闭（距离不够也算）', () => {
  assert.equal(SH.sheetDrag({ dy: 30, velocity: 0.9, expanded: false }).action, 'close');
  assert.equal(SH.sheetDrag({ dy: 30, velocity: 0.2, expanded: false }).action, 'none');
});

ok('抽屉：上滑撑满、撑满后下滑收起', () => {
  const expand = SH.sheetDrag({ dy: -60, velocity: 0, expanded: false });
  assert.equal(expand.action, 'expand');
  assert.equal(expand.expanded, true);
  const collapse = SH.sheetDrag({ dy: 60, velocity: 0, expanded: true });
  assert.equal(collapse.action, 'collapse');
  assert.equal(collapse.expanded, false);
});

ok('抽屉：高度两档，收起 50dvh、撑满 92dvh', () => {
  assert.equal(SH.sheetHeight(false), '50dvh');
  assert.equal(SH.sheetHeight(true), '92dvh');
});

// ── 卡片列表：分页状态与骨架数 ───────────────────────────────────────
ok('卡片列表：分页状态四态', () => {
  assert.equal(CL.pageState({ loading: true, count: 3, hasMore: true }), 'loading');
  assert.equal(CL.pageState({ count: 0 }), 'empty');
  assert.equal(CL.pageState({ count: 3, hasMore: true }), 'more');
  assert.equal(CL.pageState({ count: 3, hasMore: false }), 'end');
});

ok('卡片列表：骨架条数夹在 1–6', () => {
  assert.equal(CL.skeletonRows(0), 1);
  assert.equal(CL.skeletonRows(30), 6);
  assert.equal(CL.skeletonRows(4), 4);
});

// ── 横滑条：滚轮映射与两端状态 ───────────────────────────────────────
ok('横滑条：纵滚轮转横向、横滚优先', () => {
  assert.equal(SS.wheelDelta({ deltaX: 0, deltaY: 120 }), 120);
  assert.equal(SS.wheelDelta({ deltaX: 60, deltaY: 40 }), 60);
  assert.equal(SS.wheelDelta({ deltaX: -20, deltaY: 200 }), 200);
});

ok('横滑条：两端渐隐状态', () => {
  assert.equal(SS.edgeState({ scrollLeft: 0, scrollWidth: 400, clientWidth: 400 }).edge, 'none');
  assert.equal(SS.edgeState({ scrollLeft: 0, scrollWidth: 800, clientWidth: 400 }).edge, 'end');
  assert.equal(SS.edgeState({ scrollLeft: 400, scrollWidth: 800, clientWidth: 400 }).edge, 'start');
  assert.equal(SS.edgeState({ scrollLeft: 200, scrollWidth: 800, clientWidth: 400 }).edge, 'both');
});

// ── 贴底条：安全区与留白 ─────────────────────────────────────────────
ok('贴底条：留白带安全区变量', () => {
  const style = SB.spacerStyle();
  assert.match(style.paddingBottom, /56px/);
  assert.match(style.paddingBottom, /--wb-safe-bottom/);
  assert.match(SB.spacerStyle(20).paddingBottom, /76px/);
});

// ── 工具条收窄：三档 ─────────────────────────────────────────────────
const ITEMS = [
  { id: 'new', label: '新建', priority: 10 },
  { id: 'refresh', label: '刷新', priority: 5 },
  { id: 'select', label: '多选', priority: 4 },
  { id: 'more2', label: '批量', priority: 1 },
];

ok('工具条：够宽时全部带文字排出', () => {
  const fitted = TC.fitItems(ITEMS, 900, {});
  assert.equal(fitted.shown.length, 4);
  assert.equal(fitted.hidden.length, 0);
  assert.equal(fitted.iconOnly, false);
});

ok('工具条：中等宽度先只留图标，少的按优先级丢进隐藏', () => {
  const fitted = TC.fitItems(ITEMS, 150, { iconWidth: 36, textWidth: 86, gap: 6 });
  assert.ok(fitted.shown.length >= 1);
  assert.ok(fitted.hidden.length >= 1);
  assert.ok(fitted.shown.length + fitted.hidden.length === ITEMS.length);
  // 高优先级必须留下
  assert.ok(fitted.shown.some((item) => item.id === 'new'));
});

ok('工具条：极窄也至少保留一个动作', () => {
  const fitted = TC.fitItems(ITEMS, 10, {});
  assert.equal(fitted.shown.length, 1);
  assert.equal(fitted.hidden.length, ITEMS.length - 1);
});

ok('工具条：空列表不炸', () => {
  const fitted = TC.fitItems([], 400, {});
  assert.equal(fitted.shown.length, 0);
  assert.equal(fitted.hidden.length, 0);
  assert.equal(fitted.iconOnly, false);
});

// ── 渲染冒烟：真的长出了节点 ─────────────────────────────────────────
ok('渲染：卡片带标题、徽标与元信息', () => {
  const tree = rt.mount(CL.Card, { h, title: '修复横滑条', badges: ['P8', { text: '逾期', tone: 'warn' }], meta: ['2026-12-06'] });
  assert.match(textOf(tree), /修复横滑条/);
  assert.match(textOf(tree), /逾期/);
  const badges = findAll(tree, (node) => node.props && node.props['data-tone'] === 'warn');
  assert.equal(badges.length, 1);
});

ok('渲染：全屏面板隐藏基础内容，抽屉面板不隐藏', () => {
  const store = PS.createStore([{ id: 'p1', kind: 'full', title: '详情', render: () => h('div', null, '详情内容') }]);
  const tree = rt.mount(PS.PanelHost, { h, React: rt.React, store, children: h('div', { id: 'base' }, '列表') });
  const base = findAll(tree, (node) => node.props && node.props.className === 'wbpanel-base');
  assert.equal(base.length, 1);
  // 基础层用 data-veiled（visibility:hidden）隐藏，而不是 hidden/display:none：
  // display:none 会把它从布局里撤掉，整个视图根高度塌成 0，整屏面板再按祖先盒定位就只剩一条。
  assert.equal(base[0].props['data-veiled'], 'true');
  assert.equal(base[0].props['aria-hidden'], 'true');
  assert.match(textOf(tree), /详情内容/);

  const store2 = PS.createStore([{ id: 'p2', kind: 'bottom', title: '筛选', render: () => h('div', null, '筛选内容') }]);
  const tree2 = rt.mount(PS.PanelHost, { h, React: rt.React, store: store2, children: h('div', { id: 'base' }, '列表') });
  const base2 = findAll(tree2, (node) => node.props && node.props.className === 'wbpanel-base');
  assert.equal(base2[0].props['data-veiled'], undefined);
  const panel = findAll(tree2, (node) => node.props && node.props['data-panel-id'] === 'p2');
  assert.equal(panel.length, 1);
  assert.equal(panel[0].props['data-kind'], 'bottom');
});

// ── 样式红线：只用主题 token，不写死色值 ─────────────────────────────
const KITS = { 'panel-host.cjs': PS, 'sheet.cjs': SH, 'card-list.cjs': CL, 'scroll-strip.cjs': SS, 'sticky-bar.cjs': SB, 'toolbar-collapse.cjs': TC };

ok('样式：每份都非空且至少用了一个主题 token', () => {
  Object.entries(KITS).forEach(([name, mod]) => {
    assert.equal(typeof mod.styles, 'string', name + ' 缺少 styles');
    assert.ok(mod.styles.length > 200, name + ' 样式过短');
    assert.ok(mod.styles.includes('var(--wb-'), name + ' 未使用主题 token');
  });
});

ok('样式：不出现写死色值', () => {
  Object.entries(KITS).forEach(([name, mod]) => {
    const hits = String(mod.styles).match(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/g) || [];
    assert.deepEqual(hits, [], name + ' 出现写死色值：' + hits.join(','));
  });
});

ok('样式：动效都尊重 reduced-motion', () => {
  ['sheet.cjs', 'card-list.cjs'].forEach((name) => {
    assert.ok(KITS[name].styles.includes('prefers-reduced-motion'), name + ' 缺少 reduced-motion 兜底');
  });
});

console.log('OK ' + passed + ' 项：共享屏与面板栈形态件');
