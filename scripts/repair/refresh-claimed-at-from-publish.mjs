#!/usr/bin/env node
// 一次性数据修复脚本：把存活任务的 claimed_at 刷成其 publish_date 当天的本地 00:00:00。
//
// 背景：5.6.x 之前任务进入已完成（2）/已关闭（1）时会把 claimed_at 一并清空，
// 于是历史任务全部丢失接取时间，「最近接取」清单恒为空。用户决定用发布时间充作接取时间。
//
// 口径与保护：
// 1. 只处理存活任务（deleted_at IS NULL），且只更新 claimed_at 为空/NULL/0 的行，
//    已有真实值的行绝不覆盖；重复执行第二次更新 0 行（幂等）。
//    写入时同时把 updated_at 抬到「max(原值+1, 当前时间)」，保证本机这份在 LWW 里是最新的。
// 2. publish_date 是 YYYY-MM-DD 字符串，按 Asia/Shanghai 时区取当天 00:00:00 的毫秒时间戳。
//    空值、格式非法、年份超出 2000..今年+1 的行跳过并逐条报告原因。
// 3. --apply 前先复制数据库快照（含 WAL checkpoint）并记录 sha256，便于回滚。
// 4. 不改 schema：来源标记写一条 audit_log（actor=script:publish-date-fallback，action=tasks.claimed_at_backfill）。
// 5. 不写本地变更日志（该表已下线）：这是历史数据的批量回填，不应伪装成一次真实变更往各端推送。
// 6. updated_at 必须**单调前进**（取 max(原值+1, 当前时间)），绝不能写成 claimed_at。
//    v3 同步按 updated_at 做 LWW 比对，把 updated_at 写回发布日 00:00 会让本机那份「变旧」，
//    下一轮同步云端那份（更旧内容、但没有 claimed_at）反而获胜，把刚填好的接取时间覆盖掉——
//    2026-12-02 的 855 条「push 被拒」冲突就是这么来的。
//
// 用法：
//   node scripts/repair/refresh-claimed-at-from-publish.mjs                 # dry-run（默认，只读）
//   node scripts/repair/refresh-claimed-at-from-publish.mjs --apply         # 事务内写入 + 快照 + 审计
//   node scripts/repair/refresh-claimed-at-from-publish.mjs --db=/tmp/x.db  # 指定数据库
//   node scripts/repair/refresh-claimed-at-from-publish.mjs --apply --time=09:00:00
//
// 重要顺序：必须先在「终态不再清空 claimed_at」的版本上运行，否则之后任何完成/关闭动作
// 都会把本次填入的值再次清掉（对应任务 01a22f6a）。

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

const DEFAULT_DB = '/Users/yyq/.dsh/workbench/workbench.db';
const ACTOR = 'script:publish-date-fallback';
const ACTION = 'tasks.claimed_at_backfill';
const ZONE_OFFSET_MINUTES = 8 * 60; // Asia/Shanghai，无夏令时
const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseArgv(argv) {
  const out = { apply: false, db: DEFAULT_DB, time: '00:00:00' };
  for (const arg of argv) {
    if (arg === '--apply') out.apply = true;
    else if (arg === '--dry-run') out.apply = false;
    else if (arg.startsWith('--db=')) out.db = arg.slice(5);
    else if (arg.startsWith('--time=')) out.time = arg.slice(7);
    else if (arg === '--help' || arg === '-h') out.help = true;
    else throw new Error('未知参数：' + arg);
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(out.time)) throw new Error('--time 需为 HH:MM:SS：' + out.time);
  return out;
}

// publish_date → 本地当天指定时刻的毫秒时间戳；非法返回 {error}
function claimedAtOf(publishDate, time) {
  const text = typeof publishDate === 'string' ? publishDate.trim() : '';
  if (!text) return { error: 'publish_date 为空' };
  const match = DATE_RE.exec(text);
  if (!match) return { error: 'publish_date 格式非法：' + text };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const maxYear = new Date().getFullYear() + 1;
  if (year < 2000 || year > maxYear) return { error: 'publish_date 年份越界：' + text };
  const [hour, minute, second] = time.split(':').map(Number);
  // 用 UTC 计算再减去时区偏移，避免依赖运行环境时区。
  const utc = Date.UTC(year, month - 1, day, hour, minute, second);
  const stamp = utc - ZONE_OFFSET_MINUTES * 60 * 1000;
  // 反查：换算回本地日期必须与 publish_date 一致（拦 2026-02-30 这类溢出日期）。
  const back = new Date(stamp + ZONE_OFFSET_MINUTES * 60 * 1000);
  if (back.getUTCFullYear() !== year || back.getUTCMonth() !== month - 1 || back.getUTCDate() !== day) {
    return { error: 'publish_date 不是合法日期：' + text };
  }
  return { value: stamp };
}

