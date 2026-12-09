# 凭据保险箱 · 窄屏设计稿 v2

> 模块：`packages/addons/vault`（`wb-addon-vault`）。判据来自
> [70-窄屏设计语言v2](../70-窄屏设计语言v2.md)、[61-多端布局与交互适配方案](../61-多端布局与交互适配方案.md)，
> 红线见 [UI/08-窄屏与移动端](../../AGENTS规范/UI/08-窄屏与移动端.md) 与
> [UI/11-窄屏容器与控件选型](../../AGENTS规范/UI/11-窄屏容器与控件选型.md)。

## 0. 结论先行

1. **锁定态是本模块的独立形态，不是列表页上的一条横幅。** 未解锁时主平面换成
   `views/lock-screen.cjs`：居中锁形 + 主口令字段 + 常驻的安全说明，解锁成功后回到
   上一次所在的屏（列表 / 详情 / 表单）与滚动位置。旧版把锁层塞进列表壳（`renderGateBase`）
   的结果是：手机上一屏里既有读不到的列表骨架、又有口令框，用户不知道先做什么。
2. **首屏只做一件事：把一条凭据取走。** 列表卡片 = 名称 + 用户名 + 类型徽标，
   行内直接给「复制用户名」与「显示」，长按 500ms 就地出 `quick-menu`（显示 / 隐藏 /
   复制密码 / 复制用户名 / 编辑）。明文永远不在列表里出现，复制密码走
   `vault.secretReveal` → 剪贴板 → 30 秒后自动清空，与弹层显明文共用同一条安全通道。
3. **收屏护栏**：窄档不渲染表格、不常驻工具条、不做 Swipe Actions；
   新增/编辑全屏分步（类型 → 字段 → 归属分组），保存条固定在底部（`sticky-bar`，键盘弹起不遮）；
   凭据集按挂靠组做可折叠分区（带计数），集合编辑走全屏 push。

三条结论都对应一个具体的旧问题：锁层与列表同屏、行内四个图标按钮挤在 390px 里、
表单在窄屏被 `FormDialog` 的两步弹窗与 60% 高度的底部面板夹住。

## 1. 首屏必达

| 项 | 内容 |
| --- | --- |
| 最高频的事 | 取一条口令（复制）或看一眼用户名 |
| 首屏控件 | 主平面列表的第 1–3 张卡片；卡片右侧「复制用户名 / 显示」两个 40px 命中区按钮 |
| 完成判据 | DOM 可观察：`navigator.clipboard` 写入后列表顶部出现 `wbv-notice ok`「已复制用户名」；点「显示」后压出 `vault-reveal` 面板且正文含 30 秒倒计时 |
| 不放进首屏 | ① 新建表单（进全屏分步页）② 类型筛选器（进 bottom 抽屉）③ 集合/组管理（另两个视图） |

## 2. 主平面

窄档（≤519）主平面是**单列卡片列表**，一次只做一件事：取走一条凭据。

- 卡片字段：D1 名称（14px 600）、D2 用户名（有则显示，无则显示「无用户名」灰字）、
  D3 类型徽标（`wbv-pill k-<kind>`，最多两个 + 「+N」）。
- 卡片动作：`复制用户名`（copy）、`显示 / 隐藏`（reveal.show / reveal.close），
  其余动作（编辑、所属凭据集、删除）在详情屏与长按菜单里，不占卡片。
- 顶部一行：`凭据` + 计数（如 `12 条`）+ `新增`（主操作）+ `搜索与筛选`（图标按钮，
  开 bottom 抽屉）。刷新不在页头（下拉由列表滚动区自己处理，空态给一个显式入口）。
- 为什么不是桌面版的压缩：桌面表格是「扫列 + 点操作列」，手机没有列概念；
  桌面详情是右栏常驻，手机一屏只能放一页，所以详情是屏间 push。

