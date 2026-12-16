# 数据页 · 窄屏设计稿（data）

覆盖宿主内建「数据」页（route `data`）的四档形态。重构前的病根是**页头画两遍、页签和域入口挤一行、
每张表卡上放两个目标**（「打开」文字按钮 + ⋯），触屏上又小又挤；窄档只能靠隐藏「行数/列数」列来腾地方。

实现位置：

| 形态     | 组件         | 文件                                               |
| -------- | ------------ | -------------------------------------------------- |
| 宽档     | `dataWide`   | `packages/shell/client/pages/data/data-wide.cjs`    |
| 平板档   | `dataPad`    | `packages/shell/client/pages/data/data-pad.cjs`     |
| 紧凑档   | `dataCompact`| `packages/shell/client/pages/data/data-compact.cjs` |
| 窄档     | `dataNarrow` | `packages/shell/client/pages/data/data-narrow.cjs`  |
| 容器     | `HostDataPage` | `packages/shell/client/pages/data/data-page.cjs`  |
| 合并页   | `DataPagesView` | `packages/shell/client/pages/data/data-pages.cjs` |
| 共用部件 | `tableCard` / `dataTopBar` / `dataTabs` / `dataPanes` | `packages/shell/client/host/host-data-parts.cjs` |

断点用共享阶梯：窄 ≤519、紧凑 ≤759、平板 ≤899、宽 ≥900。

## 1. 页头只画一次

重构前 `data-pages.cjs` 无条件渲染 `deps.head(...)` 与 `.wb-page-tabs`，而窄档壳又画了一遍顶栏与
页签，于是 390px 上是「Shell 顶栏 → 宿主页头 → 页签」三层。现在：

- `data-pages.cjs` 只渲染 `div.wb-root > div.wb-data-page > HostDataPage`，并负责**页签状态**与
  备份面板的惰性挂载；
- 宽档壳自己画宿主页头（`props.head`）与桌面页签（`.wb-page-tabs`）；
- 窄/紧凑/平板壳画自己的顶栏（`wbh-top`）与触控页签条（`wbh-tabs`）。

## 2. 首屏必达与收口

| 任务       | 窄档（≤519）                                          | 紧凑档（520–759）                            | 平板档（760–899）                    |
| ---------- | ----------------------------------------------------- | -------------------------------------------- | ------------------------------------ |
| 找表       | 域分组头 + 单列表卡，按域折叠，一屏 4–5 张             | 双列卡流                                     | 表格（5 列），行尾只剩 ⋯             |
| 打开表     | **整卡可点**（`role="button"`，Enter/Space 同效）→ full 屏 | 同上                                     | 点行打开                             |
| 看某行 JSON| 表内点行 → bottom 抽屉（`jsonSheet`）                  | 同窄档                                       | 同窄档                               |
| 筛选       | 顶栏筛选按钮（有筛选时显示计数）→ bottom 抽屉（`filterSheet`） | 同上                                | 顶栏筛选按钮                         |
| 刷新       | 顶栏 ⋯ →「刷新」                                       | 同窄档                                       | 工具条                               |
| 数据备份   | 页签「数据备份」（与浏览并列，同一行触控段）           | 同窄档                                       | 桌面页签                             |

页签与面板结构由 `dataTabs` / `dataPanes` 统一产出：两个面板**同时留在树上用 `hidden` 切换**
（`#wb-data-panel-data` / `#wb-data-panel-backup`），切走再切回不会丢备份表单的半填内容；
备份面板在第一次切过去之前不挂载。

## 3. 表卡为什么只留一个次要目标

`tableCard` 的整卡是主目标（打开表），`wbh-card-actions` 里只剩一个 40×40 的 ⋯（菜单：打开 / 复制表名）。
用 `div[role="button"]` 而不是 `<button>`，因为里面还要嵌一个 `<button>`——button 里套 button 是非法
结构，浏览器会把它拍平，点 ⋯ 时会连带触发打开。`onMore` 里先 `stopPropagation` 再弹菜单。

## 4. 触控与六态

- 顶栏按钮 40×40；表卡整卡命中 ≥64 高；⋯ 与卡片边缘间距 ≥8px。
- 六态走 `state-panel.cjs`：加载骨架、空态（没有任何表）、错误（可重试）、库未就绪（备份页签）、
  只读（`wb.dataQuery` 不可用时行卡不可点，且给出原因）。
- 长表名不截断成省略号：`wbh-card-title` 允许两行，超出由 `title` 属性兜底。

## 5. 类名

共用：`wbh-page`、`wbh-top`、`wbh-top-text/-title/-sub/-actions`、`wbh-icon-btn`、`wbh-chip-btn`、
`wbh-tabs`、`wbh-tab`、`wbh-pane`、`wbh-main`、`wbh-section`、`wbh-section-head/-title/-count`、
`wbh-card wbh-table-card`、`wbh-card-head/-title/-meta/-sub/-actions`、`wbh-home-grid`、`wbh-note`。
宽档另有 `wbh-data-wide`、`wbh-wide-head`、`wbh-wide-tabs` 与桌面 `.wb-page-tabs` / `.wb-tab`。

## 6. 完成判据（DOM 可观察）

- `scripts/test/data/test-data-pages.mjs`：合并页只渲染一次 `.wb-data-page`；缺省 `display` 时走宽档，
  有 `.wb-page-head`、`.wb-page-tabs` 与两枚带 id 的页签；`wb-data-panel-data` 必须渲染、
  备份面板在未访问前不挂载、切到备份后浏览面板 `hidden` 而不是卸载。
- `node scripts/audit/ui/audit-display-variants.mjs`：`PAGES.data` 四档各是不同组件、窄的谓词后写。
- 真宿主 390px 下：`.wbh-top-title` 文案是「数据」（不是「浏览」），第一屏能看到域分组与表卡，
  表卡上只有 ⋯ 一个次要目标，`documentElement.scrollWidth` 等于视口宽。

## 6.1 真宿主取证（390 / 560 / 900 / 1280）

- 390px：根节点 `wb-root`，一屏三层收敛成两层——顶栏「数据 · 13 个域 · 筛选 · ⋯」+ 触控页签
  「浏览 / 数据备份」+ 域分组「宿主平台表 · 23 张表」；每张表卡只有一个次要目标（行尾 ⋯），
  `documentElement.scrollWidth === 390`，越界元素 0；`.wbh-main` 的 `scrollWidth === clientWidth`
  （只有纵向滚动，没有横向溢出）。
- 560px：同上，域分组与表卡铺成两列。
- 900px 窗口（内容区约 890 → 平板档）：`wbh-table` 五列表格，行尾只剩 ⋯。
- 1280px 窗口（内容区 1000 → 宽档）：宿主页头 + `.wb-page-tabs` + 桌面表格（表/行/列/主键 四列 +
  「打开」），与改造前一致。

## 7. 已知限制

- 平板档（760–899）仍是表格 + 5 列，横向不滚动但列宽会压缩；再窄就只能换紧凑档。
- 分页仍由「加载更多」按钮驱动（不是无限滚动），长列表在窄档要多点几次。
- 备份面板是宽档页签的同一份实现，窄档下表单字段仍是两列网格，宽度到 320px 会换行。
