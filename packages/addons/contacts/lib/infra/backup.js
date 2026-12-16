/**
 * 联系人模块的备份导出/导入（薄声明）。
 *
 * 通用骨架在 packages/addons/lib/backend/backup-core.js；这里只保留联系人域的版本、
 * 回执、自然键与内嵌子表（多值字段 / 所属分组）。导出行是库表原始行（含墓碑与 rev），
 * 子表按联系人内嵌成 fields / groups 两个数组，随联系人一起搬运。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../../lib/backend/backup-core.js";
import { CONTACT_COLUMNS, GROUP_COLUMNS, newId, now } from "../db/db.js";

export const SCHEMA_VERSION = 2;

const CONTACT_TABLE = "contact";
const GROUP_TABLE = "contact_group";

function stampOf(row) {
  const stamp = now();
  return {
    created: Number(row && row.createdAt) > 0 ? Number(row.createdAt) : stamp,
    updated: Number(row && row.updatedAt) > 0 ? Number(row.updatedAt) : stamp,
    rev: Number(row && row.rev) > 0 ? Number(row.rev) : 1,
  };
}

/** 老备份是 camelCase 映射行（无墓碑、无 rev）：只做键名反解，值本来出自本域映射。 */
function legacyGroup(row) {
  const stamp = stampOf(row);
  return {
    id: row.id || newId("cg"),
    name: String(row.name || ""),
    color: String(row.color || ""),
    created_at: stamp.created,
    updated_at: stamp.updated,
    deleted_at: null,
    rev: stamp.rev,
  };
}

function legacyContact(row) {
  const stamp = stampOf(row);
  return {
    id: row.id || newId("ct"),
    name: String(row.name || ""),
    org: String(row.org || ""),
    title: String(row.title || ""),
    note: String(row.note || ""),
    birthday: String(row.birthday || ""),
    created_at: stamp.created,
    updated_at: stamp.updated,
    deleted_at: null,
    rev: stamp.rev,
  };
}

function convertContact(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyContact(row);
  if (!next.id) next.id = newId("ct");
  return next;
}

function convertGroup(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyGroup(row);
  if (!next.id) next.id = newId("cg");
  return next;
}

/** 分组按名字认领本机已有行：备份里的分组 id 与本地不同源时，先把 id 换成本机那一行。 */
function locateGroup(ctx, row) {
  const backupId = String(row.id || "");
  const same = backupId ? ctx.db.prepare("SELECT id FROM contact_group WHERE id=?").get(backupId) : null;
  if (!same) {
    const byName = ctx.db.prepare("SELECT id FROM contact_group WHERE deleted_at IS NULL AND name=? ORDER BY created_at LIMIT 1").get(String(row.name || ""));
    if (byName) row.id = byName.id;
  }
}

function locateContact(ctx, row) {
  const same = ctx.db.prepare("SELECT id FROM contact WHERE id=?").get(String(row.id || ""));
  if (same) return;
  const byNatural = ctx.db
    .prepare("SELECT id FROM contact WHERE deleted_at IS NULL AND name=? AND org=? ORDER BY created_at LIMIT 1")
    .get(String(row.name || ""), String(row.org || ""));
  if (byNatural) row.id = byNatural.id;
}

/** 多值字段与分组整组替换：旧行改墓碑而不是物理删除，其它设备才看得到「删掉了」。 */
function writeNested(ctx, row, original) {
  const engine = ctx.spec && ctx.spec.children;
  if (!engine || typeof engine.writeNested !== "function") throw new Error("联系人引擎未就绪，无法写入字段与分组");
  engine.writeNested(row.id, original);
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => (raw && typeof raw === "object" ? raw : JSON.parse(String(raw))),
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.contacts) || !Array.isArray(data.groups)) throw new Error("联系人备份结构不完整");
    if (data.schemaVersion !== undefined) assertBackupVersion(data.schemaVersion, { min: 1, max: SCHEMA_VERSION, label: "联系人" });
  },
  tables: [
    { table: GROUP_TABLE, key: "groups", columns: GROUP_COLUMNS, revFloor: true, convert: convertGroup, locate: locateGroup },
    {
      table: CONTACT_TABLE,
      key: "contacts",
      columns: CONTACT_COLUMNS,
      revFloor: true,
      convert: convertContact,
      locate: locateContact,
      afterRow: writeNested,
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
      message: ctx.failed ? "部分联系人/分组导入失败：" + ctx.errors.join("；") : undefined,
    };
  },
};

/** 只导出联系人内嵌的两个子表：字段与分组成员不单独成表，随联系人整体还原。 */
function readContacts(db) {
  const contacts = db.prepare("SELECT * FROM contact ORDER BY name ASC,id ASC").all();
  const fields = new Map();
  for (const row of db.prepare("SELECT contact_id,kind,label,value,primary_flag FROM contact_field WHERE deleted_at IS NULL ORDER BY sort,rowid").all()) {
    if (!fields.has(row.contact_id)) fields.set(row.contact_id, []);
    fields.get(row.contact_id).push({ kind: row.kind, label: row.label, value: row.value, primary: !!row.primary_flag });
  }
  const groups = new Map();
  for (const row of db.prepare("SELECT m.contact_id,g.id AS group_id,g.name AS group_name FROM contact_group_member m JOIN contact_group g ON g.id=m.group_id WHERE m.deleted_at IS NULL AND g.deleted_at IS NULL ORDER BY g.name").all()) {
    if (!groups.has(row.contact_id)) groups.set(row.contact_id, []);
    groups.get(row.contact_id).push({ id: row.group_id, name: row.group_name });
  }
  return contacts.map((row) => Object.assign({}, row, { fields: fields.get(row.id) || [], groups: groups.get(row.id) || [] }));
}

export function exportContactsData(api) {
  return exportBackup(api, {
    schemaVersion: SCHEMA_VERSION,
    tables: [
      { table: GROUP_TABLE, key: "groups", orderBy: "created_at ASC,id ASC" },
      { table: CONTACT_TABLE, key: "contacts", read: (ctx) => readContacts(ctx.db) },
    ],
  });
}

export function importContactsData(api, raw, options, engine) {
  return importBackup(api, raw, options, Object.assign({}, spec, { children: engine }));
}
