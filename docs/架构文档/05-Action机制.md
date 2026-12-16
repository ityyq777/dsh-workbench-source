# 05 Action 机制

> 本章回答：一个「业务动作」怎样被定义、注册、发现和调用；`execute` 拿到的 `ctx` 有什么；
> 返回值怎样变成界面上的一块内容；界面、agent、插件三条入口为什么最终都落在同一个分发函数上，
> 而失败时又分别是谁抛的错。
> 权限判定与审计留痕的细节在[09 权限、审计与安全](09-权限审计与安全.md)，本章只讲机制。

## 1. 一个 action 是什么

action 是工作台里**唯一可被外部调用的业务入口**。它有名字（点号命名，例如 `tasks.create`）、
一段 JSON Schema 入参、一个执行函数，可选地有给 agent 看的文本渲染。下面这段只示意结构，
字段含义与真实插件的写法以各插件的 `lib/domain/*.js` 为准。

```js
api.action("tags.create", {
  description: "创建一个标签；同名视为已存在并直接返回原标签。",
  input: {
    type: "object",
    properties: {
      name: { type: "string", description: "标签名，1–40 字" },
      color: { type: "string", description: "可选颜色" },
    },
    required: ["name"],
  },
  examples: [{ name: "待整理" }],
  origins: ["ui", "agent"],          // 上界：只允许界面与 agent
  originsDefault: ["ui"],            // 默认只给界面，agent 需要用户在「Action 权限」页打开
  execute: (args, ctx) => repo.create(args, ctx.origin),
});
```

类型契约是 `packages/sdk/src/index.ts` 的 `DomainActionDef`，执行上下文是同文件的 `DomainActionContext`：

| 字段 | 作用 | 省略时 |
| --- | --- | --- |
| `description` | `actions.list` / Action 权限页 / agent 工具描述都读它 | 空串 |
| `input` | JSON Schema，`actions.help` 与 Action 权限页按它渲染参数 | 空对象 |
| `execute(args, ctx)` | 唯一执行体；`ctx.origin` 是调用来源，`ctx.emit` 广播本域事件 | 必填 |
| `render(result)` | 给 agent 的文本；界面拿结构化的 `result` 自己渲染 | `JSON.stringify` |
| `examples` | `actions.help` 原样返回，帮 agent 自举 | 无 |
| `origins` | 允许的来源上界，见第 6 节 | `ui/plugin/agent`（不含 `sync`） |
| `originsDefault` | 默认启用的来源子集（与 `origins` 取交） | 省略时等于 `origins`；`origins` 显式含 `sync` 时默认也会含 `sync` |

两条容易忽略的语义：

- **`result` 与 `text` 是两个通道**。界面 RPC 返回 `{ ok, result, text }`，视图用 `result`
  做渲染；agent 工具只把 `text` 贴回对话。所以业务结果要可序列化，而 `text` 是给人读的摘要。
- **`input` 是契约，但宿主的校验只是「兜底告警」**。分发口每次调用都会按 `input` 跑一遍
  白名单子集校验（`packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid`），
  默认只 `console.warn` 并写一条审计，**不拦调用**；设 `WB_ACTION_VALIDATE=enforce` 才抛
  `INVALID_ARGS`。业务语义校验仍在 `execute` 里。此外 `actions.help`、Action 权限页的参数表、
  `scripts/audit/audit-actions.mjs` 也都读它；声明了却从不读的字段会被审计脚本当成缺陷抓出来
  （见[规范 02](../AGENTS规范/02-ActionSchema与页面数据.md)）。

### 1.1 一个 action 定义由哪几块构成

字段不是平铺的属性，而是三条职责线：**声明**（description/input/examples）、**执行**
（execute + ctx）、**回执**（result 经 render 变成 text）。下面这张类图按职责分组，不按声明顺序：

```mermaid
classDiagram
    class 动作定义 {
        +string description 人与 agent 共读的说明
        +object input 入参 Schema 契约
        +array examples 自举示例
        +function execute 唯一执行体
        +function render 结果转文本
        +array origins 支持来源上界
        +array originsDefault 默认启用子集
    }
    class 执行上下文 {
        +ActionOrigin origin 调用来源
        +function emit 广播本域事件
    }
    class 分发回执 {
        +unknown result 结构化结果
        +string text 给 agent 的文本
        +string domainId 归属域
    }
    动作定义 --> 执行上下文 : execute 的第二个入参，由分发器注入
    动作定义 --> 分发回执 : result 原样返回，render 决定 text
```

