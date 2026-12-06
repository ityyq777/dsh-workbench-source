/**
 * tasks 窄档壳：形态裁决、面板栈接线与宽档不回归的一次性核对。
 *
 * 这里守三件事：
 * ①声明与设备矩阵一致——三种窄档成因（触摸 / 矮窗 / 窄宽）都要落到同一个壳，且裁决 id 可预期；
 * ②窄档的目录与筛选进面板栈，不是把三栏压成一栏（用户提的原始问题就在这里）；
 * ③宽档仍是原来的左筛选 + 列表 + 分页结构，没有被顺手改掉。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createReact, loadCjs } from './data-ui-harness.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const TASKS = join(ROOT, 'packages/addons/tasks/client');

const engine = loadCjs(join(ROOT, 'packages/addons/lib/display-variants.cjs'));
const rt = createReact();
const h = rt.React.createElement;

function findAll(node, test, out = []) {
  if (!node || typeof node === 'string' || typeof node === 'number') return out;
  if (Array.isArray(node)) { node.forEach((child) => findAll(child, test, out)); return out; }
  if (test(node)) out.push(node);
  // 垫片的树只在 props.children 上挂子节点；有的用例把 children 放在顶层，取其一避免重复遍历。
  const kids = node.children || (node.props && node.props.children);
  if (kids) findAll(kids, test, out);
  return out;
}

const classes = (node) => String((node && node.props && node.props.className) || "");
/** 精确按类名 token 匹配，避免 wbt-list 命中 wbt-list-scroll。 */
const hasClass = (node, name) => classes(node).split(/\s+/).includes(name);

