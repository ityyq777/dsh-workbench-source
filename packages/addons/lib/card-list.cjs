"use strict";
/**
 * 窄屏卡片列表：一行一条记录，可无限下拉，带骨架屏/空态/错误态。
 *
 * 为什么不用表格：手机上表格必然横向滚动，列一多就变成「左右平移找字段」，用户根本对不齐。
 * 卡片把同一条记录的字段竖着排，视线只需要上下走。
 *
 * 用法：
 *   var CL = require("../../lib/card-list.cjs");
 *   h(CL.CardList, {
 *     h: h, React: React, items: rows, keyOf: function (row) { return row.id; },
 *     renderItem: function (row) { return h(CL.Card, { h: h, title: row.title, meta: [...], actions: [...] }); },
 *     loading: loading, hasMore: page < maxPage, onLoadMore: loadNext, empty: "还没有记录",
 *   })
 *   并把 CL.styles 追加进插件样式表。
 */

var gestures = require("./gestures.cjs");

var STYLES = [
  ".wbcard-list{display:flex;flex-direction:column;gap:8px;min-width:0}",
  // 下拉刷新：滚动容器由共享件提供，插件不再各自建一个 overflow:auto 再配一套指示条。
  ".wbcard-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column}",
  ".wbcard-pull{flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--wb-muted);font-size:12px;transition:height .12s ease}",
  ".wbcard-pull[data-refreshing=1] .wbcard-pull-text{color:var(--wb-accent)}",
  ".wbcard-item[data-pressing=1]{opacity:.72}",
  ".wbcard-list-bar{display:flex;align-items:center;gap:8px;justify-content:center;padding:10px 0;color:var(--wb-muted);font-size:12px}",
  ".wbcard{border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-card);color:var(--wb-text);padding:11px 12px;display:flex;flex-direction:column;gap:8px;min-width:0;cursor:pointer;transition:border-color .12s ease,background .12s ease}",
  ".wbcard:hover{border-color:var(--wb-border)}",
  ".wbcard:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbcard[data-active=1]{border-color:var(--wb-accent)}",
  ".wbcard-top{display:flex;align-items:flex-start;gap:8px;min-width:0}",
  ".wbcard-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}",
  ".wbcard-badges{display:flex;flex-wrap:wrap;gap:4px}",
  ".wbcard-badge{font-size:11px;line-height:1.6;padding:0 6px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-muted);background:var(--wb-surface);white-space:nowrap}",
  ".wbcard-badge[data-tone=ok]{color:var(--wb-ok);border-color:color-mix(in oklab,var(--wb-ok) 40%,var(--wb-line))}",
  ".wbcard-badge[data-tone=warn]{color:var(--wb-warn);border-color:color-mix(in oklab,var(--wb-warn) 40%,var(--wb-line))}",
  ".wbcard-badge[data-tone=danger]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line))}",
  ".wbcard-meta{display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12px;color:var(--wb-muted);min-width:0}",
  ".wbcard-meta>span{min-width:0;overflow-wrap:anywhere}",
  ".wbcard-body{font-size:13px;line-height:1.5;color:var(--wb-text)}",
  ".wbcard-actions{display:flex;flex-wrap:wrap;gap:6px;justify-content:flex-end}",
  ".wbcard-actions .wbcard-btn{min-height:32px}",
  ".wbcard-empty{padding:28px 12px;text-align:center;color:var(--wb-muted);font-size:13px}",
  ".wbcard-error{padding:14px 12px;border:1px solid color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line));border-radius:10px;color:var(--wb-danger);font-size:13px;display:flex;gap:10px;align-items:center;justify-content:space-between}",
  ".wbcard-skel{border:1px solid var(--wb-line);border-radius:10px;padding:12px;display:flex;flex-direction:column;gap:8px}",
  ".wbcard-skel i{display:block;height:10px;border-radius:5px;background:var(--wb-surface);animation:wbcard-pulse 1.3s ease-in-out infinite}",
  ".wbcard-skel i:nth-child(1){width:56%}.wbcard-skel i:nth-child(2){width:88%}.wbcard-skel i:nth-child(3){width:34%}",
  "@media (prefers-reduced-motion: reduce){.wbcard-skel i{animation:none}}",
  "@keyframes wbcard-pulse{0%,100%{opacity:.55}50%{opacity:1}}",
].join("\n");

