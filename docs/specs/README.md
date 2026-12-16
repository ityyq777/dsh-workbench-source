# 个人工作台（Personal Workbench）— 方案总览

> 状态：宿主与 tasks/tags/sites 已落地；新增 storage 原生储物插件。业务数据本地 SQLite，
> 登录后按 protocol v2 与自建云端同步（树表整表覆盖 + 行级 LWW）。本文档集基于
> 本机 DSH 与已装插件源码的实测调查。

## 一句话定位

「个人工作台」是 DSH 里的一个 **共享运行时宿主**：它提供本地 SQLite、HTTP/SSE、
agent 工具、账号与同步、客户端页面框架；任务、标签、站点、储物是四个独立的 DSH 业务插件，
各自向宿主注册数据、action 与视图。安装任意业务插件都会连带安装宿主；
安装/卸载由 DSH 自己管理，没有自建插件市场。

```mermaid
flowchart TB
  subgraph DSH["DSH profile"]
    H["dsh-workbench（宿主）<br/>workbench.db · HTTP/SSE · tools"]
    T["tasks"] --> H
    G["tags"] --> H
    S["sites"] --> H
    R["storage"] --> H
    B["浏览器：ModuleLoader → client.js → __WB_HOST__"]
    B --> H
  end
  C["Workbench Cloud（自托管）<br/>账号 / 设备 / protocol v2 同步"]
  H -.->|"仅登录后"| C
```

## 快速运行

```bash
# 1. 构建宿主
pnpm install
pnpm build && node scripts/build/dist-shell.mjs

# 2. 安装到 DSH profile（会同时准备宿主）
dsh plugin --profile web add file:$PWD/packages/shell-dist
dsh plugin --profile web add file:$PWD/packages/addons/tasks
dsh plugin --profile web add file:$PWD/packages/addons/tags
dsh plugin --profile web add file:$PWD/packages/addons/sites
dsh plugin --profile web add file:$PWD/packages/addons/storage

# 3. 重启 dsh web 后：设置 → 插件 → 个人工作台
#    业务插件的安装/卸载同样在 DSH 插件页完成

# 4. 云端（可选，宿主仓库的 cloud/ 子模块；开发期不打应用镜像）
git submodule update --init cloud   # 若 clone 时未加 --recurse-submodules
cd cloud
cp .env.example .env && chmod 600 .env   # 填数据库密码与 MinIO AK/SK
docker compose up -d postgres
set -a; . ./.env; set +a
mvn -DskipTests package
java -jar target/workbench-cloud.jar
```

## 文档导航

