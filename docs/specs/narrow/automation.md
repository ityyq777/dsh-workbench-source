# 自动化页 · 窄屏设计稿（automation）

覆盖宿主内建「自动化」页（route `automation`）的三档形态。窄/紧凑档不是桌面版的删减，
而是**规则即主平面**的重构：打开就看见规则、开关就地生效、编辑器整屏分步。

实现位置：

| 形态     | 组件             | 文件                                                |
| -------- | ---------------- | --------------------------------------------------- |
| 宽档     | `automationWide` | `packages/shell/client/automation/shells/index.cjs`（渲染 `shells/wide.cjs`） |
| 紧凑档   | `automationCompact` | `packages/shell/client/automation/shells/mid.cjs` |
| 窄档     | `automationNarrow`  | `packages/shell/client/automation/shells/narrow.cjs` |
| 容器     | `AutomationPage` | `packages/shell/client/pages/automation/automation-page.cjs` |
| 编辑器   | 整屏四步         | `packages/shell/client/automation/parts/narrow-rule-editor.cjs` |
| 文案     | `auto_narrow_*`  | `packages/shell/client/automation/shells/narrow-locale.cjs` |

档位由 `host/host-variants.cjs` 的 `PAGES.automation` 裁决（`display: [compact, narrow]`），
容器**不再**用 `useShellWidth` 量容器宽度——这是重构前与 `UI/08` 红线 6 冲突的根源。

## 1. 首屏必达

| 任务         | 窄档（≤519）                                          | 紧凑档（520–759）                        |
| ------------ | ----------------------------------------------------- | ---------------------------------------- |
| 看规则、开关 | 打开即「规则」页签（默认页签按档位定），一行一规则卡  | 同窄档；行更宽，触发与上次成功并进一行   |
| 新建规则     | 贴底条主操作「新建规则」→ 整屏四步编辑器              | 同窄档                                   |
| 看运行结果   | 页签「运行记录」→ 竖排时间线，点条目开运行详情面板    | 同窄档；时间线改两列（左时间栏）         |
| 看一眼整体   | 页签「概览」→ 三问卡（正在运行 / 今天成功失败 / 下次运行） | 同窄档                              |

默认页签的规则：`variantId` 不是 `default`（即窄/紧凑档）时首帧把页签定到 `rules`；
用户手动切过一次后不再覆盖（容器里 `pickedTab` 一次性开关）。宽档维持 `overview`。

## 2. 收口方式（哪些入口去了哪里）

| 原来的位置                   | 窄/紧凑档的新位置                                              |
| ---------------------------- | -------------------------------------------------------------- |
| 一行 `.wb-tabs` 页签          | 顶栏下方的常驻页签条（`wba-n-tabs`，可横滑，选中态 accent 底） |
| 顶栏「⋯」里的四个页签        | 顶栏「⋯」只放页级动作：刷新 / 权限 / 模板                       |
| 规则表头（名称/触发/下次…）   | 不显示表头；每行两排：名称 + 触发/下次/上次，右端开关与行尾 ⋯ |
| 规则行尾的操作列             | 行尾 40×40 的 ⋯（打开 / 复制 / 运行记录 / 删除，删除二次确认） |
| 编辑器（模态三步）           | 整屏四步：触发 → 条件 → 动作 → 复核，顶部「第 n/4 步」，底部 sticky |
| 运行记录表格                 | 竖排时间线（`wba-n-tl`），摘要由 `run.result` 翻成人话，不再铺 JSON |
| 失败规则面板                 | 概览页失败卡（整行可点 → 规则详情）+ 运行记录的「只看失败」筛选 |
| 规则筛选（常驻下拉）         | 底条 ⋯ →「筛选」底面板（bottom），仅在有筛选值时于底条显示计数 |

四条禁止项的落地：筛选不常驻（走底面板）、面板不压主平面（`PanelHost` 管理 bottom/full/dialog）、
没有抽屉套抽屉（详情与编辑器都是整屏屏间切换）、横滑只用于页签条与单个时间线的元信息。

## 3. 屏间栈与返回

- 顶栏左侧是返回键（`wba-n-back`，40×40，`aria-label` 取 `auto_narrow_back`）：回首页，由宿主
  传入的 `onBack` 提供；容器不自己猜路由。
- 页签切换是平级切换，不叠加返回栈：在「规则」里点运行记录再返回，回到规则页签而不是逐层退。
- 运行详情、删除确认、筛选都是**面板**（bottom / dialog），压在页面上而不是压掉页面；
  Esc 关闭面板后屏指针不变。
- 编辑器是 full 面板：进入即整屏，退出即回到进来时的那一屏（规则页签的滚动位置由浏览器保留）。

