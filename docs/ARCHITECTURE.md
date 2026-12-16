# 工作台架构指南

工作台开发有两个入口。了解一个功能归谁负责、有哪些协作方式、调用失败后由谁处理，从这份指南开始。需要执行具体的开发、测试与交付步骤，请看[仓库约定](../AGENTS.md)。本文对应宿主 0.48.2、SDK 0.17.0（版本以本段为准，由 `pnpm audit:docs` 维护）。

## 1. 四层与两道边界

下图把四层代码放进两个进程：左边是浏览器渲染层，右边是 DSH 宿主进程内的 Node 代码，最右侧是两台可选的云端。图里同时标出了**从哪里进入**（HTTP、hook、agent 工具、插件 API 四条入口）和**业务插件碰到宿主的四个接口**。

```mermaid
flowchart TD
    subgraph BROWSER["浏览器进程"]
        VIEW["业务插件视图<br/>client.src.cjs · registerAddon"]
        CMD["⌘K 全局搜索面板"]
    end
    subgraph HOST["DSH 宿主进程（Node）"]
        subgraph SHELL["dsh-workbench 宿主 · packages/shell"]
            API["HTTP /workbench/api"]
            HOOK["HTTP /workbench/hooks/域/名"]
            TOOL["Workbench 工具（agent 入口）"]
            FACE["插件门面<br/>registerDomain · action · call · events.push"]
            DISPATCH["action 分发器<br/>schema · 来源 · 审计"]
            QUEUE["事件队列<br/>host_event / host_event_delivery"]
            SEARCH["跨域搜索聚合<br/>单域 500ms 超时"]
        end
        VAULT["workbench-vault<br/>保险箱域"]
        ADDON["业务插件<br/>tasks / tags / sites / mail"]
        CORE["@wb/core<br/>开库 · 迁移 · 平台表"]
        SDK["@wb/sdk<br/>DomainDef 与契约类型"]
    end
    CLOUD["共享云端<br/>Java + Postgres"]
    CPRIV["私人云端<br/>Node + SQLite"]
    VIEW -->|"POST /domains/域/actions/动作"| API
    CMD -->|"search.query"| API
    API -->|"connection 门通过后"| DISPATCH
    TOOL -->|"origin=agent"| DISPATCH
    DISPATCH -->|"origin=ui / plugin / sync"| ADDON
    ADDON -->|"① ctx.workbench.registerDomain"| FACE
    ADDON -->|"② api.action 声明本域动作"| FACE
    ADDON -->|"③ api.call 调别域动作"| FACE
    ADDON -->|"④ api.events.push 发已声明事件"| FACE
    ADDON -.->|"外围：registerSearchProvider · registerHook · config · meta · emit"| FACE
    FACE --> DISPATCH
    FACE --> QUEUE
    FACE -.-> SEARCH
    HOOK -->|"不走 connection 门，鉴权由插件负责"| ADDON
    VAULT -->|"vault.lease 取明文"| ADDON
    SHELL -->|"SSE 只通知刷新"| VIEW
    QUEUE -->|"drain 时投递给订阅方"| ADDON
    SHELL -.->|"SyncEngine /v1/sync/*"| CLOUD
    SHELL -.->|"同一套协议"| CPRIV
    CORE -->|"openDb · tx · 迁移"| SHELL
    SDK -.->|"类型 + 运行期校验"| SHELL
    SDK -.->|"类型 + 运行期校验"| ADDON
```

**怎么读。** 实线是「调用并可能失败」，虚线是「类型约束」或「可替换的外部依赖」。浏览器与宿主之间、宿主与云端之间是 HTTP 边界；`/workbench/hooks` 是给外部系统（IM、webhook）用的另一条入口，它不经过 DSH 的 connection 门，宿主只把监听限制在回环地址，鉴权由业务插件自己在 handler 里做。跨过 `SHELL` 到 `VIEW` 的那条边是单向的：SSE 只通知「有东西变了」，页面要刷新数据得自己再走一次 `/workbench/api`。

