# 16 WbHostBridge 与浏览器桥接

> **一句话结论**：浏览器里只有一条桥——`window.__WB_HOST__`（[`packages/sdk/src/index.ts:791-812`](../../../packages/sdk/src/index.ts#L791-L812)）。宿主客户端先于任何业务插件客户端执行，把桥挂到 `window` 上；业务插件在模块顶层调用 `registerAddon` 声明视图与插槽，宿主只做三件事：登记、随 store 变化重渲染、把导航分成「页面内路由」与「先切面板再补跳」两条路。真正的失败隔离只有插槽贡献层一处，视图层没有错误边界。

本篇只讲浏览器侧。服务端 action 分发见 [15-Action分发器](15-Action分发器.md)，插件清单与安装见 [03-SDK与插件契约](../03-SDK与插件契约.md)。

## 1. 契约：桥上有十个成员

| 成员 | 签名 | 实现 | 说明 |
| --- | --- | --- | --- |
| `react` / `jsx` / `h` | — | [`client.src.cjs:155-157`](../../../packages/shell/client/client.src.cjs#L155-L157) | 插件的 react 被构建成 external，只能从这里拿，避免两份 React |
| `registerAddon` | `(mod: WbClientModule) => void` | [`:158`](../../../packages/shell/client/client.src.cjs#L158) | 插件唯一注册入口，要求 `id` 与 `views` 数组 |
| `addons` | readonly 数组 | [`:159`](../../../packages/shell/client/client.src.cjs#L159) | 服务端 `/domains` 的清单快照，不含客户端视图组件 |
| `error` | `() => string \| null` | [`:160`](../../../packages/shell/client/client.src.cjs#L160) | 返回 `lastAddonError`，见 §6：它从未被赋值 |
| `navigateAddon` | `(addonId, viewId?, params?) => boolean` | [`:163`](../../../packages/shell/client/client.src.cjs#L163) | 跨插件跳转，参数即目标视图的 `viewParams` |
| `Slot` | 组件 | [`:166`](../../../packages/shell/client/client.src.cjs#L166) | 属主放落点，见 §5 |
| `slots` | readonly 白名单 | [`:168`](../../../packages/shell/client/client.src.cjs#L168) | 四个槽的目录，来自 `slot-catalog.cjs` |
| `registerSlot` | `(addonId, contrib)` 或 `(contrib)` | [`:171-175`](../../../packages/shell/client/client.src.cjs#L171-L175) | 单条贡献；不带 `addonId` 时记为 `"unknown"`，卸载插件无法回收 |
| `slotContributions` | `(slotId) => 摘要数组` | [`:177`](../../../packages/shell/client/client.src.cjs#L177) | 自证诊断用，返回 `{slot,id,addonId,order,title,ok,error}` |

类型侧三个结构定义了这些参数的含义：

- `WbHostBridge`（[`packages/sdk/src/index.ts:791-812`](../../../packages/sdk/src/index.ts#L791-L812)）——上表逐项对应，`registerSlot` 的两个重载也在这里声明。
- `WbClientModule`（[`:815-829`](../../../packages/sdk/src/index.ts#L815-L829)）——`id`、`title?`、`description?`、`version?`、`views[]`、`slots?`；**插槽贡献只有声明在模块里，才会随插件卸载被一起撤销**。
- `WbSlotContribution`（[`:760-771`](../../../packages/sdk/src/index.ts#L760-L771)）——`slot`、`id`、`order?`、`title?`、`icon?`、`component`、`addonId?`；`order` 缺省 100，同 `order` 按 id 字典序，与安装顺序无关。

**怎么读这张表**：左边是插件能摸到的全部能力，没有第十一项。想让宿主多做一件事，只能改 `WbHostBridge` 契约，不能在插件里绕过。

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
    Host->>Host: 模块顶层执行 window.__WB_HOST__ = 十个成员
    Note over Host: client.src.cjs 154-178 在 factory 执行期完成
    Host->>Host: apply 注入 侧栏 main 设置页 输入框 四个面板
    Loader->>Addon: 后加载插件 bundle 调用 registerAddon
    Addon->>Host: registerAddon id views slots
    Host->>Host: slotRegistry.addAll 校验插槽并发通知
    Host->>Srv: GET /workbench/api/domains
    Srv-->>Host: domains categories shellVersion
    Host->>Host: setAddons 标记存活并卸载消失的 addon
    Host->>Page: store 变化触发重渲染
    Page->>Addon: ViewOutlet 渲染 activeView.component
    Page->>Host: 点页签 go 路由串
    Page->>Host: navigateAddon 先试页面内钩子 否则暂存并切面板
```

顺序不是约定，是运行约束：

1. **宿主先挂桥**。`window.__WB_HOST__` 的赋值在模块顶层（[`client.src.cjs:154`](../../../packages/shell/client/client.src.cjs#L154)），源码注释也写明「必须在任何 addon client.js 之前就位」（[`:156`](../../../packages/shell/client/client.src.cjs#L156)）。
2. **插件后执行**。插件包的 `dsh.client.inject` 写成 `["dsh-workbench"]`（[`packages/addons/tasks/package.json`](../../../packages/addons/tasks/package.json)），`wb.addon.client` 指向构建产物 `lib/client.js`；构建脚本把两者打成同一个 `window.__ModuleLoader__` 下的独立 bundle（[`scripts/build-addon-clients.mjs`](../../../scripts/build-addon-clients.mjs)），宿主 bundle id 固定 `dsh-workbench`，插件 bundle id 是 `wb-addon-*`。
3. **插件注册完才取清单**。`registerAddon` 只写本地 registry 并 `notifyStore`（[`client.src.cjs:89-99`](../../../packages/shell/client/client.src.cjs#L89-L99)），`refreshAddons` 拉 `/domains`（[`:113-123`](../../../packages/shell/client/client.src.cjs#L113-L123)），`setAddons` 用最新清单做存活标记、把卸载插件的 registry 与插槽一起删掉（[`:100-112`](../../../packages/shell/client/client.src.cjs#L100-L112)），SSE `/workbench/api/events` 负责后续增量（[`:124-138`](../../../packages/shell/client/client.src.cjs#L124-L138)）。

**怎么读这张图**：横轴是时间，纵轴是四个进程/模块。关键只有两条：`window.__WB_HOST__` 先于插件 factory 出现；`registerAddon` 之后宿主还要拉一次 `/domains`，客户端组件与清单在 `WorkbenchPage` 里才合并。

## 3. 视图：两份清单，客户端优先

插件视图有两个来源，合并在渲染前一刻完成（[`client.src.cjs:408-415`](../../../packages/shell/client/client.src.cjs#L408-L415)）：

- `clientViews` 来自 `registry.get(currentAddon.id).views`，是**组件**；
- `manifestViews` 来自 `/domains` 返回的 `addon.views`，只有元数据（id、title），没有组件；
- `viewList = clientViews.length ? clientViews : manifestViews`——客户端模块没加载成功时退回清单，页签还在，点开只会看到「加载中/不可用 + lastAddonError」（[`:551`](../../../packages/shell/client/client.src.cjs#L551)）。

路由串格式是 `addon:<addonId>:<viewId>`；`activeView` 找不到时回退第一个视图（[`:416-419`](../../../packages/shell/client/client.src.cjs#L416-L419)）。页签组件在视图少于 2 个时整体返回 `null`（[`view-tabs.cjs:5`](../../../packages/shell/client/view-tabs.cjs#L5)）。

`view-outlet.cjs` 负责单视图挂载：`keepAlive` 的视图常驻（`hidden` 切换而非卸载），并记录自身到祖先链每一层的 `scrollTop/scrollLeft`，切回时恢复（[`view-outlet.cjs:5-20`](../../../packages/shell/client/view-outlet.cjs#L5-L20)）；非 `keepAlive` 的视图每次切换重新挂载（[`:22-29`](../../../packages/shell/client/view-outlet.cjs#L22-L29)）。

## 4. 导航：三条路径与一个共享参数包

### 4.1 三条入口

| 入口 | 触发者 | 行为 |
| --- | --- | --- |
| `navigateAddon` | 任意插件 | 交给 `addon-nav.navigate`（[`addon-nav.cjs:27-41`](../../../packages/shell/client/addon-nav.cjs#L27-L41)）：页面已挂载就直接走页面内钩子；未挂载则记 `pending` 并 `layout.selectPanel`，失败清空 `pending` 返回 `false` |
| 页面内 `go` / `navigateView` | 宿主自己 | `go(next, params)` 先写 `viewParams` 再换路由（[`client.src.cjs:421`](../../../packages/shell/client/client.src.cjs#L421)）；`navigateView` 校验视图存在才跳（[`:422-426`](../../../packages/shell/client/client.src.cjs#L422-L426)） |
| 插槽 `onNavigate` | 贡献方组件 | 宿主按**贡献方的域**绑定（[`slot-outlet.cjs:60-70`](../../../packages/shell/client/slot-outlet.cjs#L60-L70)），贡献方只传视图 id 与参数 |

`pending` 的消费在 `WorkbenchPage` 的 effect 里（[`client.src.cjs:443-449`](../../../packages/shell/client/client.src.cjs#L443-L449)）：先登记 `setHook`，再 `takePending()`；`addons` 为空时故意不取，避免清单未到就把待办丢掉。

### 4.2 viewParams 只有一个槽位

`viewParams` 是 `WorkbenchPage` 的单个 state（[`client.src.cjs:396`](../../../packages/shell/client/client.src.cjs#L396)），作为 `viewProps` 的一份子传给当前视图（[`:548`](../../../packages/shell/client/client.src.cjs#L548)）。由此产生两个可观察事实：

- **参数不区分视图**：同一插件的所有视图共享同一个 `viewParams` 对象；插件自己按视图 id 决定用不用。
- **切页签会清空参数**：页签的点击只调 `props.go("addon:" + addonId + ":" + view.id)`，不带第二参（[`view-tabs.cjs:20`](../../../packages/shell/client/view-tabs.cjs#L20)），`go` 里 `navigation[1](params || {})` 就把参数重置成 `{}`。从邮件跳到任务详情再点页签，`messageId` 这类参数会消失。

插件侧对参数的读取是显式的：mail 的 `withProps` 把 `p.viewParams` 原样透传给具体视图（[`packages/addons/mail/client/client.src.cjs:13`](../../../packages/addons/mail/client/client.src.cjs#L13)），tags 从 `props.viewParams.text` 取初始值（[`packages/addons/tags/client/client.src.cjs:146`](../../../packages/addons/tags/client/client.src.cjs#L146)）。

## 5. 插槽：属主只放落点，贡献方自带组件

```mermaid
graph TB
    subgraph 插件模块
        MAIL[wb-addon-mail]
        TASKS[wb-addon-tasks]
        SITES[wb-addon-sites]
        VAULT[wb-addon-vault]
    end
    subgraph 宿主白名单
        IA[item.actions]
        VT[view.toolbar]
        SS[settings.sections]
        HF[home.card.footer]
    end
    MAIL -->|声明落点 ownerId mail| IA
    SITES -->|声明落点 ownerId sites| IA
    TASKS -->|贡献 tasks.create-from-mail order 100| IA
    MAIL -->|贡献 mail.back-to-message order 100| IA
    VAULT -->|贡献 vault.bind-site-groups order 90| IA
    TASKS -->|owns item.kind task| IA
    IA -->|宿主按 order 升序渲染| MAIL
    IA -->|渲染时注入 contributor 的 api 与 onNavigate| TASKS
```

规则只有四条，全部能在代码里指到：

1. **白名单固定四个槽**：`item.actions`、`view.toolbar`、`settings.sections`、`home.card.footer`（[`slot-catalog.cjs:7-37`](../../../packages/shell/client/slot-catalog.cjs#L7-L37)）。slot id 写错不会报错，只会永不显示——所以 `pnpm test:slots` 变成必需项。
2. **贡献校验严格**：必须是对象、`id` 非空、`component` 是函数、slot 在目录里、同槽 id 不重复；重复者被拒而不是覆盖（[`slot-registry.cjs:30-53`](../../../packages/shell/client/slot-registry.cjs#L30-L53)）。排序是 `order` 升序再 id 字典序（[`:99-102`](../../../packages/shell/client/slot-registry.cjs#L99-L102)），所以同一批贡献的顺序与安装顺序无关。
3. **属主只放落点**：属主渲染 `Slot` 并传 `item`（`WbItemRef` 形状：`kind`、`id`、`title?`、`subtitle?`，[`packages/sdk/src/index.ts:748-757`](../../../packages/sdk/src/index.ts#L748-L757)）。sites 的记录行（[`packages/addons/sites/client/client.src.cjs:908-913`](../../../packages/addons/sites/client/client.src.cjs#L908-L913)）与 mail 的详情动作条（[`packages/addons/mail/client/views/detail-tools.cjs:58-67`](../../../packages/addons/mail/client/views/detail-tools.cjs#L58-L67)）都是这样做的。
4. **卸载即撤销**：贡献声明写在 `registerAddon` 的 `slots` 里（tasks [`client.src.cjs:376`](../../../packages/addons/tasks/client/client.src.cjs#L376)、mail [`client.src.cjs:22-24`](../../../packages/addons/mail/client/client.src.cjs#L22-L24)、vault [`client.src.cjs:63-73`](../../../packages/addons/vault/client/client.src.cjs#L63-L73)），宿主在 `setAddons` 里按 `addonId` 调 `slotRegistry.removeAddon`（[`client.src.cjs:109`](../../../packages/shell/client/client.src.cjs#L109)）。

### 5.1 「回到原处」由来源方自己实现

邮件→任务的回链是这条规则的标准样例，方向是反的：

- 任务侧只写数据：`dedupeKey = "mail.message:<id>"`，描述里追加一行 `来源邮件：wb-mail:<id>`，并且**不解析任何来源格式**（[`packages/addons/tasks/client/views/slot-task-from-message.cjs:1-22`](../../../packages/addons/tasks/client/views/slot-task-from-message.cjs#L1-L22)）。
- 邮件侧贡献 `mail.back-to-message`，只对 `item.kind === "task"` 生效，用自己的正则 `/wb-mail:([A-Za-z0-9_.:-]+)/` 认领，再 `props.onNavigate("messages", { messageId })`（[`slot-back-to-message.cjs:27-40`](../../../packages/addons/mail/client/views/slot-back-to-message.cjs#L27-L40)）。`onNavigate` 由宿主绑定到贡献方自己的域，所以邮件只能跳自己的 `messages` 视图。

一处与目录说明不一致：`item.actions` 的 props 文档要求 `kind` 带命名空间、举例 `mail.message`（[`slot-catalog.cjs:18-20`](../../../packages/shell/client/slot-catalog.cjs#L18-L20)），tasks/mail 遵守了，但 sites 写的是裸 `kind: "site"`（[`packages/addons/sites/client/client.src.cjs:910`](../../../packages/addons/sites/client/client.src.cjs#L910)），vault 也按裸 `"site"` 匹配（[`packages/addons/vault/client/views/slot-bind-site-groups.cjs`](../../../packages/addons/vault/client/views/slot-bind-site-groups.cjs)）。想给站点加贡献，必须照现状写 `"site"`。

**怎么读这张图**：左边是声明方，中间是宿主白名单，右边是渲染方向。实线从插件指向它声明或贡献的槽；一个槽可以被多个属主放落点、被多个插件贡献，宿主只按 `order` 与 id 排序后逐个渲染，贡献方之间互不可见。

## 6. 错误边界：只有插槽层有

- **插槽贡献**有独立边界：每个贡献包一层 `componentDidCatch`，失败只把自己从画面移除，同时 `registry.markError` 记诊断并 `console.error`（[`slot-outlet.cjs:26-44`](../../../packages/shell/client/slot-outlet.cjs#L26-L44)、[`:30-34`](../../../packages/shell/client/slot-outlet.cjs#L30-L34)）。这是全仓客户端**唯一**一处 `componentDidCatch`。
- **视图层没有边界**：`ViewOutlet` 直接 `h(view.component, ...)`（[`view-outlet.cjs:19-20`](../../../packages/shell/client/view-outlet.cjs#L19-L20)），插件视图在 render 里抛错会一路冒到工作台页面之外的宿主边界，表现是整块区域空白或整页崩，而不是「只有这个视图失败」。
- **`error()` 是空实现**：`lastAddonError` 在 [`:34`](../../../packages/shell/client/client.src.cjs#L34) 初始化为 `null`，全文件只有两处读取（[`:160`](../../../packages/shell/client/client.src.cjs#L160) 与 [`:551`](../../../packages/shell/client/client.src.cjs#L551)），没有任何赋值，所以插件调用 `host.error()` 永远拿到 `null`。它原本要暴露的「插件加载失败」信息目前只落在 console。
- **`currentAddon.error` 分支不可达**：渲染时有一张错误卡（[`:545-546`](../../../packages/shell/client/client.src.cjs#L545-L546)），但 `addons` 在 [`:401`](../../../packages/shell/client/client.src.cjs#L401) 已按 `a.enabled` 过滤，而服务端恰好用 `enabled: rec.error === null` 标记（[`packages/shell/src/index.ts:174`](../../../packages/shell/src/index.ts#L174)）——setup 抛错的域根本进不了 `currentAddon`，这张卡是死代码。

结论：插件想「单视图失败不拖垮整页」，只能自己在视图根节点包错误边界；宿主目前不代劳。

## 7. 结论清单

1. 桥只有一条，契约 21 行：10 个成员，定义在 [`packages/sdk/src/index.ts:791-812`](../../../packages/sdk/src/index.ts#L791-L812)，实现在 [`client.src.cjs:154-178`](../../../packages/shell/client/client.src.cjs#L154-L178)。
2. 宿主客户端必须最先执行：`window.__WB_HOST__` 在模块顶层赋值（[`:154`](../../../packages/shell/client/client.src.cjs#L154)），插件靠 `dsh.client.inject:["dsh-workbench"]` 与构建顺序保证后加载（[`packages/addons/tasks/package.json`](../../../packages/addons/tasks/package.json)）。
3. `registerAddon` 只登记，不渲染：写 registry、`slotRegistry.addAll`、`notifyStore`（[`:89-99`](../../../packages/shell/client/client.src.cjs#L89-L99)）。
4. 视图清单两条来源、客户端优先：`registry.views` → `/domains.views` 回退（[`:409-411`](../../../packages/shell/client/client.src.cjs#L409-L411)）。
5. 导航两条路：页面内钩子 / 暂存 + `layout.selectPanel`（[`addon-nav.cjs:27-41`](../../../packages/shell/client/addon-nav.cjs#L27-L41)）。
6. `viewParams` 单槽位、切页签即清空（[`client.src.cjs:396`](../../../packages/shell/client/client.src.cjs#L396)、[`view-tabs.cjs:20`](../../../packages/shell/client/view-tabs.cjs#L20)）。
7. 插槽白名单四个、贡献校验严、顺序与安装无关（[`slot-registry.cjs:30-53`](../../../packages/shell/client/slot-registry.cjs#L30-L53)、[`:99-102`](../../../packages/shell/client/slot-registry.cjs#L99-L102)）。
8. `onNavigate` 按贡献方域绑定，跨插件跳转不需要贡献方知道属主（[`slot-outlet.cjs:60-70`](../../../packages/shell/client/slot-outlet.cjs#L60-L70)）。
9. 回链由来源方自己贡献：任务写标记、邮件认领（[`slot-back-to-message.cjs:27-40`](../../../packages/addons/mail/client/views/slot-back-to-message.cjs#L27-L40)）。
10. 失败隔离只有插槽层；视图层无边界、`error()` 恒 `null`、错误卡不可达（[`slot-outlet.cjs:30`](../../../packages/shell/client/slot-outlet.cjs#L30)、[`client.src.cjs:34`](../../../packages/shell/client/client.src.cjs#L34)、[`:545-546`](../../../packages/shell/client/client.src.cjs#L545-L546)）。
