/**
 * 跨插件共享的 LWW 合并骨架：tasks 与 sites 的整表同步都按 updated_at 取最新一版。
 *
 * 两个域的差异只有增强项，统一用 hooks 注入，骨架本身不感知业务字段：
 * - hooks.missingColumn(row, localRow)：远端行胜出时的缺列保护。旧端省略某列（如 description）
 *   时用本地值补回，避免升级后新列被整列覆盖成空；只有远端胜出才需要处理。
 * - hooks.normalizeRow(row)：合并完成后逐行归一（补默认值、统一类型），返回新行对象。
 * - hooks.checkSiblingConflicts(liveRows)：存活行的同级同名冲突检测；抛错即阻断本次收敛，
 *   调用方保证传入的行对象不会被改写，失败后可直接重试。
 *
 * 约定：胜负只看 updated_at，时间戳相等时远端胜出（与历史实现一致）；合并不修改入参行，
 * 也不写数据库，调用方负责落库与推送。
 *
 * `reconcileTree` 是树表整表收敛的骨架（tasks 的 task_node 与 sites 的 site_node 逐段雷同），
 * 差异同样用参数声明：根哨兵、是否强制单一根（虚根）、根选择比较器、冲突钩子。
 */

/** 行是否存活（没有软删墓碑）。墓碑仍参与 stableTs 与合并，只是不参与冲突检测。 */
export function isLiveRow(row) {
  return !!row && (row.deleted_at === null || row.deleted_at === undefined);
}

/** 合并基准时间戳：所有行（含墓碑）updated_at 的最大值，缺失按 0 计。 */
export function stableTs(rows) {
  let max = 0;
  for (const row of rows) max = Math.max(max, Number(row.updated_at) || 0);
  return max;
}

/**
 * 把远端行按 updated_at 合并进本地行集合。
 * @param {Array<object>} remoteRows 远端快照行。
 * @param {Array<object>} localRows 本地行；同 id 时作为被比较的一方。
 * @param {{ missingColumn?: Function, normalizeRow?: Function, checkSiblingConflicts?: Function }} [hooks]
 * @returns {Array<object>} 合并后的行，顺序为本地先插入、远端新行随后插入。
 */
export function mergeRows(remoteRows, localRows, hooks = {}) {
  const { missingColumn, normalizeRow, checkSiblingConflicts } = hooks || {};
  const map = new Map();
  for (const row of localRows || []) if (row && row.id) map.set(String(row.id), row);
  for (const row of remoteRows || []) {
    if (!row || !row.id) continue;
    const id = String(row.id);
    const cur = map.get(id);
    // 远端严格更新或时间戳相同才覆盖；时间戳更旧的行直接丢弃，交给 stableTs 判断快照版本。
    if (!cur || (Number(row.updated_at) || 0) >= (Number(cur.updated_at) || 0)) {
      map.set(id, missingColumn ? missingColumn(row, cur) : row);
    }
  }
  let merged = [...map.values()];
  if (normalizeRow) merged = merged.map((row) => normalizeRow(row));
  if (checkSiblingConflicts) checkSiblingConflicts(merged.filter(isLiveRow));
  return merged;
}

/** 同级节点默认排序：sort → created_at → id。 */
function compareSiblings(a, b) {
  return (
    Number(a.sort || 0) - Number(b.sort || 0) ||
    Number(a.created_at || 0) - Number(b.created_at || 0) ||
    String(a.id).localeCompare(String(b.id))
  );
}

function byIdOrder(a, b) {
  return String(a.id).localeCompare(String(b.id));
}

/**
 * 树表整表收敛：合并版本 → 修孤儿/断环 → 重排 sort → 重算 path/depth，不写数据库。
 *
 * @param {Array<object>} remoteRows 远端快照行。
 * @param {Array<object>} localRows 本地行。
 * @param {object} [options]
 * @param {string} [options.rootId] 根级节点的 `parent_id` 哨兵，默认 `"0"`。
 * @param {{missingColumn?:Function, normalizeRow?:Function, checkSiblingConflicts?:Function}} [options.hooks]
 *   合并钩子，原样交给 `mergeRows`；`checkSiblingConflicts` 在排完序后会再验一次（挂根/断环会改
 *   同级关系，不能等下一轮同步才发现碰撞）。
 * @param {(ctx:{rootId:string, baseTs:number})=>object} [options.ensureRoot]
 *   传了就按「单一根」收敛：没有顶层根时用返回的虚拟根补一个，其余顶层与孤儿都挂到根下。
 *   不传则是森林语义（多棵树都可以是顶层，sites 站点树就是这样）。
 * @param {(a:object, b:object)=>number} [options.compareRoots] 单一根时多个顶层行里挑根的比较器，
 *   默认与子节点排序一致。
 * @returns {{rows:Array<object>, dirtyRowTables:Array}} 收敛后的行（按 id 排序）与需整表替换的表名。
 */
