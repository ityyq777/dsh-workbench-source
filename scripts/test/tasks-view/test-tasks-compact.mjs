/**
 * tasks 窄屏 v2：变体裁决、四档形态与「状态在壳之上」的一次性核对。
 *
 * 这里守四件事：
 * ①声明：四个尺寸段各一个独立壳，设备矩阵每台设备裁决到的档位可预期；
 * ②主平面：≤519 一屏一件事——行内不再有完成勾选框（完成走长按 quick-menu 与详情页）、
 *   行点击进详情、详情分段与底部操作条；
 * ③形态分化：520–759 双层列表、760+ 三栏、矮屏压缩网格，各壳根类名与结构真的不同；
 * ④续态：同一 api 连续挂两次（等价宿主换壳）不重发请求，屏栈与选中项也还在。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createReact, loadCjs } from '../../shared/data-ui-harness.mjs';

const ROOT = new URL('../../..', import.meta.url).pathname;
const TASKS = join(ROOT, 'packages/addons/tasks/client');
const engine = loadCjs(join(ROOT, 'packages/addons/lib/display-variants.cjs'));
// 断点数字只写在共享阶梯模块里，client.src.cjs 里的 when: L.when("pad") 要在同一份实现上求值。
const ladderModule = loadCjs(join(ROOT, 'packages/addons/lib/density-layout.cjs'));
/** 按入口里真实声明的那一行 createLadder(...) 建阶梯：域偏差与运行时同一份，测试不再抄数字。 */
function ladderOf(source) {
  const declared = source.match(/\.createLadder\((\{[\s\S]*?\})\);/);
  return declared ? ladderModule.createLadder(new Function('return (' + declared[1] + ');')()) : ladderModule.createLadder();
}

function findAll(node, test, out = []) {
  if (!node || typeof node === 'string' || typeof node === 'number') return out;
  if (Array.isArray(node)) { node.forEach((child) => findAll(child, test, out)); return out; }
  if (test(node)) out.push(node);
  const kids = node.children || (node.props && node.props.children);
  if (kids) findAll(kids, test, out);
  return out;
}
const classes = (node) => String((node && node.props && node.props.className) || '');
/** 精确按类名 token 匹配，避免 wbn-pane 命中 wbn-pane-list。 */
const hasClass = (node, name) => classes(node).split(/\s+/).includes(name);
const byClass = (tree, name) => findAll(tree, (node) => hasClass(node, name));

// ---------- ① 变体声明与设备矩阵 ----------
const matrix = JSON.parse(readFileSync(join(ROOT, 'scripts/fixtures/device-matrix.json'), 'utf8'));
const clientSrc = readFileSync(join(TASKS, 'client.src.cjs'), 'utf8');
/** 从 client.src.cjs 里取某个视图的 display 声明：按花括号配平切条目，能读嵌套谓词（any/all）。 */
function displayOf(source, viewId) {
  const start = source.indexOf('id: "' + viewId + '"');
  assert.ok(start >= 0, viewId + ' 视图要在入口里注册');
  const open = source.indexOf('display: [', start);
  const nextView = source.indexOf('views: [', start);
  if (open < 0 || (nextView >= 0 && nextView < open)) return [];
  let depth = 0;
  let buffer = '';
  const items = [];
  for (let i = open + 'display: ['.length; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === '{') { depth += 1; buffer += ch; continue; }
    if (ch === '}') {
      depth -= 1;
      buffer += ch;
      if (depth === 0) { items.push(buffer); buffer = ''; }
      continue;
    }
    if (ch === ']' && depth === 0) break;
    if (depth > 0) buffer += ch;
  }
  return items.map((item) => ({
    id: item.match(/id: "([^"]+)"/)[1],
    when: new Function('L', 'return (' + item.match(/when: ([\s\S]*),\s*component:/)[1].trim() + ');')(ladderOf(source)),
    componentName: item.match(/component: (\w+)/)[1],
    component: function variantPlaceholder() {},
  }));
}
const variants = displayOf(clientSrc, 'tasks');
assert.deepEqual(variants.map((v) => v.id), ['pad', 'compact', 'narrow', 'short'], '五档收敛成四档：并列的 mid/org-compact 合并为 pad');
assert.equal(new Set(variants.map((v) => v.componentName)).size, variants.length, '每个尺寸段一个独立壳，不能共用一个入口');
for (const v of variants) {
  assert.match(clientSrc, new RegExp('var ' + v.componentName + ' = require\\('), '变体组件要在入口里真的定义：' + v.componentName);
}
assert.equal(new Set(variants.map((v) => JSON.stringify(v.when))).size, variants.length, '四条谓词必须各不相同');
// 窄的写在后面：同分后写者胜，390 宽不能被 759 的分组抢走。
const widthOrder = variants.filter((v) => Object.keys(v.when).length === 1 && v.when.maxWidth).map((v) => v.when.maxWidth);
assert.deepEqual(widthOrder, [759, 519], 'maxWidth 变体必须由宽到窄声明');

