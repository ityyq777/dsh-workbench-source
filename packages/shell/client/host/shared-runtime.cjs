"use strict";
/**
 * 宿主共享层：把 packages/addons/lib 的共享控件挂到 window.__WB_SHARED__。
 *
 * 背景：共享控件原来被每个插件的客户端各打一份，13 个插件因此多出几百 KB，而且
 * 「同一段渲染逻辑只准一份」是靠人盯出来的。DSH 给插件的 require 是一张固定表
 * （只有 react / react-dom / react/jsx-runtime / react-dom/client），不能往里加
 * workbench 自己造的模块名，所以只能由宿主挂一张自己的表，插件产物在构建期换成
 * 读这张表的小壳（见 scripts/build/build-addon-clients.mjs 的 sharedShim）。
 *
 * 三条约束，缺一条就会变成白屏而不是报错，所以这里都做成显式的：
 * 1. 必须在任何插件客户端注册之前执行——插件在模块体里就会 require 共享控件；
 * 2. 缺模块时插件侧显式抛错（shim 负责），这里只负责「表存在且带版本号」；
 * 3. 表里的条目必须是 packages/addons/lib 的**原始导出**（client-common 这类工厂
 *    由调用方自己带前缀调用），宿主不包装、不改写语义。
 */

// 参与外置的共享模块：短名 → 模块导出。短名就是构建期 shim 认的名字（文件名去扩展名）。
// 新增一项必须同时加进 build-addon-clients.mjs 的 SHARED_MODULES，否则插件侧会拿不到。
// 清单与 scripts/build/build-addon-clients.mjs 的 SHARED_MODULES 必须完全一致（构建脚本会核对）。
// 路径列是权威：短名与文件的对应关系由构建脚本从这张表解析（放在子目录的共享件如
// lib/client/query.cjs 同样可以外置），别在别处再手抄一份文件路径，抄歪了构建直接报错。
// 例外：icons.cjs 不在表里——图标表按插件保留，合成一张总表会让每个包都打进所有插件的图标。
var MODULES = {
  "body-copy":                 require("../../../addons/lib/body-copy.cjs"),
  "body-id":                   require("../../../addons/lib/body-id.cjs"),
  "body-toggle":               require("../../../addons/lib/body-toggle.cjs"),
  "button":                    require("../../../addons/lib/button.cjs"),
  "card-list":                 require("../../../addons/lib/card-list.cjs"),
  "client-base-styles":        require("../../../addons/lib/client-base-styles.cjs"),
  "client-common":             require("../../../addons/lib/client-common.cjs"),
  "clipboard":                 require("../../../addons/lib/clipboard.cjs"),
  "config-client":             require("../../../addons/lib/config-client.cjs"),
  "date-picker":               require("../../../addons/lib/date-picker.cjs"),
  "date-picker-styles":        require("../../../addons/lib/date-picker-styles.cjs"),
  "description":               require("../../../addons/lib/description.cjs"),
  "disclosure":                require("../../../addons/lib/disclosure.cjs"),
  "disclosure-styles":         require("../../../addons/lib/disclosure-styles.cjs"),
  "density-layout":            require("../../../addons/lib/density-layout.cjs"),
  "display-variants":          require("../../../addons/lib/display-variants.cjs"),
  "dropdown-select":           require("../../../addons/lib/dropdown-select.cjs"),
  "envelope":                  require("../../../addons/lib/client/envelope.cjs"),
  "filter-checklist":          require("../../../addons/lib/filter-checklist.cjs"),
  "filter-checklist-styles":   require("../../../addons/lib/filter-checklist-styles.cjs"),
  "gestures":                  require("../../../addons/lib/gestures.cjs"),
  "host-env":                  require("../../../addons/lib/client/host-env.cjs"),
  "i18n":                      require("../../../addons/lib/client/i18n.cjs"),
  "icon-label":                require("../../../addons/lib/icon-label.cjs"),
  "icon-toggle":               require("../../../addons/lib/icon-toggle.cjs"),
  "inject-styles":             require("../../../addons/lib/inject-styles.cjs"),
  "list-pager":                require("../../../addons/lib/list-pager.cjs"),
  "markdown":                  require("../../../addons/lib/markdown.cjs"),
  "number-field":              require("../../../addons/lib/number-field.cjs"),
  "overlay":                   require("../../../addons/lib/overlay.cjs"),
  "page-surface":              require("../../../addons/lib/page-surface.cjs"),
  "panel-host":                require("../../../addons/lib/panel-host.cjs"),
  "query":                     require("../../../addons/lib/client/query.cjs"),
  "quick-menu":                require("../../../addons/lib/quick-menu.cjs"),
  "scroll-strip":              require("../../../addons/lib/scroll-strip.cjs"),
  "search-picker":             require("../../../addons/lib/search-picker.cjs"),
  "secret-field":              require("../../../addons/lib/secret-field.cjs"),
  "sheet":                     require("../../../addons/lib/sheet.cjs"),
  "skeleton":                  require("../../../addons/lib/skeleton.cjs"),
  "split-panel":               require("../../../addons/lib/split-panel.cjs"),
  "staged-dialog":             require("../../../addons/lib/staged-dialog.cjs"),
  "stats-charts":              require("../../../addons/lib/stats-charts.cjs"),
  "stepper":                   require("../../../addons/lib/stepper.cjs"),
  "sticky-bar":                require("../../../addons/lib/sticky-bar.cjs"),
  "switch":                    require("../../../addons/lib/switch.cjs"),
  "tag-filter":                require("../../../addons/lib/tag-filter.cjs"),
  "toast":                     require("../../../addons/lib/toast.cjs"),
  "vault-lock":                require("../../../addons/lib/vault-lock.cjs"),
  "visual-tokens":             require("../../../addons/lib/visual-tokens.cjs"),
};

// 表版本：以后某个共享模块改了导出形状（不是加字段，是换形状），就在这里 +1，
// 老的插件产物拿到不匹配的版本时显式报错，而不是在某个视图里悄悄崩。
var VERSION = 6;

function install() {
  var modules = {};
  Object.keys(MODULES).forEach(function (name) { modules[name] = MODULES[name]; });
  window.__WB_SHARED__ = {
    version: VERSION,
    host: "dsh-workbench",
    modules: modules,
    // 排查用：什么时候挂上的。插件侧 shim 缺表时会把这个时间一起打出来对照。
    installedAt: (typeof performance !== "undefined" && performance.now ? performance.now() : Date.now()),
  };
  return window.__WB_SHARED__;
}

module.exports = { install: install, VERSION: VERSION, MODULES: MODULES };
