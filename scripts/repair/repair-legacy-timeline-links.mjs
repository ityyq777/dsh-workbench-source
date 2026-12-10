/**
 * 旧系统迁移数据的任务—时间线关联主键矫正（一次性维护脚本）。
 *
 * 背景：旧库里 task_timeline_link 的主键是独立 id（例如 lg-l999），而当前表的不变量
 * 要求 link.id === task_id（每个任务恰好一条关联）。迁移把旧行按原主键写进私人云后，
 * 每个客户端拉取时都会被 normalizeTimelineLink 拒绝（TIMELINE_LINK_ID_MISMATCH），
 * 同步面板因此显示「表同步成功，但这些行没能落进本机」。
 *
 * 这个脚本只改云端 row_states 里这批行的 row_id 与 payload.id，把它们矫正成 task_id，
 * timeline_id / 时间戳 / 墓碑 / rev 全部保留。写库前自动 VACUUM INTO 备份，默认只干跑。
 *
 * 用法：
 *   node scripts/repair/repair-legacy-timeline-links.mjs --db <cloud.db>            # 干跑报告
 *   node scripts/repair/repair-legacy-timeline-links.mjs --db <cloud.db> --apply    # 备份并写入
 */
import { existsSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

const TABLE = "task_timeline_link";
const TASK_TABLE = "task";
const TIMELINE_TABLE = "task_timeline";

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
  .prepare("SELECT row_id, payload, deleted FROM row_states WHERE table_name=? ORDER BY row_id")
  .all(TABLE);
const existing = new Set(rows.map((row) => row.row_id));
const taskIds = new Set(
  db.prepare("SELECT row_id FROM row_states WHERE table_name=?").all(TASK_TABLE).map((row) => row.row_id),
);
const timelineIds = new Set(
  db.prepare("SELECT row_id FROM row_states WHERE table_name=?").all(TIMELINE_TABLE).map((row) => row.row_id),
);

const plan = [];
const problems = [];
for (const row of rows) {
  let payload;
  try {
    payload = JSON.parse(row.payload);
  } catch {
    problems.push({ row: row.row_id, reason: "payload 不是合法 JSON" });
    continue;
  }
  const taskId = payload && typeof payload.task_id === "string" ? payload.task_id : "";
  if (!taskId) {
    problems.push({ row: row.row_id, reason: "payload 缺 task_id" });
    continue;
  }
  if (row.row_id === taskId) continue; // 已矫正或本来就是新格式
  if (existing.has(taskId) && taskId !== row.row_id) {
    problems.push({ row: row.row_id, reason: "目标主键已被占用：" + taskId });
    continue;
  }
  if (!taskIds.has(taskId)) problems.push({ row: row.row_id, reason: "云端缺这个任务行：" + taskId });
  if (!timelineIds.has(payload.timeline_id)) {
    problems.push({ row: row.row_id, reason: "云端缺这条时间线：" + String(payload.timeline_id) });
  }
  plan.push({ row_id: row.row_id, task_id: taskId, payload: { ...payload, id: taskId }, deleted: row.deleted });
}

const deletedCount = plan.filter((item) => item.deleted).length;
console.log(
  "表 " + TABLE + " 共 " + rows.length + " 行，主键与 task_id 不一致 " + plan.length + " 行" +
    "（其中墓碑 " + deletedCount + " 行），需要人工确认的问题 " + problems.length + " 条。",
);
for (const problem of problems.slice(0, 20)) console.log("  ! " + problem.row + "：" + problem.reason);
if (problems.length > 20) console.log("  …其余 " + (problems.length - 20) + " 条省略");
for (const item of plan.slice(0, 5)) console.log("  · " + item.row_id + " → " + item.task_id);

if (!apply) {
  console.log("干跑结束：加 --apply 会先备份再改写。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}
if (!plan.length) {
  console.log("没有需要改写的主键。");
  db.close();
  process.exit(problems.length ? 1 : 0);
}

const backupPath = dbPath + ".bak-linkids-" + new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
db.exec("VACUUM INTO '" + backupPath.replace(/'/g, "''") + "'");
console.log("已备份：" + backupPath);

db.exec("BEGIN IMMEDIATE");
try {
  const update = db.prepare(
    "UPDATE row_states SET row_id=?, payload=?, updated_at=? WHERE table_name=? AND row_id=?",
  );
  const now = Date.now();
  for (const item of plan) update.run(item.task_id, JSON.stringify(item.payload), now, TABLE, item.row_id);
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  console.error("写入失败，已回滚：" + String(error && error.message ? error.message : error));
  db.close();
  process.exit(1);
}

const left = db
  .prepare(
    "SELECT COUNT(*) AS n FROM row_states WHERE table_name=? AND row_id <> json_extract(payload,'$.task_id')",
  )
  .get(TABLE).n;
console.log("改写完成：" + plan.length + " 行；复查仍不一致 " + left + " 行。");
db.close();
process.exit(left || problems.length ? 1 : 0);
