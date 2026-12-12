"use strict";
/**
 * 抽屉内容骨架：宿主内置页的详情抽屉（审计记录、视图详情、Action 权限）共用一份容器。
 *
 * 为什么要有它：抽屉是 panel-host 的 `kind:"full"` 面板，内容区 `.wbpanel-content` 只声明了
 * `overflow:auto`，以前每个页面各自往里塞 `.wbh-main` + 卡片，于是踩了三个坑——
 * ① `.wbh-card` 是 `width:100%` + padding + border，在 content-box 下比容器宽 26px，
 *    父级就出横向滚动条；② 视图抽屉直接塞 `.wbh-panel-stack`，没有内边距，内容贴住面板两侧；
 * ③ uuid、JSON、长 action 名没有换行策略，窄档只能靠横向滚动看全。
 *
 * 这里一次收口：整块 `border-box`、正文统一 12px 左右留白（与窄档页面本体一致）、
 * 长串 `overflow-wrap:anywhere` 兜底；需要常驻底条（保存反馈、主操作）时传 `footer`，
 * 正文自己滚、底条不随滚动移走。
 *
 * 用法：
 *   var DS = require("../../addons/lib/drawer-sheet.cjs");
 *   DS.Sheet(h, { className: "wbdrawer-audit", footer: h("div", { className: "wbh-hint" }, "…") }, [卡片…])
 * 样式表要把 `DS.styles` 拼进宿主样式（已由 narrow-shell-styles.cjs 统一注入一次）。
 */

var STYLES = [
  // 抽屉根：撑满面板、纵向两段（正文 + 可选底条），自身不滚动。
  ".wbdrawer{box-sizing:border-box;flex:1;min-width:0;min-height:0;width:100%;max-width:100%;display:flex;flex-direction:column;overflow:hidden;overflow-wrap:anywhere}",
  // 卡片、键值行、折叠头都在这里统一成 border-box，避免 width:100% + padding 撑破父级。
  ".wbdrawer *{box-sizing:border-box}",
  ".wbdrawer-body{flex:1;min-height:0;min-width:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column;gap:10px;padding:12px 12px calc(12px + var(--wb-safe-bottom,0px));overflow-wrap:anywhere}",
  ".wbdrawer-foot{flex:none;display:flex;flex-direction:column;gap:6px;padding:8px 12px calc(10px + var(--wb-safe-bottom,0px));border-top:1px solid var(--wb-line);background:var(--wb-card)}",
  ".wbdrawer .wbh-card,.wbdrawer .wbh-row,.wbdrawer .wbv-card{width:100%;max-width:100%}",
  // 键值行默认 nowrap + 省略号，抽屉里改成折行，长值（uuid、target）可直接读全。
  ".wbdrawer .wbh-kv-value{white-space:normal;overflow-wrap:anywhere}",
  ".wbdrawer .wbvi-mono,.wbdrawer .wbh-mono{white-space:normal;overflow-wrap:anywhere}",
  ".wbdrawer .wb-audit-pre{max-width:100%;overflow-wrap:anywhere}",
  // 视图矩阵原来有 520px 硬下限，窄档必然横滚；抽屉里改成定宽表格 + 单元格折行。
  ".wbdrawer .wbvi-matrix table{min-width:0;width:100%;table-layout:fixed}",
  ".wbdrawer .wbvi-matrix th,.wbdrawer .wbvi-matrix td{white-space:normal;overflow-wrap:anywhere}",
  // 审计抽屉：JSON 块在 390 宽下把字号收到 11.5px、内边距收到 9px，一行多放两个字符。
  ".wbdrawer-audit .wb-audit-pre{font-size:11.5px;padding:8px 9px}",
  // 视图抽屉：折叠头做成 44px 命中区，拇指在窄档也能点开变体分组。
  ".wbdrawer-view .wbfold>summary{min-height:44px;padding-top:8px;padding-bottom:8px}",
  // Action 抽屉：来源行再给一点高度，勾选时不会误触相邻一行。
  ".wbdrawer-action .wbh-origin{min-height:48px}",
].join("\n");

/**
 * 渲染抽屉内容骨架。
 * @param {Function} h React.createElement 或宿主垫片
 * @param {{className?: string, footer?: any, key?: string}} props footer 为常驻底条内容
 * @param {Array} children 正文节点
 */
function Sheet(h, props, children) {
  var p = props || {};
  var body = h("div", { className: "wbdrawer-body" }, children || []);
  if (!p.footer) {
    return h("div", { className: "wbdrawer" + (p.className ? " " + p.className : "") }, body);
  }
  return h("div", { className: "wbdrawer" + (p.className ? " " + p.className : "") }, [
    body,
    h("div", { className: "wbdrawer-foot" }, p.footer),
  ]);
}

module.exports = { styles: STYLES, STYLES: STYLES, Sheet: Sheet };
