"use strict";
/**
 * 「视图注册总览」页的样式：宽档三栏诊断台 + 窄档清单的少量补充。
 *
 * 为什么把样式从这里单拎出来：页面组件按屏宽切成多个壳，壳只负责结构，
 * 样式仍是一份，避免三档各写一套。原文件里的两条 `@container wbvi` 是「用容器宽度
 * 改列数」的旧办法，与「一档一个壳」冲突，已经删掉——列集合只由壳决定。
 *
 * 字号口径与其它页一致：正文 13px、元信息 12px（此前一串 11/12px 是把 diagnosic 表格
 * 当成了独立版式，读起来比别处密一档）。
 * 尺寸类样式全部落在这里，壳里不再写内联 style；空态交给共享 state-panel，左右分栏交给
 * 共享 split-panel，因此这两份样式也一起导出。
 */
var SplitPanel = require("../../../../addons/lib/split-panel.cjs");
var StatePanel = require("../../../../addons/lib/state-panel.cjs");

var CSS = [
  ".wbvi{display:flex;flex-direction:column;gap:12px;min-height:0;flex:1}",
  ".wbvi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
  ".wbvi-chip{border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);border-radius:999px;padding:3px 10px;font-size:13px;line-height:1.5}",
  ".wbvi-chip[aria-pressed=true]{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbvi-chip.err{color:var(--wb-danger)} .wbvi-chip.warn{color:var(--wb-warn)}",
  // 三栏：左右两栏由共享 split-panel 承担（可拖、可折叠、键盘可调），这里只给它一个同高的容器。
  ".wbvi-body{display:flex;align-items:stretch;gap:0;min-height:0;flex:1}",
  ".wbvi-body .wbsplit{min-height:0}",
  // 中右两栏：同一份内容的「表 / 详情」并排，固定比例，不参与拖宽。
  ".wbvi-split2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);gap:12px;min-height:0;flex:1;min-width:0}",
  ".wbvi-pane{border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);display:flex;flex-direction:column;min-height:0;overflow:hidden;flex:1}",
  ".wbvi-pane-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);font-size:13px;color:var(--wb-muted);min-height:38px}",
  ".wbvi-pane-h .wbvi-mono{flex:none}",
  ".wbvi-pane-b{overflow:auto;padding:6px;display:flex;flex-direction:column;gap:4px;min-height:0;flex:1}",
  ".wbvi-pane-b.plain{padding:0}",
  ".wbvi-side-body{padding:8px 10px}",
  ".wbvi-item{display:flex;align-items:center;gap:8px;text-align:left;border:1px solid transparent;background:transparent;color:var(--wb-text);border-radius:8px;padding:6px 8px;font-size:13px;cursor:pointer;font-family:inherit}",
  ".wbvi-item:hover{background:var(--wb-surface)} .wbvi-item[aria-current=true]{border-color:var(--wb-accent);background:var(--wb-surface)}",
  ".wbvi-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbvi-item small{color:var(--wb-muted);font-size:12px}",
  // 右栏页签：与正文同字号，命中区靠 min-height 抬到 32，不再用内联 padding 压尺寸。
  ".wbvi-tabs .wbvi-item{padding:4px 9px;min-height:32px}",
  ".wbvi-grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbvi-wrap{white-space:normal;overflow-wrap:anywhere}",
  ".wbvi-strong{font-weight:600}",
  ".wbvi-dot{width:7px;height:7px;border-radius:50%;background:var(--wb-line);flex:0 0 auto}",
  ".wbvi-dot.err{background:var(--wb-danger)} .wbvi-dot.warn{background:var(--wb-warn)} .wbvi-dot.ok{background:var(--wb-ok)}",
  ".wbvi-table{width:100%;border-collapse:collapse;font-size:13px}",
  ".wbvi-table th,.wbvi-table td{text-align:left;padding:6px 8px;border-bottom:1px solid var(--wb-line);vertical-align:top}",
  ".wbvi-table th{color:var(--wb-muted);font-weight:500;position:sticky;top:0;background:var(--wb-card)}",
  ".wbvi-table tbody tr:last-child td{border-bottom:0}",
  ".wbvi-row{cursor:pointer;outline:0}",
  ".wbvi-row[aria-current=true] td{background:var(--wb-surface)}",
  // 中栏表格行可键盘进入：焦点环画在整行上，选中态仍用 aria-current，两者不互相顶。
  ".wbvi-row:focus-visible td{box-shadow:inset 0 0 0 2px var(--wb-accent)}",
  ".wbvi-row:focus-visible{background:var(--wb-surface)}",
  ".wbvi-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:var(--wb-muted)}",
  // 宿主内置页行前的语义图标：颜色落在 svg 上（表格里的 span 会被宿主基座压成正文色）。
  ".wbvi-ico{display:inline-block;margin-right:6px;vertical-align:-2px;flex:none;color:var(--wb-muted,color-mix(in oklab,currentColor 58%,transparent))}",
  // 宿主页（.wbvi）挂在 DSH 主面板里，不在 .wb-root 之内，而 --wb-* 只在 .wb-root 上定义：
  // 不补这份映射，页面里所有 var(--wb-*) 会整条失效（边框消失、次要文字掉回正文色）。
  // 取值与 styles.cjs 的 .wb-root 保持同一份映射，这里只定义变量、不改任何布局。
  ".wbvi{--wb-line:var(--dsw-alias-border-l2,color-mix(in oklab,currentColor 16%,transparent));--wb-surface:var(--dsw-alias-bg-layer-1,color-mix(in oklab,currentColor 4%,transparent));--wb-text:var(--dsw-alias-label-primary,currentColor);--wb-card:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-layer-2,color-mix(in oklab,currentColor 6%,transparent)));--wb-accent:var(--dsw-alias-brand-primary,#11a89b);--wb-muted:var(--dsw-alias-label-secondary,color-mix(in oklab,currentColor 58%,transparent));--wb-ok:var(--dsw-alias-state-success-primary,#18a058);--wb-warn:var(--dsw-alias-state-warn-primary,var(--dsw-alias-state-warning-primary,#d48806));--wb-danger:var(--dsw-alias-state-error-primary,#e5484d)}",
  ".wbvi-tag{display:inline-block;border:1px solid var(--wb-line);border-radius:6px;padding:0 5px;font-size:12px;line-height:1.6;color:var(--wb-muted);margin-right:4px}",
  ".wbvi-tag.err{border-color:var(--wb-danger);color:var(--wb-danger)} .wbvi-tag.warn{border-color:var(--wb-warn);color:var(--wb-warn)}",
  ".wbvi-tabs{display:flex;gap:4px}",
  ".wbvi-field{display:flex;flex-direction:column;gap:4px;font-size:13px;color:var(--wb-muted);padding:8px 10px}",
  ".wbvi-field.inline{flex-direction:row;align-items:center;gap:6px;padding:0 0 6px}",
  ".wbvi-field select,.wbvi-field input{background:var(--wb-card);color:var(--wb-text);border:1px solid var(--wb-line);border-radius:8px;padding:5px 8px;font-size:13px;font-family:inherit}",
  ".wbvi-variant{border:1px solid var(--wb-line);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:4px;font-size:13px}",
  ".wbvi-variant-h{display:flex;align-items:center;gap:6px}",
  ".wbvi-variant[data-hit=true]{border-color:var(--wb-accent)}",
  ".wbvi-variant[data-ok=false]{border-color:var(--wb-danger)}",
  // 键值行（模拟器）：键固定 46% 宽，值换行而不是被 nowrap 截断。
  ".wbvi-kv{display:flex;gap:8px;font-size:13px;align-items:baseline}",
  ".wbvi-kv-k{color:var(--wb-muted);flex:0 0 46%;min-width:0}",
  ".wbvi-kv-v{flex:1;min-width:0}",
  ".wbvi-issue{display:flex;gap:8px;align-items:flex-start;font-size:13px;padding:5px 6px;border-radius:6px}",
  ".wbvi-issue:hover{background:var(--wb-surface)}",
  ".wbvi-matrix{border:1px solid var(--wb-line);border-radius:8px;overflow:auto}",
  ".wbvi-matrix table{border-collapse:collapse;font-size:12px;min-width:520px}",
  ".wbvi-matrix th,.wbvi-matrix td{padding:5px 7px;border-bottom:1px solid var(--wb-line);white-space:nowrap;text-align:center}",
  ".wbvi-matrix td.mono{text-align:left;font-family:ui-monospace,Menlo,monospace}",
  ".wbvi-matrix .hit{color:var(--wb-accent);font-weight:600}",
  // 窄档补充：搜索行、视图行、命中矩阵改成行列表（窄档不渲染 table）。
  ".wbvi-filter{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbvi-filter input{flex:1;min-width:0;background:var(--wb-card);color:inherit;border:1px solid var(--wb-line);border-radius:8px;padding:6px 9px;font-size:13px}",
  ".wbvi-filter input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbvi-hit{display:flex;align-items:center;gap:8px;padding:5px 6px;border-bottom:1px solid var(--wb-line);font-size:13px}",
  ".wbvi-hit:last-child{border-bottom:0}",
  ".wbvi-hit-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbvi-hit[data-hit=true] .wbvi-hit-name{color:var(--wb-accent);font-weight:600}",
  ".wbvi-note{padding:6px 2px;font-size:12px;line-height:1.55;color:var(--wb-muted)}",
  ".wbvi-copy-note{color:var(--wb-ok)}",
  // 分栏里的面板（state-panel / split-panel）需要能被撑满，避免空态在栏里只占一小块。
  ".wbvi-pane-b .wbstate,.wbvi .wbstate{flex:1}",
].join("\n");

module.exports = { CSS: [CSS, SplitPanel.styles.join("\n"), StatePanel.styles].join("\n") };
