# 邮件插件 CHANGELOG

> 包名：`dsh-workbench-mail`；当前版本：0.18.0（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里；此后发版只追加本文件，不再往源码写版本史。

## 0.18.0 — 2026-12-16

- 备份格式 3 → 4，导入改走共享骨架（旧路径只接受对象，宿主传 JSON 字符串时其实一行没导进来）；附件仍按需从 IMAP 取，不进备份。
- 客户端共享层升到 v6：轻提示收口到 `packages/addons/lib/toast.cjs`（`showToast`/`useToast`/`Toast`，默认 3 秒、四种语气），按钮收口到 `packages/addons/lib/button.cjs#createButton`（`icon`/`iconOnly`/`size`/`aria-label`），本插件删掉自建的提示组件与图标按钮类名（统一成 `<前缀>-icon-only`）。

## 0.17.3 — 2026-12-15

- 密度断点改走共享阶梯 `packages/addons/lib/density-layout.cjs`：视图壳里的 `when: { maxWidth: 759 }` 之类手写数字换成 `L.when("compact")`，客户端源码里不再有断点字面量。此前 107 处字面量里同一个档位名在不同插件落在不同宽度上，写错既不报错也看不出来（那一档永不出现，或 390px 走了桌面版式）。

## 0.17.2 — 2026-12-15

- 配置层改走共享适配器 `packages/addons/lib/backend/config-adapter.js`（本文件 380 → 244 行）：配置项声明、宿主绑定、值缓存、类型强制与告警都交给 `createConfigAdapter`，13 个域的 `coerceValue` 边界处理不再是各写一份。
- 保留邮件独有的读取口径：`readMode: "loose"`（未知键不告警）、`requireApi`（缺句柄即报错）、`schemes: null`（不出方案表），多选仍渲染成宿主认得的 `select` + `valueLabels`，`onConfigChange` 与 `unbindHostConfig` 导出不变。

## 0.17.1 — 2026-12-15

- 数据层时钟改走共享内核 `db-core.js`（同一毫秒内两次写入不再撞 `updated_at`）；`accountRow` / `messageRow` 改为按列声明生成，布尔与字段改名用参数表达。

## 0.17.0 — 2026-12-15

- 账户表单改为渲染保险箱贡献的 `secret.picker` 插槽，删除邮件内自带的保险箱门禁、集合与凭据选择器；安装级仍强依赖保险箱。
- `mail.messageList` 从游标分页改为 `pageNumber` / `pageSize`，返回 `items` / `total` / `hasMore`；消息页、全选跨页拉取与测试同步改页码。
- 账户列表回填保险箱集合名，账户卡片不再由前端直接查询保险箱。

## 0.16.11 — 2026-12-13

定时自动同步改由宿主自动化规则驱动，本域不再自建 5 秒 tick。

- 删除 `SCHED_TICK_MS` / `START_DELAY_MS` 与 `setInterval`、启动延迟定时器；`start()` 只负责按配置铺开 IDLE 长连接（IDLE 是持续会话，不属于周期任务）。
- 新增内部 action `mail.autosyncRun`（仅 `plugin` 来源）：看一遍各账户到期时间，把到期的收件箱同步一轮；`autosync.intervalSec` 仍是抓取间隔，规则频率只是检查粒度。
- `mail.automationRules` 增加 `autosyncDue` 规则（每 30 秒调 `mail.autosyncRun`），且随 `autosync.enabled` 出现或消失——关掉自动同步后自动化页不会留一条永远跳过的规则。
- 启动时仍立即跑一轮，避免界面上「上次同步」空着；保险箱锁闸门位置不变（每一轮同步前问 `vault.status`）。
- 新增测试 `scripts/test/mail/test-mail-automation-rules.mjs`。

## 0.16.10 — 2026-12-13

规则声明改成清单指针，跟上宿主 0.40.0 的拉取契约（破坏性，`minShell` 提到 0.40.0）。

- `DomainDef.automations` 从静态数组改为 `{ manifestAction: "mail.automationRules" }`。
- 新增 action `mail.automationRules`：返回 `{ rules: [daily-unread-digest] }`，只允许 `plugin` 来源调用，
  并加入免解锁白名单——保险箱锁着时调度对账照样能读到规则。
- 规则内容不变（每天 09:00 → `mail.messageList`，可改参数），用户已有的启停与参数覆盖不受影响。

## 0.16.9 — 2026-12-13

