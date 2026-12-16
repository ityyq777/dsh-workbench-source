# Action schema 与页面数据

> **管什么**：Action schema 与实现的契约、宿主配置 schema 的单一来源、列表分页与运行时入参
> 校验、调用来源、事件队列授权、表声明与插件页面取数。
> **什么时候读**：增删改 action、改 schema 或事件队列、改表声明、写插件页面取数前。
> **交付前必跑**：`node scripts/audit/audit-actions.mjs`、`pnpm test:action-validate`、
> `pnpm test:native && pnpm test:tags && pnpm test:sites`。

## 执行清单

> 开工前看这一节就够；每条对应下文一节，理由、事故与命令细节在那节里。

1. **改完 action 跑审计与测试**：`node scripts/audit/audit-actions.mjs` 零问题，再跑
   `pnpm test`、`pnpm test:action-validate`、`pnpm test:native`。→ 见「改完必跑」
2. **schema 与实现逐字段对齐且配置从声明生成**：声明的必须真读到、读到的必须声明（`ALIASES`
   登记别名），`required` 与实现一致，宿主配置字段由 `HOST_CONFIG_ITEMS`/`preferenceItems` 派生。
   → 见「硬规则」与「宿主配置 schema 从声明生成」
3. **五处版本号同批改**：`package.json` 的 `version` 与 `wb.addon.version`、
   `client/client.src.cjs`、`lib/index.js` 同改，`pnpm build:clients`。→ 见「硬规则」
4. **能力清单指向真实 action**：`records[].primaryAction` 指向真实存在的 action，
   `warnings` 为空。→ 见「硬规则」
5. **列表分页只认一套参数**：入参 `pageNumber`/`pageSize`，出参 `items`/`total`/`hasMore`，
   用 `normalizeListQuery` 归一，字段名照 `ListQuery`/`ListResult<T>`。→ 见「列表分页契约」
6. **入参由宿主在分发口校验**：`packages/shell/src/actions/validate-args.ts` 默认 warn-only，
   `WB_ACTION_VALIDATE=enforce` 抛 `INVALID_ARGS`。→ 见「运行时入参校验（0.31.0 起）」
7. **不自带 `actionSchema` 副本**：`packages/addons/lib/action-schema-view.cjs` 是共享视图，
   页面调 `actions.list`。→ 见「Action 页与 schema 快照只读宿主注册表（0.31.0 起）」
8. **`origins` 是唯一权限字段**：上界写 `origins`，默认启用写 `originsDefault`；
   不给 agent 写 `["ui", "plugin"]`。→ 见「调用来源（origins）：唯一的权限字段」
9. **先声明事件授权再 `publish`**：`events.publishes` 列出的类型才允许 `api.events.push`；
   订阅写 `subscriptionAction`，不写静态 `subscriptions`。→ 见「事件队列：先声明授权，再发布/订阅」
10. **一个域只开一个 `onEvent`**：名字 `<前缀>.onEvent`，按 `args.type` 自行分派，
    `origins` 恰为 `["plugin"]`。→ 见「事件队列的消费入口：一个域只开 `onEvent`」
11. **表声明写全性质与备份键**：表写 `persistence`，`backupKey` 对 `exportData()` 键，
    密文/盐值/包裹密钥列 `mask: true`，内嵌写 `null`。→ 见「表声明是宿主数据页的契约（0.17.5 起）」
12. **插件页面只用本域 action 取数**：`setup(api)` 注册只读 action，不调 `api.schema()`、
    `capabilities.*`；用 `api.call("<域>.xxx")`。→ 见「插件页面必须自证数据源，不许走宿主统一接口」


这一节不是文档洁癖：agent 调用工作台时，唯一能看到的就是每个 action 的 schema
（`actions.help` 里的 `input`、描述、`required`、示例）。schema 写错或写漏，agent
就会传错参、传了不生效，或者干脆不敢传——**大部分时间都是 DSH 读 schema 填参数的**。
所以 schema 是和实现同等的契约，改实现必须同步改 schema。

