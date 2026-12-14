"use strict";
/**
 * 面板栈：窄屏下「屏 + 面板栈」的唯一实现。
 *
 * 为什么必须是栈而不是一堆独立弹层：手机上根本没有「并排」这回事，用户在一次任务里会连续
 * 打开目录、筛选、详情、编辑——每个面板都要能被「返回」逐层关掉，并且关掉后焦点与滚动位置
 * 回到原处。这些语义（后进先出、遮罩、焦点归还、滚动锁、Escape/返回键）只要有一个插件
 * 自己实现，就会出现「关掉筛选后页面滚动锁没解开」这类问题。所以栈本身放进共享层。
 *
 * 用法（插件里）：
 *   var PS = require("../../lib/panel-stack.cjs");
 *   var store = React.useRef(null); if (!store.current) store.current = PS.createStore();
 *   var stack = store.current;
 *   // 打开一个面板
 *   stack.push({ id: "filter", kind: "bottom", title: "筛选", render: function ({ close }) { ... } });
 *   // 页面出口：基础内容 + 面板层
 *   h(PS.PanelHost, { h: h, React: React, store: stack, children: baseContent })
 *   并把 PS.styles 追加进插件样式表。
 *
 * 组件不自己挑外观（底部 sheet / 全屏 / 居中对话框由 `kind` 决定，具体形态交给 sheet.cjs 与
 * 调用方），这里只负责「谁在最上面、谁能关、关了之后怎么办」。
 *
 * 面板可带的形态参数（都可省略，省略时与旧版完全一致）：
 *   title / subtitle      标题与副标题（副标题一行，放「共 12 条 · 已选 3」这类上下文）
 *   back                  回退按钮：true，或 { label, onClick }（点击默认关掉本层 = 上一层）
 *   height                "half"（62%）/ "large"（92%）/ 30–92 的数字或 "72%"
 *   closeAnimation        关闭动画，默认开；测试里可关掉换成同步出栈
 *
 * 层级硬校验（§4.3）：`createStore(initial, { strict: true })` 时非法嵌套直接抛错；
 * 默认只 console.error（仅供开发期发现），因为既有调用方还在「开了筛选再开详情」的旧形态里。
 */

var gestures = require("./gestures.cjs");
var keyboard = require("./keyboard-inset.cjs");
var rules = require("./panel-rules.cjs");

/** 底部面板向下拖明的关闭阈值：位移 96px，或向下速度 0.5px/ms（取先到者，§7）。 */
var PANEL_CLOSE_DISTANCE = 96;
var PANEL_CLOSE_VELOCITY = 0.5;
/** 关闭动画时长（§8：160ms，只动 transform/opacity）。 */
var CLOSE_ANIMATION_MS = 160;

var STYLES = require("./panel-host-styles.cjs");

