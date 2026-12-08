# mail 模块窄屏 UI 设计

> 本文是 [61-多端布局与交互适配方案](61-多端布局与交互适配方案.md) 的第二个模块级落地文档（第一个是
> [62-tasks-窄屏UI设计](62-tasks-窄屏UI设计.md)），只回答一个问题：**邮件插件在 390×844 上到底长什么样、
> 怎么接线、怎么验**。术语（描述符 / 变体 / 屏 / 面板栈 / 密度 / L0–L2）以
> [63-多端适配概念手册](63-多端适配概念手册.md) 为准，本文不重复定义。本文只写设计、**不改代码**；
> 每个结论都标注来自哪个文件的哪个符号，没读到的一律写「待确认」。
>
> 同组文档：[65 sites 窄屏](65-sites-窄屏UI设计.md) · [66 mail 窄屏](66-mail-窄屏UI设计.md) ·
> [67 vault 窄屏](67-vault-窄屏UI设计.md) · [68 salary 窄屏](68-salary-窄屏UI设计.md)。

---


> **口径修订（2026-12，用户实机反馈）**：第一版窄档顶栏是「两行」——文件夹 chip / 未读 chip /
> 搜索 / 刷新挤在第一行，搜索展开后再占第二行；文件夹与筛选虽然进了 `kind:"bottom"` 面板，
> 但 chip 仍然常驻，等于把桌面侧栏压成一条横滑带。现行口径为 **抽屉优先**：顶栏一行
> （返回/标题 + 搜索图标 + 「⋯」），文件夹、未读、排序、账号全部收进「文件夹与筛选」抽屉；
> 选择模式下顶栏换成「×」+「已选 N 封」+「⋯」，批量动作进底部动作条或抽屉，不做 chip 横滑。
> 细则见 [`04-UI规范.md`](../AGENTS规范/04-UI规范.md)「共享组件：窄屏」红线。

## 结论先行

> **判定口径修订（2026-12 第二批）**：本文原先「保留 L1、不要声明变体」的结论**已废止**（见下方第 2 条）。
> 现行规范要求所有变体指向**同一个入口组件**（`docs/AGENTS规范/04-UI规范.md` 窄屏红线第 6 条，
> 样板 `packages/addons/tasks/client/client.src.cjs`）：宿主解析出 `variant` 只是换 `props.variant`
> 这个值，组件类型与 `key` 都不变，`Inbox` 不会重挂，门禁/查询/已选/正文缓存/滚动快照都不会丢；
> 同时宿主与总览页能回答「这台设备渲染成哪个壳」。因此 mail 现在在 `views[]` 里声明 `compact` 变体
> （`when: { maxWidth: 899 }`，与 `[data-wb-lt900]` 同档），组件内只读 `props.variant`。

1. **mail 的窄屏问题不是「没有设计」，是「设计接不上」。** `packages/addons/mail/client/views/messages.cjs`
   里已经有一版完整的窄档——`isCompactMode`（`DV.isCompact` 的别名）、`compactBar()`、
   `wbmlc-screen` / `wbmlc-bar` / `wbmlc-body` / `wbmlc-sheet`、`PS.PanelHost` 出口——但插件入口
   `packages/addons/mail/client/client.src.cjs` 的 `withProps` 只往下传七个字段，**把 `display` 丢了**，
   而 `packages/addons/lib/display-variants.cjs` 的 `isCompact` 首行是 `if (!display) return false`。
   于是这套窄档在生产里恒不生效：它是活着的死代码。（`display` 透传已由
   `packages/addons/lib/view-props.cjs` 统一修好；该别名随后被 `props.variant` 取代。）
2. ~~**mail 应该保留 L1 组件内切换，不要声明变体。**~~（已废止，理由见上方口径修订：变体指向同一个
   入口组件时不会重挂，不存在「丢位置、丢草稿、重发列表请求」。）
   原论证：邮件的状态全部挂在 `Inbox` 之上，声明变体会在 `view-outlet` 处换组件、重挂整棵树。
3. **窄档要正面解决的是三件事：写、读、选。** 写 = `compose.cjs` 的 `Editor` 推进 `kind:"full"` 面板，
   发送条放 `.wbpanel-foot`（不是 `sticky-bar`，理由见 §6.4）；读 = 整屏详情 + 正文溢出可切换 +
   去掉重复的读条（`detail-pane.cjs` 自带的 `wbml-read-bar` 与 `wbmlc-bar` 现在会叠两个返回按钮）；
   选 = `bulk.cjs` 的 `tools` 收进顶栏、批量动作进底部条。
4. **锁定态优先于任何屏，且「解锁后回到原位置」今天并不成立。** `lock-gate.cjs` 的 `Guarded` 在锁定时
   直接不渲染 `Inner`，`Inbox` 整个卸载，`panels` 这个 ref 与 `returning` 快照一起消失。要满足
   「解锁后回原处」，位置必须落在**入口之外**（`sessionStorage`），不能靠组件内 ref（§6.9、§9）。

---

## 1. 现状盘点

### 1.1 今天在 390×844 上真实发生的事

`packages/addons/mail/client/ui/styles.cjs` 里没有一条 `@media (max-width)`（`pnpm audit:narrow` 当前
PASS），窄档的东西其实**已经写好了**，只是没有任何触发路径。今天 390 宽下命中的是这几条：

| 规则（符号） | 390 下的后果 | 属于 |
| --- | --- | --- |
| `.wbml-layout{grid-template-columns:300px minmax(0,1fr)}`；`:where([data-wb-lt900])` 下改 `flex-direction:column` | 左栏固定 300px，列表只剩四五十像素；900 以下三栏竖着叠三段 | 宽档排版自适应 |
| `:where([data-wb-lt900]) .wbml-listpane{max-height:62vh}`、`.wbml-detailpane{max-height:70vh}` | 列表与详情各自变成限高小窗，屏里出现两个滚动条 | 宽档排版自适应 |
| `@container mail-list (min-width:620px)` | 390 下不命中，行停留在「两行四列」栅格 | 容器查询（L2） |
| `.wbmlc-*` / `.wbml-` 窄档前缀 | 类名齐全、样式齐全，**没有任何代码路径会渲染它们** | L1（断了） |

一句话：**760 以下，mail 的真实形态是「三栏纵向堆叠 + 两段 62vh/70vh 限高」，不是窄屏设计。**

### 1.2 首要缺口：`display` 死在 `withProps`

这是本文最重要的一节，因为不修它，后面所有屏的设计都不会出现在屏幕上。

链路（左端是宿主，右端是视图）：

```mermaid
flowchart LR
  A["宿主 ResizeObserver<br/>describe()"] --> B["view-outlet 的 payload<br/>display / density / variant 全量"]
  B --> C["registerAddon 的包装函数 p<br/>（p.display 存在）"]
  C --> D["client.src.cjs 的 withProps<br/>只挑 api/lang/h/React/title/Slot/viewParams"]
  D --> E["gated → lock-gate.cjs 的 Guarded<br/>h(Inner, props) 全量透传"]
  E --> F["views/messages.cjs 的 Inbox<br/>props.display === undefined"]
  F --> G["isCompactMode(props.display)<br/>= DV.isCompact(undefined) = false"]
  G --> H["永远渲染 wbml-page[data-wb-layout=wide]"]
```

各环节的实证：

| 位置（文件 + 符号） | 事实 | 结论 |
| --- | --- | --- |
| `packages/addons/lib/display-variants.cjs` 的 `isCompact` | 首行 `if (!display) return false`；判据是 `display.pointer === "coarse" \|\| Number(display.width) < 760` | 兜底是安全的，但**沉默**：拿不到描述符时不报错，直接当宽档 |
| `packages/addons/mail/client/views/messages.cjs` 的 `Inbox` | `var compact = isCompactMode(props.display)` | 读的正是被丢掉的那个字段 |
| `packages/addons/mail/client/views/messages.cjs` 的 `isCompactMode` | 末尾 `var isCompactMode = DV.isCompact; module.exports.isCompactMode = isCompactMode;` | 判据唯一来源在共享层，插件没有自己的阈值，符合 63 附录 B 的纪律 |
| `packages/addons/mail/client/client.src.cjs` 的 `withProps` | `h(Inner, { api: p.api, lang, h, React, title, Slot: host.Slot, viewParams: p.viewParams })` | **唯一的收窄点，也是唯一丢字段的地方** |
| `packages/addons/mail/client/ui/lock-gate.cjs` 的 `Guarded` | `if (guard.locked) return h(Lock.Panel, …)`，否则 `return h(Inner, props)` | 门禁本身是全量透传的，丢字段发生在它上面那层 |

`withProps` 丢的字段不止 `display`：`packages/shell/client/view-outlet.cjs` 的 payload 是
`Object.assign({}, viewProps, { active, display, density, variant })`，后四个都被 `withProps` 摘掉了。
今天只有 `display` 有可见后果（另三个字段 mail 的三个视图都没读），但这正是下一次「为什么密度没生效」
的种子，本文建议连带一起透传。

#### 修法二选一

