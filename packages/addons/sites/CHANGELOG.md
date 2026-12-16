# 站点插件 CHANGELOG

> 包名：`dsh-workbench-sites`；当前版本：1.24.6（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.24.6 — 2026-12-16

- 域声明补 `backupAfter: ["wb-addon-tags"]`：站点恢复会校验标签来源并写回 `tag_mapping`，依赖标签域先恢复；此前只靠备份模块顺序隐式成立，调整导出模块顺序就可能丢站点标签关系。

## 1.24.5 — 2026-12-16

- 站点树收敛缩到 3 行调共享 `reconcileTree`；标签映射改 `replaceTagMappings`/`removeAllTagMappings` 适配器，删站点时的手写软删循环一并删除。
- 列表信封与分页走 `normalizeListQuery`/`listResult`；`pageNumber`/`pageSize` 在本域代码里显式读取，满足「声明了就真读」的审计。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 1.24.4 — 2026-12-16

- 中档（≤899）统计工具条改走底部面板：520 档此前整条工具条在横向滚动容器里，「刷新」被裁掉一半、「截至」整块出屏。现在主平面只留「当前区间 + 截至 + 刷新」，刷新靠右，面板标题用「时间范围」（新增 `rangeLabel` 文案，不再借用「自定义日期范围」）。
- 修窄档/短屏档四份折叠清单被压成竖条：`.wbs-sgrid-1` / `.wbs-sgrid-2` 与共享件的 12 列声明都是单类选择器，后注入者胜，窄档实际仍按 12 列布局，`.wbs-nsec` 落进 23.5px 一列。选择器改为 `.wbs-sgrid.wbs-sgrid-1` 提权，`.wbs-nsec` 显式 `grid-column:1 / -1` 恒占整行。
## 1.24.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。
- 本域矮屏档按 560 高度切（`createLadder({ short: { maxHeight: 560 } })`）。

## 1.24.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 428 → 240 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 严格读取（只认声明键），失效值落默认并附 `config_invalid` 告警，越界不夹取；不再导出无人调用的 `coerceValue`。

## 1.24.1 — 2026-12-15

- 数据层助手（时钟、主键、`idOf`、`tableExists`、`columnsOf`、事务、时间格式化）改走共享内核 `db-core.js`，删掉本地副本。

## 1.24.0 — 2026-12-15

- 站点列表返回规范的 `items` / `total` / `pageNumber` / `pageSize` / `hasMore`，旧 `records` 与 `pageInfo` 保留兼容。
- 标签能力探测改走 `api.caps.has`，与任务、储物统一。

## 1.23.11 — 2026-12-15

- 删除私造的 `client/shared/kit.cjs`：`text`/`errText`/`callApi`/`Slot`/`Modal` 分别归位到共享的 `lib/client/i18n.cjs`、`lib/client/envelope.cjs`、`lib/client/host-env.cjs`、`lib/overlay.cjs`；目录树与配置壳的辅助函数拆到 `client/ui/rules.cjs` 与 `client/ui/config-shell.cjs`，视图不再自带重复工具层。

## 1.23.10 — 2026-12-14

统计页图标窄屏适配：8 张 KPI 卡的图标改走插件图标的 inline 档（14px），不再用共享图表件里写死的 13px；标签折行时图标与首行文字对齐，不再浮在两行中间。

圆环卡的图例位置改由壳的规格声明：窄档与短屏档把图例移到圆环下方，320 档里 168px 的圆环与右侧图例不再挤在同一行，圆环尺寸超出卡片时按可用宽度等比缩小。

## 1.23.9 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 1.23.8 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。
- 修正 `form.defaultBindable` 的旧说明：表单并不暴露该开关，它是域层建站时的默认可绑定值。

## 1.23.7 — 2026-12-13

配置分组按「界面 / 统计 / 数据」重新细分：7 组 / 18 项 → 9 组 / 17 项。

- 界面：新增子组 `ui.page`「页面与反馈」（背景透明、删除前确认、提示停留时长），
  `list` 改名为「列表与排序」、`form` 改名为「新建站点」，三个子组各承载 3 / 3 / 2 项。
- 统计：原来的单一 `stats` 组拆成 `stats.defaults`「默认视图」（默认时间范围、榜单条数）、
  `stats.display`「展示内容」（显示的区块、显示 KPI）与 `stats.threshold`「区块阈值」
  （陈旧阈值、重复 URL 组数），顺序按统计页从上到下。
