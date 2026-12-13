# 事件队列

> **一句话结论**：`api.events.push` 只写一行 `host_event` 就返回；收件人由各域在 drain 时用
> `subscriptionAction` 回答的**运行时集合**决定（定向则由发布方在 push 时点名），失败从 250ms 起
> 翻倍重试到第 5 次进 `dead`，全程只在本机、不进备份也不进云同步。

本文只讲**一条事件从 push 到终结**在源码里的真实路径：谁写哪张表、订阅集合什么时候问、重试与
死信怎么落、宿主自己发哪两条事件、队列页的数字从哪来。插件侧声明与消费入口怎么写见
[04 订阅与消费](04-订阅与消费入口.md) 与 [09 接入与迁移](09-接入与迁移.md)；要不要用事件、用哪种
通道见 [10 设计边界](10-设计边界与路径选择.md)。

实现见 [`event-queue.ts`](../../../packages/shell/src/infra/event-queue.ts)（门面）与同目录 `event-queue/` 下的
[`publish.ts`](../../../packages/shell/src/infra/event-queue/publish.ts)、
[`consume.ts`](../../../packages/shell/src/infra/event-queue/consume.ts)、
[`subscriptions.ts`](../../../packages/shell/src/infra/event-queue/subscriptions.ts)、
[`describe.ts`](../../../packages/shell/src/infra/event-queue/describe.ts)、
[`types.ts`](../../../packages/shell/src/infra/event-queue/types.ts)。

本目录讲**队列自洽的那条链路**，按下面十一个维度拆开：

## 维度地图

| 维度       | 文档                                              | 覆盖内容                                                                     | 何时读                       |
| ---------- | ------------------------------------------------- | ---------------------------------------------------------------------------- | ---------------------------- |
| 数据模型   | [01 数据模型](01-数据模型.md)                   | 三张表的列与索引、逻辑外键、为什么没有唯一约束、为什么不进备份               | 查库、改表、解释「为什么没补上」 |
| 发布与声明 | [02 发布与声明](02-发布与声明.md)               | `publishes` 授权、push 的五步校验与错误文案、`mode`/`targets`、返回值语义    | 新增一种事件、push 被拒      |
| 广播与定向 | [03 广播与定向](03-广播与定向.md)               | 两种投递语义、收件人在哪一刻算出来、白名单与跳过、怎么选                     | 决定用哪种模式               |
| 订阅与消费 | [04 订阅与消费](04-订阅与消费入口.md)           | `subscriptionAction` 契约、每轮只问一次、降级、`onEvent` 唯一入口、`"*"`     | 改订阅集合、写消费入口       |
| 分发与轮次 | [05 分发与轮次](05-分发与轮次.md)               | `drain` 顺序、单飞与 `again`、退出条件、`start`/sweep/`prune`                | 调调度、排查「不投递」       |
| 状态机与重试 | [06 状态机与重试](06-状态机与重试.md)         | 事件三态与投递五态、`finalizeEvent`、退避、死信、`recoverStale`、重投        | 读 `status`、点重投          |
| 宿主事件   | [07 宿主事件与就绪](07-宿主事件与就绪.md)       | `host.ready` 两个窗口、`host.config-changed`、宿主清单与动态收件人           | 宿主启动、配置变更           |
| 运行视图   | [08 运行视图与对账](08-运行视图与对账.md)       | 八个 `wb.event*` action、`describe` 口径、四个页签、窄档差异                 | 改队列页、对账               |
| 接入与迁移 | [09 接入与迁移](09-接入与迁移.md)               | 接入一条事件的完整步骤、定向替代、静态订阅迁移、测试                         | 新插件接事件、迁移旧插件     |
| 设计边界   | [10 设计边界与路径选择](10-设计边界与路径选择.md) | 三通道判据、`api.emit` 与自动化的真实关系、明确不做什么                      | 选通信方式、评审设计         |
| 排障与验证 | [11 排障与验证](11-排障与验证.md)               | 现象→证据对照表、命令清单、各测试覆盖什么                                    | 出问题、改完自测             |

---

## 核心模型

一条事件只有两个动作：**写库**与**问订阅**。中间的展开、投递、重试都在后台 drain 里，推送方永远
不等下游：

