# 连接器插件 CHANGELOG

> 包名：`dsh-workbench-connector`；当前版本：0.5.0（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.5.0 — 2026-12-16

- 备份契约改 `schemaVersion: 2`（extras 保留 `formatVersion: 1`），`overwrite` 现在能真正更新既有来源行且不动 `connector_source_state.cursor`；此前存在即计 `skipped`。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 0.4.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 0.4.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 144 → 62 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 连接器的配置项声明不变，读取语义仍是全量合并。

## 0.4.1 — 2026-12-15

- 数据层助手（时钟、主键、事务、JSON 解析）改走共享内核 `packages/addons/lib/backend/db-core.js`，`tx` 顺带获得「已在事务里退 SAVEPOINT」能力。

## 0.4.0 — 2026-12-15

- 来源、条目与运行记录列表统一为 `pageNumber` / `pageSize`，返回 `items` / `total` / `pageNumber` / `pageSize` / `hasMore`。
- 客户端调用与 action schema 同步改名，不再使用 `limit`。

## 0.3.2 — 2026-12-14

统计窄档的 4 张 KPI 卡跟随共享图表件的新默认尺寸：图标从 13px 提到 14px，并在标签折行时与首行文字对齐。

## 0.3.1 — 2026-12-13

规则声明改成清单指针，跟上宿主 0.40.0 的拉取契约（破坏性，`minShell` 提到 0.40.0）。

- `DomainDef.automations` 从静态数组改为 `{ manifestAction: "connector.automationRules" }`。
- 新增 action `connector.automationRules`：返回 `{ rules: [dueSourcesRun] }`，只允许 `plugin` 来源调用，
  由宿主自动化服务在域 setup 落定、配置变更与就绪对账时拉取。
- 规则内容与 0.3.0 完全一致（interval 30 秒 → `connector.dueSourcesRun`），用户已有的启停与参数覆盖不受影响。

## 0.3.0 — 2026-12-13

周期抓取不再由插件自己定时：删掉 15 秒 `setInterval`，改成「本域 action + 内置规则」，交给宿主自动化服务统一调度。

- 新增 action `connector.dueSourcesRun`：跑一轮到期来源（按 `next_run_at` 排序取最多 limit 个，默认 3、上限 20），
  失败的来源照旧按 `scheduleSec × 2^失败次数` 退避到 `connector.maxBackoffHours` 封顶，不重复打扰。
- 声明内置规则 `dueSourcesRun`：interval 30 秒，调 `connector.dueSourcesRun`，默认启用，用户可在自动化页停用。
  来源自己的抓取间隔（`scheduleSec`，最少 60 秒）仍由 action 内部判到期，规则只是「每 30 秒看一眼队列」。
- `setup` 不再调用 `startSchedule` / `stopSchedule`，`createConnector` 去掉定时器与 `tick`，只留 `dueRun`。
- 行为差异：来源的实际触发延迟从「≤15 秒」变成「30 秒节拍 + 到期判定」，`scheduleSec` 最小时实际间隔 60–90 秒。

## 0.2.2 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 0.2.1 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。
- 修正 `connector.maxBackoffHours`：退避上限按 2^失败次数 × 调度间隔计算并封顶，旧文案的 60/120/240 秒与实现不符。

## 0.2.0 — 2026-12-13

- 新增宿主配置声明 `lib/infra/config.js`，把三项原写死在服务端的参数交给工作台配置页：
  单来源保留条目上限 `connector.maxItems`（默认 5000）、失败退避上限
  `connector.maxBackoffHours`（默认 6 小时）、Webhook 请求体上限
  `connector.webhookMaxBodyKb`（默认 256KB）。默认值与原常量一致，升级后行为不变。
- 读取点在服务端实时生效：`lib/domain/connector.js` 的入库截断与退避计算、
  `lib/drivers/webhook.js` 的体积校验都改为读 `configValues()`，宿主改配置后下一轮轮询即生效。
- 插件自带「设置」页的退避说明改为读同一份配置值（含窄档），不再写死「上限约 1 小时」；该页仍只读，没有重复的写入入口。

## 0.1.29 — 2026-12-12

随宿主 0.36.2 全量发版统一升一个补丁版本，无功能变更。

## 0.1.28 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 0.1.27 — 2026-12-09

- 窄屏适配 v2：五视图按尺寸段真实分化（≤519 narrow / 520–759 compact / 760–899 mid，桌面兜底不变）。
  sources 窄档改为「来源健康度看板」——失败置顶、失败原因一行、卡上重跑；runs 改时间线（禁表格）；
  items 改卡流＋底面板筛选；stats KPI 两列＋趋势单列；config 分组折叠＋危险动作 overlay 确认。
  中档（mid）为列表＋详情分栏，紧凑档（compact）为两列卡。新增测试 narrow-render（真注册真渲染 11 断言）。

## 0.1.26 — 2026-12-07

- 客户端产物改用宿主共享层：连接器视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 0.1.25 — 2026-12-07

- 下拉控件收口：来源表单（类型、投递、启用、凭据、驱动配置项）与内容列表的来源筛选改用共享下拉
  `lib/dropdown-select.cjs`，原生 `<select>` 在连接器里不再出现。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 0.1.24 — 2026-12-06

- 表格行悬停补上主题色底色（共享基类 `STATE_STYLES`），按钮与输入框补 `:focus-visible` 描边。

## 0.1.23 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.22 — 2026-12-06

- 删除 `lib/index.js` 里在 `api.action` 外层收集 schema 的副本，不再注册 `<域>.actionSchema`；Action 页统一读宿主注册表。同日 0.1.21 已把样式里的死兜底色换成主题 token。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
