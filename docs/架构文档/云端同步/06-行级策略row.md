# 内置策略 `row`：行级对账

## 1. 判定表

```mermaid
flowchart TD
    S([开始一张 row 策略的表]) --> A["summary 分页读云端摘要<br/>得到 id → deleted / updated_at"]
    A --> B["SELECT * 读本地全部行"]
    B --> C{逐行比较}
    C -->|云端没有| P["加入待推送"]
    C -->|本地 updated_at 更大| P
    C -->|云端 updated_at 更大| R["加入待拉取"]
    C -->|时间戳相同且 deleted 一致| K["跳过：同一版本"]
    C -->|时间戳相同但 deleted 不一致| R2["待拉取 + 待记冲突"]
    A --> D{云端有、本地没有}
    D --> R
    P --> PUSH["push 每 200 条一批"]
    R --> PULL["rows 每 500 个 id 一批 → applyIncoming"]
    R2 --> PULL
    PULL --> CONF{"是墓碑不一致的 tie 吗"}
    CONF -->|是| W1["写 conflict_shadow<br/>kind=pull / resolution=server"]
    PUSH --> RES{"云端逐条裁定"}
    RES -->|accepted| OK["写入云端"]
    RES -->|equal| OK
    RES -->|stale + current| W2["写 conflict_shadow<br/>用 current 覆盖本地"]
    RES -->|invalid + error| DL["写 sync_dead_letter"]
    OK --> E([结束本表])
    W1 --> E
    W2 --> E
    DL --> E
```

用表格表达同一套规则：

| 本地 | 云端 | 时间戳关系 | 判定 | 动作 |
| --- | --- | --- | --- | --- |
| 有 | 无 | — | 云端缺失 | 推送本地整行（含墓碑） |
| 有 | 有 | 本地更大 | 本地更新 | 推送 |
| 有 | 有 | 云端更大 | 云端更新 | 拉取并落库 |
| 有 | 有 | 相等，`deleted` 一致 | 同一版本 | 跳过，不推不拉 |
| 有 | 有 | 相等，`deleted` 不一致 | 存在性分歧 | 拉取；落地后用云端版覆盖，并写 `kind=pull` 冲突 |
| 无 | 有 | — | 本地缺失 | 拉取并落库 |

这就是宿主侧的全部判定：没有内容级 diff、字段合并或逐列时间戳。内容的唯一比较发生在落库层同刻兜底（本文「`applyIncoming` 的落库管线」的 `pull-equal`），它不改变「谁赢」的结论。

## 2. 拉取路径

1. `toPull` 里的 id 每 500 个一批，调 `rows` 取完整行。
2. 云端省略的 id（summary 与 rows 之间被删或不存在）直接跳过；本轮不落库，下一轮摘要重新对账。
3. 每行调 `applyIncoming`，失败不拖垮整表：写 `sync_dead_letter(table, row_id, "pull", payload, error)`，`repaired++`。
4. 成功落库 `pulled++`；返回 false（被本机更新挡住、远端更旧、唯一键本地胜）也计入 `repaired`。
5. 如果这一行是「同刻墓碑不一致」的 tie，落库之后再写一条 `kind=pull, resolution=server` 冲突，覆盖落库层可能写下的 `pull-equal`。

## 3. `applyIncoming` 的落库管线

`applyIncoming(db, table, input, serverTs, repair?, force = false)` 在 SAVEPOINT 事务里按固定顺序处理一行：

1. **归一化**：`normalizeIncoming`，业务可把 JSON 文本、布尔、枚举转成表需要的形态。
2. **丢未知列**：云端 payload 里本地 schema 没有的列直接忽略，兼容旧版本客户端写入的多余字段。
3. **补缺失列**：本地同 id 行里有、远端 payload 里没有的列，用本地值补齐；这是为了兼容只带部分列的旧 payload。远端整行仍然完整时不会走到这里。
4. **id 不可变**：`input.id` 与目标 id 不一致直接抛 `SYNC_ROW_ID_CHANGED`，进死信。
5. **唯一键收敛**（仅当远端不是墓碑，即 `deleted_at === null`）：按 `uniqueKeys` 声明的业务键查本地是否已有另一行占用；默认策略 `lww-tombstone`：
   - 占用的行本地更新（`local.updated_at > 远端`）：记 `kind=unique, resolution=local`，返回 false，不覆盖本地。
   - 否则把占用行软删（`updated_at = max(本地, 远端)`、`rev + 1`），记 `kind=unique, resolution=server`，再继续落远端行。
