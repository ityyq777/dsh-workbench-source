# salary 窄屏 UI 设计

本文只谈一件事：工资插件（`wb-addon-salary`）在 390×844 竖屏、844×390 横屏、
320×568 小屏以及「桌面窄面板」这四种容器里的界面与交互。

同组文档：[65 sites 窄屏](65-sites-窄屏UI设计.md) · [66 mail 窄屏](66-mail-窄屏UI设计.md) ·
[67 vault 窄屏](67-vault-窄屏UI设计.md) · [68 salary 窄屏](68-salary-窄屏UI设计.md)。

读者是准备动手改 salary 客户端的人。动手前请先读：
- [`61-多端布局与交互适配方案.md`](61-多端布局与交互适配方案.md) 的 §5.1 页面范围与安全区、
  §5.2 描述符与谓词、§5.5 L4 层、§5.6 共享件、§6.5 其余插件、§12 文档同步；
- [`63-多端适配概念手册.md`](63-多端适配概念手册.md) 的「断点 / 容器查询 / 属性选择器」三者分工、
  「范围与滚动槽」、「屏-面板-面板栈」、「降级」；
- [`62-tasks-窄屏UI设计.md`](62-tasks-窄屏UI设计.md)：窄屏设计文档的样板结构；
- [`../AGENTS规范/04-UI规范.md`](../AGENTS规范/04-UI规范.md) 的「共享组件：窄屏」一节。

> 统计页的图表交互口径原本要引用 `docs/specs/52-统计图表交互设计.md`，**该文件不存在**。
> 本文的图表约束一律以 `packages/addons/lib/stats-charts.cjs` 的实际实现为据，
> 需要补一份图表交互文档的缺口另行登记。

---

> **口径修订（2026-12，用户实机反馈）**：本文第一版把「三列 + 月头吸顶」当作窄档终态，
> 理由是「放得下、还能跨月比较」。这个理由只在「桌面表格换了个宽度」的前提下成立——
> 手机上它仍然是一个平面里横向对齐读两种口径、纵向和工具条/合计抢空间，就是用户说的
> 「一直在一个平面展示很多信息互相挤压」。现行口径改为 **抽屉优先**：窄档不渲染表格，
> 改成「月分区头 + 一笔一条卡」，明细/编辑/筛选全部进面板栈
> （见 [`04-UI规范.md`](../AGENTS规范/04-UI规范.md)「共享组件：窄屏」的红线）。
> 下文「不做卡片化」「表格在 390 放得下」的判断保留作为**决策记录与反例**，
> 但结论以本节修订后的条目为准。

---

## 结论先行

> **判定口径修订（2026-12 第二批）**：本文原先「不声明 `display` 变体、靠一次实测宽度分档」的
> 结论**已废止**。实测宽度是插件自己拿 `getBoundingClientRect` + `ResizeObserver` 量容器，
> 与宿主 `packages/shell/client/display.cjs` 的事实采集重复，后台标签页的节流还会让判定失真；
> 而「变体 = 换组件 = 丢状态」这个顾虑只对「每个变体指向不同壳」成立。现行规范要求所有变体指向
> **同一个入口组件**（`docs/AGENTS规范/04-UI规范.md` 窄屏红线第 6 条，样板
> `packages/addons/tasks/client/client.src.cjs`）：宿主解析出 `variant` 只是换 `props.variant`
> 这个值，组件类型与 `key` 都不变，筛选、展开行、三步表单的状态都还在。因此 `records` / `stats`
> 各声明 `compact`（`maxWidth: 759`）与 `narrow`（`maxWidth: 519`），组件内读 `props.variant` 得到三档；
> 同一组数字不再出现在 `ui/common.cjs` 或 `@container wbsal` 的结构性规则里。

1. **窄档不渲染表格，三列也算压扁。** 390px 下「发薪日 / 实发 / 展开」确实塞得下，
   但它要求用户在一个平面里横向对齐读两种口径，还要和月头、工具条、合计抢纵向空间。
   窄档改为「月分区头 + 一笔一条卡」：卡上只留实发金额（`tabular-nums`、右对齐）与一行
   副信息（结算周期/用工类型），点卡推 `kind:"full"` 抽屉看明细、编辑、删除。
   表格只在容器 ≥760（宽档，以及桌面临时收窄的前段）保留。
2. **抽屉承担全部二级信息。** 筛选 / 年度 / 口径切换走 `kind:"bottom"` 半屏抽屉；
   明细 / 编辑 / 新增走 `kind:"full"` 整屏抽屉；确认与主操作固定在抽屉 `footer`。
   抽屉之间逐层返回，关掉回到原滚动位置——这套语义只在 `packages/addons/lib/panel-host.cjs`
   实现，插件不自己写弹层。
3. **顶栏一行。** 标题 + 一个主操作（记账）+ 一个「⋯」。原来的「三列裁列 + 月头吸顶 +
   四档压缩」这一整套补丁随表格一起删除，不要再保留「万一」。
4. ~~**不声明 `display` 变体。**~~（已废止，见上方口径修订。）原论证：records 的筛选、展开行与
   三步表单状态都在组件里，变体换组件＝卸载重挂＝用户填到一半的金额消失；stats 窄档差异只有
   三个数值，一次实测宽度就够。**但「变体指向同一个入口组件」时组件根本不会换**，状态不会丢，
   而且一次实测宽度正是本轮被否掉的做法（插件自己 `ResizeObserver` 量容器）。现行做法：
   `records` / `stats` 各声明 `compact`（`maxWidth: 759`）与 `narrow`（`maxWidth: 519`）两条变体，
   都指向同一个入口组件，组件内读 `props.variant` 得到三档；`ui/common.cjs` 的 `useBoxWidth`
   与 `NARROW` / `MIDDLE` 常量已删除。

---

## 1. 现状盘点

先纠正一条在改造讨论里反复出现的说法：**salary「完全没有窄档处理」是不成立的**。
`packages/addons/salary/client/ui/styles.cjs` 末尾已经有一组响应式规则，用的是
`:where([data-wb-lt1100])` / `[data-wb-lt900]` / `[data-wb-lt760]` / `[data-wb-lt600]`
四档属性选择器（全文件 0 条 `@media`，只有一段 `@supports not (backdrop-filter…)`）。
真正缺的是「分档依据」与「档位之后该变成什么」，而不是「有没有档位」。

