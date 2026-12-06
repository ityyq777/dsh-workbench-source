# 储物插件 CHANGELOG

> 包名：`dsh-workbench-storage`；当前版本：1.7.4（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.7.0 — 2026-12-01

- 删除 storage.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.5.5 — 2026-11-16

- 搜索命中字段（名称/品牌/位置/备注）用共享 highlight 高亮。

## 1.5.4 — 2026-11-15

- 标签筛选列表体改用共享 filter-checklist。

> 当前版本 1.7.4 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。

