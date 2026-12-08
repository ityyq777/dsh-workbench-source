// 卡片与紧凑行两种列表零件：紧凑档一张站点一张卡片，最窄一档一行一个站点。
// 两者共用同一份长按手势与「一个入口」的收敛方式（卡片右侧 / 行尾的「⋯」），
// 不共用的是 DOM 形态——那属于各自形态壳的结构，不再由宽度规则决定。
"use strict";

var React = require("react");
var h = React.createElement;
var kit = require("../../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var gestures = require("../../../../lib/gestures.cjs");

// 长按与点击共用一个手势通道：长按后紧随的 click 由 consume() 吞掉，
// 否则一进选择模式就顺手把卡片点开了。
function usePress(p) {
  var pressed = React.useRef(null);
  var lp = gestures.useLongPress(React, {
    disabled: !!p.selectOn,
    onLongPress: function () {
      var site = pressed.current;
      if (site) p.onLongPress(site);
    },
  });
  return function pressOf(site) {
    return {
      onPointerDown: function (e) { pressed.current = site; lp.handlers.onPointerDown(e); },
      onPointerMove: function (e) {
        if (pressed.current !== site) return;
        lp.handlers.onPointerMove(e);
      },
      onPointerUp: function (e) {
        lp.handlers.onPointerUp(e);
        pressed.current = null;
      },
      onPointerCancel: lp.handlers.onPointerCancel,
      onPointerLeave: function (e) {
        lp.handlers.onPointerLeave(e);
        pressed.current = null;
      },
      consume: lp.consume,
    };
  };
}

function metaOf(s, lang) {
  var linkCount = (s.siteLinks || []).length;
  // 一行一件事：时间优先，没有时间就用链接数。
  return s.updateTime || s.createTime || (linkCount ? text(lang, "linkCount", { n: linkCount }) : "");
}

function SiteCard(p) {
  var s = p.site;
  var lang = p.lang;
  var sub = metaOf(s, lang);
  return h("div", {
    className: "wbs-card" + (p.selected ? " sel" : "") + (p.selectOn ? " selecting" : ""),
    onPointerDown: p.press.onPointerDown,
    onPointerMove: p.press.onPointerMove,
    onPointerUp: p.press.onPointerUp,
    onPointerCancel: p.press.onPointerCancel,
    onPointerLeave: p.press.onPointerLeave,
    onClick: function (e) {
      if (p.press.consume()) { if (e && e.preventDefault) e.preventDefault(); return; }
      if (p.selectOn) p.onToggleSelect(s);
      else p.onOpen(s);
    },
  },
    h("div", { className: "wbs-card-head" },
      p.selectOn ? h("input", {
        type: "checkbox",
        checked: !!p.selected,
        "aria-label": text(lang, "pick"),
        onChange: function () { p.onToggleSelect(s); },
        onClick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); },
      }) : null,
      h("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
      h("button", {
        type: "button",
        className: "wbs-card-more",
        title: text(lang, "more"),
        "aria-label": text(lang, "more"),
        onClick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); p.onOpen(s); },
      }, h(Icon, { name: "more-horizontal", size: 16 })),
    ),
    sub ? h("div", { className: "wbs-card-meta" }, h("span", null, sub)) : null,
  );
}

function emptyNode(p) {
  var lang = p.lang;
  return h("div", { className: "wbs-empty" },
    h("span", { className: "wbs-empty-ico" }, h(Icon, { name: p.filtered ? "filter" : "folder-open", size: 24 })),
    h("b", null, p.filtered ? text(lang, "filteredEmpty") : text(lang, "empty")),
    p.filtered
      ? h("button", { type: "button", className: "wbs-btn sm", onClick: p.onClearFilter }, text(lang, "clearFilter"))
      : h("span", null, text(lang, "emptyHint")),
  );
}

function CardsView(p) {
  var lang = p.lang;
  var pressOf = usePress(p);
  return h("div", { className: "wbs-cards" },
    p.loading ? h("div", { className: "wbs-loading" }, text(lang, "loading")) : null,
    !p.loading && !p.sites.length ? emptyNode(p) : null,
    !p.loading ? p.sites.map(function (s) {
      // 直接调用而不是 h(SiteCard, …)：这是纯渲染函数，列表要能被测试与调试一层看穿。
      return h(React.Fragment, { key: s.id }, SiteCard({
        site: s,
        press: pressOf(s),
        lang: lang,
        selectOn: p.selectOn,
        selected: !!p.selected[s.id],
        onToggleSelect: p.onToggleSelect,
        onOpen: p.onOpen,
      }));
    }) : null,
  );
}

// 最窄一档的列表行：一行一个站点，名称 + 一条右侧副信息 + 行尾「⋯」。
function SiteRow(p) {
  var s = p.site;
  var lang = p.lang;
  var sub = metaOf(s, lang);
  return h("div", {
    className: "wbs-row" + (p.selected ? " sel" : "") + (p.selectOn ? " selecting" : ""),
    onPointerDown: p.press.onPointerDown,
    onPointerMove: p.press.onPointerMove,
    onPointerUp: p.press.onPointerUp,
    onPointerCancel: p.press.onPointerCancel,
    onPointerLeave: p.press.onPointerLeave,
    onClick: function (e) {
      if (p.press.consume()) { if (e && e.preventDefault) e.preventDefault(); return; }
      if (p.selectOn) p.onToggleSelect(s);
      else p.onOpen(s);
    },
  },
    p.selectOn ? h("input", {
      type: "checkbox",
      checked: !!p.selected,
      "aria-label": text(lang, "pick"),
      onChange: function () { p.onToggleSelect(s); },
      onClick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); },
    }) : null,
    h("span", { className: "wbs-row-name", title: s.siteName }, s.siteName),
    sub ? h("span", { className: "wbs-row-meta" }, sub) : null,
    h("button", {
      type: "button",
      className: "wbs-card-more",
      title: text(lang, "more"),
      "aria-label": text(lang, "more"),
      onClick: function (e) { if (e && e.stopPropagation) e.stopPropagation(); p.onOpen(s); },
    }, h(Icon, { name: "more-horizontal", size: 16 })),
  );
}

function RowsView(p) {
  var lang = p.lang;
  var pressOf = usePress(p);
  return h("div", { className: "wbs-rows" },
    p.loading && !p.sites.length ? h("div", { className: "wbs-loading" }, text(lang, "loading")) : null,
    !p.loading && !p.sites.length ? emptyNode(p) : null,
    p.sites.map(function (s) {
      return h(React.Fragment, { key: s.id }, SiteRow({
        site: s,
        press: pressOf(s),
        lang: lang,
        selectOn: p.selectOn,
        selected: !!p.selected[s.id],
        onToggleSelect: p.onToggleSelect,
        onOpen: p.onOpen,
      }));
    }),
  );
}

module.exports = { SiteCard: SiteCard, CardsView: CardsView, SiteRow: SiteRow, RowsView: RowsView };
