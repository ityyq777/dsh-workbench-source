# 16 WbHostBridge 与浏览器桥接

> **一句话结论**：浏览器里只有一条桥——`window.__WB_HOST__`（运行时实现
> [`packages/shell/client/client.src.cjs`](../../packages/shell/client/client.src.cjs)，
> 类型契约 [`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)，经
> [`packages/sdk/src/index.ts`](../../packages/sdk/src/index.ts) 再导出）。
> 宿主客户端先于任何业务插件客户端执行，把桥挂到 `window` 上；业务插件在模块顶层调用
> `registerAddon` 声明视图与插槽，宿主只做三件事：登记、随 store 变化重渲染、把导航分成
> 「页面内路由」与「先切面板再补跳」两条路。真正的失败隔离只有插槽贡献层一处，视图层没有错误边界。

本篇只讲浏览器侧。服务端 action 分发见 [15-Action分发器](15-Action分发器.md)，插件清单与安装见
[03-SDK与插件契约](03-SDK与插件契约.md)。

## 1. 契约：一个对象、运行时十二个成员

运行时桥在 `client.src.cjs` 一次性赋值。它不是「宿主全部能力」，而是
「插件在自己模块顶层就能拿到的东西」：

| 成员 | 实现位置 | 背后对象 | 说明 |
| --- | --- | --- | --- |
| `basePath` | `client.src.cjs` 引用 `shared/api-base.cjs` 的 `API_BASE` | `API_BASE` | 工作台 HTTP API 挂载前缀 `/workbench/api`；插件不要自己写死路径 |
| `apiFor` | 同文件的 `apiFor(id)` | `apiCache` | 按域 id 缓存 `WbClientApi`：`call`、`schema`、`subscribe`、`onDomainEvent`、`isConnected`、`onConnection` |
| `caps` | 同文件的 `caps` | `addonState.addons` | 客户端能力探测 `has(domainId)`；目录尚未加载时按可用返回 `true`，由后端兜底 |
| `registerAddon` | `client.src.cjs` 的 `registerAddon` | 插件注册表 + 插槽注册表 | 插件唯一注册入口，要求 `id` 是字符串、`views` 是数组；同 id 重复注册先撤销旧插槽再覆盖 |
| `addons` | 同文件的 `addons` getter | `addonState.addons` | `/domains` 的清单快照，**不含**客户端视图组件 |
| `error` | 同文件的 `error()` | `lastAddonError` | 全文件无赋值，恒 `null`，见 §6 |
| `navigateAddon` | 同文件的 `navigateAddon` | `addon-nav.cjs` 的 `navigate` | 跨插件跳转，第三参即目标视图的 `viewParams` |
| `Slot` | 同文件的 `Slot` | `slot-outlet.cjs` 的 `Slot` | 属主放落点，见 §5 |
| `slots` | 同文件的 `slots` | `slot-catalog.cjs` 的 `slots` | 五个槽的目录 |
| `registerSlot` | 同文件的 `registerSlot` | `slot-registry.cjs` 的 `add` | 单条贡献；不带 `addonId` 时记为 `"unknown"`，卸载插件无法回收 |
| `slotContributions` | 同文件的 `slotContributions` | `slot-registry.cjs` 的 `describe` | 自证诊断用，返回 `{slot,id,addonId,order,title,ok,error}` |
| `display` | 同文件的 `display()` | `displayFacts.snapshot()` | 当前设备能力描述符快照；SDK 的 `WbHostBridge` 尚未声明这个成员 |

**契约与实现的差别只有一处**：`packages/sdk/src/client-slots.ts` 的 `WbHostBridge`
声明了 11 个成员（上表除 `display` 外的全部成员）；运行时比类型多一个 `display`。
早期类型里的 `react`、`jsx`、`h` 已经删除，插件端出现 `host.react` / `host.h` 是历史写法。
插件取 React 一律走 `require("react")`，构建时被标成 external，运行时从 DSH 共享模块表取（见
[07-客户端构建与共享运行时](../AGENTS规范/07-客户端构建与共享运行时.md)）。

类型侧四个结构定义这些参数的含义：

- `WbHostBridge`（[`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)）——上表除 `display` 外的逐项对应，`registerSlot` 的两个重载也在这里；`WbClientApi` 定义同文件。
- `WbClientModule`（[`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)）——`id`、`title?`、`description?`、`version?`、`views[]`、`slots?`；`views[]` 项带 `id`、`title`、`component`、`icon?`、`display?`、`density?`；`keepAlive?` 仍由运行时支持但类型尚未声明。**插槽贡献只有声明在模块里，才会随插件卸载被一起撤销**。
- `WbSlotContribution`（[`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)）——`slot`、`id`、`order?`、`title?`、`icon?`、`component`、`addonId?`；`order` 缺省 100，同 `order` 按 id 字典序，与安装顺序无关。
- `WbSlotRenderProps`（[`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)）——贡献组件实际收到的 props：`slot`、`ownerId`、`contributorId`、`lang`、`t`、`api`（贡献方自己的域）、`onNavigate`、`item?`，其余载荷透传。

```mermaid
classDiagram
    class 宿主桥 {
        +string basePath
        +function apiFor
        +object caps
        +string registerAddon
        +array addons
        +string error
        +string navigateAddon
        +string Slot
        +array slots
        +string registerSlot
        +string slotContributions
        +function display
    }
    class 插件注册表 {
        +Map entries
        +void set
        +object get
        +bool has
    }
    class 插槽注册表 {
        +object add
        +array get
        +array describe
        +void removeAddon
    }
    class 插槽目录 {
        +array slots
        +bool has
        +object get
        +array ids
    }
    class 插槽落点 {
        +function Slot
        +object payloadOf
    }
    class 跨插件导航 {
        +bool navigate
        +void setHook
        +void setLayout
        +object takePending
    }
    class 视图页 {
        +string route
        +object navigation
        +void go
        +void openAddon
    }
    宿主桥 --> 插件注册表 : registerAddon 写入
    宿主桥 --> 插槽注册表 : registerSlot 与 slots
    宿主桥 --> 插槽落点 : 属主直接按 Slot 渲染
    宿主桥 --> 跨插件导航 : navigateAddon 委托
    插槽落点 --> 插槽注册表 : 取排序后的贡献
    插槽落点 --> 插槽目录 : 校验 slot id 是否合法
    视图页 --> 跨插件导航 : setHook 与 takePending
    视图页 --> 插件注册表 : 按 id 取 views
```

怎么读：中间那个「宿主桥」是唯一暴露给插件的对象，其余六个类都是它的后台。箭头方向就是
调用方向，没有反向依赖——插件注册表不知道插槽存在，插槽注册表不知道视图存在，
跨插件导航只认识 `(panelId, addonId, viewId, params)` 四个值。`视图页` 是唯一同时读注册表
和导航器的类，所以「注册了却没渲染」「跳了却没到」这类问题都落在它身上。

两个细节决定了桥的边界。`registerAddon` 只是把模块写进注册表，
真正的清单来自异步的 `/domains`，所以桥先认识「组件」、后认识「元数据」；`Slot` 是组件而不是
函数调用，属主渲染时传入的 `item` 会原样流到插槽注册表的每个贡献（`slot-outlet.cjs`），
桥本身不解释 `kind` 的含义，也不校验载荷字段。

## 2. 注册→渲染→导航的完整时序

```mermaid
sequenceDiagram
    autonumber
    participant Loader as DSH 前端加载器
    participant Host as 宿主 client.js
    participant Addon as 插件 client.js
    participant Srv as 宿主 /workbench/api
    participant Page as WorkbenchPage

    Loader->>Host: 先加载宿主 bundle id dsh-workbench
    Host->>Host: 模块顶层执行 window.__WB_HOST__ = 十二个成员
    Note over Host: client.src.cjs 模块顶层（factory 执行期）完成赋值
    Host->>Host: apply 注入 侧栏 main 设置页 输入框 四个面板
    Loader->>Addon: 后加载插件 bundle 调用 registerAddon
    Addon->>Host: registerAddon id views slots
    Host->>Host: slotRegistry.addAll 校验插槽并 notifyStore
    Host->>Srv: GET /workbench/api/domains
    Srv-->>Host: domains categories shellVersion
    Host->>Host: setAddons 标记存活并卸载消失的 addon
    Host->>Page: store 变化触发重渲染
    Page->>Addon: ViewOutlet 按 display 变体选壳渲染 activeView
    Page->>Host: 点页签 go 路由串
    Page->>Host: navigateAddon 先试页面内钩子 否则暂存并切面板
```

怎么读：图里有两条异步线（`/domains` 与 SSE），所以顺序不固定：桥先认识组件、
后认识元数据，「页签在、内容是加载中」就来自这个时间差。注册只写本地注册表并递增版本号，
真正渲染要等 `enabled` 与清单同时到位。

顺序不是约定，是运行约束：

1. **宿主先挂桥**。`window.__WB_HOST__` 的赋值在模块顶层（[`client.src.cjs`](../../packages/shell/client/client.src.cjs)），
   源码注释也写明它必须在任何 addon client.js 之前就位。
2. **插件后执行**。插件包的 `dsh.client.inject` 写成 `["dsh-workbench"]`（[`packages/addons/tasks/package.json`](../../packages/addons/tasks/package.json)），
   `wb.addon.client` 指向构建产物 `lib/client.js`；构建脚本把两者打成同一个 `window.__ModuleLoader__`
   下的独立 bundle（[`scripts/build/build-addon-clients.mjs`](../../scripts/build/build-addon-clients.mjs)），
   宿主 bundle id 固定 `dsh-workbench`，插件 bundle id 是 `wb-addon-*`。
3. **插件注册完才取清单**。`registerAddon` 只写本地注册表并 `notifyStore`，
   `refreshAddons` 拉 `/domains`，
   `setAddons` 用最新清单做存活标记、把卸载插件的注册表项与插槽一起删掉，
   SSE `/workbench/api/events` 负责后续增量。

**怎么读这张图**：横轴是时间，纵轴是四个进程/模块。关键只有两条：`window.__WB_HOST__` 先于
插件 factory 出现；`registerAddon` 之后宿主还要拉一次 `/domains`，客户端组件与清单在
`WorkbenchPage` 里才合并。图里刻意把「注册」和「拉清单」画成两条独立的线——它们没有先后依赖，
慢的是网络，不是脚本执行。

### 2.1 一个插件在桥上的生命周期

时序图看的是「一次加载」，状态图看的是「之后还会经过哪些态」：

```mermaid
stateDiagram-v2
    state "未注册" as idle
    state "已登记" as registered
    state "清单不可见" as hidden
    state "可渲染" as renderable
    state "清单兜底" as fallback
    state "渲染中" as mounted
    state "加载卡" as loading
    state "已卸载" as unloaded
    [*] --> idle
    idle --> registered : registerAddon 校验后写注册表并 notifyStore
    registered --> registered : 同 id 重注册先撤销旧插槽
    registered --> hidden : 清单里 enabled 为 false
    hidden --> registered : 修复后清单重新出现
    registered --> renderable : 清单到达且客户端 views 非空
    registered --> fallback : 清单到达但客户端 views 为空
    renderable --> mounted : 路由命中 viewId
    mounted --> renderable : 切页签或返回
    fallback --> mounted : 点开清单项且 component 是函数
    fallback --> loading : 点开清单项但 component 不是函数
    loading --> mounted : 客户端组件随后注册到位
    registered --> unloaded : setAddons 里该 id 消失
    renderable --> unloaded : 同上
    unloaded --> [*]
```

怎么读：`registered` 是「插件代码已经跑过，但宿主还没确认它在不在」的中间态，几乎所有怪异现象
都发生在这里。`hidden` 分支来自 `WorkbenchPage` 的 `filter(a => a && a.enabled)`
（[`packages/shell/client/pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs)），
而服务端把 `enabled` 定义成 `rec.error === null`
（[`packages/shell/src/infra/domains/lifecycle.ts`](../../packages/shell/src/infra/domains/lifecycle.ts) 与
[`packages/shell/src/actions/capabilities.ts`](../../packages/shell/src/actions/capabilities.ts)）——setup 抛错的域
根本进不了视图页，所以「装上了却看不见」通常不是桥的问题，而是域注册失败。

