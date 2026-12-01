# 03 SDK · 宿主和插件之间的契约

`@wb/sdk` 给工作台后端和浏览器前端定义共同的接口。判读一个字段时，先找出谁提供它、谁读取它，再到对应实现核对生效条件。包的公共入口还导出来源常量 `ALL_ACTION_ORIGINS`。[SDK 源码](../../packages/sdk/src/index.ts) · [包清单](../../packages/sdk/package.json)

```mermaid
flowchart LR
    BP["业务插件 apply"] -->|提交 DomainDef| H["WorkbenchHost"]
    H -->|向 setup 注入 DomainSetupApi| BP
    BP -->|注册 DomainActionDef| H
    H -->|execute 注入 DomainActionContext| EX["业务处理函数"]
    FE["插件客户端"] -->|提交 WbClientModule| BR["WbHostBridge"]
    BR -->|向插槽贡献组件传 props| SL["WbSlotRenderProps"]
```

## 按接入阶段查接口

| 阶段 | 接口 | 生效条件与结果 |
| --- | --- | --- |
| 装载业务域 | `WorkbenchHost.registerDomain(def)`、`DomainDef` | 插件给出稳定域 id、版本、视图等声明。宿主创建域记录，向 `setup` 提供运行时服务，并返回反注册函数。 |
| 实现业务动作 | `DomainSetupApi.action`、`DomainActionDef` | 插件定义 `input`、`execute`、`origins`。执行时由宿主填入 `DomainActionContext.origin`，调用方可读取结构化 `result`。 |
| 接入事件队列 | `DomainEventDecl`、`DomainEventBus`、`DomainEventPushOptions`、`DomainEventDeliveryArgs` | 在 `events.publishes` 声明允许发布的类型；订阅在 `events.subscriptionAction` 里声明一个无入参、`origins: ["plugin"]` 的查询 action（返回 `string[]` 或 `{ types: string[] }`），宿主每轮投递前调用一次。注册本域 `*.onEvent` 消费。要点名下发就在声明里写 `mode: "targeted"` + `targets`，push 时传 `options.targets`，此时不需要订阅。宿主分配 `eventId` 与 `deliveryId`，消费方用 `type` 分派、用 `deliveryMode` 分辨投递语义。 |
| 接入内置自动化 | `BuiltinAutomationDecl`、`DomainDef.automations` | 插件声明自己的定时/事件规则，宿主注册域时即建规则并调度：id 固定为 `auto:<domain>:<key>`，可重复注册（按 key 幂等）。规则只能调本域 action；`event` 触发要求域已声明 `subscriptionAction`（事件类型由每轮运行时集合判定，注册期不再校验静态白名单），声明消失时规则停用但不删运行记录。用户可启停、可按 `editableArgs` 改参数，不能改触发与 action。 |
| 接入会话角色 | `DomainRoleDef`、`DomainDef.roles` | 插件声明会话角色（`id`/`name`/`description`/`version`/`instructions`/`actions`）。宿主拼出 `<域 id>/<角色 id>`，用户选中后每轮注入 `instructions` 并按 `actions` 收窄可调用动作；`version` 变更会让已绑定旧版本的会话失效并要求重选。运行时行为、存储与排障见 [13 会话角色](13-会话角色.md)。 |
| 声明配置项 | `DomainConfigDecl`、`DomainConfigItemDecl`、`DomainDef.config`、`DomainSetupApi.config` | 插件只声明分组与配置项（控件、取值类型、范围、默认值），由宿主统一建表、渲染配置页与做变更通知。setup 里用 `api.config.values()` 读生效值、`api.config.onChange` 订阅本域变更；写入口只有宿主的 `wb.configCenter*` 动作。丢掉声明就自动退回「插件没有配置」。细节见 [08 第 7 节](08-数据配置与同步.md)。 |
| 持久化、导入与同步 | `DomainSyncDef`、`DomainSyncTable`、`DomainDataContext`、`DomainImportReport` | 域说明哪些表参与同步及其合并策略，通过导入导出钩子约定业务数据格式与处理结果。 |
| 注册网页能力 | `WbHostBridge`、`WbClientModule`、`WbSlotContribution`、`WbItemRef` | 视图与插槽贡献携带真正的组件，宿主将域与导航、语言和 API 绑定。条目引用使用带命名空间的 `kind`。端到端加载、导航与插槽归属见 [专题 16：WbHostBridge 与浏览器桥接](专题/16-WbHostBridge与浏览器桥接.md)。 |

