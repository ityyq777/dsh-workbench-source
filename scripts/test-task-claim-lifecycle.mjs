/**
 * 接取时间生命周期验收（5.8.0）：终态不再清空 claimed_at / owner，只清 claim_token。
 *
 * 覆盖任务 01a22f6a 的验收标准：
 * 1. claim → complete：claimed_at 仍是真实接取时间，owner 保留为办结人，claim_token 清空；
 * 2. claim → shutdown（tasks.update status=1 / bulkUpdate）同样成立；
 * 3. 重启（source=2）把旧任务转关闭时也只清 token；
 * 4. 统计页 recentClaimed 能列出已完成/已关闭任务的真实接取时间，从未接取的任务不出现。
 *
 * 隔离 SQLite 内存库，不触碰真实数据。
 */
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { setup } from '../packages/addons/tasks/lib/index.js';
import { statsReport } from '../packages/addons/tasks/lib/stats/stats.js';

function boot(db) {
  db.exec('CREATE TABLE IF NOT EXISTS sync_change_log(id INTEGER PRIMARY KEY,table_name TEXT,row_id TEXT,op TEXT,payload TEXT,origin TEXT,updated_at INTEGER)');
  const actions = new Map();
  const events = [];
  setup({ db, addon: { version: 'test' }, log() {}, hasDomain: () => false, emit: (...e) => events.push(e), action: (n, d) => actions.set(n, d) });
  return { db, actions, events, call: (name, args = {}) => actions.get(name).execute(args, { origin: 'agent' }) };
}

const env = boot(new DatabaseSync(':memory:'));
const tableId = env.db.prepare("SELECT id FROM task_node WHERE type='1' AND deleted_at IS NULL ORDER BY id LIMIT 1").get().id;
const create = (title, extra) => env.call('tasks.create', Object.assign({ title, tableId, priority: 7, targetDate: '2026-12-31' }, extra)).task;
const row = (id) => env.db.prepare('SELECT * FROM task WHERE id=?').get(id);
const localDay = (ms) => {
  const at = new Date(Number(ms));
  return [at.getFullYear(), String(at.getMonth() + 1).padStart(2, '0'), String(at.getDate()).padStart(2, '0')].join('-');
};

// ---- 1. claim → complete：接取时间与办结人保留，锁凭据清空 ----
const finished = create('完成后仍可查接取时间');
const claimedDone = env.call('tasks.claim', { id: finished.id, owner: 'agent:s1' });
const claimedAt = row(finished.id).claimed_at;
assert.ok(claimedAt > 0, '接取写入毫秒时间戳');
env.call('tasks.complete', { id: finished.id, date: localDay(Date.now()), difficulty: 3 });
const doneRow = row(finished.id);
assert.equal(doneRow.status, '2');
assert.equal(doneRow.claimed_at, claimedAt, '完成后 claimed_at 保留原值');
assert.equal(doneRow.owner, 'agent:s1', '完成后 owner 保留为办结人');
assert.equal(doneRow.claim_token, null, '完成后 claim_token 清空');
assert.equal(env.call('tasks.get', { id: finished.id }).task.claimedAt, claimedAt, 'tasks.get 仍返回真实接取时间');

// ---- 2. claim → 关闭（tasks.update status=1）与 bulkUpdate 关闭 ----
const closed = create('关闭后仍可查接取时间');
env.call('tasks.claim', { id: closed.id, owner: 'agent:s2' });
const closedAt = row(closed.id).claimed_at;
env.call('tasks.update', { id: closed.id, status: 1 });
const closedRow = row(closed.id);
assert.equal(closedRow.status, '1');
assert.equal(closedRow.claimed_at, closedAt, '关闭后 claimed_at 保留');
assert.equal(closedRow.owner, 'agent:s2');
assert.equal(closedRow.claim_token, null);

const bulkClosed = create('批量关闭后仍可查接取时间');
env.call('tasks.claim', { id: bulkClosed.id, owner: 'agent:s3' });
const bulkAt = row(bulkClosed.id).claimed_at;
env.call('tasks.bulkUpdate', { ids: [bulkClosed.id], patch: { status: 1 } });
const bulkRow = row(bulkClosed.id);
assert.equal(bulkRow.status, '1');
assert.equal(bulkRow.claimed_at, bulkAt, '批量关闭后 claimed_at 保留');
assert.equal(bulkRow.owner, 'agent:s3');
assert.equal(bulkRow.claim_token, null);

// ---- 3. 重启：旧任务转关闭时同样只清 token ----
const old = create('重启前被清空过的旧任务');
env.call('tasks.claim', { id: old.id, owner: 'agent:s4' });
const oldAt = row(old.id).claimed_at;
// 重启要求旧任务挂在一条存活的时间线上（否则 TIMELINE_REQUIRED_FOR_RESTART）。
env.call('taskTimelines.create', { id: 'tl-restart' });
env.call('taskTimelines.attach', { taskId: old.id, timelineId: 'tl-restart' });
const reopened = env.call('tasks.create', {
  title: '重启后的新任务', tableId, source: 2, restartKey: old.id, priority: 6, targetDate: '2026-12-31',
}).task;
// 重启链先把旧任务转关闭（1），再标记为「已重启」（3）。
assert.equal(row(old.id).status, '3');
assert.equal(row(old.id).claimed_at, oldAt, '重启链把旧任务转关闭时保留接取时间');
assert.equal(row(old.id).owner, 'agent:s4');
assert.equal(row(old.id).claim_token, null);
assert.equal(reopened.status, '0');

// ---- 4. 统计「最近接取」：只列真实接取过的 2/4 状态任务，按时间倒序 ----
const never = create('从未接取');
env.call('tasks.complete', { id: never.id, date: localDay(Date.now()), difficulty: 1 });
const report = statsReport(env.db, { range: 'all', recentClaimedLimit: 50 });
const ids = report.lists.recentClaimed.map((item) => item.id);
assert.ok(ids.includes(finished.id), '已完成且接取过的任务出现在最近接取');
assert.ok(ids.includes(closed.id), '已关闭且接取过的任务出现在最近接取');
assert.ok(ids.includes(bulkClosed.id), '批量关闭且接取过的任务出现在最近接取');
assert.ok(!ids.includes(never.id), '从未接取的任务不出现（发布日不冒充接取日）');
for (const id of [finished.id, closed.id, bulkClosed.id]) {
  const item = report.lists.recentClaimed.find((entry) => entry.id === id);
  assert.equal(item.date, localDay(row(id).claimed_at), '日期等于真实接取时间的本地日');
}
assert.equal(report.lists.recentClaimed.find((item) => item.id === finished.id).owner, 'agent:s1', '清单带办结人');
assert.ok(report.capabilities.lists.includes('recentClaimed'));

// 排序：接取时间倒序
const stamps = report.lists.recentClaimed.map((item) => Number(row(item.id).claimed_at));
for (let index = 1; index < stamps.length; index += 1) assert.ok(stamps[index - 1] >= stamps[index], '按接取时间倒序');

console.log('CLAIM LIFECYCLE PASS: 完成/关闭/批量关闭/重启都保留真实接取时间与办结人，只清锁凭据；清单按接取时间倒序且不伪造未接取任务');
