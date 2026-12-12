"use strict";

// 插件与视图标题可能是本地化对象（`{zh,en}`），聚合时统一归一成字符串，
// 页面里任何位置直接渲染都不会触发 React「object with keys {zh,en}」。
var pickTitle = require("../../parts/title-text.cjs").pickTitle;
/**
 * 视图注册总览的聚合层（纯函数，可直接在 node 里测）。
 *
 * 为什么单独一层：总览页要做的事是「把四处来源拼一张表并挑毛病」，与 React 渲染无关。
 * 拼装逻辑写成纯函数后，`scripts/test/ui/test-views-inventory.mjs` 能用假数据覆盖全部一致性检查，
 * 页面只负责把结果画出来——探针本身不会因为画错而骗人。
 *
 * 四处来源：
 * 1. 服务端 `publicInfo`（`/workbench/api/domains`）：插件声明了哪些视图、哪些表、哪些插槽。
 * 2. 客户端 `WbClientModule`（`window.__WB_HOST__.registerAddon`）：视图的组件与变体声明。
 * 3. 插槽目录 `slotCatalog.slots` + 贡献快照 `slotContributions(slotId)`：谁能挂到哪。
 * 4. 设备能力描述符：当前实测值，用于对照「模拟器结果 == 真实渲染结果」。
 *
 * 一致性检查编号（与 `docs/specs/64-视图总览页设计.md` 对齐）：
 *   E1 服务端声明了视图、客户端没有组件 → 点进去空白
 *   E2 客户端注册了视图、服务端没声明 → 首页没有卡片，只能靠跨插件跳转进入
 *   E3 同一视图里变体 id 重复 → 后写覆盖先写，声明被静默吞掉
 *   E4 变体缺 id 或 component → 解析器直接跳过
 *   E5 视图没有任何可渲染变体 → 只能回落 `view.component`
 *   E6 贡献声明的插槽不在宿主目录 → 永不显示
 *   W1 插槽在目录里，但没有任何属主声明 slotHosts → 贡献无处落脚
 *   W2 变体在设备矩阵内从未命中 → 大概率是写错的阈值
 *   W3 插件声明了 slotHosts，却没有任何插件向这些插槽贡献 → 落点是空的
 *   I1 服务端域 id 与客户端插件 id 对不上
 *   I2 同一插件内视图 id 重复
 *   I3 插件没有注册任何视图
 */
var engine = require("../../../../addons/lib/display-variants.cjs");

/**
 * 设备矩阵预设：与 `scripts/fixtures/device-matrix.json` 保持一致。
 * 之所以复制一份而不是 require 那个 JSON：浏览器产物里不能 require 仓库脚本目录，
 * 而同步性靠 `scripts/test/ui/test-views-inventory.mjs` 断言两边逐条相等来保证——抄错了测试会红。
 */
var DEVICE_PRESETS = [
  { id: "phone-portrait", label: "手机竖屏", width: 390, height: 844, pointer: "coarse", hover: false, platform: "web" },
  { id: "phone-landscape", label: "手机横屏", width: 844, height: 390, pointer: "coarse", hover: false, platform: "web" },
  { id: "phone-small", label: "小屏手机", width: 320, height: 568, pointer: "coarse", hover: false, platform: "web" },
  { id: "tablet-small-portrait", label: "小平板竖屏", width: 673, height: 841, pointer: "coarse", hover: false, platform: "web" },
  { id: "tablet-portrait", label: "平板竖屏", width: 834, height: 1112, pointer: "coarse", hover: false, platform: "web" },
  { id: "tablet-landscape", label: "平板横屏", width: 1112, height: 834, pointer: "coarse", hover: false, platform: "web" },
  { id: "split-half", label: "分屏窄条", width: 500, height: 1200, pointer: "fine", hover: true, platform: "web" },
  { id: "desktop", label: "桌面", width: 1280, height: 800, pointer: "fine", hover: true, platform: "web" },
  { id: "desktop-ultrawide", label: "超宽屏", width: 2560, height: 1080, pointer: "fine", hover: true, platform: "web" },
  { id: "desktop-short", label: "矮窗", width: 1280, height: 520, pointer: "fine", hover: true, platform: "web" },
];