**怎么读**：左边一列只有 `execute` 是必填（`packages/sdk/src/index.ts` 的 `DomainActionDef`），
其余字段都能省；省略后的默认值决定了很多“看起来没配却有效果”的行为。中间的 `执行上下文`
是分发器在调用前现场构造的，插件**不能**通过它改写来源——`origin` 只读，`emit` 的落点是
本域 domainId。右边的 `分发回执` 是 `invokeAction` 的返回值，也是界面 RPC 那三个字段的来源
（`packages/shell/src/actions/actions.ts` 的 `invokeAction`）。

## 2. 注册：三种 action 同表

宿主把 action 分成三张表，但**发现与分发走同一套**，所以界面与 agent 都不需要知道
某个名字到底是谁注册的。

| 类别 | 注册方式 | 归属 domain | 例子 |
| --- | --- | --- | --- |
| 业务 action | 插件在 `setup(api)` 里 `api.action(name, def)` | 插件自己的 `wb-addon-*` | `tasks.create`、`mail.onEvent` |
| 宿主元 action | 宿主内部 `META_ACTIONS.set(name, def)` | 固定 `wb-shell` | `audit.list`、`wb.eventReplay`、`wb.configSet`、`wb.configCenterSet` |
| 宿主内置 action | `BUILTIN_ACTIONS`，`invokeAction` 最前面特殊分发 | 固定 `wb-shell` | `capabilities.list`、`actions.help` |

业务 action 的注册链只有三层：

```mermaid
flowchart LR
    P["插件 apply(ctx)"] -->|"ctx.effect 包住"| R["host.registerDomain(def)"]
    R --> S["def.setup(api)"]
    S -->|"注册 action 定义"| M["rec.actions.set(name, def)"]
    M --> L["actions.list / actions.help / Action 权限页"]
    L --> D["invoke(action, args, origin)"]
```

**怎么读**：`registerDomain` 与 `registerAction` 的实现都在
`packages/shell/src/infra/domains/lifecycle.ts` 的 `createDomainLifecycle`
（`packages/shell/src/index.ts` 只取出 `registerDomain` 暴露到宿主）；非法名字（不满足
`ACTION_RE`）由 `registerAction` 直接抛错，setup 失败会让整个域进入错误态（`rec.error` 非空，`publicInfo` 的 `enabled`
随之为 false）。
`ctx.effect` 是反注册的锚点：插件被卸载时整个 `rec` 从 `domains` 删掉，action 也随之消失
（`packages/shell/src/infra/domains/lifecycle.ts` 的 `registerDomain` 返回的清理函数）。

- 同域同名 action 后注册的覆盖先注册的（`Map.set` 语义）；**跨域没有全局唯一性校验**，
  宿主不会拒绝跨域重名：分发时按 `findActionDef` 的固定顺序取第一个命中（
  `packages/shell/src/actions/actions.ts` 的 `findActionDef`：内置 → 元 action → 按 `domains`
  插入顺序各业务域），所以跨域同名时先进入 `domains` 的域生效，后面的同名 action 会被遮蔽。
  业务域名里带域前缀（`tasks.*`、`mail.*`）是避免撞名的约定，不是宿主强制的约束。
- `BUILTIN_ACTIONS` 里的 `execute` 一律抛「内置 action 由宿主特殊分发」
  （`packages/shell/src/actions/builtin-actions.ts` 的 `BUILTIN_ACTIONS`）：
  它们不能进 `META_ACTIONS`，否则会被元 action 的通用分支吃掉，而又必须出现在
  `actions.list({ domain: "wb-shell" })` 里。

## 3. 发现：四条入口，同一份 schema

发现入口不执行业务逻辑，只读注册表：

