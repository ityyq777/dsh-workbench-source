"use strict";
/**
 * 资源页窄档与紧凑档的补充样式（一份，两壳共用）。
 *
 * 为什么单独一份而不是塞进 styles.cjs：宽档那套 `.wbrs-row` 是 4 列 grid 表格行，
 * 窄档的行是「图标 + 两行文字 + ⋯」的卡片行，两者不可能共用同一组声明。窄档的形态差异
 * 全部由「用哪个壳」决定（`.wbrs-narrow` / `.wbrs-compact`），所以这里只写形态类下的规则，
 * 一条 `@media (max-width…)` 都没有——壳内读宽度会被 `audit-narrow-ui` 判红。
 *
 * 颜色只用主题 token（`--wb-card`/`--wb-border`/`--wb-line`/`--wb-surface`/`--wb-accent`/
 * `--wb-muted`/`--wb-ok`/`--wb-warn`/`--wb-danger`/`--wb-text`），不另建色板。
 *
 * 导出的是 CSS 字符串数组（`inject-styles.cjs` 认数组），两壳用同一个 id 注入一次。
 */
// 页签横滑的骨架来自共享 scroll-strip（宿主全局样式没带它），随本页样式一起注入。
var SS = require("../../../../addons/lib/scroll-strip.cjs");

