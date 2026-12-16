# 03 SDK · 宿主和插件之间的契约

`@wb/sdk` 给工作台后端和浏览器前端定义共同的接口。判读一个字段时，先找出谁提供它、谁读取它，再到对应实现核对生效条件。包的公共入口还导出来源常量 `ALL_ACTION_ORIGINS`。[SDK 源码](../../packages/sdk/src/index.ts) · [包清单](../../packages/sdk/package.json)

```mermaid
flowchart LR
    BP["业务插件 apply"] -->|"提交 DomainDef"| H["WorkbenchHost"]
    H -->|"向 setup 注入 DomainSetupApi"| BP
    BP -->|"注册 DomainActionDef"| H
    H -->|"execute 注入 DomainActionContext"| EX["业务处理函数"]
    FE["插件客户端"] -->|"提交 WbClientModule"| BR["WbHostBridge"]
    BR -->|"向插槽贡献组件传 props"| SL["WbSlotRenderProps"]
```

这张图只画接口流向，不画时机：`DomainDef` 必须在调用注册**之前**写完，`DomainSetupApi` 要等宿主登记完域才注入，`DomainActionDef` 与 `WbClientModule` 则分别是「域在就在」和「客户端重载才换」。三种错误的表现也完全不同——类型错在 `tsc` 就停，声明错在注册期返回空函数或抛错，`execute` 错只影响那一次调用。

## 一个 DomainDef 里混了四类字段

`DomainDef`（[index.ts](../../packages/sdk/src/index.ts)）有 21 个字段，语义密度最高。按「宿主拿它干什么」能分成四组，四组的生命周期与失败后果都不一样：

```mermaid
classDiagram
    class 身份与展示 {
        +string id
        +string title
        +string version
        +string category
        +DomainUpdateSource update
    }
    class 声明型 {
        +DomainTableDecl tables
        +DomainSharedTableDecl sharedTables
        +DomainSyncDef sync
        +DomainEventsInfo events
        +DomainAutomationsDecl automations
        +DomainConfigDecl config
        +DomainRoleDef roles
        +DomainCapability capability
    }
    class 行为型 {
        +Function setup
        +Function exportData
        +Function importData
        +string backupAfter
    }
    class 运行期记录 {
        +Map actions
        +Map hooks
        +string error
        +Function dispose
        +DomainSetupApi setupApi
    }
    身份与展示 *-- 声明型 : 登记时逐项落地
    声明型 *-- 行为型 : 声明约束实现
    行为型 ..> 运行期记录 : 执行后留下痕迹
    note for 身份与展示 "改它只影响展示、归属与升级提示，不动数据"
    note for 声明型 "注册期一次性翻译成别的结构，之后宿主不再回读"
    note for 行为型 "唯一的副作用来源，也只有它们会让 rec.error 有值"
```

**怎么读。** 分组依据是「宿主读它做什么」，不是字段类型。第一组只在 `publicInfo`（[packages/shell/src/index.ts](../../packages/shell/src/index.ts)）、首页卡片与导航里被读；`id` 另有三处约束：`DOMAIN_ID_RE`（`packages/shell/src/index.ts`）、`wb-addon-` 前缀检查、`assertDomainDef` 里的 `/^wb-addon-[a-z0-9][a-z0-9_-]*$/`（index.ts）——宿主注册时只跑前两条，第三条只有审计脚本跑。

第二组在 `registerDomain` 里被一次性登记或翻译：`tables`/`sharedTables` 变成 db 白名单与数据页，`events` 变成队列声明，`automations` 只登记 `manifestAction` 指针账本（形状是 `DomainAutomationsDecl`，规则数组在 `setup` 落定后才由 `pullManifest` 向该 action 拉取，不在 `DomainDef` 里直接出现），`config` 变成 configCenter 记录，`roles` 变成角色目录。翻译完宿主不再回读 `def` 的声明型字段，所以运行期改这些字段没有效果——活的只有 `setupApi` 注入的那几项。第三组是唯一能产生副作用的：`setup` 的返回值被当作 dispose，`exportData`/`importData` 的失败只影响一次导入导出，`backupAfter` 是备份钩子的时点声明。第四组不在 `DomainDef` 里，是宿主自己的记录 `RegisteredDomain`（[host-types.ts](../../packages/shell/src/types/host-types.ts)）；`error` 是 `enabled` 的唯一来源（`packages/shell/src/infra/domains/lifecycle.ts` 的 `publicInfo` 里 `enabled = rec.error === null`）。`capability` 归在声明型，但它描述的是行为：`records[].primaryAction` 必须指向真注册过的 action，否则能力清单只给告警、不报错（[capabilities.ts](../../packages/shell/src/actions/capabilities.ts)）。这就是「声明型字段约束行为型实现」的典型——图里 `声明型 *-- 行为型` 那条边的含义。