var SEVERITY_ORDER = { error: 0, warn: 1, info: 2 };

/** 域 id（`wb-addon-tasks`）与客户端插件 id（`tasks`）的对应关系。 */
function pluginKey(domainId, addonId) {
  var fromDomain = String(domainId || "").replace(/^wb-addon-/, "");
  return fromDomain || String(addonId || "");
}

/** 宿主内置页在聚合结果里的伪插件键。与真实域 id 不可能撞：域名至少是 `wb-addon-*`。 */
var HOST_PAGES_KEY = "host-pages";

/**
 * 把宿主内置页注册表（`host-variants.cjs` 的 `PAGES`）翻成聚合层认的条目。
 *
 * 为什么注册表由调用方传进来、聚合层不 require 它：注册表背后挂着 40 多个壳组件，
 * 纯函数测试只想拿到「id → 变体声明」这张表。参数化之后测试能用垫片加载真注册表再传进来，
 * 既不手抄清单，也不用把整棵 React 树拖进聚合层。
 *
 * 标题与图标只从注册表取：`PAGES` 每项自带 `titleKey`（locale 的 `tab_*` 键）与 `icon`
 * （`host-icons.cjs` 的 `ICONS` 键），所以页面上不会再出现「标题首字母」这种兜底。
 */
function hostPagesOf(pages, opts) {
  var o = opts || {};
  var t = typeof o.t === "function" ? o.t : function (key) { return key; };
  var ids = Array.isArray(o.ids) ? o.ids.map(String) : Object.keys(pages || {});
  var out = [];
  ids.forEach(function (id) {
    var page = (pages || {})[id];
    if (!page) return;
    out.push({
      id: String(id),
      titleKey: page.titleKey || "",
      icon: page.icon || "",
      title: page.titleKey ? t(page.titleKey) : String(id),
      page: page,
    });
  });
  return out;
}

/** 宿主页真实写进 `data-wb-variant` 的值：`<pageId>.<变体>`，兜底宽档是 `<pageId>.wide`。 */
function hostVariantLabel(pageId, id) {
  return pageId + "." + (id === "default" ? "wide" : id);
}

/**
 * 一个宿主内置页的体检：变体表直接取 `PAGES[page].display`，命中设备用与运行时同一个解析器。
 * 内置页不走服务端声明，因此 E1/E2/I1/I3 这类「域与客户端对不上」的检查在这里一律不适用，
 * 结果固定是空问题清单——页面总的问题计数不会被宿主页污染。
 */
function inspectHostPage(entry, devices, current) {
  var page = entry.page || {};
  var list = Array.isArray(page.display) ? page.display : [];
  var variants = list.map(function (variant) {
    var variantId = variant && variant.id ? String(variant.id) : "(无 id)";
    return {
      id: variantId,
      when: (variant && variant.when) || null,
      whenText: engine.whenText && variant && variant.when ? engine.whenText(variant.when) : "兜底",
      unsupported: !!(variant && variant.unsupported),
      ok: !!(variant && typeof variant.component === "function"),
      hits: (function () {
        var acc = [];
        (devices || []).forEach(function (device) {
          var resolved = engine.resolveVariant(page, device);
          if (resolved && resolved.id === variantId) acc.push(device.id || (device.width + "x" + device.height));
        });
        return acc;
      })(),
    };
  });
  var resolvedCurrent = current ? engine.resolveVariant(page, current) : null;
  var currentId = resolvedCurrent ? resolvedCurrent.id : "default";
  // 名称只认注册表给的那一份：标题对象归 pickTitle 管，宿主页的标题早已由 hostPagesOf 归一成字符串，
  // 这里不再写 `|| entry.id` 兜底——那正是 test:title-text 拦截的写法（会把本地化对象漏进 children）。
  var name = typeof entry.title === "string" ? entry.title : "";
  if (!name) name = String(entry.id);
  return {
    id: entry.id,
    title: name,
    builtin: true,
    pageId: entry.id,
    icon: entry.icon || "",
    raw: page,
    hasComponent: typeof page.component === "function",
    declared: true,
    density: null,
    variants: variants,
    // current 给页面显示用（与真宿主 data-wb-variant 同形），currentRaw 给「命中哪一条变体」比对用。
    current: hostVariantLabel(entry.id, currentId),
    currentRaw: currentId,
    issues: [],
  };
}

