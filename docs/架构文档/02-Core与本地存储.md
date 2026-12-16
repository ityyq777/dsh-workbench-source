# 02 Core · 本地存储与同步基础

`@wb/core` 是宿主打开本地 SQLite、建立平台表和应用远端行的公共代码。业务插件在 `setup` 获得宿主已经打开的连接。任务的字段约束、保险箱的解锁条件等规则由相应业务域执行。[公共导出](../../packages/core/src/index.ts) · [宿主装配](../../packages/shell/src/index.ts)

三条硬规则决定这个包的边界（`packages/core/src/meta.ts`）：`meta` 的 domain 用完整插件包名；插件不直连平台表，只经 `api.meta` / `api.db`；`meta` 既不进云同步也不进备份包。core 只认「表名 + 形状」。

## 1. core 里有什么

| 文件 | 职责 | 关键导出 |
| --- | --- | --- |
| `packages/core/src/db.ts` | 开库、旧库对齐、时间与主键工具 | `openDb`、`uuidv7`、`monoNow`、`createClock`、`Clock`（`hasTable`、`hasColumn` 是模块内部函数，不导出） |
| `packages/core/src/schema.ts` | 平台表基线 `SCHEMA_SQL`（首行 `PRAGMA journal_mode=WAL`） | `SCHEMA_SQL` |
| `packages/core/src/meta.ts` | 按域分区的键值记忆、单键表重建与指针归位 | `createMetaHandle`、`migrateMetaDomains` |
| `packages/core/src/repo.ts` | 远端行落库、冲突影表、死信、同步状态键 | `applyRemoteUpsert`、`writeConflict`、`recordDeadLetter` |
| `packages/core/src/index.ts` | 纯再导出（5 行），不引入任何业务 | — |

平台表基线在这里建；业务表（`task*`、`vault*`…）由各域自己的迁移建，所以「卸载插件」真的等于「工作台里没有这张表」。宿主自建的表不在 `SCHEMA_SQL` 里：`host_config_scheme`（`packages/shell/src/config/config-center.ts`）、`user_role_sync`（`packages/shell/src/infra/roles/sync.ts`），以及内建资源域的九张表（`resource`、`resource_link`、`resource_blob`、`resource_transfer`、`resource_transfer_part`、`resource_op`、`resource_origin_local`、`resource_store_local`、`resource_open_pref`），由 `packages/shell/src/resources/schema.ts` 的 `ensureResourceSchema` 创建，并经 `packages/shell/src/index.ts` 的 `guardBuiltinDb` 交给 `createHostResources`。

## 2. 启动：openDb 做的三件事

`openDb(file, version, log)` 只有五步（`packages/core/src/db.ts`）：建父目录 → `new DatabaseSync(file)` → `exec(SCHEMA_SQL)` → `migrateMetaDomains` → `migrateLocalDb`。走向见图 1。

```mermaid
flowchart TD
    S["宿主 apply 传入 DB_PATH<br/>index.ts"] --> O{"new DatabaseSync 成功？"}
    O -->|"失败：被占用 / 无权限 / 文件损坏"| T["直接抛错，openDb 不 catch<br/>插件加载失败，不建半成品库"]
    O -->|"成功"| SC["exec SCHEMA_SQL<br/>WAL 与平台表 IF NOT EXISTS"]
    SC --> M{"meta 是老的单键表？"}
    M -->|"是"| RB["重建为 (domain,key) 联合主键<br/>再归位配置指针"]
    M -->|"否"| L["migrateLocalDb：BEGIN IMMEDIATE"]
    RB --> L
    RB -->|"列既无 domain 又无 k"| MF["抛：meta 表结构无法识别"]
    L --> SH{"PRAGMA table_info 缺列？"}
    SH -->|"缺"| AC["ALTER TABLE ADD COLUMN<br/>默认值回填"] --> LG
    SH -->|"齐"| LG["搬旧 automation_* 并改名留档"]
    LG --> CL["清残留表、伪冲突、旧 sync_state 键"]
    CL --> C{"整段无异常？"}
    C -->|"是"| Done["COMMIT，返回同一连接"]
    C -->|"否"| Roll["ROLLBACK 后 throw<br/>库保持打开前的形状"]
    Done --> V["version 只是旧表改名后缀<br/>不参与结构判断"]
```

