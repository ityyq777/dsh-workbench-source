# 15 Action 分发器

> 本章回答：浏览器敲下 `POST /workbench/api/domains/:domainId/actions/:action` 之后，
> 请求怎样进入宿主、来源怎样被钉成 `ui`、`invoke` 与 `invokeAction` 各做什么、
> 失败与拒绝分别往 `audit_log` 写什么、注册表长什么样、agent 又能看见多少。
> 面向插件作者的「怎么定义、怎么调用」在 [05 Action 机制](05-Action机制.md)，
> 权限模型与审计存储另见 [09 权限、审计与安全](09-权限审计与安全.md)。

一句话结论：**来源在调用点写死，不在请求体里；`invoke` 只做拦截与审计，`invokeAction` 才做分发；
注册表是两层 `Map`，同域同名 action 后注册者静默覆盖先注册者。**

```mermaid
sequenceDiagram
    participant BR as 浏览器
    participant WH as workbench-http handler
    participant IN as invoke()
    participant IA as invokeAction()
    participant OA as origin-access
    participant EX as action.execute()
    participant DB as SQLite
    BR->>WH: POST /workbench/api/domains/:id/actions/:action
    WH->>WH: connection.requestRejection 连接门
    WH->>WH: actionNames() 核对 action 归属域
    WH->>IN: invoke(action, body, "ui")
    IN->>IA: 转交分发
    IA->>OA: policy.check(action)，仅 agent
    IA->>OA: assertOriginAllowed(action, origin)
    OA-->>IA: 放行，或抛 ACTION_ORIGIN_DENIED
    IA->>EX: execute(args, {origin, emit})
    EX->>DB: 业务读写，插件自己开事务
    EX-->>IA: result
    IA-->>IN: {result, text, domainId}
    IN->>DB: audit.record 成功或失败
    IN-->>WH: 结果或原样抛出
    WH-->>BR: 200 ok，或 500 错误
```

**怎么读这张图**：`workbench-http` 是 HTTP 边界；`invoke` 是主审计采集点（另有多条不经 `invoke` 的显式留痕，见 §2.1），
`invokeAction` 是唯一的分发点，两者不是同一个函数。来源在 `WH->>IN` 这一步以字面量固定。
时序图的缺点是把「层」拍平成了箭头，所以下面再用一张分层图补上「每层各自不许做什么」。

## 0. 三层入口：一条请求经过谁

```mermaid
flowchart TD
    subgraph L1["层一 workbench-http handler：只管边界"]
        H1["connection.requestRejection 连接门"] --> H2["路由正则与方法判断"]
        H2 --> H3["actionNames 核对归属域"]
        H3 --> H4["bodyOf 解析 JSON"]
    end
    subgraph L2["层二 invoke：只管拦截与留痕"]
        I1["audited 判定"] --> I2["await invokeAction"]
        I2 --> I3["成功时 audit.record"]
        I2 --> I4["失败时 audit.record 后原样抛"]
    end
    subgraph L3["层三 invokeAction：只管门与分发"]
        A1["policy.check 仅 agent"] --> A2["assertOriginAllowed"]
        A2 --> A3["assertArgsValid"]
        A3 --> A4["内置 / 元 / 业务 / 别名 四段分发"]
    end
    H4 -->|"字面量 ui"| I1
    I2 --> A1
    A4 --> X["execute 与 render"]
    I3 --> R1["HTTP 200 ok result text"]
    I4 --> R2["HTTP 500 actionErrorText"]
```

**怎么读**：三层的边界就是三个函数边界：`packages/shell/src/infra/network.ts` 的 `installNetwork`
里的 handler、`packages/shell/src/actions/actions.ts` 的 `invoke` 与 `invokeAction`。
关键约束是「下层不知道上层存在」：`invokeAction` 不碰 HTTP，`invoke` 不碰路由，handler 不碰注册表细节。
所以同一套分发能同时被 HTTP、工具、插件、自动化复用——它们都只提供 `(action, args, origin)` 三件套。

| 层 | 函数 | 只做什么 | 明确不做什么 |
| --- | --- | --- | --- |
| 一 | `workbench-http` handler | 连接门、路由、归属校验、JSON 解析、状态码序列化 | 不判来源、不校验参数、不写审计 |
| 二 | `invoke(action, args, origin)` | 决定要不要审计、成功/失败各写一条、把异常原样上抛 | 不判来源、不分发、不改 `origin` |
| 三 | `invokeAction(action, args, origin)` | 三道门 + 四段分发 + 调 `execute`/`render` | 不写审计、不碰 HTTP、不猜来源 |

## 1. HTTP 入口：来源在调用点被钉死

