# 标签插件 CHANGELOG

> 包名：`dsh-workbench-tags`；当前版本：1.10.5（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 1.9.0 — 2026-12-01

- 删除 tags.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

## 1.7.2 — 2026-11-18

- 统计页自定义日期范围改用共享 DatePicker（lib/date-picker.cjs），删除插件内复制的区间控件。

> 当前版本 1.10.5 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。