配置声明改成 `group.children` 树：分组把子分组与配置项按顺序写在 `children` 里，声明本身就能看出层级与相对顺序；`parent` / `group` / `order` 不再手写，由宿主注册时一次深度优先展开推导。`CONFIG_GROUPS` / `CONFIG_ITEMS` 改为这棵树的扁平投影。

## 0.16.8 — 2026-12-13

配置页的配置项说明改成可展开的「说明」入口，逐条重写说明正文。

- 说明不再由表单拼接「取值范围 / 可选值」，改由声明里的 `hintZh` / `hintEn` 全文呈现，
  多行显示；数字项把真实范围写进正文。
- 逐条写清这项影响什么、改动后会发生什么，空话套话一律不写。
- 条目 key / 类型 / 默认值 / 范围 / 选项 / 条件未改，只改说明文字。

## 0.16.7 — 2026-12-13

配置分组按用途再拆细：顶层仍是 3 个，每个分组的直属项不超过 3 条，分组 id 与标题只影响展示。

- 「显示」按对象拆成四组：「正文显示」（`display`，底色 / 正文格式 / 邮件主题字色）、
  「远程图片」（`images`）、「阅读行为」（`read`）、「列表分页」（`list`），四组都挂在顶层容器
  「阅读与显示」（`reading`）之下；「远程图片」原本挂在「显示」里，与正文格式不是一类东西。
- 「自动同步」原来一组装 5 条，换成顶层容器 `sync` 下挂三组：自动收取时机（`sync.trigger`，
  总开关 + 解锁时收取）、同步节奏（`sync.schedule`，模式 + 间隔）、新邮件通知（`sync.notify`）。
- 「诊断」仍是顶层，只装网络请求抓取一项。
- 配置项 key、类型、默认值、取值范围与条件全部未动，用户已保存的覆盖值不受影响；英文标题统一 Title Case。

## 0.16.6 — 2026-12-12

配置声明统一成一张 `CONFIG_NODES`：组与配置项按渲染顺序混排，每个组后面紧跟它的直属项。

- 原来的 `GROUPS` / `ITEMS` 两张表并为 `CONFIG_NODES`，`CONFIG_GROUPS` / `CONFIG_ITEMS` 由它派生，
  内容与改前逐字段一致（分组 id、`parent`、配置项 id / 默认值 / 类型 / 条件 / 文案全部未动）。
- `configDecl()` 改为返回 `{ nodes }`：组节点是 `{ kind: "group", key, title, parent }`，
  配置项节点是 `{ kind: "item", ...原声明字段 }`；`order` 交给宿主按数组下标填，插件不再自己写。
- 配置页据此把组画成卡片、项画成行，按声明顺序交错铺开；本插件不涉及客户端代码。

## 0.16.5 — 2026-12-12

配置分组改为多级：宿主配置中心的层级导航按 `parent` 组织分组，本插件只改声明，不碰客户端。

- 顶层收敛为 3 个：新增纯容器组「阅读与显示」（`reading`），下挂「显示」（`display`）与「阅读」（`read`）、「列表」（`list`）；「图片」（`images`）挂在「显示」之下；「自动同步」（`autosync`）、「诊断」（`debug`）仍是顶层。
- `configDecl()` 的 groups 映射补上 `parent: group.parent`，其余映射字段不变；新增父分组的 key 形如顶层 `reading`，现有 6 个分组 id 全部保留、无重命名。
- 配置项按新层级归位，但 id、默认值、类型、条件、生效时机与中英文文案一律未动，`images.remote` 仍在「图片」组里，只是该组现在位于「显示」支下。

## 0.16.4 — 2026-12-12

配置新增「背景透明」（`ui.pageTransparent`，默认关）：打开后本页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色。
宿主进本插件页时读这一项，离开即还原，插件端没有渲染代码。

- 邮件插件：`packages/addons/mail/lib/infra/config.js` 的 ITEMS 顶部新增该布尔项，默认 `false`。


## 0.16.3 — 2026-12-11

邮件域按「能不能重建」重新定表性质：只备份与同步账户，文件夹/信头/附件降为临时表。