## 从一个事件看类型与运行时的分工

以保险箱解锁触发收件为例，`DomainDef.events` 写明 `vault.unlocked` 的发布清单；邮件域声明 `subscriptionAction: "mail.eventSubscriptions"`，并在 `mail.eventSubscriptions` 里返回此刻需要的类型（可按配置实时变化）。宿主在每轮投递前调用它，只有结果包含该事件时才调用 `mail.onEvent`。队列送达时，`DomainEventDeliveryArgs` 包括 `eventId`、`deliveryId`、`type`、`source`、`payload`、`createdAt` 与 `deliveryMode`（`broadcast`/`targeted`）。定向类型不经过订阅集合，收件人由发布方在 `push` 时按白名单点名。具体载荷仍由事件双方约定，插件读到 `payload: unknown` 时需先判形状。[保险箱发布端](../../packages/addons/vault/lib/domain/actions.js) · [邮件注册端](../../packages/addons/mail/lib/index.js) · [队列实现](../../packages/shell/src/infra/event-queue.ts)

内置自动化规则的来源模型和事件声明同构：`DomainDef.automations` 是**授权清单**，注册阶段就校验，跨域 action 直接报错且不落库。**内置规则的定义只存在宿主进程内存里**（`packages/shell/src/infra/automation/registry.ts`），`automation_rule` 只存用户自建规则；用户对内置规则的启停与参数覆盖是本机偏好，写在 `automation_meta` 的 `builtin-overrides:<domain>`，不参与云同步。页面与能力目录按来源展示（`origin='plugin'` 带 `owner_domain` + `rule_key`），备份与导出只带覆盖（启用状态、改过的参数）。[内置规则实现](../../packages/shell/src/infra/automation/builtin.ts) · [示例声明](../../packages/addons/mail/lib/index.js)

编译能检查 TypeScript 调用者是否按 `subscribe(type)` 传参。仓库中还有直接执行的 JavaScript 插件，实际来源、域内注册的消费入口、允许监听的事件清单都由宿主在运行时检查。`origins` 声明的是动作支持的来源上界，`originsDefault` 指定默认开启的子集，当前机器上的有效集合由权限实现计算。[宿主组装 API](../../packages/shell/src/index.ts) · [来源权限](../../packages/shell/src/actions/origin-access.ts)

视图贡献从 `WbClientModule` 交给宿主之后，注册、渲染与导航的完整路径见
[专题 16 WbHostBridge 与浏览器桥接](专题/16-WbHostBridge与浏览器桥接.md)；本节的类型只回答
「能交什么」，那一篇回答「交上去之后发生什么」。

## 修改 SDK 时沿着调用链验证

```mermaid
flowchart LR
    T["修改公共类型与语义"] --> H["宿主实现新约定"]
    H --> P["迁移真实插件与测试探针"]
    P --> V["验证正常、拒绝与缺依赖分支"]
    V --> D["更新版本、minShell 和开发文档"]
```

SDK 0.8.0 移除了 `subscribe` 本身：订阅改由 `DomainDef.events.subscriptionAction` 指向的查询 action 回答（破坏性变更，无兼容期）。此前 SDK 0.5.0 曾移除 `subscribe` 的 action 参数。这个变更同时涉及宿主在本域寻找 `*.onEvent`、邮件和消息插件各自的分派函数，以及插件所需的最低宿主版本。审查类似改动时，至少跟踪一个实际发布者和一个实际订阅者。只看接口签名无法验证事件是否落到了正确的域。[事件机制](06-事件队列.md) · [邮件到消息的集成测试](../../scripts/test-mail-message-queue.mjs) · [Core 基础](02-Core与本地存储.md) · [架构入口](../ARCHITECTURE.md)