| 入口 | 实现 | 谁用 | 差异 |
| --- | --- | --- | --- |
| `actions.list` | `packages/shell/src/actions/actions.ts` 的 `listActionsMeta` | Action 权限页、数据页、agent 自举 | `origin=agent` 时按可见性过滤；`detail:true` 才返回 `params`/`origins*` 全量 |
| `actions.help` | `packages/shell/src/actions/actions.ts` 的 `helpActionMeta` | agent 查真实字段与示例 | agent 调一个对自己不可见的 action 会直接抛 `ACTION_ORIGIN_DENIED` |
| `GET /workbench/api/schema` | `packages/shell/src/infra/network.ts` 的 `installNetwork` → `packages/shell/src/actions/actions.ts` 的 `schemaSnapshot` | 调试、快照测试 | 只读、不收参数、不写库、不记审计 |
| Workbench 工具 | `packages/shell/src/session/tool.ts` 的 `installWorkbenchTools` | agent 真正调用 | 参数先剔除 `TRAP_FIELDS`，字段说明来自 `actions.help` |

四条入口共享同一个 `actionEntry()`（`packages/shell/src/actions/actions.ts` 的 `actionEntry`），
所以「一个 action 长什么样」不会因为入口不同而漂移。来源权限字段（`origins` /
`originsDeclared` / `originsDefault` / `originsSource`）由 `actionEntry()` 一并给出，Action
权限页那一排开关就来自这里。

> 2026-12 起插件不再注册 `<域>.actionSchema` 自证清单，宿主的 `decorateSchemaResult()`
> 装饰也一并删除：Action 权限页直接读 `actions.list(detail=true)`，少一层要同步的副本。

### 3.1 同一份 schema，四种消费面

入口只有两个（`actions.list` / `actions.help`）加一个只读快照，但**消费面**有四个：
页面、agent 自举、agent 调用、调试快照。差别全部在「过滤」和「取多少字段」上，数据源是同一份：

```mermaid
flowchart LR
    REG["注册表：domains Map 下的 rec.actions Map"] --> ENT["actionEntry：name/description/params/input/origins*"]
    ENT --> LV1["actions.list：origin=ui 全量视图"]
    ENT --> LV2["actions.list：origin=agent 过滤视图"]
    ENT --> HP["actions.help：单个 action 的字段与示例"]
    ENT --> SC["schemaSnapshot：detail 全量补 examples"]
    LV1 --> PAGE["Action 权限页 / 数据页"]
    LV2 --> BOOT["agent 自举：先看有哪些 action"]
    HP --> CALL["agent 调用：确认真实字段"]
    SC --> DBG["GET /workbench/api/schema 只读快照"]
    LV2 --> FILTER["过滤条件：policy.allows 且 effective 含 agent"]
    FILTER --> LV2
```

**怎么读**：`FILTER` 是唯一会改变结果集的环节，其余三个出口都是「原样投影」
（`packages/shell/src/actions/actions.ts` 的 `listActionsMeta` 算 `agentHidden`，
`origin === "agent"` 时跳过隐藏项）。
注意 `detail` 的默认值是 `false`：页面第一屏拿精简字段，点进某个 action 才要全量
（`packages/shell/src/actions/actions.ts` 的 `listActionsMeta`）。`schemaSnapshot` 走的是
`detail:true` + `ui` 视图（`packages/shell/src/actions/actions.ts` 的 `schemaSnapshot`），
所以快照里一定能看到 `origins`，但永远看不到“对 agent 隐藏”这一层——它是给调试用的静态视图。

## 4. 分发：一条 invoke 管所有来源

所有调用最终都进 `invoke(action, args, origin)`（`packages/shell/src/actions/actions.ts` 的 `invoke`），
它的外层只做两件事：**来源拦截**与**审计留痕**；真正的分发在 `invokeAction`。

```mermaid
sequenceDiagram
    participant V as 界面 / agent / 插件
    participant E as 入口
    participant I as invoke()
    participant A as invokeAction()
    participant X as action.execute()
    participant D as SQLite
    V->>E: 调用请求
    E->>I: action, args, origin
    I->>A: 交给分发器
    A->>A: assertOriginAllowed(来源白名单)
    A->>X: 内置 / 元 action / 业务域 execute(args, ctx)
    X->>D: 业务读写（自己开事务）
    X-->>A: result
    A-->>I: { result, text, domainId }
    I->>D: audit.record(成功或失败)
    I-->>V: { ok, result, text }
```

