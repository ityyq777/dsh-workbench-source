"use strict";

/**
 * 写信中档（760–899px）：整页单列。
 *
 * 主列不再分左右——正文要留足可写宽度，投递记录整块落到编辑器下方。
 */

var CP = require("./compose-parts.cjs");

module.exports = function ComposeMid(props) {
  var c = CP.useCompose(props);
  var h = c.h;
  return h(
    "div",
    { className: "wbml-shell wbml-shell-compose wbml-shell-compose-mid wbml-page", "data-wb-layout": "mid" },
    h("h2", null, "写信"),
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