- 根因：`mail_account`/`mail_mailbox`/`mail_message`/`mail_attachment` 四张表都声明成 `persistence: "persistent"`，于是数据页把它们列成持久表、备份包每次都把整份本地信头（以及文件夹树）打包带走，而文件里真正无法重建的只有账户——地址、端口、`account_set_id` 与保险箱 `secret_id` 是手填事实，文件夹、信头、附件行全都能从 IMAP 重新同步出来。同时 `sync: { tables: [] }` 把整个域（包括账户）关在云同步之外，换机只能靠备份包搬账户。
- 修法：`mail_mailbox`/`mail_message`/`mail_attachment` 改 `persistence: "ephemeral"`，`mail_account` 保持 `persistent`；`sync` 改成显式清单 `{ tables: [{ name: "mail_account" }] }`（空数组会被宿主当成「没声明」而回退成全部业务表）；`exportData()` 只导出 `accounts`，`schemaVersion` 升到 3。
- 缓存表仍保留 `backupKey`（`messages`/`mailboxes`）：宿主 `backup.ts` 用「非持久表且 `backupKey` 非空」计算导入时的 `dropKeys`，旧备份包里的这两段靠它被精确剔除；删掉 key 反而会让旧段名没人认领。
- 破坏性变更：备份包不再包含邮件正文、文件夹与附件缓存。升级后恢复旧备份只会恢复账户，本地邮件需要重新同步——这是想要的行为，缓存本来就可以重建。
- 回归：`scripts/test/mail/test-mail-table-decl.mjs`（`pnpm test:mail-table-decl`）断言三张缓存表的 `persistence`/`backupKey`、同步清单只有账户、进备份的表只有账户。

## 0.16.2 — 2026-12-10

修窄档「界面报错」红条：真宿主上刷新收件箱直接抛 `TypeError: st.listQ.refresh is not a function`。

- 根因：`client/views/shell/state.cjs` 的 `refreshList()` / `refreshBoxes()` 把共享查询层句柄当成 `C.useLoad` 句柄用。`packages/addons/lib/client/query.cjs` 的 `useQuery` 只返回 `{ key, status, loading, fetching, data, error, updatedAt, refetch, invalidate }`，没有 `refresh`。
- 这两处的语义是「写完数据已过期、现在就要新值」，`invalidate` 只标脏、要等下一轮事件才取数，替代不了即时刷新，所以改用 `refetch()`；`session.cjs` 里教错契约的注释同步改成 refetch。
- 三处测试桩原先伪造了 `refresh()`，会把这类回归糊过去，现改为真实句柄形状（`test/narrow-shell.test.mjs`、`scripts/test/mail/test-mail-compact.mjs`、`scripts/test/mail/test-mail-layout.mjs`）。新增 `test/shell-state-refresh.test.mjs`：断言只调 `refetch`、`st.notice` 保持 null、服务端请求数 1→2；改回 `.refresh()` 会立刻复现原报错。

## 0.16.1 — 2026-12-10

随宿主 0.35.23 全量发版统一升一个补丁版本，无功能变更。

## 0.16.0 — 2026-12-09

- 按 `docs/specs/narrow/mail.md` 重做窄屏三档：≤519 单列单页 push，520–759 列表与详情两列，
  760–899 侧栏 + 列表 + 详情三列；三档各自独立壳，结构差异不再靠 CSS 行版式。
- 会话行改为「首字头像 + 两行主题 + 未读点 + 星标」，长按出共享 quick-menu（已读/星标/归档），
  不做 Swipe Actions；详情顶栏只留返回、发件人、星标与「⋯」，底栏固定回复/转发。
- 多选顶栏换成 全选 / 归档 / 删除；批量新增归档分支（目标取账户里识别出的 Archive 文件夹）。
- `accounts` 视图补窄档：紧凑账户卡、默认账户标记、IMAP/SMTP 参数收进共享 disclosure。
- 写信三档改为整屏壳 + 屏底发送条，收件人改 chips（可展开账户地址搜索），附件收进折叠区。
- 新增 `mail.messageStar`（IMAP `\Flagged`，uiOnly）与 `mail.star` 写链路；`imapStar` 校验
  远端回读结果，客户端 `state.star/archive/markRead/archiveBox` 复用同一条串行写链路。
- 测试：`packages/addons/mail/test/narrow-shell.test.mjs` 改为真渲染断言（会话进详情、返回、
  多选顶栏、写信底条、账户窄档、换壳不重发 messageGet），并同步 `scripts/test-mail-compact.mjs`
  的会话行断言。

## 0.15.0 — 2026-12-08

- 按「一个尺寸段一个独立壳」重拆分形态：`messages` 与 `compose` 在 `views[].display` 声明三档
  变体（`mid` `maxWidth: 899`、`compact` `maxWidth: 759`、`narrow` `maxWidth: 519`，宽档不声明、
  回落主 `component`），每条变体指向各自独立的壳文件；同分取后写，所以声明顺序从宽到窄，
  阈值全仓只出现在这一处。