6. **旧副本保护**：非 `force` 且远端行时间戳（`row.updated_at`，缺失时回退 `serverTs`）小于本地 `updated_at` 时直接返回 false，不用旧数据覆盖本机。正常情况下宿主不会拉比本地旧的行，这一层防的是并发窗口与手工修复脚本。
7. **写入**：`force` 走 DELETE + INSERT；否则走 `applyRemoteUpsert`。
8. **后置动作**：`afterApply`（如有），用于重建索引、刷新缓存、发事件。

这八步的顺序不能换：归一化必须在丢列之前（业务可能把 JSON 文本拆成多列），唯一键收敛必须在
旧副本保护之前（占用行是一次真实写入，要在同一事务里），`force` 又必须绕过 LWW（人工处置的
结果优先级最高）。画成管线是这样：

```mermaid
flowchart TD
    A["applyIncoming：db / table / input / serverTs / force"] --> SP["SAVEPOINT sync_incoming"]
    SP --> SEL["SELECT 本地同 id 行"]
    SEL --> NORM["normalizeIncoming：业务转形态"]
    NORM --> DROP["dropUnknownColumns：丢本地没有的列"]
    DROP --> FILL{"本地已有同 id 行？"}
    FILL -->|"有"| F1["fillMissingFromLocal：补 payload 缺的列"]
    FILL -->|"没有"| IDCHK
    F1 --> IDCHK{"row.id 与 input.id 一致？"}
    IDCHK -->|"不一致"| E1["抛 SYNC_ROW_ID_CHANGED<br/>上层记 pull 死信"]
    IDCHK -->|"一致"| UK{"声明了 uniqueKeys，策略是<br/>lww-tombstone，且远端不是墓碑？"}
    UK -->|"否"| OLD
    UK -->|"是"| Q["按业务键查占用行<br/>deleted_at 为空且 id 不同"]
    Q --> QQ{"占用行比远端新？"}
    QQ -->|"是"| C1["写 kind=unique / local<br/>不覆盖本地"]
    QQ -->|"否"| C2["软删占用行：updated_at 取大<br/>rev+1，写 kind=unique / server"]
    C2 --> OLD{"force=false 且 remoteTs 小于本地？"}
    OLD -->|"是"| C3["旧副本保护：不落库"]
    OLD -->|"否"| W{"force=true？"}
    W -->|"是"| W1["DELETE + INSERT"]
    W -->|"否"| W2["applyRemoteUpsert"]
    W2 --> LWW{"本地 updated_at 与 remoteTs"}
    LWW -->|"本地更大"| C4["写 kind=pull / local<br/>不覆盖本地"]
    LWW -->|"相等且内容不同"| C5["写 kind=pull-equal / server<br/>继续覆盖"]
    LWW -->|"云端不旧"| W3["SAVEPOINT core_remote_row<br/>DELETE + INSERT"]
    C5 --> W3
    W1 --> ACT["afterApply：重建索引 / 刷缓存 / 发事件"]
    W3 --> ACT
    ACT --> REL["RELEASE sync_incoming"]
    C1 --> RET["RELEASE 并返回 false<br/>本地一行没动"]
    C3 --> RET
    C4 --> RET
    E1 --> RB["ROLLBACK TO sync_incoming<br/>本行所有写入（含唯一键软删）一起撤销"]
```

怎么读：每个节点都对应一行可读的逻辑，`SP` / `REL` / `RB` 三个节点是事务边界——粒度是**单行**
而不是单表，所以一行脏数据不会拖累同表其它行，也不会让「唯一键软删」这种副作用留在半路。
`C2` 是这条管线里唯一会改「另一行」的地方：它把占用业务键的旧行软删，写法和远端落库一样带
`rev+1`，并立刻留一条 `kind=unique` 的留档，说明「这个键我替你让出来了」。