function localDayOf(stamp) {
  const text = new Date(stamp + ZONE_OFFSET_MINUTES * 60 * 1000);
  const pad = (value) => String(value).padStart(2, '0');
  return text.getUTCFullYear() + '-' + pad(text.getUTCMonth() + 1) + '-' + pad(text.getUTCDate());
}

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function tableExists(db, name) {
  return Boolean(db.prepare("SELECT 1 AS ok FROM sqlite_master WHERE type='table' AND name=?").get(name));
}

function ensureAuditLog(db) {
  if (tableExists(db, 'audit_log')) return true;
  // 独立库（单测/备份导出）没有宿主建的 audit_log，按需补一张最小同构表，仅用于留痕。
  db.exec(`CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT, at INTEGER NOT NULL, actor TEXT NOT NULL,
    action TEXT NOT NULL, domain TEXT NOT NULL, ok INTEGER NOT NULL, error TEXT,
    target TEXT, args TEXT, result TEXT, duration_ms INTEGER NOT NULL DEFAULT 0)`);
  return true;
}

function collectPlan(db, time) {
  const alive = db.prepare('SELECT COUNT(*) AS n FROM task WHERE deleted_at IS NULL').get().n;
  const rows = db.prepare(`SELECT id, title, status, publish_date, claimed_at FROM task
    WHERE deleted_at IS NULL AND (claimed_at IS NULL OR claimed_at = '' OR claimed_at = 0)
    ORDER BY publish_date ASC, id ASC`).all();
  const filled = db.prepare(`SELECT COUNT(*) AS n FROM task WHERE deleted_at IS NULL
    AND claimed_at IS NOT NULL AND claimed_at <> '' AND claimed_at > 0`).get().n;
  const plan = [];
  const skipped = [];
  const seen = new Map();
  for (const row of rows) {
    const result = claimedAtOf(row.publish_date, time);
    if (result.error) { skipped.push({ id: row.id, title: row.title, reason: result.error }); continue; }
    const key = result.value;
    // 同一天同一时刻会撞成完全相同的 claimed_at；保留但记录数量，供排序说明。
    seen.set(key, (seen.get(key) || 0) + 1);
    plan.push({ id: row.id, title: row.title, status: row.status, publishDate: String(row.publish_date).trim(), claimedAt: key });
  }
  const collisions = [...seen.entries()].filter(([, count]) => count > 1).map(([claimedAt, count]) => ({ day: localDayOf(claimedAt), count }));
  return { alive, filled, candidates: rows.length, plan, skipped, collisions };
}

