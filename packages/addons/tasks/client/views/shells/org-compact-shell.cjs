// 粗指针壳（pointer: coarse）：平板横屏等「大屏 + 手指」的设备。
//
// 这类设备宽度够，但用手指点、且常常横着拿：一列屏栈会浪费横向空间，全屏详情又会
// 让列表消失，所以这一档走主从分栏——列表常驻左栏，详情留在右栏，点卡片不再换屏。
module.exports = function createOrgCompactShell(deps) {
  var kit = require("./shell-base.cjs")(deps);
  var Frame = require("../layouts/tasks-compact-view.cjs")(deps);

  function OrgCompactBody(props) {
    var model = kit.stateFor(props, { compact: true });
    return Frame({ model: model, h: kit.h, options: { columns: 1, pane: "split" } });
  }

  return kit.gate(OrgCompactBody);
};