| 事实（已读代码确认） | 证据（路径 + 符号） | 窄档后果 |
| --- | --- | --- |
| 记录表已按宽度裁列 | `ui/styles.cjs` 的 `[data-wb-lt900]` 隐藏 `.hide-md`，`[data-wb-lt760]` 隐藏 `.wbsal-opt`，`[data-wb-lt600]` 隐藏 `.wbsal-c-cycle` / `.wbsal-c-emp` | 390 下只剩发薪日 / 实发 / 箭头三列。**本版口径已废止这套裁列**：三列仍是在一个平面里横向对齐读两种口径，改为卡片流后随表格一起删除 |
| 表格外层留了横向滚动兜底 | `[data-wb-lt600] .wbsal-table-wrap{overflow-x:auto}` | 与 04-UI「宽表一律按列裁剪」相反；窄档改卡片流后这条兜底整段删除 |
| 工具条整行化 | `[data-wb-lt600] .wbsal-toolbar{flex-direction:column}` 且 `.wbsal-field{width:100%}` | 年度 + 结算方式 + 用工类型变成三个满宽 `<select>` 竖排，约 226px，一屏少 4 行。**本版改为单行顶栏 + 筛选抽屉**，三个下拉进 `kind:"bottom"` |
| 分档依据是 viewport，不是面板 | `[data-wb-lt*]` 由宿主按 `props.display.width` 写到根节点（61 §5.2） | 桌面窄面板（viewport 1280、面板 390）**整条阶梯不触发**，表格重新铺回 7 列并被容器裁掉 |
| 月分组头不吸顶 | `.wbsal-month{display:flex;justify-content:space-between}`，无 `position` | 一屏 14 行跨 3–4 个月，滚动时「这是哪个月」完全丢失 |
| 月头与表格头是两层 | 每个月一个 `<section>` + `.wbsal-month` + 独立 `<table>`，表头每张表各一份 | 12 个月 = 12 份表头，窄档重复开销约 264px/年 |
| 展开明细是纵向清单 | `.wbsal-fields{display:flex;flex-direction:column}`，每个键一行两端对齐 | 收入 7 + 税前 3 + 社保 6 = 16 行，390 下展开后要再滚 330px 才看得到「汇总」 |
| 展开行四栏在窄档已收成一栏 | `[data-wb-lt1100] .wbsal-detail{grid-template-columns:repeat(2,…)}`、`[data-wb-lt760]` 收成一栏 | 方向正确；只差把栏内清单从 1 列改 2 列 |
| 三步弹窗自己管高度和滚动 | `.wbsal-form-modal{margin-top:0;max-height:calc(100dvh - 76px);overflow:auto}` | 与共享外壳 `.wbctl-dialog{display:flex;flex-direction:column;overflow:hidden}` + `.wbctl-dialog-body{flex:1;overflow:auto}` 打架：**遮罩 `overflow:auto` + 表单 `overflow:auto` + body `overflow:auto` 三层滚动**，底栏被卷进第二层里 |
| 弹窗头用 sticky 硬顶 | `.wbsal-form-modal .wbsal-form-head{position:sticky;top:-14px;margin:-14px -16px 0}` | 这是「因为外层在滚」的补丁；上一层一旦变成共享 flex 列，`top:-14px` 就把标题顶出可视区 |
| 遮罩留白与共享宽度算不到一起 | `.wbsal-mask{padding:38px 18px}` + `.wbsal-modal{width:min(960px,100%)}`；共享 `.wbctl-dialog` 窄档是 `width:calc(100vw - 16px)` | 390 时遮罩内容盒 354px、对话框要 374px → 横向溢出 20px，遮罩跟着横向滚 |
| 来源注释与实现不一致 | `views/records.cjs` 文件头写「宽度统一 880px」，`.wbsal-modal` 实际是 `min(960px,100%)`，而共享外壳的默认宽度才是 `min(880px,calc(100vw - 32px))` | 改的人会以为宽度已经被共享件接管 |
| KPI 网格在 390 塌成一张一列 | `.wbsal-kpis{grid-template-columns:repeat(auto-fit,minmax(186px,1fr));gap:12px}`：两列需 `186×2+12=384`，而 390 视口的内容宽只有 374 | 6 张 KPI 竖排约 470px，月度柱状图被推到第二屏；与 04-UI「KPI 窄屏固定一行三张」也冲突 |
| 统计页图表基件本身自适应 | `stats-charts.cjs` 的 `Trend` 用 `useWidth()`（ResizeObserver）+ `Math.max(260, size[1] || ctx.width || 640)` | 不需要横滑；但左轴固定 `left:60`、6 条线全开，302px 绘图区里 6 线互相压 |
| 折线提示卡是 hover 驱动 | `views/stats-parts.cjs` 的 `tipCard` 用 `style.left: ratio*100+"%"` + `.wbsal-tip{min-width:170px;transform:translateX(-50%)}` | 触屏没有 hover；首末点提示卡会越界（170px 卡片居中在 390 宽度上的第 0 点即溢出） |
| 无页头 | `.wbsal-head*` 系列样式存在于 `styles.cjs`，但 `views/records.cjs` 与 `views/stats.cjs` 都不渲染它 | 窄档没有「页标题 + 计数」可收缩，也就不用做页头压缩；别照着 62 的 tasks 页头写 |
| 视图入口丢弃 `display` | `client.src.cjs` 的 `withProps` 只透传 `{api,lang,h,React,title}` | 任何 `DV.isCompact(props.display)` / `props.variant` 方案**恒为 false/undefined**；预览脚本确实注入了 `props.display`，也到不了视图 |

### 1.1 三个「文档说 A、代码是 B」的地方

写在这里，是因为改造时最容易照着文档改错方向。

1. **「880px 弹窗」**：`records.cjs` 注释说 880，`.wbsal-modal` 是 960，共享外壳是 880。
   以共享外壳为准，`.wbsal-modal` 那行只该保留动画与投影，不再声明宽度。
2. **「`.wbsal-fields` 改两列网格」**：它现在**不是**网格，是纵向清单（`div` 两端对齐 + 虚线）。
   改成两列是一次真实的结构改动，不是调一个 `grid-template-columns`。
3. **「04-UI 让 salary 用 `@media (max-width:600px)`」**：04-UI 拿 `ui/styles.cjs` 当参照实现，
   示例代码却是 `@media (max-width:600px){…}`，而 61 §5.5 明确禁止新增这类规则；
   salary 实际用的是 `[data-wb-lt600]`。这不是文字马虎，是两套机制的路线分歧，见 §6.1。

### 1.2 一条与本次改造相关、但不算 UI 的事实

`views/records.cjs`、`views/stats.cjs`、`ui/fields.cjs` 里大量出现
`var h = props.h` / `var React = props.React`——从 props 取渲染器，与本仓库
「客户端 React 一律 `require("react")`、构建时 external」的规范**不冲突**
（`client.src.cjs` 已经 `require("react")`，`props.h` 与它同一个实例；
测试桩与预览脚本注入的也是同一份）。这条不用改。

要改的是下一个环节：`withProps` 把宿主注入的 `display` / `variant` / `density`
**全部丢掉**。后果很直接——`props.display` 在视图里永远是 `undefined`，
`DV.isCompact()` 恒为 `false`，预览脚本 `?variant=compact` 注进来的描述符也到不了视图。
salary 现在没用到这些字段，所以不疼；**改造第一步就是把 `display` / `variant` 透传**，
否则本节的方案一行都跑不起来。参照 `packages/addons/mail/client/client.src.cjs` 的
`withProps`：它额外透传了 `viewParams` 与插槽上下文。

---

## 2. 设计主张

```mermaid
flowchart TD
  A["工资页的窄档矛盾<br/>数字密集 · 要跨月比较 · 表单重"] --> B{"换一套树？"}
  B -->|否| C["宽度只决定三件事<br/>①列裁到 3 列 ②筛选进 sheet ③表单铺整屏"]
  B -->|是| X["变体组件 = 卸载重挂<br/>筛选 / 展开行 / 填到一半的金额全丢"]
  C --> D["对齐不能丢<br/>tabular-nums + table-layout:fixed"]
  D --> E["分档依据换成容器宽度<br/>@container wbsal，覆盖手机与桌面窄面板"]
  E --> F["JS 只留三处判断<br/>默认线数 · 提示卡钳位 · 是否有筛选"]
```

三条不可让的判断：

- **不留横向滚动**。工资表的用途是「同一个月里几笔之间比」和「跨月比实发」。横滑把 6 列塞进
  390 之后，每一屏只能看到一部分列，比较要来回滑——比少看两列更糟：用户会以为数字对不上。
- **不做卡片化**。卡片一行一个字段的话，「发薪日 / 实发」的列对齐消失，
  `font-variant-numeric:tabular-nums` 也就白设了。工资数字的可读性靠小数点对齐与同列同位，
  不靠卡片留白。
- **不改数据、不改 action**。窄档的一切差异都在渲染层。`salary.recordList` / `salary.stats`
  的参数与返回一字不动（§8）。

---

## 3. 宽窄同构映射

```mermaid
flowchart LR
  subgraph 宽档["容器 ≥ 760px"]
    W1["工具条一行<br/>年度 / 结算 / 用工 / 共 N 笔 / 记账"]
    W2["月分组卡片<br/>8 列表格 + 展开行"]
    W3["880px 居中对话框"]
    W4["KPI 3–4 列 + 三条时间轴"]
  end
  subgraph 窄档["容器 < 760px"]
    N1["工具条一行<br/>年度 / 筛选(角标) / 记账"]
    N2["月分组 + 吸顶月头<br/>3 列：发薪日+周几 · 实发 · 箭头"]
    N3["整屏 sheet<br/>底栏固定 上一步/下一步/保存"]
    N4["KPI 2 列 + 时间轴单列"]
  end
  W1 -->|"结算/用工 进筛选 sheet"| N1
  W2 -->|"裁 5 列，信息进展开行"| N2
  W3 -->|"sheet:true + 单一滚动层"| N3
  W4 -->|"KPI 两列、默认两条线"| N4
```

| 桌面区域 | 窄档去处 | 触发条件 |
| --- | --- | --- |
| 工具条里三个 `<select>` | 年度常驻；结算方式 + 用工类型进「筛选」sheet | 容器 ≤ 760 |
| 工具条右侧「共 N 笔」 | 併进筛选按钮旁的计数（`筛选 · 2`）与表格上方的小字 | 容器 ≤ 640 |
| 结算方式列 / 用工类型列 | 删除；信息进展开明细的 `.wbsal-detail-foot` | 容器 ≤ 640 |
| 应发列 | 删除；展开明细第二块「汇总」里有应发税前 | 容器 ≤ 760 |
| 社保公积金列 / 个税列 | 删除；展开明细第三块 | 容器 ≤ 900 |
| 月分组头 | 留在文档流里 + `position:sticky` 吸顶；月合计右对齐同一行 | 容器 ≤ 760 |
| 表格每张表的 `<thead>` | 压到 22px（11px 字号），仍每月一份 | 容器 ≤ 760 |
| 860px 居中对话框 | 整屏 sheet，头部固定、body 单滚动、底栏固定 | 容器 ≤ 760 |
| `.wbsal-fields` 纵向清单 / `.wbsal-field-sum` 四栏 | 两列网格（16 行→8 行）/ 2×2 | 容器 ≤ 520 |
| KPI 6 张单列 | 两列 | 容器 ≤ 760 |
| 月度六线默认全开 | 默认只开实发 / 应发 | 容器 ≤ 520 |
| 图表左轴 60px | 44px | 容器 ≤ 520 |