/** 视图的可渲染变体：不声明 `display` 时视作单个兜底壳。 */
function variantsOf(view) {
  var decl = view && view.display;
  if (Array.isArray(decl) && decl.length) return decl;
  return [{ id: "default", when: { all: [] }, component: view && view.component }];
}

/** 把装配好的设备事实补成完整描述符（宽高必须有，其余缺省按桌面处理）。 */
function normalizeDisplay(display) {
  if (!display || typeof display !== "object") return null;
  var width = Number(display.width);
  var height = Number(display.height);
  if (!isFinite(width) || !isFinite(height) || width <= 0 || height <= 0) return null;
  var out = {
    width: Math.round(width),
    height: Math.round(height),
    aspect: typeof display.aspect === "number" ? display.aspect : Math.round((width / height) * 100) / 100,
    orientation: display.orientation || (width > height ? "landscape" : width < height ? "portrait" : "square"),
    pointer: display.pointer || "fine",
    hover: typeof display.hover === "boolean" ? display.hover : true,
    platform: display.platform || "web",
    safe: display.safe || { top: 0, right: 0, bottom: 0, left: 0 },
  };
  // id 与 label 只是给人看的名字，透传后命中列表才能显示「分屏窄条」而不是「500x1200」。
  if (display.id) out.id = String(display.id);
  if (display.label) out.label = String(display.label);
  return out;
}

function issue(code, severity, extra) {
  var item = { code: code, severity: severity };
  if (extra) Object.keys(extra).forEach(function (key) { item[key] = extra[key]; });
  return item;
}

/**
 * 一份视图声明的体检：变体 id 重复、缺组件、无可用变体、矩阵内从未命中。
 * 返回 `{issues, variants}`，`variants` 带上 `parts` 便于页面画命中详情。
 */
function inspectVariants(view, devices) {
  var issues = [];
  var list = variantsOf(view);
  var seen = {};
  var usable = 0;
  var hitSet = {};
  list.forEach(function (variant, index) {
    var id = variant && variant.id ? String(variant.id) : "";
    if (!id || typeof variant.component !== "function") {
      issues.push(issue("E4", "error", { detail: "第 " + (index + 1) + " 条变体缺 id 或 component，解析时会被跳过" }));
      return;
    }
    if (seen[id]) {
      issues.push(issue("E3", "error", { detail: "变体 id `" + id + "` 重复，后写的会覆盖先写的" }));
      return;
    }
    seen[id] = true;
    usable += 1;
    (devices || []).forEach(function (device) {
      var resolved = engine.resolveVariant(view, device);
      if (resolved && resolved.id === id) hitSet[id] = true;
    });
  });
  if (!usable) issues.push(issue("E5", "error", { detail: "没有任何可渲染的变体，只能回落 view.component" }));
  list.forEach(function (variant) {
    var id = variant && variant.id ? String(variant.id) : "";
    if (id && seen[id] && !hitSet[id]) {
      issues.push(issue("W2", "warn", { detail: "变体 `" + id + "` 在设备矩阵内从未命中" }));
    }
  });
  return { issues: issues, variants: list, usable: usable, hits: hitSet };
}

/**
 * 聚合全部来源。
 *
 * `input`：
 *   domains       服务端 publicInfo 数组（含 id/title/version/enabled/error/views/slots/slotHosts）
 *   addons        客户端 WbClientModule 数组
 *   hostPages     `hostPagesOf(PAGES, {t})` 的结果（宿主内置页；缺省则不产出这一来源）
 *   hostPagesTitle 宿主内置页分组的标题（本地化后的字符串）
 *   slots         宿主插槽目录（`{id, title?, owner?}`）
 *   contributions 全部插槽贡献快照（`{slot, id, addonId, order?, ok?, error?}`）
 *   display       当前设备描述符（可空）
 *   devices       模拟用的设备列表（缺省用 DEVICE_PRESETS）
 */
