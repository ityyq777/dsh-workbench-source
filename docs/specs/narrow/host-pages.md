# host 窄屏 v2 设计稿（宿主六页）

宿主内置页面（首页 / 数据页·事件队列页 / 设置页 / 主题页 / 插件页 / 视图注册总览）与插件视图的共同上游是
[70-窄屏设计语言v2](../70-窄屏设计语言v2.md)、[08-窄屏与移动端](../../AGENTS规范/UI/08-窄屏与移动端.md) 与
[11-窄屏容器与控件选型](../../AGENTS规范/UI/11-窄屏容器与控件选型.md)。通用卡片流、容器裁决、手势与返回栈的
判据在那三篇里已经给全，本稿只写**宿主页面与通用方案不同的地方，以及为什么**。

宿主页面有一条和插件视图不一样的前提：它们不是 `registerAddon` 注册的视图，没有 `variants` 声明，
路由分支直接挂在 `packages/shell/client/client.src.cjs` 的 `WorkbenchPage` 上。所以「一个尺寸段一个独立壳」
在宿主侧目前是**部分兑现**的：`inventory-page.cjs` 用 `engine.isCompact(model.current)` 在同一个组件里分叉，
`styles.cjs` 用视口媒体查询把配置页主从面板拍扁成横滑 chips。本稿第一件事就是把这条口径纠正为
「宿主页也有变体表与独立壳」，六页逐页落地。

约定：源码引用只写路径 + 符号名；尺寸与留白只引用 08 的数字与密度 token，不自己发明；颜色只写主题
token 名（`--wb-card`、`--wb-border`、`--wb-accent`、`--wb-muted`、`--wb-ok`、`--wb-warn`、`--wb-danger`）。

---

## 0. 结论先行

1. **宿主六页统一走「一页一状态容器 + 变体表 + 每档独立壳」，不再有页面内按宽度分叉。**
   现在 `inventory-page.cjs` 的 `compact` 分支与 `styles.cjs` 里把 `.wbh-domains-split` 拍成横滑 chips
   的媒体查询都要撤掉：结构差异只能由壳决定，CSS 只留 `[data-wb-ltN]` 与 `@container` 像素细节。
   理由：这两处都在「同一棵 DOM 里按宽度换结构」，正是 08 判失败的那一类；而且窄档的返回栈、
   抽屉层级、状态保留没法用样式表达。

2. **六页里真正需要「屏间 push」的只有三处：设置页的域子页、设置页的备份四步、视图总览的域详情。**
   首页、数据页、事件队列页、插件页、主题页的主平面都留在同一屏，二级信息一律进 `panel-host`
   的 `bottom`（轻、可中断、保上下文），只有「长、深、要沉浸、要表单宽度」的才 `full`。
   理由：11 的一句话原则；宿主页面没有「返回上一层页面」的语义，硬 push 会让返回键含义漂移。

3. **窄档顶栏只有一行四槽：返回/收起 · 标题 · 一个主操作 · 「⋯」；搜索、筛选、页大小、自动刷新都不许
   常驻第二行。** 命令型动作进 `quick-menu.cjs`，带状态的设置项（页大小、系统列、已删行、自动刷新间隔）
   进 `bottom` 抽屉的「设置」面板 —— 菜单项表达不了「开关 + 当前值」，硬塞会让菜单变成第二个设置页。
   理由：08 红线 + 11 的容器判据；这也是六页里唯一统一到像素级的公共约束。

4. **宿主页的变体命名与插件视图对齐：`home` / `data` / `queue` / `config` / `theme` / `plugins` / `views`，
   变体 id 形如 `home.narrow`、`home.compact`、`config.pad`。**壳把 `data-wb-variant` 写到根节点**，
   CSS 作用域据此分段；`pad` 档只在结构真的变时才声明（首页、主题页不声明，理由见各页）。

5. **主题页是新页，不是既有页的窄档改造。** 仓库里目前没有主题页：颜色全部来自 DSH 主题变量派生的
   `--wb-*`，切换由 DSH 自身设置承担，workbench 侧只有 `packages/addons/lib/visual-tokens.cjs` 与
   `packages/addons/lib/density-tokens.cjs` 两套 token。本页设计成「只读 + 本地预览」的宿主内置页，
   token 小样只取运行时计算值，绝不新建色板。

---

## 1. 六页共用前提

### 1.1 共享件词汇表（宿主页只准用这些）

| 共享件 | 入口符号 | 宿主页用它干什么 | 六页里的落点 |
| --- | --- | --- | --- |
| 面板宿主 | `packages/addons/lib/panel-host.cjs` 的 `PanelHost`、`createStore`、`usePanels` | 抽屉与全屏页的层级、遮罩、关闭动画、焦点归还 | 六页全部 |
| 卡片流 | `packages/addons/lib/card-list.cjs` 的 `CardList`、`Card`、`pageState`、`skeletonRows` | 一卡一件事的主平面、分区粘性头、空/骨架/更多 | 首页、数据、队列、插件、视图 |
| 卡片密度 | `packages/addons/lib/card-density.cjs` 的 `LEVELS`、`caps` | 决定一张卡露几个字段、几行正文、几个动作 | 首页、数据、队列、插件、视图 |
| 贴底条 | `packages/addons/lib/sticky-bar.cjs` 的 `StickyBar`、`actions`、`maxVisible`、`spacerStyle`、`flow:"inline"` | 全屏页与抽屉里的唯一主操作；吃安全区与键盘 | 设置、备份四步、视图详情 |
| 横滑条 | `packages/addons/lib/scroll-strip.cjs` 的 `ScrollStrip`、`Chip`、`groups`、`snap` | 主题预览卡、方案切换、视图域页签 | 主题、设置、视图 |
| 就地菜单 | `packages/addons/lib/quick-menu.cjs` 的 `QuickMenu`、`positionOf`、`items.confirm` | 顶栏「⋯」里的命令型动作（2–6 条） | 六页全部 |
| 对话框 | `packages/addons/lib/overlay.cjs` 的 `Modal`、`sheetStyles` | 危险操作二次确认（重置、删方案、清理历史、覆盖导入） | 设置、队列、数据 |
| 折叠 | `packages/addons/lib/disclosure.cjs` 的 `createDisclosure`；`packages/addons/lib/section-fold.cjs` 的 `createSectionFold`、`wb-fold:` | 设置分组折叠、视图按域折叠、主题 token 分组 | 设置、视图、主题 |
| 工具条收窄 | `packages/addons/lib/toolbar-collapse.cjs` 的 `ToolbarCollapse`、`fitItems` | 顶栏第二排不许出现时，把动作收进「更多」 | 数据、队列、插件 |
| 状态面板 | `packages/addons/lib/state-panel.cjs` 的 `state-panel` | 空 / 离线 / 错误的「标题 + 说明 + 一个动作」 | 六页全部 |
| 布尔开关 | `packages/addons/lib/switch.cjs` | 插件启停、系统列、已删行、自动刷新 | 插件、数据、队列、设置 |
| 分步 | `packages/addons/lib/stepper.cjs`、`staged-dialog.cjs` | 备份四步的进度与回退 | 设置（备份） |
| 手势 | `packages/addons/lib/gestures.cjs` | 长按、左缘返回、抽屉拖拽的常量 | 首页排序、队列/数据抽屉、视图长按复制 |
| 筛选项 | `packages/addons/lib/filter-checklist.cjs`、`tag-filter.cjs` | 抽屉里的多选筛选 | 数据、队列 |
| 令牌 | `packages/addons/lib/density-tokens.cjs`、`visual-tokens.cjs` | 控件高度、面板高度、圆角、间距 | 六页全部 |

规则：以上任一件能表达的，宿主页不许再手写一份。宿主页里出现第二套 `Modal`、第二套 `<details>`、
第二套贴底条，一律按 03 号红线判回退。

### 1.2 变体表与壳（宿主侧唯一新增机制）

宿主页没有 `registerAddon` 的 `variants` 字段，因此需要一份宿主自己的变体表。设计如下（本次只写设计，
不建文件）：

| 事项 | 设计 | 理由 |
| --- | --- | --- |
| 变体表位置 | 新增 `packages/shell/client/host-variants.cjs`，导出 `PAGES`（页面 id → 有序变体数组）与 `resolveHostVariant(pageId, display)` | 与 `display-variants.cjs` 的 `resolveVariant` 同一套解析规则，不另写一份裁决 |
| 描述符来源 | `packages/shell/client/display.cjs` 的 `snapshot()`（渲染期用 `useDisplay`） | 宿主已把 `data-wb-ltN`、`data-wb-compact`、安全区、键盘高度写进根节点，页面不自己量 |
| 裁决函数 | 直接调 `packages/addons/lib/display-variants.cjs` 的 `resolveVariant(decls, display)` | 纯函数、闭区间、同分取后写者胜；插件视图与宿主页共用一套语义，模拟器才可信 |
| 壳组件 | 每档一个壳文件，如 `home-narrow.cjs` / `home-compact.cjs` / `config-narrow.cjs` / `config-pad.cjs`；壳内不读宽度、不含 `resolveHostVariant` | 「一个尺寸段一个独立壳、壳内不再按宽度改结构」 |
| 状态容器 | 每页一个状态容器（`homeState` / `dataState` / `queueState` / `configState` / `themeState` / `pluginsState` / `viewsState`），壳只收 props 与回调 | 08：状态提到壳之上；切档不重发请求、不丢滚动位置 |
| 路由分支 | `WorkbenchPage` 的每个分支渲染 `PageHost(pageId)`，由它解析变体并渲染对应壳 | 路由分支已经是 hooks 外壳（`ConfigView`、`DataPagesView`），再包一层不会多挂钩子 |
| 变体可见性 | 壳把 `data-wb-variant="home.narrow"` 写在根节点 | 样式作用域与视图总览的「当前命中」都读它，模拟结果才等于真实渲染 |
| 样式边界 | CSS 侧只留 `[data-wb-ltN]` 的 token 级细节与 `@container` 的内部像素细节；不写按视口宽度改结构的媒体查询 | 04 / 08 的共同红线；结构差异已经在壳里了 |
| 兜底 | 解析结果为空时渲染 `wide` 壳（无谓词变体恒真） | 描述符缺字段时页面仍可用，不白屏 |