**四个接口**是插件唯一能主动碰宿主的地方，其余能力都是它们的组合或外围补充：

| 接口 | 调用位置 | 宿主怎么处理 | 失败默认行为 |
| --- | --- | --- | --- |
| ① 声明域 | `ctx.workbench.registerDomain(def)` | 解析 `roles`、登记事件/配置/自动化声明并运行 `setup`；非法或重复 id 只记日志后忽略 | 非法声明可能抛错使插件启动失败；`setup` 失败记入该域状态，其它域不受影响；配置与自动化清单登记失败只记日志 |
| ② 注册动作 | `api.action(name, def)` | 同域同名覆盖，热重载友好；来源白名单取自声明 | 名字不合规时抛错，插件启动失败；不查跨域重名，分发按内置 → 元 action → 各域插入序取第一个命中 |
| ③ 调别域 | `api.call(action, args)` | 固定以 `plugin` 来源执行，不能用参数伪装别的来源 | 属主拒绝返回 `ACTION_ORIGIN_DENIED`，参数错返回校验错误 |
| ④ 发事件 | `api.events.push(type, payload)` | 只接受 `events.publishes` 里声明过的类型；同步落库后立即返回 | 未声明直接抛「事件未声明，不允许发布」；下游失败是投递层的事 |

外围接口（`registerSearchProvider`、`registerHook`、`config`、`meta`、`emit`、`caps.has`）不改变「谁负责执行」这件事：它们要么只读、要么只写本域状态，要么把一段代码挂到宿主已有的链路上。

| 边界 | 跨过去的东西 | 校验点 | 越界时 |
| --- | --- | --- | --- |
| 浏览器 → 宿主 | 业务 action 调用、SSE 订阅 | `/workbench/api` 的 connection 门 + action schema | 连接被拒或参数校验失败，页面拿到结构化错误 |
| 外部系统 → 插件 | HTTP 请求 | 只监听回环地址 + 插件自己的 token / HMAC | `404 no hook` 或 `403 hook is local-only` |
| 宿主 → 云端 | 同步协议 `/v1/sync/*` | 登录凭据、设备 id、协议版本 | 同步失败进死信或状态里的 `last_error`，业务表不动 |
| agent → 宿主 | `Workbench` 工具的一次 action | action schema + 来源是否含 `agent` | `ACTION_ORIGIN_DENIED`（该 action 的来源白名单不含 `agent`） |

源码入口：[宿主注册](../packages/shell/src/index.ts) · [SDK 契约](../packages/sdk/src/index.ts) · [HTTP 层](../packages/shell/src/infra/network.ts) · [云端子模块规范](AGENTS规范/06-仓库结构与cloud子模块.md)

## 2. 从要解决的问题选机制

六种协作方式各有代价。下图把「想要什么效果」连到「用哪个机制」，并在每条边上写明这个选择**失败时默认会发生什么**——排查协作问题时先看这条边。

```mermaid
flowchart TD
    Q{"另一个插件要怎么参与？"}
    Q -->|"要立刻拿到结果，失败要在当前这一步报出来"| A["调属主 action<br/>api.call 或 Workbench 工具"]
    Q -->|"业务已经发生，下游自己决定做不做"| E["发布已声明事件<br/>api.events.push"]
    Q -->|"在对方界面放一个按钮或分区"| S["贡献宿主白名单插槽<br/>registerAddon.slots"]
    Q -->|"提供一个整页视图"| V["声明 view 并注册客户端组件"]
    Q -->|"只提醒已打开的页面刷新"| B["宿主 emit 广播 + SSE"]
    Q -->|"参加全局搜索"| P["注册本域搜索提供者"]
    A -->|"属主拒绝或抛错"| AF["调用方拿到 ok:false 与错误码<br/>不重试、不落库"]
    E -->|"类型未声明或载荷不合法"| EF["发布时抛错，事件不入队<br/>入队后下游失败进重试与死信"]
    S -->|"插槽 id 不在宿主白名单"| SF["宿主不渲染也不报错<br/>只有 test:slots 能拦住"]
    V -->|"客户端模块没有注册同名 view"| VF["入口出现但点开是空壳<br/>问题在打包或 registerAddon"]
    B -->|"此刻没有打开的页面"| BF["没有接收方，也没有补偿<br/>要可靠投递就改用事件队列"]
    P -->|"提供者抛错或超过 500ms"| PF["该域进入 failed 与 partial:true<br/>其它域结果照常返回"]
```

