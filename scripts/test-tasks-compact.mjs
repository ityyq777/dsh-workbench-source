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
// 改造后每个尺寸段是独立壳（宿主只挂命中那一个），所以这里不再断言「三段共用一个入口」，
// 而是断言：声明的档位与顺序、每条变体的组件名互不相同且真的在 client.src.cjs 里定义、
// 设备矩阵每台设备裁决到的档位与预期一致、五条声明都至少被一台设备命中。
const matrix = JSON.parse(readFileSync(join(ROOT, 'scripts/fixtures/device-matrix.json'), 'utf8'));
const clientSrc = readFileSync(join(TASKS, 'client.src.cjs'), 'utf8');
const tasksViewBlock = clientSrc.slice(clientSrc.indexOf('id: "tasks"'));
const declared = tasksViewBlock.match(/display:\s*\[([\s\S]*?)\n\s*\],/);
assert.ok(declared, '记录视图应声明 display 变体');
const variants = [...declared[1].matchAll(/\{ id: "([^"]+)", when: (\{[^}]*\}), component: (\w+) \}/g)]
  .map((m) => ({ id: m[1], when: eval("(" + m[2] + ")"), componentName: m[3], component: function variantPlaceholder() {} }));
assert.deepEqual(variants.map((v) => v.id), ['org-compact', 'mid', 'compact', 'narrow', 'short']);
assert.equal(new Set(variants.map((v) => v.componentName)).size, variants.length, '每条变体必须有自己的壳组件，不能共用一个入口');
for (const v of variants) {
  assert.match(clientSrc, new RegExp("var " + v.componentName + " = require\\("), '变体组件要在入口里真的定义：' + v.componentName);
}
assert.equal(new Set(variants.map((v) => JSON.stringify(v.when))).size, variants.length, '谓词必须各不相同');

// 设备矩阵 → 期望档位。390/320/500 最窄，673 两列，834 竖持平板走中档，
// 1112×834 横持平板走粗指针主从档，844×390 与 1280×520 走矮屏档，1280 以上不声明。
const expected = {
  'phone-portrait': 'narrow', 'phone-landscape': 'short', 'tablet-small-portrait': 'compact',
  'tablet-portrait': 'mid', 'tablet-landscape': 'org-compact', 'split-half': 'narrow',
  'desktop': 'default', 'desktop-ultrawide': 'default', 'desktop-short': 'short', 'phone-small': 'narrow',
};
const hit = new Set();
for (const device of matrix.devices) {
  const resolved = engine.resolveVariant({ component: function Base() {}, display: variants }, device);
  assert.equal(resolved.id, expected[device.id], device.id + ' 的裁决应与设备矩阵一致');
  hit.add(resolved.id);
}
for (const v of variants) assert.ok(hit.has(v.id), '每条声明都要有设备真的命中：' + v.id);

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

// ---------- ④ 换档续态：同一 api 实例重挂后状态还在、且不重发请求 ----------
// 宿主换 display 时会卸载旧壳再挂新壳，壳里的 useState 会清零；状态在模块级缓存里按
// api 实例分组，所以这里用同一个 api 连续挂两次，断言页码/搜索草稿续上、且没有新请求。
const useTasksState = loadCjs(join(TASKS, 'views/layouts/tasks-state.cjs'), { react: rt.React });
const continuityCalls = [];
const continuityApi = {
  call: (action) => { continuityCalls.push(action); return Promise.resolve({ ok: true, records: [], total: 0, nodes: [], tree: [], values: {} }); },
  subscribe: () => () => {},
};
function mountState() {
  const instance = createReact();
  function Body() {
    return useTasksState({
      React: instance.React, api: continuityApi, cfg: {}, viewParams: {}, lang: 'zh', compact: false, t: copy.zh,
      allTables: () => [], treeWalk: () => [], treeFlat: () => [], cx: (...args) => args.filter(Boolean).join(' '),
      Icon: () => null, TreeNode: () => null, TagFilter: () => null, injectCss: () => {},
    });
  }
  instance.mount(Body);
  return { instance: instance, model: instance.tree };
}
const firstMount = mountState();
firstMount.model.setPageNumber(3);
firstMount.instance.rerender();
firstMount.model.setSearchDraft('续态');
firstMount.instance.rerender();
const callsBefore = continuityCalls.length;
const secondMount = mountState().model;
assert.equal(secondMount.pageNumber, 3, '换壳后页码应续上');
assert.equal(secondMount.searchDraft, '续态', '换壳后搜索草稿应续上');
assert.equal(continuityCalls.length, callsBefore, '换壳重挂不应重发请求（树/路径/标签/列表都走缓存）');

console.log('tasks compact view PASS');
