"use strict";
// 分组标题可能是本地化对象（{zh,en}），建树前统一归一。
var pickTitle = require("../../parts/title-text.cjs").pickTitle;
/**
 * 配置分组树：声明是扁平数组（`parent` 指向上级 key），这里建成可渲染的树，
 * 并把「同一父级下的分组入口与配置行」按声明顺序排成一条 entries。
 *
 * 顺序来自声明：`nodes` 数组的下标由宿主写进每个分组/配置项的 order，
 * 分组入口卡片与配置行因此能按「作者写的先后」交错，而不是分组永远排在最前或最后。
 * 页面只消费这些纯函数结果，不再自己拼层级。
 *
 * 容错：上级不存在、自指、成环、key 重复的声明在宿主注册阶段就该被拒绝
 * （见 packages/shell/src/config/config-center.ts 的 validateConfigDecl），
 * 这里仍做降级：坏节点提到顶层并停止上溯，一条脏声明不该让整页白屏。
 */
var React = require("react");
var h = React.createElement;

/** 没有落在任何已声明分组下的配置项收进这个叶节点。 */
var LOOSE_KEY = "__loose";

function normKey(value) {
  return String(value === null || value === undefined ? "" : value).trim();
}

/**
 * 归一分组声明：兼容 `{key,title}` 与宿主的 `{id,label}` 两种形状，
 * 丢掉空 key 与重复 key，并按 order（缺省取声明位置）稳定排序。
 */
function normGroups(groups, lang) {
  var list = [];
  var seen = {};
  (groups || []).forEach(function (group, index) {
    if (!group || typeof group !== "object") return;
    var key = normKey(group.key !== undefined ? group.key : group.id);
    if (!key || key === LOOSE_KEY || seen[key]) return;
    seen[key] = true;
    list.push({
      key: key,
      title: pickTitle(group.title, lang) || pickTitle(group.label, lang) || key,
      description: group.description || "",
      parent: normKey(group.parent),
      order: typeof group.order === "number" ? group.order : index,
      index: index,
    });
  });
  list.sort(function (a, b) {
    if (a.order !== b.order) return a.order - b.order;
    return a.index - b.index;
  });
  return list;
}

/** 同一父级下的排序键：没声明 order 的排在同层最后，位置按声明先后兜底。 */
function entryOrder(entry) {
  return typeof entry.order === "number" ? entry.order : Number.POSITIVE_INFINITY;
}

/**
 * 建树。返回根节点数组，节点形状：
 * `{ key, title, description, items, children, entries, count }`，
 * `entries` 是本层「分组入口 + 配置项」按声明顺序交错后的列表：
 * `{ kind: "group", node }` 或 `{ kind: "item", item }`；
 * `count` 是子树里的配置项总数（含自身直属项），面包屑与卡片上的「N 项」直接用它。
 *
 * options: { lang, looseTitle, keepEmpty, keepKeys }；`keepEmpty` 为真时保留没有配置项的分组，
 * `keepKeys` 列出的分组即使一行也没有也保留（它的内容由专用视图渲染，例如云端设置卡）
 * （宿主偏好里有些组只在特定条件下有项，保留节点才看得见入口）。
 */
