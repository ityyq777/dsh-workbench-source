# 仓库约定

执行一类任务后自动执行 git commit；默认只进行 commit 不进行 push，等待用户明确指定后再 push。

**一律用中文**：代码中的注释（含文件头、函数说明、行内说明、TODO/待办）与 git commit 信息
都写中文。commit 标题与正文均用中文说明改动及原因；代码标识符、包名、API 名和必要的技术
术语可保留原文，不要硬译或中英混排。

本文件只保留**不可妥协的红线**和规范索引。按维度展开的细则统一放在
[`docs/AGENTS规范/`](docs/AGENTS规范/)，执行对应任务前先读对应文档。
设计宿主、业务域或跨插件交互时，请从[工作台架构指南](docs/ARCHITECTURE.md)查找对应的契约、时序图与实现。

## 界面红线

以下四条是用户明确提出的 UI 要求，改布局、新增插件视图、调整主题时必须遵守。

1. **业务视图不要两侧留白**。模块页容器（`wbc-wrap`、`wbv`、`wba-wrap`、`wbct-wrap`、
   `wbca-wrap`、`wbm-wrap`、`wbm-page` 一类）不得用 `max-width` + `margin:0 auto`
   居中收窄；宽度撑满可用区域，只保留统一内边距。需要限制阅读宽度时，限制正文段落，
   不要收窄整个视图。
2. **桌面端顶栏只有一层，并直接占满系统标题栏区域**。macOS（`html[data-platform=darwin]`）
   不再预留 `--dsh-frame-top-clearance: 48px` 的垂直空白：`.wb-immersive` 与
   `.wb-immersive-bar` 的 `padding-top` 只保留 8px，顶栏背景从 `y=0` 连续覆盖；
   左侧用 `padding-left: max(88px, calc(12px + var(--dsh-frame-leading-clearance, 0px)))`
   避开红绿灯与 leading 控件。Windows 仍把 `--dsh-frame-top-clearance`（caption 高度）
   并入 `.wb-immersive-bar` 的 `padding-top`。顶栏内**不得**声明
   `-webkit-app-region: drag`，否则原生拖拽区会先于 DOM 命中，吞掉页面控件点击；
   窗口拖动交给桌面端标题栏。视图标签（`.wb-page-tabs`）必须并进同一行顶栏。
3. **样式必须跟随 DSH 主题**。颜色、边框、阴影、遮罩只能来自主题 token
   （`--wb-card`、`--wb-border`、`--wb-line`、`--wb-surface`、`--wb-accent`、
   `--wb-muted`、`--wb-ok`、`--wb-warn`、`--wb-danger`，由 DSH 主题变量派生）；
   禁止写死 `#fff`、`#000`、`#2563eb` 一类固定色，禁止为单个模块另建色板。
   新增组件必须同时验证浅色、深色下的背景、文字、边框与 hover/focus/disabled。