### 1.3 三档宽度与「每档要不要独立壳」

| 档位 | 谓词（对齐 61 的变体表） | 典型设备 | 是否每页都建壳 |
| --- | --- | --- | --- |
| `narrow` | `{ maxWidth: 519 }` | 390×844 手机竖、320×568 | 六页全部建壳（窄档结构都变） |
| `compact` | `{ maxWidth: 759 }` | 500×1200 分屏、640×900 平板分屏、673×841 | 首页、数据、队列、设置、主题、插件、视图全部建壳 |
| `pad` | `{ maxWidth: 899 }` | 820×1180 竖放平板、834×1112 | 只给 `data`、`queue`、`config`、`plugins`、`views` 建壳；`home`、`theme` 复用 `compact` 或 `wide` 壳（见各页） |
| `short` | `{ maxHeight: 560 }` | 844×390 手机横 | 只给 `queue`、`plugins` 声明，结构与 `compact` 相同、只压首屏（见各页） |

判定顺序与插件视图一致：`short` → `pad` → `compact` → `narrow` 的具体度比较，同分取变体数组里靠后的一个；
所以变体数组的顺序统一写成 `wide → narrow → compact → pad → short`（越具体的写越后）。
390×844 命中 `narrow`；844×390 只会命中 `short`（宽度 844 不满足 `compact`，高度 390 满足 `short`）；
820×1180 命中 `pad`。

### 1.4 顶栏一行的四槽契约

窄档六页共用同一行顶栏，槽位固定，不许加第二行：

| 槽 | 内容 | 实现约束 |
| --- | --- | --- |
| leading | 只在「屏间 push」时出现返回（`full` 面板自带返回时不重复给）；否则给收起/关闭 | 命中区不低于 `--wb-ctl-h-md`；键盘走原生 button |
| title | 页面标题单行，超长省略，`title` 属性给全称 | 不做换行、不加副标题；副标题进 `⋯` 或抽屉 |
| 主操作 | 每页只有一个，见各页「主操作」列；有进行中的任务时同位置换成进度文案 | 主操作用 `--wb-btn-primary` 高度档，其它动作不得同色同权 |
| 「⋯」 | 命令型进 `quick-menu.cjs`；带状态的设置项进 `bottom` 抽屉 | 打开后不允许再套抽屉；菜单 2–6 条，超出就改成整屏面板 |

搜索的口径统一：顶栏放大镜 → `panel-host` 的 `kind:"full"` 搜索屏（输入框在顶部、结果卡流、
点选后关闭并定位到目标）。**搜索框不许常驻主平面上方**，也不做 chip 横滑条。

### 1.5 留白与命中区（只引用 08 的数字）

| 场景 | 数值 | 出处 |
| --- | --- | --- |
| 主区留白（≤760） | `10px 10px 16px` | 08 |
| 主区留白（≤420） | `8px 8px 12px` | 08 |
| 顶栏留白（≤760 / ≤420） | `12px` / `10px` | 08 |
| 插件页容器（≤760） | 左右不加边距，只留底部 `16px` | 08 |
| `.wb-inner` 间距（≤760） | `12px` | 08 |
| `client-base-styles.cjs` 容器（≤760 / ≤420） | `padding: 0 0 8px` / `0 0 6px` | 08 |
| 卡片内边距（≤760 / ≤420） | `12px` / `10px` | 08 |
| 卡片流网格最小列宽（≤760 / ≤420） | `140px` / `120px` | 08 |
| 粗指针控件高度下限 | `--wb-ctl-h-md`（32px） | 08 / `density-tokens.cjs` |
| 原生 checkbox | 14px；触屏 16px | 08 |
| 视口 | 必须 `viewport-fit=cover`，安全区走 `--wb-safe-*` | 08 |
| 抽屉高度 | 默认 `62%`（`--wb-panel-h-half`），可拖到 `92dvh`（`--wb-panel-h-max`） | 08 / 11 |
| 手势 | 长按 500ms、位移 ≤10px；左右滑 60/120px；抽屉 80px 或 0.5px/ms；左缘 48px | 08 / `gestures.cjs` |

宿主页不得自行新增像素常量；缺一档就走 token（`--wb-ctl-*`、`--wb-space-*`、`--wb-radius-*`、`--wb-gap-block`）。

### 1.6 六态口径（六页共用一张底表）

| 态 | 主平面 | 面板/屏 | 文案位 |
| --- | --- | --- | --- |
| 加载中 | `card-list` 的 `skeletonRows`（3–5 行，形状随卡密度档） | 不预先开抽屉 | 无文案，只给 `role="status"` |
| 空 | `state-panel`：标题 ≤12 字、说明 ≤40 字、一个动作 | — | 例：「还没有首页卡 / 去插件页安装或启用插件后回到这里」 |
| 错误 | `state-panel` + 「重试」；错误原文进 `⋯ → 诊断信息` 或抽屉底部 | 抽屉内错误就地显示，不关抽屉 | 不复述堆栈 |
| 离线 | 主平面顶部一条 `sticky-bar` 静态条（非交互），文案说明「数据可能不是最新」 | 打开抽屉仍可用，操作转「稍后重试」 | 只在数据页/队列页/插件页出现 |
| 锁定 | 本六页不适用（宿主页不加密）；备份导入的密码字段走 `secret-field.cjs` | — | 明确写「不适用」 |
| 长内容 | 单行省略 + `title`；完整内容进 `bottom` 抽屉（JSON）或 `full` 屏（表单） | 抽屉内可滚，底部主操作固定 | 超长载荷 >100KB 时截断并明示 |

### 1.7 六页速查（首屏必达 / 主平面 / 面板 / push / 差异化判据）

| 页面 | 首屏必达（不滚动、不开面板） | 主平面 | 面板与 push | 差异化判据 |
| --- | --- | --- | --- | --- |
| 首页 | 置顶卡（有 pin 时）或第一张分区卡 + 分区头 | 单列卡片流（置顶 + 分区） | 搜索 `full`；管理入口 `quick-menu`；无 push | 卡是「入口」不是记录：要置顶、要拖拽、管理卡密度不同，不能套记录流的分页模型 |
| 数据页 | 第一张表卡 + 域分区头 | 域分区 + 表卡流 → 表内行卡流（`full`） | 行 JSON `bottom`；筛选/显示设置 `bottom`；表详情 `full` | 数据是任意 JSON 行，没有稳定「标题字段」；只能给 2–3 关键字段，完整值必须进抽屉 |
| 事件队列页 | 三个状态数 + 第一张事件卡 | 三数状态行 + 事件卡流 | 载荷 `bottom`；运行速览 `bottom`；筛选 `bottom`；清理历史 `Modal` | 运维视角要「一眼看健康」，卡片流必须让位给三个数；速览是辅助，不能占首屏 |
| 设置页 | 四个分组头（宿主/外观/数据/云端） | 分组折叠清单 → 子页 | 域子页 `full`；备份四步 `full`；危险 `Modal`；方案 `bottom` | 配置是「很多域 × 每条都带控件」的树，主平面只能是目录；详情必须独立屏，否则一屏两件事 |
| 主题页 | 当前主题预览卡 + 颜色组头 | 横滑预览 + token 分组 | 无 push；复制是行内动作 | 只读 + 对照，没有「编辑」语义；token 小样必须取运行时值，不能复制色板 |
| 插件页 | 第一张插件卡（含开关） | 单列插件卡流 | 详情 `bottom`；搜索/筛选 `full`；卸载 `Modal` | 最高频是启停，必须内联在卡上；版本与来源是二级信息，进详情 |
| 视图总览 | 第一个域组头 + 首条视图行 | 按域折叠清单 | 域/视图详情 `full`；复制 `quick-menu`；只看问题是菜单命令 | 诊断页要「id + 命中」两列对齐；卡片流只保留 id 与命中，表格在这里反而更贵 |

---

## 2. 容器裁决表（六页共用的二级信息去处）

