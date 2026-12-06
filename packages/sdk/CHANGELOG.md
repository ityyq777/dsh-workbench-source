# SDK CHANGELOG

> 包名：`@wb/sdk`；当前版本：0.11.3（以 `package.json` 为准）。
> 本文件自 0.11.1 起维护；更早的版本史见 git 提交，不回填。

## 0.11.3 — 2026-12-06

- 新增 `DomainMigrationInfo`，`DomainPublicInfo` 增加 `migration`（迁移阶段、时间、错误、快照文件名）。

## 0.11.2 — 2026-12-06

- `DomainDef` 支持 `sharedTables`（字符串或 `{ name, access: "read"|"write", reason }`），类型与运行时校验同步。
- 新增 `src/domain-tables.ts`：把声明的表统一归一成 `{ name, persistence }`，供宿主白名单与同步/备份闸门共用。

## 0.11.1 — 2026-12-06

- 新增 `assertDomainDef(def)`：校验域 id 前缀、版本、`tables` 与 `sync`/`backup` 声明的形状；
  开发模式只 `console.warn`，生产模式直接抛错，把「声明了却读不到」这类错提前到注册时暴露。
