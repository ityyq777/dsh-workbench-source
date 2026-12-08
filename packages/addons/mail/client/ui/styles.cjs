"use strict";
/** 基础样式 + 邮件列表/阅读面板/账户卡片专属规则。 */
// 布尔开关的统一外观来自共享控件。
var SW = require("../../../lib/switch.cjs");
// 数字输入框的外观同样来自共享控件。
var NF = require("../../../lib/number-field.cjs");
module.exports = require("../../../lib/client-base-styles.cjs")("wbml").concat(require("../../../lib/vault-lock.cjs").create({ prefix: "wbml" }).styles()).concat([
  // 各形态壳的外层容器：只负责撑满与纵向排布，结构差异由子类名决定。
  ".wbml-shell{display:flex;flex-direction:column;flex:1;min-height:0}",
  ".wbml-page{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;height:100%;box-sizing:border-box}",
  ".wbml-input{border:1px solid var(--wb-border);border-radius:7px;padding:6px 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:120px}",
  ".wbml-addr{display:flex;align-items:stretch;min-width:0}",
  ".wbml-addr .wbml-input{border-top-right-radius:0;border-bottom-right-radius:0;min-width:0;flex:1}",
  ".wbml-addr-at{display:flex;align-items:center;padding:0 4px;color:var(--wb-muted);border:1px solid var(--wb-border);border-left:0;border-right:0;background:var(--wb-surface)}",
  ".wbml-addr-dom{border-top-left-radius:0;border-bottom-left-radius:0;border-left:0;min-width:96px}",
  ".wbml-addr>span.wbml-addr-dom{display:flex;align-items:center;padding:0 8px;border:1px solid var(--wb-border);border-top-right-radius:7px;border-bottom-right-radius:7px;background:var(--wb-surface);color:var(--wb-muted)}",
  ".wbml-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}",
  ".wbml-btn:disabled{opacity:1;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:var(--wb-muted);border:1px solid var(--wb-border);cursor:not-allowed}",
  /* 列表与详情的两栏基线：左栏宽度随可用宽度收缩，但不小于 232px。
     三栏、详情顶替主列、屏式切换都是各形态壳自己的结构，规则写在下面的 .wbml-shell-* 段里。 */
  ".wbml-page.is-split{height:100%;overflow:hidden;min-height:0}",
  ".wbml-layout{display:grid;grid-template-columns:clamp(232px,22%,300px) minmax(0,1fr);gap:12px;flex:1;min-height:0;align-items:stretch}",
  ".wbml-rail{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto}",
  ".wbml-rail-card{display:flex;flex-direction:column;gap:10px}",
  ".wbml-rail-title{font-size:12px;font-weight:600;color:var(--wb-muted)}",
  ".wbml-rail-stats{display:flex;gap:16px;font-size:12px;color:var(--wb-muted)}",
  ".wbml-rail-stats b{font-size:15px;font-weight:650;color:inherit;margin-right:2px}",
  ".wbml-rail-tip{font-size:12px;line-height:1.6;color:var(--wb-muted);padding:0 2px}",
  ".wbml-pane{display:flex;flex-direction:column;min-width:0;min-height:0;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);overflow:hidden}",
  // 列表头：标题/计数一行，刷新与批量操作靠右同一行。
  ".wbml-pane-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 10px;padding:10px 12px;border-bottom:1px solid var(--wb-border);background:var(--wb-surface)}",
  ".wbml-pane-title{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}",
  ".wbml-pane-tools{display:flex;align-items:center;justify-content:flex-end;gap:6px;margin-left:auto;flex-wrap:wrap}",
  ".wbml-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
  ".wbml-pane-head strong{font-size:13px}",
  ".wbml-state-box{display:flex;flex-direction:column;min-height:0;overflow:auto}",
  ".wbml-state{padding:32px 16px;text-align:center;font-size:13px;color:var(--wb-muted)}",
  ".wbml-state-error{color:var(--wb-danger)}",
  ".wbml-list{display:flex;flex-direction:column;overflow:auto;min-height:0}",
  /* 行只有一份定义：两行（状态点/发件人/时间 + 正文行），附件列由 .wbml-rows-wide 打开。
     以前这里被第二条规则覆盖成四列，宽档再靠 @container 改五列——现在改成按形态壳切类。 */
  ".wbml-list-row{--wbml-date-width:8rem;position:relative;flex:none;display:grid;grid-template-columns:18px minmax(0,1fr) auto;grid-template-areas:\"st who time\" \"st line line\";gap:1px 10px;padding:8px 12px;align-items:center;border:0;border-bottom:1px solid var(--wb-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:56px;box-sizing:border-box}",
  ".wbml-list-row:hover{background:var(--wb-surface)}",
  ".wbml-list-row.on{background:color-mix(in srgb,var(--wb-accent) 12%,transparent)}",
  ".wbml-st{grid-area:st;justify-self:center;align-self:center;display:inline-flex;color:var(--wb-accent)}",
  ".wbml-st svg{display:block}",
  ".wbml-list-row.unread .wbml-sender,.wbml-list-row.unread .wbml-subject{font-weight:650;color:inherit}",
  ".wbml-list-row.read .wbml-st{color:var(--wb-muted);opacity:.7}",
  ".wbml-list-row.read .wbml-sender,.wbml-list-row.read .wbml-subject{font-weight:400;color:color-mix(in srgb,currentColor 72%,transparent)}",
  ".wbml-who{grid-area:who;display:flex;align-items:center;gap:5px;min-width:0;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbml-sender,.wbml-source{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}",
  ".wbml-source{max-width:45%;font-size:11px;font-weight:400;color:var(--wb-muted)}",
  ".wbml-line{grid-area:line;display:flex;align-items:baseline;gap:8px;min-width:0}",
  ".wbml-subject{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto;min-width:0}",
  ".wbml-snippet{font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 0;min-width:0}",
  ".wbml-attachment{grid-area:attachment;justify-self:center;display:inline-flex;color:var(--wb-muted)}",
  ".wbml-attachment svg{flex:none}",
  ".wbml-attachment-name{display:none;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbml-time{grid-area:time;text-align:right;font-variant-numeric:tabular-nums;font-weight:400;font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wbml-listpane{min-height:0}",
  ".wbml-date-group{flex:none;margin:0;padding:6px 12px;font-size:11px;font-weight:650;color:var(--wb-muted);background:var(--wb-card);border-bottom:1px solid var(--wb-line)}",
  /* 宽档行：一行放下发件人、主题、附件与日期；这是宽档壳自己的类，不再用容器查询改列数。 */
  ".wbml-rows-wide .wbml-list-row{grid-template-columns:18px clamp(132px,20%,240px) minmax(0,1fr) clamp(72px,16%,180px) var(--wbml-date-width);grid-template-areas:'st who line attachment time';min-height:42px}",
  ".wbml-rows-wide .wbml-attachment{justify-self:start;max-width:100%;min-width:0;align-items:center;gap:4px}",
  ".wbml-rows-wide .wbml-attachment-name{display:block;font-size:11px}",
  ".wbml-detailpane{min-height:0}",
  ".wbml-detail-head{display:flex;flex-direction:column;align-items:flex-start;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--wb-border);background:var(--wb-surface)}",
  ".wbml-reader-nav{display:flex;gap:6px;flex-wrap:wrap}",
  ".wbml-detail-meta{display:flex;flex-wrap:wrap;gap:14px;padding:8px 12px;border-bottom:1px solid var(--wb-line);font-size:12px;color:var(--wb-muted);overflow-wrap:anywhere}",
  ".wbml-detail-title{display:flex;flex-direction:column;gap:4px;min-width:0}",
  ".wbml-detail-title strong{font-size:14px;line-height:1.45;overflow-wrap:anywhere}",
  ".wbml-muted{font-size:12px;color:var(--wb-muted);overflow-wrap:anywhere}",
  ".wbml-body{flex:1;overflow:auto;min-height:0;white-space:pre-wrap;font:inherit;font-size:13px;line-height:1.7;margin:0;padding:12px}",
  /* 正文按需下载：加载/失败/附件与重拉入口 */
  ".wbml-detail-body{flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden}",
  ".wbml-body-wrap{flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;overflow:auto;padding:12px}",
  ".wbml-body-wrap .wbml-body{flex:0 1 auto;overflow:visible;padding:0}",
  ".wbml-body-fail{display:flex;flex-direction:column;gap:8px;padding:8px 0}",
  ".wbml-body-fail-text{margin:0;font-size:13px;line-height:1.6;color:var(--wb-danger)}",
  ".wbml-body-note{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted)}",
  ".wbml-attach{display:flex;flex-direction:column;gap:4px;border:1px dashed var(--wb-border);border-radius:8px;padding:8px 10px}",
  ".wbml-attach-title{font-size:12px;color:var(--wb-muted)}",
  ".wbml-attach-list{display:flex;flex-wrap:wrap;gap:6px}",
  ".wbml-attach-item{font-size:12px;line-height:1.5;padding:2px 8px;border-radius:999px;background:var(--wb-surface);border:1px solid var(--wb-border);color:inherit;overflow-wrap:anywhere}",
  ".wbml-icon-btn{border:0;background:transparent;color:var(--wb-muted);font-size:16px;cursor:pointer;padding:2px 6px}",
  /* 插槽贡献：渲染在任务详情里，不能假设外层有 .wbml-tools 的间距 */
  ".wbml-slot-back{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}",
  ".wbml-sync-status{margin:0 0 12px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:var(--wb-muted);font-size:12px}",
  ".wbml-paging,.wbml-tools,.wbml-search{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wbml-paging,.wbml-tools{padding:8px 12px;color:var(--wb-muted);border-top:1px solid var(--wb-line)}",
  ".wbml-search .wbml-field{flex:1;min-width:0}.wbml-input{max-width:100%;box-sizing:border-box}",
  ".wbml-detail-content{min-height:0;overflow:auto}.wbml-tools>.wbml-input{flex:1;min-width:100px}",
  ".wbml-rail input[type=checkbox]{accent-color:var(--wb-accent)}",
  ".wbml-page.is-split :is(button,input,select):focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
  ".wbml-list-row:hover:not(.on){background:color-mix(in srgb,var(--wb-accent) 7%,var(--wb-surface))}",
  ".wbml-bulk{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 12px;color:inherit;background:var(--wb-card);border-bottom:1px solid var(--wb-line);font-size:12px}",
  ".wbml-bulk-report{flex-basis:100%;display:flex;align-items:center;flex-wrap:wrap;gap:8px;overflow-wrap:anywhere}.wbml-bulk-report details{max-width:100%;max-height:8rem;overflow:auto}",
  ".wbml-bulk-row{display:grid;flex:none;grid-template-columns:30px minmax(0,1fr);align-items:stretch}.wbml-bulk-row>input{justify-self:center;align-self:center;accent-color:var(--wb-accent)}",
  ".wbml-bulk-row:has(>input:checked){background:color-mix(in srgb,var(--wb-accent) 9%,var(--wb-card))}",
  /* 服务商选择器 */
  ".wbml-chips{display:flex;flex-wrap:wrap;gap:6px}",
  ".wbml-chip{border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer}",
  ".wbml-chip:hover{border-color:var(--wb-accent)}",
  ".wbml-chip:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbml-chip.on{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-on-accent)}",
  /* 账户表单 */
  ".wbml-acct-form{display:flex;flex-direction:column;gap:10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
  ".wbml-acct-head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
  ".wbml-acct-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
  ".wbml-acct-foot{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}",
  ".wbml-hint-line{margin:0;font-size:11px;line-height:1.6;color:var(--wb-muted)}",
  /* 保险箱门禁 */
  ".wbml-gate-wrap{display:flex;flex-direction:column;gap:8px}",
  ".wbml-gate{border:1px solid var(--wb-warn);border-radius:9px;padding:10px;display:flex;flex-direction:column;gap:8px;background:color-mix(in srgb, var(--wb-warn) 8%, transparent)}",
  ".wbml-gate-title{font-size:13px;font-weight:650}",
  ".wbml-gate-text{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted)}",
  ".wbml-gate-row{max-width:320px}",
  ".wbml-gate > .wbml-btn{align-self:flex-start;padding:0 14px}",
  /* 账户卡片：卡片本身就是竖排块（窄屏不再单独改方向），按钮行允许换行。 */
  ".wbml-cards{display:flex;flex-direction:column;gap:8px}",
  ".wbml-cards .wbml-card{display:flex;flex-direction:column;align-items:stretch;gap:8px}",
  ".wbml-card-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
  ".wbml-card-title{font-size:13px;font-weight:650}",
  ".wbml-card-sub{font-size:12px}",
  ".wbml-card-meta{font-size:11px;color:var(--wb-muted)}",
  ".wbml-card-actions{display:flex;gap:6px;flex-wrap:wrap}",
  ".wbml-card-actions .wbml-btn{flex:1 1 auto;justify-content:center}",
  ".wbml-card-result{display:flex;align-items:center;gap:6px;flex:1 0 100%;font-size:12px;line-height:1.6}",
  ".wbml-acct-form > .wbml-btn{align-self:flex-start}",
  /* 基础 pill / danger 按钮用固定浅色，深色主题下自己按主题 token 重算一次 */
  ".wbml-card-result .wbml-pill.ok{background:color-mix(in srgb,var(--wb-ok) 16%,transparent);color:var(--wb-ok)}",
  ".wbml-card-result .wbml-pill.error{background:color-mix(in srgb,var(--wb-danger) 16%,transparent);color:var(--wb-danger)}",
  ".wbml-card-actions .wbml-btn.danger{color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 45%,transparent)}",
  /* 凭据选择器：触发器 + 下拉面板（面板里的列表复用共享 .wbck* 样式） */
  ".wbml-picker{position:relative;display:flex;flex-direction:column;gap:6px}",
  ".wbml-picker-trigger{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:7px 10px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;cursor:pointer;text-align:left}",
  ".wbml-picker-trigger:hover:enabled{border-color:var(--wb-accent)}",
  ".wbml-picker-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbml-picker-trigger.is-set{font-weight:560}",
  ".wbml-picker-trigger.is-missing{border-color:var(--wb-warn)}",
  ".wbml-picker-trigger:disabled{opacity:.6;cursor:not-allowed}",
  ".wbml-picker-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbml-picker-caret{flex:none;font-size:11px;color:var(--wb-muted)}",
  ".wbml-picker-panel{margin-top:2px;padding:8px;max-height:320px;overflow:auto;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
  ".wbml-picker-foot{font-size:11px;color:var(--wb-muted);text-align:right;padding:4px 2px 0}",
  ".wbml-picker-empty{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--wb-muted);padding:6px 2px 0}",
  ".wbml-picker-warn{margin:0;font-size:12px;color:var(--wb-warn)}",
  ".wbml-picker-note{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted);border:1px dashed var(--wb-border);border-radius:8px;padding:8px 10px}",
  /* ---------- 形态壳：一个尺寸段一个壳，结构只在壳自己的类名里表达 ---------- */
  // 宽档三栏：左栏 + 列表 + 详情。展开阅读时详情独占第二列，列表让位。
  ".wbml-shell-wide .wbml-layout.has-detail{grid-template-columns:clamp(232px,22%,300px) minmax(0,1fr) clamp(320px,34%,520px)}",
  ".wbml-shell-wide .wbml-layout.is-expanded{grid-template-columns:minmax(180px,232px) minmax(0,1fr)}",
  ".wbml-shell-wide .wbml-layout.is-expanded>.wbml-listpane{display:none}",
  // 中档：左栏 + 主列。主列一次只放列表或详情，详情整列接管并自己滚。
  ".wbml-shell-mid .wbml-layout-mid{grid-template-columns:clamp(200px,26%,300px) minmax(0,1fr)}",
  ".wbml-shell-mid .wbml-detail-solo{display:flex;flex-direction:column;min-height:0;overflow:hidden}",
  ".wbml-shell-mid .wbml-detail-solo .wbml-detail-content{flex:1;min-height:0}",
  ".wbml-shell-mid .wbml-read-bar{position:sticky;top:0;z-index:1;background:var(--wb-surface)}",
  // 屏式壳（紧凑/窄档）：正文自己滚，详情不再套第二层滚动容器。
  ".wbml-shell-compact .wbml-read-scroll,.wbml-shell-narrow .wbml-read-scroll{overflow:visible}",
  ".wbml-shell-compact .wbml-detailpane,.wbml-shell-narrow .wbml-detailpane{max-height:none}",
  // 窄档顶栏把安全边距收到 8px、图标用工具条尺寸：都是像素差异，跟着壳走而不是跟视口走。
  ".wbml-shell-narrow .wbmlc-bar{padding:8px}",
  ".wbml-shell-narrow .wbmlc-folder{padding:0 6px;font-size:13px}",
  ".wbml-shell-narrow .wbmlc-icon{width:var(--wb-btn-toolbar,32px);height:var(--wb-btn-toolbar,32px)}",
  // 窄档附件：文件名与按钮各占一行，长文件名不再撑出横向滚动。
  ".wbml-shell-narrow .wbml-attach-list{flex-direction:column;align-items:stretch}",
  ".wbml-shell-narrow .wbml-attach-list .wbml-row{display:flex;flex-direction:column;align-items:stretch;gap:6px}",
  ".wbml-shell-narrow .wbml-attach-list .wbml-btn{flex:1 1 100%;justify-content:center}",
  // 抽屉里的筛选表单是一列：抽屉本身已经是窄列，两列并排只会把输入框压成半截。
  ".wbmlc-sheet .wbml-search{display:grid;grid-template-columns:1fr;gap:8px;align-items:end}",
  ".wbmlc-sheet .wbml-search .wbml-field{min-width:0}",
  ".wbmlc-sheet .wbml-search .wbml-input{width:100%}",
  ".wbmlc-sheet .wbml-search>.wbml-btn{width:100%;justify-content:center}",
  // 写信壳：宽档两列（编辑器 + 投递记录），其余档单列堆叠。
  ".wbml-compose-layout{display:grid;grid-template-columns:minmax(0,1fr) clamp(240px,26%,320px);gap:12px;align-items:start}",
  ".wbml-compose-side,.wbml-compose-main{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbml-compose-stack{display:flex;flex-direction:column;gap:12px;min-width:0}",
  ".wbmlc-compose .wbmlc-body{display:flex;flex-direction:column;gap:10px;padding:12px}",
  ".wbmlc-foot-actions{flex:1 1 100%;justify-content:flex-end;margin-top:0}",
  ".wbmlc-foot-actions .wbml-btn{flex:0 1 auto;min-width:84px}",
  // 窄档（屏 + 面板栈）：一屏只放一件事，列表与详情靠返回键切换。
  ".wbmlc-screen{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
  // 顶栏永远一行：左侧一个入口（当前文件夹名），右侧两个图标。不折行、不横滑，
  // 放不下的筛选与批量动作一律进面板抽屉，主平面不靠缩小字号硬挤。
  ".wbmlc-bar{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);flex:none;flex-wrap:nowrap;background:var(--wb-surface)}",
  ".wbmlc-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}",
  // 文件夹入口长得像标题而不是 chip：它是本屏的主入口，右侧只挂图标按钮。
  ".wbmlc-folder{flex:1;min-width:0;display:inline-flex;align-items:center;gap:6px;min-height:var(--wb-btn-toolbar,32px);padding:0 8px;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--wb-text);font:inherit;font-size:14px;font-weight:600;cursor:pointer;text-align:left}",
  ".wbmlc-folder:hover,.wbmlc-folder:focus-visible{background:var(--wb-surface);border-color:var(--wb-line);outline:0}",
  ".wbmlc-folder .wb-icon-label-text{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbmlc-icon{flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--wb-btn-icon,32px);height:var(--wb-btn-icon,32px);border:0;border-radius:8px;background:transparent;color:var(--wb-text);cursor:pointer}",
  ".wbmlc-icon:hover,.wbmlc-icon:focus-visible{background:var(--wb-surface)}",
  ".wbmlc-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}",
  ".wbmlc-sheet{padding:10px 12px calc(12px + var(--wb-safe-bottom,0px))}",
  // 左栏在 sheet 里不再占固定宽度，也不再自带边框。
  ".wbmlc-sheet .wbml-rail{display:block;width:auto;flex:none;border:0;padding:0;background:transparent}",
  // 「⋯」抽屉：单列铺满，批量动作与确认/失败报告都在这里，不占主平面。
  ".wbmlc-menu{display:flex;flex-direction:column;gap:10px}",
  ".wbmlc-menu-list{display:flex;flex-direction:column;gap:8px}",
  ".wbmlc-menu .wbml-btn{width:100%;justify-content:flex-start}",
  ".wbmlc-menu-block>.wbml-bulk{border:0;padding:0;background:transparent}",
  // 窄档列表行：一行一封，只有发件人、主题、时间与状态图标；标签、附件、摘要不进行内。
  ".wbml-list-row.wbml-row-slim{display:flex;grid-template-columns:none;grid-template-areas:none;gap:8px;align-items:center;min-height:44px;padding:8px 12px}",
  ".wbml-row-slim .wbml-st{flex:none;justify-self:auto}",
  ".wbml-row-slim .wbml-who{flex:0 1 34%;max-width:34%;min-width:0;font-size:13px}",
  ".wbml-row-slim .wbml-subject{flex:1 1 auto;min-width:0;font-size:13px}",
  ".wbml-row-slim .wbml-time{flex:none}",
  // 屏底动作条：分页与上一封/下一封挂在这里（批量确认已移进 ⋯ 抽屉）；安全区留白只加一次。
  ".wbmlc-foot{flex:none;display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:8px 12px calc(8px + var(--wb-safe-bottom,0px));border-top:1px solid var(--wb-line);background:var(--wb-card)}",
  ".wbmlc-foot .wbml-paging{border-top:0;padding:0;flex:1 1 100%}",
  ".wbmlc-foot .wbml-btn{flex:1 1 84px;justify-content:center}",
  ".wbmlc-foot .wbml-bulk{flex:1 1 100%;border:0;padding:0;background:transparent}",
  // 整屏写信面板：卡片壳在整屏里多余（面板自己就是一张纸），字段拉满高度。
  ".wbml-compose.is-panel{border:0;background:transparent;padding:0;border-radius:0;gap:10px}",
  ".wbml-compose.is-panel .wbml-compose-body{flex:1 1 auto;min-height:8rem}",
  // 收件人/抄送最多铺三行，再多就在框内滚，别把正文挤出屏幕。
  ".wbml-compose-to,.wbml-compose-cc{max-height:7.5rem;overflow:auto}",
  // 屏内只保留 .wbmlc-body 这一层滚动：列表、状态框、pane 都不再自己滚，
  // 否则手机上会出现两层滚动条，滚到尽头还要再滚外层才能翻页。
  ".wbmlc-screen .wbml-state-box{overflow:visible}",
  ".wbmlc-screen .wbml-list{overflow:visible}",
  ".wbmlc-screen .wbml-listpane{max-height:none;border:0;border-radius:0;background:transparent}",
  ".wbmlc-screen .wbml-pane-head{position:static}",
  // 详情屏：正文自己滚（.wbml-read-scroll），屏体不再套第二层滚动容器。
  ".wbmlc-screen.is-detail .wbmlc-body{overflow:hidden;display:flex}",
  ".wbmlc-screen.is-detail .wbml-state-box{flex:1;min-height:0;overflow:hidden}",
  ".wbml-detailpane.is-compact{border:0;border-radius:0;padding:0;height:100%;min-height:0;overflow:hidden;display:flex;flex-direction:column}",
  ".wbml-detailpane.is-compact .wbml-read-scroll{flex:1;min-height:0;overflow:auto}",
  ".wbml-detailpane.is-compact .wbml-read-header{padding:12px}",
  ".wbml-detailpane.is-compact .wbml-tools{position:sticky;top:0;z-index:1;background:var(--wb-card);padding-top:6px;padding-bottom:8px}",
  // 详情动作条横滑：一行放不下时左右滑，不折行把正文挤走；末位的插槽按钮同样在行内。
  ".wbmlc-screen .wbml-tools{flex-wrap:nowrap;overflow-x:auto;overscroll-behavior-x:contain}",
  ".wbmlc-screen .wbml-tools>*{flex:none}",
  // 锁定卡是保险箱共享组件生成的，窄档只把外边距收一收，不改它的其它形状。
  ":where([data-wb-lt760]) .wbml-lock-card{margin:12px auto;padding:20px 16px;max-width:100%}",
]).concat(SW.styles).concat(NF.styles).concat(require("../../../lib/icon-label.cjs").styles).concat(require("../../../lib/disclosure-styles.cjs"))
  .concat(require("../../../lib/panel-host.cjs").styles).join("\n");
