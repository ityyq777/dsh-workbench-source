"use strict";
/**
 * 凭据保险箱界面样式。
 *
 * 约定：
 * 1. 颜色、边框、阴影、遮罩只用主题 token（--wb-*、--dsw-alias-*），不写死色值，
 *    浅色/深色都由宿主主题派生；hover/focus/disabled 三态在两种主题下都要可辨。
 * 2. 结构类按「页头 → 工具条 → 卡片/指标 → 表格 → 空态 → 弹层」排，视图只组合这些类，
 *    不再各页自己写行内样式。
 * 3. 共享件（secret-field / vault-lock / filter-checklist / icon-label）的样式在文件末尾合并，
 *    本文件不再重复定义它们的类。
 */
module.exports = [
  /* ---------- 根容器与文字 ---------- */
  // 间距刻度：页面/卡片/行三级，视图只引用变量，避免每处各写 14px、10px、6px 这类魔法数。
  ".wbv{display:flex;flex-direction:column;gap:var(--wbv-gap-page,14px);flex:1;min-height:100%;overflow:auto;padding:2px;font-size:13px;line-height:1.5;color:inherit;--wbv-gap-page:14px;--wbv-gap-card:10px;--wbv-gap-row:6px}",
  ".wbv h2,.wbv h3{margin:0}",
  ".wbv-muted{color:var(--wb-muted)}",
  ".wbv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wbv-inline{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}",
  ".wbv-grow{flex:1 1 auto;min-width:0}",
  ".wbv-stack{display:flex;flex-direction:column;gap:10px;min-width:0}",

  /* ---------- 页头 ---------- */
  ".wbv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}",
  ".wbv-head-main{display:flex;flex-direction:column;gap:3px;min-width:0}",
  ".wbv-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
  ".wbv-title{display:flex;align-items:center;gap:8px;margin:0;font-size:17px;font-weight:650;line-height:1.25}",
  /* 页头计数：只在标题行里做小号说明，不再往回长一个和 tab 重复的大标题。 */
  ".wbv-count{font-size:11.5px;font-weight:500;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
  ".wbv-sub{margin:0;font-size:12px;color:var(--wb-muted);max-width:76ch}",
  ".wbv-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",

  /* ---------- 工具条 ---------- */
  ".wbv-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  ".wbv-toolbar>.wbv-search{flex:0 1 260px;width:260px;max-width:100%}",
  ".wbv-toolbar>.wbv-select{flex:0 0 auto;width:auto;min-width:120px}",
  ".wbv-toolbar-tail{flex:1 1 auto}",
  // 类型筛选下拉（共享 search-picker）：外形对齐同排的搜索框/下拉，浮层只用主题 token。
  ".wbv-filter{position:relative;display:inline-flex;flex:none;min-width:0}",
  ".wbv-filter-btn{display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;min-height:30px;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}",
  ".wbv-filter-btn:hover:enabled{border-color:color-mix(in srgb,var(--wb-accent) 52%,var(--wb-border))}",
  ".wbv-filter-btn.on{border-color:color-mix(in srgb,var(--wb-accent) 62%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 9%,var(--wb-surface))}",
  ".wbv-filter-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbv-filter-menu{position:absolute;z-index:60;top:calc(100% + 6px);left:0;width:236px;max-height:320px;overflow:auto;padding:8px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);box-shadow:0 14px 34px color-mix(in srgb,var(--wb-muted) 32%,transparent)}",

  /* ---------- 按钮 ---------- */
  ".wbv-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:30px;padding:0 11px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);color:inherit;font:inherit;font-size:12.5px;white-space:nowrap;cursor:pointer;transition:background 140ms ease,border-color 140ms ease,color 140ms ease}",
  ".wbv-btn:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 8%,var(--wb-card));border-color:color-mix(in srgb,var(--wb-accent) 52%,var(--wb-border))}",
  ".wbv-btn:active:enabled{background:color-mix(in srgb,var(--wb-accent) 14%,var(--wb-card))}",
  ".wbv-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbv-btn:disabled{opacity:.45;cursor:not-allowed}",
  ".wbv-btn.wbv-slot-icon{width:28px;min-height:26px;padding:0;flex:none}",
  ".wbv-btn.wbv-slot-icon svg{flex:none}",
  ".wbv-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted);font-weight:600}",
  ".wbv-btn.primary:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 86%,var(--wb-muted));border-color:transparent}",
  ".wbv-btn.primary:active:enabled{background:color-mix(in srgb,var(--wb-accent) 78%,var(--wb-muted))}",
  ".wbv-btn.danger{color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 42%,var(--wb-border))}",
  ".wbv-btn.danger:hover:enabled{background:color-mix(in srgb,var(--wb-danger) 10%,var(--wb-card));border-color:color-mix(in srgb,var(--wb-danger) 60%,var(--wb-border))}",
  ".wbv-btn.ghost{min-height:26px;padding:0 6px;background:transparent;border-color:transparent;color:var(--wb-muted)}",
  ".wbv-btn.ghost:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 10%,transparent);border-color:transparent;color:var(--wb-accent)}",
  ".wbv-btn.wbv-delete{color:var(--wb-danger)}",
  ".wbv-btn.ghost.wbv-delete:hover:enabled{background:color-mix(in srgb,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}",
  ".wbv-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--wb-muted);cursor:pointer;flex:none}",
  ".wbv-icon-btn:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 10%,transparent);color:var(--wb-accent)}",
  ".wbv-icon-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbv-icon-btn:disabled{opacity:.45;cursor:not-allowed}",

  /* ---------- 表单 ---------- */
  ".wbv-field{display:flex;flex-direction:column;gap:5px;min-width:0}",
  ".wbv-row>.wbv-field{flex:1 1 200px}",
  ".wbv-label{font-size:11.5px;font-weight:600;color:var(--wb-muted)}",
  ".wbv-hint{font-size:11px;color:var(--wb-muted);line-height:1.45}",
  ".wbv-input,.wbv-select,.wbv-textarea{box-sizing:border-box;width:100%;min-height:30px;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12.5px}",
  ".wbv-input::placeholder,.wbv-textarea::placeholder{color:var(--wb-muted);opacity:.8}",
  ".wbv-input:focus-visible,.wbv-select:focus-visible,.wbv-textarea:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;border-color:transparent}",
  ".wbv-input:disabled,.wbv-select:disabled,.wbv-textarea:disabled{opacity:.6;cursor:not-allowed}",
  ".wbv-textarea{min-height:76px;resize:vertical}",
  ".wbv input[type=checkbox],.wbv input[type=radio]{accent-color:var(--wb-accent);width:15px;height:15px;margin:0;flex:none;cursor:pointer}",
  // 锁定页的次级入口：纯文字链接，不能用「图标 + 长文案」的按钮标签（文字会被视觉隐藏）。
  ".wbv-btn.wbv-forgot{align-self:flex-start;padding:2px 0;border:0;background:transparent;color:var(--wb-muted);font-size:12px;text-decoration:underline;text-underline-offset:2px}",
  ".wbv-btn.wbv-forgot:hover{color:var(--wb-accent)}",
  /* 类型多选（kinds.cjs）用；站点「凭据集组」弹窗已改用共享 filter-checklist，不再走这两条 */
  ".wbv-check-list{display:flex;flex-wrap:wrap;gap:6px 14px;margin:2px 0}",
  ".wbv-check{display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;min-height:24px}",
  ".wbv-check-text{display:inline-flex;align-items:center;gap:5px}",
  ".wbv-check svg{color:var(--wb-muted)}",
  ".wbv-check:has(input:disabled){opacity:.6;cursor:not-allowed}",
  /* 凭据集弹窗：颜色预览（第三步「新建凭据」已移除，类型网格样式一并删掉） */
  ".wbv-choice{display:flex;align-items:flex-start;gap:9px;padding:9px 10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);cursor:pointer}",
  ".wbv-choice:hover{border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border))}",
  ".wbv-choice:has(input:checked){border-color:var(--wb-accent);background:color-mix(in srgb,var(--wb-accent) 8%,var(--wb-surface))}",
  /* 重建引导：说明清单与入口只作次级提示，不能抢解锁按钮的视觉重心 */
  ".wbv-reset-hint{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 0;font-size:12px}",
  ".wbv-guide{margin:0;padding-left:18px;font-size:12px;line-height:1.7;color:var(--wb-muted)}",
  ".wbv-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}",
  ".wbv-form-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:12px}",
  ".wbv-choice-text{display:flex;flex-direction:column;gap:2px;min-width:0}",
  ".wbv-choice-title{font-size:12.5px;font-weight:600}",
  ".wbv-choice-desc{font-size:11.5px;color:var(--wb-muted);line-height:1.45}",

  /* ---------- 提示 ---------- */
  ".wbv-notice{display:flex;align-items:flex-start;gap:7px;border:1px solid color-mix(in srgb,var(--wb-accent) 35%,var(--wb-border));border-radius:9px;padding:8px 11px;font-size:12px;line-height:1.5;background:color-mix(in srgb,var(--wb-accent) 7%,transparent);color:inherit}",
  ".wbv-notice>svg{flex:none;margin-top:1px}",
  ".wbv-notice-text{min-width:0}",
  ".wbv-notice.error{border-color:color-mix(in srgb,var(--wb-danger) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-danger) 9%,transparent);color:var(--wb-danger)}",
  ".wbv-notice.ok{border-color:color-mix(in srgb,var(--wb-ok) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-ok) 9%,transparent);color:var(--wb-ok)}",
  ".wbv-notice.warn{border-color:color-mix(in srgb,var(--wb-warn) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-warn) 9%,transparent);color:var(--wb-warn)}",

  /* ---------- 卡片与指标 ---------- */
  ".wbv-card{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);padding:14px;min-width:0}",
  ".wbv-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}",
  ".wbv-card-title{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:650;margin:0}",
  ".wbv-card-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
  /* 卡片内的次级分区标题（如「挂靠凭据集组」）：比卡片标题小一档，带语义图标。 */
  ".wbv-section-title{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;margin:14px 0 7px}",
  ".wbv-section-title>svg{flex:none;color:var(--wb-accent)}",
  ".wbv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}",
  ".wbv-stat{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface);min-width:0}",
  ".wbv-stat-label{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--wb-muted)}",
  ".wbv-stat-value{font-size:22px;font-weight:650;line-height:1.15;font-variant-numeric:tabular-nums}",
  ".wbv-stat-hint{font-size:11px;color:var(--wb-muted);line-height:1.4}",

  /* ---------- 表格 ---------- */
  ".wbv-table-wrap{max-width:100%;overflow:auto;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
  ".wbv-table-wrap:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbv-table{width:100%;border-collapse:collapse;font-size:12.5px}",
  ".wbv-table th{position:sticky;top:0;z-index:1;padding:9px 12px;text-align:left;white-space:nowrap;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--wb-muted);background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
  ".wbv-table td{padding:10px 12px;text-align:left;vertical-align:middle;border-bottom:1px solid var(--wb-line)}",
  ".wbv-table tbody tr:last-child td{border-bottom:none}",
  ".wbv-table tbody tr:hover{background:color-mix(in srgb,var(--wb-accent) 5%,transparent)}",
  ".wbv-table .wbv-right{text-align:right}",
  ".wbv-table td.wbv-table-empty{padding:26px 12px;text-align:center;color:var(--wb-muted)}",
  ".wbv-table code{font-size:11px;color:var(--wb-muted)}",
  ".wbv-table .wbv-actions{display:flex;align-items:center;gap:2px;justify-content:flex-end;flex-wrap:wrap}",
  ".wbv-table .wbv-cell-main{font-weight:600}",
  ".wbv-table .wbv-note-cell{max-width:220px;overflow-wrap:anywhere}",
  ".wbv-note-row{display:flex;align-items:center;gap:8px;margin-bottom:6px}",
  ".wbv-note-name{flex:none;max-width:38%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--wb-muted)}",
  ".wbv-note-row .wbv-input{flex:1;min-width:0}",
  ".wbv-table .wbv-cell-sub{font-size:11px;color:var(--wb-muted)}",

  /* ---------- 空态 ---------- */
  ".wbv-empty{padding:26px 16px;text-align:center;color:var(--wb-muted);font-size:12.5px;border:1px dashed var(--wb-border);border-radius:12px}",
  ".wbv-empty-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 16px;text-align:center;border:1px dashed var(--wb-border);border-radius:12px;background:var(--wb-card)}",
  ".wbv-empty-icon{display:inline-flex;color:var(--wb-muted)}",
  ".wbv-empty-icon svg{display:block}",
  ".wbv-empty-title{font-size:14px;font-weight:600}",
  ".wbv-empty-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px}",

  /* ---------- 弹层 ---------- */
  // 遮罩比之前更深并模糊背后内容：半透明主题下，背后凭据列表的文字不应可辨认。
  // 分阶段弹窗另有共享层 .wbctl-mask 兜底（见 lib/staged-dialog.cjs），这里让普通确认弹窗同一观感。
  ".wbv-modal{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:18px;background:color-mix(in srgb,var(--wb-muted) 55%,transparent);backdrop-filter:blur(4px)}",
  ".wbv-modal-box{display:flex;flex-direction:column;gap:12px;width:min(540px,100%);max-height:88vh;padding:16px;border:1px solid var(--wb-border);border-radius:14px;background:var(--wb-card);box-shadow:0 18px 50px color-mix(in srgb,var(--wb-muted) 32%,transparent);outline:none}",
  ".wbv-modal-box:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
  ".wbv-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}",
  ".wbv-modal-title{display:flex;align-items:center;gap:6px;margin:0;font-size:15px;font-weight:650;line-height:1.3}",
  ".wbv-modal-sub{margin:0;font-size:12px;color:var(--wb-muted);line-height:1.5}",
  ".wbv-modal-body{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto}",
  ".wbv-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:2px}",
  ".wbv-modal-foot .wbv-grow{flex:1 1 auto}",

  /* ---------- 分栏、列表、标签 ---------- */
  ".wbv-split{display:grid;grid-template-columns:minmax(240px,.9fr) minmax(0,1.6fr);gap:12px;align-items:start}",
  ".wbv-list{display:flex;flex-direction:column;gap:6px;min-width:0;align-self:start;position:sticky;top:12px}",
  ".wbv-list>.wbv-search{flex:none;width:100%}",
  ".wbv-list-body{display:flex;flex-direction:column;gap:6px;min-height:0;overflow:auto;padding-right:4px;flex:1 1 auto}",
  ".wbv-list>.wbp-pager{flex:none;margin-top:auto}",
  ".wbv-item{display:flex;flex-direction:column;gap:3px;padding:9px 10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);cursor:pointer;text-align:left;color:inherit;font:inherit}",
  ".wbv-item:hover{border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 5%,var(--wb-card))}",
  ".wbv-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbv-item.on{border-color:var(--wb-accent);box-shadow:inset 3px 0 0 var(--wb-accent)}",
  ".wbv-item:disabled{opacity:.55;cursor:not-allowed}",
  ".wbv-item-top{display:flex;align-items:center;gap:8px;min-width:0}",
  ".wbv-item-icon{flex:none;color:var(--wb-muted)}",
  ".wbv-item.on .wbv-item-icon{color:var(--wb-accent)}",
  ".wbv-item-title{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbv-item-sub{font-size:11px;color:var(--wb-muted);line-height:1.4}",
  ".wbv-dot{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none;background:var(--wb-accent)}",
  ".wbv-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
  ".wbv-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border:1px solid var(--wb-border);border-radius:999px;background:var(--wb-surface);font-size:11px;line-height:1.6;max-width:100%}",
  ".wbv-chip>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbv-pill{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:999px;font-size:11px;line-height:1.7;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:inherit;white-space:nowrap}",
  ".wbv-pill>svg{flex:none}",
  ".wbv-pill-text{min-width:0}",
  ".wbv-pill.ok{background:color-mix(in srgb,var(--wb-ok) 16%,transparent);color:var(--wb-ok)}",
  ".wbv-pill.warn{background:color-mix(in srgb,var(--wb-warn) 18%,transparent);color:var(--wb-warn)}",
  ".wbv-pill.bad{background:color-mix(in srgb,var(--wb-danger) 16%,transparent);color:var(--wb-danger)}",
  /* 凭据类型一色一类：八种类型各取一个色相，全部由主题 token 混出（不写死颜色）。
     文字色与 currentColor 混合，浅色/深色主题下都能保持对比度。
     注意：宿主对 .wbv-pill 还有一条通用规则（`.wb-root .wbv-pill{background:currentColor 5%;color:inherit}`，
     packages/shell/client/styles.cjs），它与这里的类选择器同特异度且后注入，会把类型底色和文字全部盖掉，
     只剩 inset 色环——这就是「颜色区分不明显」的根因。所以类型色规则一律挂在 `.wb-root` 下（0,3,0），
     稳压宿主的通用 pill 外观。 */
  ".wb-root .wbv-pill.k-password{--wb-kind:var(--wb-accent)}",
  ".wb-root .wbv-pill.k-account{--wb-kind:var(--dsw-alias-state-business-primary,color-mix(in srgb,var(--wb-accent) 45%,var(--wb-ok)))}",
  ".wb-root .wbv-pill.k-token{--wb-kind:var(--wb-ok)}",
  ".wb-root .wbv-pill.k-app_password{--wb-kind:color-mix(in srgb,var(--wb-ok) 55%,var(--wb-warn))}",
  ".wb-root .wbv-pill.k-phone{--wb-kind:var(--wb-warn)}",
  ".wb-root .wbv-pill.k-id_card{--wb-kind:var(--wb-danger)}",
  ".wb-root .wbv-pill.k-text{--wb-kind:color-mix(in srgb,var(--wb-accent) 55%,var(--wb-muted))}",
  ".wb-root .wbv-pill.k-other{--wb-kind:var(--wb-muted)}",
  ".wb-root .wbv-pill[class*=' k-']{background:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 18%,transparent);border-color:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 34%,var(--wb-border));color:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 82%,currentColor);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 22%,transparent)}",

  /* ---------- 明文与代码块 ---------- */
  // 文本类型可存整段多行内容：保留换行并允许滚动，复制口径不变（文案仍取纯文本）。
  ".wbv-secret{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;white-space:pre-wrap;word-break:break-word;padding:10px 12px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);max-height:280px;overflow:auto}",
  ".wbv-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;white-space:pre-wrap;word-break:break-word;padding:10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);max-height:320px;overflow:auto}",
  ".wbv-scroll{max-height:220px;overflow:auto;padding:8px;border:1px solid var(--wb-border);border-radius:9px}",

  /* ---------- 窄屏 ---------- */
  ":where([data-wb-lt900]) .wbv-split{grid-template-columns:1fr}:where([data-wb-lt900]) .wbv-list{position:static;max-height:none}:where([data-wb-lt900]) .wbv-list-body{overflow:visible}:where([data-wb-lt900]) .wbv-head{flex-direction:column;align-items:stretch}:where([data-wb-lt900]) .wbv-head-actions{justify-content:flex-start}:where([data-wb-lt900]) .wbv-toolbar>.wbv-search{flex:1 1 100%;width:100%}",
  /* 窄屏：凭据表只保留主列与操作列，类型、最近使用下放到详情；所属凭据集改在操作按钮的弹窗里看。 */
  ":where([data-wb-lt600]) .wbv-c-kind, :where([data-wb-lt600]) .wbv-c-used{display:none}:where([data-wb-lt600]) "
    + ".wbv-table th, :where([data-wb-lt600]) .wbv-table td{padding:8px 9px}:where([data-wb-lt600]) "
    + ".wbv-table td{overflow-wrap:anywhere}:where([data-wb-lt600]) "
    + ".wbv-table .wbv-actions{flex-wrap:nowrap;gap:0}:where([data-wb-lt600]) .wbv-table .wbv-actions .wbv-btn{padding-left:6px;padding-right:6px;white-space:nowrap;font-size:12px}:where([data-wb-lt600]) /* 名称列可以换行，但不要因为操作列变宽被挤成竖排 */.wbv-cell-main{overflow-wrap:anywhere;min-width:88px}:where([data-wb-lt600]) "
    + ".wbv-toolbar>.wbv-search{flex:1 1 100%;width:100%}:where([data-wb-lt600]) "
    + ".wbv-form-grid{grid-template-columns:minmax(0,1fr)}:where([data-wb-lt600]) "
    + ".wbv-stats{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}",
].concat(require("../../../lib/stepper.cjs").styles, require("../../../lib/staged-dialog.cjs").styles).concat(require("../../../lib/vault-lock.cjs").create({ prefix: "wbv" }).styles()).concat(require("../../../lib/filter-checklist-styles.cjs"), require("../../../lib/list-pager.cjs").styles).concat(require("../../../lib/client-base-styles.cjs").secretFieldStyles, require("../../../lib/icon-label.cjs").styles, require("../../../lib/switch.cjs").styles);
