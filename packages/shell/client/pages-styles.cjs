"use strict";
/**
 * 设置页 / 插件页 / 主题页窄档新增样式。
 *
 * 不并进 narrow-shell-styles.cjs：那份文件已经接近单文件上限，而这三个页面的类只服务
 * 新的三页；单独一份再由 narrow-shell-styles 末尾拼进去，注册点仍是原来那一处。
 * 颜色一律取主题 token，本文件不接受任何 hex/rgb 字面量。
 */
var CSS = [
  // —— 通用小件 ——
  ".wbh-grow{flex:1 1 auto;min-width:0}",
  ".wbh-btn-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-width:0}",
  ".wbh-chips{display:flex;flex-wrap:wrap;gap:6px;min-width:0}",
  ".wbh-input{width:100%;min-height:32px;padding:0 8px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px}",
  ".wbh-input:focus{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wbh-note-ok{color:var(--wb-ok)}",
  ".wbh-note-error{color:var(--wb-danger)}",
  ".wbh-block{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-card);min-width:0}",

  // —— 设置页目录 ——
  ".wbh-set-dir{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wbh-set-list{display:flex;flex-direction:column;min-width:0}",
  ".wbh-set-row{display:flex;align-items:center;gap:8px;width:100%;min-height:52px;padding:8px 4px;border:0;border-bottom:1px solid var(--wb-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
  ".wbh-set-row:last-child{border-bottom:0}",
  ".wbh-set-row:hover{background:var(--wb-surface)}",
  ".wbh-set-row:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
  ".wbh-set-row-main{display:flex;flex-direction:column;gap:2px;flex:1 1 auto;min-width:0}",
  ".wbh-set-row-title{font-size:13px;font-weight:600;color:var(--wb-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-set-row-sub,.wbh-set-row-meta{font-size:11px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-set-arrow{flex:0 0 auto;color:var(--wb-muted);font-size:16px;line-height:1}",
  ".wbh-settings-pane{display:flex;flex-direction:column;gap:10px;min-width:0}",
  // 配置面板的内容外框（见 settings-parts.cjs 的 paneBody）：面板内容区不给水平内边距，
  // 这一层只补给配置面板。左右 12px 与页级 `.wbh-main` 同档，底部并上安全区。
  // 注意不要写成 `.wbpanel-content{padding:…}`——那是所有面板共用的，一改目录树、
  // 选择器这类自带行内边距的面板就会双层内边距。
  ".wbh-panel-pane{display:flex;flex-direction:column;gap:10px;min-width:0;padding:8px 12px calc(12px + var(--wb-safe-bottom,0px))}",

  // —— 备份四步 ——
  ".wbh-flow{display:flex;flex-direction:column;gap:10px;height:100%;min-height:0}",
  ".wbh-flow-mode{display:flex;gap:6px;padding:0 10px}",
  ".wbh-flow-body{flex:1 1 auto;min-height:0;overflow:auto;padding:0 10px 10px;display:flex;flex-direction:column;gap:10px}",
  ".wbh-flow-scope,.wbh-flow-check,.wbh-flow-run,.wbh-flow-done{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbh-flow-row{display:flex;align-items:center;gap:6px;min-width:0}",
  ".wbh-flow-group{display:flex;flex-direction:column;gap:4px;min-width:0}",
  ".wbh-flow-head{font-size:12px;font-weight:600;color:var(--wb-text);padding:4px 0}",
  ".wbh-flow-label{font-size:11px;color:var(--wb-muted)}",

  // —— 主题页 ——
  ".wbh-theme-groups{display:flex;flex-direction:column;gap:6px;min-width:0}",
  ".wbh-theme-list{display:flex;flex-direction:column;min-width:0}",
  ".wbh-theme-row{display:flex;align-items:center;gap:8px;width:100%;min-height:40px;padding:6px 2px;border:0;border-bottom:1px solid var(--wb-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
  ".wbh-theme-row:last-child{border-bottom:0}",
  ".wbh-theme-row.is-picked{background:var(--wb-surface);outline:1px solid var(--wb-accent);outline-offset:-1px;border-radius:6px}",
  ".wbh-theme-swatch{flex:0 0 auto;width:24px;height:24px;border:1px solid var(--wb-border);border-radius:6px;background:var(--wb-surface);display:inline-flex;align-items:center;justify-content:center;overflow:hidden;font-size:11px;color:var(--wb-muted)}",
  ".wbh-theme-token{flex:0 1 auto;min-width:0;font-size:11px;color:var(--wb-text);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  ".wbh-theme-value{flex:1 1 auto;min-width:0;font-size:11px;color:var(--wb-muted);text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;direction:ltr}",
  ".wbh-theme-copy{flex:0 0 auto;min-width:28px;min-height:28px;font-size:11px}",
  ".wbh-theme-preview{flex:0 0 78%;display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-surface);scroll-snap-align:start}",
  ".wbh-theme-mini{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid var(--wb-border);border-radius:var(--wb-radius-sm,6px);background:var(--wb-card);min-height:64px}",
  ".wbh-theme-mini-title{font-size:12px;font-weight:600;color:var(--wb-text)}",
  ".wbh-theme-mini-meta{font-size:11px;color:var(--wb-muted)}",
  ".wbh-theme-mini-row{padding:6px 8px;border-bottom:1px solid var(--wb-line);font-size:12px;color:var(--wb-text)}",
  ".wbh-theme-mini-row:last-child{border-bottom:0}",
  ".wbh-theme-picked{display:flex;flex-direction:column;gap:8px;padding:10px;border:1px solid var(--wb-line);border-radius:var(--wb-radius-card,10px);background:var(--wb-card);min-width:0}",
  ".wbh-theme-picked-head{display:flex;align-items:baseline;gap:8px;min-width:0;font-size:11px;color:var(--wb-muted)}",
  ".wbh-theme-picked-body{min-width:0}",
  ".wbh-theme-picked-block{height:32px;border:1px solid var(--wb-border);border-radius:var(--wb-radius-sm,6px);background:var(--wb-surface)}",
  ".wbh-theme-dark{display:flex;flex-direction:column;gap:8px;min-width:0}",
  ".wbh-theme-cols{display:flex;flex-direction:column;gap:10px;min-width:0}",
  ".wbh-theme-col{display:flex;flex-direction:column;gap:8px;min-width:0;flex:1 1 0}",
  // —— 插件页 / 详情 ——
  ".wbh-addons-stats{display:flex;flex-wrap:wrap;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);background:var(--wb-surface)}",
  ".wbh-addons-stat{display:inline-flex;align-items:baseline;gap:4px;font-size:11px;color:var(--wb-muted)}",
  ".wbh-addons-stat b{font-size:13px;color:var(--wb-text)}",
  ".wbh-addons-search{display:flex;flex-direction:column;gap:8px;padding:10px}",
  ".wbh-addon-status{font-size:11px;color:var(--wb-muted)}",
  ".wbh-tone-ok{color:var(--wb-ok)}",
  ".wbh-tone-warn{color:var(--wb-warn)}",
  ".wbh-tone-danger{color:var(--wb-danger)}",
  ".wbh-tone-muted{color:var(--wb-muted)}",
  ".wbh-addon-state{display:flex;align-items:center;gap:8px;min-width:0;font-size:12px;color:var(--wb-text)}",
  ".wbh-addon-body{display:flex;flex-direction:column;gap:4px;min-width:0;font-size:12px;color:var(--wb-muted)}",
  ".wbh-addon-error{font-size:11px;color:var(--wb-danger);overflow:hidden;text-overflow:ellipsis}",
  ".wbh-addon-note{font-size:11px;color:var(--wb-muted);line-height:1.4}",
  ".wbh-select{min-height:32px;padding:0 6px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px}",
  ".wbh-detail{display:flex;flex-direction:column;gap:10px;padding:10px;min-width:0}",
  ".wbh-detail-cmd{display:block;padding:6px 8px;border:1px solid var(--wb-line);border-radius:6px;background:var(--wb-surface);font-size:11px;word-break:break-all;color:var(--wb-text)}",
  ".wbh-theme-swatch-empty{background:transparent}",
].join("\n");

module.exports = CSS;
