# 标签插件 CHANGELOG

> 包名：`dsh-workbench-tags`；当前版本：1.11.5（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.11.5 — 2026-12-16

- 分页归一与信封走共享 `list-page.js`；`migrateV2` 的索引清理改 `schema.js#dropIndexes` 并使用域时钟（不再 `Date.now()`）。
- 轻提示改用共享 `toast.cjs`，删掉自建的提示状态机与 `wbg-toast` 样式。

## 1.11.4 — 2026-12-16

- 窄档统计根 `.wbg-narrow-stats` 改为只纵向滚动（横向交给卡片内部）：配合共享折叠头去掉横向负外边距，滚动容器里不再凭空多出一条横向滚动条。
## 1.11.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 1.11.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 427 → 215 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 严格读取；不再导出无人调用的 `coerceValue`。

## 1.11.1 — 2026-12-15

- 数据层助手（时钟、主键、`idOf`、`tableExists`、`columnsOf`、事务、分钟级时间格式化）改走共享内核 `db-core.js`，删掉本地副本。

## 1.11.0 — 2026-12-15

- 标签列表返回规范的 `items` / `total` / `pageNumber` / `pageSize` / `hasMore`，旧字段保留兼容。
- 标签能力探测接入宿主 `caps.has`。

## 1.10.22 — 2026-12-15

- 记录页分页保持共享 `lib/list-pager.cjs`，客户端 store 的错误归一改走共享 `lib/client/envelope.cjs`，去掉本地重复实现。

## 1.10.21 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 1.10.20 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。

## 1.10.19 — 2026-12-13

配置分组重新细分：9 组 / 14 项 → 10 组 / 14 项。

- 界面：`ui` 下按用途分成 `ui.page`「页面外观」（背景透明）、`ui.feedback`「操作反馈」
  （删除前确认、提示停留时长）与 `form`「新建与重命名」（名称长度上限），`form` 移到「列表」之前。
- 统计：原来挤在 `stats.display` 的四项拆成 `stats.defaults`「默认范围与榜单」
  （默认时间范围、榜单条数）与 `stats.display`「展示内容」（显示的区块、显示 KPI）；
  `stats.stale`「沉睡标签」保持不动。
- 数据：分组标题由「数据」改为「数据表」，三项直属条目与顺序不变。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件一律未改，分组 id 只影响展示。

## 1.10.18 — 2026-12-12

配置声明统一成一张 `CONFIG_NODES`：组与配置项按渲染顺序混排，每个组后面紧跟它的直属项。

- 原来的 `GROUPS` / `ITEMS` 并为 `CONFIG_NODES`（9 组 + 14 项），`CONFIG_GROUPS` / `CONFIG_ITEMS`
  由它派生，分组层级与配置项字段逐项保持不变。
- `configDecl()` 改为返回 `{ nodes }`，`order` 交给宿主按数组下标填；配置页据此把组画成卡片、
  组与行按声明顺序交错铺开。

## 1.10.17 — 2026-12-12

- 配置分组改为多级层级：配置声明改用 `DomainConfigGroupDecl.parent` 声明上下级，不再是一层平铺。
- 顶层收敛为「界面 / 列表 / 统计 / 数据」四组：`ui.page`（背景透明）、`ui.feedback`（删除确认、提示时长）、
  `form` 并入 `list`、`stats.display`（展示与默认）、`stats.stale`（沉睡标签）；各项 `group` 按新层级归位，
  id、默认值、类型与条件均未改。
- 纯声明改动，配置值、默认值与宿主配置页渲染逻辑均无变化，升级后无需迁移。

## 1.10.16 — 2026-12-12

配置新增「背景透明」（`ui.pageTransparent`，默认关）：打开后本页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色。
宿主进本插件页时读这一项，离开即还原，插件端没有渲染代码。

- 标签插件：`packages/addons/tags/lib/infra/config.js` 的 ITEMS 顶部新增该布尔项，默认 `false`。


## 1.10.15 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 1.10.14 — 2026-12-09

