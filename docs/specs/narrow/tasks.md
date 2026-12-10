# tasks 窄屏 v2 设计稿（任务记录 / 详情 / 新建 / 统计）

本文是 `docs/specs/61-多端布局与交互适配方案.md`（下称 61）在 tasks 模块的落地方案，
与 `docs/AGENTS规范/UI/08-窄屏与移动端.md`（08）、`11-窄屏容器与控件选型.md`（11）配套阅读。
只写「本模块与通用方案不同的地方」以及「为什么不同」，通用裁决策略、CSS 白名单、L0 页面范围
不再重复。

## 0. 结论先行：为什么不是通用卡片流

改造前手机上的 tasks 就是「一张通用卡片 × N + 顶部一排 chips」，和 mail / sites 的窄屏长得一样。
换成四段任务流 + 分段详情，理由只有三条，每条都对应一个具体失败：

1. **任务的「何时」是主信息，通用卡片流把它埋进了第三行。**
   卡片流按服务端返回顺序排，用户必须逐张读「目标日期」才知道今天该做什么。任务屏以
   逾期 / 今天 / 本周 / 稍后 / 已完成五段组织，段头带计数，第一眼就是「今天还有 4 件」；
   排序依据从「谁先发布」变成「谁先到期」。这是数据语义差异，不是排版偏好。
2. **任务的主操作是「完成」，但不再占行首一列方框。**
   卡片流把整行做成进入详情的入口，完成要「点开 → 滚到底 → 点完成」。v2 起 `narrow` 与
   `compact` 两档不在行内渲染勾选框（两个壳显式传 `checkable:false`）：行首一列空框在窄屏上
   容易被误读成多选框，且挤占标题宽度。完成改为两条短路径——长按 500ms 出快捷菜单，菜单第一项
   即「完成 / 取消完成」；详情页底部的状态操作同样一步完成。完成态用行样式表达（灰底 + 删除线
   + 尾部对勾），不再出现第二个勾选控件。`pad` 三栏与 `short` 矮屏保持行内勾选框不变。
3. **任务的二级信息密度远高于其它模块，必须分段而不是整块堆。**
   一条任务有正文、感受、子任务/时间线、工作区、来源回链、标签、路径七类信息。窄屏把它们
   整块塞进详情，等于让用户在一个 390px 宽的滚动条里找东西；任务详情按「正文 / 时间线 /
   工作区 / 来源」分段折叠，每段一行标题 + 计数，展开只影响本段。分段优于横滑：横滑页签会
   把「有没有内容」藏起来，而折叠加计数能直接回答「这段值不值得展开」。

## 1. 主平面是什么

主平面**只有一个**：任务屏（`TasksNarrowView` 的列表态）。它承载「读任务 + 完成 + 进详情」，
三层骨架固定：顶栏（目录 / 当前路径 / 筛选角标 / ⋯，40px 高度，**不设第二行作用域行**）→
可折叠段头 + 任务行 → 底条（新建 + 翻页）。主平面不放：目录树、筛选控件、批量操作、设置。
标签筛选与难度筛选也不常驻——它们进「筛选」面板，作用域行只显示生效条件个数。

## 2. 哪些进面板（panel-host 面板栈）

| 内容 | 容器 | 理由 |
| --- | --- | --- |
| 目录树（任务组/任务表） | `full` 整屏 | 树要搜索与多层展开，半屏放不下；点叶子即选中并关闭 |
| 筛选（标签、难度、预设、关键词） | `bottom` 半屏 | 可中断、要看着结果条调；底部固定「重置 / 查看 N 条」 |
| ⋯ 更多（新建 / 加组 / 加表 / 管理 / 刷新 / 选择） | `bottom` | 低频动作收纳，不与主操作抢位置 |
| 行级动作（编辑 / 完成 / 重启 / 时间线 / 选择 / 删除） | `bottom` | 长按或 ⋯ 唤起，含面板内二次确认删除 |
| 改期 | `bottom` | 今天 / 明天 / 本周日 / 清除 + 日期选择器 |
| 移到别的表 | `full` | 需要看完整路径，选完即关闭并把任务移表 |

只有这五种容器（11 §2）：`full`、`bottom`、居中 `dialog`、宽档右抽屉、就地 menu。
窄档不使用右抽屉与独立 Action Sheet；长按菜单就是 `quick-menu`（6 个以内的就地动作）。

## 3. 哪些就地展开

- **列表分区折叠**：段头点击就地折叠/展开，折叠态进导航状态，换档后仍保持。
  矮屏（`short`）段头仍是同一个折叠控件，只是行内边距压一档——不为「省高度」另造一种段头。
- **详情分段**：正文 / 复核 / 时间线 / 工作区 / 来源各自一行标题 + 计数，就地展开，
  不跳页、不改栈。默认全开、只记「用户关掉的」那一份状态——默认折叠会让用户以为没有内容。
