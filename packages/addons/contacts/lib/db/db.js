/** 联系人域数据层：联系人、分组、多值字段、分组成员。 */
import { defineTable, ensureTable } from "../../../lib/backend/schema.js";
import { createDbCore, makeRowMapper } from "../../../lib/backend/db-core.js";

const core = createDbCore();
/** 宿主注入同步时钟；未注入时退回本地单调时钟，同一毫秒内的两次写入不会撞 updated_at。 */
export const bindClock = core.bindClock;
export const now = core.now;
export const newId = core.newId;

const CONTACT_TABLE = defineTable({
  name: "contact",
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "name", type: "TEXT", notNull: true },
    { name: "org", type: "TEXT", notNull: true, default: "" },
    { name: "title", type: "TEXT", notNull: true, default: "" },
    { name: "note", type: "TEXT", notNull: true, default: "" },
    { name: "birthday", type: "TEXT", notNull: true, default: "" },
    { name: "created_at", type: "INTEGER", notNull: true },
    { name: "updated_at", type: "INTEGER", notNull: true },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
  indexes: [
    "CREATE INDEX IF NOT EXISTS idx_contact_name ON contact(name)",
    "CREATE INDEX IF NOT EXISTS idx_contact_updated ON contact(updated_at)",
  ],
});

const GROUP_TABLE = defineTable({
  name: "contact_group",
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "name", type: "TEXT", notNull: true },
    { name: "color", type: "TEXT", notNull: true, default: "" },
    { name: "created_at", type: "INTEGER", notNull: true },
    { name: "updated_at", type: "INTEGER", notNull: true },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
});

/**
 * 多值字段与分组成员的形状要和行级同步对得上：updated_at 用来比新旧，deleted_at 存墓碑。
 * 「先 DELETE 再 INSERT」的整组替换必须改成墓碑，否则别的设备下一轮拉取会把旧行拉回来。
 * 分组成员有 UNIQUE(group_id, contact_id)，墓碑行仍占这个唯一键，重新加组时要唤醒旧行而不是再插一条。
 */
const FIELD_TABLE = defineTable({
  name: "contact_field",
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "contact_id", type: "TEXT", notNull: true },
    { name: "kind", type: "TEXT", notNull: true },
    { name: "label", type: "TEXT", notNull: true, default: "" },
    { name: "value", type: "TEXT", notNull: true },
    { name: "primary_flag", type: "INTEGER", notNull: true, default: 0 },
    { name: "sort", type: "INTEGER", notNull: true, default: 0 },
    { name: "updated_at", type: "INTEGER", notNull: true, default: 0 },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
  indexes: ["CREATE INDEX IF NOT EXISTS idx_contact_field ON contact_field(contact_id)"],
});

const MEMBER_TABLE = defineTable({
  name: "contact_group_member",
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "group_id", type: "TEXT", notNull: true },
    { name: "contact_id", type: "TEXT", notNull: true },
    { name: "created_at", type: "INTEGER", notNull: true },
    { name: "updated_at", type: "INTEGER", notNull: true, default: 0 },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
  constraints: ["UNIQUE(group_id, contact_id)"],
  indexes: ["CREATE INDEX IF NOT EXISTS idx_contact_group_member ON contact_group_member(contact_id)"],
});

/** 声明式表结构：建表、补列、索引都由此展开，供结构审计读取。 */
export const SCHEMA_TABLES = [CONTACT_TABLE, GROUP_TABLE, FIELD_TABLE, MEMBER_TABLE];
/** 备份导入按本机列名对齐：直接取表声明的列序，避免与 DDL 漂移。 */
export const CONTACT_COLUMNS = CONTACT_TABLE.columns.map((c) => c.name);
export const GROUP_COLUMNS = GROUP_TABLE.columns.map((c) => c.name);

export function ensureSchema(db) {
  for (const table of SCHEMA_TABLES) ensureTable(db, table);
}

/** 行映射由列声明生成：改列不用再改一遍映射。 */
export const contactRow = makeRowMapper(CONTACT_TABLE, { omit: ["rev", "deleted_at"] });
export const groupRow = makeRowMapper(GROUP_TABLE, { omit: ["rev", "deleted_at"] });
