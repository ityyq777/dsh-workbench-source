# 保险箱（vault）窄屏 UI 设计

> 状态：设计稿，未实施（截至 0.8.2，源码只有按宽度阶梯属性做的两处收口）。
> 本文是 [`61-多端布局与交互适配方案`](./61-多端布局与交互适配方案.md) 的落地文档，与
> [`62-tasks-窄屏UI设计`](./62-tasks-窄屏UI设计.md) 同构；名词（描述符 / 谓词 / 变体 / 密度 /
> 面板栈 / 滚动叶子 / 安全区）见 [`63-多端适配概念手册`](./63-多端适配概念手册.md)。
>
> 同组文档：[65 sites 窄屏](65-sites-窄屏UI设计.md) · [66 mail 窄屏](66-mail-窄屏UI设计.md) ·
> [67 vault 窄屏](67-vault-窄屏UI设计.md) · [68 salary 窄屏](68-salary-窄屏UI设计.md)。
> 与 62 的差别只有一处，但它是本文的第一约束：**保险箱的窄屏首先是安全边界问题，其次才是布局问题。**

---


> **口径修订（2026-12，用户实机反馈）**：第一版窄档列表保留了「搜索全宽 + 筛选 chips 横滑」
> 与行内多列信息。chips 横滑本质是把桌面筛选栏压成一条可滚的带子，仍属于「一个平面塞很多
> 信息」。现行口径为 **抽屉优先**：顶栏一行（标题 + 搜索图标 + 「⋯」），类型筛选、分组、
> 挂靠全部进 `packages/addons/lib/panel-host.cjs` 的抽屉；列表一行一项（名称 + 一行副信息），
> 点行进 `kind:"full"` 抽屉看明细与编辑；明文只在抽屉内单列展示，并保留 30 秒自动隐藏等
> 安全前置。细则见 [`04-UI规范.md`](../AGENTS规范/04-UI规范.md)「共享组件：窄屏」红线。

## 结论先行

> **判定口径修订（2026-12 第二批）**：原先「vault 不声明 `display` 变体」的结论**已废止**。
> 它担心的是「换变体 = 换组件 = 整棵卸载」，但现行规范要求所有变体指向**同一个入口组件**
> （`docs/AGENTS规范/04-UI规范.md` 窄屏红线第 6 条，样板 `packages/addons/tasks/client/client.src.cjs`）：
> 宿主解析出的 `variant` 只是换 `props.variant` 这个值，组件类型与 `key` 不变，选中项、滚动位置、
> 面板栈、锁定态都留在同一个实例里。阈值仍然只有一处 **900**，但现在写在声明里
> （`when: { maxWidth: 899 }`，与 `[data-wb-lt900]` 同档），组件内只读 `props.variant`；
> `ui/page.cjs` 里自造的 `NARROW_MAX` / `narrowOf`（宽度缺失时按窄档）已删除。

1. ~~**vault 不声明 `display` 变体，保持 L1 组件内切换。**~~（已废止，见上方口径修订。）
   原论证：已选凭据、详情滚动位置、面板栈、锁定态都活在视图实例里，宿主按变体换壳会整棵卸载；
   该论证只对「每个变体指向不同壳」成立，而我们声明的是同一个入口组件。
2. **列表 → 详情改成「屏 + 面板栈」**：窄档点开凭据集 / 凭据集组，详情进
   `packages/addons/lib/panel-host.cjs` 的 `kind: "full"`；390 上不用 `"right"`——`right` 的
   `width: min(420px, 92vw)` 在 390 只剩约 359px，还会留一条左缘缝给返回手势，而详情里要放
   凭据表、挂靠 chips 和编辑表单，一寸都不能让。宽档仍是右栏，**详情只写一份**。
3. **凭据宽表格在窄档变成卡片行**：保留「名称 / 类型 / 备注 / 最近使用 / 操作」五件事，但把
   「类型」降级成 badge、把「最近使用」降到第二行 meta、把四个行内按钮压成图标 + `aria-label`，
   并给足 40px 命中区（现状 26–28px，触控不达标）。
4. **安全语义先于布局**：锁层永远置顶（面板栈顶、`dismissible: false`），解锁回到原屏原滚动位置；
   看明文走「先清敏感态、再压锁层」，绝不因为窄档就把「解锁 → 看明文 → 关闭即清空」再简化一步；
   `reveal` 的**定时隐藏目前尚未实现**（见 §0.2），窄档是它最该存在的地方，列入 P0。
5. **弹层统一进面板栈**：`.wbv-modal-*` 只保留为宽档 `kind: "dialog"` 的视觉来源，不再有一套
   `position: fixed; z-index: 50` 的独立覆盖层。理由：面板层 `z-index: 900`，从全屏详情面板里
   打开的确认框如果还走 50，会被面板盖在下面——这是必现 bug，不是风格问题。

---

## 0. 先立规矩：安全语义优先

### 0.1 六条红线（窄档不得以「地方小」为由打折）

| # | 规矩 | 为什么窄屏更容易破 | 落地位置 |
| --- | --- | --- | --- |
| S1 | 看明文必须是一次显式动作，且弹层关闭即从内存与 DOM 清空 | 手机上「长按/双击/返回手势」都可能顺手触发或跳过弹层 | `packages/addons/vault/client/ui/reveal.cjs` 的 `show` / `close` |
| S2 | 明文有停留上限（自动隐藏）+ 复制有提示与清空入口 | 窄档弹层铺满屏，旁人一眼可见的窗口更大 | `ui/reveal.cjs`（待补，见 §0.2） |
| S3 | 锁定态在任何屏、任何面板之上，且不可被遮罩点击 / Esc / 返回手势绕过 | 窄档同时只能看见一屏，锁层被面板盖住时用户以为「没锁」 | `packages/addons/lib/vault-lock.cjs` 的 `Panel` + 面板栈 |
| S4 | 解锁后回到原位置（原屏、原选中、原滚动），不回到首页 | 窄档换屏成本高，回首页等于让用户重走一遍 | 各视图的 `activeS` + 面板栈 `pop` |
| S5 | 口令输入框不拦输入法、不被键盘遮挡、`type=password` 默认、`autocomplete` 正确 | 窄档键盘占掉近半屏，输入框一旦被顶出视口就没法完成解锁 | `packages/addons/lib/secret-field.cjs` + `ui/ask-passphrase.cjs` |
| S6 | 错误不靠颜色单独传达：文案前缀 + `role="alert"` + 图标；`--wb-danger` 只做强化 | 窄屏通知被压成一行时最先掉的就是颜色对比 | `ui/notice.cjs` 的 `Notice` 用法 |

### 0.2 现状与红线之间的真实差距（必须写清楚，不能假装已满足）

读代码确认的三件事：

1. `ui/reveal.cjs` **没有倒计时、没有自动隐藏、没有二次确认**。`views/secrets.cjs` 的
   `revealRow` 注释与原话是「0.7.0 起只有主口令一种解锁因子：已解锁即可直接查看明文，不再二次
   验证」。所以「解锁 → 看明文」是一步，停留时间由用户关闭决定。
2. 因此本文不能写「窄档保持现有自动隐藏」——**现在没有自动隐藏**。正确写法是：
   窄档不得比宽档更松（现在两者一样松），并把「自动隐藏 + 复制后提示清空 + 遮挡提示」列为 P0
   前置项，**在窄档落地之前或同批完成**。
3. `vault-lock` 的 `Panel` 目前渲染在视图体内（`return h(Lock.Panel, ...)`），
   `.wbv-lock-card` 的 `margin: 28px auto; max-width: 560px` 让它居中悬浮；锁定期间如果用户
   正停在全屏详情面板里，这个卡片在**面板下面**，视觉上等于没锁。

### 0.3 三条「不做」的安全决定

- 不做「窄档下点一次就复制」的快捷路径：复制是明文出内存，必须经过打开弹层这一眼。
- 不做「窄档隐藏错误详情只留一个红点」：`Notice` 的 `error` 文案在窄档换行显示，不截断。
- 不用颜色区分「已锁定 / 已解锁」：`wbv-pill.warn`（已锁定）与 `wbv-pill.ok`（已解锁）都带
  文字，窄档更不允许缩成纯色点。

---

## 1. 现状盘点（这些是事实，不是推测）

