/**
 * 消息子插件：表结构与通用行转换。
 *
 * 只依赖 api.db（node:sqlite DatabaseSync），不 import 宿主模块。
 * 消息只在本机保存：apply 里显式 `sync: { tables: [] }`（默认按行同步），
 * 也不提供 exportData/importData，因此不会进入备份包。
 */

import { createTableSql, defineTable, ensureTable } from "../../../lib/backend/schema.js";
import {
  createDbCore,
  tableExists as sharedTableExists,
  tx as sharedTx,
} from "../../../lib/backend/db-core.js";

export const MESSAGE_TABLE = "message";

const MESSAGE_TABLE_DEF = defineTable({
  name: MESSAGE_TABLE,
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "title", type: "TEXT", notNull: true },
    { name: "body", type: "TEXT", notNull: true, default: "" },
    { name: "level", type: "TEXT", notNull: true, default: "info" },
    { name: "source", type: "TEXT", notNull: true, default: "" },
    { name: "audience", type: "TEXT", notNull: true, default: "all" },
    { name: "dedupe_key", type: "TEXT" },
    { name: "meta", type: "TEXT", notNull: true, default: "" },
    { name: "created_at", type: "INTEGER", notNull: true },
    { name: "read_at", type: "INTEGER" },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
  indexes: [
    // 去重键只在存活行之间唯一：软删掉的旧消息不占位。
    "CREATE UNIQUE INDEX IF NOT EXISTS uk_message_dedupe ON message(dedupe_key) WHERE dedupe_key IS NOT NULL AND deleted_at IS NULL;",
    "CREATE INDEX IF NOT EXISTS idx_message_created ON message(deleted_at, created_at DESC);",
    "CREATE INDEX IF NOT EXISTS idx_message_unread ON message(deleted_at, read_at);",
  ],
});

/** 声明式表结构：建表、补列、索引都由此展开，供结构审计读取。 */
export const SCHEMA_TABLES = [MESSAGE_TABLE_DEF];

/** 兼容既有导出：由同一份声明生成。 */
export const MESSAGE_DDL = [createTableSql(MESSAGE_TABLE_DEF)];
export const MESSAGE_INDEX_DDL = MESSAGE_TABLE_DEF.indexes;

const core = createDbCore({ prefix: "msg" });
/** 宿主注入同步时钟；未注入时退回本地单调时钟，保证同一毫秒内创建的多条消息有序。 */
export const bindClock = core.bindClock;
export const now = core.now;
export const newId = core.newId;
export const tableExists = sharedTableExists;
export const tx = sharedTx;

/** 行 → 对外对象。时间统一用毫秒时间戳，由客户端本地化显示。 */
export function rowMessage(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    body: row.body || "",
    level: row.level || "info",
    source: row.source || "",
    audience: row.audience || "all",
    dedupeKey: row.dedupe_key || null,
    meta: row.meta || "",
    createdAt: row.created_at,
    readAt: row.read_at || null,
    read: !!row.read_at,
    rev: row.rev,
  };
}

export function ensureSchema(db) {
  for (const table of SCHEMA_TABLES) ensureTable(db, table);
}