| 内容 | 容器 | 理由 |
| --- | --- | --- |
| 单条事件的完整载荷 | `bottom` 抽屉，`panel-host` 的 `kind:"bottom"` | 轻、保上下文、看完即关；现在的 `event-payload-overlay.cjs` 用居中 `Modal`，窄档要换壳 |
| 数据行的整行 JSON | `bottom` 抽屉（替代 `data-view.cjs` 自绘的 `-drawer` `aside`） | 窄档不能有自绘遮罩层，抽屉层级只留一份 |
| 按域/按类型的筛选 | `bottom` 抽屉，内部用 `filter-checklist.cjs` 分组 | 多选 + 计数，菜单表达不了；不用 `full` 因为要边筛边看列表 |
| 显示设置（页大小 / 系统列 / 已删行 / 自动刷新间隔） | `bottom` 抽屉 | 4 项带状态，且改完立刻要用到主平面 |
| 设置页的某个域配置 | `full` 屏（`kind:"full"`、`hideBase`），走返回栈 | 表单长、需要滚动与键盘，返回要回目录 |
| 备份/导入导出四步 | `full` 屏逐步替换（同一 `full` 面板内换步，不叠面板） | 流程必须可回退、可中断；叠面板会让返回键含义不清 |
| 视图域详情（变体表 / 模拟器 / 插槽 / 问题） | `full` 屏 | 内容超过一屏半，且要能对照 | 
| 危险操作确认 | `overlay.cjs` 的 `Modal`（不占返回栈） | 必须阻断，不可滑动关掉；11 的判定 |
| 顶栏命令（刷新、检查更新、复制、只看问题） | `quick-menu.cjs` | 2–6 条命令，就地弹出，不占返回栈 |
| 主题预览 / 方案切换 | `scroll-strip.cjs` 横滑卡（就地），不升屏 | 一眼比较，选中即生效，没有「返回」语义 |

禁止项（六页一致）：抽屉里再开抽屉；用抽屉高度模拟层级；窄档开 `kind:"right"`（会顶掉右滑返回）；
把目录/筛选压到主平面上方当第二行。

---

## 3. 首页（home）

### 3.1 现状（宽档）

`packages/shell/client/home-cards.cjs` 的 `homeCards` 渲染 `.wb-root.wb-home` 一个 `.wb-inner`：

1. `.wb-hero`：标题 + 标语 + `modeSwitch`（`standard` / `small` / `list` 三态分段控件）+ `CloudPill`；
2. `props.Search` 搜索框（常驻主平面）；
3. `homeSection`（`packages/shell/client/home-categories.cjs`）按宿主下发的栏目分组，每组一个
   `.wb-home-grid`（`styles.cjs` 里最小列宽 236/248px 的 auto-fill 网格）；
4. 「管理」网格：主题/设置/数据/插件/视图总览等系统入口卡（`systemCard`）。

卡片是 `<button>`，三态只改根节点修饰类 `mode-standard|mode-small|mode-list`；密度以宿主配置
`ui.homeCardMode` 为唯一真相，旧 `localStorage` 值只在 `needsMigration()` 时迁一次。

### 3.2 窄档问题

一屏里塞了四件事（hero、搜索、分类网格、管理入口），而卡片最小列宽把单列卡撑到接近满屏，
首屏通常只露出 1.5 张卡；搜索框占着第二行；没有置顶与排序，常用插件永远按注册顺序排在后面。

### 3.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 首页            [搜索]           [⋯]   │   ← 主操作=搜索；⋯ 里是管理入口与密度
├ 主平面（单列卡片流，CardList）──────────┤
│ 置顶（0–3 张，D3，长按可拖）            │
│   ┌ 焦点卡 ────────────────────────┐   │
│   │ icon  名称              v1.2.0 │   │
│   │ 说明一行（clamp）              │   │
│   │ [打开]                    [⋯]  │   │
│   └────────────────────────────────┘   │
│ 分区头「记录 · 3」                      │
│   卡（D2）×3                            │
│ 分区头「理财 · 2」                      │
│   卡（D2）×2                            │
│ 分区头「管理 · 6」                      │
│   卡（D1，单行）                        │
├ 贴底条（仅在整理态出现）───────────────┤
│  [完成整理]                            │
└────────────────────────────────────────┘
```

- **置顶区**：被用户 pin 的卡（0–3 张）固定在主平面最上方，单列、D3（`card-density.cjs` 的 `D3`：
  4 行、6 字段上限、1 个常显动作）。没有 pin 时整个置顶区不渲染，不留空框。
- **分区**：沿用 `homeSection` 的栏目语义与顺序，分区头粘性置顶（`card-list.cjs` 的 `groups`），
  分区头右侧给计数，不给「展开/收起」（首页的分区本来就短，折叠会把唯一的内容藏掉）。
- **管理入口**：单独一个分区，D1 单行卡（icon + 名称 + 箭头），不进顶栏「⋯」的二级层级里重复。
- **搜索**：顶栏放大镜打开 `kind:"full"` 搜索屏；结果用同一张卡渲染，点选即进入插件视图并关闭搜索屏。
- **密度**：窄档不再提供 `standard/small/list` 三段切换 —— 单列结构下三态没有结构差异。
  把 `ui.homeCardMode` 映射成卡片密度：`list` → D1（管理入口式单行）、`small` → D1、`standard` → D2
  （置顶卡固定 D3）。映射写在状态容器里，壳不读配置。
- **整理态**：长按任意一张卡 500ms（`gestures.cjs` 常量）进入整理态：卡片左侧出把手、卡片抖动取消、
  置顶区与分区的卡都可拖；拖动中其它卡让位，松手落位并写回顺序。键盘用户按住空格 + 上下箭头移动，
  `aria-grabbed` 与 `role="listitem"` 同步；贴底条出现「完成整理」，再按 Esc 或点它退出。
- **写回**：顺序与 pin 写成宿主偏好（建议新增配置键 `ui.homeCardPins` 与 `ui.homeCardOrder`），
  不放 `localStorage` —— 跨设备一致，且与现有 `ui.homeCardMode` 同一真相来源；配置中心新增键要按
  02 号同步 schema 与能力清单。

### 3.4 容器与共享件

| 需求 | 用件 | 说明 |
| --- | --- | --- |
| 单列卡片流 + 分区粘性头 | `card-list.cjs` 的 `CardList`、`groups` | 空态/骨架/更多由 `pageState`、`skeletonRows` 一起给 |
| 密度 | `card-list.cjs` 的 `density` 或 `cardDensity.caps` | 置顶 D3、分区卡 D2、管理区 D1 |
| 长按拖拽 | `gestures.cjs` 的长按常量 + 壳内排序状态 | 500ms / 位移 ≤10px；不为首页另写一套手势阈值 |
| 整理态贴底条 | `sticky-bar.cjs` 的 `StickyBar`（只传 `h` + children 的静态形态） | 吃 `--wb-safe-bottom` |
| 管理入口「⋯」 | `quick-menu.cjs`（5–6 条命令） | 超过 6 条就改成整屏「管理」面板，不许长菜单 |
| 搜索 | 全屏搜索屏（`panel-host` `kind:"full"`） | 复用现有 `Search` 组件的结果渲染 |
| 空态 | `state-panel.cjs` | 无插件与「无首页卡」共用同一形态，文案不同 |

### 3.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `home.wide` | 无谓词（兜底） | `homeWide`（现有 `homeCards`） | 多列 auto-fill、hero 一行、搜索常驻、三态切换 |
| `home.narrow` | `{ maxWidth: 519 }` | `homeNarrow` | 单列卡流；hero 收成顶栏标题；搜索进放大镜；密度映射取代三态；置顶 + 拖拽 |
| `home.compact` | `{ maxWidth: 759 }` | `homeCompact` | 双列小卡（D1）+ 分区折叠（`section-fold`，默认展开前两个分区）；置顶仍单列 |
| `home.pad` | 不声明 | 复用 `homeCompact` | 760–899 只是列宽变大，结构不变；按 08「不为只改间距造空壳」 |

`home` 不声明 `short`：横屏时单列仍然可读，压缩首屏的收益小于丢掉置顶区可见性的代价。

### 3.6 留白与命中区

- 主区用 08 的 `10px 10px 16px`（≤420 收 `8px 8px 12px`）；顶栏 `12px` / `10px`。
- 卡片内边距吃 `--wb-card-pad-x/--wb-card-pad-y`（`card-density.cjs` 只动字号与 clamp，不碰留白）。
- 整理态的把手命中区与卡片同高；拖动让位动画 ≤ `--wb-motion`（140ms），不做长惯性。
- 卡内主操作高度走 `--wb-btn-row`（`density-tokens.cjs`），粗指针下不低于 `--wb-ctl-h-md`。
- 分区头的点击整行都是命中区（不是只有文字），命中高度由密度映射决定。

### 3.7 状态、截断与键盘

- 空态：无插件时给「还没有首页卡 / 去插件页安装或启用插件后回到这里」+ 一个「去插件页」；
  有插件但全被过滤时给「没有匹配的插件」+ 「清除搜索」。
- 加载：三行同密度的骨架；置顶区在数据到达前不出现，避免高度跳动。
- 长文案：卡名两行内 clamp，说明一行 clamp，版本徽标不换行；管理入口不显示说明。
- 长列表：卡流一次渲染当前分区，滚动到底再取下一分区（不做无限滚动 + 虚拟列表的组合）。
- 键盘：Tab 顺序 = 顶栏 → 置顶卡 → 分区卡 → 管理卡；整理态用空格抓取/放下、箭头移动、Esc 取消
  （取消要回到进入整理态前的顺序）。
- 安全区：贴底条吃 `--wb-safe-bottom`；首页没有输入框，不需要键盘避让，但整理态贴底条仍要随
  `--wb-kb` 上移（拖拽时用户可能正在搜索屏里回来）。

### 3.8 验收要点

1. 390×844 下首屏不滚动即可看到置顶区（有 pin 时）至少 1 张卡与一个分区头；`document.querySelectorAll("table")` 为 0。
2. 长按一张卡 500ms 进入整理态：出现把手与「完成整理」；拖动后退出并刷新页面，顺序保持
   （读配置 `ui.homeCardOrder` 或重新进入仍是新顺序）。
3. 搜索只在顶栏放大镜出现：主平面 `.wb-hero` 内不存在搜索输入框节点；点放大镜后出现 `full` 面板。
4. 空态截图：说明 ≤40 字、只有一个动作按钮；骨架态截图：3 行、不出现空框。
5. 320×568 下 `document.documentElement.scrollWidth === clientWidth`（无横向滚动）。

### 3.9 差异化：为什么不是「窄档直接复用插件卡片流」

插件卡片流（`card-list.cjs`）的默认假设是「一组同类记录 + 排序 + 分页」。首页卡不是记录：它们按栏目
分组、有置顶、有管理入口这种完全不同密度的卡、还要能拖拽排序。硬套会得到「把管理入口当成分区里的一条
记录」这种结构错误，也会让置顶与分区折叠互相打架。所以首页的壳自己管「置顶区 + 分区」两层，只借用
`CardList` 的卡与分区头，不借用它的分页模型。

---

## 4. 数据页 / 事件队列页（data / queue）

两页共用同一条改造主线：**宽档是表格，窄档是「分区头 + 卡片流」，完整 JSON 走底部抽屉**。
差异只在「一行是什么」与「筛选维度」上，所以合成一节，先写共用口径，再分别落地。

### 4.1 共用口径

- 窄档不渲染 `<table>`；也不渲染「卡片里塞一个可横向滚动的小表格」。
- 一张卡 = 一行的**摘要**：2–3 个关键字段（D2 档：3 行、4 字段上限、2 个动作）。
- 完整字段（整行 JSON / 完整载荷）进 `panel-host` 的 `kind:"bottom"` 抽屉，抽屉内单列、可滚、
  底部固定「复制」与「关闭」。
- 筛选抽屉按维度分组（数据页：域 / 表；队列页：状态 / 投递方式 / 类型），勾选即生效，
  主平面只显示「筛选 · N」的计数入口，不显示 chip 横滑条。
- 分页在窄档退化为「加载更多」（`card-list.cjs` 的更多态），页大小仍在「显示设置」抽屉里改。

#### 4.1.1 现状（宽档）

- 数据页：`packages/shell/client/data-pages.cjs` 的 `dataPages` 把「浏览」与「备份」合成一个入口两个页签
  （`TABS`，`role="tablist"`，左右箭头切页签、焦点跟随），「浏览」页签体是
  `packages/shell/client/host-pages.cjs` 里的 `HostDataView` —— 由共享
  `packages/addons/lib/data-view.cjs` 的 `createDataView` 生成，带工具条、表格、页大小选择、
  系统列/已删行开关、分页，以及列内格子点开时自绘的 `-drawer` `aside`（`role="dialog"`）。
- 事件队列页：`packages/shell/client/event-queue-page.cjs` 的页面 = 健康条 `wbq-hero`（状态点、更新时间、
  自动刷新、刷新、清理历史）→ 指标 `wbq-stats`（排队/待投递/已完成/死信/订阅）→ 两块速览
  `wbq-insight`（类型分布前 6、最近事件）→ 工具条 `wbq-toolbar`（四个页签「插件/事件/投递/订阅」
  + 状态筛选 + 广播/定向筛选）→ `wbq-table-wrap` 里的 `table.wbq-table`（时间/类型/状态徽标/模式/载荷
  单行省略/错误），点载荷打开 `event-payload-overlay.cjs` 的 `PayloadOverlay`（居中 `Modal`）。

#### 4.1.2 窄档问题

数据页是「左目录 + 工具条 + 多列表格 + 分页」全挤在一屏，宽档靠横向滚动看后半列；
队列页是「健康条 + 5 个指标 + 2 块速览 + 2 排筛选 + 多列表格」一屏两件事，筛选条本身就是一条横向 chip 带。

#### 4.1.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 数据          [刷新]        [筛选·2][⋯]│   ← 主操作=刷新
├ 主平面（CardList，分组=域）─────────────┤
│ 分区头「tasks · 12 张表」               │
│  ┌ 表卡（D2）────────────────────┐     │
│  │ tasks            12 行 · 8 列  │     │
│  │ 主键 id · 最近 3 分钟前        │     │
│  │ [打开]               [⋯]       │     │
│  └────────────────────────────────┘     │
│ …（加载更多）                          │
└────────────────────────────────────────┘
   点卡片 → full 屏：该表的行卡流
   点行卡 → bottom 抽屉：整行 JSON
```