/** 面板栈的纯数据部分：不碰 DOM，便于在 node 里测语义。 */
function createStore(initial, options) {
  var opts = options || {};
  var panels = Array.isArray(initial) ? initial.slice() : [];
  var listeners = [];
  var seq = 0;
  var lastViolation = null;

  function report(violation) {
    lastViolation = violation;
    var text = "[panel-stack] " + violation.code + "：" + violation.message;
    if (opts.strict) throw new Error(text);
    if (typeof console === "undefined") return;
    if (violation.level === "error") console.error(text);
    else console.warn(text);
  }

  function snapshot() {
    return panels;
  }

  function emit() {
    var list = listeners.slice();
    for (var i = 0; i < list.length; i += 1) {
      try {
        list[i](panels);
      } catch (error) {
        if (typeof console !== "undefined") console.error("[panel-stack] 订阅者抛错", error);
      }
    }
  }

  var store = {
    /** 当前栈（自底向上）。 */
    get list() {
      return panels;
    },
    depth: function () {
      return panels.length;
    },
    top: function () {
      return panels.length ? panels[panels.length - 1] : null;
    },
    /** 最近一次被拦下的非法嵌套（层级校验用；没有则 null）。 */
    lastViolation: function () {
      return lastViolation;
    },
    /** 只问不压：下一个面板能不能开在当前栈顶之上。 */
    canPush: function (panel) {
      return rules.panelViolation(store.top(), panel);
    },
    subscribe: function (fn) {
      listeners.push(fn);
      return function () {
        var index = listeners.indexOf(fn);
        if (index >= 0) listeners.splice(index, 1);
      };
    },
    /** 压入一层。缺 id 时自动生成，便于调用方临时开一个匿名面板。 */
    push: function (panel) {
      if (!panel) return null;
      var item = panel;
      if (!item.id) {
        seq += 1;
        item = Object.assign({}, panel, { id: "panel-" + seq });
      }
      // 先校验再入栈：strict 模式下抛错时栈保持原样，调用方不用回滚。
      var violation = rules.panelViolation(store.top(), item);
      if (violation) report(violation);
      panels = panels.concat([item]);
      emit();
      return item;
    },
    /**
     * 关掉栈顶（或指定 id 的那层）。返回被关掉的面板，栈空时返回 null。
     * 幂等：重复关闭同一个 id 不会再触发一次关闭回调。
     */
    pop: function (id) {
      if (!panels.length) return null;
      var index = panels.length - 1;
      if (id !== undefined && id !== null) {
        for (var i = panels.length - 1; i >= 0; i -= 1) {
          if (panels[i] && panels[i].id === id) {
            index = i;
            break;
          }
        }
        if (!panels[index] || panels[index].id !== id) return null;
      }
      var removed = panels[index];
      if (removed && typeof removed.onClose === "function") {
        try {
          removed.onClose();
        } catch (error) {
          if (typeof console !== "undefined") console.error("[panel-stack] onClose 抛错", error);
        }
      }
      panels = panels.slice(0, index).concat(panels.slice(index + 1));
      emit();
      return removed;
    },
    /** 关掉全部面板（例如切视图/切插件时统一收口）。 */
    closeAll: function () {
      while (panels.length) store.pop();
    },
    /** 用新面板替换栈顶（同一层内容变化时避免「关一个再开一个」的闪动）。 */
    replace: function (panel) {
      if (!panels.length) return store.push(panel);
      var item = panel && panel.id ? panel : Object.assign({}, panel, { id: panels[panels.length - 1].id });
      panels = panels.slice(0, panels.length - 1).concat([item]);
      emit();
      return item;
    },
    /** 找到指定 id 的面板（详情屏判断「是不是我」时用）。 */
    find: function (id) {
      for (var i = panels.length - 1; i >= 0; i -= 1) {
        if (panels[i] && panels[i].id === id) return panels[i];
      }
      return null;
    },
  };
  return store;
}

/** 订阅栈变化的最小 hook：拿不到 React 时退化成空实现，方便非 React 场景复用 store。 */
function usePanels(React, store) {
  if (!React || typeof store.subscribe !== "function") return { list: store && store.list ? store.list : [], depth: 0 };
  var list = typeof React.useSyncExternalStore === "function"
    ? React.useSyncExternalStore(store.subscribe, function () { return store.list; }, function () { return store.list; })
    : (function () {
      var state = React.useState(store.list);
      React.useEffect(function () {
        return store.subscribe(function (next) { state[1](next); });
      }, [store]);
      return state[0];
    })();
  return { list: list || [], depth: (list || []).length };
}

