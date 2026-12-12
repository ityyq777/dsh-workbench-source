import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const HostVariants = require('../../../packages/shell/client/host/host-variants.cjs');
const HostAuditPage = require('../../../packages/shell/client/pages/audit/audit-page.cjs').HostAuditPage;
const locale = require('../../../packages/shell/client/locale/locale.cjs').zh;
const slots = []; let cursor = 0; let cleanup; const queue = [];
const react = {
  Fragment: 'fragment',
  useState(value) { const i = cursor++; if (!(i in slots)) slots[i] = value; return [slots[i], next => { slots[i] = typeof next === 'function' ? next(slots[i]) : next; }]; },
  useRef(value) { const i = cursor++; return slots[i] ||= { current: value }; },
  useEffect(fn) { const i = cursor++; if (!(i in slots)) { slots[i] = true; cleanup = fn(); } },
};
const jsx = { jsx: (type, props) => ({ type, props }), jsxs: (type, props) => ({ type, props }) };
const originalFetch = globalThis.fetch;
globalThis.fetch = url => new Promise((resolve, reject) => queue.push({ url: new URL(url, 'http://localhost'), resolve, reject }));
const t = key => locale[key] || key;
const walk = node => Array.isArray(node) ? node.flatMap(walk) : node && typeof node === 'object' ? [node, ...walk(node.props && node.props.children)] : [];
const text = node => Array.isArray(node) ? node.map(text).join('') : node && typeof node === 'object' ? text(node.props && node.props.children) : String(node ?? '');
// 容器只产出「变体入口」，这里照 PageHost 的两步把它展开成具体壳：先裁决变体，再画元素树。
const draw = (opts = {}) => {
  cursor = 0;
  const page = HostAuditPage({
    jsx, React: react, h: jsx.jsx, t, lang: 'zh',
    display: opts.display || { width: 1280 },
    preferences: opts.preferences || {},
    api: {},
    head: (title, desc) => jsx.jsxs('div', { className: 'wb-head', children: [title, desc] }),
    onBack() {},
  });
  const shell = HostVariants.PageHost(page.props);
  return { shell, tree: shell.type(shell.props) };
};
const tree = () => draw().tree;
// 共享下拉是函数组件：树里看到的是它自己（props 带 value/onChange），不是内部按钮。
const field = (node, label) => walk(walk(node).find(n => n.type === 'label' && text(n).startsWith(label)))
  .find(n => n.type === 'input' || n.type === 'select' || typeof n.type === 'function');