function buildInventory(input) {
  var source = input || {};
  // 标题归一要按当前语言取，缺省中文。
  var lang = source.lang === "en" ? "en" : "zh";
  var domains = Array.isArray(source.domains) ? source.domains : [];
  var addons = Array.isArray(source.addons) ? source.addons : [];
  var hostPages = Array.isArray(source.hostPages) ? source.hostPages : [];
  var hostTitle = source.hostPagesTitle ? String(source.hostPagesTitle) : HOST_PAGES_KEY;
  var slots = Array.isArray(source.slots) ? source.slots : [];
  var contributions = Array.isArray(source.contributions) ? source.contributions : [];
  var devices = (Array.isArray(source.devices) && source.devices.length ? source.devices : DEVICE_PRESETS).map(normalizeDisplay).filter(Boolean);
  var current = normalizeDisplay(source.display);

  var slotIds = {};
  slots.forEach(function (slot) { if (slot && slot.id) slotIds[String(slot.id)] = slot; });
  var hostsBySlot = {};
  domains.forEach(function (domain) {
    (domain && Array.isArray(domain.slotHosts) ? domain.slotHosts : []).forEach(function (slotId) {
      hostsBySlot[String(slotId)] = (hostsBySlot[String(slotId)] || []).concat([pluginKey(domain.id)]);
    });
  });
  var contribsBySlot = {};
  contributions.forEach(function (item) {
    if (!item || !item.slot) return;
    var key = String(item.slot);
    contribsBySlot[key] = (contribsBySlot[key] || []).concat([item]);
  });

  var addonByKey = {};
  addons.forEach(function (addon) {
    if (!addon || !addon.id) return;
    // 客户端模块注册的 id 是完整域名（`wb-addon-tasks`），服务端域表里也是它；
    // 而插件在界面上按去掉前缀的短名归组。两种键都登记，否则对不上会被误判成
    // 「服务端有域、客户端没注册」（真机上一次就冒 48 个假错误）。
    addonByKey[String(addon.id)] = addon;
    addonByKey[pluginKey(String(addon.id))] = addon;
  });

  // 宿主内置页作为置顶的伪插件分组：它既不是服务端域也不是客户端 addon，
  // 但确实是「视图」的一半来源（10 个页面各有一套展示变体），漏掉等于诊断页缺一半。
  // 内置页的视图直接由注册表构造，不经「服务端 × 客户端」对账，所以不会冒出 E1/E2/I3 误报。
  var builtin = hostPages.length
    ? [{
      key: HOST_PAGES_KEY,
      builtin: true,
      domainId: hostTitle,
      title: hostTitle,
      version: "",
      enabled: true,
      error: "",
      views: hostPages.map(function (entry) { return inspectHostPage(entry, devices, current); }),
      serverViews: 0,
      clientViews: hostPages.length,
      slots: [],
      slotHosts: [],
      contributions: [],
      issues: [],
    }]
    : [];

  var plugins = builtin.concat(domains.map(function (domain) {
    var key = pluginKey(domain.id);
    var addon = addonByKey[String(domain.id)] || addonByKey[key] || null;
    var issues = [];
    if (!addon) issues.push(issue("I1", "error", { detail: "服务端声明了域，但客户端没有注册同名插件" }));

    var serverViews = Array.isArray(domain.views) ? domain.views : [];
    var clientViews = addon && Array.isArray(addon.views) ? addon.views : [];
    var clientById = {};
    clientViews.forEach(function (view) { if (view && view.id) clientById[String(view.id)] = view; });
    var serverById = {};
    serverViews.forEach(function (view) {
      if (!view || !view.id) return;
      if (serverById[String(view.id)]) issues.push(issue("I2", "error", { detail: "服务端视图 id `" + view.id + "` 重复" }));
      serverById[String(view.id)] = view;
    });

    var views = serverViews.map(function (serverView) {
      var id = String(serverView.id);
      var clientView = clientById[id] || null;
      var viewIssues = [];
      if (!clientView || typeof clientView.component !== "function") {
        viewIssues.push(issue("E1", "error", { detail: "服务端声明了视图，客户端没有对应组件，点进去是空白" }));
      }
      var variants = clientView ? variantsOf(clientView) : [];
      var inspected = clientView ? inspectVariants(clientView, devices) : { issues: [], variants: [], usable: 0, hits: {} };
      viewIssues = viewIssues.concat(inspected.issues);
      var resolvedCurrent = clientView && current ? engine.resolveVariant(clientView, current) : null;
      return {
        id: id,
        title: pickTitle((serverView && serverView.title) || (clientView && clientView.title), lang) || id,
        // 原始声明原样带出来：模拟器与矩阵要用真正的 component 跑解析器，不能只拿文本重造
        raw: clientView || null,
        hasComponent: !!(clientView && typeof clientView.component === "function"),
        density: clientView && clientView.density ? clientView.density : null,
        declared: !!clientView,
        variants: variants.map(function (variant) {
          var variantId = variant && variant.id ? String(variant.id) : "(无 id)";
          return {
            id: variantId,
            when: (variant && variant.when) || null,
            whenText: engine.whenText && variant && variant.when ? engine.whenText(variant.when) : "兜底",
            unsupported: !!(variant && variant.unsupported),
            ok: !!(variant && variant.id && typeof variant.component === "function"),
            hits: (function () {
              var acc = [];
              devices.forEach(function (device) {
                var resolved = clientView ? engine.resolveVariant(clientView, device) : null;
                if (resolved && resolved.id === variantId) acc.push(device.id || (device.width + "x" + device.height));
              });
              return acc;
            })(),
          };
        }),
        current: resolvedCurrent ? resolvedCurrent.id : null,
        issues: viewIssues,
      };
    });

    clientViews.forEach(function (clientView) {
      if (!clientView || !clientView.id) return;
      if (!serverById[String(clientView.id)]) {
        issues.push(issue("E2", "warn", { detail: "客户端注册了视图 `" + clientView.id + "`，服务端没有声明：首页不会有卡片" }));
      }
    });
    if (!serverViews.length && !clientViews.length) issues.push(issue("I3", "info", { detail: "插件没有注册任何视图" }));

    var declaredSlots = Array.isArray(domain.slots) ? domain.slots.map(String) : [];
    var slotHosts = Array.isArray(domain.slotHosts) ? domain.slotHosts.map(String) : [];
    declaredSlots.forEach(function (slotId) {
      if (!slotIds[slotId]) issues.push(issue("E6", "error", { detail: "贡献的插槽 `" + slotId + "` 不在宿主目录，永不显示" }));
      var full = slotIds[slotId] && slotIds[slotId].full ? String(slotIds[slotId].full) : slotId;
      if (slotIds[slotId] && !hostsBySlot[full] && !hostsBySlot[slotId]) {
        issues.push(issue("W1", "warn", { detail: "插槽 `" + slotId + "` 没有属主声明 slotHosts，贡献无处落脚" }));
      }
    });
    slotHosts.forEach(function (slotId) {
      if (slotIds[slotId] && !(contribsBySlot[slotId] || []).length) {
        issues.push(issue("W3", "info", { detail: "声明了落点 `" + slotId + "`，但目前没有任何插件向它贡献" }));
      }
    });

    var viewIssues = views.reduce(function (acc, view) { return acc.concat(view.issues); }, []);
    return {
      key: key,
      domainId: domain.id || "",
      title: pickTitle((domain && domain.title) || (addon && addon.title), lang) || key,
      version: (domain && domain.version) || (addon && addon.version) || "",
      enabled: domain.enabled !== false,
      error: domain.error || "",
      views: views,
      serverViews: serverViews.length,
      clientViews: clientViews.length,
      slots: declaredSlots,
      slotHosts: slotHosts,
      contributions: []
        .concat.apply([], declaredSlots.map(function (slotId) { return contribsBySlot[slotId] || []; }))
        .map(function (item) { return { slot: item.slot, id: item.id, addonId: item.addonId, order: item.order, ok: item.ok !== false, error: item.error || "" }; }),
      issues: issues.concat(viewIssues),
    };
  }));

  var totals = { plugins: plugins.length, views: 0, variants: 0, error: 0, warn: 0, info: 0 };
  plugins.forEach(function (plugin) {
    totals.views += plugin.views.length;
    plugin.views.forEach(function (view) { totals.variants += view.variants.length; });
    plugin.issues.forEach(function (item) { totals[item.severity] += 1; });
    if (!plugin.enabled) totals.disabled = (totals.disabled || 0) + 1;
  });
  return {
    plugins: plugins,
    slots: slots.map(function (slot) {
      var id = slot && slot.id ? String(slot.id) : "";
      return {
        id: id,
        title: pickTitle(slot && slot.title, lang) || id,
        hosts: hostsBySlot[id] || [],
        contributions: (contribsBySlot[id] || []).map(function (item) {
          return { slot: item.slot, id: item.id, addonId: item.addonId, ok: item.ok !== false, error: item.error || "" };
        }),
      };
    }),
    devices: devices,
    current: current,
    totals: totals,
  };
}

