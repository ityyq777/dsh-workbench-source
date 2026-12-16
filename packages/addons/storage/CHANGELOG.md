# 储物插件 CHANGELOG

> 包名：`dsh-workbench-storage`；当前版本：1.9.4（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.9.4 — 2026-12-16

- 标签映射改共享 `tag-mapping.js` 适配器（`replaceTags`），删掉本地重复的软删/复活 SQL。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 1.9.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 1.9.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 415 → 208 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 严格读取；`decorateItem` 继续给配置项补 `surface: "ui"` / `apply: "mount"`；不再导出无人调用的 `coerceValue`。

## 1.9.1 — 2026-12-15

- 数据层助手改走共享内核 `db-core.js`；主键从 UUIDv4 改为 UUIDv7，按时间有序，与其它域同一形态。

## 1.9.0 — 2026-12-15

- 储物与标签列表返回规范的 `items` / `total` / `pageNumber` / `pageSize` / `hasMore`。
- 标签能力探测改走 `api.caps.has`。

## 1.8.9 — 2026-12-15

- 记录页列表分页继续使用共享 `lib/list-pager.cjs`，客户端 store 的错误归一改走共享 `lib/client/envelope.cjs`，去掉本地重复实现。

## 1.8.8 — 2026-12-14

统计页 KPI 图标继续用 14px 的装饰图标口径；共享图表件把指标行的图标改成与首行标签对齐后，390 三列下标签折行时图标不再浮在两行中间。

## 1.8.7 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 1.8.6 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。
- `data.*` 三项说明如实写明：插件自带数据页已下线，改这里不影响宿主「数据」页。

## 1.8.5 — 2026-12-13

配置分组按「用户在配置页上会问的一个问题」重新切分；条目 key、类型、默认值、范围、选项一律未动。

- 「界面」原有的「外观与正文」「交互与提示」各混了两件事，拆成四个并列叶子组：页面底色
  （`ui.background`，背景透明）、正文显示（`ui.body`，正文初始模式）、删除确认（`ui.delete`）、
  库存提醒（`ui.stock`，低库存阈值），每组只留一条。
- 「列表」拆成每页条数（`list.paging`）与排序规则（`list.sort`：排序列 + 方向同组，回答同一个问题）；
  「数据」拆成每页行数（`data.paging`）与可见行列（`data.columns`：含已删除 + 系统列）。
- 三个功能面（界面 / 列表 / 数据）保持为只做导航的容器组，每个叶子组承载 1–2 项；
  分组 id 与英文标题同步改为「对象 + 用途」的 Title Case。

## 1.8.4 — 2026-12-12

配置声明统一成一张 `CONFIG_NODES`：组与配置项按渲染顺序混排，每个组后面紧跟它的直属项。

- 原来的 `GROUPS` / `ITEMS` 并为 `CONFIG_NODES`，`CONFIG_GROUPS` / `CONFIG_ITEMS` 由它派生，
  「界面 → 外观与正文 / 交互与提示」的层级与全部配置项字段保持不变；`surface` / `apply` 兜底照旧。
- `configDecl()` 改为返回 `{ nodes }`，`order` 交给宿主按数组下标填；配置页据此把组画成卡片、
  组与行按声明顺序交错铺开。

## 1.8.3 — 2026-12-12

- 配置声明接入多级分组：「界面」下新增「外观与正文」「交互与提示」两个子组（`parent: "ui"`），
  `ui.pageTransparent`、`ui.bodyMode` 归前者，`ui.confirmDelete`、`ui.lowStockThreshold` 归后者；
  客户端配置页按左树 + 面包屑直接呈现层级，这次只改声明里的分组与 `group`。
- 配置项的 id、默认值、类型、condition/surface/apply 与中英文案均未改动；「列表」「数据」两组各 3 项，
  语义上就是分页/排序与分页/显示，保持扁平，不硬造层级。

## 1.8.2 — 2026-12-12

配置新增「背景透明」（`ui.pageTransparent`，默认关）：打开后本页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色。
宿主进本插件页时读这一项，离开即还原，插件端没有渲染代码。

- 储物插件：`packages/addons/storage/lib/infra/config.js` 的 ITEMS 顶部新增该布尔项，默认 `false`。


## 1.8.1 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 1.8.0 — 2026-12-09

- 窄屏 v2 重做：records/stats 各三档真实分化（narrow/mid/table），一尺寸段一独立壳，换壳不重发 storage.list。
- records 主平面改为库存卡：数量步进器就地改（命中区 ≥44px、乐观回填、失败回滚提示），点卡进底面板看补充信息；筛选/详情/编辑/口径全部收进 panel-host 底面板，分类不建导航层。
- stats 窄档 KPI 两列 + 低库存清单单列；选择模式只在宽/紧凑桌档，窄屏保持数量优先。
- 删除 @container storage 里改结构的像素适配，结构切换只靠变体声明。

## 1.7.11 — 2026-12-07

- 储物页（`.wbi-root`）根节点补 `flex:1`、`min-height:0` 与 `overflow:auto`，恢复页面上下滚动。

## 1.7.10 — 2026-12-07

- 客户端产物改用宿主共享层：存储记录 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 1.7.9 — 2026-12-07

- 下拉控件收口：记录页筛选与表单下拉（2 处）改用共享下拉 `lib/dropdown-select.cjs`。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 1.7.8 — 2026-12-06

- 跟随共享层修复重建产物：面板栈按真正的固定定位包含块换算原点（壳根带 `backdrop-filter`
  时面板会整体偏移）、sheet 选择器提升权重（否则插件皮肤把整屏表单压回居中对话框）、
  底条新增 `data-flow="inline"` 供整屏面板使用。

## 1.7.7 — 2026-12-06

- 表单窄档改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 1.7.6 — 2026-12-06

- 备份导入按本机表结构对齐列并返回对齐回执；版本校验前先查数组结构，避免非对象输入报版本错。

## 1.7.5 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`）。
- 备份收敛到共享 `lib/backend/backup-core.js`。
- 标签来源登记改用共享 `lib/backend/tag-source.js`。
- 域声明补 `sharedTables`（读 tag / tag_mapping）。

## 1.7.4 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 1.7.0 — 2026-12-01

- 删除 storage.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.5.5 — 2026-11-16

- 搜索命中字段（名称/品牌/位置/备注）用共享 highlight 高亮。

## 1.5.4 — 2026-11-15

- 标签筛选列表体改用共享 filter-checklist。