宿主用一个前缀处理器接管整个 `/workbench/api`，注册点在
`packages/shell/src/infra/network.ts` 的 `installNetwork`：
`ctx.webServer.register({ kind: "prefix", path: "/workbench/api", handler })`，
包在 `ctx.effect(...)` 里，插件卸载时自动撤销。

每个请求先过 DSH 的连接门 `ctx.connection?.requestRejection?.(req)`
（`packages/shell/src/infra/network.ts` 的 `requestRejection`）：返回非 `undefined` 时
直接以该状态码结束，响应体固定 `{ ok:false, error:"connection rejected" }`，路由与业务代码一行都不执行。
请求体由 `bodyOf()` 读成 JSON，
**JSON 解析失败不报 400**，而是静默变成 `{}` 继续——「参数丢了」不会表现为 HTTP 错误，
而是 action 自己报缺参。备份导入另走 `rawBodyOf()`，默认上限 64MB。

action 分支只有一条正则（`packages/shell/src/infra/network.ts` 的 `installNetwork`），四步：

1. `/^\/domains\/([^/]+)\/actions\/([^/]+)$/` 命中且方法为 `POST`；
2. `actionNames().find(a => a.name === action)` 查归属域，与 URL 的 `:domainId` 不一致就 404，文本「业务插件未注册该 action：…」。**action 存在但域写错，与 action 不存在返回完全一样**，不泄露别的域有什么；
3. `await invoke(action, body, "ui")`（`installNetwork` 里传的是字面量）——`origin` 是字面量，请求体里没有任何字段能覆盖它；
4. 成功返回 `200 { ok:true, result, text }`。

整个 handler 外面只有一个 `try/catch`，catch 里 `send(500, { ok:false, error: actionErrorText(e) })`
（`packages/shell/src/infra/network.ts` 的 `installNetwork`）。因此：

| 情形 | HTTP 状态 | 响应体 | `error` 里带什么 code |
| --- | --- | --- | --- |
| action 成功 | 200 | `{ok:true, result, text}` | — |
| 域与 action 不匹配 | 404 | `{ok:false, error:"业务插件未注册该 action：…"}` | 无 code，纯文本 |
| 名字不存在 | 500 | `{ok:false, error:"没有业务插件注册 action：…"}` | 无 code，纯文本 |
| 来源被拒 | 500 | `{ok:false, error: actionErrorText(e)}` | `ACTION_ORIGIN_DENIED` |
| `actions.setActionOrigins` 被非 `ui` 调用 | 500 | `{ok:false, error: actionErrorText(e)}` | `ACTION_ORIGIN_DENIED`（该 action 的来源 pinned 为 `["ui"]`，在 `assertOriginAllowed` 先被拦；`execute` 内的 `ACTION_UI_ONLY` 是兜底，当前标准分发不可达） |
| agent 角色/计划模式拦截 | 500 | 同上 | `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY` |
| 入参不合 schema | 200（warn）或 500（enforce） | warn 时带 `【入参告警，未拦截】` 审计，响应正常 | `INVALID_ARGS` 仅 enforce 出现 |
| 业务抛错 / 渲染抛错 | 500 | 同上 | 无 code，纯 Error 文本 |
| 被连接门拒绝 | requestRejection 给的状态码 | `{ok:false, error:"connection rejected"}` | 无 code |

注意：**界面 RPC 不区分 4xx 与 5xx**，`ACTION_ORIGIN_DENIED` 和「参数不合法」都落到 500
（`ACTION_UI_ONLY` 只在 pinned 失效后直接 `execute` 的内层防线里出现，见上表与
`packages/shell/src/actions/actions.ts` 的 `createActions` / `actions.setActionOrigins`）。前端只能读
`error`（`actionErrorText` 会拼上 `code：`，定义在 `packages/shell/src/actions/action-output.ts`），不能只看状态码。

## 2. invoke：只有拦截与审计

分发口 `invoke` 定义在 `packages/shell/src/actions/actions.ts`，函数体只有三段：

- **判定要不要审计**：`const audited = !/^(capabilities|actions|audit)\./.test(action)`。这三类 action 要么是自举元信息、要么是审计自己，记了会自我循环。
- **成功写一条**：`audit.record({ action, domain: out.domainId, actor: origin, ok:true, args, result: out.result, durationMs })`。注意写的是结构化 `result`，不是给 agent 的 `text`。
- **失败写一条再原样抛**：`deniedByPolicy = isPolicyDenied(e)`（`packages/shell/src/actions/actions.ts` 的 `isPolicyDenied`），只有 `audited || deniedByPolicy` 才写；权限拒绝即使命中排除名单也强制 `force:true`，否则「谁试图越权」查不到。