**方案 A（建议）：`withProps` 透传。** 把收窄改成白名单显式扩充或整体合并：

```js
// 形状示意，不是最终代码
function withProps(Inner, title) {
  return function (p) {
    return h(Inner, Object.assign({}, p, {
      lang: p.lang === "en" ? "en" : "zh",
      title: title,
      Slot: host.Slot,
    }));
  };
}
```

**方案 B：在 `lock-gate.cjs` 的 `Guarded` 里补传。**

选 A，三条理由：

1. **收窄点只有一处。** `withProps` 是这个插件唯一的「把宿主 props 收成视图 props」的地方，名单写在一行
   里，改它就是「改一处、语义清楚」。补在 `Guarded` 是「上游仍然丢、下游再捡回来」——下一回想用一个
   新字段，还得记住两处都要动。
2. **`Guarded` 的职责是门禁，不是参数管道。** 它的语义是「锁定就换渲染」，让它兼职透传会把两件不相干的
   事绑在一起；mail 还有第二个门禁 `packages/addons/mail/client/ui/vault-gate.cjs`，照这个思路迟早漏一处。
3. **`withProps` 被三个视图共用。** `client.src.cjs` 的 `gated()` 同时包住 `messages` / `compose` /
   `accounts`，改一次三处生效；其中只有 `messages` 读 `display`，所以这是一次**只点亮一个视图**的低风险改动。

兜底与回归边界：`display` 仍然可能因为宿主不注入而缺席（例如插件被非宿主环境加载），`isCompact` 的
`if (!display) return false` 继续兜住，桌面维持三栏不变。修完之后 `compose` / `accounts` 拿到 `display`
也不会突变——它们不读这个字段。

#### 为什么这个缺口一直没被发现

三处本该抓住它的地方，全部绕开了 `withProps`：

| 位置 | 它做了什么 | 为什么抓不住 |
| --- | --- | --- |
| `scripts/test-mail-compact.mjs` 的 `harness()` | 直接调 `Messages({ h, React, api, display, lang })` | 不经 `registerAddon`，`withProps` 不参与，所以测试绿着而生产是宽档 |
| `scripts/addon-page-preview.mjs` 的内联脚本 | 自己构造 `props.display` 后直接调 `view.component(props)` | 同上：预览页永远能看到窄档，**预览通过 ≠ 生产生效** |
| `package.json` 的 `test:mail` | 串了 accounts / mime / layout / vault-gate / theme / selection | **没有 `test:mail-compact`**；`test` 与 `test:all` 里也没有 |

结论要写死一句：**现有的自检与预览都不能证明「生产里窄档会显示」。** 必须补一条注册层断言（§10.3）。

### 1.3 其余现状（只写真读到的）

| 区域 | 现状（符号） | 窄档下的问题 |
| --- | --- | --- |
| 三栏骨架 | `packages/addons/mail/client/views/mail-rail.cjs` 的 `MailRail`（`aside.wbml-rail`）+ `section.wbml-pane.wbml-listpane` + `section.wbml-pane.wbml-detailpane` | 三栏在窄档必须变成屏，不能靠限高 |
| 列表行 | `packages/addons/mail/client/views/message-rows.cjs`：按日分组插 `h3.wbml-date-group`，每行是 `button.wbml-list-row`，栅格 `st / who / line / attachment / time` | 行没有星标字段，只有未读点与回形针；390 下 `attachment` 只显示图标 |
| 详情 | `packages/addons/mail/client/views/detail-pane.cjs`：`nav.wbml-read-bar`（返回列表 / 展开阅读 / 上一封 / 下一封）+ `header.wbml-read-header` + tools + content | **窄档 `detailNode` 外面已经有一圈 `wbmlc-bar`（返回 + 标题），里层又自带一条 `wbml-read-bar`，390 下会叠两个返回按钮** |
| 正文 | `packages/addons/mail/client/ui/mail-html.cjs` 的 `buildDoc`：白名单清洗 + sandbox iframe + `measure()` 自动量高；文档壳写了 `body{overflow-x:hidden;word-break:break-word}`、`img{max-width:100%}`、`table{max-width:100%}` | 宽表格**不是横滑溢出，而是被压缩/裁掉**；`overflow-x:hidden` 让用户连横滑的机会都没有 |
| 写信 | `packages/addons/mail/client/views/compose.cjs` 是**注册视图**（`client.src.cjs` 的 `views` 里 `id:"compose"`、标题「写信」，宿主渲染成页面标签），**不是居中 overlay**；`Editor` 同时被 `packages/addons/mail/client/ui/reply-tools.cjs` 在详情里内联复用 | 切到「写信」标签会卸载 `messages`，列表位置、已选邮件、正文缓存全丢 |
| 草稿 | `compose.cjs` 的 `queued()` / `flush()`：350ms 防抖落 `mail.draftSave`，`pagehide` 时强制 flush | 没有「关闭前确认」；面板 `onClose` 只能事后通知（见下） |
| 附件 | `packages/addons/mail/client/ui/send-attachments.cjs`（10 个 / 8 MiB，`input[type=file][multiple]`）+ `packages/addons/mail/client/ui/attachments.cjs`（`mail.attachmentDownload` 后 `save()` 走 blob 下载） | 390 下文件名与按钮要折行；iOS 上 `a.download` 的行为待实机确认 |
| 批量 | `packages/addons/mail/client/views/bulk.cjs` 的 `useBulk` 返回 `{ wrapRow, tools, toolbar }`；`selecting` 控制选择模式；确认/进度/报告都在 `toolbar` | `tools` 有 6–8 个按钮（选择邮件 / 本页全选 / 选中全部 / 已选 N 封 / 移入废纸篓 / 标为已读 / 提示），390 下会折成三四行 |
| 插槽 | `client.src.cjs` 贡献 `item.actions` 的 `mail.back-to-message`（order 100）；`packages/addons/mail/client/views/detail-tools.cjs` 反向消费 `item.actions` 挂在详情动作条末位 | 窄档详情动作条变一行横滑或折叠，插槽落点必须仍在可见区域 |
| 账户页 | `packages/addons/mail/client/views/accounts.cjs` 的 `AccountForm` / `AccountCard` / `SecretField`；`ui/styles.cjs` 已有 `:where([data-wb-lt760])` 把 `wbml-cfg-row` 降成单列 | 基本可用，缺的是「测试连接 / 保存 / 删除」在窄档的按钮排布与危险动作确认 |
| 偏好 | **没有偏好页。** `packages/addons/mail/client/views/prefs.cjs` 只是适配层（`usePrefs` / `readBody` / `clampPageSize`），配置项声明在 `packages/addons/mail/lib/infra/config.js` 的 `ITEMS` 与 `configDecl()`，界面在**宿主配置中心** | 窄档表单降级不是 mail 的事；mail 只需保证「从窄档进入宿主配置中心再回来」不丢位置 |
| 锁定 | `packages/addons/mail/client/ui/lock-gate.cjs` 用 `packages/addons/lib/vault-lock.cjs` 的 `create({ prefix:"wbml", wrapClass:"wbml-page", Icon, title, hint })`；锁定卡是 `.wbml-lock-card{max-width:560px;margin:28px auto}` | 卡片本身窄屏可用，问题是「锁定时整棵树被替换」导致解锁后丢位置 |
| 面板栈 | `packages/addons/lib/panel-host.cjs`：`createStore()` / `PanelHost` / `push` / `pop` / `onClose` / `kind: bottom / right / full / dialog` / `footer` / `headExtra`；`.wbpanel{z-index:900}`、`.wbpanel-foot` 带安全区 | mail 已用（`mail-folders` 的 `kind:"bottom"`），写信用 `full` 是同一套 |

---

## 2. 设计主张：修管道 + 补齐三屏，不声明变体

### 2.1 与 61 §6.2 的分歧与表态

61 §6.2 给 mail 写的是**声明式变体草案**：`short`（`maxHeight:560`）、`compact`（`maxWidth:759`，
density `comfortable`）、`medium`（`minWidth:760, maxWidth:1023`），三条都指向 `compactShell`。
那是草案阶段的判断。代码落地时 mail 走的是另一条路：`messages.cjs` 在组件内读 `display` 自己换树。

两条路的对比（结论来自 63 附录 B.2，这里只补 mail 的具体代价）：

| 维度 | 声明变体（L0） | 组件内切换（L1，mail 现状） |
| --- | --- | --- |
| 状态 | 换组件 = 重挂，`Inbox` 里 20 多个 `useState`、`panels` ref、`returning` 滚动快照全部重建 | 同一棵树，`Inbox` 不卸载，位置与草稿天然保住 |
| 卸载点 | 固定在 `view-outlet`，与「什么时候真的该丢状态」无关 | 就在 `Inbox` 的 return 分支，和状态的生命周期一致 |
| 横竖屏旋转 | 旋转可能命中另一条变体 → 整树重挂（61 §10 风险表已列这条） | 只重渲染，`data-wb-layout` 换个值 |
| 可枚举验收 | `resolveVariant` 矩阵可以直接跑 | 只能用「传 display 渲染」的断言（`test-mail-compact.mjs` 的形状） |