### 1.1 骨架与视图

`packages/addons/vault/client/client.src.cjs` 的 `host.registerAddon` 注册五个视图
（`status` / `secrets` / `sets` / `groups` / `config`）和一个插槽贡献
`{ slot: "item.actions", id: "vault.bind-site-groups", order: 90 }`。所有类名前缀 `wbv-`，
样式集中在 `packages/addons/vault/client/ui/styles.cjs`，间距变量
`--wbv-gap-page` / `--wbv-gap-card` / `--wbv-gap-row`。

| 视图 | 文件 | 结构 | 窄档做了什么 |
| --- | --- | --- | --- |
| 凭据 | `views/secrets.cjs` | `PageHead` + `Toolbar`（搜索 + 类型多选）+ 单张 `DataTable`，五列：名称 / 类型 / 备注 / 最近使用 / 操作 | 只隐藏 `wbv-c-kind`、`wbv-c-used` 两列（`[data-wb-lt600]`） |
| 凭据集 | `views/sets.cjs` | `wbv-split` 两栏：左 `wbv-list` 的 `button.wbv-item`，右 `P.Card`（凭据表 + 挂靠 chips） | 单列堆叠（`[data-wb-lt900]` 把 `grid-template-columns` 变一列） |
| 凭据集组 | `views/groups.cjs` | 同上的两栏；右栏是「按集合分段」的多张明细表 | 同上 |
| 保险箱 | `views/status.cjs` | `PageHead` + 四种分支（加载 / 错误 / 未初始化 / 已锁定 / 已解锁）+ `wbv-stats` | 无 |
| 设置 | `views/config.cjs` | 两张 `P.Card`（主口令说明 / 修改主口令）+ `wbv-form-grid` | 无（`auto-fit` 自然换行） |

### 1.2 与窄档相关的六个硬事实

1. **vault 自己的样式里没有任何 `@media`**，也没有 `panel-host`、`display-variants` 引用，没有
   `-compact` 类。`grep` 结果为空。拼接进 `ui/styles.cjs` 的共享件里只有两处
   `@media (prefers-reduced-motion: reduce)`（`packages/addons/lib/staged-dialog.cjs`、
   `switch.cjs`），都不看宽度，与窄档无关。
2. **已经有基于宽度阶梯属性的两处收口**：`:where([data-wb-lt900])` 把分栏改单列、列表取消
   sticky、搜索框全宽；`:where([data-wb-lt600])` 隐藏类型/最近使用两列、缩表格内边距。
   所以准确的说法不是「vault 完全没做窄档」，而是「**vault 只做了压缩，没做窄档**」。
3. **`.wbv` 不是滚动叶子**：`packages/addons/vault/client/ui/styles.cjs` 里
   `.wbv{display:flex;flex-direction:column;min-height:100%}`，页面整体滚动由宿主负责，
   视图内部再各自 `overflow:auto`（`.wbv-list-body`、`.wbv-table-wrap`）。这违反 63 §2.10
   「一个视图只能一个滚动层」——窄档必须一并改，否则详情面板里外两层滚动会互相抢手势。
4. **唯一的 `vh` 在弹窗上**：`.wbv-modal-box{max-height:88vh}`。88vh 在 iOS 上把地址栏/键盘
   高度也算进去，键盘弹出后弹窗底部按钮会被顶出可视区。应改 `88dvh`，并用宿主写入的 `--wbv-vh`
   兜底。
5. **触控目标偏小**：`.wbv-btn` 30px、`.wbv-btn.ghost` 26px、`.wbv-icon-btn` 28px、
   `.wbv-btn.wbv-slot-icon` 26px。密度契约要求 `pointer: coarse` 下点按 ≥32px、正文 ≥13px。
6. **静态审计现在是绿的**：`pnpm audit:narrow` 输出 `NARROW UI AUDIT PASS`。这恰好说明
   「没有超出宽度预算的固定宽度」不等于「窄档可用」——审计只看宽度预算，不看两栏是否变成两次
   点击、不看表格是否被迫横滑。`pnpm audit:variants` 也只列出 tasks 声明了变体，vault 不在其中，
   与 61 §6.1 的归类一致。

### 1.3 弹层清单（决定窄档形态的原始素材）

| 弹层 | 来源 | 现状 | 尺寸特点 | 窄档主要问题 |
| --- | --- | --- | --- | --- |
| 凭据表单 | `views/secrets.cjs` 的 `FormDialog`（两步：基本信息 / 明文与备注） | `staged-dialog` + `.wbv-modal-box` | `min(540px,100%)`，`88vh` | 键盘 + 两步，底部按钮易被顶出 |
| 凭据集表单 | `views/sets.cjs` 的 `FormDialog`（基本信息 / 关联凭据） | 同上 | 同上 | 第二步是勾选清单，触控行要够高 |
| 凭据集组表单 | `views/groups.cjs` 的 `Dialog`（名称 / 描述 / 全选清单） | `overlay.cjs` 外壳 | 同上 | 清单+表单同屏，滚动归属乱 |
| 删除确认 ×3 | 三个视图的 `ConfirmDialog` | `ConfirmDialog` | 短文案 + 两按钮 | 从全屏详情里弹出会被 900 压住 |
| 主口令 | `ui/ask-passphrase.cjs` 的 `AskPassphrase` | `Dialog` + `SecretField` | 小 | 键盘安全区；`autoFocus` 与键盘动画抢焦点 |
| 看明文 | `ui/reveal.cjs` 的 `reveal.view` | `Dialog` + `.wbv-secret` | 小，明文可长 | 明文要占满可读宽度；关闭即清空必须显眼 |
| 所属凭据集 | `views/secrets.cjs` 的只读 chips | `Dialog` | 小 | 无 |
| 关联对象（组） | `views/groups.cjs` 的只读表 | `Dialog` + `DataTable` | 三列表格 | 390 下三列必然挤，需要单列化 |
| 站点凭据集组 | `views/slot-bind-site-groups.cjs` | `Dialog` + `FilterChecklist` | 中等 | 它长在 sites 的行内操作区，见 §7.3 |

已核实的共享件能力（都在 `packages/addons/lib/`，不是本文发明的）：
`panel-host.cjs`（面板栈 `createStore` / `usePanels` / `PanelHost`，`kind` 支持
`bottom` / `right` / `full` / `dialog`，内建 Esc、焦点陷阱、滚动锁、返回手势、sheet 拖拽）；
`sheet.cjs`（`sheetDrag` / `sheetHeight` / `SheetSurface`）；`card-list.cjs`（`Card` / `CardList` /
`pageState` / `skeletonRows`）；`sticky-bar.cjs`（`StickyBar` / `spacerStyle` / `BAR_HEIGHT`）；
`toolbar-collapse.cjs`（`ToolbarCollapse` / `fitItems`）；`scroll-strip.cjs`；
`search-picker.cjs`；`filter-checklist.cjs`；`secret-field.cjs`；`display-variants.cjs`
（`isCompact` / `resolveVariant`）。vault 已经在用：`filter-checklist`、`search-picker`、
`staged-dialog`、`overlay`、`secret-field`、`vault-lock`、`inject-styles`、`list-pager`。

---

## 2. 设计主张：一屏一件事，栈负责回去

```mermaid
flowchart LR
  subgraph SCREEN["窄档：一次只看见一件事"]
    L["列表屏<br/>凭据 / 凭据集 / 组"] -->|点一行| D["详情屏<br/>面板栈 kind:full"]
    D -->|返回 / 左缘右滑 / Esc| L
    D -->|新建、编辑、删、关联| S["表单 / 确认<br/>bottom 或 dialog"]
    L -->|看明文| R["看明文<br/>bottom 92%"]
  end
  subgraph SEC["安全层：永远在最上面"]
    K["锁定态<br/>full + dismissible:false"]
  end
  K -.->|压过一切| L
  K -.->|压过一切| D
  K -.->|压过一切| S
```

三条规则贯穿全文：

1. **同一份内容，两种外壳**：宽档右栏与窄档全屏面板渲染同一组 `renderDetail*()`，差别只在容纳
   它们的盒子。组件树不复制。
2. **返回只关最上层**：详情是栈里的一层，弹层是栈里更高的一层；返回先关弹层，再关详情，栈空
   才回到列表。这条由 `panel-host` 负责，视图不自己写 `keydown` 优先级。