以上只是 `invoke` 是否调用 `audit.record` 的前置条件；`audit.record` 内部还会过滤：非 `force` 时
action 名以 `audit.` / `actions.` / `capabilities.` 开头直接丢弃；非 `force` 的只读 action
（按 action 名最后一段命中 `READ_SUFFIX`，如 `list` / `get` / `search` / `stats` 等）且未打开
`meta.audit.recordReads` 时，**成功与失败都不写**（`packages/shell/src/infra/audit.ts` 的 `record` 不判断 `ok`，
只读判定见同文件的 `isReadAction` / `READ_SUFFIX`）。因此只读 action 的普通失败
（业务异常、非策略拒绝的入参校验等，未带 `force:true`）同样查不到审计。

两个容易踩的时序事实：审计是**事后**写的——`execute` 返回之后或 catch 里，长耗时 action 在跑的过程中
审计表是空的，进程崩在中途也不留记录；审计写失败会被吞掉并返回 null
（`packages/shell/src/infra/audit.ts` 的 `record`），**不影响业务结果**。

写入的表是 `audit_log`（建表语句在 `packages/shell/src/infra/audit.ts`），
字段与场景：

| 场景 | `audit_log` 里的值 |
| --- | --- |
| 成功 | `ok=1`、`actor=origin`、`action`、`domain=out.domainId`、`args`、`result=out.result`、`duration_ms` |
| 业务失败 | `ok=0`、`error=String(e.message)`、`domain` 用 `findActionDef` 反查、`args` 照写；只读 action 且非 `force` 仍会被 `record` 的只读过滤丢弃 |
| 来源拒绝 | 同业务失败，但 `force=true`；即使 action 属于 `actions.*` 也落库 |
| `audit./actions./capabilities.` 成功 | **不写**（`packages/shell/src/infra/audit.ts` 的 `record`） |
| 只读 action 成功或失败 | 默认都不写（按 action 名最后一段匹配 `READ_SUFFIX` 判定）；`meta.audit.recordReads` 打开后才写；策略拒绝、入参 warn 等显式 `force:true` 例外（`packages/shell/src/infra/audit.ts` 的 `record` 与 `isReadAction`） |

### 2.1 写入点与脱敏发生在哪

「`invoke` 是唯一采集点」是简化说法：`packages/shell/src` 内直接会调 `audit.record` 的落地路径至少六条——
`invoke` 的成功分支与失败分支各一处（`packages/shell/src/actions/actions.ts` 的 `invoke`），以及四类不经过
`invoke` 的**显式留痕**：`actions.setActionOrigins` 的 `execute`（同文件）、validate-hook 的入参告警回调
（`createArgsValidator` 的 `record` → `packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid`）、
数据页输出打码漂移告警 `wb.dataQuery`（同文件 `warnDataOutput` 写入的强制记录）与 db-guard 告警
`db.guard`（`packages/shell/src/infra/db-guard/index.ts` 调 `options.audit?.record`）。自动化执行器里的
`audit(...)` 回调只接到宿主日志（`packages/shell/src/index.ts` 的 `createAutomation` `audit:` → `log("[automation]", ...)`），
不写 `audit_log`，别把它算进采集点。

```mermaid
flowchart TD
    IN1["invoke 成功分支"] --> RC["audit.record 前置过滤"]
    IN2["invoke 失败分支"] --> RC
    VH["validate-hook 入参告警"] --> RC
    SO["actions.setActionOrigins 执行体"] --> RC
    DQ["wb.dataQuery 输出告警 warnDataOutput"] --> RC
    DG["db.guard 越界告警"] --> RC
    RC -->|"action 前缀是 audit. actions. capabilities. 且非 force"| DROP["丢弃，返回 null"]
    RC -->|"只读 action 且未开 recordReads 且非 force"| DROP
    RC -->|"放行"| RD["redactValue 递归脱敏"]
    RD --> S1["键名命中 SECRET_KEY 整体替换为星号"]
    RD --> S2["字符串超 2000 字截断"]
    RD --> S3["深度超 6 层、数组超 50 项、对象超 60 字段封顶"]
    S1 --> EN["encodeAuditJson"]
    S2 --> EN
    S3 --> EN
    EN --> T1["args 超 12000 字改 truncated 包装"]
    EN --> T2["result 超 4000 字同上"]
    T1 --> DB[("INSERT audit_log")]
    T2 --> DB
    DB --> T3["actor 40、action 120、domain 120 再截断"]
```