- 窄屏 v2 重做记录页：`records` 从单一大表格改成「对象三字段就地编辑」的卡片/表格三档，
  新增 `client/records/{copy,palette,styles,parts,panels,shell,store}.cjs` 与
  `client/views/records/{wide,mid,compact,narrow}.cjs`——≤519 单列卡（颜色点 + 名称 + 计数 +
  分组徽标，按分组折叠）、520–759 双列卡、760–899 紧凑表 + 分组/排序侧栏、>899 保留全选批量
  表格。改名行内完成、颜色点开就地出色板、分组就地下拉；长按出 quick-menu（改名/改色/移动/
  合并/删除），合并与删除二次确认并展示引用计数；只有完整引用列表 push full 页面，其余就地
  展开前 3 条。数据、选中、滚动、展开与面板栈全部提到壳之上（`records/store.cjs`），换档不重发
  请求；结构只由变体切换，像素细节走 `[data-wb-lt*]`。
- 统计页窄档重写：`client/views/stats/narrow.cjs` 不再是 12 行占位壳，改为 KPI 两列 + 使用排行
  单列 + 底部口径面板（时间范围/自定义区间/口径说明/更新时间）；面板栈用模块级 WeakMap 按 api
  持有，避免在共享迷你 React 里占 hook 槽位。
- 后端补三字段与引用口径：`tag` 表新增可空列 `color`、`group_name`（幂等补列，老库无需迁移脚本），
  `tags.list` 增加 `group`/`sort` 与 `mappingCount`；新增 `tags.setStyle`（颜色 0–7 或清空、
  分组 ≤32 字）、`tags.merge`（单事务改挂映射、目标已有同引用则跳过、继承源样式、软删源标签）、
  `tags.references`（按对象类型分页取引用）。`lib/domain/tag-edit.js` 承载写入，备份列与
  `scripts/fixtures/tags/schema.json` 同步；工具 action 清单补三条。
- 测试：新增 `scripts/test-tags-records-variants.mjs`（三档变体真注册 + 四档真渲染 + 换档不重发
  请求 + 空态/错误态）与 `scripts/test-tags-stats-narrow.mjs`（KPI 两列/排行单列/口径面板），
  `scripts/test-tags.mjs` 补 setStyle/merge/references 断言，均已并入 `pnpm e2e`。

## 1.10.13 — 2026-12-09

- 统计页按尺寸段拆 mid / compact / narrow 三壳（断点 899 / 759 / 519），两栏布局只留给宽档：
  新增 `client/stats/{bus,spec,store}.cjs` 与 `client/views/stats/{wide,mid,compact,narrow}.cjs`，
  `client/views/stats.cjs` 收敛为 240 行纯正文。compact/narrow 的 KPI 压成两列，narrow 的
  Top 榜在卡内滚动（`min(48vh,420px)`）、沉睡表只留 `[名称, 未使用天数]`。
- 图表配色全部改走 `--wb-*` 主题 token，不再自写色值；查询配置的 `readConfig` ttl 传 0，
  避免读到记录页写入的空配置缓存。

## 1.10.12 — 2026-12-07

- 标签页（`.wbg-root`）根节点补 `flex:1` 与 `overflow:auto`，恢复页面上下滚动。

## 1.10.11 — 2026-12-07

- 客户端产物改用宿主共享层：标签视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 1.10.10 — 2026-12-06

- 工具条窄档改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 1.10.9 — 2026-12-06

- 输入框补 `:focus-visible` 焦点环，焦点态只对键盘生效。

## 1.10.8 — 2026-12-06

- 配置读取走共享客户端后补上域 id 归一：视图传短名时补成 `wb-addon-*`，避免宿主配置中心报 500 而页面一直用兜底值。

## 1.10.7 — 2026-12-06

- 备份导入按本机表结构对齐列并返回对齐回执；`tag_source` 标记为 `ephemeral`（本机来源注册表不进同步）。

## 1.10.6 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`）；`tag_source` 显式声明为 `ephemeral`（只在本机 meta 库，不进同步与备份）。
- 备份收敛到共享 `lib/backend/backup-core.js`，列名映射单独放 `lib/infra/backup-names.js`。

## 1.10.5 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 1.9.0 — 2026-12-01

- 删除 tags.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.7.2 — 2026-11-18

- 统计页自定义日期范围改用共享 DatePicker（lib/date-picker.cjs），删除插件内复制的区间控件。

> 当前版本 1.10.5 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。