## 接入的四个阶段：每阶段各校验什么

同一个契约在四个阶段被检查四次，责任方、手段、失败后果都不同：

```mermaid
flowchart TD
    subgraph S1["一、编译期 · 调用方 tsc"]
        C2{"tsc 编译 DomainDef 字段名、必填、类型与 action 入参泛型"}
    end
    subgraph S2["二、注册期 · registerDomain"]
        R1["id 正则 + wb-addon- 前缀"] --> R2{"格式合法且未注册"}
        R2 -->|"否"| F2["返回空反注册函数：域静默不存在"]
        R2 -->|"是"| R3["去重、解析栏目、归一化 roles"]
        R3 --> R4{"roles 声明合法"}
        R4 -->|"否"| F3["parseDomainRoles 抛错，注册中断且域不登记"]
        R4 -->|"是"| R5["建记录、domains.set、登记事件与规则、造 setupApi、配置页与内置规则各自独立降级"]
        R5 --> R6{"还留着 events.subscriptions"}
        R6 -->|"是"| F4["抛错：域已进表，setup 永不执行"]
    end
    subgraph S3["三、运行期 · 迁移守卫 + runDomainSetup"]
        P1["BEGIN IMMEDIATE 只包本域"] --> P2["setup(api) 拿到全部运行时服务"]
        P2 --> P3{"同步抛错"}
        P3 -->|"是"| F5["回滚本域事务，rec.error 置位，enabled 变 false"]
        P3 -->|"否"| P4["提交事务，返回函数即 dispose"]
        P4 --> P5{"返回 Promise"}
        P5 -->|"是"| P6["事务只覆盖同步段，hostReady.setupStarted 推迟就绪窗口"]
        P5 -->|"否"| P7["立即就绪"]
    end
    subgraph S4["四、调用期 · 每次 invoke"]
        I1["来源上界 origins、本机覆盖、agent 先过 policy"] --> I2{"来源允许"}
        I2 -->|"否"| F6["ACTION_ORIGIN_DENIED，审计强制记录"]
        I2 -->|"是"| I3["按 DomainActionDef.input 校验参数"]
        I3 --> I4{"失败且 WB_ACTION_VALIDATE=enforce"}
        I4 -->|"是"| F7["INVALID_ARGS，调用方收到失败"]
        I4 -->|"否"| I5["只记 warn 进审计，继续执行 execute"]
        I5 --> I6["成功与失败都落 audit.record"]
    end
    C2 -->|"是"| S2
    S2 --> S3
    S3 --> S4
```

**怎么读。** 四个闸门的责任方不同：编译期是插件自己的 `tsc`——不通过就是构建失败，插件根本打不出包、宿主看不到它；纯 JavaScript 插件没有这一层（`packages/addons/mail/lib/index.js` 是直接运行的 ESM），编译层只能检查调用方是否按 `api.events.push(type, payload)` 的签名传参，实际来源、消费入口与监听清单全靠运行时检查；注册期是 `registerDomain`（`packages/shell/src/index.ts`）；运行期是迁移守卫加 `runDomainSetup`；调用期在 `packages/shell/src/actions/actions.ts` 的 `invokeAction` 里。

失败形态要分三种，读图时别混：**返回空函数**（域静默不存在，插件其余代码照常跑，最难发现）、**抛错**（注册中断；`events.subscriptions` 那条更糟——抛点在 `domains.set` 之后，域进了表但 setup 永不执行）、**写 `rec.error`**（域在但 `enabled=false`，首页卡片与能力清单都会带出错误）。第三种最容易被误判成「插件没装」。前三期每进程一次，只有调用期是每请求都跑。所以「依赖没装」「表还没建好」这类判断放在 `execute` 里成本最低也最准，放在模块顶层就升级成注册期抛错。另外参数校验默认**不拦**：`assertArgsValid` 只把 `INVALID_ARGS` 记进审计，`WB_ACTION_VALIDATE=enforce` 才硬失败——这条常被当成 bug 报。

### 按接入阶段查接口