---

## 4. 逐屏线框（390×844）

> 字符预算：1 个半角字符 ≈ 8px，框体内部宽度 44 字符 ≈ 352px，对应 390 视口的内容宽度
> （390 − 宿主 8×2 − 表格边框 2 − 单元格内边距 20）。高度数字按现有 `padding` / `font-size`
> 推算，实机偏差 ±4px，验收以预览截图为准。

### 4.1 记录页 · 默认

```
┌────────────────── 390×844 ──────────────────┐
│ ←  工作台                          ⌄        │ 44  宿主顶栏（不在本页预算）
├─────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────┐ │ 12  主区上内边距
│ │ [2025 ▾]  [筛选 · 1]        [ + 记账 ]  │ │ 65  工具条（padding 10 + 标签 15 + 输入 30）
│ └─────────────────────────────────────────┘ │
│ [月结 ×] [正式 ×]                           │ 26  已选 chip（仅当有非默认筛选）
│ ┌─────────────────────────────────────────┐ │
│ │ 2025-12 · 3 笔            实发 12,345.67│ │ 26  吸顶月头（sticky top:0）
│ ├─────────────────────────────────────────┤ │
│ │ 发薪日             实发            ↕     │ │ 22  列头（11px，每月一份）
│ ├─────────────────────────────────────────┤ │
│ │ 12-25 周四     12,345.67            ›   │ │ 44
│ │ 12-10 周三      3,200.00            ›   │ │ 44
│ │ 12-05 周五      1,890.50            ›   │ │ 44
│ └─────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────┐ │ 14  卡片间距
│ │ 2025-11 · 4 笔             实发 9,880.00│ │ 26  吸顶月头（滚到顶时替换上一个月头）
│ ├─────────────────────────────────────────┤ │
│ │ 11-28 周四      4,500.00            ›   │ │ 44
│ │ 11-20 周四      2,100.00            ›   │ │ 44
│ │                        （纵向滚动，唯一滚动叶子）│
└─────────────────────────────────────────────┘
```

一屏可见 ≈ 14 行记录（844 − 44 顶栏 − 12 上边距 − 65 工具条 − 26 月头 − 22 列头 = 675，
675 ÷ 44 ≈ 15，扣掉分组开销约 14 行）；改造前是 11 行。

### 4.2 记录页 · 展开一行

```
┌────────────────── 390×844 ──────────────────┐
│ [2025 ▾]  [筛选 · 1]        [ + 记账 ]      │ 65
│ │ 2025-12 · 3 笔            实发 12,345.67│ │ 26 吸顶
│ │ 发薪日             实发            ↕     │ │ 22
│ ├─────────────────────────────────────────┤ │
│ │ 12-25 周四     12,345.67            ⌄   │ │ 44 展开态：箭头旋转 90°
│ ├─────────────────────────────────────────┤ │
│ │ ▸ 收入               ▸ 税前扣款          │ │ 20 分组标题（11px 大写）
│ │   基本工资   8,000.00   考勤扣款 200.00  │ │ 26
│ │   绩效工资   3,000.00   其他扣款   0.00  │ │ 26
│ │   全勤奖       500.00   餐补     400.00  │ │ 26  ← 两列网格，16 行压成 8 行
│ │   交通补贴     300.00   加班费   200.00  │ │ 26
│ │   绩效奖惩       0.00                    │ │ 26
│ │ ▸ 社保与个税                             │ │ 20
│ │   养老     640.00    医疗     160.00     │ │ 26
│ │   失业      40.00    公积金   800.00     │ │ 26
│ │   个税     800.00    税后扣除   0.00     │ │ 26
│ │ ▸ 汇总                                   │ │ 20
│ │   应发税前 12,400.00  社保公积金 1,640.00│ │ 26  ← `.wbsal-field-sum` 2×2
│ │   个税+税后 800.00    实发      9,960.00 │ │ 26
│ │ 用工类型 正式 · 结算方式 月结            │ │ 20 次要信息（11.5px）
│ │ 工资所属期 2025-11 · 更新于 12-25 20:11  │ │ 18
│ │ [编辑] [删除]                            │ │ 36
│ │ 12-10 周三      3,200.00            ›   │ │ 44
```

`.wbsal-fields` 从 1 列改 2 列（容器 ≤ 520）：16 行 → 8 行，明细高度从约 330 收到约 180；
展开后整页仍需能滚，且**只有一层滚动**。

### 4.3 筛选 sheet

```
┌────────────────── 390×844 ──────────────────┐
│ ░░░░░░░ 记录页（被压暗，不可滚动）░░░░░░░░░ │
│ │              ▬▬▬▬                       │ │ 22 抓手（36×4）
│ │ 筛选                              [×]   │ │ 44 标题行
│ ├─────────────────────────────────────────┤ │
│ │ 结算方式                                │ │ 18
│ │ [全部] [月结] [日结]                    │ │ 34 单选行（`.wbsal-metric` 同款皮肤）
│ │ 用工类型                                │ │ 18
│ │ [全部] [临时] [兼职] [外快]             │ │ 34
│ │ [实习] [试用] [正式]                    │ │ 34
│ │ 年度在工具条上常驻，这里不再重复。      │ │ 18 说明（11.5px muted）
│ ├─────────────────────────────────────────┤ │
│ │ [清空]                      [看 12 笔]  │ │ 56 固定底栏（含安全区）
│ └─────────────────────────────────────────┘ │
└─────────────────────────────────────────────┘
```

高度 ≈ 22 + 44 + 18 + 34 + 18 + 34×2 + 18 + 56 ≈ 278px，落在 `sheet.cjs` 的
`SNAP_COLLAPSED`（50dvh = 422px）以内，不需要拖到展开档。
底栏文案「看 12 笔」= 应用即显示条数，避免用户点完不知道生效没有。

### 4.4 三步弹窗 · 基础信息（整屏 sheet）

```
┌────────────────── 390×844 ──────────────────┐
│ 新记一笔工资                            [×] │ 48 固定头（不再 sticky，它在 flex 列里）
│ ①基础信息 ─── ②金额明细 ─── ③汇总确认       │ 28 步骤条
├─────────────────────────────────────────────┤
│ 到账日 *                                    │ 15
│ [2025-12-25        📅]                      │ 34
│ 结算方式                                    │ 15
│ [月结 ▾]                                    │ 34
│ 用工类型                                    │ 15
│ [正式 ▾]                                    │ 34
│ 工资所属期                                  │ 15
│ [2025-11           📅]                      │ 34
│ 备注                                        │ 15
│ [12月工资                    ]              │ 34
│                         （body 单滚动）     │
├─────────────────────────────────────────────┤
│ 1 / 3                     [取消] [下一步]   │ 56 固定底栏 + var(--wb-safe-bottom)
└─────────────────────────────────────────────┘
```

390 时 `.wbsal-form-meta` 的 `minmax(180px,1fr)` 回落单列（内容宽 358 < 两列所需的 372）。

### 4.5 三步弹窗 · 金额明细（键盘弹出）

```
┌────────────────── 390×844 ──────────────────┐
│ 新记一笔工资                            [×] │ 48
│ ①基础信息 ─── ②金额明细 ─── ③汇总确认       │ 28
├─────────────────────────────────────────────┤
│ 收入                                        │ 20
│ 基本工资                    绩效工资         │ 15
│ [8000.00   ]                [3000.00   ]    │ 34
│ 全勤奖                      餐补             │ 15
│ [500.00    ]                [400.00    ]    │ 34
│ 交通补贴                    加班费           │ 15
│ [300.00    ]                [200.00    ]    │ 34
│ 绩效奖惩（可为负）                           │ 15
│ [0.00      ]                                │ 34
├─────────────────────────────────────────────┤
│ ▓▓▓▓▓▓▓ iOS 键盘区（视觉视口，非布局视口）▓▓ │ ← 底栏被键盘盖住
├─────────────────────────────────────────────┤
│ 2 / 3                     [取消] [下一步]   │ 56 布局视口内，被键盘遮挡
└─────────────────────────────────────────────┘
```

键盘弹出时 `.wbctl-dialog-body{overflow:auto}` 会把聚焦字段滚进可见区，但底栏在
布局视口底部、被键盘盖住——这是 iOS 的既知行为，不引入 `visualViewport` 就无法根治
（见 §12 选择 4）。本期靠两条兜住：

1. `staged-dialog` 的 Enter 契约：单行输入里回车 = 下一步 / 保存，
   `isEnterTarget` 已排除下拉、日期面板、多行输入与输入法组字；
2. 金额明细这一步的字段全部是单行金额，用户填完直接回车即可推进，不必去够底栏。