const expected = {
  'phone-portrait': 'narrow', 'phone-landscape': 'short', 'tablet-small-portrait': 'compact',
  'tablet-portrait': 'pad', 'tablet-landscape': 'pad', 'split-half': 'narrow',
  'desktop': 'default', 'desktop-ultrawide': 'default', 'desktop-short': 'short', 'phone-small': 'narrow',
};
const hit = new Set();
for (const device of matrix.devices) {
  const resolved = engine.resolveVariant({ component: function Base() {}, display: variants }, device);
  assert.equal(resolved.id, expected[device.id], device.id + ' 的裁决应与设备矩阵一致');
  hit.add(resolved.id);
}
for (const v of variants) assert.ok(hit.has(v.id), '每条声明都要有设备真的命中：' + v.id);

// timeline/workspace 也各补了 ≤519 的独立窄壳（宽档是两列/多列，压不成一列）。
for (const id of ['timeline', 'workspace']) {
  const block = clientSrc.slice(clientSrc.indexOf('id: "' + id + '"'), clientSrc.indexOf('id: "' + id + '"') + 1200);
  assert.match(block, /display: \[\{ id: "narrow", when: L\.when\("narrow"\), component: (\w+) \}\]/, id + ' 应声明窄档变体');
  const name = block.match(/component: (\w+) \}\]/)[1];
  assert.match(clientSrc, new RegExp('var ' + name + ' = require\\('), id + ' 窄壳要在入口里真的定义：' + name);
}

// ---------- 公共桩 ----------
function Icon(props) { const rt = Icon.rt; return rt.React.createElement('i', { className: 'icon-' + props.name }); }
function PathCrumbs() { return null; }
function Slot() { return null; }
const STATUS_LABEL = { zh: '进行中', en: 'Open', cls: 'open' };

function makeModel(extra = {}) {
  const model = {
    api: extra.api || {},
    tables: [{ id: '1', name: '工作', path: '工作' }, { id: '2', name: '生活', path: '生活' }],
    currentPath: [{ id: '1', name: '工作' }],
    treeQuery: '',
    treeBody: null,
    filterPanel: null,
    loading: false,
    selectionMode: false,
    selectedIds: new Set(),
    pageNumber: 1,
    totalPages: 3,
    calls: [],
    update(task, patch) { model.calls.push({ op: 'update', id: task.id, patch }); },
    refreshList() { model.refreshed = (model.refreshed || 0) + 1; },
    refreshTree() {},
    refreshTagNav() {},
    say(message) { model.toast = message; },
    setPageNumber(next) { model.pageNumber = next; },
    setSelectedOpen() {},
    clearSelection() { model.selectionMode = false; },
    setSelectionMode(next) { model.selectionMode = next; },
    toggleSelect(id) { model.selectedIds.has(id) ? model.selectedIds.delete(id) : model.selectedIds.add(id); },
    setManager() {},
    setTimelineTask(task) { model.timelineTask = task; },
    setTarget() {},
    setTreeQuery() {},
    pickPath() {},
    toggleTagId() {},
    data: { items: extra.items || makeRecords(), total: 5, pageNumber: 1, pageSize: 20, hasMore: false },
    ...extra,
  };
  return model;
}

