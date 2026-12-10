#!/usr/bin/env node
/**
 * 一次性维护脚本：把本机库 task_timeline_link 的旧主键行改成 id === task_id。
 *
 * 背景：从旧系统导入的数据可能把关联表按旧主键（lg-l1000 这类独立 id）写进本机库。
 * 当前不变量是 link.id === task_id（一个任务恰好一条关联），这类行会被
 * normalizeTimelineLink 拒绝，同步时每轮报 TIMELINE_LINK_ID_MISMATCH。
 * 云端接收侧已按 task_id 矫正主键（cloud-private/src/sync.js 的 CANONICAL_ROW_ID），
 * 但留着旧行的设备本机仍会撞 task_id 唯一约束，需要在每台设备上各跑一次本脚本。
 *
 * 做法：逐行看 task_id；本机已有同 task_id 的规范行就删掉旧行，否则把旧行的
 * id 改成 task_id。写入前 VACUUM INTO 快照，默认干跑。
 *
 * 用法：
 *   node scripts/repair/repair-local-timeline-links.mjs                  # 干跑本机默认库
 *   node scripts/repair/repair-local-timeline-links.mjs --apply
 *   node scripts/repair/repair-local-timeline-links.mjs --db=/tmp/x.db --apply
 */
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

function argOf(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}
const dbPath = argOf("--db") || join(homedir(), ".dsh", "workbench", "workbench.db");
const apply = process.argv.includes("--apply");
if (!existsSync(dbPath)) {
  console.error("数据库不存在：" + dbPath);
  process.exit(2);
}

const db = new DatabaseSync(dbPath);
const rows = db.prepare("SELECT id, task_id, timeline_id FROM task_timeline_link ORDER BY id").all();
const ids = new Set(rows.map((row) => row.id));
const plan = [];
const problems = [];
for (const row of rows) {
  if (row.id === row.task_id) continue;
  if (!row.task_id) {
    problems.push({ id: row.id, reason: "task_id 为空" });
    continue;
  }
  if (!ids.has(row.timeline_id) && row.timeline_id) {
    // 时间线行可能在本机不存在（只同步了一半），仍按主键矫正，交给读取时的三表 join 过滤。
  }
  if (ids.has(row.task_id)) plan.push({ id: row.id, task_id: row.task_id, op: "delete" });
  else plan.push({ id: row.id, task_id: row.task_id, op: "rename" });
}

console.log(
  "task_timeline_link 共 " + rows.length + " 行，主键与 task_id 不一致 " + plan.length + " 行" +
    "（改名 " + plan.filter((p) => p.op === "rename").length + "，删除重复 " + plan.filter((p) => p.op === "delete").length + "），" +
    "待人工确认 " + problems.length + " 条。",
);
for (const item of plan.slice(0, 5)) console.log("  · " + item.id + " → " + item.task_id + "（" + item.op + "）");
for (const problem of problems.slice(0, 10)) console.log("  ! " + problem.id + "：" + problem.reason);

if (!apply) {
  console.log("干跑结束：加 --apply 会先备份再改写。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}
if (!plan.length) {
  console.log("没有需要处理的行。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}
const backupPath = dbPath + ".bak-linkids-" + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
db.exec("VACUUM INTO '" + backupPath.replace(/'/g, "''") + "'");
console.log("已备份：" + backupPath);
db.exec("BEGIN IMMEDIATE");
try {
  const del = db.prepare("DELETE FROM task_timeline_link WHERE id=?");
  const ren = db.prepare("UPDATE task_timeline_link SET id=? WHERE id=?");
  for (const item of plan) {
    if (item.op === "delete") del.run(item.id);
    else ren.run(item.task_id, item.id);
  }
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  console.error("写入失败，已回滚：" + String(error && error.message ? error.message : error));
  db.close();
  process.exit(1);
}
const left = db.prepare("SELECT COUNT(*) AS n FROM task_timeline_link WHERE id <> task_id").get().n;
console.log("处理完成：" + plan.length + " 行；复查仍不一致 " + left + " 行。");
db.close();
process.exit(left ? 1 : 0);