| 阶段 | 接口 | 生效条件与结果 |
| --- | --- | --- |
| 装载业务域 | `WorkbenchHost.registerDomain(def)`、`DomainDef` | 插件给出稳定域 id、版本、视图等声明。宿主创建域记录，向 `setup` 提供运行时服务，并返回反注册函数。 |
| 实现业务动作 | `DomainSetupApi.action`、`DomainActionDef` | 插件定义 `input`、`execute`、`origins`。执行时由宿主填入 `DomainActionContext.origin`，调用方可读取结构化 `result`。 |
| 接入事件队列 | `DomainEventDecl`、`DomainEventBus`、`DomainEventPushOptions`、`DomainEventDeliveryArgs` | 在 `events.publishes` 声明允许发布的类型；订阅在 `events.subscriptionAction` 里声明一个无入参、`origins: ["plugin"]` 的查询 action（返回 `string[]` 或 `{ types: string[] }`），宿主每轮投递前调用一次。注册本域 `*.onEvent` 消费。要点名下发就在声明里写 `mode: "targeted"` + `targets`，push 时传 `options.targets`，此时不需要订阅。宿主分配 `eventId` 与 `deliveryId`，消费方用 `type` 分派、用 `deliveryMode` 分辨投递语义。 |
| 接入内置自动化 | `DomainAutomationsDecl`、`BuiltinAutomationDecl`、`DomainDef.automations` | `DomainDef.automations` 只声明 `{ manifestAction }` 指针（指向本域无参查询 action，须在 `setup` 里注册）；宿主在 `setup` 落定后（同步返回或异步 resolve）由 `pullManifest` 以 `plugin` 来源调用它，取 `{ rules: [...] }` 清单，再在宿主内存里建规则并调度：id 固定为 `auto:<domain>:<key>`，可重复注册（按 key 幂等）。拉取或校验失败只保留上一版并记日志；规则只能调本域 action，跨域在清单落地校验时被拒（不是注册阶段抛错）。`event` 触发要求域已声明 `subscriptionAction`（事件类型由每轮运行时集合判定），声明消失时规则停用但不删运行记录。用户可启停、可按 `editableArgs` 改参数，不能改触发与 action。数组形式或对象缺 `manifestAction` 在注册期抛错。 |
| 接入会话角色 | `DomainRoleDef`、`DomainDef.roles` | 插件声明会话角色（`id`/`name`/`description`/`version`/`instructions`/`actions`）。宿主拼出 `<域 id>/<角色 id>`，用户选中后每轮注入角色名与 `instructions`；`actions` 只是参考清单，不参与权限判定、不收窄可调用动作。`version` 变更会让已绑定旧版本的会话失效并要求重选。运行时行为、存储与排障见 [13 会话角色](13-会话角色.md)。 |
| 声明配置项 | `DomainConfigDecl`、`DomainConfigItemDecl`、`DomainDef.config`、`DomainSetupApi.config` | 插件只声明分组与配置项（控件、取值类型、范围、默认值），由宿主统一建表、渲染配置页与做变更通知。setup 里用 `api.config.values()` 读生效值、`api.config.onChange` 订阅本域变更；写入口只有宿主的 `wb.configCenter*` 动作。丢掉声明就自动退回「插件没有配置」。细节见 [08 第 7 节](08-数据配置与同步.md)。 |
| 持久化、导入与同步 | `DomainSyncDef`、`DomainSyncTable`、`DomainDataContext`、`DomainImportReport` | 域说明哪些表参与同步及其合并策略，通过导入导出钩子约定业务数据格式与处理结果。 |
| 注册网页能力 | `WbHostBridge`、`WbClientModule`、`WbSlotContribution`、`WbItemRef` | 视图与插槽贡献携带真正的组件，宿主将域与导航、语言和 API 绑定。条目引用使用带命名空间的 `kind`。端到端加载、导航与插槽归属见 [专题 16：WbHostBridge 与浏览器桥接](16-WbHostBridge与浏览器桥接.md)。 |

`origins` 声明的是动作支持的来源上界，`originsDefault` 指定默认开启的子集，当前机器上的有效集合由权限实现计算，读不到本机覆盖时 fail closed。[宿主组装 API](../../packages/shell/src/index.ts) · [来源权限](../../packages/shell/src/actions/origin-access.ts)

## 一条事件：类型在 SDK 里，投递在运行时

以保险箱解锁触发收件为例，一个事件类型从「SDK 里的形状」走到「某个域的 onEvent」，中间有三处校验、两次落库：