数字列 2 列在 390 上成立：内容宽 358，`.wbsal-form-grid` 两列各 173px，
`NF.NumberField` 的 `.wbctl-num` 已被 `.wbsal-form-grid .wbctl-num{width:100%}` 拉满。

### 4.6 三步弹窗 · 汇总确认

```
┌────────────────── 390×844 ──────────────────┐
│ 新记一笔工资                            [×] │ 48
│ ①基础信息 ─── ②金额明细 ─── ③汇总确认       │ 28
├─────────────────────────────────────────────┤
│ 汇总 · 默认按明细实时计算，也可以直接改     │ 20
│ 应发税前工资                实发工资        │ 15
│ [12,400.00 ]                [9,960.00  ]    │ 34
│ ┌ 应发税前          12,400.00 ┐             │
│ │ 社保公积金         1,640.00 │ 34×5        │ 键值清单（`wbctl-review` 同款）
│ │ 个税 + 税后扣除      800.00 │             │
│ │ 实发工资           9,960.00 │ 40 加粗     │
│ │ 工资所属期         2025-11  │             │
│ ⓘ 2025-12-25 已有 1 笔，本次将新增第 2 笔   │ 32 注意条（`--wb-warn` token）
├─────────────────────────────────────────────┤
│ 3 / 3              [上一步] [取消] [保存]   │ 56
└─────────────────────────────────────────────┘
```

### 4.7 统计页 · 顶部与 KPI

```
┌────────────────── 390×844 ──────────────────┐
│ ←  工作台                          ⌄        │ 44
│ ┌─────────────────────────────────────────┐ │
│ │ [按到账月│按所属月]      [实发│应发]     │ │ 65 口径切换（两行两枚 `.wbsal-metric`）
│ │ [‹] 2025 年 [›]                         │ │ 34 年度切换
│ │ 年度趋势                 [合计][最高][均值]│ │ 40 卡头 + 范围切换
│ │       ╱‾╲    ╱‾‾╲                        │ │ 200 绘图区（302×160）
│ │  ╱‾‾╱    ╲__╱    ╲__                     │ │
│ │  1月  2月  3月 … 12月                    │ │ 26 x 轴
│ │ ● 实发合计 ● 最高单笔 ● 月均实发         │ │ 52 图例（换行成两行）
│ └─────────────────────────────────────────┘ │
│ ┌───────────────────┐┌───────────────────┐ │
│ │ 年度实发合计       ││ 年度应发合计       │ │ 84 KPI 2 列（181px 各）
│ │ 128,420.00        ││ 156,000.00        │ │
│ │ 18 笔 · 覆盖 12 个月││ 个税 8,200.00     │ │
│ └───────────────────┘└───────────────────┘ │
│ ┌───────────────────┐┌───────────────────┐ │
│ │ 月均实发           ││ 社保与个税         │ │ 84
│ │ 10,701.67         ││ 19,780.00         │ │
│ │ 单笔最高 13,400.00 ││ 占应发 13%         │ │
│ └───────────────────┘└───────────────────┘ │
│ ┌───────────────────┐┌───────────────────┐ │ 84 第三行：环比上月 / 最高最低
│ │ 环比上月  +2.3%    ││ 最高/最低单月      │ │
│ │ 11月 → 12月        ││ 13,400 / 8,800    │ │
│ └───────────────────┘└───────────────────┘ │
│          （月度柱状图、六线、社保…）        │
└─────────────────────────────────────────────┘
```

KPI 两列的依据：内容宽 374，两列各 181px；「最高 / 最低单月」的 `13,400.00 / 8,800.00`
是 21 字符，12.5px 下约 160px，181px 刚好一行。三列只有 117px，这一格必然折行且
`tabular-nums` 对齐失效。**与 04-UI「KPI 窄屏固定一行三张」的差异见 §12 选择 1。**

### 4.8 统计页 · 月度六线（默认减到两条）

```
┌─────────────────────────────────────────────┐
│ 月度趋势                                    │ 40
│ ● 实发  ○ 应发  ○ 基本  ○ 绩效  ○ 补贴 ○奖惩│ 68 图例即开关（3 行 × 22）
│  12,000 ┤       ╱‾‾╲                        │ 220 折线（302×220，左轴 44）
│   8,000 ┤  ╱‾‾╱     ╲__                     │
│   4,000 ┤╱                                   │
│       0 └┬──┬──┬──┬──┬──┬──┬──┬──┬──┬──┬──┬ │ 26
│         1  2  3  4  5  6  7  8  9 10 11 12  │ 22 标签（12 个，不抽稀）
│ 点一下看当月构成（触屏轻点即选，无 hover）  │ 20 提示文案（11px muted）
└─────────────────────────────────────────────┘
```

12 个点在 302px 绘图区里每点 25px，不需要抽稀也不用横滑；要减的是**线数**——
6 条线全开时相邻两条的间距常年小于 8px，等于看不见。

### 4.9 三态（窄档）

```
空态 · 无筛选                     空态 · 筛选后                加载                 错误
┌────────────────────────┐   ┌────────────────────────┐   ┌──────────────┐   ┌──────────────┐
│        （空态图形）    │   │        （空态图形）    │   │ ▁▁▁▁▁▁▁▁▁▁▁  │   │ ⚠ 加载失败   │
│   还没有工资记录        │   │  这个筛选条件下        │   │ ▁▁▁▁▁▁▁▁▁▁▁  │   │ 网络或数据库 │
│   先记一笔，月末就能看趋势│  │  没有记录              │   │ ▁▁▁▁▁▁▁▁▁▁▁  │   │ 暂时不可用   │
│    [ + 记一笔 ]         │   │   [ 清除筛选 ]         │   │ （3 行骨架） │   │  [重试]      │
└────────────────────────┘   └────────────────────────┘   └──────────────┘   └──────────────┘
   min-height:180              min-height:180               3×44+间距          min-height:180
```

占位高度统一 `min-height:180px`（现 `.wbsal-empty{padding:44px 16px}` 约 140px，
390 下偏矮，看着像「页面卡住了」）。三态都不许出现横向滚动。

### 4.10 844×390 横屏

```
┌────────────────────── 844×390 ──────────────────────┐
│ ← 工作台                                        ⌄   │ 40
├─────────────────────────────────────────────────────┤
│ [2025 ▾] [筛选 · 1] [月结 ×] [正式 ×]     [ + 记账 ]│ 56 工具条仍是一行（宽度够）
│ │ 2025-12 · 3 笔                     实发 12,345.67│ 26 吸顶
│ │ 发薪日       结算  用工     实发          ↕      │ 22 横屏恢复 5 列（宽度 812）
│ │ 12-25 周四   月结  正式   12,345.67       ›      │ 44
│ │ 12-10 周三   月结  正式    3,200.00       ›      │ 44
│ │ 12-05 周五   日结  兼职    1,890.50       ›      │ 44
│                    （纵向滚动）                      │
└─────────────────────────────────────────────────────┘
```

横屏的分档依据是**宽度**而不是高度：844 宽 ≥ 760，恢复到「5 列 + 单行工具条」。
可用高度只有 390、一屏 4 行是手机横屏的常态，不为此另设一档——61 §5.2 的
`maxHeight: 560` 谓词是给「高度不足要收工具栏」的页面用的，salary 的工具条
已经在宽度档里收干净了，高度档没有可收的东西。

---

## 5. 组件与共享件分工

```mermaid
flowchart TD
  subgraph 共享层["packages/addons/lib/"]
    S1["overlay.cjs<br/>props.sheet === true → 整屏 sheet"]
    S2["staged-dialog.cjs<br/>步骤 + 逐步校验 + wbctl-dialog-foot"]
    S3["sheet.cjs<br/>SheetSurface 底部抽屉（筛选）"]
    S4["number-field.cjs<br/>金额输入：自由输入 + 事后校验"]
    S5["stats-charts.cjs<br/>Trend / Histogram / makeCharts"]
    S6["stepper.cjs · client-common.cjs<br/>步骤条 · Field/Notice/Empty/Skeleton"]
  end
  subgraph 插件层["packages/addons/salary/client/"]
    P1["views/records.cjs<br/>表格 + 月分组 + 展开行"]
    P2["views/records-form.cjs（新）<br/>三步 steps 定义与金额校验"]
    P3["views/stats.cjs + stats-parts.cjs<br/>卡片编排 + 口径开关"]
    P4["ui/styles.cjs<br/>@container wbsal 各档"]
    P5["ui/common.cjs<br/>useBoxWidth（ResizeObserver）"]
    P6["client.src.cjs<br/>withProps 透传 display/variant"]
  end
  P1 --> S1
  P1 --> S2
  P1 --> S3
  P2 --> S4
  P2 --> S2
  P3 --> S5
  P1 --> S6
  P2 --> S6
  P4 -.-> P1
  P5 -.-> P3
  P6 -.-> P5
```

