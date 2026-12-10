#!/usr/bin/env node
// 存量重复数据只读扫描：只输出重复分组供人工确认，不删除任何行。
//
// 背景：2026-11-22 升级后导入旧备份时，工资域忽略导入策略、每行都 create 新 id，
// 于是整份备份被复制了一遍。导入侧已改为按 id UPSERT + 自然键兜底（见
// docs/specs/15-数据备份.md「导入语义」），这个脚本用来清点历史遗留的重复行。
//
// 用法：
//   node scripts/verify/scan-duplicate-rows.mjs            # 扫描默认库（$WB_HOME/workbench.db 或 ~/.dsh/workbench/workbench.db）
//   node scripts/verify/scan-duplicate-rows.mjs --db <路径> [--strict]
// --strict 时发现重复以退出码 2 结束，便于接到人工流程里。

import { DatabaseSync } from "node:sqlite";
import { homedir } from "node:os";
import { join } from "node:path";
import { existsSync, statSync } from "node:fs";

const argv = process.argv.slice(2);
const flag = (name) => argv.includes(name);
const value = (name) => {
  const at = argv.indexOf(name);
  return at >= 0 ? argv[at + 1] : "";
};

const dbPath = value("--db") || process.env.WB_DB || join(process.env.WB_HOME || join(homedir(), ".dsh", "workbench"), "workbench.db");
if (!existsSync(dbPath)) {
  console.error("找不到数据库：" + dbPath);
  process.exit(1);
}

const db = new DatabaseSync(dbPath, { readOnly: true });

// 自然键 = 展示上看不出差别的同一个业务对象；金额/时间全部参与比较，避免误合并合法的同日多笔。
const CHECKS = [
  {
    id: "salary_record",
    title: "工资记录",
    sql: `SELECT pay_date, IFNULL(income_period,'') period, cycle, ROUND(gross_pay,2) gross, ROUND(net_pay,2) net, note,
                 COUNT(*) n, GROUP_CONCAT(id) ids, MIN(created_at) first_at, MAX(updated_at) last_at
            FROM salary_record WHERE deleted_at IS NULL
           GROUP BY pay_date, IFNULL(income_period,''), cycle, ROUND(gross_pay,2), ROUND(net_pay,2), note
          HAVING COUNT(*) > 1
           ORDER BY n DESC, pay_date DESC`,
    describe: (r) => `${r.pay_date} 所属期=${r.period || "-"} ${r.cycle} 应发=${r.gross} 实发=${r.net} 备注=${r.note || "-"}`,
  },
  {
    id: "calendar_event",
    title: "日历事件",
    sql: `SELECT title, start_at, end_at, COUNT(*) n, GROUP_CONCAT(id) ids
            FROM calendar_event WHERE deleted_at IS NULL
           GROUP BY title, start_at, end_at
          HAVING COUNT(*) > 1
           ORDER BY n DESC, start_at DESC`,
    describe: (r) => `${r.title} ${new Date(r.start_at).toISOString()} → ${new Date(r.end_at).toISOString()}`,
  },
  {
    id: "contact",
    title: "联系人",
    sql: `SELECT name, org, COUNT(*) n, GROUP_CONCAT(id) ids
            FROM contact WHERE deleted_at IS NULL
           GROUP BY name, org
          HAVING COUNT(*) > 1
           ORDER BY n DESC, name`,
    describe: (r) => `${r.name}${r.org ? "（" + r.org + "）" : ""}`,
  },
];

let totalGroups = 0;
let totalRows = 0;
console.log("只读扫描：" + dbPath);
console.log("库大小：" + (statSync(dbPath).size / 1024 / 1024).toFixed(2) + " MB");
for (const check of CHECKS) {
  let rows = [];
  try {
    rows = db.prepare(check.sql).all();
  } catch (error) {
    console.log(`\n[跳过] ${check.title}（${check.id}）：${String((error && error.message) || error)}`);
    continue;
  }
  if (!rows.length) {
    console.log(`\n✓ ${check.title}（${check.id}）：无重复分组`);
    continue;
  }
  const extra = rows.reduce((sum, r) => sum + (Number(r.n) - 1), 0);
  totalGroups += rows.length;
  totalRows += extra;
  console.log(`\n! ${check.title}（${check.id}）：${rows.length} 组重复，多出 ${extra} 行`);
  for (const r of rows) {
    console.log(`  · 组内 ${r.n} 行：${check.describe(r)}`);
    console.log(`    ids: ${String(r.ids).split(",").join(", ")}`);
  }
}
db.close();

console.log("\n合计：" + totalGroups + " 组重复，多出 " + totalRows + " 行（脚本只读，未删除任何数据）");
if (totalGroups > 0) {
  console.log("处理建议：人工确认后先备份数据库，再按 id 保留最新一条、软删除其余行。");
  if (flag("--strict")) process.exit(2);
}
