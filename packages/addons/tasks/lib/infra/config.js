/**
 * 任务插件的配置项：白名单声明 + 宿主统一配置中心的读缓存。
 *
 * 配置的定义（CONFIG_NODES）仍是本文件里的唯一事实源，但「配置方案」的存储、
 * 校验与写入全部交给宿主：registerDomain 时用 configDecl() 声明，宿主登记到
 * host_config_scheme，并按 `configScheme.<业务域>.active` 决定本机当前方案。
 * 因此本文件不再建表、不再读写 meta 覆盖项、也不再做方案 CRUD。
 *
 * 读取路径是 `api.config.values()` 的本地缓存：首次读取时整份取回并按声明校验
 * 一次（越界/坏值回退默认并记 warning，与旧行为一致），宿主 onChange 时失效。
 * 配置读写只走宿主配置中心（wb.configCenter*）；插件不再注册 tasks.config* 兼容 action。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "tasks";
export const SCHEMA_VERSION = 1;

const SECTIONS = [
  { value: "eventTrend", zh: "事件趋势", en: "Event trend" },
  { value: "status", zh: "状态构成", en: "Status breakdown" },
  { value: "priority", zh: "优先级分布", en: "Priority distribution" },
  { value: "difficulty", zh: "难度分布", en: "Difficulty distribution" },
  { value: "aging", zh: "逾期账龄", en: "Overdue aging" },
  { value: "overdue", zh: "逾期清单", en: "Overdue list" },
  { value: "tables", zh: "任务表排行", en: "Task tables" },
  { value: "groups", zh: "任务组排行", en: "Task groups" },
  { value: "workspaces", zh: "工作区排行", en: "Workspaces" },
  // 最近发布/完成/关闭/接取合并成一张「最近任务」卡，卡内用按钮切换，区块只保留一项。
  { value: "recent", zh: "最近任务", en: "Recent tasks" },
];

// 配置节点按「界面 / 列表与分页 / 新建表单 / 统计 / 数据表」五块顶层组织，最多两层：
// 组节点（kind: "group"）是卡片，用 children 直接写出子分组与配置项，顺序就是渲染顺序；
// 配置项（kind: "item"）是叶子，归属由它在哪个组的 children 里决定，不再手写 group / parent；
// 容器组（ui / form / stats）自己不放直属项，只做导航，子分组 id 统一用「父组.含义」；
// 每个分组直属项不超过 3 条，同一父级下按用户使用频率与页面顺序排列。
export const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface",
    children: [
      { kind: "group", id: "ui.page", zh: "页面外观", en: "Page Appearance",
        children: [
          {
            // 底色归属主自己：宿主进任务页时读这一项，true 才把页面外壳换成只剩主题底层。
            kind: "item", id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后任务页外壳只保留主题底层，皮肤壁纸会透出来，卡片、表格与面板仍各有自己的底色。\n想让壁纸当背景时打开；普通主题的底层本身不透明，所以观感几乎不变。宿主在每次进入任务页时读取，切换后要离开页面再回来才看得到。",
            hintEn: "Keeps only the theme's base layer behind the Tasks page so the skin wallpaper shows through; cards, tables and panels keep their own backgrounds. Turn it on when you want the wallpaper as the page backdrop. On a normal theme the base layer is already opaque, so the page looks almost unchanged. The host reads this when you enter Tasks, so leave and re-enter the page after switching.",
          },
          {
            kind: "item", id: "ui.bodyMode", type: "enum", surface: "ui", apply: "mount", default: "markdown",
            zh: "正文显示模式", en: "Body display mode",
            hintZh: "任务详情里「描述」与「复核」正文的初始显示方式：Markdown 会渲染标题、列表与代码，纯文本原样显示符号。\n块标题右侧可以单独临时切换，只影响当前块、不写回这里；阅读长文想少点排版干扰时改成纯文本。储物插件的描述有自己的同名设置。", hintEn: "Initial rendering of the Description and Review blocks in task details: Markdown renders headings, lists and code, while Plain text shows the raw characters. Each block has its own toggle beside its heading that only affects that block for the moment and never writes back here. Choose plain text when heavy formatting distracts you. Storage records have a separate setting of their own.",
            values: [{ value: "markdown", zh: "Markdown", en: "Markdown" }, { value: "text", zh: "纯文本", en: "Plain text" }],
          },
        ],
      },
      { kind: "group", id: "ui.view", zh: "列表默认视图", en: "Default List View",
        children: [
          {
            kind: "item", id: "ui.defaultPreset", type: "enum", surface: "ui", apply: "mount", default: "",
            zh: "默认快捷筛选", en: "Default quick filter",
            hintZh: "打开记录页时自动套用的一组筛选条件，比如「紧急任务」只留下待办中优先级 8–10 的任务。\n只有本浏览器还没有上次的筛选记忆、并且不是从排行或工作区跳转进来时才套用；一旦在页内改过筛选，下次打开以记忆为准。选「全部」不套用。",
            hintEn: "A filter set applied automatically when Records opens — for example Urgent keeps open tasks with priority 8–10. It is used only when this browser has no remembered filter and you did not arrive from a ranking or workspace jump; once you change filters on the page, that memory wins next time. All applies nothing; the other presets target their own status and date windows.",
            values: [
              { value: "", zh: "全部", en: "All" },
              { value: "urgent", zh: "紧急任务 P8–10", en: "Urgent (P8–10)" },
              { value: "hard", zh: "高难度 D4–5", en: "Hard (D4–5)" },
              { value: "overdue", zh: "已逾期", en: "Overdue" },
              { value: "dueToday", zh: "今日到期", en: "Due today" },
              { value: "recentDone", zh: "近 7 天完成", en: "Done in 7 days" },
              { value: "claimed", zh: "已接取", en: "Claimed" },
            ],
          },
          {
            kind: "item", id: "ui.expandDepth", type: "int", surface: "ui", apply: "mount", default: 2, min: 0, max: 9,
            zh: "默认展开层级", en: "Default tree depth",
            hintZh: "左侧任务树第一次加载时自动展开到第几层，取 0–9。0 不展开任何节点，只看到最上面一层；2 展开两层子节点；9 几乎把整棵树摊开，节点多的树会显得很长。\n之后手动展开或收起的结果会保留，不会被这个值覆盖。", hintEn: "How many tree levels the left task tree expands on its first load, from 0 to 9. 0 expands nothing and shows only the top level, 2 opens two levels of children, and 9 flattens almost the whole tree, which can get long. Expansions and collapses you make afterwards are remembered and are not overwritten by this value.",
          },
        ],
      },
      { kind: "group", id: "ui.feedback", zh: "操作反馈", en: "Action Feedback",
        children: [
          {
            kind: "item", id: "ui.confirmDelete", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "删除前确认", en: "Confirm before delete",
            hintZh: "删除任务、从时间线预览里删除任务、批量删除选中任务，以及删除任务表或任务组节点之前，是否先弹确认框。\n默认开启；关掉后这些删除立即执行，没有二次拦截，误点无法在确认这一步挽回，适合明确知道自己在批量清理时使用。", hintEn: "Asks for confirmation before deleting a task, deleting a task from the timeline preview, deleting several selected tasks at once, or deleting a task table or group node. It is on by default; when off, those deletes run immediately with no second chance to cancel, which suits a deliberate batch clean-up but makes a misclick destructive.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "list", zh: "列表与分页", en: "Lists and Paging",
    children: [
      {
        kind: "item", id: "list.pageSize", type: "enum", surface: "ui", apply: "mount", default: 12,
        zh: "每页条数", en: "Page size",
        hintZh: "记录页第一次打开时每页加载多少条，可选 6/12/24/48：6 或 12 适合快速扫一屏，24 适合连续阅读，48 一次看更多但请求与渲染更重。\n页脚分页下拉还能临时改，只列 6/12/24，48 只能在配置里选，临时改动不写回这里。进入某张任务表或任务组时也按这个条数分页。", hintEn: "Rows loaded per page the first time Records opens: 6 or 12 for a quick scan, 24 for comfortable reading, 48 to see much more at once at a higher request and render cost. The pager at the bottom can change it temporarily but offers only 6, 12 and 24, and its choice is not saved back here. Entering a task table or group keeps the same page size.",
        values: [
          { value: 6, zh: "6 条", en: "6" },
          { value: 12, zh: "12 条", en: "12" },
          { value: 24, zh: "24 条", en: "24" },
          { value: 48, zh: "48 条", en: "48" },
        ],
      },
      {
        kind: "item", id: "list.sort", type: "enum", surface: "ui", apply: "mount", default: "auto",
        zh: "默认排序", en: "Default sort",
        hintZh: "记录页的默认排序。auto 交给服务端：分页取数时按发布日期降序。其余候选按优先级、目标日期、发布日期、更新时间或创建时间升序，带 - 前缀改为降序。\n从任务表或任务组节点进入时忽略本项；页面本身没有排序控件，想固定顺序只能改这里。", hintEn: "Default order for Records. Auto leaves it to the server, which uses publish date descending for paged queries. The other choices sort by priority, target date, publish date, updated time or created time ascending, and a leading minus reverses the direction. The setting is ignored when you enter a task table or group node, and the page has no sort control of its own, so change it here.",
        values: [
          { value: "auto", zh: "自动（默认）", en: "Auto (default)" },
          { value: "priority", zh: "优先级升序", en: "Priority asc" },
          { value: "-priority", zh: "优先级降序", en: "Priority desc" },
          { value: "target", zh: "目标日期升序", en: "Target asc" },
          { value: "-target", zh: "目标日期降序", en: "Target desc" },
          { value: "publish", zh: "发布日期升序", en: "Published asc" },
          { value: "-publish", zh: "发布日期降序", en: "Published desc" },
          { value: "updated", zh: "更新时间升序", en: "Updated asc" },
          { value: "-updated", zh: "更新时间降序", en: "Updated desc" },
          { value: "created", zh: "创建时间升序", en: "Created asc" },
          { value: "-created", zh: "创建时间降序", en: "Created desc" },
        ],
      },
    ],
  },
  { kind: "group", id: "form", zh: "新建表单", en: "Create Form",
    children: [
      { kind: "group", id: "form.defaults", zh: "字段默认值", en: "Field Defaults",
        children: [
          {
            kind: "item", id: "form.defaultPriority", type: "int", surface: "ui", apply: "mount", default: 1, min: 0, max: 10,
            zh: "默认优先级", en: "Default priority",
            hintZh: "新建与重启任务表单里优先级的初始值，声明范围 0–10。表单本身只接受 1–10，填 0 会按 1 处理；重启任务时优先沿用原任务的优先级，只有普通新建才用这里。\n10 表示最紧急、1 最不紧急，按日常排期习惯设一个起点即可。", hintEn: "Starting priority in the new-task and restart forms, declared from 0 to 10. The form itself accepts only 1–10, so 0 is treated as 1. Restarting a task keeps that task's existing priority and ignores this value; it applies to ordinary creation. 10 is the most urgent, 1 the least.",
          },
          {
            kind: "item", id: "form.defaultDifficulty", type: "int", surface: "ui", apply: "mount", default: 0, min: 0, max: 5,
            zh: "默认难度", en: "Default difficulty",
            hintZh: "新建与重启任务表单里难度的初始值，取 0–5 的整数：0 表示未设置，表单里留空，不等于最简单；1 最容易，5 最难。\n需要统一评估口径时设成常用档位；表单里仍可手动键入 0.5 档的半星值，这里只能填整数。", hintEn: "Starting difficulty in the new-task and restart forms, an integer from 0 to 5: 0 means unset (the field stays empty and is not the easiest level), 1 is easiest and 5 hardest. Set it when you want a consistent first estimate. The form still accepts typed half steps such as 2.5, while this setting only takes whole numbers.",
          },
          {
            kind: "item", id: "form.defaultTargetOffset", type: "int", surface: "ui", apply: "mount", default: 0, min: -365, max: 365,
            zh: "目标日期偏移", en: "Target date offset",
            hintZh: "新建与重启任务表单的目标日期默认相对今天偏移多少天，范围 -365–365：0 是当天，7 是一周后，365 是一年后。\n负数会被表单按 0 处理，声明里的负半段实际不生效；适合让截止日期默认落在固定节奏上，具体日期在表单里还能再改。", hintEn: "Default target date in the new-task and restart forms, expressed as days from today, from -365 to 365. 0 is today, 7 is one week ahead, 365 one year ahead. Negative numbers are flattened to 0 by the form, so the declared negative half has no visible effect. Use it to put deadlines on a fixed rhythm; the date can still be edited in the form.",
          },
        ],
      },
      { kind: "group", id: "form.tags", zh: "标签处理", en: "Tag Handling",
        children: [
          {
            kind: "item", id: "form.autoCreateTags", type: "bool", surface: "api", apply: "api", default: true,
            zh: "自动创建未知标签", en: "Auto-create unknown tags",
            hintZh: "通过接口新建、更新或批量写入任务时，遇到库里没有的标签名怎么处理：开启就顺手创建同名标签，关闭则整次写入报错并列出可用标签。\n想让标签词表保持干净、避免拼写错误带出一堆新标签时关闭。它只改变后端写入行为，不影响界面显示。", hintEn: "Controls what API writes do with tag names that do not exist yet. On, the missing tags are created during the write; off, the whole create, update or bulk write fails and lists the available tags. Turn it off to keep the tag vocabulary tidy and stop typos from spawning new tags. It changes backend write behaviour only, not anything rendered in the UI.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics",
    children: [
      { kind: "group", id: "stats.time", zh: "时间口径", en: "Time Basis",
        children: [
          {
            kind: "item", id: "stats.range", type: "enum", surface: "ui", apply: "mount", default: "30d",
            zh: "默认时间范围", en: "Default range",
            hintZh: "打开统计页时先选哪个时间范围：近 7 天、30 天、90 天、近 1 年或全部。7 天看最近节奏，30 天是默认，近 1 年与全部更适合看长期趋势。\n页内切换不会写回这里，下次进页仍按本项初选。7/30/90 天按日汇总，近 1 年按周，全部按月。", hintEn: "Which time range Stats selects when it opens: 7, 30 or 90 days, one year, or everything. 7 days shows the current rhythm, 30 days is the default, and a year or all is better for long-term trends. Switching the range inside the page is not saved here, so the next visit starts from this choice. Up to 90 days is bucketed by day, a year by week, and all by month.",
            values: [
              { value: "7d", zh: "近 7 天", en: "7 days" },
              { value: "30d", zh: "近 30 天", en: "30 days" },
              { value: "90d", zh: "近 90 天", en: "90 days" },
              { value: "365d", zh: "近 1 年", en: "1 year" },
              { value: "all", zh: "全部", en: "All" },
            ],
          },
          {
            kind: "item", id: "stats.weekStartsOn", type: "enum", surface: "api", apply: "api", default: 1,
            zh: "每周起始日", en: "Week starts on",
            hintZh: "统计按周汇总时，一周从周一还是周日开始，只影响图表的周桶边界。\n默认周一起；如果你习惯按周日记账，或想让周末落在同一根柱子上，选周日。按日与按月的范围不受影响。", hintEn: "Whether a statistical week starts on Monday or Sunday. It only moves the week boundaries when Stats buckets by week, which happens for ranges of roughly four months to two years; daily and monthly charts are unaffected. Monday is the default. Choose Sunday if your own week or reporting cycle starts then.",
            values: [
              { value: 1, zh: "周一", en: "Monday" },
              { value: 0, zh: "周日", en: "Sunday" },
            ],
          },
        ],
      },
      { kind: "group", id: "stats.display", zh: "展示内容", en: "Displayed Content",
        children: [
          {
            kind: "item", id: "stats.sections", type: "multi", surface: "ui", apply: "mount",
            default: SECTIONS.map((s) => s.value),
            zh: "显示的区块", en: "Visible sections",
            hintZh: "统计页显示哪些卡片：事件趋势，状态、优先级与难度分布，逾期账龄与逾期清单，任务表、任务组与工作区排行，以及一张可在卡内切换发布、完成、关闭、接取的「最近任务」卡。\n只保留与当前目标相关的部分能让页面更短；至少要留一项，全部关掉不合法。顶部 KPI 不受这里控制。", hintEn: "Which cards appear on Stats: the event trend, status / priority / difficulty distributions, overdue aging and the overdue list, the task table, task group and workspace rankings, and one Recent tasks card whose tabs switch between published, completed, closed and claimed. Hide what you do not need for the current goal. At least one section must stay on; the KPI row is controlled by the next setting.",
            values: SECTIONS,
            // 5.2.15 把三张最近清单卡并成一张「最近任务」：旧值里的三个 id 迁移到 recent，避免整项回退默认。
            // 5.2.21 删除与事件趋势重复的旧「新增/完成/到期趋势」卡：旧值 trend 迁到 eventTrend，
            // 否则整项会被判成非法取值并回退默认，用户失去其它区块的开关。
            aliases: { recentPublish: "recent", recentDone: "recent", recentShutdown: "recent", trend: "eventTrend" },
          },
          {
            kind: "item", id: "stats.showKpi", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "显示 KPI", en: "Show KPIs",
            hintZh: "统计页顶部「总体健康度」那排数字是否显示：4 个大指标（总数、进行中、逾期、完成率）加 4 个小指标（今日到期、未来 7 天、区间新增、平均周期）。\n只想看图表或屏幕较窄时关掉能省一屏；关掉只隐藏这排数字，不改变下面任何区块与取数范围。", hintEn: "Shows or hides the overall health row at the top of Stats: four large figures (total, active, overdue and completion rate) plus four smaller ones (due today, due in seven days, new in range and average cycle). Turn it off to save a screen when you mainly want charts, or on a narrow window. Nothing below the row is affected.",
          },
          {
            kind: "item", id: "stats.top", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 20,
            zh: "榜单条数", en: "Ranking size",
            hintZh: "排行与清单类区块最多列多少条，取 5–20，默认 10。5 只留头部、页面更紧凑；20 能看清更长的尾部，单次报表返回的数据也更多。\n影响任务表、任务组、工作区排行与逾期清单等列表的行数，不影响分布图与 KPI。", hintEn: "How many rows rankings and lists may show, from 5 to 20, defaulting to 10. A smaller value keeps only the head of each ranking and keeps the page compact; a larger one reveals more of the long tail and returns more data per request. It affects rankings and lists such as task tables, task groups, workspaces and the overdue list, not the distribution charts or the KPIs.",
          },
        ],
      },
      // 这一组破例有 4 项：最近发布/完成/关闭/接取四个区块各有一条配额，条件都与 stats.sections
      // 的 recent 取值联动；拆成多组会让用户为调四条配额在几张卡片间来回找，因此保留在同一组。
      { kind: "group", id: "stats.recent", zh: "最近任务配额", en: "Recent Task Quotas",
        children: [
          {
            kind: "item", id: "stats.recentPublishLimit", condition: { dependent_config_key: "stats.sections", condition_value: "recent" }, type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
            zh: "最近发布条数", en: "Recently published rows",
            hintZh: "「最近任务」卡切到「最近发布」页签时显示多少条，取 1–50，默认 10。\n调大能一次回看更早发布的任务，调小只留最新几条；只有「显示的区块」里保留「最近任务」时这一项才出现，并且只作用于该页签。", hintEn: "How many rows the Recently published tab of the Recent tasks card shows, from 1 to 50, defaulting to 10. A larger value reaches further back through published tasks; a smaller one keeps only the newest few. The setting appears only while Recent tasks stays enabled in Visible sections, and it applies only to that tab; the other three tabs have their own limits.",
          },
          {
            kind: "item", id: "stats.recentDoneLimit", condition: { dependent_config_key: "stats.sections", condition_value: "recent" }, type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
            zh: "最近完成条数", en: "Recently completed rows",
            hintZh: "「最近任务」卡切到「最近完成」页签时显示多少条，取 1–50，默认 10。\n按完成时间列最新若干条，调大能回看更久的完成记录，调小让卡片更紧凑；只在该页签生效，发布、关闭、接取三个页签各有自己的配额。", hintEn: "How many rows the Recently completed tab of the Recent tasks card shows, from 1 to 50, defaulting to 10. It lists the latest completions by completion time, so a larger value lets you review a longer history and a smaller one keeps the card tight. It applies only to that tab; published, closed and claimed each have their own quota.",
          },
          {
            kind: "item", id: "stats.recentShutdownLimit", condition: { dependent_config_key: "stats.sections", condition_value: "recent" }, type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
            zh: "最近关闭条数", en: "Recently closed rows",
            hintZh: "「最近任务」卡切到「最近关闭」页签时显示多少条，取 1–50，默认 10。\n按关闭时间列最新若干条，调大能回看更早关闭的工作，调小只留最近几条；只在该页签生效，其它三个页签各有自己的配额。", hintEn: "How many rows the Recently closed tab of the Recent tasks card shows, from 1 to 50, defaulting to 10. It lists the latest closures by close time, so raising it brings back older closed work and lowering it keeps only the newest entries. It applies only to that tab; the other three tabs use their own quotas.",
          },
          {
            kind: "item", id: "stats.recentClaimedLimit", condition: { dependent_config_key: "stats.sections", condition_value: "recent" }, type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
            zh: "最近接取条数", en: "Recently claimed rows",
            hintZh: "「最近任务」卡切到「最近接取」页签时显示多少条，取 1–50，默认 10。\n只列真正带接取时间的任务并按时间倒序，手工改状态不会补出时间；调大能回看更久的接取记录，调到 1 只看最近一条，且只在该页签生效。", hintEn: "How many rows the Recently claimed tab of the Recent tasks card shows, from 1 to 50, defaulting to 10. Only tasks that actually carry a claim time are listed, newest first; simply changing a status does not create one. Raise it to review a longer claiming history, set it to 1 for just the latest. It applies only to that tab.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "data", zh: "数据表", en: "Data Tables",
    children: [
      {
        kind: "item", id: "data.pageSize", type: "enum", surface: "ui", apply: "mount", default: 50,
        zh: "数据页每页条数", en: "Data rows per page",
        hintZh: "过去「数据」表浏览视图的每页行数，可选 10/25/50/100/200。\n该视图已在任务插件 5.5.4 移除，现在没有任何界面读取这一项，改动不会影响任务页；保留声明只为兼容旧配置，避免旧方案整份回退默认。", hintEn: "Rows per page that the old Data table view used, with 10, 25, 50, 100 or 200 to choose from. That view was removed in Tasks 5.5.4 and nothing reads this value today, so changing it affects no screen. The declaration survives only so older stored schemes keep validating instead of falling back to defaults.",
        values: [
          { value: 10, zh: "10 行", en: "10" },
          { value: 25, zh: "25 行", en: "25" },
          { value: 50, zh: "50 行", en: "50" },
          { value: 100, zh: "100 行", en: "100" },
          { value: 200, zh: "200 行", en: "200" },
        ],
      },
      {
        kind: "item", id: "data.showSystemColumns", type: "bool", surface: "ui", apply: "mount", default: false,
        zh: "显示系统列", en: "Show system columns",
        hintZh: "过去「数据」表视图里是否显示 rev、created_at、updated_at、deleted_at 这些系统列，默认关闭。\n对应的表浏览视图在 5.5.4 已下线，当前没有界面读取，开关不会改变任何可见内容；声明保留只为旧配置仍能通过校验。", hintEn: "Whether the old Data table view showed the system columns rev, created_at, updated_at and deleted_at alongside business fields. That table browser was removed in 5.5.4 and no view reads this switch now, so toggling it changes nothing visible. It remains declared so existing configuration schemes stay valid.",
      },
      {
        kind: "item", id: "data.includeDeleted", type: "bool", surface: "ui", apply: "mount", default: false,
        zh: "包含已删除行", en: "Include deleted rows",
        hintZh: "过去「数据」表视图是否把软删除的行也列出来，关闭时只看未删除行。\n该视图在 5.5.4 已移除，现在没有读取点，改动不影响任务列表或统计；保留它是为了让旧配置方案继续合法。", hintEn: "Whether the old Data table view also listed soft-deleted rows; off, only live rows appeared. The view was removed in 5.5.4 and there is no reader left, so this no longer affects the task list, statistics or anything else. It is kept in the schema only so old configuration schemes still pass validation.",
      },
    ],
  },
];

// 严格读取：宿主写入的值按声明校验，坏值回退默认值并留下 warning（读取不抛错）；
// 旧区块 id 的迁移值（节点上的 aliases）在读取时一并换算。
const adapter = createConfigAdapter({
  domain: DOMAIN,
  schemaVersion: SCHEMA_VERSION,
  nodes: CONFIG_NODES,
  schemeUpdatedAt: true,
});

export const CONFIG_GROUPS = adapter.CONFIG_GROUPS;
export const CONFIG_ITEMS = adapter.CONFIG_ITEMS;
export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const loadConfig = adapter.loadConfig;
export const configValues = adapter.configValues;
export const configState = adapter.configState;
