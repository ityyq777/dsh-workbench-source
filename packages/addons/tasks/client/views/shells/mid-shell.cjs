// 中档壳（900px 以下、760px 以上）：平板竖屏这一档。
//
// 与宽档的真结构差异只有一个：筛选面板从左侧常驻栏收成顶部可折叠的一条，
// 主区因此变成单列（.wbt-body-stacked），列表不再被左侧栏挤窄。
// 阈值只写在 client.src.cjs 的变体声明里，这里不出现任何宽度判断。
module.exports = function createMidShell(deps) {
  var kit = require("./shell-base.cjs")(deps);
  var MidLayout = require("../layouts/tasks-wide-layout.cjs")(deps, { panel: "top", rootClass: "wbt-mid" });

  function MidBody(props) {
    var model = kit.stateFor(props, { compact: false });
    return MidLayout({ model: model, h: kit.h });
  }

  return kit.gate(MidBody);
};