**怎么读图 1。** 主线是「先建基线、再对齐旧库」：`CREATE TABLE IF NOT EXISTS` 只保证**表在**，不保证**列齐**，旧库对齐全靠 `migrateLocalDb` 的 `PRAGMA` 形状探测（`packages/core/src/db.ts`）。三条失败分支互不相同：打不开（库被别的进程锁住、权限不对、文件损坏）在 `new DatabaseSync` 就抛，`openDb` 没有 catch，错误直接冒到宿主 `apply`（`packages/shell/src/index.ts`），profile 里看到「插件加载失败」而不是半个库；`meta` 形状不认识时抛 `meta 表结构无法识别（列：…），拒绝自动迁移`，宁可起不来也不猜（`packages/core/src/meta.ts`）；结构补齐中途出错整体 `ROLLBACK` 再抛。

「库里的数据版本高于当前外壳」（云同步把 `schema_version` 写高、或降级安装）**没有版本闸门**：`version` 只被 `migrateLegacyAutomationTables` 当旧表改名后缀（`packages/core/src/db.ts`），结构该不该补只看 `PRAGMA table_info`；入站数据版本更高由业务域 `normalizeIncoming` 收口，只记录不采纳。

### 2.1 旧库对齐的字段级细节

`migrateLocalDb` 在一个 `BEGIN IMMEDIATE` 里按固定顺序做完（`packages/core/src/db.ts`）：

| 顺序 | 对象 | 具体改动 | 源码 |
| --- | --- | --- | --- |
| 1 | `automation_rule/run/meta` | 新表空且旧表有数据才搬共同列；旧表改名 `automation_<name>_legacy_<版本>` | `db.ts` |
| 2 | `conflict_shadow` | 补 `kind`（默认 `pull`）、`resolution`（默认 `server`）、`server_updated_at`、`local_updated_at` | `db.ts` |
| 3 | `host_automation_rule` | 补 `exec_mode`、`agent_json`、`schedule_id`；补 `origin`（默认 `user`）、`owner_domain`、`rule_key`、`origin_version` | `db.ts` |
| 4 | 内置规则索引 | 补列后才建：唯一索引 `idx_host_automation_rule_builtin`（`WHERE origin='plugin'`）与 `idx_host_automation_rule_origin` | `db.ts` |
| 5 | `host_event` | 补 `mode`（默认 `broadcast`）：老库事件一律视为广播 | `db.ts` |
| 6 | `session_role` | 仅检测到 `enabled` 列时：先删 `role_id IS NULL` 过渡行，再 `DROP COLUMN enabled` | `db.ts` |
| 7 | 残留表 | `DROP TABLE IF EXISTS` `session_mode`、`host_event_subscription`、`sync_change_log` | `db.ts` |
| 8 | `conflict_shadow` 清理 | 删 `local_updated_at = server_updated_at` 的伪冲突；按 `(table_name,row_id)` 去重保留 `MAX(id)`；建唯一索引 `ux_conflict_entity` | `db.ts` |
| 9 | `sync_state` 旧键 | 删 `push_after:%`、`pull_cursor:%`、`backfill_done:%`、`table_version:%`、`cloud_data_epoch` | `db.ts` |

第 8、9 步承载两次架构纠偏：冲突按业务实体唯一（曾是每次同步新增一行，一台设备攒下几千条）；同步改成「按当前状态逐行对比」，每表游标不再是事实来源。新增平台字段时，空库与旧库升级必须得到同一形状，这也是 core 唯一值得写老库 fixture 的地方。

## 3. 结构对齐之外：迁移守卫

