"use strict";
/**
 * 弹幕库的备份导出/导入（薄声明）。
 *
 * 通用骨架在 packages/addons/lib/backend/backup-core.js；只搬 danmaku 一张表，
 * 行内字段与库表同形（含墓碑与 rev）。播放节奏与桌面层开关属于本机配置，不进备份。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../lib/backend/backup-core.js";
import { DANMAKU_COLUMNS } from "./db/db.js";

export const SCHEMA_VERSION = 1;

const DANMAKU_TABLE = "danmaku";

/**
 * 老备份只有 formatVersion、且行里可能没有 id。body 上有「未删除时唯一」的索引，
 * 同一句话换了 id 再导入会被索引拦下，所以按 body 认领成本机已有行，交给策略裁决。
 */
function locateByBody(ctx, row) {
  if (row.deleted_at !== null && row.deleted_at !== undefined) return;
  const body = String(row.body == null ? "" : row.body);
  const same = ctx.db.prepare("SELECT id FROM danmaku WHERE body=? AND deleted_at IS NULL").get(body);
  if (same && String(same.id) !== String(row.id)) row.id = same.id;
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => (raw && typeof raw === "object" ? raw : JSON.parse(String(raw))),
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.danmaku)) throw new Error("弹幕备份结构不完整");
    const version = data.schemaVersion === undefined ? data.formatVersion : data.schemaVersion;
    if (version !== undefined) assertBackupVersion(version, { min: 1, max: SCHEMA_VERSION, label: "弹幕" });
  },
  tables: [{ table: DANMAKU_TABLE, key: "danmaku", columns: DANMAKU_COLUMNS, revFloor: true, locate: locateByBody }],
  fail(ctx, message) {
    return { ok: false, imported: 0, skipped: 0, failed: 0, policy: ctx.policy, message };
  },
  success(ctx) {
    return {
      ok: ctx.failed === 0,
      imported: ctx.imported,
      skipped: ctx.skipped,
      failed: ctx.failed,
      policy: ctx.policy,
      message:
        "导入弹幕 " + ctx.imported + " 条" +
        (ctx.skipped ? "，跳过 " + ctx.skipped + " 条" : "") +
        (ctx.failed ? "，失败 " + ctx.failed + " 条" : ""),
    };
  },
};

export function exportDanmakuData(db) {
  return exportBackup({ db }, {
    schemaVersion: SCHEMA_VERSION,
    extras: () => ({ formatVersion: 1, note: "只含弹幕库本体；播放节奏与桌面层开关属于本机配置，不进备份。" }),
    tables: [{ table: DANMAKU_TABLE, key: "danmaku", orderBy: "sort_order ASC,created_at ASC,id ASC" }],
  });
}

export function importDanmakuData(db, raw, options) {
  return importBackup({ db }, raw, options, spec);
}
