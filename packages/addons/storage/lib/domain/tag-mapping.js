/**
 * 储物侧的 `tag_mapping` 行级写入。
 *
 * 骨架在 `packages/addons/lib/backend/tag-mapping.js`，这里只声明本域差异：
 * `item_type='storage'`、入参是 id 列表、需要回报软删条数（删除记录时要告诉调用方清了几条映射）。
 *
 * 空数组表示「清空标签」，`null` 表示「这次没传标签、别动映射」；标签域不在时同样别动。
 */
import { tagsOn, now, newId } from "../db/db.js";
import { createTagMapping } from "../../../lib/backend/tag-mapping.js";
import { TAG_SOURCE, withTagSource } from "../tagging/source.js";

var impl = createTagMapping({
  itemType: "storage",
  tagSource: { source: TAG_SOURCE, withTagSource: withTagSource },
  gate: "each",
  returnRemoved: true,
  newId: newId,
});

/** 全量替换某条储物记录的标签，返回本轮软删的映射条数。 */
export function replaceTags(api, itemId, ids, origin, ts = now()) {
  if (ids === null) return 0;
  if (!tagsOn(api)) return 0;
  return impl.replace(api.db, itemId, ids, ts, origin);
}