mail 选 L1 的判断依据只有一条，但它是决定性的：**邮件的状态在视图之上，不在视图之内。**
`Inbox` 持有列表查询（`Query.useQuery` 的 `mail.messageList`）、已选邮件（`selected`）、正文字典
（`bodyState`）、批量选择作用域（`createBulkScope`）、面板栈（`panels.current`）、回列表滚动快照
（`returning` + `reader-context.cjs` 的 `capture`/`restore`）。换成 L0 后要么提到 `view-outlet` 之上
（宿主不该认识邮件语义），要么每次旋转重来一遍。

`messages.cjs` 的注释已经把这个理由写在代码里了：

> 窄档把「左栏 + 列表 + 详情」压成一串屏：一屏只放一件事，靠共享面板栈逐层返回。这里用组件内切换（L1）
> 而不是声明两套变体（L0）：邮件视图的锁屏 gate、列表查询、已选中邮件与正文缓存都在本次渲染之上，
> 换变体会重挂整棵树——横竖屏一转让用户丢位置。

**因此本文的建议是：保留 L1，把 61 §6.2 的 mail 变体草案标注为「已弃用，改 L1」。** 同时不实现
`short`（`maxHeight:560`）：横屏手机（844×390）靠 `isCompact` 的 `pointer === "coarse"` 已经命中窄档，
不需要额外的短屏谓词；而桌面矮窗口（1280×520）本来就该是宽档，给它一条短屏变体等于拿桌面去换手机，
和 61 §11「不为移动端牺牲桌面密度」相冲突。

### 2.2 61 需要同步的那句话

建议在 61 §6.1 的处置表与 §6.2 的开头各补一句（措辞可直接用）：

> **§6.1 分类修正**：mail **不是**「声明变体」类插件。mail 走 L1 组件内切换（见 66），
> `views/messages.cjs` 的 `isCompactMode` 是它唯一的窄档判据；变体草案作废的原因见 66 §2.1。
>
> **§6.2 草案状态**：`short` / `compact` / `medium` 三条变体保留作历史记录，**已弃用，实施以 66 为准**。
> 另需补一条通用纪律：**宿主透传 `display` 不等于插件透传。** 插件自建的包装函数（如
> `packages/addons/mail/client/client.src.cjs` 的 `withProps`）必须把 `display` / `density` / `variant`
> 继续往下传，否则 L1 判断恒为宽档，而且不会报错——只会安静地渲染错的那棵树。

这条纪律应该进 61 §5.2.1（「变体组件的入参约束」那一节旁边），因为它是同一个坑的另一面：
§5.2.1 讲的是「变体组件拿不到外部注入的 model 会首帧抛错」，这条讲的是「视图拿不到描述符不会抛错，
只是永远宽档」。前者有报错，后者没有，后者更贵。

### 2.3 一张图：修好之后 L1 的接线

```mermaid
flowchart LR
  A["宿主 view-outlet<br/>payload：display/density/variant"] --> B["registerAddon 包装 p → withProps（修好后透传 display）"]
  B --> C["gated → Guarded（锁定换渲染，不锁就 h(Inner, props)）"]
  C --> D["Inbox：isCompactMode(props.display)"]
  D -->|false| E["wbml-page[data-wb-layout=wide]<br/>rail + listpane + detailpane"]
  D -->|true| F["wbmlc-screen[data-wb-layout=compact]<br/>+ PS.PanelHost"]
  F --> G["列表屏 / 详情屏 / 文件夹 sheet / 写信 full 面板"]
```

关键点：**没有第二棵树，只有第二次 return。** `Inbox` 的 state、查询、缓存、面板栈在宽窄之间完全不动。

---

## 3. 宽窄同构映射

```mermaid
flowchart TB
  subgraph WIDE["WIDE · 今天 ≥760 的样子（不改）"]
    W1["mail-rail：账户 / 范围 / 文件夹 / 搜索 / 未读"]
    W2["wbml-listpane：日期分组行 + 分页"]
    W3["wbml-detailpane：读条 + 头 + tools + 正文"]
    W4["视图标签：写信"]
    W1 --- W2 --- W3
  end
  subgraph NARROW["NARROW · 本设计 390×844"]
    N1["列表屏：文件夹 chip / 未读 / 搜索 / 刷新"]
    N2["详情屏：返回 / 标题 / 正文 / 动作条"]
    N3["bottom sheet：文件夹与筛选（= 整个 rail）"]
    N4["full 面板：写信 / 回复 / 转发"]
    N1 -->|点行| N2
    N2 -->|返回| N1
    N1 -->|文件夹 chip| N3
    N2 -->|回复| N4
  end
  WIDE -->|"同一份查询 / 同一份筛选状态 / 同一份草稿队列"| NARROW
```

| 桌面区域 | 窄屏去处 | 触发（现成符号） |
| --- | --- | --- |
| `aside.wbml-rail`（账户 + 范围 + 文件夹 + 搜索 + 未读） | 整块进 `kind:"bottom"` 的 `mail-folders` 面板，标题「文件夹与筛选」 | `compactBar()` 的文件夹 chip → `panels.current.push({ id:"mail-folders", kind:"bottom", … })`，`render` 返回 `.wbmlc-sheet` 包 `railNode()` |
| 列表 + 详情并排 | 两个 `wbmlc-screen` 状态，用 `current` 判断谁在屏幕上 | `close()` / `back()` / `open()` |
| 列表顶部「本页 N 封 · M 未读」+ `bulk.tools` + 刷新 | 顶栏 4 个控件：文件夹 chip、未读 chip、搜索图标、刷新；`bulk.tools` 只在选择模式下出现 | `compactBar()` + `bulk.tools` |
| `nav.wbml-read-bar`（返回列表 / 展开 / 上一封 / 下一封） | 返回与标题交给 `wbmlc-bar`；读条只保留「上一封 / 下一封」，放屏底 | `detail-pane.cjs` 增加窄档入参（本文新增的唯一一处结构改动，见 §6.2） |
| 视图标签「写信」 | 新建邮件仍走标签；**回复 / 转发 / 从列表发起**改走 `kind:"full"` 面板 | `Editor`（`compose.cjs` 导出）+ `M.initial` |
| 详情内的内联回复编辑器 | 同上，推进 full 面板；引用的原文放面板内折叠 | `ui/reply-tools.cjs` 的 `Editor` 用法改为 `panels.push` |
| 列表底部 `.wbml-paging` | 屏底固定一行（`flex:none` 兄弟节点，不是 fixed） | `wbml-paging` + `changePage()` |
| 附件区 `wbml-attach` | 详情内保留，按钮全宽堆叠 | `ui/attachments.cjs` |
| 批量确认 / 进度 / 报告（`toolbar`） | 底部固定条（`flex:none`），报告可折叠 | `bulk.cjs` 的 `toolbar` |

---

## 4. 逐屏线框（390×844）

线框里的每一行都对应真实类名；标注在右侧。所有颜色走 `--wb-*` token，不在线框里体现。

### 4.1 列表屏（`wbmlc-screen[data-wb-layout=compact]`）

```
┌──────────────────────────────────────────┐
│ (全部账户 · 收件箱 ▾)   [未读]  ⌕   ⟳   │  wbmlc-bar：文件夹 chip / 未读 chip / 搜索 / 刷新
├──────────────────────────────────────────┤
│ 今天                                     │  h3.wbml-date-group
│ ● 王工                        14:20  📎  │  button.wbml-list-row（未读：加粗 + 实心点）
│   关于接口联调的三个问题                  │  .wbml-line（主题 + 预览，两行截断）
│ ──────────────────────────────────────── │
│ ○ 财务                        昨天       │  已读：颜色降到 --wb-muted
│   Q3 报销单已归档                        │
│ ──────────────────────────────────────── │
├──────────────────────────────────────────┤
│      ‹ 上一页    第 1/3 页    下一页 ›    │  wbml-paging（flex:none，屏底）
└──────────────────────────────────────────┘
```

要点：

- **顶栏 4 个控件一行放不下。** 390 − 24（左右内边距）= 366px，`wbmlc-chip` 最小 32px 高、按内容宽，
  搜索框是 `flex:1` 的输入。**若仍放不下**（本机未量，待实测确认），搜索折叠成图标：点 `⌕` 后 `wbmlc-bar` 变成两行，
  第二行是全宽输入框（`is-searching`），点 `×` 或失焦收起。**不要**把未读 chip 塞进 sheet——它是
  最高频的单选筛选，进面板等于每次多点一次。
- **行不加卡片。** `message-rows.cjs` 的行是两行四列栅格，390 下信息密度是每屏 8–10 封；换成
  `card-list.cjs` 的卡片后每屏只剩 4–5 封。列表页的核心指标是「一屏能看到多少封」，这里不套卡片。
- **行内图标只保留两个。** 未读点是信息不是图标；回形针在 390 下只显示图标（`.wbml-attachment-name`
  在 `@container mail-list (min-width:620px)` 之外本来就是 `display:none`），不再加星标——邮件数据里
  没有星标字段（`message-rows.cjs` 只读 `flags` 判断已读/未读），加了就是从别处编数据。
