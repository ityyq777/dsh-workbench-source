# 云端同步（协议 v3）

> **一句话结论**：一轮同步只做一件事——把每张表在云端的**当前状态**和本地的**当前状态**按 `updated_at` 对一遍，谁新谁赢、双向补齐。同步不依赖上一轮留下的任何进度，所以任何一轮都可以安全重来；云端被清空、换了实例、某行是历史脏数据，都只会表现为「这一轮差异很大」，不会留下「以为同步过了」的静默缺口。

本文只讲**协议 v3（当前状态对比）**和宿主引擎如何按同步策略执行。宿主引擎见 [`packages/shell/src/sync/sync.ts`](../../../packages/shell/src/sync/sync.ts)，策略注册表与内置策略见 [`packages/shell/src/sync/sync-strategies.ts`](../../../packages/shell/src/sync/sync-strategies.ts)，私有云端实现见 [`cloud-private/src/sync.js`](../../../cloud-private/src/sync.js)，公共云端实现见 [`cloud/src/main/java/com/dsh/workbench/cloud/service/SyncService.java`](../../../cloud/src/main/java/com/dsh/workbench/cloud/service/SyncService.java)。

数据模型与域声明规则见 [08-数据配置与同步](../08-数据配置与同步.md)；本目录讲**一轮同步在代码里怎么跑、协议长什么样、凭什么判定谁赢、失败留在哪里**，按下面十二个维度拆开：

## 维度地图

| 维度 | 文档 | 覆盖内容 | 何时读 |
| --- | --- | --- | --- |
| 数据模型 | [`01-数据模型.md`](01-数据模型.md) | 本地业务表的四条不变量、云端 `row_states`、会话与设备、本地留档与水位 | 想知道「同步层到底存了什么」时 |
| 表声明与策略 | [`02-表声明与同步策略.md`](02-表声明与同步策略.md) | `sync.tables` 声明格式与校验、策略注册表、`requires` | 给业务域加同步表、写第三种策略时 |
| 协议 | [`03-协议六端点.md`](03-协议六端点.md) | 六个端点的请求/响应、push 逐条裁定、常量与上限、错误码 | 改云端实现或传输层时 |
| 触发与状态 | [`04-触发与状态机.md`](04-触发与状态机.md) | 五个触发点、`syncBusy`、跳过原因、状态机、`/sync/status` 字段 | 排查「为什么没同步」时 |
| 一轮时序 | [`05-一轮同步时序.md`](05-一轮同步时序.md) | `run()` 的完整时序、失败归属、`SyncReport` 与 `SyncProgress` | 改引擎主循环、加进度 UI 时 |
| 行级策略 | [`06-行级策略row.md`](06-行级策略row.md) | 判定表、拉取与推送路径、`applyIncoming` 落库管线、同刻语义、计数口径 | 改行级对账或落库时 |
| 摘要分页 | [`07-摘要分页.md`](07-摘要分页.md) | 键集分页、`limit` 夹取、`next` 游标 | 表行数变大、摘要变慢时 |
| 整表策略 | [`08-整表策略whole.md`](08-整表策略whole.md) | `whole` 的合并与整表覆盖、与行级策略相反的失败口径 | 改树表、站点表的合并规则时 |
| 冲突与死信 | [`09-冲突与死信.md`](09-冲突与死信.md) | 四种冲突 kind、人工处置三个动作、死信表、迁移数据不变量 | 面板出现冲突、坏行不落库时 |
| 时钟、会话与锁 | [`10-时钟会话与锁.md`](10-时钟会话与锁.md) | 服务端时钟校准、单调时钟、会话 TTL、并发锁 | 排查时间戳诡异、会话过期时 |
| 成本与边界 | [`11-成本幂等与设计边界.md`](11-成本幂等与设计边界.md) | 每轮成本、四层幂等、v3 明确不解决的问题 | 评估同步撑不撑得住时 |
| 故障排查 | [`12-故障排查.md`](12-故障排查.md) | 分岔图、现象对照表、本地排查 SQL | 线上同步出问题时先读这篇 |

---

## 核心模型：一轮同步就是一次对账

v3 只保存**一份事实**：每行业务数据的当前 `payload`，加上它的 `updated_at` 与墓碑标记 `deleted_at`。云端为每个 `(table_name, row_id)` 保存这一行的当前副本；宿主本地就是业务表本身。除此之外，同步层不维护「推到哪了」「拉到哪了」「表是第几版」这类进度状态。

