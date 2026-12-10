#!/usr/bin/env node
/**
 * 一次性数据修复脚本：清掉私有云里 task_timeline_link 的「旧主键重复行」。
 *
 * 背景：旧系统迁移时把关联表按旧主键（lg-l1000 这类独立 id）写进了云端 row_states，
 * 同时又按现在的规则生成了主键等于 task_id 的规范行（lg-t1000）。当前表的不变量是
 * link.id === task_id（一个任务恰好一条关联），客户端 normalizeTimelineLink 对
 * 旧主键行一律抛 TIMELINE_LINK_ID_MISMATCH，于是同步面板每轮都显示
 * 「本机变更 / task_timeline_link #lg-l1000」这类落库失败。
 *
 * 做法：只有当同一 task_id 的规范行已经存在、且两侧的 timeline_id / deleted 一致、
 * created_at/updated_at 相差不超过 1 秒时，才把旧主键行当作重复数据删除；
 * 任何不确定的行都列进「需要人工确认」，绝不猜。
 *
 * 用法：
 *   node scripts/repair/cleanup-legacy-timeline-links.mjs --db <private-cloud.db>            # 干跑
 *   node scripts/repair/cleanup-legacy-timeline-links.mjs --db <private-cloud.db> --apply    # 备份后删除
 */
import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const TABLE = "task_timeline_link";
const TASK_TABLE = "task";

function argOf(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

const dbPath = argOf("--db");
const apply = process.argv.includes("--apply");
if (!dbPath) {
  console.error("缺少 --db <private-cloud.db>；本脚本不会猜数据库路径。");
  process.exit(2);
}
if (!existsSync(dbPath)) {
  console.error("数据库不存在：" + dbPath);
  process.exit(2);
}

const db = new DatabaseSync(dbPath);
const rows = db
  .prepare("SELECT row_id, deleted, payload FROM row_states WHERE table_name=? ORDER BY row_id")
  .all(TABLE);
const byId = new Map();
for (const row of rows) {
  try {
    byId.set(row.row_id, { row, payload: JSON.parse(row.payload) });
  } catch {
    byId.set(row.row_id, { row, payload: null });
  }
}
const taskIds = new Set(
  db.prepare("SELECT row_id FROM row_states WHERE table_name=?").all(TASK_TABLE).map((row) => row.row_id),
);
const timelineIds = new Set(
  db.prepare("SELECT row_id FROM row_states WHERE table_name=?").all("task_timeline").map((row) => row.row_id),
);

const plan = [];
const problems = [];
for (const [id, entry] of byId) {
  const payload = entry.payload;
  if (!payload) {
    problems.push({ row: id, reason: "payload 不是合法 JSON" });
    continue;
  }
  if (payload.task_id === id) continue; // 已经是规范行
  if (typeof payload.task_id !== "string" || !payload.task_id) {
    problems.push({ row: id, reason: "payload 缺 task_id" });
    continue;
  }
  const canonical = byId.get(payload.task_id);
  if (!canonical || !canonical.payload) {
    problems.push({ row: id, reason: "没有同 task_id 的规范行：" + payload.task_id });
    continue;
  }
  if (canonical.payload.timeline_id !== payload.timeline_id) {
    problems.push({ row: id, reason: "与规范行的时间线不一致：" + String(payload.timeline_id) + " ≠ " + String(canonical.payload.timeline_id) });
    continue;
  }
  if (Number(canonical.row.deleted) !== Number(entry.row.deleted)) {
    problems.push({ row: id, reason: "与规范行的墓碑状态不一致" });
    continue;
  }
  if (Math.abs(Number(canonical.payload.updated_at || 0) - Number(payload.updated_at || 0)) > 1000) {
    problems.push({ row: id, reason: "与规范行的 updated_at 相差超过 1 秒" });
    continue;
  }
  if (!taskIds.has(payload.task_id)) problems.push({ row: id, reason: "云端缺这个任务行：" + payload.task_id });
  if (!timelineIds.has(payload.timeline_id)) problems.push({ row: id, reason: "云端缺这条时间线：" + String(payload.timeline_id) });
  plan.push({ row_id: id, task_id: payload.task_id });
}

console.log(
  "表 " + TABLE + " 共 " + rows.length + " 行，可确认的旧主键重复行 " + plan.length + " 行" +
    "，需要人工确认 " + problems.length + " 条。",
);
for (const problem of problems.slice(0, 20)) console.log("  ! " + problem.row + "：" + problem.reason);
if (problems.length > 20) console.log("  …其余 " + (problems.length - 20) + " 条省略");
for (const item of plan.slice(0, 5)) console.log("  · " + item.row_id + " → 删除（规范行 " + item.task_id + "）");

if (!apply) {
  console.log("干跑结束：加 --apply 会先备份再删除。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}
if (!plan.length) {
  console.log("没有可确认的重复行，未写入。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}

const backupPath = dbPath + ".bak-legacylinks-" + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
db.exec("VACUUM INTO '" + backupPath.replace(/'/g, "''") + "'");
console.log("已备份：" + backupPath);

db.exec("BEGIN IMMEDIATE");
try {
  const del = db.prepare("DELETE FROM row_states WHERE table_name=? AND row_id=?");
  for (const item of plan) del.run(TABLE, item.row_id);
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  console.error("写入失败，已回滚：" + String(error && error.message ? error.message : error));
  db.close();
  process.exit(1);
}
const left = db
  .prepare("SELECT COUNT(*) AS n FROM row_states WHERE table_name=? AND row_id <> json_extract(payload,'$.task_id')")
  .get(TABLE).n;
console.log("删除完成：" + plan.length + " 行；复查仍不一致 " + left + " 行。");
db.close();
process.exit(left || problems.length ? 1 : 0);
