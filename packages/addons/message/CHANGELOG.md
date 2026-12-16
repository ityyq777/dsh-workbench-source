# 消息插件 CHANGELOG

> 包名：`dsh-workbench-message`；当前版本：0.8.6（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.8.6 — 2026-12-16

- 全局消息悬浮按钮不再内联手写的 `message-square` 路径：图形数据改由本插件图标表里 lucide 的 `message-square` 提供，再用原生 SVG DOM 绘制。

## 0.8.5 — 2026-12-16

- 分页归一走共享 `normalizeListQuery`，信封走 `listResult`。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 0.8.4 — 2026-12-16

- 紧凑档统计 KPI 由四列改两列（2×2）：520 宽时四列会把「最早未读 2026-12-14」这类日期值折成两行。
## 0.8.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 0.8.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 397 → 227 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- `quiet.from` / `quiet.to` 仍映射成 5 位 `HH:mm` 输入，`itemRules` 在校验期复用同一份正则与长度上限。

## 0.8.1 — 2026-12-15

- 数据层助手（时钟、主键、`tableExists`、事务）改走共享内核 `db-core.js`，消息主键形态与其它域一致。

## 0.8.0 — 2026-12-15

- 消息列表返回规范的 `items` / `hasMore`，保留 `records` 等旧字段。
- 通知器不再自建 EventSource，改通过宿主桥 `onDomainEvent` 订阅 `message.created` / `message.read`。

## 0.7.2 — 2026-12-15

- 消息收件箱与统计页的客户端 store 改用共享 `lib/client/envelope.cjs` 的 `unwrap`/`errText`，去掉本地重复实现。

## 0.7.1 — 2026-12-15

修复点开消息悬浮球后工作台整块变空白。

- 根因：宿主视图出口把 locale 绑定函数放进 `viewProps.t`（`t(key)` 形态），插件 `withCopy` 写成 `p.t || COPY[lang]`，函数是真值 → 永远用不上自己的文案字典，`t.unreadCount` 恒为 `undefined`；收件箱宽档直接 `.replace` 抛 `Cannot read properties of undefined (reading 'replace')`，主内容槽错误边界把整个工作台渲染成 null。
- 新增 `client/ui/copy-pick.cjs`：`pick(lang, candidate)` 只接受「三个关键模板都是字符串」的普通对象，函数/空对象/缺失一律回落插件自己的 COPY；`withCopy`、`views/inbox/store.cjs`、`views/stats/store.cjs` 三处取值改走它。
- `views/inbox.cjs` 的摘要与分页文案改用 `P.fmt`，缺键只退化成空串，不再抛错。
- 新增 `scripts/test/message/test-message-inbox-copy.mjs`：覆盖「不传 t / 函数 t / 空对象 t」三种输入、0 条与多页两种口径、英文档，以及宽/中/紧凑/窄四档渲染不崩。

## 0.7.0 — 2026-12-13

周期清理改由宿主自动化规则驱动，`minShell` 提到 0.40.0（规则清单指针是 0.40.0 起的契约）。

- `DomainDef.automations` 登记 `{ manifestAction: "message.automationRules" }`。
- 新增 action `message.automationRules`：保留天数大于 0 时返回 `pruneRead` 规则（每天 03:00 调 `message.pruneRead`），设为 0 时清单为空——规则集随配置收敛，不靠运行时判断空转。
- 新增内部 action `message.pruneRead`（仅 `plugin` 来源）：复用既有 `pruneMessages`，单次最多 200 条，返回删除条数。
- 启动时的一次性清理保留（长时间不开工作台后先压一轮），不再有任何定时器。

## 0.6.8 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 0.6.7 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。
- `list.pageSize` 的说明改为如实写明：收件箱固定每页 20 条，这一项目前只作为偏好保存。

## 0.6.6 — 2026-12-13

配置分组按用途再拆细，并首次用到第三层：顶层仍是 3 个，每个分组的直属项不超过 3 条。

- 「提醒」下挂「提示音」与「免打扰」；免打扰的总开关与放行级别留在「免打扰」自身，
  具体时段拆成它的子组「免打扰时段」（`quiet.window`，开始 / 结束两行），配置页层级导航可下钻三层。
- 「显示」下按对象拆成「页面外观」（`display.page`，底色）、「列表分页」（`list`）、
  「悬浮入口」（`float`，开关 / 位置 / 自定义位置）；悬浮入口的收起行为再拆成子组
  「贴边与收起」（`float.behavior`，空闲秒数 / 贴边半隐藏）。
- 原「界面」（`look`）组退场，底色归入「页面外观」；「保留期」改名「数据保留」（`retention`），管已读消息清理。
- 配置项 key、类型、默认值、取值范围与条件全部未动，用户已保存的覆盖值不受影响；英文标题统一 Title Case。

