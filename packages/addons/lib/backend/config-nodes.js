/**
 * 配置节点树：声明侧的展开与投影（各插件共用）。
 *
 * 插件的 CONFIG_NODES 直接写树：分组节点带 `children`，子分组与配置项按作者顺序混排，
 * 一眼能看出层级与相对顺序；配置项是叶子，不再写 `group`，子分组也不再写 `parent`。
 *
 * 宿主与调用点要的是「扁平索引 + 推导出的归属」：配置值按 key 存、排序按 order、
 * 页面按 parent 找上级。所以这里提供三个纯函数，全部只做一次深度优先：
 * - `walkConfigNodes`：按作者顺序遍历，交出父分组 key 与全局序号；
 * - `flattenConfigNodes`：展开成 `{ groups, items }`，`parent` / `group` 与 `order`
 *   都由遍历位置推导，与旧版本手写 parent/group 的结果一一对应；
 * - `configDeclNodes`：把声明树映射成宿主的 `DomainConfigDecl.nodes`（递归保留 children）。
 *
 * 展开只发生在注册与投影那一刻，运行期读配置值不经过这里。
 */

/** 深度优先遍历声明树：`visit(node, parentKey, order)`，order 是全局访问序号。 */
export function walkConfigNodes(nodes, visit) {
  let order = 0;
  (function walk(list, parentKey) {
    for (const node of Array.isArray(list) ? list : []) {
      if (!node || typeof node !== "object") continue;
      const at = order;
      order += 1;
      visit(node, parentKey, at);
      if (node.kind === "group") walk(node.children, node.id);
    }
  })(nodes, "");
}

/**
 * 展开成旧调用点认的两种投影：分组 `{ id, zh, en, parent? }`、
 * 配置项 `{ ...item, group }`（叶子去掉 kind/children）。顺序即声明树的深度优先顺序。
 */
export function flattenConfigNodes(nodes) {
  const groups = [];
  const items = [];
  walkConfigNodes(nodes, function (node, parentKey) {
    if (node.kind === "group") {
      const group = { id: node.id, zh: node.zh, en: node.en };
      if (parentKey) group.parent = parentKey;
      groups.push(group);
      return;
    }
    const item = Object.assign({}, node);
    delete item.kind;
    delete item.children;
    item.group = parentKey;
    items.push(item);
  });
  return { groups: groups, items: items };
}

/**
 * 映射成宿主声明：分组递归保留 children，配置项交给调用方的 `toItemDecl` 转控件与约束。
 * 配置项不写 group——归属由宿主按它在树里的位置推导，作者不必再手抄一遍。
 */
export function configDeclNodes(nodes, toItemDecl) {
  return (Array.isArray(nodes) ? nodes : []).map(function (node) {
    if (!node || typeof node !== "object") return node;
    if (node.kind === "group") {
      return {
        kind: "group",
        key: node.id,
        title: node.zh,
        children: configDeclNodes(node.children, toItemDecl),
      };
    }
    return Object.assign({ kind: "item" }, toItemDecl(node));
  });
}
