"use strict";

/**
 * 窄档（≤519px）：一屏一件事的极简形态。
 *
 * 与紧凑档同样用屏 + 面板栈，但列表行换成单行瘦行（`wbml-row-slim`：状态点 + 发件人 +
 * 主题 + 时间），附件与摘要不出现在行里——这个宽度放三列文字就会折成四行，等于没说。
 * 顶栏只有一个文件夹入口 + 搜索 + 「⋯」，计数器并进顶栏标题，列表头不再单独占一行。
 */

var P = require("./parts.cjs");
var Session = require("./session.cjs");

module.exports = function MessagesNarrow(props) {
  var m = Session.useMessages(props);
  var screen = m.current
    ? P.detailScreen(m, { layout: "narrow" })
    : P.listScreen(m, { layout: "narrow", head: "none", rowLayout: "slim", countInBar: true });
  return P.screenShell(m, m.h("div", { className: "wbml-shell wbml-shell-narrow" }, screen));
};