- 数据：删掉只剩一个子组的 `data` 容器，数据表三项（数据页每页条数、显示系统列、包含已删除行）
  直接挂在「数据表」组下，进配置页少点一层。
- 删除整个 `vault` 分组与其中的 `vault.idleMinutes`：这一项从未被任何代码读取
  （`grep -rn "idleMinutes" packages/addons/sites` 只剩声明本身），空闲锁定时长由 vault 域自己接管。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件一律未改，分组 id 只影响展示。

## 1.23.6 — 2026-12-12

配置声明统一成一张 `CONFIG_NODES`：组与配置项按渲染顺序混排，每个组后面紧跟它的直属项。

- 原来的 `GROUPS` / `ITEMS` 并为 `CONFIG_NODES`（25 个节点 = 7 组 + 18 项），
  `CONFIG_GROUPS` / `CONFIG_ITEMS` 由它派生，分组层级与配置项字段逐项保持不变。
- `configDecl()` 改为返回 `{ nodes }`，`order` 交给宿主按数组下标填；配置页据此把组画成卡片、
  组与行按声明顺序交错铺开。

## 1.23.5 — 2026-12-12

- 配置声明接入多级分组（`DomainConfigGroupDecl.parent`）：顶层收敛为「界面 / 统计 / 数据」三组，
  「列表」「新建」挂到「界面」下，「数据」改为纯容器，下设「数据表」「账号保险箱」。
- `data.pageSize`、`data.showSystemColumns`、`data.includeDeleted` 归入新组 `data.table`；
  「界面」保留背景透明、删除确认、提示停留时长三项本层通用项，统计页六项仍留在 `stats`，
  带 `condition` 的项不挪窝。
- 只改分组组织方式与配置项的 `group`：id、默认值、类型、condition、surface、apply 与中英文案全部未动，
  客户端代码与宿主契约未改。

## 1.23.4 — 2026-12-12

配置新增「背景透明」（`ui.pageTransparent`，默认关）：打开后本页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色。
宿主进本插件页时读这一项，离开即还原，插件端没有渲染代码。

- 站点插件：`packages/addons/sites/lib/infra/config.js` 的 ITEMS 顶部新增该布尔项，默认 `false`。


## 1.23.3 — 2026-12-12

站点列表每行标题左侧补上站点图标（用户要求「列表的各项的标题左侧可以加 icon」），宽中窄三档一致：

- `views/parts/list-view.cjs` 的站名单元格改成「图标 + 名称」横排：有 `defaultLink` 用 `globe`、没有用 `link`，复用 `ui/icons.cjs` 现有别名，不新增图标资源；名称仍吃满剩余宽度并保留省略号，宽档与中档共用同一处。
- `views/parts/site-card.cjs` 的窄档卡片标题行同一枚图标，名称收进 `.wbs-sitecard-name-text` 才收得住省略号。
- `ui/styles.cjs` 新增 `.wbs-site-line` / `.wbs-site-ico` / `.wbs-sitecard-ico` / `.wbs-sitecard-name-text`：图标颜色走 `--wbs-muted`，行悬停转 `--wbs-accent`，都由 DSH 主题 token 派生，深浅主题一致，不引发行高变化。
- 不抓远端 favicon（属于新增网络能力，另议），不改表结构、列集合与排序。

## 1.23.2 — 2026-12-10

修顶栏图标按钮在深色主题下突兀（用户截图为浅灰底 + 深色图标的两颗按钮）：

- 根因：`client/views/parts/topbar.cjs` 的 `IconAction` 只挂了尺寸类 `.wbs-iconbtn`，而 appearance / border / background / color 这些基础外观全写在 `.wbs-btn` 上，按钮因此落到浏览器 UA 默认样式。现在类名统一为 `wbs-btn icononly wbs-iconbtn`，同一处修正同步到 `views/stats-parts.cjs`、`views/parts/dir-browser.cjs`、`views/parts/search-screen.cjs`，5 个调用点全部带基类。
- 补齐图标按钮四态并全部取主题 token：`.wbs-iconbtn:hover` 走 accent 混合底/边/前景；`.wbs-btn[aria-pressed="true"]` 与 `.wbs-btn.on` 共用一份选中态；`:focus-visible` 用实心 accent 描边环；`:disabled` 半透明并收回 hover 高亮。IconAction 的 `aria-pressed` 由 `on` / `pressed` 推导。

## 1.23.1 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 1.23.0 — 2026-12-09

