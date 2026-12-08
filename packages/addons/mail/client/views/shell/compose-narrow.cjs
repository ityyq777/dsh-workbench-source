"use strict";

/**
 * 写信窄档（≤519px）：一屏一件事。
 *
 * 屏底动作条承担「发送 / 保存草稿」，编辑器自己那排按钮不再渲染（hideActions），
 * 否则同一屏会出现两套发送键。状态（busy / 草稿保存提示）通过 footer store 对齐。
 */

var CP = require("./compose-parts.cjs");

module.exports = function ComposeNarrow(props) {
  var c = CP.useCompose(props);
  var h = c.h;
  var R = c.React;
  var storeRef = R.useRef(null);
  if (!storeRef.current) storeRef.current = CP.createFooterStore();
  var store = storeRef.current;
  return h(
    "div",
    { className: "wbml-shell wbml-shell-compose wbml-shell-compose-narrow", "data-wb-layout": "narrow" },
    h(
      "div",
      { className: "wbmlc-screen wbmlc-compose", "data-wb-layout": "narrow" },
      h("div", { className: "wbmlc-bar", key: "bar" }, h("strong", { className: "wbmlc-title" }, "写信")),
      h(
        "div",
        { className: "wbmlc-body", key: "body" },
        CP.errorNotice(c),
        CP.statusNotice(c),
        CP.draftPicker(c),
        CP.editorNode(c, { footerStore: store, hideActions: true }),
      ),
      h("div", { className: "wbmlc-foot", key: "foot" }, CP.composeFooter(c, store)),
    ),
  );
};