## Action schema 与能力清单

### 硬规则

1. **声明了就必须真读**。`input.properties` 里出现的字段，实现里必须能读到并生效；
   声明了却不生效，agent 会以为传了有用，排查成本极高。
2. **读到了就必须声明**。实现接受 `args.x`（含别名如 `args.taskId`、`args.nodeId`）
   就必须写进 schema，或者在宿主兼容层的别名表里显式登记；否则 agent 永远发现不了。
3. **`required` 必须和实现一致**。实现会抛错的必填项，schema 里必须 `required`；
   反过来 schema 写的必填，实现也不能悄悄放过。
4. **描述必须写真实取值**。枚举型参数的描述要和代码常量一致（例：`PUT_TYPES` 有
   `0/1/2/3/4` 时，描述就不能只写 0~3）；有副作用的 action（软删除、级联清理、
   写 meta 表）要在描述里说清。
5. **agent 可见的 schema 变化必须升版本号**。新增/改名/删除参数、改 `required`、
   改枚举，都算对 agent 的破坏性变更，四处版本号一起改：
   `package.json` 的 `version` 与 `wb.addon.version`、`client/client.src.cjs`、
   `lib/index.js`（`lib/client.js` 是产物，跑 `pnpm build:clients` 重建）。
6. **能力清单（capabilities）要跟着走**。新增记录域或桌面卡片时，
   `records[].primaryAction` 必须指向真实存在的 action，`warnings` 必须为空。

### 宿主配置 schema 从声明生成

宿主自己的配置 action（`wb.configSet` / `wb.configGet`）也对 agent 可见，可写字段必须从声明派生，
不能手写一份平行 schema；否则声明加了范围、枚举或上限，agent 与保存校验仍按旧副本工作：

- 全局配置项只在 `packages/shell/src/actions/host/host-config-items.ts` 的 `HOST_CONFIG_ITEMS`
  声明，`hostConfigSchemaProperties()` 遍历它生成 `configSet` 的属性、枚举、范围与描述。
- 备份与云端偏好只在 `packages/shell/src/actions/backup-schemes.ts` 的 `preferenceItems` 声明，
  `preferenceConfigSchemaProperties()` 从同一份声明生成属性、枚举、`maxItems`、`pattern` 等；
  默认值、保存校验与界面描述也读同一份声明。
- 新增、改名或调整配置项限制时先改声明，不在 `input.properties`、前端校验或默认值表另抄一份。
  `scripts/test/host/test-host-backup-schemes.mjs` 会逐项核对 `wb.configSet` 的 schema
  与 `preferenceItems` 一致；改完跑 `pnpm test:host-backup-schemes`、`pnpm test:host-config`、
  `node scripts/audit/audit-actions.mjs`。

### 列表分页契约

所有面向 agent 的列表 action 只认一套分页参数，契约定义在 `packages/sdk/src/data.ts`
的 `ListQuery` / `ListResult<T>`：

- 入参只有 `pageNumber`（从 1 开始）与 `pageSize`，不再出现 `limit`、`offset`、`page`
  或列表游标。分页默认值与上限由各域自己声明，但字段名不能变。
- 出参必须带 `items`、`total`、`pageNumber`、`pageSize`、`hasMore`。`records`、`tags`、
  `tables` 这类旧字段可以保留给现有界面读，但只能作为兼容别名，不能再作为 agent 的规范字段。
- 后端用 `packages/addons/lib/backend/list-page.js` 的 `normalizeListQuery` / `listResult`
  归一化参数与出参，不要在各域重写夹取逻辑。
- `cursor` 只保留给同步语义（如邮件 IMAP 的 `beforeUid` / `uidValidity`），不能用于列表翻页。
- 新增或修改列表 action 时同步更新 `packages/sdk/src/data.ts` 的契约注释、本文件、
  对应插件 CHANGELOG，并跑 `pnpm test:action-schema` 与相关域测试。