**怎么读。** 上半段是「你想让谁参与」，下半段是「这条路的失败会以什么形式出现」。六条路的关键差别在于**有没有返回值**：`api.call` 与 Workbench 工具是同步语义，属主抛错就是调用方的错；事件、广播、搜索都是单向的，发布方拿不到下游结果，只能靠投递记录和 `partial` 这类状态字段事后核对。

代价落在谁身上，也决定了改动时该改哪里：

| 机制 | 谁承担耦合 | 代价 | 详见 |
| --- | --- | --- | --- |
| 调 action | 调用方依赖属主的 schema | 属主改参数就是破坏性变更，要同步调用方与测试 | [05](架构文档/05-Action机制.md)、[18](架构文档/18-插件间交互.md) |
| 发事件 | 双方只共享事件类型与载荷 | 最终一致，出问题要查订阅快照与投递记录 | [事件队列](架构文档/事件队列/README.md) |
| 贡献插槽 | 属主决定落点，贡献方只提供组件 | 插槽 id 打错不报错，界面只是永远不出现 | [07](架构文档/07-视图与跨插件界面.md) |
| 声明视图 | 插件自带页面与数据源 | 页面只能读本域 action，不能走宿主统一接口 | [07](架构文档/07-视图与跨插件界面.md)、[16](架构文档/16-WbHostBridge与浏览器桥接.md) |
| 广播 + SSE | 无人负责 | 只适合「让已打开的页面重取数据」 | [16](架构文档/16-WbHostBridge与浏览器桥接.md) |
| 搜索提供者 | 插件自己决定搜什么 | 宿主只聚合不读表，字段选窄了就搜不到 | [12](架构文档/12-跨域搜索.md) |

例如，在邮件详情加「建任务」，任务插件贡献按钮，用自己的权限写入任务——界面由谁扩展，写入就由谁负责。在保险箱解锁后补收邮件，保险箱只发布解锁事件，邮件插件收到后决定是否同步——业务结果由谁处理，就由谁订阅。这两条链路分别对应上表的「贡献插槽」与「发事件」。

## 3. 业务插件向 DSH 贡献会话角色

业务插件在后端的 `ctx.workbench.registerDomain(def)` 中提供可选的 `roles` 数组。已有插件可以省略该字段。下面是一项纯对话角色声明。

```js
roles: [{
  id: "reviewer",
  name: "文稿审阅者",
  description: "审阅用户提供的文稿并标出待核实的结论",
  version: "1",
  instructions: "领到文稿用 docs.read 取正文；先引用待核实的原句，再说明需要什么证据。",
  actions: [],   // 可选：只用于管理页展示与按动作名检索，不构成权限
}]
```

（字段语义、校验规则、注入时机与版本绑定的完整说明见
[13 会话角色](架构文档/13-会话角色.md)；本节只给接入示例。）

`id` 在本域内唯一，由小写字母开头，可以包含小写字母、数字、下划线和连字符。宿主根据注册来源拼出完整 ID：插件的角色是「域 id + `/` + `id`」（如任务插件的 `wb-addon-tasks/publisher`），宿主内置角色也按此拼（`wb-shell/data-migrator`），用户自建角色则是 `user:<uuid>`。`actions` 是可选的参考清单，只用于界面展示与按动作名检索，**不构成权限**：选了角色也能调任意动作，该做什么、涉及哪些动作写在 `instructions` 里。同域重名、空白规则或通配符仍会被注册校验拒绝。