队列页主平面顺序固定为：**状态摘要一行（3 个数）→ 筛选计数入口 → 事件卡流**。指标 5 个与两块速览
不都留在主平面：保留「排队 / 死信 / 待投递」三个数（一行），类型分布与最近事件收进 `⋯ → 运行速览`
（`bottom` 抽屉，只读）。

页签的处理两页一致：数据页的「浏览 / 备份」、队列页的「插件 / 事件 / 投递 / 订阅」都并进顶栏同一行
（选中页签的文字即标题，不再重复页面标题），主平面不新增页签行；页签多到放不下时同一条顶栏内横滑
（`scroll-strip` 的键盘与滚轮语义），仍不换行、不压成 chip 带。理由：仓库红线要求视图标签并进同一行顶栏，
而 08 又禁止在主平面上方加第二条导航/筛选行；两页的页签数都在 2–4 之间，横滑是可接受的代价。

#### 4.1.4 容器与共享件

| 内容 | 容器 | 用件 |
| --- | --- | --- |
| 表目录 / 行列表 | 主平面 + `full` 屏（表内行） | `card-list.cjs`、`state-panel.cjs` |
| 整行 JSON / 完整载荷 | `bottom` | `panel-host.cjs`、`client-common.cjs` 的 `Json` |
| 筛选（域/表/状态/方式/类型） | `bottom` | `filter-checklist.cjs`、`tag-filter.cjs` |
| 显示设置（页大小、系统列、已删行、自动刷新） | `bottom` | `switch.cjs`、`number-field.cjs`、`dropdown-select.cjs` |
| 清理历史 / 重投失败投递 | `overlay.cjs` 的 `Modal`（危险操作） | `quick-menu.cjs` 的 `items.confirm` 只用于轻确认 |
| 刷新 / 自动刷新 / 运行速览 | `quick-menu.cjs` + `bottom` | 顶栏「⋯」 |

#### 4.1.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `data.wide` / `queue.wide` | 兜底 | 现有页面 | 表格 + 侧栏/多列速览 |
| `data.narrow` | `{ maxWidth: 519 }` | `dataNarrow` | 域分区 + 表卡流；行卡 D2（2–3 字段）；JSON 抽屉；筛选抽屉 |
| `data.compact` | `{ maxWidth: 759 }` | `dataCompact` | 双列表卡 + 行卡 D1；筛选仍抽屉 |
| `data.pad` | `{ maxWidth: 899 }` | `dataPad` | 保留表格，但**列集合在壳里给定**（id/主键/行数/更新时间），不放 8–12 列 |
| `queue.narrow` | `{ maxWidth: 519 }` | `queueNarrow` | 三数状态行 + 事件卡流（D2）；筛选/设置/速览全抽屉 |
| `queue.compact` | `{ maxWidth: 759 }` | `queueCompact` | 三数 + 单列事件卡（D2）+ 两行速览；筛选仍抽屉 |
| `queue.pad` | `{ maxWidth: 899 }` | `queuePad` | 保留表格但裁到 4 列（时间/类型/状态/载荷）；速览回两列 |
| `queue.short` | `{ maxHeight: 560 }` | `queueShort` | 与 `queueCompact` 同结构，只留状态行 + 首屏卡，速览与设置入口都收进「⋯」 |

#### 4.1.6 留白与命中区

- 主区与顶栏用 08 的数值；表卡的字段行间距吃 `--wb-card-*`，不另写。
- 卡内动作槽最多 2 个可见（D2 的 `actions` 上限），其余进卡内 `⋯`；卡内 `⋯` 与顶栏「⋯」不是同一个
  菜单实例，同一时刻只允许一个打开。
- 抽屉内底部操作条：两个按钮并排，主按钮在右；高度 `--wb-btn-primary`，吃 `--wb-safe-bottom`。
- 筛选抽屉的每组标题可点整行折叠；勾选项命中区整行，checkbox 用原生尺寸（14/16px）。
- 载荷单行省略的卡片，点整卡可开抽屉（不只是点省略号处），命中区 ≥ 卡片可见高度。

#### 4.1.7 状态、截断与键盘

- 自动刷新开时，主平面顶部不新增一行，只在顶栏主操作位置显示「更新于 hh:mm:ss」。
- 队列空态与数据空态分开：队列空态说「队列是空的 / 新事件发布后会出现在这里」，数据空态说
  「这张表还没有数据」；都只给一个动作（刷新 / 去设置显示项）。
- 载荷 JSON 超过 `event-payload-overlay.cjs` 的 `MAX_TEXT`（100KB）时截断并明示；复制内容必须与显示一致。
- 抽屉打开时背景滚动锁；抽屉内滚动到顶不把滑动传给背景；拖到 `92dvh` 时顶部不留白。
- 键盘：抽屉打开后焦点进抽屉，Esc 关闭并归还焦点到触发卡；输入筛选时 `--wb-kb` 驱动抽屉高度，
  输入框始终在可视区内。

#### 4.1.8 验收要点