function buildTree(groups, items, options) {
  var opts = options || {};
  var lang = opts.lang;
  var declared = normGroups(groups, lang);
  var byKey = {};
  declared.forEach(function (group) { byKey[group.key] = group; });

  // 第一趟：算出有效的上级 key（不存在/自指的父级一律当顶层）。
  declared.forEach(function (group) {
    var parent = group.parent;
    group.parentKey = parent && parent !== group.key && byKey[parent] ? parent : "";
  });
  // 第二趟：沿 parent 上溯，撞到走过的节点说明成环，把当前节点断成顶层。
  declared.forEach(function (group) {
    var trail = {};
    trail[group.key] = true;
    var cursor = group.parentKey;
    var guard = 0;
    while (cursor && guard <= declared.length) {
      if (trail[cursor]) { group.parentKey = ""; break; }
      trail[cursor] = true;
      cursor = byKey[cursor] ? byKey[cursor].parentKey : "";
      guard += 1;
    }
  });

  var roots = [];
  var seq = 0;
  declared.forEach(function (group) {
    var node = {
      key: group.key,
      title: group.title,
      description: group.description,
      order: group.order,
      seq: seq++,
      items: [],
      children: [],
      entries: [],
      count: 0,
    };
    group.node = node;
    if (group.parentKey) byKey[group.parentKey].node.children.push(node);
    else roots.push(node);
  });

  var loose = null;
  var looseSeq = 0;
  (items || []).forEach(function (item) {
    var key = normKey(item && item.group);
    var order = item && typeof item.order === "number" ? item.order : undefined;
    var entry = { kind: "item", item: item, order: order, seq: looseSeq++ };
    var group = key && byKey[key];
    if (group) {
      group.node.items.push(item);
      group.node.entries.push(entry);
      return;
    }
    if (!loose) {
      loose = {
        key: LOOSE_KEY,
        title: opts.looseTitle || "通用",
        description: "",
        order: Number.POSITIVE_INFINITY,
        seq: seq++,
        items: [],
        children: [],
        entries: [],
        count: 0,
      };
    }
    loose.items.push(item);
    loose.entries.push(entry);
  });
  if (loose) roots.push(loose);

  // 自底向上计数，再剪掉整棵子树都没有配置项的分组。
  function total(node) {
    var sum = node.items.length;
    node.children.forEach(function (child) { sum += total(child); });
    node.count = sum;
    return sum;
  }
  roots.forEach(total);
  // 本层的分组入口与配置行合成一条顺序表：谁在声明里靠前谁先渲染。
  function sortEntries(list) {
    return list.sort(function (a, b) {
      var delta = entryOrder(a) - entryOrder(b);
      return delta !== 0 ? delta : a.seq - b.seq;
    });
  }
  function mixEntries(node) {
    var groups = node.children.map(function (child) {
      mixEntries(child);
      return { kind: "group", node: child, order: child.order, seq: child.seq };
    });
    node.entries = sortEntries(node.entries.concat(groups));
    return node;
  }
  roots.forEach(mixEntries);
  function prune(list) {
    return list.filter(function (node) {
      node.children = prune(node.children);
      var pinned = opts.keepKeys && opts.keepKeys.indexOf(node.key) >= 0;
      return node.count > 0 || pinned || opts.keepEmpty === true;
    });
  }
  return { roots: prune(roots), nodes: declared.map(function (group) { return group.node; }) };
}

/** 深度优先找出某个 key 的节点（含宿主合成节点）。 */
function findNode(tree, key) {
  var target = normKey(key);
  if (!target) return null;
  var hit = null;
  (function walk(list) {
    list.forEach(function (node) {
      if (hit) return;
      if (node.key === target) { hit = node; return; }
      walk(node.children);
    });
  })(tree.roots || []);
  return hit;
}

/** 根到某节点的路径（面包屑用）；找不到返回空数组。 */
function pathOf(tree, key) {
  var target = normKey(key);
  var found = null;
  (function walk(list, trail) {
    list.forEach(function (node) {
      if (found) return;
      var next = trail.concat([node]);
      if (node.key === target) { found = next; return; }
      walk(node.children, next);
    });
  })((tree && tree.roots) || [], []);
  return found || [];
}

/**
 * 单面板内容区（三档共用）：面包屑 + 当前分组标题 + 本层条目。
 *
 * `node` 为空表示停在这一域的根上，此时列的是顶层分组入口。
 * 本层条目按声明顺序交错：分组渲染成一张卡片（点击进入），配置项渲染成一行；
 * 没有左侧树，层级只由面包屑与本层的分组卡片表达。
 */
