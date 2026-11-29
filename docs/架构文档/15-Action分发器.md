# 15 Action 分发器

> 本章回答：浏览器敲下 `POST /workbench/api/domains/:domainId/actions/:action` 之后，
> 请求怎样进入宿主、来源怎样被钉成 `ui`、`invoke` 与 `invokeAction` 各做什么、
> 失败与拒绝分别往 `audit_log` 写什么、注册表长什么样、agent 又能看见多少。
> 权限模型与审计存储另见 [09 权限、审计与安全](../09-权限审计与安全.md)。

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

**怎么读这张图**：`workbench-http` 是 HTTP 边界；`invoke` 是唯一的审计采集点，
`invokeAction` 是唯一的分发点，两者不是同一个函数。来源在 `WH->>IN` 这一步以字面量固定。

## 1. HTTP 入口：来源在调用点被钉死

宿主用一个前缀处理器接管整个 `/workbench/api`，注册点在
[`packages/shell/src/infra/network.ts:230-235`](../../../packages/shell/src/infra/network.ts#L230-L235)：
`ctx.webServer.register({ kind: "prefix", path: "/workbench/api", handler })`，
包在 `ctx.effect(...)` 里（[`:229`](../../../packages/shell/src/infra/network.ts#L229)），插件卸载时自动撤销。

每个请求先过 DSH 的连接门 `ctx.connection?.requestRejection?.(req)`
（[`network.ts:235-240`](../../../packages/shell/src/infra/network.ts#L235-L240)）：返回非 `undefined` 时
直接以该状态码结束，响应体固定 `{ ok:false, error:"connection rejected" }`，路由与业务代码一行都不执行。
请求体由 `bodyOf()` 读成 JSON（[`:244-252`](../../../packages/shell/src/infra/network.ts#L244-L252)），
**JSON 解析失败不报 400**，而是静默变成 `{}` 继续——「参数丢了」不会表现为 HTTP 错误，
而是 action 自己报缺参。备份导入另走 `rawBodyOf()`，默认上限 64MB（[`:253-262`](../../../packages/shell/src/infra/network.ts#L253-L262)）。

action 分支只有一条正则（[`network.ts:419-435`](../../../packages/shell/src/infra/network.ts#L419-L435)），四步：

1. `/^\/domains\/([^/]+)\/actions\/([^/]+)$/` 命中且方法为 `POST`；
2. `actionNames().find(a => a.name === action)` 查归属域（[`:423`](../../../packages/shell/src/infra/network.ts#L423)），与 URL 的 `:domainId` 不一致就 404，文本「业务插件未注册该 action：…」（[`:424-426`](../../../packages/shell/src/infra/network.ts#L424-L426)）。**action 存在但域写错，与 action 不存在返回完全一样**，不泄露别的域有什么；
3. `await invoke(action, body, "ui")`（[`:428`](../../../packages/shell/src/infra/network.ts#L428)）——`origin` 是字面量，请求体里没有任何字段能覆盖它；
4. 成功返回 `200 { ok:true, result, text }`（[`:429`](../../../packages/shell/src/infra/network.ts#L429)）。

整个 handler 外面只有一个 `try/catch`，catch 里 `send(500, { ok:false, error: actionErrorText(e) })`
（[`network.ts:611`](../../../packages/shell/src/infra/network.ts#L611)）。因此：

| 情形 | HTTP 状态 | 响应体 |
| --- | --- | --- |
| action 成功 | 200 | `{ok:true, result, text}` |
| 域与 action 不匹配 | 404 | `{ok:false, error:"业务插件未注册该 action：…"}` |
| 来源被拒 / UI 独占 / 业务校验失败 / 任何 throw | **500** | `{ok:false, error: actionErrorText(e)}` |
| 被连接门拒绝 | requestRejection 给的状态码 | `{ok:false, error:"connection rejected"}` |

注意第 3 行：**界面 RPC 不区分 4xx 与 5xx**，`ACTION_ORIGIN_DENIED`、`ACTION_UI_ONLY` 和
「参数不合法」都落到 500。前端只能读 `error`（`actionErrorText` 会拼上 `code：`，见
[`action-output.ts:2-8`](../../../packages/shell/src/actions/action-output.ts#L2-L8)），不能只看状态码。

## 2. invoke：只有拦截与审计

`invoke` 在 [`actions.ts:401-438`](../../../packages/shell/src/actions/actions.ts#L401-L438)，函数体三段：

- **判定要不要审计**：`const audited = !/^(capabilities|actions|audit)\./.test(action)`（[`:404`](../../../packages/shell/src/actions/actions.ts#L404)）。这三类 action 要么是自举元信息、要么是审计自己，记了会自我循环。
- **成功写一条**：`audit.record({ action, domain: out.domainId, actor: origin, ok:true, args,result: out.text, durationMs })`（[`:409-417`](../../../packages/shell/src/actions/actions.ts#L409-L417)）。
- **失败写一条再原样抛**：`deniedByPolicy = isPolicyDenied(e)`（[`:37-41`](../../../packages/shell/src/actions/actions.ts#L37-L41)），只有 `audited || deniedByPolicy` 才写（[`:425-435`](../../../packages/shell/src/actions/actions.ts#L425-L435)）；权限拒绝即使命中排除名单也强制 `force:true`，否则「谁试图越权」查不到。

两个容易踩的时序事实：审计是**事后**写的——`execute` 返回之后或 catch 里，长耗时 action 在跑的过程中
审计表是空的，进程崩在中途也不留记录；审计写失败会被吞掉并返回 null
（[`audit.ts:292-338`](../../../packages/shell/src/infra/audit.ts#L292-L338)），**不影响业务结果**。

写入的表是 `audit_log`（建表 [`audit.ts:259-275`](../../../packages/shell/src/infra/audit.ts#L259-L275)），
字段与三种场景：

| 场景 | `audit_log` 里的值 |
| --- | --- |
| 成功 | `ok=1`、`actor=origin`、`action`、`domain=out.domainId`、`args`、`result=out.text`、`duration_ms` |
| 业务失败 | `ok=0`、`error=actionErrorText(e)`、`domain` 用 `findActionDef` 反查、`args` 照写 |
| 来源拒绝 | 同业务失败，但 `force=true`；即使 action 属于 `actions.*` 也落库 |
| `audit./actions./capabilities.` 成功 | **不写** |
| 只读 action 成功 | 默认不写；`meta.audit.recordReads` 打开后才写（[`audit.ts:298`](../../../packages/shell/src/infra/audit.ts#L298)） |

脱敏在同一处：敏感键（`SECRET_KEY`，[`audit.ts:31`](../../../packages/shell/src/infra/audit.ts#L31)）整体替换成 `***`，
文本 2000 字、参数 12000 字、结果 4000 字截断（[`audit.ts:17-28`](../../../packages/shell/src/infra/audit.ts#L17-L28)）。

## 3. invokeAction：真正的分发顺序

`invokeAction` 在 [`actions.ts:440-491`](../../../packages/shell/src/actions/actions.ts#L440-L491)，顺序是固定契约：

1. **agent 先过工具策略**：`if (origin === "agent") policy.check(action)`（[`:444`](../../../packages/shell/src/actions/actions.ts#L444)），入口是角色版本失效与计划模式只读，抛 `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY`（[`tool-policy.ts:18-32`](../../../packages/shell/src/session/tool-policy.ts#L18-L32)）。
2. **所有来源过来源白名单**：`assertOriginAllowed(action, origin)`（[`:445`](../../../packages/shell/src/actions/actions.ts#L445)，实现 [`:75-80`](../../../packages/shell/src/actions/actions.ts#L75-L80)）。它用 `findActionDef` 找定义；**找不到就放行**，让未知 action 报「没有业务插件注册」而不是误报权限。
3. **四个内置 action 特殊分支**：`capabilities.list/get`（[`:446-453`](../../../packages/shell/src/actions/actions.ts#L446-L453)）、`actions.list/help`（[`:454-461`](../../../packages/shell/src/actions/actions.ts#L454-L461)），`domainId` 一律记 `wb-shell`。
4. **元 action**：`META_ACTIONS.get(action)`（[`:462-473`](../../../packages/shell/src/actions/actions.ts#L462-L473)），`ctx.emit` 的 `domainId` 固定 `wb-shell`。
5. **业务 action**：遍历 `domains.values()`，`rec.actions.get(action)` 命中就执行（[`:474-487`](../../../packages/shell/src/actions/actions.ts#L474-L487)），结果过 `decorateSchemaResult`（[`:481`](../../../packages/shell/src/actions/actions.ts#L481)）。
6. **旧名兜底**：`LEGACY_ACTION_ALIASES`（[`:488-489`](../../../packages/shell/src/actions/actions.ts#L488-L489)），如 `host.automation.*` → `automation.*`（别名表 [`:67`](../../../packages/shell/src/actions/actions.ts#L67) 建立）。
7. 全部落空才抛「没有业务插件注册 action：…」（[`:490`](../../../packages/shell/src/actions/actions.ts#L490)）。

分发是「遍历域找第一个命中」，`findActionDef`（[`:238-248`](../../../packages/shell/src/actions/actions.ts#L238-L248)）
的顺序是 `BUILTIN_ACTIONS` → `META_ACTIONS` → 各域。对正常注册（全局唯一 action 名）结果一致，
但**宿主没有全局唯一性校验**：`registerAction` 只校验名字格式
（[`index.ts:338-344`](../../../packages/shell/src/index.ts#L338-L344)），两个域注册同名 action 时
谁先进入 `domains` 谁生效。插件命名一律带域前缀（`tasks.*`、`sites.*`）就是为了绕开这个坑。

**没有 `enabled=false` 这条分支**：`invoke` 从不检查域或 action 的 `enabled`。`enabled` 只出现在
域公开信息里，值是 `rec.error === null`（[`index.ts:174`](../../../packages/shell/src/index.ts#L174)、
[`:499`](../../../packages/shell/src/index.ts#L499)），表示 `setup` 是否抛过错，**不参与分发**。
`setup` 中途抛错时已注册的 action 仍可被调用，只是域在列表里显示为不可用。

## 4. schema：声明不是校验

**宿主从不校验参数**。全仓 grep `ajv`、`validateArgs`、`validateInput`、`JSONSchema` 均无命中；
`def.input` 只被当数据搬运：`actionParams` 从 `input.properties` 与 `input.required` 摘出
`props/required`（[`actions.ts:250-258`](../../../packages/shell/src/actions/actions.ts#L250-L258)），
供 `actions.list/help` 与 agent 工具描述使用。真正的校验在插件 `execute` 里。

Action 页的 schema 也不经过宿主接口，而是插件注册 `<前缀>.actionSchema` 自己返回
（示例 [`packages/addons/tasks/lib/index.js:61-79`](../../../packages/addons/tasks/lib/index.js#L61-L79)）；
宿主只在它被调用时补来源字段（`decorateSchemaResult`，
[`actions.ts:497-523`](../../../packages/shell/src/actions/actions.ts#L497-L523)）：给每条补
`actionOrigins`，ui 视图补全插件漏列的条目，agent 视图只留仍可调的。

| 问题 | 答案 | 证据 |
| --- | --- | --- |
| 参数类型错返回什么？ | 插件自己抛的业务异常，经 HTTP 变 500；**不存在 schema 校验失败这一分支** | [`network.ts:611`](../../../packages/shell/src/infra/network.ts#L611) |
| `input` 写错会怎样？ | 不影响执行，只影响 help 与 Action 页显示 | [`actions.ts:250-258`](../../../packages/shell/src/actions/actions.ts#L250-L258) |
| schema 从哪读？ | `actions.list/help`、工具描述、插件 `.actionSchema`、`GET /workbench/api/schema` | [`actions.ts:287-380`](../../../packages/shell/src/actions/actions.ts#L287-L380)、[`network.ts:333-341`](../../../packages/shell/src/infra/network.ts#L333-L341) |

`GET /workbench/api/schema` 走 `schemaSnapshot`（[`actions.ts:529-542`](../../../packages/shell/src/actions/actions.ts#L529-L542)），
与 `actions.list(detail=true, origin="ui")` 同源并补 `examples`；**只读快照**，不执行、不写库、不审计。

两个辅助文件都不是校验器：
[`action-output.ts`](../../../packages/shell/src/actions/action-output.ts)（24 行）的 `actionErrorText`
把 `message/code/details` 拼成可读文本，`schemaChoices` 只把 `oneOf` 等约束翻成人话，文件注释原话是
「Runtime validation belongs to each action」；[`action-render.ts`](../../../packages/shell/src/actions/action-render.ts)
（102 行）是五个纯字符串渲染函数（`renderAuditList/Record/Stats`、`renderActionList/Help`），
不读库、不发事件、不碰注册表，拆出去是因为 `actions.ts` 已贴近 600 行上限（文件头注释）。

## 5. 来源种类：只有四种，automation 和 hook 不是来源

SDK 的 `ActionOrigin` 只有 `"ui" | "agent" | "sync" | "plugin"`
（[`packages/sdk/src/index.ts:28-31`](../../../packages/sdk/src/index.ts#L28-L31)），
`ALL_ACTION_ORIGINS` 与之一致（[`origin-access.ts:23`](../../../packages/shell/src/actions/origin-access.ts#L23)）。

| 来源 | 谁调进来 | 传入点 | 被谁拦 |
| --- | --- | --- | --- |
| `ui` | 浏览器 RPC | [`network.ts:428`](../../../packages/shell/src/infra/network.ts#L428) 字面量 | `assertOriginAllowed`；改权限另判 UI 独占 |
| `agent` | `Workbench` 工具 | [`tool.ts:73`](../../../packages/shell/src/session/tool.ts#L73) | 先 `policy.check` 再 `assertOriginAllowed` |
| `plugin` | `api.call` / `host.call` / `host.invoke` | [`index.ts:403-404`](../../../packages/shell/src/index.ts#L403-L404)、[`:542-544`](../../../packages/shell/src/index.ts#L542-L544) | 第三个 origin 参数被丢弃，伪装不了 |
| `sync` | **无调用点** | 无 | 同步直接写库，不经过 `invoke` |

`sync` 这一行值得注意：`ALL_ACTION_ORIGINS` 声明了它，但 `grep 'invoke(..., "sync")'` 在 `packages/`
下没有任何命中。同步引擎直接应用远端行（[`packages/core/src/repo.ts:62-124`](../../../packages/core/src/repo.ts#L62-L124)），
所以「sync 来源」目前只是权限模型里的保留项，插件声明 `origins:["sync"]` 也无人能触发——
排障时别去审计里找 `actor=sync`。

「automation」「hook」不是 action 来源：自动化执行固定用 `"plugin"`
（[`packages/shell/src/infra/automation/exec-action.ts:178`](../../../packages/shell/src/infra/automation/exec-action.ts#L178)），
事件队列投递也固定 `"plugin"`
（[`packages/shell/src/infra/event-queue.ts:389-401`](../../../packages/shell/src/infra/event-queue.ts#L389-L401)）；
hook 是 `/workbench/hooks/*` 的 HTTP 入口（[`network.ts:161-225`](../../../packages/shell/src/infra/network.ts#L161-L225)），
进的是插件注册的 handler，不是分发器。

来源生效集合由 `effective()` 计算（[`origin-access.ts:125-135`](../../../packages/shell/src/actions/origin-access.ts#L125-L135)），
优先级是 `pinned（代码写死） > 本机 meta 覆盖（坏数据按空集，fail closed） > 声明默认 originsDefault > 空`。
本机覆盖存在 `meta` 表的 `config.wb-shell.actionOrigins.<action>`
（前缀 [`:33`](../../../packages/shell/src/actions/origin-access.ts#L33)，写入 [`:145-164`](../../../packages/shell/src/actions/origin-access.ts#L145-L164)）。
`origins` 是声明上界，`originsDefault` 是默认开启子集，用户在 Action 页改的只能落在交集内，
空数组与越界都会被 `set` 拒绝。`actions.setActionOrigins` 自身钉死 `["ui"]`
（[`actions.ts:32`](../../../packages/shell/src/actions/actions.ts#L32)），execute 里再判一次
`ctx.origin !== "ui"`（[`:176`](../../../packages/shell/src/actions/actions.ts#L176)），绕过 pinned 也改不了。

agent 的可见面是两条与运算：`policy.allows(name)` 且 `effective()` 含 `agent`
（`agentVisible`，[`actions.ts:70-72`](../../../packages/shell/src/actions/actions.ts#L70-L72)），
`actions.list`（[`:294-295`](../../../packages/shell/src/actions/actions.ts#L294-L295)）与
`.actionSchema` 的 agent 视图都据此过滤（[`:519-521`](../../../packages/shell/src/actions/actions.ts#L519-L521)）。

一处描述与实现的偏差：`Workbench` 工具描述写着「直接调用返回 `ACTION_AGENT_DISABLED`」
（[`tool.ts:15`](../../../packages/shell/src/session/tool.ts#L15)），但该 code 只出现在
`isPolicyDenied` 白名单（[`actions.ts:40`](../../../packages/shell/src/actions/actions.ts#L40)），
**从未被抛出**；agent 越权实际得到 `ACTION_ORIGIN_DENIED`
（[`:44-51`](../../../packages/shell/src/actions/actions.ts#L44-L51)）。判错类型以 code 为准。

## 6. 注册表：两层 Map 与 agent 可见面

注册表只有一个写入口 `registerDomain`（[`index.ts:345-480`](../../../packages/shell/src/index.ts#L345-L480)），
结构是 `domains: Map<domainId, rec>`（[`:115`](../../../packages/shell/src/index.ts#L115)），
每个 `rec` 里再放 `actions: Map<actionName, def>` 与 `hooks: Map`（[`:362`](../../../packages/shell/src/index.ts#L362)）。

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
    DEF -->|创建 rec 并 domains.set| DM
    API -->|registerAction 后 rec.actions.set| AM
    DM -->|遍历取 rec.actions| AM
    AM -->|按名去重后并入| AN
    MA -->|按名去重后并入| AN
    BA -->|按名去重后并入| AN
    AN -->|HTTP 归属校验与 agent 清单| LAM
    OA -->|过滤 agent 不可见项| LAM
    TOOL -->|policy.run 后以 agent 调用| INV
    INV --> IA
    AM -->|业务命中| IA
    MA -->|元 action 命中| IA
    BA -->|内置命中| IA
```

**怎么读这张图**：左列是写入注册表的三个动作，右列是读取的三条路径；`actionNames()` 是唯一把
两层 Map 摊平成「名字 → 域」的地方，HTTP 归属校验与 agent 清单都从它出发；`effective()` 只影响
「看得见」，不影响「能不能被分发」。

注册表的六个行为细节：

1. **域 id 不合法不抛错**：不匹配 `DOMAIN_ID_RE`（[`index.ts:72`](../../../packages/shell/src/index.ts#L72)）时`registerDomain` 返回空 dispose，静默不注册（[`:346-349`](../../../packages/shell/src/index.ts#L346-L349)）。
2. **同域重复注册被忽略**：`domains.has(def.id)` 时直接返回已有 dispose，不合并两个 rec（[`:350-353`](../../../packages/shell/src/index.ts#L350-L353)）。
3. **同域同名 action 静默覆盖**：`rec.actions.set(action, def)`（[`:343`](../../../packages/shell/src/index.ts#L343)），没有警告、没有审计；后注册者直接接管。
4. **action 名必须带点**：`ACTION_RE`（[`:73`](../../../packages/shell/src/index.ts#L73)）不匹配直接 throw（[`:338-344`](../../../packages/shell/src/index.ts#L338-L344)）。
5. **`actionNames()` 补全元 action**：遍历各域后按名去重补 `META_ACTIONS`、`BUILTIN_ACTIONS`，元 action 的 `domainId` 记为 `wb-shell`（[`actions.ts:382-399`](../../../packages/shell/src/actions/actions.ts#L382-L399)）。
6. **`installTool` 只装一个工具**：先 `ctx.inject(["planMode"], scope => policy.setPlan(scope.planMode))`，再调 `installWorkbenchTools`（[`actions.ts:582-585`](../../../packages/shell/src/actions/actions.ts#L582-L585)）；工具名固定 `Workbench`，参数 `{action, args}`（[`tool.ts:5-33`](../../../packages/shell/src/session/tool.ts#L5-L33)）。`actionNames()` 不是工具清单——它不经过 `policy` 过滤，agent 真正看到的是 `actions.list` 的结果。

## 7. 排障清单

| 现象 | 先看哪里 | 判据 |
| --- | --- | --- |
| 404 业务插件未注册该 action | `actionNames()` 与 URL 域 | action 名与域必须同时匹配，[`network.ts:424-426`](../../../packages/shell/src/infra/network.ts#L424-L426) |
| 500 且 error 带 `ACTION_ORIGIN_DENIED` | `effective()` 与 `origins` | 来源不在生效集合，[`actions.ts:44-51`](../../../packages/shell/src/actions/actions.ts#L44-L51) |
| 500 且 error 带 `ACTION_UI_ONLY` | 是否从 agent/插件改权限 | 只有 `ui` 能改，[`actions.ts:176`](../../../packages/shell/src/actions/actions.ts#L176) |
| agent 列表少一个 action | `policy.allows` + `origins` 含 `agent` | 两个条件同时成立才可见，[`actions.ts:70-72`](../../../packages/shell/src/actions/actions.ts#L70-L72) |
| 审计查不到这次调用 | 排除名单 / 只读开关 | `capabilities./actions./audit.` 与只读默认不记，[`actions.ts:404`](../../../packages/shell/src/actions/actions.ts#L404)、[`audit.ts:298`](../../../packages/shell/src/infra/audit.ts#L298) |

本章行号以当前 `packages/shell/src` 为准；`05-Action机制.md` 里 `actions.ts:377`、`network.ts:409` 等是历史行号。
