# 联系人插件 CHANGELOG

> 包名：`dsh-workbench-contacts`；当前版本：0.1.25（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.25 — 2026-12-06

- 表格行悬停补上主题色底色（共享基类 `STATE_STYLES`），按钮与输入框补 `:focus-visible` 描边。

## 0.1.24 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.23 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除 `lib/domain/actions.js` 里 `defs.push` 收集的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