1. 390×844 下数据页与队列页均无 `<table>` 节点；每张卡可见字段 ≤3（D2：id + 行数/类型 + 时间）。
2. 点一行卡打开 `bottom` 抽屉，抽屉里是完整 JSON（可滚到底部「复制/关闭」），Esc 关闭后焦点回到原卡。
3. 筛选抽屉勾选「死信」后列表条数变化，主平面上只出现「筛选 · 1」入口，不出现 chip 带。
4. 844×390（`queue.short`）下首屏只见状态行 + ≥2 张事件卡，速览/设置入口在「⋯」里。
5. 820×1180（`data.pad`）下表格列数等于壳给定的 4 列，没有横向滚动。

---

## 5. 设置页（config）

### 5.1 现状（宽档）

`packages/shell/client/host-pages.cjs` 的 `configPage` / `ConfigView` 渲染 `pageShell` + `DomainsConfig`
（`packages/shell/client/host-config-domains.cjs`）：左侧 `.wbh-domain-list` 是配置目录（宿主项固定首项、
副标题当前方案名、badge 已改 N 项），右侧 `.wbh-domains-split` 是单域配置——`hostConfigPane` 组出
`SchemeBar` + 分组折叠（`disclosure.cjs` 的 `Disclosure`，`renderGroup` 用 `groupBlock`，meta 写「N 项」）
+ 云端块（`CloudSettings`，`bare` 模式避免双层边框）。备份偏好候选来自 `backupTablesOf`
（只列 `persistence === "persistent"` 且 `backupKey !== null` 的表）。

窄档现状：`styles.cjs` 里 `.wbh-domains-split` 在 900 以下拍成单列、目录变横向 chips。这是「同一棵树靠
媒体查询换结构」，必须撤掉，改成壳。

### 5.2 窄档问题

目录 + 详情 + 分组折叠 + 备份卡在同一屏：目录占掉一屏的顶部，点进某个域后还要在同一屏里滚动找
「保存」；备份与导入导出是四段长流程，被塞在一个卡里，用户不知道「现在第几步、会不会覆盖」。

### 5.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 设置           [方案]           [⋯]    │   ← 主操作=方案切换（scroll-strip 的 bottom 版）
├ 主平面（分组折叠清单）─────────────────┤
│ ▸ 宿主偏好    已改 2 项                │
│ ▸ 外观与密度  跟随 DSH 主题            │
│ ▸ 数据与备份  12 张表                  │
│ ▸ 云端同步    已登录                   │
│ ▸ 插件域（按域，D1 行）                │
│    tasks · 已改 1 项              ›    │
└────────────────────────────────────────┘
   点一行 → full 屏（子页）：分组 + 行 + 保存
   点「备份」→ 同一 full 面板内四步：选范围 → 校验 → 执行 → 结果
```

- **主平面**：分组折叠清单（`section-fold` 持久化，key 前缀 `wb-fold:`）。每个域一行 D1 卡：
  域名 + 「已改 N 项」+ 箭头；点行进 `full` 子页。
- **子页**：`kind:"full"`、`hideBase`，顶栏 = 返回 + 域名 + 「保存」；内容 = 该域的分组折叠 +
  行（普通行/master-detail 行由声明决定）；贴底条 `flow:"inline"` 承载「保存 / 恢复默认」。
- **备份与导入导出**：不再是一个卡，而是 `full` 屏里的四步，`stepper.cjs` 给进度：
  1. **选范围**：表多选（`backupTablesOf` 的候选，按域分组）+ 格式；候选为空时给 state-panel。
  2. **校验**：预检结果（表是否存在、可读行数、预计大小、覆盖风险）——只读列表，不改范围；
     有问题给「回到第 1 步」。
  3. **执行**：进度（已完成/总数、当前表），可取消；取消要说明已写入了什么。
  4. **结果**：成功/失败表清单 + 回执复制；失败项给「重试失败项」。
- **危险操作**：`wb.configReset`（恢复默认）、方案删除（`wb.configSchemeDelete`）、备份导入时的
  「覆盖本机数据」一律用 `overlay.cjs` 的 `Modal`：标题说清对象、正文写影响范围、主按钮是危险色、
  取消在左。不许用抽屉承载确认。
- **顶栏「⋯」**：恢复默认（对当前分组）、复制方案、诊断信息（版本/域/最后保存时间）。

### 5.4 容器与共享件

| 需求 | 容器/用件 | 说明 |
| --- | --- | --- |
| 目录 → 子页 | `full` 屏 + 返回栈 | 子页返回后保留目录滚动位置与展开项 |
| 分组折叠 | `disclosure.cjs` / `section-fold.cjs` | 禁止手写 `<details>`；持久化 key 加 `config:` 前缀 |
| 方案切换 | `scroll-strip.cjs`（就地）+ `bottom`（方案管理） | 窄档不把方案条排成下拉 |
| 备份四步 | `stepper.cjs` + `staged-dialog.cjs` + `sticky-bar.cjs` | 同一 `full` 面板内换步，不叠面板 |
| 行控件 | `switch.cjs`、`number-field.cjs`、`dropdown-select.cjs`、`secret-field.cjs` | 与宽档同一套行渲染，不另写 |
| 危险确认 | `overlay.cjs` 的 `Modal` | 不占返回栈、不可滑动关 |
| 保存反馈 | 行内提示 + `sticky-bar` 状态，不用 toast 盖住顶栏 | |

### 5.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `config.wide` | 兜底 | 现有 `DomainsConfig` 两栏 | 目录 + 详情同屏 |
| `config.narrow` | `{ maxWidth: 519 }` | `configNarrow` | 目录清单 → 子页 push；分组默认折叠；备份四步；危险走对话框 |
| `config.compact` | `{ maxWidth: 759 }` | `configCompact` | 同 push，但目录行 D2（副标题 + badge）；子页内分组默认展开 |
| `config.pad` | `{ maxWidth: 899 }` | `configPad` | 目录收成顶栏下的横滑条（`scroll-strip`）+ 单栏详情；不回到两栏 |

`config` 不声明 `short`：横屏时目录与详情仍要完整，压缩会隐藏保存入口。

### 5.6 留白与命中区

- 主区/顶栏用 08 数值；子页内的分组头与行间距吃 `--wb-gap-block`，不新增。
- 目录行命中高度 ≥ 密度映射的行高；badge 与箭头不单独响应点击（整行是按钮）。
- 子页贴底条：可见高度 `--wb-btn-primary` + 安全区；内容底部用 `spacerStyle()` 让出，最后一行不被挡。
- 折叠头（`summary`）整行可点，命中区高度 ≥ `--wb-ctl-h-md`。
- 备份四步的步进条本身不可点跳步；「回上一步」在贴底条左侧，命中高度同主按钮。

### 5.7 状态、截断与键盘

- 目录为空：「没有可配置的插件」+ 一个动作（打开插件页）。
- 子页加载：分组骨架 2–3 组；读取失败：「配置读取失败」+ 重试，正文给错误原文的一行摘要
  （原文进 `⋯ → 诊断信息`）。
- 保存中：贴底条主按钮变「保存中…」并禁用重复提交；失败回滚到保存前的值并留在子页。
- 方案名过长单行省略，`title` 给全名；方案删除用对话框，不用滑动。
- 键盘：抽屉/子页打开后焦点进首个可聚焦控件；数字输入用 `number-field.cjs`（非法红字、不提交）；
  Tab 顺序 = 顶栏 → 分组头 → 行 → 贴底条；`--wb-kb` 驱动贴底条上移。
- 安全区：贴底条与子页内容都吃 `--wb-safe-bottom`。

### 5.8 验收要点

1. 390×844 下设置页主平面只有折叠分组清单（无两栏、无横向 chips）；点一项进入 `full` 子页，
   返回后目录滚动位置与展开项保持。
2. 备份流程四步各有独立屏，第 3 步有可取消的进度、第 4 步有失败表清单；全程只有一个 `full` 面板
   （面板栈深度始终为 1）。
3. 「恢复默认」与「删除方案」都以居中对话框出现（不是抽屉），对话框有取消且默认焦点在取消上。
4. 820×1180（`config.pad`）下是「顶栏横滑目录 + 单栏详情」，不是两栏；DOM 里 `.wbh-domains-split`
   的两列布局不存在。
5. 分组折叠状态在刷新后保持（读 `wb-fold:config:` 前缀的持久化值）。

---

## 6. 主题页（theme）

### 6.1 现状（宽档）

仓库里目前**没有主题页**：宿主与插件所有颜色都取自 DSH 主题变量派生的 `--wb-*`（`--wb-card`、
`--wb-border`、`--wb-accent`、`--wb-muted`、`--wb-ok`、`--wb-warn`、`--wb-danger`），主题切换由 DSH 自身
设置承担。客户端的注入声明里已经列了 `theme`（`packages/shell/client/client.src.cjs` 的 `inject`），但仓库里
没有任何代码消费它 —— 这既是主题页的唯一入口，也是它未知的能力边界。workbench 侧只有两套 token 模块：
`packages/addons/lib/visual-tokens.cjs`（圆角、间距、边框、动效）与 `packages/addons/lib/density-tokens.cjs`（控件高度、面板高度、密度映射）。形态属性由
`packages/shell/client/display.cjs` 写到根节点（`data-wb-ltN`、`data-wb-density`、`data-wb-pointer`）。

因此本节是**新页设计**：宿主内置「主题」页，定位为「看当前生效的 token + 本地预览深浅对照」，
不新建色板，不复制 DSH 主题实现。

### 6.2 窄档问题

一句话：现在根本没有这一页，用户在窄屏上无法回答「我现在这套主题下，卡片、边框、危险色、圆角分别
长什么样」；宽档若照抄桌面设置里的主题列表，会变成一列名字 + 一个选中勾，既看不到效果也无法对照深浅。

### 6.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 主题        [浅/深对照]        [⋯]     │   ← 主操作=对照切换
├ 主平面（单列；每块一个分组）───────────┤
│ 预览（横滑 scroll-strip，snap）        │
│  ┌ 当前主题卡 ─┐ ┌ 深色预览 ─┐ …      │
│  │ 迷你页缩略  │ │ 迷你页缩略 │        │
│  └────────────┘ └───────────┘         │
│ 颜色（分组，折叠）                     │
│   ● --wb-card      computed 值  [复制] │
│   ● --wb-border    computed 值  [复制] │
│   ● --wb-accent / --wb-ok / --wb-warn / --wb-danger │
│ 圆角 / 字号 / 间距（三组小样）         │
│ 控件高度（--wb-ctl-h-*，密度相关）     │
└────────────────────────────────────────┘
```