3. **窄档判定只有一处**：`narrowOf(display)`，见 §6.2。视图内不许出现第二个宽度数字，也不许
   `matchMedia` / `window.innerWidth`（`pnpm audit:variants` 会拦）。

---

## 3. 宽窄同构映射

```mermaid
flowchart TB
  subgraph WIDE["宽档（≥900）"]
    W1["PageHead：标题 + 计数 + 说明 + 动作"]
    W2["Toolbar：搜索 260px + 类型筛选"]
    W3["wbv-split：左列表 / 右详情卡"]
    W4["DataTable：五列 + 行内 4 按钮"]
  end
  subgraph NARROW["窄档（<900）"]
    N1["PageHead：标题 + 计数 + 新建"]
    N2["搜索全宽 + 筛选 chips 横滑"]
    N3["列表屏（卡片行）"]
    N4["详情屏（full 面板）"]
    N5["卡片行：标题 / badge / meta / 图标动作"]
  end
  W1 --> N1
  W2 --> N2
  W3 --> N3
  W3 --> N4
  W4 --> N5
```

| 桌面区域 | 窄档去处 | 触发 |
| --- | --- | --- |
| 右栏详情（sets / groups） | 全屏面板 `kind: "full"` | 点列表行 |
| 右栏空态「选左边一条」 | 不出现 | 窄档列表本身就是一屏 |
| `DataTable` 行 | `card-list` 卡片行 | 容器 < 900 |
| 行内四按钮 | 图标按钮 40px 命中区 + `aria-label` | 容器 < 900 |
| `wbv-search` 260px | 全宽一行 | `[data-wb-lt900]` |
| 页头（title / count / sub / pill / actions） | 标题、计数、pill 保留（计数与「已锁定/未初始化」是安全线索）；`sub` 与刷新等低频动作进「更多」；新建常驻可点 | `[data-wb-lt600]` + `toolbar-collapse` |
| 弹层 `fixed; z-index:50` | 面板栈（`bottom` / `dialog` / `full`） | 全部宽度，见 §7.2 |
| 锁定卡片（视图体内） | 栈顶 `full` 面板 | `guard.locked` 变 true |

---

## 4. 逐屏线框（390 × 844）

坐标约定：内容区左右各 12px 内边距，页面顶部到页头 14px，
`--wbv-gap-page` 保持 14px。页头高度窄档按 88px 估，底部操作条 `StickyBar` 56px + 安全区。

### 4.1 凭据列表（`secrets`，已解锁）

```text
┌────────────────────────────────────┐ 844
│ 凭据                        12 条  │ ← 标题 17px + 计数 11.5px
│                          [ ＋新建 ] │
│ ┌────────────────────────────────┐ │
│ │ 搜索名称、备注或凭据集         │ │ ← 全宽输入，30→36px
│ └────────────────────────────────┘ │
│ [类型 3▾]  [口令] [文本] [数据库]…│ ← SearchPicker 触发 + 已选 chips 横滑
├────────────────────────────────────┤
│ 生产库主账号            [ 口令 ]   │ ← 标题 600 + kind badge
│ 备注：prod 主库，只读               │ ← meta 行，2 行截断
│ 最近使用 12-06 10:20               │
│                      [看][改][集][删]│ ← 40px 命中区，图标 + aria-label
├────────────────────────────────────┤
│ 对象存储 AK/SK         [ 口令 ]    │
│ 备注：—                            │
│ 从未使用                           │
│                      [看][改][集][删]│
├────────────────────────────────────┤
│ …                                  │
└────────────────────────────────────┘
   ↑ 列表体是唯一滚动叶子（flex:1;min-height:0;overflow:auto）
```

要点：

- 「最近使用」保留成文案而不是列：`lastUsedAt` 为空时写「从未使用」，比空白更能在窄屏传达信息。
- 行内四按钮里「所属凭据集」在窄档降级为最右一枚（`order` 最后），因为它是最低频动作；前三个
  保持「看 / 改 / 删」的惯用顺序。
- 删除按钮必须带文字或 `aria-label`，且点击后走 `ConfirmDialog`；窄档不允许「滑动删除」，滑动在
  保密场景里太容易误触。
- 锁定态下整屏替换为 §4.7 的解锁屏，列表不渲染（不是遮罩，是替换），避免标题泄漏条数。

### 4.2 凭据集列表（`sets`）

```text
┌────────────────────────────────────┐
│ 凭据集                       6 条  │
│                          [ ＋新建 ] │
│ ┌────────────────────────────────┐ │
│ │ 搜索凭据集名或描述             │ │
│ └────────────────────────────────┘ │
├────────────────────────────────────┤
│ ▸ 生产环境                  3 条   │ ← wbv-item 卡片行
│   线上服务用，别乱删 · 2 个组       │
├────────────────────────────────────┤
│ ▸ 测试环境                  2 条   │
│   联调用 · 1 个组                  │
├────────────────────────────────────┤
│ …                                  │
│                                    │
│            1 / 2   ‹  ›            │ ← ListPager 贴底
└────────────────────────────────────┘
```

### 4.3 凭据集详情（窄档 = `kind:"full"` 面板）

```text
┌────────────────────────────────────┐
│ ‹ 返回   生产环境        [编辑][删除]│ ← panel-head：返回复用关闭按钮
├────────────────────────────────────┤
│ 线上服务用，别乱删                  │
│                                    │
│ 凭据集内凭据                 3 条   │
│ ┌────────────────────────────────┐ │
│ │ 生产库主账号           [ 口令 ] │ │ ← 同一份 renderDetail，行=卡片
│ │ 备注：prod 只读                 │ │
│ │ 12-06 10:20                [看] │ │
│ ├────────────────────────────────┤ │
│ │ 生产 Redis              [文本] │ │
│ │ 备注：—                         │ │
│ │ 从未使用                   [看] │ │
│ └────────────────────────────────┘ │
│                                    │
│ 挂靠凭据集组                        │
│ [✓ 基础设施 2] [ 数据库 1] [ 备份 ] │ ← chips 横滑，勾选即时写库
│                                    │
└────────────────────────────────────┘
  面板体 = .wbpanel-content（唯一滚动叶子，overscroll-behavior:contain）
```

要点：

- 返回入口同时有 `panel-head` 的关闭按钮与左缘右滑（`panel-host` 已内建 `SWIPE_BACK_EDGE`），
  不额外画箭头。
- 详情里的「编辑 / 删除」仍在页头右上：窄档页头高度紧张，把两个动作收成图标按钮 + `title` +
  `aria-label`，删除仍走确认。
- 挂靠 chips 勾选是**即时服务端写入**（`groupAttachSet` / `groupDetachSet`），所以窄档必须保留
  「无清空按钮」的 `FilterChecklist` 约束（`hideClear`），不能顺手加「全清」。

### 4.4 凭据集组列表与详情（`groups`）

```text
列表                                   详情（full 面板）
┌──────────────────────────┐          ┌──────────────────────────┐
│ 凭据集组            4 条 │          │ ‹ 返回 基础设施 [编辑][关联]│
│ [按名称过滤凭据集组    ] │          ├──────────────────────────┤
│ ▸ 基础设施        3 条   │          │ 生产环境 · 2 条          │
│ ▸ 数据库          2 条   │          │ ┌──────────────────────┐ │
│ ▸ 备份            1 条   │          │ │ 生产库主账号  [口令] │ │
│                          │          │ │ 12-06 10:20     [看] │ │
│         1 / 1            │          │ └──────────────────────┘ │
└──────────────────────────┘          │ 测试环境 · 1 条          │
                                       │ ┌──────────────────────┐ │
                                       │ │ 测试 Redis    [文本] │ │
                                       │ └──────────────────────┘ │
                                       │ 关联对象（只读）         │
                                       │ [查看关联对象 3 个 →]    │
                                       └──────────────────────────┘
```

要点：

- 组详情天然是「多段」结构（每个凭据集一段），窄档每段变成「分段标题 + 卡片行」，段间用
  `--wbv-gap-card`；不把多段折成一张表（表头在窄屏无意义）。
