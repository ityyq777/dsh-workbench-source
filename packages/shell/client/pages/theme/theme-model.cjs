"use strict";
/**
 * 主题页的状态容器：把当前**真实生效**的主题 token 读出来，供各档壳展示与页内预览。
 *
 * 三条底线：
 * 1. 只读不写 —— 颜色全部来自 getComputedStyle，页面不提供取色器、不写 localStorage、
 *    不把十六进制值硬编码进源码（仓库还没有主题切换/自定义色的写入链路）。
 * 2. 读不到就显示「—」，绝不猜一个默认值填上去（猜出来的是假证据）。
 * 3. 「点选即生效」降级为页内预览：仓库 `client.src.cjs` 的 inject 列了 theme，
 *    但没有任何消费方，也没有暴露切换 API，所以只能预览并明示「未应用」。
 */
var React = require("react");

var GROUPS = [
  {
    key: "colors", kind: "color", labelKey: "theme_colors",
    items: ["--wb-surface", "--wb-card", "--wb-line", "--wb-border", "--wb-accent", "--wb-on-accent", "--wb-text", "--wb-muted", "--wb-ok", "--wb-warn", "--wb-danger"],
  },
  {
    key: "sizes", kind: "size", labelKey: "theme_sizes",
    items: ["--wb-radius-card", "--wb-radius-sm", "--wb-panel-radius", "--wb-font-body", "--wb-font-mono", "--wb-ctl-font-md"],
  },
  {
    key: "controls", kind: "control", labelKey: "theme_controls",
    items: ["--wb-ctl-h-sm", "--wb-ctl-h-md", "--wb-ctl-h-lg", "--wb-field-h", "--wb-btn-size-sm", "--wb-gap-block", "--wb-space-md"],
  },
];

function readTokens() {
  var out = {};
  if (typeof document === "undefined") return out;
  // token 声明在 .wb-root 上（见 styles.cjs），不在 documentElement：
  // 从 <html> 读只会全是空串，页面就只剩一排「—」。优先读真正挂着 token 的工作台根节点。
  var host = document.querySelector(".wb-root") || document.documentElement;
  var style = window.getComputedStyle(host);
  GROUPS.forEach(function (group) {
    group.items.forEach(function (token) {
      var value = (style.getPropertyValue(token) || "").trim();
      out[token] = value;
    });
  });
  return out;
}

/**
 * 深色对照是否可用：仓库没有主题切换代码，唯一诚实的判断是「宿主有没有暴露深色主题的痕迹」。
 * 找不到就退化成占位卡，而不是自己拼一套深色值假装切换成功。
 */
function detectDark(doc) {
  if (!doc) return false;
  var root = doc.documentElement;
  if (!root) return false;
  if (root.getAttribute("data-theme") === "dark") return true;
  if (root.classList && root.classList.contains("dark")) return true;
  if (doc.querySelector('[data-theme="dark"], [data-dsh-theme="dark"]')) return true;
  return false;
}

function useThemeModel(props) {
  var st = React.useState(function () {
    return { tokens: {}, dark: false, picked: null, copied: "" };
  });
  var state = st[0], setState = st[1];

  function patch(next) { setState(function (prev) { return Object.assign({}, prev, next); }); }
  function reload() {
    patch({ tokens: readTokens(), dark: detectDark(document) });
  }

  React.useEffect(function () {
    reload();
    // 系统深浅色变化或宿主换主题后重新读一次；只读 token，不改任何东西。
    if (typeof window !== "undefined" && window.matchMedia) {
      var mq = window.matchMedia("(prefers-color-scheme: dark)");
      var onChange = function () { reload(); };
      if (mq.addEventListener) mq.addEventListener("change", onChange);
      return function () { if (mq.removeEventListener) mq.removeEventListener("change", onChange); };
    }
    return undefined;
  }, []);

  var groups = GROUPS.map(function (group) {
    return {
      key: group.key, kind: group.kind, label: (props.t && props.t(group.labelKey)) || group.key,
      items: group.items.map(function (token) {
        return { token: token, value: state.tokens[token] || "", picked: state.picked === token };
      }),
    };
  });

  var picked = null;
  groups.forEach(function (group) {
    group.items.forEach(function (item) { if (item.picked) picked = item; });
  });

  return {
    groups: groups,
    dark: state.dark,
    picked: picked,
    copied: state.copied,
    reload: reload,
    pick: function (token) { patch({ picked: state.picked === token ? null : token }); },
    clearPick: function () { patch({ picked: null }); },
    markCopied: function (token) { patch({ copied: token }); },
  };
}

module.exports = { useThemeModel: useThemeModel, GROUPS: GROUPS, readTokens: readTokens, detectDark: detectDark };
