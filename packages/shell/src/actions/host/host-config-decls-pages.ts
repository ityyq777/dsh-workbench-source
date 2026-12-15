/**
 * 页面域的宿主配置项声明：首页、页面外观、数据页、Action 页、事件队列页。
 *
 * 每个域一组 `HostConfigItemDecl`，并各自给出挂在「页面」分组下的树节点片段；
 * 顶层树、分组扁平化与对外的 `HOST_CONFIG_*` 导出都在 `host-config-items.ts` 里装配。
 * 这里的 `id` 同时是 meta 的键（domain=wb-shell），改 id 等于丢用户设置，别改。
 */
import type { HostConfigItemDecl, HostConfigNode, HostConfigOption } from "./host-config-types.js";

const PAGE_SIZE_OPTIONS: HostConfigOption[] = [20, 50, 100, 200].map((value) => ({ value, label: String(value) }));

export const HOME_ITEMS: HostConfigItemDecl[] = [

  {
    id: "ui.homeCardMode",
    type: "string",
    uiType: "select",
    defaultValue: "standard",
    min: 0,
    max: 0,
    step: 0,
    label: "首页卡片密度",
    description: "首页卡片用哪种排布，可选标准卡片、紧凑卡片、列表视图，默认标准卡片。三档只改首页的排版与每屏卡片数量，不影响其它页面；点首页顶部的切换按钮会立即保存，并随配置方案一起备份。",
    options: [
      { value: "standard", label: "标准卡片" },
      { value: "small", label: "紧凑卡片" },
      { value: "list", label: "列表视图" },
    ],
  },

  {
    // 首页的置顶与顺序：窄屏 v2 的整理态把结果落到配置而不是 localStorage，
    // 这样换设备、重装插件后布局还在，也能随方案一起备份。
    id: "ui.homeCardPins",
    type: "string[]",
    uiType: "multiselect",
    defaultValue: [],
    min: 0,
    max: 0,
    step: 0,
    label: "首页置顶卡片",
    description: "首页置顶卡片的插件 id 列表，默认空，最多 3 个。置顶只在窄屏与紧凑档的置顶区生效，宽档仍按栏目排；超出的 id 会被丢弃，窄屏整理态里的置顶操作会直接写回这里。",
  },

  {
    id: "ui.homeCardOrder",
    type: "string[]",
    uiType: "multiselect",
    defaultValue: [],
    min: 0,
    max: 0,
    step: 0,
    label: "首页卡片顺序",
    description: "首页卡片的排列顺序，元素是插件 id，默认空。列出的卡片按数组顺序排在前面，没列出的保持原有栏目顺序跟在后面；窄屏整理态拖拽排序会把完整顺序写回这里，非法或已卸载的 id 会被忽略。",
  },

  {
    // 首页底色开关：皮肤主题会把主题 base 的 alpha 调到 0，此时只写 base 的页面是通透的。
    // 历史事故见 styles.cjs 里 .wb-root 的注释——短内容页露出壁纸被当成「底部大面积留白」，
    // 于是所有页都垫了一层不透明底色；但首页是卡片流，用户希望默认透出壁纸。
    id: "ui.homeTransparent",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "首页背景透明",
    description: "首页是否透出主题底层，默认打开。打开时首页不铺不透明底色，皮肤主题下能直接看到壁纸；关闭后首页与其它内建页一样用主题底色铺满，卡片对比更清楚，但壁纸被遮住。",
  },
];

export const APPEARANCE_ITEMS: HostConfigItemDecl[] = [

  {
    // 宿主内建页的呈现方式：默认是历史形态（页面挂在 DSH 主内容槽里，随主区一起滚），
    // 全屏档套既有的 .wb-immersive 外壳，与子插件视图点击后的观感一致。
    // 首页是「跟随首页」的参照物，两种档位下都不变；v1 只有一个全局开关，不做按页覆盖。
    id: "ui.pageShell",
    type: "string",
    uiType: "select",
    defaultValue: "follow",
    min: 0,
    max: 0,
    step: 0,
    label: "宿主页面呈现方式",
    description: "宿主内建页的呈现方式，可选跟随首页与全屏，默认跟随首页。跟随首页时页面留在主内容槽里、随主区一起滚动；全屏时套上工作台外壳并盖满窗口，与点开子插件视图后的观感一致。首页与设置页内嵌的页面不受影响。",
    options: [
      { value: "follow", label: "跟随首页" },
      { value: "fullscreen", label: "全屏" },
    ],
  },
];