- **预览卡**：横滑条（`scroll-strip.cjs`，`snap`、两端渐隐、键盘左右、滚轮映射）。每张卡是一块
  「迷你页」小样：一张卡、一个边框、一个主按钮、一个危险按钮、一行说明，用真实 token 渲染。
  卡片集合 = 当前主题 + 浅色对照 + 深色对照（若宿主同时提供两套计算值）。
- **token 小样**：每组一行：色块/样张 + token 名（等宽）+ 运行时计算值 + 复制按钮。值一律来自
  `getComputedStyle` 读根节点的自定义属性，**不写死、不猜**；拿不到时显示「—」而不是假值。
- **点选即生效**：分两级，页面顶部要标明当前处于哪一级：
  - 宿主暴露主题切换接口时：点预览卡 = 调用它，全局生效，页面不缓存；
  - 未暴露时：点预览卡 = 只在页面容器内预览（`data-wb-theme-preview` + 局部变量覆盖），
    顶栏下给一条「预览中，未应用到 DSH」的静态提示条，并提供「退出预览」。
- **浅深对照**：对照态把主平面分成上下两段（上浅下深），或单列轮流渲染两张卡；不做左右两列
  （窄档不放并排对照）。
- **不变量**：本页不提供取色器、不提供自定义色、不写 `localStorage`；所有颜色仍然只能来自主题 token。

### 6.4 容器与共享件

| 需求 | 用件 | 说明 |
| --- | --- | --- |
| 横滑预览 | `scroll-strip.cjs` 的 `ScrollStrip`、`Chip`、`snap` | 键盘左右、滚轮映射、两端渐隐都由它给 |
| token 分组 | `disclosure.cjs` / `section-fold.cjs` | 默认展开「颜色」，其余折叠 |
| 复制 | `clipboard.cjs` + 行内提示 | 不弹 toast 盖住顶栏 |
| 对照切换 | 顶栏主操作（图标 + 文字），状态在 URL/壳状态里 | 不占返回栈 |
| 只读提示 | `sticky-bar.cjs` 的静态 `Bar` | 预览中时贴顶/贴底，一行为限 |

### 6.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `theme.wide` | 兜底 | `themeWide` | 左对照 + 右 token 表（两栏） |
| `theme.narrow` | `{ maxWidth: 519 }` | `themeNarrow` | 单列；预览横滑；对照 = 上下两段；token 分组折叠 |
| `theme.compact` | `{ maxWidth: 759 }` | `themeCompact` | 单列；预览横滑 3 张；对照 = 横滑第二组 |
| `theme.pad` | 不声明 | 复用 `themeCompact` | 760–899 只是卡片变宽；若将来要双栏对照，再加独立 `pad` 壳 |

`theme` 不声明 `short`：横屏时对照与 token 仍要能上下滚，压缩会丢「值」这一列。

### 6.6 留白与命中区

- 主区/顶栏用 08 数值；token 行的间距吃 `--wb-space-sm`，分组之间吃 `--wb-gap-block`。
- 色块 24×24 视觉块 + 整行命中（行高 ≥ `--wb-ctl-h-md`）；复制按钮独立可聚焦，命中高度同 token 行。
- 预览卡宽度由横滑条决定，卡内不留双击区；卡与卡之间的间距吃 `--wb-card-gap`。
- 折叠头命中区同设置页；横滑条两端渐隐不吃命中（点击穿透到滚动容器）。

### 6.7 状态、截断与键盘

- token 读不到：显示「—」+ 该组一行说明「当前主题未提供该变量」，不显示上传/兜底色。
- 没有第二套主题（无深色）：预览只出当前一张卡 + 一张「深色对照不可用」的占位卡，
  说明写「DSH 未提供深色主题」，不给「切换」按钮。
- 长文案：token 名等宽单行省略、`title` 给全名；值长时同样省略，复制始终复制完整值。
- 键盘：横滑条 Tab 进入、左右箭头切换、Home/End 到两端；折叠用原生 `details` 行为；复制后行内提示
  2s 消失，不移动焦点。
- 安全区：不涉及输入框；顶部提示条吃 `--wb-safe-top`，底部内容用 `--wb-safe-bottom` 让位。

### 6.8 验收要点

1. 390×844 下预览区是横滑条（有 `snap`、两端渐隐），键盘左右能切换至少 2 张卡。
2. 颜色组的每个小样显示的是运行时计算值：把根节点 `--wb-accent` 改掉后重新进入页面，小样颜色与值同步变化。
3. 浅深对照态下同屏能看到两套卡（上下或轮流），DOM 里没有任何写死的色值（无 hex/rgb 字面量）。
4. 未暴露主题接口时，点选预览卡后出现「预览中，未应用到 DSH」提示条，退出后 DSH 主题 token 值未变。
5. 320×568 下 token 名与值都不横向溢出（`scrollWidth === clientWidth`）。

---

## 7. 插件页（plugins）

### 7.1 现状（宽档）

`packages/shell/client/addons-page.cjs` 的 `addonsPage`：`.wb-root > .wb-inner.wb-wide` + 页头 +
`.wb-addons`；结构是「风险提示条（`wb-notice.warn.wb-addons-risk`）→ 统计条 `wb-addons-bar`
（总数 / 可升级 + 检查全部）→ 表格 `table.wb-addons-table`」。列：名称 + id、自报版本 vs 已装版本
（`wb-addons-vers` / `wb-addons-mono`）、状态（`wb-addons-status`，带 tone 与 `data-addon-status`）、
更新来源（npm 包名或「无来源」/「有问题」）、操作列（`wb-addons-vsel` 版本下拉 + 检查/升级按钮）。
动作走 `host.addons.*`，返回 `restart-required` 时写明「需要重启 DSH」；无插件管理器时降级为可复制的
`dsh plugin add` 命令。**当前既没有启用/停用开关，也没有搜索与筛选**。

### 7.2 窄档问题

表格的 5 列在窄档只能横向滚动；没有搜索，插件一多就只能翻；启停这类最高频动作根本不在页面上，
用户必须去 DSH 的插件管理器。

### 7.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 插件     [检查更新]      [搜索][筛选·1][⋯]│   ← 主操作=检查更新；搜索/筛选进 full 屏
├ 主平面（CardList，单列）───────────────┤
│ ┌ 插件卡（D2）─────────────────────┐   │
│ │ ● 名称                    v1.2.0 │   │
│ │ id / 来源 npm · 可升级到 1.3.0    │   │
│ │ 状态：运行中            [开关 ●]  │   │
│ │ [详情]                            │   │
│ └───────────────────────────────────┘   │
│ …（加载更多）                          │
├ 贴底条（仅批量态）─────────────────────┤
│  [升级全部可升级项]                    │
└────────────────────────────────────────┘
   开关 → 就地启停（行内状态与禁用）
   详情 → bottom 抽屉（版本/来源/风险/日志摘要/复制安装命令）
   搜索/筛选 → full 屏
