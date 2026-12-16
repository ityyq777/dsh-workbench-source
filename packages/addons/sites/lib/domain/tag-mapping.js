/**
 * 站点侧的 `tag_mapping` 行级写入。
 *
 * 骨架在 `packages/addons/lib/backend/tag-mapping.js`，这里只声明本域差异：
 * `item_type='site'`、入参是已经校验过的标签行对象（只取 `id`），以及门禁粒度——批量建站点时
 * 外层 `withTagSource` 已经整批判过一次，单条写入用 `options.insideSource` 跳过重复检查。
 *
 * 缺标签域时静默返回：站点保存不受老标签插件影响，报错放在 action 入参校验里。
 */
import { newId, hasTagDomain } from "../db/db.js";
import { createTagMapping } from "../../../lib/backend/tag-mapping.js";
import { TAG_SOURCE, withTagSource } from "../tagging/source.js";

function tagIdsOf(tags) {
  return (tags || []).map(function (tag) {
    return String(tag.id);
  });
}

var impl = createTagMapping({
  itemType: "site",
  tagSource: { source: TAG_SOURCE, withTagSource: withTagSource },
  gate: "batch",
  resolveIds: tagIdsOf,
  newId: newId,
});

/**
 * 全量替换某个站点的标签。
 *
 * `options.insideSource` 供批量写入使用：外层已经整批走过一次 `withTagSource`，
 * 这里不再逐条重复判门禁（判据一样，但整批只查一次注册表，也避免逐条报错口径不一）。
 */
export function replaceTagMappings(db, siteId, tags, ts, origin, tagsAvailable, options) {
  if (!tagsAvailable || !hasTagDomain(db)) return;
  return impl.replace(db, siteId, tags, ts, origin, options);
}

/** 软删某个站点的全部标签映射（删站点时用），返回条数。 */
export var removeAllTagMappings = impl.removeAll;