- **分页条是屏的最后一个 `flex:none` 兄弟。** 不用 `sticky-bar`：`.wbmlc-screen` 已经是满高列、
  `.wbmlc-body` 是唯一滚动层，底条天然贴底；`sticky-bar` 的 `position:fixed` 以**视口**为准，
  宿主把工作台嵌在侧栏/分屏时会掉到窗口底部（`sticky-bar.cjs` 自己的注释已经说明 `flow:"inline"`
  的用法，那是给「整页滚动」准备的）。
- 空态、加载、错误继续走 `.wbml-state-box`（`body` 变量），不新写一套。

### 4.2 文件夹与筛选（`kind:"bottom"`，标题「文件夹与筛选」）

```
┌──────────────────────────────────────────┐
│                  ▁▁▁                     │  .wbpanel-grab（36×4，命中区 22px）
│ 文件夹与筛选                         ×   │  .wbpanel-head
├──────────────────────────────────────────┤
│ 收件账户   [ 全部账户              ▾ ]   │
│ 邮件范围   [ 统一收件箱            ▾ ]   │  仅本地模式出现
│ 常用文件夹 [收件箱] [草稿箱] [已发送]    │  folder-shortcuts.cjs
│ 文件夹     [ INBOX                 ▾ ]   │
│ [ 更新文件夹 ]  [ 同步最新邮件 ]         │
│ [ 从服务器加载更早邮件 ]                 │  canRemote 时
│ 本地搜索   [                        ]    │  C.Field + hint
│ [ 在服务器搜索 ]  [ 返回本地列表 ]       │
│ 只看未读   [ ○—— ]                       │  SW.Switch
├──────────────────────────────────────────┤
└──────────────────────────────────────────┘
```

要点：

- **面板内容就是宽档的左栏，一份实现。** `compactBar()` 里的 `render` 直接返回 `railNode()`，
  外面套一层 `.wbmlc-sheet`（已有样式：`padding:10px 12px calc(12px + var(--wb-safe-bottom,0px))`）。
  `styles.cjs` 里 `.wbmlc-sheet .wbml-rail{display:block;width:auto;border:0;background:transparent}`
  已经把「左栏在面板里」这一形态接好了。**不要为窄档另写一套筛选器**——两套筛选器走形是这类页面
  最常见的长期病（`mail-rail.cjs` 的注释也这么写）。
- 面板高度用 `panel-host.cjs` 的默认 62%，因为它要放 8 个控件；用户可拖到 92%。
- 面板里点任何一个筛选后**自动关闭面板并回到列表屏**（`close()` 已是 `Inbox` 里的动作）；
  关闭后由 `reader-context.cjs` 的 `restore` 把焦点还给文件夹 chip。
- 服务器搜索在窄档是「输入后点按钮」，回车也提交；成功后 `.wbmlc-bar` 顶部显示「服务器结果 · 返回本地」
  的第二行，不新开屏。

### 4.3 详情屏（`wbmlc-screen` + `current`）

```
┌──────────────────────────────────────────┐
│ ‹   关于接口联调的三个问题               │  wbmlc-bar：返回 + 标题（两行截断）
├──────────────────────────────────────────┤
│ 王工 <wang@example.com>                  │  wbml-read-header（overflow-wrap:anywhere）
│ 工作邮箱 · INBOX · 12-06 14:20           │
│ 收件人 me@…  ▸ 展开                      │  Disclosure
├──────────────────────────────────────────┤
│ [标为已读] [移动 ▾] [废纸篓]  [ 插槽 ]   │  wbml-tools（动作条，可横滑）
├──────────────────────────────────────────┤
│ ┌──────────────────────────────────────┐ │
│ │ 邮件正文（iframe，默认缩放适配）      │ │  .wbml-htmlpad + .wbml-htmlframe
│ └──────────────────────────────────────┘ │
│ 此邮件含 2 个远程图片，已按设置拦截      │  .wbml-htmlbar
│ [按原信配色] [显示图片] [原信宽度]       │
│                                          │
│ 附件（2）                                │  .wbml-attach
│  日志.zip · 1.2 MiB        [ 保存附件 ]  │  按钮全宽（窄档）
│  截图.png · 240 KiB        [ 保存附件 ]  │
│                                          │
│ [ 回复 ] [ 全部回复 ] [ 转发 ]           │  ReplyTools
├──────────────────────────────────────────┤
│ ‹ 上一封          第 2/20 封      下一封 › │  屏底读条（flex:none）
└──────────────────────────────────────────┘
```

要点：

- **必须去掉重复的读条。** `detail-pane.cjs` 渲染的 `nav.wbml-read-bar` 自带「返回列表 / 展开阅读 /
  上一封 / 下一封」，而窄档外层已经有 `wbmlc-bar` 的返回。做法：给 `detailPane` 传一个窄档标记
  （例如 `options.compact`），窄档下 `wbml-read-bar` 只渲染「上一封 / 下一封」，并移到屏底成为
  `flex:none` 的一行；`reader-styles.cjs` 里 `:where([data-wb-lt900])` 的 sticky 规则在窄档不生效
  （窄档不再走 `wbml-page` 那一套），这一点要在样式里收口，避免两套规则同时命中。
- **动作条要提出滚动区，再谈横滑。** `detail-pane.cjs` 现在把 `tools` 渲染在 `.wbml-read-scroll` 内部，
  窄档必须把它提成屏内 `flex:none` 的一行，否则动作条会被正文滚走。`wbml-tools` 是 `flex-wrap:wrap`，
  390 下 4 个控件折两行；窄档改 `flex-wrap:nowrap;overflow-x:auto` 一行横滑，末位仍是 `item.actions`
  的插槽落点（`detail-tools.cjs` 传 `item.kind:"mail.message"`），保证跨插件按钮不被折到看不见。
- **正文溢出策略见 §6.5。** 默认「缩放适配」（今天的行为），多列表格被压扁时给一个「原信宽度」开关
  切到 iframe 横滑；不做全局横滑，因为 390 下横滑阅读的代价比压扁更高。
- **引用折叠用 `disclosure.cjs`**（`Disclosure`），不允许再手写 `<details>`。详情头的收件人/抄送已经是
  `Disclosure`，回复面板里引用的原文也用同一个。
- 附件下载沿用 `ui/attachments.cjs` 的 `save()`（blob + `a.download`）；窄档只改排布，不改下载通道。

### 4.4 写信 / 回复 / 转发（`kind:"full"` 面板）

```
┌──────────────────────────────────────────┐
│ 回复：关于接口联调的三个问题          ×   │  .wbpanel-head（title 来自 M.labels）
├──────────────────────────────────────────┤
│ 发件账户  [ 工作邮箱               ▾ ]   │
│ 收件人    [王工 <wang@example.com> ×]    │  chips 折行，最多 3 行后内部滚动
│           [李工 <li@example.com>  ×]     │
│           [ + 添加收件人 ]               │
│ 主题      [ Re: 关于接口联调的三个问题 ] │
│ ┌──────────────────────────────────────┐ │
│ │ 正文（textarea，≥8 行）               │ │  .wbpanel-content 是唯一滚动层
│ │                                      │ │
│ │ ▸ 引用的原文（3 段）                  │ │  Disclosure
│ └──────────────────────────────────────┘ │
│ 附件  日志.zip ×    [ + 添加附件 ]       │  send-attachments.cjs
├──────────────────────────────────────────┤
│ [ 发送 ]  [ 存草稿 ]        已保存 14:21 │  .wbpanel-foot（含安全区）
└──────────────────────────────────────────┘
```

要点：

- **为什么是面板，不是「写信」视图标签。** 切视图标签会卸载 `Inbox`：列表页码、已选邮件、正文缓存、
  滚动快照全丢，回到「邮件」标签是一次全新的查询。回复是「在阅读中途插入的一次写作」，必须保住上下文。
  新建邮件（没有上下文可丢）继续走「写信」标签，两条路复用同一个 `Editor`。
- **发送条放 `.wbpanel-foot`。** `panel-host.cjs` 的 `footer` 是 `flex:none` + `border-top` +
  `padding-bottom:var(--wb-safe-bottom)`，天生就是「固定底条」。**不要用 `sticky-bar`**：它的
  `position:fixed` + `z-index:850` 会被 `.wbpanel` 的 `z-index:900` 盖住，条子看不见。
- **收件人 chips 折行。** `compose-model.cjs` 的 `addresses()` 按 `,，;；\n` 切分并跳过引号与尖括号
  内的分隔符，所以 chips 的切分逻辑已经在数据层了，窄档只负责显示：每个地址一个 chip（可删除），
  折到第 3 行后 chips 容器自己 `overflow-y:auto`，输入框永远留在最后一行可见。
- **附件上限不变**（10 个 / 8 MiB，`send-attachments.cjs` 的 `maxBytes`），窄档只把「移除」按钮从
  行尾挪到 chip 内。