/** 系统是否要求「减少动态效果」：是就跳过关闭动画，直接出栈。 */
function prefersReducedMotion() {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return true;
  try {
    return !!window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch (error) {
    return true;
  }
}

/**
 * 面板层容器：渲染基础内容 + 栈内每一层。
 * 只处理「遮罩点击、Escape 关栈顶、滚动锁、焦点归还」，形态交给 `panel.kind` 与调用方样式。
 */
function PanelHost(props) {
  var h = props.h;
  var React = props.React;
  var store = props.store;
  var state = usePanels(React, store);
  var list = state.list || [];
  var doc = typeof document !== "undefined" ? document : null;
  var lastFocus = React.useRef ? React.useRef(null) : { current: null };
  var locked = React.useRef ? React.useRef(false) : { current: false };
  var baseRef = React.useRef ? React.useRef(null) : { current: null };
  // 键盘弹起让出的高度：面板层高度同步减掉，底部面板才会贴在键盘上沿而不是被盖住（§7）。
  var keyboardInset = keyboard.useKeyboardInset(React);
  // 关闭动画期间面板还在栈里：记下正在关的 id，先播 160ms 再出栈，避免「瞬间消失」。
  var closingState = React.useState({});
  var closing = closingState[0], setClosing = closingState[1];
  var timers = React.useRef ? React.useRef([]) : { current: [] };
  // 面板层覆盖的范围 = 宿主视图盒（壳根 .wb-immersive 的矩形）。
  var boxState = React.useState(null);
  var box = boxState[0], setBox = boxState[1];

  React.useEffect(function () {
    return function () {
      timers.current.forEach(function (timer) { clearTimeout(timer); });
      timers.current = [];
    };
  }, []);

  // 挂载时与窗口尺寸变化时都重量一次：整屏面板打开时基础层被隐藏，量它自己只会得到 0×0，
  // 所以量的是壳根（.wb-immersive），它一直有真实盒子。
  React.useEffect(function () {
    if (!doc || typeof window === "undefined") return undefined;
    // position:fixed 的坐标原点不是视口，而是最近一个「会建立固定定位包含块」的祖先：
    // 壳根的 backdrop-filter（毛玻璃）就足以把包含块抢走，于是 left 会再叠加一次壳根偏移，
    // 面板整体向右下飘、宽度还按视口算。所以量到的矩形要换算成包含块里的本地坐标。
    function containingBlock(el) {
      var node = el && el.parentElement;
      while (node && node !== doc.documentElement) {
        var cs = window.getComputedStyle(node);
        var will = cs.willChange || "";
        if (
          cs.transform !== "none" ||
          cs.perspective !== "none" ||
          cs.filter !== "none" ||
          (cs.backdropFilter && cs.backdropFilter !== "none") ||
          will.indexOf("transform") >= 0 ||
          will.indexOf("filter") >= 0 ||
          (cs.contain && cs.contain !== "none") ||
          (cs.containerType && cs.containerType !== "normal")
        ) {
          return node;
        }
        node = node.parentElement;
      }
      return null;
    }
    function measure() {
      // 面板盖住的是「宿主分给这个视图的那块矩形」= 壳根 .wb-immersive：真机上它就是一整屏，
      // 桌面内嵌时它是被分到的那块区域——按它铺满，面板不会溢出到别人的地盘上。
      // 没有 children 时不渲染 base 层（见下方渲染处），量盒子改用壳根当锚点：
      // 壳根本身就是 .wb-immersive，closest 返回自身，得到的矩形与用 base 量时一致。
      // 测试桩里的 document 只有少量方法，取不到锚点就直接返回（保持原来的兜底行为）。
      var pinned = doc.querySelector ? function (sel) { return doc.querySelector(sel); } : function () { return null; };
      var base = baseRef.current || pinned(".wb-immersive") || pinned(".wb-root");
      if (!base) return;
      var frame = base.closest ? base.closest(".wb-immersive") : null;
      var rect = frame ? frame.getBoundingClientRect() : null;
      if (!rect || rect.width < 1 || rect.height < 1) {
        rect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
      }
      var block = containingBlock(base);
      var origin = block ? block.getBoundingClientRect() : { left: 0, top: 0 };
      setBox({
        left: Math.round(rect.left - origin.left),
        top: Math.round(rect.top - origin.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height),
      });
    }
    measure();
    window.addEventListener("resize", measure);
    window.addEventListener("orientationchange", measure);
    return function () {
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
    };
  }, [doc]);

  /** 统一关闭入口：遮罩、关闭按钮、回退、Escape、下滑都要经过它，动画才不会被绕过。 */
  function closePanel(panel) {
    if (!panel || panel.dismissible === false) return;
    if (closing[panel.id]) return;
    if (props.closeAnimation === false || prefersReducedMotion()) {
      store.pop(panel.id);
      return;
    }
    setClosing(Object.assign({}, closing, (function () {
      var patch = {};
      patch[panel.id] = true;
      return patch;
    })()));
    var timer = setTimeout(function () {
      store.pop(panel.id);
      setClosing(function (prev) {
        var next = Object.assign({}, prev);
        delete next[panel.id];
        return next;
      });
    }, CLOSE_ANIMATION_MS);
    timers.current.push(timer);
  }

  // Escape 关栈顶：手机外接键盘、桌面缩窄窗口都会用同一个退出语义。
  React.useEffect(function () {
    if (!list.length || !doc) return undefined;
    function onKey(event) {
      if (event.key !== "Escape") return;
      var top = store.top();
      if (!top) return;
      if (top.dismissible === false) return;
      event.stopPropagation();
      closePanel(top);
    }
    doc.addEventListener("keydown", onKey, true);
    return function () { doc.removeEventListener("keydown", onKey, true); };
  }, [list.length, store]);

  // 焦点陷阱：打开面板先把焦点送进栈顶，Tab 只在栈顶内循环。没有这一段，键盘用户
  // 会一路 Tab 到被遮罩挡住的列表上——看得见却点不到，是比「不能用键盘」更糟的状态（§9）。
  React.useEffect(function () {
    if (!list.length || !doc) return undefined;
    var top = store.top();
    if (!top) return undefined;
    function surfaceOf() {
      return doc.querySelector('[data-panel-id="' + String(top.id).replace(/["\\]/g, "\\$&") + '"] .wbpanel-body');
    }
    function items() {
      var surface = surfaceOf();
      if (!surface) return [];
      var list2 = surface.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');
      return Array.prototype.slice.call(list2).filter(function (el) { return el.offsetParent !== null; });
    }
    var timer = setTimeout(function () {
      var surface = surfaceOf();
      if (!surface) return;
      // 面板自己已经聚过焦（比如目录搜索框）就别抢。
      if (doc.activeElement && surface.contains(doc.activeElement)) return;
      var wanted = surface.querySelector("[data-autofocus]");
      var first = wanted || items()[0];
      if (first && first.focus) { first.focus(); return; }
      if (surface.focus) { surface.setAttribute("tabindex", "-1"); surface.focus(); }
    }, 0);
    function onTab(event) {
      if (event.key !== "Tab") return;
      var surface = surfaceOf();
      if (!surface) return;
      var focusables = items();
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (!surface.contains(doc.activeElement)) { event.preventDefault(); first.focus(); return; }
      if (event.shiftKey && doc.activeElement === first) { event.preventDefault(); last.focus(); return; }
      if (!event.shiftKey && doc.activeElement === last) { event.preventDefault(); first.focus(); }
    }
    doc.addEventListener("keydown", onTab, true);
    return function () {
      clearTimeout(timer);
      doc.removeEventListener("keydown", onTab, true);
    };
  }, [list.length, store]);

  // 滚动锁：开面板时锁住外层滚动，只让面板内部滚；关干净后恢复原状并归还焦点。
  React.useEffect(function () {
    if (!doc || !doc.body) return undefined;
    if (list.length && !locked.current) {
      locked.current = true;
      lastFocus.current = doc.activeElement || null;
      doc.body.setAttribute("data-wb-panel-lock", "1");
      var prev = doc.body.style.overflow;
      doc.body.style.overflow = "hidden";
      return function () {
        doc.body.style.overflow = prev;
        doc.body.removeAttribute("data-wb-panel-lock");
        locked.current = false;
        var back = lastFocus.current;
        if (back && typeof back.focus === "function") {
          try { back.focus(); } catch (error) { /* 元素已卸载，忽略 */ }
        }
        lastFocus.current = null;
      };
    }
    return undefined;
  }, [list.length]);

  // 底部 sheet 的拖拽：只改 CSS 变量、不走 React 状态，拖动过程不掉帧；
  // 松手时把最终高度写回 ref，面板被关掉重开仍记得上次高度。
  var dragHeights = React.useRef ? React.useRef({}) : { current: {} };
  function grabProps(panel) {
    return {
      className: "wbpanel-grab",
      role: "separator",
      "aria-label": "拖动调整高度",
      onPointerDown: function (event) {
        var surface = event.currentTarget.parentElement;
        var layer = surface && surface.parentElement;
        if (!surface || !layer) return;
        var box = layer.getBoundingClientRect();
        if (box.height < 1) return;
        var saved = dragHeights.current[panel.id];
        var startH = saved ? saved : box.height * 0.62;
        var startY = event.clientY;
        if (event.currentTarget.setPointerCapture) {
          try { event.currentTarget.setPointerCapture(event.pointerId); } catch (error) { /* 老浏览器不支持，忽略 */ }
        }
        layer.setAttribute("data-resizing", "1");
        // 往下拖是「关掉」：位移超过 96px，或者往下甩的速度超过 0.5px/ms（§7 的两个判据）。
        var drag = { dy: 0, velocity: 0, lastY: startY, lastAt: Date.now() };
        function move(moveEvent) {
          var now = Date.now();
          var dt = now - drag.lastAt;
          if (dt > 0) drag.velocity = (moveEvent.clientY - drag.lastY) / dt;
          drag.dy = moveEvent.clientY - startY;
          drag.lastY = moveEvent.clientY;
          drag.lastAt = now;
          // 往上拖变高：可用区间 30%–92%，两端留出遮罩与标题栏的呼吸位。
          var next = startH + (startY - moveEvent.clientY);
          next = Math.max(box.height * 0.3, Math.min(box.height * 0.92, next));
          surface.style.setProperty("--wbpanel-h", Math.round((next / box.height) * 100) + "%");
        }
        function end() {
          layer.removeAttribute("data-resizing");
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", end);
          window.removeEventListener("pointercancel", end);
          var closed = drag.dy > PANEL_CLOSE_DISTANCE || drag.velocity > PANEL_CLOSE_VELOCITY;
          if (closed && panel.dismissible !== false) {
            closePanel(panel);
            return;
          }
          dragHeights.current[panel.id] = surface.style.getPropertyValue("--wbpanel-h") || undefined;
        }
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", end);
        window.addEventListener("pointercancel", end);
        event.preventDefault();
      },
    };
  }

  /**
   * 边缘右滑返回：只给「整屏 / 右侧推动」这类纵深面板挂；底部 sheet 的返回是往下拖。
   * 跟手位移直接改 DOM（和拖高把手同一套做法），松手再裁决关不关，拖动过程不触发重绘。
   */
  function swipeBackProps(panel) {
    if (panel.kind !== "full" && panel.kind !== "right") return {};
    if (panel.dismissible === false) return {};
    var start = null;
    return {
      onPointerDown: function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        var body = event.currentTarget;
        var rect = body.getBoundingClientRect();
        // 只有从左侧 48px 内起手才算返回手势，否则和面板内部横向滚动打架。
        if (event.clientX - rect.left > gestures.SWIPE_BACK_EDGE) return;
        start = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
        body.setAttribute("data-swiping", "1");
        if (body.setPointerCapture) {
          try { body.setPointerCapture(event.pointerId); } catch (error) { /* 老浏览器不支持，忽略 */ }
        }
      },
      onPointerMove: function (event) {
        if (!start) return;
        var now = Date.now();
        var dt = now - start.lastAt;
        if (dt > 0) start.velocity = (event.clientX - start.lastX) / dt;
        start.lastX = event.clientX;
        start.lastAt = now;
        var dx = event.clientX - start.x;
        event.currentTarget.style.transform = dx > 0 ? "translateX(" + gestures.followOffset(dx, start.width) + "px)" : "none";
      },
      onPointerUp: function (event) {
        if (!start) return;
        var body = event.currentTarget;
        var dx = event.clientX - start.x;
        var dy = event.clientY - start.y;
        var velocity = start.velocity;
        start = null;
        body.removeAttribute("data-swiping");
        body.style.transform = "none";
        if (gestures.swipeBackDecision({ dx: dx, dy: dy, velocity: velocity })) closePanel(panel);
      },
      onPointerCancel: function (event) {
        start = null;
        event.currentTarget.removeAttribute("data-swiping");
        event.currentTarget.style.transform = "none";
      },
    };
  }

  function renderPanel(panel) {
    var kind = panel.kind || "bottom";
    var dismissible = panel.dismissible !== false;
    // 位置按宿主视图盒量出来（不是视口：工作台可能被嵌在侧栏里）。底部面板自己接 --wb-kb：
    // 高度写成 calc(盒子高 - 键盘高)，键盘弹起时整层贴着键盘上沿。此时 top/height 都已给出，
    // 样式里那条 bottom:var(--wb-kb) 会被浏览器按「过约束」丢掉——宿主那条同名补丁因此在
    // 过渡期也不会叠加两次位移，删掉它不影响这里。高度档仍写在 --wbpanel-h。
    var style = box
      ? {
        left: box.left + "px",
        top: box.top + "px",
        width: box.width + "px",
        height: kind === "bottom" ? "calc(" + box.height + "px - var(--wb-kb,0px))" : box.height + "px",
      }
      : {};
    var wanted = rules.panelHeight(panel);
    var savedH = dragHeights.current[panel.id];
    if (savedH) style["--wbpanel-h"] = savedH;
    else if (wanted) style["--wbpanel-h"] = wanted;
    var backSpec = panel.back;
    var closeNode = dismissible
      ? h("button", {
        type: "button",
        className: "wbpanel-close",
        key: "close",
        "aria-label": "关闭",
        onClick: function () { closePanel(panel); },
      }, "×")
      : null;
    var titleNode = h("div", { className: "wbpanel-title", key: "title" }, panel.title || "");
    if (panel.subtitle) {
      titleNode = h("div", { className: "wbpanel-titles", key: "titles" }, [
        titleNode,
        h("div", { className: "wbpanel-sub", key: "sub" }, panel.subtitle),
      ]);
    }
    var head = [backSpec
      ? h("button", {
        type: "button",
        className: "wbpanel-back",
        key: "back",
        "aria-label": (typeof backSpec === "object" && backSpec.label) || panel.backLabel || "返回",
        onClick: function (event) {
          // 回退是「上一层」：调用方给了 onClick 就交回它（比如回到列表顶部），否则关掉本层。
          if (typeof backSpec === "object" && typeof backSpec.onClick === "function") {
            backSpec.onClick({ close: function () { closePanel(panel); }, store: store, panel: panel, event: event });
            return;
          }
          closePanel(panel);
        },
      }, "←")
      : null,
    titleNode,
    panel.headExtra || null,
    closeNode].filter(Boolean);
    return h("div", {
      className: "wbpanel",
      "data-kind": kind,
      "data-panel-id": panel.id,
      "data-closing": closing[panel.id] ? "1" : undefined,
      "data-keyboard": keyboardInset ? "1" : undefined,
      key: panel.id,
      style: style,
    }, [
      dismissible && panel.mask !== false
        ? h("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "关闭", onClick: function () { closePanel(panel); } })
        : h("div", { className: "wbpanel-mask", key: "mask", "aria-hidden": "true" }),
      h("section", Object.assign({
        className: "wbpanel-body",
        key: "body",
        // 有遮罩的面板都是模态的：role 必须是 dialog、aria-modal 必须是 true，否则读屏软件
        // 会把焦点跳到被遮住的列表上（§9 的无障碍判据）。
        role: dismissible && panel.mask !== false ? "dialog" : "region",
        "aria-modal": dismissible && panel.mask !== false ? "true" : undefined,
        "aria-label": typeof panel.title === "string" ? panel.title : undefined,
      }, swipeBackProps(panel)), [
        kind === "bottom" ? h("div", { key: "grab", ...grabProps(panel) }) : null,
        head.length > 1 || panel.title || backSpec || dismissible
          ? h("div", { className: "wbpanel-head", key: "head" }, head)
          : null,
        h("div", { className: "wbpanel-content", key: "content" }, typeof panel.render === "function"
          ? panel.render({ close: function () { closePanel(panel); }, store: store, panel: panel })
          : (panel.children || null)),
        panel.footer
          ? h("div", { className: "wbpanel-foot", key: "foot" }, typeof panel.footer === "function"
            ? panel.footer({ close: function () { closePanel(panel); }, store: store, panel: panel })
            : panel.footer)
          : null,
      ]),
    ]);
  }

  // 宿主用 display:contents 包了一层，base 层会被提升为外层 flex 布局的 flex 项。
  // 绝大多数调用只传 store、不传 children：此时若仍然渲染 base，它带着 flex:1 白占一份
  // 高度，首页主区只能分到一半（440×900 实测主区 403、空 base 385）。没有内容就不渲染。
  var children = props.children;
  var hasChildren = children !== undefined && children !== null && children !== false
    && !(Array.isArray(children) && children.length === 0)
    && !(typeof children === "string" && children.trim() === "");
  var base = hasChildren ? [h("div", {
    className: "wbpanel-base",
    key: "base",
    ref: baseRef,
    "data-veiled": list.some(function (panel) { return panel.kind === "full" || panel.hideBase; }) ? "true" : undefined,
    "aria-hidden": list.some(function (panel) { return panel.kind === "full" || panel.hideBase; }) ? "true" : undefined,
  }, children)] : [];

  return h("div", { className: "wbpanel-host", style: { display: "contents" } }, base.concat(list.map(renderPanel)));
}

module.exports = {
  styles: STYLES,
  CLOSE_ANIMATION_MS: CLOSE_ANIMATION_MS,
  createStore: createStore,
  usePanels: usePanels,
  PanelHost: PanelHost,
};