大屏手机档（520–759）主平面是**两栏**：左栏列表（44%，卡片精简版）+ 右栏详情
（选中即显示，不 push）。平板档（760–899）是**三栏**：左栏凭据集侧栏（240px，点一条
即按集合过滤列表）+ 中栏列表 + 右栏详情。

## 3. 面板（二级信息）

| 内容 | 容器 | 触发点 | 初始高度 / hideBase | 关闭后落回 | 为什么不是另一种 |
| --- | --- | --- | --- | --- | --- |
| 搜索 + 类型筛选 | `bottom` | 页头「搜索与筛选」 | 56%，不 hideBase | 列表（保留筛选结果） | 常驻工具条在 390px 占掉一整行且键盘弹起后遮列表 |
| 明文查看 + 复制 | `bottom` | 卡片「显示」/ 长按「显示明文」 | 92%（`vault-reveal` 面板固定高度） | 原来的列表或详情屏 | full 会把明文铺满整屏，肩窥暴露面最大；dialog 放不下字数统计与复制按钮 |
| 解锁（解锁流程中） | `dialog` | 保存/复制密码时发现已锁定 | 居中 | 原屏，成功后自动重试一次 | 此时用户已有明确任务，整屏换形态会丢上下文 |
| 生成密码 | `bottom` | 表单「生成密码」 | 56%，可拖到 92% | 表单屏，`使用这个密码` 回填 | 生成参数（长度 / 字符集 / 强度）是一组控件，塞进行内会挤压字段 |
| 删除确认 | `dialog` | 详情屏 / 长按菜单 | 居中 | 原屏 | 破坏性操作必须停下来确认，不能就地 |
| 所属凭据集（只读） | `dialog` | 详情屏 | 居中 | 详情屏 | 只是说明归属，不产生编辑 |

面板与屏幕不嵌套：详情、表单是**屏幕**（`activeRow` / `form` 非空时整屏切换），
面板只压在屏幕之上，满足「不要在抽屉里再开抽屉」。

## 4. 就地展开

| 内容 | 就地形态 | 占几行 | 收起方式 | 失败回滚 |
| --- | --- | --- | --- | --- |
| 凭据集按挂靠组分区（凭据集页窄档） | `disclosure` 分区头「组名 · N 个凭据集」，展开后列出该组的集合行 | 头 1 行 + 每条集合 1 行 | 再点分区头；新开一个分区不自动收起其它分区 | 组数据来自 `vault.setList` 的 `groupIds`，纯客户端，无写入可回滚 |
| 凭据集组（凭据集组页大屏手机档） | 卡片就地展开组内集合 chip 列表 | 头 1 行 + chips 1–2 行 | 再点卡片 | 同上 |
| 主口令指纹说明（状态页） | `disclosure`（`createDisclosure`） | 头 1 行 | 再点 | 纯只读 |

就地展开只做「只读的聚合视图」，不承载写入，所以不需要返回栈。

## 5. 屏间 push

屏间 push 在窄档由**状态驱动的整屏切换**实现（不是面板栈）：`activeRow` 非空 → 详情屏；
`form` 非空 → 表单屏；两者都空 → 列表屏。这样返回时状态天然保留（列表滚动、
筛选关键词、已选类型都存在 `ui/store.cjs` 的槽里，槽按 `api` 分桶）。

- 列表 → 详情：点卡片（`selectRow`）；返回：详情屏左上角返回按钮、Esc、左缘右滑。
- 列表 / 详情 → 表单：`新增` / 编辑；保存成功回到列表（重新 `load`），取消回上一层。
- 凭据集：列表 → 详情屏（`snap.active`）→ 编辑屏（`snap.draft`）；凭据集组同构。
- push 与面板栈的边界：**需要对比列表上下文的**才 push（详情、表单）；
  **单次短暂交互**（筛选、明文、确认）走面板。

## 6. 三档差异与变体清单