var CSS = [
  // 根容器：宽档 .wbrs-page 自带 16/20 内边距与 12 间距，窄档要顶栏贴边、主平面自己滚。
  // 用复合选择器（0,2,0）压过 .wbrs-page（0,1,0），与注入顺序无关。
  ".wbrs-page.wbrs-narrow,.wbrs-page.wbrs-compact{padding:0;gap:0;height:100%;min-height:0;overflow:hidden}",

  // 顶栏：返回 + 标题/副标题 + 两个 40×40 图标按钮。
  ".wbrs-top{flex:none;display:flex;align-items:center;gap:8px;min-height:56px;padding:6px 8px;border-bottom:1px solid var(--wb-line);background:var(--wb-card)}",
  ".wbrs-top-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
  ".wbrs-top-title{min-width:0;font-size:16px;font-weight:600;color:var(--wb-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-top-sub{min-width:0;font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-top-actions{flex:none;display:flex;align-items:center;gap:8px}",

  // 40×40 命中区：视觉图标 18px，其余靠 padding 补足（§7）。
  ".wbrs-nicon{width:40px;height:40px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--wb-text);font-size:16px;line-height:1;cursor:pointer;transition:border-color 160ms ease,box-shadow 160ms ease}",
  ".wbrs-nicon:hover,.wbrs-nicon:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbrs-nicon[disabled]{opacity:.5;cursor:default}",

  // 页签：唯一允许横滑的主结构（页签/日期条/分段切换）。
  ".wbrs-tabs{flex:none;padding:0 8px;border-bottom:1px solid var(--wb-line)}",
  ".wbrs-tabs .wbstrip-inner{gap:8px}",
  ".wbrs-tabs .wb-tab{flex:none;display:inline-flex;align-items:center;min-height:40px;padding:0 12px;white-space:nowrap;font-size:13.5px}",

  // 主平面：唯一的竖向滚动层。
  ".wbrs-main{flex:1;min-height:0;min-width:0;overflow-y:auto;overflow-x:hidden;overscroll-behavior-y:contain;-webkit-overflow-scrolling:touch;padding:8px;box-sizing:border-box}",
  ".wbrs-main>*{min-width:0}",

  // 条目行：整行可点，行内只有一个 ⋯ 是独立命中区，两者之间留 8px。
  ".wbrs-list{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}",
  ".wbrs-item{display:flex;align-items:center;gap:8px;min-width:0;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);transition:border-color 160ms ease,box-shadow 160ms ease,background-color 160ms ease}",
  ".wbrs-item[data-selected=\"1\"]{border-color:var(--wb-accent);box-shadow:inset 0 0 0 1px var(--wb-accent)}",
  ".wbrs-item-open{flex:1;min-width:0;display:flex;align-items:center;gap:10px;min-height:56px;padding:8px 10px;border:0;border-radius:12px;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
  ".wbrs-item-open:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbrs-item-ico{flex:none;display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:8px;background:var(--wb-surface);color:var(--wb-muted)}",
  ".wbrs-item-text{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}",
  ".wbrs-item-name{min-width:0;font-size:14px;color:var(--wb-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-item-meta{display:flex;align-items:center;gap:6px;min-width:0;font-size:12px;color:var(--wb-muted)}",
  ".wbrs-item-cell{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-sep{flex:none;color:var(--wb-muted);opacity:.6}",
  ".wbrs-item-more{flex:none;width:40px;height:40px;margin-right:4px;display:inline-flex;align-items:center;justify-content:center;padding:0;border:1px solid transparent;border-radius:10px;background:transparent;color:var(--wb-text);font-size:16px;line-height:1;cursor:pointer}",
  ".wbrs-item-more:hover,.wbrs-item-more:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbrs-item-check{flex:none;width:22px;height:22px;margin-left:10px;accent-color:var(--wb-accent);cursor:pointer}",

  // 状态徽标：本机 / 云端 / 损坏 / 缺失。
  ".wbrs-badge{flex:none;display:inline-flex;align-items:center;padding:1px 6px;border:1px solid var(--wb-line);border-radius:999px;background:var(--wb-surface);font-size:11px;color:var(--wb-muted);white-space:nowrap}",
  ".wbrs-badge[data-tone=\"ok\"]{color:var(--wb-ok);border-color:color-mix(in oklab,var(--wb-ok) 45%,var(--wb-line))}",
  ".wbrs-badge[data-tone=\"warn\"]{color:var(--wb-warn);border-color:color-mix(in oklab,var(--wb-warn) 45%,var(--wb-line))}",
  ".wbrs-badge[data-tone=\"bad\"]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 45%,var(--wb-line))}",

  // 顶栏 ⋯ 菜单之外，底条由共享 sticky-bar 负责；这里只补它没有的两种按钮。
  ".wbrs-btn{min-height:40px;padding:0 14px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer;white-space:nowrap}",
  // 状态面板多出来的第二个动作（locked 态只能走 children 挂），居中排在主按钮下面。
  ".wbrs-extra{display:flex;justify-content:center;gap:8px;margin-top:12px}",
  ".wbrs-btn.ghost{background:transparent}",
  ".wbrs-btn:hover,.wbrs-btn:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbrs-panel-acts{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:4px}",

  // 搜索底面板：输入框 ≥16px（否则 iOS 会缩放），结果是可点的行。
  ".wbrs-search{display:flex;flex-direction:column;gap:8px;min-height:0}",
  ".wbrs-search-input{width:100%;min-height:44px;padding:0 12px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);color:var(--wb-text);font-size:16px;box-sizing:border-box}",
  ".wbrs-search-input:focus{border-color:var(--wb-accent);outline:0}",
  ".wbrs-search-list{display:flex;flex-direction:column;gap:8px;margin:0;padding:0;list-style:none}",
  ".wbrs-result{display:flex;flex-direction:column;gap:3px;min-width:0;min-height:52px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);color:inherit;font:inherit;text-align:left;cursor:pointer}",
  ".wbrs-result:focus-visible{outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbrs-result-name{min-width:0;font-size:14px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-result-meta{min-width:0;font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",

  // 紧凑档：行里多两列小字（大小 / 修改时间），不做成桌面表头。
  ".wbrs-page.wbrs-compact .wbrs-main{padding:10px 12px}",
  ".wbrs-page.wbrs-compact .wbrs-item-open{min-height:60px;padding:8px 12px}",
  ".wbrs-page.wbrs-compact .wbrs-item-cols{flex:none;display:flex;align-items:center;gap:10px;font-size:12px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
  ".wbrs-page.wbrs-compact .wbrs-item-size{min-width:58px;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-page.wbrs-compact .wbrs-item-time{min-width:104px;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbrs-page.wbrs-compact .wbrs-item-tags{display:flex;align-items:center;gap:6px;min-width:0}",

  // 页签 2/3/4 直接复用宽档视图，窄档只补「不许横向撑破」这一条。
  ".wbrs-narrow .wbrs-main>.wbrs-sync,.wbrs-narrow .wbrs-main>.wbrs-trash-page,.wbrs-narrow .wbrs-main>.wbrs-prefs-page{min-width:0}",
  ".wbrs-narrow .wbrs-kpis,.wbrs-compact .wbrs-kpis{grid-template-columns:repeat(auto-fill,minmax(140px,1fr))}",
  ".wbrs-narrow .wbrs-inline,.wbrs-compact .wbrs-inline{flex-wrap:wrap}",
  ".wbrs-narrow .wbrs-table-wrap{overflow-x:auto;max-width:100%}",
  ".wbrs-narrow .wbrs-trash-main,.wbrs-narrow .wbrs-pref-main{min-width:0}",
];

module.exports = [SS.styles].concat(CSS);
