/**
 * 站点映射维护：站点-目录（site_node_mapping）与站点-标签（tag_mapping）。
 *
 * 编辑时按集合差异增删，软删过的历史行优先复活，避免每改一次就多一条墓碑。
 */

import { newId, tableExists, NODE_MAPPING_TABLE } from "../db/db.js";
import { TAG_SOURCE, TAG_SOURCE_OWNER, TAG_SOURCE_TITLE, ensureTagSource } from "../tagging/source.js";
// 站点-标签映射的行级写入已收敛到 `tag-mapping.js`，这里只做再导出，调用点不用改。
export { replaceTagMappings } from "./tag-mapping.js";

export function replaceDirMappings(db, siteId, nodes, ts, origin) {
  const current = db.prepare(
    "SELECT * FROM " + NODE_MAPPING_TABLE + " WHERE site_id=? AND deleted_at IS NULL",
  ).all(String(siteId));
  const byNode = new Map();
  for (const m of current) byNode.set(String(m.node_id), m);
  const wanted = new Set(nodes.map(function (n) { return String(n.id); }));

  for (const m of current) {
    if (wanted.has(String(m.node_id))) continue;
    db.prepare("UPDATE " + NODE_MAPPING_TABLE + " SET deleted_at=?, updated_at=?, rev=rev+1 WHERE id=?").run(ts, ts, String(m.id));
  }

  for (const node of nodes) {
    const existing = byNode.get(String(node.id));
    if (existing) continue;
    const deleted = db.prepare(
      "SELECT * FROM " + NODE_MAPPING_TABLE + " WHERE site_id=? AND node_id=? AND deleted_at IS NOT NULL ORDER BY updated_at DESC LIMIT 1",
    ).get(String(siteId), String(node.id));
    if (deleted) {
      db.prepare("UPDATE " + NODE_MAPPING_TABLE + " SET deleted_at=NULL, updated_at=?, rev=rev+1 WHERE id=?").run(ts, String(deleted.id));
      continue;
    }
    const id = newId();
    db.prepare(
      "INSERT INTO " + NODE_MAPPING_TABLE + "(id,site_id,node_id,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,?,?,?)",
    ).run(id, String(siteId), String(node.id), ts, ts, null, 1);
  }
}

/**
 * 启动时幂等登记本域来源（`tag_mapping.item_type='site'`）。
 * 标签域未装或版本过低时静默跳过；重复注册不阻断启动，写入门禁在写入时给出可读错误。
 */
export function ensureSiteTagSource(db, log) {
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
