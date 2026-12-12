/**
 * 首页卡片区：标准网格 / 紧凑网格 / 列表三态 + 右上角三分段切换控件。
 *
 * 设计约束：
 *   - 三态共用同一套 DOM（插件卡与管理入口卡都只有一份渲染逻辑），只靠根节点修饰类
 *     `mode-standard|mode-small|mode-list` 改布局（样式在 styles.cjs 的「首页卡片三态」段），
 *     以后卡片加字段不必改三处。
 *   - 选择以宿主配置 `ui.homeCardMode` 为唯一真相；0.25.0 之前存在 localStorage 的旧值
 *     只在 needsMigration() 为真时一次性写成配置覆盖项（见 client.src.cjs），之后旧键不再生效。
 *     读写本机存储的写法照 packages/addons/lib/body-mode.cjs：非法值、无 window 一律回落
 *     standard，并且永不抛错（隐私模式 / 配额满时只影响本次会话）。
 *   - lucide 图标由本文件自己 require，不合成总表（避免把整套图标打进宿主客户端）。
 */
var HomeLayout = require("./home-layout.cjs");
var MODES = ["standard", "small", "list"];
var STORE_KEY = "wb.home.cardMode";
var ICONS = {
  standard: require("lucide-react/icons/layout-grid").default,
  small: require("lucide-react/icons/grid-3x3").default,
  list: require("lucide-react/icons/layout-list").default,
};
// 文案键：控件标题与每枚按钮的可访问名称都用这三组（中英文在 locale.cjs 同步）。
var LABELS = { standard: "mode_standard", small: "mode_small", list: "mode_list" };

function storageOf() {
  return typeof window !== "undefined" && window ? window.localStorage : null;
}

/** 非法值（含 null/undefined/旧值）一律归一成 standard。 */
function normalizeMode(raw) {
  return MODES.indexOf(raw) >= 0 ? raw : "standard";
}

/**
 * 读旧版 localStorage 里的卡片密度（0.25.0 之前是唯一真相）。
 * 只在一次性迁移用：返回 null 表示没存过或值不合法，避免把默认值当成用户选择写进配置。
 */
function readStoredMode() {
  var storage = storageOf();
  if (!storage) return null;
  try {
    var raw = storage.getItem(STORE_KEY);
    return MODES.indexOf(raw) >= 0 ? raw : null;
  } catch (e) {
    return null;
  }
}

/** 旧键迁移只做一次：迁完记标记，之后 localStorage 不再影响卡片密度。 */
var MIGRATED_KEY = "wb.home.cardModeMigrated";

function needsMigration() {
  var storage = storageOf();
  if (!storage) return false;
  try { return storage.getItem(MIGRATED_KEY) !== "1"; } catch (e) { return false; }
}

function markMigrated() {
  var storage = storageOf();
  if (!storage) return;
  try { storage.setItem(MIGRATED_KEY, "1"); } catch (e) { /* 隐私模式下忽略 */ }
}

function readMode() {
  try {
    var store = typeof window !== "undefined" && window ? window.localStorage : null;
    return normalizeMode(store ? store.getItem(STORE_KEY) : null);
  } catch (e) {
    return "standard"; // 读 localStorage 都可能抛（Safari 隐私模式），界面不能因此挂掉
  }
}

function writeMode(mode) {
  try {
    var store = typeof window !== "undefined" && window ? window.localStorage : null;
    if (store) store.setItem(STORE_KEY, normalizeMode(mode));
  } catch (e) { /* 写不进去就只在本次会话生效 */ }
}

/**
 * 切换控件：三枚图标按钮的分段控件，结构复用 .wb-tabs/.wb-tab（只加紧凑变体样式），
 * role=group + aria-pressed，Tab 进出、Enter/Space 切换由原生 button 负责。
 */
function modeSwitch(props) {
  var jsx = props.jsx;
  var t = props.t;
  return jsx.jsx("div", {
    className: "wb-hero-modes",
    role: "group",
    "aria-label": t("card_mode"),
    children: MODES.map(function (id) {
      var Icon = ICONS[id];
      var on = id === props.mode;
      return jsx.jsx("button", {
        key: id,
        type: "button",
        // 选中态用 aria-pressed 表达，不再加 .on：.wb-tab.on 是视图页签的语义，
        // 复用会让「当前视图页签」这类选择器误判到这个控件上。
        className: "wb-tab wb-hero-mode",
        "aria-pressed": on,
        title: t(LABELS[id]),
        "aria-label": t(LABELS[id]),
        onClick: function () { props.onPick(id); },
        children: jsx.jsx(Icon, { size: 15, strokeWidth: 1.9, "aria-hidden": "true" }),
      }, id);
    }),
  });
}