- 「关联对象」原本是一张三列表格，窄档改成一行入口按钮，点开进 `kind: "full"` 的只读列表，
  每行三行式排版（类型 / 标题 / id）。理由：三列表格在 390 上每列只剩约 110px，id 必然溢出。

### 4.5 保险箱状态页（`status`）

```text
已解锁                                 已锁定
┌──────────────────────────┐          ┌──────────────────────────┐
│ 保险箱         [已解锁]  │          │ 保险箱         [已锁定]  │
│ 主口令只在你脑子里…      │          ├──────────────────────────┤
│              [立即锁定]  │          │ 解锁                     │
│ ┌──────────┬───────────┐ │          │ ┌──────────────────────┐ │
│ │ 凭据 12  │ 分组 4    │ │          │ │ 主口令               │ │
│ ├──────────┼───────────┤ │          │ │ [••••••••••]    [眼] │ │
│ │ 指纹 a3f1│ 上次 10:12│ │          │ └──────────────────────┘ │
│ └──────────┴───────────┘ │          │ 连续失败 5 次锁定 5 分钟 │
│ ┌──────────────────────┐ │          │ [        解锁        ] │
│ │ⓘ 指纹：各设备一致…  │ │          │ ┌──────────────────────┐ │
│ └──────────────────────┘ │          │ │ 忘记主口令？重置指引 │ │
│ ┌──────────────────────┐ │          │ └──────────────────────┘ │
│ │✓  unlocked 状态说明  │ │          └──────────────────────────┘
│ └──────────────────────┘ │
└──────────────────────────┘
```

要点：

- `wbv-stats` 在窄档固定 2×2（现在 `minmax(150px,1fr)` 在 390 恰好 2 列、到 600 会跳成 3 列，跨档不稳）。
- 「指纹」与「重置指引」都是长文本，窄档用 `disclosure.cjs` 折叠成一行标题，默认收起；展开后
  正文可换行，不截断。
- 未初始化分支的主口令 / 确认口令两个 `SecretField` 单列纵向排列，`enterPressed` 只在确认框上
  触发提交，避免误触。

### 4.6 设置页（`config`）

```text
┌────────────────────────────────────┐
│ 设置                      [已解锁] │
│ 主口令是你自己记住的那串口令…       │
├────────────────────────────────────┤
│ 主口令是什么                        │
│ 用来派生密钥包裹 DEK…（可折叠长文） │
│ 指纹 a3f1…              [刷新指纹]  │
├────────────────────────────────────┤
│ 修改主口令                          │
│ 当前口令      [••••••••]      [眼]  │
│ 新口令 ≥12 位 [••••••••]      [眼]  │
│ 再输一次      [••••••••]      [眼]  │
│                        [修改口令]  │
└────────────────────────────────────┘
```

要点：`wbv-form-grid` 的 `auto-fit,minmax(220px,1fr)` 在 390 下本来就是单列，保持；
三个口令框的 `autocomplete` 必须依次 `current-password` / `new-password` / `new-password`
（现状正确，别在窄档改动时弄丢）。

### 4.7 锁定态（栈顶全屏面板）

```text
┌────────────────────────────────────┐
│                                    │
│              🛡                    │
│          保险箱已锁定               │
│  解锁状态只保存在当前进程内存，     │
│  空闲超时会自动锁定。               │
│                                    │
│            [ 去解锁 ]              │
│                                    │
└────────────────────────────────────┘
   ↑ 栈顶 full 面板，dismissible:false；下方一切不可交互
```

要点：

- 层序：`panel-host` 面板层 `z-index: 900` > `.wbv-modal`（迁移后不再用）> 页面。
  锁层作为栈里**最后一层**压入，且 `dismissible: false`，所以 Esc、遮罩点击、左缘右滑都关不掉它。
- 锁定发生时的顺序是硬约束：**先清敏感态**（`reveal.close()`、清表单草稿、清搜索词里的明文片段的
  展示），**再压锁层**，解锁后 `pop` 掉锁层回到原来的屏与滚动位置；**不自动重开**看明文弹层。
  现在三个视图在 `guard.locked` 变 true 时已经清 `reveal` / `form` / `del`，这条延续即可，只是
  把「渲染替换」升级为「栈顶面板」。
- 轮询是 `vault-lock.create` 的 `POLL_MS = 4000`，最坏有 4 秒窗口。窄档补一条**立即刷新**：
  `document.visibilitychange` 变为可见、以及窗口失焦时各触发一次 `guard.refresh()`，把窗口压到
  一个渲染帧。这属于安全项，不属于布局项。

### 4.8 看明文（`reveal`，窄档 `bottom` 展开）

```text
┌────────────────────────────────────┐ 844
│                                    │ ← 上面露出列表底部，位置感
├────────────────────────────────────┤
│              ────                  │ ← 抓手，下拉即关
│ 凭据明文 · 生产库主账号       [×]  │
├────────────────────────────────────┤
│ ┌────────────────────────────────┐ │
│ │ hunter2-not-the-real-one       │ │ ← 等宽、可换行、可选中
│ │                                │ │
│ └────────────────────────────────┘ │
│ 明文不会写入日志；复制后请尽快用到 │
│ 目标处，用完关闭本页。             │
│                                    │
│ [ 复制 ]              [ 关闭 ]     │ ← 48px 高，安全区内
└────────────────────────────────────┘
```

要点：

- 形态结论：**`bottom` + 默认展开到 92%**，不是 `dialog`。理由：明文可能很长（「文本」类凭据可
  存整段内容），`dialog` 的 `max-height: 86dvh` 居中后在窄屏上下留白，可读行数反而少；下拉关闭
  也比点小 × 更符合拇指。
- 关闭必须同时做三件事：清 `revealS`、清 `noteS`、把焦点还给触发按钮；`dismissible: true`
  且 Esc 等同关闭。
- 窄档新增一条提示（`Notice` 的 `warn`）：「明文显示在屏幕上时避免截屏或共享屏幕」。**不承诺**
  防截屏——Web 没有这个能力，不能写成已防护。
- P0 补的自动隐藏：`show` 成功后起一个计时器（建议 30 秒），到点自动 `close` 并在列表页用
  `Notice` 的 `info` 说明「明文已自动隐藏」；计时器在 `close`、切后台、锁定时都必须清掉。

### 4.9 主口令弹层（`ask-passphrase`，键盘弹出）

```text
┌────────────────────────────────────┐
│ 输入主口令                    [×]  │
├────────────────────────────────────┤
│ 主口令                             │
│ [••••••••••••]              [眼]   │
│ 解锁状态只保存在当前进程内存…       │
│                                    │
│ [ 取消 ]              [ 确认 ]     │ ← 始终可见（--wb-vh 后的可视区底部）
├────────────────────────────────────┤
│ ░░░░░ iOS 键盘 ░░░░░░░░░░░░░░░░░░ │
└────────────────────────────────────┘
```

要点：

- 用 `kind: "dialog"` 但**高度跟可视区**：`max-height: calc(var(--wb-vh, 100dvh) - 24px)`，
  宿主已把 `visualViewport` 的结果写进 `--wb-vh`；脚部 padding 带上 `--wb-safe-bottom`。
- `autoFocus` 保留，但聚焦放一帧后执行（键盘动画期间直接 `focus()` 会被 iOS 丢弃）；输入法组合
  期间回车不提交（`enterPressed` 已排除 `isComposing` / `229` / 修饰键）。
- `type=password` 默认、`autocomplete="current-password"`、允许密码管理器填充，所以**不要**
  拦截粘贴、不要给输入框加 `readonly` 过渡、不要在 `input` 事件里改写 value。

### 4.10 横屏（844 × 390）与超窄（<400）

- 横屏：高度只剩 390，页头 + 工具栏必须压成一行（标题 + 计数 + 新建），搜索框折进工具栏的
  放大镜按钮；详情面板改用 `kind: "full"` 的同一份内容，但在横屏优先把列表与详情**左右并排**
  （宽度 844 ≥ 900 的降级边界取 760 更合适？→ 结论：不新增第二档，横屏继续单栏全屏，因为
  390 高放下两栏后每栏正文只剩约 5 行）。
- 超窄（<400）：`wbv-item` 的「N 条」pill 与标题同排会挤，允许换行；`StickyBar` 只留主操作。

---

## 5. 组件与共享件分工