`fallback --> loading` 那条边对应「清单里有视图、客户端没有组件」：宿主仍然允许路由进入该视图，
`canRender` 为假就走加载卡（`page.cjs` 的加载卡分支），而不是拒绝跳转。
这样页签与入口不会因为客户端 bundle 加载慢而消失；客户端模块注册后 store 版本递增，加载卡再变为
可渲染视图。`unloaded` 只有一条入口 `setAddons`
（`setAddons`），它同时清注册表与插槽贡献——这也是「插槽贡献必须写在 `registerAddon` 里」的原因。

## 3. 视图：两份清单，客户端优先

插件视图有两个来源，合并在渲染前一刻完成（[`packages/shell/client/pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs) 的 `WorkbenchPage`）：

- `clientViews` 来自 `registry.get(currentAddon.id).views`，是**组件**；
- `manifestViews` 来自 `/domains` 返回的 `addon.views`，只有元数据（id、title），没有组件；
- `viewList = clientViews.length ? clientViews : manifestViews`——客户端模块没加载成功时退回清单，
  页签还在，点开只会看到「加载中/不可用 + lastAddonError」（`page.cjs` 的加载卡分支）。

```mermaid
flowchart TD
    R["route = addon:addonId:viewId"] --> E{"addons 里有该 id 且 enabled"}
    E -->|"否"| N["currentAddon 为空，路由不成立"]
    E -->|"是"| M{"registry 里有客户端模块"}
    M -->|"否"| C0["clientViews 为空"]
    M -->|"是"| C1["clientViews = mod.views"]
    C0 --> P["viewList = manifestViews"]
    C1 --> P2["viewList = clientViews"]
    P --> S["hostConfig.declared 时过滤 config 视图"]
    P2 --> S
    S --> W{"viewId 命中 viewList"}
    W -->|"命中"| A["activeView = 该视图"]
    W -->|"未命中"| A0["activeView = viewList 第一项"]
    A --> K{"component 是函数"}
    A0 --> K
    K -->|"是"| O["ViewOutlet 按 display 选壳渲染"]
    K -->|"否"| L["加载卡，lastAddonError 有值则 addon_unavailable"]
```

怎么读：图里唯一的分叉点是「客户端 views 是否非空」，往下全是确定性逻辑，没有第三次回退。
由此可以推出三种「版本不匹配」的实际表现：

1. **客户端多、清单少**（客户端比后端新）：页签按客户端顺序排，多出来的视图照常渲染。
   清单只影响插件卡片、能力说明和 `/domains` 消费者，不影响视图页。
2. **客户端少、清单多**（客户端没加载或版本旧）：页签按清单顺序排，点开是加载卡；
   如果 `component` 缺失但清单 id 与 `onNavigate` 目标一致，跳转仍然「成功」（只是看到加载中）。
3. **顺序不同**：以 `viewList` 的来源为准，客户端注册顺序决定页签顺序；清单顺序只在你
   走兜底分支时才是可见顺序。路由串 `addon:<id>:<viewId>` 不受顺序影响。

`activeView` 的兜底是 `viewList[0]`（`WorkbenchPage` 的 `wantedView`），所以「跳到不存在的视图」不会白屏，
只会落到第一个页签。`component` 存在但不是函数时 `canRender`（`typeof activeView.component === "function"`）
为假，`WorkbenchPage` 同样走加载卡而不是白屏。React #130 的风险在另一条路径：绕过视图注册直接渲染工厂
返回值（如 `data-view.cjs` 返回 `{ DataView, DOMAIN }` 未取 `.DataView`）才会把对象当元素类型，见 §7 与
[07 §6](07-视图与跨插件界面.md)。

页签组件在视图少于 2 个时整体返回 `null`（[`view-tabs.cjs`](../../packages/shell/client/chrome/view-tabs.cjs)）。
`view-outlet.cjs` 负责单视图挂载与形态裁决：`ViewOutlet` 先用 `displayFacts.useDisplay(boxRef, hostRef)`
取设备描述符，再对每个保留项调 `variants.resolveVariant(entry.view, display)`（`display-variants.cjs`）；
`views[].display` 是有序变体集合，未声明或一条不命中时回落到 `view.component`。选中组件用
`h(component, payload)` 渲染，wrapper 输出 `data-view-id`、`data-wb-variant`（`<viewId>.<variantId>`）、
`data-wb-density`。传给视图的 props 在宿主 `stableViewProps`（`api`、`lang`、`addonId`、`t`、`viewParams`、
`onNavigate`）之上再追加 `active`、`display`、`density`、`variant`；插件注册壳常用
`packages/addons/lib/view-props.cjs` 原样透传，只覆盖 `h`、`React`、`title`、`lang`、`Slot`。
`density` 优先取 `view.density`，否则由 `displayFacts.densityOf(display)` 推导。

`keepAlive` 的视图常驻（`hidden` 切换而非卸载，引用存在 `kept` 里），并记录自身到祖先链每一层的
`scrollTop/scrollLeft`，切回时恢复（`view-outlet.cjs` 的 `useLayoutEffect`）；非 `keepAlive` 的视图每次切换重新挂载。
`keepAlive` 目前只被 `view-outlet.cjs`、tasks 的统计视图与 devtools 的工具视图使用，SDK 的
`WbClientModule.views` 类型尚未声明它（`display` 与 `density` 已声明）。

## 4. 导航：三条路径与一个共享参数包

### 4.1 三条入口

| 入口 | 触发者 | 行为 |
| --- | --- | --- |
| `navigateAddon` | 任意插件 | 交给 `addon-nav.navigate`（[`addon-nav.cjs`](../../packages/shell/client/chrome/addon-nav.cjs)）：页面已挂载且页面内钩子返回非 `false` 时直接走页面内路由；未挂载或钩子返回 `false` 则记 `pending` 并 `layout.selectPanel(panelId)`，切面板失败/缺失时清空 `pending` 返回 `false` |
| 页面内 `go` / `navigateView` | 宿主自己 | `go(next, params)` 先写 `viewParams` 再换路由（[`pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs)）；`navigateView` 校验目标 `viewId` 在当前视图表里才跳（同文件的 `navigateView`） |
| 插槽 `onNavigate` | 贡献方组件 | 宿主按**贡献方的域**绑定（[`slot-outlet.cjs`](../../packages/shell/client/chrome/slot-outlet.cjs)），贡献方只传视图 id 与参数 |