| 文档 | 内容 |
| --- | --- |
| [01-总体架构](./01-总体架构.md) | 分层结构、包拆分、命名、关键决策 |
| [02-DSH插件设计](./02-DSH插件设计.md) | 宿主服务、生命周期、manifest、profile 接入 |
| [03-UI设计](./03-UI设计.md) | 卡片首页、沉浸式全页、slot 用法、样式规范 |
| [04-插件体系](./04-子插件体系.md) | 原生包、域注册、客户端模块、安装/卸载、跨插件依赖 |
| [05-本地存储设计](./05-本地存储设计.md) | SQLite schema、迁移策略、目录布局 |
| [06-云端设计](./06-云端设计.md) | 账号、设备、protocol v2 同步 API |
| [07-同步与登录设计](./07-同步与登录设计.md) | 离线优先、变更日志、冲突处理、设备管理 |
| [08-路线图与里程碑](./08-路线图与里程碑.md) | M0~M4 分期交付与验收标准 |
| [09-任务模块迁移方案](./09-任务模块迁移方案.md) | 任务/任务树 1:1 迁移、路径枚举、action 契约与验收 |
| [10-标签模块迁移方案](./10-标签模块迁移方案.md) | 标签 1:1 迁移、软删除、tag_mapping、action 契约与验收 |
| [11-站点模块迁移方案](./11-站点模块迁移方案.md) | 站点/目录树 1:1 迁移、路径枚举、标签与链接、action 契约与验收 |
| [13-插件体系重构方案](./13-插件体系重构方案.md) | 从“自建插件市场”迁移到 DSH 原生插件的决策记录 |
| [14-发布与插件市场](./14-发布与插件市场.md) | 发布树、npm 包名、GitHub 镜像、awesome-dsh-plugin 收录流程 |
| [15-数据备份](./15-数据备份.md) | 按模块导出/导入、zip 格式、版本兼容与部分失败报告 |
| [16-数据同步方案](./16-数据同步方案.md) | 目标 protocol v2：会话锁、时钟校准、按表游标、树整表覆盖、冲突闭环 |
| [17-文件存储设计](./17-文件存储设计.md) | 文件上传、内容寻址、本地/云端存储、S3 后端、字节同步与 GC |
| [18-统计报表设计](./18-统计报表设计.md) | 三个业务插件的统计视图、指标口径、statsReport 契约与索引 |
| [19-业务评审与重构建议](./19-业务评审与重构建议.md) | v0.5 业务模型评审：不合理需求清单、主循环设计、P0/P1/P2 重构路线 |
| [20-配置表与配置页设计](./20-配置表与配置页设计.md) | 三个业务插件的配置存储（复用 meta 键值、不同步不入备份）、configGet/Set/Reset/Options 契约、配置页与配置项目录 |
| [21-数据页设计](./21-数据页设计.md) | 任务/标签/站点只读表浏览的原始设计与 action 契约；四域共享视图重构见 27 |
| [27-存储模块迁移方案](./27-存储模块迁移方案.md) | storage 储物、元数据与标签边界、四域共享数据视图重构、构建发布与验收 |
| [28-数据清空](./28-数据清空.md) | 宿主本机与私人云端的全量清空：确认词、清空范围、云端断开策略与测试 |
| [28-储物统计详细设计](./28-物品统计详细设计.md) | 储物统计增强的详细设计（待评审） |
| [29-任务归属引导方案](./29-任务归属引导方案.md) | 显式目标表、路径创建、发现与纠正体系（待评审，未实施） |
| [30-storage批量选择与删除](./30-storage批量选择与删除.md) | 当前页选择、确认快照、原子软删除与幂等返回 |
| [31-任务全状态感受编辑](./31-任务全状态感受编辑.md) | 各状态任务感受编辑、保存契约与客户端验证 |
| [32-任务与站点树概览](./32-任务与站点树概览.md) | 全量概览、描述截断、归属引导与目录描述快照兼容边界 |
| [33-重启优先级约束](./33-重启优先级约束.md) | 原优先级预填、即时校验、重启与状态优先级契约 |
| [34-储物图标与视觉统一](./34-储物图标与视觉统一.md) | 四视图图标、共享视觉变量、空态与骨架屏、响应式及无障碍 |
| [35-视图图标契约](./35-视图图标契约.md) | 可选视图图标、无障碍标签、旧插件兼容与宿主客户端打包、首页栏目（`category`）注册字段 |
| [36-储物轻按钮与库存布局](./36-储物轻按钮与库存布局.md) | 共享按钮状态、无描边操作、库存图标顺序与缺失值 |
| [37-任务搜索与命中高亮](./37-任务搜索与命中高亮.md) | 标题描述感受搜索、字面匹配、导出筛选与安全高亮 |
| [46-连接器与凭据保险箱方案](./46-连接器与凭据保险箱方案.md) | 连接器（RSS/Webhook，后续 IMAP/CalDAV）、独立凭据保险箱、automation 与跨域搜索的全阶段设计 |
| [47-凭据保险箱0.2.0复盘](./47-凭据保险箱0.2.0复盘.md) | 0.1.0→0.2.0 的取舍复盘：七表/云同步/分组关联/口令 LWW 的代价与待拍板项 |
| [48-站点账号接入凭据分组与迁移方案](./48-站点账号接入凭据分组与迁移方案.md) | 站点账号迁入 vault、按组授权、可重入迁移与回滚方案 |
| [50-凭据保险箱集合层与通用凭据类型方案](./50-凭据保险箱集合层与通用凭据类型方案.md) | 凭据/集合/分组三层多对多复用（两张关联表）、删除业务专属 kind、迁移与站点改造 |
| [55-全局消息悬浮入口](./55-全局消息悬浮入口.md) | 跨页面常驻消息按钮：落点与层级、右下角避让、红点与合并弹跳、共用提示音事件流、左右位置配置与降级 |
| [51-邮箱账户接入流程设计](./51-邮箱账户接入流程设计.md) | 六类服务商预设与域名识别、授权码内联入保险箱、保存前 `mail.accountProbe` 自检、保险箱三态降级与错误分类 |
| [57-布尔开关统一与共享Switch组件](./57-布尔开关统一与共享Switch组件.md) | 布尔项盘点、共享 `switch.cjs`（`role="switch"`）、13 插件接入、多选仍用 checkbox、死样式清理 |
| [58-数字输入统一为校验型控件](./58-数字输入统一为校验型控件.md) | 数字输入盘点、共享 `number-field.cjs`（纯文本 + `inputMode`、范围只作提示）、非法红字且不提交、19 处接入 |
| [61-多端布局与交互适配方案](./61-多端布局与交互适配方案.md) | 五层适配模型（页面范围 / 骨架变体 / 密度 / 组件语义 / 局部容器查询）、`display` 谓词与变体解析、各插件映射与共享件清单 |
| [62-tasks-窄屏UI设计](./62-tasks-窄屏UI设计.md) | 历史样板：屏 + 面板栈、390×844 逐屏线框、变体声明、交互细则与分期；**旧样板，形态以 70 与 [narrow/tasks.md](./narrow/tasks.md) 为准** |
| [63-多端适配概念手册](./63-多端适配概念手册.md) | 概念地图与卡片五栏（事实 / 决策 / 形态 / 表达）、三条不变式与误解问答 |
| [64-视图总览页设计](./64-视图总览页设计.md) | 宿主内置只读诊断页：服务端与客户端视图注册对账、变体解析可视化、快照导出 |
| [70-窄屏设计语言v2](./70-窄屏设计语言v2.md) | 窄屏重设计的判据层：D1/D2/D3 密度分级、首屏必达、二级信息四种保留与六问、14 模块形态矩阵、六态、触控与手势、每模块提纲与 8 条验收；模块设计稿索引见 [`narrow/`](./narrow/README.md) |
| [71-资源管理设计](./71-资源管理设计.md) | 本地对象库：根路径由用户选择并可迁移（`localOnly`）、目录与资源同表（`parent_id`+`path`+`sort`+`depth`，参考 `task_node`，整表树收敛）、内容寻址布局、迁移/复制的两阶段提交与崩溃恢复、资源表与操作队列、巡检与孤儿宽限、**元数据全量同步、字节默认只推不拉、按资源手动拉取（默认分片上传、断点续传、整文件可选）、全量拉取字节开关 `cloud.pullAllBytes`（默认关，只管字节）**、本机是否同步记在 `resource_blob`、共享云端按用户分层（`u/<userId>/`）、两套云端同一套 GC、客户端凭据走宿主 `setup.cloud`、与 17 号文件的合并建议 |