| 共享件 | 它已经能做的事 | salary 怎么用 | 还谁会受影响 |
| --- | --- | --- | --- |
| `overlay.cjs` | `props.sheet === true` → 遮罩变页面背景、对话框铺满整屏、双类权重压过插件皮肤（`SHEET_STYLES` 注释已说明这是给 `.wbctl-dialog` 这类皮肤留的口子） | 弹窗传 `sheet: 容器是否窄`，**不新增共享件、不新增 `@media`** | 所有用 `overlay.cjs` 的插件都能白拿 |
| `staged-dialog.cjs` | 步骤条、逐步校验、跨步回跳、`.wbctl-dialog` 是 flex 列、`.wbctl-dialog-body` 是唯一滚动区、`.wbctl-dialog-foot` 在 body 之外；窄档已有 `[data-wb-lt760] .wbctl-dialog{width:calc(100vw - 16px);max-height:94vh}` 与 `.wbctl-form` 单列 | 删掉 `.wbsal-form-modal` 的 `max-height` / `overflow` / sticky 头，让共享外壳接管 | 无（共享件本期不改） |
| `sheet.cjs` | `SheetSurface({title,onClose,children,footer})`、抓手、50dvh / 92dvh 两档、拖动关闭 | 筛选面板 | 无 |
| `number-field.cjs` | 自由输入、非法红字、失焦/回车提交、范围只提示 | 金额明细 18 个字段 | 无 |
| `stats-charts.cjs` | `Trend` 用 `useWidth()` 自适应宽、`left`/`height` 可传、`legend` 通过 `visible` 过滤 | 窄档 `left: 44` | 无 |
| `client-common.cjs` | `Field` / `Notice` / `Empty` / `Skeleton` / `useLoad` | 三态与表单字段 | 无 |
| `sticky-bar.cjs` · `filter-checklist.cjs` · `list-pager.cjs` · `card-list.cjs` | 底栏 / 勾选清单 / 分页条 / 卡片流 | **本期都不用**，理由见 §5.1、§5.2 与 §11 | — |

### 5.1 为什么不用 `sticky-bar.cjs`

61 §7 与 62 的窄档方案里，「新建/编辑 → 全屏抽屉 + 固定提交」的落点是 `sheet.cjs` +
`sticky-bar.cjs`。salary 这里不该套：`staged-dialog` 已经把 `.wbctl-dialog` 做成 flex 列、
`.wbctl-dialog-body{flex:1;min-height:0;overflow:auto}`、`.wbctl-dialog-foot` 在 body 之外
——**底栏天然固定**。再叠一条 `StickyBar` 就是两套底栏，滚动时会看到两个「保存」。

正确的做法是**减法**：把 `ui/styles.cjs` 里 `.wbsal-form-modal` 的
`max-height:calc(100dvh - 76px)` 与 `overflow:auto` 删掉，把 `.wbsal-form-head` 的
`position:sticky;top:-14px;margin:-14px -16px 0` 删掉——这两条正是「因为外层在滚」的补丁。
删完之后：头是 `.wbsal-modal` flex 列的首个子元素（固定），中间是 `.wbctl-dialog-body`
（唯一滚动层），底部是 `.wbctl-dialog-foot`（固定，`padding-bottom` 含安全区）。

将来若真要让 `sticky-bar.cjs` 接管，那也应该是**共享层改**（让 `staged-dialog` 内部用
`StickyBar flow:"inline"`），而不是每个插件在 body 里再塞一条。

### 5.2 为什么不用 `filter-checklist.cjs`

筛选面板只有两组共 8 个固定短选项（结算方式 3 含「全部」、用工类型 7 含「全部」），
而 `filter-checklist.cjs` 的形态是「搜索框 + 清单 + 已选 n + 触底加载」，三处不合：

1. 搜索框**无条件渲染**（`.wbck-search` 不在任何条件分支里，`searchPlaceholder` 只改文案），
   8 个中文短词上方挂搜索框是纯噪音；
2. `autoFocus` 默认 `true`——一个 sheet 里放两个清单会**互相抢首焦点**，只能逐个传
   `autoFocus:false`，等于关掉它唯一的触屏友好行为；
3. 它自带「已选 n / 清空」头与 `role="radio"` 分组语义，与「两组独立筛选 + 一个应用按钮」
   的模型对不上。

所以筛选面板用 `sheet.cjs` 的 `SheetSurface` + 两组插件自己的单选行（视觉沿用
`.wbsal-metric` 的分段控件皮肤，选中态用 `aria-pressed`）。这一条可翻案，见 §12 选择 2。

### 5.3 插件专属、不进共享层

- **月分组 + 月合计吸顶**：只有工资有「按月汇总一段记录」的语义；
- **金额口径（按到账月 / 按所属月）与工资构成分组**：`ui/fields.cjs` 的
  `GROUPS` / `LABELS` / `totals()` 是工资域模型；
- **薪资表的列语义类名**（`.wbsal-opt` / `.hide-md` / `.wbsal-c-cycle` / `.wbsal-c-emp`）：
  04-UI 明确说这类语义类名就是窄屏定位依据，插件自己保留；
- **`useBoxWidth`**：量自身容器宽度，10 行 ResizeObserver。它不写 `matchMedia`、
  不自造媒体查询，只把实测宽度交给调用方判断（§6.1）。如果第二个插件也要用，
  再抽到 `packages/addons/lib/`。

---

## 6. 分档机制与变体声明

### 6.1 分档依据：从 `data-wb-lt*` 换成 `@container wbsal`

现状的问题不是「档位不够」，是**档位的输入错了**：`[data-wb-lt760]` 这类属性由宿主按
`props.display.width`（viewport）写在根节点上。工资最常出问题的场景恰恰是「桌面窄面板」
——viewport 1280、面板被拖到 390——此时整条阶梯一条都不触发，7 列表格被 `overflow:hidden`
切掉右半边。61 §5.5 允许的 L4 层里 `@container` 是明确列出的（storage / mail 有先例），
被禁的只有 `@media (max-width)`。所以把布局分档整体迁到容器查询：

```css
/* 容器：以页面根为查询容器，窄面板与手机得到同一个分档结果；它同时是唯一滚动叶子 */
.wbsal-page{container-type:inline-size;container-name:wbsal;
  height:100%;min-height:0;overflow:auto;overscroll-behavior:contain;
  padding:22px 24px calc(48px + var(--wb-safe-bottom,0px))}

@container wbsal (max-width:1100px){ .wbsal-detail{grid-template-columns:repeat(2,minmax(0,1fr))} }
@container wbsal (max-width:900px){ .wbsal-table th.hide-md,.wbsal-table td.hide-md{display:none} }

@container wbsal (max-width:760px){
  .wbsal-opt,.wbsal-table th.opt{display:none}
  .wbsal-page{padding:0 0 calc(32px + var(--wb-safe-bottom,0px))}
  .wbsal-month{position:sticky;top:0;z-index:2;flex-wrap:wrap;gap:2px;
    padding:6px 10px;background:var(--wb-card);border-bottom:1px solid var(--wb-line)}
  .wbsal-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}
  .wbsal-chart{height:170px}
}
@container wbsal (max-width:640px){
  .wbsal-c-cycle,.wbsal-c-emp{display:none}
  .wbsal-thead th{padding:6px 10px;font-size:11px}
  /* 工具条不再竖排：年度 + 筛选 + 记账 一行放得下（见 §3 表） */
  .wbsal-toolbar{flex-direction:row;align-items:center;gap:8px}
  .wbsal-toolbar .wbsal-field{width:auto}
}
@container wbsal (max-width:520px){
  .wbsal-detail{grid-template-columns:minmax(0,1fr)}
  .wbsal-fields{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:2px 14px}
  .wbsal-fields div{padding-bottom:3px}
  .wbsal-field-sum{grid-template-columns:repeat(2,minmax(0,1fr))}
}
```

被删掉的四组旧规则及理由：

- `[data-wb-lt600] .wbsal-table-wrap{overflow-x:auto}` —— 04-UI 禁止的兜底，换成验收断言
  「`scrollWidth === clientWidth`」（§9）；
- `.wbsal-table th,td{padding:9px 10px}` 的收缩保留，但改为容器档，避免「面板窄了、
  单元格还是 14px」；
- `.wbsal-toolbar{flex-direction:column}` —— 见 §7，窄档工具条**不再竖排**；
- 整条 `[data-wb-lt*]` 阶梯（迁完后一条不留，两套机制并存必然漂移）。

JS 侧只留三处判断，用 `useBoxWidth` 量到的**容器宽度**（不是 viewport）：