业务域自己的结构迁移由宿主的守卫执行，core 不参与。`createMigrationGuard` 给每个域单开一个事务，并在破坏性语句真正执行前留一次数据库快照（图 2）。

```mermaid
sequenceDiagram
    participant H as 宿主 setupApi
    participant G as 迁移守卫
    participant DB as SQLite
    participant M as meta 键 migration:域
    participant U as 界面失败面板
    H->>G: run(域, "setup", () => def.setup(api))
    G->>G: 读 db.isTransaction 决定 BEGIN IMMEDIATE 或 SAVEPOINT
    G->>DB: 执行 BEGIN IMMEDIATE
    H->>G: api.db.exec 与 prepare 被 Proxy 拦一次
    G->>G: beforeStatement 识别破坏性语句
    alt 本次运行首次出现 DROP 或 RENAME
        G->>DB: 事务内改走 serialize 写快照
        G->>G: 按 mtime 只留最新 keep 份
    end
    H->>DB: 真正的 DDL 与数据搬迁
    alt setup 正常返回
        G->>DB: COMMIT
        G->>M: 记 MigrationResult 成功
    else setup 抛错
        G->>DB: ROLLBACK
        G->>M: 记失败原因
        G->>U: 错误继续抛出，界面显示只读原因
        U->>H: 用户到 DSH 插件页重装该插件
    end
```

**怎么读图 2。** 守卫的边界是「一个域一个事务」：`BEGIN IMMEDIATE` 绝不跨域，嵌套调用退化成 `SAVEPOINT`（`packages/shell/src/infra/migration/guard.ts`），一个域失败不会回滚已成功的域。快照只在本次运行第一次遇到破坏性语句时做，`DROP` 本来不存在的表或列不算破坏性（`guard.ts`），否则每次启动都白写一份；备份名 `workbench.db.bak-<YYYYMMDD-HHmmss>-pre-<域>-<阶段>.db`（`guard.ts`），默认留 3 份、`WB_MIGRATION_BACKUP_KEEP` 可调 1–20（`guard.ts`）。异步失败单独留档：`setup` 返回 Promise 时事务只覆盖同步段，之后失败由 `recordFailure(域, "setup-async", e)` 记录（`guard.ts`），日志写「事务只覆盖同步段」——已经提交的半截**不会回滚**，所以异步 setup 里不要做结构变更。

## 4. 本地写入和远端写回走哪条路

两条路的汇合点是业务行的 `updated_at`：谁的时间戳更大，谁的版本赢。图 3 画出各自入口与落点。

```mermaid
flowchart TD
    subgraph LOCAL["本地写入（action 内）"]
        A1["业务代码在自己事务里写业务行"] --> A2["updated_at 取 api.now()<br/>新行 id 用 uuidv7()"]
        A2 --> A3["提交，行留在本机"]
    end
    subgraph PULL["远端写回（同步轮内）"]
        B1["runRowStrategy 对比本机行与云端摘要"] --> B2{"本地更新？"}
        B2 -->|"是"| B3["放进 toPush，走 push 上行"]
        B2 -->|"否"| B4["applyIncoming 落库"]
        B4 --> B5["normalizeIncoming 收口"]
        B5 --> B6["applyRemoteUpsert 整行替换"]
        B6 -->|"本机更新"| B7["writeConflict：留本地，记 pull"]
        B6 -->|"同刻不同内容"| B8["记 pull-equal，用服务端版本"]
    end
    A3 --> W{"下一轮同步：updated_at 谁大"}
    B3 --> W
    W -->|"本地大"| P1["POST /v1/sync/push"]
    W -->|"远端大"| P2["transport.rows 拉回"]
    P1 -->|"云端判 stale"| B7
    P2 --> B4
```

