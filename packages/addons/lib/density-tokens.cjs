// 密度层 token：控件基线与语义尺寸的唯一出处。
//
// 规矩（见 docs/specs/61-多端布局与交互适配方案.md 的 §5.3）：
// 1. **像素只写一次**：基础尺寸 token（--wb-ctl-*）里出现具体像素，其它地方只做映射；
// 2. **密度只改映射，不改结构**：`[data-wb-density=compact|comfortable|spacious]` 只是把
//    语义尺寸（--wb-btn-primary / --wb-btn-toolbar …）指向不同的基础 token，组件结构不动；
// 3. **触控底线**：`pointer: coarse` 的设备上，任何按钮的点按高度都不低于 --wb-ctl-h-md（32px），
//    这条由宿主写在 <html> 与视图根上的 `data-wb-pointer` 驱动，插件不用各写一遍。
//
// 宿主、插件、独立预览页都会各自注入一次这段 CSS；:root 上的自定义属性重复定义是无害的，
// 所以不需要「谁先注入」的协商。
"use strict";

var CSS = [
  // 基础尺寸：全仓唯一允许出现控件高度像素的地方。
  ":root{--wb-ctl-h-xs:22px;--wb-ctl-h-sm:26px;--wb-ctl-h-md:32px;--wb-ctl-h-lg:40px;--wb-ctl-h-xl:46px;" +
    "--wb-ctl-px-xs:6px;--wb-ctl-px-sm:10px;--wb-ctl-px-md:14px;--wb-ctl-px-lg:18px;" +
    "--wb-ctl-font-sm:11px;--wb-ctl-font-md:12px;--wb-ctl-font-lg:13px}",
  // 缺省密度 = comfortable：没有 [data-wb-density] 时（独立预览页、老宿主）也有一组合法映射。
  ":root,[data-wb-density=\"comfortable\"]{--wb-btn-primary:var(--wb-ctl-h-lg);--wb-btn-toolbar:var(--wb-ctl-h-md);" +
    "--wb-btn-row:var(--wb-ctl-h-sm);--wb-btn-icon:var(--wb-ctl-h-md);--wb-field-h:var(--wb-ctl-h-md);" +
    "--wb-gap-block:14px;--wb-font-body:var(--wb-ctl-font-md)}",
  // 桌面大屏：更紧的间距，控件高度下降一档。
  "[data-wb-density=\"compact\"]{--wb-btn-primary:var(--wb-ctl-h-md);--wb-btn-toolbar:var(--wb-ctl-h-sm);" +
    "--wb-btn-row:var(--wb-ctl-h-xs);--wb-btn-icon:var(--wb-ctl-h-sm);--wb-field-h:var(--wb-ctl-h-sm);" +
    "--wb-gap-block:10px;--wb-font-body:var(--wb-ctl-font-md)}",
  // 显式声明的宽松档：只放大尺寸与间距，不引入第三套结构。
  "[data-wb-density=\"spacious\"]{--wb-btn-primary:var(--wb-ctl-h-xl);--wb-btn-toolbar:var(--wb-ctl-h-lg);" +
    "--wb-btn-row:var(--wb-ctl-h-md);--wb-btn-icon:var(--wb-ctl-h-lg);--wb-field-h:var(--wb-ctl-h-lg);" +
    "--wb-gap-block:18px;--wb-font-body:var(--wb-ctl-font-lg)}",
  // 触控底线：粗指针设备上把按钮撑到 32px，宽档（fine pointer）像素不变。
  "[data-wb-pointer=\"coarse\"] :is(button,[role=\"button\"],input[type=\"button\"],input[type=\"submit\"],select)" +
    "{min-height:var(--wb-ctl-h-md);min-width:var(--wb-ctl-h-sm)}",
  // 触控端表单控件同样不能低于 32px，否则点按会漏。
  "[data-wb-pointer=\"coarse\"] :is(input:not([type=\"checkbox\"]):not([type=\"radio\"]),textarea,select)" +
    "{min-height:var(--wb-ctl-h-md)}",
  // 窄屏面板的高度档（62% / 92%）也收进密度层：面板高度是「形态参数」，不该在组件里另写一份。
  ":root{--wb-panel-h-half:62%;--wb-panel-h-max:92%;--wb-panel-radius:14px}",
  // 卡片列表的 D1/D2/D3 密度档由 card-density.cjs 提供，与上面同一份样式表注入。
  require("./card-density.cjs").CSS,
].join("\n");

module.exports = CSS;
