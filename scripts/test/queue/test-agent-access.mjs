import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

// 两次启动使用同一临时库，不读取用户的权限设置或业务数据。
const home = mkdtempSync(join(tmpdir(), 'wb-agent-access-'));
process.env.WB_HOME = home;
const shell = await import('../../../packages/shell/lib/index.js');
const tags = await import('../../../packages/addons/tags/lib/index.js');
const contacts = await import('../../../packages/addons/contacts/lib/index.js');
const vault = await import('../../../packages/addons/vault/lib/index.js');
function boot() {
  const cleanups = [];
  let host, tool, route;
  const ctx = {
    webServer: { register: r => { if (r.path === '/workbench/api') route = r; return () => {}; } }, tools: { register: def => { tool = def; } },
    connection: { requestRejection() {} }, provide: (name, value) => { if (name === 'workbench') host = value; },
    effect: fn => { const d = fn(); if (typeof d === 'function') cleanups.push(d); },
  };
  shell.apply(ctx);
  for (const addon of [tags, contacts, vault]) addon.apply({ workbench: host, effect: ctx.effect, log: () => {} });
  async function call(name, args = {}, origin = 'agent') {
    if (origin === 'plugin') return (await host.invoke(name, args)).result;
    if (origin === 'agent') {
      const { text } = await tool.execute({ action: name, args }, { agent: { session: { id: "fixture" } } });
      if (text.startsWith('错误')) throw new Error(text);
      return text;
    }
    const owner = host.actionNames().find(x => x.name === name).domainId;
    let result;
    await route.handler({ method: 'POST', url: '/workbench/api/domains/' + owner + '/actions/' + name,
      headers: {}, async *[Symbol.asyncIterator]() { yield Buffer.from(JSON.stringify(args)); } },
    { writeHead() {}, end(text) { result = JSON.parse(text); } });
    if (!result.ok) throw new Error(result.error);
    return result.result;
  }
  return { call, tool, host, close: () => cleanups.reverse().forEach(fn => fn()) };
}
const action = 'tags.create', contact = 'contacts.create', setter = 'actions.setActionOrigins';
let env, db;
try {
  env = boot();
  db = new DatabaseSync(join(home, 'workbench.db'));
  const assertNoChangeLog = () => assert.equal(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='sync_change_log'").get().n, 0, '变更日志表已下线');
  const set = (origins, target = action, origin = 'ui') => env.call(setter, { action: target, origins }, origin);
  // 清单统一走宿主注册表（插件已不再注册 <域>.actionSchema）；meta action 走 host.invoke，
  // 避免测试里的路由按「业务域名 → owner」定位时找不到 actions.list 的属主。
  const entries = async (name, origin = 'ui') =>
    name === 'actions.list'
      ? (await env.host.invoke('actions.list', { detail: true }, 'ui')).result.actions
      : (await env.call(name, {}, origin)).actions;
  const find = (list, name) => list.find(x => x.name === name);
  // 插件路径直接把 Error 抛出来（带 code），工具路径把 code 拼进文本：两种都认。
  const denied = async (promise) => {
    try { await promise; } catch (error) { return error; }
    throw new Error('期望被 ACTION_ORIGIN_DENIED 拦下，但调用成功了');
  };
  const isDenied = (error) =>
    !!error && (error.code === 'ACTION_ORIGIN_DENIED' || /ACTION_ORIGIN_DENIED/.test(String(error.message)));

  // 1) 声明默认值：没写 origins 的默认放行 ui/plugin/agent（sync 要显式声明）；写了 ["ui"] 的只给界面。
  assert.deepEqual(find(await entries('actions.list', 'ui'), action).origins, ['ui', 'plugin', 'agent']);
  // contacts 这类「写操作」：本身支持 agent，但默认只给界面（originsDefault）。
  const contactEntry = find(await entries('actions.list', 'ui'), contact);
  assert.deepEqual(contactEntry.origins, ['ui']);
  assert.deepEqual(contactEntry.originsDeclared, ['ui', 'agent']);
  assert.deepEqual(contactEntry.originsDefault, ['ui']);
  assert.ok(isDenied(await denied(env.call(contact, { name: '默认禁止 agent' }))));
  // 插件来源不在声明上界里：数组闸门先拦。
  assert.ok(isDenied(await denied(env.call(contact, { name: '插件也调不动' }, 'plugin'))));

  // 2) 支持 agent 但默认关闭：界面可以打开，打开后 agent 能过数组闸门（域内规则仍生效）。
  await set(['ui', 'agent'], contact);
  assert.deepEqual(find(await entries('actions.list', 'ui'), contact).origins, ['ui', 'agent']);
  // 上界之外仍然配不进去（contacts 只声明了 ui/agent，sync 越界）。
  await assert.rejects(env.call(setter, { action: contact, origins: ['ui', 'sync'] }, 'ui'), /不支持/);
  await set(['ui'], contact);
  assert.deepEqual(find(await entries('actions.list', 'ui'), contact).origins, ['ui']);

  // 3) 收窄 tags.create：只给界面，agent 从此在发现与调用两条路上都看不到它；权限改动不写同步。
  await set(['ui'], action);
  assertNoChangeLog();
  assert.deepEqual(find(await entries('actions.list', 'ui'), action).origins, ['ui']);
  // agent 视角只能走工具（host.invoke 固定 plugin 来源）：清单一句话渲染，靠文本判断可见性。
  const agentList = (await env.tool.execute({ action: 'actions.list', args: { detail: false, domain: 'wb-addon-tags' } }, { agent: { session: { id: 'fixture' } } })).text;
  assert(!agentList.includes(action), 'agent 的 actions.list 不应再列出被收窄的 action');
  assert(agentList.includes('tags.list'), '同域其它 action 仍应可见');
  await assert.rejects(env.call('actions.help', { action }));
  // 默认声明里没有 sync：想放开同步同样越界。
  await assert.rejects(env.call(setter, { action, origins: ['ui', 'sync'] }, 'ui'), /不支持/);
  assert.ok(isDenied(await denied(env.call(action, { name: '不应创建' }))));
  assert.match((await env.tool.execute({ action, args: { name: '工具也不应创建' } }, { agent: { session: { id: "fixture" } } })).text, /ACTION_ORIGIN_DENIED/);

  // 4) 权限不可自授：agent 改不了任何 action 的来源；来源设置自身的数组被钉死为 ui。
  await assert.rejects(set(['ui', 'agent'], action, 'agent'));
  await assert.rejects(set(['ui', 'agent'], setter));
  await assert.rejects(set([], action));
  assertNoChangeLog();

  // 5) 界面自身不受影响；被拦的调用留下审计。
  await env.call(action, { name: '界面可创建' }, 'ui');
  const audit = (await env.call('audit.list', { action }, 'ui')).records;
  assert(audit.some(x => x.actor === 'ui' && x.ok));
  assert(audit.some(x => x.actor === 'agent' && !x.ok));

  // 6) 覆盖存在本机 meta：重启后仍生效。
  env.close(); env = boot();
  assert.ok(isDenied(await denied(env.call(action, { name: '跨重启仍关闭' }))));
  await set(['ui', 'plugin', 'agent'], action);
  assertNoChangeLog();
  await env.call(action, { name: '恢复后可创建' });
  // 7) 跨插件后台调用：保险箱的后台动作必须对 plugin 开放（邮件同步取凭据走的就是这条路径）。
  const leaseEntry = find(await entries('actions.list', 'ui'), 'vault.lease');
  assert.deepEqual(leaseEntry.origins, ['plugin']);
  assert.deepEqual(leaseEntry.originsDeclared, ['plugin']);
  const leaseError = await denied(env.call('vault.lease', { id: 'sec_missing', purpose: 'test' }, 'plugin'));
  assert.ok(leaseError, 'vault.lease 在 plugin 来源下应进入实现');
  assert.ok(!isDenied(leaseError), 'vault.lease 不应被来源闸门拦下：' + (leaseError && leaseError.message));

  console.log('PASS: 来源数组默认值、工具与发现过滤、界面可放开/收窄、权限不可自授、审计、重启持久化、无同步写入');
} finally {
  db?.close(); env?.close();
  if (dirname(home) === tmpdir() && home.split('/').pop().startsWith('wb-agent-access-')) rmSync(home, { recursive: true, force: true });
}
