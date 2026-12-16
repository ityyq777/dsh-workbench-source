# 仓库约定

> **管什么**：所有任务的入口清单——红线一条一句，命令、路径、后果与事故在
> [`docs/AGENTS规范/`](docs/AGENTS规范/README.md) 里。
> **什么时候读**：开工前扫一遍，按分组定位本次任务；交付前逐条对照。
> **怎么改这一份**：只增删条目，不在这里写理由（它随每次会话自动注入，越长越没人读完）。

## 0. 每次任务都做

1. **一律用中文**：代码注释（文件头、函数说明、行内说明、TODO）与 commit 标题、正文都写中文；
   代码标识符、包名、API 名和必要技术术语保留原文，不要硬译或中英混排。
2. **一类任务做完就 commit**：默认只 commit 不 push，等用户明确要求再 push；信息写清改了什么、
   为什么。
3. **提交前 `pnpm test` 全绿**（快速集，约 30s），交付前跑 `pnpm test:all`（约 100s）；单点失败用
   `pnpm test --filter=<名字>` 复现，疑似既有失败先 `git stash -u` 在 HEAD 上复现再判断归属，
   不要顺手改断言。
4. **改 JS/TS 后跑本地 ESLint**：`pnpm exec eslint <文件…> --fix` 再跑一次确认零问题；不要关规则、
   加忽略来掩盖。
5. **文档与注释不写行号**：引用源码只写路径 + 符号名，`:123`、`:123-130`、「见第 444 行」一律不要。
6. **手写源单文件 ≤600 行**（>600 告警、>900 失败），每目录 ≤12 个文件、深度 ≤3；新增源码文件
   登记 `scripts/structure-map.json`，客户端非入口文件放子目录。
7. **`// @ts-nocheck` 只放过类型且存量只减不增**：新文件不得带标记；免检文件里不许出现时钟、
   主键、合并胜负、数据迁移这类逻辑；改这类文件按「必须实测」对待，读代码判断不算验收。

见 [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)（第 3、4 条见「测试闸门」与
「ESLint 与格式化」，第 5 条见「文档与注释里的引用不写行号」，第 6 条见「单文件规模」与
「拆到哪里去」，第 7 条见「`@ts-nocheck` 与「读起来像做了、其实没做」的写法」）。

## 1. 界面红线（用户明确要求）

1. **业务视图不要两侧留白**：`wbc-wrap`、`wbv`、`wba-wrap`、`wbct-wrap`、`wbca-wrap`、`wbm-wrap`、
   `wbm-page` 一类容器不得 `max-width` + `margin:0 auto` 居中收窄；宽度撑满可用区域，只留统一内边距。
   需要限制阅读宽度时限制正文段落，不要收窄整个视图。
2. **桌面端顶栏只有一层，并占满系统标题栏区域**：macOS 不预留 `--dsh-frame-top-clearance: 48px`，
   `.wb-immersive` 与 `.wb-immersive-bar` 的 `padding-top` 只留 8px、背景从 `y=0` 连续覆盖，左侧用
   `padding-left: max(88px, calc(12px + var(--dsh-frame-leading-clearance, 0px)))` 避开红绿灯；
   Windows 仍并入 caption 高度。顶栏内**不得**声明 `-webkit-app-region: drag`，视图标签
   `.wb-page-tabs` 必须并进同一行顶栏。
3. **样式必须跟随 DSH 主题**：颜色、边框、阴影、遮罩只取 `--wb-card`、`--wb-border`、`--wb-line`、
   `--wb-surface`、`--wb-accent`、`--wb-muted`、`--wb-ok`、`--wb-warn`、`--wb-danger`，禁止
   `#fff`/`#000`/`#2563eb` 一类固定色，禁止给单个模块另建色板；新增组件要同时验浅色、深色下的
   背景、文字、边框与 hover/focus/disabled。