**怎么读**：所有入口汇到同一个 `record()`，所以脱敏只写一份，实现在 `packages/shell/src/infra/audit.ts` 的 `redactValue`：
它是**先脱敏再序列化**：敏感键替换发生在 `JSON.stringify` 之前，所以 `args` 里不会出现
「先拼成字符串、再想按字段名遮」的漏网（指标名字在字符串里时会漏，这是已知边界）。
`validate-hook` 那条用 `force:true`，是为了让「入参漂移」这类不拦调用的告警也能被查到
（`packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid`）；
`actions.setActionOrigins` 在 execute 里自己写一条，因为它改的是权限数组本身，属于必须留痕的动作
（`packages/shell/src/actions/actions.ts` 的 `actions.setActionOrigins`）。`wb.dataQuery` 的
`warnDataOutput` 与 `db.guard` 的越界告警也各自以 `force:true` 直接调 `audit.record`（前者防数据页打码列漂移，
后者防跨表越界）。

## 3. invokeAction：真正的分发顺序

`invokeAction` 定义在 `packages/shell/src/actions/actions.ts`，顺序是固定契约：

1. **agent 先过工具策略**：`if (origin === "agent") policy.check(action)`，入口是角色版本失效与计划模式只读，抛 `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY`（`packages/shell/src/session/tool-policy.ts` 的 `rejection`）。
2. **所有来源过来源白名单**：`assertOriginAllowed(action, origin)`（`packages/shell/src/actions/actions.ts` 的 `assertOriginAllowed`）。它用 `findActionDef` 找定义；**找不到就放行**，让未知 action 走后面的分发失败分支报「没有业务插件注册」而不是误报权限。注意第 1 步对 `origin === "agent"` 先于注册表查找：`policy.check` 不查注册表，角色版本失效或计划模式只读时，未注册的 action 也可能先得到 `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY`。
3. **入参兜底校验**：`assertArgsValid(action, args, origin)`，默认 warn-only，详见第 4 节。
4. **四个内置 action 特殊分支**：`capabilities.list/get`、`actions.list/help`，`domainId` 一律记 `wb-shell`。
5. **元 action**：`META_ACTIONS.get(action)`（`invokeAction` 里的元 action 分支），`ctx.emit` 的 `domainId` 固定 `wb-shell`。
6. **业务 action**：遍历 `domains.values()`，`rec.actions.get(action)` 命中就执行，返回 `{ result, text, domainId }`，`text` 由 `render` 决定、缺省 `JSON.stringify`。
7. **旧名兜底**：`LEGACY_ACTION_ALIASES`，如旧名 `automation.*` → 新名 `host.automation.*`（别名表由 `host.automation.*` 灌入：去掉 `host.` 后的旧名是 key，只在没有插件域注册同名 action 时兜底；插件域有同名 action 时优先走插件域）。
8. 全部落空才抛「没有业务插件注册 action：…」（`invokeAction` 末尾）。

### 3.1 顺序为什么不能换

顺序不是随手排的：**先用便宜且不依赖注册表的条件筛，再用贵的**。`policy.check` 只读会话与角色，
`assertOriginAllowed` 读一次 meta，`assertArgsValid` 会跑一遍 schema 遍历，`execute` 才可能开事务。
下图严格按源码行序，每个失败分支标出错误码：

```mermaid
flowchart TD
    S["invokeAction(action, args, origin)"] --> Q1{"origin 是 agent"}
    Q1 -->|"是"| P1["policy.check action"]
    Q1 -->|"否"| P2["assertOriginAllowed"]
    P1 -->|"拒绝"| E1["ACTION_ROLE_STALE 或 ACTION_PLAN_READ_ONLY"]
    P1 -->|"通过"| P2
    P2 -->|"生效集合不含 origin"| E2["ACTION_ORIGIN_DENIED 并带 allowed 清单"]
    P2 -->|"放行或找不到定义"| P3["assertArgsValid"]
    P3 -->|"enforce 且有 issue"| E3["INVALID_ARGS"]
    P3 -->|"warn 且有 issue"| W3["写告警审计后继续"]
    P3 -->|"无 issue"| D1["内置分支 capabilities 与 actions"]
    W3 --> D1
    D1 -->|"命中"| OK1["execute 加 render，domainId 记 wb-shell"]
    D1 -->|"未命中"| D2["META_ACTIONS.get"]
    D2 -->|"命中"| OK1
    D2 -->|"未命中"| D3["遍历 domains 的 rec.actions"]
    D3 -->|"命中"| OK2["execute 加 render，domainId 记该域"]
    D3 -->|"未命中"| D4["LEGACY_ACTION_ALIASES 递归"]
    D4 -->|"命中"| OK2
    D4 -->|"未命中"| E4["没有业务插件注册 action"]
```

**怎么读**：`Q1` 那条「否」的边直接跳过 `policy.check`——**插件与界面永远不受会话角色限制**，
这是有意的：角色是 agent 侧的授权维度，不是宿主侧的。`P2` 的「找不到定义」也走放行，理由见上一节第 2 步；
但 `P1` 的 `policy.check` 不查注册表，所以 `agent` 调未知 action 时可能先在 `P1` 被策略拒绝，未必走到 `E4`。
`D1..D4` 的顺序也不能换：内置与元 action 的名字可能与业务域重名，先命中者赢；
别名递归放最后，避免别名把真实 action 遮住（与 `packages/shell/src/actions/actions.ts` 的 `findActionDef` 是同一套优先级）。

