// 管理页面组件；注入既有宿主依赖，无顶层副作用或循环依赖。
module.exports = function createSystemTabs(react, jsx, useApi) {
// 账号与同步页已拆成独立文件（account-page.cjs 持状态，account-*.cjs 是各档壳），
// 审计日志页也已拆走（audit-page.cjs 持状态，audit-*.cjs 是各档壳），这里只剩备份页签。
// 备份页单独成文件：格式选择、拖拽导入、结果回执已经把这块撑得比其它系统页大。
var BackupTab = require("../pages/data/backup-tab.cjs")(react, jsx).BackupTab;
// 同步与冲突面板单独成文件：一张卡同时回答「这轮同步了什么、哪张表有冲突」。
var SyncPanelMod = require("../pages/account/sync-panel.cjs")(react, jsx);

return { BackupTab: BackupTab, ConflictRow: SyncPanelMod.ConflictRow, deltaCell: SyncPanelMod.deltaCell, deltaTotals: SyncPanelMod.deltaTotals, deltaText: SyncPanelMod.deltaText };
};
