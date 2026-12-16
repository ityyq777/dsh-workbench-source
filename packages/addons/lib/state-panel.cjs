"use strict";
/**
 * 窄屏整屏三态（空 / 骨架 / 错误，附带离线与锁定）：标题 + 说明 + 一个动作 的统一组合（§6）。
 *
 * 为什么收进共享层：这几种「整屏什么都没有」的状态最容易各写一套，文案长度、按钮位置、
 * 错误色一不一致，用户就会觉得每个模块都是不同人做的。骨架一律走 skeleton.cjs，
 * 这里不再写第二份占位结构。
 *
 * 分工：整屏没有内容（首次加载失败、整页为空、账号未登录、内容锁定）用默认变体；
 * 列表内、卡片内、面板内的局部空态用 `inline` 变体——同样一套标题/说明/动作，
 * 但改成虚线卡片、更轻的字重，不占整屏高度。
 *
 * 另注：`card-list.cjs` 仍自带一套列表空/错/骨架（那是列表容器自己的占位），
 * 走它的页面（如邮件、消息）外观由它决定，本组件不接管。
 *
 * 用法：
 *   var SP = require("../../lib/state-panel.cjs");
 *   h(SP.StatePanel, { h: h, React: React, kind: "error", prefix: "wbt",
 *     onRetry: reload, description: "网络似乎断了，检查后重试。" })
 *   h(SP.StatePanel, { h: h, kind: "empty", inline: true, icon: h(Icon, {...}),
 *     title: "还没有记录", description: "新建一条试试。", actions: [按钮节点] })
 *   并把 SP.styles 追加进插件样式表。
 *
 * 文案口径（§6）：标题 ≤12 字、说明 ≤40 字、动作 ≤6 字；都可由调用方覆盖。
 */

var createSkeleton = require("./skeleton.cjs");

var STYLES = [
  ".wbstate{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:0;padding:32px 20px;text-align:center;color:var(--wb-muted)}",
  ".wbstate-title{font-size:14px;font-weight:600;color:var(--wb-text);line-height:1.4}",
  ".wbstate-desc{max-width:280px;font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}",
  ".wbstate-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:6px}",
  // 动作：视觉 36、命中 40（§7），主操作用强调色填充。
  ".wbstate-act{min-height:40px;padding:0 16px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer}",
  ".wbstate-act:hover,.wbstate-act:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbstate-act[data-primary=\"1\"]{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-card)}",
  // 错误态：标题用危险色，说明保持弱化，避免整屏通红。
  ".wbstate[data-kind=error] .wbstate-title{color:var(--wb-danger)}",
  // 离线/锁定：标题带一个状态点，和顶栏状态点的语义对齐。
  ".wbstate[data-kind=offline] .wbstate-title,.wbstate[data-kind=locked] .wbstate-title{display:inline-flex;align-items:center;gap:6px}",
  ".wbstate-dot{width:8px;height:8px;border-radius:50%;background:var(--wb-warn)}",
  ".wbstate[data-kind=locked] .wbstate-dot{background:var(--wb-muted)}",
  // 列表内空态：虚线卡片 + 更轻的字重，和周围卡片同宽，不把整屏顶成一大块空白。
  ".wbstate-inline{padding:18px 14px;gap:4px;border:1px dashed var(--wb-line);border-radius:10px;background:color-mix(in oklab,var(--wb-card) 55%,transparent)}",
  ".wbstate-inline .wbstate-title{font-size:12.5px;font-weight:500;color:var(--wb-muted)}",
  ".wbstate-inline .wbstate-desc{max-width:none;font-size:12px}",
  ".wbstate-inline .wbstate-acts{margin-top:2px}",
  // 图标由调用方给节点（lucide 各插件自己 require），共享件只负责尺寸与颜色。
  ".wbstate-icon{display:inline-flex;align-items:center;justify-content:center;color:var(--wb-muted);margin-bottom:2px}",
].join("\n");