分发是「遍历域找第一个命中」，`findActionDef`
的顺序是 `BUILTIN_ACTIONS` → `META_ACTIONS` → 各域。对正常注册（全局唯一 action 名）结果一致，
但**宿主没有全局唯一性校验**：`registerAction` 只校验名字格式
（`packages/shell/src/infra/domains/lifecycle.ts` 的 `registerAction`），两个域注册同名 action 时
谁先进入 `domains` 谁生效。插件命名一律带域前缀（`tasks.*`、`sites.*`）就是为了绕开这个坑。

**没有 `enabled=false` 这条分支**：`invoke` 从不检查域或 action 的 `enabled`。`enabled` 只出现在
域公开信息里，值是 `rec.error === null`（`packages/shell/src/index.ts` 的 `publicInfo`），表示 `setup` 是否抛过错，**不参与分发**。
`setup` 中途抛错时已注册的 action 仍可被调用，只是域在列表里显示为不可用。

## 4. schema：声明不是校验

**宿主在分发口做 schema 校验（0.31.0 起）**。`validate-args.ts` 手写实现 JSON Schema 子集
（type/anyOf/oneOf/enum/const/items/properties/required/additionalProperties/minimum/maximum/
minLength/pattern，`packages/shell/src/actions/validate-args.ts` 的 `validateArgs`），
`validate-hook.ts` 在来源校验之后、`execute` 之前调用（顺序见 §3 第 3 步）：默认 **warn-only**
（`console.warn` + 审计记一条 `【入参告警，未拦截】`，调用照常执行），设
`WB_ACTION_VALIDATE=enforce` 才抛 `code=INVALID_ARGS`（`packages/shell/src/actions/validate-args.ts` 的 `validationMode`）。
`actionParams` 仍负责从 `input.properties` / `input.required` 摘出 `props/required`
（`packages/shell/src/actions/actions.ts` 的 `actionParams`）供 `actions.list/help`
与 agent 工具描述使用。schema 校验不替代业务校验，`execute` 里的语义判断照旧。

Action 页的 schema 直接读宿主注册表：共享视图调用 `actions.list(detail=true)`，一次拿到
全部域与来源字段（`origins` / `originsDeclared` / `originsDefault` / `originsSource`）。
2026-12 起插件不再注册 `<前缀>.actionSchema`，宿主的 `decorateSchemaResult()` 也已删除
（原先它给每域清单补来源字段、替插件补全漏列项）。

| 问题 | 答案 | 证据 |
| --- | --- | --- |
| 参数类型错返回什么？ | 默认照常进 `execute`（另记审计告警）；`WB_ACTION_VALIDATE=enforce` 时返回 `INVALID_ARGS` + 首个失败路径 | `packages/shell/src/infra/network.ts` 的 `installNetwork` |
| `input` 写错会怎样？ | 不影响执行，只影响 help 与 Action 页显示 | `packages/shell/src/actions/actions.ts` 的 `actionParams` |
| schema 从哪读？ | `actions.list/help`、工具描述、`GET /workbench/api/schema` | `packages/shell/src/actions/actions.ts` 的 `listActionsMeta`、`packages/shell/src/infra/network.ts` 的 `installNetwork` |

`GET /workbench/api/schema` 走 `schemaSnapshot`（`packages/shell/src/actions/actions.ts`），
与 `actions.list(detail=true, origin="ui")` 同源并补 `examples`；**只读快照**，不执行、不写库、不审计。

两个辅助文件都不是校验器：
[`action-output.ts`](../../packages/shell/src/actions/action-output.ts)（24 行）的 `actionErrorText`
把 `message/code/details` 拼成可读文本，`schemaChoices` 只把 `oneOf` 等约束翻成人话，文件注释原话是
「Runtime validation belongs to each action」；[`action-render.ts`](../../packages/shell/src/actions/action-render.ts)
（102 行）是五个纯字符串渲染函数（`renderAuditList/Record/Stats`、`renderActionList/Help`），
不读库、不发事件、不碰注册表，拆出去是因为 `actions.ts` 已贴近 600 行上限（文件头注释）。

## 5. 来源种类：只有四种，automation 和 hook 不是来源

SDK 的 `ActionOrigin` 只有 `"ui" | "agent" | "sync" | "plugin"`
（`packages/sdk/src/index.ts` 的 `ActionOrigin`），
`ALL_ACTION_ORIGINS` 与之一致（`packages/shell/src/actions/origin-access.ts`，
注意它**刻意不从 SDK 运行时导入**，避免装错版本时来源集合跟着变形）。

