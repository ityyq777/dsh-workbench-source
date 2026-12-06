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
 *   stack.push({ id: "filter", kind: "sheet", title: "筛选", render: function ({ close }) { ... } });
 *   // 页面出口：基础内容 + 面板层
 *   h(PS.PanelHost, { h: h, React: React, store: stack, children: baseContent })
 *   并把 PS.styles 追加进插件样式表。
 *
 * 组件不自己挑外观（底部 sheet / 全屏 / 居中对话框由 `kind` 决定，具体形态交给 sheet.cjs 与
 * 调用方），这里只负责「谁在最上面、谁能关、关了之后怎么办」。
 */

var gestures = require("./gestures.cjs");

/** 底部面板向下拖明的关闭阈值：位移 96px，或向下速度 0.5px/ms（取先到者，§7）。 */
var PANEL_CLOSE_DISTANCE = 96;
var PANEL_CLOSE_VELOCITY = 0.5;

var STYLES = [
  // 基础层必须自己撑满视图并成为纵向 flex 容器：宿主用 display:contents 包了一层，
  // 若这里不给约束，子视图的 flex:1 + min-height:0 就失效，长列表会把整页撑高，
  // 固定底条被推到内容末尾（窄屏表现为「底部按钮要滚到底才看得到」）。
  ".wbpanel-base{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
  // 整屏面板打开时基础层「藏起来但不撤掉布局」：用 hidden/display:none 会让视图根节点的
  // 高度塌成 0，面板再按祖先盒定位就只剩一条缝。visibility 保留布局与高度，同时挡住交互。
  ".wbpanel-base[data-veiled=true]{visibility:hidden;pointer-events:none}",
  // 面板层要盖住「宿主视图」而不是「整个窗口」：工作台可能被 DSH 嵌在侧栏或分屏里，
  // 用 fixed inset:0 会横跨整个窗口，窄屏一侧露着别的内容。位置由 JS 按宿主视图盒量出，
  // 这里的默认值只用于没量到盒子时的兜底。
  ".wbpanel{position:fixed;left:0;top:0;width:100%;height:100%;z-index:900;display:flex}",
  ".wbpanel[data-kind=bottom]{align-items:flex-end}",
  ".wbpanel[data-kind=right]{align-items:stretch;justify-content:flex-end}",
  ".wbpanel[data-kind=full]{align-items:stretch}",
  ".wbpanel[data-kind=dialog]{align-items:center;justify-content:center;padding:16px}",
  ".wbpanel-mask{position:absolute;inset:0;background:color-mix(in oklab,var(--wb-text,currentColor) 42%,transparent);border:0;padding:0;margin:0;cursor:default}",
  ".wbpanel-body{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);color:var(--wb-text);box-shadow:0 -8px 28px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent)}",
  // 底部 sheet 默认占 62%：既露出后面列表的位置感，又够放下搜索与几层树。
  // 高度百分比相对「面板层」而不是视口，因为面板层本身已经是宿主视图盒。
  ".wbpanel[data-kind=bottom] .wbpanel-body{width:100%;height:var(--wbpanel-h,62%);max-height:92%;border-radius:14px 14px 0 0;padding-bottom:var(--wb-safe-bottom,0px);transition:height .16s ease-out}",
  ".wbpanel[data-kind=bottom][data-resizing] .wbpanel-body{transition:none}",
  // 拖拽把手：36×4 的横条，命中区放大到 22px 高，手指才好抓。
  ".wbpanel-grab{flex:none;display:flex;align-items:center;justify-content:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0}",
  ".wbpanel-grab::before{content:\"\";width:36px;height:4px;border-radius:2px;background:var(--wb-line)}",
  ".wbpanel-grab:active{cursor:grabbing}",
  "@media (prefers-reduced-motion: reduce){.wbpanel[data-kind=bottom] .wbpanel-body{transition:none}}",
  ".wbpanel[data-kind=right] .wbpanel-body{width:min(420px,92vw);height:100%;border-left:1px solid var(--wb-line)}",
  ".wbpanel[data-kind=full] .wbpanel-body{width:100%;height:100%}",
  ".wbpanel[data-kind=dialog] .wbpanel-body{width:min(520px,100%);max-height:86dvh;border-radius:12px;border:1px solid var(--wb-line)}",
  ".wbpanel-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--wb-line);flex:none}",
  ".wbpanel-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbpanel-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);cursor:pointer;font:inherit;font-size:18px;line-height:1}",
  ".wbpanel-close:hover,.wbpanel-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
  // 内容区做成 flex 列：面板里的内容想「占满剩余高度、自己决定谁滚」时可以直接 flex:1，
  // 否则子元素量到的高度只有内容高，底部的固定行会浮在半空（目录树就踩过这个坑）。
  ".wbpanel-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column}",
  // 不在这里给子元素写 flex:none：那会比插件自己的 .wbtc-sheet{flex:1} 选择器更具体，
  // 把「占满剩余高度」的意图按死（目录树就是这么第一次没撑开的）。
  // 底条不属于滚动区：放进 content 里会跟着内容一起滚走（「显示 N 条结果」必须一直在手边）。
  ".wbpanel-foot{flex:none;border-top:1px solid var(--wb-line);background:var(--wb-card);padding-bottom:var(--wb-safe-bottom,0px)}",
  // 右滑返回：跟手位移直接写在 transform 上（不走 React 状态），松手后按过渡回位。
  ".wbpanel-body{transition:transform .16s ease-out}",
  ".wbpanel-body[data-swiping=1]{transition:none}",
  "@media (prefers-reduced-motion: no-preference){.wbpanel-body{animation:wbpanel-in .16s ease-out}@keyframes wbpanel-in{from{transform:translateY(8px);opacity:.6}to{transform:none;opacity:1}}}",
].join("\n");