- **草稿：输入即存，不做「返回时确认」。** 理由是可验证的：`panel-host.cjs` 的 `pop()` 先执行
  `onClose` 再改栈，`onClose` **只能事后通知，不能否决关闭**；面板头部的 `×` 与遮罩点击都直接调
  `store.pop(panel.id)`。所以窄档不依赖拦截，改为：
  ①`Editor` 继续用 350ms 防抖 `mail.draftSave`（现有 `queued()`）；
  ②`full` 面板的 `onClose` 里 **同步 flush 一次**（不等防抖），保证关面板不丢最后几个字；
  ③只有显式「丢弃草稿」才弹确认（`C.Btn` + 二次确认，不新增共享件）。
  这条同时解释了为什么「返回时丢弃确认」在共享栈上是错的方向：真要做拦截，就得给 `panel-host.cjs`
  加 `canClose`，那是改共享件语义，收益远小于「输入即存」。

### 4.5 选择模式（同一屏换顶栏）

```
┌──────────────────────────────────────────┐
│ ×   已选 3 封        [废纸篓(3)] [已读]  │  wbmlc-bar 换成选择条（× = 退出）
├──────────────────────────────────────────┤
│ [ 本页全选 ] [ 选中全部筛选结果 ]        │  bulk.tools（第二行，可折行）
│ 已选 3 封（其中 1 封在其他页）           │  摘要（wbml-muted）
├──────────────────────────────────────────┤
│ ☑ 王工                        14:20      │  .wbml-bulk-row（30px 勾选列 + 行）
│ ☑ 财务                        昨天       │
├──────────────────────────────────────────┤
│      ‹ 上一页    第 1/3 页    下一页 ›    │  分页条保留（跨页勾选是既有语义）
└──────────────────────────────────────────┘
```

要点：

- **进入方式的入口仍然在 `bulk.tools`**（「选择邮件」），但窄档下它一到选择模式就**搬进顶栏**：
  `wbmlc-bar` 的标题位换成「已选 N 封」，左侧 `×` 退出（等价于再点一次「退出选择」）。
  理由：`bulk.tools` 有 6–8 个按钮，390 下折三四行会把首屏挤掉半屏。
- 「选中全部筛选结果」是分页抓取的（`selectAllFiltered` 有 `SELECT_ALL_CAP`），窄档要保留它旁边的
  `fetchAllReason` 提示位——这是唯一能解释「为什么只能选到 2000 封」的地方。
- 确认、进度、失败报告仍在 `bulk.toolbar`：窄档把它变成底部 `flex:none` 条，报告里的 `Disclosure`
  默认收起（`.wbml-bulk-report details{max-height:8rem;overflow:auto}` 已存在）。
- 退出选择模式的三种方式必须等价：顶栏 `×`、工具条「退出选择」、系统返回（面板栈为空时返回键
  在宿主，mail 只能保证前两个）。

### 4.6 账户页（`accounts` 视图）

```
┌──────────────────────────────────────────┐
│ 账户                                     │  h2
├──────────────────────────────────────────┤
│ ┌──────────────────────────────────────┐ │
│ │ 工作邮箱  wang@example.com   [测试]  │ │  AccountCard（标题两行）
│ │ [ 编辑 ]  [ 删除 ]                    │ │  按钮全宽各占一行
│ └──────────────────────────────────────┘ │
│ ┌──────────────────────────────────────┐ │
│ │ 名称 [ ] 邮箱 [ ] 服务器 [ ]          │ │  AccountForm（lt760 单列）
│ │ 密码 [ ••••••••  👁 ]  [ 保存并测试 ] │ │  SecretField
│ └──────────────────────────────────────┘ │
└──────────────────────────────────────────┘
```

要点：`[data-wb-lt760]` 已经把 `wbml-cfg-row` 降成单列，窄档只补三件事：①卡片内按钮全宽、竖排；
②`SecretField` 的眼睛按钮与输入框同一行不要溢出（`min-width:0`）；③「删除」是危险动作，
`accounts.cjs` 现在用 `window.confirm`，窄档保留（不新造确认组件），但文案必须带账户名。

### 4.7 锁定卡（`kind` 之外的整屏替换）

```
┌──────────────────────────────────────────┐
│   ┌────────────────────────────────┐     │
│   │ 🔒 保险箱已锁定，邮件暂不可查看 │     │  .wbml-lock-card
│   │ 锁定期间不显示发件人、主题、     │     │  （max-width:560 在 390 下等于全宽）
│   │ 正文与附件。请先在「保险箱」页   │     │
│   │ 解锁；解锁后本页会自动恢复。     │     │
│   └────────────────────────────────┘     │
└──────────────────────────────────────────┘
```

要点：

- **层级：锁定卡必须在任何屏之上，而且要「替换」而不是「覆盖」。** 它由 `lock-gate.cjs` 的 `Guarded`
  在 `Inner` 之外返回，所以天然在 `wbmlc-screen` 与所有面板之外；同时因为 `Inner` 不渲染，被遮住的
  DOM 里**没有任何邮件内容**（这是安全语义，不是排版选择）。不要把它做成面板——面板栈是业务弹层，
  锁定是门禁，两者叠在一起会出现「解锁后仍有一层面板在屏幕上」。
- 锁定卡自己不再套 `wbmlc-bar`，390 下 `max-width:560px` 等于全宽，`margin:28px auto` 需要降到
  `12px` 级别的上下留白（用 `[data-wb-lt*]` 收口，不新增媒体查询）。
- 解锁入口在「保险箱」页（`lock-gate.cjs` 的 `hint` 文案已写），mail 不做解锁 UI。

### 4.8 横屏 844×390 与 320×568

```
┌───────────────────────────────────────────────────────────┐
│ (全部账户 · 收件箱 ▾)  [未读]  ⌕  ⟳                      │  844×390：横屏手机
├───────────────────────────────────────────────────────────┤
│ ● 王工        关于接口联调的三个问题           14:20  📎  │  行仍是两行栅格
│ ○ 财务        Q3 报销单已归档                  昨天       │
├───────────────────────────────────────────────────────────┤
│            ‹ 上一页    第 1/3 页    下一页 ›              │
└───────────────────────────────────────────────────────────┘
```

- 横屏手机（844×390）在真机上 `pointer === "coarse"`，`isCompact` 直接命中窄档，不需要 `short` 变体。
  窄档在横屏下要保证：`wbmlc-body` 仍是唯一滚动层；详情屏的屏底读条不压住正文最后一行
  （正文容器加 `padding-bottom` 由底条高度决定，不写死 vh）。
- 桌面矮窗口（1280×520）是宽档，交给已有的 `[data-wb-lt900]` 限高规则，本期不改。320×568 是最小
  验收档：顶栏 4 个控件必然放不下，搜索必须折叠；详情动作条必须横滑；写信的收件人 chips 最多 2 行。

---

## 5. 组件与共享件分工

```mermaid
flowchart LR
  subgraph LIB["packages/addons/lib（共享层，不认识 mail）"]
    PS["panel-host.cjs<br/>createStore / PanelHost / footer"]
    DV["display-variants.cjs<br/>isCompact"]
    VL["vault-lock.cjs<br/>create / Panel"]
    DS["disclosure.cjs<br/>Disclosure"]
    OTHER["sticky-bar / card-list /<br/>scroll-strip / list-pager<br/>（本设计判断后不用或备用）"]
  end
  subgraph MAIL["packages/addons/mail/client"]
    MS["views/messages.cjs<br/>Inbox / compactBar / 屏"]
    DP["views/detail-pane.cjs"]
    CP["views/compose.cjs<br/>Compose / Editor"]
    RT["ui/reply-tools.cjs"]
    BK["views/bulk.cjs<br/>useBulk"]
    AC["views/accounts.cjs"]
    MH["ui/mail-html.cjs<br/>buildDoc"]
    ST["ui/styles.cjs<br/>含 PS.styles"]
    EN["client.src.cjs<br/>withProps（要修）"]
  end
  MS --> PS & DV & VL & ST
  MS --> DP & BK & CP
  RT --> CP
  DP --> DS
  CP --> DS
  MH --> ST
  EN -.->|"display 断了"| MS
```

| 共享件 | mail 用它做什么 | 谁还会用（61 §5.6） |
| --- | --- | --- |
| `panel-host.cjs` 的 `createStore` / `PanelHost` / `push` / `pop` | 窄档唯一的面板出口：文件夹与筛选（bottom）、写信（full） | tasks、contacts、message |
| `panel-host.cjs` 的 `footer` / `headExtra` / `onClose` | 写信的固定发送条、详情动作条扩展位、面板关闭时 flush 草稿 | 任意面板调用方 |
| `display-variants.cjs` 的 `isCompact` | 窄档判据的唯一来源（`messages.cjs` 只做别名导出） | 所有 L1 插件 |
| `vault-lock.cjs` 的 `create` / `Panel` | 锁定卡 | 各插件按前缀绑定 |
| `disclosure.cjs` 的 `Disclosure` | 收件人/抄送折叠、引用原文折叠、批量失败原因 | 全仓 |
| `client-common.cjs` 的 `Btn` / `Field` / `Notice` / `useLoad` | 所有按钮、字段、提示、加载 | 全仓 |

