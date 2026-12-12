"use strict";
/**
 * 资源页样式：基础层复用宿主共享的 client-base-styles（wbr 前缀），
 * 这里只补资源页独有的工具栏、表格操作列、弹层、预览与传输队列。
 * 颜色一律取主题 token，不写字面色值；浅色/深色共用一套规则。
 */
var base = require("../../../../addons/lib/client-base-styles.cjs")("wbr");

var CSS = base
  .concat([
    // 页内页签：胶囊分段，贴在页头下方
    ".wbr-tabs{display:inline-flex;align-self:flex-start;gap:2px;padding:3px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface)}",
    ".wbr-tab{border:0;background:transparent;color:var(--wb-muted);border-radius:6px;padding:5px 14px;font:inherit;font-size:12px;cursor:pointer}",
    ".wbr-tab:hover{color:var(--wb-text)}",
    ".wbr-tab.is-active{background:var(--wb-card);color:var(--wb-text);box-shadow:0 1px 2px color-mix(in oklab,var(--wb-muted) 18%,transparent)}",
    ".wbr-crumb{display:inline-flex;align-items:center;gap:2px;min-width:0;font-size:12px;flex-wrap:wrap}",
    ".wbr-crumb .wbr-link{height:24px;padding:0 5px;border-radius:6px;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:12px;cursor:pointer}",
    ".wbr-crumb .wbr-link:hover{background:var(--wb-line);color:var(--wb-text)}",
    ".wbr-empty-ico{display:flex;color:var(--wb-muted)}",
    ".wbr-vrow{font-size:11px;line-height:1.5}",
    ".wbr-trash-row{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}",
    ".wbr-close{width:26px;height:26px;display:inline-flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--wb-muted);cursor:pointer;font-size:16px;line-height:1}",
    ".wbr-close:hover{background:var(--wb-line);color:var(--wb-text)}",
    // 工具栏
    ".wbr-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".wbr-toolbar .wbr-spacer{flex:1 1 auto}",
    ".wbr-search{width:min(280px,34vw);min-height:28px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;padding:0 10px;font:inherit;font-size:12px}",
    ".wbr-search:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
    ".wbr-btn.ghost{border-color:transparent;background:transparent}",
    ".wbr-btn.ghost:hover:not(:disabled){background:var(--wb-line)}",
    ".wbr-btn.is-danger{color:var(--wb-danger)}",
    ".wbr-btn.is-danger:hover:not(:disabled){border-color:var(--wb-danger)}",
    ".wbr-btn.primary:hover:not(:disabled){filter:brightness(1.06)}",
    ".wbr-icon-btn.danger:hover{color:var(--wb-danger);border-color:var(--wb-danger)}",
    // 选择条
    ".wbr-selbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;padding:6px 10px;border:1px solid color-mix(in oklab,var(--wb-accent) 30%,var(--wb-border));border-radius:9px;background:color-mix(in oklab,var(--wb-accent) 8%,transparent);font-size:12px}",
    ".wbr-selbar .wbr-selcount{font-weight:600}",
    // 表格
    ".wbr-table-wrap{border:1px solid var(--wb-border);border-radius:11px;background:var(--wb-surface);overflow:hidden;display:flex;flex-direction:column;min-height:0;flex:1}",
    ".wbr-table-scroll{overflow:auto;min-height:0;flex:1}",
    ".wbr-table thead th{position:sticky;top:0;z-index:1;background:var(--wb-card);border-bottom:1px solid var(--wb-border);font-size:11px;letter-spacing:.02em;text-transform:none}",
    ".wbr-table td{padding:8px 10px;font-size:12px;vertical-align:middle}",
    ".wbr-table th{padding:8px 10px}",
    ".wbr-table tbody tr.is-selected{background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
    ".wbr-col-check{width:34px}",
    ".wbr-col-size{width:92px;white-space:nowrap;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
    ".wbr-col-state{width:108px;white-space:nowrap}",
    ".wbr-col-act{width:210px;white-space:nowrap;text-align:right}",
    ".wbr-name{display:inline-flex;align-items:center;gap:8px;min-width:0;max-width:100%;border:0;background:transparent;color:inherit;font:inherit;font-size:12px;text-align:left;cursor:pointer;padding:2px 0}",
    ".wbr-name:hover{color:var(--wb-accent)}",
    ".wbr-name span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".wbr-name-ico{display:inline-flex;flex:0 0 auto;color:var(--wb-muted)}",
    ".wbr-name.is-dir .wbr-name-ico{color:var(--wb-accent)}",
    ".wbr-act{display:inline-flex;gap:2px;justify-content:flex-end;flex-wrap:wrap}",
    ".wbr-act .wbr-link{display:inline-flex;align-items:center;height:24px;padding:0 6px;border-radius:6px;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:12px;cursor:pointer}",
    ".wbr-act .wbr-link:hover{background:var(--wb-line);color:var(--wb-text)}",
    ".wbr-act .wbr-link.is-danger:hover{color:var(--wb-danger);background:color-mix(in oklab,var(--wb-danger) 10%,transparent)}",
    ".wbr-act .wbr-link.is-accent{color:var(--wb-accent)}",
    // 空态与底部
    ".wbr-empty-state{display:flex;flex-direction:column;align-items:center;gap:10px;padding:44px 20px;text-align:center;border:1px dashed var(--wb-border);border-radius:11px;background:var(--wb-surface)}",
    ".wbr-empty-title{font-size:14px;font-weight:650;margin:0}",
    ".wbr-empty-body{font-size:12px;color:var(--wb-muted);margin:0;max-width:46ch;line-height:1.6}",
    ".wbr-foot{display:flex;align-items:center;gap:10px;flex-wrap:wrap;color:var(--wb-muted);font-size:12px}",
    ".wbr-foot .wbr-grow{flex:1 1 auto}",
    ".wbr-quiet{color:var(--wb-muted)}",
    ".wbr-note{margin:0;padding:6px 10px;border-radius:8px;font-size:12px;background:var(--wb-line);color:var(--wb-muted)}",
    ".wbr-note.is-danger{background:color-mix(in oklab,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}",
    ".wbr-note.is-ok{background:color-mix(in oklab,var(--wb-ok) 10%,transparent);color:var(--wb-ok)}",
    // 窄档卡片
    ".wbr-cards{display:flex;flex-direction:column;gap:8px}",
    ".wbr-card{display:flex;flex-direction:column;gap:6px;padding:11px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface)}",
    ".wbr-card-top{display:flex;align-items:center;gap:8px;justify-content:space-between}",
    ".wbr-card-actions{display:flex;gap:2px;flex-wrap:wrap}",
    // 弹层
    ".wbr-mask{position:fixed;inset:0;z-index:90;display:flex;align-items:flex-start;justify-content:center;padding:8vh 16px 24px;background:color-mix(in oklab,var(--wb-muted) 42%,transparent);backdrop-filter:blur(2px)}",
    ".wbr-dialog{width:min(520px,100%);max-height:82vh;display:flex;flex-direction:column;border:1px solid var(--wb-border);border-radius:14px;background:var(--wb-card);box-shadow:0 24px 64px color-mix(in oklab,var(--wb-muted) 45%,transparent);overflow:hidden}",
    ".wbr-dialog.is-wide{width:min(760px,100%)}",
    ".wbr-dialog-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:13px 16px;border-bottom:1px solid var(--wb-line)}",
    ".wbr-dialog-title{font-size:14px;font-weight:650;margin:0}",
    ".wbr-dialog-body{display:flex;flex-direction:column;gap:12px;padding:14px 16px;overflow:auto}",
    ".wbr-dialog-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 16px;border-top:1px solid var(--wb-line)}",
    // 表单
    ".wbr-stack{display:flex;flex-direction:column;gap:12px;min-width:0}",
    ".wbr-field-label{font-size:12px;font-weight:600}",
    ".wbr-field-hint{font-size:11px;color:var(--wb-muted);line-height:1.5;margin:0}",
    ".wbr-input.is-invalid{border-color:var(--wb-danger)}",
    ".wbr-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}",
    ".wbr-toggle{display:flex;align-items:center;gap:8px;font-size:12px}",
    ".wbr-toggle input{accent-color:var(--wb-accent)}",
    ".wbr-inline{display:flex;align-items:center;gap:8px;min-width:0}",
    ".wbr-mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px}",
    // 传输队列与状态卡
    ".wbr-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}",
    ".wbr-kpi-card{border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:10px 12px;display:flex;flex-direction:column;gap:4px}",
    ".wbr-kpi-card b{font-size:19px;font-variant-numeric:tabular-nums}",
    ".wbr-kpi-card span{font-size:11px;color:var(--wb-muted)}",
    ".wbr-panel{border:1px solid var(--wb-border);border-radius:11px;background:var(--wb-surface);padding:12px;display:flex;flex-direction:column;gap:10px}",
    ".wbr-panel-h{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap}",
    ".wbr-panel-h h3{font-size:13px;font-weight:650;margin:0}",
    ".wbr-progress{height:4px;border-radius:999px;background:var(--wb-line);overflow:hidden;min-width:80px}",
    ".wbr-progress i{display:block;height:100%;background:var(--wb-accent)}",
    // 预览
    ".wbr-preview-img{max-width:100%;max-height:58vh;object-fit:contain;border-radius:10px;background:var(--wb-surface)}",
    ".wbr-preview-player{width:100%;max-height:58vh;border-radius:10px;background:var(--wb-surface)}",
    ".wbr-preview-frame{width:100%;height:58vh;border:0;border-radius:10px;background:var(--wb-surface)}",
    ".wbr-preview-text{max-height:58vh;overflow:auto;margin:0;padding:12px;border-radius:10px;background:var(--wb-line);color:var(--wb-text);font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:12px;line-height:1.65;white-space:pre-wrap;overflow-wrap:anywhere}",
    ".wbr-preview-meta{display:flex;align-items:center;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--wb-muted)}",
    // 吐司
    ".wbr-toast{position:fixed;right:18px;bottom:18px;z-index:95;max-width:min(420px,80vw);padding:9px 13px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);box-shadow:0 12px 32px color-mix(in oklab,var(--wb-muted) 35%,transparent);font-size:12px}",
  ])
  .join("\n");

module.exports = { CSS: CSS };