/**
 * 单个视图在指定设备上的裁决结果：模拟器与运行时共用同一个解析器。
 *
 * 既接受聚合层产出的视图对象（带 `raw`），也接受裸的视图声明（测试里直接喂 taskView()）。
 * 宿主页的结果按真实 DOM 口径补成 `<pageId>.<变体>`——宿主 PageHost 写进 `data-wb-variant`
 * 的就是这个形状，模拟器只有输出同一形状，验收时才能拿它和真机逐条对上。
 */
function simulateView(view, display) {
  var target = view && view.raw ? view.raw : view;
  var builtin = !!(view && view.builtin && view.pageId);
  var fact = normalizeDisplay(display);
  if (!fact) {
    return {
      id: builtin ? hostVariantLabel(view.pageId, "default") : "default",
      specificity: -1,
      reason: "no-display",
      unsupported: false,
      whenText: "",
    };
  }
  var resolved = engine.resolveVariant(target, fact);
  var variant = resolved && resolved.variant ? resolved.variant : null;
  var id = resolved ? resolved.id : "default";
  return {
    id: builtin ? hostVariantLabel(view.pageId, id) : id,
    specificity: resolved ? resolved.specificity : -1,
    reason: resolved ? resolved.reason : "no-match",
    unsupported: !!(resolved && resolved.unsupported),
    whenText: variant && variant.when ? engine.whenText(variant.when) : "兜底",
    display: fact,
  };
}