### 运行时入参校验（0.31.0 起）

schema 不只是给 agent 看的说明书，现在由宿主在分发口执行。`packages/shell/src/actions/validate-args.ts`
实现了 JSON Schema 的一个子集：`type`（含 `integer`）、`required`、`properties`、
`additionalProperties`（`false` 或子 schema）、`items`、`enum`、`const`、`oneOf`、`anyOf`、
`minLength`、`pattern`、`minimum`、`maximum`。未识别的关键字一律跳过，不引入 ajv。

- **位置**：`invokeAction` 在来源校验之后、业务 `execute` 之前调用 `assertArgsValid`；
  找不到 action 时不做校验，仍走原来的「没有业务插件注册」错误。
- **模式**：默认 warn-only——打印告警并写一条审计（`error` 以「【入参告警，未拦截】」开头，
  `force: true` 保证只读 action 也留痕），调用照常放行。设 `WB_ACTION_VALIDATE=enforce`
  改为硬失败，抛 `INVALID_ARGS`，错误信息形如
  `tasks.create 入参不合法 → args.due_at: expected string, got integer`，插件 `execute` 不会被执行。
- **过渡理由**：历史上不少调用方传参比较宽松（测试桩、内部互调），一次性硬失败会大面积炸；
  先收集告警、逐个修 schema 或调用方，再切 enforce。
- **它不替代业务校验**：类型/必填之外的范围、联动、权限仍由插件 `execute` 自己判断，
  宿主只保证「声明与入参对得上」。
- 回归：`pnpm test:action-validate`（校验器单测 + 分发器接线，含「非法时 execute 未被调用」）。

### Action 页与 schema 快照只读宿主注册表（0.31.0 起）

插件**不得**再自带 `actionSchema` 副本（历史实现是 `trackActions` + `registerActionSchemaAction`，
或 `lib/domain/actions.js` 里维护 `defs` 数组再注册 `<域>.actionSchema`）。这些副本会和
`registerAction` 的真实 schema 漂移，还让 Action 页有两套数据源。

- Action 页与预览一律调宿主 `actions.list`：`{ detail: true, domain: "wb-addon-<域>" }`；
  跨域总览只传 `{ detail: true }`。宿主不再对结果做任何补全装饰（`decorateSchemaResult` 已删）。
- 新增/改 action 后不需要再同步任何「快照注册」代码；跑 `pnpm test:addon-action-schema-actions` /
  `test:addon-action-schema-view` 即可确认视图仍在读宿主注册表。
- 共享视图 `packages/addons/lib/action-schema-view.cjs` 是唯一实现，插件只传 `domain` 与 `t` 文案。

### 调用来源（origins）：唯一的权限字段

每个 action 可以声明 `origins`，决定哪些来源能调用它：`ui`（界面）/ `plugin`（同进程插件）/
`agent`（DSH agent 通过 Workbench tool）/ `sync`（云同步）。

- **声明是上界**（`origins`）。省略时默认 `["ui", "plugin", "agent"]`；`sync` 必须显式声明才会出现。
  用户在宿主「Action 权限」页只能在这个范围内增减，越界配置得到 `ACTION_ORIGIN_UNSUPPORTED`。
- **默认启用另算**（`originsDefault`，⊆ `origins`，省略=上界）。「支持 agent 但默认不给」
  写 `origins: ["ui", "agent"]` + `originsDefault: ["ui"]`。
- **不给 agent 就写 `["ui", "plugin"]`**；**只给界面（安全约束）写 `["ui"]`**。
  不要再引入 `agentEnabled` / `agentLocked` 之类的第二个开关——权限只用这两个字段。
- **住宿主元 action 一律声明**：改权限的 `actions.setActionOrigins` 自身钉死 `["ui"]`；
  能替 agent 发起会话的 `host.agentRun` 声明 `["plugin"]`（agent 不可调，避免自我放大）。
