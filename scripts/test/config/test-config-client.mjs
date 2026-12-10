/**
 * 共享配置客户端回归：插件视图不再自带配置页，统一经 packages/addons/lib/config-client.cjs
 * 读宿主配置中心。本脚本验四件事，不构建、不接触真实库：
 * 1. readConfig 合并 fallback、同域 TTL 缓存命中不重复请求、失效后重新拉取；
 * 2. 宿主失败/返回错误时回退 fallback，不抛错挡住界面；
 * 3. writeConfig 写入后同步缓存并返回新值；
 * 4. useConfig 在 React 视图里给出 { ready, values, items, groups, overrides } 稳定形状。
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const configClient = require('../../../packages/addons/lib/config-client.cjs');

const DOMAIN = 'wb-addon-tasks';
const fallback = { 'list.pageSize': 12, 'ui.bodyMode': 'markdown' };
let calls = [];
let reply = null;
const api = {
  call(name, args) {
    calls.push({ name, args });
    return reply ? reply(name, args) : Promise.resolve({ result: {} });
  },
};

// 1. 首次读取合并 fallback，第二次命中 TTL 缓存。
reply = () => Promise.resolve({ result: { values: { 'list.pageSize': 24 }, declared: { items: [{ key: 'list.pageSize' }], groups: [{ key: 'list' }] }, overrides: { 'list.pageSize': 24 } } });
let values = await configClient.readConfig(api, DOMAIN, fallback, 30000);
assert.deepEqual(values, { 'list.pageSize': 24, 'ui.bodyMode': 'markdown' }, '合并声明默认值与宿主覆盖项');
assert.equal(calls.length, 1, '首次读取应请求一次');
values = await configClient.readConfig(api, DOMAIN, fallback, 30000);
assert.equal(calls.length, 1, 'TTL 内应命中缓存');
assert.equal(calls[0].name, 'wb.configCenterGet');
assert.deepEqual(calls[0].args, { domain: DOMAIN }, '读取应带域 id 调宿主 action');

// 2. 失效后重新拉取；宿主失败回退 fallback。
configClient.invalidateConfig(DOMAIN);
reply = () => Promise.reject(new Error('宿主不可用'));
values = await configClient.readConfig(api, DOMAIN, fallback, 0);
assert.equal(calls.length, 2, '失效后应重新请求');
assert.deepEqual(values, fallback, '宿主失败时回退 fallback 而不抛错');
configClient.invalidateConfig(DOMAIN);
reply = () => Promise.resolve({ result: { error: 'domain 未注册' } });
values = await configClient.readConfig(api, DOMAIN, fallback, 0);
assert.deepEqual(values, fallback, '宿主返回 error 时也回退 fallback');

// 3. 写入后同步缓存，随后读取不再打网络。
configClient.invalidateConfig(DOMAIN);
reply = (name) => Promise.resolve({
  result: name === 'wb.configCenterSet'
    ? { values: { 'ui.bodyMode': 'text' }, declared: { items: [], groups: [] }, overrides: { 'ui.bodyMode': 'text' } }
    : { values: { 'ui.bodyMode': 'text' } },
});
const written = await configClient.writeConfig(api, DOMAIN, { 'ui.bodyMode': 'text' });
assert.deepEqual(written, { 'ui.bodyMode': 'text' }, '写入返回宿主新值');
assert.equal(calls.at(-1).name, 'wb.configCenterSet');
assert.deepEqual(calls.at(-1).args, { domain: DOMAIN, values: { 'ui.bodyMode': 'text' } });
const before = calls.length;
values = await configClient.readConfig(api, DOMAIN, fallback, 30000);
assert.equal(calls.length, before, '写入后缓存应直接可用');
assert.equal(values['ui.bodyMode'], 'text');

// 4. useConfig：用最小 hooks 替身跑一次挂载，拿到稳定形状。
const hooks = { state: null, effects: [] };
const fakeReact = {
  useMemo: (fn) => fn(),
  useState: (init) => {
    if (!hooks.state) hooks.state = [init, (next) => { hooks.state[0] = typeof next === 'function' ? next(hooks.state[0]) : next; }];
    return hooks.state;
  },
  useEffect: (fn) => hooks.effects.push(fn),
};
const modPath = require.resolve('../../../packages/addons/lib/config-client.cjs');
const source = require('node:fs').readFileSync(modPath, 'utf8');
const vm = require('node:vm');
const sandbox = { module: { exports: {} }, exports: {}, require: (name) => (name === 'react' ? fakeReact : require(name)), fetch: () => Promise.reject(new Error('no fetch')) };
vm.runInNewContext(source, sandbox, { filename: modPath });
const useConfigModule = sandbox.module.exports;
configClient.invalidateConfig('wb-addon-message');
reply = () => Promise.resolve({ result: { values: { 'sound.enabled': false }, declared: { items: [{ key: 'sound.enabled' }], groups: [{ key: 'sound' }] }, overrides: { 'sound.enabled': false }, schemes: [{ id: 's1', name: '本机配置', active: true }], activeSchemeId: 's1' } });
const api2 = { call: (name, args) => { calls.push({ name, args }); return reply(name, args); } };
const first = useConfigModule.useConfig(api2, 'wb-addon-message', { 'sound.enabled': true });
assert.equal(first.ready, false, '挂载首帧是加载态');
assert.equal(JSON.stringify(first.values), JSON.stringify({ 'sound.enabled': true }), '首帧用 fallback 渲染，避免白屏');
hooks.effects.forEach((fn) => fn());
await new Promise((resolve) => setImmediate(resolve));
const mounted = hooks.state[0];
assert.equal(mounted.ready, true, '宿主返回后进入 ready');
assert.equal(JSON.stringify(mounted.values), JSON.stringify({ 'sound.enabled': false }));
assert.equal(JSON.stringify(mounted.items), JSON.stringify([{ key: 'sound.enabled' }]));
assert.equal(JSON.stringify(mounted.groups), JSON.stringify([{ key: 'sound' }]));
assert.equal(mounted.activeSchemeId, 's1');
assert.equal(JSON.stringify(mounted.schemes), JSON.stringify([{ id: 's1', name: '本机配置', active: true }]));
assert.equal(mounted.error, '');

// 域 id 归一：视图习惯写短名，宿主配置中心只认完整 id；曾经短名直接 500 并一直用 fallback。
configClient.invalidateConfig('wb-addon-sites');
reply = () => Promise.resolve({ result: { values: { 'list.pageSize': 20 } } });
calls = [];
const shortValues = await configClient.readConfig(api, 'sites', { 'list.pageSize': 16 }, 0);
assert.deepEqual(calls[0].args, { domain: 'wb-addon-sites' }, '短名应补成完整域 id 再请求');
assert.equal(shortValues['list.pageSize'], 20, '短名也能读到宿主配置');
configClient.invalidateConfig('sites');
const beforeShort = calls.length;
await configClient.readConfig(api, 'wb-addon-sites', { 'list.pageSize': 16 }, 30000);
assert.equal(calls.length, beforeShort + 1, '短名失效应清掉同一份缓存（缓存键按归一后的域 id）');
assert.equal(configClient.domainId('wb-addon-tasks'), 'wb-addon-tasks', '完整 id 原样透传');
assert.equal(configClient.domainId('wb-shell'), 'wb-shell', '宿主域 id 原样透传');

console.log('CONFIG CLIENT PASS: readConfig TTL/fallback, writeConfig cache, useConfig shape');
