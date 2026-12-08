// 窄档列表：一张站点一张卡片。卡片常显只有「链接」与「更多」两枚按钮，
// 其余动作（打开默认链接、目录、插槽、编辑、删除）收进「更多」面板；
// 长按卡片 500ms 进入选择模式，之后卡片左侧出现勾选框。
"use strict";

var React = require("react");
var h = React.createElement;
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var gestures = require("../../../lib/gestures.cjs");

function SiteCard(p) {
  var s = p.site;
  var lang = p.lang;
  var linkCount = (s.siteLinks || []).length;
  // 一行一件事：名称 + 一条副信息（时间或链接数只取一条），右侧只有一个入口。
  var meta = s.updateTime || s.createTime || "";
  var sub = meta || (linkCount ? text(lang, "linkCount", { n: linkCount }) : "");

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
        onChange: function () { p.onToggleSelect(s); },
        "aria-label": text(lang, "selectTitle", { n: 1 }),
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

function CardsView(p) {
  var lang = p.lang;
  var pressed = React.useRef(null);
  // 长按与点击共用一个手势通道：长按后紧随的 click 由 consume() 吞掉，
  // 否则一进选择模式就顺手把卡片点开了。
  var lp = gestures.useLongPress(React, {
    disabled: !!p.selectOn,
    onLongPress: function () {
      var site = pressed.current;
      if (site) p.onLongPress(site);
    },
  });
  function pressOf(site) {
    return {
      onPointerDown: function (e) { pressed.current = site; lp.handlers.onPointerDown(e); },
      onPointerMove: function (e) {
        if (pressed.current !== site) return;
        lp.handlers.onPointerMove(e);
      },
      onPointerUp: function (e) {
        lp.handlers.onPointerUp(e);
        if (!e || e.type !== "pointerup") pressed.current = null;
      },
      onPointerCancel: lp.handlers.onPointerCancel,
      onPointerLeave: function (e) {
        lp.handlers.onPointerLeave(e);
        pressed.current = null;
      },
      consume: lp.consume,
    };
  }
  return h("div", { className: "wbs-cards" },
    p.loading ? h("div", { className: "wbs-loading" }, text(lang, "loading")) : null,
    !p.loading && !p.sites.length ? h("div", { className: "wbs-empty" },
      h("span", { className: "wbs-empty-ico" }, h(Icon, { name: p.filtered ? "filter" : "folder-open", size: 24 })),
      h("b", null, p.filtered ? text(lang, "filteredEmpty") : text(lang, "empty")),
      p.filtered
        ? h("button", { type: "button", className: "wbs-btn sm", onClick: p.onClearFilter }, text(lang, "clearFilter"))
        : h("span", null, text(lang, "emptyHint")),
    ) : null,
    !p.loading ? p.sites.map(function (s) {
      // 直接调用而不是 h(SiteCard, …)：这是纯渲染函数，列表要能被测试与调试一层看穿。
      var card = SiteCard({
        site: s,
        press: pressOf(s),
        lang: lang,
        selectOn: p.selectOn,
        selected: !!p.selected[s.id],
        onToggleSelect: p.onToggleSelect,
        onLongPress: p.onLongPress,
        onOpen: p.onOpen,
      });
      // React 元素在开发版里是冻结对象，key 不能事后赋值，用 Fragment 承载。
      return h(React.Fragment, { key: s.id }, card);
    }) : null,
  );
}

module.exports = { CardsView: CardsView, SiteCard: SiteCard };
