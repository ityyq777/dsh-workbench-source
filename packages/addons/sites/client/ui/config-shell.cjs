"use strict";
/**
 * 形态壳外壳：四个尺寸段各有一个独立壳，但「等配置中心快照 → 载入中占位」这一步
 * 每个壳都一样，所以收在这里。传进来的壳自己取数、自己排布，不再由外层父组件转发 cfg。
 */
var h = require("react").createElement;
var configClient = require("../../../lib/config-client.cjs");

/**
 * 给形态壳套一层配置读取。返回的函数每次调用都是新函数，满足「一条变体一个 component」
 * 的裁决要求；壳本身只认 props.cfg，不认宽度。
 */
function withConfig(shell, fallback) {
  function ConfigShell(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "sites", fallback);
    if (!cfg.ready) {
      return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } },
        lang === "en" ? "Loading…" : "载入中…");
    }
    return h(shell, Object.assign({}, props, { cfg: cfg.values }));
  }
  ConfigShell.displayName = "withConfig(" + (shell.displayName || shell.name || "shell") + ")";
  return ConfigShell;
}

module.exports = { withConfig: withConfig };
