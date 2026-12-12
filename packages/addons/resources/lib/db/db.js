/**
 * 资源域的表结构与幂等补齐。
 *
 * 建表与「老库补列」共用 packages/addons/lib/backend/schema.js 的声明，
 * 迁移不依赖 schema_version（云同步会把版本号写高），只靠形状探测。
 */
import { randomBytes } from "node:crypto";
import { defineTable, ensureTable, tableExists } from "../../../lib/backend/schema.js";

const RESOURCE = [
  { name: "id", type: "TEXT", primaryKey: true },
  { name: "parent_id", type: "TEXT", notNull: true, default: "0" },
  { name: "path", type: "TEXT", notNull: true },
  { name: "sort", type: "INTEGER", notNull: true, default: 0 },
  { name: "depth", type: "INTEGER", notNull: true, default: 0 },
  { name: "name", type: "TEXT", notNull: true },
  { name: "name_key", type: "TEXT", notNull: true },
  { name: "kind", type: "TEXT", notNull: true, default: "file" },
  { name: "ext", type: "TEXT", notNull: true, default: "" },
  { name: "mime", type: "TEXT" },
  { name: "size", type: "INTEGER" },
  { name: "sha256", type: "TEXT" },
  { name: "origin", type: "TEXT", notNull: true, default: "copy" },
  { name: "note", type: "TEXT", notNull: true, default: "" },
  { name: "created_at", type: "INTEGER", notNull: true },
  { name: "updated_at", type: "INTEGER", notNull: true },
  { name: "deleted_at", type: "INTEGER" },
  { name: "deleted_root_id", type: "TEXT" },
  { name: "rev", type: "INTEGER", notNull: true, default: 1 },
];

