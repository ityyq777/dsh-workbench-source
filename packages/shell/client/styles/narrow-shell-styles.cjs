"use strict";
/**
 * 宿主内置页窄档/紧凑档的补充样式。
 *
 * 为什么单独一份：styles.cjs 已接近单文件上限，而且这些类只服务新的变体壳；
 * 颜色一律走主题 token，结构差异由「哪一个壳」决定，这里不写 @media(max-width) 布局规则，
 * 也不在 [data-wb-ltN] / @container 里改列数、方向、折行或显隐。
 *
 * 共享件的样式（卡片列表、面板栈、折叠面板、贴底条）在这里统一并进去，
 * 与 styles.cjs 的既有注入点合并成一份，避免运行时再插第二个 <style>。
 */
var CL = require("../../../addons/lib/card-list.cjs");
var DS = require("../../../addons/lib/drawer-sheet.cjs");
var PS = require("../../../addons/lib/panel-host-styles.cjs");
var SF = require("../../../addons/lib/section-fold.cjs");
var SB = require("../../../addons/lib/sticky-bar.cjs");
var PG = require("./pages-styles.cjs");

var CSS = [
  // —— 页面骨架：顶栏固定一行，主平面独立滚动 ——
  ".wbh-page{padding:0;overflow:hidden}",
  ".wbh-top{flex:none;position:sticky;top:0;z-index:3;display:flex;align-items:center;gap:8px;min-height:48px;padding:8px 10px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbh-top-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:1px}",
  ".wbh-top-title{font-size:15px;font-weight:650;line-height:1.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-top-sub{font-size:11px;color:var(--wb-muted);line-height:1.3;font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-top-actions{flex:none;display:flex;align-items:center;gap:6px}",
  ".wbh-icon-btn{width:34px;height:34px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--wb-line);border-radius:9px;background:transparent;color:inherit;cursor:pointer;padding:0;flex:none}",
  ".wbh-icon-btn:hover{border-color:var(--wb-accent)}",
  ".wbh-icon-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbh-icon-btn.primary{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbh-main{flex:1;min-height:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column;gap:10px;padding:10px 10px calc(16px + var(--wb-safe-bottom,0px))}",
  // 「Action」合并页的紧凑档与窄档：顶栏一行（返回 + 标题），页签单独一行，面板各自滚动。
  // 页签不折行（沿用 .wb-tab 的 nowrap），面板隐藏用 display:none 时不卸载内容。
  ".wbh-action .wbh-action-tabs{flex:none;padding:0 10px;background:var(--wb-surface)}",
  ".wbh-action .wbh-action-tabs .wb-page-tabs{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin}",
  ".wbh-action .wbh-action-tabs .wb-tab{flex:none;white-space:nowrap}",
  ".wbh-action .wbh-action-body{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}",
  ".wbh-action .wb-action-pane{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden}",
  ".wbh-action .wb-action-pane[hidden]{display:none}",
  // 首页窄档/紧凑档只装了一两个插件时，主区会剩下一大段没有内容的高度，卡片看着「浮在上面」。
  // 这里让尾部那一节（管理入口网格，[data-section=manage]）吃掉剩余空间，页面以
  // 「插件卡 → 管理入口」收尾贴住安全区，而不是留一段空背景。
  // 用 flex 的 auto margin 实现：还有剩余高度时它把这一节推到底，内容超出一屏时自动算 0，
  // 不影响正常滚动；整理态（.wbh-arrange）没有 data-section，不会被推到底。
  ".wbh-home .wbh-main>[data-section=manage]:last-child{margin-top:auto}",
  // 页签条（浏览 / 数据备份）：两段等宽、命中 40，与自动化窄档页签同一口径。
  ".wbh-tabs{display:flex;gap:6px;min-width:0}",
  ".wbh-tab{flex:1 1 0;min-width:0;min-height:40px;display:inline-flex;align-items:center;justify-content:center;padding:0 10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);color:var(--wb-muted);font:inherit;font-size:12px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-tab.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 12%,var(--wb-surface));font-weight:600}",
  ".wbh-tab:hover{border-color:var(--wb-accent)}",
  ".wbh-pane{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbh-note{flex:none;padding:6px 12px;font-size:12px;color:var(--wb-accent);background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbh-hint{margin:0;font-size:12px;line-height:1.5;color:var(--wb-muted)}",
  ".wbh-section{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbh-section-head{display:flex;align-items:center;gap:6px;position:sticky;top:0;z-index:1;padding:5px 2px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbh-section-title{min-width:0;font-size:12px;font-weight:600;color:var(--wb-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-section-count{flex:none;min-width:18px;padding:0 5px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-muted);font-size:11px;line-height:1.6;text-align:center;font-variant-numeric:tabular-nums}",

  // —— 首页卡片：窄档与紧凑档共用一份卡片外观，密度只改内边距 ——
  ".wbh-home-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;min-width:0}",
  ".wbh-home-grid.pinned{grid-template-columns:minmax(0,1fr)}",
  ".wbh-home-grid.wbh-manage-grid{grid-template-columns:minmax(0,1fr)}",
  ".wbh-compact .wbh-home-grid.wbh-manage-grid{grid-template-columns:repeat(2,minmax(0,1fr))}",
  ".wbh-home-card{display:flex;align-items:flex-start;gap:10px;width:100%;min-width:0;text-align:left;padding:11px 12px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);color:inherit;font:inherit;cursor:pointer}",
  ".wbh-home-card:hover{border-color:var(--wb-accent)}",
  ".wbh-home-card:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbh-home-card[data-density=D1]{padding:9px 10px;gap:8px}",
  ".wbh-home-icon{flex:none;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border-radius:8px;background:var(--wb-surface);color:var(--wb-accent);overflow:hidden}",
  ".wbh-home-body{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
  ".wbh-home-name{font-size:14px;font-weight:600;line-height:1.35;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow-wrap:anywhere}",
  ".wbh-home-desc{font-size:12px;color:var(--wb-muted);line-height:1.4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-home-badge{flex:none;font-size:10px;line-height:1.6;padding:0 5px;border:1px solid var(--wb-line);border-radius:999px;color:var(--wb-muted)}",
  ".wbh-home-error{font-size:11px;color:var(--wb-danger);line-height:1.4;overflow-wrap:anywhere}",

  // —— 整理态：把手 + 置顶开关 + 贴底条，结构与浏览态分开 ——
  ".wbh-arrange{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbh-sort{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wbh-sort-row{display:flex;align-items:center;gap:8px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);min-width:0}",
  ".wbh-sort-row[aria-grabbed=true]{border-color:var(--wb-accent);box-shadow:inset 0 0 0 1px var(--wb-accent)}",
  ".wbh-handle{flex:none;width:30px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:none;border-radius:8px;background:transparent;color:var(--wb-muted);cursor:grab;padding:0}",
  ".wbh-handle:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbh-sort-name{flex:1;min-width:0;font-size:13px;line-height:1.4;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-pin-btn{flex:none;width:32px;height:30px;display:inline-flex;align-items:center;justify-content:center;border:1px solid var(--wb-line);border-radius:8px;background:transparent;color:var(--wb-muted);cursor:pointer;padding:0}",
  ".wbh-pin-btn[aria-pressed=true]{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbh-pin-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",

  // —— 视图总览 / 数据页 / 队列页共用的行卡与徽标 ——
  ".wbh-row{display:flex;align-items:center;gap:8px;width:100%;min-width:0;text-align:left;padding:9px 10px;border:1px solid var(--wb-line);border-radius:9px;background:var(--wb-card);color:inherit;font:inherit;cursor:pointer}",
  ".wbh-row:hover{border-color:var(--wb-accent)}",
  ".wbh-row:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbh-row[data-active=\"1\"]{border-color:var(--wb-accent)}",
  ".wbh-row-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
  ".wbh-row-title{font-size:13px;font-weight:600;line-height:1.35;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbh-row-sub{font-size:11px;line-height:1.4;color:var(--wb-muted);overflow-wrap:anywhere}",
  ".wbh-mono{font-family:var(--wb-font-mono,ui-monospace,SFMono-Regular,Menlo,monospace);font-size:11px;overflow-wrap:anywhere}",
  ".wbh-badges{display:flex;flex-wrap:wrap;gap:4px;min-width:0}",
  ".wbh-badge{font-size:10px;line-height:1.6;padding:0 5px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-muted);white-space:nowrap}",
  ".wbh-badge[data-tone=ok]{color:var(--wb-ok);border-color:color-mix(in oklab,var(--wb-ok) 40%,var(--wb-line))}",
  ".wbh-badge[data-tone=warn]{color:var(--wb-warn);border-color:color-mix(in oklab,var(--wb-warn) 40%,var(--wb-line))}",
  ".wbh-badge[data-tone=danger]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line))}",
  ".wbh-empty-note{padding:8px 2px;font-size:12px;line-height:1.5;color:var(--wb-muted)}",
  ".wbh-pad{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbh-split{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;min-width:0}",
  ".wbh-panel-stack{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbh-card{display:flex;flex-direction:column;gap:6px;width:100%;padding:12px;border:1px solid var(--wb-line);border-radius:9px;background:var(--wb-card);color:inherit;text-align:left}",
  ".wbh-card-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px}",
  ".wbh-card-title{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px;font-weight:600}",
  ".wbh-card-meta,.wbh-card-sub{color:var(--wb-muted);font-size:12px}",
  ".wbh-card-sub{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-card-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;margin-top:2px}",
  // 表卡整卡是主目标：给点按反馈与键盘焦点，⋯ 是唯一的第二个目标（触控 40×40）。
  ".wbh-table-card[role=button]{cursor:pointer}",
  ".wbh-table-card[role=button]:hover{border-color:var(--wb-accent)}",
  ".wbh-table-card[role=button]:active{background:color-mix(in oklab,var(--wb-accent) 8%,var(--wb-card))}",
  ".wbh-table-card[role=button]:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbh-table-card .wbh-card-actions .wbh-icon-btn{width:40px;height:40px}",
  ".wbh-btn,.wbh-chip-btn,.wbh-link{display:inline-flex;align-items:center;gap:4px;min-height:32px;padding:0 10px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;cursor:pointer}",
  ".wbh-btn.primary{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbh-link{border:0;padding:0;min-height:0;background:none;color:var(--wb-accent)}",
  ".wbh-chip-btn.on{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbh-kv{display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".wbh-kv-row{display:flex;align-items:baseline;gap:8px;min-width:0;font-size:12px}",
  // 账号/审计两页的窄档壳根节点：一列纵向排布，撑满可用宽度（不做居中收窄）。
  ".wbh-account,.wbh-audit,.wbh-actions{display:flex;flex-direction:column;min-width:0;min-height:0;height:100%}",
  // 状态摘要卡：三行键值，行距紧一点，别让三行撑成一屏。
  ".wbh-account-state{display:flex;flex-direction:column;gap:5px}",
  // 记录卡：徽标在右、摘要可换行；时间与 actor 都在副行里，不挤标题。
  ".wbh-audit-card{align-items:flex-start}",
  ".wbh-audit-pager{align-items:center;flex-wrap:wrap}",
  // 紧凑档（520–759）只是内容更宽：行更高、内边距更大，卡片数与窄档一致。
  ".wbh-account-compact .wbh-row,.wbh-audit-compact .wbh-row{min-height:52px;padding:11px 12px}",
  // Action 卡：名称与描述允许折行，右侧「来源 3/4」徽标不能被挤成竖排。
  ".wbh-actions-card{align-items:flex-start}",
  ".wbh-actions-card .wbh-row-title{font-family:var(--wb-mono,ui-monospace,monospace);overflow-wrap:anywhere}",
  ".wbh-actions-card .wbh-badge{flex:none;white-space:nowrap}",
  ".wbh-actions-compact .wbh-row{min-height:52px;padding:11px 12px}",
  ".wbh-kv-name{flex:0 0 auto;color:var(--wb-muted)}",
  ".wbh-kv-value{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-row-card{cursor:pointer}",
  // 入口卡右侧的箭头：只在「整行是一件事」的卡流里出现，颜色跟随主题。
  ".wbh-arr{flex:none;font-size:16px;line-height:1;color:var(--wb-muted)}",
  ".wbh-more{width:100%;justify-content:center;margin-top:8px}",
  ".wbh-rows-grid{grid-template-columns:1fr}",
  ".wbh-json-sheet{display:flex;flex-direction:column;gap:8px;height:100%;min-height:0}",
  ".wbh-json{flex:1;min-height:0;margin:0;padding:10px;overflow:auto;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:inherit;font-size:12px;white-space:pre-wrap;word-break:break-all}",
  ".wbh-filter-sheet{display:flex;flex-direction:column;gap:10px}",
  ".wbh-filter-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wbh-filter-group{border-top:1px solid var(--wb-line);padding-top:8px}",
  ".wbh-filter-head{font-size:12px;font-weight:600;margin-bottom:4px}",
  ".wbh-filter-row{display:flex;align-items:center;gap:8px;min-height:40px;font-size:13px;cursor:pointer}",
  ".wbh-filter-row input{width:16px;height:16px}",
  ".wbh-table-wrap{overflow-x:auto;min-width:0}",
  ".wbh-table{width:100%;border-collapse:collapse;font-size:13px}",
  ".wbh-table th,.wbh-table td{padding:8px 10px;border-bottom:1px solid var(--wb-line);text-align:left;white-space:nowrap}",
  ".wbh-table th{color:var(--wb-muted);font-weight:500}",
  ".wbh-data-grid{grid-template-columns:1fr}",
  ".wbh-compact .wbh-data-grid{grid-template-columns:repeat(2,minmax(0,1fr))}",
  ".wbh-queue-stats{flex:none;padding:6px 10px 0;background:var(--wb-surface)}",
  ".wbh-event-card{gap:8px}",
  ".wbh-payload{display:flex;flex-direction:column;gap:8px;height:100%;min-height:0}",
  // 抽屉内的说明文字不再单行截断（抽屉有折行容器，截断会把唯一的信息吃掉）。
  ".wbdrawer .wbh-card-sub{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.5}",
  // 参数卡：一行「名称 + 必填徽标 + 类型」，说明另起一段折行；行之间用分隔线而不是再套卡片。
  ".wbh-params{display:flex;flex-direction:column;padding:2px 12px}",
  ".wbh-param{display:flex;flex-direction:column;gap:3px;min-width:0;padding:9px 0;border-bottom:1px solid var(--wb-line)}",
  ".wbh-param:first-child{padding-top:7px}",
  ".wbh-param:last-child{border-bottom:0;padding-bottom:7px}",
  ".wbh-param-head{display:flex;align-items:center;gap:6px;min-width:0;flex-wrap:wrap}",
  ".wbh-param-name{min-width:0;font-size:12.5px;font-weight:600;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere}",
  ".wbh-param-badge{flex:none;display:inline-flex;align-items:center;gap:3px;font-size:11px;line-height:1.4;padding:0 6px 0 5px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-muted)}",
  ".wbh-param-badge::before{content:'';width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.65}",
  ".wbh-param-badge[data-required=\"1\"]{color:var(--wb-warn);border-color:color-mix(in oklab,var(--wb-warn) 45%,var(--wb-line))}",
  ".wbh-param-badge[data-required=\"1\"]::before{opacity:1}",
  ".wbh-param-type{flex:none;margin-left:auto;font-size:11.5px;color:var(--wb-muted);font-family:ui-monospace,SFMono-Regular,Menlo,monospace}",
  ".wbh-param-desc{font-size:12px;line-height:1.5;color:var(--wb-muted);overflow-wrap:anywhere}",
  // 来源行：整行可点（label 包住 checkbox），右侧 ✓ 只是视觉确认，读屏靠 checkbox 自身。
  ".wbh-origins{display:flex;flex-direction:column;padding:2px 12px}",
  ".wbh-origin{display:flex;align-items:center;gap:9px;min-height:44px;padding:7px 0;border-bottom:1px solid var(--wb-line);cursor:pointer}",
  ".wbh-origin:last-child{border-bottom:0}",
  ".wbh-origin input{width:16px;height:16px;flex:none}",
  ".wbh-origin-text{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
  ".wbh-origin-name{font-size:13px;font-weight:500}",
  ".wbh-origin-desc{font-size:12px;line-height:1.4;color:var(--wb-muted);overflow-wrap:anywhere}",
  ".wbh-origin-mark{flex:none;width:16px;text-align:center;font-size:13px;color:var(--wb-accent)}",
  ".wbh-origin[data-on=\"0\"] .wbh-origin-name{font-weight:400;color:var(--wb-muted)}",
  ".wbh-origin:has(input:disabled){cursor:default;opacity:.7}",
  ".wbh-origin:has(input:focus-visible){outline:2px solid var(--wb-accent);outline-offset:2px;border-radius:8px}",
  // 抽屉底条里的保存反馈：正常态弱化，成功/失败用语义色。
  ".wbh-action-status{font-size:12px;line-height:1.5;color:var(--wb-muted);min-height:18px}",
  ".wbh-action-status[data-tone=ok]{color:var(--wb-ok)}",
  ".wbh-action-status[data-tone=danger]{color:var(--wb-danger)}",
  // 被拒的操作（例如取消最后一个来源）用 warn，不要跟「已保存」共用绿色。
  ".wbh-action-status[data-tone=warn]{color:var(--wb-warn)}",
].join("\n");

module.exports = [CSS, CL.styles, DS.styles, PS, SF.css, SB.styles, PG].join("\n");