```js
// ui/common.cjs：只此一处阈值常量和一次测量，两个视图共用
var NARROW = 520;   // 明细两列 / KPI 两列 / 折线默认两条
var MIDDLE = 760;   // 表格裁列 / 弹窗整屏

function useBoxWidth(React, ref) {
  var s = React.useState(0), w = s[0], set = s[1];
  React.useEffect(function () {
    var el = ref.current; if (!el || typeof ResizeObserver !== "function") return;
    var ro = new ResizeObserver(function (list) {
      var box = list[0] && list[0].contentRect; if (box) set(box.width);
    });
    ro.observe(el);
    return function () { ro.disconnect(); };
  }, []);
  return w;
}
```

三处判断分别是：折线默认线数（≤520 → 只开实发/应发）、提示卡横向钳制（≤520 → 用
`is-right` 并再向内收 8px）、KPI 网格保持 CSS 决定而 JS 只决定「是否显示第 5/6 张的
第二行说明」。注意阈值必须与上面的 `@container` 一致，改一处就要改另一处——
这一点写进 §9 的验收断言（同一宽度下 CSS 与 JS 的分档结论必须相同）。

**为什么不用 `props.display.width`**：它是 viewport 宽度，在窄面板里会说谎。
只有当 `withProps` 透传 `display` 之后，`props.display` 才可用于「真机触屏」判断
（`isCompact` 里的 `pointer === "coarse"`），宽度一律以 `useBoxWidth` 为准。

### 6.2 不声明 `display` 变体

```js
// client.src.cjs：本期只改 withProps，不改 views 声明
function withProps(view, title) {
  function Wrapped(props) {
    return props.h(view, {
      api: props.api,
      lang: props.lang,
      h: props.h,
      React: props.React,
      title: props.title || title,
      // ↓ 改造第一步：这三行加不加，决定本方案的每一行能不能跑
      display: props.display || null,
      variant: props.variant || "",
      density: props.density || "",
      active: props.active !== false,
    });
  }
  Wrapped.displayName = (view.displayName || "SalaryView") + "Shell";
  return Wrapped;
}

registerAddon({
  id: "wb-addon-salary",
  version: __ADDON_VERSION__,
  icon: ...,
  // 不声明 display：见 docs/specs/68 的 §6.2
  views: [withProps(require("./views/stats.cjs"), "工资统计"),
          withProps(require("./views/records.cjs"), "工资记录")],
});
```

四条理由，按分量排序：

1. **records 的状态是用户意图，不能在形态切换时丢。** `views/records.cjs` 里 `openId`
   （展开哪一行）、`form`（三步表单的当前步、已填金额）、`filters`（年度/结算/用工）全在
   组件 state 里。声明变体等于「跨过 760px 就换一个组件实例」：转屏、拖宽窗口、桌面分屏
   都会触发。轻则筛选被重置，重则用户填到第二步的 18 个金额被清空。这不是「薄包装」能解决的，
   除非把状态提到视图之上——而 61 §5.2.1 已说明宿主不注入状态模型，抬不上去。
2. **窄档的 DOM 与宽档同构，换组件没有收益。** 差异是「删三列 + 工具条换形态 + 弹窗换壳」，
   同一棵树加一层 `if` 就够。61 §5.3 的变体上限 4 个/视图是为真有两条结构树的视图准备的。
3. **`props.display` 现在到不了视图。** 声明变体之后 `audit:variants` 能过（它只查「谓词非空、
   组件存在、矩阵至少一台命中」），但变体 `id` 与 `display` 会被 `withProps` 吃掉——
   `props.variant === undefined`，视图里任何 `variant === "compact"` 分支恒不成立。
   **这是审计看不见的静默失败**，必须先做 §6.4 的透传再谈变体。
4. **维护面是 4 处。** 声明一条变体要同步：`client.src.cjs` 的声明、
   `scripts/fixtures/display-baseline.json` 的设备矩阵裁决（现在 tasks 已有三条在报）、
   `scripts/test-display-variants.mjs` 的回归、以及「哪些插件声明了变体」的清单文档。

### 6.3 若将来要声明（草案，本期不采纳）

```js
// 先决条件：§6.4 的透传已完成 + records 的状态已提出组件
views: [
  { id: "stats", title: "工资统计", component: statsView.StatsView, display: [
      // 三条都指向同一个入口组件（61 §5.2.1 的事故教训）：
      // 宿主不注入状态模型，入口自己按 props.variant 挑壳
      { id: "compact", when: { pointer: "coarse" }, component: statsView.StatsView },
      { id: "short",   when: { maxHeight: 560 },    component: statsView.StatsView },
      { id: "narrow",  when: { maxWidth: 759 },     component: statsView.StatsView },
  ] },
  { id: "records", title: "工资记录", component: recordsView.RecordsView },
];
```

`stats` 是唯一「够格」的：纯展示、独立组件、状态只是口径偏好。但它的窄档差异只有三个数值，
`useBoxWidth` 一次测量就拿得到，值不回「多一条要维护的变体 + 一条要更新的基线」。
等 §6.4 落地、且真的出现「窄档要两棵树」的需求（例如加日历视图）时再谈。

### 6.4 与 61 §6.5 的关系

61 §6.5 把 salary 归到「不声明变体」一栏，处置写的是「容器查询；筛选抽屉化」。
**结论上同意「不声明变体」，但理由与落点要改两处**：

- 理由不是「salary 是卡片/表单页、靠密度收口就够」（61 §6.1 的分类），
  而是「它的状态在视图里，换组件会丢」。分类对了、理由错了，会导致下一个人
  在 records 上照 61 的分类去声明变体。
- 处置里的「容器查询」要落到具体容器与档位（§6.1 的 `@container wbsal`
  与四档阈值），并且明确 `data-wb-lt*` **不足以覆盖桌面窄面板**——这一点
  61 §5.2 只说了 `data-wb-lt*` 由 `display.width` 派生，没说它的失效场景。

需要同步到 61 的一句：

> §6.5 的 salary 一行改为：「salary | 表格 6 列 + 三步表单 | 不声明变体：
> 状态在视图内（筛选/展开/表单），窄档走 `@container` 四档 + 一份实测宽度；
> 弹窗窄档 `sheet:true`」。

---

## 7. 交互细则

| 项 | 规则 |
| --- | --- |
| 行点按 | 整行都是展开热区（`<tr>` 已带 `onClick`），箭头只做视觉提示；展开行 `aria-expanded` |
| 箭头点按目标 | `.wbsal-caret` 所在 `<td>` 最小 32×44（`padding:0 8px` + 图标 14），满足触摸 ≥32px |
| 展开互斥 | 一次只展开一行（沿用现在的单 `openId`）；切换月份不收起 |
| 月头吸顶 | `.wbsal-month` 在容器 ≤760 时 `position:sticky;top:0`，`background:var(--wb-card)` 不透明，`border-bottom:1px solid var(--wb-line)`；**列头不吸顶**（两层吸顶会固定吃掉 48px，且列头只有两个短词，随月出现即可） |
| 列头 | ≤640 时 `padding:6px 10px`、字号 11px、`white-space:nowrap`；不隐藏（隐藏会丢 `th` 的语义） |
| 金额对齐 | 三档都保持 `text-align:right` + `tabular-nums`；窄档 `.wbsal-net` 字号 13→14，字重 680 不变 |
| 表格宽度 | `table-layout:fixed` + 列宽 `clamp()`：发薪日 `minmax(0,1fr)`、实发 `auto`、箭头 `34px`；禁止回到「内容撑开」的自动布局，否则月份之间有 1–2px 抖动 |
| 工具条 | ≤760 一行三项：年度 `<select>`（宽 96）、筛选按钮（带角标 `· n`）、记账（primary） |
| 年份切换 | 年度选项保持现有 5 项（`""` / 明年 / 今年 / 去年 / 前年）；切年后**不重置**结算方式与用工类型 |
| 筛选 sheet | 点「筛选」开 `SheetSurface`；改动先落到本地 draft，点「看 N 笔」才提交（避免每点一次就发一次请求）；关 sheet 不改筛选 |
| 已选 chip | 非默认筛选在工具条下方一行 chip（`月结 ×` / `正式 ×`），点 `×` 立即移除并重取；chip 超过 2 个时换行，不横向滚动 |
| 记账入口 | 工具条右侧 primary，≤760 保持文字（`+ 记账`），不降级成纯图标——这是唯一的主操作 |
| 弹窗外壳 | 容器 ≤760 传 `sheet:true`；宽档保持居中对话框。`sheet` 是 `overlay.cjs` 已有的能力，不需要新代码 |
| 弹窗底栏 | 沿用 `.wbctl-dialog-foot`；**不叠 `StickyBar`**（§5.1）。底栏 `padding-bottom` 含 `var(--wb-safe-bottom)` |
| 弹窗关闭 | 有未保存改动时，「取消」二次确认（复用 `.wbsal-confirm` 内联确认样式，不弹新窗）；`closeOnMask` / `closeOnEscape` 在有改动时返回 `false` |
| 金额校验 | 沿用 `NF.NumberField`：输入期不夹取、非法红字不提交；`steps[1].validate()` 返回 `「基本工资：不能小于 0」`，`staged-dialog` 的 `fail()` 会把用户送回第二步并把文案投进 `.wbctl-dialog-err`（`role="alert"`） |
| 键盘 | 单行金额输入里回车 = 下一步 / 保存（`isEnterTarget` 已排除下拉、日期面板、输入法组字）；底栏被键盘遮挡时不额外处理（§4.5、§12 选择 4） |
| 口径切换 | `按到账月/按所属月` 与 `实发/应发` 两枚 `.wbsal-metric` 在 ≤760 分两行、每行右对齐；年度 ‹ 年 › 单独一行常驻 |
| 图例开关 | 「图例即开关」保持不变；≤520 默认只开「实发/应发」，其余 `aria-pressed=false` 仍可点开 |
| 折线提示 | 宽档 hover；触屏改为**点选**（`onPointerDown` 落 `index`，点空白处清除），提示卡 `min-width:170px` 在 ≤520 时降到 148px 并做左右钳制，首末点不越界 |
| 图表左轴 | ≤520 传 `left: 44`；金额缩写逻辑不变（`stats-charts.cjs` 的 `num()`），不改共享件 |
| 加载 | 记录页 `C.Skeleton` 三行（每行 44px），不再用 `C.Empty{text:"加载中…"}`；统计页保持现有 `C.Skeleton` |
| 空态 | 两种文案保持现有区分（「这个筛选条件下没有记录」+ 清除筛选 /「还没有工资记录，先记一笔」+ 记账）；≤760 主按钮满宽 44px |
| 错误 | `C.Notice kind:"error"` + 「重试」；不自动重试，不弹 toast |
| 滚动 | 唯一滚动叶子是 `.wbsal-page`（`height:100%;min-height:0;overflow:auto`）；弹窗里 `.wbctl-dialog-body` 是唯一滚动层；两处都加 `overscroll-behavior:contain` |

