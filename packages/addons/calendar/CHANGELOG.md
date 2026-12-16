# 日历插件 CHANGELOG

> 包名：`dsh-workbench-calendar`；当前版本：0.4.0（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.4.0 — 2026-12-16

- 备份/恢复下沉到 `calendar/lib/infra/backup.js`（`exportCalendarData`/`importCalendarData`），域引擎不再自带 `importBackup`；备份格式升到 2，导出不再只导 500 条，墓碑与 `rev` 随行搬运，导入按策略裁决（`newest`/`overwrite`/`skip`）。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 0.3.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 0.3.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 171 → 61 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 配置项声明的类型映射改由 `defaultItemDecl` 生成。

## 0.3.1 — 2026-12-15

- 数据层时钟改走共享内核 `packages/addons/lib/backend/db-core.js`：同一毫秒内的两次写入不再撞 `updated_at`（此前是纯 wall clock，相等时间戳在 LWW 合并里会让本机改动静默输给远端）；`calRow` / `eventRow` 改为按列声明生成。

## 0.3.0 — 2026-12-15

- `calendar.eventsBetween` 改为 `pageNumber` / `pageSize`，返回规范的 `items` / `total` / `hasMore`。
- 事件视图、导出与 action schema 同步更新。

## 0.2.2 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 0.2.1 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。
- `calendar.upcomingDays` 的说明删掉了与拉取窗口无关的描述。

## 0.2.0 — 2026-12-13

接入宿主统一配置页：日历域首次声明配置项，工作台配置中心（配置页）里即可见可调。

- 新增配置项 `calendar.defaultDuration`（默认事件时长，5–480 分钟，默认 60）：快速录入面板与桌面页内新建表单预填该时长；接口只给开始时间时，服务端也按它补结束时间（`lib/domain/calendar.js` 的 `createEvent`、`importEventRow`）。
- 新增配置项 `calendar.upcomingDays`（日程页未来天数，1–60，默认 14）：宽屏日程页从今天往后铺多少天，昨天固定保留一行（`client/views/events.cjs`）。
- 两项默认值等于改造前的硬编码常量，升级后行为不变；插件自带的「设置」页只有概况与数据说明，没有同类设置项，因此不涉及写入入口迁移。

## 0.1.31 — 2026-12-12

随宿主 0.36.2 全量发版统一升一个补丁版本，无功能变更。

## 0.1.30 — 2026-12-12

状态类样式选择器补引号：`[data-primary=1]` / `[data-active=1]` / `[data-today=1]` / `[data-muted=1]` 这类取值以数字开头的属性选择器不是合法 CSS（值必须是标识符或字符串），整条规则会被浏览器静默丢弃——今天高亮、选中态、次要文字一直没真正生效。现在统一写成 `[data-x="1"]`，并由 `pnpm test:theme-states` 的新检查拦住回退。

## 0.1.29 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 0.1.28 — 2026-12-09

- 窄屏 v2 重做：横向轴改成日期条（`scroll-strip` + `snap`），主平面从「近 14 天分组行」
  换成「当日议程时间流」，月跨度只做「有事件日期点选 + 当日议程」，不再把桌面月列表压扁。
- events 按三个尺寸段真实分化成三个独立壳：`narrow`（≤519，日议程 + 7 天日期条 + 贴底条）、
  `compact`（≤759，周议程 + 14 天日期条 + 地点）、`wide`（≤899，7 列周视图）：
  `calendars` 与 `config` 补窄档（卡片化 / 分组折叠）。
- 状态提到壳之上：选中日、跨度、滚动位置、展开态、面板栈都在模块级 store，换壳不重置、
  不重发请求；事件窗口按目标窗口前后各多取 14 天，切日期落在余量内就不重新请求。
- 事件详情/快速新建走 bottom 面板，完整编辑走 full 面板（后端口径：`eventUpdate` 不接受
  `calendarId` 与 `attendees`，这两项只读展示），删除补二次确认 dialog。
- 六态与空态统一用共享 `state-panel`，配置分组用 `section-fold`，日历卡片用 `card-list`；
  客户端新增真渲染测试（注册声明、设备矩阵、切日期不重发、重叠折叠计数、换壳保留选中日）。

## 0.1.27 — 2026-12-07

- 客户端产物改用宿主共享层：日历视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 0.1.26 — 2026-12-06

- 日历域不再注册空同步清单：`calendar`、`calendar_event`、`calendar_attendee`、`calendar_reminder`
  四张持久表都进云同步，多台设备上的日历、事件与参与人才会收敛。
- 参与人与提醒表补 `updated_at` / `deleted_at` / `rev`（新列带默认值，老库 `ensureSchema` 按
  `PRAGMA` 形状补齐），行级同步才有时间戳可比、删除才有墓碑可推。
- 整组替换由「先 `DELETE` 再 `INSERT`」改为按自然键（参与人 `email|name`、提醒 `分钟数|渠道`）
  原地更新，消失的行改墓碑：内容没变的参与人保住原 id，别的设备拉到墓碑才知道人已经被移除。
- 查询侧全部过滤 `deleted_at`，墓碑行不会再出现在事件详情、列表与统计里。

## 0.1.25 — 2026-12-06

- 图标按钮悬停由浅红 `#fef2f2` / `#b91c1c` 改为 `--wb-danger` 混色与前景色，深色主题下不再出现亮白粉块。
- 列表行补悬停与 `:focus-within` 底色（accent 7% 混色），输入框补 `:focus-visible` 描边。
- 事件圆点颜色由写死的青绿改为 `--wb-ok`。

## 0.1.24 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.23 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页与 agent 看到的清单统一来自宿主 `actions.list(detail=true)`。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
