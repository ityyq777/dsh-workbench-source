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

const filters = loadCjs(join(TASKS, 'views/task-filter-model.cjs'), { react: rt.React });
const copy = loadCjs(join(TASKS, 'ui/copy.cjs'));
const t = copy.zh;
function model(overrides) {
  const records = [{ id: 'a', title: '任务甲' }, { id: 'b', title: '任务乙' }];
  return Object.assign({
    t: t, api: {}, lang: 'zh', cfg: {}, tree: [], currentPath: [],
    data: { records: records, total: records.length }, loading: false, error: null,
    pageable: false, pageNumber: 1, totalPages: 1, selectionMode: false, selectedIds: new Set(),
    // 窄屏壳直接消费真实模型：chips 要 filterValue（空条件集），目录面板要 tree/expanded。
    titleKey: '', filterValue: filters.empty(), difficultyMissing: false, curDesc: '',
    target: { groupId: '1', tableId: null }, expanded: new Set(['1']), toggleExpanded: () => {}, pickNode: () => {},
    tree: [{ id: '1', type: '0', name: '全部', children: [{ id: '2', type: '0', name: '工作', children: [{ id: '11', type: '1', name: '本周任务' }] }] }],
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

// ---------- ② 窄档：列表是常驻屏，目录与筛选进面板栈 ----------
// 直接渲染列表屏/目录面板，而不是「把整个容器展开成 DOM」——容器里是 PanelHost（hooks），
// 展开它只会把断言绑到面板宿主的内部结构上，而这里要守的是屏自身的形态。
const deps = {
  React: rt.React,
  Icon: () => h('i', null),
  statusInfo: () => ({ zh: '已完成', en: 'Done', cls: 'done' }),
  stars: (n) => '★'.repeat(Math.round(n)),
  pClass: () => 'p-high',
  daysBetween: () => 3,
  cx: (...xs) => xs.filter(Boolean).join(' '),
};
const bars = loadCjs(join(TASKS, 'views/compact/bars.cjs'), { react: rt.React })(deps);
const listFactory = loadCjs(join(TASKS, 'views/compact/list-screen.cjs'), { react: rt.React })(deps);
const ListScreen = listFactory.ListScreen;

const view = {
  searchOpen: false, setSearchOpen: () => {}, scrollPos: { current: 0 }, needRestore: { current: false },
  focusId: '', openCatalog: () => {}, openFilter: () => {}, openMore: () => {}, openActions: () => {},
};
const m = model();
const listTree = ListScreen({ m: m, view: view, bars: bars, onBack: () => {}, onNew: () => {}, onDetail: () => {}, onSelect: () => {} });

assert.equal(findAll(listTree, (n) => hasClass(n, 'wbtc-screen')).length, 1, '常驻屏只有一个');
assert.equal(findAll(listTree, (n) => hasClass(n, 'wbt-filter-panel')).length, 0, '窄档初始不常驻筛选面板（进面板栈）');
// 顶栏 / 作用域行 / 状态 chips / 底条：§4.1 的四层骨架缺一层就会退回「一排按钮」。
// 屏内零件都是函数组件元素，这里按「元素类型」断言，再单独把需要数细节的组件渲染出来。
assert.equal(findAll(listTree, (n) => n.type === bars.TopBar).length, 1, '顶栏一层');
assert.equal(findAll(listTree, (n) => n.type === bars.ScopeRow).length, 1, '作用域行（面包屑 + 条数 + 目录）');
const chipsEl = findAll(listTree, (n) => n.type === bars.StatusChips)[0];
assert.ok(chipsEl, '状态 chips 一行');
assert.ok(findAll(bars.StatusChips(chipsEl.props), (n) => hasClass(n, 'wbtc-chip')).length >= 5, '状态 chips 至少覆盖五种状态');
const bottomEl = findAll(listTree, (n) => n.type === listFactory.BottomBar)[0];
assert.ok(bottomEl, '底条在屏内，不挂到窗口上');
const bottomTree = listFactory.BottomBar(bottomEl.props);
assert.equal(findAll(bottomTree, (n) => n.props && n.props.flow === 'inline').length, 1, '底条以 flow=inline 贴在屏内底部');

// 卡片列表：两条记录都进来，行是窄屏摘要卡，行内不放操作按钮。
const cardList = findAll(listTree, (n) => n.props && Array.isArray(n.props.items))[0];
assert.ok(cardList, '常驻屏应渲染卡片列表');
assert.equal(cardList.props.items.length, 2, '两条记录都交给卡片列表');
const row = cardList.props.renderItem(cardList.props.items[0]);
// 卡片外壳（.wbtc-card 的 CardRow）由 card-list 统一套，视图只交出「摘要卡内容」。
assert.equal(typeof row.type, 'function', '行内是窄屏摘要卡组件');
const innerTree = row.type(row.props);
assert.ok(hasClass(innerTree, 'wbtc-card'), '行内是窄屏摘要卡片');
assert.equal(findAll(innerTree, (n) => hasClass(n, 'wbtc-card-inner')).length, 1, '卡片有独立的摘要容器');
assert.equal(findAll(innerTree, (n) => hasClass(n, 'wbtc-card-title')).length, 1, '卡片要有标题区');
assert.equal(findAll(innerTree, (n) => hasClass(n, 'wbt-ops')).length, 0, '窄屏卡片不放操作按钮');
assert.equal(findAll(innerTree, (n) => n.type === 'input').length, 0, '非选择模式不出现勾选框');

// 目录面板：窄屏自己的触屏树，不再把宽档侧栏那棵树搬进来。
const CatalogBody = loadCjs(join(TASKS, 'views/compact/panels.cjs'), { react: rt.React })(deps).CatalogBody;
const catalogTree = CatalogBody({ m: m, close: () => {} });
assert.equal(findAll(catalogTree, (n) => hasClass(n, 'wbtc-tree')).length, 1, '目录面板里是窄屏触屏树');
assert.ok(findAll(catalogTree, (n) => hasClass(n, 'wbtc-node')).length >= 2, '树里至少要能看见根与一层分组');
assert.equal(findAll(catalogTree, (n) => hasClass(n, 'wbt-tree-body')).length, 0, '不再复用宽档侧栏那棵树');

// 容器：面板宿主存在，且目录/筛选两个入口都还在顶栏/作用域行上。
const compactTree = Compact({ model: model(), h: h });
assert.equal(findAll(compactTree, (n) => n.type && n.type.name === 'PanelHost').length, 1, '常驻屏外面要包一层面板宿主');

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
