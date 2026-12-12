"use strict";
/**
 * 页面底色契约：默认所有页面都用主题底色铺满（`.wb-root` 的 base + layer-2 两层）。
 *
 * 插件全屏页的外壳（`.wb-root.wb-immersive`）是宿主渲染的，插件只控制自己那一层，
 * 所以「我这页要透出皮肤壁纸」不能靠插件给自己的根节点加类名——底色在外壳上。
 * 这里把开关收敛成一个存在即生效的 `<html>` 属性：属主在自己的配置项里决定要不要透明，
 * 页面挂载时调用本模块，宿主样式 `html[data-wb-page-transparent] .wb-root` 再把垫底的
 * layer-2 与全屏外壳的毛玻璃去掉，只留主题 base（普通主题 base 本就不透明，观感不变）。
 *
 * 为什么不是宿主的全局配置项：透明度是每个页面属主自己的事，插件按自己的配置 schema
 * 声明（默认 false＝不透明），宿主只提供这条共享机制，不再加第二个全局开关。
 *
 * 使用方式：插件只要在自己的配置项里声明 `ui.pageTransparent`（默认 false），宿主进该插件页时
 * 会读本域快照并调用 apply/还原，插件端不需要写渲染代码。不属于宿主全屏外壳的挂载点（自有浮层、
 * 独立窗口）仍可自行开关：
 *   var PageSurface = require("../../../lib/page-surface.cjs");
 *   React.useEffect(function () {
 *     return PageSurface.mount(!!cfg.pageTransparent);
 *   }, [cfg.pageTransparent]);
 *
 * 单测可直接 require 本文件，注入 globalThis.document 桩后断言 apply/current/mount。
 */
// html.dataset 上的键；对应属性选择器 html[data-wb-page-transparent]
var ATTR = "wbPageTransparent";

function docEl() {
  return typeof document !== "undefined" && document ? document.documentElement : null;
}

/** 按属主配置切换底色：true 透出壁纸，false 用主题底色铺满。返回切换后的状态。 */
function apply(transparent) {
  var node = docEl();
  if (!node) return false;
  if (transparent) {
    var data = node.dataset || (node.dataset = {});
    data[ATTR] = "";
  } else if (node.dataset) {
    delete node.dataset[ATTR];
  } else if (typeof node.removeAttribute === "function") {
    node.removeAttribute("data-wb-page-transparent");
  }
  return Boolean(transparent);
}

/** 读当前状态（调试与测试用）：页面是否已按属主配置透出壁纸。 */
function current() {
  var node = docEl();
  if (!node) return false;
  if (node.dataset && node.dataset[ATTR] !== undefined) return true;
  return typeof node.hasAttribute === "function" && node.hasAttribute("data-wb-page-transparent");
}

/** 挂载期接管并在卸载时还原，属主只传自己的配置值。 */
function mount(transparent) {
  apply(transparent);
  return function () { apply(false); };
}

module.exports = { ATTR: ATTR, apply: apply, current: current, mount: mount };