**明确不复用的三件，及理由**（避免「为了用共享件而用」）：

| 共享件 | 为什么不用 |
| --- | --- |
| `sticky-bar.cjs` | mail 的窄档屏都是「满高 flex 列 + 唯一滚动层」，底条作为 `flex:none` 兄弟自然固定；`sticky-bar` 的 `position:fixed` 以视口为准，宿主内嵌会掉位，且 `z-index:850` 在 `.wbpanel`（900）之下，用在 full 面板里会消失。写信的底条改用 `panel-host` 的 `footer`。 |
| `card-list.cjs` | 邮件列表的核心指标是一屏能看几封。卡片化把 390×844 的 8–10 封降到 4–5 封，得不偿失。行仍然是 `message-rows.cjs` 的 `<button>` + 栅格。 |
| `list-pager.cjs` | `list-pager.cjs` 是「页码 + 本地切片」（`pageCount` / `clampPage` / `pageSlice`），而 mail 的分页是**游标栈**（`tokens` + `changePage()`，`list.refresh()` 重新取数）。语义不同，硬套会把「上一页」变成切本地数组。分页条继续用 `.wbml-paging` 的窄版。 |

**插件专属、不进共享层**：`wbmlc-screen` / `wbmlc-bar` / `wbmlc-body` 这套「屏」的形状。它是 mail 按
自己的屏数量（列表 / 详情）画的，目前只有一个消费者。如果将来 `message` 或 `contacts` 也要同一形状，
**先把 `.wbmlc-screen` 提成 `packages/addons/lib/screen.cjs` 再复用，禁止整段复制后改前缀**——
这正是 `ui/styles.cjs` 里 `wbml-*` 与 `wbmlc-*` 两套前缀要合并的时机，不是现在。

---

## 6. 关键实现改法（符号级）

### 6.1 管道：`withProps` 透传 `display`

`packages/addons/mail/client/client.src.cjs` 的 `withProps` 改为整体合并（方案 A，理由见 §1.2）。
验收形状：`registerAddon` 拿到 `views[].component`，用宿主口径的 props（含 `display`）渲染，
`messages` 必须落在 `wbmlc-screen`。注意 `withProps` 目前**没有导出**，所以断言只能从 `apply()`
捕获 `registerAddon` 的入参，不能直接测一个内部函数。

### 6.2 详情：保留「屏内切换」，只去掉重复的读条

**判断：详情不做面板，继续用 `current` 换屏。** 三条理由：

1. 详情是导航主路径，不该有遮罩与「关闭」语义；面板栈的每一层都带 `aria-modal`，把主路径做成
   模态是把简单问题复杂化。
2. `back()` 已经在存 `returning` 快照并调 `Reader.capture(pane.current, items, m.id)`，`restore` 依赖
   列表 DOM 还在——换成面板后 `panels` 的 `onClose` 在 `pop` 之后才执行，恢复会和 `data-veiled`
   的 `visibility:hidden` 打架。
3. `wbmlc-screen` 两个状态已经把「一屏一件事」表达清楚了，再加面板层等于同一件事有两种表达。

要改的只有一处：`packages/addons/mail/client/views/detail-pane.cjs` 的 `nav.wbml-read-bar` 在窄档
只保留「上一封 / 下一封」。做法是给 `detailPane(h, options, tools, content)` 的 `options` 增加一个
窄档标记（`options.compact`），`messages.cjs` 在 `current` 分支传 `compact: compact`。
「展开阅读」按钮在窄档不需要——详情已经是整屏，没有「右栏太窄」这回事。

### 6.3 写信面板：`kind:"full"` + `footer`

`Inbox` 里新增一个 `openCompose(mode, message)`（名字示意）：

```
panels.current.push({
  id: "mail-compose", kind: "full",
  title: M.labels[mode] + "：" + (message.subject || ""),
  render: ({ close }) => h(Editor, { api, lang, h, initial, accounts, draftKey, onSent, onClose: close }),
  footer: ({ close }) => 固定发送条（发送 / 存草稿 / 状态）,
  onClose: () => editorRef.current && editorRef.current.flush(),
});
```

关键约束：

- **`initial` 必须在 push 时求值一次，不能每次 render 求值。** `panel-host.cjs` 的 `render` 会在每次
  `emit()`（任何一层 push/pop）时被重新调用，如果 `initial` 在 `render` 里现算，用户输入会被
  `M.initial()` 的返回值覆盖，表现为「打字打一半回退」。把 `initial` 放在 push 的闭包里（或用
  `useRef` 按 `mode + originId` 记忆）。
- `draftKey` 沿用 `compose.cjs` 的 `queued()` 机制，`initial.key` 已经能区分「新邮件草稿」与各草稿。
- `footer` 里的「发送」调 `Editor` 暴露的 `send()`；发送中禁用并显示进度；成功走 `onSent(outcome)`
  后再 `close()`，失败保持面板打开并把错误放 `C.Notice`（`compose.cjs` 的失败文案已经写好：
  「草稿未保存：」「本次投递请勿重发，但未能清理草稿：」）。
- 「写信」视图标签保留。它的窄档形态就是「一个满高页 + 底部发送条」，用同一套 flex 列：
  `.wbml-page` 在 `is-compact` 时改 `height:100%;overflow:hidden`，正文容器 `flex:1;min-height:0;overflow:auto`，
  发送条是最后一个 `flex:none`。**仍然不用 `sticky-bar`。**

### 6.4 底条：三种场景三种做法（不要一律 sticky）

| 场景 | 做法 | 理由 |
| --- | --- | --- |
| 写作（full 面板） | `panel-host.cjs` 的 `footer` | 面板内 `z-index:850` 会被 `.wbpanel`（900）盖住；`footer` 自带安全区 |
| 列表分页 / 详情读条 / 批量确认 | 屏内最后一个 `flex:none` 兄弟 | 屏本身是满高列，滚动的只有 `wbmlc-body` |
| 写作（`compose` 视图页） | 视图页自己改 flex 列 + 末位 `flex:none` | 同上，且避免 fixed 在宿主内嵌时掉位 |

`sticky-bar.cjs` 只在这种场景才用：页面整体滚动、没有屏框、底条要跟随视口。mail 修成屏之后没有这种场景。

### 6.5 阅读器：默认缩放，手动切「原信宽度」

`ui/mail-html.cjs` 的 `buildDoc` 文档壳已有 `body{overflow-x:hidden;word-break:break-word}`、
`img{max-width:100%}`、`table{max-width:100%}`，所以 390 下宽表格**不是溢出，是被压扁**——右侧没有可
滚动的区域。两条路线：

- **默认缩放（今天的行为，保留）**：不改 `buildDoc`，iframe 宽度 100%。多列邮件会变窄条，但不出横向
  滚动，阅读节奏不打断。
- **按需横滑（新增）**：`MailHtml` 里加一个 `wide` 状态；为真时给 `.wbml-htmlpad` 加
  `overflow-x:auto`，给 iframe 加 `min-width`（例如 720px）。iframe 的高度仍由 `measure()` 按
  `scrollHeight` 自动量，所以横滑只作用于宽度方向，不会出现「内层也要滚」的双滚动。
- 切换入口是 `.wbml-htmlbar` 里的一颗按钮（「原信宽度」/「适应屏宽」），与已有的「按原信配色」
  「显示图片」并列。**不新增配置项**——它是阅读中的临时动作，不是持久偏好。

远程图片与内联图的通道不动：`remoteDefault` 来自 `prefs` 的 `images.remote`，cid 图走
`mail.attachmentDownload` 换 data URL，超 8 MiB 的图跳过（`MAX_INLINE_BYTES`）。

### 6.6 回复 / 转发：从内联改推面板

`ui/reply-tools.cjs` 现在把 `Editor` 内联挂在详情正文下面。窄档改成推 `kind:"full"` 面板（同 §6.3），
`M.initial(mode, m, body, accounts)` 的产物直接当 `initial`。引用原文放面板内 `Disclosure`，
默认收起。宽档保持内联不变——**宽窄各一条路径，但共用同一个 `Editor` 与同一份 `initial`**，
不允许出现两个编辑器实现。

### 6.7 附件

`ui/attachments.cjs` 的下载按钮在 390 下改为全宽（`flex:1 1 100%`），文件名 `overflow-wrap:anywhere`。
`ui/send-attachments.cjs` 的选择器保持 `input[type=file]`，只把已选文件渲染成 chips；
8 MiB / 10 个的限制与文案不变。iOS Safari 上 `a.download` 的行为**待实机确认**。

### 6.8 账户页

只改排布：卡片按钮竖排全宽、`SecretField` 的 `min-width:0`、「删除」保留 `window.confirm` 且文案带
账户名。表单字段本身已经在 `[data-wb-lt760]` 下成单列。

### 6.9 锁定态与位置