4. **先复用共享组件，不要复制**：先查 `packages/addons/lib/`——按钮/字段/提示/空态/加载用
   `client-common.cjs`，基础样式 `client-base-styles.cjs`，标签筛选 `tag-filter.cjs`，统计图表
   `stats-charts.cjs`，图标 `icons.cjs`，弹层外壳 `overlay.cjs`，图标按钮与骨架屏
   `button.cjs`/`skeleton.cjs`，布尔开关 `switch.cjs`（多选清单仍用原生 checkbox），数字输入
   `number-field.cjs`，折叠面板 `disclosure.cjs`。两个以上插件出现的同类 UI 必须抽到
   `packages/addons/lib/`，共享件用 `domain`/`prefix`/`tables`/`Icon` 参数接收上下文、不得 import
  具体业务域；lucide 图标各插件自己 require，不要合成总表。宿主内建页根节点必须自带 `wb-root`，
  新页面先全仓搜类名前缀（`wbr-` 已被会话页占用）。
5. **同一份数据，窄档可以换控件**：统计页/工具条这类一长串同权重控件放不进窄屏时，不要压缩、
   不要塞进横向滚动容器——主平面只留「当前范围 chip + 主要动作」，其余进抽屉（`kind:"bottom"`），
   chip 文案写当前状态。见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md) 第 8 节。

细则在 [`UI/README.md`](docs/AGENTS规范/UI/README.md)（11 篇维度文档 + 动 UI 必跑闸门），
`wb-root` 与收窄判定见 [`UI/01-布局与页面骨架.md`](docs/AGENTS规范/UI/01-布局与页面骨架.md) 的
「宿主内建页……根节点必须自带 `.wb-root`」与
[`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md)。

## 2. 界面易踩点（评审必看）

1. **列表行改动要覆盖全部渲染路径**：同一列表常在表格行、卡片流、真宿主窄档行三处分别渲染
   （保险箱是 `parts.cjs` 的 `renderRow`、`renderCards` 与 `secrets/screen.cjs` 的 `SecretRow`）；
   改完 `rg` 出全部 `CardRow` / 行渲染调用点，重启 `dsh` 后用真宿主压窄到 390/320 档取 DOM 证据。
2. **属性选择器的值必须加引号**：`[data-required=1]`、`[data-on=0]` 不是合法 CSS，整条规则会被
   **静默丢弃**，一律写 `[data-required="1"]`；`scripts/test/ui/test-theme-states.mjs` 会拦。
3. **密度断点只有一份**：切哪一档由 `display-variants.cjs` 裁决，断点数字只写在
   `packages/addons/lib/density-layout.cjs`；声明写 `when: L.when("narrow")`，偏差用
   `createLadder({ narrow: { maxWidth: 759 } })` 在文件顶部声明，不要手写 `when: { maxWidth: 759 }`；
   共享表加模块要同时改 `shared-runtime.cjs` 的 `MODULES`、`build-addon-clients.mjs` 的
   `SHARED_MODULES` 并升 `VERSION`。
4. **改控件后跑 `pnpm test:shared-ui`**：它会拦住回退到自研 `Button`/`Skeleton`/`Modal` 或内联
   lucide require 的改动。
5. **跨插件界面只能走插槽**：用 `registerAddon({ slots: [...] })` 贡献到 `item.actions` /
   `view.toolbar` / `settings.sections` / `home.card.footer`，禁止改对方代码或整页嵌套；属主**不得**
   内建来源解析（不许写 `MAIL_REF`/`SITE_REF` 分支），来源一方贡献自己的「回到原处」；改完跑
   `pnpm test:slots`。
6. **宿主内建页分档只写 `host/host-variants.cjs` 的 `PAGES`**：页面不得自量容器宽度；合并页不画
   页头与页签（交给各档壳，宽档壳也要自己画）；窄档首屏落主平面，不落概览；卡上只留一个主入口。
   见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md) 第 7 节。
7. **改变体要连带改三处**：新壳登记 `scripts/audit/ui/audit-display-variants.mjs` 的
   `HOST_SHELL_FILES`、`--update-baseline` 重算 `scripts/fixtures/display-baseline.json`、变体测试桩
   传带 `width` 的 `display`（只给 `{ id: "narrow" }` 会静默落回桌面档）。见
   [`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md)。
