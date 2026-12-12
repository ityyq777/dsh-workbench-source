"use strict";
/**
 * 事件页「载荷」列的详情浮层。
 *
 * 列表里的载荷被 CSS 截成单行省略号，这里给完整的可读视图：JSON 按 2 空格缩进，
 * 非 JSON 原样展示并标注，超长载荷截断提示，底部可一键复制（与显示内容严格一致）。
 *
 * 外壳一律用共享 overlay.cjs（遮罩点击、Esc、Tab 循环、关闭后焦点归还都在那里），
 * 正文复用 client-common 的 Json 渲染，事件页只负责传被点开的那一条记录。
 */
var createOverlay = require("../../../../addons/lib/overlay.cjs");
var createCommon = require("../../../../addons/lib/client-common.cjs");

var COMMON = createCommon("wbq");

// 单条超过 100KB 就截断展示：把整个事件表塞进一次 DOM 会卡住渲染，而排障只需要看首尾。
var MAX_TEXT = 100 * 1024;

/**
 * 把载荷归一成「要显示的文本」。
 * 对象直接格式化；字符串先试 JSON.parse，成功才缩进（避免给 "1" 这类标量加引号）。
 */
function formatPayload(raw) {
  if (raw === null || raw === undefined) return { text: "null", parsed: null, valid: true };
  if (typeof raw === "object") {
    try {
      return { text: JSON.stringify(raw, null, 2), parsed: raw, valid: true };
    } catch (e) {
      return { text: String(raw), parsed: null, valid: false };
    }
  }
  var text = String(raw);
  try {
    var parsed = JSON.parse(text);
    var shaped = parsed !== null && typeof parsed === "object";
    return { text: shaped ? JSON.stringify(parsed, null, 2) : text, parsed: shaped ? parsed : null, valid: true };
  } catch (e) {
    return { text: text, parsed: null, valid: false };
  }
}

function clip(text) {
  if (text.length <= MAX_TEXT) return { text: text, clipped: false };
  return { text: text.slice(0, MAX_TEXT), clipped: true };
}

function copyText(text) {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return fallbackCopy(text); });
    return Promise.resolve(fallbackCopy(text));
  } catch (e) {
    return Promise.resolve(false);
  }
}

function fallbackCopy(text) {
  try {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    var ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return ok;
  } catch (e) {
    return false;
  }
}

// 同一个 React 实例只造一次外壳组件：每次渲染新建组件类型会让浮层重挂载，焦点与滚动位置都会丢。
var MODALS = new Map();

function modalFor(React) {
  if (MODALS.has(React)) return MODALS.get(React);
  var Modal = createOverlay({
    React: React,
    tag: "div",
    maskClass: "wbq-pmask",
    dialogClass: "wbq-pdialog",
    ariaLabelOf: function (props) { return props.title; },
  });
  MODALS.set(React, Modal);
  return Modal;
}

/**
 * @param props.React / props.jsx 宿主注入的运行时
 * @param props.t      文案函数
 * @param props.entry  { type, source, created_at, payload }
 * @param props.onClose 关闭回调（外壳负责 Esc/遮罩/关闭按钮）
 */
function PayloadOverlay(props) {
  var React = props.React;
  var jsx = props.jsx;
  var t = props.t;
  var entry = props.entry || {};
  var noticeState = React.useState("");
  var notice = noticeState[0];
  var setNotice = noticeState[1];
  var Modal = React.useMemo(function () { return modalFor(React); }, [React]);
  // 列表里的 payload 截到 200 字，截断的行要再取一次完整原文；直接解析预览会得到「不是合法 JSON」。
  var remoteState = React.useState({ loading: !!entry.payloadTruncated, text: "", error: "" });
  var remote = remoteState[0];
  var setRemote = remoteState[1];
  React.useEffect(function () {
    if (!entry.payloadTruncated || typeof props.load !== "function") return undefined;
    var alive = true;
    props.load(entry).then(function (text) {
      if (alive) setRemote({ loading: false, text: String(text == null ? "" : text), error: "" });
    }, function (error) {
      if (alive) setRemote({ loading: false, text: "", error: String((error && error.message) || error) });
    });
    return function () { alive = false; };
  }, [entry.id]);

  var raw = remote.text || entry.payload;
  var formatted = formatPayload(raw);
  var shown = clip(formatted.text);
  var body = remote.loading
    ? jsx.jsx("div", { className: "wbq-pview-loading", children: t("queue_payload_loading") })
    : remote.error
      ? jsx.jsx("div", { className: "wbq-pview-warn", children: remote.error })
      : formatted.parsed
        ? jsx.jsx(COMMON.Json, { h: jsx.jsx, value: formatted.parsed })
        : jsx.jsx("pre", { className: "wbq-json", children: shown.text || t("queue_payload_empty") });

  function onCopy() {
    copyText(shown.text).then(function (ok) {
      setNotice(ok ? t("queue_payload_copied") : t("queue_payload_copy_failed"));
    });
  }

  return jsx.jsx(Modal, { title: t("queue_payload_open"), onClose: props.onClose, children: jsx.jsxs("div", { className: "wbq-pview", children: [
    jsx.jsxs("div", { className: "wbq-pview-head", children: [
      jsx.jsx("code", { className: "wbq-pview-type", children: entry.type || "—" }),
      jsx.jsx("span", { className: "wbq-muted", children: t("queue_payload_source") + " " + (entry.source || "—") }),
      jsx.jsx("span", { className: "wbq-muted", children: t("queue_payload_created") + " " + (entry.created_at ? new Date(Number(entry.created_at)).toLocaleString() : "—") }),
    ] }),
    !remote.loading && !remote.error && !formatted.valid
      ? jsx.jsx("div", { className: "wbq-pview-warn", children: t("queue_payload_not_json") })
      : null,
    shown.clipped
      ? jsx.jsx("div", { className: "wbq-pview-warn", children: t("queue_payload_clipped").replace("{n}", String(Math.round(MAX_TEXT / 1024))) })
      : null,
    jsx.jsx("div", { className: "wbq-pview-body", children: body }),
    jsx.jsxs("div", { className: "wbq-pview-foot", children: [
      notice ? jsx.jsx("span", { className: "wbq-pview-note", role: "status", children: notice }) : null,
      jsx.jsx("button", { type: "button", className: "wb-btn ghost", disabled: remote.loading, onClick: onCopy, children: t("queue_payload_copy") }),
      jsx.jsx("button", { type: "button", className: "wb-btn", onClick: props.onClose, children: t("queue_payload_close") }),
    ] }),
  ] }) });
}

module.exports = { PayloadOverlay: PayloadOverlay, formatPayload: formatPayload, clip: clip };