---

## 8. 数据层改造

```mermaid
flowchart LR
  subgraph 改前
    A1["records: filters = {year,cycle,employmentType}"]
    A2["salary.recordList{year,cycle,employmentType,limit:400}"]
    A3["stats: {year,basis} + amount/metric/visible"]
    A4["salary.stats{year,basis}"]
  end
  subgraph 改后
    B1["records: filters 同形<br/>窄档只换入口（sheet 的 draft 副本）"]
    B2["同一 action、同一参数<br/>draft 提交时才发起"]
    B3["stats: 同形<br/>窄档只改 amount/metric/visible 的默认值"]
    B4["同一 action、同一参数"]
  end
  A1 --> B1 --> B2
  A3 --> B3 --> B4
```

**不改的东西**（写死在这里，防止改造时顺手改数据层）：不动 `salary.recordList` /
`salary.stats` 的 schema、参数名与返回字段；不动 `limit: 400`；不引入分页
（`list-pager.cjs` 用不上，月分组已是分段导航）；不引入「窄档专用接口」或「移动端字段裁剪」
——服务端不知道屏宽；不动 `ui/fields.cjs` 的 `GROUPS` / `LABELS` / `totals()`。

**只改的东西**：

- `filters` 从「每个 `<select>` 立即改 state」变成「sheet 里改 draft，应用时一次性 `setFilters`」。
  这是唯一的行为变化，且在宽档也成立（宽档 `<select>` 直接改 state，不走 draft）——
  两条路径共用同一个 `setFilters`，不复制请求逻辑。
- `stats` 的 `visible` / `metric` 初值按容器宽度给默认，仍是本地 state。
- `useLoad(React, api, "salary.stats", {year, basis}, [year, basis])` 的依赖数组不变——
  口径 `amount` 是纯前端换算，不该触发重取。这条现在就是对的，别改坏。

---

## 9. 验收

```mermaid
flowchart TD
  A["pnpm build（构建产物）"] --> B["addon-page-preview<br/>records × {390, 320, 844×390, 1280}"]
  A --> C["addon-page-preview<br/>stats × 同上"]
  B --> D["逐格截图核对<br/>无横向溢出 / 无底部遮挡 / 无 hover-only"]
  C --> D
  D --> E["pnpm audit:narrow"]
  E --> F["pnpm test:shared-ui"]
  F --> G["pnpm audit:variants"]
  G --> H["实机：Android 竖 / 横各一轮"]
```

### 9.1 可复制命令

```bash
# 记录页 / 统计页各起一次（--view records 换成 --view stats 即可）
node scripts/addon-page-preview.mjs salary --view records --port 8904 \
  --w=390 --h=844
# → http://127.0.0.1:8904/?w=390&h=844&theme=light&lang=zh
#   深色：   ?w=390&h=844&theme=dark&lang=zh
#   横屏：   ?w=844&h=390&theme=light&lang=zh
#   小屏：   ?w=320&h=568&theme=light&lang=zh
#   宽档回归：?w=1280&h=800&theme=light&lang=zh
#   变体描述符：?w=390&h=844&variant=compact&theme=light&lang=zh
```

> 预览脚本的 `w` / `h` 直接写进 `#stage` 的宽高并把 `.wb-immersive` 绝对定位，量到的
> 是真实布局；`variant` 存在时才构造并注入 `props.display`。注意**改造前** `withProps`
> 会丢掉 `display`，`?variant=compact` 不会有任何可见效果——这本身就是 §6.4 的验收点。

### 9.2 断言

| 断言 | 做法 |
| --- | --- |
| 无横向溢出 | `document.documentElement.scrollWidth === clientWidth`，且逐个表格 `table.scrollWidth === table.clientWidth` |
| 只有一层滚动 | 可见且 `scrollHeight > clientHeight` 的元素数量为 1；弹窗打开时为 2（页面被遮罩，`is-sheet` 下页面不滚） |
| 表格三列 | 390 下 `.wbsal-table` 的 `thead th` 可见数量 = 3（发薪日 / 实发 / 箭头） |
| 列对齐 | 同一列两个不同月份的金额，`getBoundingClientRect().right` 之差 ≤ 0.5px |
| 吸顶月头 | 滚动到第二个月后，第一个可见月头的 `top` 等于容器 `top` |
| 弹窗底栏可达 | 弹窗滚到底与滚到顶时，「保存」按钮的 `getBoundingClientRect().bottom` 相同（≤ 1px 差） |
| CSS/JS 分档一致 | 同一宽度下，`getComputedStyle` 读到的布局档（三列 / 两列 KPI）与 `useBoxWidth` 得出的分支结论一致 |
| 主题 | 浅/深两套下：月头底色、吸顶边框、chip、空态虚线、错误红字均读得到 |

### 9.3 仓库级命令

```bash
pnpm audit:narrow        # 当前基线：PASS（无超窄屏预算的固定宽度）
pnpm test:shared-ui      # 共享件在 4 种描述符下渲染 + 切描述符不重取
pnpm audit:variants      # 当前基线：对 tasks 报 3 条设备矩阵裁决不一致（stats/timeline/workspace），非本次引入
```

`audit:narrow` 只证明「作者没有写死超预算的固定宽度」，它不会告诉你月头没吸顶——§9.2 的
那几条要在预览里逐格看。`audit:variants` 的三条基线不一致在改造前就存在（`git stash -u`
在 HEAD 上可复现），**不要顺手 `--update-baseline`**：那会把别人的变体裁决一起固化进基线。
本次若不声明变体，`audit:variants` 的输出应当与改造前逐字相同——这也是一个验收点。

---

## 10. 实施分期

| 期 | 内容 | 涉及文件 | 判定完成 |
| --- | --- | --- | --- |
| T0 | `withProps` 透传 `display` / `variant` / `density` / `active`；`?variant=compact` 在预览里能读到 | `client.src.cjs` | 视图里 `props.display.width` 有值 |
| T1 | `.wbsal-page` 变成唯一滚动叶子（`height:100%;min-height:0;overflow:auto` + `overscroll-behavior:contain` + 底部安全区） | `ui/styles.cjs` | §9.2「只有一层滚动」通过 |
| T2 | 现有 `[data-wb-lt*]` 阶梯整体迁到 `@container wbsal`，补 640/520 两档；删 `overflow-x:auto`、删工具条竖排 | `ui/styles.cjs` | 390 面板内三列、390 viewport 也三列；`table.scrollWidth === clientWidth` |
| T3 | 月头吸顶 + 列头压缩 + `table-layout:fixed`；`.wbsal-fields` 两列 + `.wbsal-field-sum` 2×2 | `ui/styles.cjs`、`views/records.cjs`（只动类名与 `thead` 结构，不动取值） | §9.2「吸顶月头」「列对齐」通过 |
| T4 | 工具条：年度常驻 + 筛选按钮（角标）+ chip 行；筛选 `SheetSurface`（draft 提交） | `views/records.cjs`、新增 `views/records-filter.cjs`、`ui/styles.cjs` | 390 下工具条 65px 内，一屏 ≥14 行 |
| T5 | 弹窗：`sheet: isNarrow` + 删 `.wbsal-form-modal` 的高度/溢出/sticky 头 + 底栏安全区 + 关闭确认 | `views/records.cjs`、`ui/styles.cjs` | §9.2「弹窗底栏可达」「遮罩不溢出」通过 |
| T6 | 统计页：KPI 两列、`left:44`、默认两条线、点选提示卡与钳位、口径两行 | `ui/styles.cjs`、`views/stats.cjs`、`views/stats-parts.cjs`、`ui/common.cjs`（`useBoxWidth`） | 390 首屏能看到 KPI 与月度图 |
| T7 | 三态：骨架三行、空态 `min-height:180`、满宽 44px 按钮；实机 Android 竖/横各一轮 | `views/records.cjs`、`views/stats.cjs`、`ui/styles.cjs` | 三态截图 + 实机录屏 |