```

- **卡片字段**（D2，3 行 4 字段上限）：状态点 + 名称 + 版本徽标 / 来源一行（npm 包名或「无来源」）/
  状态文案 + 内联开关；「详情」是卡内唯一动作，升级与检查更新收进详情或顶栏主操作。
  风险提示（重启要求、本地安装不可自动升级）只在详情抽屉与列表顶部一条 `wb-notice` 里出现，
  不逐卡重复大段说明。
- **内联开关**：`switch.cjs`；开启/关闭调宿主启停接口，行内先乐观更新并在失败时回滚 + 行内红字；
  开关禁用原因（本地安装 / 宿主不支持）写 `title` 与状态行，不弹对话框。
- **详情抽屉**：`bottom`（`62%` 起，可拖到 `92%`）；内容 = 版本对照、更新来源、状态与错误、
  重启要求、复制 `dsh plugin add <pkg>` 命令、卸载/降级入口（若宿主的插件管理器提供；危险项进 `Modal`）。
- **搜索与筛选**：顶栏放大镜打开 `full` 搜索屏；筛选（状态：运行中/已停用/可升级/有问题；
  来源：npm/本地）进同一个 `full` 屏的「筛选」区域或独立 `full` 屏 —— 因为条件带选中态且多选，
  用 `filter-checklist.cjs`，不用 `quick-menu`。
- **批量**：顶栏主操作在有多项可升级时保持「检查更新」，批量升级进贴底条（只在「批量态」出现，
  即用户在多选或筛选视图里）；不做常驻贴底条。

### 7.4 容器与共享件

| 需求 | 容器/用件 | 说明 |
| --- | --- | --- |
| 卡片流 | `card-list.cjs`，D2 | 与首页/数据页同一套卡 |
| 内联开关 | `switch.cjs` | 布尔开关只用它，禁止自绘 toggle |
| 详情 | `bottom` 抽屉 | 轻、可中断；不占返回栈 |
| 搜索 / 筛选 | `full` 屏 | 条件多、要输入、要保留上下文 |
| 危险入口（卸载、降级） | `overlay.cjs` 的 `Modal` | 二次确认 |
| 重启提示 | `wb-notice` / 抽屉内一条 | 不常驻遮住列表 |
| 加载更多 | `card-list.cjs` 的更多态 | 页大小默认 50，宽档行为不变 |

### 7.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `plugins.wide` | 兜底 | 现有表格页 | 表格 + 统计条 |
| `plugins.narrow` | `{ maxWidth: 519 }` | `pluginsNarrow` | 单列卡 + 内联开关；详情 bottom；搜索/筛选 full |
| `plugins.compact` | `{ maxWidth: 759 }` | `pluginsCompact` | 单列卡 D1（名称/状态/开关）+ 详情 bottom；搜索 full |
| `plugins.pad` | `{ maxWidth: 899 }` | `pluginsPad` | 保留表格但裁列（名称/版本/状态/开关/详情），搜索仍 full |
| `plugins.short` | `{ maxHeight: 560 }` | `pluginsShort` | 与 `compact` 同结构；统计条收进「⋯」，首屏只留卡 |

### 7.6 留白与命中区

- 主区/顶栏用 08 数值；卡片内边距与字段间距走 token。
- 开关命中区含整行状态行，命中高度 ≥ `--wb-ctl-h-md`；开关与「详情」之间的间距 ≥ `--wb-space-sm`。
- 顶栏搜索与筛选是两个独立按钮（不塞进一个「更多」里），命中高度同主操作；「⋯」只放命令
  （重启提示、复制全部命令、诊断）。
- 列表顶部风险提示条整行可点进详情（说明来源），不设关闭按钮（避免用户关掉后忘记重启要求）。

### 7.7 状态、截断与键盘

- 无插件管理器：主平面给 state-panel「未检测到插件管理器」+ 一个动作（复制安装命令）；
  此时开关全部禁用并写原因。
- 加载：3–5 行卡骨架（含开关占位），避免开关位置跳动。
- 启停进行中：该行开关显示禁用 + 状态「切换中…」；失败回滚并给行内红字，不整页报错。
- 版本号与包名等宽单行省略，`title` 给全；id 过长同样省略。
- 键盘：开关可用空格切换（原生 `role="switch"` 语义）；焦点顺序 = 顶栏 → 卡 → 开关 → 详情；
  抽屉打开后焦点进抽屉，Esc 关闭并归还。
- 安全区：贴底条与抽屉底条都吃 `--wb-safe-bottom`。

### 7.8 验收要点

1. 390×844 下插件页无 `<table>`；每卡可见字段 ≤4（名称、版本、来源、状态），开关就在卡上。
2. 点开关后该卡状态文案变化；模拟失败时开关回到原位并出现行内红字（截图 + DOM 状态可证）。
3. 点卡片进入 `bottom` 抽屉，抽屉里能看到重启要求与可复制的安装命令；Esc 关闭后焦点回卡。
4. 搜索/筛选入口在顶栏，主平面没有第二行输入框与 chip 带；筛选后卡片数变化。
5. 844×390（`plugins.short`）下统计条不出现在首屏，主平面第一屏是卡片。

---

## 8. 视图注册总览（views）

### 8.1 现状（宽档）

`packages/shell/client/inventory-page.cjs` 的 `InventoryPage`：顶 `wbvi-bar` 是 chips 概览
（error/warn/plugins/views/variants + 当前设备），主体 `wbvi-body` 三栏 = 左插件清单（`wbvi-item`，
tone 点 ok/warn/err + 视图数）+ 中视图表（`wbvi-table`：视图 id、标题、变体数 + 密度、当前命中、问题）
+ 右 `wbvi` side 页签（variants / simulate / slots / issues，汇总 `summaryText`）。
数据来自 `packages/shell/client/views-inventory.cjs` 的 `buildInventory` / `collectIssues`，只读快照。

窄档已经有一段实现：`var compact = engine.isCompact(model.current)`，命中时渲染 `.wbvi.is-compact` =
`compactBar()`（chips）+ `renderCompact()`（插件卡，点开 `panels.push({ kind:"full", … })`），
而 `renderDetailScreen()` 里仍然是 `middle`（表格）+ `side`。这段实现有三个问题：
① 壳内按宽度分叉；② `compactBar` 是 08 明令禁止的 chips 横条；③ 详情屏里还在渲染表格。

### 8.2 窄档问题

这是一张诊断表：三栏并排、5 列视图表、右侧 4 个页签，窄档只能横向滚动；而窄档真正要做的事是
「找到某个视图 → 看它声明了几套变体、现在命中的是哪套 → 复制 id 去代码里定位」。

### 8.3 结构

```
┌ 顶栏一行 ──────────────────────────────┐
│ 视图总览   [搜索]      [只看问题·开][⋯]│   ← 主操作=搜索；只看问题在 ⋯ 里带状态
├ 主平面（按域折叠的分组清单）───────────┤
│ ▸ tasks (3)              E1 W2         │
│    tasks.list           2 变体 · D2    │
│    当前命中 tasks.narrow        [›]    │
│    tasks.detail         1 变体 · D3    │
│ ▸ sites (2)                            │
│ …                                      │
├ 贴底条（长按后出现）───────────────────┤
│  [复制视图 id]   [复制路径]            │
└────────────────────────────────────────┘
   点视图行 → full 屏：变体清单 + 模拟器 + 插槽 + 问题（分区折叠，不渲染表格）
   长按视图行 500ms → 贴底条/quick-menu：复制 id、复制路径
