"use strict";
/**
 * 宿主共享层：把 packages/addons/lib 的共享控件挂到 window.__WB_SHARED__。
 *
 * 背景：共享控件原来被每个插件的客户端各打一份，13 个插件因此多出几百 KB，而且
 * 「同一段渲染逻辑只准一份」是靠人盯出来的。DSH 给插件的 require 是一张固定表
 * （只有 react / react-dom / react/jsx-runtime / react-dom/client），不能往里加
 * workbench 自己造的模块名，所以只能由宿主挂一张自己的表，插件产物在构建期换成
 * 读这张表的小壳（见 scripts/build-addon-clients.mjs 的 sharedShim）。
 *
 * 三条约束，缺一条就会变成白屏而不是报错，所以这里都做成显式的：
 * 1. 必须在任何插件客户端注册之前执行——插件在模块体里就会 require 共享控件；
 * 2. 缺模块时插件侧显式抛错（shim 负责），这里只负责「表存在且带版本号」；
 * 3. 表里的条目必须是 packages/addons/lib 的**原始导出**（client-common 这类工厂
 *    由调用方自己带前缀调用），宿主不包装、不改写语义。
 */

// 参与外置的共享模块：短名 → 模块导出。短名就是构建期 shim 认的名字（文件名去扩展名）。
// 新增一项必须同时加进 build-addon-clients.mjs 的 SHARED_MODULES，否则插件侧会拿不到。
var MODULES = {
  "client-common": require("../../addons/lib/client-common.cjs"),
};

// 表版本：以后某个共享模块改了导出形状（不是加字段，是换形状），就在这里 +1，
// 老的插件产物拿到不匹配的版本时显式报错，而不是在某个视图里悄悄崩。
var VERSION = 1;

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