/** 分页状态裁决（纯函数）：决定底部显示「加载中/没有更多/还有」。 */
function pageState(input) {
  var loading = !!(input && input.loading);
  var hasMore = !!(input && input.hasMore);
  var count = Number(input && input.count) || 0;
  if (loading) return "loading";
  if (!count) return "empty";
  if (hasMore) return "more";
  return "end";
}

/** 骨架条数：至少 1 条，最多 6 条，避免列表抖动过大；未指定时用 3 条。 */
function skeletonRows(count) {
  var n = count === undefined || count === null || count === "" ? 3 : Number(count);
  return Math.max(1, Math.min(6, Math.round(n)));
}

function Card(props) {
  var h = props.h;
  var badges = Array.isArray(props.badges) ? props.badges : [];
  var meta = Array.isArray(props.meta) ? props.meta : [];
  return h(props.href ? "a" : "div", {
    className: "wbcard" + (props.className ? " " + props.className : ""),
    "data-active": props.active ? "1" : "0",
    href: props.href,
    role: props.href ? undefined : "button",
    tabIndex: props.href ? undefined : 0,
    onClick: props.onClick,
    onKeyDown: props.href ? undefined : function (event) {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      if (typeof props.onClick === "function") props.onClick(event);
    },
  }, [
    h("div", { className: "wbcard-top", key: "top" }, [
      h("div", { className: "wbcard-title", key: "t" }, props.title || ""),
      badges.length
        ? h("div", { className: "wbcard-badges", key: "b" }, badges.map(function (badge, index) {
          var item = typeof badge === "string" ? { text: badge } : badge;
          return h("span", { className: "wbcard-badge", "data-tone": item.tone || "neutral", key: (item.text || "") + index }, item.text || "");
        }))
        : null,
    ]),
    meta.length
      ? h("div", { className: "wbcard-meta", key: "m" }, meta.filter(Boolean).map(function (text, index) {
        return h("span", { key: index }, typeof text === "string" ? text : (text && text.text) || "");
      }))
      : null,
    props.body ? h("div", { className: "wbcard-body", key: "body" }, props.body) : null,
    props.actions ? h("div", { className: "wbcard-actions", key: "a" }, props.actions) : null,
  ]);
}

/** 单条列表项：包一层是为了让长按 hook 有自己的实例（列表循环里不能直接调 hook）。 */
function CardRow(props) {
  var h = props.h;
  var React = props.React;
  var longPress = gestures.useLongPress(React, {
    disabled: !props.onLongPress,
    onLongPress: props.onLongPress
      ? function (point) { props.onLongPress(point); }
      : undefined,
  });
  var handlers = props.onLongPress ? longPress.handlers : {};
  return h("div", Object.assign({
    className: "wbcard-item",
    "data-pressing": longPress.pressing ? "1" : "0",
    onClick: props.onLongPress
      ? function (event) {
        // 长按抬手依然会触发 click：吞掉这一次，否则「长按弹出菜单，菜单刚开又点进了详情」。
        if (longPress.consume()) return;
        if (typeof props.onClick === "function") props.onClick(event);
      }
      : props.onClick,
  }, handlers), props.children);
}