`pending` 的消费在 `WorkbenchPage` 的 effect 里（[`pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs)）：
先登记 `setHook`，再 `takePending()`；`addons` 为空时故意不取，避免清单未到就把待办丢掉。
钩子命中时 `openAddon` 取 `registry` 或清单里的视图列表（声明了 `hostConfig.declared` 时滤掉 `config` 视图），
`viewId` 不命中就落第一项，
所以「先切面板再补跳」不会因为目标视图不在首页入口里而失败。

### 4.2 viewParams 只有一个槽位

`viewParams` 是 `WorkbenchPage` 的单个 state（[`pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs)），
作为 `stableViewProps` 的一份子传给当前视图（`WorkbenchPage` 的渲染段），再由 `ViewOutlet` 同一份下发给
当前视图与 `keepAlive` 保留的视图。由此产生两个可观察事实：

- **参数不区分视图**：同一插件的所有视图共享同一个 `viewParams` 对象；插件自己按视图 id 决定用不用。
- **切页签会清空参数**：页签的点击只调 `props.go("addon:" + addonId + ":" + view.id)`，不带第二参
  （[`view-tabs.cjs`](../../packages/shell/client/chrome/view-tabs.cjs)），`go` 里调用 `navigation[1]` 时传入
  `params || {}`，参数就被重置成 `{}`。从邮件跳到任务详情再点页签，`messageId` 这类参数会消失。

