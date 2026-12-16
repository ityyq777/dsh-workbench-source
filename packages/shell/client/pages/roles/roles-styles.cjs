"use strict";
/**
 * 角色页窄档 / 紧凑档样式（前缀 wbrr-，与会话页的 wbr-、资源页的 wbrs- 区分开）。
 *
 * 只写形态相关的类，颜色一律取主题 token（--wb-card / --wb-line / --wb-accent / …），
 * 与主题的浅色、深色两套取值同时成立；不写任何视口媒体查询——「现在是哪一档」由
 * 变体表决定渲染哪一个壳，壳内不再读宽度。
 *
 * 注入：roles-narrow.cjs / roles-compact.cjs 在渲染时调 injectStyles 幂等注入一次。
 */
var STYLES = [
  // 页面根：宿主 .wb-root 自带 24/28 内边距与整页滚动，窄档改成「顶栏 + 主平面」两段布局。
  ".wb-root.wbrr-page{--wb-description-line:color-mix(in oklab,currentColor 14%,transparent);display:flex;flex-direction:column;height:100%;min-height:0;padding:0;overflow:hidden;font-size:13px}",
  // 顶栏：一行放三样东西——返回、标题+副标题、右侧图标动作。
  ".wbrr-top{flex:0 0 auto;display:flex;align-items:center;gap:6px;min-height:56px;padding:8px 8px 8px 4px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbrr-top-btn{position:relative;flex:0 0 auto;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;padding:0;border:0;border-radius:10px;background:transparent;color:inherit;font:inherit;cursor:pointer;transition:background .16s ease}",
  ".wbrr-top-btn:hover{background:color-mix(in oklab,currentColor 8%,transparent)}",
  ".wbrr-top-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbrr-top-btn[disabled]{opacity:.5;cursor:default}",
  ".wbrr-dot{position:absolute;top:7px;right:7px;width:7px;height:7px;border-radius:50%;background:var(--wb-accent);box-shadow:0 0 0 2px var(--wb-surface)}",
  ".wbrr-top-text{flex:1 1 auto;min-width:0;display:flex;flex-direction:column;gap:1px}",
  ".wbrr-top-title{font-size:16px;line-height:1.25;font-weight:650;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbrr-top-sub{font-size:11.5px;line-height:1.3;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbrr-top-actions{flex:0 0 auto;display:flex;align-items:center;gap:8px}",
  // 主平面：唯一滚动层，底条高度由壳按 SB.spacerStyle() 内联补上。
  ".wbrr-main{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior-y:contain;display:flex;flex-direction:column;gap:8px;padding:10px 10px calc(14px + var(--wb-safe-bottom,0px));-webkit-overflow-scrolling:touch}",
  // 角色行：整行可点，命中高 52px（≥40），相邻行由 8px 间隙保证不误触。
  ".wbrr-row{display:grid;grid-template-columns:auto minmax(0,1fr);gap:10px;align-items:center;width:100%;min-height:52px;box-sizing:border-box;padding:9px 12px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);color:inherit;font:inherit;text-align:start;cursor:pointer;transition:border-color .16s ease}",
  ".wbrr-row:hover{border-color:color-mix(in oklab,var(--wb-accent) 46%,var(--wb-line))}",
  ".wbrr-row:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbrr-row[aria-current=\"true\"]{border-color:var(--wb-accent)}",
  ".wbrr-glyph{display:inline-flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-muted)}",
  ".wbrr-glyph[data-source=\"user\"]{color:var(--wb-accent);border-color:color-mix(in oklab,var(--wb-accent) 42%,var(--wb-line))}",
  ".wbrr-row-main{display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".wbrr-row-name{font-size:14px;line-height:1.35;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbrr-row-meta{display:flex;align-items:center;gap:6px;min-width:0;font-size:11.5px;line-height:1.45;color:var(--wb-muted)}",
  ".wbrr-pill{flex:0 0 auto;padding:0 6px;border:1px solid var(--wb-line);border-radius:999px;font-size:10px;line-height:1.7;color:var(--wb-muted);white-space:nowrap}",
  ".wbrr-pill[data-source=\"user\"]{color:var(--wb-accent);border-color:color-mix(in oklab,var(--wb-accent) 42%,var(--wb-line))}",
  ".wbrr-sep{flex:0 0 auto;color:var(--wb-muted)}",
  ".wbrr-id{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px}",
  // 版本号可能是长 UUID（用户自建角色的 version 就是 uuid），必须能收缩并省略，
  // 否则会把行撑出视口（390px 实测右溢出 8px）。
  ".wbrr-ver{flex:0 1 auto;min-width:0;max-width:40%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-variant-numeric:tabular-nums}",
  // 紧凑档：一行放完名称 + 域 + 版本 + 来源，图标与右侧元信息各占一段。
  ".wbrr-row-inline{grid-template-columns:auto minmax(0,1fr) auto;min-height:48px;padding:8px 12px}",
  ".wbrr-row-inline .wbrr-row-meta{flex:0 0 auto;justify-content:flex-end}",
  // 列表与各屏的内容容器：一行接一行，8px 间隙保证命中区不叠在一起。
  ".wbrr-list{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbrr-screen{display:flex;flex-direction:column;gap:10px;min-width:0}",
  // 详情屏
  ".wbrr-detail{display:flex;flex-direction:column;gap:12px;min-width:0}",
  ".wbrr-dhead{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wbrr-dname{font-size:19px;line-height:1.3;font-weight:650;overflow-wrap:anywhere}",
  ".wbrr-dmeta{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-size:11.5px;line-height:1.5;color:var(--wb-muted)}",
  ".wbrr-desc{font-size:13px;line-height:1.6;padding:8px 10px;border-left:2px solid color-mix(in oklab,var(--wb-accent) 40%,transparent);border-radius:0 10px 10px 0;background:color-mix(in oklab,var(--wb-accent) 6%,transparent);overflow-wrap:anywhere;white-space:pre-wrap}",
  ".wbrr-section{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbrr-section-head{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:32px}",
  ".wbrr-section-label{font-size:12px;font-weight:600;color:var(--wb-muted)}",
  ".wbrr-section-body{min-width:0;font-size:13px;line-height:1.65;overflow-wrap:anywhere}",
  ".wbrr-empty-hint{font-size:12px;line-height:1.6;color:var(--wb-muted)}",
  // 提示条：错误、进行中、就地校验都走这一条，不挤占主平面。
  ".wbrr-note{flex:0 0 auto;margin:0;padding:8px 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);font-size:12px;line-height:1.5;overflow-wrap:anywhere}",
  ".wbrr-note[data-tone=\"danger\"]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 42%,var(--wb-line))}",
  ".wbrr-note[data-tone=\"ok\"]{color:var(--wb-ok)}",
  // 编辑屏：复用 catalog-editor.cjs 的两步向导，把它的内部滚动让给整屏滚动容器。
  ".wbrr-edit{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbrr-edit .wbr-editor{flex:0 0 auto;min-height:0;padding:12px;border-radius:12px}",
  ".wbrr-edit .wbr-editor-body{flex:0 0 auto;min-height:0;overflow:visible}",
  ".wbrr-edit .wbr-instructions textarea{min-height:176px}",
  ".wbrr-edit .wbr-input{font-size:16px}",
  ".wbrr-edit .wbr-wizard-foot{position:static;padding-bottom:2px}",
  // 筛选底面板：搜索框只在面板里出现，字号 16px 避免 iOS 聚焦自动放大。
  ".wbrr-sheet{display:flex;flex-direction:column;gap:12px}",
  ".wbrr-field{display:flex;flex-direction:column;gap:6px}",
  ".wbrr-label{font-size:12px;line-height:1.4;color:var(--wb-muted)}",
  ".wbrr-input{box-sizing:border-box;width:100%;min-height:40px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);color:inherit;font:inherit;font-size:16px;line-height:1.4}",
  ".wbrr-input:focus{outline:0;border-color:var(--wb-accent)}",
  ".wbrr-seg{display:flex;gap:8px}",
  ".wbrr-seg-btn{flex:1 1 0;min-height:40px;padding:0 10px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-surface);color:inherit;font:inherit;font-size:13px;cursor:pointer}",
  ".wbrr-seg-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbrr-seg-btn[aria-pressed=\"true\"]{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
  ".wbrr-sheet-foot{display:flex;gap:8px}",
  // 底面板 / 对话框里的按钮：与贴底条同尺寸（44px 高），不依赖 wbbar 的类。
  ".wbrr-btn{flex:1 1 0;min-height:44px;padding:0 12px;border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);color:inherit;font:inherit;font-size:13px;font-weight:500;cursor:pointer}",
  ".wbrr-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbrr-btn[disabled]{opacity:.5;cursor:default}",
  ".wbrr-btn[data-primary=\"1\"]{border-color:var(--wb-accent);background:var(--wb-accent);color:var(--wb-on-accent,var(--wb-card))}",
  ".wbrr-btn[data-tone=\"danger\"]{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 44%,var(--wb-line))}",
  ".wbrr-dialog{display:flex;flex-direction:column;gap:14px;padding:2px 0}",
  ".wbrr-dialog-text{font-size:13px;line-height:1.6;overflow-wrap:anywhere}",
  ".wbrr-dialog-acts{display:flex;gap:8px}",
  // 贴底条：单主操作铺满整条，多操作等分；间距靠 gap 保证相邻 ≥8px。
  ".wbrr-page .wbbar-acts{flex:1 1 auto;width:100%}",
  ".wbrr-page .wbbar-act{flex:1 1 0;min-width:0;display:inline-flex;align-items:center;justify-content:center;gap:6px}",
  // 紧凑档：主平面留白略大，行内元信息与名称同一基线。
  ".wbrr-compact .wbrr-main{padding:12px 14px calc(14px + var(--wb-safe-bottom,0px))}",
  ".wbrr-compact .wbrr-top{min-height:60px;padding:10px 12px 10px 6px}",
  ".wbrr-compact .wbrr-top-title{font-size:17px}",
].join("\n");

module.exports = { STYLES: STYLES };
