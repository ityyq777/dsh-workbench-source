/** Storage owns its rows; tags owns tag and tag_mapping. */
import { defineTable, ensureTable } from "../../../lib/backend/schema.js";
import { createDbCore, tableExists as sharedTableExists, tx as sharedTx } from "../../../lib/backend/db-core.js";

const core = createDbCore({ idKind: "uuidv7" });
/** 宿主注入同步时钟；未注入时退回本地单调时钟。 */
export const bindClock = core.bindClock;
export const now = core.now;
/** 主键改成 UUIDv7：与其它域同一形态，按时间有序，云端合并时可直接当排序键。 */
export const newId = core.newId;
export const tableExists = sharedTableExists;
const STORAGE_TABLE = defineTable({
  name: "storage",
  columns: [
    { name: "id", type: "TEXT", primaryKey: true },
    { name: "name", type: "TEXT", notNull: true },
    { name: "brand", type: "TEXT", notNull: true, default: "" },
    { name: "unit", type: "TEXT", notNull: true, default: "" },
    { name: "stock", type: "TEXT", notNull: true, default: "" },
    { name: "location", type: "TEXT", notNull: true, default: "" },
    { name: "img_list", type: "TEXT", notNull: true, default: "[]" },
    { name: "remark", type: "TEXT", notNull: true, default: "" },
    { name: "created_at", type: "INTEGER", notNull: true },
    { name: "updated_at", type: "INTEGER", notNull: true },
    { name: "deleted_at", type: "INTEGER" },
    { name: "rev", type: "INTEGER", notNull: true, default: 1 },
  ],
  indexes: [
    "CREATE INDEX IF NOT EXISTS idx_storage_updated ON storage(updated_at)",
    "CREATE INDEX IF NOT EXISTS idx_storage_name ON storage(name)",
  ],
});

/** 声明式表结构：建表、补列、索引都由此展开，供结构审计读取。 */
export const SCHEMA_TABLES = [STORAGE_TABLE];

export function ensureSchema(db) {
  for (const table of SCHEMA_TABLES) ensureTable(db, table);
}
/** 事务：顶层 BEGIN IMMEDIATE，已在事务里时退到 SAVEPOINT。 */
export const tx = sharedTx;
export function tagsOn(api) {
  const has = !!(api && api.caps && typeof api.caps.has === "function" && api.caps.has("wb-addon-tags"));
  return !!has && tableExists(api.db, "tag") && tableExists(api.db, "tag_mapping");
}
export function idsOf(value) {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new Error("标签 id 需要数组");
  return [...new Set(value.map((v) => String(v).trim()).filter(Boolean))];
}
export function imagesOf(value) {
  if (!Array.isArray(value) || value.length > 50) throw new Error("imgList 需要最多 50 个 HTTP(S) 图片 URL");
  return value.map((v) => {
    if (typeof v !== "string") throw new Error("图片 URL 必须是字符串");
    const text = v.trim();
    let u;
    try {
      u = new URL(text);
    } catch {
      throw new Error("图片 URL 无效");
    }
    if (!["http:", "https:"].includes(u.protocol) || u.username || u.password)
      throw new Error("图片只支持 HTTP(S) URL");
    return text;
  });
}
export function fieldsOf(args, old = {}) {
  const out = {};
  const input = { name: args.name, brand: args.brand, unit: args.unit, stock: args.stock, location: args.location, remark: args.remark };
  for (const key of ["name", "brand", "unit", "stock", "location", "remark"]) {
    const v = input[key] === undefined ? old[key] || "" : input[key];
    if (typeof v !== "string") throw new Error(key + " 必须是字符串");
    out[key] = v.trim();
    if (out[key].length > (key === "remark" ? 10000 : 200)) throw new Error(key + " 过长");
  }
  if (!out.name) throw new Error("物品名称不能为空");
  out.img_list = JSON.stringify(imagesOf(args.imgList === undefined ? JSON.parse(old.img_list || "[]") : args.imgList));
  return out;
}
export function rowStorage(api, row) {
  if (!row) return null;
  const tags = tagsOn(api)
    ? api.db
        .prepare(
          "SELECT t.id,t.name FROM tag t JOIN tag_mapping m ON m.tag_id=t.id WHERE m.item_type='storage' AND m.item_id=? AND m.deleted_at IS NULL AND t.deleted_at IS NULL ORDER BY t.name,t.id",
        )
        .all(row.id)
        .map((t) => ({ ...t }))
    : [];
  return {
    id: row.id,
    name: row.name,
    brand: row.brand,
    unit: row.unit,
    stock: row.stock,
    location: row.location || "",
    imgList: JSON.parse(row.img_list),
    remark: row.remark,
    tags,
    tagIds: tags.map((t) => t.id),
    createTime: new Date(row.created_at).toISOString(),
    updateTime: new Date(row.updated_at).toISOString(),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}
export function pageInfo(total, page, size) {
  const pages = Math.ceil(total / size),
    current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), Math.max(1, pages));
  return {
    total,
    current,
    size,
    pages,
    pageable: { pageNumber: current, pageSize: size, offset: (current - 1) * size },
  };
}
export function sizeOf(value, fallback = 16, max = 200) {
  const n = Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.min(max, Math.floor(n)) : fallback;
}