```mermaid
flowchart LR
  subgraph SHARED["packages/addons/lib（已有，不新增）"]
    PH["panel-host：栈 / 焦点 / 返回 / 手势"]
    SH["sheet：抓手 / 拖拽 / 高度"]
    CL["card-list：卡片行 / 骨架 / 分页态"]
    SB["sticky-bar：底部操作条 + 安全区"]
    TC["toolbar-collapse：动作收进更多"]
    SS["scroll-strip：chips 横滑"]
    SP["search-picker：搜索 + 筛选"]
    FC["filter-checklist：勾选清单"]
    SF["secret-field：口令框 + 眼睛"]
    VL["vault-lock：锁定守卫 + Panel"]
  end
  subgraph VAULT["vault 插件内（不外提）"]
    PG["ui/page.cjs：PageHead / Toolbar / Card / DataTable"]
    RV["ui/reveal.cjs：明文弹层"]
    AP["ui/ask-passphrase.cjs：主口令"]
    DL["ui/dialog.cjs：Dialog / ConfirmDialog / FormDialog"]
    VW["views/*：列表与详情"]
  end
  PH --> VW
  SH --> PH
  CL --> VW
  SB --> VW
  TC --> PG
  SS --> PG
  SP --> PG
  FC --> DL
  SF --> AP
  VL --> VW
```

| 共享件 | 用它做什么 | 谁还会用 |
| --- | --- | --- |
| `panel-host.cjs` | 窄档详情屏、表单、确认、锁层的唯一栈 | tasks、mail、sites |
| `sheet.cjs` | 明文弹层的抓手与下拉关闭 | 各插件弹层 |
| `card-list.cjs` | 凭据 / 凭据集 / 组 / 明细的窄档行；骨架与分页态 | tasks、contacts |
| `sticky-bar.cjs` | 详情面板与表单的底部主操作（`flow:"inline"`） | tasks、sites |
| `toolbar-collapse.cjs` | 页头动作收进「更多」 | tasks、mail |
| `scroll-strip.cjs` | 类型筛选 chips、挂靠组 chips 横滑 | tasks、tags |
| `search-picker.cjs` | 类型筛选（已在用） | tags、tasks |
| `filter-checklist.cjs` | 组表单的集合勾选、站点插槽（已在用） | tags、storage |
| `secret-field.cjs` | 主口令、修改口令、凭据明文录入（已在用） | sites、connector |
| `vault-lock.cjs` | 锁定判定与 `Panel`（已在用），窄档只改「放进栈顶」 | connector、mail 共享行 |
| `display-variants.cjs` | 取 `isCompact` 之外的宽度判定接口 | 宿主与各插件 |

**插件专属、不进共享层**：`PageHead` / `Toolbar` / `Card` / `DataTable`（`ui/page.cjs` 的四个
外壳件，命名刻意避开 `Button` / `Skeleton` / `Modal`，`pnpm test:shared-ui` 会拦自研同名件）、
`reveal`、`ask-passphrase`、`dialog` 的三个壳、`kinds.cjs` 的类型徽章。理由（63 §2.15 三问）：
只有 vault 用；数据与安全语义绑死；抽象出去会引入 `domain` 参数而收益为零。

---

## 6. 变体与判定：为什么是 L1

### 6.1 结论：不声明 `display` 变体

61 §6.1 把 vault 归入「不声明变体」，本文维持这个结论，但把理由写对（原文理由偏「卡片/表单页，
靠密度收口」，不成立——vault 有真正的两栏列表和宽表格）。

| 方案 | 好处 | 代价 | 判断 |
| --- | --- | --- | --- |
| A. 声明 `short` / `compact` 变体（宿主换壳） | 阈值与结构切换声明式；可进设备矩阵基线 | 换壳 = 卸载整棵视图，丢选中凭据、详情滚动、未提交表单、面板栈；锁定态还得跨壳重建 | 否 |
| B. `status` 单独声明 `display` 变体 | 纯展示，最安全 | 状态页没有两栏、没有列表，换壳收益≈0；要多维护一条矩阵基线与一份重复的分支渲染 | 否 |
| C. L1 组件内切换（本文） | 状态不丢；详情组件只写一份；与现有 `[data-wb-lt900]` 收口同一套判定 | 阈值数字落在插件里一处；需要把 `display` 透传进视图 | 是 |

`status.cjs` 的单独评估：它的「已解锁」分支是 4 个统计块 + 3 条通知，「已锁定」分支是一张卡 +
一个表单，两者在 390 与 1280 上是同一棵树（`wbv-stats` 的 `auto-fit` 自己换行，`wbv-form-grid`
自己换列）。声明变体只会得到两份几乎一样的渲染函数，还要在 `client.src.cjs` 里给 `views[]`
加一个 `display` 数组——**收益为负**，故也不走 `display` 变体。结论：五个视图全部 L1。

### 6.2 唯一的判定函数

`display` 由宿主 `packages/shell/client/view-outlet.cjs` 注入到每个视图的 props（不依赖是否声明
变体，mail 的 `messages.cjs` 就是这么读的）。vault 需要先在自己的入口把 `display` 透传下去：

```js
// packages/addons/vault/client/client.src.cjs 的 withProps：新增一行透传
display: props.display,
```

判定放在 `ui/page.cjs`（已有外壳件所在文件，不新增文件、不新增共享件）：

```js
// 与宿主 packages/shell/client/display.cjs 的 LT_BREAKS 里已有的 900 对齐；
// 与 styles.cjs 的 :where([data-wb-lt900]) 一一对应，三处必须是同一个数字。
var NARROW_MAX = 900;

/** 没有描述符（预览、旧宿主、测试桩）时按窄档处理：宁可多一次点按，也不要两栏挤成一团。 */
function narrowOf(display) {
  var w = display && Number(display.width);
  return !isFinite(w) || w <= 0 ? true : w < NARROW_MAX;
}
```

约定：视图内**只允许**出现 `narrowOf(props.display)`，不允许第二个宽度数字，不允许
`matchMedia` / `window.innerWidth` / 读 `data-wb-lt*` 判断结构（属性选择器只用来收样式）。

### 6.3 61 需要同步的四处

1. **§6.5 处置表 vault 行作废重写**：现写「设置表单 + `vh` 列表，去掉 `vh` 猜测，密度收口」。
   事实是：两栏列表（sets / groups）+ 五列宽表格（secrets），全插件只有弹窗一处 `88vh`；
   `calc(100vh - 190px)` 已不存在。应改为「两栏列表 + 宽表格；L1 组件内切换：列表→详情
   `full` 面板、表格→卡片行；`88vh`→`88dvh`」。
2. **§6.1 「不声明变体」的理由**要补上 vault 这一条的真实理由（面板栈与锁定态在视图内，换壳即丢），
   否则读者会以为 vault 是「页面简单所以不用变体」。
3. **§5.1 的范围层**应点名 vault 的 `.wbv{min-height:100%}`：它现在是「页面整体滚 + 视图内再滚」
   的典型样本，必须和 `data-style` 的 `max-height` 一起在范围层收口，光改弹窗的 `vh` 不够。
4. **§9 验收**加入 vault 的预览命令与「看密码自动隐藏计时」「锁屏恢复」「键盘遮挡」三条手测项
   （见 §9.3），否则设备矩阵里 vault 这一行没有可执行的通过标准。

---

## 7. 交互细则

### 7.1 通用

| 项 | 规则 |
| --- | --- |
| 返回语义 | 先关栈顶弹层；再关详情面板；栈空才回到列表首屏。视图不接管 `keydown` 优先级 |
| Esc | 与返回同义；锁层例外（`dismissible:false`） |
| 左缘右滑 | 只在 `kind:"right"` / `"full"` 上生效，阈值由 `panel-host` 的 `SWIPE_BACK_EDGE` 决定 |
| 焦点 | 打开面板后聚焦面板标题（不是第一个输入框）；关闭后归还触发元素；两步表单换步时聚焦第一步错误的字段 |
| 滚动锁 | 面板打开时 `panel-host` 给 `body` 加锁；详情面板内部 `.wbpanel-content` 是唯一滚动叶子，`overscroll-behavior:contain` 防穿透 |
| 文字选中 | 明文框允许选中（用户要手动复制）；其它列表行 `user-select:none` |
| 密度 | 窄档按 `pointer:coarse` 的 comfort 密度：点按 ≥32px（主操作 40–44px）、正文 ≥13px、行高 1.5 |
| 骨架 | 列表首次加载用 `card-list.skeletonRows(3)`；超过 600ms 才显示，避免闪 |
| 空态 | 三种文案分开：无数据（引导新建）、筛选无匹配（引导清空筛选）、无权限/锁定（引导解锁），不共用一句「暂无数据」 |
| 切档 | 旋转屏幕 / 改窗口宽度只重排，不重发请求（沿用 `inflight.seq` 作废在途的写法，断言见 §9.4） |