/** 插件卡：icon + 版本徽标 + 名称 + 说明；small 态靠 CSS 只留 icon 与名称。 */
function addonCard(props, a) {
  var jsx = props.jsx;
  var m = props.registry.get(a.id);
  var v = (m && m.views && m.views[0]) || (a.views && a.views[0]) || null;
  // 域标题可能是本地化对象（如工资记录 {zh,en}），必须过 pickTitle，否则 React 拿对象当子节点直接 crash
  var title = props.pickTitle(a.title, props.lang) || props.pickTitle(v && v.title, props.lang) || a.id;
  return jsx.jsxs("button", {
    type: "button",
    key: a.id,
    className: "wb-home-card" + (a.error ? " dim" : ""),
    // small 态只剩名称，说明与被隐藏的版本另放进 title，保证悬停/读屏仍能拿到
    title: a.description ? title + " · " + a.description : title,
    onClick: function () { props.openAddon(a); },
    children: [
      jsx.jsxs("div", { className: "wb-home-top", children: [
        jsx.jsx("span", { className: "wb-home-icon", children: props.cardIcon(a.id, props.pickTitle(a.title, props.lang) || title) }),
        props.dense ? null : jsx.jsx("span", { className: "wb-badge", children: "v" + (a.version || "?") }),
      ] }),
      jsx.jsx("div", { className: "wb-home-title", children: title }),
      a.description && !props.dense ? jsx.jsx("div", { className: "wb-home-desc", children: a.description }) : null,
      a.error ? jsx.jsx("div", { className: "wb-err", children: props.t("addon_error") + ": " + a.error }) : null,
    ],
  }, a.id);
}

/** 管理入口卡：与插件卡同构（无版本徽标），三态下与插件卡保持一致密度。 */
function systemCard(props, key, icon, title, desc) {
  var jsx = props.jsx;
  return jsx.jsxs("button", {
    type: "button",
    key: key,
    className: "wb-home-card",
    title: desc ? title + " · " + desc : title,
    onClick: function () { props.go(key); },
    children: [
      jsx.jsxs("div", { className: "wb-home-top", children: [
        jsx.jsx("span", { className: "wb-home-icon", children: props.cardIcon(key, icon) }),
      ] }),
      jsx.jsx("div", { className: "wb-home-title", children: title }),
      props.dense ? null : jsx.jsx("div", { className: "wb-home-desc", children: desc }),
    ],
  }, key);
}

/**
 * 首页正文：hero（标题 + 切换控件 + 云端状态）+ 搜索 + 栏目网格 + 管理入口网格。
 * 纯渲染函数（当前模式与切换回调由 client.src.cjs 用 useState 持有），不自己管状态，
 * 这样首页始终只有一层组件，宿主渲染与测试 harness 都不必再展开包裹层。
 */
function homeCards(props) {
  var jsx = props.jsx;
  var t = props.t;
  var mode = normalizeMode(props.mode);
  var pick = props.onPick;
  var cardDeps = {
    jsx: jsx, t: t, lang: props.lang, registry: props.registry, pickTitle: props.pickTitle,
    cardIcon: props.cardIcon, openAddon: props.openAddon, go: props.go,
    // 紧凑态只留 icon + 名称：版本徽标与说明连节点都不渲染，读屏也不会念出来
    dense: mode === "small",
  };
  var children = [
    jsx.jsxs("div", { className: "wb-hero", children: [
      jsx.jsxs("div", { children: [
        jsx.jsx("h2", { children: t("title") }),
        jsx.jsx("span", { className: "wb-tag", children: t("tagline") }),
      ] }),
      jsx.jsxs("div", { className: "wb-hero-right", children: [
        modeSwitch({ jsx: jsx, t: t, mode: mode, onPick: pick }),
        jsx.jsx(props.CloudPill, { t: t, onOpen: function () { props.go("account"); } }),
      ] }),
    ] }),
    jsx.jsx(props.Search, { api: props.api, addons: props.addons, go: props.go, t: t }),
    props.addons.length
      ? props.homeSection(jsx, props.categories, props.addons, {
        t: t, lang: props.lang, addonCard: function (a) { return addonCard(cardDeps, a); },
      })
      : jsx.jsx("div", { className: "wb-card", children: jsx.jsx("div", { className: "wb-msg wb-empty-cta", children: t("no_installed") }) }),
    jsx.jsxs("div", { className: "wb-sec", children: [
      jsx.jsx("h3", { children: t("manage") }),
      jsx.jsx("span", { className: "wb-hint", children: t("home_hint") }),
    ] }),
    jsx.jsx("div", { className: "wb-home-grid manage", children: props.manageCards({
      t: t,
      systemCard: function (key, icon, title, desc) { return systemCard(cardDeps, key, icon, title, desc); },
    }) }),
  ];
  return jsx.jsx("div", {
    className: HomeLayout.rootClass("wb-root wb-home mode-" + mode, props.transparent),
    "data-card-mode": mode,
    // 变体 id 由外壳裁决后传进来；宽档也写上，便于「当前命中哪一档」在本页可核对。
    "data-wb-variant": props.variant || undefined,
    children: jsx.jsx("div", { className: "wb-inner", children: children }),
  });
}

module.exports = {
  homeCards: homeCards,
  normalizeMode: normalizeMode,
  readMode: readMode,
  writeMode: writeMode,
  readStoredMode: readStoredMode,
  needsMigration: needsMigration,
  markMigrated: markMigrated,
  MODES: MODES,
  STORE_KEY: STORE_KEY,
};