用户可以不选择角色，此时宿主返回空的角色提示。选定角色后，宿主在组装模型请求时注入当前角色规则。兼容命令可用 `bindMessageRole(sessionId, messageId, roleId)` 将角色仅绑定到自己派发的消息，派发失败时调用返回的撤销函数。[SDK 定义与校验](../packages/sdk/src/roles.ts) · [契约测试](../packages/sdk/test/roles.test.mjs)

角色从声明到注入是一条单链，中间只有「用户选不选」这一个分支：

```mermaid
sequenceDiagram
    autonumber
    participant P as 插件（DomainDef.roles）
    participant H as 宿主角色目录
    participant U as 用户（管理页）
    participant S as 会话（组装模型请求）
    P->>H: registerDomain 时提交 roles 数组
    H->>H: 校验 id 格式与本域唯一，拒绝空白与通配符
    U->>H: 选择角色，或者不选
    H->>S: 记录本会话选中的角色
    S->>H: 组装请求时取当前角色
    alt 已选角色
        H->>S: 注入角色名与 instructions（不含 actions 清单）
    else 没有选择
        H->>S: 返回空的角色提示
    end
    U->>S: 兼容命令 bindMessageRole 只绑这一条消息
    S->>U: 返回撤销函数，派发失败时撤销
```

**怎么读。** 校验发生在注册那一刻，写错的 `id`（大写、空白、通配符、同域重名）会让整个域的注册失败，而不是静默跳过某个角色。`H` 保存的是**会话级选择**，同一个插件在两个会话里可以选不同角色。`actions` 清单只在角色目录里供界面展示与按动作名检索，既不进模型提示词，也不参与权限判定，所以它写多了不会放大能力，写少了也不会限制能力。

## 4. 五种身份与转换点

同一份功能在五处有五个名字。排查「按钮看得到但调用失败」，要能说清这一步用的是哪一层名字；下图给出五者各自的落点，以及转换发生在哪个符号上。

```mermaid
flowchart LR
    subgraph NAMES["五种名字"]
        PKG["npm 包名<br/>dsh-workbench-mail"]
        DOM["业务域 id<br/>wb-addon-mail"]
        ACT["action 名<br/>mail.messageList"]
        EVT["事件类型<br/>mail.messages-synced"]
        VID["视图 id<br/>messages"]
    end
    subgraph SPOTS["各自落在哪"]
        S1["安装清单 · package.json 依赖 · 客户端模块加载"]
        S2["DomainDef.id · registerAddon.id · search provider 的 domainId"]
        S3["宿主 action 表 · 来源白名单 · 审计记录"]
        S4["events.publishes 声明 · 订阅集合 · 投递表"]
        S5["registerAddon.views · 路由 addon:wb-addon-mail:messages"]
    end
    PKG -->|"包内 DomainDef.id 与 registerAddon.id 都写同一个域 id"| DOM
    DOM -->|"约定：动作前缀取短域名 mail."| ACT
    DOM -->|"约定：事件前缀取短域名 mail."| EVT
    DOM -->|"路由拼 addon:域 id:视图 id"| VID
    PKG -->|"用来装包与升级"| S1
    DOM -->|"用来登记后端域与浏览器模块"| S2
    ACT -->|"用来定位一次可调用动作"| S3
    EVT -->|"用来关联发布方与订阅方"| S4
    VID -->|"用来定位页面"| S5
```

**怎么读。** 中间那条 `DOM`（业务域 id）是枢纽：后端 `DomainDef.id`、浏览器 `registerAddon.id`、搜索提供者的 `domainId` 必须是同一个字符串，否则会出现「后端有数据、界面没卡片」或者「搜索里点进去打不开」这类只在运行时才暴露的错位。左边 `PKG` 是 npm 包名，和域 id 故意不相同（`dsh-workbench-mail` 对 `wb-addon-mail`），装包、升级、客户端模块加载都用包名；一旦写混，宿主会把它当成两个不同的插件。

