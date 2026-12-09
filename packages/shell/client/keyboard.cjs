// 视口键盘避让：用 visualViewport 量「键盘占掉多少高度」，只压缩主区与它里面的滚动层，
// 顶栏与底部操作条保持原位；输入框获得焦点时滚进可视区，键盘收起后还原原来的滚动位置。
//
// 为什么不监听 keydown：输入法、手写、外接键盘都让「有没有键盘」不可知，只有可见视口
// 变矮才是可靠信号。键盘高度不进描述符（display.cjs 会把扣掉的高度加回去），所以输入法
// 弹起不会换壳、不会重发请求，只改 CSS 变量——见 docs/specs/61 的 §5.2「第五步」。
"use strict";
var React = require("react");

// 供 CSS 读取的可用高度扣减量；形态裁决不读它。
var VAR = "--wb-kb";
// 小于这个高度的收缩当作浏览器地址栏/工具栏抖动，不算键盘。
var MIN_INSET = 80;
// 焦点落到输入框后等一拍再滚：iOS 是先把键盘弹起再调整滚动区。
var FOCUS_DELAY = 90;

var state = { inset: 0 };

/** 当前键盘占用高度（CSS 像素）。display.cjs 用它把这份变化从描述符里剔出去。 */
function current() {
  return state.inset;
}

/**
 * 量键盘高度：布局视口高度 - 可见视口高度 - 可见视口偏移。
 * 读不到 visualViewport（桌面浏览器、测试垫片）时一律返回 0，不猜。
 */
function measureInset(view) {
  if (!view) return 0;
  var vv = view.visualViewport;
  if (!vv) return 0;
  var layout = Number(view.innerHeight) || 0;
  var visible = Number(vv.height) || 0;
  if (!layout || !visible) return 0;
  var gap = Math.round(layout - visible - (Number(vv.offsetTop) || 0));
  return gap >= MIN_INSET ? gap : 0;
}

/** 焦点是否落在会弹输入法的控件上（文本框、多行文本、下拉、可编辑区）。 */
function isTextField(node) {
  if (!node || typeof node !== "object") return false;
  if (node.isContentEditable === true) return true;
  var tag = String(node.tagName || "").toUpperCase();
  if (tag === "TEXTAREA" || tag === "SELECT") return true;
  if (tag !== "INPUT") return false;
  var type = String(node.type || "text").toLowerCase();
  return (
    ["text", "search", "email", "url", "tel", "password", "number", "date", "datetime-local", "month", "week", "time"].indexOf(type) >= 0
  );
}

/** 把键盘占用高度写进 CSS 变量；0 时直接移除，让 CSS 的 var(...,0px) 兜底生效。 */
function writeVar(doc, px) {
  try {
    var root = doc && doc.documentElement;
    if (!root || !root.style) return false;
    if (px > 0) root.style.setProperty(VAR, px + "px");
    else root.style.removeProperty(VAR);
    return true;
  } catch (e) {
    return false; // 写不进去只影响留白，不能让渲染崩掉
  }
}

/** 设置当前键盘高度并同步变量（钩子与单测共用这一个入口）。 */
function setInset(px, doc) {
  var next = Math.max(0, Math.round(Number(px) || 0));
  state.inset = next;
  writeVar(doc || (typeof document === "undefined" ? null : document), next);
  return next;
}

/** 从节点往上找真正在滚的祖先（只认纵向），用来记录与还原滚动位置。 */
function scrollableAncestors(node) {
  var out = [];
  var cur = node && node.parentElement;
  while (cur) {
    var style = null;
    try {
      style = typeof window !== "undefined" && window.getComputedStyle ? window.getComputedStyle(cur) : null;
    } catch (e) {
      style = null;
    }
    var overflow = style ? style.overflowY : "";
    if ((overflow === "auto" || overflow === "scroll" || overflow === "overlay") && cur.scrollHeight > cur.clientHeight + 1) out.push(cur);
    cur = cur.parentElement;
  }
  return out;
}

/**
 * 键盘避让钩子：挂一次监听，按需写变量与滚动。
 * 只在 <html> 上写 --wb-kb（会继承进整个工作台与 Portal 弹层），不碰任何主题变量。
 */