```mermaid
sequenceDiagram
    participant S as SDK 类型
    participant V as 发布方插件
    participant H as 宿主事件队列
    participant DB as SQLite
    participant M as 订阅方插件
    S->>V: DomainEventDecl 给 type、mode、targets 的形状
    V->>H: registerDomain(def) 带上 events.publishes
    H->>H: declare 记下 type 的发布方、模式、targets 白名单
    M->>H: registerDomain(def) 带上 events.subscriptionAction
    H->>H: 记下查询入口名字 declareSubscriptionQuery
    V->>H: api.events.push(type, payload)
    H->>H: 校验 type 正则、授权清单、payload 可序列化
    alt 未声明或越界
        H-->>V: 抛错，一行都不落库
    else 定向
        H->>H: 收件人必须落在发布方声明的 targets 内
        H->>DB: 写 host_event 与每个收件人的投递行
    else 广播
        H->>DB: 只写 host_event 一行
    end
    H->>M: 每轮投递前调用 subscriptionAction 问订阅集合
    M-->>H: string[] 或 types 对象，超过 1500ms 视为未就绪
    H->>DB: 命中才落投递行，广播在这一步展开
    H->>M: 调 domain.onEvent 投递 DomainEventDeliveryArgs
    alt 消费成功
        M-->>H: 返回，投递行标记完成
    else 消费抛错
        M-->>H: 抛错，退避重试，超限进死信
    end
```

**怎么读。** 类型层只给形状，不给校验：`DomainEventDecl`（index.ts）说 `type` 长什么样、是不是定向、`targets` 白名单；真正的正则在队列里（`packages/shell/src/infra/event-queue/types.ts` 的 `TYPE_RE`，最长 80 字符）。

三处校验拦的是三件不同的事：注册期把 `publishes` 记成**授权清单**（只记录，不验证能否发出去）；`push` 时校验「这个域有没有资格发这个类型」和 payload 能否 JSON 化；投递前才用订阅查询决定收件人。所以一个类型在 SDK 里有定义、在 `publishes` 里也声明了，仍可能零投递——发了，但没人订阅成功，或订阅查询超时被当作未就绪。定向投递绕开订阅集合：收件人来自 `options.targets`，必须在发布方声明的 `targets` 白名单内（`validateTargets`），广播事件带 `targets` 直接报错。两种模式落库也不同：广播在 `push` 时只落事件行、投递行在 drain 时展开，所以 `push` 的返回值 `deliveries` 对广播恒为 0（`packages/shell/src/infra/event-queue/publish.ts`）。而「未声明就发布」在 `push` 抛错，源码位置与错误文案在 `publish.ts` 的 `pushEvent`，别去 `registerDomain` 里找。队列送达时，`DomainEventDeliveryArgs` 包括 `eventId`、`deliveryId`、`type`、`source`、`payload`、`createdAt` 与 `deliveryMode`（`broadcast`/`targeted`）。具体载荷仍由事件双方约定，插件读到 `payload: unknown` 时需先判形状。[保险箱发布端](../../packages/addons/vault/lib/domain/actions.js) · [邮件注册端](../../packages/addons/mail/lib/index.js) · [队列实现](../../packages/shell/src/infra/event-queue.ts)

内置自动化规则不再随 `DomainDef` 直接给出规则数组：`DomainDef.automations` 只声明 `{ manifestAction }` 指针，宿主在 `setup` 落定后由 `pullManifest` 以 `plugin` 来源调用本域清单 action，取得 `{ rules: [...] }` 后在宿主进程内存里建规则并调度；清单拉取失败保留上一版并记日志。**内置规则的定义只存在宿主进程内存里**（`packages/shell/src/infra/automation/registry.ts`），`host_automation_rule` 只存用户自建规则；用户对内置规则的启停与参数覆盖是本机偏好，写在 `host_automation_meta` 的 `builtin-overrides:<domain>`，不参与云同步。跨域 action 在清单落地校验时被拒并零写入，不是注册阶段校验。页面与能力目录按来源展示（`origin='plugin'` 带 `owner_domain` + `rule_key`），备份与导出只带覆盖（启用状态、改过的参数）。[内置规则实现](../../packages/shell/src/infra/automation/builtin.ts) · [示例声明](../../packages/addons/mail/lib/index.js)

## 改 SDK 的波及面：五处必须一起动