### 7.2 弹层形态逐个定

| 弹层 | 宽档（≥900） | 窄档（<900） | `dismissible` | 理由 |
| --- | --- | --- | --- | --- |
| 凭据表单（两步） | `dialog` | `bottom`（可拖到 92%） | 提交中 `false`，否则 `true` | 键盘 + 两步，底部按钮跟拇指 |
| 凭据集表单（两步，含清单） | `dialog` | `bottom` | 同上 | 第二步是长清单，`bottom` 好拖高 |
| 凭据集组表单（含全选清单） | `dialog` | `bottom` | 同上 | 同上 |
| 删除确认 ×3 | `dialog` | `dialog` | `true`（但按钮是显式「删除」） | 短文案，铺满反而吓人 |
| 主口令 | `dialog` | `dialog` + `--wb-vh` | `true` | 一两个字段，铺满会让人以为进了设置 |
| 看明文 | `dialog` | `bottom` 92% | `true` | 长明文要行数；下拉即关 |
| 所属凭据集（只读） | `dialog` | `bottom` | `true` | 只读 chips，短 |
| 关联对象（组，只读） | `dialog` + 表 | `full` | `true` | 三列在 390 放不下，全屏单列 |
| 站点凭据集组 | `dialog` | `bottom` | `true` | 长清单 + 即时写库 |

迁移后 `.wbv-modal` / `.wbv-modal-box` 仅作为 `kind:"dialog"` 形态的样式来源（宽档），
不再由视图直接 `h("div",{className:"wbv-modal"})` 生成；`overlay.cjs` 的键盘契约由
`panel-host` 等价提供，两套不要同时生效（同时生效会出现双重焦点陷阱）。

### 7.3 站点插槽（`slot-bind-site-groups`）在窄屏的落点

现状事实：组件只认 `item.kind === "site"`，渲染一枚 `.wbv-btn.wbv-slot-icon`（28×26，纯图标 +
`title` / `aria-label`「凭据集组」）；宿主侧（sites）在 `packages/addons/sites/client/views/sites-body.cjs`
的 `item.actions` 落点上给它位置，一行里已经有「链接 / 目录 / 插槽 / 编辑 / 删除」五个按钮。

窄屏建议（属主侧不解析来源，vault 只约束自己贡献的那一枚）：

1. **保持单枚、纯图标、不换行**：28px 的宽在 390 下还能和另外四个并排；若 sites 决定把低频
   动作收进「更多」，vault 的这一枚**跟着进更多菜单**即可，vault 不改代码——插槽契约里
   `item.actions` 只描述「渲染什么」，不描述「渲染在哪一行」。
2. **不新增第二个入口**（例如组详情里的「管理站点」反向跳转）：属主不得内建来源解析，vault 也
   不应反向依赖 sites；跨插件入口只允许从属主侧 `item.actions` 贡献。
3. **命中区补到 32px**：窄档把 `.wbv-btn.wbv-slot-icon` 的 `width/min-height` 提到 32px（图标仍
   14–16px），这是 vault 自己能决定的部分。sites 的答复见
   [65-sites-窄屏UI设计](65-sites-窄屏UI设计.md) §4.2：窄档把插槽动作连同其它低频项收进
   `kind:"bottom"` 的「更多」面板，每项 44px 整行——所以 **vault 不需要改组件**；若将来窄档
   需要带文案的形态，由 vault 自己按 `display` 收口，而不是 sites 去猜。
4. 点开后统一 `bottom` 面板（勾选即时写库），`hideClear` 保持，确认文案「只改关联，不动凭据与
   凭据集」原样保留——窄档最容易把这句说明省掉，省掉就等于让用户以为在删东西。

### 7.4 明文、复制与截屏

| 场景 | 规则 |
| --- | --- |
| 打开明文 | 必须经过「行内看按钮 → 面板」，一次点击就出明文属于既有行为，窄档**不得**再把它做成滑动手势 |
| 停留上限 | P0：30 秒后自动关闭并提示；切后台、锁定、切视图都要立刻关 |
| 复制 | `navigator.clipboard.writeText`；成功提示「已复制」，失败给「复制失败，请手动选中复制」；无权限时给原文选中能力 |
| 清空剪贴板 | 提供显式「清空剪贴板」按钮（`writeText("")`），**不承诺**定时自动清空——浏览器不保证后台写剪贴板 |
| 截屏 | 只做提示（`Notice` 的 `warn`），不假装能拦截 |
| 日志 | 明文不进 `console`、不进 URL、不进 action 入参（现有 `reveal.cjs` 的文件头约束继续有效） |

### 7.5 错误与颜色

- 所有错误走 `ui/notice.cjs` 的 `Notice`，`kind: "error"`，文案前缀说明动作（「保存失败：」
  「解锁失败：」「删除失败：」），窄档换行不截断。
- `--wb-danger` 只用于「错误文案 + 危险按钮边框」的强化，**不得**作为唯一线索；危险动作按钮
  必须有文字（宽档）或 `aria-label` + 确认（窄档）。
- 类型徽章的 `.k-*` 色只装饰徽章文字旁的圆点/底色，类型名始终以文字出现（`.wbv-pill` 已如此）。
- 表格行 hover / focus 在触屏上不存在，窄档的可点区域用 `:active` 与 `:focus-visible` 双写，
  不依赖 `[data-wb-hover="false"]` 单独兜底。

### 7.6 键盘与安全区

- `--wb-safe-bottom` 必须出现在：`StickyBar`（内建）、`panel-host` 的 `wbpanel-foot`（内建）、
  `AskPassphrase` 的脚部、看明文面板的按钮行。
- 高度只用 `dvh` / `--wb-vh`，不用 `vh`（唯一现存 `88vh` 一并改掉）；注意 `panel-host` 的 `dialog` 形态目前固定 `max-height:86dvh`，键盘弹出不会收，主口令弹层要么等共享层改成 `min(86dvh, var(--wb-vh))`，要么窄档改走 `bottom` + `sticky-bar` 脚部。
- 输入框聚焦后调用 `scrollIntoView({block:"nearest"})`，且只在 `visualViewport` 高度变化时执行一次，
  避免与键盘动画互相拉扯。

---

## 8. 数据与状态改造

```mermaid
flowchart TB
  subgraph NOW["现在"]
    A["视图实例<br/>activeS / listS / detailS"] --> B["wbv-split 右栏直接渲染详情"]
    B --> C["弹层：fixed + z-index:50"]
    C --> D["锁定：视图体内替换成 Lock.Panel"]
  end
  subgraph AFTER["窄档目标"]
    A2["同一份视图实例<br/>列表状态 + 选中 id"] --> B2["列表屏"]
    A2 --> C2["详情：panel-host push full，renderDetail 复用"]
    C2 --> D2["详情内弹层：同栈 push bottom/dialog"]
    A2 --> E2["锁定：栈顶 push full，dismissible:false；解锁 pop 回原位"]
  end
```

必须成立的四条断言（写进测试，不写成「看起来对」）：

1. **切档不重发请求**：宽 1200 → 390 → 1200，`vault.secretList` / `vault.setList` / `vault.groupList`
   的调用次数不变；只允许一次布局重排。
2. **详情只写一份**：`renderDetail` 在宽档右栏与窄档面板各渲染一次，DOM 结构一致（用同一组
   className 与同一份 `actionsOf`）。
3. **锁定回原位**：在有详情面板 + 打开过明文的场景下触发锁定，解锁后仍在原详情面板、原滚动位置，
   明文弹层不会自动重开，且 `revealS` 为空。
4. **唯一滚动叶子**：窄档任意一屏，同时满足 `scrollHeight > clientHeight` 的元素只有一个
   （详情面板内是 `.wbpanel-content`；列表屏内是列表体）。