| [72-DSH上游提案-updateBundle在bundle-in-use时回退原位安装](./72-DSH上游提案-updateBundle在bundle-in-use时回退原位安装.md) | 可直接提交上游的 issue 草案：被别的 bundle 用 patch 引用时插件页升级在 `removing` 步报 `bundle-in-use` 并中止；取证 `updateBundle`/`removeBundle`/`installBundle` 三处符号级行为、最小 diff（`installTarget({ replaceRunning: true })` 回退原位安装）、8 条回归清单与影响面 |
| [73-架构解耦与复用评审](./73-架构解耦与复用评审.md) | 全仓只读架构评审：备份/时钟/同步节奏三条契约债与真实数据丢失证据、共享表才是跨插件主干道（`tag_mapping` 70 处 SQL vs 13 处跨域 action）、共享件「已存在无人用」清单、P0/P1/P2 修复优先级与「明确不该动」的 10 条保留项 |
| [74-架构解耦与复用第二轮评审](./74-架构解耦与复用第二轮评审.md) | 第一轮落地后的增量复查：`sites` 备份顺序缺声明、跨插件依赖未进契约、宿主装配层 `any`/`@ts-nocheck` 与模块单例、客户端查询层/i18n/统计图半接入、标签判据五份与备份钩子墙钟回退；附建议顺序与误报排除 |