/** 内置文案：只覆盖最常见的四种，调用方永远可以整句覆盖。 */
var TEXT = {
  empty: { title: { zh: "还没有内容", en: "Nothing here" }, desc: { zh: "", en: "" }, action: { zh: "新建", en: "Create" } },
  error: { title: { zh: "加载失败", en: "Couldn't load" }, desc: { zh: "网络似乎不太稳定，稍后再试。", en: "The network looks unstable. Try again." }, action: { zh: "重试", en: "Retry" } },
  offline: { title: { zh: "当前离线", en: "Offline" }, desc: { zh: "恢复网络后会自动继续。", en: "It will resume when you're back online." }, action: { zh: "重试", en: "Retry" } },
  locked: { title: { zh: "内容已锁定", en: "Locked" }, desc: { zh: "解锁后才能查看。", en: "Unlock to view." }, action: { zh: "解锁", en: "Unlock" } },
  skeleton: { title: { zh: "读取中", en: "Loading" }, desc: { zh: "", en: "" }, action: { zh: "", en: "" } },
};

var KINDS = { empty: true, error: true, offline: true, locked: true, skeleton: true };
// 骨架组件按 prefix 缓存：每次渲染新建一个函数组件会让整段骨架重新挂载、闪一次。
var SKELETONS = {};

function skeletonFor(prefix) {
  var name = prefix || "wbsp";
  if (!SKELETONS[name]) {
    SKELETONS[name] = createSkeleton({
      prefix: name,
      text: function (lang) { return lang === "en" ? "Loading…" : "读取中…"; },
    });
  }
  return SKELETONS[name];
}

function StatePanel(props) {
  var h = props.h;
  var kind = KINDS[props.kind] ? props.kind : "empty";
  var lang = props.lang === "en" ? "en" : "zh";
  // 列表内空态：紧凑虚线卡片，不占整屏；调用方只多传一个 inline。
  var inline = props.inline === true || props.inline === "1";
  var baseClass = "wbstate" + (inline ? " wbstate-inline" : "") + (props.className ? " " + props.className : "");
  var pack = TEXT[kind];
  var title = props.title !== undefined && props.title !== null ? props.title : pack.title[lang];
  var description = props.description !== undefined && props.description !== null
    ? props.description
    : pack.desc[lang];

  if (kind === "skeleton") {
    var Skeleton = skeletonFor(props.prefix);
    return h("div", {
      className: baseClass,
      "data-kind": "skeleton",
      "data-inline": inline ? "1" : "0",
      role: "status",
      "aria-busy": true,
      "aria-label": props.label || title,
    }, h(Skeleton, { lang: lang, label: props.label || title }));
  }

  // 调用方给了动作（可能是两个按钮）就整组接管，不再叠加内置的单动作。
  var actions = [];
  var given = Array.isArray(props.actions) ? props.actions : (props.actions ? [props.actions] : []);
  given = given.filter(Boolean);
  if (given.length) {
    actions = given;
  } else if (kind === "error" || kind === "offline") {
    var retry = props.onRetry || props.onAction;
    if (typeof retry === "function") {
      actions.push(h("button", {
        key: "retry",
        type: "button",
        className: "wbstate-act",
        "data-primary": "1",
        onClick: retry,
      }, props.retryLabel || pack.action[lang]));
    }
  } else {
    if (props.action) actions.push(props.action);
    else if (typeof props.onAction === "function") {
      actions.push(h("button", {
        key: "act",
        type: "button",
        className: "wbstate-act",
        "data-primary": "1",
        onClick: props.onAction,
      }, props.actionLabel || pack.action[lang]));
    }
  }

  return h("div", {
    className: baseClass,
    "data-kind": kind,
    "data-inline": inline ? "1" : "0",
    role: kind === "error" ? "alert" : "status",
  }, [
    props.icon ? h("div", { className: "wbstate-icon", key: "icon", "aria-hidden": "true" }, props.icon) : null,
    h("div", { className: "wbstate-title", key: "title" },
      kind === "offline" || kind === "locked"
        ? [h("span", { className: "wbstate-dot", key: "dot", "aria-hidden": "true" }), title]
        : title),
    description ? h("div", { className: "wbstate-desc", key: "desc" }, description) : null,
    actions.length ? h("div", { className: "wbstate-acts", key: "acts" }, actions) : null,
    props.children || null,
  ]);
}

module.exports = {
  styles: STYLES,
  KINDS: KINDS,
  TEXT: TEXT,
  skeletonFor: skeletonFor,
  StatePanel: StatePanel,
};