- **执行期 guard 不删**。来源数组是宿主的统一第一道门，插件 `execute` 里的
  `only()` / `deny()` 是第二道；两道都保留，放开数组不会削弱安全边界。
- 新增 action 时顺手确认默认来源对不对：写操作一般 `["ui", "plugin"]`，读类可省略。

### 改完必跑

```sh
pnpm build:clients              # lib/client.js 是产物，版本号要跟 client.src.cjs 一致
node scripts/audit/audit-actions.mjs  # schema ↔ 实现 ↔ 版本号 ↔ 文档 四向核对，必须零问题
node scripts/audit/audit-lines.mjs    # 手写源行数：>600 告警、>900 阻断（生成物不计）
pnpm test:native && pnpm test:tags && pnpm test:sites && pnpm test:action-validate
```

`scripts/audit/audit-actions.mjs` 无头加载宿主与三个插件，直接拿真实注册的 schema 做比对：

- 版本漂移：五处版本号必须一致；
- `required` 字段是否都在 `properties` 里；
- 声明了但实现从不读的参数；
- 实现读了但没声明、也没登记在别名表里的参数；
- `capabilities` 的 `primaryAction` 是否都存在、`warnings` 是否为空；
- 文档覆盖只作提醒（文档会晚一拍，schema 不能）。

新增兼容别名时改脚本里的 `ALIASES`；静态扫描确有误报的字段改 `NON_SCHEMA`，
并在注释里写清原因，不要为了让脚本变绿而放宽规则。


声明必须 ⊇ 执行期 guard：`execute` 里写着 `only(ctx, ["ui", "plugin"])` 却在 `origins` 里只声明 `["ui"]`，那条 guard 的分支永远调不通（2026-11-21 的教训：`vault.lease` 声明缺 plugin，邮件同步报「不允许 plugin 来源调用」）。跨插件的后台调用（如邮件取保险箱凭据）走的就是 plugin 来源，后台专用动作要显式声明 `["plugin"]`。`node scripts/test/infra/test-origin-decls.mjs` 会静态比对两者，已挂进 `pnpm test:native`。

### 事件队列：先声明授权，再发布/订阅

队列是白名单制：`DomainDef.events` 就是插件交给宿主的授权清单，**声明本身有约束力**，
不是展示文案。

- `events.publishes` 里列出的类型才允许 `api.events.push`，否则抛错「事件未声明，不允许发布」；
  宿主自己的 `host.events.push` 会带上 `HOST_EVENT_DECLS`，因此也只能发清单内的类型
  （不传清单的内部/测试调用才免校验）。宿主唯一自带的事件是 `host.ready`。
- 订阅没有静态数组：域在 `events.subscriptionAction` 里声明一个查询 action（完整 action 名，
  无入参、`origins` 恰为 `["plugin"]`），宿主每轮 drain 每域调用一次，返回此刻订阅的完整类型
  集合（`string[]` 或 `{ types: string[] }`，可含 `"*"`）。声明了静态 `subscriptions` 属于
  非法写法，域注册时直接报错；查询失败/超时按未订阅降级，进「订阅查询快照」可查。
- 声明项写 `{ type, description }`：`description` 用一句话说清**何时发、载荷大概长什么样**，
  宿主「事件队列」页的「插件」页签按这份清单对账。
- 不要为「先写着」而声明用不到的类型：它等于给该插件开放了发布/接收该事件的权限。

### 事件队列的消费入口：一个域只开 `onEvent`

宿主事件队列的订阅由 `DomainDef.events.subscriptionAction` 指向的查询 action 回答——它只回答
「此刻订阅什么」，投递仍只进消费入口。规矩是：

- 每个域只注册**一个**消费入口，名字形如 `<插件 action 前缀>.onEvent`（`message.onEvent`、
  `mail.onEvent`；前缀不必等于 domain id）。宿主把所有订阅到的事件都投到这一个 action，
  插件拿 `args.type` 自己分派——不要为每种事件各开一个 action，否则每加一条订阅就要改
  action 清单、文档与数据页。