- **层级**：`lock-gate.cjs` 的 `Guarded` 是最终判定点，锁定时只返回 `Lock.Panel`（`.wbml-page` 包
  `.wbml-lock-card`）。它不在面板栈里，也不在 `wbmlc-screen` 里，所以「任何屏之上」是结构保证，
  不靠 `z-index`。
- **代价与补偿**：`Inner` 不渲染 = `Inbox` 卸载 = `panels` 与 `returning` 一起没了，所以位置快照必须
  落在插件入口之外（§9）。锁定期间不做快照回填（锁着不该恢复内容），解锁后由 `Messages` 首次挂载读回。

---

## 7. 交互细则（窄屏专属，逐条可验收）

| 项 | 细则 | 验收判据 |
| --- | --- | --- |
| 返回优先级 | 面板打开时返回先关面板（`panel-host.cjs` 的栈顶）；没有面板时详情屏返回列表；列表屏返回交给宿主 | 三层各按一次，`panels.current.depth()` 逐层归零 |
| 右滑返回 | 只对 `kind:"bottom"` 生效，阈值 `PANEL_CLOSE_DISTANCE`(96px) 或 `PANEL_CLOSE_VELOCITY`(0.5) | 拖 80px 松手不关；拖 120px 关 |
| 焦点归还 | 面板关闭后焦点回到打开它的 chip / 按钮；详情返回后焦点回到原行 | `document.activeElement` 是 `[data-mail-id]` 的同一行 |
| 滚动锁 | 屏内只有 `wbmlc-body` 一个滚动层；面板打开时基础层 `data-veiled=true` | 面板打开时滚轮不动列表；关闭后位置不变 |
| 安全区 | 底条与 sheet 的 padding 用 `--wb-safe-bottom`，不写死 px | iPhone 上底条不被 home indicator 压住 |
| 键盘 | iOS 键盘弹起时正文容器 `min-height:0` 生效，输入框不被顶出视口 | 输入正文时光标行可见 |
| 长按 | 长按列表行不进入选择模式（不改 `bulk` 语义），选择只从工具条进入 | 长按 800ms 无反应 |
| 空态 | 三档文案按 `server` / 无账户 / 有筛选条件区分（现状已有） | 四种条件各截一图 |
| 失效态 | `mutate(..., leave)` 已处理：标记已读停在详情，移入废纸篓回列表 | 与宽档一致 |
| 旋转 | 844×390 ↔ 390×844 不重挂 `Inbox`；`current` 与 `panels` 保持 | 旋转后仍在同一封详情、同一滚动位置 |

---

## 8. 数据层：不改语义（这次连壳都不用拆）

L1 的最大好处在这里体现：**没有第二个壳，就没有「两壳共享数据」的问题。** 61 §4.5 里 sequenceDiagram
画的那串「换壳 → 壳内挂共享件」在 mail 不需要，`Inbox` 是唯一消费方。因此只有三条约束：

| 约束 | 现状 | 窄档要求 |
| --- | --- | --- |
| 查询留在 `Inbox` | `Query.useQuery` 的 `mail.messageList`、`useLoad` 的 `mail.mailboxList` / `mail.accountList` | 不动。切换宽窄不重发任何请求（同一棵树只重渲染） |
| 面板状态用 ref | `panels = React.useRef(null)`，`if (!panels.current) panels.current = PS.createStore()` | 不动。面板打开/关闭不触发 `Inbox` 的 state 更新（只有 store 订阅者重渲染） |
| 草稿串行写 | `compose.cjs` 的 `queued(key, operation)` + 350ms 防抖 + `pagehide` flush | 增加 `onClose` 里的同步 flush（§6.3） |

一条断言值得加：**「打开再关掉文件夹面板，`mail.messageList` 的调用次数不变」**。它同时钉住了
「面板不是数据边界」与「`withProps` 修好后没有引入额外渲染导致的重复取数」。

---

## 9. 位置保真：一张快照解决两个丢位置的场景

今天有两个场景会丢位置，而且原因是同一个：

1. 锁定 → 解锁（`Guarded` 不渲染 `Inner`，整棵树卸载）。
2. 切到「写信」视图标签再切回来（宿主卸载上一个视图）。

两个场景都在 `Inbox` 之外发生，所以快照不能放组件内。方案：

```js
// 形状示意；只在筛选/选中/滚动变化时写，不含任何邮件内容
var POS_KEY = "wbml.pos";
{ accountId, folder, unified, q, unseen, page: tokens.length, selId, listScroll, at }
```

- **写**：`mailbox` / `account` / `q` / `unseen` / `page` / `sel` 变化时；`listScroll` 在 `back()` 与
  `capture()` 时一起写。
- **读**：`Messages` 首次挂载时读回，作为 `Inbox` 的初始值；`selId` 存在时调 `open()` 重开详情
  （`open()` 本来就会 `mail.messageGet` + `loadBody`，不依赖列表里有没有这封）。
- **隐私**：只存 id 与数字，不存发件人、主题、正文；锁定时 `lock-gate.cjs` 不需要清它，因为它不含内容。
- **失效**：`at` 超过一小时就丢弃，避免「三天后打开还停在当时的筛选」。
- **不用 `viewParams`**：`messageId` 深链是外部入口（`messages.cjs` 的 `deepId` 分支），与「上次停在哪」
  是两件事，混用会让深链与恢复互相覆盖。

---

## 10. 验收

### 10.1 可复制命令

```bash
# 预览（窄档像素与排布；注意 §10.4：预览不能证明接线）
node scripts/addon-page-preview.mjs mail --view messages --port 8902   # 另两视图换 --view compose / accounts
# 打开对应形态（?w 小于 760 时预览脚本会自带 variant=compact 与 coarse 指针）
open "http://127.0.0.1:8902/?w=390&h=844&theme=dark&lang=zh"
open "http://127.0.0.1:8902/?w=390&h=844&theme=light"
open "http://127.0.0.1:8902/?w=844&h=390"
open "http://127.0.0.1:8902/?w=1280&h=800"

# 静态与契约
pnpm audit:narrow
pnpm test:shared-ui
pnpm test:slots
pnpm test:mail-compact      # 注意：目前不在 test:mail / test / test:all 里
pnpm test:mail
```

### 10.2 每条命令看什么

| 命令 / 形态 | 看什么 | 不通过的样子 |
| --- | --- | --- |
| `?w=390&h=844&theme=dark` / `theme=light` | 顶栏 4 个控件不溢出；行两行截断；分页条贴底不遮行；浅色下 chip 选中态（`--wb-accent` + `--wb-accent-text`）可读 | 横向滚动、分页条盖住末行、选中态白字白底 |
| `?w=844&h=390` | 窄档在横屏仍成立；底条不压正文末行 | 详情正文被底条切掉 |
| `?w=1280&h=800` | 宽档三栏不变，`data-wb-layout=wide` | 出现 `wbmlc-*` 节点 |
| `pnpm audit:narrow` | 0 项（当前基线 PASS） | 新增 `@media (max-width)` 或固定宽度 |
| `pnpm test:slots` | `item.actions` 的 id 与实际贡献一致 | 邮件「回到原消息」永不显示（插槽 id 打错不报错） |

### 10.3 必须新增的一条断言（注册层，不是渲染层）

`scripts/test-mail-compact.mjs` 直接调 `Messages(...)`，绕过 `registerAddon` 与 `withProps`，所以它
**证明不了生产会走窄档**。要证明，只能从 `apply()` 捕获 `registerAddon` 的参数：①造假 host
（捕获入参、`Slot` 用空组件）调 `client.src.cjs` 的 `apply()`；②取 `views` 里 `id === "messages"` 的
`component`，用宿主口径 props 渲染
`{ api, lang:"zh", h, React, viewParams:{}, display:{ pointer:"coarse", width:390, height:844 } }`；
③断言结果里有 `wbmlc-screen` 且 `data-wb-layout === "compact"`，`display` 缺失时断言 `wbml-page`。

这条断言的价值：**它在 `withProps` 丢字段的那一刻就红**。同时把 `test:mail-compact` 串进 `test:mail`。
待确认：假 host 要让 `Guarded` 判成「未锁定」，`vault-lock.cjs` 的 `use()` 走哪个 action 名以源码为准。

### 10.4 预览会骗人（单独强调）

`scripts/addon-page-preview.mjs` 的内联脚本自己构造 `props.display` 后**直接调 `view.component`**，
不经过 `withProps`。所以修 `withProps` 之前，预览里 390 也能看到窄档而生产永远是宽档（只看预览会得出
「已经好了」的错误结论）；修之后预览仍然绕过它——**预览只能验像素，不能验接线**，接线只能靠 §10.3
的断言或真宿主。

### 10.5 真宿主与实机

按 03-安装与交付 与 04-UI规范 的流程：`pnpm build && pnpm dist:shell` → `stage-release` 的完整安装源
装进临时 profile → `dsh --profile <临时> --no-open --port <端口>` 起服务 → 内置浏览器带 token 打开
→ 点进工作台 → console 无新增报错 → 手动压窄容器，确认 `data-wb-layout=compact` 真的出现（唯一能
证明管道的验收）。再用 scrcpy 在真机上横竖屏各看一次；若某 WebView 上报 `pointer:"fine"` 且宽度 980
会错进宽档，这条属 `display-variants.cjs` 的 `isCompact` 与 61 §5.2 的描述符层，**待实机确认**。