function ConfigNodePane(props) {
  var copy = props.copy || {};
  var node = props.node || null;
  var roots = props.roots || [];
  var entries = node ? node.entries : roots.map(function (kid) {
    return { kind: "group", node: kid };
  });
  var renderRow = typeof props.renderRow === "function" ? props.renderRow : null;
  // 个别节点换成自定义内容（宿主的「云端」节点塞云同步卡），此时不再按声明顺序铺条目。
  var custom = props.custom || null;
  var metaText = function (count) {
    return String(copy.metaFormat || "{n}").replace("{n}", String(count));
  };
  var blocks = [];
  if (custom) blocks.push(h("div", { key: "custom", className: "wbh-cfg-custom" }, custom));
  else entries.forEach(function (entry) {
    if (entry.kind === "group" && entry.node) {
      var kid = entry.node;
      var hint = kid.children.length
        ? kid.children.slice(0, 5).map(function (each) { return each.title; }).join("、")
        : "";
      blocks.push(h("button", {
        key: "g:" + kid.key,
        type: "button",
        className: "wbh-cfg-group-card",
        onClick: function () { props.onSelect(kid.key); },
      },
      h("span", { key: "name", className: "wbh-cfg-group-name" }, kid.title),
      h("span", { key: "meta", className: "wbh-cfg-group-meta" }, (kid.count > 0 ? metaText(kid.count) : "") + (hint ? (kid.count > 0 ? " · " : "") + hint : ""))));
      return;
    }
    if (entry.kind === "item" && renderRow) blocks.push(renderRow(entry.item));
  });
  var hasBlocks = blocks.length > 0;
  var crumbs = props.crumbs || [];
  var crumbItems = [];
  crumbItems.push(h("button", {
    key: "__root",
    type: "button",
    className: "wbh-cfg-crumb" + (node ? "" : " is-current"),
    "aria-current": node ? undefined : "true",
    onClick: function () { props.onSelect(""); },
  }, copy.rootTitle || copy.groups || ""));
  crumbs.forEach(function (crumb) {
    crumbItems.push(h("span", { key: crumb.key + "-sep", className: "wbh-cfg-crumb-sep", "aria-hidden": "true" }, "/"));
    crumbItems.push(h("button", {
      key: crumb.key,
      type: "button",
      className: "wbh-cfg-crumb" + (node && crumb.key === node.key ? " is-current" : ""),
      "aria-current": node && crumb.key === node.key ? "true" : undefined,
      onClick: function () { props.onSelect(crumb.key); },
    }, crumb.title));
  });
  // 分组内容由专用视图渲染时可能一行都没有（云端设置卡自带取数），这时不显示「0 项」。
  var meta = node && node.count > 0 ? String(copy.metaFormat || "{n}").replace("{n}", String(node.count)) : "";
  // 标题在 normGroups 里已按语言归一成字符串，这里只做「没选中节点时退回根标题」的兜底。
  var headTitle = node ? node.title : "";
  if (!headTitle) headTitle = copy.groups || "";
  return h("div", { className: "wbh-cfg-node" },
    h("nav", { className: "wbh-cfg-crumbs", "aria-label": copy.crumbLabel || "" }, crumbItems),
    h("div", { className: "wbh-cfg-node-head" },
      h("h4", null, headTitle),
      meta ? h("span", { className: "wbh-cfg-count" }, meta) : null),
    node && node.description ? h("div", { className: "wb-hint" }, node.description) : null,
    hasBlocks ? h("div", { className: "wbh-cfg-entries" }, blocks) : h("div", { className: "wb-msg" }, copy.empty || ""));
}

module.exports = {
  LOOSE_KEY: LOOSE_KEY,
  normGroups: normGroups,
  buildTree: buildTree,
  findNode: findNode,
  pathOf: pathOf,
  ConfigNodePane: ConfigNodePane,
};