| 视图 | 变体 id | 谓词 | 壳组件 | 真差异 |
| --- | --- | --- | --- | --- |
| status | `wide` | `minWidth: 520` | `views/status.cjs` | 单列表单页，指标一行四列、指纹说明铺开 |
| status | `narrow` | `maxWidth: 519` | `views/status/narrow.cjs` | 锁定 = 独立整屏锁形页；已解锁 = 指标 2×2 + 指纹折叠 + 立即锁定 |
| secrets | `wide` | `minWidth: 900` | `views/secrets.cjs` | 工具条常驻 + 五列表格 + 详情 push |
| secrets | `mid` | `maxWidth: 899` | `views/secrets/mid.cjs` | 三栏：集合侧栏 240 + 列表 + 详情（就地选中，不 push） |
| secrets | `compact` | `maxWidth: 759` | `views/secrets/compact.cjs` | 两栏：列表 44% + 详情（就地选中） |
| secrets | `narrow` | `maxWidth: 519` | `views/secrets/narrow.cjs` | 单列卡片 + 长按 quick-menu；详情与表单整屏 push |
| sets | `wide` | `minWidth: 900` | `views/sets.cjs` | 两栏 + 工具条常驻 |
| sets | `mid` | `maxWidth: 899` | `views/sets/mid.cjs` | 三栏：组侧栏 + 集合列表 + 详情 |
| sets | `compact` | `maxWidth: 759` | `views/sets/compact.cjs` | 两栏：列表 + 详情（就地选中） |
| sets | `narrow` | `maxWidth: 519` | `views/sets/narrow.cjs` | 单列 + 按挂靠组可折叠分区（带计数）；详情与表单整屏 push |
| groups | `wide` | `minWidth: 900` | `views/groups.cjs` | 两栏 + 计数页头 |
| groups | `mid` | `maxWidth: 899` | `views/groups/mid.cjs` | 两栏：列表 + 右栏详情（选中即显示） |
| groups | `compact` | `maxWidth: 759` | `views/groups/compact.cjs` | 单列卡片 + 就地展开该组的集合 chips |
| groups | `narrow` | `maxWidth: 519` | `views/groups/narrow.cjs` | 单列卡片，点进整屏详情屏；表单整屏 |

- 判定顺序：同一谓词组（`maxWidth`）里按 `899 → 759 → 519` 递减书写，**最窄档写最后**
  （宿主 `display-variants.cjs` 同分后写者胜）。
- 合并判断：status 在 520 以上没有第三个真差异（单列表单页），所以只有两档；
  其余三视图四档都落在结构 / 控件 / 屏数上，不靠行高字号区分。
- 宽档显式声明（`minWidth`）而不是靠 `view.component` 兜底：`status` 旧版只有 `narrow` 一档，
  520–899 与 ≥900 共用默认组件，等于「缺档」；这次把四档全部写成显式变体，
  每个变体 `component` 互不相同。

## 7. 六态与内容边界

| 态 | 最小形态 | 标题 + 说明 + 一个动作 |
| --- | --- | --- |
| 锁定 | `lock-screen`：锁形 + 主口令 + 生物验证入口（宿主提供能力时才可点） | 「保险箱已锁定」+「主口令只在本机校验，输入后 30 分钟内自动锁定」+「解锁」 |
| 空（无凭据） | 列表区空态 | 「还没有凭据」+「保存第一条口令后，这里会按类型分组显示」+「新增凭据」 |
| 空（筛选后） | 列表区空态 | 「没有匹配的凭据」+「换一个关键词或清除类型筛选」+「清除筛选」 |
| 骨架 | 列表区 3 条骨架 | 不写文案（`skeleton`），页头保留计数位 |
| 错误 | `wbv-notice error` 一条 + 列表保留 | 「读取失败」+ 接口原因 +「重试」 |
| 离线 | 复用错误态，文案换成「网络不可用，保险箱内容不会离线缓存」 | 不提供离线读写入口 |
| 长文 | 备注在详情屏按段落折行（`overflow-wrap:anywhere`），列表只留 1 行 | 详情屏「备注」段标题 + 正文 |
| 超长列表 | 列表滚动区自己滚（`.wbv-list-body`），分页 10 条/页 | 底部「还有 N 条」 |
| 生物验证不可用 | 锁定屏只显示主口令，生物入口整行隐藏（不显示禁用按钮） | 说明并入主口令 hint |