function useKeyboardAvoidance() {
  React.useEffect(function () {
    var doc = typeof document === "undefined" ? null : document;
    var view = typeof window === "undefined" ? null : window;
    if (!doc || !view) return undefined;

    var saved = null; // 键盘弹起前的滚动位置
    var timer = null;
    var frame = null;
    var vv = view.visualViewport || null;

    function focusedField() {
      var el = doc.activeElement;
      return isTextField(el) ? el : null;
    }
    /** 记住「原滚动位置」：只有第一次需要，后续弹起沿用同一份。 */
    function remember(field) {
      if (saved || !field) return;
      saved = scrollableAncestors(field).map(function (node) {
        return { node: node, top: node.scrollTop, left: node.scrollLeft };
      });
    }
    function restore() {
      var list = saved || [];
      saved = null;
      list.forEach(function (item) {
        if (!item.node || item.node.isConnected === false) return;
        item.node.scrollTop = item.top;
        item.node.scrollLeft = item.left;
      });
    }
    /** 把输入框滚进可视区；block:"nearest" 不把已经看得见的控件再抖一下。 */
    function reveal(field) {
      if (!field || typeof field.scrollIntoView !== "function") return;
      try {
        field.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
      } catch (e) {
        try {
          field.scrollIntoView();
        } catch (e2) {
          /* 老环境不支持参数就算了，滚动是增强不是必需 */
        }
      }
    }
    function apply() {
      var next = measureInset(view);
      if (next === state.inset) return;
      var wasOpen = state.inset > 0;
      setInset(next, doc);
      if (next > 0 && !wasOpen) remember(focusedField());
      if (next === 0 && wasOpen) restore();
      var field = next > 0 ? focusedField() : null;
      if (!field) return;
      if (frame !== null) {
        if (typeof view.cancelAnimationFrame === "function") view.cancelAnimationFrame(frame);
        else clearTimeout(frame);
      }
      var run = function () {
        frame = null;
        reveal(field);
      };
      frame = typeof view.requestAnimationFrame === "function" ? view.requestAnimationFrame(run) : setTimeout(run, 16);
    }
    function onFocusIn(event) {
      var field = isTextField(event && event.target) ? event.target : null;
      if (!field) return;
      // 键盘还没弹起时先清掉上一次的存档：这次的位置才是「原来的位置」。
      if (state.inset === 0) saved = null;
      remember(field);
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(function () {
        timer = null;
        if (state.inset > 0) reveal(field);
      }, FOCUS_DELAY);
    }

    // 测试桩与老环境可能没有事件接口：缺谁就少挂谁，不能因为一个监听把整页带崩。
    var canListen = function (target, method) {
      return Boolean(target) && typeof target[method] === "function";
    };
    var listen = function (target, type, handler, capture) {
      if (canListen(target, "addEventListener")) target.addEventListener(type, handler, capture);
    };
    var unlisten = function (target, type, handler, capture) {
      if (canListen(target, "removeEventListener")) target.removeEventListener(type, handler, capture);
    };
    var watchDoc = canListen(doc, "addEventListener");
    listen(doc, "focusin", onFocusIn, true);
    listen(vv, "resize", apply);
    listen(vv, "scroll", apply);
    listen(view, "resize", apply);
    listen(view, "orientationchange", apply);
    apply(); // 首帧可能已经有键盘（从后台切回、直链带焦点）
    return function () {
      if (watchDoc) unlisten(doc, "focusin", onFocusIn, true);
      unlisten(vv, "resize", apply);
      unlisten(vv, "scroll", apply);
      unlisten(view, "resize", apply);
      unlisten(view, "orientationchange", apply);
      if (timer !== null) clearTimeout(timer);
      if (frame !== null) {
        if (typeof view.cancelAnimationFrame === "function") view.cancelAnimationFrame(frame);
        else clearTimeout(frame);
      }
      setInset(0, doc);
    };
  }, []);
}

module.exports = {
  VAR: VAR,
  MIN_INSET: MIN_INSET,
  current: current,
  measureInset: measureInset,
  isTextField: isTextField,
  scrollableAncestors: scrollableAncestors,
  setInset: setInset,
  useKeyboardAvoidance: useKeyboardAvoidance,
};
