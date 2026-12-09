# 标签插件 CHANGELOG

> 包名：`dsh-workbench-tags`；当前版本：1.10.13 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.10.13 — 2026-12-09

- 统计页按尺寸段拆 mid / compact / narrow 三壳（断点 899 / 759 / 519），两栏布局只留给宽档：
  新增 `client/stats/{bus,spec,store}.cjs` 与 `client/views/stats/{wide,mid,compact,narrow}.cjs`，
  `client/views/stats.cjs` 收敛为 240 行纯正文。compact/narrow 的 KPI 压成两列，narrow 的
  Top 榜在卡内滚动（`min(48vh,420px)`）、沉睡表只留 `[名称, 未使用天数]`。
- 图表配色全部改走 `--wb-*` 主题 token，不再自写色值；查询配置的 `readConfig` ttl 传 0，
  避免读到记录页写入的空配置缓存。

## 1.10.12 — 2026-12-07

- 标签页（`.wbg-root`）根节点补 `flex:1` 与 `overflow:auto`，恢复页面上下滚动。

## 1.10.11 — 2026-12-07

- 客户端产物改用宿主共享层：标签视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。
## 1.10.10 — 2026-12-06

- 工具条窄档改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 1.10.9 — 2026-12-06

- 输入框补 `:focus-visible` 焦点环，焦点态只对键盘生效。

## 1.10.8 — 2026-12-06

- 配置读取走共享客户端后补上域 id 归一：视图传短名时补成 `wb-addon-*`，避免宿主配置中心报 500 而页面一直用兜底值。

## 1.10.7 — 2026-12-06

- 备份导入按本机表结构对齐列并返回对齐回执；`tag_source` 标记为 `ephemeral`（本机来源注册表不进同步）。

## 1.10.6 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`）；`tag_source` 显式声明为 `ephemeral`（只在本机 meta 库，不进同步与备份）。
- 备份收敛到共享 `lib/backend/backup-core.js`，列名映射单独放 `lib/infra/backup-names.js`。

## 1.10.5 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内自带的 `<域>.actionSchema` 副本，Action 页统一读宿主注册表。

## 1.9.0 — 2026-12-01

- 删除 tags.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.7.2 — 2026-11-18

- 统计页自定义日期范围改用共享 DatePicker（lib/date-picker.cjs），删除插件内复制的区间控件。

> 当前版本 1.10.5 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。

