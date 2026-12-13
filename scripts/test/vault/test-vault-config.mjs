/** 保险箱配置声明：分组形状、默认值、宿主值读取与生效点（空闲锁定时长）。 */
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import {
  CONFIG_GROUPS,
  CONFIG_ITEMS,
  DEFAULT_AUTO_HIDE_SECONDS,
  DEFAULT_IDLE_MINUTES,
  bindHostConfig,
  configDecl,
  configValues,
} from '../../../packages/addons/vault/lib/infra/config.js';
import { createDomain } from '../../../packages/addons/vault/lib/index.js';

// ---- 1. 声明形状：两项配置各挂一个分组，分组存在、id 唯一、默认值在范围内 ----------------
const decl = configDecl();
assert.equal(CONFIG_GROUPS.length, 2, '应有「锁定」与「明文显示」两个分组');
assert.equal(CONFIG_ITEMS.length, 2, '应有空闲锁定与明文显示时长两个配置项');
const groupKeys = CONFIG_GROUPS.map((group) => group.id);
assert.deepEqual(groupKeys, ['lock', 'reveal']);
for (const item of CONFIG_ITEMS) assert.ok(groupKeys.includes(item.group), '配置项分组必须存在：' + item.id);
// 声明是树：分组带 children，配置项挂在组下，深度优先收集。
const itemNodes = [];
(function walk(list) {
  for (const node of list) {
    if (node.kind === 'group') walk(node.children || []);
    else itemNodes.push(node);
  }
})(decl.nodes);
assert.deepEqual(itemNodes.map((node) => node.key), ['vault.idleMinutes', 'vault.autoHideSeconds']);
assert.deepEqual(decl.nodes.map((node) => node.key), groupKeys);
for (const node of itemNodes) {
  assert.equal(node.uiType, 'slider', '整数项应渲染成滑块：' + node.key);
  assert.equal(node.valueType, 'number');
  assert.ok(Number.isInteger(node.min) && Number.isInteger(node.max), '整数项必须声明 min/max：' + node.key);
  assert.ok(node.min < node.max, 'min 必须小于 max：' + node.key);
  assert.ok(node.default >= node.min && node.default <= node.max, '默认值必须在范围内：' + node.key);
}
assert.equal(itemNodes[0].default, DEFAULT_IDLE_MINUTES);
assert.equal(itemNodes[1].default, DEFAULT_AUTO_HIDE_SECONDS);

// ---- 2. 宿主值读取：默认值兜底、覆盖值生效、变更事件清缓存 --------------------------------
let live = { 'vault.idleMinutes': 30 };
let fire = null;
const off = bindHostConfig({
  config: {
    values: () => live,
    scheme: () => null,
    onChange: (cb) => { fire = cb; return () => { fire = null; }; },
  },
});
assert.equal(configValues()['vault.idleMinutes'], 30, '读到宿主覆盖值');
assert.equal(configValues()['vault.autoHideSeconds'], DEFAULT_AUTO_HIDE_SECONDS, '未覆盖项用声明默认值');
live = { 'vault.idleMinutes': 45 };
assert.equal(configValues()['vault.idleMinutes'], 30, '未收到变更事件时读缓存');
fire();
assert.equal(configValues()['vault.idleMinutes'], 45, '宿主推送变更后重新读');
off();
// 宿主未就绪（测试里 setup 常见）：必须容忍 null 并回落到声明默认值。
bindHostConfig(null);
assert.equal(configValues()['vault.idleMinutes'], DEFAULT_IDLE_MINUTES);

// ---- 3. 生效点：vault.status 报的空闲锁定时长来自配置，不再是写死的 900 秒 ----------------
function boot(idleMinutes) {
  const db = new DatabaseSync(':memory:');
  const actions = new Map();
  const domain = createDomain({});
  domain.setup({
    db,
    now: () => Date.now(),
    log() {},
    action(name, def) { actions.set(name, def); },
    tool() {},
    addon: { version: 'test' },
    shellVersion: 'test',
    config: {
      values: () => ({ 'vault.idleMinutes': idleMinutes }),
      scheme: () => null,
      onChange: () => () => {},
    },
  });
  return (name, args) => actions.get(name).execute(args || {}, { origin: 'ui' });
}

assert.equal(boot(15)('vault.status').idleTimeoutSec, 900, '默认 15 分钟 = 900 秒');
assert.equal(boot(60)('vault.status').idleTimeoutSec, 3600, '配置 60 分钟应即时反映到状态');
assert.equal(boot(1)('vault.status').idleTimeoutSec, 60, '配置 1 分钟 = 60 秒');
