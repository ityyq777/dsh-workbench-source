/**
 * 一次性维护脚本验收：scripts/repair/refresh-claimed-at-from-publish.mjs（任务 01a22f6b）。
 *
 * 在临时库里覆盖：dry-run 零写入、时区口径（Asia/Shanghai 当天 00:00:00）、只补不覆盖、
 * 非法 publish_date 逐条跳过、快照与 sha256、updated_at 单调前进（不能写回发布日，否则
 * 下一轮 LWW 会让云端旧内容反胜并覆盖掉接取时间）、二次执行幂等、audit_log 留痕。
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const dir = mkdtempSync(join(tmpdir(), 'wb-claimed-at-'));
const dbPath = join(dir, 'fixture.db');
const script = new URL('../../repair/refresh-claimed-at-from-publish.mjs', import.meta.url).pathname;

function boot() {
  const db = new DatabaseSync(dbPath);
  db.exec(`CREATE TABLE task (
    id TEXT PRIMARY KEY, title TEXT, status TEXT NOT NULL, publish_date TEXT,
    target_date TEXT, done_date TEXT, shutdown_date TEXT,
    created_at INTEGER, updated_at INTEGER, deleted_at INTEGER, rev INTEGER,
    difficulty REAL, owner TEXT, claimed_at INTEGER, claim_token TEXT)`);
  db.exec(`CREATE TABLE audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT NOT NULL,
    action TEXT NOT NULL, domain TEXT NOT NULL, ok INTEGER NOT NULL, error TEXT,
    target TEXT, args TEXT, result TEXT, duration_ms INTEGER NOT NULL DEFAULT 0)`);
  const insert = db.prepare(`INSERT INTO task (id,title,status,publish_date,created_at,updated_at,rev)
    VALUES (?,?,?,?,?,?,1)`);
  const now = Date.now();
  insert.run('ok-1', '正常一', '2', '2026-03-01', now, now);
  insert.run('ok-2', '正常二', '1', '2026-11-21', now, now);
  insert.run('keep', '已有接取时间', '4', '2026-11-24', now, now);
  insert.run('bad-format', '格式非法', '2', '2026/03/01', now, now);
  insert.run('bad-day', '溢出日期', '2', '2026-02-30', now, now);
  insert.run('no-publish', '缺发布日', '2', null, now, now);
  insert.run('deleted', '已删除', '2', '2026-03-02', now, now);
  db.prepare('UPDATE task SET claimed_at=?, owner=? WHERE id=?').run(1700000000000, 'local', 'keep');
  db.prepare('UPDATE task SET deleted_at=? WHERE id=?').run(now, 'deleted');
  db.close();
}

function run(args) {
  const result = spawnSync(process.execPath, [script, '--db=' + dbPath, ...args], { encoding: 'utf8' });
  assert.equal(result.status, 0, '脚本应成功退出：' + (result.stderr || result.stdout));
  return result.stdout;
}

function read() {
  const db = new DatabaseSync(dbPath, { readOnly: true });
  const rows = db.prepare('SELECT id, claimed_at, updated_at FROM task ORDER BY id').all();
  const audit = db.prepare("SELECT actor, action, target, result FROM audit_log WHERE actor='script:publish-date-fallback'").all();
  db.close();
  return { rows, audit };
}

try {
  boot();
  const before = read();
  assert.equal(before.rows.find((row) => row.id === 'ok-1').claimed_at, null);

  // 1. dry-run：只读，不改数据、不生成快照
  const dry = run([]);
  assert.match(dry, /待更新：2/);
  assert.match(dry, /跳过\/异常：3/, '非法格式 / 溢出日期 / 缺发布日各算一条跳过');
  assert.deepEqual(read().rows, before.rows, 'dry-run 不写库');
  assert.equal(readdirSync(dir).filter((name) => name.includes('.bak-')).length, 0, 'dry-run 不生成快照');

  // 2. apply：按 Asia/Shanghai 当天 00:00:00 写入，且不覆盖已有值
  const applied = run(['--apply']);
  assert.match(applied, /已更新：2/);
  assert.match(applied, /sha256：[0-9a-f]{64}/);
  const after = read();
  const byId = new Map(after.rows.map((row) => [row.id, row.claimed_at]));
  const updatedById = new Map(after.rows.map((row) => [row.id, row.updated_at]));
  const updatedBefore = new Map(before.rows.map((row) => [row.id, row.updated_at]));
  assert.equal(byId.get('ok-1'), Date.parse('2026-03-01T00:00:00+08:00'), '时区口径固定 Asia/Shanghai');
  assert.equal(byId.get('ok-2'), Date.parse('2026-11-21T00:00:00+08:00'));
  assert.equal(byId.get('keep'), 1700000000000, '已有真实接取时间不被覆盖');
  assert.equal(byId.get('bad-format'), null, '格式非法保持不变');
  assert.equal(byId.get('bad-day'), null, '溢出日期保持不变');
  assert.equal(byId.get('no-publish'), null, '缺发布日保持不变');
  assert.equal(byId.get('deleted'), null, '软删除任务不动');
  // updated_at 必须单调前进（写回发布日会让本机在 LWW 里变旧，云端旧内容反胜）
  for (const id of ['ok-1', 'ok-2']) {
    assert.ok(updatedById.get(id) > updatedBefore.get(id), id + ' 的 updated_at 应前进');
    assert.notEqual(updatedById.get(id), byId.get(id), id + ' 的 updated_at 不能等于 claimed_at');
  }
  assert.equal(updatedById.get('keep'), updatedBefore.get('keep'), '不动的行 updated_at 不变');
  assert.equal(after.audit.length, 1, 'apply 写一条 audit_log 留痕');
  assert.equal(after.audit[0].action, 'tasks.claimed_at_backfill');
  assert.equal(after.audit[0].target, 'task×2');
  const snapshots = readdirSync(dir).filter((name) => name.includes('.bak-'));
  assert.equal(snapshots.length, 1, '生成一份快照');
  const manifest = JSON.parse(after.audit[0].result);
  assert.equal(manifest.updated, 2);
  assert.ok(readFileSync(join(dir, snapshots[0])).length > 0, '快照文件非空');
  assert.equal(manifest.sha256, spawnSync('shasum', ['-a', '256', join(dir, snapshots[0])], { encoding: 'utf8' }).stdout.trim().split(/\s+/)[0], '记录的 sha256 与快照一致');

  // 3. 幂等：第二次 apply 不更新、不新增快照、不新增审计
  const again = run(['--apply']);
  assert.match(again, /待更新：0/);
  assert.match(again, /没有需要更新的行/);
  assert.deepEqual(read().rows, after.rows, '重复执行不改数据');
  assert.equal(read().audit.length, 1, '无变更时不追加审计');
  assert.equal(readdirSync(dir).filter((name) => name.includes('.bak-')).length, 1, '无变更时不追加快照');

  // 4. 同一秒内连续 apply 不会覆盖旧快照（撞名递增）
  const db = new DatabaseSync(dbPath);
  db.prepare("UPDATE task SET claimed_at=NULL WHERE id='ok-1'").run();
  db.close();
  run(['--apply']);
  assert.equal(readdirSync(dir).filter((name) => name.includes('.bak-')).length, 2, '第二次回填生成独立快照');

  console.log('CLAIMED-AT BACKFILL PASS: dry-run 只读、时区口径正确、只补不覆盖、非法日期跳过、快照+sha256、updated_at 单调前进、幂等、撞名递增');
} finally {
  rmSync(dir, { recursive: true, force: true });
}