function CardList(props) {
  var h = props.h;
  var React = props.React;
  var items = Array.isArray(props.items) ? props.items : [];
  var state = pageState({ loading: props.loading, hasMore: props.hasMore, count: items.length });
  var sentinel = React.useRef ? React.useRef(null) : { current: null };

  // 无限下拉：哨兵进入视口就取下一页；没有 IntersectionObserver 时退化成显式按钮。
  React.useEffect(function () {
    if (typeof props.onLoadMore !== "function" || !props.hasMore || props.loading) return undefined;
    var node = sentinel.current;
    if (!node || typeof IntersectionObserver === "undefined") return undefined;
    var observer = new IntersectionObserver(function (entries) {
      if (entries.some(function (entry) { return entry.isIntersecting; })) props.onLoadMore();
    }, { rootMargin: "160px" });
    observer.observe(node);
    return function () { observer.disconnect(); };
  }, [props.hasMore, props.loading, props.onLoadMore, items.length]);

  function keyOf(item, index) {
    if (typeof props.keyOf === "function") {
      var key = props.keyOf(item, index);
      return key === undefined || key === null ? String(index) : String(key);
    }
    return String(index);
  }

  var children = [];
  if (props.loading && !items.length) {
    for (var i = 0; i < skeletonRows(props.skeletonCount); i += 1) {
      children.push(h("div", { className: "wbcard-skel", key: "skel-" + i, "aria-hidden": "true" }, [
        h("i", { key: "a" }), h("i", { key: "b" }), h("i", { key: "c" }),
      ]));
    }
  } else if (props.error) {
    children.push(h("div", { className: "wbcard-error", key: "err", role: "alert" }, [
      h("span", { key: "t" }, String(props.error)),
      typeof props.onRetry === "function"
        ? h("button", { key: "r", type: "button", className: "wbcard-btn", onClick: props.onRetry }, props.retryLabel || "重试")
        : null,
    ]));
  } else if (!items.length) {
    children.push(h("div", { className: "wbcard-empty", key: "empty" }, props.empty || "没有数据"));
  } else {
    items.forEach(function (item, index) {
      children.push(h(CardRow, {
        key: keyOf(item, index),
        h: h,
        React: React,
        onClick: props.onItemClick ? function (event) { props.onItemClick(item, event); } : undefined,
        onLongPress: props.onItemLongPress ? function (point) { props.onItemLongPress(item, point); } : undefined,
      }, typeof props.renderItem === "function" ? props.renderItem(item, index) : h(Card, { h: h, title: String(item && item.title) })));
    });
  }

  if (items.length && state === "more") {
    children.push(h("div", { className: "wbcard-list-bar", key: "more", ref: sentinel },
      props.loading ? "加载中…" : (typeof props.onLoadMore === "function"
        ? h("button", { type: "button", className: "wbcard-btn", onClick: props.onLoadMore }, props.moreLabel || "加载更多")
        : "还有更多")));
  } else if (items.length && state === "end" && props.endLabel) {
    children.push(h("div", { className: "wbcard-list-bar", key: "end" }, props.endLabel));
  }

  return h("div", { className: "wbcard-list" + (props.className ? " " + props.className : "") }, children);
}

/**
 * 下拉刷新容器：滚动容器 + 指示条 + 手势一次性接好。
 * children 直接放 CardList；onRefresh 返回 Promise 时指示条保持到它结束。
 */
function PullRefresh(props) {
  var h = props.h;
  var React = props.React;
  var ref = React.useRef ? React.useRef(null) : { current: null };
  // 调用方要把滚动位置记下来（切屏返回时恢复）时，用它自己的 ref：共享层不替业务存状态。
  var external = props.scrollRef;
  function attach(node) {
    ref.current = node;
    if (!external) return;
    if (typeof external === "object" && "current" in external) external.current = node;
    else if (typeof external === "function") external(node);
  }
  var pull = gestures.usePullToRefresh(React, {
    containerRef: ref,
    onRefresh: props.onRefresh,
    disabled: props.disabled,
    threshold: props.threshold,
    max: props.max,
  });
  var label = pull.refreshing ? (props.refreshingLabel || "刷新中…") : pull.pull > 0 ? (props.releaseLabel || "松开刷新") : "";
  return h("div", Object.assign({
    className: "wbcard-scroll" + (props.className ? " " + props.className : ""),
    ref: attach,
    onScroll: props.onScroll,
  }, pull.handlers), [
    h("div", {
      className: "wbcard-pull",
      key: "pull",
      "data-refreshing": pull.refreshing ? "1" : "0",
      style: { height: pull.pull ? pull.pull + "px" : "0px" },
      "aria-hidden": pull.pull || pull.refreshing ? "false" : "true",
    }, h("span", { className: "wbcard-pull-text" }, label)),
    h("div", { className: "wbcard-list-body", key: "body" }, props.children),
  ]);
}

module.exports = {
  styles: STYLES,
  pageState: pageState,
  skeletonRows: skeletonRows,
  Card: Card,
  CardList: CardList,
  CardRow: CardRow,
  PullRefresh: PullRefresh,
};