`ACT` 与 `EVT` 的前缀是**约定**，不是强制校验：宿主只按完整名字匹配，事件发布时按 `publishes` 里声明的 `type` 全等比对，没声明就拒绝。约定用短域名（`mail.`、`vault.`）是为了让人读事件名时能猜到属主；内置自动化在识别「本域 action」时两种前缀都接受。

`VID` 只在浏览器侧有意义：视图 id 由插件自己起，跳转时和域 id 拼成 `addon:wb-addon-mail:messages`。插件角色与宿主内置角色的完整 id（如 `wb-addon-tasks/publisher`、`wb-shell/data-migrator`）是同一套拼接思路的第六种名字，由 `域 id/角色 id` 组成；用户自建角色则是 `user:<uuid>`。它们只用于角色目录。

| 身份 | 邮件插件中的例子 | 用途 | 写错时的表现 |
| --- | --- | --- | --- |
| npm 包名 | `dsh-workbench-mail` | 安装、依赖和客户端模块加载 | 装了但界面不出现，或升级装成另一个插件 |
| 业务域 id | `wb-addon-mail` | 后端域、浏览器视图注册与来源归属 | 后端有数据但首页没卡片，搜索点不进去 |
| Action 名 | `mail.onEvent` | 定位同域注册的可调用动作，再按来源检查权限 | `unknown action`，或调到了别域的同名动作 |
| 事件类型 | `vault.unlocked` | 把发布事实与订阅方关联，消费方按类型分派 | 发布方报「事件未声明」，订阅方永远收不到 |
| 视图 id | `messages` | 浏览器侧页面与跳转目标 | 跳转落到插件首页或空白视图 |

公开类型以 [SDK 契约](../packages/sdk/src/index.ts) 为准，运行行为可从[宿主注册入口](../packages/shell/src/index.ts)往下追。按插件查当前功能用运行时 `actions.help`，追溯早期设计取舍可读[设计记录](specs/README.md)。

## 5. 章节地图

二十篇专题按「你想知道什么」分成五组。下图标的是**问题到章节**，不是调用关系：

```mermaid
flowchart LR
    subgraph ASK["我想知道"]
        Q1["它怎么跑起来的"]
        Q2["我要改，从哪下手"]
        Q3["为什么没生效"]
        Q4["它凭什么安全"]
        Q5["怎么交付与演进"]
    end
    Q1 --> C1["01 总体架构<br/>02 Core 与本地存储<br/>03 SDK 与插件契约<br/>04 宿主与业务插件"]
    Q2 --> C2["05 Action 机制<br/>07 视图与跨插件界面<br/>08 数据、配置与同步<br/>14 自动化逻辑盘点"]
    Q3 --> C3["06 事件队列<br/>12 跨域搜索<br/>15 Action 分发器<br/>16 WbHostBridge 与浏览器桥接"]
    Q4 --> C4["09 权限、审计与安全<br/>13 会话角色<br/>18 插件间交互"]
    Q5 --> C5["10 构建、安装与发布<br/>11 文档分工与演进<br/>17 云端同步<br/>19 测试体系<br/>20 数据迁移与备份"]
```

**怎么读。** 同一篇可以出现在两个问题下，不要把它当成分类树：例如 08 既回答「数据写在哪」也回答「为什么同步没走」，所以同时进 Q2 和 Q3 的相邻位置。读的顺序建议是先 Q1 的一组建立模型，再按你手里的任务直接跳到 Q2/Q3 的具体篇；Q4 与 Q5 是可以独立查阅的横切面。

新增章节时从入口加一个能回答的具体问题，而不是加一条「更多内容」；章节末尾链接源码、验证用例和相邻章节，并检查相对路径能从当前文件打开（约定见 [11 文档分工与演进](架构文档/11-文档分工与演进.md)）。

