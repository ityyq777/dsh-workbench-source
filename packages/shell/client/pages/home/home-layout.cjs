"use strict";
/**
 * 首页卡片顺序与置顶的纯函数层。
 *
 * 为什么单独一层：顺序/置顶要同时服务三个壳（窄档、紧凑档、宽档后续接入），
 * 也要能被 node 单测直接覆盖；如果写在壳里，每个壳都会抄一遍「先按 pin 排、再按 order 排」，
 * 三处迟早对不上。这里只做数据整理，不碰 React、不读窗口宽度。
 */
var homeCategories = require("./home-categories.cjs");

/** 置顶区最多三张：再多就把首屏挤成一列，置顶失去「一眼看到」的意义。 */
var MAX_PINS = 3;

/** 卡片密度：整理态与窄档都按配置里的旧三态映射，壳不再各自决定。 */
function densityOfMode(mode) {
  return mode === "list" || mode === "small" ? "D1" : "D2";
}

/**
 * 首页根节点类名：三档壳共用，透明开关（宿主配置 `ui.homeTransparent`，默认开）只在这里判一次，
 * 免得宽/紧凑/窄三处各写一遍而在某一档漏掉（样式只剩 `.wb-root.wb-home-transparent` 一条）。
 * 只有显式 `false` 才算关：首帧还没读到 wb.configGet 回执时按默认值透明，别先闪一帧不透明底色。
 */
function rootClass(base, transparent) {
  return transparent === false ? base : base + " wb-home-transparent";
}

/**
 * 配置里的 id 列表可能是数组，也可能是历史遗留的 JSON 字符串。
 * 非法项一律丢弃：顺序表只影响展示，坏数据不应该让首页报错。
 */
function parseIds(value) {
  var raw = value;
  if (typeof raw === "string") {
    try {
      raw = JSON.parse(raw);
    } catch (e) {
      raw = [];
    }
  }
  if (!Array.isArray(raw)) return [];
  var seen = {};
  var out = [];
  raw.forEach(function (item) {
    var id = typeof item === "string" ? item : "";
    if (!id || seen[id]) return;
    seen[id] = true;
    out.push(id);
  });
  return out;
}

function keyOf(item) {
  return String((item && item.id) || "");
}

/** 按 order 稳定排序：没出现在 order 里的条目保持原相对顺序排在后面。 */
function sortByOrder(list, order) {
  var index = {};
  parseIds(order).forEach(function (id, position) {
    index[id] = position;
  });
  return list
    .map(function (item, position) {
      return { item: item, position: position, rank: index[keyOf(item)] };
    })
    .sort(function (a, b) {
      var ra = a.rank === undefined ? Infinity : a.rank;
      var rb = b.rank === undefined ? Infinity : b.rank;
      return ra === rb ? a.position - b.position : ra - rb;
    })
    .map(function (entry) {
      return entry.item;
    });
}

/** 在 draft 里把 from 位置的条目移到 to 位置（整理态拖拽与键盘共用）。 */
function moveKey(order, from, to) {
  var list = parseIds(order);
  if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return list;
  var next = list.slice();
  var moved = next.splice(from, 1)[0];
  next.splice(to, 0, moved);
  return next;
}

/** 把一个 id 的置顶状态翻转；超过上限时原样返回，由调用方提示。 */
function togglePin(pins, id) {
  var list = parseIds(pins);
  var at = list.indexOf(id);
  if (at >= 0) {
    list.splice(at, 1);
    return list;
  }
  if (list.length >= MAX_PINS) return list;
  return list.concat([id]);
}

/**
 * 把插件清单整理成「置顶 + 栏目」两段。
 *
 * 栏目语义沿用 home-categories：没有栏目定义时整个清单算一组，
 * 这样窄档的卡流永远有分组头，不会出现「有卡没标题」的半成品。
 */
function applyLayout(addons, categories, options, t, lang) {
  var list = Array.isArray(addons) ? addons.slice() : [];
  var pins = parseIds(options && options.pins);
  var order = parseIds(options && options.order);
  var sorted = sortByOrder(list, order);
  var byId = {};
  sorted.forEach(function (item) {
    byId[keyOf(item)] = item;
  });
  var pinned = pins
    .map(function (id) {
      return byId[id];
    })
    .filter(Boolean)
    .slice(0, MAX_PINS);
  var pinnedIds = {};
  pinned.forEach(function (item) {
    pinnedIds[keyOf(item)] = true;
  });
  var rest = sorted.filter(function (item) {
    return !pinnedIds[keyOf(item)];
  });
  var groups = homeCategories.homeGroups(categories, rest, t, lang);
  return {
    pinned: pinned,
    // 无栏目定义（或栏目全空）时给一个兜底组：CardList 只认 groups，不能再退回平铺。
    groups: groups && groups.length
      ? groups
      : rest.length
        ? [{ id: "all", key: "all", title: t("title"), count: rest.length, items: rest }]
        : [],
    items: rest,
    pins: pinned.map(keyOf),
  };
}

module.exports = {
  MAX_PINS: MAX_PINS,
  densityOfMode: densityOfMode,
  rootClass: rootClass,
  parseIds: parseIds,
  sortByOrder: sortByOrder,
  moveKey: moveKey,
  togglePin: togglePin,
  applyLayout: applyLayout,
};
