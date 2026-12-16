# 内置策略 `whole`：整表合并 + 整表覆盖

```mermaid
sequenceDiagram
    autonumber
    participant Eng as SyncEngine
    participant Biz as DomainSyncTable.reconcile
    participant DB as 本地 SQLite
    participant Cloud as 云端

    Eng->>Cloud: summary(table) 分页读全表摘要
    Eng->>Cloud: rows(table, 全部 id)
    Eng->>DB: SELECT * 本地全表
    Eng->>Biz: reconcile(远端行, 本地行)
    Biz-->>Eng: { rows: 合并结果, dirtyRowTables: [...] }
    Eng->>DB: replaceRows(合并结果)
    Eng->>Cloud: full(table, 合并结果)
```

`whole` 策略不参与行级差集，而是每轮读两侧全表，交给业务的 `reconcile` 合并，然后**本地整表替换 + 云端整表覆盖**。`reconcile` 的职责固定为三件：

1. **并集 + 新者胜**：同一 id 取 `updated_at` 更大的那行；只有一侧有的行都保留（含墓碑）。
2. **重算派生列**：`path` / `sort` / `depth` / `level` 这类能从父子关系推出来的列，最后统一重算，不能信任任何一侧的旧值。
3. **处理业务唯一键**：例如「同父同名」，冲突时保留一侧、把另一侧写成墓碑；`dirtyRowTables` 返回受影响的**行表**名，提示这些 `row` 策略的表可能出现引用变化。v3 里它只是提示，行表的差异下一轮对比自然会推。

`full` 没有逐行版本校验，因此不存在 409 重试链：**覆盖即合并，合并即收敛**。代价是两个设备同时改树时后覆盖者胜（整表级 LWW）；这与树本身很小、改动低频的现实相符。如果该策略的表超过 50000 行或 16MB，`full` 会被云端拒绝，需要业务侧先清理历史墓碑或拆分表。

一次 `whole` 从「读云端」到「两侧收敛」只有一条主路，下面这些地方会让整表失败：

```mermaid
flowchart TD
    A["summary 分页读完<br/>得到云端全部 row_id"] --> B["rows(table, 全部 id)<br/>宿主按 500 一批切片"]
    B --> B2{"某个 id 云端已删？"}
    B2 -->|"是"| B3["rows 省略该 id<br/>合并时按本地独有处理"]
    B2 -->|"否"| C
    B3 --> C["SELECT * 本地全表"]
    C --> D["reconcile(远端行, 本地行)"]
    D -->|"业务抛错，如 PATH_AMBIGUOUS"| F1["表级失败：failed_tables + 死信<br/>本地与云端都不动"]
    D --> E{"返回值是对象且 rows 是数组？"}
    E -->|"不是"| F4["抛「reconcile 返回值不符合 { rows: SyncRow[] } 契约」<br/>表级失败：failed_tables + 死信<br/>本地与云端都不动"]
    E -->|"是"| R["合并结果"]
    R --> T["replaceRows：BEGIN IMMEDIATE<br/>整表 DELETE + 逐行 INSERT"]
    T --> U["full(table, rows)"]
    U -->|"413 行数或字节超限"| F2["表级失败：整表未覆盖"]
    U --> V{"返回 count 等于 rows.length？"}
    V -->|"不等"| F3["抛「云端只收下 N/M 行」<br/>表级失败"]
    V -->|"相等"| OK["本地已替换、云端已覆盖"]
    OK --> DF["diffRows 算两侧 delta<br/>pushed=rows.length、pulled=远端行数"]
```

怎么读：上半段是「把两侧数据凑齐」，`summary` 给 id 清单、`rows` 按 id 取整行，取不到的 id 说明
云端已删，`reconcile` 会把它当本地独有并可能写成墓碑。中间是唯一的业务决策点：`reconcile`
是纯函数式的合并入口，它抛错就等于「这次合并没有结论」，所以整表失败而不是「先用一半」；
返回值必须满足 `{ rows: SyncRow[] }`，由 `wholeRowsOf` 校验——不是对象或 `rows` 不是数组时
抛「整体策略表 … 的 reconcile 返回值不符合 { rows: SyncRow[] } 契约」，整表失败、写死信，
**不会**退回本地行集。旧实现曾把缺失的 `rows` 兜底成本地行集，结果整表覆盖会把云端其它设备
新增的行冲掉，所以现在契约不符一律拒绝。`dirtyRowTables` 只是给行表的提示，不参与校验。

下半段是「写回」：先本地 `replaceRows`（`BEGIN IMMEDIATE` + 整表 `DELETE` + 逐行 `INSERT`，
中途失败整体回滚），再云端 `full`。顺序不能反：先覆盖云端再改本地的话，本地写失败会让「云端
已是新表、本地还是旧表」的状态一直持续到下一轮，本机在整个间隔里读到的都是旧数据；正序即使
`full` 失败，本地已经等于合并结果，下一轮 `reconcile(远端旧表, 本地新表)` 还会得到同一份结果，
重试是幂等的。

`count` 断言是整条链路唯一的完整性检查：`full` 返回 `{ok, count, server_time}`（公共云没有
`table` 字段），宿主拿 `count` 与本地提交行数比，不等就判整表失败。这不是多余的洁癖——整表覆盖
少收一部分行时，下一轮 `summary` 只会说「云端有这些行」，不会说「本该有 128 行却只有 100
行」，缺的那批会被当成本地独有再推一次，如果业务侧还在删节点，就可能来回震荡。

`whole` 不写 `conflict_shadow`：整表覆盖没有「输方快照」这个概念，谁赢了由 `reconcile` 内部
决定，`repaired` 恒为 0，行级失败明细也不会出现在这张表上。排障要看表级 `error` 与
`failed_tables`，不是冲突列表。

**没有隐式的先后**：`whole` 与 `row` 谁先跑只看 `sync.tables` 的声明顺序（[`02-表声明与同步策略.md`](02-表声明与同步策略.md)）。任务域把 `task_node` 声明在行表之后，让行表先落地、整表合并最后收口；需要整表先收敛的域把 `whole` 表写前面即可。
