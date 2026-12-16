import { idsOf, tagsOn, pageInfo, sizeOf, tableExists } from "../db/db.js";
export { replaceTags } from "./tag-mapping.js";
import { TAG_SOURCE, TAG_SOURCE_OWNER, TAG_SOURCE_TITLE, ensureTagSource } from "../tagging/source.js";
export function validateTags(api, value) {
  const ids = idsOf(value);
  if (!tagsOn(api)) {
    if (ids.length) throw new Error("标签插件未安装或已禁用，无法修改标签");
    return null;
  }
  for (const id of ids)
    if (!api.db.prepare("SELECT 1 FROM tag WHERE id=? AND deleted_at IS NULL").get(id))
      throw new Error("标签不存在：" + id);
  return ids;
}
/**
 * 启动时幂等登记本域来源（`tag_mapping.item_type='storage'`）。
 * 标签域未装或版本过低时静默跳过；重复注册不阻断启动，写入门禁在写入时给出可读错误。
 */
export function ensureStorageTagSource(db, log) {
  if (!tableExists(db, "tag_source")) return { ok: false, skipped: "no_table" };
  try {
    const r = ensureTagSource(db, TAG_SOURCE, TAG_SOURCE_OWNER, TAG_SOURCE_TITLE);
    const hit = db.prepare("SELECT COUNT(*) AS n FROM tag_source WHERE source=? AND deleted_at IS NULL").get(TAG_SOURCE);
    const count = Number((hit && hit.n) || 0);
    if (count !== 1 && typeof log === "function") {
      log("标签来源登记异常（" + TAG_SOURCE + "）：当前 " + count + " 条活跃注册，标签写入会被拒绝");
    }
    return { ok: count === 1, count: count, created: !!(r && r.created) };
  } catch (e) {
    if (typeof log === "function") log("标签来源登记失败：" + String((e && e.message) || e));
    return { ok: false, error: String((e && e.message) || e) };
  }
}

export function searchTags(api, args) {
  const text = String(args.text || "").trim(),
    size = sizeOf(args.pageSize, 10, 100);
  if (!tagsOn(api)) {
    const empty = pageInfo(0, args.pageNumber, size);
    return { items: [], total: 0, pageNumber: empty.current, pageSize: size, hasMore: false, text };
  }
  const where = " WHERE deleted_at IS NULL AND instr(lower(name),lower(?))>0";
  const total = Number(api.db.prepare("SELECT COUNT(*) n FROM tag" + where).get(text).n);
  const page = pageInfo(total, args.pageNumber, size);
  const records = api.db
    .prepare("SELECT id,name FROM tag" + where + " ORDER BY updated_at DESC,id LIMIT ? OFFSET ?")
    .all(text, size, page.pageable.offset)
    .map((r) => ({ ...r }));
  return { items: records, total, pageNumber: page.current, pageSize: size, hasMore: page.current < page.pages, text };
}
export function tagsByIds(api, args) {
  const ids = idsOf(args.ids).slice(0, 500);
  if (!tagsOn(api) || !ids.length) return { items: [] };
  return {
    items: api.db
      .prepare(
        "SELECT id,name FROM tag WHERE deleted_at IS NULL AND id IN (" +
          ids.map(() => "?").join(",") +
          ") ORDER BY name,id",
      )
      .all(...ids)
      .map((r) => ({ ...r })),
  };
}