function run() {
  const argv = parseArgv(process.argv.slice(2));
  if (argv.help) {
    console.log('用法：node scripts/repair/refresh-claimed-at-from-publish.mjs [--apply] [--db=路径] [--time=HH:MM:SS]');
    return 0;
  }
  if (!fs.existsSync(argv.db)) {
    console.error('数据库不存在：' + argv.db);
    return 2;
  }
  const db = new DatabaseSync(argv.db, { readOnly: !argv.apply });
  try {
    const plan = collectPlan(db, argv.time);
    console.log('数据库：' + argv.db + (argv.apply ? '（写入模式）' : '（只读 dry-run）'));
    console.log('时区口径：Asia/Shanghai，取 publish_date 当天 ' + argv.time + ' 的毫秒时间戳');
    console.log('存活任务：' + plan.alive + '，已有接取时间（跳过）：' + plan.filled + '，待处理候选：' + plan.candidates);
    console.log('待更新：' + plan.plan.length + '，跳过/异常：' + plan.skipped.length);
    for (const item of plan.skipped.slice(0, 20)) console.log('  跳过 ' + item.id + '：' + item.reason);
    if (plan.plan.length) {
      console.log('前 5 条计划：');
      for (const item of plan.plan.slice(0, 5)) {
        console.log('  ' + item.publishDate + ' → ' + new Date(item.claimedAt).toISOString() + '（本地日 ' + localDayOf(item.claimedAt) + '）' + '  ' + item.id);
      }
    }
    const sameDay = plan.collisions.slice(0, 5).map((item) => item.day + '×' + item.count).join('、');
    if (sameDay) console.log('同一时刻多条（同日排序退化为 updated_at）：' + sameDay + (plan.collisions.length > 5 ? ' …' : ''));
    if (!argv.apply) {
      console.log('dry-run 结束，未写入任何数据。确认无误后加 --apply 执行。');
      return 0;
    }

    if (!plan.plan.length) {
      console.log('没有需要更新的行，本次不做任何修改（也没有生成快照）。');
      return 0;
    }

    // 快照：先 checkpoint，保证 .db 文件本身完整，再复制并记 sha256。
    // 同一秒内重复执行会撞名，撞名时递增后缀，绝不覆盖已有的回滚点。
    db.exec('PRAGMA wal_checkpoint(TRUNCATE)');
    const stamp = new Date();
    const pad = (value) => String(value).padStart(2, '0');
    const suffix = stamp.getFullYear() + pad(stamp.getMonth() + 1) + pad(stamp.getDate()) + '-' + pad(stamp.getHours()) + pad(stamp.getMinutes()) + pad(stamp.getSeconds());
    const base = path.resolve(argv.db) + '.bak-' + suffix;
    let snapshot = base;
    for (let index = 1; fs.existsSync(snapshot); index += 1) snapshot = base + '-' + index;
    fs.copyFileSync(argv.db, snapshot);
    const digest = sha256File(snapshot);
    console.log('快照：' + snapshot + '\nsha256：' + digest);

    ensureAuditLog(db);
    // updated_at 单调前进：不写 claimed_at（写回去会让本机那份在 LWW 里变旧，云端旧内容反胜）。
    const update = db.prepare(`UPDATE task SET claimed_at = ?,
      updated_at = MAX(COALESCE(updated_at, 0) + 1, ?)
      WHERE id = ? AND (claimed_at IS NULL OR claimed_at = '' OR claimed_at = 0)`);
    let updated = 0;
    let raced = 0;
    const startedAt = Date.now();
    db.exec('BEGIN');
    try {
      for (const item of plan.plan) {
        const changes = Number(update.run(item.claimedAt, startedAt, item.id).changes || 0);
        if (changes === 1) updated += 1; else raced += 1;
      }
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
    const after = db.prepare(`SELECT COUNT(*) AS n FROM task WHERE deleted_at IS NULL
      AND claimed_at IS NOT NULL AND claimed_at <> '' AND claimed_at > 0`).get().n;
    db.prepare(`INSERT INTO audit_log (at, actor, action, domain, ok, target, args, result, duration_ms)
      VALUES (?,?,?,?,?,?,?,?,?)`).run(startedAt, ACTOR, ACTION, 'tasks', 1, 'task×' + updated,
      JSON.stringify({ source: 'publish_date', time: argv.time, zone: 'Asia/Shanghai' }),
      JSON.stringify({ updated, skipped: plan.skipped.length, raced, filledBefore: plan.filled, filledAfter: after, snapshot, sha256: digest }),
      Date.now() - startedAt);

    console.log('已更新：' + updated + '，跳过：' + plan.skipped.length + '，写入时已被他人填入：' + raced);
    console.log('接取时间非空行数：' + after + '（预期 ' + (plan.filled + updated) + '）');
    // 抽检只针对本次写入的行：历史上真实的接取时间本来就与发布日不同，不能拿它当校验对象。
    let mismatch = 0;
    for (const item of plan.plan.slice(0, 5)) {
      const row = db.prepare('SELECT id, publish_date, claimed_at FROM task WHERE id=?').get(item.id);
      const actual = row ? localDayOf(Number(row.claimed_at)) : '';
      const ok = Boolean(row) && item.publishDate === actual;
      if (!ok) mismatch += 1;
      console.log('  抽检 ' + item.id + '：publish_date=' + (row ? row.publish_date : '?') + '，claimed_at 本地日=' + actual + (ok ? ' ✓' : ' ✗'));
    }
    if (plan.filled) console.log('另有 ' + plan.filled + ' 行原本就有接取时间，按「只补不覆盖」保持原值。');
    console.log('回滚方法：停止 DSH 后把快照复制回 ' + path.resolve(argv.db) + '（并删除同名 -wal/-shm 文件）');
    return mismatch === 0 ? 0 : 1;
  } finally {
    db.close();
  }
}

try {
  process.exitCode = run();
} catch (error) {
  if (/readonly|read-only|attempt to write/i.test(String(error && error.message))) {
    console.error('写入被拒绝：数据库连接是只读的，--apply 需要可写连接或文件写权限。');
    process.exitCode = 3;
  } else {
    console.error('执行失败：' + (error && error.stack ? error.stack : error));
    process.exitCode = 1;
  }
}
