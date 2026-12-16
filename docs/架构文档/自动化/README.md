# 自动化（Automation）架构拆解

> **本文讲什么**：把旧稿 `14-自动化逻辑盘点.md` 里的「盘点清单」重述成可定位到代码的架构说明：宿主
> 与插件各自怎样声明周期项、一条规则从声明到触发执行经过哪些层、状态存在哪里、界面如何呈现。
> **何时读**：加一条内置周期规则、排查「定时没跑 / 内置规则不见了 / AI 任务不同步」、或需要判断某条
> 行为是契约还是历史遗留。

## 1. 一句话结论

宿主有一个**自动化引擎**（`packages/shell/src/infra/automation/`），它维护一张统一的规则表（内置
规则只在内存、用户规则落 SQLite）。规则的来源只有两种：

1. **宿主自己的内置周期项**：硬编码在 `packages/shell/src/infra/automation/index.ts` 的 `HOST_AUTOMATIONS`；
2. **插件声明的内置项**：插件在 `DomainDef.automations.manifestAction` 指向一个「规则清单 action」，
   宿主启动/重载插件时拉取它返回的规则声明表，注册成内存规则。

用户还可以在界面/AI 里新建**用户规则**（`origin = "user"`，存 `host_automation_rule`），可以执行一个
宿主 action（`exec_mode = "action"`），也可以「交给 AI」交给 DSH 内置 schedule 服务执行（`exec_mode = "agent"`）。
内置规则（宿主硬编码 + 插件声明）统一 `origin = "plugin"`，由声明方代码完全决定触发方式、action 与
条件，用户只能启停、或在 `editableArgs` 允许时改参数。

## 2. 目录导航

| 文件 | 讲清楚什么 |
| --- | --- |
| [01 模型与源码地图](01-模型与源码地图.md) | 三种规则来源的关系、统一规则模型、源码/客户端文件分层 |
| [02 规则数据与持久化](02-规则数据与持久化.md) | 两张 SQLite 表、内存注册表、引擎 CRUD/导出导入 |
| [03 宿主周期项与清单拉取](03-宿主周期项与清单拉取.md) | `HOST_AUTOMATIONS`、`manifestAction` 契约、清单拉取与内置规则状态机 |
| [04 插件周期项盘点](04-插件周期项盘点.md) | connector / mail / message 通过清单声明的周期项与事件订阅、白名单约束 |
| [05 触发、调度与时间计算](05-触发、调度与时间计算.md) | interval / dailyAt / event / manual / agent 规则何时到期、时区与下一次时间 |
| [06 条件、频率闸门与并发](06-条件、频率闸门与并发.md) | 执行前条件过滤、每小时上限、并发、`run` 记录与 skipped 语义 |
| [07 执行器与 AI 执行方式](07-执行器与 AI 执行方式.md) | `execute` 全流程、插件跨域校验、AI 规则与宿主 schedule 的同步对账 |
| [08 停用卸载与迁移](08-停用卸载与迁移.md) | 卸载/重装/清单变化时状态保留、内置规则迁到内存、host_ 与 wb-addon-automation 共存 |
| [09 界面与交互](09-界面与交互.md) | 宿主「自动化」页面、客户端目录、共享面板组件与取数 |
| [10 已知缺口与待确认](11-已知缺口与待确认.md) | 契约漂移点、历史遗留、未由测试覆盖的假设 |

## 3. 分层总览

```mermaid
flowchart TD
    subgraph 声明层
        H["HOST_AUTOMATIONS<br/>宿主硬编码"]
        P["DomainDef.automations.manifestAction<br/>插件清单 action（connector/mail/message）"]
        U["用户规则<br/>host_automation_rule"]
    end
    subgraph 注册表["registry.ts（内存）"]
        R["内置规则定义<br/>domainId + ruleKey，ruleId = auto:<domainId>:<key>"]
        O["用户覆盖<br/>builtin-overrides:<domainId> meta"]
    end
    subgraph 引擎["engine.ts"]
        T["定时器 tick（每 30s）"]
        E["onEvent → event 规则"]
        S["stats / 配置"]
    end
    subgraph 执行["exec-action.ts / exec-agent.ts"]
        G["条件 / 频率 / 并发闸门"]
        X["invoke(action, args)"]
        A["agent-bridge → DSH schedule"]
    end
    H --> R
    P -->|pullManifest| R
    O --> R
    R --> E
    U --> E
    T --> E
    E --> G
    G --> X
    G --> A
```

- **声明层**决定「有什么规则、怎么触发、执行什么」；插件侧只在拉取清单时被询问一次，不会常驻回调。
- **注册表**把内置规则放在内存（定义不落库），把用户的启停/参数覆盖落本机偏好表。
- **引擎**统一负责算下一次到期时间、触发、调用执行器、记账。
- **执行器**只做三件事：闸门、调用、记录；它不关心规则来源是宿主、插件还是用户。

## 5. 参考源码入口

| 关注点 | 位置 |
| --- | --- |
| 宿主装配（`createAutomation`、`registerAutomationActions`、`registerManifest`、flag 检查） | `packages/shell/src/index.ts` |
| 核心引擎与动作定义 | `packages/shell/src/infra/automation/engine.ts`、`actions.ts`、`index.ts` |
| 内置规则与清单拉取 | `infra/automation/builtin.ts`、`registry.ts`、`engine-manifest.ts` |
| 执行与 AI | `infra/automation/exec-action.ts`、`exec-agent.ts`、`agent-bridge.ts` |
| 时间与库工具 | `infra/automation/time.ts`、`db.ts`、`guard.ts`、`engine-stats.ts` |
| 界面 | `packages/shell/client/automation/**`、`packages/shell/client/pages/automation/automation-page.cjs` |
| 域契约与装配 | `packages/sdk/src/domain-def.ts`、`packages/sdk/src/views.ts`、`packages/shell/src/infra/domains/lifecycle.ts` |