export function reconcileTree(remoteRows, localRows, options = {}) {
  const opts = options || {};
  const rootId = opts.rootId === undefined || opts.rootId === null ? "0" : String(opts.rootId);
  const hooks = opts.hooks || {};
  const compareRoots = typeof opts.compareRoots === "function" ? opts.compareRoots : compareSiblings;

  const all = mergeRows(remoteRows, localRows, hooks);
  const baseTs = stableTs(all);
  const live = all.filter(isLiveRow);
  if (!live.length) return { rows: all.sort(byIdOrder), dirtyRowTables: [] };

  const byId = new Map(live.map((row) => [String(row.id), Object.assign({}, row)]));

  // 单一根：没有顶层根就造虚拟根，有多个顶层就取排序第一个当根。
  let root = null;
  if (typeof opts.ensureRoot === "function") {
    const roots = [...byId.values()].filter((row) => String(row.parent_id || rootId) === rootId);
    roots.sort(compareRoots);
    root = roots[0] || opts.ensureRoot({ rootId, baseTs });
    if (root) {
      byId.set(String(root.id), root);
      root.parent_id = rootId;
      root.depth = 0;
      root.sort = 0;
      root.path = "/" + root.id + "/";
    }
  }

  // 修孤儿：单树模式下根级节点、缺父节点与孤儿一律挂到唯一根下；森林模式只把孤儿挂回哨兵根。
  for (const node of byId.values()) {
    if (root && node === root) continue;
    const parentId = String(node.parent_id || rootId);
    if (root) {
      if (parentId === rootId || !byId.has(parentId)) node.parent_id = String(root.id);
    } else if (parentId !== rootId && !byId.has(parentId)) {
      node.parent_id = rootId;
    }
  }

  // 断环：沿 parent 链走，遇到自己就挂回根，避免收敛出环形树。
  for (const node of byId.values()) {
    if (root && node === root) continue;
    let cur = node;
    const seen = new Set();
    while (cur && String(cur.parent_id) !== rootId) {
      if (seen.has(String(cur.id))) break;
      seen.add(String(cur.id));
      const parent = byId.get(String(cur.parent_id));
      if (!parent) break;
      if (parent === node) {
        node.parent_id = root ? String(root.id) : rootId;
        break;
      }
      cur = parent;
    }
  }

  const children = new Map();
  for (const node of byId.values()) {
    if (root && node === root) continue;
    const pid = String(node.parent_id || rootId);
    if (!children.has(pid)) children.set(pid, []);
    children.get(pid).push(node);
  }
  for (const list of children.values()) list.sort(compareSiblings);

  const ordered = [];
  const queue = root ? [root] : (children.get(rootId) || []).slice();
  if (!root) {
    let i = 0;
    for (const node of queue) node.sort = i++;
  }
  while (queue.length) {
    const parent = queue.shift();
    if (parent !== root) {
      // 森林的顶层节点就是各自的根，depth/path 在这里算；子节点在入队时已算好，这里重算结果相同。
      parent.depth = String(parent.parent_id || rootId) === rootId ? 0 : Number(parent.depth) || 0;
      parent.path = parent.depth === 0
        ? "/" + parent.id + "/"
        : String((byId.get(String(parent.parent_id)) || {}).path || "/") + String(parent.id) + "/";
    }
    ordered.push(parent);
    const kids = children.get(String(parent.id)) || [];
    let index = 0;
    for (const child of kids) {
      child.parent_id = String(parent.id);
      child.sort = index++;
      child.depth = Number(parent.depth) + 1;
      child.path = String(parent.path) + String(child.id) + "/";
      queue.push(child);
    }
  }

  // 不可达节点（数据损坏）挂根并追加到末尾。
  for (const node of byId.values()) {
    if (ordered.indexOf(node) >= 0) continue;
    if (root) {
      node.parent_id = String(root.id);
      node.depth = 1;
      node.path = String(root.path) + String(node.id) + "/";
    } else {
      node.parent_id = rootId;
      node.depth = 0;
      node.path = "/" + node.id + "/";
    }
    ordered.push(node);
  }

  // 结构改了就抬高版本，否则下一轮合并会把本机收敛结果又覆盖回去。
  for (const node of ordered) {
    const before = all.find((row) => String(row.id) === String(node.id));
    const changed =
      !before ||
      String(before.parent_id) !== String(node.parent_id) ||
      String(before.path) !== String(node.path) ||
      Number(before.sort) !== Number(node.sort) ||
      Number(before.depth) !== Number(node.depth);
    if (changed && before) {
      node.updated_at = Math.max(Number(before.updated_at) || 0, baseTs) + 1;
      node.rev = (Number(before.rev) || 1) + 1;
    }
  }

  if (typeof hooks.checkSiblingConflicts === "function") hooks.checkSiblingConflicts(ordered);

  const tombstones = all.filter((row) => !isLiveRow(row));
  return { rows: [...ordered, ...tombstones].sort(byIdOrder), dirtyRowTables: [] };
}
