/**
 * 客户端查询层与 action→domain 路由的回归测试。
 *
 * 覆盖父任务验收里的五条：
 * ① 同一 action、同参数并发两次只发一条请求；
 * ② 最后一个使用者卸载时 abort 在途请求；
 * ③ 域不存在 / action 未注册时错误可读（带域与 action 上下文）；
 * ④ domain 事件只失效命中的查询，同一窗口内合并成一轮；
 * ⑤ 断线恢复后补一轮兜底全量。
 *
 * 另外校验路由改造本身：归属来自宿主 schema 快照，缺失才回退前缀规则并告警。
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { createRenderer, textOf, React as ReactStub } from '../../shared/test-react.mjs';

const ROOT = new URL('../../..', import.meta.url).pathname;
const require = createRequire(import.meta.url);

// 测试桩必须在 query.cjs 之前装好（query.cjs 顶层 require("react")）。
const createActionRoutes = require(join(ROOT, 'packages/shell/client/pages/actions/action-routes.cjs'));
const query = require(join(ROOT, 'packages/addons/lib/client/query.cjs'));

function makeClock() {
  let now = 0;
  const timers = new Map();
  let nextId = 1;
  return {
    now: () => now,
    tick: (ms) => { now += ms; },
    setTimeout: (fn) => { const id = nextId++; timers.set(id, fn); return id; },
    clearTimeout: (id) => { timers.delete(id); },
    pendingTimers: () => timers.size,
  };
}

const settle = () => new Promise((resolve) => setImmediate(resolve));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

// ── 一、action→domain 路由 ────────────────────────────────────────────────
async function testRouting() {
  const warnings = [];
  const fetched = [];
  const schema = {
    ok: true,
    actions: [
      { name: 'mail.messageList', domain: 'wb-addon-mail' },
      { name: 'tags.dataTables', domain: 'wb-addon-storage' },
    ],
  };
  const registry = new Map([['wb-addon-tags', {}], ['wb-addon-mail', {}]]);
  const routes = createActionRoutes({
    fetch: async (path) => {
      fetched.push(path);
      return { json: async () => schema };
    },
    registry,
    warn: (message) => warnings.push(message),
    now: () => 0,
  });

  // 关键回归：tags.* 的归属是 storage，旧前缀规则会错发到 wb-addon-tags。
  assert.equal(routes.legacyTarget('wb-addon-tasks', 'tags.dataTables'), 'wb-addon-tags', '旧规则确实会猜错');
  assert.equal(await routes.targetFor('wb-addon-tasks', 'tags.dataTables'), 'wb-addon-storage', '应按注册表归属路由');
  assert.equal(await routes.targetFor('wb-addon-tasks', 'mail.messageList'), 'wb-addon-mail', '跨域按注册表路由');
  // 快照命中后不再重复请求 schema。
  assert.equal(fetched.length, 1, 'schema 快照应复用');
  // 宿主元 action 不查表，直连 wb-shell。
  assert.equal(await routes.targetFor('wb-addon-tasks', 'wb.configCenterGet'), 'wb-shell');
  // 表里没有的 action：回退旧行为并告警一次。
  const fallback = await routes.targetFor('wb-addon-tasks', 'unknown.thing');
  assert.equal(fallback, 'wb-addon-tasks');
  await routes.targetFor('wb-addon-tasks', 'unknown.thing');
  const fallbackWarns = warnings.filter((m) => m.includes('回退旧前缀'));
  assert.equal(fallbackWarns.length, 1, '同一个 action 的回退只告警一次');
  assert.match(fallbackWarns[0], /unknown\.thing/, '告警里应点名缺失的 action');
  // domains-changed 后 reset，重新读注册表。
  routes.reset();
  await routes.targetFor('wb-addon-tasks', 'tags.dataTables');
  assert.equal(fetched.length, 2, 'reset 之后应重新读取 schema');

  // schema 不可用时不能阻断业务调用：回退旧前缀。
  const down = createActionRoutes({
    fetch: async () => { throw new Error('offline'); },
    registry,
    warn: () => {},
    now: () => 0,
  });
  assert.equal(await down.targetFor('wb-addon-mail', 'mail.messageList'), 'wb-addon-mail');
  assert.equal(await down.targetFor('wb-addon-mail', 'tags.dataTables'), 'wb-addon-tags');
  // 非 JSON 响应（测试沙箱的极简 fetch 桩）也要安全降级。
  const malformed = createActionRoutes({ fetch: async () => ({ ok: true }), registry, warn: () => {}, now: () => 0 });
  assert.equal(await malformed.targetFor('wb-addon-tasks', 'tasks.list'), 'wb-addon-tasks');

  // 源码里不应再出现 `"wb-addon-" + name` 这种拼前缀的路由代码。
  const source = readFileSync(join(ROOT, 'packages/shell/client/client.src.cjs'), 'utf8');
  assert.ok(!/"wb-addon-"\s*\+\s*name/.test(source), 'client.src.cjs 不应再按前缀拼域 id');
  assert.ok(source.includes('actionRoutes.targetFor'), 'client.src.cjs 应走 action-routes');
}

// ── 二、查询层核心 ───────────────────────────────────────────────────────
function makeApi(handler) {
  const api = {
    domainId: 'wb-addon-tasks',
    calls: [],
    call: (action, args, opts) => {
      api.calls.push({ action, args, opts });
      return handler(action, args, opts);
    },
    subscribe: () => () => {},
    onConnection: () => () => {},
    isConnected: () => true,
  };
  return api;
}

async function testConcurrentDedupe() {
  const clock = makeClock();
  const layer = query.createQueryLayer(clock);
  let calls = 0;
  const gate = deferred();
  const api = makeApi(() => { calls += 1; return gate.promise; });
  layer.bind(api);

  const spec = { action: 'tasks.list', args: { pageNumber: 1, pageSize: 20 } };
  const a = layer.observe(spec);
  const b = layer.observe(spec);
  a.retain();
  b.retain();
  await Promise.resolve();
  assert.equal(calls, 1, '① 同参数并发只应发一条请求');
  assert.equal(b.snap.fetching, true);

  gate.resolve({ ok: true, result: { records: [], total: 0 } });
  await settle();
  assert.equal(a.snap.status, 'success');
  assert.equal(a.snap.data.total, 0);
  assert.equal(calls, 1);
  // 参数顺序不同但内容相同 → 同一个缓存键。
  const c = layer.observe({ action: 'tasks.list', args: { pageSize: 20, pageNumber: 1 } });
  assert.equal(c.key, a.key);
  a.release();
  b.release();
  c.release();
}

async function testAbortOnRelease() {
  const clock = makeClock();
  const layer = query.createQueryLayer(clock);
  let signal = null;
  const api = makeApi((action, args, opts) => {
    signal = opts && opts.signal;
    return new Promise(() => {}); // 永不返回，模拟慢请求
  });
  layer.bind(api);
  const handle = layer.observe({ action: 'tasks.list', args: { pageNumber: 2 } });
  handle.retain();
  assert.ok(signal, '应把 AbortSignal 交给 api.call');
  assert.equal(signal.aborted, false);
  handle.release();
  assert.equal(signal.aborted, true, '② 卸载（最后一个使用者释放）应 abort 在途请求');

  // 还有别的使用者时不能误杀共享请求。
  const h1 = layer.observe({ action: 'tasks.tree', args: {} });
  const h2 = layer.observe({ action: 'tasks.tree', args: {} });
  h1.retain();
  h2.retain();
  const sharedSignal = signal;
  assert.equal(api.calls.filter((c) => c.action === 'tasks.tree').length, 1, '共享键只发一条请求');
  h1.release();
  assert.equal(sharedSignal.aborted, false, '仍有使用者时不应 abort');
  h2.release();
  assert.equal(sharedSignal.aborted, true, '最后一个使用者释放后 abort');
}

async function testReadableError() {
  const clock = makeClock();
  const layer = query.createQueryLayer(clock);
  const api = makeApi(async () => ({ ok: false, error: '业务插件未注册该 action：tasks.list' }));
  layer.bind(api);
  const handle = layer.observe({ action: 'tasks.list', args: {} });
  handle.retain();
  await settle();
  assert.equal(handle.snap.status, 'error');
  assert.match(handle.snap.error, /域 wb-addon-tasks/, '③ 错误应带目标域');
  assert.match(handle.snap.error, /未注册该 action/, '③ 错误应保留服务端原因');
  handle.release();
}

async function testEventInvalidation() {
  const clock = makeClock();
  const layer = query.createQueryLayer(clock);
  const calls = [];
  const api = makeApi(async (action, args) => { calls.push(args.groupId || 't'); return { ok: true, result: { groupId: args.groupId || 't' } }; });
  layer.bind(api);

  const matchGroup = (data, args) => !data || !data.groupId || data.groupId === args.groupId;
  const g1 = layer.observe({ action: 'tasks.list', args: { groupId: 'g1' }, invalidateOn: [{ event: 'tasks-changed', match: matchGroup }] });
  const g2 = layer.observe({ action: 'tasks.list', args: { groupId: 'g2' }, invalidateOn: [{ event: 'tasks-changed', match: matchGroup }] });
  g1.retain();
  g2.retain();
  await settle();
  const before = calls.length;
  assert.equal(before, 2);

  const hits = layer.handleEvent({ domainId: 'wb-addon-tasks', event: 'tasks-changed', data: { groupId: 'g1' } });
  assert.equal(hits, 1, '④ 只有命中的查询被标记失效');
  assert.equal(calls.length, before, '事件不应立刻打请求，先合并进窗口');
  // 同一窗口内重复事件不叠加轮次。
  layer.handleEvent({ domainId: 'wb-addon-tasks', event: 'tasks-changed', data: { groupId: 'g1' } });
  layer.flush();
  assert.equal(calls.length, before + 1, '④ 单次事件最多一轮、只重取命中的 key');
  assert.equal(calls[calls.length - 1], 'g1');
  assert.equal(layer.stats().rounds, 1);

  // 不相关的事件不触发任何请求。
  layer.handleEvent({ domainId: 'wb-addon-mail', event: 'mail.synced', data: { accountId: 'a1' } });
  layer.flush();
  assert.equal(calls.length, before + 1);
  g1.release();
  g2.release();
}

async function testReconnectRefetch() {
  const clock = makeClock();
  const layer = query.createQueryLayer(clock);
  let calls = 0;
  const api = makeApi(async () => { calls += 1; return { ok: true, result: {} }; });
  layer.bind(api);
  const a = layer.observe({ action: 'tasks.list', args: {} });
  a.retain();
  await settle();
  const base = calls;
  layer.setConnected(false);
  layer.setConnected(true);
  assert.equal(layer.stats().pending, 1, '⑤ 重连后应把被观察的查询排进兜底轮');
  layer.flush();
  assert.equal(calls, base + 1, '⑤ 断线恢复补一轮兜底全量');
  // 再次连上不重复补（没有新的断线）。
  layer.setConnected(true);
  layer.flush();
  assert.equal(calls, base + 1);
  a.release();
}

// ── 三、hook 冒烟：useQuery 在极简 React 渲染器下能拿到数据 ──────────────
function testHookSmoke() {
  const { useQuery } = query;
  const api = makeApi(async (action) => (action === 'vault.status'
    ? { ok: true, result: { initialized: true, locked: false } }
    : { ok: false, error: '未知 action' }));
  const paint = createRenderer();
  function Panel(props) {
    const q = useQuery(ReactStub, props.api, { action: 'vault.status', args: {} }, {});
    if (q.error) return ReactStub.createElement('div', null, 'err:' + q.error);
    if (q.loading) return ReactStub.createElement('div', null, 'loading');
    return ReactStub.createElement('div', null, 'ok:' + String(q.data && q.data.initialized));
  }
  const first = paint(Panel, { api });
  assert.match(textOf(first), /loading/);
  return settle()
    .then(() => {
      const second = paint(Panel, { api });
      assert.match(textOf(second), /ok:true/, 'useQuery 应在数据到达后渲染结果');
    });
}

await testRouting();
await testConcurrentDedupe();
await testAbortOnRelease();
await testReadableError();
await testEventInvalidation();
await testReconnectRefetch();
await testHookSmoke();
console.log('CLIENT QUERY TEST PASS: 路由映射、并发去重、卸载 abort、可读错误、事件失效合并、重连兜底、hook 冒烟');