T0 必须先做且单独提交：没有它，`?variant=compact` 是空转，后面每期都在盲改。
T1/T2 也建议单独提交——它们会同时改变宽档的滚动行为，混在别的东西里出问题时无法二分。

---

## 11. 明确不做

1. 不做表格横向滚动，不做首列冻结，不做虚拟滚动（一年最多 400 笔，一屏 14 行）。
2. 不做卡片化列表（会毁掉列对齐），也不做「A 版表格 / B 版卡片」二选一开关。
3. 不做窄档专用路由或第二套请求路径；不新增 action，不改 schema。
4. 不引入手势库、动画库、`react-router`、`antd`、`visualViewport` 补丁。
5. 不新增 `@media (max-width: …)`（含 `@media (max-height: …)`）；分档只走
   `@container wbsal` 与 §6.1 的 `useBoxWidth`。
6. 不为 salary 新造共享件；`filter-checklist` / `sticky-bar` / `card-list` / `list-pager`
   在本插件的窄档里都不用（理由见 §5）。不改 `stats-charts.cjs` 的基件行为。
7. 不做「窄档信息更少」之外的降级：金额、周几、所属期、备注一个都不删；不动 `ui/fields.cjs`
   的字段定义与 `totals()` 的算法。
8. 不新增页头（`.wbsal-head*` 是死样式，本期不复活）。

---

## 12. 需要你定的选择

| # | 选择 | 选项 A | 选项 B | 我的建议 |
| --- | --- | --- | --- | --- |
| 1 | KPI 窄档列数 | **两列**（181px/格） | 三列（117px/格，04-UI「固定一行三张」的表述） | **A**。salary 的 KPI 是金额（`128,420.00` 9–10 字符）+ 两行说明；三列时「最高 / 最低单月」的 `13,400.00 / 8,800.00` 必然折行、`tabular-nums` 对齐失效。04-UI 那条规则来自 storage 的**计数型** KPI（数字 22px、无小数），不适用于金额型。若采纳 A，需在 04-UI 里把「三张」限定为计数型 |
| 2 | 筛选面板载体 | **`sheet.cjs` 的 `SheetSurface` + 两组单选行** | `filter-checklist.cjs` × 2（`mode:"single"`） | **A**。理由见 §5.2：搜索框无法关闭、两个清单抢 `autoFocus`、自带「已选 n」头与 8 个固定短选项不匹配。若采纳 B，至少要给 `FilterChecklist` 加 `hideSearch` 参数并让 `autoFocus` 只让其中一个生效 |
| 3 | 弹窗底栏 | **复用 `.wbctl-dialog-foot`**（删掉 salary 自己的高度/溢出规则） | 叠一条 `StickyBar flow:"inline"` | **A**。共享外壳本来就把底栏放在 `.wbctl-dialog-body` 之外；叠两条会出现两个「保存」。选 B 的话应当先改共享层（让 `staged-dialog` 内部用 `StickyBar`），而不是插件里塞 |
| 4 | iOS 键盘遮底栏 | **接受**：靠 Enter 契约推进，底栏被遮时用户自行收键盘 | 引入 `visualViewport` 监听或改宿主 viewport meta（`interactive-widget=resizes-content`） | **A**（本期）。B 属于宿主级改动，收益是所有 13 个插件的弹窗，代价是新增运行时依赖与宿主改造；若要做，应单独立项并写进 61 §5.1 |
| 5 | 月头吸顶 | **吸顶**（`sticky top:0`，列头不吸顶） | 都不吸顶 | **A**。一屏 14 行跨 3–4 个月，不吸顶就永远不知道当前是哪个月；两层吸顶会固定吃掉 48px（占 844 的 5.7%），所以只吸月头 |
| 6 | 分档机制 | **迁到 `@container wbsal`**（覆盖桌面窄面板） | 保留 `[data-wb-lt*]`（只管 viewport） | **A**。工资最常坏的场景就是窄面板；`data-wb-lt*` 由 viewport 派生，面板挤窄不响应，7 列会被直接裁掉。若采纳 A，`ui/styles.cjs` 里现有四档要一次性迁完，不留两套 |

## 落地状态（2026-12，salary 0.4.33）

- **已实现**：`display/variant/density/active` 经共享 `view-props.cjs` 透传；`.wbsal-shell`
  承担 `@container wbsal`，`.wbsal-page` 是唯一滚动叶子；阶梯迁到 1100/760/520 三档，
  全仓 0 条 `@media (max-width…)`；窄档顶栏一行（工资记录 + 年份 + 「⋯」），年份、
  筛选、更多进面板栈；弹窗窄档 `sheet:isNarrow`，遮罩 `padding:0`、对话框宽 100%，
  修掉原先 20px 横向溢出；三层滚动收敛为 `.wbctl-dialog-body` 单一滚动区，底栏常驻；
  统计页 KPI 两列、图表 `left:44`、默认只开应发/实发两条线、触屏点选、tip 钳位。
- **与本稿原方案的差异**：本稿「窄档按列裁剪的表格 + 月头吸顶」整套按新红线**废止**——
  容器 ≤760 不再渲染表格，改「月份分区头 + 一笔一条卡片」，点卡进 full 明细抽屉；
  `table-layout:fixed` 与列头压缩只保留在宽档。
- **形态判定（0.4.32 补）**：`client.src.cjs` 为 `records`/`stats` 声明变体，变体都指回同一个
  入口组件——`records` 是 `short`(maxHeight 560) / `compact`(maxWidth 759) / `narrow`(maxWidth 519)
  三条，`stats` 是后两条；顺序上宽度类写在矮屏之后，同分时后写者胜，≤519 落 `narrow`。
  `ui/common.cjs` 的 `useBoxWidth`（`getBoundingClientRect` + `ResizeObserver`）与
  `NARROW`/`MIDDLE` 常量删除，改 `levelOf(variant)`（`short` 与 `compact` 同档）；
  `@container wbsal` 只留像素细节，KPI 列数改由 `.wbsal-kpis-2` 类名驱动。
  矮屏那条是本轮新增的口径：手机横屏 844×390、矮窗 1280×520 宽度越过 759 但高度只剩三百来像素，
  三列表格连着月头只看得见两行，因此同样走卡片流；统计页不跟——趋势图在矮屏仍可用。
- **已知残留**：窄档不做虚拟滚动（记录量级下无必要）；预览 mock 没有 `salary.stats`，
  统计页窄档由 `packages/addons/salary/test/salary-narrow.test.mjs` 用假数据断言；
  统计页 `views/stats.cjs` 与 `stats-parts.cjs` 各留一处 `getBoundingClientRect()`，
  只用于把触屏 `pointerdown` 的 `clientX` 换算成图表 x 坐标（取事件目标的 rect），
  不是量容器定形态，形态审计不拦。
- **拆壳（0.4.33 补，取代上一条的形态判定）**：0.4.32 那版三条变体全指同一个 `RecordsView`，
  靠 `levelOf(variant)` 在壳里分叉，`@container wbsal` 再改列数。本轮改成一段一壳：
  `records` 是宽档（8 列表格）+ `mid`(≤899，6 列) + `short`(maxHeight 560 且 minWidth 760，
  5 列 + 紧凑顶栏) + `compact`(≤759，两列卡片 + 底部抽屉) + `narrow`(≤519，单列卡片 + 整屏
  抽屉)；`stats` 同样四档（KPI 4/3/2 列），`narrow` 的年份与口径走底部抽屉。`short` 用两个叶子
  拿更高分，手机横屏 844×390 与矮窗 1280×520 命它，纯窄屏仍落 `narrow`。
  金额列右对齐与 `tabular-nums` 有断言守住。状态（年份、筛选、选中、表单、滚动、抽屉栈、
  图表开关）进模块级 store，换壳不重发请求。`@container wbsal` 与 `[data-wb-lt*]` 只剩像素
  细节，改列数的活交给 `.wbsal-shell-*`/`.wbsal-detail-2/4`/`.wbsal-kpis-3`/`.wbsal-cards-2`
  这些壳独有类名。
