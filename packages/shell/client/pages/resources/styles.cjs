"use strict";
/**
 * 资源页样式：只补文件管理器自身的几何（行、磁贴、面包屑、右键菜单、浮层、预览），
 * 页签、按钮、输入框、卡片、空态与提示一律复用宿主全局类（.wb-tabs/.wb-btn/.wb-input/
 * .wb-card/.wb-msg/.wb-badge…），不再自建一套平行控件；颜色只取 --wb-* 与主题 token。
 */
var SW = require("../../../../addons/lib/switch.cjs");
var NF = require("../../../../addons/lib/number-field.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");

var CSS = [
  // 页面骨架：宿主已给出 .wb-inner.wb-view 这一层，页面只负责纵向排布与滚动槽。
  // .wb-root 负责底色与 --wb-* token；页面只改内边距与滚动槽（列表/网格自己滚，整页不滚）。
  ".wbrs-page{display:flex;flex-direction:column;gap:12px;height:100%;min-height:0;padding:16px 20px;overflow:hidden;box-sizing:border-box}",
  "@media (max-width:760px){.wbrs-page{padding:12px}}",
  ".wbrs-main{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0}",

  // 工具栏与面包屑
  ".wbrs-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
  ".wbrs-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:30px;height:30px;padding:0;border:1px solid var(--wb-line);border-radius:8px;background:transparent;color:inherit;cursor:pointer;opacity:.85}",
  ".wbrs-icon-btn:hover{opacity:1;background:color-mix(in oklab,currentColor 6%,transparent)}",
  ".wbrs-icon-btn:disabled{opacity:.35;cursor:default;background:transparent}",
  ".wbrs-crumbs{display:flex;align-items:center;gap:1px;min-width:0;overflow-x:auto;scrollbar-width:none;font-size:12.5px}",
  ".wbrs-crumb{border:0;background:transparent;color:inherit;padding:4px 6px;border-radius:6px;cursor:pointer;font:inherit;font-size:12.5px;opacity:.72;white-space:nowrap}",
  ".wbrs-crumb:hover{background:color-mix(in oklab,currentColor 7%,transparent);opacity:1}",
  ".wbrs-crumb.is-cur{opacity:1;font-weight:600;cursor:default;background:transparent}",
  ".wbrs-sep{opacity:.35;padding:0 1px}",
  ".wbrs-search{flex:1 1 200px;min-width:130px;max-width:340px}",
  ".wbrs-seg{display:inline-flex;border:1px solid var(--wb-line);border-radius:8px;overflow:hidden}",
  ".wbrs-seg button{display:inline-flex;align-items:center;gap:4px;border:0;background:transparent;color:inherit;padding:6px 9px;font-size:12px;cursor:pointer;opacity:.62}",
  ".wbrs-seg button:hover{opacity:.85}",
  ".wbrs-seg button.on{opacity:1;background:color-mix(in oklab,var(--wb-accent,#11a89b) 14%,transparent)}",
  ".wbrs-grow{flex:1 1 auto}",

  // 列表视图：表头吸顶、行 hover/选中、窄档收列
  ".wbrs-list{flex:1;min-height:0;overflow:auto;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-surface)}",
  ".wbrs-row-head,.wbrs-row{display:grid;grid-template-columns:minmax(0,1fr) 88px 92px 148px;align-items:center;gap:10px;padding:7px 12px;font-size:13px}",
  ".wbrs-row-head{position:sticky;top:0;z-index:1;font-size:11.5px;font-weight:600;opacity:.62;background:var(--wb-card,var(--wb-surface));border-bottom:1px solid var(--wb-line)}",
  ".wbrs-sort{border:0;background:transparent;color:inherit;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer;text-align:left;padding:0;opacity:.8}",
  ".wbrs-sort:hover{opacity:1}",
  ".wbrs-sort.sorted{opacity:1;text-decoration:underline;text-underline-offset:3px}",
  ".wbrs-row{border-bottom:1px solid var(--wb-line);cursor:default;user-select:none}",
  ".wbrs-row:last-child{border-bottom:0}",
  ".wbrs-row:hover{background:color-mix(in oklab,currentColor 5%,transparent)}",
  ".wbrs-row.sel{background:color-mix(in oklab,var(--wb-accent,#11a89b) 13%,transparent)}",
  ".wbrs-row:focus-visible{outline:2px solid var(--wb-accent,#11a89b);outline-offset:-2px}",
  ".wbrs-name{display:flex;align-items:center;gap:8px;min-width:0}",
  ".wbrs-ico{display:inline-flex;flex:none;opacity:.7}",
  ".wbrs-ico.dir{opacity:.92}",
  ".wbrs-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-sub{font-size:11px;opacity:.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-dim{font-size:12px;opacity:.62;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",

  // 网格视图
  ".wbrs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(132px,1fr));gap:8px;padding:12px;align-content:start;flex:1;min-height:0;overflow:auto}",
  ".wbrs-tile{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 10px;border:1px solid transparent;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:default;text-align:center;min-width:0}",
  ".wbrs-tile:hover{background:color-mix(in oklab,currentColor 5%,transparent)}",
  ".wbrs-tile.sel{background:color-mix(in oklab,var(--wb-accent,#11a89b) 13%,transparent);border-color:color-mix(in oklab,var(--wb-accent,#11a89b) 55%,transparent)}",
  ".wbrs-tile-name{font-size:12.5px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-tile-meta{font-size:11px;opacity:.55}",

  // 空态与底部状态条
  ".wbrs-empty{display:flex;flex-direction:column;align-items:center;gap:8px;padding:56px 16px;text-align:center;flex:1;justify-content:center;min-height:0}",
  ".wbrs-empty strong{font-size:15px;font-weight:600}",
  ".wbrs-empty p{margin:0;font-size:12.5px;opacity:.6;max-width:46ch;line-height:1.6}",
  ".wbrs-status{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;opacity:.72;padding:0 2px}",
  // 选择模式：工具栏开关、行/磁贴复选框、底部批量条
  ".wbrs-sel-toggle{display:inline-flex;align-items:center;gap:5px}",
  ".wbrs-check{flex:none;width:15px;height:15px;margin:0;accent-color:var(--wb-accent,#11a89b);cursor:pointer}",
  ".wbrs-tile .wbrs-check{position:absolute;top:8px;left:8px}",
  ".wbrs-selbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card,var(--wb-surface));font-size:12.5px}",

  // 「打开方式」对话框
  ".wbrs-open-list{display:flex;flex-direction:column;gap:6px}",
  ".wbrs-open-item{display:flex;align-items:center;gap:10px;width:100%;padding:9px 10px;border:1px solid var(--wb-line);border-radius:9px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
  ".wbrs-open-item:hover{background:color-mix(in oklab,currentColor 5%,transparent)}",
  ".wbrs-open-item.on{border-color:color-mix(in oklab,var(--wb-accent,#11a89b) 55%,transparent);background:color-mix(in oklab,var(--wb-accent,#11a89b) 10%,transparent)}",
  ".wbrs-open-item:disabled{opacity:.55;cursor:default}",
  ".wbrs-open-radio{flex:none;box-sizing:border-box;width:14px;height:14px;border-radius:50%;border:1px solid var(--wb-line);display:inline-flex;align-items:center;justify-content:center}",
  ".wbrs-open-item.on .wbrs-open-radio{border-color:var(--wb-accent,#11a89b)}",
  ".wbrs-open-item.on .wbrs-open-radio::after{content:'';width:8px;height:8px;border-radius:50%;background:var(--wb-accent,#11a89b)}",
  ".wbrs-open-text{display:flex;flex-direction:column;gap:2px;flex:1;min-width:0}",
  ".wbrs-open-text strong{font-size:13px;font-weight:600}",
  ".wbrs-open-hint{font-size:11.5px;opacity:.58;line-height:1.5}",
  ".wbrs-check-row{display:flex;align-items:center;gap:7px;font-size:12.5px;cursor:pointer}",

  // 右键菜单
  ".wbrs-menu{position:fixed;z-index:80;min-width:180px;padding:4px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card,var(--wb-surface));box-shadow:0 12px 30px color-mix(in oklab,currentColor 16%,transparent)}",
  ".wbrs-menu-item{display:flex;width:100%;align-items:center;gap:8px;border:0;background:transparent;color:inherit;font:inherit;font-size:12.5px;padding:7px 10px;border-radius:6px;cursor:pointer;text-align:left}",
  ".wbrs-menu-item:hover{background:color-mix(in oklab,currentColor 8%,transparent)}",
  ".wbrs-menu-item.danger{color:var(--wb-danger,#e5484d)}",
  ".wbrs-menu-sep{height:1px;background:var(--wb-line);margin:4px 2px}",
  ".wbrs-menu-hint{padding:6px 10px;font-size:11.5px;opacity:.55}",

  // 浮层（共享 overlay.cjs 只给行为，外观在这里）
  // 遮罩与对话框对齐 packages/addons/lib/staged-dialog.cjs 的观感：muted 半透明 + 模糊，
  // 对话框自身再用 layer-1 底色压一层，避免主题壁纸透上来发灰。
  ".wbrs-mask{position:fixed;inset:0;z-index:90;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in oklab,var(--wb-muted,var(--wb-border,currentColor)) 58%,transparent);backdrop-filter:blur(4px);-webkit-backdrop-filter:blur(4px)}",
  "@media (max-width:640px){.wbrs-mask{padding:0}}",
  ".wbrs-dialog{width:min(92vw,440px);max-height:min(92vh,760px);display:flex;flex-direction:column;border:1px solid var(--wb-line);border-radius:12px;background-color:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-layer-2,var(--wb-card,transparent)));background-image:linear-gradient(var(--wb-card,transparent),var(--wb-card,transparent));backdrop-filter:blur(12px) saturate(1.04);-webkit-backdrop-filter:blur(12px) saturate(1.04);box-shadow:0 24px 64px color-mix(in oklab,currentColor 18%,transparent),0 2px 8px color-mix(in oklab,currentColor 8%,transparent);overflow:hidden}",
  ".wbrs-dialog.is-wide{width:min(94vw,720px)}",
  "@media (max-width:640px){.wbrs-dialog,.wbrs-dialog.is-wide{width:100vw;max-height:100%;height:100%;border-radius:0}}",
  ".wbrs-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:14px 16px 10px;border-bottom:1px solid var(--wb-line)}",
  ".wbrs-dialog-title{font-size:14px;font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-close{border:0;background:transparent;color:inherit;font-size:18px;line-height:1;padding:2px 4px;border-radius:6px;cursor:pointer;opacity:.65}",
  ".wbrs-close:hover{opacity:1;background:color-mix(in oklab,currentColor 8%,transparent)}",
  ".wbrs-dialog-body{display:flex;flex-direction:column;gap:10px;padding:14px;overflow:auto;min-height:0;font-size:13px}",
  ".wbrs-dialog-foot{display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding:10px 16px;border-top:1px solid var(--wb-line)}",
  "@media (max-width:640px){.wbrs-dialog-body{padding:12px}.wbrs-dialog-foot{padding:8px 12px}}",

  // 表单与说明
  ".wbrs-field{display:flex;flex-direction:column;gap:4px;min-width:0}",
  ".wbrs-field-label{font-size:11.5px;opacity:.68}",
  ".wbrs-field-hint{font-size:11px;opacity:.5;line-height:1.5}",
  ".wbrs-field .wb-input,.wbrs-field input.wb-input{width:100%}",
  ".wbrs-inline{display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-width:0}",
  ".wbrs-stack{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbrs-path{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--wb-line);border-radius:8px;background:color-mix(in oklab,currentColor 3%,transparent);font-size:12px}",
  ".wbrs-path code{font-size:12px;overflow-wrap:anywhere;min-width:0}",
  ".wbrs-quiet{font-size:12px;opacity:.55;line-height:1.6;margin:0}",
  ".wbrs-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px}",
  // 导入来源：系统对话框选出来的路径清单
  ".wbrs-src{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbrs-src-input{display:none}",
  ".wbrs-src-list{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none;max-height:168px;overflow:auto}",
  ".wbrs-src-item{display:flex;align-items:center;gap:8px;padding:5px 8px;border:1px solid var(--wb-line);border-radius:8px;background:color-mix(in oklab,currentColor 3%,transparent);min-width:0}",
  ".wbrs-src-kind{display:inline-flex;align-items:center;flex:none;height:18px;padding:0 7px;border:1px solid var(--wb-line);border-radius:999px;font-size:10.5px;opacity:.7}",
  ".wbrs-src-path{flex:1 1 auto;min-width:0;padding:0;border:0;background:transparent;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px}",
  ".wbrs-src-x{flex:none;padding:2px 5px;border:0;border-radius:6px;background:transparent;color:inherit;font-size:15px;line-height:1;cursor:pointer;opacity:.6}",
  ".wbrs-src-x:hover{opacity:1;background:color-mix(in oklab,currentColor 8%,transparent)}",
  ".wbrs-src-x:disabled{opacity:.25;cursor:default;background:transparent}",
  // 回收站页签：批次列表自己滚，页头给出批次/项数/占用汇总
  ".wbrs-trash-page{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0}",
  ".wbrs-trash-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;opacity:.72;padding:0 2px}",
  ".wbrs-trash-list{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;overflow:auto}",
  ".wbrs-trash{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:9px;flex-wrap:wrap;background:var(--wb-surface)}",
  ".wbrs-trash-main{display:flex;flex-direction:column;gap:2px;flex:1 1 200px;min-width:0}",
  ".wbrs-trash-main strong{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-trash-main span{font-size:11.5px;opacity:.55}",
  // 默认打开方式页签：按后缀列出本机记住的系统应用
  ".wbrs-prefs-page{display:flex;flex-direction:column;gap:10px;flex:1;min-height:0}",
  ".wbrs-prefs-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12.5px;opacity:.72;padding:0 2px}",
  ".wbrs-prefs-list{display:flex;flex-direction:column;flex:1;min-height:0;overflow:auto;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-surface)}",
  ".wbrs-pref-row{display:flex;align-items:center;gap:12px;flex-wrap:wrap;padding:10px 12px;border-bottom:1px solid var(--wb-line)}",
  ".wbrs-pref-row:last-child{border-bottom:0}",
  ".wbrs-pref-ext{flex:none;min-width:84px;font-size:13px;font-weight:600}",
  ".wbrs-pref-main{display:flex;flex-direction:column;gap:2px;flex:1 1 180px;min-width:0}",
  ".wbrs-pref-main strong{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-pref-main span{font-size:11.5px;opacity:.55;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-badge{display:inline-flex;align-items:center;padding:1px 7px;border:1px solid var(--wb-line);border-radius:999px;font-size:10.5px;opacity:.75}",
  ".wbrs-badge.ok{color:var(--wb-ok,#2f9e6e);border-color:color-mix(in oklab,var(--wb-ok,#2f9e6e) 42%,transparent)}",
  ".wbrs-badge.warn{color:var(--wb-warn,#b7791f);border-color:color-mix(in oklab,var(--wb-warn,#b7791f) 42%,transparent)}",
  ".wbrs-badge.bad{color:var(--wb-danger,#e5484d);border-color:color-mix(in oklab,var(--wb-danger,#e5484d) 42%,transparent)}",

  // 同步页
  ".wbrs-sync{display:flex;flex-direction:column;gap:12px;height:100%;min-height:0}",
  ".wbrs-kpis{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:8px}",
  ".wbrs-kpi{display:flex;flex-direction:column;gap:2px;padding:10px 12px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);min-width:0}",
  ".wbrs-kpi span{font-size:11px;opacity:.6}",
  ".wbrs-kpi b{font-size:15px;font-weight:600;overflow-wrap:anywhere}",
  ".wbrs-panel{display:flex;flex-direction:column;gap:10px;padding:12px 14px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-surface);min-height:0}",
  ".wbrs-panel-head{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wbrs-panel-head h3{margin:0;font-size:13px;font-weight:600}",
  ".wbrs-table-wrap{border:1px solid var(--wb-line);border-radius:10px;overflow:auto;min-height:0}",
  ".wbrs-table{width:100%;border-collapse:collapse;font-size:12.5px}",
  ".wbrs-table th{text-align:left;font-size:11.5px;font-weight:600;opacity:.6;padding:6px 8px;border-bottom:1px solid var(--wb-line);white-space:nowrap}",
  ".wbrs-table td{padding:7px 8px;border-bottom:1px solid var(--wb-line);vertical-align:middle}",
  ".wbrs-table tr:last-child td{border-bottom:0}",
  ".wbrs-progress{position:relative;display:inline-block;width:88px;height:6px;border-radius:3px;background:color-mix(in oklab,currentColor 14%,transparent);overflow:hidden;vertical-align:middle}",
  ".wbrs-progress i{position:absolute;inset:0 auto 0 0;border-radius:3px;background:var(--wb-accent,#11a89b)}",
  ".wbrs-blank{padding:26px 14px;text-align:center;font-size:12.5px;opacity:.6;line-height:1.7}",

  // 窄档：列表只留名字与状态，工具栏压缩
  "@media (max-width:640px){.wbrs-row-head,.wbrs-row{grid-template-columns:minmax(0,1fr) 84px}.wbrs-row-head .wbrs-c-size,.wbrs-row-head .wbrs-c-time,.wbrs-row .wbrs-c-size,.wbrs-row .wbrs-c-time{display:none}.wbrs-search{flex-basis:100%;max-width:none}.wbrs-trash-head,.wbrs-prefs-head{font-size:12px}.wbrs-trash .wbrs-inline,.wbrs-pref-row .wbrs-inline{flex:1 1 100%;justify-content:flex-end}}",
].concat(SW.styles || [], NF.styles || [], DS.styles || []).join("\n");

module.exports = { CSS: CSS };