| 来源 | 谁调进来 | 传入点 | 被谁拦 |
| --- | --- | --- | --- |
| `ui` | 浏览器 RPC | `packages/shell/src/infra/network.ts` 的 `installNetwork` 字面量 | `assertOriginAllowed`；改权限另判 UI 独占 |
| `agent` | `Workbench` 工具 | `packages/shell/src/session/tool.ts` 的 `installWorkbenchTools` | 先 `policy.check` 再 `assertOriginAllowed` |
| `plugin` | `api.call` / `host.call` / `host.invoke` | `packages/shell/src/index.ts` 的 `setupApi`、`host` | 第三个 origin 参数被丢弃，伪装不了 |
| `sync` | **无调用点** | 无 | 同步直接写库，不经过 `invoke` |

`sync` 这一行值得注意：`ALL_ACTION_ORIGINS` 声明了它，但 `grep 'invoke(..., "sync")'` 在 `packages/`
下没有任何命中。同步引擎直接应用远端行
（`packages/shell/src/sync/sync-incoming.ts` 的 `applyIncoming` → `packages/core/src/repo.ts` 的
`applyRemoteUpsert`），
所以「sync 来源」目前只是权限模型里的保留项，插件声明 `origins:["sync"]` 也无人能触发——
排障时别去审计里找 `actor=sync`。

### 5.1 automation 与 hook 最终落到哪种来源

这两个词经常被当成来源，实际它们在分发器外面就已经被归并掉了：

```mermaid
flowchart TD
    Q["一次调用从哪来"] --> Q1{"浏览器 RPC"}
    Q1 -->|"是"| U["origin 等于 ui"]
    Q1 -->|"否"| Q2{"Workbench 工具"}
    Q2 -->|"是"| AG["origin 等于 agent，另过 policy.check"]
    Q2 -->|"否"| Q3{"插件 api.call 或 host.call"}
    Q3 -->|"是"| PL["origin 等于 plugin，第三个参数被丢弃"]
    Q3 -->|"否"| Q4{"自动化规则执行"}
    Q4 -->|"是"| PL2["落成 plugin：createActionExecutor"]
    Q4 -->|"否"| Q5{"事件队列投递订阅"}
    Q5 -->|"是"| PL3["落成 plugin：queryDomain"]
    Q5 -->|"否"| Q6{"钩子 /workbench/hooks"}
    Q6 -->|"是"| HK["不进分发器，直接调插件 handler"]
    Q6 -->|"否"| SY["云同步应用远端行：直接写库，无 origin"]
```

**怎么读**：只有前三条是真正的来源；`Q4`、`Q5` 兜进 `plugin`（自动化与事件队列都是宿主代插件调用，
`packages/shell/src/infra/automation/exec-action.ts` 的 `createActionExecutor`、
`packages/shell/src/infra/event-queue/subscriptions.ts` 的 `queryDomain`）；
`Q6` 完全绕开分发器——hook 是 `/workbench/hooks/*` 的独立前缀路由
（`packages/shell/src/infra/network/hooks.ts` 的 `installHooks`，由 `installNetwork` 调用），
**不过连接门、不写审计**。宿主侧只强制方法 GET/POST（否则 405）、路由匹配（否则 404）、
仅本机回环地址（`127.0.0.1`/`::1`/`::ffff:127.0.0.1`，否则 403「hook is local-only (use a reverse proxy)」）
与请求体上限 1 MiB（否则 413「body too large」）；token/HMAC 等业务鉴权由插件自己负责，
所以它连「来源」这个概念都不参与；`SY` 是同步引擎，直接写库（见上一节）。
想给自动化单独授权时，只能通过 `plugin` 这一档收敛，没有 `automation` 来源可配。

来源生效集合由 `effective()` 计算（`packages/shell/src/actions/origin-access.ts` 的 `effective`），
优先级是 `pinned（代码写死） > 本机 meta 覆盖（坏数据按空集，fail closed） > 声明默认 originsDefault > 空`。
本机覆盖存在 `meta` 表的 `config.wb-shell.actionOrigins.<action>`
（前缀由 `ORIGIN_ACCESS_KEY_PREFIX` 拼出，写入走 `set`）。
`origins` 是声明上界，`originsDefault` 是默认开启子集，用户在 Action 页改的只能落在交集内，
空数组与越界都会被 `set` 拒绝。`actions.setActionOrigins` 自身钉死 `["ui"]`
（`packages/shell/src/actions/actions.ts` 的 `originAccess`），execute 里再判一次
`ctx.origin !== "ui"`（`actions.setActionOrigins` 的 `execute`），绕过 pinned 也改不了。