插件注册壳对形态字段与 `viewParams` 的透传统一走
[`packages/addons/lib/view-props.cjs`](../../packages/addons/lib/view-props.cjs)：mail 的 `withProps`
（[`packages/addons/mail/client/client.src.cjs`](../../packages/addons/mail/client/client.src.cjs)）把
`p.viewParams` 原样交给具体视图，mail 视图在 `views/shell/session.cjs` 读 `props.viewParams.messageId`；
tags 在 [`packages/addons/tags/client/records/store.cjs`](../../packages/addons/tags/client/records/store.cjs)
读 `props.viewParams.text` 作为初始筛选。devtools 的注册壳仍只挑固定字段，但也显式透传 `display`、`variant`、
`density` 与 `viewParams`。
需要「以后再回来还能定位」的信息不能只靠这个参数包，必须落成业务数据；
07 §5.1 用「任务 → 回原邮件」的完整往返画了这条约束。

## 5. 插槽：属主只放落点，贡献方自带组件

```mermaid
graph TB
    subgraph PLUGINS["插件模块"]
        MAIL["wb-addon-mail"]
        TASKS["wb-addon-tasks"]
        SITES["wb-addon-sites"]
        VAULT["wb-addon-vault"]
    end
    subgraph SLOTS["宿主白名单"]
        IA["item.actions"]
        VT["view.toolbar"]
        SS["settings.sections"]
        HF["home.card.footer"]
        SP["secret.picker"]
    end
    MAIL -->|"声明落点 ownerId mail"| IA
    SITES -->|"声明落点 ownerId sites"| IA
    TASKS -->|"声明落点 ownerId tasks"| IA
    TASKS -->|"贡献 tasks.create-from-mail order 100"| IA
    MAIL -->|"贡献 mail.back-to-message order 100"| IA
    VAULT -->|"贡献 vault.bind-site-groups order 90"| IA
    VAULT -->|"贡献 vault.secret-picker order 10"| SP
    MAIL -->|"账户表单放 secret.picker 落点"| SP
    TASKS -->|"owns item.kind task"| IA
    IA -->|"宿主按 order 升序渲染"| MAIL
    IA -->|"渲染时注入 contributor 的 api 与 onNavigate"| TASKS
```