4. **先复用共享组件，不要复制**。新增或改造插件视图前，先查 `packages/addons/lib/`：
   按钮/字段/提示/空态/加载用 `client-common.cjs`（`data-view.cjs` 与 `action-schema-view.cjs`
   是宿主专用，插件端两个页签已下线，不在必选名单里），基础样式用 `client-base-styles.cjs`，标签筛选用
   `tag-filter.cjs`，统计图表用 `stats-charts.cjs`，图标用 `icons.cjs`，对话框外壳用
   `overlay.cjs`，图标按钮与骨架屏用 `button.cjs`/`skeleton.cjs`，布尔开关用
   `switch.cjs`（多选清单仍用原生 checkbox），数字输入用 `number-field.cjs`（范围只作
   提示、非法红字且不提交，禁止 `type="number"` 与输入期夹取），折叠面板用
   `disclosure.cjs`（禁止再手写 `<details>`）。两个以上插件出现的同类 UI 必须抽到
   `packages/addons/lib/`，禁止整段复制后只改 CSS 前缀。共享组件用 `domain`、`prefix`、
   `tables`、`Icon` 等参数接收上下文，不得 import 具体业务域；业务专属
   布局留在插件内，通过参数或样式追加扩展。例外：lucide 图标必须由各插件自己 require，
   不要合成一张总表，否则每个包都会打进所有插件的图标。
   宿主内建页（资源、事件队列、自动化这类）根节点必须自带 `wb-root`：DSH 0.3.0 起内建页直接
   挂在主内容槽、不再经过 `.wb-immersive` 外壳，`--wb-*` token 只在 `.wb-root` 上定义，缺了它
   弹层会算成透明背景 + 白阴影，而布局看不出问题。新页面还要先全仓搜类名前缀（`wbr-` 已被
   会话页占用），撞车不会报错，只会跨页面串样式。见
   [`UI/01-布局与页面骨架.md`](docs/AGENTS规范/UI/01-布局与页面骨架.md) 第 1.4 节与
   [`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md)。

详细实现、验证步骤和常见错误见
[`UI 规范目录`](docs/AGENTS规范/UI/README.md)（按维度拆成 11 篇，原 `04-UI规范.md` 只保留索引）。

## 其他硬红线

- **交付必须核对 profile**：改插件后先 `pnpm build && pnpm dist:shell`，用带版本标识的完整
  安装源装进目标 profile，再跑 `pnpm audit:profile`；安装命令成功不等于已生效，进程未重载
  时必须明确写“仍需重启”。安装源一律用 `file:` 绝对路径做实体拷贝，不要用 `link:`
  （符号链接会让跨 bundle 共享行解析不到包，工作台前端整块不渲染）。见
  [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)。
- **profile 里只能有一个宿主 bundle**：`dsh.profile.bundles` 里同时出现 `dsh-workbench` 与
  `dsh-workbench-host` 时，两者抢同一个 `id: workbench` patch 行，后者胜会顶掉宿主前端——
  所有子插件报「`window.__WB_HOST__` 不存在」，工作台前端整块不渲染，而服务端完全正常。
  装宿主只装发布树的 `packages/host`，`packages/shell-dist` 不要单独加进 bundles；
  `pnpm audit:profile` 已把这种情况判为 `DUPLICATE_HOST_BUNDLE`。
  见 [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)。
- **交付前自己先跑一遍真宿主**：版本核对只证明「装的是新文件」，不证明「跑得起来」。改过宿主或
  插件客户端，必须用 `dsh --profile <临时> --from-default-profile web --dump-config` 建干净 profile，
  装上 `stage-release` 的完整安装源，`dsh --profile <临时> --no-open --port <端口>` 起服务，
  再用内置浏览器带 token 打开（token 只在启动输出的 `dsh web:` 那一行）、点进工作台，
  确认 console 无新增报错、关键状态有 DOM 证据
  （截图在后台标签页会返回上一帧，不能当唯一证据），改过布局还要压窄容器验窄档与宽档两种形态。
  测试 profile 跑通不等于交付，目标 profile 仍要单独安装并写明「仍需重启」。
  token 取法、console/DOM 取证与截图限制见
  [`09-内置浏览器调试.md`](docs/AGENTS规范/09-内置浏览器调试.md)，安装与版本核对见
  [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)。
- **schema 是契约**：声明了就必须真读，读到了就必须声明；agent 可见的 schema 变化要同步
  五处版本号、能力清单、文档与测试。见
  [`02-ActionSchema与页面数据.md`](docs/AGENTS规范/02-ActionSchema与页面数据.md)。
- **列表行改动要覆盖全部渲染路径**：同一个列表常在表格行、卡片流、真宿主窄档行三处分别渲染
  （保险箱就是 `parts.cjs` 的 `renderRow`、`renderCards` 与 `secrets/screen.cjs` 的 `SecretRow`），
  只改一处会让某一个档位缺图标或缺副标题。改完要 `rg` 出全部 `CardRow` / 行渲染调用点，重启
  `dsh` 进程后用真宿主压窄到 390/320 档取 DOM 证据（单元测试往往只走其中一条路径）。
  见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md) 第 3 节。
- **属性选择器的值必须加引号**：`[data-required=1]`、`[data-on=0]` 这类以数字开头的值不是合法
  CSS，整条规则会被**静默丢弃**（`<style>` 里有、CSSOM 里 0 条匹配），表现为「主题状态样式不生效」
  却查不出原因。一律写 `[data-required="1"]`；`scripts/test/ui/test-theme-states.mjs` 会拦。
  见 [`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md) 第 5 节。
- **改控件后跑 `pnpm test:shared-ui`**：它会拦住回退到自研 `Button`/`Skeleton`/`Modal` 或内联 lucide
  require 的改动，见 [`UI/03-共享组件复用.md`](docs/AGENTS规范/UI/03-共享组件复用.md)。