- 新增 `client/views/shell/`：`state.cjs` 是跨壳共享的会话状态（筛选、选中、搜索词、滚动位置、
  抽屉栈、草稿偏移、竞态代号），按 `api` 弱引用在模块级保存；`session.cjs` 是唯一的数据入口
  （查询、批量接线、跨壳恢复）；`parts.cjs` 是与档位无关的共用部件（行、工具条、屏壳、阅读面板），
  四个壳只决定「放哪些部件、用哪套类名」，不复制部件实现。
- 四个独立壳：`views/messages.cjs`（宽档）、`views/shell/mid.cjs`（左栏 + 主列，选中后详情顶替
  主列）、`views/shell/compact.cjs`（屏 + 抽屉，行带摘要）、`views/shell/narrow.cjs`（屏 + 抽屉，
  一行一封的瘦行）；`views/compose.cjs` 与 `views/shell/compose-{mid,compact,narrow}.cjs` 同构。
  壳内不再出现 `if (宽度)`、`DV.isCompact`、`ResizeObserver`/`getBoundingClientRect` 或新增
  `@media (max-width)`。
- 结构差异全部搬进壳自己的类名：三栏归 `.wbml-shell-wide .wbml-layout.has-detail`、左栏+
  主列归 `.wbml-shell-mid .wbml-layout-mid`、宽行归 `.wbml-rows-wide .wbml-list-row`、瘦行归
  `.wbml-row-slim`、屏式阅读归 `.wbml-shell-compact/.wbml-shell-narrow`。`[data-wb-lt*]` 与
  `@container` 只剩像素差异（内边距、字号、行高、圆角、图标尺寸、间距），`ui/reader-styles.cjs`
  里那段多了一个右括号的非法规则也一并删除。
- `ui/reply-tools.cjs` 不再按 `variant` 猜形态：调用方给了面板栈就推整屏写信面板，没给就退回
  内联编辑器——形态由壳决定，工具只管一件事。
- 测试：`test/narrow-shell.test.mjs` 改成断言四档组件互不相同、设备矩阵裁决与各档真渲染；
  `scripts/test-mail-compact.mjs` 直接挂载三个壳；`scripts/test-mail-layout.mjs` 去掉对
  `[data-wb-lt1180]` 改列数的期待，改成「尺寸阶梯里只剩像素」的正反断言。

## 0.14.1 — 2026-12-08

- 窄档判定改由宿主的形态变体裁决：`messages` 与 `compose` 在 `views[].display` 声明
  `compact` 变体（`maxWidth: 899`，与样式侧 `[data-wb-lt900]` 同档），变体与主 `component`
  指向同一个入口组件；宽度阈值只出现在声明里一次，不再散在组件与样式表里。
- `views/messages.cjs` 与 `ui/reply-tools.cjs` 改读宿主透传的 `props.variant === "compact"`，
  删掉 `DV.isCompact(display)` 与 `Messages.isCompactMode` 导出；缺 `variant` 时按宽档渲染，
  不会默认猜窄档。
- 删除 `ui/styles.cjs` 里把三栏压成一栏的 `[data-wb-lt900]` 规则（`flex-direction:column`、
  隐藏左栏/列表、`max-height` 折行）：窄档根本不渲染 `.wbml-layout` 宽档树，其余
  `[data-wb-lt*]` / `@container` 只保留行高、列宽、时间宽度与点击区这类像素细节。
- 视觉与交互不变：窄档仍是「顶栏一行 + 两层抽屉」、单行列表行，宽档仍是三栏；跨档重挂
  由入口顶部的位置快照恢复筛选与选中，回复/转发的整屏面板由调用方透传的 `variant` 决定。

## 0.14.0 — 2026-12-08

- 窄屏改成「抽屉优先」：顶栏收成一行（文件夹入口 + 搜索图标 + ⋯），删掉折成两行（chip 行 +
  搜索/批量行）与 `is-searching` 展开第二行的做法；文件夹、未读、账号、排序、服务器搜索全部
  收进「文件夹与筛选」底部抽屉，抽屉里点完筛选自动收起、焦点回到入口，搜索入口还把焦点送进
  抽屉输入框。
- 选择模式顶栏同样一行（×、已选 N 封、⋯），批量动作与确认/失败报告进「⋯」抽屉，删除
  `wbmlc-bulkbar` 横向滚动的 chip 条；屏底动作条只承载分页。
- 列表行新增窄档单行形态 `wbml-row-slim`：一行一封，行内只有发件人、主题、时间与状态图标，
  附件、摘要、来源账户不再塞回行内；宽档行结构不变。