/** 面板栈的纯数据部分：不碰 DOM，便于在 node 里测语义。 */
function createStore(initial) {
  var panels = Array.isArray(initial) ? initial.slice() : [];
  var listeners = [];
  var seq = 0;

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
    ? React.useSyncExternalStore(store.subscribe, function () { return store.list; })
    : (function () {
      var state = React.useState(store.list);
      React.useEffect(function () {
        return store.subscribe(function (next) { state[1](next); });
      }, [store]);
      return state[0];
    })();
  return { list: list || [], depth: (list || []).length };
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
  // 面板层覆盖的范围 = 宿主视图盒（壳根 .wb-immersive 的矩形）。
  var boxState = React.useState(null);
  var box = boxState[0], setBox = boxState[1];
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
      // 注意 position:fixed 的原点会被壳根的 backdrop-filter（毛玻璃）抢走，固定定位的
      // 包含块变成壳根自己，所以 left/top 要换算成相对包含块的本地坐标，否则会再叠一次
      // 壳根偏移，面板整体往右下飘、左边留出一道空档。
      var base = baseRef.current;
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

  // Escape 关栈顶：手机外接键盘、桌面缩窄窗口都会用同一个退出语义。
  React.useEffect(function () {
    if (!list.length || !doc) return undefined;
    function onKey(event) {
      if (event.key !== "Escape") return;
      var top = store.top();
      if (!top) return;
      if (top.dismissible === false) return;
      event.stopPropagation();
      store.pop();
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
            store.pop(panel.id);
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
        if (gestures.swipeBackDecision({ dx: dx, dy: dy, velocity: velocity })) store.pop(panel.id);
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
    var place = box
      ? { left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px" }
      : null;
    var savedH = dragHeights.current[panel.id];
    if (place && kind === "bottom" && savedH) place["--wbpanel-h"] = savedH;
    return h("div", { className: "wbpanel", "data-kind": kind, "data-panel-id": panel.id, key: panel.id, style: place || undefined }, [
      dismissible && panel.mask !== false
        ? h("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "关闭", onClick: function () { store.pop(panel.id); } })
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
        panel.title || dismissible
          ? h("div", { className: "wbpanel-head", key: "head" }, [
            h("div", { className: "wbpanel-title", key: "title" }, panel.title || ""),
            panel.headExtra || null,
            dismissible
              ? h("button", { type: "button", className: "wbpanel-close", key: "close", "aria-label": "关闭", onClick: function () { store.pop(panel.id); } }, "×")
              : null,
          ])
          : null,
        h("div", { className: "wbpanel-content", key: "content" }, typeof panel.render === "function"
          ? panel.render({ close: function () { store.pop(panel.id); }, store: store, panel: panel })
          : (panel.children || null)),
        panel.footer
          ? h("div", { className: "wbpanel-foot", key: "foot" }, typeof panel.footer === "function"
            ? panel.footer({ close: function () { store.pop(panel.id); }, store: store, panel: panel })
            : panel.footer)
          : null,
      ]),
    ]);
  }

  return h("div", { className: "wbpanel-host", style: { display: "contents" } }, [
    h("div", {
      className: "wbpanel-base",
      key: "base",
      ref: baseRef,
      "data-veiled": list.some(function (panel) { return panel.kind === "full" || panel.hideBase; }) ? "true" : undefined,
      "aria-hidden": list.some(function (panel) { return panel.kind === "full" || panel.hideBase; }) ? "true" : undefined,
    }, props.children),
  ].concat(list.map(renderPanel)));
}

module.exports = {
  styles: STYLES,
  createStore: createStore,
  usePanels: usePanels,
  PanelHost: PanelHost,
};