/** 五条任务覆盖五个分段：逾期 / 今天 / 本周 / 稍后 / 已完成。 */
function makeRecords() {
  const day = 24 * 60 * 60 * 1000;
  const iso = (offset) => new Date(Date.now() + offset * day).toISOString().slice(0, 10);
  const base = { tableId: '1', priority: 0, tags: [], workspaces: [], difficulty: 0, description: '', review: '' };
  return [
    { ...base, id: '11', title: '补逾期报告', status: '0', targetDate: '2000-01-01', priority: 2 },
    { ...base, id: '12', title: '今天写测试', status: '0', targetDate: iso(0), priority: 1 },
    { ...base, id: '13', title: '本周评审', status: '0', targetDate: iso(3) },
    { ...base, id: '14', title: '下月重构', status: '0', targetDate: iso(30) },
    { ...base, id: '15', title: '已经做完', status: '2', targetDate: iso(-2) },
  ];
}

function loadFlow(name, sharedCache) {
  const rt = createReact();
  Icon.rt = rt;
  const factory = loadCjs(join(TASKS, 'views/narrow/' + name + '.cjs'), { react: rt.React }, {}, sharedCache);
  const deps = { React: rt.React, Icon, statusInfo: () => STATUS_LABEL, pClass: () => 'p-2', PathCrumbs, Slot, renderOverlays: () => null };
  return { rt, Flow: factory(deps) };
}

const click = (rt, node) => { assert.ok(node, '要点击的节点应存在'); node.props.onClick({ preventDefault() {}, stopPropagation() {}, currentTarget: node, target: node }); rt.rerender(); };
const typeInto = (rt, node, value) => { node.props.onChange({ target: { value } }); rt.rerender(); };

// ---------- ② ≤519 单任务流 ----------
{
  const { rt, Flow } = loadFlow('single');
  const model = makeModel();
  const tree = rt.mount(Flow, { model, lang: 'zh' });
  assert.equal(byClass(tree, 'wbn-root')[0].props['data-wb-layout'], 'narrow', '单任务流的档位标记');
  // 平铺：不再有段头与折叠，行顺序就是服务端分页给的顺序（11→15）。
  assert.equal(byClass(tree, 'wbn-sec-head').length, 0, '记录页不再按日期切段');
  assert.equal(byClass(tree, 'wbn-card-group').length, 0, '也不再有分组卡');
  assert.equal(byClass(tree, 'wbn-row').length, 5, '每行一件事');
  assert.deepEqual(
    byClass(tree, 'wbn-row').map((node) => node.props['data-task-id']),
    ['11', '12', '13', '14', '15'],
    '平铺顺序与服务端分页一致，不按日期重排',
  );

  // 去掉行内完成勾选框（用户明确不要这个功能）：≤519 行内只剩「进详情 + 长按」两个入口，
  // 完成统一走长按菜单与详情页，所以这里断言「看得见的结果」——没有勾选框、行仍可点。
  assert.equal(byClass(tree, 'wbn-check').length, 0, '≤519 行内不再渲染完成勾选框');
  assert.equal(byClass(tree, 'wbn-row').filter((node) => hasClass(node, 'is-nocheck')).length, 5, '无勾选行带 is-nocheck');
  // 完成态仍要看得出来：已完成行带 is-done（灰底 + 标题删除线由样式表达，不新增第二个勾选框）。
  assert.ok(
    hasClass(byClass(tree, 'wbn-row').find((node) => node.props['data-task-id'] === '15'), 'is-done'),
    '已完成任务行仍标 is-done',
  );

  // 长按 500ms 出 quick-menu（技能：触屏不靠 hover，第二入口贴触点）。
  const row = rt.mount(Flow, { model, lang: 'zh' });
  const main = findAll(byClass(row, 'wbn-row').find((node) => node.props['data-task-id'] === '13'), (node) => hasClass(node, 'wbn-main'))[0];
  main.props.onPointerDown({ pointerType: 'touch', clientX: 120, clientY: 360, currentTarget: {} });
  await new Promise((resolve) => setTimeout(resolve, 560));
  rt.rerender();
  const menuItems = byClass(rt.tree, 'wbqm-item');
  assert.equal(menuItems.length, 5, '长按菜单：完成/改期/优先级/移表/编辑');
  // 长按已经出了菜单，抬手的那次 click 不能顺带进详情（lp.consume 的既有行为）。
  // 必须点「刚被长按的那一行」：consume 是行内 hooked 状态，别的行不受影响。
  main.props.onClick({ preventDefault() {}, stopPropagation() {}, currentTarget: main, target: main });
  rt.rerender();
  assert.equal(byClass(rt.tree, 'wbn-seg').length, 0, '长按抬手的那次 click 不算进入详情');
  assert.equal(byClass(rt.tree, 'wbqm-item').length, 5, '抬手后菜单仍在（等用户选动作）');
  // 勾选框没了，完成必须在长按菜单里一步可达：第一项就是「完成 / 重新开启」。
  assert.equal(menuItems[0].props['data-action'], 'toggle', '长按菜单第一项是完成/重新开启');
  click(rt, menuItems[0]);
  assert.equal(model.calls.length, 1);
  // 跨 vm 沙箱的对象原型不同，深比较前先归一成 JSON。
  assert.equal(
    JSON.stringify(model.calls[0]),
    JSON.stringify({ op: 'update', id: '13', patch: { type: '0', status: '2', date: new Date().toISOString().slice(0, 10) } }),
    '长按菜单完成：tasks.update type=0 status=2',
  );
  rt.rerender();

  // 详情：点行进详情屏，正文/子任务/时间线/工作区/评论→本域真实五段（desc/review/timeline/workspace/source）。
  click(rt, findAll(row, (node) => hasClass(node, 'wbn-main'))[0]);
  const segs = byClass(rt.tree, 'wbn-seg');
  assert.deepEqual(segs.map((node) => node.props['data-seg']), ['desc', 'review', 'timeline', 'workspace', 'source']);
  const detailActions = byClass(rt.tree, 'wbn-actions').find((node) => node.props['data-wb-region'] === 'detail-actions');
  assert.ok(detailActions, '详情底部固定操作条');
  assert.deepEqual(findAll(detailActions, (node) => !!node.props['data-wb-action']).map((node) => node.props['data-wb-action']), ['complete', 'reschedule']);

  // 顶部「⋯」压底 sheet，不是把操作塞回主平面。
  click(rt, findAll(rt.tree, (node) => node.props['data-wb-action'] === 'detail-more')[0]);
  assert.ok(byClass(rt.tree, 'wbpanel').length >= 1, '详情「⋯」压底 sheet，不是把操作塞回主平面');
}