一处描述与实现的偏差：`Workbench` 工具描述写着「直接调用返回 `ACTION_AGENT_DISABLED`」
（`packages/shell/src/session/tool.ts` 的 `installWorkbenchTools`），但该 code 只出现在
`isPolicyDenied` 白名单（`packages/shell/src/actions/actions.ts`），
**从未被抛出**；agent 越权实际得到 `ACTION_ORIGIN_DENIED`。判错类型以 code 为准。

## 6. 注册表：两层 Map 与 agent 可见面

结构是 `domains: Map<domainId, rec>`，
注册表只有一个写入口 `registerDomain`（实现在 `packages/shell/src/infra/domains/lifecycle.ts` 的
`createDomainLifecycle`，`packages/shell/src/index.ts` 取出后挂到宿主 `WorkbenchHost` 上），
每个 `rec` 里再放 `actions: Map<actionName, def>` 与 `hooks: Map`（`registerDomain` 里建 `rec`）。

```mermaid
flowchart LR
    subgraph ADDON["业务插件进程"]
        DEF["registerDomain"]
        API["setupApi.action"]
        TOOL["installTool 安装 Workbench 工具"]
    end
    subgraph HOST["宿主注册表"]
        DM["domains Map domainId 到 rec"]
        AM["rec.actions Map actionName 到 def"]
        MA["META_ACTIONS"]
        BA["BUILTIN_ACTIONS"]
        AN["actionNames 扁平清单"]
    end
    OA["origin-access.effective"]
    LAM["listActionsMeta / helpActionMeta"]
    INV["invoke"]
    IA["invokeAction"]
    DEF -->|"创建 rec 并 domains.set"| DM
    API -->|"registerAction 后 rec.actions.set"| AM
    DM -->|"遍历取 rec.actions"| AM
    AM -->|"按名去重后并入"| AN
    MA -->|"按名去重后并入"| AN
    BA -->|"按名去重后并入"| AN
    AN -->|"HTTP 归属校验与 agent 清单"| LAM
    OA -->|"过滤 agent 不可见项"| LAM
    TOOL -->|"policy.run 后以 agent 调用"| INV
    INV --> IA
    AM -->|"业务命中"| IA
    MA -->|"元 action 命中"| IA
    BA -->|"内置命中"| IA
```

**怎么读这张图**：左列是写入注册表的三个动作，右列是读取的三条路径；`actionNames()` 是唯一把
两层 Map 摊平成「名字 → 域」的地方，HTTP 归属校验与 agent 清单都从它出发；`effective()` 只影响
「看得见」，不影响「能不能被分发」。

### 6.1 两层 Map 谁持有谁

上图是「数据怎么流」，下面换成「谁装谁」的类型视角——**只有业务 action 在域里，元 action 与内置
action 是平级的顶层表**，这也是为什么 `findActionDef` 必须先查那两张表：

```mermaid
classDiagram
    class 宿主注册表 {
        +Map domains
        +Map META_ACTIONS
        +Map BUILTIN_ACTIONS
    }
    class 域记录 {
        +string id
        +string category
        +Error error
        +Map actions
        +Map hooks
    }
    class 动作定义 {
        +string description
        +object input
        +function execute
        +function render
        +array origins
    }
    class 管理面清单 {
        +string name
        +string domain
        +array params
        +array origins
    }
    宿主注册表 --> 域记录 : domains 一层，domainId 到 rec
    域记录 --> 动作定义 : actions 二层，actionName 到 def
    宿主注册表 --> 动作定义 : META 与 BUILTIN 不进任何域
    域记录 --> 管理面清单 : actionEntry 摊平
    动作定义 --> 管理面清单 : actionEntry 摊平
```

**怎么读**：一层是 `domains`，二层是 `rec.actions`；`META_ACTIONS`/`BUILTIN_ACTIONS` 挂在
`宿主注册表` 上而不是某个 `域记录` 里，所以它们的 `domainId` 只能是常量 `wb-shell`
（`packages/shell/src/actions/actions.ts` 的 `META_DOMAIN`）。`管理面清单` 不是存储结构，
是 `actionEntry()` 每次现算的投影（`packages/shell/src/actions/actions.ts` 的 `actionEntry`），
所以它可以是「同一个 def、两套字段」（`detail` 真假）却永远同源。

注册表的六个行为细节：

