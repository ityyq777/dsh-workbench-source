# 弹幕插件 CHANGELOG

> 包名：`dsh-workbench-danmaku`；当前版本：0.4.7（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.4.7 — 2026-12-06

- `tx()` 支持嵌套：已在事务内改用 `SAVEPOINT`，配合宿主迁移守卫的外层事务。

## 0.4.6 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.4.5 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除 `lib/actions/schema.js` 与入口里的两行注册，不再注册 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 0.4.0 — 2026-12-01

- 删除 danmaku.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

> 当前版本 0.4.5 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。