## 0.6.5 — 2026-12-12

配置声明统一成一张 `CONFIG_NODES`：组与配置项按渲染顺序混排，每个组后面紧跟它的直属项。

- 原来的 `GROUPS` / `ITEMS` 并为 `CONFIG_NODES`，`CONFIG_GROUPS` / `CONFIG_ITEMS` 由它派生，
  分组层级（提醒 / 显示两个容器）与全部配置项的字段、默认值、条件、文案逐项保持不变。
- `configDecl()` 改为返回 `{ nodes }`，`order` 交给宿主按数组下标填；配置页据此把组画成卡片、
  组与行按声明顺序交错铺开。

## 0.6.4 — 2026-12-12

配置分组改为多级（`DomainConfigGroupDecl.parent`）：6 个业务组按语义收进「提醒」「显示」两个顶层容器，分组页按层级导航展示。

- 新增顶层容器「提醒」，提示音（`sound`）与免打扰（`quiet`）降为其子组；容器不带直属项。
- 新增顶层容器「显示」，列表（`list`）、悬浮入口（`float`）与界面（`look`）归入其下。
- 保留期（`retention`）管已读消息清理，与提醒、显示无关，仍是顶层分组。
- 配置项 id、默认值、类型、条件与中英文文案均未改动，只改分组的组织方式。

## 0.6.3 — 2026-12-12

配置新增「背景透明」（`ui.pageTransparent`，默认关）：打开后本页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色。
宿主进本插件页时读这一项，离开即还原，插件端没有渲染代码。

- 消息插件：`packages/addons/message/lib/infra/config.js` 的 ITEMS 顶部新增该布尔项，默认 `false`。


## 0.6.2 — 2026-12-12

悬浮窗状态选择器补引号：`[data-dragging=1]` / `[data-collapsed=1]` / `[data-pulse=1]` 不是合法 CSS，整条规则被浏览器静默丢弃；拖动时去掉过渡、收起态、脉动提示此前都没生效。改为 `[data-x="1"]`。

## 0.6.1 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 0.6.0 — 2026-12-09

- 收件箱窄屏 v2：不再把桌面布局压扁，按 320–899 分三档独立壳（≤519 单列展开 + 常驻底条、
  520–759 组内 4 条、760–899 列表列 + 阅读列），900 以上仍是原来的桌面形态。四档壳共用一份
  模块级 store，换壳不重发请求，展开集合、选择集合、滚动位置与面板栈都不丢。
- 展开即已读：点标题/「展开」就地展开正文（窄档截 5 行、紧凑 8 行）并标记已读，不再走
  「列表 → 详情」；只有长文（>240 字或 >6 行）、带附件或点「读全文」时才 push 全屏阅读页。
- 同来源连续 3 条折叠成组（窄档显示 3 条、紧凑档 4 条），组详情 push 全屏页。
- 批量操作：选择模式（长按或顶栏「选择」）后底条常驻「已读 / 未读 / 删除 / 取消」，
  删除走二次确认并显示影响条数；后端补 `message.markUnread` 与 `message.delete`（软删）。
- 统计页窄屏重做：KPI 两列 + 收/发趋势单列，口径从常驻分段改为底面板；宽档仍是四列 KPI。
- 搜索改成顶栏图标 + 全屏搜索页，筛选进底面板；不再有常驻工具条、第二行与 chip 横滑条。
- 样式全部改用主题 token，删除旧的 `data-wb-lt760` / `data-wb-lt600` 分档规则。

## 0.5.11 — 2026-12-07

- 消息页（`.wbm-root`）根节点补 `flex:1` 与 `overflow:auto`，恢复页面上下滚动。

## 0.5.10 — 2026-12-07

- 客户端产物改用宿主共享层：消息收件箱 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 0.5.9 — 2026-12-07

- 下拉控件收口：收件箱筛选的下拉改用共享下拉 `lib/dropdown-select.cjs`。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 0.5.8 — 2026-12-06

- 浮动消息按钮与工具条改用宿主宽度阶梯属性表达窄档，不再自带视口断点：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 0.5.7 — 2026-12-06

- 消息悬浮球阴影由黑色固定 rgba 改为跟随文字色（`var(--wbm-float-ink)`）的混色，浅色/深色与自定义主题下都自然。

## 0.5.6 — 2026-12-06

- 配置读取走共享客户端后补上域 id 归一：视图传短名时补成 `wb-addon-*`，避免宿主配置中心报 500 而页面一直用兜底值。

## 0.5.5 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.5.4 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 0.4.0 — 2026-12-01

- 删除 message.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

> 当前版本 0.5.4 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。