## 6. 章节导航

| 你的问题 | 对应章节 |
| --- | --- |
| 浏览器、宿主进程、SQLite 和业务插件怎样连接？哪些目录是源码？ | [01 总体架构](架构文档/01-总体架构.md) |
| 开库、迁移、同步冲突与回滚如何工作？ | [02 Core 与本地存储](架构文档/02-Core与本地存储.md) |
| 插件和宿主分别声明、实现与校验哪些接口？ | [03 SDK 与插件契约](架构文档/03-SDK与插件契约.md) |
| 怎样注册一个域？哪些能力靠声明生效，哪些要在 `setup` 实现？卸载要收回什么？ | [04 宿主与业务插件](架构文档/04-宿主与业务插件.md) |
| 界面、agent 和插件怎样调用同一个业务动作？如何设计和验证参数契约？ | [05 Action 机制](架构文档/05-Action机制.md) |
| 插件怎样声明发布，又怎样在运行时回答「此刻订阅什么」？`onEvent` 怎样消费？广播与定向投递怎么选？失败与重复投递怎样处理？宿主何时广播「系统就绪」？ | [事件队列](架构文档/事件队列/README.md) |
| 怎样注册新视图？怎样把自己的按钮放进其他插件，并跳回来源页面？ | [07 视图与跨插件界面](架构文档/07-视图与跨插件界面.md) |
| 表、标签映射、配置、同步与备份分别由谁维护？ | [08 数据、配置与同步](架构文档/08-数据配置与同步.md) |
| 插件声明一张表之后，宿主「数据」页怎么读到它？白名单、掩码与属主优先的规则是什么？ | [08 数据、配置与同步](架构文档/08-数据配置与同步.md)（第 9 节） |
| 为什么某个 action 在界面能用、agent 却看不到？到哪里查失败记录？ | [09 权限、审计与安全](架构文档/09-权限审计与安全.md) |
| 为什么仓库代码已改，运行中的插件仍表现为旧版本？ | [10 构建、安装与发布](架构文档/10-构建安装与发布.md) |
| 修改一份跨插件契约时，哪些图、规范、能力清单与测试需要一起更新？ | [11 文档分工与演进](架构文档/11-文档分工与演进.md) |
| 子插件怎样接入跨域搜索？各域搜哪些字段，如何排查空结果？ | [12 跨域搜索](架构文档/12-跨域搜索.md) |
| 会话角色怎样声明、注入并影响模型行为？升级后旧会话为什么失效？ | [13 会话角色](架构文档/13-会话角色.md) |
| 哪些定时/阈值逻辑该搬进内置规则、哪些必须留在代码里？ | [14 自动化逻辑盘点](架构文档/14-自动化逻辑盘点.md) |
| 一次 action 调用从界面/agent 进来，到校验、权限、审计、返回都经过谁？ | [专题 15 Action 分发器](架构文档/15-Action分发器.md) |
| 浏览器里的插件视图是怎么被宿主接上、渲染并跳转的？ | [专题 16 WbHostBridge 与浏览器桥接](架构文档/16-WbHostBridge与浏览器桥接.md) |
| 云端推送与拉取的顺序、rev、冲突与死信怎样协作？ | [专题 17 云端同步](架构文档/云端同步/README.md)（12 个维度） |
| 两个插件怎样互相调用、投事件，或者干脆用能力探测降级？ | [专题 18 插件间交互](架构文档/18-插件间交互.md) |
| 测试分几层、`pnpm test` 到底跑了什么、新测试该放哪、断言怎么写才不随重构变红？ | [专题 19 测试体系](架构文档/19-测试体系.md) |
| 老库怎样补列、迁移失败怎么回滚上报、备份跨版本导入时列对不上怎么办？ | [专题 20 数据迁移与备份](架构文档/20-数据迁移与备份.md) |
