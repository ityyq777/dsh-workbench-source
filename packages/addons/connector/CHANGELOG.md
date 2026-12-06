# 连接器插件 CHANGELOG

> 包名：`dsh-workbench-connector`；当前版本：0.1.24（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.24 — 2026-12-06

- 表格行悬停补上主题色底色（共享基类 `STATE_STYLES`），按钮与输入框补 `:focus-visible` 描边。

## 0.1.23 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.22 — 2026-12-06

- 删除 `lib/index.js` 里在 `api.action` 外层收集 schema 的副本，不再注册 `<域>.actionSchema`；Action 页统一读宿主注册表。同日 0.1.21 已把样式里的死兜底色换成主题 token。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