- `onEvent` 与订阅查询 action 的 `origins` 都必须恰好是 `["plugin"]`，省略或包含
  `ui`/`agent`/`sync` 时宿主直接拒绝（查询失败按未订阅降级）；这样事件不会被界面或
  agent 顺手消费/伪造。
- 入参由宿主固定为 `{ eventId, deliveryId, type, source, payload, createdAt }`，
  schema 里按事件体声明（至少 `eventId`/`type`/`payload`），描述里写清是队列投递、
  以及当前处理哪些 `type`。
- 归属校验：宿主在本域 action 表里找 `*.onEvent`；找不到或 `origins` 不符就抛出对账可见的
  错误，所以别的域的入口不会被误投。一个域注册多个 `*.onEvent` 时取第一个，别这么写。
- 注册顺序：同一个 `setup(api)` 里注册 `xxx.onEvent` 与 `xxx.eventSubscriptions` 两个
  action，并在 `DomainDef.events.subscriptionAction` 里写明查询入口；查询 action 必须在
  drain 第一次调用前注册好，否则该轮按「查询失败、未订阅」降级。
- 分派时对未知 `type` 返回 `{ ok: true, handled: false }` 并记一行日志，别静默吞掉。
- push 与消费必须解耦：`push` 里不要等下游返回值，也不要把下游异常重新抛给业务写路径；
  投递失败由队列自己重试/进死信（`host_event_delivery.last_error`），可在宿主数据页查看。

## 表声明是宿主数据页的契约（0.17.5 起）

`DomainDef.tables` 不再只是「给备份和文档看的表名」，而是宿主统一数据页的读取白名单：

- 每张表必须写清**数据性质** `persistence`：`"persistent"`（用户数据，随同步与备份走）或
  `"ephemeral"`（本机运行时状态，如消息、弹幕、采集游标，换机即重建）。字符串写法 `"tasks"`
  等价 `{ name: "tasks" }`，**没有性质声明**——未声明的表既不进云同步也不进备份，数据页会标
  「未声明」并提示补齐；宿主不替你猜默认值（0.28.0 起）。
- 要给中文名、说明、默认排序列、列掩码或备份映射就写对象
  （`{ name, persistence, backupKey?, label?, desc?, sort?, readonly?, columns?: Array<string | { name, label?, hidden?, mask? }> }`）。
- `backupKey` 是表在插件 `exportData()` 里的 payload 键：缺省等于表名；插件把多张表导出成
  `tags`/`mappings` 这种驼峰键时必须显式写（否则宿主按表名找不到、该表就备份不到）；
  写成 `null` 表示这张表内嵌在别的记录里（日历出席人、邮件附件、保险箱密文），可以同步但
  不能单表勾选备份。改 `exportData` 的键名要同步改 `backupKey`，`pnpm test:backup` 会逐表校验。
- 数据性质是行为而非注释：同步 `bindings()` 只收 `persistent` 的表，`sync.tables` 里写了临时表
  也会被跳过，并在账号与同步页的「不参与同步的表」里列出与原因；备份同样只认 `persistent`
  且 `backupKey !== null` 的表——勾选临时表会被 400 拒绝，导入包里声称带临时表整包拒收
  （口径见 `docs/架构文档/host/shell/数据与同步.md` §5、`docs/架构文档/08-数据配置与同步.md` §8）。
- **声明了就必须真读，读到了就必须声明**：宿主只直读声明过的表，没声明的表连 `wb.dataQuery`
  都调不到；密文、盐值、包裹密钥这类列必须声明 `mask: true`，宿主在输出层统一替换成 `***`。
  「自己 dataQuery 里已经掩过码」不算——宿主直读那条路径不经过插件代码。
