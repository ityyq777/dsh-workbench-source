# 联系人插件 CHANGELOG

> 包名：`dsh-workbench-contacts`；当前版本：0.1.28 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.28 — 2026-12-07

- 客户端产物改用宿主共享层：联系人视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。
## 0.1.27 — 2026-12-06

- 列表窄档改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 0.1.26 — 2026-12-06

- 联系人域不再注册空同步清单：`contact`、`contact_group`、`contact_field`、`contact_group_member`
  四张持久表都进云同步；分组成员声明 `uniqueKeys` 与 `lww-tombstone` 冲突策略。
- 多值字段与分组成员表补 `updated_at` / `deleted_at` / `rev`，老库由 `ensureSchema` 幂等补齐。
- 字段写入由「清空再重插」改为按 `kind|label|value` 复用原行，分组成员按 `group_id` 复用：
  退组改墓碑，重新加组唤醒同一行，`UNIQUE(group_id, contact_id)` 不会被墓碑行挡住。
- 列表、分组计数与统计查询都过滤墓碑行；分组成员受理人（+1）与组（+3）改动时会自动加入同步。

## 0.1.25 — 2026-12-06

- 表格行悬停补上主题色底色（共享基类 `STATE_STYLES`），按钮与输入框补 `:focus-visible` 描边。

## 0.1.24 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.23 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除 `lib/domain/actions.js` 里 `defs.push` 收集的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
