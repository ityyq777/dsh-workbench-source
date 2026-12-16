/**
 * 工资模块的备份导出/导入（薄声明）。
 *
 * 通用骨架在 packages/addons/lib/backend/backup-core.js；这里只保留工资域的版本、
 * 回执形状、自然键与老备份的字段反解。导出行就是库表原始行（含墓碑与 rev），
 * 因此导入能把「已删除」状态一起还原。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../../lib/backend/backup-core.js";
import { SALARY_COLUMNS, newId, now } from "../db/db.js";
import { MONEY_FIELDS } from "../domain/model.js";

export const SCHEMA_VERSION = 2;

const RECORD_TABLE = "salary_record";

/** 老备份是 camelCase 映射行（无墓碑、无 rev）：只做键名反解，值本来出自本域映射。 */
function legacyRecord(row) {
  const stamp = now();
  const out = {
    id: row.id || newId("sal"),
    pay_date: row.payDate,
    income_period: row.incomePeriod === undefined ? null : row.incomePeriod,
    cycle: row.cycle,
    employment_type: row.employmentType === undefined || row.employmentType === "" ? null : row.employmentType,
    note: typeof row.note === "string" ? row.note : "",
    created_at: Number(row.createdAt) || stamp,
    updated_at: Number(row.updatedAt) || stamp,
    deleted_at: null,
    rev: Number(row.rev) > 0 ? Number(row.rev) : 1,
  };
  for (const field of MONEY_FIELDS) out[field.column] = Number(row[field.key]) || 0;
  return out;
}

function convert(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyRecord(row);
  // 不同源的老备份可能没有 id：先补一个，locate 命中本机行时再换成那一行的主键。
  if (!next.id) next.id = newId("sal");
  return next;
}

/**
 * 自然键：同一天、同一所属期、应发实发与备注都一致的记录视为同一条，
 * 备份里的 id 与本机不同源时认领本机那一行，避免重复导入长出重复行。
 */
function locate(ctx, row) {
  if (row.pay_date === undefined) return;
  const local = ctx.db
    .prepare(
      "SELECT id FROM salary_record WHERE pay_date=? AND IFNULL(income_period,'')=? AND ABS(gross_pay-?)<0.005 AND ABS(net_pay-?)<0.005 AND note=?",
    )
    .get(row.pay_date, String(row.income_period == null ? "" : row.income_period), Number(row.gross_pay) || 0, Number(row.net_pay) || 0, String(row.note == null ? "" : row.note));
  if (local) row.id = local.id;
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => JSON.parse(String(raw)),
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.records)) throw new Error("工资备份结构不完整");
    // 老备份没有 schemaVersion，按第 1 版继续导入。
    if (data.schemaVersion !== undefined) assertBackupVersion(data.schemaVersion, { min: 1, max: SCHEMA_VERSION, label: "工资" });
  },
  structureMessage: () => "工资备份结构不完整",
  tables: [{ table: RECORD_TABLE, key: "records", columns: SALARY_COLUMNS, revFloor: true, convert, locate }],
  fail(ctx, message) {
    return { ok: false, imported: 0, skipped: 0, failed: 1, policy: ctx.policy, message };
  },
  success(ctx) {
    return {
      ok: ctx.failed === 0,
      imported: ctx.imported,
      skipped: ctx.skipped,
      failed: ctx.failed,
      policy: ctx.policy,
      message: ctx.failed ? "部分工资记录导入失败：" + ctx.errors.join("；") : undefined,
    };
  },
};

export function exportSalaryData(api) {
  return exportBackup(api, {
    schemaVersion: SCHEMA_VERSION,
    tables: [{ table: RECORD_TABLE, key: "records", orderBy: "pay_date ASC,created_at ASC,id ASC" }],
  });
}

export function importSalaryData(api, raw, options) {
  return importBackup(api, raw, options, spec);
}