- **完成入口**：`narrow` / `compact` 走长按快捷菜单（第一项切换完成）与详情状态操作，不回详情
  也能完成；`pad` / `short` 保留行内勾选框直接改状态。失败时行恢复并提示，不清空已加载数据。

## 4. 哪些必须屏间 push

- **详情**：`narrow` / `compact` / `short` 一律整屏 push（`screens` 栈），返回栈第一优先级。
- **新建 / 编辑**：整屏 push 的分步表单（标题 → 时间与优先级 → 归属），不用底抽屉：
  键盘弹出时抽屉会被顶到只剩一条缝，整屏页能保证 3 步都能滚到提交按钮。
- **统计详情**（图表数据表）不在窄档 push，改为「口径面板 + 逐项展开」，避免用户在统计里
  迷路（统计是只读页，不需要栈）。
- `pad`（760–899 与粗指针平板）详情**不 push**：它是常驻第三列，点行只改选中的任务（`nav.setSelected`），
  只有 `compact` 以下的屏宽才 push。

## 5. 三档形态差异（四条声明 = 四种真形态）

一个尺寸段一个变体、一个独立壳组件，壳内只读 `props.variant` 与已下发 display 字段。

| 变体 id | 谓词 | 壳组件（入口） | 真差异 |
| --- | --- | --- | --- |
| `pad` | `any:[{maxWidth:899},{all:[{pointer:"coarse"},{minWidth:900}]}]` | `TasksPadView`（`views/shells/pad-shell.cjs` → `views/narrow/three-pane.cjs`） | 三栏常驻：目录 / 列表 / 详情（`2fr 2.6fr 3fr`），点行只改右栏选中，不压屏栈；粗指针下命中区靠 `--wb-ctl-*` 与 `[data-wb-pointer=coarse]` 放大，不为触屏另造一档 |
| `compact` | `maxWidth: 759` | `TasksCompactView`（`views/shells/compact-shell.cjs` → `views/narrow/two-tier.cjs`） | 双层列表：段头（分组层，带计数与该段「+」）+ 单行摘要行（`.wbn-crow`，无卡片描边、无标签区）；详情整屏 push |
| `narrow` | `maxWidth: 519` | `TasksNarrowView`（`views/shells/narrow-shell.cjs` → `views/narrow/single.cjs`） | 单任务流：两行任务卡（`.wbn-row`：标题 + 元信息）+ 五段折叠 + 长按菜单完成 + 底条新建/翻页 |
| `short` | `maxHeight: 560` | `TasksShortView`（`views/shells/short-shell.cjs` → `views/narrow/short.cjs`） | 压缩轴：正文套 `.wbn-grid`（`auto-fill minmax(240px,1fr)`）把矮屏横向铺开、少滚纵向，段头与行内边距压一档；结构仍是任务流，只是列数随宽度自然增加 |

- **为什么从五档并回四档**：原 `mid`(≤899) 与 `org-compact`(pointer:coarse) 的壳本质都是三栏，
  差异只是命中区与 hover；把它们留成两条声明，等于留一条只差行高的空壳。现在合并为 `pad`，
  命中区交给密度令牌与 `[data-wb-pointer=coarse]` 规则，声明只有一条。
- **`short` 为什么保留**：它是唯一的「高度轴」，844×390 横屏手机与 1280×520 矮窗都靠它；
  它不是「窄一档」，与 `narrow` 的区别是头区与正文排布（`.wbn-short` + `.wbn-grid`），不是字号。
- **判定顺序**（61 §3.2，同分后写者胜）：`pad` → `compact` → `narrow` → `short`。
  500×1200 落 `narrow`（500≤519，单流）、600×1000 落 `compact`（≤759）、390×844 落 `narrow`、
  844×390 与 320×568 落 `short`
  （高度轴最后写，压过宽度命中）、673×841 落 `compact`（粗指针但 <900）、834×1112 与
  1112×834 落 `pad`、1280×800 回落兜底宽档 `TasksWideView`。
- timeline / workspace 两个视图各补一条 `maxWidth: 519` 的窄档变体（`TimelineNarrowView` /
  `WorkspaceNarrowView`，各自独立壳）；520–899 仍走宽壳内的层叠收口，不为只改间距造空壳。
- 统计页沿用上一轮的四档（`TasksStatsWideShell` + mid/compact/narrow 三壳），本轮只重做窄壳的
  分区形态：`foldSections` 打开后，今日与健康度常开，活动/分布/风险/排行四个分区由
  `disclosure` 逐项展开，口径说明留在折叠头；窄档表格设 `overflow-x:visible`，不出横向滚动条。

## 6. 六态