`remoteTs` 取 `Number(row.updated_at) || serverTs`：`updated_at` 缺失或为 0 时用调用方给的
`serverTs` 兜底，这是唯一允许「没有行时间戳」的入口。`OLD` 与 `LWW` 两道判断看似重复，其实
分工不同：`OLD` 用**归一化后**的 `row.updated_at` 挡并发与手工脚本，`LWW` 在
`applyRemoteUpsert` 里再判一次是为了覆盖 `force` 以外的直接调用方（例如业务侧自己调的修复
路径），两层都留着不冲突。

`E1` 之外的每个失败分支都是「返回 false」而不是抛异常，调用方据此把它算进 `repaired` 而不是
`failed`。注意 `repaired` 与 `row_failures` 不是互斥的：`runRowStrategy` 拿到 false 时既
`repaired++`，又推一条 `phase=pull`（`error` 取 `applyIncoming` 给的原因，没有就写「落库
失败」）的行级明细，所以正常的 LWW 挡住也会显示成「部分行未同步」。真正抛异常只有 id 被改和
底层 SQL 出错两类：前者进 `sync_dead_letter`，后者被 `applyRemoteRow` 的 try/catch 兜住，同样
记死信并 `repaired++`；只有 `applyIncoming` 之外的读写/传输异常才让整表失败。

`applyRemoteUpsert` 内部还有一次 LWW 判定：

| 情况 | 行为 |
| --- | --- |
| 本地 `updated_at` 更大 | 记 `kind=pull, resolution=local`，返回 false，不覆盖；正常同步已被第 6 步旧副本保护挡住 |
| 时间戳相等且 `stableStringify` 不同 | 记 `kind=pull-equal, resolution=server`，继续用云端覆盖 |
| 时间戳相等且内容相同 | 直接重写一遍，幂等 |
| 云端更旧 | 正常情况下不会到这里；`applyIncoming` 的第 6 步已挡住 |

注意「本地更大」与「云端更大」不会同时成立；真正需要处理的是相等。相等且内容不同时，`pull-equal` 只是落库层的判定，外层若判定为墓碑分歧，会用更明确的 `kind=pull` 覆盖它。

## 4. 推送路径

1. `toPush` 每 200 条一批。每条 change 的 `payload` 是**本地整行**（`SELECT *` 的结果），`op` 在 `deleted_at` 非空时为 `delete`，否则 `upsert`；`updated_at` 取 `Number(row.updated_at) || ctx.clock.now()`——行上没有该列（声明漏了 `updated_at`）或值为 0 时，回退到本机校准过的时钟，保证云端 LWW 有可比的时间戳，而不是收一条 `updated_at: 0` 的行把云端旧数据覆盖掉。
2. 云端逐条返回 `status`：
   - `accepted` / `equal`：什么都不用做。
   - `stale` + `current`：说明推送途中云端被改新了。先写 `kind=push, resolution=server` 冲突（本地 payload 对云端 current），再用 `current` 覆盖本地。
   - `invalid` + `error`：写 `sync_dead_letter(table, row_id, "upsert", null, error)`，计 `repaired++` 并推一条 `phase=push` 的行级明细，跳过这一行，同批其它行继续。
3. 推送整批失败（网络、401、413）会抛到表级 catch，整张表进 `failed_tables`。已经成功写入云端的批次不会回滚——这没问题，下一轮对账会看到它们已经 `equal`。

`stale` 是行级 LWW 在并发下的正常结果，不是错误。它只在「摘要之后、推送之前」有另一个客户端写入同一行时出现；单设备顺序同步几乎不会遇到。

## 5. 同刻语义

这是最容易误解的一节，按代码事实说清楚：