8. **滚动容器里别装带横向负外边距的共享件**：折叠头 `summary` 的 `-8px` 负外边距把 `overflow:auto`
   的父级撑出横向滚动条，七个插件统计页同时中招；共享件只留纵向负外边距，装进滚动容器后逐元素量
   `scrollWidth`。见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md) 第 9 节。
9. **给共享容器的类加修饰必须双类**：`.wbs-sgrid-1` 与共享件 `.wbs-sgrid` 同为单类，后注入者胜，
   站点窄档因此被按 12 列压成竖条；写 `.wbs-sgrid.wbs-sgrid-1`，并用 `getComputedStyle` 验生效。
   见 [`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md) 第 5 节。

见 [`UI/08-窄屏与移动端.md`](docs/AGENTS规范/UI/08-窄屏与移动端.md)、
[`UI/10-验证与常见错误.md`](docs/AGENTS规范/UI/10-验证与常见错误.md)、
[`UI/09-跨插件界面插槽.md`](docs/AGENTS规范/UI/09-跨插件界面插槽.md) 与
[`docs/跨插件界面插槽设计.md`](docs/跨插件界面插槽设计.md)。

## 3. 数据与契约

1. **schema 是契约**：声明了就必须真读、读到了就必须声明；`required` 与实现一致；枚举描述写真实
   取值。agent 可见的 schema 变化要同步五处版本号（`package.json` 的 `version` 与
   `wb.addon.version`、`client/client.src.cjs`、`lib/index.js`，`lib/client.js` 是产物）与能力清单，
   并跑 `node scripts/audit/audit-actions.mjs`；宿主配置的可写字段由 `HOST_CONFIG_ITEMS` /
   `preferenceItems` 派生进 `configSet` schema，不手写平行副本。
2. **表声明是宿主数据页的白名单**：每张表写 `persistence`（`persistent`/`ephemeral`），要中文名、
   说明、列掩码或备份映射就写对象；`backupKey` 与 `exportData()` 的 payload 键一致，内嵌写的表
   标 `null`；密文、盐值、包裹密钥列必须 `mask: true`。
3. **跨域表访问必须声明**：自己的表写 `DomainDef.tables`（本机临时表标 `ephemeral`），读写别人的
   表写 `sharedTables: [{ name, access: "read" | "write" }]`；交付前跑
   `node scripts/audit/db-guard-inventory.mjs` 把越界清单打平（`WB_DB_GUARD=enforce` 是硬拦截）。
4. **插件页面自证数据源**：业务页面只用本插件注册的 action 取数（`api.call("<域>.xxx")`），不走
   `api.schema()`、`capabilities.*` 这类宿主统一接口；判据是「删掉宿主对应路由，这个页面还能不能
   用」。
5. **结构迁移不依赖同步版本号**：`schema_version` 会被云同步写高，拿它门控必然在某台设备上永不
   执行；结构补齐靠 `PRAGMA` 形状探测、事务内幂等执行，入站更高版本用 `normalizeIncoming` 收口、
   只记录不采纳，`migrateV*` 只搬数据。新增结构迁移必须带老库 fixture（模板 `pnpm test:migrate-vault`），
   改表/列要同步 `scripts/fixtures/<插件>/schema.json` 并跑 `pnpm audit:migrations`。
6. **数据层只用共享内核的时钟与主键**：`bindClock`/`now`/`newId`/`tx`/`formatTime`/`tableExists`
   来自 `packages/addons/lib/backend/db-core.js`，行映射用 `makeRowMapper`；时钟未注入时必须单调
   （同一毫秒两次写入不能得到相同 `updated_at`，否则 LWW 会让本机改动静默输给远端）。宿主侧的
   对应实现是 `@wb/core` 的 `createClock()`，`resources`、`automation` 都从它取，不许再写
   `Date.now()` 或手搓补偿；备份钩子的兜底时间同样只用注入的 `now()`；单调性靠实测验收
   （同一毫秒连调 ≥5 次要拿到严格递增序列）。
7. **配置适配器只有一份**：各域 `lib/infra/config.js`（danmaku 是 `lib/config.js`）只留
   `CONFIG_NODES` 与域差异参数（`toItemDecl`/`aliases`/`decorateItem`/`onHostChange`/
   `stateExtras`），绑定、缓存、默认值合并、类型强制与告警来自
   `config-adapter.js` 的 `createConfigAdapter`；读取严格度用 `readMode`、越界用 `clamp`、布尔宽容
   用 `lenientBool`。
8. **备份恢复顺序写进 `backupAfter`**：备份 payload 含别域数据时声明必须先导入的域 id，不靠 zip
   或字母顺序；补正常、逆序与缺域测试，被依赖域缺失时跳过项必须写进回执，不静默丢数据。

见 [`02-ActionSchema与页面数据.md`](docs/AGENTS规范/02-ActionSchema与页面数据.md) 与
[`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md)。