**怎么读这张图**：左边是声明方，中间是宿主白名单，右边是渲染方向。实线从插件指向它声明或
贡献的槽；一个槽可以被多个属主放落点、被多个插件贡献，宿主只按 `order` 与 id 排序后逐个渲染，
贡献方之间互不可见。图里没有画「贡献方 → 属主」的箭头，因为这条边不存在：贡献组件拿到的
`api` 是贡献方自己的域，`onNavigate` 也只能跳贡献方自己的视图（`slot-outlet.cjs`）。

规则只有四条，全部能在代码里指到：

1. **白名单固定五个槽**：`item.actions`、`view.toolbar`、`settings.sections`、`home.card.footer`、`secret.picker`
   （[`slot-catalog.cjs`](../../packages/shell/client/chrome/slot-catalog.cjs)）。slot id 写错不会报错，
   只会永不显示——所以 `pnpm test:slots` 变成必需项。
   当前仓库内实际有属主渲染的落点是 `item.actions`、`view.toolbar` 与 `secret.picker`；
   `settings.sections` 与 `home.card.footer` 虽在白名单中，暂无属主渲染点。
2. **贡献校验严格**：必须是对象、`id` 非空、`component` 是函数、slot 在目录里、同槽 id 不重复；
   重复者被拒而不是覆盖（[`slot-registry.cjs`](../../packages/shell/client/chrome/slot-registry.cjs)）。
   排序是 `order` 升序再 id 字典序（`slot-registry.cjs` 的 `get`），
   所以同一批贡献的顺序与安装顺序无关。