// ---------- ③ 三档形态真的不同 ----------
{
  const { rt, Flow } = loadFlow('two-tier');
  const tree = rt.mount(Flow, { model: makeModel(), lang: 'zh' });
  assert.equal(byClass(tree, 'wbn-root')[0].props['data-wb-layout'], 'compact');
  assert.equal(byClass(tree, 'wbn-card-group').length, 0, '双层列表也不再分组');
  assert.equal(byClass(tree, 'wbn-list').length, 1, '记录放在一个平铺容器里');
  assert.equal(byClass(tree, 'wbn-crow').length, 5, '第二层是带摘要的行');
  assert.equal(byClass(tree, 'wbn-row').length, 0, '双层列表不渲染单任务流的版式');
  assert.equal(byClass(tree, 'wbn-check').length, 0, '520–759 行内同样不再渲染勾选框');
  assert.ok(
    hasClass(byClass(tree, 'wbn-crow').find((node) => node.props['data-task-id'] === '15'), 'is-done'),
    '双层列表的已完成行也标 is-done（完成态不靠勾选框）',
  );
}
{
  const { rt, Flow } = loadFlow('three-pane');
  const model = makeModel();
  const tree = rt.mount(Flow, { model, lang: 'zh' });
  assert.equal(byClass(tree, 'wbn-root')[0].props['data-wb-layout'], 'pad');
  assert.equal(byClass(tree, 'wbn-panes').length, 1);
  assert.equal(byClass(tree, 'wbn-check').length, 5, '平板三栏的行内勾选保持现状');
  for (const pane of ['wbn-pane-tree', 'wbn-pane-list', 'wbn-pane-detail']) assert.equal(byClass(tree, pane).length, 1, pane);
  // 平板：点行改选中，详情留在右栏（不再整屏压栈）。
  click(rt, findAll(byClass(tree, 'wbn-crow').find((node) => node.props['data-task-id'] === '11'), (node) => hasClass(node, 'wbn-main'))[0]);
  assert.equal(byClass(rt.tree, 'wbn-seg').length, 5, '右栏出现分段详情');
}
{
  const { rt, Flow } = loadFlow('short');
  const tree = rt.mount(Flow, { model: makeModel(), lang: 'zh' });
  assert.equal(byClass(tree, 'wbn-root')[0].props['data-wb-layout'], 'short');
  assert.ok(hasClass(byClass(tree, 'wbn-root')[0], 'wbn-short'), '矮屏档的根类名');
  assert.equal(byClass(tree, 'wbn-grid').length, 1, '矮屏靠自适应网格摊行，不改结构');
  assert.equal(byClass(tree, 'wbn-check').length, 5, '矮屏网格的行内勾选保持现状');
}

