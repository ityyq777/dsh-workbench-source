"use strict";
var DENSITY = require("./density-tokens.cjs");
/**
 * 新插件的基础样式（wrap/head/card/table/button/field/notice/pill/json 等）。
 *
 * 六个插件原本各复制一份，只差 CSS 前缀。这里按前缀生成同一组规则；
 * 插件特有的页面（日历列表、邮件三栏等）再用 .concat([...]) 追加。
 */
/**
 * 明文切换输入框（lib/secret-field.cjs）的样式：类名固定为 .wb-secret-field /
 * .wb-eye，与插件前缀无关，所以不用 prefix 生成，直接进基础样式表。
 */
var SECRET_FIELD = [
  ".wb-secret-field{position:relative;display:flex;align-items:center;min-width:0}",
  ".wb-secret-field input{flex:1 1 auto;min-width:0;padding-right:34px}",
  // 多行（textarea）：眼睛仍然贴右侧居中，右侧留出 34px 让每一行都不压到按钮；高度可纵向拖。
  ".wb-secret-field textarea{flex:1 1 auto;min-width:0;padding-right:34px;resize:vertical;min-height:76px;line-height:1.5;white-space:pre-wrap}",
  ".wb-eye{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:0;border-radius:6px;padding:4px;color:var(--wb-muted);cursor:pointer}",
  ".wb-eye:hover:not(:disabled){color:var(--wb-accent);background:color-mix(in srgb, var(--wb-accent) 12%, transparent)}",
  ".wb-eye:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
  ".wb-eye:disabled{opacity:.45;cursor:not-allowed}",
];

module.exports = function baseStyles(prefix) {
  var p = String(prefix || "wb");
  var s = "." + p;
  return [DENSITY].concat(SECRET_FIELD, STATE_STYLES(p), [
    // 视图根容器：填满 wb-view-host 的剩余高度，自己可以有滚动能力（页面里没有内部滚动槽时它就是唯一滚动层）。
    // 不再写 height:100%：父级是 flex 列时 flex:1 才能正确解析，写死 100% 在 auto 高度父级里会被忽略。
    s + "-wrap{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;flex:1;min-height:0;box-sizing:border-box}",
    s + "-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}",
    s + "-title{font-size:16px;font-weight:650;margin:0}",
    s + "-sub{font-size:12px;color:var(--wb-muted);margin:2px 0 0}",
    s + "-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
    s + "-card{border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
    s + "-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
    s + "-kpi{font-size:22px;font-weight:700;line-height:1.2}" + s + "-kpi-label{font-size:12px;color:var(--wb-muted)}",
    s + "-table{width:100%;border-collapse:collapse;font-size:12px}" + s + "-table th," + s + "-table td{padding:7px 8px;border-bottom:1px solid var(--wb-border);text-align:left;vertical-align:top}",
    s + "-table th{font-weight:600;color:var(--wb-muted);white-space:nowrap}",
    // 按钮尺寸只引用语义 token：具体多大由密度层决定，插件不再各写一遍 padding。
    s + "-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:7px;min-height:var(--wb-btn-toolbar,26px);padding:0 var(--wb-ctl-px-sm,10px);font-size:var(--wb-ctl-font-md,12px);line-height:1.1;cursor:pointer}",
    s + "-btn:hover:not(:disabled){border-color:var(--wb-accent)}" + s + "-btn:disabled{opacity:.5;cursor:default}",
    s + "-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
    s + "-btn.danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 35%,transparent)}",
    s + "-field{display:flex;flex-direction:column;gap:4px;font-size:12px}" + s + "-label{font-weight:600}",
    s + "-field input," + s + "-field select," + s + "-field textarea{border:1px solid var(--wb-border);border-radius:7px;min-height:var(--wb-field-h,26px);padding:0 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:0}",
    s + "-hint{color:var(--wb-muted);font-size:11px}" + s + "-notice{padding:8px 10px;border-radius:8px;font-size:12px;background:color-mix(in oklab,var(--wb-accent) 9%,transparent);color:var(--dsw-alias-label-primary,inherit)}",
    s + "-notice.error{background:color-mix(in oklab,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}" + s + "-notice.ok{background:color-mix(in oklab,var(--wb-ok) 10%,transparent);color:var(--wb-ok)}",
    s + "-empty{padding:18px;text-align:center;color:var(--wb-muted);font-size:12px;border:1px dashed var(--wb-border);border-radius:8px}",
    s + "-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11px;background:color-mix(in oklab,currentColor 7%,transparent);color:inherit}",
    s + "-pill.ok{background:color-mix(in oklab,var(--wb-ok) 12%,transparent);color:var(--wb-ok)}" + s + "-pill.error{background:color-mix(in oklab,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}" + s + "-pill.warn{background:color-mix(in oklab,var(--wb-warn) 14%,transparent);color:var(--wb-warn)}",
    s + "-json{margin:0;padding:8px;background:color-mix(in oklab,currentColor 4%,transparent);border-radius:8px;font-size:11px;max-height:240px;overflow:auto}",
    s + "-muted{color:var(--wb-muted)}" + s + "-link{color:var(--wb-accent);cursor:pointer;text-decoration:none}",
    s + "-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}",
    // 窄屏：页面容器不再自带左右内边距（宿主的 .wb-immersive-main 已经给过），
    // 卡片与栅格收紧，把宽度尽量留给内容——窄屏下两侧留白比桌面更影响可读性。
    // 窄档不加整段媒体查询：宿主编译出的 data-wb-lt* 属性就是「可用宽度 < N」的布尔事实，
    // 这样阈值只出现在宿主一处，插件与共享层都只表达「窄到什么程度」。
    ":where([data-wb-lt760]) " + s + "-wrap{padding:0 0 8px;gap:10px}"
      + ":where([data-wb-lt760]) " + s + "-card{padding:12px;border-radius:10px}"
      + ":where([data-wb-lt760]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}"
      + ":where([data-wb-lt760]) " + s + "-form{grid-template-columns:minmax(0,1fr)}"
      + ":where([data-wb-lt760]) " + s + "-title{font-size:15px}"
      // 图标 + 文字按钮在窄屏收成图标按钮：中文标签很容易被挤成两行（「返回首页」「同步最新邮件」）。
      // Button 组件（lib/button.cjs）已经给这类按钮加了 aria-label/title，去掉文字不失可访问性。
      + ":where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text ." + s + "-btn-label{display:none}"
      + ":where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text{padding-left:8px;padding-right:8px}"
      // 基础表格在窄屏改成「按内容宽度 + 外层横向滚动」，避免多列表格被压成一列两个字。
      + ":where([data-wb-lt760]) " + s + "-table-wrap{overflow-x:auto;max-width:100%}"
      + ":where([data-wb-lt760]) " + s + "-table{width:max-content;min-width:100%}"
      // 图标按钮只留图标：iconLabel 塞进按钮的「图标 + 长文案」在桌面端同样会把按钮撑成两行，
      // 图标已经表达含义；要保留文字就用 {short:true} 把标签缩到一两个字。
      // 图标别名漏配时的 wb-icon-label-fallback（只剩文字）不受影响，否则按钮会变空。
      + "button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}"
      + "button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}"
      // 手机宽度：再压一档内边距，横向零浪费。
      + ":where([data-wb-lt420]) " + s + "-wrap{padding:0 0 6px}"
      + ":where([data-wb-lt420]) " + s + "-card{padding:10px}"
      + ":where([data-wb-lt420]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}",
  ]);
};