// ---------- ① 形态声明：与设备矩阵的裁决表一致 ----------
const matrix = JSON.parse(readFileSync(join(ROOT, 'scripts/fixtures/device-matrix.json'), 'utf8'));
const declared = readFileSync(join(TASKS, 'client.src.cjs'), 'utf8').match(/display:\s*\[([\s\S]*?)\n\s*\],/);
assert.ok(declared, 'tasks 视图应声明 display 变体');
const variants = [...declared[1].matchAll(/\{ id: "([^"]+)", when: (\{[^}]*\}), component: (\w+) \}/g)]
  .map((m) => ({ id: m[1], when: eval("(" + m[2] + ")"), componentName: m[3], component: function TasksCompactView() {} }));
assert.deepEqual(variants.map((v) => v.id), ['org-compact', 'short', 'compact']);
// 变体组件只能是入口 TasksView：宿主给变体组件的是 viewProps（含 variant），拿不到状态模型，
// 直接把窄档壳当 component 会 `props.model` 为 undefined 而白屏。
assert.ok(variants.every((v) => v.componentName === 'TasksView'), '三种窄档成因共用一个入口壳，不为设备各写一套');
assert.equal(new Set(variants.map((v) => JSON.stringify(v.when))).size, 3, '谓词必须各不相同');

const expected = {
  'phone-portrait': 'compact', 'phone-landscape': 'short', 'tablet-small-portrait': 'compact',
  'tablet-portrait': 'org-compact', 'tablet-landscape': 'org-compact', 'split-half': 'compact',
  'desktop': 'default', 'desktop-ultrawide': 'default', 'desktop-short': 'short', 'phone-small': 'compact',
};
for (const device of matrix.devices) {
  const resolved = engine.resolveVariant({ component: function Base() {}, display: variants }, device);
  assert.equal(resolved.id, expected[device.id], device.id + ' 的裁决应与设备矩阵一致');
}
assert.ok(!('display' in expected), '矩阵里的每一项都要有预期');

// ---------- ② 窄档：列表是常驻屏，目录与筛选进面板栈 ----------
const Compact = loadCjs(join(TASKS, 'views/layouts/tasks-compact-view.cjs'), { react: rt.React })({
  React: rt.React,
  TaskItem: function TaskItem(props) { return h('div', { className: 'wbt-item' }, props.task.title); },
  Icon: function Icon() { return h('i', null); },
  // 窄档卡片用到的纯展示助手：状态文案、星级、优先级配色、日期差。
  statusInfo: () => ({ zh: '已完成', en: 'Done', cls: 'done' }),
  stars: (n) => '★'.repeat(Math.round(n)),
  pClass: () => 'p-high',
  daysBetween: () => 3,
  PathCrumbs: function PathCrumbs() { return h('div', { className: 'wbt-pathcrumbs' }); },
  CreateModal: () => null, TimelineModal: () => null, NodeModal: () => null,
  EditModal: () => null, DoneModal: () => null, BatchModal: () => null,
});

const copy = loadCjs(join(TASKS, 'ui/copy.cjs'));
const t = copy.zh;
function model(overrides) {
  const records = [{ id: 'a', title: '任务甲' }, { id: 'b', title: '任务乙' }];
  return Object.assign({
    t: t, api: {}, lang: 'zh', cfg: {}, tree: [], currentPath: [],
    data: { records: records, total: records.length }, loading: false, error: null,
    pageable: false, pageNumber: 1, totalPages: 1, selectionMode: false, selectedIds: new Set(),
    titleKey: '', filterValue: null, difficultyMissing: false, curDesc: '', target: { groupId: '1', tableId: null },
    treeQuery: '', treeBody: h('div', { className: 'wbt-tree-body' }), filterPanel: h('aside', { className: 'wbt-filter-panel' }),
    refreshList: () => {}, refreshTree: () => {}, refreshTagNav: () => {}, setTreeQuery: () => {},
    setPageNumber: () => {}, pickPath: () => {}, toggleTagId: () => {}, toggleSelect: () => {},
    setSelectionMode: () => {}, clearSelection: () => {}, setSelectedIds: () => {},
    setCreateState: () => {}, setEditTask: () => {}, setDoneTask: () => {}, setTimelineTask: () => {},
    setBatchMode: () => {}, setSelectedOpen: () => {}, batchDelete: () => {}, deleteTask: () => {},
    say: () => {}, update: () => {}, treeSearchRef: { current: null },
  }, overrides || {});
}

rt.reset && rt.reset();
const compactTree = Compact({ model: model(), h: h });
const panelsBefore = findAll(compactTree, (n) => n.type && n.type.name === 'PanelHost' || classes(n).includes('wbtc-screen'));
assert.ok(panelsBefore.length > 0, '窄档应渲染面板宿主与常驻列表屏');
assert.ok(findAll(compactTree, (n) => classes(n).includes('wbtc-screen')).length === 1, '常驻屏只有一个');
assert.ok(findAll(compactTree, (n) => classes(n).includes('wbt-filter-panel')).length === 0, '窄档初始不常驻筛选面板（进面板栈）');
// CardList 自身持有滚动与哨兵状态，不在这里展开；改为核对它拿到的数据与行渲染结果。
const cardList = findAll(compactTree, (n) => n.props && Array.isArray(n.props.items))[0];
assert.ok(cardList, '常驻屏应渲染卡片列表');
assert.equal(cardList.props.items.length, 2, '两条记录都交给卡片列表');
const row = cardList.props.renderItem(cardList.props.items[0]);
assert.ok(classes(row).includes('wbtc-card'), '行外层是窄档卡片容器（点开进详情面板）');
// 行内必须是窄屏摘要卡片：标题 + 状态 + 摘要，且不带操作按钮
// （操作全在详情面板里，窄屏列表不该出现一排按钮）。
// 行内是组件元素，findAll 不会展开函数组件，这里显式调一次拿到真实输出。
const innerEl = [].concat(row.props.children)[0];
assert.equal(typeof innerEl.type, 'function', '行内应是窄屏摘要卡片组件');
const innerTree = innerEl.type(innerEl.props);
assert.ok(classes(innerTree).includes('wbtc-card-inner'), '行内应是窄屏摘要卡片');
assert.equal(findAll(innerTree, (n) => hasClass(n, 'wbtc-card-title')).length, 1, '卡片要有标题区');
assert.equal(findAll(innerTree, (n) => hasClass(n, 'wbt-ops')).length, 0, '窄屏卡片不放操作按钮');
assert.equal(findAll(innerTree, (n) => n.type === 'input').length, 0, '非选择模式不出现勾选框');

// 目录按钮应把面板推进栈里；面板渲染后才出现树内容。
const treeButton = findAll(compactTree, (n) => n.type === 'button' && n.props && n.props['aria-label'] === t.tree)[0];
assert.ok(treeButton, '窄档顶部要有目录入口');
const host = findAll(compactTree, (n) => n.props && n.props.store && typeof n.props.store.push === 'function')[0];
assert.ok(host, '常驻屏外面要包一层面板宿主');
treeButton.props.onClick();
assert.equal(host.props.store.depth(), 1, '点目录入口把面板压进栈里');
assert.equal(host.props.store.top().kind, 'bottom', '目录是底部抽屉形态');
const panelBody = host.props.store.top().render({ close: () => {} });
assert.ok(findAll(panelBody, (n) => classes(n).includes('wbt-tree-body')).length === 1, '目录面板里是同一棵树，不重复取数');

// ---------- ③ 宽档：左筛选 + 列表 + 分页，结构没变 ----------
const Wide = loadCjs(join(TASKS, 'views/layouts/tasks-wide-layout.cjs'), { react: rt.React })({
  React: rt.React,
  TaskItem: (props) => h('div', { className: 'wbt-item' }, props.task.title),
  Icon: () => h('i', null), PathCrumbs: () => h('div', { className: 'wbt-pathcrumbs' }),
  CreateModal: () => null, TimelineModal: () => null, NodeModal: () => null,
  EditModal: () => null, DoneModal: () => null, BatchModal: () => null,
});
rt.reset && rt.reset();
const wideTree = Wide({ model: model({ pageable: true, totalPages: 3 }), h: h });
assert.ok(findAll(wideTree, (n) => hasClass(n, 'wbt-body')).length === 1, '宽档保留左右分栏容器');
assert.ok(findAll(wideTree, (n) => hasClass(n, 'wbt-list')).length === 1, '宽档列表容器仍是 wbt-list');
assert.ok(findAll(wideTree, (n) => hasClass(n, 'wbt-pager')).length === 1, '宽档保留分页条');
assert.ok(findAll(wideTree, (n) => classes(n).includes('wbtc')).length === 0, '宽档不应出现窄档类名');

console.log('tasks compact view PASS');
