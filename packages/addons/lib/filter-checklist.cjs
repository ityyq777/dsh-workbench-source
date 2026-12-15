// 共享勾选清单：搜索框 + 头部计数/清空 + 固定高度滚动列表 + 触底加载 + 三态文案。
// 纯展示组件，不依赖任何域的 action：数据、分页与搜索都由调用方提供。
// 任务/站点/储物的标签筛选与保险箱建组弹窗的集合选择共用这一份实现。
//
// mode:"single" 是单选变体（保险箱凭据选择器在用）：每项渲染成 role="radio"、
// 点选即回调 onPick（没有 onPick 时退回 onToggle），头部不出现「已选 n / 清空」。
// 默认仍是多选 checkbox，既有调用方一行都不用改。
//
// 传 onSelectAll 时多选头部多一个「全选」按钮（保险箱类型筛选在用）：候选很多时
// 逐个点回来太慢；不传就不渲染，老调用方行为不变。
//
// 三个给「服务端即时写入」场景的参数：
//  - disabledIds：只禁用某几行（正在写库的那一行），其余行照常可点；
//  - hideClear：不渲染「清空」——勾选本身就是绑定关系时，一键清空等于批量解绑；
//  - selectedSuffix：已选计数后面的量词，如「 个分组」。
// items 里的 dot 只在确实带了自定义颜色时传入，组件本身不猜默认色。
"use strict";

var React = require("react");
var h = React.createElement;

// 触底阈值与三处标签筛选保持同一口径（24px）。
var NEAR = 24;

function nearBottom(el, threshold) {
    if (!el) return false;
    var gap = Number(threshold);
    if (!isFinite(gap) || gap < 0) gap = NEAR;
    return el.scrollTop + el.clientHeight >= el.scrollHeight - gap;
}

function FilterChecklist(props) {
    var h = props.h || React.createElement;
    var items = props.items || [];
    var selected = props.selected || [];
    var disabled = props.disabled === true;
    var loading = props.loading === true;
    var hasMore = props.hasMore === true;
    var query = props.query || "";
    var total = typeof props.total === "number" ? props.total : items.length;
    var title = props.title || "全部";
    var selectedText = props.selectedText || "已选";
    var clearText = props.clearText || "清空";
    var searchPlaceholder = props.searchPlaceholder || "搜索";
    var emptyText = props.emptyText || "暂无数据";
    var noMatchText = props.noMatchText || "没有匹配项";
    var loadingText = props.loadingText || "加载中…";
    var noMoreText = typeof props.noMoreText === "string" ? props.noMoreText : "没有更多";
    var onToggle = props.onToggle || function () {};
    var onQuery = props.onQuery || function () {};
    var onLoadMore = props.onLoadMore;
    var onClear = props.onClear || function () {};
    var onSelectAll = typeof props.onSelectAll === "function" ? props.onSelectAll : null;
    var selectAllText = props.selectAllText || "全选";
    var single = props.mode === "single";
    var disabledIds = Array.isArray(props.disabledIds) ? props.disabledIds.map(String) : [];
    var hideClear = props.hideClear === true;
    var selectedSuffix = props.selectedSuffix || "";
    var rowDisabled = function (id) {
        return disabled || disabledIds.indexOf(String(id)) >= 0;
    };
    var onPick = typeof props.onPick === "function" ? props.onPick : onToggle;

    function toggle(id) {
        if (disabled) return;
        onToggle(id);
    }

    function scroll(e) {
        if (disabled || loading || !hasMore || !onLoadMore) return;
        if (nearBottom(e && (e.currentTarget || e.target))) onLoadMore();
    }

    var head = h("div", { className: "wbck-head" },
        h("span", { className: "wbck-grow" }, title + (total ? " · " + total : "")),
        !single && selected.length ? h("span", { className: "wbck-sel" }, selectedText + " " + selected.length + selectedSuffix) : null,
        !single && onSelectAll ? h("button", {
            type: "button",
            className: "wbck-all",
            title: selectAllText,
            disabled: disabled,
            onClick: function () {
                if (disabled) return;
                onSelectAll();
            },
        }, selectAllText) : null,
        !single && !hideClear && (selected.length || query) ? h("button", {
            type: "button",
            className: "wbck-clear",
            title: clearText,
            disabled: disabled,
            onClick: function () {
                if (disabled) return;
                onClear();
            },
        }, clearText) : null);

    var body;
    if (!items.length) {
        body = h("div", { className: "wbck-note", role: "status" }, loading ? loadingText : (query ? noMatchText : emptyText));
    } else {
        body = items.map(function (x) {
            var on = selected.indexOf(String(x.id)) >= 0;
            if (single) {
                // 单选：按钮 + role="radio"，保持键盘可达（Tab 聚焦、Enter/Space 触发）。
                return h("button", {
                    key: x.id,
                    type: "button",
                    role: "radio",
                    "aria-checked": on ? "true" : "false",
                    className: "wbck-opt" + (on ? " is-on" : ""),
                    disabled: disabled,
                    onClick: function () {
                        if (disabled) return;
                        onPick(x.id);
                    },
                },
                h("span", { className: "wbck-nm", title: x.name }, x.name),
                x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null);
            }
            return h("label", { key: x.id, className: "wbck-opt" + (on ? " is-on" : "") },
                h("input", {
                    type: "checkbox",
                    checked: on,
                    disabled: rowDisabled(x.id),
                    onChange: function () { toggle(x.id); },
                }),
                x.dot ? h("span", {
                    className: "wbck-dot",
                    style: { background: x.dot },
                    "aria-hidden": "true",
                }) : null,
                h("span", { className: "wbck-nm", title: x.name }, x.name),
                x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null);
        });
        var more = loading ? loadingText : (hasMore ? "" : noMoreText);
        if (more) body = body.concat([h("div", { key: "__more", className: "wbck-more", role: "status" }, more)]);
    }

    return h("div", { className: "wbck", "data-role": "checklist" },
        h("div", { className: "wbck-search" },
            h("input", {
                type: "search",
                autoFocus: props.autoFocus !== false,
                className: "wbck-input",
                placeholder: searchPlaceholder,
                "aria-label": searchPlaceholder,
                value: query,
                disabled: disabled,
                onChange: function (e) { onQuery(e.target.value); },
            })),
        props.beforeHead || null,
        head,
        h("div", {
            className: "wbck-list",
            onScroll: scroll,
            role: single ? "radiogroup" : undefined,
            "aria-label": single ? (props.groupLabel || searchPlaceholder) : undefined,
            "aria-busy": loading ? "true" : "false",
        }, body));
}

module.exports = FilterChecklist;
module.exports.nearBottom = nearBottom;
