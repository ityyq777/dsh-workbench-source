/**
 * 任务侧的 `tag_mapping` 行级写入。
 *
 * 骨架在 `packages/addons/lib/backend/tag-mapping.js`，这里只声明本域差异：
 * `item_type='task'`、入参就是标签 id 列表（缺 id / 按名建标签在 `task/kernel.js` 的入参校验里
 * 已经做完），以及每次替换自己判一次来源门禁。
 */
import { newId } from "../db/db.js";
import { createTagMapping } from "../../../lib/backend/tag-mapping.js";
import { TAG_SOURCE, withTagSource } from "./source.js";

var impl = createTagMapping({
  itemType: "task",
  tagSource: { source: TAG_SOURCE, withTagSource: withTagSource },
  gate: "each",
  newId: newId,
});

/** 全量替换某个任务的标签集合。 */
export var replaceTaskTags = impl.replace;
/** 补一条映射（不复活墓碑），供按名补标签与老备份迁移使用。 */
export var addTaskTagRow = impl.addOne;
/** 软删某个任务的全部标签映射，返回条数。 */
export var removeAllTaskTags = impl.removeAll;
