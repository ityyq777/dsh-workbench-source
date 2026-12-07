# 连接器插件 CHANGELOG

> 包名：`dsh-workbench-connector`；当前版本：0.1.26（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.26 — 2026-12-07

- 客户端产物改用宿主共享层：连接器视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。
## 0.1.25 — 2026-12-07

- 下拉控件收口：来源表单（类型、投递、启用、凭据、驱动配置项）与内容列表的来源筛选改用共享下拉
  `lib/dropdown-select.cjs`，原生 `<select>` 在连接器里不再出现。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 0.1.24 — 2026-12-06

- 表格行悬停补上主题色底色（共享基类 `STATE_STYLES`），按钮与输入框补 `:focus-visible` 描边。

## 0.1.23 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`），建库顺序统一为「建表 → 补列 → 建索引」。

## 0.1.22 — 2026-12-06

- 删除 `lib/index.js` 里在 `api.action` 外层收集 schema 的副本，不再注册 `<域>.actionSchema`；Action 页统一读宿主注册表。同日 0.1.21 已把样式里的死兜底色换成主题 token。

## 更早的变更

- 本次迁移在源码入口未发现逐版本记录；更早的变更请查 git 提交记录。
