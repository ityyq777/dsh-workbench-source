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

var STYLES = [
  ".wbpanel{position:fixed;inset:0;z-index:900;display:flex}",
  ".wbpanel[data-kind=bottom]{align-items:flex-end}",
  ".wbpanel[data-kind=right]{align-items:stretch;justify-content:flex-end}",
  ".wbpanel[data-kind=full]{align-items:stretch}",
  ".wbpanel[data-kind=dialog]{align-items:center;justify-content:center;padding:16px}",
  ".wbpanel-mask{position:absolute;inset:0;background:color-mix(in oklab,var(--wb-text,currentColor) 42%,transparent);border:0;padding:0;margin:0;cursor:default}",
  ".wbpanel-body{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);color:var(--wb-text);box-shadow:0 -8px 28px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent)}",
  ".wbpanel[data-kind=bottom] .wbpanel-body{width:100%;max-height:92dvh;border-radius:14px 14px 0 0;padding-bottom:var(--wb-safe-bottom,0px)}",
  ".wbpanel[data-kind=right] .wbpanel-body{width:min(420px,92vw);height:100%;border-left:1px solid var(--wb-line)}",
  ".wbpanel[data-kind=full] .wbpanel-body{width:100%;height:100%}",
  ".wbpanel[data-kind=dialog] .wbpanel-body{width:min(520px,100%);max-height:86dvh;border-radius:12px;border:1px solid var(--wb-line)}",
  ".wbpanel-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--wb-line);flex:none}",
  ".wbpanel-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbpanel-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);cursor:pointer;font:inherit;font-size:18px;line-height:1}",
  ".wbpanel-close:hover,.wbpanel-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
  ".wbpanel-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}",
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

  function renderPanel(panel) {
    var kind = panel.kind || "bottom";
    var dismissible = panel.dismissible !== false;
    return h("div", { className: "wbpanel", "data-kind": kind, "data-panel-id": panel.id, key: panel.id }, [
      dismissible && panel.mask !== false
        ? h("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "关闭", onClick: function () { store.pop(panel.id); } })
        : h("div", { className: "wbpanel-mask", key: "mask", "aria-hidden": "true" }),
      h("section", {
        className: "wbpanel-body",
        key: "body",
        role: kind === "dialog" ? "dialog" : "region",
        "aria-modal": "true",
        "aria-label": typeof panel.title === "string" ? panel.title : undefined,
      }, [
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
      ]),
    ]);
  }

  return h("div", { className: "wbpanel-host", style: { display: "contents" } }, [
    h("div", { className: "wbpanel-base", key: "base", hidden: list.some(function (panel) { return panel.kind === "full" || panel.hideBase; }) }, props.children),
  ].concat(list.map(renderPanel)));
}

module.exports = {
  styles: STYLES,
  createStore: createStore,
  usePanels: usePanels,
  PanelHost: PanelHost,
};