export const DATA_ITEMS: HostConfigItemDecl[] = [

  {
    id: "ui.dataPageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    label: "数据页每页条数",
    description: "数据页浏览单表时每页显示多少行，可选 20/50/100/200，默认 50。数值越大单页拉到的行越多、翻页越少，但一次查询与渲染更重；页内工具栏还有临时条数选择，在那里改的只影响当前这次浏览。",
    options: PAGE_SIZE_OPTIONS,
  },

  {
    id: "ui.dataShowSystemColumns",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "数据页显示系统列",
    description: "行数据表格是否列出主键列，默认关闭。宿主只把主键列算作系统列，关闭时这些列被隐藏；打开后主键也按普通列显示，便于对着 id 排查跨表引用，表格会因此变宽。页内工具栏有同名开关可临时切换。",
  },

  {
    id: "ui.dataIncludeDeleted",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "数据页包含已删除行",
    description: "布尔开关，默认关闭。打开后数据页查询会带上「包含已删除」参数，交给表所属域自己解释；宿主自带的只读查询不过滤软删除行，因此对宿主平台表这个开关没有可见差别，是否生效取决于该域自己的查询实现。",
  },
];

export const AUDIT_ITEMS: HostConfigItemDecl[] = [

  {
    id: "audit.recordReads",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "记录只读 action",
    description: "开关型，默认关闭。关闭时只记录写操作与被策略拦下的调用；打开后只读查询（各类 list/get/stats 等）也逐条写入审计，日常浏览量大时审计表会明显变大。",
  },

  {
    id: "audit.retentionDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 7,
    max: 3650,
    step: 1,
    label: "审计保留天数",
    description: "审计记录保留多少天，范围 7–3650 天，默认 7 天。写入时每满 200 条顺手删掉早于保留期的记录，没有单独的定时清理；天数越小越省库空间、可回查的历史越短，3650 天相当于十年内不清。",
  },

  {
    id: "ui.auditPageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    label: "审计页每页条数",
    description: "审计页每次加载多少条日志，可选 20/50/100/200，默认 50。条数少翻页快、单次响应轻；条数多一屏能看完更多上下文，查询与渲染也更慢。页内还有独立的每页条数选择，只影响当次浏览。",
    options: PAGE_SIZE_OPTIONS,
  },
];

export const QUEUE_ITEMS: HostConfigItemDecl[] = [

  {
    id: "ui.queuePageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    label: "队列每页条数",
    description: "事件队列页每个页签每页显示多少条，可选 20/50/100/200，默认 50。这是该页唯一的条数入口，页内没有临时切换；调大后一次能看更多事件与投递，调小则单页加载更快。",
    options: PAGE_SIZE_OPTIONS,
  },

  {
    id: "ui.queueAutoRefresh",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "自动刷新",
    description: "开关型，默认关闭。打开后停留在事件队列页时，按下面的秒数定时重取总览与当前页签，新事件和投递状态会自己更新；关闭后只能手动刷新，离开页面定时器也会停掉。",
  },

  {
    id: "ui.queueRefreshSeconds",
    type: "number",
    uiType: "slider",
    defaultValue: 5,
    min: 2,
    max: 60,
    step: 1,
    label: "刷新间隔（秒）",
    description: "自动刷新的间隔秒数，范围 2–60 秒，默认 5 秒。只有「自动刷新」打开时才显示并生效，改完立刻按新间隔重建定时器；间隔越短越接近实时，但轮询越频繁，宿主的负担也越大。",
    condition: { dependent_config_key: "ui.queueAutoRefresh", condition_value: true },
  },

  {
    id: "ui.queueRetentionDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 365,
    step: 1,
    label: "清理保留天数",
    description: "「清理已投递」确认框里默认填入的保留天数，范围 1–365 天，默认 7 天。确认后删掉早于这个天数的已终结事件及投递，活动中的事件不受影响；天数越大留档越久，队列占用的库空间也越大。",
  },
];

/** 首页分组节点。 */
const HOME_GROUP: HostConfigNode = {
  kind: "group",
  id: "home",
  title: { zh: "首页", en: "Home" },
  children: HOME_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 页面外观分组节点。 */
const APPEARANCE_GROUP: HostConfigNode = {
  kind: "group",
  id: "appearance",
  title: { zh: "页面外观", en: "Appearance" },
  children: APPEARANCE_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 数据页分组节点。 */
const DATA_GROUP: HostConfigNode = {
  kind: "group",
  id: "data",
  title: { zh: "数据页", en: "Data" },
  children: DATA_ITEMS.map((item) => ({ kind: "item", item })),
};

const ACTION_GROUP: HostConfigNode = {
  kind: "group",
  // Action 权限与审计日志合并成「Action」页（页签：列表 / 审计）后，配置分组跟着用同一名字；
  // 三个配置项的键名（audit.recordReads / audit.retentionDays / ui.auditPageSize）保持不动，
  // 移动分组不丢已有覆盖值。
  id: "action",
  title: { zh: "Action 页", en: "Action" },
  children: AUDIT_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 事件队列页分组节点。 */
const QUEUE_GROUP: HostConfigNode = {
  kind: "group",
  id: "queue",
  title: { zh: "事件队列页", en: "Event queue" },
  children: QUEUE_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 「页面」顶层分组下的五个叶子分组，顺序即配置页上的顺序。 */
export const PAGES_GROUPS: HostConfigNode[] = [HOME_GROUP, APPEARANCE_GROUP, DATA_GROUP, ACTION_GROUP, QUEUE_GROUP];
