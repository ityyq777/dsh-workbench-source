# 会话角色

> **一句话结论**：角色是插件（或用户、宿主内置）声明的一套 **规则文本**；会话只在本机存
> `role_id + role_version`，每轮 `agent/inbox/claimed` 时按当前注册目录做一次快照，把
> `instructions` 注入系统提示词的 `workbench:session-role` 段。`actions` 只是检索/展示用的
> 参考清单，**不再参与动作准入**；真正会拦调用的只剩「角色版本已失效」与「计划模式只读」两条。

本目录讲**一条角色从声明到进入模型上下文**的真实路径：谁声明、存在哪张表、何时定值、怎么注入、
为什么升级后旧会话会失效、界面与 HTTP 从哪里读写。它不是插件开发教程的替代，接入写法见
[08 插件接入与样例](08-插件接入与样例.md)。

实现主要在 [`packages/shell/src/session/`](../../../packages/shell/src/session/)：
[`catalog.ts`](../../../packages/shell/src/session/catalog.ts)（目录与用户角色）、
[`roles.ts`](../../../packages/shell/src/session/roles.ts)（会话绑定、快照、注入文本）、
[`tool-policy.ts`](../../../packages/shell/src/session/tool-policy.ts)（工具调用准入）、
[`host-roles.ts`](../../../packages/shell/src/session/host-roles.ts)（宿主内置角色声明）、
[`host-services.ts`](../../../packages/shell/src/session/host-services.ts)（系统提示词段注册）；
同步与备份在 [`packages/shell/src/infra/roles/sync.ts`](../../../packages/shell/src/infra/roles/sync.ts)；
宿主 action 在 [`packages/shell/src/actions/host/host-roles.ts`](../../../packages/shell/src/actions/host/host-roles.ts)；
SDK 校验在 [`packages/sdk/src/roles.ts`](../../../packages/sdk/src/roles.ts)。

本目录按九个维度拆开：

## 维度地图

| 维度 | 文档 | 覆盖内容 | 何时读 |
| --- | --- | --- | --- |
| 数据模型与存储 | [01 数据模型与存储](01-数据模型与存储.md) | `session_role`/`session_message_role`/`user_role`/`user_role_sync` 四张表、本机与同步边界、备份回执 | 查库、加列、解释「为什么换设备要重选」 |
| 声明与注册 | [02 角色声明与注册](02-角色声明与注册.md) | `DomainRoleDef` 字段、`parseDomainRoles` 校验、宿主内置角色、目录来源与只读规则 | 插件加角色、改校验 |
| 目录与用户角色 | [03 角色目录与用户角色](03-角色目录与用户角色.md) | `list`/`resolve` 顺序、`mutate` 四种操作、版本 UUID、`roles.*` action 的来源与审计 | 改管理接口、排查 `roles.*` 被拒 |
| 每轮快照与注入 | [04 每轮快照与注入](04-每轮快照与注入.md) | `claim`/`discard`、`capture`、`snapshot` 兜底、`available`、`prompt` 文本、systemPrompt section | 改提示词注入、查「角色没生效」 |
| 动作准入与计划模式 | [05 动作准入与计划模式](05-动作准入与计划模式.md) | `createToolPolicy`、同轮快照、两条硬拦截、历史 `ACTION_ROLE_DENIED`、只读名单 | 改工具调用闸门、解释错误码 |
| 单次角色与宿主端口 | [06 单次角色与宿主端口](06-单次角色与宿主端口.md) | `bindMessageRole`、消息级绑定生命周期、SDK 端口、为什么当前没有内置调用方 | 写业务命令、评审「单次角色」能力 |
| 界面与入口 | [07 界面与入口](07-界面与入口.md) | 会话选择器插槽、角色管理页、`roles.*` action、HTTP `/role-catalog` `/session-role`、变更广播 | 改角色 UI、查接口 |
---

## 核心模型

角色链路只有三步：**声明进目录 → 会话记选择 → 每轮取快照并注入**。模型能调什么动作不归角色管。

```mermaid
flowchart LR
    subgraph DECL["声明（注册期）"]
        A["DomainDef.roles / HOST_ROLES"] --> B["parseDomainRoles 校验"]
        U["user_role（用户自建）"] --> C["createRoleCatalog.list()"]
        B --> C
    end
    C -->|"resolve(id)"| D["完整定义 + version"]
    S["session_role 本机一行"] --> E["claim(agent, message, turn)"]
    M["session_message_role 本机一行"] --> E
    E --> F["Snapshot：sid/turn/messageId/once/role"]
    F --> G["prompt(agent) → systemPrompt section workbench:session-role"]
    F --> H["createToolPolicy.check(name)"]
    D --> F
    H -->|"版本不在 / 不一致"| X1["ACTION_ROLE_STALE"]
    H -->|"角色 + 计划模式 + 非只读"| X2["ACTION_PLAN_READ_ONLY"]
    H -->|"其余"| OK["放行；角色 actions 不参与判定"]
```

1. **声明是值，绑定是副本。** 目录里的角色定义随插件代码/用户表实时解析；会话表里只有 id 与
   选取时的版本号，从不把 `instructions` 复制进会话（[01](01-数据模型与存储.md)、[02](02-角色声明与注册.md)）。
2. **每轮一次快照。** `agent/inbox/claimed` 触发 `claim`；同一 agent 同一 turn 不重复取，换轮或
   补上单次消息角色时重新取。`prompt` 时若还没有快照，用 `capture(agent, 0, "")` 现取一次兜底
   （不写回 WeakMap）（[04](04-每轮快照与注入.md)）。
3. **版本变化即失效。** 快照里的 `version` 与当前 `resolve(roleId).version` 不相等时
   `available(snapshot)` 为假：提示词改成「请用户重新选择」，工具调用报 `ACTION_ROLE_STALE`；
   用户角色每次 `update` 生成新 UUID，插件角色由作者改 `version` 字段触发（[04](04-每轮快照与注入.md)、
   [08](08-插件接入与样例.md)）。
4. **角色不决定权限。** `actions` 仅供管理页展示与按动作名搜索；准入只看失效与计划模式
   （[05](05-动作准入与计划模式.md)）。
