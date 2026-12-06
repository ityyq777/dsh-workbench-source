# 开发者工具插件 CHANGELOG

> 包名：`dsh-workbench-devtools`；当前版本：0.1.1（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.1 — 2026-12-06

- 按新的仓库规范补齐：新增 `CHANGELOG.md` 并把版本史写在文件头；`lib/index.js` 只保留用途与当前版本。
- 拆分 JSON 引擎：`client/units/json/syntax.cjs`（语法基元）、`parser.cjs`（解析器）、`engine.cjs`（序列化与格式化），单文件从 705 行降到 422 行，满足手写源 ≤600 行。
- 在 `scripts/structure-map.json` 登记 `devtools/lib`、`devtools/client` 两个作用域及全部源文件，`pnpm test:structure` / `pnpm audit:structure` 覆盖本插件。

## 0.1.0 — 2026-12-06

- 首个版本：本地 JSON 校验与格式化、编码转换（base64/url）、时间戳换算；纯前端、不联网、不写库、不留历史。
