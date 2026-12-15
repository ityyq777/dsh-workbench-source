# SDK CHANGELOG

> 包名：`@wb/sdk`；当前版本：0.17.0（以 `package.json` 为准）。
> 本文件自 0.11.1 起维护；更早的版本史见 git 提交，不回填。

## 0.17.0 — 2026-12-15

- 统一跨插件能力探测：新增 `DomainCapabilities { has(domainId) }`，`DomainSetupApi` 与 `WorkbenchHost` 都收口到 `caps.has`。
- 新增列表分页契约 `ListQuery` / `ListResult<T>`：只认 `pageNumber` / `pageSize`，返回 `items` / `total` / `pageNumber` / `pageSize` / `hasMore`。
- 客户端槽位增加 `secret.picker`；`WbHostBridge` 暴露 `basePath`、`apiFor`、`caps`，`WbClientApi` 提供 `onDomainEvent`。

## 0.16.0 — 2026-12-13

`DomainDef.automations` 改为规则清单指针（破坏性类型收窄，无兼容期）。

- 新增 `DomainAutomationsDecl { manifestAction: string }`：域的 `automations` 只声明「哪个本域 action
  能取到规则」，规则本身由该 action 在宿主拉取时返回 `{ rules: [...] }`。
- `automations?: BuiltinAutomationDecl[]` 的数组写法删除：注册阶段校验时本域 action 还没进表，
  「只允许调用本域 action」只能靠名字前缀猜；改成运行期拉取后，归属直接查 action 注册表。
- `BuiltinAutomationDecl` 字段不变，继续描述单条规则；事件触发的 `subscriptionAction` 前置条件不变。

## 0.15.0 — 2026-12-13

配置声明只保留树形写法：`DomainConfigGroupDecl` 新增 `children`，`DomainConfigDecl.nodes` 改为必填。

- 删除 `DomainConfigDecl.groups` / `items` 两个老字段与扁平 `nodes` 兼容分支：声明侧只有一棵树，分组 `parent`、配置项 `group` 与全局 `order` 都由宿主按位置推导，类型注释标明「宿主写入，声明里不要写」。
- 这是一次破坏性类型收窄：插件必须在升级 SDK 的同时把声明改成 `group.children`。

## 0.14.0 — 2026-12-12

配置声明合并成一条 `nodes` 序列，组与项的先后顺序不再靠 `order` 手工对齐。

- 新增 `DomainConfigNodeDecl`（`{ kind: "group" } & DomainConfigGroupDecl` 或
  `{ kind: "item" } & DomainConfigItemDecl`）；`DomainConfigDecl` 新增可选 `nodes`，
  并把 `groups` / `items` 改成可选——两者都支持，同时给时以 `nodes` 为准。
- 语义：数组下标就是渲染顺序（宿主 `normalizeConfigDecl` 按下标写入 `order`），
  组是非叶子、配置项是叶子，组里可以再套组（`parent`）。

## 0.13.0 — 2026-12-12

- `DomainConfigGroupDecl` 新增可选 `parent`（上级分组的 `key`）：配置分组可以再套分组，
  **组是非叶子、配置项是叶子**，层级不设上限、只要求链上不成环。宿主 `validateConfigDecl`
  在注册阶段校验上级存在、不能自指、不能成环；值仍按配置项 `key` 存储，本字段只影响导航与渲染。

## 0.12.0 — 2026-12-06

- 新增 `src/display.ts` 多端形态契约：`DisplayDescriptor`（宿主下发的设备能力事实）、`DisplayWhen`（变体命中谓词）、`ViewVariantDecl`（视图形态声明）、`ViewDensity`、`DisplayResolveReason`、`DisplayResolveResult`。
- `WbClientModule.views[]` 新增可选字段 `display`（有序变体集合，省略即单壳视图）与 `density`（密度档）。运行时实现不在本包：CJS 客户端无法同步 require ESM，单实现放在 `packages/addons/lib/display-variants.cjs`，两边共用这里的字段名。

## 0.11.3 — 2026-12-06

- 新增 `DomainMigrationInfo`，`DomainPublicInfo` 增加 `migration`（迁移阶段、时间、错误、快照文件名）。

## 0.11.2 — 2026-12-06

- `DomainDef` 支持 `sharedTables`（字符串或 `{ name, access: "read"|"write", reason }`），类型与运行时校验同步。
- 新增 `src/domain-tables.ts`：把声明的表统一归一成 `{ name, persistence }`，供宿主白名单与同步/备份闸门共用。

## 0.11.1 — 2026-12-06

- 新增 `assertDomainDef(def)`：校验域 id 前缀、版本、`tables` 与 `sync`/`backup` 声明的形状；
  开发模式只 `console.warn`，生产模式直接抛错，把「声明了却读不到」这类错提前到注册时暴露。