3. **属主只放落点**：属主渲染 `Slot` 并传 `item`（`WbItemRef` 形状：`kind`、`id`、`title?`、`subtitle?`、`url?`，
   [`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts)）。
   sites 的记录行（[`packages/addons/sites/client/views/parts/main-parts.cjs`](../../packages/addons/sites/client/views/parts/main-parts.cjs)，
   经共享探针 `lib/client/host-env.cjs` 的 `Slot` 在宿主没提供时降级为 `null`）与 mail 的详情动作条
   （[`packages/addons/mail/client/views/detail-tools.cjs`](../../packages/addons/mail/client/views/detail-tools.cjs)）、
   mail 账户表单的 `secret.picker` 落点（[`packages/addons/mail/client/ui/account-form.cjs`](../../packages/addons/mail/client/ui/account-form.cjs)）
   都是这样做的；sites 的更多操作面板（`panels/more-panel.cjs`）也放了同样的 `item.actions` 落点。
4. **卸载即撤销**：贡献声明写在 `registerAddon` 的 `slots` 里（tasks
   [`client.src.cjs`](../../packages/addons/tasks/client/client.src.cjs)、mail
   [`client.src.cjs`](../../packages/addons/mail/client/client.src.cjs)、vault
   [`client.src.cjs`](../../packages/addons/vault/client/client.src.cjs)），宿主在
   `setAddons` 里按 `addonId` 调 `slotRegistry.removeAddon`（[`client.src.cjs`](../../packages/shell/client/client.src.cjs)）。

### 5.1 「回到原处」由来源方自己实现

邮件→任务的回链是这条规则的标准样例，方向是反的：

- 任务侧只写数据：`dedupeKey = "mail.message:<id>"`，描述里追加一行 `来源邮件：wb-mail:<id>`，
  并且**不解析任何来源格式**（[`packages/addons/tasks/client/views/slot-task-from-message.cjs`](../../packages/addons/tasks/client/views/slot-task-from-message.cjs)
  的 `KIND`、描述写入与 `dedupeKey`）。
- 邮件侧贡献 `mail.back-to-message`，只对 `item.kind === "task"` 生效，用自己的正则
  `/wb-mail:([A-Za-z0-9_.:-]+)/` 认领，再 `props.onNavigate("messages", { messageId })`
  （[`slot-back-to-message.cjs`](../../packages/addons/mail/client/views/slot-back-to-message.cjs) 的 `REF` 正则与 `onNavigate` 调用）。
  `onNavigate` 由宿主绑定到贡献方自己的域，所以邮件只能跳自己的 `messages` 视图。

一处与目录说明不一致：`item.actions` 的 props 文档要求 `kind` 带命名空间、举例 `mail.message`
（[`slot-catalog.cjs`](../../packages/shell/client/chrome/slot-catalog.cjs)），tasks/mail 遵守了，
但 sites 写的是裸 `kind: "site"`（[`packages/addons/sites/client/views/parts/main-parts.cjs`](../../packages/addons/sites/client/views/parts/main-parts.cjs)），
vault 也按裸 `"site"` 匹配（[`packages/addons/vault/client/views/slot-bind-site-groups.cjs`](../../packages/addons/vault/client/views/slot-bind-site-groups.cjs)）。
想给站点加贡献，必须照现状写 `"site"`。

## 6. 错误边界：只有插槽层有

```mermaid
flowchart TB
    subgraph RENDER["渲染路径"]
        P["WorkbenchPage 渲染"]
        P --> V["ViewOutlet 挂载插件视图"]
        P --> S["Slot 落点挂载贡献"]
        P --> H["宿主系统页与首页"]
    end
    subgraph ISOLATION["失败隔离"]
        V --> V1["h(选中 component, payload) 无边界"]
        V1 --> V2["异常冒到宿主外层，整块空白或整页崩"]
        S --> S1["每个贡献包一层 SlotBoundary"]
        S1 --> S2["componentDidCatch 只移除该贡献"]
        S2 --> S3["registry.markError 记诊断并 console.error"]
        H --> H1["宿主自己的错误处理"]
    end
    subgraph DIAG["诊断入口"]
        E["host.error()"] --> E1["读 lastAddonError"]
        E1 --> E2["全文件无赋值，恒 null"]
        C["currentAddon.error 错误卡"] --> C1["enabled 先过滤，分支不可达"]
    end
```

怎么读：图里唯一带 `componentDidCatch` 的分支是 `SlotBoundary`（`slot-outlet.cjs` 的 `componentDidCatch`），这是全仓客户端唯一一处错误边界。它只包住**单个贡献**：一个贡献抛错，
边界把它从画面移除、写一条 `markError` 诊断，其余贡献与属主页面继续渲染。

三条「没有边界」的路径各有不同后果：

- **视图层**：`ViewOutlet` 直接 `h(component, payload)`（`view-outlet.cjs`，`component` 取形态壳或
  `view.component`），
  插件视图在 render 里抛错会一路冒到工作台页面之外的宿主边界，表现是整块区域空白或整页崩，
  而不是「只有这个视图失败」。插件想隔离只能自己在视图根节点包错误边界，宿主不代劳。
- **`error()`**：`lastAddonError` 在 `client.src.cjs` 初始化为 `null`，没有任何赋值；
  只有 `error()` 成员与传给 `WorkbenchPage` 的 `getLastAddonError` 读取它（后者供加载卡显示
  `addon_unavailable`），所以插件调用 `host.error()` 永远拿到 `null`。
  它原本要暴露的「插件加载失败」信息目前只落在 console。
- **`currentAddon.error` 错误卡**：渲染时确实有这张卡（`AddonErrorPanel`），
  但 `addons` 在 `WorkbenchPage` 里已按 `a.enabled` 过滤，而服务端用 `enabled: rec.error === null` 标记
  （`packages/shell/src/infra/domains/lifecycle.ts` 与 `packages/shell/src/actions/capabilities.ts`）——
  setup 抛错的域根本进不了 `currentAddon`，这张卡是死代码。

结论：插件想「单视图失败不拖垮整页」，只能自己在视图根节点包错误边界；宿主目前不代劳。
插槽层之所以能隔离，是因为它是宿主自己的组件边界，可以在渲染每个贡献时决定「失败了就跳过这一个」。

## 7. 结论清单

1. 桥只有一条，运行时 12 个成员，实现在 [`client.src.cjs`](../../packages/shell/client/client.src.cjs)；
   类型契约 [`packages/sdk/src/client-slots.ts`](../../packages/sdk/src/client-slots.ts) 声明 11 个
   成员，运行时多一个 `display`，以运行时为准（§1）。
2. 宿主客户端必须最先执行：`window.__WB_HOST__` 在模块顶层赋值，插件靠
   `dsh.client.inject:["dsh-workbench"]` 与构建顺序保证后加载（[`packages/addons/tasks/package.json`](../../packages/addons/tasks/package.json)）。
3. `registerAddon` 只登记，不渲染：写注册表、`slotRegistry.addAll`、`notifyStore`。
4. 视图清单两条来源、客户端优先：`registry.views` → `/domains.views` 回退（`WorkbenchPage` 的 `viewList`）；
   渲染时由 `ViewOutlet` 按 `views[].display` 变体选壳，未命中回落 `view.component`（§3）。
5. 导航两条路：页面内钩子 / 暂存 + `layout.selectPanel`（[`addon-nav.cjs`](../../packages/shell/client/chrome/addon-nav.cjs)）。
6. `viewParams` 单槽位、切页签即清空（[`pages/workbench/page.cjs`](../../packages/shell/client/pages/workbench/page.cjs)、
   [`view-tabs.cjs`](../../packages/shell/client/chrome/view-tabs.cjs)）。
7. 插槽白名单五个、贡献校验严、顺序与安装无关（[`slot-registry.cjs`](../../packages/shell/client/chrome/slot-registry.cjs) 的 `add` 与 `get`）。
8. `onNavigate` 按贡献方域绑定，跨插件跳转不需要贡献方知道属主
   （[`slot-outlet.cjs`](../../packages/shell/client/chrome/slot-outlet.cjs)）。
9. 回链由来源方自己贡献：任务写标记、邮件认领
   （[`slot-back-to-message.cjs`](../../packages/addons/mail/client/views/slot-back-to-message.cjs)）。
10. 失败隔离只有插槽层；视图层无边界、`error()` 恒 `null`、错误卡不可达
    （[`slot-outlet.cjs`](../../packages/shell/client/chrome/slot-outlet.cjs)、
    [`client.src.cjs`](../../packages/shell/client/client.src.cjs) 的 `error` 与 `AddonErrorPanel`）。

相邻章节：[07 视图与跨插件界面](07-视图与跨插件界面.md)（业务侧同一套视图与插槽）、
[03-SDK与插件契约](03-SDK与插件契约.md)（`WbClientModule` 的声明与构建）、
[15-Action分发器](15-Action分发器.md)（`api.call` 的下一跳）、
[04-UI规范](../AGENTS规范/04-UI规范.md)（跨插件界面红线）。
测试：[`scripts/test/shell/test-workbench-navigation.mjs`](../../scripts/test/shell/test-workbench-navigation.mjs)、
[`scripts/test/addon/test-addon-slots.mjs`](../../scripts/test/addon/test-addon-slots.mjs)、
[`scripts/audit/ui/audit-slots.mjs`](../../scripts/audit/ui/audit-slots.mjs)、
[`scripts/test/client/test-clients.mjs`](../../scripts/test/client/test-clients.mjs)。
