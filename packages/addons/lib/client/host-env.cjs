"use strict";
/**
 * 宿主探针：window.__WB_HOST__ 由宿主注入，插件侧所有「宿主有没有这个能力」的判断都走这里。
 *
 * 以前 sites 与 tasks 各写一份 hostHasAddon / hostNow / Slot，语义还漂移：
 * 一处把「非数组的 addons」当已安装，另一处的 Slot 降级形态也不一样。这里只留一份。
 */

var h = require("react").createElement;

function bridge() {
  if (typeof window === "undefined") return null;
  return window.__WB_HOST__ || null;
}

/** 宿主时钟：宿主注入 now() 时用它（与后端时间线对齐），否则退回本地时间。 */
function hostNow() {
  var host = bridge();
  return host && typeof host.now === "function" ? host.now() : Date.now();
}

/**
 * 某子插件是否已安装并启用。
 *
 * 优先用宿主桥的 caps.has(domainId)；包 id→域 id 的映射由宿主负责，调用方传完整域 id。
 * 老宿主没有 caps 时退回 addons 列表；列表也没有时返回 true，交给后端 capabilities 兜底，
 * 不要在前端提前把入口关掉——入口消失比多一次空面板更难排查。
 */
function hostHasAddon(id, options) {
  var host = bridge();
  // 只认已经加载到目录里的插件：插件自己判断「我要不要注册」时用。
  // 目录未加载不能按可用处理，否则插件会在启动阶段误以为自己已注册而跳过 registerAddon。
  if (options && options.loadedOnly === true) {
    var loaded = host && host.addons;
    if (!Array.isArray(loaded)) return false;
    return loaded.some(function (item) {
      return item && item.id === id && item.enabled !== false;
    });
  }
  if (host && host.caps && typeof host.caps.has === "function") {
    try {
      return host.caps.has(id) === true;
    } catch (error) {
      return false;
    }
  }
  var list = host && host.addons;
  if (!Array.isArray(list)) return true;
  return list.some(function (item) {
    return item && item.id === id && item.enabled !== false;
  });
}

/** 宿主编译型插槽：宿主没提供 Slot 时渲染 null，调用方不必再判一次。 */
function Slot(props) {
  var host = bridge();
  if (!host || typeof host.Slot !== "function") return null;
  return h(host.Slot, props);
}

module.exports = { bridge: bridge, hostNow: hostNow, hostHasAddon: hostHasAddon, Slot: Slot };