- **密度断点只有一份**：切哪一档由 `display-variants.cjs` 裁决，断点数字只写在
  `packages/addons/lib/density-layout.cjs`；声明写 `when: L.when("narrow")`，某个域确实与默认
  阶梯不同时用 `createLadder({ narrow: { maxWidth: 759 } })` 在文件顶部声明一行偏差。
  不要手写 `when: { maxWidth: 759 }`——写错不报错，只表现为「某档永不出现」或「390px 用了桌面
  版式」。`scripts/test/ui/test-density-tokens.mjs` 扫源码拦截；共享表加模块要同时改
  `packages/shell/client/host/shared-runtime.cjs` 的 `MODULES`、`scripts/build/build-addon-clients.mjs`
  的 `SHARED_MODULES` 并升 `VERSION`。见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md) 第 6 节。
- **React 只有一条取法**：宿主与各插件的客户端一律 `require("react")`（构建时 external，
  运行时取 DSH 共享模块表）；禁止 `__WB_HOST__.react` / `host.h`，禁止把 react / react-dom
  打进产物——`pnpm build` 会逐个产物断言，内联即失败。测试桩与预览脚本要用同一份 require
  垫片。见 [`07-客户端构建与共享运行时.md`](docs/AGENTS规范/07-客户端构建与共享运行时.md)。
- **产物里的中文必须是原字符**：插件的 `lib/client.js` 与宿主 `packages/shell/client/client.js`
  都签入仓库，是要被人读的代码。esbuild 的 `charset` 默认是 `ascii`，会把文案写成
  `zh: "\u8FD8\u6CA1\u6709\u5185\u5BB9"`，那样改一句界面文案得先手动解码。两处 `build`
  都固定 `charset: "utf8"`，`assertPlainChinese`（构建期）与 `pnpm test:clients`（产物侧）
  会在退回转义形态时判红；正则码位区间、控制字符、BOM、双向控制符照旧写转义。
  见 [`07-客户端构建与共享运行时.md`](docs/AGENTS规范/07-客户端构建与共享运行时.md) 的
  「产物要能读：中文必须是原字符」。