### 8.1 滚动叶子与 `min-height` 改造（样式契约，不含色值）

```css
/* 视图根只做容器，不再兼任滚动层 */
.wbv{display:flex;flex-direction:column;gap:var(--wbv-gap-page,14px);min-height:0;height:100%;overflow:hidden}
/* 列表屏与详情屏各自持有唯一滚动叶子 */
.wbv-list-body,.wbv-detail-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}
/* 分栏只在宽档存在；窄档由同一属性阶梯收成单列，不新增 @media */
:where([data-wb-lt900]) .wbv-split{grid-template-columns:minmax(0,1fr);align-items:stretch}
:where([data-wb-lt900]) .wbv-list{position:static;max-height:none}
/* 页头与工具栏在窄档收口 */
:where([data-wb-lt600]) .wbv-sub{display:none}
:where([data-wb-lt600]) .wbv-head-actions .wbv-btn{min-height:36px}
/* 触控命中区（comfort 密度下） */
:where([data-wb-pointer="coarse"]) .wbv-btn{min-height:36px}
:where([data-wb-pointer="coarse"]) .wbv-icon-btn,
:where([data-wb-pointer="coarse"]) .wbv-btn.wbv-slot-icon{width:32px;min-height:32px}
/* 弹窗高度：dvh 优先，--wb-vh 兜底 */
.wbv-modal-box{max-height:min(88dvh,calc(var(--wb-vh,100dvh) - 24px))}
```

注：`.wbv{height:100%}` 的前提是宿主的范围层已经把高度传下来（61 §5.1 的 `.wb-view-host` 与
`.wb-immersive-main`）。在范围层落地之前，这一条只能是「目标态」，不能先单独改，否则列表会
塌成 0 高。

### 8.2 视图内的最小改动面

| 文件 | 改动 |
| --- | --- |
| `client.src.cjs` | `withProps` 透传 `display` |
| `ui/page.cjs` | 新增 `narrowOf(display)`；`PageHead` 的 actions 接 `toolbar-collapse` |
| `ui/reveal.cjs` | 弹层换成面板栈；补倒计时、清剪贴板按钮、截屏提示 |
| `ui/ask-passphrase.cjs` | 弹层换成 `dialog` 面板；脚部安全区与 `--wb-vh` |
| `ui/dialog.cjs` | `Dialog` / `ConfirmDialog` / `FormDialog` 输出到面板栈，保留类名做样式 |
| `views/sets.cjs` / `views/groups.cjs` | 抽出 `renderDetail()`；窄档 push `full`；列表行改 `card-list` |
| `views/secrets.cjs` | 窄档卡片行 + `actionsOf` 一份；页头与筛选收口 |
| `views/status.cjs` | 折叠长文；stats 2×2；锁卡宽度放开 |
| `ui/styles.cjs` | 上节样式契约；删掉两套弹层里多余的一层 |
| `packages/addons/lib/vault-lock.cjs` | 仅「怎么摆」：窄档把 `Panel` 直接作为栈层面板的内容渲染，不再改判定逻辑；如需放开 `margin` 只加一个形态参数，不改 `POLL_MS` / fail-closed |

---

## 9. 验收

### 9.1 预览（先 `pnpm build`，预览读 `packages/addons/vault/lib/client.js` 构建产物）

```bash
node scripts/addon-page-preview.mjs vault --view secrets --port 8903
node scripts/addon-page-preview.mjs vault --view sets    --port 8903
node scripts/addon-page-preview.mjs vault --view groups  --port 8903
node scripts/addon-page-preview.mjs vault --view status  --port 8903
```

打开（同一个端口，逐个视图换 `--view` 后刷新）：

```text
http://127.0.0.1:8903/?w=390&h=844&theme=dark&lang=zh
http://127.0.0.1:8903/?w=390&h=844&theme=light
http://127.0.0.1:8903/?w=844&h=390
http://127.0.0.1:8903/?w=1280&h=800
```

- `w` 决定 `#stage` 宽度与 `display.width`，`h` 决定高度（预览脚本两者都认），`theme` / `lang`
  独立于尺寸。
- 390 宽时预览会按宽度自动给 `variant=compact`（脚本内 `w < 760` 的兜底），这正是我们要验证
  「没有变体也能正确收口」的条件；需要强制形态时加 `&variant=compact` 或 `&variant=default`。
- 深色/浅色必须各看一遍：`--wb-card` / `--wb-line` / `--wb-danger` 在深色下的对比度是常见回归点。

### 9.2 审计与测试

```bash
pnpm audit:narrow      # 固定宽度预算 + 媒体查询红线（现在 PASS，改造后不能变红）
pnpm audit:variants    # 拦住 window.innerWidth / 自造 matchMedia；vault 只允许 display.width
pnpm test:shared-ui    # 拦住回退到自研 Button/Skeleton/Modal 与内联 lucide require
pnpm test:slots        # item.actions 插槽 id 打错不会报错，只会永不显示
pnpm test:vault-lock   # 锁定判定与 fail-closed 行为
```

### 9.3 真机 / 窄容器手测脚本（按顺序执行）

| # | 动作 | 通过标准 |
| --- | --- | --- |
| 1 | 390×844 打开「凭据」，滚动到底再滚回顶 | 只有列表体在滚；页头不跟着上下跳；底部无空白 |
| 2 | 点一条凭据的「看」 | 走面板（不是浏览器弹窗）；明文可选中；关闭后 DOM 里搜不到明文 |
| 3 | 停留在明文面板 30 秒 | 自动关闭并出现「明文已自动隐藏」提示（P0 后验收） |
| 4 | 明文面板打开时切到后台再切回 | 明文已关闭；回到列表原滚动位置 |
| 5 | 打开明文时用另一台设备「立即锁定」 | 4 秒内（补 `visibilitychange` 后 1 帧内）出现栈顶锁层；明文先消失 |
| 6 | 在锁层上按 Esc / 点遮罩 / 左缘右滑 | 都关不掉锁层；「去解锁」可聚焦 |
| 7 | 解锁 | 回到原详情面板、原滚动位置；不自动重开明文 |
| 8 | `sets` 列表点行 | 全屏详情面板；标题可读；返回回列表且选中态还在 |
| 9 | 详情里点「编辑」打开表单 | 底部 sheet；键盘弹出时底部按钮仍可见（`--wb-safe-bottom` 生效） |
| 10 | 表单第一步留空点「下一步」 | 聚焦到出错字段；错误文案带动作前缀；不靠颜色 |
| 11 | 打开主口令弹层，用系统密码管理器填充 | 能填充；输入法组合期间回车不提交 |
| 12 | 横屏 844×390 重复 1–4 | 不出现双栏挤压；面板仍全屏 |
| 13 | 1280×800 重复 1、8 | 两栏恢复；详情在右栏；弹层仍可 Esc 关闭 |
| 14 | 390 下打开 sites 列表 | vault 的「凭据集组」入口仍是一枚图标按钮，命中区 ≥32px，点开是 `bottom` 面板 |
| 15 | 全流程看控制台 | 无新增报错；无明文出现在任何日志里 |

真机建议走 DSH 内置浏览器压窄容器（开发期）＋ 一次 iOS/Android 实机（安全区与键盘只有实机能验）。

### 9.4 断言（可自动化）

- `narrowOf` 的边界：899 窄 / 900 宽 / 无 `display` 时窄。
- 切档不重发请求：宽窄来回切换后 action 调用计数不变。
- 明文面板关闭后 `revealS` 为空且页面文本不含明文。
- 锁层 `dismissible:false`：Esc / 遮罩点击后面板深度不变。
- 详情组件只渲染一份：宽档右栏与窄档面板生成的 className 集合相同。

---

## 10. 分期

