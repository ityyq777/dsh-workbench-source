# 邮件插件 CHANGELOG

> 包名：`dsh-workbench-mail`；当前版本：0.12.11（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.12.11 — 2026-12-06

- 配置读取走共享客户端后补上域 id 归一：视图传短名时补成 `wb-addon-*`，避免宿主配置中心报 500 而页面一直用兜底值。

## 0.12.10 — 2026-12-06

- 邮件列表页迁移到共享查询层 `useQuery`：并发去重、卸载 abort、`mail.synced` 事件驱动失效，删除手写事件订阅。

## 0.12.9 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`）；`mail_draft` / `mail_delivery` 显式声明为 `ephemeral`（草稿与投递队列不进备份与云同步）。

## 0.12.8 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内 `<域>.actionSchema` 副本，锁定态放行清单只留 `mail.providerList`；凭据选择器的类型显示改为「Token | Key」（`api_key` 已并入 `token`）。

## 0.11.0 — 2026-12-01

- 删除 mail.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

> 当前版本 0.12.8 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。