**怎么读**：这张图是**时序**视角，只画成功路径的骨架；`invoke` 与 `invokeAction` 之间其实还夹着
`policy.check`（仅 agent）与 `assertArgsValid` 两道门，失败时在 `A->>A` 位置就返回、不会走到
`execute`（见 [§5.1](#51-一次调用可能在哪一步失败) 的错误分类图与 [15 章](15-Action分发器.md) 的
严格顺序图）。`origin` 在第 2 步就已经是常量字面量，不是从参数里读的——这是整套来源模型的基石。

三个入口怎样确定 `origin`：

- **界面**：`POST /workbench/api/domains/:id/actions/:action`，`packages/shell/src/infra/network.ts` 的 `installNetwork`
  固定传 `"ui"`；只允许调本域注册的 action（先核对 `actionNames()` 里的归属，不属于该域直接 404）。
- **agent**：Workbench 工具的 `execute`（`packages/shell/src/session/tool.ts` 的 `installWorkbenchTools`）
  固定传 `"agent"`；没有命名空间的旧调用会被映射成 `tasks.*`，并提示被忽略的顶层字段。
- **插件**：`api.call(...)`、`host.call(...)`、`host.invoke(...)` 全部固定 `"plugin"`
  （`packages/shell/src/index.ts` 的 `setupApi` 与 `host`）。
  插件无法把自己伪装成 ui 或 agent。

分发顺序（`invokeAction`，与源码行顺序一致）：

1. `origin === "agent"` 时先过 `policy.check()`：角色版本失效、计划模式只读都会在这里被拒
   （`packages/shell/src/actions/actions.ts` 的 `invokeAction`）；
2. `assertOriginAllowed()` 按**生效**来源集合拦一次；
3. `assertArgsValid()` 按 `input` 跑兜底校验（`packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid`）；
4. 四个内置 action 由特殊分支处理：`capabilities.list/get`、`actions.list/help`；
5. 元 action 从 `META_ACTIONS` 里取 `execute`，`ctx.emit` 的 domainId 是 `wb-shell`；
6. 业务 action 遍历 `domains`，取第一个命中域的 `def.execute`；
7. 别名表兜底一次递归（`automation.*` 从 `host.automation.*` 建别名），
   都没有则抛「没有业务插件注册 action」。

**入参校验只做“兜底告警”，不做业务校验**。第 3 步的子集（type/enum/required/items/…
`packages/shell/src/actions/validate-args.ts` 的 `validateArgs`）是为了让
“schema 与实际调用漂移”留下可查的痕迹：默认 `warn` 模式先 `console.warn` 再写一条
`ok:false` 的审计（`packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid`），
`WB_ACTION_VALIDATE=enforce` 才抛 `INVALID_ARGS`。另有一层与 schema 无关的清理：Workbench 工具会剔除
一批旧版“看起来通用、实际没人接”的字段（`TRAP_FIELDS`，写在 `packages/shell/src/session/tool.ts` 里），
并在返回文本顶部列出被忽略项，避免静默丢参。业务语义校验仍由插件在 `execute` 里完成——这也是
`actions.help` 必须准确的原因。

HTTP 入口、审计写入时机、来源校验与注册表覆盖语义的逐行取证见 [专题 15：Action 分发器](15-Action分发器.md)。

插件配置的读写也走这套分发：`wb.configCenter*` 是宿主元 action（`Domains`/`Get`/`Set`/`Reset` 与
四个方案动作），插件旧有的 `configGet`/`configSet` 等只作为转调宿主的兼容层保留一个版本。

准备动手改分发顺序、校验位置或审计写入时，先读
[专题 15 Action 分发器](15-Action分发器.md)：它把一条 `invoke` 从入口到回执的每一步、
每一步的源码位置与失败语义都摊开了。

## 5. 返回值、渲染与错误

| 场景 | 约定 |
| --- | --- |
| 界面渲染 | 拿 `result`；`text` 只用于日志或纯文本场景 |
| agent 输出 | 用 `render(result)`；缺省 `JSON.stringify` 一行 |
| 业务校验失败 | `execute` 里 `throw new Error("可读原因")`；界面 RPC 返回 `{ ok:false, error }` |
| agent 可见的错误 | `actionErrorText()`（`packages/shell/src/actions/action-output.ts`）会保留 `code` 与 `details` 字段，便于区分“参数错”和“被权限挡下” |
| 权限类错误 | `code = ACTION_ORIGIN_DENIED`，并带 `details`（action、origin、allowed）；`ACTION_UI_ONLY` 当前只是 `actions.setActionOrigins` 内层兜底、标准分发不可达，见 09 章 |

### 5.1 一次调用可能在哪一步失败

进入 action 路由后的错误来源有六处，**只有第一处在 HTTP 路由层，其余五处都在 `invoke` 的 try 里**，
所以进入 action 路由后只可能返回 404 或 500 两种状态码，真正的区分靠 `error` 文本里的 `code`。
在这之前还有连接门：`/workbench/api` 的 handler 在执行路由前先调
`ctx.connection?.requestRejection?.(req)`，非 `undefined` 时直接以该状态码返回
`{ ok:false, error:"connection rejected" }`，不进 `invoke`、不写审计（见 [15 章](15-Action分发器.md) §1）：

```mermaid
flowchart TD
    H["POST /workbench/api/domains/:id/actions/:name"] --> G{"connection.requestRejection 通过"}
    G -->|"否"| EREJ["requestRejection 给的状态码：connection rejected，不进 invoke"]
    G -->|"是"| R1{"域存在且 action 属于该域"}
    R1 -->|"否"| E404["HTTP 404：业务插件未注册该 action"]
    R1 -->|"是"| INV["invoke 开始，进入 try"]
    INV --> A0{"origin 是 agent"}
    A0 -->|"是"| A2{"policy.check 通过"}
    A0 -->|"否"| A1{"action 在注册表里存在"}
    A2 -->|"否"| E500B["HTTP 500：ACTION_ROLE_STALE 或 ACTION_PLAN_READ_ONLY"]
    A2 -->|"是"| A1
    A1 -->|"否"| E500A["HTTP 500：没有业务插件注册 action"]
    A1 -->|"是"| A3{"effective 含本次 origin"}
    A3 -->|"否"| E500C["HTTP 500：ACTION_ORIGIN_DENIED"]
    A3 -->|"是"| A4{"input 校验有 issue"}
    A4 -->|"否"| RUN["execute 执行"]
    A4 -->|"warn 模式"| WARN["console.warn 并写 ok:false 审计，继续执行"]
    A4 -->|"enforce 模式"| E500D["HTTP 500：INVALID_ARGS"]
    WARN --> RUN
    RUN -->|"抛错"| E500E["HTTP 500：原始 Error 文本"]
    RUN -->|"返回 result"| RND{"render 抛错"}
    RND -->|"是"| E500F["HTTP 500：渲染错误同上抛"]
    RND -->|"否"| OK["HTTP 200：ok/result/text"]
```

**怎么读**：连接门 `G` 在 `packages/shell/src/infra/network/index.ts` 的 `installNetwork`，
先于路由与 `try`，被拒时只返回 `requestRejection` 的状态码，不进入 `invoke`。菱形 `R1` 在
`packages/shell/src/infra/network/api-actions.ts` 的 `handleActionRoutes`（由 `installNetwork` 挂载），
它用的是 `actionNames()` 的归属而不是 `findActionDef`，所以“域对不对”和“action 存不存在”是两次
独立判断：一个真实存在但属于别的域的 action，从这里进也会 404。进入 `invoke` 后才轮到
`invokeAction` 的三道门（`packages/shell/src/actions/actions.ts`）：`origin === "agent"` 先过
`policy.check`（`A0`/`A2`），再是来源白名单（`A3`）与入参校验（`A4`）。`A1` 判否时
`assertOriginAllowed` 与 `assertArgsValid` 都会因 `findActionDef` 找不到而提前 return，错误留到最后的分发失败分支
（`invokeAction` 末尾的 `throw`），但那是 **agent 策略门通过之后** 的路径：`policy.check` 只读会话角色与计划模式，
不查注册表，因此 `origin === "agent"` 且角色版本失效或计划模式只读时，未注册的 action 也会先在 `A2`
抛 `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY`。`A4` 的 warn 出边是这套模型里唯一
“失败但继续执行”的分支。

### 5.2 错误码表

`code` 只出现在 `Error` 对象上，HTTP 层统一转成 `{ ok:false, error }` 文本
（`packages/shell/src/infra/network.ts` 的 `installNetwork`）；`actionErrorText()`
会把 `code` 与 `details` 拼进文本，所以 agent 侧能直接读到。审计列表示“这条失败会不会落 `audit_log`”：

| code | 谁抛 | 触发条件 | HTTP | 审计 |
| --- | --- | --- | --- | --- |
| 无（纯错误文本） | `installNetwork` | 域不存在，或 action 不属于该域 | 404 | 不写（没进 `invoke`） |
| 无（纯错误文本） | `invokeAction` | 名字在注册表里完全不存在 | 500 | 写（`audited` 为真时） |
| `ACTION_ROLE_STALE` / `ACTION_PLAN_READ_ONLY` | `packages/shell/src/session/tool-policy.ts` 的 `rejection` | agent 角色版本失效、计划模式调非只读 action | 500 | 写（`isPolicyDenied` 命中，`force:true`） |
| `ACTION_ORIGIN_DENIED` | `packages/shell/src/actions/actions.ts` 的 `originDeniedError` | 生效来源集合不含本次 `origin` | 500 | 写（同上） |
| `ACTION_UI_ONLY` | `packages/shell/src/actions/actions.ts` 的 `uiOnlyError` | 仅 `actions.setActionOrigins` 的 `execute` 内再次检查 `ctx.origin !== "ui"`；该 action 的来源已 pinned 为 `["ui"]`，标准 `invokeAction` 路径下非 `ui` 会先被 `assertOriginAllowed` 以 `ACTION_ORIGIN_DENIED` 拦下，本码当前只是防线、正常分发不可达 | 500（若被直接 `execute` 触发） | 写（同上） |
| `INVALID_ARGS` | `packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid` | `WB_ACTION_VALIDATE=enforce` 且入参不合 `input` | 500 | 写（普通失败路径） |
| 无（`【入参告警，未拦截】` 前缀） | `packages/shell/src/actions/validate-hook.ts` 的 `assertArgsValid` | `warn` 模式入参不合 schema，调用继续 | 200 | 额外写一条 `ok:false`（`force:true`） |

表里没有 `ACTION_ROLE_DENIED` 与 `ACTION_AGENT_DISABLED`：两者都只出现在
`packages/shell/src/actions/actions.ts` 的 `isPolicyDenied` 白名单里
（前者是角色按动作拦截的历史兼容，后者已被 `ACTION_ORIGIN_DENIED` 取代），源码里**没有任何抛出点**，
`packages/shell/src/session/tool.ts` 的工具描述（`installWorkbenchTools`）也还留着旧说法，读到不必去找。
`ACTION_UI_ONLY` 也不是当前标准入口的可达错误：agent/plugin 调 `actions.setActionOrigins` 实际得到
`ACTION_ORIGIN_DENIED`，上表另有说明。
另外，审计列描述的是进入失败路径后是否调用 `audit.record`；只读 action 且非 `force` 的记录会被
`audit.record` 的只读过滤丢弃（成功与失败均如此），详见 [15 章](15-Action分发器.md) §2。

分页类 action 必须返回带分页元信息的显式对象，不要只回数组——Action 权限页与数据页按具体 action
的字段名取值，数组会被当成空列表。字段名没有全仓统一契约：例如 `audit.list` 返回
`{ records, total, returned, page, pageSize, pageable: true }`（`packages/shell/src/infra/audit.ts` 的 `list`），
读取方要用它声明/实现的字段名，不能假设一律叫 `items`。

## 6. 来源声明：写在 action 上，不写在代码路径上

`origins` 是 action **本身支持**的来源上界，`originsDefault` 是**默认启用**的子集；
用户可以在「Action 权限」页在上界内调整，落在本机 `meta`，不进备份与云同步。
四个来源与三层模型的完整规则、错误码与审计影响都在
[09 权限、审计与安全](09-权限审计与安全.md)，这里只记设计动作时的三条纪律：

1. **不写 `origins` 就是 `ui/plugin/agent` 全开**。只给界面的写 `["ui"]`；给 agent 但默认
   不给的写 `origins: ["ui","agent"]` + `originsDefault: ["ui"]`。
2. **声明与执行期 guard 必须一致**。插件里常见的 `only(ctx, [...], name)` 是第二道门，
   `scripts/test/infra/test-origin-decls.mjs` 会比对两者；声明少了会让 guard 里写着的来源永远调不通。
3. **`sync` 必须显式声明**。默认集合里没有 sync，避免旧版本客户端替别的设备改数据。

### 6.1 为什么「同一个 action 不能自己声明来源」

因为来源不是 action 的属性，而是**调用点的字面量**：`invoke(action, args, origin)` 的第三个参数
由调用方写死。action 只能声明「我最多接受哪些来源」，最终放不放行由「声明上界 ∩ 本机开关」算出来的
**生效集合**与被写死的那个字面量比较决定，两者在图上永远不会相交：

```mermaid
flowchart LR
    subgraph DECL["声明面：跟着代码走，进备份与云同步"]
        O1["origins：支持来源上界"]
        O2["originsDefault：默认启用子集"]
    end
    subgraph LOCAL["本机面：meta 表，不进备份"]
        M1["config.wb-shell.actionOrigins.域.动作"]
        M2["pinned：如 actions.setActionOrigins 固定 ui"]
    end
    subgraph CALL["代码面：调用点写死的字面量"]
        C1["installNetwork 传 ui"]
        C2["installWorkbenchTools 传 agent"]
        C3["setupApi 传 plugin"]
        C4["queryDomain 传 plugin"]
    end
    O1 --> EFF["effective：上界 与 本机覆盖 求交"]
    O2 --> EFF
    M1 --> EFF
    M2 --> EFF
    EFF --> GATE{"effective 含调用点 origin"}
    C1 --> GATE
    C2 --> GATE
    C3 --> GATE
    C4 --> GATE
    GATE -->|"含"| PASS["放行，进入 execute"]
    GATE -->|"不含"| DENY["ACTION_ORIGIN_DENIED"]
```

**怎么读**：三个 subgraph 之间**没有一条边从代码面指向声明面**——这正是设计要点。`DECL` 与
`LOCAL` 只在 `packages/shell/src/actions/origin-access.ts` 的 `effective()` 里汇合，`CALL` 只在 `assertOriginAllowed` 的最后一步参与比较
（`packages/shell/src/actions/actions.ts` 的 `assertOriginAllowed`）。如果让 action 自己
“声明本次来源”，等于让被调用方给自己发通行证：审计里的 `actor`、agent 只读策略、UI-only 这些
**依赖来源的判定**会全部失真。所以 `ctx.origin` 只读，插件要更严只能在自己的 `execute` 里再收窄来源
（如保险箱动作里的 `only(ctx, allowed, action)`），不能放宽。

## 7. 常见失败与定位

| 现象 | 原因 | 去哪儿看 |
| --- | --- | --- |
| 「没有该 action」 | 域名拼错 / 插件没注册 / 域 setup 报错没跑到 `api.action` | `actions.list` 看域与 actionCount；宿主日志看「业务域初始化失败」 |
| 「不允许 agent 来源调用」 | 生效来源集合里没有 agent（声明没写或用户关了） | Action 权限页看来源开关（支持/默认/生效）；`audit.list` 看被拒记录 |
| agent 看不到但界面能用 | 同一原因，`actions.list` 对 agent 会隐藏不可调的 action | 09 章第 3 节 |
| 参数“传了没生效” | 字段不在 schema 里，被当成旧版通用字段忽略 | Workbench 工具返回顶部的「已忽略」提示 |
| 入参明明不合 schema 却成功了 | 默认 `warn` 模式只告警不拦 | `audit.list` 搜「入参告警，未拦截」 |
| 界面白屏或空列表 | 把 `{ ok, result }` 整包当数据，或把工厂当组件渲染 | 见[07 章第 6 节](07-视图与跨插件界面.md)与宿主页面实现 |
| 声明的参数从不被读 | schema 与实现漂移 | `node scripts/audit/audit-actions.mjs` 会直接指出 |

## 8. 验证清单

```bash
node scripts/audit/audit-actions.mjs        # 五处一致：实现、schema、版本、文档、示例
node scripts/test/infra/test-origin-decls.mjs    # 声明来源 ⊇ 执行期 guard
pnpm test:schema                      # /workbench/api/schema 快照与 actions.list 同源
pnpm test:audit                       # 审计采集与脱敏
```

新增或改动 action 后，还要按[规范 02](../AGENTS规范/02-ActionSchema与页面数据.md)同步
「五处」：实现、`input` 声明、版本号、能力清单、文档与测试。

---

[SDK 契约](../../packages/sdk/src/index.ts) · [分发实现](../../packages/shell/src/actions/actions.ts) · [入参校验](../../packages/shell/src/actions/validate-args.ts) · [共享 Action 视图](../../packages/addons/lib/action-schema-view.cjs) · [回到架构入口](../ARCHITECTURE.md)
