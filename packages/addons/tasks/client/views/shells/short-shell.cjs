// 矮屏壳（高度 560px 及以下）：横屏手机、桌面矮窗。
//
// 纵向预算被顶栏/作用域行/chips/底条吃光，所以这一档把「预设」快捷行直接收进筛选面板，
// 只留状态 chips 保语义；其余（屏栈、面板栈、单列卡片）与窄档一致。
module.exports = function createShortShell(deps) {
  var kit = require("./shell-base.cjs")(deps);
  var Frame = require("../layouts/tasks-compact-view.cjs")(deps);

  function ShortBody(props) {
    var model = kit.stateFor(props, { compact: true });
    return Frame({ model: model, h: kit.h, options: { columns: 1, dense: true, pane: "stack" } });
  }

  return kit.gate(ShortBody);
};