| 态 | 列表 | 详情 | 统计 |
| --- | --- | --- | --- |
| 载入中 | `skeleton` 三行，不显示「0 条」 | 骨架 + 顶栏可返回 | KPI 骨架两列 |
| 空 | 居中图标 + 「当前范围没有任务」+ 主按钮「新建」 | 不适用（进不来） | 全部为 0 时给一句说明 + 刷新，不画空图表 |
| 错误 | 保留已加载数据 + 顶部告警条 + 重试；无数据时整屏错误 | 顶栏可返回 + 错误说明 | 顶部 `ErrorBar` + 重试，已渲染区块不动 |
| 满/长 | 段头吸顶、翻页由底条承担；列表是唯一滚动层 | 正文段自身滚动，底条固定 | 图表逐项展开，长页只在最外层滚 |
| 选择模式 | 点行切换选中 + 底条换成 `selection-actions`（批量完成 / 删除 / 取消） | 不适用 | 不适用 |
| 禁用/只读 | 配置 `ui.confirmDelete=false` 时删除仍需二次确认（面板内），不因配置退回 `window.confirm` | 已完成任务行灰化并带对勾，状态动作只在详情与长按菜单里出现 | 无写操作 |

## 7. 手势与返回栈

- **左缘右滑**：`gestures.useEdgeSwipeBack`，左缘 48px 起手，阈值由共享件定；
  返回优先级：先关栈顶面板 → 再退屏（详情 → 列表）→ 再退上级目录 → 最后交给宿主。
- **长按**：500ms / 位移 ≤10px（共享件常量），唤出行级 `quick-menu`，不触发点击。
- **底部抽屉下拉**：96px 或 0.5px/ms 关闭；撑满 48px 展开到 92dvh。
- **列表下拉刷新**：只在列表态启用；详情页禁用，避免与正文滚动冲突。
- **返回键**：宿主 `onExit` 只在栈全空时接管；统计页没有栈，直接交给宿主。
- **焦点**：关面板后焦点回触发按钮，退屏后焦点回原行的 `data-task-id`。

## 8. 状态分层（换壳不重发请求）

```
状态（模块级，按 api + viewParams 分组）
├─ tasks-state.cjs  数据请求 / 分页 / 选中 / 筛选 / 展开的目录节点 / 草稿
└─ narrow/nav.cjs   屏栈 / 面板栈 / 分区折叠 / 每屏滚动位置 / 焦点
        ↑ useNav(React, api, viewParams) / useTasksState(...)
壳（pad / compact / narrow / short）只读模型与导航快照，不持有数据
```

关键签名：

- `useTasksState({ React, api, cfg, viewParams, lang, t, allTables, treeWalk, cx, Icon, TreeNode, TagFilter, injectCss, compact })`
- `navFor(api, viewParams) -> nav`；`useNav(React, api, viewParams) -> { get, subscribe, … }` 的订阅入口
- `nav` 方法：`pushScreen(spec) / replaceTop(spec) / popScreen() / resetScreens() / saveDraft(patch)`、
  `isOpen(id) / toggleSection(id)`、`setSelected(id) / getSelected() / setFocus(id) / takeFocus()`、
  `scrollOf(key) / saveScroll(key, top)`；面板栈直接复用 `lib/panel-host.cjs` 的 `createStore()`（`nav.panels`），
  屏栈与面板栈不各造一套真相。
- 壳内只有 `function NarrowBody(props) { var m = kit.stateFor(props, {...}); var nav = useNav(React, props.api, props.viewParams); ... }`

面板与屏都只存**声明**（`{ kind, title, body, taskId }`），不存渲染闭包：换壳后新壳用新模型
重新渲染同一个面板，因此面板不会引用旧壳的 model，也不会因此重发请求。

## 9. 视觉与样式

- 结构差异只由壳决定；像素细节只写 `[data-wb-lt*]`、`@container` 与壳根类名下的 token 规则。
- 颜色/边框/阴影/遮罩只用主题 token（`--wb-card` / `--wb-line` / `--wb-border` / `--wb-surface`
  / `--wb-accent` / `--wb-muted` / `--wb-ok` / `--wb-warn` / `--wb-danger`）。
- 密度走 `--wb-ctl-*`（粗指针 comfortable），插件不自己写像素断点。
- 新增样式集中在 `client/ui/narrow-v2-styles.cjs`，由 `client/ui/styles.cjs` 单点拼接，
  仍只有 `inject-css.cjs` 注入的那一个 `<style>`。

## 10. 验收

- `pnpm audit:variants`：tasks 四条声明互不相同的壳、顺序合法、历史待整改项已清零。
- `pnpm audit:narrow`：零固定宽度溢出。
- `scripts/test-tasks-compact.mjs`：真注册 + 真渲染断言（窄档行内 0 个勾选框、长按菜单首项能完成、
  分步新建三步、三栏选中、短屏网格、统计 KPI 两列、切档不重发请求用桩计数）。
- 截图覆盖 320×568 / 390×844 / 500×1200 / 834×1112，浅深各一套，存
  `docs/验收截图/narrow/tasks/`。
