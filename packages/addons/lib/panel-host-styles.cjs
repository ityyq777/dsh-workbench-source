// 面板栈的样式层：从 panel-host.cjs 拆出来，让逻辑文件留在 600 行以内。
// 颜色/圆角/高度只引用主题与密度 token（--wb-*、--wbpanel-h）。
"use strict";

module.exports = [
  // 基础层必须自己撑满视图并成为纵向 flex 容器：宿主用 display:contents 包了一层，
  // 若这里不给约束，子视图的 flex:1 + min-height:0 就失效，长列表会把整页撑高，
  // 固定底条被推到内容末尾（窄屏表现为「底部按钮要滚到底才看得到」）。
  ".wbpanel-base{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
  // 底座是「视图宿主」的替代层，必须和后者的兜底完全对齐：`.wb-view-host` 上有一条
  // `.wb-view-host>:where(*){overflow:auto}` 给裸根视图留滚动槽，被面板栈包住的视图
  // （窄档/短屏档统计页 `.wbs-stats`、`.wbg-stats` 一类）换成这里的直接子节点，
  // 命中不到那条规则；底座又是 overflow:hidden，内容超高就整块被裁、页面滚不动。
  // 同样用 :where() 把权重降到与宿主一致：视图自己声明了 overflow 或自带内层滚动槽时
  // 仍按自己的走（插件样式在宿主之后注入），不会出现双层滚动条。
  ".wbpanel-base>:where(*){flex:1 1 auto;min-height:0;max-width:100%;overflow:auto;overscroll-behavior:contain}",
  // 整屏面板打开时基础层「藏起来但不撤掉布局」：用 hidden/display:none 会让视图根节点的
  // 高度塌成 0，面板再按祖先盒定位就只剩一条缝。visibility 保留布局与高度，同时挡住交互。
  ".wbpanel-base[data-veiled=true]{visibility:hidden;pointer-events:none}",
  // 面板层要盖住「宿主视图」而不是「整个窗口」：工作台可能被 DSH 嵌在侧栏或分屏里，
  // 用 fixed inset:0 会横跨整个窗口，窄屏一侧露着别的内容。位置由 JS 按宿主视图盒量出，
  // 这里的默认值只用于没量到盒子时的兜底。
  ".wbpanel{position:fixed;left:0;top:0;width:100%;height:100%;z-index:900;display:flex}",
  // 底部面板自己接 --wb-kb（宿主 keyboard.cjs 写在 <html> 上）：键盘弹起时整层抬到键盘上沿，
  // 高度由 top 与 bottom 撑出来，不再靠宿主另写一条 .wb-root .wbpanel 的补丁样式。
  ".wbpanel[data-kind=bottom]{align-items:flex-end;height:auto;bottom:var(--wb-kb,0px)}",
  ".wbpanel[data-kind=right]{align-items:stretch;justify-content:flex-end}",
  ".wbpanel[data-kind=full]{align-items:stretch}",
  ".wbpanel[data-kind=dialog]{align-items:center;justify-content:center;padding:16px}",
  ".wbpanel-mask{position:absolute;inset:0;background:color-mix(in oklab,var(--wb-text,currentColor) 42%,transparent);border:0;padding:0;margin:0;cursor:default}",
  ".wbpanel-body{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);color:var(--wb-text);box-shadow:0 -8px 28px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent)}",
  // 底部 sheet 默认占 62%：既露出后面列表的位置感，又够放下搜索与几层树。
  // 高度百分比相对「面板层」而不是视口，因为面板层本身已经是宿主视图盒。
  ".wbpanel[data-kind=bottom] .wbpanel-body{width:100%;height:var(--wbpanel-h,var(--wb-panel-h-half,62%));max-height:var(--wb-panel-h-max,92%);" +
    "border-radius:var(--wb-panel-radius,14px) var(--wb-panel-radius,14px) 0 0;padding-bottom:var(--wb-safe-bottom,0px);transition:height .16s ease-out}",
  ".wbpanel[data-kind=bottom][data-resizing] .wbpanel-body{transition:none}",
  // 键盘弹起时不再留底部安全区：那段留白会变成键盘与内容之间的一条空带。
  ".wbpanel[data-keyboard=\"1\"][data-kind=bottom] .wbpanel-body{padding-bottom:0}",
  // 拖拽把手：36×4 的横条，命中区放大到 22px 高，手指才好抓。
  ".wbpanel-grab{flex:none;display:flex;align-items:center;justify-content:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0}",
  ".wbpanel-grab::before{content:\"\";width:36px;height:4px;border-radius:2px;background:var(--wb-line)}",
  ".wbpanel-grab:active{cursor:grabbing}",
  "@media (prefers-reduced-motion: reduce){.wbpanel[data-kind=bottom] .wbpanel-body{transition:none}}",
  ".wbpanel[data-kind=right] .wbpanel-body{width:min(420px,92vw);height:100%;border-left:1px solid var(--wb-line)}",
  ".wbpanel[data-kind=full] .wbpanel-body{width:100%;height:100%}",
  ".wbpanel[data-kind=dialog] .wbpanel-body{width:min(520px,100%);max-height:86dvh;border-radius:12px;border:1px solid var(--wb-line)}",
  ".wbpanel-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--wb-line);flex:none}",
  ".wbpanel-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // 标题 + 副标题两行时，标题不再自己抢 flex，交给外层 .wbpanel-titles 占位。
  ".wbpanel-titles{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
  ".wbpanel-titles .wbpanel-title{flex:none}",
  ".wbpanel-sub{min-width:0;font-size:12px;line-height:1.4;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
  // 回退：视觉 24px、命中 40px（§7）。放在标题左侧，是「上一层」而不是「关掉」。
  ".wbpanel-back{flex:none;display:inline-flex;align-items:center;justify-content:center;width:40px;height:40px;margin-left:-8px;border-radius:8px;border:0;background:transparent;color:var(--wb-text);cursor:pointer;font:inherit;font-size:20px;line-height:1}",
  ".wbpanel-back:hover,.wbpanel-back:focus-visible{background:var(--wb-surface);outline:0}",
  ".wbpanel-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);cursor:pointer;font:inherit;font-size:18px;line-height:1}",
  ".wbpanel-close:hover,.wbpanel-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
  // 内容区做成 flex 列：面板里的内容想「占满剩余高度、自己决定谁滚」时可以直接 flex:1，
  // 否则子元素量到的高度只有内容高，底部的固定行会浮在半空（目录树就踩过这个坑）。
  ".wbpanel-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column}",
  // 不在这里给子元素写 flex:none：那会比插件自己的 .wbtc-sheet{flex:1} 选择器更具体，
  // 把「占满剩余高度」的意图按死（目录树就是这么第一次没撑开的）。
  // 底条不属于滚动区：放进 content 里会跟着内容一起滚走（「显示 N 条结果」必须一直在手边）。
  ".wbpanel-foot{flex:none;border-top:1px solid var(--wb-line);background:var(--wb-card);padding-bottom:var(--wb-safe-bottom,0px)}",
  // 右滑返回：跟手位移直接写在 transform 上（不走 React 状态），松手后按过渡回位。
  ".wbpanel-body{transition:transform .16s ease-out}",
  ".wbpanel-body[data-swiping=\"1\"]{transition:none}",
  // 关闭动画：160ms 只动 transform + opacity（§8），由 JS 延迟出栈，reduced-motion 下直接出栈。
  // 关闭中的层要立刻停止接收指针，否则动画期间还能点到正在淡出的按钮。
  ".wbpanel[data-closing=\"1\"]{pointer-events:none}",
  "@media (prefers-reduced-motion: no-preference){" +
    "@keyframes wbpanel-out{from{opacity:1}to{opacity:0}}" +
    ".wbpanel[data-closing=\"1\"] .wbpanel-body{animation:wbpanel-out .16s ease-out forwards}" +
    ".wbpanel-body{animation:wbpanel-in .16s ease-out}" +
    "@keyframes wbpanel-in{from{transform:translateY(8px);opacity:.6}to{transform:none;opacity:1}}}",
].join("\n");
