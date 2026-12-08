// 窄中档壳（520–759px）：小平板 / 分屏半宽。
//
// 与窄档（≤519）的真结构差异是卡片列数：这一档宽度够放两列卡片，列表信息密度翻倍；
// 屏栈、面板栈、详情整屏与窄档一致（同一份窄档容器，形态从 options 传入）。
module.exports = function createCompactShell(deps) {
  var kit = require("./shell-base.cjs")(deps);
  var Frame = require("../layouts/tasks-compact-view.cjs")(deps);

  function CompactBody(props) {
    var model = kit.stateFor(props, { compact: true });
    return Frame({ model: model, h: kit.h, options: { columns: 2, pane: "stack" } });
  }

  return kit.gate(CompactBody);
};
