"use strict";
/**
 * 轻提示（toast）：一条自动消失的短消息 + 一个挂在页面根上的展示组件。
 *
 * 为什么收进共享层：各插件此前各写一套，消失时长 1600/2400/2600/3200ms 都有，
 * 配色有的走 `--dsw-alias-toast-*`、有的走 `--wb-*`，同一个操作在不同页面提示长得不一样。
 * 这里统一成「默认 3 秒、四种语气、读屏可播报」，样式只取 `--wb-*` 令牌。
 *
 * 状态放在模块级单例里，是因为提示的发起方常常不是渲染方：store 里一次
 * `notify()`、一个异步 catch 里一句 `showToast()`，都不该为了一条提示去改
 * 整棵组件的 props 链。页面只需在根上挂一次 `h(T.Toast)`。
 *
 * 用法：
 *   var T = require("../../lib/toast.cjs");
 *   T.showToast("已保存", "ok");
 *   T.showToast("同步失败：" + err, "danger", { duration: 5000 });
 *   h(T.Toast, {})                               // 每个页面壳挂一处
 *   var box = T.useToast();                      // 需要读当前提示时
 *   box.toast && box.toast.text
 *
 * 时长下限 800ms：再短读屏还没念完就消失了，等于没提示。
 */

var React = require("react");
var h = React.createElement;
// 样式由共享件自己注入：数据页/动作页的 CSS 在宿主侧拼装，插件样式表只覆盖各自类名，
// 靠调用方追加一份 .wbtoast 规则迟早会漏掉某个入口（提示直接不见）。
var injectStyles = require("./inject-styles.cjs");

var DEFAULT_DURATION = 3000;
var MIN_DURATION = 800;

var STYLES = [
  // 只做一件事：把一条短消息浮在底部安全区上方，不拦截任何点击。
  ".wbtoast{position:fixed;left:50%;bottom:calc(24px + var(--wb-safe-bottom,0px) + var(--wb-kb,0px));z-index:1200;transform:translateX(-50%);max-width:min(420px,86vw);padding:8px 14px;border:1px solid var(--wb-border);border-radius:999px;background:var(--wb-card);color:var(--wb-text);box-shadow:0 8px 24px color-mix(in oklab,var(--wb-text) 16%,transparent);font-size:12.5px;line-height:1.5;text-align:center;overflow-wrap:anywhere;pointer-events:none}",
  ".wbtoast[data-kind=ok]{border-color:var(--wb-ok);color:var(--wb-ok)}",
  ".wbtoast[data-kind=warn]{border-color:var(--wb-warn);color:var(--wb-warn)}",
  ".wbtoast[data-kind=danger]{border-color:var(--wb-danger);color:var(--wb-danger)}",
  // 亮色/深色都只靠令牌：背景卡面 + 边框强调色，真实对比度由主题保证。
  "@media (prefers-reduced-motion:no-preference){.wbtoast{animation:wbtoast-in .16s ease-out}}",
  "@keyframes wbtoast-in{from{opacity:0;transform:translate(-50%,4px)}to{opacity:1;transform:translate(-50%,0)}}",
].join("\n");

/** 语气归一：老代码里的 default/err/error/success/warning 一并接住，未知值落到 info。 */
var ALIASES = {
  default: "info",
  err: "danger",
  error: "danger",
  success: "ok",
  warning: "warn",
};
var KINDS = { info: true, ok: true, warn: true, danger: true };

function normalizeKind(kind) {
  var name = String(kind || "").toLowerCase();
  if (ALIASES[name]) name = ALIASES[name];
  return KINDS[name] ? name : "info";
}

var listeners = [];
var current = null;
var timer = null;
var seq = 0;

function emit() {
  var snapshot = current;
  listeners.slice().forEach(function (fn) {
    fn(snapshot);
  });
}

function durationOf(options) {
  var raw = typeof options === "number" ? options : options && options.duration;
  var ms = Number(raw);
  return ms >= MIN_DURATION ? ms : DEFAULT_DURATION;
}

/**
 * 弹一条提示。传空文本等同清空，便于 `showToast(err || "", ...)` 这种写法。
 * @param {string} text 文案
 * @param {"info"|"ok"|"warn"|"danger"} [kind] 语气
 * @param {number|{duration?: number}} [options] 停留时长（毫秒）或选项对象
 * @returns {{ text: string, kind: string, id: number }|null} 写入后的状态
 */
function showToast(text, kind, options) {
  var message = text === undefined || text === null ? "" : String(text);
  if (!message) {
    clearToast();
    return null;
  }
  if (options === undefined && kind && typeof kind === "object") {
    // 兼容 showToast(text, { duration }) 的写法。
    options = kind;
    kind = options.kind;
  }
  current = { text: message, kind: normalizeKind(kind), id: ++seq };
  if (timer) clearTimeout(timer);
  timer = setTimeout(function () {
    timer = null;
    current = null;
    emit();
  }, durationOf(options));
  emit();
  return current;
}

/** 立刻收起当前提示；没有提示时是空操作。 */
function clearToast() {
  if (timer) clearTimeout(timer);
  timer = null;
  if (!current) return;
  current = null;
  emit();
}

function getToast() {
  return current;
}

/** 订阅提示变化，返回退订函数；供需要自行渲染的宿主使用。 */
function subscribe(fn) {
  if (typeof fn !== "function") return function () {};
  listeners.push(fn);
  return function () {
    var at = listeners.indexOf(fn);
    if (at >= 0) listeners.splice(at, 1);
  };
}

/** 读当前提示的 hook：返回 { toast, showToast, clearToast }。 */
function useToast() {
  var pair = React.useState(getToast());
  var toast = pair[0];
  var setToast = pair[1];
  React.useEffect(function () {
    return subscribe(setToast);
  }, []);
  return { toast: toast, showToast: showToast, clearToast: clearToast };
}

// 同一个页面可能同时挂着两处壳（例如任务宽档把弹层与列表分两层渲染），
// 只让最后卸载的那一处负责清场，避免先卸载的一处把别人的提示收走。
var mounted = 0;

/**
 * 提示展示组件。props 全部可选：
 *   className  追加类名（用于定位微调，不要改配色）
 *   bottom     覆盖底部距离，如 "70px"（适配底部工具条的页面）
 *   toast      外部传入的提示对象；不传则渲染全局单例的当前值
 */
function Toast(props) {
  var box = useToast();
  var toast = props.toast !== undefined ? props.toast : box.toast;

  React.useEffect(function () {
    // 挂载即补齐样式：同一个 id 只会注入一份，重复挂载不会叠加规则。
    injectStyles({ id: "wb-shared-toast-css", css: STYLES });
    mounted += 1;
    return function () {
      mounted -= 1;
      if (!mounted) clearToast();
    };
  }, []);

  var text = toast && toast.text;
  if (!text) return null;
  return h("div", {
    className: "wbtoast" + (props.className ? " " + props.className : ""),
    "data-kind": normalizeKind(toast.kind),
    role: "status",
    "aria-live": "polite",
    style: props.bottom ? { bottom: props.bottom } : undefined,
  }, text);
}

module.exports = {
  DEFAULT_DURATION: DEFAULT_DURATION,
  MIN_DURATION: MIN_DURATION,
  KINDS: KINDS,
  styles: STYLES,
  normalizeKind: normalizeKind,
  showToast: showToast,
  clearToast: clearToast,
  getToast: getToast,
  subscribe: subscribe,
  useToast: useToast,
  Toast: Toast,
};
