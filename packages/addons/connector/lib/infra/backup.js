/**
 * 连接器的备份导出/导入（薄声明）。
 *
 * 只搬来源定义：cursor、secret_id、抓到的条目与运行记录都不进备份。导出行与库表同形
 * （含墓碑与 rev），导入按 id 幂等，已存在的来源会按策略被备份更新而不是永远跳过。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../../lib/backend/backup-core.js";
import { SOURCE_COLUMNS, now } from "../db/db.js";
import { driverById } from "../drivers/index.js";

export const SCHEMA_VERSION = 2;

const SOURCE_TABLE = "connector_source";
const STATE_TABLE = "connector_source_state";

function text(value, max) {
  return String(value == null ? "" : value).slice(0, max);
}

/** 驱动把配置收口成合法形状；未知驱动或配置不合法时返回 null，由调用方跳过/拒绝该行。 */
function normalizeConfig(driverId, input) {
  const driver = driverById(String(driverId || ""));
  if (!driver) return null;
  let config = input;
  if (typeof config === "string") {
    try {
      config = JSON.parse(config);
    } catch {
      return null;
    }
  }
  try {
    return { driver, config: driver.validate(config || {}) };
  } catch {
    return null;
  }
}

/** 老备份（formatVersion 1）是 camelCase 投影行：把 config/sinkConfig 还原成库里的 JSON 文本。 */
function legacySource(row) {
  const stamp = now();
  const normalized = normalizeConfig(row.driver, row.config);
  if (!normalized) throw new Error("未知的驱动或配置不合法：" + String(row.driver || ""));
  return {
    id: String(row.id || ""),
    name: text(row.name, 80),
    driver: normalized.driver.id,
    config: JSON.stringify(normalized.config),
    enabled: row.enabled === false ? 0 : 1,
    schedule_sec: Number(row.scheduleSec) || 900,
    sink: row.sink === "message" ? "message" : "none",
    sink_config: JSON.stringify(row.sinkConfig || {}),
    created_at: Number(row.createdAt) || stamp,
    updated_at: Number(row.updatedAt) || stamp,
    deleted_at: null,
    rev: 1,
  };
}

function convertSource(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacySource(row);
  if (!next.id) throw new Error("来源缺少 id");
  if (!String(next.name || "")) throw new Error("来源缺少名称");
  // 新格式的 config 是库里的 JSON 文本：仍要过一遍驱动校验，坏配置不落库。
  const normalized = normalizeConfig(next.driver, next.config);
  if (!normalized) throw new Error("未知的驱动或配置不合法：" + String(next.driver || ""));
  next.driver = normalized.driver.id;
  next.config = JSON.stringify(normalized.config);
  next.sink_config = typeof next.sink_config === "string" ? next.sink_config : JSON.stringify(next.sink_config || {});
  return next;
}

function skipUnknownDriver(original) {
  return !driverById(String((original && original.driver) || ""));
}

/** 新来源补一条空的运行状态行；已存在的不动，cursor 与密钥引用留在本机。 */
function ensureState(ctx, row) {
  ctx.db
    .prepare("INSERT OR IGNORE INTO " + STATE_TABLE + " (source_id,secret_id,cursor,next_run_at,delivery_enabled,updated_at) VALUES (?,?,?,?,?,?)")
    .run(row.id, null, "", 0, 1, now());
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => (raw && typeof raw === "object" ? raw : JSON.parse(String(raw))),
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.sources)) throw new Error("连接器备份结构不完整");
    const version = data.schemaVersion === undefined ? data.formatVersion : data.schemaVersion;
    if (version !== undefined) assertBackupVersion(version, { min: 1, max: SCHEMA_VERSION, label: "连接器" });
  },
  tables: [
    {
      table: SOURCE_TABLE,
      key: "sources",
      columns: SOURCE_COLUMNS,
      revFloor: true,
      convert: convertSource,
      skipIf: skipUnknownDriver,
      afterRow: ensureState,
    },
  ],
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
      message: ctx.failed ? "部分连接器来源导入失败：" + ctx.errors.join("；") : undefined,
    };
  },
};

export function exportConnectorData(api) {
  return exportBackup(api, {
    schemaVersion: SCHEMA_VERSION,
    extras: () => ({
      formatVersion: 1,
      exportedAt: new Date(now()).toISOString(),
      note: "只导出来源定义；cursor、secret_id、条目与运行记录不进入备份。",
    }),
    tables: [{ table: SOURCE_TABLE, key: "sources", orderBy: "created_at ASC,id ASC" }],
  });
}

export function importConnectorData(api, raw, options) {
  return importBackup(api, raw, options, spec);
}