## 4. 后端结构与装配

1. **注册表不导出共享助手**：`lib/index.js` 与 `lib/<域>.js` 只做注册与再导出，行级 IO、notices、
   幂等写下沉到 `lib/<域>/kernel.js`；跨域复用的后端代码放 `packages/addons/lib/backend/` 并用
   hooks 接收域差异。改完跑 `pnpm audit:cycles`（0 环，扫描 12 个插件 lib + `packages/addons/lib`
   + `packages/shell/src`；`tasks.js↔task-query/task-bulk` 那两条环就是这么来的）。
2. **共享后端只随宿主发布一份**：`dsh-workbench-host/backend/*` 由 `dist:shell` 拷进宿发包，
   `stage-release` 只改写插件的相对引用；新增共享模块必须在发布树里实测 `import()`。
3. **宿主装配层用命名端口，不用 `any` 大对象**：`packages/shell/src/index.ts` 注入的依赖写成命名
   接口（`NetworkPorts`、`ActionsPorts`），字段逐个有类型，可选依赖就地给默认值；工厂返回显式
   接口（`ActionsApi`、`AutomationEngine`）；晚绑定持有者（会话控制器、事件队列、action 分发）
   也要有类型，不许 `{ value: any }`。一次 apply 的运行态（配置桥、定时器、晚绑定持有者）由闭包
   或显式端口持有并在 dispose 清空，不写模块级可变变量。`any` 在 `strict` 下不告警，只能靠 review。
4. **断言只断言看得见的结果**：不要对视图源码做 `indexOf`/`includes` 的顺序、结构断言；顺序要跑
   真注册/真渲染，代码形态约束用 `scripts/shared/source-order.mjs`，迷你 React 垫片只有
   `scripts/shared/react-shim.mjs` 一份（放 `scripts/lib/` 会被 `.gitignore` 的 `lib` 规则吞掉）；
   构建类约束写成产物检查。
5. **宿主内建域同样过 db-guard**：`resources`/`automation`/`config`/`events`/`roles` 的表归属登记
   在 `BUILTIN_DB_DEFS`，装配层经 `guardBuiltinDb` 注入，不直接传 `state.db`；动态 action 分发与
   同步器是受控例外。

