# 宿主 CHANGELOG

> 包名：`dsh-workbench`（对外发布名 `dsh-workbench-host`）；当前版本：0.31.1（以 `package.json` 为准）。
> 本文件自 0.31.1 起维护；更早的版本史见 git 提交与各插件自己的 CHANGELOG，不回填。

## 0.31.1 — 2026-12-06

- action 分发口新增入参 schema 校验：`invokeAction` 在来源校验之后、`execute` 之前跑
  `validateArgs`，错误带「域.action + 首个失败路径」；默认只告警并写一条审计，设
  `WB_ACTION_VALIDATE=enforce` 才抛 `INVALID_ARGS`。
- 删除插件侧 13 处 actionSchema 副本后，宿主不再给结果补字段（`decorateSchemaResult` 移除），
  Action 页与 agent 看到的清单统一来自 `actions.list(detail=true)`。
- `registerDomain` 对非 `wb-addon-` 前缀的 id 由静默 noop 改为显式告警后 noop，避免插件注册
  失败却毫无痕迹；新增 `pnpm audit:domains` 静态比对 12 个插件的建表、action 引用与 sync 声明。
- 云同步入站支持插件声明的 `normalizeIncoming`（保险箱借此把 `schema_version` 收口到本机版本，
  云上更高版本不再把本机迁移门控顶死）。
- 客户端 store 改 `useSyncExternalStore`；`sync-status` 事件直接合并事件里的补丁，不再额外请求
  `/sync/status`，仅当 SSE 断流时才挂 15s 兜底轮询。

## 0.31.0 — 2026-12-06

- 本条目为 0.31.1 首建 CHANGELOG 时的补记：0.31.0 已包含入参校验器与 actionSchema 副本清理，
  客户端构建面（react-dom 外置、12 个插件统一 `require("react")`）在 0.30.5–0.30.7 完成。