- 窄屏 v2：按 `docs/specs/narrow/sites.md` 重做 ≤519 / 520–759 / 760–899 三档。站点卡改成三层
  信息（域名 + 目录路径 / 标签徽标最多 3 枚 +N / 最近访问与状态点），点卡整屏看详情；≤519 单列、
  520–759 两列、760–899 目录侧栏 + 两列卡，三档各一个独立壳、`component` 互不相同。
- 目录从底部抽屉改成整屏 push：可逐层下钻、面包屑回跳任意层，底栏「在此目录查看」回主平面。
- 搜索从顶栏第二行常驻改为顶栏图标进整屏搜索页；筛选/排序/标签仍在一个底部筛选面板；批量选择
  长按 500ms 进入，底操作条换多选态；删除横向 chip 筛选条与旧 `wbs-card`/`wbs-row` 列表。
- 统计页补 `narrow`（≤519）与 `short`（`maxHeight≤560`）两档：KPI 两列、图表单列（短屏两列成对）、
  排行/疑似重复/孤儿/空目录改折叠清单，窄档不再出现需要横向滚动的表格。
- 状态层保持换壳不重发请求（同一 `WeakMap<api, …>` 缓存），新增真渲染测试覆盖进详情、目录下钻、
  搜索重查、多选底条、统计窄/短档与切档请求计数。

## 1.22.1 — 2026-12-09

- 统计页窄屏像素收口（沿用 mid 壳，不新增 ≤519 独立壳）：按 69 号稿《统计页窄屏 UI 设计》，
  `mid` 已承载 KPI 两列、卡片整宽、排行表 `colsOf` 裁列等全部结构决策，再窄只剩间距与字号差异，
  故统一由 `:where([data-wb-lt600])` 容器查询承担：卡片/KPI 网格间距 12→8px、卡内边距 14 16→12px、
  KPI 数值 20px 且 hint 单行省略、表头 `white-space:normal` 允许折行、单元格左右 8→6px 且
  `overflow-wrap:anywhere`。`client.src.cjs` 与 `views/stats*.cjs` 的含糊注释同步改写。

## 1.22.0 — 2026-12-08

- 窄屏形态从「一个壳按宽度改结构」改成「一个尺寸段一个独立壳」，四个档位各自一套组件：
  - `client.src.cjs` 的「记录」视图声明 `mid`（`maxWidth: 899`）/`compact`（`maxWidth: 759`）/
    `narrow`（`maxWidth: 519`）三条变体，分别指向 `SitesMid`/`SitesCompact`/`SitesNarrow`；宽档不声明，
    回落 `component: SitesWide`。「统计」视图声明 `mid`（899）与 `compact`（759）。
    三条变体的组件互不相同，阈值只在声明里写一次；同分时后写者胜，所以按宽度降序声明。
  - 新增 `views/layouts/`：`sites-state.cjs` 把数据请求、当前目录、分页、排序、筛选、选中、展开态、
    滚动位置与抽屉栈收成一份跨壳存活的状态（模块级 WeakMap 按 `api` 分桶缓存，换档重挂不重发请求）；
    `shell-wide.cjs`（左树 + 表格 + 分页 + 分栏把手）、`shell-mid.cjs`（表格去掉创建时间列、目录进抽屉）、
    `shell-compact.cjs`（卡片流 + 单行顶栏 + 底部抽屉）、`shell-narrow.cjs`（一行一个站点 + 追加式加载 +
    顶栏只留新建与更多）各自一个壳，壳内不读宽度、不量容器、不写 `if (宽度)`。
  - `views/parts/` 放与档位无关的展示零件（顶栏零件、表格与分页、卡片与行、目录树、行内动作），
    `views/panels/` 放面板栈里的界面（筛选、表单、详情、弹窗），四个壳共用同一份，不再复制 JSX。
  - `views/sites-body.cjs` 只剩配置注入：用 `shared/kit.cjs` 新增的 `withConfig` 把四个壳各包一层，
    配置读取与「载入中…」占位只此一份。
  - 统计页按同样方式拆成 `StatsWide`/`StatsMid` 两个壳（中档指标两列、图表与明细表整宽、
    明细表按档裁列），数据与图表组装收在 `views/stats-parts.cjs`；再窄的屏不再单独声明变体，
    直接沿用中档——统计只有这两种真实结构差异。
  - `ui/styles.cjs` 把改列数、改方向这类结构规则从 `:where([data-wb-ltN])` 里搬进各壳自己的类名
    （`.wbs-mid`/`.wbs-narrow`/`.wbs-scroll`/`.wbs-rows`/`.wbs-loadmore`/`.wbs-kpis-2` 等），
    宽度规则只剩内边距、字号、圆角、图标尺寸这类像素细节。