见 [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md) 与
[`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md)（「宿主装配层」与「测试断言只断言
看得见的结果」）。

## 5. 客户端构建

1. **React 只有一条取法**：宿主与各插件客户端一律 `require("react")`（构建时 external、运行时取
   DSH 共享模块表）；禁止 `__WB_HOST__.react` / `host.h`，禁止把 react / react-dom 打进产物
   （`pnpm build` 会逐个产物断言），测试桩与预览脚本用同一份 require 垫片。
2. **产物里的中文必须是原字符**：插件 `lib/client.js` 与 `packages/shell/client/client.js` 都签入
   仓库给人读，两处 `build` 固定 `charset: "utf8"`（esbuild 默认 `ascii` 会把文案写成 `zh: "\u8FD8…"`）；
   `assertPlainChinese` 与 `pnpm test:clients` 在
   退回 `\uXXXX` 转义形态时判红（正则码位区间、控制字符、BOM、双向控制符照旧写转义）。
3. **共享层外置的清单两处同改**：`shared-runtime.cjs` 的 `MODULES` 与
   `scripts/build/build-addon-clients.mjs` 的 `SHARED_MODULES` 必须逐项相同并同时升 `VERSION`；
   加新的共享件不要往 `icons`/`state-panel` 这类白名单里塞，`pnpm build` 会打印欠账单。
   闸门要查「模块真的进表」（构建脚本读 esbuild 的 metafile 输入清单），只查产物里有
   `window.__WB_SHARED__` 拦不住内联；过滤器只限定在某个 `lib/` 下，别放开到所有 `.cjs`——
   插件本地的 `button.cjs` 会和共享的 `lib/button.cjs` 撞名。
4. **客户端取数与双语文案走共享层**：查询用 `lib/client/query.cjs`（旧 `useLoad` 已委托），写后
   按域事件经 `invalidateOn` 失效；中英文查找用 `lib/client/i18n.cjs` 的 `dictOf`/`createText`，
   不复制缓存、订阅或查表回退实现。

见 [`07-客户端构建与共享运行时.md`](docs/AGENTS规范/07-客户端构建与共享运行时.md)。

## 6. 交付与发布

1. **交付必须核对 profile**：`pnpm build && pnpm dist:shell` → 用带版本标识的完整安装源安装 →
   `pnpm audit:profile`（0 一致、1 版本差异或冒烟失败、2 参数/缺包）；安装源用 `file:` 绝对路径做
   实体拷贝，不要用 `link:`。安装命令成功不等于已生效，进程未重载时必须写明「仍需重启」。
2. **profile 里只能有一个宿主 bundle**：`dsh.profile.bundles` 里同时出现 `dsh-workbench` 与
   `dsh-workbench-host` 会互相顶掉宿主前端，所有子插件报「`window.__WB_HOST__` 不存在」；装宿主
   只装发布树的 `packages/host`，`packages/shell-dist` 不要单独进 bundles，`pnpm audit:profile` 会判
   `DUPLICATE_HOST_BUNDLE`。
3. **交付前自己先跑一遍真宿主**：`dsh --profile <临时> --from-default-profile web --dump-config`
   建干净 profile → 装 `stage-release` 的完整安装源 → `dsh --profile <临时> --no-open --port <端口>`
   → 用内置浏览器带 token 打开（token 只在启动输出的 `dsh web:` 那一行）、点进工作台，确认 console
   无新增报错、关键状态有 DOM 证据；截图在后台标签页会返回上一帧，不能当唯一证据。测试 profile
   跑通不等于交付，目标 profile 仍要单独安装并写明「仍需重启」。
4. **子插件共享行必须流式**：`cordis.patch.yml` 里指向宿主/保险箱的共享行（`workbench`、
   `workbench-host`、`workbench-vault`）写成 `- { id: workbench, name: 'dsh-workbench' }` 这种单行，
   不能块式、也不能删；块式会被插件市场算进 insertedIds，装第二个 workbench 系插件就判冲突并整次
   回滚。改完跑 `node scripts/test/addon/test-market-conflict.mjs`。
5. **发布用官方 npm registry**，顺序 host → tasks → tags → sites；GitHub token、npm token 只存本机
   0600 私有文件。
6. **对测试 profile 核版本用 `--profile-dir`**：环境里的 `DSH_PROFILE_DIR` 会盖过 `--profile`，
   不显式指定时核的是用户桌面实例，「已一致」只是假象。

见 [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md)、
[`09-内置浏览器调试.md`](docs/AGENTS规范/09-内置浏览器调试.md) 与
[`05-发布与插件市场.md`](docs/AGENTS规范/05-发布与插件市场.md)。

## 7. 版本与文档

1. **版本史只写 CHANGELOG**：宿主、SDK 与每个插件在自己的 `CHANGELOG.md` 顶部追加
   `## x.y.z — YYYY-MM-DD`，并与 `package.json` 的 `version`、`wb.addon.version`、客户端
   `registerAddon` 的 `version` 同一次提交；只追加不改历史，源码注释不写版本史。交付前跑
   `pnpm audit:changelog`。
2. **文档引用只写路径 + 符号名**，不写行号、不链行锚点（同第 0 节第 5 条）。
3. **规范文档本身按统一结构写**：定位引用块 + `## 执行清单` + 逐节说明，清单只写动作、理由进正文。
   见 [`docs/AGENTS规范/README.md`](docs/AGENTS规范/README.md)。

## 规范索引

| 文档 | 覆盖内容 | 何时读 |
| --- | --- | --- |
| [`docs/AGENTS规范/README.md`](docs/AGENTS规范/README.md) | 规范写法约定、按任务找规范、全部文档索引 | 改规范、不知道该读哪篇时 |
| [`01-代码风格与目录.md`](docs/AGENTS规范/01-代码风格与目录.md) | ESLint/格式化、目录分层与纯路径迁移、单文件规模与拆分、宿主装配层端口、测试闸门与断言写法 | 写代码、迁目录、拆文件、改测试前 |
| [`02-ActionSchema与页面数据.md`](docs/AGENTS规范/02-ActionSchema与页面数据.md) | Action schema 硬规则、改完必跑、文档同步、插件页面自证数据源 | 增删改 action、写插件页面时 |
| [`03-安装与交付.md`](docs/AGENTS规范/03-安装与交付.md) | profile 版本核对、本地重装、桌面端 CLI、测试 profile 验收、避免手工拷一半 | 交付插件、改客户端、准备重启前 |
| [`UI/README.md`](docs/AGENTS规范/UI/README.md) | UI 十一维索引：布局骨架、主题配色、共享组件、图标按钮、弹层、查询输入、列表展示、窄屏移动端、跨插件插槽、验证排错、窄屏容器选型 | 改布局、样式、图标、主题、写插件视图、加跨插件入口时 |
| [`04-UI规范.md`](docs/AGENTS规范/04-UI规范.md) | 旧版 UI 规范索引（细则已拆到 `UI/`，只保留「旧节名 → 新文件」对照） | 按旧节名找文件时 |
| [`05-发布与插件市场.md`](docs/AGENTS规范/05-发布与插件市场.md) | 版本升级、构建发布树、npm 发布、GitHub 镜像、市场收录 | 发版、更新市场条目时 |
| [`06-仓库结构与cloud子模块.md`](docs/AGENTS规范/06-仓库结构与cloud子模块.md) | 宿主与 cloud 子模块的提交、构建、部署关系 | 改云端代码、更新子模块时 |
| [`07-客户端构建与共享运行时.md`](docs/AGENTS规范/07-客户端构建与共享运行时.md) | React 取法与 external、构建断言、产物字符集（中文不转义）、测试桩、共享层外置的可行边界、客户端查询层 | 改客户端构建、插件入口、产物可读性、查询层时 |
| [`08-后端域模块与迁移.md`](docs/AGENTS规范/08-后端域模块与迁移.md) | 注册表/kernel 边界、循环审计、共享后端随宿主发布、数据层共享内核、配置适配器、结构迁移形状探测与迁移守卫、备份导入列对齐、domain 自检、断言防漂移 | 拆后端模块、加共享后端、改结构迁移或备份导入时 |
| [`09-内置浏览器调试.md`](docs/AGENTS规范/09-内置浏览器调试.md) | 测试 profile 的 token 入口、console/network/DOM 取证、截图限制与常见故障排查 | 起测试服务、进真宿主自测、抓浏览器报错时 |
| [`10-CHANGELOG维护.md`](docs/AGENTS规范/10-CHANGELOG维护.md) | 版本史的唯一去处、文件头与条目格式、三处版本同步、审计报错与事故 | 升版、发版、补版本史时 |

执行宿主、业务域或跨插件交互的设计与契约，见
[`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)。