---

## 11. 分期

| 阶段 | 内容 | 可见成果 |
| --- | --- | --- |
| T0 | `withProps` 透传 `display/density/variant`；补 §10.3 的注册层断言；`test:mail-compact` 串进 `test:mail` | 真宿主压窄**第一次**看到窄档 |
| T1 | 列表屏：顶栏搜索折叠、chips 两行收口、行密度、分页条贴底 | 390 下列表能用 |
| T2 | 详情屏：去重复读条、动作条横滑、附件全宽、`item.actions` 落点可见 | 390 下能读完整封 |
| T3 | 写信 full 面板：`footer` 发送条、chips 折行、`initial` 只求值一次、`onClose` flush | 390 下能回信 |
| T4 | 选择模式：顶栏形态、`bulk.toolbar` 底部条、退出三路等价 | 390 下能批量处理 |
| T5 | 账户页排布 + 锁定卡窄档留白 + 位置快照（§9） | 锁定解锁回原处 |
| T6 | 横屏 844×390、320×568 最小档收口 | 三种视口无溢出 |
| T7 | 审计 + 真宿主 + 实机截图 | 交付证据 |

先给你看 T0 的真宿主截图再继续 T1——T0 是唯一能证伪整份文档的阶段。

---

## 12. 明确不做

1. **不声明 `short` / `compact` / `medium` 变体。** 61 §6.2 的 mail 草案弃用（§2.1、§2.2）。
2. **不做卡片化列表。** 不引入 `card-list.cjs`；`message-rows.cjs` 的行结构不变。
3. **不做下拉刷新与无限滚动。** 继续用游标分页（`changePage`），不做 `PullRefresh`。
4. **不做底部 TabBar。** 导航只有三样：宿主页面标签、`wbmlc-screen` 的两个状态、面板栈。
5. **不新增 `@media (max-width)`，不新增 vh 限高。** 窄档收口只用 `[data-wb-lt*]`、`@container` 与
   `wbmlc-` 形态类。
6. **不做移动端专属数据模型 / 离线缓存 / 后台同步改造；不为窄屏新增配置项**（「原信宽度」是阅读中的临时动作，不进 `ITEMS`）。
7. **不把锁定卡做成面板**（安全语义要求卸载内容，不是遮住）。

---

## 13. 需要你定的选择

| # | 选择 | 我的建议 |
| --- | --- | --- |
| 1 | 管道修法：A `withProps` 透传 / B `Guarded` 补传 | **A**。收窄点只有一处；门禁不该兼职管道；三个视图共用一次改完（§1.2） |
| 2 | 详情：屏内切换 / `kind:"right"` 面板 | **屏内切换**。详情是主路径不该有遮罩；`restore` 依赖列表 DOM 还在（§6.2） |
| 3 | 写信：全部走 full 面板 / 只有回复走面板、新建走视图标签 | **回复·转发走面板，新建走标签**。新建没有上下文可丢，标签更符合宿主导航习惯（§4.4） |
| 4 | 正文宽表格：默认缩放 + 手动切宽 / 默认横滑 | **默认缩放 + 手动「原信宽度」**。390 下横滑阅读代价高于压扁（§6.5） |
| 5 | 列表行是否加账户名 / 星标 | **都不加**。数据里没有星标字段；账户名挤掉主题的宽度，多账户场景用顶栏 chip 表达（§4.1） |
| 6 | 锁定后位置：`sessionStorage` 快照 / 接受回列表首屏 | **快照**。同一个机制顺带修好「切写信标签回来丢位置」（§9） |
| 7 | 顶栏 chips：接 `scroll-strip.cjs` 横滑 / `flex-wrap` 两行 | **先 `flex-wrap`**。390 下两个 chip 不需要横滑；接 `scroll-strip` 等第三个 chip（账户/文件夹/搜索范围）出现时再说 |

---

## 14. 与 61 / 62 的同步清单

| 文档 | 需要改的地方 | 改什么 |
| --- | --- | --- |
| 61 §6.1 | 处置表里 mail 的分类 | 「声明变体」→「L1 组件内切换」，指向本文 |
| 61 §6.2 | mail 变体草案 | 标注「已弃用，改 L1」，保留原文作历史；补「不实现 `short`」及理由（§2.1） |
| 61 §5.2.1 | 变体入参约束旁边 | 补「宿主透传 `display` 不等于插件透传」这条纪律（§2.2 的措辞可直接用） |
| 61 §6.5 | 其余插件处置表 | 加一行 mail → 本文（目前 mail 只在 §6.2 单列，处置表里没有它） |
| 61 §9 | 验收矩阵 | mail 那条「变体命中」改成「L1 判据命中」；补注册层断言的存在 |
| 62 | 无冲突 | tasks 走 L0、mail 走 L1，63 附录 B 明确允许混用；两文的「分期 / 明确不做 / 选择」结构保持同构 |
| 63 §2.5 | L1 的说明 | 可补一句：L1 的入口包装（类似 `withProps`）必须透传 `display`，否则判断恒为宽档且不报错 |

**待确认清单**

- 宿主在 390 下对「邮件 / 写信 / 账户」三个页面标签的排布（属 `.wb-page-tabs`，mail 不自造面包屑）。
- `vault-lock.cjs` 的 `use()` 依赖的 action 名（写注册层断言时需要）；`panel-host.cjs` 的 `kind:"full"`
  与 `sheet.cjs` 的 `SheetSurface` 不必在同一插件里混用，mail 只用前者。
- iOS Safari 上 `a.download` 与 iframe `min-width` 横滑的真实表现需实机；某 WebView 上报
  `pointer:"fine"` + 宽度 980 时 `isCompact` 会错进宽档，这属于 61 §5.2 的描述符层，不是 mail 的补丁。

## 落地状态（2026-12，mail 0.15.0）

- **已实现**：`withProps` 改走共享 `view-props.cjs`，`display` 恢复透传到视图
  （本稿 §2 指出的断链是这轮的第一件事）；窄档顶栏一行，只有当前文件夹、搜索、
  「⋯」三个控件，`.wbmlc-chip` 横滑带、常驻搜索框与 `wbmlc-bulkbar` 全部删除；
  文件夹/账号/范围/未读/服务器搜索整块推进「文件夹与筛选」抽屉；批量动作与确认/失败
  报告进「更多」抽屉；列表行收成状态、发件人、主题、时间四项。
- **与本稿原方案的差异**：本稿 §5 的「顶栏两行 + `is-searching` 第二行输入框」按新红线
  作废，改由搜索图标打开同一抽屉并把焦点放进输入框。
- **形态判定（0.14.1 补）**：`client.src.cjs` 为 `messages` 与 `compose` 各声明一条
  `{ id: "compact", when: { maxWidth: 899 }, component: <同一入口组件> }`，899 只在声明里出现
  一次、与 `[data-wb-lt900]` 同档；视图内 `var compact = props.variant === "compact"`，
  `DV.isCompact` 与 `isCompactMode` 导出、`ui/styles.cjs` 里把三栏压成一栏的
  `[data-wb-lt900] .wbml-layout{flex-direction:column}` 一并删除。
  ~~变体仍指回同一个入口，`Inbox` 不重挂~~（这条口径已废止，见下一条）。
- **拆壳（0.15.0 补，取代上一条的形态判定）**：0.14.1 那版四条档位仍共用一个入口，壳里靠
  `[data-wb-lt1180/900/760/600]` 与 `@container mail-list` 改结构，形态审计一次报出 10 条。
  本轮改成四档四个独立壳：`MessagesView`（宽档，三栏 + 宽行五列）、`MessagesMid`（≤899，两栏、
  详情单列满宽）、`MessagesCompact`（≤759，屏幕式）、`MessagesNarrow`（≤519，一行一封无摘要）；
  写信同样四档（`ComposeView` 两栏 / `ComposeMid` 堆叠留标题 / `ComposeCompact` 堆叠去标题 /
  `ComposeNarrow` 屏幕式带底栏）。数据入口收敛到 `views/shell/session.cjs`，状态（筛选、选中、
  搜索、滚动、抽屉栈、草稿 key）挂在 `api` 上并经 `Query` 缓存，换壳从缓存出数不重发请求；
  行、工具条、屏壳、阅读面板抽进 `views/shell/parts.cjs`，写信编辑器只此一份。
  `[data-wb-lt*]` 与 `@container` 已无一条改结构的规则。- **闸门**：`packages/addons/mail/test/narrow-shell.test.mjs`（真注册 + 真渲染）与
  `scripts/test-mail-compact.mjs`（顶栏一行三件、chip 与搜索框为 0、未读在抽屉里）
  都已串进 `pnpm test:mail`；前者另有两条反证——`display` 给 1280 宽也不许判回宽档、
  variant 缺省时仍渲染三栏。
