// 窄档壳（519px 及以下）：手机竖屏、最小窗口。
//
// 单列大卡：一屏只看一条流水，卡片标题与状态占满行宽；详情占整屏，返回走屏栈。
// 屏栈、面板栈与筛选面板与窄中档相同，只是列数从两列收成一列。
module.exports = function createNarrowShell(deps) {
  var kit = require("./shell-base.cjs")(deps);
  var Frame = require("../layouts/tasks-compact-view.cjs")(deps);

  function NarrowBody(props) {
    var model = kit.stateFor(props, { compact: true });
    return Frame({ model: model, h: kit.h, options: { columns: 1, pane: "stack" } });
  }

  return kit.gate(NarrowBody);
};