**怎么读图 3。** 上半段是 app 进程里的写：`api.db` 是宿主包了白名单的代理（`createGuardedDb`，`packages/shell/src/index.ts`），越界访问别人的表会告警或硬拦。下半段是同步轮的判定，入口 `runRowStrategy`（`packages/shell/src/sync/sync-strategies.ts`）。两条路**不共享事务**：本地先提交、同步后读取，中途没人拿锁等网络。`updated_at` 必须由 `api.now()`（带校时的单调时钟）写，直接 `Date.now()` 会在时钟回拨时让新写入「变旧」，同步就把旧版本留下了。

本地写入**没有待推队列**：早期用 change log + `pendingChanges(seq > afterSeq)` 每批 200 条推进，这套机制已整体下线（`packages/core/src/db.ts` 会删老库的 `sync_change_log`），现在只剩推送时单请求的批量上限 `PUSH_BATCH = 200`（`sync-strategies.ts`）。`markSyncDirty` 是兼容残留：`packages/shell/src/infra/domains/lifecycle.ts` 的 `markSyncDirty` 仍写 `sync_state` 的 `dirty:<域>:<表>`，但当前没有读取方，不要依赖它触发同步。

### 4.1 远端行的判定顺序

`applyIncoming` 的顺序固定，任何一步都可能让这行不落地（`packages/shell/src/sync/sync-incoming.ts`）：

1. 开 `SAVEPOINT sync_incoming`，查本机同 id 行。
2. 调业务 `normalizeIncoming`（可改写、可拒绝）；缺列用本机值补，远端多余列丢弃；id 被改掉抛 `SYNC_ROW_ID_CHANGED`。
3. 唯一键策略（`lww-tombstone`）下查同唯一键的异 id 行：本机更新记 `unique/local` 并返回，否则把对方打墓碑、`rev+1`，记 `unique/server`。
4. 非 `force` 且远端时间戳更小 → 返回 false（旧数据不覆盖新数据）。
5. `force` 时 `DELETE + INSERT`，否则交 `applyRemoteUpsert` 做 LWW 判定与整行替换。
6. 落地后调业务 `afterApply`（镜像表、索引维护）；单行异常记死信，不拖垮整表。

`applyRemoteUpsert` 的三个分支在 `packages/core/src/repo.ts`：表不存在或 rowId 为空返回 false；本机时间更大 → `writeConflict(kind "pull", resolution "local")` 返回 false；时间相等但内容不同 → 记 `pull-equal`（resolution `server`）后继续用远端替换；否则在 `SAVEPOINT core_remote_row` 里整行替换，失败回滚到保存点并抛。冲突只留一行：`writeConflict` 先 `UPDATE` 再按需 `INSERT`（`repo.ts`），唯一索引 `ux_conflict_entity` 是兜底而不是依赖。

### 4.2 冲突与死信

```mermaid
erDiagram
    sync_state {
        string k PK "last_sync_at、failed_tables、row_failures、conflicts_pruned、clock_offset"
        text v "统一文本存储"
    }
    conflict_shadow {
        integer id PK
        string table_name "业务表名，多态引用"
        string row_id "业务行 id"
        string kind "pull、pull-equal、push、unique"
        string resolution "local 或 server，表示谁赢"
        text local_payload "输方的本机快照"
        text server_payload "远端快照"
        integer server_updated_at "远端时间戳"
        integer local_updated_at "本机时间戳"
        integer resolved_at "清理水位，monoNow 同基准"
    }
    sync_dead_letter {
        integer id PK
        string table_name
        string row_id "整表失败写星号"
        string op "upsert、pull、table"
        text error "最后一次失败原因"
        integer attempts "同表同行同 op 累加"
        integer updated_at
    }
```
**怎么读图 4。** 右边两张表是「同步出了事」的两本账。`sync_state` 是 `k/v` 纯文本表，值一律字符串化：`last_sync_ok` 存 `"1"`/`"0"`，`failed_tables` 与 `row_failures` 存 JSON（`packages/shell/src/sync/sync.ts`），读的时候要自己 `JSON.parse`，不要当布尔列。`conflict_shadow.kind` 有四种：`pull`（远端覆盖被本地拒绝）、`pull-equal`（时间相同、内容不同）、`push`（云端判 stale 后云端赢）、`unique`（唯一键撞车）；`resolved_at` 用 `monoNow()` 写，清理必须同基准（`repo.ts`），混用挂钟会把刚发生的冲突当旧记录删掉。