- **注册表不导出共享助手**：`lib/index.js` 与 `lib/<域>.js` 只做注册与再导出，行级 IO、notices、
  幂等写下沉到 `lib/<域>/kernel.js`；跨域复用的后端代码放 `packages/addons/lib/backend/` 并用
  hooks 接收域差异。改完跑 `pnpm audit:cycles`（0 环；扫描范围含 12 个插件 lib、共享后端 `packages/addons/lib` 与宿主 `packages/shell/src`）——`tasks.js↔task-query/task-bulk` 那两条
  环就是这么来的。共享后端**只随宿主发布一份**（`dsh-workbench-host/backend/*`，由 `dist:shell`
  拷进宿发包），`stage-release` 只改写插件的相对引用、不再复制副本；新增共享模块必须在发布树里
  实测 `import()`。见 [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。
- **数据层只用共享内核的时钟与主键**：各域 `lib/db/db.js` 的 `bindClock`/`now`/`newId`/`tx`/
  `formatTime`/`tableExists` 一律来自 `packages/addons/lib/backend/db-core.js`，不要再抄一份。
  时钟未注入时必须单调（同一毫秒两次写入不能得到相同 `updated_at`，否则 LWW 合并会让本机改动
  静默输给远端）；行映射用 `makeRowMapper` 按 `defineTable` 的列声明生成，别再手写第二份
  snake→camel。见 [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。
- **配置适配器只有一份**：各域 `lib/infra/config.js`（danmaku 是 `lib/config.js`）只保留
  `CONFIG_NODES` 声明与域差异参数（`toItemDecl`/`aliases`/`decorateItem`/`onHostChange`/
  `stateExtras`），绑定、缓存、默认值合并、类型强制与告警一律来自
  `packages/addons/lib/backend/config-adapter.js` 的 `createConfigAdapter`；不要再手写
  `loadConfig`/`configState`/`coerceValue`。读取严格度用 `readMode`、越界用 `clamp`、布尔宽容用
  `lenientBool` 表达，别在域里另写一套边界判断（同一个 int 在 13 个域必须得到同一个结果）。
  见 [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。
- **宿主装配层用命名端口，不用 `any` 大对象**：`packages/shell/src/index.ts` 往各子系统注入的
  依赖必须是命名接口（`NetworkPorts`、`ActionsPorts`），字段逐个有类型，可选依赖就地给默认值；
  工厂返回显式接口（`ActionsApi`、`AutomationEngine`）而不是匿名对象。端口类型定义在消费方，
  宿主不 import DSH 内部类型；晚绑定持有者（会话控制器、事件队列、action 分发）也要有类型，
  不许写 `{ value: any }`。`any` 在 `strict` 下不告警，这条只能靠 review 把关。
  见 [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md) 的「宿主装配层」。
- **结构迁移不依赖同步版本号**：`schema_version` 会被云同步写高，拿它门控「补列/建表」必然
  在某台设备上永不执行（保险箱缺 `vault_set_secret.note` 事故）。结构补齐靠 `PRAGMA` 形状探测、
  事务内幂等执行；入站更高版本用 `normalizeIncoming` 收口、只记录不采纳；`migrateV*` 只搬数据。
  新增结构迁移必须带老库 fixture 测试（模板 `pnpm test:migrate-vault`）；改表/列声明要同步
  `scripts/fixtures/<插件>/schema.json` 并跑 `pnpm audit:migrations`（少一列会直接报插件与列名）。见
  [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。
- **单文件与目录**：手写源单文件目标 ≤600 行（>600 告警、>900 失败），每目录 ≤12 个文件、
  深度 ≤3，数据库基础层不得反向依赖业务层。新增源码文件要登记 `scripts/structure-map.json`，
  客户端非入口文件放子目录（`client/` 根只允许 `client.src.cjs` 一类白名单入口）。见
  [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)。
- **插件页面自证数据源**：业务页面只用本插件注册的 action 取数，不走宿主统一接口。
  见 [`02-ActionSchema与页面数据.md`](docs/AGENTS规范/02-ActionSchema与页面数据.md)。
- **跨域表访问必须声明**：宿主的 db 白名单代理按 `DomainDef.tables` / `sharedTables` 判定，
  自己的表写进 `tables`（本机临时表标 `ephemeral`），读写别人的表写进
  `sharedTables: [{ name, access: "read" | "write" }]`；默认只告警，`WB_DB_GUARD=enforce`
  就是硬拦截。交付前跑 `node scripts/audit/db-guard-inventory.mjs` 把越界清单打平。
  见 [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。
- **提交前跑统一测试闸门**：`pnpm test`（快速集，4 路并发，约 30s）必须全绿才能提交；
  交付前跑 `pnpm test:all`（约 100s）。单独失败项用 `pnpm test --filter=<名字>` 复现，
  既有失败先用 `git stash -u` 在 HEAD 上复现再判断归属，不要顺手改断言。
  见 [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)。
- **断言只断言看得见的结果**：不要对视图源码做 `indexOf`/`includes` 的顺序、结构断言——顺序要
  跑真注册/真渲染，代码形态约束用 `scripts/shared/source-order.mjs`；迷你 React 垫片只有
  `scripts/shared/react-shim.mjs` 一份（放 `scripts/lib/` 会被 `.gitignore` 的 `lib` 规则吞掉）。
  构建类约束写成产物检查，不写成「源码里必须出现某段字串」。
  见 [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)。
- **跨插件界面只能走插槽**：想让别的插件界面出现入口，用 `registerAddon({ slots: [...] })`
  贡献到宿主白名单插槽（`item.actions` / `view.toolbar` / `settings.sections` / `home.card.footer`），
  禁止改对方代码或整页嵌套；属主**不得内建来源解析**（不许写 `MAIL_REF`/`SITE_REF` 这类分支，
  来源一方贡献自己的「回到原处」）；改完跑 `pnpm test:slots`（插槽 id 打错不会报错，只会永不显示）。
  见 [`UI/09-跨插件界面插槽.md`](docs/AGENTS规范/UI/09-跨插件界面插槽.md) 与 [`跨插件界面插槽设计.md`](docs/跨插件界面插槽设计.md)。
- **子插件共享行必须流式**：`cordis.patch.yml` 里指向宿主/保险箱的共享行（`workbench`、
  `workbench-host`、`workbench-vault`）必须写成 `- { id: workbench, name: 'dsh-workbench' }`
  这种流式单行，不能写成块式、也不能删掉；块式会被插件市场算进该子插件的 insertedIds，
  装第二个 workbench 系插件时就判「和已安装的插件冲突」并整次回滚（先装 vault 再装 mail
  同样会踩）。改完跑 `node scripts/test/addon/test-market-conflict.mjs`，安装顺序见
  [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)。
- **版本史只写 CHANGELOG**：宿主、SDK 与每个插件都要在自己的 `CHANGELOG.md` 顶部追加
  `## x.y.z — YYYY-MM-DD` 条目，并与 `package.json` 的 `version`、`wb.addon.version`、客户端
  `registerAddon` 的 `version` 同一次提交；只追加不改历史，源码注释不再写版本史。交付前跑
  `pnpm audit:changelog`，`stage-release` 也会先跑同一份审计。文件头与条目格式、审计报错与
  常见事故见 [`10-CHANGELOG维护.md`](docs/AGENTS规范/10-CHANGELOG维护.md)。
- **文档引用不写行号**：架构文档、规范与长注释引用源码或别的文档时，只写到路径加符号名
  （如 `packages/shell/src/index.ts` 的 `registerDomain`、`packages/sdk/src/index.ts` 的
  `DomainEventDecl`），不要写 `:123`、`:123-130` 这类行号。行号会随重构漂移，改了没人同步，
  读者反而被带到错误位置；定位靠符号名、表名、action 名和 `rg`，不靠行号。
  见 [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)。
- **发布用官方 npm registry**，发布顺序 host → tasks → tags → sites；GitHub token、npm token
  只存本机 0600 私有文件。见
  [`05-发布与插件市场.md`](docs/AGENTS规范/05-发布与插件市场.md)。

## 规范索引

| 文档                                                                  | 覆盖内容                                                             | 何时读                             |
| --------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------- |
| [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)           | ESLint/格式化、目录分层与纯路径迁移、单文件规模与拆分、宿主装配层端口、测试闸门与断言写法 | 写代码、迁目录、拆文件、改测试前   |
| [`02-ActionSchema与页面数据.md`](docs/AGENTS规范/02-ActionSchema与页面数据.md) | Action schema 硬规则、改完必跑、文档同步、插件页面自证数据源    | 增删改 action、写插件页面时        |
| [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)                   | profile 版本核对、本地重装、桌面端 CLI、测试 profile 验收、避免手工拷一半 | 交付插件、改客户端、准备重启前   |
| [`UI/README.md`](docs/AGENTS规范/UI/README.md) | UI 十一维索引：布局骨架、主题配色、共享组件、图标按钮、弹层、查询输入、列表展示、窄屏移动端、跨插件插槽、验证排错、窄屏容器选型 | 改布局、样式、图标、主题、写插件视图、加跨插件入口时 |
| [`05-发布与插件市场.md`](docs/AGENTS规范/05-发布与插件市场.md)           | 版本升级、构建发布树、npm 发布、GitHub 镜像、市场收录 | 发版、更新市场条目时               |
| [`06-仓库结构与cloud子模块.md`](docs/AGENTS规范/06-仓库结构与cloud子模块.md) | 宿主与 cloud 子模块的提交、构建、部署关系                        | 改云端代码、更新子模块时           |
| [`07-客户端构建与共享运行时.md`](docs/AGENTS规范/07-客户端构建与共享运行时.md) | React 取法与 external、构建断言、产物字符集（中文不转义）、测试桩、共享层外置的可行边界、客户端查询层 | 改客户端构建、插件入口、产物可读性、查询层时 |
| [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)         | 注册表/kernel 边界、循环审计、共享后端随宿主发布、数据层共享内核、配置适配器、结构迁移形状探测与迁移守卫、备份导入列对齐、domain 自检、断言防漂移 | 拆后端模块、加共享后端、改结构迁移或备份导入时 |
| [`09-内置浏览器调试.md`](docs/AGENTS规范/09-内置浏览器调试.md)             | 测试 profile 的 token 入口、console/network/DOM 取证、截图限制与常见故障排查 | 起测试服务、进真宿主自测、抓浏览器报错时 |
| [`10-CHANGELOG维护.md`](docs/AGENTS规范/10-CHANGELOG维护.md)              | 版本史的唯一去处、文件头与条目格式、三处版本同步、审计报错与事故 | 升版、发版、补版本史时 |