| 阶段 | 内容 | 可见成果 |
| --- | --- | --- |
| P0（安全前置，必须先于或同批于窄档） | 明文 30 秒自动隐藏 + 复制清空入口 + 截屏提示；锁层进栈顶且 `dismissible:false`；`visibilitychange` 立即刷新；`88vh`→`88dvh` | 手机上「看密码」有停留上限，锁屏不再被面板盖住 |
| P1（壳与滚动） | `.wbv` 收成非滚动容器；列表体/详情体各自成为唯一滚动叶子；`withProps` 透传 `display`；`narrowOf` | 窄档不再出现双层滚动与「底部按钮要滚到底才看见」 |
| P2（两栏 → 屏 + 栈） | sets / groups 抽 `renderDetail()`；窄档 push `full`；列表行改 `card-list` 与 `actionsOf` | 390 上点开一条能看全详情，返回回到原处 |
| P3（表格 → 卡片 + 页头收口） | secrets 卡片行与字段取舍；`PageHead` 动作收「更多」；搜索/筛选全宽与 chips 横滑 | 凭据页在 390 上无需横滑，五件事都还在 |
| P4（弹层与键盘） | 所有弹层迁移到面板栈；`ask-passphrase` 的 `--wb-vh` 与安全区；站点插槽命中区 | 键盘弹出时能完成解锁与保存；确认框不再被面板压住 |
| P5（状态与设置页） | `status` 的 stats 2×2、长文折叠；`config` 单列与口令框排布；锁卡宽度放开 | 状态页在 390 上不出现「三块并排挤成一条」 |

---

## 11. 明确不做

- 不做第二套路由：详情是面板栈里的一层，不是 `history` 条目；返回手势只在栈内生效。
- 不做滑动删除、长按快捷看密码、双击复制等「省一次点击」的手势：保密场景里误触代价最高。
- 不新增共享件，也不把 `PageHead` / `reveal` / `ask-passphrase` 提到 `packages/addons/lib/`。
- 不为窄档写第二份渲染树（`renderCompact`）：结构差异交给 CSS 与 `card-list`，逻辑只写一份。
- 不做「窄档隐藏指纹 / 隐藏条数」这类以信息量换空间的做法：条数与指纹本身就是安全线索。
- 不新增 `@media (max-width)`；所有收口走 `[data-wb-lt*]` / `[data-wb-pointer]` 与 `--wb-*` token。
- 不承诺防截屏、不承诺后台自动清空剪贴板（Web 无此保证）。

---

## 12. 需要你定的选择

| # | 选择 | 我的建议 |
| --- | --- | --- |
| 1 | 详情用什么形态：`full` 面板 vs `right` 抽屉 vs CSS 双屏 | **`full`**：390 上 `right` 只剩约 359px 且露缝；CSS 双屏拿不到焦点陷阱与返回手势 |
| 2 | 看明文面板：`bottom` 92% vs `dialog` vs `full` | **`bottom` 92%**：长明文要多行，下拉即关比点小 × 快 |
| 3 | 明文停留上限取多少秒 | **30 秒**，到点自动关并提示；可在设置里给 15/30/60 三档（默认 30） |
| 4 | 是否把「二次确认 / 系统认证」加回来看明文 | **暂不加**：0.7.0 已刻意移除单因子之外的第二因子；先补自动隐藏与锁层，二次确认另行评估（见 §0.2） |
| 5 | 五个视图是否全走 L1，`status` 是否破例走 `display` 变体 | **全走 L1**，`status` 不破例（见 §6.1） |
| 6 | 列表行内四个动作是否收进「更多」 | **不收**：四个动作都是高频且语义不同；只用图标 + 40px 命中区，删除保留确认 |
| 7 | 组详情「关联对象」用全屏面板还是折叠在段内 | **全屏面板**：三列表格在 390 必然溢出，折叠在段内会让组长到需要二次滚动 |
| 8 | 站点插槽在窄档是否需要在 sites 的「更多」里 | **跟随 sites 的决定**，vault 不新增入口、不改 sites（属主侧不解析来源） |

## 落地状态（2026-12，vault 0.9.4）

- **P0 安全前置：已完成**。`ui/reveal.cjs` 重写为 30 秒自动隐藏 + 可见倒计时 +
  「继续显示」续期；复制后提供清空剪贴板；`visibilitychange` 隐藏后立即收回；
  明文只进共享面板栈，关闭时清空并归还焦点。锁定态压 `kind:"full"`、
  `dismissible:false` 的锁层，Esc/遮罩/右滑都关不掉。`.wbv-modal` 的 z-index 从 50
  提到 960，高于面板层 900。
- **顶栏与筛选（0.9.1 补）**：窄档页头收回一行——标题在左，右侧只有「搜索与筛选」入口与
  「新增凭据」主操作；搜索框与类型多选不再占主平面一行，改走共享面板栈的底部抽屉，
  刷新/清空搜索/应用收在抽屉 footer。宽档仍保留工具栏与表格。
- **P1–P3：已完成**。`.wbv` 不再自滚动，`.wbv-body` 是唯一滚动叶子；secrets/sets/groups
  三个列表窄档改整行卡片，点整块进 full 详情抽屉，动作收 footer，锁定时自动收掉抽屉。
- **形态判定（0.9.2 补）**：`client.src.cjs` 为 status/secrets/sets/groups 四个视图各声明
  `{ id: "compact", when: { maxWidth: 899 }, component: <同一入口组件> }`；`ui/page.cjs` 里
  自造的 `NARROW_MAX` 与 `narrowOf`（宽度缺失时按窄档）删除，改导出
  `isCompactVariant(variant)`——缺事实按宽档。`ui/styles.cjs` 里
  `[data-wb-lt900] .wbv-split{grid-template-columns:minmax(0,1fr)}` 这条把两栏压成一栏的
  规则删除，列表改按 DOM 位置（`.wbv-body>.wbv-list`）布局，不再用宽度阈值选结构。
- **P4 部分完成**：层级、`dvh` 高度、面板 dialog 已改；`staged-dialog` 的表单弹窗仍在
  overlay 层（属共享件，插件内改会变成第二份实现），软键盘遮挡底栏未做真机验证。
- **P5 部分完成**：状态页长文已折进 `Disclosure`；设置页只靠全局单列规则，没有独立窄档线框。
- **0.9.4 修窄档裁决**：0.9.3 的变体按 `narrow → compact → mid` 写，而宿主
  `packages/addons/lib/display-variants.cjs` 的 `resolveVariant` 对同分变体是「后写者胜」，
  三档共用 `maxWidth` 一个谓词，最宽的 `mid` 反而最后命中——390px 真机渲染的是 `SecretsMidView`。
  改成 `mid(899) → compact(759) → narrow(519)` 后，真宿主 390 为 `secrets.narrow`、
  700 为 `secrets.compact`、850 为 `secrets.mid`、900 为 `secrets.default`。
  这条口径对所有插件都成立：**同一组谓词键下，最窄的一档必须写在最后**，
  `pnpm audit:variants` 的 `VARIANT_ORDER_INVERTED` 会拦住反序写法。
- **拆壳（0.9.3 补，取代上一条的形态判定）**：0.9.2 那版四个视图仍各是一个壳、靠
  `isCompactVariant(variant)` 在内部改结构，`[data-wb-lt900/600]` 里还有改页头主轴、藏说明行、
  改表单与统计列数的规则。本轮改成一段一壳：`status` 只声明 `narrow`（≤519），
  `secrets`/`sets`/`groups` 各声明 `mid`(≤899)/`compact`(≤759)/`narrow`(≤519)，宽档走
  `view.component`，13 个壳组件互不相同。每页结构变成「宽档壳 + `state.cjs`（壳之上：请求、
  选中、搜索、抽屉栈、锁定快照、滚动位置）+ `parts.cjs`（档位无关的行卡/空态/工具条/表单/
  对话框外壳）+ 各档薄壳」，状态按宿主 `api` 分桶存在模块级（`client/ui/store.cjs`），
  换档只换渲染树，不重发请求，也不把已解锁页面闪回锁卡（守卫首帧沿用上一壳的状态快照）。
  **安全边界零回退**：`ui/reveal.cjs` 与 `ui/lock.cjs` 的 diff 为空——30 秒自动隐藏 +
  倒计时 + 「继续显示」、复制后清空剪贴板、`visibilitychange` 立即收回、关闭归还焦点、
  锁层压栈且不可关闭全部原样；`.wbv-modal` 的 `z-index:960` 未动；`sets` 的会话超时就地提示
  与「一次解锁重试」语义按基线保留（只有 `secrets` 用面板模式）。`[data-wb-lt*]` 只剩对齐、
  间距、省略号、表格内边距这类像素细节。