```mermaid
flowchart LR
    T["一、类型 packages/sdk/src/index.ts"] --> G{"破坏性"}
    G -->|"是：升 minor 或 major 并抬插件 minShell，否：直接继续"| H["二、宿主实现 packages/shell/src"]
    H --> P["三、真实插件与测试探针"]
    P --> C["四、能力清单与 action schema"]
    C --> DOC["五、文档、CHANGELOG 五处版本"]
    DOC --> A["审计脚本与契约测试"]
    A -->|"发现漂移"| T
```

**怎么读。** 顺序不能倒：类型改了宿主不读新字段，就是「声明了没人读」；宿主读了插件不写，就是「能力清单指向空」。仓库里已经有这类漂移的实例——真实插件在 `capability` 里写了 `requires` 与 `fields`（`packages/addons/mail/lib/index.js`），而 `DomainCapability`（index.ts）**没有这两个字段**，读它们的只有宿主（[capabilities.ts](../../packages/shell/src/actions/capabilities.ts)）。所以第五步的契约测试必须同时覆盖正向（声明了要有人读）和反向（有人读了要声明）两种漂移。

破坏性变更的判据是「旧宿主跑不跑得动新插件」，不是签名好不好看。SDK 0.8.0 移除 `subscribe` 时没留兼容期，直接改成由 `events.subscriptionAction` 指向的查询 action 回答，同时抬 `minShell`、要求改真插件与集成测试。图里最后一条回边就是审计脚本：`scripts/audit/audit-domains.mjs` 用 TypeScript AST 比对表名、action 名与 `updated_at` 列，漂移了直接退出码 1。五处里最容易被漏的是第四处：agent 看不到源码，只能看到能力清单与 `input`。`input` 改了而清单没跟上，agent 会按旧参数调用，失败形态是 `INVALID_ARGS` 而不是类型错误，排查时容易怪到校验器头上。

## 声明与实现分离：同一能力的两半

```mermaid
flowchart TB
    subgraph DECL["DomainDef 里声明 · 注册期读一次"]
        D1["tables 与 sharedTables"]
        D2["config 分组与配置项"]
        D3["events.publishes 与 subscriptionAction"]
        D4["automations 清单指针"]
    end
    subgraph IMPL["setup(api) 里实现 · 运行期才可见"]
        I1["真建表、真迁移、真抬 updated_at"]
        I2["config.values 读值并响应 onChange"]
        I3["api.action 注册订阅查询与 onEvent"]
        I4["后台定时器与 api.events.push"]
    end
    D1 -->|"缺实现：数据页空表"| I1
    D2 -->|"缺实现：配置能改但没人读"| I2
    D3 -->|"缺实现：push 抛错或订阅永不命中"| I3
    D4 -->|"缺实现：到点报找不到 action"| I4
```

**怎么读。** 左边四项在 `registerDomain` 里被读，右边四项只在 `setup` 里发生（`capability` 是第五对，放进下面的表），宿主**不检查两边是否配对**——`assertDomainDef`（index.ts）只查 `id`/`title`/`version`/`tables`/`sharedTables`/`sync.tables`/`capability.records` 的**形状**，而且宿主注册时根本不调它，只有 `scripts/audit/audit-domains.mjs` 用。配对是约定，不是运行时保证。「缺实现」全部是运行期症状：push 抛错、action 找不到、页签空白，都有日志可查。「缺声明」则是静默降级，更难发现：表没写进 `tables` 就不进备份、不出数据页；配置没写 `config` 就显示「该插件没有配置」；反例是事件——没写 `publishes` 时 push **直接抛错**，这是唯一会立刻暴露的缺声明。所以改插件时从右往左读更安全：先看 `setup` 真做了什么，再回头核对左边有没有对应声明。

| 只有声明、没有实现 | 只有实现、没有声明 |
| --- | --- |
| 数据页空表、同步静默跳过（`missing_updated_at`） | 表不进备份、数据页看不到 |
| 页签空白（客户端没注册同名 view） | 插槽贡献永不显示（`missingHost` 只告警） |
| 能力清单指向不存在的 action | 能力清单退化成 description + action 列表 |
| 规则到点找不到 action | 内置规则不注册，只有用户自建规则 |

视图贡献交给宿主之后的注册、渲染与导航路径见 [专题 16 WbHostBridge 与浏览器桥接](16-WbHostBridge与浏览器桥接.md)，本节的类型只回答「能交什么」。[事件队列](事件队列/README.md) · [邮件到消息的集成测试](../../scripts/test/mail/test-mail-message-queue.mjs) · [Core 基础](02-Core与本地存储.md) · [架构入口](../ARCHITECTURE.md)
