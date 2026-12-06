# 开发者工具插件 CHANGELOG

> 包名：`dsh-workbench-devtools`；当前版本：0.1.2（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.1.2 — 2026-12-06

- 新增「XML 格式化」单元：`client/units/xml/xml.cjs` 零依赖解析（声明、DOCTYPE、注释、CDATA、PI、属性、实体），支持按缩进重排与压缩，错误定位到行/列；配套视图 `client/units/xml/index.cjs`。
- 新增「格式互转」单元：`client/units/convert/yaml.cjs` 的 YAML 子集解析与输出（块映射/序列、流式写法、块标量、注释、类型推断，锚点与标签明确报不支持），支持 YAML→JSON、JSON→YAML、XML→JSON、JSON→XML 四个方向，并可用「结果转回左侧」来回核对。
- 侧栏「数据格式」分组新增两个单元入口，补充中英文案与 `code` 图标；结构图登记 4 个新文件。

## 0.1.1 — 2026-12-06

- 按新的仓库规范补齐：新增 `CHANGELOG.md` 并把版本史写在文件头；`lib/index.js` 只保留用途与当前版本。
- 拆分 JSON 引擎：`client/units/json/syntax.cjs`（语法基元）、`parser.cjs`（解析器）、`engine.cjs`（序列化与格式化），单文件从 705 行降到 422 行，满足手写源 ≤600 行。
- 在 `scripts/structure-map.json` 登记 `devtools/lib`、`devtools/client` 两个作用域及全部源文件，`pnpm test:structure` / `pnpm audit:structure` 覆盖本插件。

## 0.1.0 — 2026-12-06

- 首个版本：本地 JSON 校验与格式化、编码转换（base64/url）、时间戳换算；纯前端、不联网、不写库、不留历史。
