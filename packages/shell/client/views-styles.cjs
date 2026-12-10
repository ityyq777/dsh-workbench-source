"use strict";
/**
 * 「视图注册总览」页的样式：宽档三栏表格 + 窄档清单的少量补充。
 *
 * 为什么把样式从这里单拎出来：页面组件马上要按屏宽切成多个壳，壳只负责结构，
 * 样式仍是一份，避免三档各写一套。原文件里的两条 `@container wbvi` 是「用容器宽度
 * 改列数」的旧办法，与「一档一个壳」冲突，已经删掉——列集合只由壳决定。
 */
var CSS = [
  ".wbvi{display:flex;flex-direction:column;gap:12px;min-height:0;flex:1}",
  ".wbvi-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px}",
  ".wbvi-chip{border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);border-radius:999px;padding:3px 10px;font-size:12px}",
  ".wbvi-chip[aria-pressed=true]{border-color:var(--wb-accent);color:var(--wb-accent)}",
  ".wbvi-chip.err{color:var(--wb-danger)} .wbvi-chip.warn{color:var(--wb-warn)}",
  ".wbvi-body{display:grid;grid-template-columns:220px minmax(0,1fr) minmax(0,1.1fr);gap:12px;min-height:0;flex:1}",
  ".wbvi-pane{border:1px solid var(--wb-line);border-radius:10px;background:var(--wb-card);display:flex;flex-direction:column;min-height:0;overflow:hidden}",
  ".wbvi-pane-h{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);font-size:12px;color:var(--wb-muted)}",
  ".wbvi-pane-b{overflow:auto;padding:6px;display:flex;flex-direction:column;gap:4px;min-height:0}",
  ".wbvi-item{display:flex;align-items:center;gap:8px;text-align:left;border:1px solid transparent;background:transparent;color:var(--wb-text);border-radius:8px;padding:6px 8px;font-size:13px;cursor:pointer}",
  ".wbvi-item:hover{background:var(--wb-surface)} .wbvi-item[aria-current=true]{border-color:var(--wb-accent);background:var(--wb-surface)}",
  ".wbvi-item small{color:var(--wb-muted);font-size:11px}",
  ".wbvi-grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbvi-dot{width:7px;height:7px;border-radius:50%;background:var(--wb-line);flex:0 0 auto}",
  ".wbvi-dot.err{background:var(--wb-danger)} .wbvi-dot.warn{background:var(--wb-warn)} .wbvi-dot.ok{background:var(--wb-ok)}",
  ".wbvi-table{width:100%;border-collapse:collapse;font-size:12px}",
  ".wbvi-table th,.wbvi-table td{text-align:left;padding:5px 6px;border-bottom:1px solid var(--wb-line);vertical-align:top}",
  ".wbvi-table th{color:var(--wb-muted);font-weight:500;position:sticky;top:0;background:var(--wb-card)}",
  ".wbvi-row{cursor:pointer} .wbvi-row[aria-current=true] td{background:var(--wb-surface)}",
  ".wbvi-mono{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;color:var(--wb-muted)}",
  ".wbvi-tag{display:inline-block;border:1px solid var(--wb-line);border-radius:6px;padding:0 5px;font-size:11px;color:var(--wb-muted);margin-right:4px}",
  ".wbvi-tag.err{border-color:var(--wb-danger);color:var(--wb-danger)} .wbvi-tag.warn{border-color:var(--wb-warn);color:var(--wb-warn)}",
  ".wbvi-tabs{display:flex;gap:4px}",
  ".wbvi-field{display:flex;flex-direction:column;gap:4px;font-size:12px;color:var(--wb-muted);padding:8px 10px}",
  ".wbvi-field select,.wbvi-field input{background:var(--wb-card);color:var(--wb-text);border:1px solid var(--wb-line);border-radius:8px;padding:5px 8px;font-size:12px}",
  ".wbvi-variant{border:1px solid var(--wb-line);border-radius:8px;padding:7px 9px;display:flex;flex-direction:column;gap:4px;font-size:12px}",
  ".wbvi-variant[data-hit=true]{border-color:var(--wb-accent)}",
  ".wbvi-variant[data-ok=false]{border-color:var(--wb-danger)}",
  ".wbvi-empty{padding:18px 10px;color:var(--wb-muted);font-size:12px;text-align:center}",
  ".wbvi-issue{display:flex;gap:8px;align-items:flex-start;font-size:12px;padding:5px 6px;border-radius:6px}",
  ".wbvi-issue:hover{background:var(--wb-surface)}",
  ".wbvi-matrix{border:1px solid var(--wb-line);border-radius:8px;overflow:auto}",
  ".wbvi-matrix table{border-collapse:collapse;font-size:11px;min-width:520px}",
  ".wbvi-matrix th,.wbvi-matrix td{padding:4px 6px;border-bottom:1px solid var(--wb-line);white-space:nowrap;text-align:center}",
  ".wbvi-matrix td.mono{text-align:left;font-family:ui-monospace,Menlo,monospace}",
  ".wbvi-matrix .hit{color:var(--wb-accent);font-weight:600}",
  // 窄档补充：搜索行、视图行、命中矩阵改成行列表（窄档不渲染 table）。
  ".wbvi-filter{flex:none;display:flex;align-items:center;gap:8px;padding:8px 10px;background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbvi-filter input{flex:1;min-width:0;background:var(--wb-card);color:inherit;border:1px solid var(--wb-line);border-radius:8px;padding:6px 9px;font-size:13px}",
  ".wbvi-filter input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbvi-hit{display:flex;align-items:center;gap:8px;padding:5px 6px;border-bottom:1px solid var(--wb-line);font-size:12px}",
  ".wbvi-hit:last-child{border-bottom:0}",
  ".wbvi-hit-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
  ".wbvi-hit[data-hit=true] .wbvi-hit-name{color:var(--wb-accent);font-weight:600}",
  ".wbvi-note{padding:6px 2px;font-size:12px;line-height:1.5;color:var(--wb-muted)}",
  ".wbvi-copy-note{color:var(--wb-ok)}",
].join("\n");

module.exports = { CSS: CSS };