> **65–69 号已删除**：`65-sites`、`66-mail`、`67-vault`、`68-salary`、`69-统计页` 五篇窄屏设计稿已在提交
> `31b5766c` 中删除，不要恢复、也不要再引用。它们的内容由 70 号设计语言 v2 与
> [`docs/specs/narrow/`](./narrow/README.md) 下各模块设计稿取代；62 号保留为历史样板，
> 形态以 70 号与 [`narrow/tasks.md`](./narrow/tasks.md) 为准，仍需按 70 号的 8 个问题重写。

## 已验证的宿主事实（方案地基，非猜测）

以下均来自对本机 `@deepseek-ai/dsh` 及已装插件源码的直接观察：

1. 插件 client bundle 运行在共享 React 上（`react/jsx-runtime`），有 CSS Modules 管道；
   `@deepseek-ai/dsh-client-ui-theme` 提供约 114 个 `--dsw-alias-*` 语义令牌。
2. slot 贡献 API：`slots.inject(id, register)`；实测 id 包括
   `settings.plugins.tab`、`settings.plugin.item`、`sidebar.right.pane.tab`、
   `sidebar.panellist`、`shell.overlay`、`plugins.detail.section`、`plugins.bundle.config`。
3. cordis 服务端形态：包导出 `apply(ctx)` + `export const inject = [...]`，
   清理用 `ctx.effect`。可用服务：`webServer`、`connection`、`tools`、`sessions`、`settings`。
4. dshmarket 有完整 `lib/install.js`、`catalog-npm.js`、`compatibility.js`、
   `drain-journal.js`，说明 DSH 原生安装链路成熟；工作台复用这条链路，
   不再自己下载/解包插件。
5. 本仓库安装约定：profile 直接依赖 + 每包 `cordis.patch.yml`；
   业务包在 `dependencies` 声明宿主，patch 同时插入宿主行与自身行，
   Cordis loader 按 id 折叠重复行。

## 核心决策速览（详见各分册）

| # | 决策 | 选择 | 理由 |
| --- | --- | --- | --- |
| D1 | 主体形态 | 宿主 `dsh-workbench` + 三个独立业务插件 `dsh-workbench-tasks/tags/sites` | 业务可独立安装/卸载；装业务插件自动带宿主 |
| D2 | 本地权威存储 | 直接 `node:sqlite` + WAL，不走 storageDomain JSON | 需要行级变更日志、索引与事务 |
| D3 | 插件协议 | DSH 原生包 + `ctx.workbench.registerDomain`；客户端 ModuleLoader + `__WB_HOST__` | 复用 DSH 安装/激活/依赖解析；宿主只做运行时聚合 |
| D4 | 同步模型 | 离线优先 + `sync_change_log`；A 类行级 LWW，B 类树表 reconcile + 整表 full | 行级冲突面可控；树表保证 sort/path 自洽 |
| D5 | 云端 | Java 21 + Spring Boot 3.4 + PostgreSQL 16 + S3/MinIO，只做账号/设备/数据同步与文件字节 | 与插件分发完全解耦，对象存储可直接换 S3 |
| D6 | 代码库 | 宿主 pnpm monorepo + 独立 `dsh-workbench-cloud` 仓库 | 云端独立构建/部署；宿主与云端只靠 protocol v2 契约耦合 |
