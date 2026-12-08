"use strict";

/**
 * 写信紧凑档（520–759px）：单列，且不再有页内大标题。
 *
 * 宿主顶栏已经有「写信」，页内再放一个 h2 只会白白吃掉一行；草稿选择收窄成一行，
 * 投递记录仍在编辑器下方（它本身是折叠块，不占常驻高度）。
 */

var CP = require("./compose-parts.cjs");

module.exports = function ComposeCompact(props) {
  var c = CP.useCompose(props);
  var h = c.h;
  return h(
    "div",
    { className: "wbml-shell wbml-shell-compose wbml-shell-compose-compact wbml-page", "data-wb-layout": "compact" },
    CP.statusNotice(c),
    CP.errorNotice(c),
    h(
      "div",
      { className: "wbml-compose-stack" },
      CP.draftPicker(c),
      CP.editorNode(c),
      CP.logNode(c),
    ),
  );
};