`sync_dead_letter` 的语义是「同一行反复失败只留一条、`attempts` 累加」（`repo.ts`）：整表失败写 `row_id = "*"`、`op = "table"`；单行落库失败写声明的 `op`；云端判 `invalid` 记 `upsert`。总数硬上限 1000 行，超出按 `id DESC` 截断，所以它不是历史归档，处理完要人工清。失败信号还有第三处：`sync_state.row_failures_total` 大于 0 时，即使所有表都「成功」，界面也必须显示黄色告警（`packages/shell/client/client.src.cjs` 的 `cloudView`），否则又会回到「同步成功、数据没到」。

## 5. 事务与失败处置

一次开库、一次域迁移、一次远端落行，失败后的归宿不同。图 5 把它们收在一张状态图里。

```mermaid
stateDiagram-v2
    state "打开连接" as Open
    state "基线建表" as Schema
    state "结构对齐事务" as Align
    state "域 setup 事务" as Setup
    state "远端单行落库" as Row
    state "正常提交" as Committed
    state "已回滚" as Rolled
    state "守卫先留快照" as Guarded
    state "留档待办" as Pending
    [*] --> Open
    Open --> Schema: 打开成功
    Open --> Rolled: 打不开就抛错
    Schema --> Align: 基线可执行
    Align --> Guarded: 破坏性语句先快照
    Guarded --> Align: 继续执行
    Align --> Committed: 形状补齐
    Align --> Rolled: 任一步失败
    Committed --> Setup: 业务域 setup
    Setup --> Committed: 同步段提交
    Setup --> Rolled: 抛错整域回滚
    Setup --> Pending: 异步失败无法回滚
    Row --> Committed: 本行落地
    Row --> Pending: 记死信与 row_failures
    Rolled --> [*]
    Pending --> [*]
```
**怎么读图 5。** 只有 `Committed` 是干净的；`Rolled` 表示库保持进入事务前的形状，进程继续、错误往上层抛；`Guarded` 不是终点，而是「执行破坏性语句前先写了一份 `workbench.db.bak-*` 快照」这个动作的状态，随后回到继续执行（`guard.ts`）。最需要理解的是 `Pending`：它出现在两种无法回滚的场合——`setup` 返回 Promise 之后才失败（事务只覆盖同步段），以及单行远端数据落库失败（外层表算成功）。前者由界面「迁移失败」面板重跑，后者写 `sync_dead_letter` + `row_failures` 等人处理或下一轮重拉。不要把 `Pending` 当成功，也不要对回滚后的域重新 `registerDomain`——重复注册会被忽略。

## 6. 改动落点

| 需求 | 修改位置和验证重点 |
| --- | --- |
| 为公共平台增加持久状态 | 在 `packages/core/src/schema.ts` 加基线，同时在 `db.ts` 的 `migrateLocalDb` 加形状探测与补列/建索引；老库 fixture 必须能起来，且重复启动不重复改 |
| 为某个业务对象增加字段 | 在属主插件迁移数据，更新该域的 action、备份和同步定义；core 不动。共享连接仍服从表的归属 |
| 为插件开放新操作 | 在 SDK 讲清方法与结果，在宿主实现，在业务插件接入；只有需要平台级持久化时才改 Core |
| 调整同步判定 | 改 `packages/shell/src/sync/sync-strategies.ts` 或 `sync-incoming.ts`，并同步 `packages/core/src/repo.ts` 的冲突与死信语义；`kind` 的四种取值是契约 |

继续阅读：[SDK 契约](03-SDK与插件契约.md) · [数据配置与同步](08-数据配置与同步.md) · [架构入口](../ARCHITECTURE.md)。
