/**
 * `tag_mapping` 的行级读写：三个域（tasks / sites / storage）共用的那一段骨架——
 * 「查该 item 的活跃行 → 差集软删（`deleted_at` / `updated_at` / `rev=rev+1`）→
 * 复活最近一条墓碑（`deleted_at=NULL`、`rev=rev+1`）→ 否则 INSERT 8 列（`rev=1`）」。
 *
 * 来源登记、缺域策略与写入门禁归 `tag-source.js`（`tag_source` 表 + 触发器 + `withTagSource`），
 * 这里只在它之上补行级 CRUD，不改它的契约：`tagSource` 参数就是 `createTagSource` 的产物里
 * 那两样东西（来源名与 `withTagSource`）。
 *
 * 域的差异一律用参数声明，不在调用点分叉：
 * - `itemType`：`tag_mapping.item_type` 的取值，属于分区语义，必须与模块的 `sharedTables` 声明一致；
 * - `resolveIds(input)`：入参归一。tasks / storage 传 id 列表，sites 传已校验的标签行对象；
 * - `gate`：`"each"` 每次替换自己判一次来源门禁；`"batch"` 允许调用方整批判过之后，逐条带
 *   `options.insideSource` 跳过（批量建站点就是这种用法）；
 * - `returnRemoved`：是否回报本轮软删条数（storage 的删除计数要用）；
 * - `newId`：主键来自各域 `db-core` 的实例（tasks 是整数 id，tags / sites / storage 是 uuidv7），
 *   共享层不自己造主键，也不碰时钟——`ts` 一律由调用方传进来。
 */

/** 入参归一：默认按 id 列表处理（字符串化 + 去重）；候选行对象由域自己用 `resolveIds` 抹平。 */
function toIdList(resolveIds, input) {
  const list = typeof resolveIds === "function" ? resolveIds(input) : input;
  if (!Array.isArray(list)) throw new Error("标签 id 必须是数组（或提供 resolveIds 把入参归一）");
  const seen = new Set();
  const out = [];
  for (const value of list) {
    const id = String(value);
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
  }
  return out;
}

/**
 * @param {object} config
 * @param {string} config.itemType  `tag_mapping.item_type`
 * @param {{source:string, withTagSource:Function}} config.tagSource  `createTagSource` 的产物
 * @param {"each"|"batch"} [config.gate]  门禁粒度，默认 `"each"`
 * @param {(input:any)=>Array} [config.resolveIds]  入参 → 标签 id 列表
 * @param {boolean} [config.returnRemoved]  是否返回软删条数
 * @param {()=>string|number} config.newId  域主键
 */
export function createTagMapping(config) {
  const cfg = config || {};
  const itemType = String(cfg.itemType || "");
  if (!itemType) throw new Error("createTagMapping 需要 itemType");
  const tagSource = cfg.tagSource || null;
  const source = tagSource && tagSource.source ? String(tagSource.source) : "";
  const withSource = tagSource && typeof tagSource.withTagSource === "function" ? tagSource.withTagSource : null;
  if (!source || !withSource) throw new Error("createTagMapping 需要 tagSource（来源名与 withTagSource）");
  const gate = cfg.gate === "batch" ? "batch" : "each";
  const resolveIds = typeof cfg.resolveIds === "function" ? cfg.resolveIds : null;
  const reportRemoved = cfg.returnRemoved === true;
  const newId = typeof cfg.newId === "function" ? cfg.newId : null;
  if (!newId) throw new Error("createTagMapping 需要 newId（域主键）");

  /** 走一次来源门禁；批量调用方已经整批判过时按 `insideSource` 放行。 */
  function withGate(db, options, fn) {
    const inside = !!(options && options.insideSource);
    if (gate === "batch" && inside) return fn();
    return withSource(db, source, fn);
  }

  function insertRow(db, itemId, tagId, ts) {
    db.prepare(
      "INSERT INTO tag_mapping(id,tag_id,item_id,item_type,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,?,?,?,?)",
    ).run(newId(), tagId, itemId, itemType, ts, ts, null, 1);
  }

  /**
   * 全量替换某个 item 的标签集合。
   * @returns {number|undefined} 开启 `returnRemoved` 时返回本轮软删条数
   */
  function replace(db, itemId, input, ts, origin, options) {
    const wanted = toIdList(resolveIds, input);
    const id = String(itemId);
    return withGate(db, options, function () {
      const current = db.prepare(
        "SELECT * FROM tag_mapping WHERE item_type=? AND item_id=? AND deleted_at IS NULL",
      ).all(itemType, id);
      const wantedSet = new Set(wanted);
      const live = new Set();
      let removed = 0;
      for (const row of current) {
        const tagId = String(row.tag_id);
        live.add(tagId);
        if (wantedSet.has(tagId)) continue;
        db.prepare("UPDATE tag_mapping SET deleted_at=?, updated_at=?, rev=rev+1 WHERE id=?").run(ts, ts, String(row.id));
        removed += 1;
      }
      for (const tagId of wanted) {
        if (live.has(tagId)) continue;
        const tomb = db.prepare(
          "SELECT * FROM tag_mapping WHERE item_type=? AND item_id=? AND tag_id=? AND deleted_at IS NOT NULL ORDER BY updated_at DESC LIMIT 1",
        ).get(itemType, id, tagId);
        if (tomb) {
          // 软删过的历史行优先复活，避免每改一次就多一条墓碑。
          db.prepare("UPDATE tag_mapping SET deleted_at=NULL, updated_at=?, rev=rev+1 WHERE id=?").run(ts, String(tomb.id));
          continue;
        }
        insertRow(db, id, tagId, ts);
      }
      return reportRemoved ? removed : undefined;
    });
  }

  /**
   * 补一条映射：已有活跃行就不动，**不复活墓碑**。
   * 供「按名补标签」与老备份迁移使用，语义是追加而不是全量替换，所以不走门禁（调用方已在门禁里）。
   * @returns {boolean} 是否真的插入了一条
   */
  function addOne(db, itemId, tagId, ts) {
    const id = String(itemId);
    const tag = String(tagId);
    const exists = db.prepare(
      "SELECT 1 AS ok FROM tag_mapping WHERE item_type=? AND item_id=? AND tag_id=? AND deleted_at IS NULL",
    ).get(itemType, id, tag);
    if (exists) return false;
    insertRow(db, id, tag, ts);
    return true;
  }

  /**
   * 软删某个 item 的全部活跃映射（删除业务行时用）。
   * 缺域守卫在调用方：没有标签域时本来就没有映射可清。
   * @returns {number} 软删条数
   */
  function removeAll(db, itemId, ts) {
    const id = String(itemId);
    const rows = db.prepare(
      "SELECT id FROM tag_mapping WHERE item_type=? AND item_id=? AND deleted_at IS NULL",
    ).all(itemType, id);
    for (const row of rows) {
      db.prepare("UPDATE tag_mapping SET deleted_at=?, updated_at=?, rev=rev+1 WHERE id=?").run(ts, ts, String(row.id));
    }
    return rows.length;
  }

  return { ITEM_TYPE: itemType, replace: replace, addOne: addOne, removeAll: removeAll };
}