// ---------- ④ 新建：整屏分步（标题 → 时间与优先级 → 归属） ----------
{
  const { rt, Flow } = loadFlow('single');
  const model = makeModel();
  rt.mount(Flow, { model, lang: 'zh' });
  click(rt, findAll(rt.tree, (node) => node.props['data-wb-action'] === 'new-task')[0]);
  assert.ok(byClass(rt.tree, 'wbn-screen').some((node) => node.props['data-wb-screen'] === 'compose'), '新建是整屏压栈，不是底抽屉');
}
{
  // 分步屏单独挂载：屏栈里条件渲染会打乱垫片的 hook 槽位，分步行为在这里直接核对。
  const rt = createReact();
  Icon.rt = rt;
  const SEC = loadCjs(join(TASKS, 'views/narrow/narrow-text.cjs'), { react: rt.React });
  const calls = [];
  const api = { call(action, args) { calls.push({ action, args }); return Promise.resolve({ ok: true, result: {} }); } };
  const compose = loadCjs(join(TASKS, 'views/narrow/compose.cjs'), { react: rt.React })({
    React: rt.React, Icon, txt: SEC.txt, todayISO: SEC.todayISO, addDays: SEC.addDays,
  });
  const tables = [{ id: '1', name: '工作', path: '工作' }, { id: '2', name: '生活', path: '生活' }];
  rt.mount(compose.ComposeScreen, {
    lang: 'zh', mode: 'create', draft: null, tables, api,
    onDraft() {}, onCancel() {}, onSaved(message) { this.saved = message; },
  });
  assert.match(byClass(rt.tree, 'wbn-step')[0].children[0], /^1\/3/);
  assert.equal(byClass(rt.tree, 'wbn-field').length, 1, '第一步只有一个字段组：标题 + 描述');
  typeInto(rt, byClass(rt.tree, 'wbn-input')[0], '窄屏新建');
  click(rt, findAll(rt.tree, (node) => node.props['data-wb-action'] === 'compose-next')[0]);
  assert.match(byClass(rt.tree, 'wbn-step')[0].children[0], /^2\/3/, '第二步是时间与优先级');
  assert.ok(byClass(rt.tree, 'wbn-quick-dates')[0], '日期用「今天/明天/本周末」大按钮');
  click(rt, findAll(rt.tree, (node) => node.props['data-wb-action'] === 'compose-next')[0]);
  assert.match(byClass(rt.tree, 'wbn-step')[0].children[0], /^3\/3/, '第三步是归属');
  assert.equal(byClass(rt.tree, 'wbn-table').length, 2, '归属是真实表的单选清单');
  click(rt, byClass(rt.tree, 'wbn-table')[1]);
  click(rt, findAll(rt.tree, (node) => node.props['data-wb-action'] === 'compose-save')[0]);
  await new Promise((resolve) => setTimeout(resolve, 10));
  const create = calls.find((call) => call.action === 'tasks.create');
  assert.ok(create, '保存调 tasks.create');
  assert.equal(create.args.title, '窄屏新建');
  assert.equal(create.args.tableId, '2');
}

