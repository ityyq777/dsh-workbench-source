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
 *
 * 密度档（docs/specs/70-窄屏设计语言v2.md §2）：传 `density: "D1"|"D2"|"D3"` 才启用，
 * 不传就完全是旧渲染路径（六域零回归的开关）。字号/行数来自 density-tokens 的 card-density，
 * 组件只按档位截断「露几个字段、几个常显动作」这类结构。
 *
 * 分组：`groups: [{ key, title, count, items, action }]` 渲染粘性分组头（带计数）；
 * 徽标/状态点用 `badges`、`dot`；图片位用 `image: { src, alt, ratio }`；
 * 尾注用 `endLabel`（「没有更多」）与 `footnote`（列表最后的统计行）。
 */

var gestures = require("./gestures.cjs");
var cardDensity = require("./card-density.cjs");

var STYLES = [
  ".wbcard-list{display:flex;flex-direction:column;gap:8px;min-width:0}",
  // 下拉刷新：滚动容器由共享件提供，插件不再各自建一个 overflow:auto 再配一套指示条。
  ".wbcard-scroll{flex:1;min-height:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column}",
  ".wbcard-pull{flex:none;display:flex;align-items:center;justify-content:center;overflow:hidden;color:var(--wb-muted);font-size:12px;transition:height .12s ease}",
  ".wbcard-pull[data-refreshing=\"1\"] .wbcard-pull-text{color:var(--wb-accent)}",
  ".wbcard-item[data-pressing=\"1\"]{opacity:.72}",
  ".wbcard-list-bar{display:flex;align-items:center;gap:8px;justify-content:center;padding:10px 0;color:var(--wb-muted);font-size:12px}",
  ".wbcard{border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-card);color:var(--wb-text);padding:11px 12px;display:flex;flex-direction:column;gap:8px;min-width:0;cursor:pointer;transition:border-color .12s ease,background .12s ease}",
  ".wbcard:hover{border-color:var(--wb-border)}",
  ".wbcard:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbcard[data-active=\"1\"]{border-color:var(--wb-accent)}",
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
  ".wbcard-skel .wbcard-skel-thumb{width:var(--wb-card-thumb,56px);height:var(--wb-card-thumb,56px);border-radius:8px;flex:none}",
  ".wbcard-meta-more{color:var(--wb-muted);font-variant-numeric:tabular-nums}",
  // —— 密度档：只有挂了 data-wb-card-density 才生效，字号一律走 density-tokens ——
  ".wbcard[data-wb-card-density]{gap:var(--wb-card-gap);padding:var(--wb-card-pad-y) var(--wb-card-pad-x)}",
  // —— 状态点：不占一整枚徽标，只给「进行中/已逾期」这类单值状态一个色点 ——
  ".wbcard-dot{flex:none;width:8px;height:8px;margin-top:6px;border-radius:50%;background:var(--wb-muted)}",
  ".wbcard-dot[data-tone=ok]{background:var(--wb-ok)}",
  ".wbcard-dot[data-tone=warn]{background:var(--wb-warn)}",
  ".wbcard-dot[data-tone=danger]{background:var(--wb-danger)}",
  ".wbcard-dot[data-tone=accent]{background:var(--wb-accent)}",
  // —— 图片位：固定比例 + 占位底色；加载失败由 onError 摘掉整块图位，不留空框（§6 图片加载） ——
  ".wbcard-media{display:flex;align-items:flex-start;gap:10px;min-width:0}",
  ".wbcard-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:8px}",
  ".wbcard-thumb{flex:none;width:var(--wb-card-thumb);height:var(--wb-card-thumb);object-fit:cover;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface)}",
  ".wbcard-thumb-ph{flex:none;width:var(--wb-card-thumb);height:var(--wb-card-thumb);border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface)}",
  // —— 分组粘性头：滚动时把「今天 / 明天」这类分组名钉住，计数跟在标题后面 ——
  ".wbcard-group{display:flex;flex-direction:column;gap:8px}",
  ".wbcard-group-head{display:flex;align-items:center;gap:6px;position:sticky;top:0;z-index:1;padding:6px 2px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbcard-group-title{min-width:0;font-size:12px;font-weight:600;color:var(--wb-muted)}",
  ".wbcard-group-count{flex:none;min-width:18px;padding:0 5px;border-radius:999px;background:var(--wb-surface);border:1px solid var(--wb-line);color:var(--wb-muted);font-size:11px;line-height:1.6;text-align:center;font-variant-numeric:tabular-nums}",
  ".wbcard-group-action{margin-left:auto;flex:none}",
  ".wbcard-group-empty{padding:6px 2px;color:var(--wb-muted);font-size:12px}",
  // —— 尾注：列表最后一行的统计/说明，不参与点击 ——
  ".wbcard-footnote{padding:6px 2px 2px;text-align:center;color:var(--wb-muted);font-size:12px}",
  ".wbcard-btn-more{min-width:32px}",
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
  var cap = cardDensity.caps(props.density);
  var badges = Array.isArray(props.badges) ? props.badges : [];
  var meta = Array.isArray(props.meta) ? props.meta.filter(Boolean) : [];
  var metaHidden = 0;
  if (cap && meta.length > cap.metaMax) {
    metaHidden = meta.length - cap.metaMax;
    meta = meta.slice(0, cap.metaMax);
  }
  // 常显动作按档位收敛（§2「升级密度必须减动作」）：默认把多出来的动作交给调用方的
  // onActionsOverflow 弹自己的菜单；没接这个回调就原样全渲染，绝不悄悄吞掉按钮。
  var actions = props.actions;
  if (cap && Array.isArray(actions) && actions.length > cap.actions && typeof props.onActionsOverflow === "function") {
    var overflow = actions.slice(cap.actions);
    actions = actions.slice(0, cap.actions).concat([
      h("button", {
        key: "wbcard-more",
        type: "button",
        className: "wbcard-btn wbcard-btn-more",
        "aria-label": props.moreActionsLabel || "更多动作",
        onClick: function (event) {
          event.stopPropagation();
          props.onActionsOverflow(overflow, event);
        },
      }, "⋯"),
    ]);
  }
  var image = props.image && (typeof props.image === "string" ? { src: props.image } : props.image);
  var dotTone = typeof props.dot === "string" ? props.dot : props.dot && (props.dot.tone || "muted");
  var top = h("div", { className: "wbcard-top", key: "top" }, [
    dotTone ? h("span", { className: "wbcard-dot", key: "dot", "data-tone": dotTone, "aria-hidden": "true" }) : null,
    h("div", { className: "wbcard-title", key: "t" }, props.title || ""),
    badges.length
      ? h("div", { className: "wbcard-badges", key: "b" }, badges.map(function (badge, index) {
        var item = typeof badge === "string" ? { text: badge } : badge;
        return h("span", { className: "wbcard-badge", "data-tone": item.tone || "neutral", key: (item.text || "") + index }, item.text || "");
      }))
      : null,
  ]);
  var metaNode = meta.length || metaHidden
    ? h("div", { className: "wbcard-meta", key: "m" }, meta.map(function (text, index) {
      return h("span", { key: index }, typeof text === "string" ? text : (text && text.text) || "");
    }).concat(metaHidden
      ? [h("span", { className: "wbcard-meta-more", key: "more-meta", title: props.moreMetaTitle || "" }, "+" + metaHidden)]
      : []))
    : null;
  var bodyNode = props.body ? h("div", { className: "wbcard-body", key: "body" }, props.body) : null;
  var main = [top, metaNode, bodyNode];
  return h(props.href ? "a" : "div", {
    className: "wbcard" + (props.className ? " " + props.className : ""),
    "data-active": props.active ? "1" : "0",
    "data-wb-card-density": cap ? cap.name : undefined,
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
    // 有图才多包一层：没有图片位时保持原来的三个直接子节点，六个已改造域的外观不变。
    image
      ? h("div", { className: "wbcard-media", key: "media" }, [
        image.src
          ? h("img", {
            className: "wbcard-thumb",
            key: "img",
            src: image.src,
            alt: image.alt || "",
            loading: "lazy",
            style: image.ratio ? { aspectRatio: image.ratio } : undefined,
            onError: function (event) {
              // 加载失败退成同尺寸占位块：同一元素就地改类名，布局不跳、也不留破图图标。
              var node = event && event.currentTarget;
              if (!node) return;
              node.className = "wbcard-thumb-ph";
              node.removeAttribute("src");
              node.setAttribute("aria-hidden", "true");
            },
          })
          : h("span", { className: "wbcard-thumb-ph", key: "ph", "aria-hidden": "true" }),
        h("div", { className: "wbcard-main", key: "main" }, main),
      ])
      : main,
    props.actions
      ? h("div", {
        className: "wbcard-actions",
        key: "a",
        // §7：整卡可点 + 卡内次操作并存，动作区必须吃掉 click/keydown，否则点「完成」
        // 会顺带钻进详情；href 卡还要拦掉默认的锚点跳转。
        onClick: function (event) { event.stopPropagation(); },
        onKeyDown: function (event) { event.stopPropagation(); },
      }, actions)
      : null,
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
  var groups = Array.isArray(props.groups) ? props.groups : [];
  var cap = cardDensity.caps(props.density);
  var total = groups.length
    ? groups.reduce(function (sum, group) {
      return sum + ((group && Array.isArray(group.items)) ? group.items.length : 0);
    }, 0)
    : items.length;
  var state = pageState({ loading: props.loading, hasMore: props.hasMore, count: total });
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
  }, [props.hasMore, props.loading, props.onLoadMore, total]);

  function keyOf(item, index) {
    if (typeof props.keyOf === "function") {
      var key = props.keyOf(item, index);
      return key === undefined || key === null ? String(index) : String(key);
    }
    return String(index);
  }

  /** 一条记录：整行可点 + 长按；renderItem 缺省时退化成只有标题的卡片。 */
  function rowOf(item, index, prefix, rowProps) {
    return h(CardRow, Object.assign({
      key: prefix + keyOf(item, index),
      h: h,
      React: React,
      onClick: props.onItemClick ? function (event) { props.onItemClick(item, event); } : undefined,
      onLongPress: props.onItemLongPress ? function (point) { props.onItemLongPress(item, point, index); } : undefined,
    }, rowProps), typeof props.renderItem === "function"
      ? props.renderItem(item, index)
      : h(Card, { h: h, density: props.density, title: String(item && item.title) }));
  }

  var children = [];
  if (props.loading && !total) {
    for (var i = 0; i < skeletonRows(props.skeletonCount); i += 1) {
      children.push(h("div", { className: "wbcard-skel", key: "skel-" + i, "aria-hidden": "true" }, [
        // 带图位的骨架：骨架屏也要提前把缩略图的位置占住，否则数据到了整列会横向挤一下。
        props.skeletonImage ? h("i", { key: "thumb", className: "wbcard-skel-thumb" }) : null,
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
  } else if (!total) {
    children.push(h("div", { className: "wbcard-empty", key: "empty" }, props.empty || "没有数据"));
  } else if (groups.length) {
    groups.forEach(function (group, groupIndex) {
      var list = group && Array.isArray(group.items) ? group.items : [];
      var groupKey = String((group && group.key) || groupIndex);
      var head = h("div", { className: "wbcard-group-head", key: "head-" + groupKey }, [
        h("span", { className: "wbcard-group-title", key: "t" }, (group && group.title) || ""),
        h("span", { className: "wbcard-group-count", key: "c", "aria-label": (props.countLabel || "条数") + " " + (group && group.count !== undefined ? group.count : list.length) },
          String(group && group.count !== undefined ? group.count : list.length)),
        group && group.action ? h("span", { className: "wbcard-group-action", key: "a" }, group.action) : null,
      ]);
      children.push(h("div", { className: "wbcard-group", key: "group-" + groupKey, "data-group": groupKey }, [head].concat(
        list.length
          ? list.map(function (item, index) { return rowOf(item, index, groupKey + ":", group && group.rowProps); })
          : [h("div", { className: "wbcard-group-empty", key: "none" }, (group && group.empty) || props.groupEmpty || "暂无")],
      )));
    });
  } else {
    items.forEach(function (item, index) {
      children.push(rowOf(item, index, ""));
    });
  }

  if (total && state === "more") {
    children.push(h("div", { className: "wbcard-list-bar", key: "more", ref: sentinel },
      props.loading ? "加载中…" : (typeof props.onLoadMore === "function"
        ? h("button", { type: "button", className: "wbcard-btn", onClick: props.onLoadMore }, props.moreLabel || "加载更多")
        : "还有更多")));
  } else if (total && state === "end" && props.endLabel) {
    children.push(h("div", { className: "wbcard-list-bar", key: "end" }, props.endLabel));
  }
  if (total && props.footnote) {
    children.push(h("div", { className: "wbcard-footnote", key: "footnote" }, props.footnote));
  }

  return h("div", {
    className: "wbcard-list" + (props.className ? " " + props.className : ""),
    "data-wb-card-density": cap ? cap.name : undefined,
  }, children);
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
  // 密度档表：模块要自己算「还剩几个字段」时用它，别复制数字。
  densityCaps: cardDensity.caps,
  DENSITIES: cardDensity.CARD_DENSITIES,
};
