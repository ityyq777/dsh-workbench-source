// 任务视图窄档（屏 + 面板栈）的全部样式。
//
// 为什么单独成文件：`styles.cjs` 是宽档的皮肤，窄档换的是「壳」——顶栏、作用域行、
// chips、底条都是宽档里不存在的结构。两者混在一个文件里既超行数上限，也让「窄档改了
// 什么」难以在 diff 里看出来。
//
// 两条硬约束：①颜色一律取主题 token，不写死色值；②不写媒体查询——窄宽由宿主按插件声明
// 的变体裁决（display-variants.cjs），同一个组件在两种壳里的差异靠类名区分，不靠断点。
"use strict";

module.exports = [
  // ── 屏骨架：屏自己是一列，中间那段是唯一滚动区，底条由 flex 压到底 ─────────────
  ".wbtc{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;position:relative}",
  ".wbtc-screen{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;background:var(--wb-surface)}",
  // 右滑返回的容器：屏本身仍是 .wbtc-screen，这层只负责跟手位移与松手回弹。
  ".wbtc-swipe{display:flex;flex-direction:column;flex:1;min-height:0;min-width:0;transition:transform .16s ease-out}",
  ".wbtc-swipe[data-swiping=true]{transition:none}",

  // ── 顶栏：一层装下返回、标题、动作；搜索展开时整行让给输入框 ─────────────────
  ".wbtc-top{display:flex;align-items:center;gap:6px;flex:none;padding:6px 10px 6px 6px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbtc-icon{display:inline-flex;align-items:center;justify-content:center;flex:none;width:36px;height:36px;border-radius:9px;border:1px solid transparent;background:transparent;color:var(--wb-text,currentColor);cursor:pointer}",
  ".wbtc-icon:hover{background:color-mix(in oklab,var(--wb-text,currentColor) 8%,transparent)}",
  ".wbtc-icon:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 60%,transparent);outline-offset:1px}",
  ".wbtc-icon:disabled{opacity:.35;cursor:default;background:transparent}",
  ".wbtc-icon[aria-pressed=true]{background:color-mix(in oklab,var(--wb-accent) 16%,transparent);color:var(--wb-accent)}",
  ".wbtc-headtext{display:flex;flex-direction:column;gap:1px;flex:1;min-width:0;text-align:left;border:0;background:transparent;padding:0 2px;color:inherit;font:inherit;cursor:pointer}",
  ".wbtc-headtitle{font-size:15px;font-weight:600;line-height:1.25;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbtc-headsub{font-size:11.5px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbtc-search{display:flex;align-items:center;gap:6px;flex:1;min-width:0;padding-right:2px}",
  ".wbtc-search input{flex:1;min-width:0;height:36px;border-radius:9px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text,currentColor);padding:0 10px;font:inherit;font-size:13.5px}",
  ".wbtc-search input:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:-1px}",
  ".wbtc-badge-dot{position:absolute;top:5px;right:5px;min-width:15px;height:15px;border-radius:8px;background:var(--wb-accent);color:var(--wb-on-accent,var(--dsw-alias-label-primary-inverted,#fff));font-size:10px;line-height:15px;text-align:center;padding:0 3px;font-variant-numeric:tabular-nums}",
  ".wbtc-iconpos{position:relative}",

  // ── 作用域行：面包屑 + 条数 + 目录入口 ────────────────────────────────────────
  // 矮窗（横向手机）：纵向预算只够「顶栏 + 作用域行 + 一排 chips + 底条 + 两张卡」，
  // 所以整屏每个部件都收一档，预设 chips 由 list-screen 直接不渲染。
  ".wbtc-screen[data-dense=true]{gap:4px}",
  ".wbtc-screen[data-dense=true] .wbtc-top{padding:4px 8px 4px 4px}",
  ".wbtc-screen[data-dense=true] .wbtc-icon{width:32px;height:32px}",
  ".wbtc-screen[data-dense=true] .wbtc-scope{min-height:28px;padding:2px 12px}",
  ".wbtc-screen[data-dense=true] .wbtc-chip{height:26px;font-size:12px}",
  ".wbtc-screen[data-dense=true] .wbtc-list{padding:6px 12px 8px;gap:6px}",
  ".wbtc-screen[data-dense=true] .wbtc-card{padding:8px}",
  ".wbtc-screen[data-dense=true] .wbtc-btn,.wbtc-screen[data-dense=true] .wbtc-primary{height:34px}",
  ".wbtc-screen[data-dense=true] .wbbar{padding:4px 12px calc(4px + var(--wb-safe-bottom,0px))}",
  ".wbtc-scope{display:flex;align-items:center;gap:8px;flex:none;padding:4px 12px;background:var(--wb-surface);font-size:12px;color:var(--wb-muted);min-height:32px}",
  ".wbtc-scope .wbt-path{display:flex;align-items:center;gap:1px;flex:1;min-width:0;overflow:hidden}",
  ".wbtc-scope .wbt-path button{max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbtc-scope-count{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".wbtc-scope .wbtc-icon{width:28px;height:28px}",

  // ── chips 行（状态 + 快捷预设）：横滑，预设默认一行、可展开两行 ────────────────
  ".wbtc-chips{padding:2px 0 4px 12px;background:var(--wb-surface)}",
  ".wbtc-chips .wbstrip-inner{gap:6px;padding-right:12px}",
  ".wbtc-presets .wbstrip-inner{flex-wrap:nowrap}",
  ".wbtc-presets[data-open=true] .wbstrip-inner{flex-wrap:wrap;overflow:visible}",
  ".wbtc-chip{display:inline-flex;align-items:center;gap:5px;flex:none;height:30px;padding:0 11px;border-radius:999px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font-size:12.5px;cursor:pointer;white-space:nowrap}",
  ".wbtc-chip:hover{border-color:var(--wb-border)}",
  ".wbtc-chip:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px}",
  ".wbtc-chip[aria-pressed=true]{border-color:color-mix(in oklab,var(--wb-accent) 55%,var(--wb-line));background:color-mix(in oklab,var(--wb-accent) 14%,transparent);color:var(--wb-accent);font-weight:600}",
  ".wbtc-chip .n{font-size:11px;opacity:.72;font-variant-numeric:tabular-nums}",
  ".wbtc-chip.is-preset{height:26px;padding:0 10px;font-size:12px}",
  ".wbtc-more{display:inline-flex;align-items:center;gap:3px;flex:none;height:26px;padding:0 8px;border-radius:999px;border:1px dashed var(--wb-line);background:transparent;color:var(--wb-muted);font-size:11.5px;cursor:pointer}",

  // ── 列表：唯一滚动层 ─────────────────────────────────────────────────────────
  ".wbtc-list{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:8px 12px 12px;display:flex;flex-direction:column;gap:8px;-webkit-overflow-scrolling:touch}",
  ".wbtc-list.is-empty{justify-content:center;align-items:center;padding-bottom:32px}",
  ".wbtc-empty{display:flex;flex-direction:column;align-items:center;gap:10px;color:var(--wb-muted);font-size:13px;text-align:center;padding:24px 12px}",
  ".wbtc-note{padding:10px 12px;border-radius:9px;border:1px solid color-mix(in oklab,var(--wb-danger) 40%,var(--wb-line));background:color-mix(in oklab,var(--wb-danger) 8%,transparent);color:var(--wb-danger);font-size:12.5px}",

  // ── 卡片：卡内不留操作按钮，长按出菜单 ───────────────────────────────────────
  ".wbtc-card{display:flex;align-items:flex-start;gap:8px;cursor:pointer;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);padding:10px}",
  ".wbtc-card:hover{border-color:var(--wb-border)}",
  ".wbtc-card:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px}",
  ".wbtc-card[aria-selected=true]{border-color:color-mix(in oklab,var(--wb-accent) 60%,var(--wb-line));background:color-mix(in oklab,var(--wb-accent) 8%,var(--wb-card))}",
  ".wbtc-card-inner{display:flex;align-items:flex-start;gap:8px;flex:1;min-width:0}",
  ".wbtc-card-body{display:flex;flex-direction:column;gap:5px;flex:1;min-width:0}",
  ".wbtc-card-top{display:flex;align-items:center;gap:6px;min-width:0}",
  ".wbtc-card-title{flex:1;min-width:0;font-size:14px;font-weight:600;line-height:1.35;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
  ".wbtc-card-tags{display:flex;flex-wrap:wrap;gap:4px;min-width:0}",
  // 目标日期左、难度与发布时间右：一行装完，日期写「还剩 N 天」而不是倒计时秒数。
  ".wbtc-card-foot{display:flex;align-items:baseline;flex-wrap:wrap;gap:2px 8px;font-size:11px;color:var(--wb-muted);min-width:0}",
  ".wbtc-card-due{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".wbtc-card-due.is-over{color:var(--wb-danger)}",
  ".wbtc-card-right{margin-left:auto;display:flex;align-items:center;gap:8px;min-width:0;overflow:hidden}",
  ".wbtc-card-stars{flex:none;letter-spacing:-1px}",
  // 发布日期不许被压成半截数字（320 宽时最容易发生）：给右侧组撑住，必要时整体换行。
  ".wbtc-card-pub{flex:none;font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".wbtc-card-right{flex:none;margin-left:auto;display:inline-flex;align-items:center;gap:8px}",
  ".wbtc-card-ws{max-width:9em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbtc-card-go{flex:none;display:flex;align-items:center;color:var(--wb-muted);padding-top:2px}",
  ".wbtc-check{flex:none;width:20px;height:20px;margin-top:2px;accent-color:var(--wb-accent)}",

  // ── 底条内部件 ───────────────────────────────────────────────────────────────
  ".wbtc-pager{display:flex;align-items:center;gap:2px;flex:0 0 auto;min-width:0}",
  ".wbtc-pager .wbtc-icon{width:32px;height:32px}",
  ".wbtc-primary-label{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}", // 320 宽时主按钮只剩约 32px 内容宽，标签必须能截断而不是撑破底条
  ".wbtc-pageno{min-width:0;flex:0 1 auto;padding:0 2px;text-align:center;font-size:12px;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".wbtc-perpage{flex:none;height:32px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font:inherit;font-size:12px;padding:0 4px}",
  ".wbtc-primary{display:inline-flex;align-items:center;justify-content:center;gap:4px;flex:1 1 auto;min-width:76px;padding:0 6px;height:40px;border-radius:10px;border:1px solid var(--wb-accent);background:var(--wb-accent);color:var(--wb-on-accent,var(--dsw-alias-label-primary-inverted,#fff));font:inherit;font-size:14px;font-weight:600;cursor:pointer}",
  ".wbtc-primary:disabled{opacity:.5;cursor:default}",
  ".wbtc-primary:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:2px}",
  ".wbtc-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;height:40px;padding:0 12px;border-radius:10px;border:1px solid var(--wb-line);background:var(--wb-card);color:var(--wb-text,currentColor);font:inherit;font-size:13.5px;cursor:pointer;flex:none}",
  ".wbtc-btn:hover{border-color:var(--wb-border)}",
  ".wbtc-btn:disabled{opacity:.5;cursor:default}",
  ".wbtc-btn.is-danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 45%,var(--wb-line))}",

  // ── 详情屏：整页滚动，顶栏与底条固定 ─────────────────────────────────────────
  ".wbtc-detail .wbt-ops{display:none}", // 详情屏的操作搬到底条（拇指区），正文里不再挂第二份入口
  ".wbtc-detail{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;padding:12px 12px 16px;display:flex;flex-direction:column;gap:12px}",
  ".wbtc-detail-top{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted)}",
  ".wbtc-detail-title{font-size:18px;font-weight:650;line-height:1.35;word-break:break-word}",
  ".wbtc-detail-facts{display:flex;flex-direction:column;gap:4px;font-size:12.5px;color:var(--wb-muted)}",
  ".wbtc-detail-facts .wbt-path{margin:0}",
  ".wbtc-detail-id{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11.5px;color:var(--wb-muted);word-break:break-all;border:0;background:transparent;padding:0;text-align:left;cursor:copy}",

  // ── 长按菜单与筛选/目录面板内部 ──────────────────────────────────────────────
  ".wbtc-actions{display:flex;flex-direction:column;gap:8px;padding:4px 0 calc(8px + var(--wb-safe-bottom,0px))}",
  ".wbtc-actions .wbtc-btn{justify-content:flex-start;width:100%}",
  // 面板内容自己管滚动：目录树占满剩余高度、底部「新建组/新建表/管理模式」钉在面板底，
  // 否则树短的时候按钮会浮在半空、留下一大片空白。
  ".wbtc-sheet{display:flex;flex-direction:column;gap:8px;flex:1;min-height:0;overflow:auto;padding:2px 0 8px}",
  ".wbtc-sheet>.wbtc-tree-search,.wbtc-sheet>.wbtc-tree,.wbtc-sheet>.wbtc-tree-adds{flex:none}",
  ".wbtc-sheet.is-catalog{overflow:hidden}",
  ".wbtc-sheet.is-catalog>.wbtc-tree{flex:1 1 auto;min-height:0;overflow:auto;border-bottom:1px solid var(--wb-line)}",
  ".wbtc-sheet .wbt-filter-panel{width:100%;max-height:none;flex:none;border:0;padding:0}",
  ".wbtc-sheet .wbt-filter-toggle{display:none}",
  // 目录面板的窄屏树：一行一个 44px 高的触屏目标，展开箭头在左、名字在中间可点、
  // 条数在右、当前项用一个圆点而不是整行高亮（高亮在深色下会盖掉目录名）。
  ".wbtc-tree{display:flex;flex-direction:column;gap:2px;padding:2px 0}",
  ".wbtc-node{display:flex;align-items:center;gap:4px;min-height:44px;border-radius:8px}",
  ".wbtc-node.is-current{background:var(--wb-surface)}",
  ".wbtc-node-chev{flex:none;width:26px;height:32px;display:inline-flex;align-items:center;justify-content:center;border:0;background:none;color:var(--wb-muted);padding:0}",
  ".wbtc-node-main{flex:1;display:flex;align-items:center;gap:8px;min-width:0;min-height:44px;border:0;background:none;color:var(--wb-text);font:inherit;text-align:left;padding:0 4px;cursor:pointer}",
  ".wbtc-node-main .wbtc-node-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbtc-node-count{flex:none;color:var(--wb-muted);font-size:12px;font-variant-numeric:tabular-nums}",
  ".wbtc-node-dot{flex:none;width:8px;height:8px;border-radius:50%;background:var(--wb-accent);margin-right:6px}",
  // 折叠的日期分组比常驻分组矮一档，标题字重也收一点，避免整页看起来全是标题。
  ".wbtc-sheet .wb-disc.wbt-filter-fold{border-bottom:1px solid var(--wb-line);padding:2px 0}",
  ".wbtc-sheet .wb-disc.wbt-filter-fold+ .wb-disc.wbt-filter-fold{border-top:0}",
  ".wbtc-sheet-foot{flex:none;padding:8px 0 0;border-top:1px solid var(--wb-line);display:flex;gap:8px;align-items:center}",
  ".wbtc-sheet-foot .wbtc-primary{flex:1}",
  ".wbtc-tree-search{display:flex;gap:6px;flex:none}",
  ".wbtc-tree-adds{display:flex;gap:6px;flex-wrap:wrap;flex:none;padding-top:8px;border-top:1px solid var(--wb-line)}",
  ".wbtc-tree-adds:first-of-type{border-top:0}",
  ".wbtc-crumb-bar{display:flex;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted)}",

  // ── 窄中档：两列卡片。列数由壳在 options 里写死，这里只按屏类名铺格子 ──────────
  ".wbtc-screen-2col .wbtc-list{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));align-content:start}",
  ".wbtc-screen-2col .wbtc-list.is-empty{display:flex}",

  // ── 粗指针档：主从分栏。列表常驻左栏，详情在右栏，点卡片不换屏 ────────────────
  ".wbtc-split{display:flex;flex:1;min-height:0;min-width:0}",
  ".wbtc-split-list{display:flex;flex:0 0 44%;min-width:0;border-right:1px solid var(--wb-line)}",
  ".wbtc-split-detail{display:flex;flex:1;min-width:0;overflow:hidden}",
  ".wbtc-split-empty{display:flex;flex:1;align-items:center;justify-content:center;padding:24px;text-align:center;font-size:12.5px;color:var(--wb-muted)}",
].join("\n");