因此每轮同步只回答三个问题：

1. **这一行两边都有吗？** 只有一侧有，就把缺失的一侧补上。
2. **两边都有时，谁的 `updated_at` 更大？** 大的赢，小的被覆盖。
3. **时间戳相同时，墓碑状态一致吗？** 一致就视为同一版本跳过；不一致就以云端为准，并留一条冲突记录。

业务字段的内容差异不参与「谁赢」的判定——摘要是刻意不包含业务字段的，时间戳才是唯一裁决依据。摘要把内容层面的工作推到了需要时才做：只有要拉整行落库、或要推整行上云时，业务字段才出网；落库层在时间戳相等时会额外比一次内容，仅用于留下 `pull-equal` 证据（见 [`06-行级策略row.md`](06-行级策略row.md)）。

```mermaid
flowchart LR
    L["本地业务表<br/>id / updated_at / deleted_at / 业务列"] --> C{"每轮按 updated_at 对账<br/>只看 id、时间戳、墓碑"}
    R["云端 row_states<br/>row_id / payload / updated_at / deleted"] --> C
    C -->|"本地较新或云端缺失"| P["push：本地整行推上去"]
    C -->|"云端较新或本地缺失"| Q["rows：按 id 拉完整行"]
    C -->|"同刻且墓碑一致"| S["跳过，不产生任何请求体"]
    P --> R
    Q --> L
```

换一个视角看同一件事：一轮同步里每个端点各接收什么、回什么，谁带业务列、谁只带三元组。

```mermaid
flowchart LR
    subgraph shake["握手：整轮各一次"]
        OP["open(protocol=3, device_id)<br/>回 session_id / server_time / expires_at"]
        CL["close(session_id, success)<br/>删会话；success=true 才写 devices.last_sync_at"]
    end
    subgraph pertable["表级：每张表各跑一次"]
        SU["summary(table, after, limit)<br/>只回 id / deleted / updated_at"]
        RW["rows(table, ids)<br/>回整行 payload；云端没有的 id 直接省略"]
        PU["push(changes)<br/>回 results[status]，stale 带 current；<br/>私有云 equal 也带当前行"]
        FL["full(table, rows)<br/>回 count；事务内先删后插"]
    end
    OP -->|"其余五个端点都带 session_id"| SU
    SU -->|"本地较新或云端缺失"| PU
    SU -->|"云端较新或本地缺失"| RW
    SU -->|"whole 策略：先取全表现有 id"| RW
    RW -->|"whole 策略：合并后整表回写"| FL
    PU -->|"stale 带回云端当前行"| RW
    PU -->|"invalid 只带回 error 文案"| DL["写 sync_dead_letter"]
    SU -->|"全部表跑完（成功失败都调）"| CL
```

怎么读这张图：上半部分是一轮只做一次的握手，`open` 是六个端点里**唯一不需要 `session_id`** 的，也是 `SyncClock.calibrate` 唯一取材的地方。其余端点虽然也回 `server_time`，但引擎不再重新校准——时钟一轮只对一次，避免同一轮内多份偏移互相打架。下半部分是表级循环，`row` 策略走 `summary → push` 和/或 `summary → rows`，`whole` 策略走 `summary → rows → full`；没有差异的表只停在 `summary`。

竖着看「谁带业务列」：`rows` 的响应、`push` 的**请求**（`changes[].payload`）和 `full` 的请求携带整行
payload；`summary` 只回三元组，`push` 的响应只回状态与云端当前行（`stale` 带整行，私有云 `equal`
也带当前行，公共云 `equal` 不带）。所以一轮的流量结构是「摘要随行数线性 + 真正差异行的整行」，
`whole` 表则每轮都把全表行取回、再通过 `full` 整表传一遍——这也是
[`11-成本幂等与设计边界.md`](11-成本幂等与设计边界.md) 里成本表的来源。

失败归属也按端点分：`open` 失败整轮退出（`run()` 的 catch 只写 `report.error`）；`summary` / `rows` 失败让**整张表**失败；`push` 单条 `invalid` 只进死信、同批其它条继续；`close` 失败静默吞掉（catch 为空，不写日志），不影响 `SyncReport`（`packages/shell/src/sync/sync.ts` 的 `run()`）。

这套模型带来三条性质，也是它值得以「每轮多读一遍摘要」为代价的原因：