/** 摘出问题清单（页面「仅看问题」开关用）。 */
function collectIssues(inventory, severity) {
  var out = [];
  (inventory && inventory.plugins ? inventory.plugins : []).forEach(function (plugin) {
    plugin.issues.forEach(function (item) {
      if (severity && item.severity !== severity) return;
      out.push(Object.assign({ plugin: plugin.key, title: plugin.title }, item));
    });
  });
  out.sort(function (a, b) {
    var sa = SEVERITY_ORDER[a.severity] === undefined ? 9 : SEVERITY_ORDER[a.severity];
    var sb = SEVERITY_ORDER[b.severity] === undefined ? 9 : SEVERITY_ORDER[b.severity];
    return sa !== sb ? sa - sb : String(a.plugin).localeCompare(String(b.plugin));
  });
  return out;
}

/** 页面摘要用的短文本：`<error>/<warn>/<info>`。 */
function summaryText(totals) {
  var t = totals || {};
  return (t.error || 0) + " 错误 / " + (t.warn || 0) + " 警告 / " + (t.info || 0) + " 提示";
}

module.exports = {
  DEVICE_PRESETS: DEVICE_PRESETS,
  HOST_PAGES_KEY: HOST_PAGES_KEY,
  pluginKey: pluginKey,
  hostPagesOf: hostPagesOf,
  hostVariantLabel: hostVariantLabel,
  variantsOf: variantsOf,
  normalizeDisplay: normalizeDisplay,
  inspectVariants: inspectVariants,
  buildInventory: buildInventory,
  simulateView: simulateView,
  collectIssues: collectIssues,
  summaryText: summaryText,
};