// ---------- ⑤ 统计：窄档 KPI 两列、表格不出横向滚动 ----------
{
  const charts = loadCjs(join(TASKS, 'stats/charts.cjs'), { react: createReact().React });
  const css = charts.stylesFor('wbt');
  assert.match(css, /\.wbt-stats-narrow \.wbt-kpis[^{]*\{[^}]*grid-template-columns:repeat\(2/, '窄档 KPI 两列');
  assert.match(css, /\.wbt-stats-narrow \.wbt-table-scroll[^{]*\{[^}]*overflow-x:visible/, '窄档表格不横向滚动');
}

// ---------- ⑥ 换壳不重发请求：状态在壳之上 ----------
{
  const api = {
    calls: [],
    call(action) { api.calls.push(action); return Promise.resolve({ ok: true, result: { items: [], total: 0, pageNumber: 1, pageSize: 20, hasMore: false } }); },
    subscribe() { return () => {}; },
  };
  const COPY = loadCjs(join(TASKS, 'ui/copy.cjs'), {});
  // 必须只加载一份状态层：模块级续态表按 api 实例定键，两份模块实例等于两个进程。
  const useTasksState = loadCjs(join(TASKS, 'views/layouts/tasks-state.cjs'), { react: createReact().React });
  function probe(rt) {
    const ctx = {
      React: rt.React, api, cfg: {}, viewParams: {}, lang: 'zh', t: COPY.zh,
      allTables: () => [], treeWalk: () => [], cx: (...list) => list.filter(Boolean).join(' '), Icon,
      TreeNode: () => null, TagFilter: () => null, injectCss: () => {}, compact: true,
    };
    function StateProbe() {
      const model = useTasksState(ctx);
      return rt.React.createElement('div', { className: 'wbn-probe', 'data-page': String(model.pageNumber) });
    }
    return StateProbe;
  }
  const rt = createReact();
  Icon.rt = rt;
  rt.mount(probe(rt), {});
  await new Promise((resolve) => setTimeout(resolve, 20));
  const first = api.calls.filter((action) => action === 'tasks.list').length;
  assert.ok(first >= 1, '首轮要真的取数');
  // 等价宿主换壳：同一 api、同一视图参数，第二个壳挂上来读缓存，不再补一条列表请求。
  const rt2 = createReact();
  Icon.rt = rt2;
  rt2.mount(probe(rt2), {});
  await new Promise((resolve) => setTimeout(resolve, 20));
  assert.equal(api.calls.filter((action) => action === 'tasks.list').length, first, '换壳重挂不应再打一次 tasks.list（新订阅者补一条会在这里显形）');
}

// ---------- ⑦ 屏栈在壳之上：换壳后详情屏还在 ----------
{
  // 两个壳必须是同一份模块实例（真实宿主是同一份打包产物），共用 cache 才能读到同一份 nav。
  const shared = new Map();
  const navApi = { tag: 'nav-shared' };
  const a = loadFlow('single', shared);
  a.rt.mount(a.Flow, { model: makeModel({ api: navApi }), lang: 'zh' });
  click(a.rt, findAll(a.rt.tree, (node) => hasClass(node, 'wbn-main'))[0]);
  assert.equal(byClass(a.rt.tree, 'wbn-seg').length, 5);
  // 宿主换档：双层列表壳挂上来，屏栈与选中项从 nav 里读回，主平面让位给屏。
  const b = loadFlow('two-tier', shared);
  b.rt.mount(b.Flow, { model: makeModel({ api: navApi }), lang: 'zh' });
  assert.equal(byClass(b.rt.tree, 'wbn-seg').length, 5, '换到双层列表后详情屏还在');
  assert.equal(byClass(b.rt.tree, 'wbn-crow').length, 0, '有屏时主平面让位给屏栈');
  // 退屏回到列表：同一份 nav 的返回栈，双层列表的分组又回来了。
  const close = findAll(b.rt.tree, (node) => node.props['data-wb-action'] === 'detail-back')[0];
  assert.ok(close, '详情顶栏有返回');
  click(b.rt, close);
  assert.equal(byClass(b.rt.tree, 'wbn-crow').length, 5, '返回后回到双层列表');
}

console.log('tasks narrow v2: OK');