- 违背红线的旧样式一并删除：`wbmlc-chip`、`wbmlc-search`、`wbmlc-bulkbar` 及 ≤760 折行规则，
  窄档顶栏不再出现横向滚动。仅窄屏，宽档像素不变。

## 0.13.0 — 2026-12-08

- 窄屏二期：先修注册壳丢 `display` 的断链（改用共享 `lib/view-props.cjs` 透传宿主 props），
  首轮写好的窄档逻辑才在生产生效；随后按设计稿 66 落地列表屏、详情屏、整屏写信、选择模式、
  账户页与位置快照的窄档形态，并去掉顶栏与正文里重复的返回/翻页按钮。

## 0.12.17 — 2026-12-07

- 客户端产物改用宿主共享层：邮件视图 import 的共享控件（`packages/addons/lib/*.cjs`）不再
  各打一份，构建期换成读 `window.__WB_SHARED__` 的小壳（缺表/缺模块/版本不匹配都显式报错）。
  行为不变，体积明显下降；本轮改动只发生在产物侧，源码视图没有语义变化。

## 0.12.16 — 2026-12-07

- 下拉控件收口：写信弹窗的发件账户与本地草稿、详情页工具区、左侧信件列表的下拉改用共享下拉
  `lib/dropdown-select.cjs`。
  选项列表统一由 `packages/addons/lib/dropdown-select.cjs` 绘制（主题 token、键盘可达、
  窄档弹层不溢出），`onChange` 仍收原生形状事件，调用方无需改读值方式。

## 0.12.15 — 2026-12-06

- 跟随共享层修复重建产物：面板栈按真正的固定定位包含块换算原点（壳根带 `backdrop-filter`
  时面板会整体偏移）、sheet 选择器提升权重（否则插件皮肤把整屏表单压回居中对话框）、
  底条新增 `data-flow="inline"` 供整屏面板使用。

## 0.12.14 — 2026-12-06

- 三栏、阅读器与配置行的窄档样式改由宿主宽度阶梯属性驱动：把 `@media(max-width:Npx)` 换成宿主编译出的 `[data-wb-ltN]`，
  阈值只在宿主 `packages/shell/client/display.cjs` 的宽度阶梯里出现一次，插件不再自己判断视口。

## 0.12.13 — 2026-12-06

- 窄屏改成「屏 + 面板栈」：列表与详情两屏 push/返回，左栏（账户、范围、文件夹、同步、服务器搜索）
  整块进底部 sheet，不再把三栏压成上下三段；宽档三栏像素不变。
- 左栏抽成 `views/mail-rail.cjs` 一份实现，宽档左栏与窄档 sheet 共用，避免两套筛选器走形。
- 窄档顶栏给文件夹入口、搜索、未读与刷新；列表与详情之间用视图内切换，横竖屏旋转不重挂
  锁屏 gate、不丢已选邮件。

## 0.12.12 — 2026-12-06

- 凭据选择器补上 kind=text 的中英文标签（文本 / Text），保险箱新增的文本类型在邮件侧不再显示空标签或原始 id。

## 0.12.11 — 2026-12-06

- 配置读取走共享客户端后补上域 id 归一：视图传短名时补成 `wb-addon-*`，避免宿主配置中心报 500 而页面一直用兜底值。

## 0.12.10 — 2026-12-06

- 邮件列表页迁移到共享查询层 `useQuery`：并发去重、卸载 abort、`mail.synced` 事件驱动失效，删除手写事件订阅。

## 0.12.9 — 2026-12-06

- DDL 改声明式（共享 `lib/backend/schema.js`）；`mail_draft` / `mail_delivery` 显式声明为 `ephemeral`（草稿与投递队列不进备份与云同步）。

## 0.12.8 — 2026-12-06

- 清理样式里写死的兜底色：`var(--token,#hex)` 统一改为 `var(--token)`，散落的裸色值改用 `--wb-*` 主题 token；浅色、深色都跟随宿主主题，不再为单个模块保留色板。
- 删除域内 `<域>.actionSchema` 副本，锁定态放行清单只留 `mail.providerList`；凭据选择器的类型显示改为「Token | Key」（`api_key` 已并入 `token`）。

## 0.11.0 — 2026-12-01

- 删除 mail.config*（旧配置兼容 action） 等兼容 action 与自带的配置视图，配置只走宿主 wb.configCenter*。

> 当前版本 0.12.8 的变更未写入原源码注释，按“原样迁移”原则不补写；发版时请在此追加。