- 测试改为直接渲染各个壳：`test/narrow-render.test.mjs`、`scripts/test-sites-compact.mjs` 断言四个档位
  真渲染出来的容器、卡片数、行数、抽屉层与详情内容；`scripts/test-sites-tree-ui.mjs` 继续覆盖宽档目录树。

## 1.21.1 — 2026-12-08

- 窄屏形态判定改走宿主声明式变体（视觉与交互结果不变，仍是窄档「一行顶栏 + 卡片流 + 二级信息
  进抽屉」、宽档「目录树 + 表格」）：
  - `client.src.cjs` 给「记录」「统计」两个视图声明
    `display: [{ id: "compact", when: { maxWidth: 899 }, component: 入口 }]`，两条变体都指向各自
    的入口组件（`SitesView` 与新增的 `var SitesStatsView`），由宿主 `view-outlet` 调
    `resolveVariant` 决定换哪棵树；899 与宿主宽度阶梯 `[data-wb-lt900]` 同档，阈值只写这一次。
  - `views/sites-body.cjs` 与 `views/stats.cjs` 的窄档判据从 `DV.isCompact(props.display)` 改为
    `props.variant === "compact"`，组件不再自己量宽度或按指针类型推断形态；共享判据的 require 一并去掉。
  - `ui/styles.cjs` 删掉 `:where([data-wb-lt900]) .wbsplit{flex-direction:column}` 与
    `.wbsplit-handle{display:none}` 这类「把宽档两栏压平」的规则：窄档由变体裁决、根本不渲染分栏。
    整屏表单本就在 compact 壳里挂载，其两列栅格的压平规则改成无条件，不再重复一次宽度阈值。
  - 其余 `[data-wb-lt*]` 只保留间距、字号、点击区、卡片折行这类像素细节。

## 1.21.0 — 2026-12-08

- 窄屏二期改成「抽屉优先」：主平面一次只做一件事，二级信息全进共享面板栈。
  - 顶栏收成一行：面包屑（横滚）+ 搜索 + 一个「⋯」，两行布局与树上压面板全部删掉；
  - 卡片只剩「名称 + 一行副信息 + 一个 ⋯」，点整卡进整屏详情抽屉（打开链接、描述、
    标签、链接清单、目录、插槽、编辑/删除都在抽屉与它的 footer 里）；
  - 目录抽屉：底部半屏，第一行「全部站点」，当前目录高亮，树行常显「＋ ✎ 🗑」，
    选中即关；
  - 搜索与筛选抽屉：关键词、标签（共享 filter-checklist）、排序、每页四块一次一个任务，
    草稿态点「应用」才写回并回到第 1 页；
  - 新建/编辑改整屏面板：单列字段、步骤条常驻、保存条用面板自带 footer，未保存改动
    关闭时先弹确认面板，首错自动定位到字段；
  - 窄档长按卡片进多选，底部批量条做「移动到…」与批量删除。
  宽档布局与后端 action 一律未动，样式只用主题 token，窄档判定只用宿主宽度阶梯。

## 1.20.2 — 2026-12-07

- 客户端产物改用宿主共享层：站点视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 1.20.1 — 2026-12-07

- 下拉控件收口：站点页筛选下拉改用共享下拉 `lib/dropdown-select.cjs`。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 1.20.0 — 2026-12-07

- 新增会话角色「站点收录者」`collector`（v1.0.0，`lib/session/roles.js`）：用 instructions 写成
  五步 SOP（查重 → 定目录 → 建站点 → 打标签 → 回执）与四条边界（不擅自改动、不臆造链接、
  标签域缺失时不得盲目重试、动作清单不等于权限）。`actions` 仅供角色页展示与按动作名检索，
  覆盖 `sites.capabilities/list/get/stats/create/update/bulkCreate`、`siteNodes.overview/tree/
  pathChildren/path/create`、`tags.list/search/create`、`siteTags.search`。
- 角色在 `registerDomain({ roles })` 中声明，宿主按域派生完整角色标识；改规则正文必须升
  `version`，否则旧会话继续用旧规则。同步 `scripts/structure-map.json` 与 `scripts/test-sites.mjs`
  的角色声明面用例（id/名称/版本、动作清单不含未注册的本域 action、instructions 行数与体积上限）。

## 1.19.0 — 2026-12-07

- 新增 `sites.bulkCreate`：一次事务批量创建站点，整批全成或全不成。入参
  `records[{ siteName, description?, siteLinks?, dirIds, tagIds?, bindable? }]` 复用
  `sites.create` 的校验与默认值口径（`planSiteRecord` / `insertSiteRow`），`dryRun` 只预演不写库。