```

- **分组**：按域折叠（`section-fold`，默认只展开第一个有问题的域）；组头 = 域标题 + 视图数 +
  错误/警告计数。
- **视图行**（D1）：`id`（等宽）+ 变体数/密度 + 当前命中（`data-wb-variant` 的实际值）+ 问题徽标；
  不给「标题」列（标题在详情里看，窄档行内放不下）。
- **长按复制**：长按 500ms（`gestures.cjs`）弹出 `quick-menu` 或贴底条两项：「复制视图 id」「复制路径」；
  复制成功给行内提示 2s。键盘等价：行内聚焦后按 `⋯` 或上下文键打开同一菜单。
- **详情屏**（`full`）：四段可折叠分区（变体 / 模拟 / 插槽 / 问题）；变体段用卡列而非表格
  （变体 id + 谓词摘要 + 命中原因），模拟段是设备选择 + 结果行（每行「该视图在这台设备上命中 X」），
  插槽段列出贡献者，问题段按 severity 排。全部单列，不渲染 `<table>`。
- **只看问题**：顶栏「⋯」里一条带当前状态的命令（「只看问题 · 开/关」），切换后关闭菜单；
  主平面上不出现 chips 带，也不出现第二排筛选。
- **概览**：宽档的 chips 概览在窄档不渲染；总数与错误数进顶栏标题右侧的小字（一行内），
  其余进 `⋯ → 概览`（`bottom` 抽屉，只读）。

### 8.4 容器与共享件

| 需求 | 容器/用件 | 说明 |
| --- | --- | --- |
| 分组清单 | `section-fold.cjs` + `card-list.cjs` | 禁止在窄档渲染 `wbvi-table` |
| 视图行 | 行卡 D1，`CardRow` 形态 | 等宽 id 用 `wbvi-mono` 的样式语义（类名可保留） |
| 长按复制 | `gestures.cjs` + `quick-menu.cjs` | 两项命令，不占返回栈 |
| 详情四段 | `full` 屏 + `disclosure.cjs` | 四段默认：变体展开、其余折叠 |
| 模拟器 | `dropdown-select.cjs` + 单列结果行 | 复用 `resolveVariant` 的结果，不在页里重算 |
| 空/错误 | `state-panel.cjs` | 快照缺失时给「宿主未上报注册信息」+ 刷新 |

### 8.5 断点与变体

| 变体 id | 谓词 | 壳 | 真差异 |
| --- | --- | --- | --- |
| `views.wide` | 兜底 | 现有三栏 | 三栏 + chips + 表格 |
| `views.narrow` | `{ maxWidth: 519 }` | `viewsNarrow` | 按域折叠清单 + 行卡；详情 `full` 四段；无表格、无 chips |
| `views.compact` | `{ maxWidth: 759 }` | `viewsCompact` | 同清单，但行卡 D2（加标题与密度字段）；详情同上 |
| `views.pad` | `{ maxWidth: 899 }` | `viewsPad` | 两栏（域清单 + 详情同屏），仍是卡列；不回到三栏 |

`views` 不声明 `short`：诊断页横屏时清单与详情都要能看，压缩会丢掉「当前命中」这一列。

### 8.6 留白与命中区

- 主区/顶栏用 08 数值；组头与行之间吃 `--wb-space-sm`。
- 行卡整行是按钮（打开详情）；长按与点击的区分靠 500ms / 位移 ≤10px，行内不再放第二个按钮。
- 复制菜单项命中高度 ≥ `--wb-ctl-h-md`；菜单出现在被长按的那一行附近（`positionOf`），
  超出视口时翻到上方。
- 详情屏内折叠头整行可点；模拟器的设备选择是原生 select 包装，命中高度同 `--wb-field-h`。

### 8.7 状态、截断与键盘

- 快照为空：state-panel「没有注册信息 / 宿主上报后这里会出现插件与视图」+ 刷新动作。
- 变体数为 0：行卡上给「未声明变体」徽标（warn），详情里说明「只有宽档壳」。
- 长 id / 长谓词：单行省略 + `title`；详情里完整显示并允许复制（两行以内换行）。
- 问题列表很长：详情内分页（`list-pager.cjs`），不在主平面展开。
- 键盘：清单的行可聚焦；Enter 打开详情，`⋯`/上下文键打开复制菜单，Esc 关菜单；
  `full` 详情打开后焦点进首个折叠头，返回键回清单并保持滚动位置。
- 安全区：贴底条吃 `--wb-safe-bottom`；无输入框，不涉及键盘避让（搜索屏除外）。

### 8.8 验收要点

1. 390×844 下 DOM 里没有 `wbvi-table` / `<table>`，主平面是折叠分组 + 行卡；组头有错误/警告计数。
2. 长按一个视图行 500ms 出现「复制视图 id」「复制路径」两项，复制后行内提示出现并 2s 消失。
3. 点视图行进入 `full` 详情，四段可折叠且都是单列；返回后清单滚动位置与展开的域保持。
4. 「只看问题」切换后清单条数变化，主平面不出现 chips 或第二排筛选。
5. 820×1180（`views.pad`）下是两栏（域清单 + 详情），不是三栏，且没有表格。

---

## 9. 跨页一致性（六页共同承担的部分）

### 9.1 返回栈与面板栈的边界

| 动作 | 栈 | 返回后会话状态 |
| --- | --- | --- |
| 打开 `bottom` 抽屉 | 面板栈（`panel-host`） | 关闭回主平面，滚动位置、展开项、筛选都在 |
| 打开 `full` 屏（设置子页、备份四步、视图详情） | 面板栈（`hideBase`） | 关闭回主平面；子页内未保存的改动要先确认 |
| 打开 `overlay.cjs` 的 `Modal` | 不占栈 | 关闭回原处，焦点归还 |
| 左缘右滑 | 只关 `full` 面板 / 退搜索屏 | 不跨路由；抽屉靠下滑或点遮罩关 |
| 顶栏返回 | 路由级（仅当页面自身有上一级时） | 与面板栈互不抢占 |

规则：同一时刻只有一个面板实例；`full` 屏打开时主平面 `aria-hidden` 由 `PanelHost` 负责，
页面不得再自己写。

### 9.2 焦点与键盘

- 打开任何面板：焦点进面板首个可聚焦控件；关闭后回到触发元素（`overlay.cjs` / `panel-host.cjs` 已实现，
  页面不许再写一份）。
- 顶栏四槽之间用 Tab 移动；「⋯」菜单打开后方向键在项间移动、Esc 关闭。
- 首页整理态是唯一允许「非 Tab 顺序」的态，必须在进出时恢复焦点。

### 9.3 状态保留与切档

- 切档（设备旋转、分屏拖拽）只换壳，不重发请求：状态在每页的状态容器里，壳是纯渲染。
- 滚动位置按页面 id 记录在状态容器（不写 `localStorage`），壳重建后恢复一次。
- 抽屉在切档时关闭（新壳可能根本没有该抽屉的触发点），但筛选条件与展开项保留。

### 9.4 离线与只读

- 数据页 / 队列页 / 插件页：离线时主平面顶部一条静态条 + 操作转「稍后重试」。
- 视图总览：只读快照，离线时显示最后一次快照 + 「数据可能不是最新」。
- 主题页：完全本地，离线不影响。

---

## 10. 验收清单（整篇汇总，可截图逐条核对）

| 编号 | 检查 | 证据 |
| --- | --- | --- |
| A1 | 六页在 390×844 下都命中 `narrow` 壳（`data-wb-variant` 以 `.narrow` 结尾） | DOM 属性截图 |
| A2 | 六页在 320×568 / 390×844 / 500×1200 / 820×1180 四档各截一张，浅深各一套 | 截图存 `docs/验收截图/narrow/host/` |
| A3 | 六页顶栏都只有一行四槽，主平面没有第二行搜索/筛选 | 截图 + DOM |
| A4 | 数据页 / 队列页 / 插件页 / 视图总览在窄档无 `<table>` 节点 | `document.querySelectorAll("table").length === 0` |
| A5 | 抽屉打开后背景滚动锁、Esc 关闭、焦点归还 | 交互录屏或 console 断言 |
| A6 | 危险操作全部以 `Modal` 出现，不以抽屉出现 | 截图 |
| A7 | 颜色只来自 token：源码无写死色值，截图随主题切换变化 | 代码检索 + 浅深截图 |
| A8 | 六页在 `pad` 档的表格列集合由壳给定（数据/队列/插件/视图），首页与主题页复用 `compact`/`wide` | DOM 列数 |
| A9 | 设置页备份四步面板栈深度始终为 1 | 交互录屏 |
| A10 | 首页长按排序与置顶持久化、视图总览长按复制可用 | 刷新后顺序、剪贴板回读 |
| A11 | `pnpm audit:variants` 与 `pnpm audit:narrow` 通过；`pnpm test` 全绿 | 命令输出 |

---

## 11. 实现风险（三条）

1. **宿主页变体机制目前不存在，六页要新增一份变体表与六套壳（含状态容器），并撤掉两处既有反例。**
   具体：`packages/shell/client/inventory-page.cjs` 的 `engine.isCompact(model.current)` 分叉要删；
   `styles.cjs` 里把 `.wbh-domains-split` 在窄档拍成单列、目录变横滑 chips 的媒体查询要删；
   新增 `packages/shell/client/host-variants.cjs` 与每档壳文件，并把每页状态提到壳之上。
   风险点在于宿主页不是 `registerAddon` 视图，`audit:variants` 未必覆盖，需同步扩审计脚本，
   否则「一个尺寸段一个壳」只有设计稿约束、没有闸门。

2. **三处数据缺口会让设计无法按原样落地：插件启停、视图路径、首页置顶与顺序。**
   `addons-page.cjs` 现在只有检查更新/升级（`host.addons.*`），没有启停接口，卡上的内联开关没有可调用的
   action；`views-inventory.cjs` 的 `buildInventory` 只产出 `id/title/variants/current/issues/density`，
   没有「路径」字段，「复制路径」只能先复制 id 或等插件声明补字段；首页的顺序与置顶需要新增宿主配置键
   （`ui.homeCardPins`、`ui.homeCardOrder` 一类），要按 02 号同步 schema、能力清单、文档与测试。
   三处都不大，但每一处都会让对应验收项卡住。

3. **主题页的「点选即生效」依赖 DSH 暴露主题切换接口；未暴露前只能做只读预览。**
   仓库里没有任何主题切换代码，`visual-tokens.cjs` / `density-tokens.cjs` 只消费 `--dsw-alias-*` 派生值；
   唯一的线索是 `packages/shell/client/client.src.cjs` 的 `inject` 里列了 `theme`，但它没有消费方，能力未知。
   设计已给出降级路径（页面内预览 + 「未应用到 DSH」提示条），但如果产品要求「点一下全局生效」，
   必须先与 DSH 约定读写主题的通道，否则主题页的核心交互无法验收，也容易出现「两处主题真相」的分叉。

---

## 12. 已读文件清单

- `docs/AGENTS规范/UI/08-窄屏与移动端.md`
- `docs/AGENTS规范/UI/11-窄屏容器与控件选型.md`
- `docs/specs/narrow/tasks.md`
- `docs/specs/narrow/README.md`
- `docs/specs/61-多端布局与交互适配方案.md`（节选：变体表与断点、`resolveVariant` 裁决口径）
- `packages/shell/client/home-cards.cjs`
- `packages/shell/client/home-categories.cjs`
- `packages/shell/client/host-pages.cjs`
- `packages/shell/client/host-config-domains.cjs`
- `packages/shell/client/data-pages.cjs`
- `packages/shell/client/event-queue-page.cjs`
- `packages/shell/client/event-payload-overlay.cjs`
- `packages/shell/client/system-tabs.cjs`（节选）
- `packages/shell/client/addons-page.cjs`
- `packages/shell/client/inventory-page.cjs`
- `packages/shell/client/views-inventory.cjs`（节选）
- `packages/shell/client/display.cjs`（节选）
- `packages/shell/client/shell-box.cjs`（节选）
- `packages/shell/client/styles.cjs`（节选：首页、数据页、队列、配置、插件、媒体查询清单）
- `packages/addons/lib/card-density.cjs`
- `packages/addons/lib/card-list.cjs`（节选）
- `packages/addons/lib/panel-host.cjs`（节选）
- `packages/addons/lib/sticky-bar.cjs`
- `packages/addons/lib/scroll-strip.cjs`（节选）
- `packages/addons/lib/quick-menu.cjs`（节选）
- `packages/addons/lib/disclosure.cjs`
- `packages/addons/lib/section-fold.cjs`（节选）
- `packages/addons/lib/toolbar-collapse.cjs`
- `packages/addons/lib/display-variants.cjs`（节选）
- `packages/addons/lib/density-tokens.cjs`
- `packages/addons/lib/visual-tokens.cjs`
- `packages/addons/lib/data-view.cjs`（节选：抽屉与导出）
