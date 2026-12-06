"use strict";
/**
 * 弹幕插件的页面样式。
 * 基础类名来自共享 baseStyles("wbdm")，这里只补弹幕专属的排版与控件外观；
 * 颜色一律走主题 token，浅色/深色都由 DSH 主题驱动。
 */
var baseStyles = require("../../lib/client-base-styles.cjs");
// 共享开关控件的样式（wbctl-*），随本插件样式表一起注入。
var SW = require("../../lib/switch.cjs");
// 共享数字输入控件的样式（wbctl-num*），同样随本插件样式表注入。
var NF = require("../../lib/number-field.cjs");

function pageStyles() {
  return [
    /* 页面骨架：hero 一行，下面是卡片 */
    ".wbdm-wrap{display:flex;flex-direction:column;gap:14px;padding:18px 20px 28px;height:100%;box-sizing:border-box;overflow:auto}",
    ".wbdm-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap}",
    ".wbdm-hero-main{min-width:0}",

    /* 右侧指标卡 */
    ".wbdm-kpis{display:flex;gap:8px;flex-wrap:wrap}",
    ".wbdm-kpi{min-width:82px;padding:8px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
    ".wbdm-kpi-v{font-size:19px;font-weight:700;line-height:1.15;letter-spacing:-.01em}",
    ".wbdm-kpi-l{margin-top:3px;font-size:11px;color:var(--wb-muted)}",

    /* 卡片 */
    ".wbdm-card{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);padding:14px 16px}",
    ".wbdm-card-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}",
    ".wbdm-card-t{font-size:13px;font-weight:650}",
    ".wbdm-card-s{font-size:11px;color:var(--wb-muted)}",

    /* 添加区 */
    ".wbdm-textarea{display:block;width:100%;box-sizing:border-box;min-height:62px;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);color:inherit;font:inherit;font-size:13px;line-height:1.55;resize:vertical}",
    ".wbdm-textarea::placeholder{color:var(--wb-muted)}",
    ".wbdm-textarea:focus-visible{outline:none;border-color:var(--wb-accent);box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
    ".wbdm-tones{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-right:auto}",
    ".wbdm-tone{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border:1px solid var(--wb-border);border-radius:999px;background:transparent;color:var(--wb-muted);font-size:11px;line-height:1.6;cursor:pointer}",
    ".wbdm-tone:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
    ".wbdm-tone.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
    ".wbdm-dot{width:6px;height:6px;border-radius:50%;background:var(--wb-muted);flex:none}",
    ".wbdm-dot.accent{background:var(--wb-accent)}",
    ".wbdm-dot.success{background:var(--wb-ok)}",
    ".wbdm-dot.warn{background:var(--wb-warn)}",
    ".wbdm-dot.danger{background:var(--wb-danger)}",
    ".wbdm-counter{font-size:11px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",

    /* 按钮 */
    ".wbdm-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 12px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);color:inherit;font-size:12px;line-height:1.6;cursor:pointer}",
    ".wbdm-btn:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
    ".wbdm-btn.primary{border-color:var(--wb-accent);background:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
    ".wbdm-btn.primary:hover{opacity:.9;color:var(--dsw-alias-label-primary-inverted)}",
    ".wbdm-btn:disabled{opacity:.45;cursor:not-allowed}",
    ".wbdm-btn.primary:disabled{background:var(--wb-border);border-color:var(--wb-border);color:var(--wb-muted)}",
    ".wbdm-btn.ghost{border-color:transparent;background:transparent;color:var(--wb-muted)}",

    /* 清单 */
    ".wbdm-list{display:flex;flex-direction:column}",
    ".wbdm-item{display:flex;align-items:center;gap:10px;padding:10px 8px;border-top:1px solid var(--wb-line);min-width:0}",
    ".wbdm-item:first-child{border-top:0}",
    ".wbdm-item:hover{background:color-mix(in oklab,var(--wb-accent) 7%,transparent);border-radius:8px}",
    ".wbdm-order{flex:none;width:18px;text-align:right;font-size:11px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
    ".wbdm-body{flex:1 1 auto;min-width:0;font-size:13px;line-height:1.45;overflow-wrap:anywhere}",
    ".wbdm-item.off .wbdm-body{color:var(--wb-muted);text-decoration:line-through}",
    ".wbdm-tag{display:inline-flex;align-items:center;gap:4px;flex:none;padding:1px 8px;border:1px solid var(--wb-border);border-radius:999px;font-size:11px;color:var(--wb-muted)}",
    ".wbdm-item-edit{flex:1 1 auto;min-width:0;padding:4px 8px;border:1px solid var(--wb-accent);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:13px}",
    ".wbdm-item-edit:focus-visible{outline:none;box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
    ".wbdm-ops{display:flex;align-items:center;gap:2px;flex:none;opacity:.55;transition:opacity .15s}",
    ".wbdm-item:hover .wbdm-ops,.wbdm-ops:focus-within{opacity:1}",
    ".wbdm-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:0;border-radius:7px;background:transparent;color:var(--wb-muted);cursor:pointer}",
    ".wbdm-icon-btn:hover{background:color-mix(in oklab,currentColor 10%,transparent);color:var(--wb-accent)}",
    ".wbdm-icon-btn.danger:hover{color:var(--wb-danger)}",
    ".wbdm-icon-btn:disabled{opacity:.3;cursor:not-allowed}",

    /* 开关外观统一由 lib/switch.cjs 的 wbctl-* 规则提供，见文件末尾追加 */
    // 行内小开关（添加卡里的「卡片背景」）
    ".wbdm-inline-label{white-space:nowrap}",
    // 行内「卡片/纯文字」标签：点一下切换该条弹幕是否有底
    ".wbdm-cardtag{flex:none;padding:1px 8px;border:1px solid var(--wb-border);border-radius:999px;background:none;",
    "font:inherit;font-size:11px;color:var(--wb-muted);cursor:pointer;transition:color .12s,border-color .12s,background .12s}",
    ".wbdm-cardtag:hover{color:var(--wb-accent);border-color:var(--wb-accent)}",
    ".wbdm-cardtag.plain{color:var(--wb-muted);border-style:dashed}",

    /* 空态与提示 */
    ".wbdm-empty-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 16px;border:1px dashed var(--wb-border);border-radius:10px;color:var(--wb-muted);font-size:12px;text-align:center}",
    ".wbdm-empty-icon{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:color-mix(in oklab,var(--wb-accent) 12%,transparent);color:var(--wb-accent)}",
    ".wbdm-notice{margin:0}",

    /* 配置页：分组卡 + 行式布局 */
    ".wbdm-crow{display:grid;grid-template-columns:minmax(150px,260px) minmax(0,1fr);align-items:center;gap:14px;padding:10px 0;border-top:1px solid var(--wb-line)}",
    ".wbdm-crow:first-child{border-top:0}",
    ".wbdm-clabel{font-size:12px;font-weight:550}",
    ".wbdm-chint{margin-top:2px;font-size:11px;color:var(--wb-muted);line-height:1.5}",
    ".wbdm-ctl{display:flex;align-items:center;gap:8px;min-width:0}",
    ".wbdm-input,.wbdm-select{box-sizing:border-box;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px}",
    ".wbdm-input{width:100%;max-width:280px}",
    /* 数字项改用共享控件（wbctl-num*）后，这里只给它一个与其它控件一致的窄宽度。 */
    ".wbdm-crow .wbctl-num .wbctl-num-input{width:120px}",
    ".wbdm-select{min-width:140px;max-width:280px}",
    ".wbdm-input:focus-visible,.wbdm-select:focus-visible{outline:none;border-color:var(--wb-accent);box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",

    /* 桌面层状态 */
    ".wbdm-status{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:2px 0 12px}",
    ".wbdm-status-cell{padding:8px 10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface)}",
    ".wbdm-status-k{font-size:11px;color:var(--wb-muted)}",
    ".wbdm-status-v{margin-top:2px;font-size:12px;font-weight:550}",
    ".wbdm-status-actions{display:flex;gap:8px;flex-wrap:wrap}",

    /* 页面标题、指标卡数值（库页/配置页共用） */
    ".wbdm-page-title{font-size:17px;font-weight:680;letter-spacing:-.01em}",
    ".wbdm-page-sub{margin-top:3px;font-size:12px;color:var(--wb-muted)}",
    ".wbdm-kpi-v,.wbdm-kpi-n{font-size:19px;font-weight:700;line-height:1.15;letter-spacing:-.01em}",
    ".wbdm-kpi-n.ok{color:var(--wb-ok)}",
    ".wbdm-kpi-n.warn{color:var(--wb-warn)}",

    /* 颜色胶囊（详情面板复用添加区样式） */
    ".wbdm-tone-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border:1px solid var(--wb-border);border-radius:999px;background:transparent;color:var(--wb-muted);font-size:11px;line-height:1.6;cursor:pointer}",
    ".wbdm-tone-chip:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
    ".wbdm-tone-chip.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",

    /* 清单行：正文可点开详情 */
    "button.wbdm-body{padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}",
    "button.wbdm-body:hover{color:var(--wb-accent)}",
    "button.wbdm-body:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;border-radius:6px}",
    ".wbdm-meta{flex:none;font-size:10px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",

    /* 详情面板 */
    ".wbdm-modal{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in oklab,var(--dsw-alias-bg-base,#000) 52%,transparent)}",
    ".wbdm-modal-card{display:flex;flex-direction:column;width:min(620px,100%);max-height:min(86vh,820px);border:1px solid var(--wb-border);border-radius:14px;background:var(--wb-card);box-shadow:0 18px 60px color-mix(in oklab,currentColor 18%,transparent);overflow:hidden}",
    ".wbdm-modal-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 18px 12px;border-bottom:1px solid var(--wb-line)}",
    ".wbdm-modal-t{font-size:15px;font-weight:660}",
    ".wbdm-modal-s{margin-top:2px;font-size:11px;color:var(--wb-muted)}",
    ".wbdm-modal-body{padding:4px 18px 14px;overflow:auto}",
    ".wbdm-modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--wb-line);background:var(--wb-surface)}",
    ".wbdm-section{padding:12px 0 6px;border-top:1px solid var(--wb-line)}",
    ".wbdm-section:first-child{border-top:0}",
    ".wbdm-section-t{margin-bottom:6px;font-size:11px;font-weight:650;letter-spacing:.02em;color:var(--wb-muted)}",
    ".wbdm-card-action{margin-left:auto}",
    ".wbdm-crow-label{display:block;min-width:0}",
    ".wbdm-crow-t{display:block;font-size:12px;font-weight:550}",
    ".wbdm-crow-h{display:block;margin-top:2px;font-size:10px;color:var(--wb-muted);line-height:1.45}",

    /* 详情面板顶部的实时预览舞台 */
    ".wbdm-preview{position:relative;margin:12px 16px 0;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface);overflow:hidden}",
    ".wbdm-preview-stage{position:relative;height:132px;overflow:hidden}",
    ".wbdm-preview-hint{position:absolute;right:12px;bottom:8px;font-size:10px;letter-spacing:.02em;color:var(--wb-muted);pointer-events:none}",

    /* 深色：卡片底色更贴近主题表面 */
    "@media (prefers-color-scheme:dark){.wbdm-kpi,.wbdm-card,.wbdm-status-cell{background:var(--wb-surface)}}",

    /* 窄屏：配置行从「标签 + 控件」两列改成上下单列，输入框不再固定 280px 宽。 */
    ":where([data-wb-lt600]) .wbdm-crow{grid-template-columns:minmax(0,1fr);gap:8px;padding:10px 0}:where([data-wb-lt600]) "
      + ".wbdm-ctl{flex-wrap:wrap}:where([data-wb-lt600]) .wbdm-input, :where([data-wb-lt600]) .wbdm-select{max-width:none;width:100%}:where([data-wb-lt600]) "
      + ".wbdm-crow .wbctl-num .wbctl-num-input{width:100%}:where([data-wb-lt600]) "
      + ".wbdm-preview{margin:10px 12px 0}:where([data-wb-lt600]) .wbdm-page-title{font-size:16px}:where([data-wb-lt600]) "
      // 卡片头：标题与按钮都不再被压成竖排 / 两行
      + ".wbdm-card-h{flex-direction:column;align-items:stretch;gap:6px}:where([data-wb-lt600]) "
      + ".wbdm-card-t, :where([data-wb-lt600]) .wbdm-card-s{white-space:nowrap}:where([data-wb-lt600]) "
      + ".wbdm-card-action{width:100%;white-space:nowrap;padding-left:10px;padding-right:10px}:where([data-wb-lt600]) "
      // KPI 三张卡排一行，避免 2+1 的参差
      + ".wbdm-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}:where([data-wb-lt600]) "
      + ".wbdm-kpi{min-width:0;padding:7px 8px}:where([data-wb-lt600]) "
      + ".wbdm-kpi-n{font-size:17px}:where([data-wb-lt600]) "
      + ".wbdm-status{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}:where([data-wb-lt600]) "
      + ".wbdm-status-cell{padding:7px 8px}:where([data-wb-lt600]) .wbdm-status-k{font-size:10px}",
  ];
}

module.exports = function styles() {
  // 共享开关与数字输入样式追加在页面样式之后，重复追加无害（规则完全一致）。
  return baseStyles("wbdm").concat(pageStyles(), SW.styles, NF.styles);
};
module.exports.pageStyles = pageStyles;