/** 表声明：列写成对象让共享层能生成 CREATE TABLE 与 ALTER TABLE 两份 SQL。 */
export const SCHEMA_TABLES = [
  defineTable({
    name: "resource",
    columns: RESOURCE,
    indexes: [
      "CREATE INDEX IF NOT EXISTS idx_resource_parent ON resource(parent_id)",
      "CREATE INDEX IF NOT EXISTS idx_resource_path ON resource(path)",
      "CREATE INDEX IF NOT EXISTS idx_resource_sort ON resource(parent_id, sort)",
      "CREATE INDEX IF NOT EXISTS idx_resource_sha ON resource(sha256)",
      "CREATE INDEX IF NOT EXISTS idx_resource_name ON resource(name_key)",
      "CREATE INDEX IF NOT EXISTS idx_resource_updated ON resource(updated_at)",
    ],
  }),
  defineTable({
    name: "resource_link",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "resource_id", type: "TEXT", notNull: true },
      { name: "owner_type", type: "TEXT", notNull: true },
      { name: "owner_id", type: "TEXT", notNull: true },
      { name: "created_at", type: "INTEGER", notNull: true },
      { name: "updated_at", type: "INTEGER", notNull: true },
      { name: "deleted_at", type: "INTEGER" },
      { name: "rev", type: "INTEGER", notNull: true, default: 1 },
    ],
    indexes: [
      "CREATE UNIQUE INDEX IF NOT EXISTS uk_resource_link ON resource_link(resource_id, owner_type, owner_id) WHERE deleted_at IS NULL",
    ],
  }),
  defineTable({
    name: "resource_blob",
    columns: [
      { name: "sha256", type: "TEXT", primaryKey: true },
      { name: "size", type: "INTEGER", notNull: true },
      { name: "state", type: "TEXT", notNull: true, default: "local" },
      { name: "verified_at", type: "INTEGER" },
      { name: "last_access_at", type: "INTEGER" },
      { name: "created_at", type: "INTEGER", notNull: true },
      { name: "updated_at", type: "INTEGER", notNull: true },
    ],
  }),
  defineTable({
    name: "resource_transfer",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "direction", type: "TEXT", notNull: true },
      { name: "sha256", type: "TEXT", notNull: true },
      { name: "resource_id", type: "TEXT" },
      { name: "state", type: "TEXT", notNull: true },
      { name: "bytes_total", type: "INTEGER", notNull: true, default: 0 },
      { name: "bytes_done", type: "INTEGER", notNull: true, default: 0 },
      { name: "etag", type: "TEXT" },
      { name: "upload_id", type: "TEXT" },
      { name: "part_size", type: "INTEGER", notNull: true, default: 0 },
      { name: "chunked", type: "INTEGER", notNull: true, default: 1 },
      { name: "attempts", type: "INTEGER", notNull: true, default: 0 },
      { name: "reason", type: "TEXT", notNull: true, default: "manual" },
      { name: "next_at", type: "INTEGER" },
      { name: "error", type: "TEXT" },
      { name: "error_code", type: "TEXT" },
      { name: "created_at", type: "INTEGER", notNull: true },
      { name: "updated_at", type: "INTEGER", notNull: true },
      { name: "started_at", type: "INTEGER" },
      { name: "finished_at", type: "INTEGER" },
    ],
    indexes: [
      "CREATE INDEX IF NOT EXISTS idx_transfer_state ON resource_transfer(state, created_at)",
      "CREATE UNIQUE INDEX IF NOT EXISTS uk_transfer_live ON resource_transfer(direction, sha256) WHERE state IN ('queued','running')",
    ],
  }),
  defineTable({
    name: "resource_transfer_part",
    columns: [
      { name: "transfer_id", type: "TEXT", notNull: true },
      { name: "part_no", type: "INTEGER", notNull: true },
      { name: "bytes", type: "INTEGER", notNull: true, default: 0 },
      { name: "etag", type: "TEXT" },
      { name: "state", type: "TEXT", notNull: true, default: "done" },
      { name: "updated_at", type: "INTEGER", notNull: true },
    ],
    constraints: ["PRIMARY KEY (transfer_id, part_no)"],
    indexes: [],
  }),
  defineTable({
    name: "resource_op",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "request_key", type: "TEXT" },
      { name: "type", type: "TEXT", notNull: true },
      { name: "mode", type: "TEXT" },
      { name: "state", type: "TEXT", notNull: true },
      { name: "cancel_requested", type: "INTEGER", notNull: true, default: 0 },
      { name: "phase", type: "TEXT" },
      { name: "parent_id", type: "TEXT" },
      { name: "resource_id", type: "TEXT" },
      { name: "source_path", type: "TEXT" },
      { name: "target_path", type: "TEXT" },
      { name: "target_dir_path", type: "TEXT" },
      { name: "bytes_total", type: "INTEGER", notNull: true, default: 0 },
      { name: "bytes_done", type: "INTEGER", notNull: true, default: 0 },
      { name: "files_total", type: "INTEGER", notNull: true, default: 0 },
      { name: "files_done", type: "INTEGER", notNull: true, default: 0 },
      { name: "error_code", type: "TEXT" },
      { name: "error", type: "TEXT" },
      { name: "attempts", type: "INTEGER", notNull: true, default: 0 },
      { name: "created_at", type: "INTEGER", notNull: true },
      { name: "updated_at", type: "INTEGER", notNull: true },
      { name: "started_at", type: "INTEGER" },
      { name: "finished_at", type: "INTEGER" },
    ],
    indexes: [
      "CREATE UNIQUE INDEX IF NOT EXISTS uk_resource_op_request ON resource_op(request_key) WHERE request_key IS NOT NULL",
      "CREATE INDEX IF NOT EXISTS idx_resource_op_state ON resource_op(state, created_at)",
    ],
  }),
  defineTable({
    name: "resource_origin_local",
    columns: [
      { name: "resource_id", type: "TEXT", primaryKey: true },
      { name: "source_path", type: "TEXT", notNull: true },
      { name: "source_dev", type: "INTEGER" },
      { name: "source_ino", type: "INTEGER" },
      { name: "size", type: "INTEGER" },
      { name: "mtime", type: "INTEGER" },
      { name: "created_at", type: "INTEGER", notNull: true },
    ],
    indexes: [],
  }),
  defineTable({
    name: "resource_store_local",
    columns: [
      { name: "id", type: "TEXT", primaryKey: true },
      { name: "root_path", type: "TEXT", notNull: true },
      { name: "state", type: "TEXT", notNull: true },
      { name: "layout", type: "TEXT", notNull: true, default: "sha256-v1" },
      { name: "fs_id", type: "TEXT" },
      { name: "last_scan_at", type: "INTEGER" },
      { name: "last_error", type: "TEXT" },
      { name: "updated_at", type: "INTEGER", notNull: true },
    ],
    constraints: ["CHECK(id = 'default')"],
    indexes: [],
  }),
];

export function ensureSchema(db) {
  for (const table of SCHEMA_TABLES) ensureTable(db, table);
}

let clockBase = 0;
let clockTick = 0;
/** 宿主时钟：保证同一毫秒内多次写入仍单调递增，排序与 LWW 才稳定。 */
export function bindClock(nowFn) {
  clockBase = 0;
  clockTick = 0;
  if (typeof nowFn !== "function") return;
  const probe = Number(nowFn());
  clockBase = Number.isFinite(probe) ? probe : Date.now();
}
export function now() {
  const real = Date.now();
  const base = clockBase || real;
  const value = Math.max(base, real) + clockTick;
  clockTick += 0.001;
  return Math.floor(value) || real;
}

/** UUIDv7 风格：时间前缀保证大致有序，随机后缀防碰撞。 */
export function newId() {
  const ts = Date.now().toString(16).padStart(12, "0");
  return ts + "-" + randomBytes(10).toString("hex");
}

/** 单事务：BEGIN IMMEDIATE 抢写锁，回调抛错整体回滚。 */
export function tx(db, fn) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    db.exec("COMMIT");
    return out;
  } catch (e) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* 回滚失败交给上层诊断 */
    }
    throw e;
  }
}

export { tableExists };

export function pageInfo(total, page, size) {
  const pages = Math.ceil(total / size) || 0;
  const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), Math.max(1, pages));
  return { total, current, size, pages, pageable: { pageNumber: current, pageSize: size, offset: (current - 1) * size } };
}

export function sizeOf(value, fallback = 20, max = 200) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.min(max, Math.floor(n)) : fallback;
}