| 性质 | 具体表现 |
| --- | --- |
| **自愈** | 云端被清空或换实例后，云端摘要变成空集，本地下一次对账自然把所有行判成「云端缺失」，全量重推；不需要任何「同步进度代次」或重置信号（切换云端目标时 `resetCloudSync` 清掉会话、时钟等运行时状态是另一回事，见 [`04-触发与状态机.md`](04-触发与状态机.md)） |
| **可重来** | 任何一张表、任何一行失败都不会写「已完成」标记；下一轮从当前状态重新算，失败点不会成为永久缺口 |
| **幂等** | 同一行重复推送，云端按 `updated_at` 返回 `equal`；同一行重复拉取，落库层用时间戳与内容比对挡住旧副本；`full` 重复覆盖结果相同 |

代价也必须说清楚：**每轮都要读全表摘要**，请求量随行数线性增长，而不是随改动量增长；`whole` 策略的表（任务树、站点树）则是整表读、整表合并、整表覆盖。这个代价在「单机数据量几万行、整表策略的表几百到几千节点」的规模内是可接受的，换来的是一套没有隐藏状态、可以随时重跑的同步链路。

## 相关文件

| 关注点 | 文件 |
| --- | --- |
| 一轮同步、策略分派、行级对账、整表覆盖、冲突水位 | [`packages/shell/src/sync/sync.ts`](../../../packages/shell/src/sync/sync.ts) |
| 策略注册表、内置 `row` / `whole` 两套算法 | [`packages/shell/src/sync/sync-strategies.ts`](../../../packages/shell/src/sync/sync-strategies.ts) |
| 报告与进度的字段定义 | [`packages/shell/src/sync/sync-progress.ts`](../../../packages/shell/src/sync/sync-progress.ts) |
| 增删改统计与整表行差异 | [`packages/shell/src/sync/sync-delta.ts`](../../../packages/shell/src/sync/sync-delta.ts) |
| 协议类型（六个端点） | [`packages/shell/src/sync/sync-types.ts`](../../../packages/shell/src/sync/sync-types.ts) |
| 远端行落库（补列、丢未知列、唯一键收敛） | [`packages/shell/src/sync/sync-incoming.ts`](../../../packages/shell/src/sync/sync-incoming.ts) |
| 冲突查询、清理与人工处置 | [`packages/shell/src/sync/sync-conflicts.ts`](../../../packages/shell/src/sync/sync-conflicts.ts) |
| 落库值归一化 | [`packages/shell/src/sync/sync-values.ts`](../../../packages/shell/src/sync/sync-values.ts) |
| 跳过原因与一次性告警文案 | [`packages/shell/src/sync/sync-skip.ts`](../../../packages/shell/src/sync/sync-skip.ts) |
| 传输层、路由与错误映射 | [`packages/shell/src/infra/network/sync-core.ts`](../../../packages/shell/src/infra/network/sync-core.ts)、[`packages/shell/src/infra/network/cloud-client.ts`](../../../packages/shell/src/infra/network/cloud-client.ts)（`packages/shell/src/infra/network.ts` 只是再导出兼容壳） |
| 同步开关、间隔与下一次触发时间 | [`packages/shell/src/infra/sync/schedule.ts`](../../../packages/shell/src/infra/sync/schedule.ts) |
| 冲突/死信表结构 | [`packages/core/src/schema.ts`](../../../packages/core/src/schema.ts)、[`packages/core/src/repo.ts`](../../../packages/core/src/repo.ts) |
| 持久/临时表归一与同步闸门 | [`packages/shell/src/infra/data/persistence.ts`](../../../packages/shell/src/infra/data/persistence.ts) |
| 私有云端六个端点 | [`cloud-private/src/sync.js`](../../../cloud-private/src/sync.js) |
| 公共云端六个端点与迁移 | [`cloud/src/main/java/com/dsh/workbench/cloud/service/SyncService.java`](../../../cloud/src/main/java/com/dsh/workbench/cloud/service/SyncService.java)、`cloud/src/main/resources/db/migration/V2__compare_model.sql` |
| 域声明规则 | [08-数据配置与同步](../08-数据配置与同步.md) |
| 回归脚本 | `scripts/test/sync/`（12 个脚本：compare、cloud-reset、partial-row、row-failure、progress-ui、strategies、schedule、schedule-host、conflict-list、empty-list、child-tables、roles-danmaku）；另有 `scripts/test/ui/test-table-persistence.mjs` 与私有云 `cloud-private/test/sync.test.mjs` |
| 本地假云端（回归脚本共用） | `scripts/shared/sync-fake-cloud.mjs` |