1. **域 id 不合法不抛错**：`registerDomain` 先要求 `def` 存在且 `def.id` 匹配 `DOMAIN_ID_RE`，再要求以 `wb-addon-` 开头（所有业务域 id 必须 `wb-addon-<name>`）；任一不满足都 `log(...)` 记一条告警并返回空 dispose，不抛错。
2. **同域重复注册被忽略**：`domains.has(def.id)` 时直接返回已有 dispose，不合并两个 rec。
3. **同域同名 action 静默覆盖**：`rec.actions.set(action, def)`，没有警告、没有审计；后注册者直接接管。
4. **action 名必须带点**：`ACTION_RE` 不匹配直接 throw（`registerAction`）。
5. **`actionNames()` 补全元 action**：遍历各域后按名去重补 `META_ACTIONS`、`BUILTIN_ACTIONS`，元 action 的 `domainId` 记为 `wb-shell`（`packages/shell/src/actions/actions.ts` 的 `actionNames`）。
6. **`installTool` 只装一个工具**：先 `ctx.inject(["planMode"], scope => policy.setPlan(scope.planMode))`，再调 `installWorkbenchTools`（`packages/shell/src/actions/actions.ts` 的 `installTool`）；工具名固定 `Workbench`，参数 `{action, args}`（`packages/shell/src/session/tool.ts` 的 `installWorkbenchTools`）。`actionNames()` 不是工具清单——它不经过 `policy` 过滤，agent 真正看到的是 `actions.list` 的结果。

### 6.2 agent 可见清单怎么算出来

「agent 能看见哪些 action」不是注册表的属性，而是**每次 `actions.list` 现算**的两条与运算：

```mermaid
flowchart LR
    N["注册表里的全部 action"] --> C1["policy.allows name"]
    N --> C2["effective 含 agent"]
    C1 --> AND{"两条都成立"}
    C2 --> AND
    AND -->|"成立"| VIS["agentVisible 为真"]
    AND -->|"不成立"| HID["agentHidden 为真"]
    VIS --> KEEP["listActionsMeta 保留该条"]
    HID --> SKIP["listActionsMeta 跳过该条"]
    KEEP --> OUT["工具列表里出现"]
    SKIP --> OUT2["工具列表里没有，直接调也被拒"]
```

**怎么读**：`C1` 是角色策略（只有两条拦截：角色版本失效、计划模式只读，
`packages/shell/src/session/tool-policy.ts` 的 `rejection`），`C2` 是本机来源开关
（`packages/shell/src/actions/origin-access.ts` 的 `effective`）；两者都在
`agentVisible()` 里与运算（`packages/shell/src/actions/actions.ts` 的 `agentVisible`）。
`listActionsMeta` 里的 `agentHidden` 实际写成 `!agentVisible(...) || !originAccess.allows(..., "agent")`
（`packages/shell/src/actions/actions.ts` 的 `listActionsMeta`）——第二个条件是第一个的
子集，逻辑上等价于 `!agentVisible`，留着只是防御式写法，读代码时不要以为有第三个条件。
注意「跳过」是可逆的：`ui` 视图永远看全量，所以页面能配、能开，agent 下次 `actions.list` 就能看见。

## 7. 排障清单

| 现象 | 先看哪里 | 判据 |
| --- | --- | --- |
| 404 业务插件未注册该 action | `actionNames()` 与 URL 域 | action 名与域必须同时匹配，`packages/shell/src/infra/network.ts` 的 `installNetwork` |
| 500 且 error 带 `ACTION_ORIGIN_DENIED` | `effective()` 与 `origins` | 来源不在生效集合，`packages/shell/src/actions/actions.ts` 的 `originDeniedError` |
| 非 `ui` 调 `actions.setActionOrigins` 被拒 | 预期行为：来源已 pinned 为 `["ui"]`，在来源白名单就返回 `ACTION_ORIGIN_DENIED`（不是 `ACTION_UI_ONLY`） | `packages/shell/src/actions/actions.ts` 的 `createActions`（`pinned`）、`assertOriginAllowed` 与 `actions.setActionOrigins` 的 `execute` 内层防线 |
| agent 列表少一个 action | `policy.allows` + `origins` 含 `agent` | 两个条件同时成立才可见，`packages/shell/src/actions/actions.ts` 的 `agentVisible` |
| 审计查不到这次调用 | 排除名单 / 只读开关 | `capabilities./actions./audit.` 与只读默认不记，`packages/shell/src/actions/actions.ts` 的 `invoke`、`packages/shell/src/infra/audit.ts` 的 `record` |
| 审计里有 `ok=0` 但调用成功返回 | 入参告警 | 默认 warn 模式先记一条再继续，`packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid` |
| agent 说「返回 ACTION_AGENT_DISABLED」 | 工具描述过期 | 实际抛的是 `ACTION_ORIGIN_DENIED`，`packages/shell/src/session/tool.ts` 的 `installWorkbenchTools` |

本章与 `05-Action机制.md` 引用的是同一批符号（`invoke`、`invokeAction`、`installNetwork`）；
改动分发器源码后请两篇一起重核。
