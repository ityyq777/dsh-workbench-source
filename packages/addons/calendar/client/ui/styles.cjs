"use strict";
/** 基础样式 + 日历页面专属规则。悬停/焦点态统一走主题 token，见 client-base-styles.cjs 的 STATE_STYLES。 */
module.exports = require("../../../lib/client-base-styles.cjs")("wbca").concat([
  ".wbca-page{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;height:100%;box-sizing:border-box}",
  ".wbca-input{border:1px solid var(--wb-border);border-radius:7px;padding:6px 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:120px}",
  ".wbca-input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbca-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}",
  ".wbca-list{display:flex;flex-direction:column;gap:2px}",
  ".wbca-list-row{display:flex;align-items:center;gap:10px;padding:8px;border-bottom:1px solid var(--wb-border);border-radius:8px;transition:background .14s ease}",
  // 行悬停用 accent 混色：深色主题下不会出现浅灰块；整行键盘可达时也给出同样的底。
  ".wbca-list-row:hover,.wbca-list-row:focus-within{background:color-mix(in oklab,var(--wb-accent) 7%,transparent)}",
  ".wbca-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
  ".wbca-time{font-variant-numeric:tabular-nums;font-size:12px;color:var(--wb-muted);min-width:44px}",
  ".wbca-dot{width:9px;height:9px;border-radius:50%;background:var(--wb-ok);flex:none}",
  ".wbca-big{font-size:22px;font-weight:700}",
  ".wbca-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}",
  ".wbca-group h3{font-size:12px;color:var(--wb-muted);margin:10px 0 2px}",
  ".wbca-icon-btn{border:0;background:transparent;color:var(--wb-muted);font-size:16px;line-height:1;cursor:pointer;padding:2px 6px;border-radius:6px}",
  // 删除类图标按钮：底色与前景都从 danger token 派生，浅色主题下不再是一块粉红。
  ".wbca-icon-btn:hover{background:color-mix(in oklab,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}",
  ".wbca-icon-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbca-ul{margin:6px 0 0;padding-left:18px;font-size:12px;line-height:1.7}",
], require("../../../lib/number-field.cjs").styles);