const change = (label, value) => field(tree(), label).props.onChange({ target: { value } });
const button = label => walk(tree()).find(n => n.type === 'button' && text(n) === label);
const settle = async () => { for (let i = 0; i < 12; i++) await Promise.resolve(); };
const result = (ok, total = 1) => ({ ok: true, page: 1, total, records: total ? [{ id: 'r', at: 1, actor: 'ui', action: 'test.action', ok, args: '{}' }] : [], stats: { total: 1089, failed: 8 } });
const finish = async (job, data) => { job.resolve({ json: async () => data }); await settle(); };
const panelsOf = node => walk(node).find(n => n.props && n.props.store && typeof n.props.store.push === 'function').props.store;
try {
  draw(); const initial = queue.shift(); assert.equal(initial.url.searchParams.has('ok'), false);
  await finish(initial, result(true, 1089));
  change('结果', 'false'); const failed = queue.shift(); assert.equal(failed.url.searchParams.get('ok'), 'false');
  assert.equal(walk(tree()).filter(n => n.type === 'tbody').length, 0, 'old records disappear during loading');
  change('结果', 'true'); const success = queue.shift();
  await finish(success, result(true, 1081)); await finish(failed, result(false, 8));
  assert.ok(text(tree()).includes('共 1081')); assert.ok(!text(tree()).includes('✗'));
  assert.ok(text(tree()).includes('不受上方筛选影响'));
  change('结果', 'false'); const stale = queue.shift(); change('结果', 'true'); const latest = queue.shift();
  stale.reject(new Error('stale failure')); await settle(); assert.equal(button('…').props.disabled, true);
  await finish(latest, result(true, 1081)); assert.ok(!text(tree()).includes('stale failure'));
  for (const [label, key, value] of [['action 前缀','actionPrefix','tasks.'],['入口','actor','agent'],['关键字','q','needle'],['起始日期','since','2026-01-01'],['结束日期','until','2026-12-31']]) {
    change(label, value); const job = queue.shift(); assert.equal(job.url.searchParams.get(key), value); assert.equal(job.url.searchParams.get('page'), '1'); await finish(job, result(true, 0));
  }
  assert.ok(text(tree()).includes('当前筛选无记录')); assert.ok(text(tree()).includes('结果=成功'));
  button('清除筛选').props.onClick(); const cleared = queue.shift(); for (const key of ['ok','actor','q','since','until','actionPrefix']) assert.equal(cleared.url.searchParams.has(key), false);
  await finish(cleared, result(true, 1089)); assert.equal(field(tree(), '结果').props.value, '');
  const form = walk(tree()).find(n => n.type === 'form'); let prevented = false;
  form.props.onSubmit({ preventDefault() { prevented = true; } }); assert.ok(prevented); await finish(queue.shift(), result(true, 1089));
  button('下一页').props.onClick(); assert.equal(queue[0].url.searchParams.get('page'), '2'); await finish(queue.shift(), { ...result(true, 1089), page: 2 });
  change('结果', 'false'); assert.equal(queue[0].url.searchParams.get('page'), '1'); await finish(queue.shift(), result(false, 8));
  const row = walk(tree()).find(n => n.props.className === 'wb-audit-row'); row.props.onKeyDown({ key: 'Enter', preventDefault() {} });
  assert.equal(walk(tree()).find(n => n.props.className === 'wb-audit-row').props['aria-expanded'], true);
  change('结果','true'); queue.shift().reject(new Error('latest failure')); await settle();
  assert.ok(text(tree()).includes('latest failure')); assert.equal(button('查询').props.disabled, false);
  walk(tree()).find(n => n.type === 'form').props.onSubmit({ preventDefault() {} }); await finish(queue.shift(), result(true, 1081));
  change('结果','true'); const unmounted = queue.shift(); cleanup(); const before = JSON.stringify(slots); await finish(unmounted, result(true, 5)); assert.equal(JSON.stringify(slots), before);
  slots.length = 0; draw(); assert.equal(queue.shift().url.searchParams.has('ok'), false); cleanup();

  // 页大小来自宿主配置 ui.auditPageSize，非法值回落 50。
  for (const [pref, size] of [[20, '20'], [200, '200'], [null, '50'], [33, '50']]) {
    slots.length = 0;
    const preferred = draw({ preferences: pref === null ? {} : { 'ui.auditPageSize': pref } });
    assert.equal(queue.shift().url.searchParams.get('pageSize'), size);
    cleanup();
  }

  // 窄档（≤519）：筛选六项进底部抽屉、记录进卡片流、点卡进全屏详情——都不在主平面。
  slots.length = 0;
  const narrow = draw({ display: { width: 390 } });
  assert.equal(narrow.shell.props.variant, 'audit.narrow');
  assert.equal(narrow.shell.type, require('../../../packages/shell/client/pages/audit/audit-narrow.cjs').auditNarrow);
  assert.match(narrow.tree.props.className, /wbh-page wbh-audit/);
  assert.equal(narrow.tree.props['data-wb-variant'], 'audit.narrow');
  await finish(queue.shift(), result(true, 1089));
  const narrowTree = draw({ display: { width: 390 } }).tree;
  assert.equal(walk(narrowTree).filter(n => n.type === 'table').length, 0, '窄档不渲染表格');
  assert.equal(walk(narrowTree).filter(n => n.type === 'form').length, 0, '窄档主平面没有筛选表单');
  const filterEntry = walk(narrowTree).find(n => n.type === 'button' && n.props['data-wb-action'] === 'audit-open-filters');
  assert.ok(filterEntry, '顶栏留一个筛选入口');
  const store = panelsOf(narrowTree);
  filterEntry.props.onClick();
  assert.equal(store.depth(), 1, '筛选进抽屉，不占主平面');
  assert.equal(store.top().kind, 'bottom');
  const filterBody = store.top().render({ close() { store.pop(); } });
  const filterFields = walk(filterBody).filter(n => n.type === 'label').map(n => text(n));
  for (const name of ['action 前缀', '入口', '结果', '关键字', '起始日期', '结束日期']) assert.ok(filterFields.some(s => s.startsWith(name)), '抽屉里要有 ' + name);
  store.pop();
  assert.equal(store.depth(), 0);
  const card = walk(draw({ display: { width: 390 } }).tree).find(n => n.type === 'button' && /wbh-audit-card/.test(n.props.className || ''));
  assert.ok(card, '一条记录一张卡');
  const recordStore = panelsOf(narrow.tree);
  card.props.onClick();
  assert.equal(recordStore.depth(), 1, '点卡进抽屉看全字段');
  assert.equal(recordStore.top().kind, 'full');
  const detail = recordStore.top().render({ close() { recordStore.pop(); } });
  const detailText = text(detail);
  // 抽屉内容统一走共享 drawer-sheet：根节点 .wbdrawer，不再复用页级 .wbh-main（它会横滚）。
  assert.equal(String(detail.props.className || ''), 'wbdrawer wbdrawer-audit', '记录详情要挂共享抽屉容器');
  assert.equal(walk(detail).filter(n => n.props && n.props.className === 'wbh-main').length, 0, '抽屉里不应再出现 .wbh-main');
  assert.equal(walk(filterBody).filter(n => /wbdrawer-foot/.test(String((n.props && n.props.className) || ''))).length, 1, '筛选动作常驻底条，滚到一半也能提交');
  for (const name of ['时间', '入口', 'action', '结果', '目标', '耗时']) assert.ok(detailText.includes(name), '详情要有 ' + name);
  cleanup();
  console.log('AUDIT UI PASS: automatic filters, latest response/error/loading, labels, global stats, empty/clear, pagination, submit, row keyboard, unmount, default reset, page-size preference, narrow filter drawer and record detail drawer');
} finally { globalThis.fetch = originalFetch; }
