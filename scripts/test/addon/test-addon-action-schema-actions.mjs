// 插件不再自带 Action 清单副本：<域>.actionSchema 这个「自证清单」action 已删除，
// 清单统一从宿主注册表读（actions.list(detail=true)）。本测试同时守住两件事：
//   ① 每个插件确实不再注册 actionSchema，且真实 action 数量/契约没变；
//   ② 宿主 actions.list 能给出完整清单（名称/描述/input/origins），Action 页不缺数据。
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { createActions } from '../../../packages/shell/lib/actions/actions.js';
import { setup as setupTasks } from '../../../packages/addons/tasks/lib/index.js';
import { setup as setupTags } from '../../../packages/addons/tags/lib/index.js';
import { setup as setupSites } from '../../../packages/addons/sites/lib/index.js';
import { setup as setupStorage } from '../../../packages/addons/storage/lib/index.js';

function boot(setup, version) {
  const db = new DatabaseSync(':memory:');
  const actions = new Map();
  const api = {
    db,
    addon: { version },
    log() {},
    hasDomain: () => false,
    emit() {},
    action: (name, def) => actions.set(name, def),
  };
  setup(api);
  return { db, actions };
}

const cases = [
  { module: 'tasks', domain: 'wb-addon-tasks', version: '9.9.1', sample: 'tasks.list' },
  { module: 'tags', domain: 'wb-addon-tags', version: '9.9.2', sample: 'tags.list' },
  { module: 'sites', domain: 'wb-addon-sites', version: '9.9.3', sample: 'sites.list' },
  { module: 'storage', domain: 'wb-addon-storage', version: '9.9.4', sample: 'storage.list' },
];
const setups = { tasks: setupTasks, tags: setupTags, sites: setupSites, storage: setupStorage };

const domains = new Map();
for (const c of cases) {
  const env = boot(setups[c.module], c.version);
  const copy = c.module + '.actionSchema';
  assert.equal(env.actions.has(copy), false, copy + ' 不应再由插件注册（2026-12 起删副本）');
  assert.ok(env.actions.size > 5, c.module + ' 应有真实 action');
  assert.ok(env.actions.has(c.sample), c.module + ' 应注册 ' + c.sample);
  domains.set(c.domain, {
    def: { id: c.domain, title: c.module, version: c.version, tables: [], sync: { enabled: false } },
    actions: env.actions,
    error: null,
  });
}

// 宿主注册表：一次 actions.list(detail=true) 就能拿到全部清单（Action 页的唯一数据源）。
const api = createActions({
  domains,
  SHELL_VERSION: '9.9.9-test',
  publicInfo: (rec) => ({ id: rec.def.id, title: rec.def.title, version: rec.def.version, enabled: true, error: null }),
  audit: { record: () => 0, list: () => ({}), get: () => null, stats: () => ({}) },
  clock: { now: () => 0 },
  emit: () => {},
  db: null,
});
const list = await api.invoke('actions.list', { detail: true }, 'ui');
const entries = list.result.actions || [];
assert.ok(entries.length > 20, '宿主清单应包含全部插件 action');
for (const c of cases) {
  const mine = entries.filter((a) => String(a.name).startsWith(c.module + '.'));
  assert.ok(mine.length > 5, c.module + ' 的 action 应全部出现在宿主清单');
  assert.equal(entries.some((a) => a.name === c.module + '.actionSchema'), false, '清单不应再出现 ' + c.module + '.actionSchema');
  for (const a of mine) {
    assert.equal(a.domain, c.domain, a.name + ' 的域必须是本域');
    assert.equal(typeof a.description, 'string');
    assert.ok(a.input && typeof a.input === 'object', a.name + ' 必须带参数 schema');
    assert.ok(Array.isArray(a.origins) && a.origins.length > 0, a.name + ' 必须带 origins（Action 页要靠它渲染多选）');
  }
}

// 共享视图只读宿主注册表，不再拼 <域>.actionSchema。
const view = readFileSync(new URL('../../../packages/addons/lib/action-schema-view.cjs', import.meta.url), 'utf8');
assert.ok(view.includes('"actions.list"'), '共享视图必须读宿主 actions.list');
assert.ok(!view.includes('.actionSchema"') && !view.includes(".actionSchema'"), '共享视图不得再调用 <域>.actionSchema');
assert.ok(!view.includes('api.schema'), '共享视图不得调用宿主统一 schema 接口');
// 插件 bundle 也不再自证清单；宿主 bundle 仍通过 actions.list 取全部域。
for (const m of ['tasks', 'tags', 'sites', 'storage']) {
  const bundle = readFileSync(new URL('../../../packages/addons/' + m + '/lib/client.js', import.meta.url), 'utf8');
  assert.ok(!bundle.includes('.actionSchema'), m + ' 客户端 bundle 不应再自带 Action 页');
  assert.ok(!bundle.includes('/workbench/api/schema'), m + ' 客户端 bundle 不得直连宿主 schema 路由');
}
const hostBundle = readFileSync(new URL('../../../packages/shell/client/client.js', import.meta.url), 'utf8');
assert.ok(hostBundle.includes('actions.list'), '宿主 bundle 应通过 actions.list 取全部域');
assert.ok(hostBundle.includes('actions.setActionOrigins'), '宿主 bundle 应能修改允许来源');

console.log('ADDON ACTION SCHEMA ACTIONS PASS：插件不再自带副本，清单由宿主 actions.list 统一提供');