## 8. 状态分层（壳之上）

```
client/views/secrets/state.cjs   ← 请求、选中（activeRow）、草稿、锁定结算、面板栈
client/views/sets/state.cjs      ← 列表、选中（active）、草稿、详情
client/views/groups/state.cjs    ← 列表、选中、草稿、关联对象
client/views/status/state.cjs    ← 状态查询（staleTime 5s）、解锁/初始化表单
        ↑ 全部按 props.api 分桶（client/ui/store.cjs 的 slot/get）
client/views/lock-screen.cjs     ← 只读 guard + 调 vault.unlock，本身不存状态
client/views/status/{,narrow}.cjs, secrets/{,mid,compact,narrow}.cjs, ...  ← 壳
```

关键签名（本次新增）：`State.useModel(props, tier)` 增加 `selectRow(row)`、`activeRow`、
`openFormPanel()`、`formScreen()`；`ui/screens.cjs` 的 `screenOf(snap)` 纯函数给出
`"detail" | "form" | "list"`，壳只渲染 `screenOf` 的结果，不自己判断宽度。

换壳不重发请求：`ledger.seq` 与 `ledger.settled` 记在 `api` 桶里，第二个壳挂载时
`settled === true` 直接复用；滚动位置由 `store.scrollProps(React, ledger)` 记录并在换壳后回位。

## 9. 视觉与样式

- 只用主题 token（`--wb-card` / `--wb-line` / `--wb-border` / `--wb-surface` /
  `--wb-accent` / `--wb-muted` / `--wb-ok` / `--wb-warn` / `--wb-danger`）。
- 新增结构类：`.wbv-panes`（两栏）、`.wbv-panes-3`（三栏）、`.wbv-rail`（侧栏）、
  `.wbv-lock-screen`、`.wbv-capture-note`（防截屏提示条）、`.wbv-pass`（遮蔽态密码行）、
  `.wbv-steps` / `.wbv-step-foot`（分步表单）、`.wbv-sec`（可折叠分区）、
  `.wbv-card-act`（卡片行内动作）。
- 像素细节只写 `[data-wb-lt*]` / `@container` / `[data-wb-pointer='coarse']`；
  布局切换只靠变体，媒体查询里不改 `display` / `grid-template-columns` / `flex-direction`。
- 命中区：所有可点控件 ≥40px（触屏 36px 兜底 + 2px 间隔），拇指区（底部 96px）只放
  主操作与保存条。

## 10. 验收

1. `pnpm audit:variants`：vault 不新增待整改；变体顺序不报 `VARIANT_ORDER_INVERTED`。
2. `pnpm audit:narrow`：PASS（无超出窄屏预算的固定宽度）。
3. `pnpm audit:docs`：本文与 README 状态表一致。
4. `pnpm test --filter=vault`：`tiers.test.mjs` 断言锁定态独立渲染、点按显密码、
   生成密码 sheet、换档只发一次请求（桩计数）。
5. 截图：`node scripts/addon-page-preview.mjs vault --view <v> --w=...&h=...&theme=...`，
   覆盖 320×568 / 390×844 / 500×1200 / 834×1112，浅深各一套，四个视图全部出图，
   存 `docs/验收截图/narrow/vault/`。
6. 真宿主窄档取证：390px 下锁定态为 `wbv-lock-screen`、`data-wb-variant` 落到 `.narrow`。