## 4. 触控与六态

- 命中区：返回 36×36、行尾 ⋯ 40×40、页签 ≥40 高、开关 44×24 且整行高 ≥56；相邻动作 ≥8px。
- 开关失败不回滚静默：行内出现 `auto_narrow_toggleFailed`（含宿主返回的原因），开关回原状态。
- 六态全部走 `state-panel.cjs`：加载骨架、空态（分「没有动作可选」与「还没有规则」两种文案）、
  错误（可重试）、只读（无 `host.automation.ruleUpdate` 权限时开关禁用并给提示）。

## 5. 类名与样式

窄档样式在 `packages/shell/client/automation/styles.cjs`，前缀 `wba-n-`（带连字符，审计会拦旧写法）：

`wba-n-shell`、`wba-n-top`、`wba-n-back`、`wba-n-title`、`wba-n-topmore`、`wba-n-tabs`、`wba-n-tab`、
`wba-n-tabicon`、`wba-n-tabtext`、`wba-n-qcards`、`wba-n-qcard`、`wba-n-qhead`、`wba-n-qvalue`、
`wba-n-sect`、`wba-n-failcard`、`wba-n-failrow`、`wba-n-failname`、`wba-n-failerr`、`wba-n-row`、
`wba-n-note`、`wba-n-tl`、`wba-n-tl-item`、`wba-n-dot`、`wba-n-tl-name`、`wba-n-tl-sum`、`wba-n-tl-cost`、
`wba-n-editor`、`wba-n-form`、`wba-n-field`、`wba-n-label`。

颜色只用主题 token（`--wb-accent` / `--wb-border` / `--wb-muted` / `--wb-danger`），
强调色的浅底一律 `color-mix(in oklab, …)`，不写死色值。

## 6. 完成判据（DOM 可观察）

`scripts/test/automation/test-automation-narrow.mjs` 逐条断言：

1. `display: {id:"narrow", width:390}` 时根节点出现 `.wba-n-shell`，且**没有** `.wb-tabs`；
   页签条 `.wba-n-tabs` 有 4 枚 `.wba-n-tab`，选中的第一枚是「规则」——首屏即主平面。
2. 首屏直接渲染 2 行 `.wba-n-row`，每行右端有 `role="switch"`；点开关立刻发
   `host.automation.ruleUpdate {id, enabled:!当前}`；失败时出现回滚提示文案。
3. 点「新建规则」→ `.wba-n-editor` 整屏、顶部「第 1/4 步」、底部「下一步」、没有「保存」；
   填名称 → 下一步到第 2/4 步 → 上一步回第 1/4 步。
4. 运行记录：`.wba-n-tl` 有 3 个 `.wba-n-tl-item`，每条有状态点 `.wba-n-dot`，页面无 `<table>`，
   且不含 `{"ran"` 这类原始 JSON；点条目开运行详情面板；「只看失败」后剩 1 条。
5. 换档：`display` 改 `{id:"compact", width:560}` 再渲染一次 → 出现 `.wba-m-shell`，
   页签仍是「运行记录」，`host.automation.ruleList` 调用次数不增加；`display` 缺省 →
   落回宽档（画 `wb-page-head`，不再是 `.wba-n-shell` / `.wba-m-shell`）。
6. 顶栏 ⋯ 的菜单项里不再出现页签名，只有页级动作。
7. 源码里每个 `wba-*` 类名都能在 `automation/styles.cjs` 找到规则；样式不出现写死颜色。

## 6.1 真宿主取证（390 / 560 / 900）

- 390px：根节点 `wb-auto wb-root`，顶栏「自动化 ⋯」、页签条「概览 / 排期 / 规则 / 运行记录」，
  **默认选中「规则」**，首屏直接是 6 行规则卡（名称 / 插件内置 / 触发 / 行尾 ⋯ / 下次 / 上次结果），
  贴底条「新建规则 ⋯」。`documentElement.scrollWidth === 390`，越界元素 0，横向滚动容器 0。
- 560px：同一顶栏与页签条，行内信息并成两行；越界元素 0。
- 900px（容器约 890 → 宽档）：落回桌面形态——宿主页头 + `.wb-tabs` + 桌面规则表 + 工具条
  刷新/新建，行为与改造前一致。

## 7. 已知限制

- 时间线的「耗时 / 触发方式」在窄档并进行内文字，不单独成列；要横向对时间轴请用宽档。
- 规则排序仍是后端返回顺序（窄档不提供按列排序），需要排序时去宽档。
- 编辑器四步复用宽档的字段组件，某些高频操作（改每日时间）仍需逐字段点开，暂无批量编辑。