- **宿主判定只看摘要三元组** `(id, deleted, updated_at)`，没有内容。时间戳相等、墓碑一致时，宿主**既不推也不拉**。理由很直接：一次成功同步后两侧同一行的 `updated_at` 必然相等；如果相等也推，每轮都会把整张表重推一遍。
- **同刻但墓碑不一致**（本地活、云端已删，或反过来）：宿主拉云端整行，落地后用云端版覆盖本地，并写 `kind=pull, resolution=server`。墓碑是存在性事实，出现分歧时一律以云端为准：云端删了就删，云端活着就恢复，避免两侧对「这行是否存在」长期各执一词。
- **同刻、墓碑一致、但内容不同**：宿主从摘要里看不出来，本轮视为同一版本跳过。两侧各自保留自己的副本，直到该行下一次写入把 `updated_at` 抬到更大值，才按新时间戳收敛。云端虽然规定「同刻不同内容的推送按本次推送覆盖」，但宿主不会主动发这种推送，所以这条规则不会在正常路径上被触发。
- 因此，**同一毫秒内跨端修改同一行属于协议未定义的收敛点**。它不是数据丢失（两侧都还有数据），但两侧内容会暂时不一致。实际使用中应避免依赖毫秒级并发；如果确实发生，任意一端再改一次该行即可收敛。

一个修正后的时间线例子（任务 `t1`）：

| 时刻 | 本机 `updated_at` | 云端 `updated_at` | 本轮动作 |
| --- | --- | --- | --- |
| T1 本机新建 | 1000 | — | 云端缺失 → 推送 |
| T2 另一设备改同一行 | 1000 | 3000 | 云端更大 → 拉取覆盖本地 |
| T3 本机再改 | 5000 | 3000 | 本地更大 → 推送 |
| T4 两端同毫秒各写一次，内容不同 | 6000 | 6000 | 同刻且墓碑一致 → 跳过；两侧暂时不一致 |
| T5 本机再改一次 | 6001 | 6000 | 本地更大 → 推送，两侧收敛 |
| T6 无改动 | 6001 | 6001 | 同刻同墓碑 → 跳过，0 推 0 拉 |

## 6. 计数口径

- `pushed`：**发出的**推送行数。宿主在每批发完 `push` 后直接按批大小累加，不区分云端返回 `accepted` / `equal` / `stale` / `invalid`；`whole` 策略把 `full` 覆盖的行数计进来。它衡量的是「这一轮推了多少行」，不是「云端写了多少行」。
- `pulled`：**落地的**拉取行数。正常拉取路径里 `applyIncoming` 返回 true 计 1；推送返回 `stale` 后用 `current` 覆盖本地成功，也计 1；`whole` 策略把云端行数计进来。
- `local` / `remote`：按表统计的增删改，结构为 `{inserted, updated, deleted}`，只统计**成功表**，失败表既没有值也不进合计。两者按引擎方向命名：`local` 是 push 侧（本机推上云），`remote` 是 pull 侧（云端落到本机）。
  - `row` 策略 push：云端没有该 id → `inserted`（本地已是墓碑也算增，避免「新增后即删」被算成两端各一次）；云端有且本地是墓碑 → `deleted`；其余 → `updated`。
  - `row` 策略 pull：本地原本没有 → `inserted`（即使远端是墓碑，也先算新增）；否则远端是墓碑 → `deleted`；其余 → `updated`。只有真正落地的行才计入；`repaired` 不计。
  - `whole` 策略：`local = diffRows(同步前云端行, 合并后行)`，`remote = diffRows(同步前本地行, 合并后行)`。`diffRows` 的行指纹包含 `updated_at`，所以只有时间戳变化也会记 `updated`。
- `repaired`：`applyIncoming` 返回 false 的行数（本机更新、远端更旧、唯一键本机胜），加上单行落库异常的行数，再加 push 被云端判 `invalid` 的行数（这类同时写死信）。它表示「这一行这一轮没有落地」，下一轮可能仍会尝试。
- `pushed` / `pulled` 与 `local` / `remote` 不是同一套口径：前者是「发出/落地行数」，`pushed` 含云端判 `equal` / `stale` / `invalid` 的行；后者是「成功表上的增删改拆分」。两者不能互相换算。
- 表级失败既不计 `pushed` / `pulled` / `local` / `remote`，也不进 `repaired`，只进 `failed_tables` 和表级死信。