- 批量语义：单批上限 200 条；先整批校验再写入，任意一条不合法即整批拒绝、库内零写入，错误带
  「第 N 条记录不合法」下标与原字段原因；标签来源门禁整批只判一次（`withTagSource` 包住整批），
  带 `tagIds` 而标签域不可用时整批拒绝而非静默丢标签；提交后只发一次
  `sites-changed { op: "bulkCreate", ids, count }`，回执 `{ created, sites: [{ id, siteName, dirIds, tagIds }] }`。
- 单条 `sites.create` 行为不变，只是内部拆成「校验计划 + 写入」两步供批量复用；新增源码
  `lib/domain/sites-bulk.js` 并登记 `scripts/structure-map.json`。

## 1.18.14 — 2026-12-06

- 跟随共享层修复重建产物：面板栈按真正的固定定位包含块换算原点（壳根带 `backdrop-filter`
  时面板会整体偏移）、sheet 选择器提升权重（否则插件皮肤把整屏表单压回居中对话框）、
  底条新增 `data-flow="inline"` 供整屏面板使用。

## 1.18.13 — 2026-12-06

- 分栏、表格与链接行的窄档样式改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 1.18.12 — 2026-12-06

- 窄屏不再把「左树 + 六列表格」压成上下两段：目录树整块进底部 sheet（顶栏「目录」入口压栈，
  返回即关），主区换成卡片列表，一屏只放一件事；宽档仍是可拖拽分栏 + 表格，像素不变。
- 行内操作与展开详情（链接表 / 目录路径）抽成同一份实现，宽档表格与窄档卡片共用，
  避免两套按钮慢慢走形。
- 窄档判据走共享层 `display-variants.cjs` 的 `isCompact`，插件不再自己写阈值。

## 1.18.11 — 2026-12-06

- 搜索框、下拉与表单输入焦点统一改 `:focus-visible`，并补 accent 外扩阴影；不再在鼠标点击时闪焦点环。

## 1.18.10 — 2026-12-06

- 修复记录页只要有数据就整页崩：行内插槽改用 `kit.Slot`（宿主没提供 Slot 时降级为空），不再引用作用域外的 `host`。

## 1.18.9 — 2026-12-06

- 备份导入按本机表结构对齐列并返回 `skippedColumns` / `filledColumns` / `rejectedRows`，版本过高零写入。

## 1.18.8 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。
- 备份收敛到共享 `lib/backend/backup-core.js`，`lib/infra/backup.js` 退为薄声明 + hooks。
- 标签来源登记改用共享 `lib/backend/tag-source.js`。
- 域声明补 `sharedTables`（读写 tag_mapping）。

## 1.18.7 — 2026-12-06

- 站点同步合并改用共享 `addons/lib/backend/lww.js`，只保留 keepDescription/normalizeDescription 两个域内 hook。
- `client/kit.cjs` 移入 `client/shared/kit.cjs`，满足结构审计对入口文件的白名单约束。

## 1.18.6 — 2026-12-06

- 客户端从 1066 行单文件拆成 `client.src.cjs`（注册）+ `shared/kit.cjs` + `views/sites-body.cjs` + `views/modals.cjs`，样式改走共享 `injectStyles`；同版删除域内 `<域>.actionSchema` 副本。

## 1.18.5 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。

## 1.18.4 — 2026-12-06

- 目录「移动模式」从共享开关改成纯图标按钮（共享 lib/icon-toggle.cjs）——没开启时是普通图标，开启后主题色高亮，进入拖拽态；去掉整行说明条，按钮并进目录工具行。

## 1.15.0 — 2026-12-01

- 删除 sites.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.13.0 — 2026-11-22

- 站点不再维护账号实体：删除 site_account / site_account_external 与 sites.accounts.*，只保留 sites.vaultGroups 查询关联的凭据分组；账号、登录名与凭据统一放在保险箱。

## 1.12.3 — 2026-11-18

- 统计页自定义日期范围改用共享 DatePicker（lib/date-picker.cjs），删除插件内复制的区间控件。

## 1.12.2 — 2026-11-17

- 账号弹窗的口令/确认口令改用共享明文切换控件（lib/secret-field.cjs），与保险箱同一套小眼睛。

## 1.12.1 — 2026-11-15

- 站点标签筛选列表体改用共享 filter-checklist。

> 当前版本 1.18.6 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。