/** 只想要明文框样式的插件（vault / sites 等自带样式表）可以直接取这一段。 */
module.exports.secretFieldStyles = SECRET_FIELD;

/**
 * 悬停与焦点态的公共约定（见 docs/AGENTS规范/UI/02-主题与配色.md 的「悬停与焦点态」一节）。
 *
 * 之前每个插件各写一套：灰底 rgba(127,127,127,.06)、蓝环 rgba(37,99,235,.14)、
 * 浅红 #fef2f2。浅色主题下看着还行，深色主题下就是灰块、蓝环、亮白斑。
 * 这里按前缀生成同一套规则，插件只在需要改密度时覆盖：
 *  - 列表行/表格行 hover：accent 6% 混透明；深色下 accent 会更亮，不会出现灰块。
 *  - 控件焦点：统一 2px accent 描边 + 1px 偏移；输入框另加 accent 18% 的外扩阴影。
 */
function STATE_STYLES(p) {
  var s = "." + p;
  return [
    s + "-table tbody tr{transition:background .14s ease}",
    s + "-table tbody tr:hover{background:color-mix(in oklab,var(--wb-accent) 6%,transparent)}",
    s + "-list-row:hover," + s + "-row-item:hover{background:color-mix(in oklab,var(--wb-accent) 7%,transparent)}",
    s + "-list-row:focus-visible," + s + "-row-item:focus-visible,"
      + s + "-item:focus-visible," + s + "-btn:focus-visible,"
      + s + "-icon-btn:focus-visible," + s + "-icon-only:focus-visible,"
      + s + "-tab:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
    s + "-input:focus-visible," + s + "-select:focus-visible," + s + "-textarea:focus-visible,"
      + s + "-field input:focus-visible," + s + "-field select:focus-visible,"
      + s + "-field textarea:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;"
      + "box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 18%,transparent)}",
  ];
}