```mermaid
flowchart LR
    subgraph PUSH["push（同步）"]
        A["api.events.push(type, payload)"] --> B["校验类型/声明/targets/payload"]
        B -->|"广播"| C["host_event：status=queued，deliveries=0"]
        B -->|"定向"| D["targetedSubs 解析收件人"]
        D --> E["host_event + 每个收件人一行 delivery"]
    end
    subgraph DRAIN["drain（后台，单飞）"]
        C --> F["recoverStale：失联 running 退回 pending"]
        E --> F
        F --> G{"有排队广播或到期广播投递"}
        G -->|"是"| H["每域问一次 subscriptionAction"]
        G -->|"否"| I["跳过查询：只有定向投递"]
        H --> J["展开 queued 广播：收件人=本轮集合"]
        I --> K["取到期 pending 投递"]
        J --> K
        K --> L["deliverOne：先加 attempts 再 invoke onEvent"]
        L -->|"成功"| M["done"]
        L -->|"失败未到 5 次"| N["pending，250×2^(n-1) 退避"]
        L -->|"失败到 5 次"| O["dead"]
        M --> Q["finalizeEvent 反推事件状态"]
        N --> Q
        O --> Q
    end
```

怎么读：左半边全是同步短事务（`BEGIN IMMEDIATE`），右半边除 `invoke` 与订阅查询外也全是同步写；
`push` 返回的 `deliveries` 对广播**恒为 0**，它只表示「这次点到了几个收件人」，不代表有人处理成功。

| 性质       | 事实                                                                                          |
| ---------- | --------------------------------------------------------------------------------------------- |
| 投递次数   | **至少一次**，不保证恰好一次：`done` 落库前崩溃、或消费方超时后才完成，都会重投                 |
| 收件人     | 广播：drain 展开那一刻各域的查询结果；定向：push 那一刻的白名单点名（并过滤未安装/无入口）      |
| 顺序       | 只保证「同一批按 `next_at`、`rowid` 取」，**不保证跨事件串行**，需要顺序就编进一条事件里          |
| 状态       | 事件 `queued`/`done`/`dead` 三态；投递 `pending`/`running`/`done`/`dead`/`skipped` 五态          |
| 生命周期   | 队列表是平台表（`persistence: "ephemeral"`）：不进备份、不进云同步；终态按 7 天保留后被 `prune` 清 |
| 授权       | 发布侧 `publishes` 是白名单；订阅侧 `subscriptionAction` 是唯一入口；定向白名单即全部授权         |

## 相关文件

| 职责                       | 位置                                                                                              |
| -------------------------- | ------------------------------------------------------------------------------------------------- |
| 队列门面（对外 API）       | [`packages/shell/src/infra/event-queue.ts`](../../../packages/shell/src/infra/event-queue.ts)       |
| push 校验与落库            | [`packages/shell/src/infra/event-queue/publish.ts`](../../../packages/shell/src/infra/event-queue/publish.ts) |
| drain、投递、重试、清理    | [`packages/shell/src/infra/event-queue/consume.ts`](../../../packages/shell/src/infra/event-queue/consume.ts) |
| 订阅查询与定向解析         | [`packages/shell/src/infra/event-queue/subscriptions.ts`](../../../packages/shell/src/infra/event-queue/subscriptions.ts) |
| 授权清单对账               | [`packages/shell/src/infra/event-queue/describe.ts`](../../../packages/shell/src/infra/event-queue/describe.ts) |
| 常量与队列状态             | [`packages/shell/src/infra/event-queue/types.ts`](../../../packages/shell/src/infra/event-queue/types.ts) |
| 三张表 DDL                 | [`packages/core/src/schema.ts`](../../../packages/core/src/schema.ts)                               |
| 队列页 action              | [`packages/shell/src/actions/host/host-events.ts`](../../../packages/shell/src/actions/host/host-events.ts) |
| 队列页视图                 | [`packages/shell/client/pages/queue/`](../../../packages/shell/client/pages/queue/event-queue-page.cjs) |
| 宿主就绪广播               | [`packages/shell/src/infra/host-ready.ts`](../../../packages/shell/src/infra/host-ready.ts)         |
| 宿主事件声明               | [`packages/shell/src/infra/host-events-decl.ts`](../../../packages/shell/src/infra/host-events-decl.ts) |
| 邮件→消息真实链路          | [`packages/addons/mail/lib/domain/auto-sync.js`](../../../packages/addons/mail/lib/domain/auto-sync.js) |
| 事件链路测试               | [`scripts/test/queue/test-event-queue.mjs`](../../../scripts/test/queue/test-event-queue.mjs)       |