- 域自己仍提供 `dataTables`/`dataQuery` 时（第三方插件保留这种自由），宿主的查询优先交给它执行、
  失败才回落直读；只靠 `dataTables` 暴露而未声明的表，作为「可选发现」进目录，但只能经属主读取。
- 改表声明或列语义时同步：`docs/架构文档/08-数据配置与同步.md`、以及
  `pnpm test:data-catalog`（声明两种写法/分组/白名单/掩码/属主优先）、`pnpm test:host-data`
  与 `pnpm test:table-persistence`（性质归一、同步闸门、全插件逐项声明）。
- 表的真实结构仍以 `PRAGMA table_info` 为准，声明只补展示与安全语义；两者不一致时界面会显示
  `exists: false` 的条目（声明了但库里没有），这是故意的漂移信号，不要把它静默过滤掉。


另有一条只影响「怎么升级」的声明契约：`DomainDef.update`（`{ source: "npm", package, registry?, distTag? }`），
规则见 [`03-安装与交付.md`](./03-安装与交付.md) 的「插件自己声明 npm 更新来源」一节。宿主 0.35.41 起
`host.addons.*` 与首页「插件」页已下线，这条声明暂时没有界面消费方。


## 插件页面必须自证数据源，不许走宿主统一接口

宿主提供 `GET /workbench/api/schema`、`api.schema(domain)`、`capabilities.*`、
`actions.list` 这类**跨域统一接口**，用途是宿主自己的调试台、agent 发现与跨插件编排；
它们不是业务插件页面取数的捷径。

业务页面归各业务插件自己，取数也只能用**本插件注册的 action**：

1. 需要运行时信息（清单、统计、配置快照等）时，在插件 `setup(api)` 里注册自己的只读
   action，例如 `tasks.stats`、`tags.list`、`sites.tree`；页面用 `api.call("<域>.xxx")`
   调用本域 action，不要 `api.schema()` 或直连宿主路由。
2. 统一接口只服务宿主场景，不要求每个插件都提供某个页面；插件没加载时，页面按错误态
   降级，不伪造空数据、也不回退去问宿主。
3. 新增这类 action 同样是 agent 可见的 schema 变更：同步五处版本号、`docs/插件功能清单.md`
   与对应测试（参照 `test:action-schema`）。
4. 判据很简单：**这个页面删掉宿主对应路由后还能不能用**。不能，就是踩了这条线。
5. 两个例外。其一是**数据浏览**：2026-11 起各业务插件不再自带「数据」页，也不再注册
   `<域>.dataTables` / `<域>.dataQuery`，只读浏览统一走宿主「数据」页（`wb.dataTables` /
   `wb.dataQuery`）。这条不违反上面的原则——表由插件在 `registerDomain({ tables })` 里声明，
   **表声明就是契约**，宿主只按声明做白名单式只读浏览，不碰任何业务写入路径。
   回归：`pnpm test:data`（断言 13 个插件不再有数据页 action/视图）。
   其二是**宿主自有的 Action 权限页**：它不属于任何业务插件，数据直接读宿主注册表
   （`actions.list(detail=true)`）。2026-12 起各插件不再注册 `<域>.actionSchema` 自证清单，
   宿主的 `decorateSchemaResult()` 装饰也已删除；插件只需照常 `api.action(name, def)` 声明
   `input` 与 `origins`，清单义务交给注册表。回归：`pnpm test:addon-action-schema-actions`、
   `pnpm test:agent-access`。

历史教训：`Action 清单` 页最初读宿主 `GET /workbench/api/schema`，升级后宿主缺路由时
整页报 `no schema api`；后来改为各插件注册 `<域>.actionSchema` 自证清单（多 10 份要同步的
副本，装饰逻辑还会替插件补全漏列项）。2026-12 再收敛回「页面读注册表」：Action 页是宿主
自己的页面，注册表就是唯一数据源，既不再依赖宿主 schema 路由，也不需要插件自证。
