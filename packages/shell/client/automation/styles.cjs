"use strict";
/**
 * 自动化插件版式层：只补 client-base-styles.cjs 没有的容器/卡片/模态/骨架类。
 * 颜色一律取主题 token（--wb-* / --dsw-alias-*），插件内不写字面色值。
 */
// 宿主 styles.cjs 在末尾追加本文件；共享开关/数字控件样式由宿主统一追加，这里不重复。
module.exports = require("../../../addons/lib/client-base-styles.cjs")("wba").join("\n") + "\n" + [
  // 页面分区
  ".wba-panel{border:1px solid var(--wb-border);border-radius:12px;padding:16px;background:var(--wb-surface);display:flex;flex-direction:column;gap:12px}",
  ".wba-panel-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}",
  ".wba-panel-title{font-size:14px;font-weight:650;margin:0}",
  ".wba-sub{font-size:12px;color:var(--wb-muted);margin:0;line-height:1.5}",
  ".wba-sep{height:1px;background:var(--wb-border);border:0;margin:0}",
  // 表格容器与行
  ".wba-table-wrap{overflow-x:auto;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface)}",
  ".wba-table-wrap .wba-table{border-collapse:separate;border-spacing:0}",
  ".wba-table tbody tr{transition:background 120ms ease}",
  ".wba-table tbody tr:hover{background:var(--wb-line)}",
  ".wba-table td{vertical-align:middle}",
  ".wba-table code{font-size:11px;color:var(--wb-muted)}",
  ".wba-table tr.wba-row-open{background:var(--wb-line)}",
  ".wba-detail-cell{padding:12px 14px!important;background:color-mix(in oklab,var(--wb-line) 45%,transparent)}",
  // KPI 卡片
  ".wba-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px}",
  ".wba-card{border:1px solid var(--wb-border);border-radius:10px;padding:12px;background:var(--wb-surface);display:flex;flex-direction:column;gap:6px}",
  ".wba-card-top{display:flex;align-items:center;justify-content:space-between;gap:8px;color:var(--wb-muted)}",
  ".wba-card-num{font-size:26px;font-weight:700;line-height:1.1;font-variant-numeric:tabular-nums}",
  ".wba-card-ico{display:flex;color:var(--wb-accent)}",
  ".wba-card-label{font-size:12px;font-weight:600}",
  ".wba-card-hint{font-size:11px;color:var(--wb-muted);margin:0}",
  // 键值 / chips
  ".wba-kv{display:grid;grid-template-columns:max-content 1fr;gap:6px 12px;font-size:12px;align-items:start}",
  ".wba-kv b{font-weight:600;color:var(--wb-muted);white-space:nowrap}",
  ".wba-kv span,.wba-kv code{min-width:0;overflow-wrap:anywhere}",
  ".wba-pills{display:flex;flex-wrap:wrap;gap:6px}",
  // 内置规则来源标：用强调色区分用户自定义（中性）与插件声明（accent）。
  ".wba-pill.info{color:var(--wb-accent);border-color:color-mix(in oklab,var(--wb-accent) 35%,transparent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
  ".wba-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--wb-border);border-radius:999px;padding:2px 10px;font-size:12px;background:transparent;color:inherit;cursor:pointer;font-family:inherit}",
  ".wba-chip[aria-pressed=true]{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-surface)}",
  ".wba-chip.static{cursor:default}",
  ".wba-chips{display:flex;flex-wrap:wrap;gap:6px}",
  // JSON 编辑器
  ".wba-code{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.55;width:100%;min-height:160px;resize:vertical;tab-size:2;box-sizing:border-box;padding:8px;border-radius:8px;border:1px solid var(--wb-border);background:var(--wb-line);color:inherit}",
  ".wba-code.sm{min-height:96px}",
  ".wba-code:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wba-code.err{border-color:var(--wb-danger)}",
  ".wba-code-err{font-size:11px;color:var(--wb-danger);min-height:14px}",
  ".wba-pre{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;line-height:1.55;margin:0;padding:10px;border-radius:8px;background:var(--wb-line);max-height:260px;overflow:auto;overflow-wrap:anywhere}",
  // 输入与按钮
  ".wba-input{width:100%;min-width:0;box-sizing:border-box;border:1px solid var(--wb-border);border-radius:8px;padding:6px 8px;font:inherit;font-size:12px;background:var(--wb-surface);color:inherit}",
  ".wba-input.err{border-color:var(--wb-danger)}",
  ".wba-toolbar{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-end}",
  ".wba-toolbar .wba-field{min-width:150px}",
  // 筛选条容器：基础定义（窄屏整行行为已随结构分壳移除，桌面保持换行布局）。
  ".wba-toolbar-filters{flex-wrap:wrap;row-gap:8px}",
  ".wba-actions{display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end}",
  ".wba-icon-btn{width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:7px;background:transparent;color:inherit;cursor:pointer;padding:0}",
  ".wba-icon-btn:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wba-icon-btn.danger:hover{border-color:var(--wb-danger);color:var(--wb-danger)}",
  ".wba-icon-btn:disabled{opacity:.45;cursor:default}",
  // 空态与骨架
  ".wba-empty-card{border:1px dashed var(--wb-border);border-radius:12px;padding:28px 20px;display:flex;flex-direction:column;align-items:center;gap:10px;text-align:center;background:var(--wb-surface)}",
  ".wba-empty-ico{color:var(--wb-muted);display:flex}",
  ".wba-empty-title{font-size:14px;font-weight:650;margin:0}",
  ".wba-empty-body{font-size:12px;color:var(--wb-muted);margin:0;max-width:52ch;line-height:1.55}",
  ".wba-skel{height:12px;border-radius:6px;background:var(--wb-line);animation:wba-pulse 1.2s ease-in-out infinite}",
  ".wba-skel-row{display:grid;grid-template-columns:2fr 1fr 1fr 1fr 1fr;gap:14px;padding:12px 14px;border-bottom:1px solid var(--wb-border)}",
  "@keyframes wba-pulse{50%{opacity:.45}}",
  // 模态
  ".wba-modal{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:16px;background:color-mix(in oklab,var(--wb-muted) 45%,transparent)}",
  ".wba-modal-box{width:min(760px,calc(100vw - 32px));max-height:90vh;display:flex;flex-direction:column;background:var(--wb-surface);border:1px solid var(--wb-border);border-radius:14px;overflow:hidden;box-shadow:0 24px 64px color-mix(in oklab,var(--wb-muted) 40%,transparent)}",
  ".wba-modal-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:12px 16px;border-bottom:1px solid var(--wb-border)}",
  ".wba-modal-head h3{font-size:15px;margin:0}",
  ".wba-modal-body{padding:16px;overflow:auto;display:flex;flex-direction:column;gap:16px}",
  ".wba-modal-foot{position:sticky;bottom:0;display:flex;align-items:center;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid var(--wb-border);background:var(--wb-surface)}",
  ".wba-modal-foot .wba-grow{flex:1}",
  // 三步外壳由 lib/staged-dialog.cjs 提供，它自己的正文只有 2px 内边距，
  // 步骤条与页脚完全贴到圆角边上；这里按标题栏的 16px 补齐，窄档再收窄。
  ".wba-modal-box .wbctl-steps{padding:12px 16px 0}",
  ".wba-modal-box .wbctl-dialog-body{padding:14px 16px 12px}",
  ".wba-modal-box .wbctl-dialog-foot{padding:12px 16px}",
  ".wba-modal-box .wbctl-dialog-err{margin:0 16px 12px}",
  // 编辑器分段与栅格
  ".wba-section{display:flex;flex-direction:column;gap:10px;padding-top:14px;border-top:1px solid var(--wb-border)}",
  ".wba-section:first-child{border-top:0;padding-top:0}",
  ".wba-section-title{font-size:11px;font-weight:700;letter-spacing:.06em;color:var(--wb-muted);margin:0;text-transform:uppercase}",
  ".wba-grid-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}",
  ".wba-grid-3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}",
  ".wba-span-2{grid-column:span 2}",
  ".wba-seg{display:inline-flex;gap:2px;padding:2px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-line);align-self:flex-start}",
  ".wba-seg button{border:0;background:transparent;color:inherit;border-radius:6px;padding:4px 12px;font-size:12px;font-family:inherit;cursor:pointer}",
  ".wba-seg button[aria-pressed=true]{background:var(--wb-surface);box-shadow:0 0 0 1px var(--wb-border);font-weight:600}",
  ".wba-block{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wba-inline{display:flex;gap:8px;align-items:center;flex-wrap:wrap;min-width:0}",
  ".wba-hint{font-size:12px;color:var(--wb-muted);line-height:1.4}",
  ".wba-grow{flex:1;min-width:0}",
  ".wba-svg{display:inline-block;vertical-align:middle;flex:none}",
  ".wba-w-120{width:120px;flex:none}",
  /* 共享数字输入框在触发配置里的宽度：与原来的 120px 输入框对齐。 */
  ".wba-num{flex:none}.wba-num .wbctl-num-input{width:120px}",
  ".wba-w-96{width:96px;flex:none}",
  ".wba-list{margin:0;padding-left:18px;display:flex;flex-direction:column;gap:6px;font-size:12px;line-height:1.55}",
  ".wba-clickable{cursor:pointer}",
  ".wba-check{display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer}",
  ".wba-check input{accent-color:var(--wb-accent);margin:0}",
  // 设置页：纵向堆叠的卡片与 action 多选
  ".wba-stack{display:flex;flex-direction:column;gap:12px}",
  ".wba-notice.warn{background:var(--wb-surface);color:var(--wb-warn);border:1px solid var(--wb-warn)}",
  ".wba-hist{display:flex;flex-direction:column;gap:8px;max-height:52vh;overflow:auto}",
  ".wba-hist-row{display:flex;flex-direction:column;gap:6px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface)}",
  ".wba-hist-row .wba-pre{max-height:120px}",
  ".wba-empty-inline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;padding:4px 0}",
  ".wba-picker{display:flex;flex-direction:column;gap:8px;max-height:280px;overflow:auto;border:1px solid var(--wb-border);border-radius:8px;padding:8px;background:var(--wb-surface)}",
  ".wba-picker-group{display:flex;flex-direction:column;gap:2px}",
  ".wba-picker-domain{margin:4px 0 2px;font-size:11px;letter-spacing:.04em;text-transform:uppercase;color:var(--wb-muted)}",
  ".wba-picker-row{padding:3px 4px;border-radius:6px;gap:8px;min-width:0}",
  ".wba-picker-row:hover{background:var(--wb-card)}",
  ".wba-picker-row .wba-hint{flex:1;min-width:0}",
  // 文本与焦点
  ".wba-ellipsis{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:100%}",
  ".wba-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;color:var(--wb-muted)}",
  ".wba-nowrap{white-space:nowrap}",
  ".wba-strong{font-weight:600}",
  ".wba-warn{color:var(--wb-warn)}",
  ".wba-err-text{color:var(--wb-danger);font-size:11px;margin:0}",
  ".wba-wrap :focus-visible,.wba-modal :focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  // 收尾像素细节（唯一保留的媒体查询）：只改 padding/宽度/换行，
  // 不动 grid-template-columns / display:none / flex-direction —— 结构分壳由
  // shells/{narrow,mid,wide}.cjs 负责（见 docs/specs/narrow/automation.md §9）。
  "@media (max-width:720px){.wba-modal{padding:8px}.wba-modal-box{width:calc(100vw - 16px)}.wba-toolbar .wba-field{min-width:0;flex:1 1 140px}.wba-modal-body{padding:12px}.wba-modal-foot{flex-wrap:wrap}}",
  // 宿主视图容器：全宽铺满，不复用 .wb-inner 的 1040px 收窄。
  ".wb-auto{display:flex;flex-direction:column;gap:14px;width:100%;min-width:0}",
  ".wb-auto .wba-wrap{padding:0;height:auto;overflow:visible;gap:14px}",
  // —— 窄/中档（shells/narrow.cjs 与 shells/mid.cjs，docs/specs/narrow/automation.md §6）——
  // 顶部条：标题 + 「⋯」（页签收进菜单，禁 chip 横滑条）。
  ".wba-n-top{display:flex;align-items:center;gap:8px;padding:0 0 4px}",
  ".wba-n-title{font-weight:700;font-size:15px;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // 按钮外观复位 + 四态：宿主没有全局按钮复位，裸 <button> 会带出浏览器默认灰底与系统字体，
  // 跟旁边的主题卡片不是一套观感。作用域用 :where 包起来把权重压到 0，各按钮自己的
  // .wba-* 规则永远能盖住这层兜底（否则兜底的 hover 底色会顶掉按钮自己的强调色）。
  ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button{appearance:none;-webkit-appearance:none;margin:0;border:0;background:transparent;color:inherit;font:inherit;letter-spacing:inherit;cursor:pointer;text-align:inherit}",
  ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button:hover{background:color-mix(in oklab,currentColor 7%,transparent)}",
  ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button:active{background:color-mix(in oklab,currentColor 12%,transparent)}",
  ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button:disabled,:where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button[aria-disabled=true]{opacity:.45;cursor:not-allowed}",
  // 「⋯」页签菜单按钮：44×36 触摸目标，边框与底色走主题，展开时用强调色标出当前态。
  ".wba-n-topmore{flex:none;width:44px;height:36px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--wb-border);background:var(--wb-surface);color:var(--wb-text);font-size:16px;line-height:1}",
  ".wba-n-topmore:hover{background:color-mix(in oklab,var(--wb-accent) 10%,var(--wb-surface));border-color:var(--wb-accent)}",
  ".wba-n-topmore:active{background:color-mix(in oklab,var(--wb-accent) 18%,var(--wb-surface))}",
  ".wba-n-topmore[aria-expanded=true]{border-color:var(--wb-accent);color:var(--wb-accent)}",
  // 返回钮：与「⋯」同尺寸（40×36），只用图标，不抢标题宽度。
  ".wba-n-back{flex:none;width:36px;height:36px;border-radius:8px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;background:transparent;color:var(--wb-text)}",
  ".wba-n-back:hover{background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
  ".wba-n-back:active{background:color-mix(in oklab,var(--wb-accent) 18%,transparent)}",
  // 页签条：一行四段、命中 40 高；放不下时只横滑自身，不折叠成两行也不撑宽页面。
  ".wba-n-tabs{display:flex;align-items:stretch;gap:6px;min-width:0;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;-webkit-overflow-scrolling:touch}",
  ".wba-n-tabs::-webkit-scrollbar{display:none}",
  ".wba-n-tab{flex:1 0 auto;min-width:72px;min-height:40px;display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:0 10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);color:var(--wb-muted);font-size:12px;line-height:1;white-space:nowrap}",
  ".wba-n-tab.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 12%,var(--wb-surface));font-weight:600}",
  ".wba-n-tab:hover{border-color:var(--wb-accent)}",
  ".wba-n-tabicon{display:inline-flex;flex:none}",
  ".wba-n-tabtext{overflow:hidden;text-overflow:ellipsis}",
  // 区块与空态跳转。
  ".wba-n-sec{display:flex;flex-direction:column;gap:10px}",
  ".wba-n-sech{display:flex;align-items:center;gap:6px;margin:0}",
  // 文字链接按钮（区块右上「查看全部」一类）：强调色 + 圆角 hover 底，不做成实心按钮。
  ".wba-n-linkbtn{align-self:flex-start;display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius:7px;color:var(--wb-accent);font-size:12px;line-height:1.6;text-decoration:none}",
  ".wba-n-linkbtn:hover{background:color-mix(in oklab,var(--wb-accent) 12%,transparent)}",
  ".wba-n-linkbtn:active{background:color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
  ".wba-n-center{justify-content:center;align-self:stretch;width:100%;padding:12px 0}",
  // 概览三问（一屏三问）。
  ".wba-n-qcards{display:flex;flex-direction:column;gap:8px}",
  ".wba-n-qcard{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);min-height:56px}",
  ".wba-n-qhead{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted);min-width:0}",
  ".wba-n-qvalue{font-weight:700;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  // 失败规则卡。
  ".wba-n-failcard{display:flex;flex-direction:column;gap:8px;padding:12px 14px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface)}",
  ".wba-n-failrow{display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;min-width:0;text-align:left}",
  ".wba-n-failrow:hover{background:color-mix(in oklab,var(--wb-danger) 8%,transparent)}",
  ".wba-n-failrow:active{background:color-mix(in oklab,var(--wb-danger) 14%,transparent)}",
  ".wba-n-failname{font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wba-n-failerr{font-size:11px;color:var(--wb-danger);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
  // 规则列表主平面。
  ".wba-n-page{display:flex;flex-direction:column;gap:10px}",
  ".wba-n-body{display:flex;flex-direction:column;gap:10px;padding-bottom:calc(56px + var(--wb-safe-bottom,0px))}",
  ".wba-n-group{display:flex;flex-direction:column;gap:6px}",
  ".wba-n-grouph{font-size:11px;letter-spacing:.04em;color:var(--wb-muted);margin:2px 0}",
  ".wba-n-row{display:flex;flex-direction:column;gap:4px;padding:10px 12px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);min-width:0}",
  ".wba-n-row[data-btn]{cursor:pointer}",
  // 主行：名称块占满，开关/⋯ 固定右端（开关命中区走共享 wbctl-switch）。
  ".wba-n-rowtop{display:flex;align-items:center;gap:8px;min-width:0}",
  ".wba-n-nameblk{flex:1;min-width:0;cursor:pointer}",
  ".wba-n-nameblk.locked{cursor:default}",
  ".wba-n-name{font-weight:600;font-size:14px;min-width:0;display:flex;align-items:center;gap:6px}",
  ".wba-n-nametxt{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wba-n-sub{font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wba-n-meta{display:flex;align-items:center;gap:8px;font-size:11px;color:var(--wb-muted);flex-wrap:wrap;min-width:0}",
  ".wba-n-err{color:var(--wb-danger);overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;min-width:0}",
  ".wba-n-note{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--wb-muted)}",
  ".wba-n-rowops{display:flex;align-items:center;gap:2px;flex:none}",
  ".wba-n-switch{flex:none}",
  ".wba-n-more{flex:none;width:44px;height:44px;border-radius:10px;border:1px solid var(--wb-border);background:var(--wb-surface);color:var(--wb-muted);font-size:16px;line-height:1;cursor:pointer}",
  // 说明行：下次/上次/失败原因占满整行。
  ".wba-n-rowmeta{display:flex;flex-direction:column;gap:4px;min-width:0;cursor:pointer}",
  ".wba-n-tl-link{background:none;border:none;color:var(--wb-accent);font-size:12px;cursor:pointer;padding:2px 4px}",
  // 运行记录时间线（竖排，禁表格）。
  ".wba-n-tl{display:flex;flex-direction:column;gap:6px;list-style:none;margin:0;padding:0}",
  ".wba-n-tl-item{display:flex;flex-direction:column;gap:6px;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);min-width:0;cursor:pointer;text-align:left}",
  ".wba-n-tl-top{display:flex;align-items:center;gap:8px;min-width:0}",
  ".wba-n-tl-time{font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wba-n-tl-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--wb-line)}",
  ".wba-n-tl-dot[data-s=ok]{background:var(--wb-ok)}",
  ".wba-n-tl-dot[data-s=error]{background:var(--wb-danger)}",
  ".wba-n-tl-dot[data-s=running]{background:var(--wb-warn)}",
  ".wba-n-tl-dot[data-s=skipped]{background:var(--wb-muted)}",
  ".wba-n-tl-grow{flex:1;min-width:0}",
  ".wba-n-tl-cost{font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wba-n-tl-name{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wba-n-tl-sum{font-size:11px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}",
  ".wba-n-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--wb-line)}",
  ".wba-n-dot[data-s=ok]{background:var(--wb-ok)}",
  ".wba-n-dot[data-s=error]{background:var(--wb-danger)}",
  ".wba-n-dot[data-s=running]{background:var(--wb-warn)}",
  ".wba-n-dot[data-s=skipped]{background:var(--wb-muted)}",
  ".wba-n-dot[data-s=skippedOnly]{background:var(--wb-muted)}",
  // 运行筛选条（failedOnly + 筛选面板入口）。
  ".wba-n-runbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wba-n-chipbtn{display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:999px;border:1px solid var(--wb-border);background:var(--wb-card);color:var(--wb-muted);font-size:12px;cursor:pointer}",
  ".wba-n-chipbtn.on{color:var(--wb-danger);border-color:var(--wb-danger)}",
  // 设置：折叠清单 + 整数/约束。
  ".wba-n-limit{display:flex;flex-direction:column;gap:10px}",
  ".wba-n-limit .wba-n-field{display:flex;flex-direction:column;gap:6px}",
  ".wba-n-label{font-size:12px;font-weight:600}",
  ".wba-n-hint{font-size:11px;color:var(--wb-muted);margin:0}",
  ".wba-n-cons{display:flex;flex-direction:column;gap:10px}",
  ".wba-n-cons-t{display:flex;align-items:center;gap:8px;font-size:13px}",
  ".wba-n-cons .wba-hint{margin:0}",
  // 编辑器整屏分步：顶部步骤指示 + 纵向表单 + 底部 sticky。
  ".wba-n-editor{display:flex;flex-direction:column;gap:12px;min-height:0;flex:1}",
  ".wba-ned-body{padding:0 12px}",
  ".wba-n-form{display:flex;flex-direction:column;gap:12px}",
  ".wba-n-field{display:flex;flex-direction:column;gap:6px}",
  ".wba-n-field .wba-input,.wba-n-field .wba-code,.wba-n-field textarea{width:100%}",
  ".wba-n-row-between{display:flex;align-items:center;gap:8px;justify-content:space-between;min-height:32px}",
  ".wba-n-editor .wba-sec{margin:0}",
  ".wba-n-review{display:flex;flex-direction:column;gap:0}",
  // 壳根与桌面根容器：宽度撑满可用区（不复用 .wb-wide 的 1280px 收窄），
  // 否则窄屏顶部「⋯」按钮会贴着窗口边、桌面档会左右留白。
  ".wba-n-shell{display:flex;flex-direction:column;gap:12px;width:100%;min-width:0}",
  ".wba-wide{display:flex;flex-direction:column;gap:14px;width:100%;min-width:0}",
  // 区块小标题（与 .wba-n-grouph 同一口径，只做视觉分组，不带折叠）。
  ".wba-n-sect{font-size:11px;letter-spacing:.04em;color:var(--wb-muted)}",
  // 设置里的折叠组：折叠外壳（.wb-disc）自带头部 hover/焦点，这里只补卡片边框与内边距。
  ".wba-n-disc{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);padding:10px 12px;min-width:0}",
  // 编辑器顶栏：步骤指示 + 标题一行，底部分隔线与内容区分开。
  ".wba-ned-top{display:flex;align-items:center;gap:8px;padding:0 12px 8px;border-bottom:1px solid var(--wb-line);min-width:0}",
  ".wba-ned-step{font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wba-ned-title{font-weight:600;font-size:13px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // 面板底部动作行：按钮靠左成组，.wba-grow 把右侧主按钮顶到行尾。
  ".wba-nactions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
  // 面板内可选列表（模板新建、可用与禁用动作）：整行可点，行与行之间靠边框区分。
  ".wba-nlist{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wba-nrow{display:flex;align-items:center;gap:8px;width:100%;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);min-width:0;text-align:left}",
  ".wba-nrow:hover{border-color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 6%,var(--wb-card))}",
  ".wba-nrow:active{background:color-mix(in oklab,var(--wb-accent) 12%,var(--wb-card))}",
  ".wba-nrow-ico{flex:none;display:inline-flex;color:var(--wb-muted)}",
  ".wba-nrow-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
  ".wba-nrow-title{font-weight:600;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wba-nrow-sub{font-size:11px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // AI 投递历史行：时间列不等宽撑开正文，正文允许在长 id 处换行。
  ".wba-hist-time{font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wba-hist-body{font-size:12px;min-width:0;overflow-wrap:anywhere}",
  // 中档（520–759）：页签用宿主 .wb-tabs 一行分段，列表仍是整行卡片。
  ".wba-m-shell{display:flex;flex-direction:column;gap:12px;min-width:0}",
  ".wba-m-tl{display:grid;grid-template-columns:56px 1fr;gap:8px;list-style:none;margin:0;padding:0}",
  ".wba-m-tl-item{display:grid;grid-template-columns:56px 1fr;gap:8px;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);min-width:0;cursor:pointer;text-align:left}",
  ".wba-m-tl-time{font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wba-m-tl-main{display:flex;flex-direction:column;gap:4px;min-width:0}",
  // 桌面档（≥760）沿用现有 .wba-wrap/.wba-grid 样式，无需新增。
  // 「排期」时间线：三档共用；窄档靠 flex-wrap 把徽标换到第二行，不做 JS 分支。
  ".wba-up-page{display:flex;flex-direction:column;gap:14px;min-width:0}",
  ".wba-up-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}",
  ".wba-up-headtext{display:flex;flex-direction:column;gap:4px;min-width:0}",
  ".wba-up-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wba-up-body{display:flex;flex-direction:column;gap:12px;min-width:0}",
  ".wba-up-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}",
  ".wba-up-days{display:flex;flex-direction:column;gap:14px;min-width:0}",
  ".wba-up-day{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wba-up-dayhead{font-size:12px;font-weight:650;color:var(--wb-muted);letter-spacing:.02em}",
  ".wba-up-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wba-up-row{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);min-width:0}",
  ".wba-up-time{display:flex;flex-direction:column;gap:2px;flex:none;width:56px;font-variant-numeric:tabular-nums}",
  ".wba-up-time b{font-size:15px;font-weight:650;line-height:1.2}",
  ".wba-up-time em{font-size:11px;color:var(--wb-muted);font-style:normal}",
  ".wba-up-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}",
  ".wba-up-name{font-size:13px;font-weight:600;overflow-wrap:anywhere}",
  ".wba-up-sub{font-size:11px;color:var(--wb-muted);overflow-wrap:anywhere}",
  ".wba-up-side{display:flex;align-items:center;gap:6px;flex-wrap:wrap;flex:none}",
  ".wba-up-note{margin:0}",
  // 数据页签删除后的去向说明条
].join("\n") +
  "\n" +
  // 分步弹窗外壳：遮罩/焦点环/步骤条样式由共享层提供。
  require("../../../addons/lib/staged-dialog.cjs").styles.join("\n");
