# SDK CHANGELOG

> 包名：`@wb/sdk`；当前版本：0.11.1（以 `package.json` 为准）。
> 本文件自 0.11.1 起维护；更早的版本史见 git 提交，不回填。

## 0.11.1 — 2026-12-06

- 新增 `assertDomainDef(def)`：校验域 id 前缀、版本、`tables` 与 `sync`/`backup` 声明的形状；
  开发模式只 `console.warn`，生产模式直接抛错，把「声明了却读不到」这类错提前到注册时暴露。
