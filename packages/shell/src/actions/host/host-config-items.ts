/**
 * 宿主配置项声明：宿主自己维护、且允许从界面改的 meta 键白名单。
 *
 * 独立成文件的原因：配置项从 3 组 8 项扩到 6 组 14 项后，声明 + 默认值 + 校验
 * 会把 host-data.ts 顶过 600 行红线；这里只放「有哪些项、什么类型、默认多少、怎么校验」，
 * 读写 meta、拼 action 回执仍留在 host-data.ts。
 *
 * 约定：
 * - `id` 同时是 meta 的键（domain=wb-shell），改 id 等于丢用户设置，别改；
 * - `type` 是值类型（boolean / number / string / string[]），`uiType` 是控件类型
 *   （switch / slider / select / multiselect / input），客户端 config-form.cjs 只认 uiType；
 * - `options` 的 value 统一用字符串或数字，展示文案放 label；
 * - `condition` 与服务端 config-condition.ts、客户端 config-condition.cjs 同一语义。
 */
import type { DatabaseSync } from "node:sqlite";
import { HOST_META_DOMAIN, metaDelete, metaGet, metaSet } from "@wb/core";
import { preferenceItems } from "../backup-schemes.js";

/** 备份与同步偏好的声明形状（由 backup-schemes.ts 提供，存在方案表里）。 */
type PreferenceItem = (typeof preferenceItems)[number];

export type HostConfigValue = boolean | number | string | string[];

export interface HostConfigOption {
  value: string | number;
  label: string;
}

export interface HostConfigCondition {
  dependent_config_key: string;
  condition_value: unknown;
}

export interface HostConfigItemDecl {
  id: string;
  type: "boolean" | "number" | "string" | "string[]";
  uiType: "switch" | "slider" | "select" | "multiselect" | "input";
  defaultValue: HostConfigValue;
  min: number;
  max: number;
  step: number;
  label: string;
  description: string;
  options?: HostConfigOption[];
  condition?: HostConfigCondition;
  /** 值存储位置：缺省写本机 meta；`cloud` 写 cloud-config.json（云端连接三项与设备名） */
  storage?: "cloud";
}

/** 扁平后的配置项：`group` 由树上的位置推导，声明里不写。 */
export interface HostConfigItem extends HostConfigItemDecl {
  group: string;
}

export interface HostConfigGroup {
  /** 稳定分组键：配置项用它归属，客户端也用它定位节点，改 id 等于改契约，别改 */
  id: string;
  title: { zh: string; en: string };
  /** 上级分组 id；不写即顶层。层级只影响展示，配置项仍挂在叶子分组上 */
  parent?: string;
  /** 该组整体搬去别的界面渲染：`store` 进资源页「库设置」弹层，缺省按配置行渲染 */
  view?: "store";
}

/**
 * 配置树节点，与插件配置声明（`DomainConfigDecl.nodes`）同一套写法：
 * 分组用 `kind: "group"` 带 `children`，配置项是叶子。宿主配置没有第二份归属表，
 * `HOST_CONFIG_GROUPS` / `HOST_CONFIG_ITEMS` 都是这棵树深度优先展开的结果。
 *
 * `kind: "pref"` 是备份与同步偏好的节点：这七项存在备份方案里（`backup-schemes.ts`），
 * 归属由树决定、也照常出现在导航里，但读写走方案存储，不进 meta 白名单。
 */
export type HostConfigNode =
  | { kind: "group"; id: string; title: { zh: string; en: string }; view?: "store"; children: HostConfigNode[] }
  | { kind: "item"; item: HostConfigItemDecl }
  | { kind: "pref"; item: PreferenceItem };

const PAGE_SIZE_OPTIONS: HostConfigOption[] = [20, 50, 100, 200].map((value) => ({ value, label: String(value) }));

const HOME_ITEMS: HostConfigItemDecl[] = [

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

const APPEARANCE_ITEMS: HostConfigItemDecl[] = [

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

const DATA_ITEMS: HostConfigItemDecl[] = [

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

const AUDIT_ITEMS: HostConfigItemDecl[] = [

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

const QUEUE_ITEMS: HostConfigItemDecl[] = [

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

const STORE_LOCAL_ITEMS: HostConfigItemDecl[] = [

  {
    id: "store.quotaGB",
    type: "number",
    uiType: "slider",
    defaultValue: 10,
    min: 1,
    max: 1000,
    step: 1,
    label: "本机配额（GB）",
    description: "资源库在本机允许占用的对象总大小，范围 1–1000 GB，默认 10 GB。导入文件或压缩包前会先算已用加本次是否超过配额，超了就整批拒绝并提示超过配额。只统计对象字节，不含数据库与临时文件，磁盘剩余空间另有独立检查。",
  },

  {
    id: "store.trashDays",
    type: "number",
    uiType: "slider",
    defaultValue: 30,
    min: 0,
    max: 365,
    step: 1,
    label: "回收站保留天数",
    description: "回收站里的内容保留多少天后永久删除，范围 0–365 天，默认 30 天。大于 0 时每次巡检会把超过天数的批次整批删掉；设为 0 就不再自动清空，只能手动删。删掉的是资源行，对象文件要等「清理无引用」按宽限期回收。",
  },

  {
    id: "store.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    label: "临时文件保留天数",
    description: "导入或下载中断后留在 staging 目录的临时文件保留多少天，范围 1–30 天，默认 7 天。每次巡检按文件修改时间删掉超期文件；天数短能尽快回收磁盘，但中断的下载也就失去断点续传的余地。",
  },

  {
    id: "store.blobGraceDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 90,
    step: 1,
    label: "无引用对象宽限期（天）",
    description: "资源失去最后一个引用后，对象字节再保留多少天，范围 1–90 天，默认 7 天。点「清理无引用」时，只有超过宽限期且没有任何未删除文件引用的对象才删行删文件，隔离区里的超期文件也按同一宽限期清掉。调大给误删留出更长的恢复窗口，占盘也更久。",
  },

  {
    id: "store.autoScan",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "打开资源页时巡检",
    description: "开关型，默认打开。当前版本进入资源页不会读取这个键，巡检仍由宿主启动时与资源页「巡检一致性」按钮触发；改开或改关都不会改变巡检的时机与范围。",
  },

  {
    id: "ui.autoDownloadOnOpen",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "双击打开时自动下载",
    description: "开关型，默认关闭。双击尚未下载到本机的文件时，关闭会先弹窗询问是否下载，确认后才加入下载队列；开启则直接加入下载队列。不影响已在本机的文件与目录。",
  },
];

const STORE_CLOUD_ITEMS: HostConfigItemDecl[] = [

  {
    id: "cloud.uploadOnImport",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "导入后上传字节",
    description: "导入资源后是否把新字节传到云端，默认打开。开启时导入完成即入队上传，对账时还会补传本机有、云端缺的对象；关闭后资源库退回纯本地，缺的字节不会被自动补上。",
  },

  {
    id: "cloud.pullAllBytes",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "全量拉取字节（仅字节）",
    description: "是否把云端有、本机缺的字节整批下载到本机，默认关闭。打开后每次对账都会为缺字节的未删除文件排队下载，只补对象字节、不动元数据；关闭时这些文件只保留引用，不会自动补齐。",
  },

  {
    id: "cloud.uploadChunked",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "分片上传",
    description: "上传大文件时是否分片，默认打开。打开时分片发送并在库里记下已完成的分片，中断后重传只补没完成的那几片；关闭后整文件一次 PUT，实现简单，但中断只能从头再来。",
  },

  {
    id: "cloud.chunkMB",
    type: "number",
    uiType: "slider",
    defaultValue: 8,
    min: 5,
    max: 64,
    step: 1,
    label: "分片大小（MB）",
    description: "分片上传时每片的字节数，范围 5–64 MB，默认 8 MB。S3 兼容后端要求每片至少 5 MB，配置低于下限也按 5 MB 发；片数按文件大小除以片长向上取整，200 MB 的文件用 8 MB 约 25 片，片越小重传代价越低、请求越多。",
  },

  {
    id: "cloud.maxConcurrent",
    type: "number",
    uiType: "slider",
    defaultValue: 2,
    min: 1,
    max: 4,
    step: 1,
    label: "并发传输数",
    description: "同一时刻允许跑几个传输任务，范围 1–4，默认 2。当前实现里传输队列一次只处理一个任务，改大改小都不会改变实际的并发数，也不会加快导入或云端同步。",
  },

  {
    id: "cloud.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    label: "未完成传输保留天数",
    description: "未完成上传或下载留下的临时文件保留多少天，范围 1–30 天，默认 7 天。实际清理读的是「临时文件保留天数」（store.stagingDays），这个键目前不参与 staging 清理，改它不会让临时文件提前或延后删除。",
  },
];

const AUTOMATION_ITEMS: HostConfigItemDecl[] = [

  {
    id: "automation.maxRules",
    type: "number",
    uiType: "slider",
    defaultValue: 50,
    min: 1,
    max: 500,
    step: 1,
    label: "规则数量上限",
    description: "自动化规则总数的上限，范围 1–500 条，默认 50 条。达到上限后再新建会被拒绝并提示规则数量已达上限，已有规则照常运行；调到 500 等于基本不设限，但规则越多调度开销越大。",
  },

  {
    id: "automation.perHour",
    type: "number",
    uiType: "slider",
    defaultValue: 60,
    min: 1,
    max: 600,
    step: 1,
    label: "每规则每小时上限",
    description: "同一条规则一小时内最多运行几次，范围 1–600 次，默认 60 次。统计窗口是最近 60 分钟，被跳过（条件不满足、并发已满等）的运行不计入；超过上限的触发会记一条超出上限的跳过记录，定时规则仍会排下一次。",
  },

  {
    id: "automation.pollInTimeline",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "排期包含秒级轮询",
    description: "默认关闭。连接器抓取、邮件自动同步这类「每 30 秒检查一次到期项」的常驻轮询只计数、不进入「排期」时间线；打开后按实际秒级时刻展开，仍受单规则 48 条上限约束。",
  },
];

/**
 * 云端连接的四项：值不在本机 meta，而是 cloud-config.json（`storage: "cloud"`）。
 * 声明放在同一棵树里，配置页因此不再需要「整组换成云端卡」的特殊渲染——这四项与
 * 同步策略行一样是普通配置行，条件也只依赖 `cloud.mode` 这个真配置项。
 */
const CLOUD_CONNECTION_ITEMS: HostConfigItemDecl[] = [
  {
    id: "cloud.mode",
    type: "string",
    uiType: "select",
    storage: "cloud",
    defaultValue: "none",
    min: 0,
    max: 0,
    step: 0,
    label: "云端类型",
    description: "云端连接的类型：仅本机不连云端，数据只留在本机；私人云端连自己部署的服务端，填服务端地址与访问密钥；共享云端走多用户账号登录。切换类型会清空本机同步游标并重新全量同步，业务数据不受影响；选仅本机后与云端相关的同步策略行不再显示。",
    options: [
      { value: "none", label: "仅本机" },
      { value: "private", label: "私人云端" },
      { value: "shared", label: "共享云端" },
    ],
  },
  {
    id: "cloud.privateUrl",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "私人云端地址",
    description: "私人云端的服务端地址，例如 http://192.168.1.10:8792，可省略协议（默认按 http 处理）。只支持 http 与 https，结尾多余的斜杠会被去掉；改动地址后会按新地址重建同步凭据，并把本机同步游标清空、重新全量同步一次。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
  {
    id: "cloud.privateSecret",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "访问密钥",
    description: "私人云端的访问密钥，必须与服务端配置的密钥一致才能同步。输入框始终为空，留空保存表示沿用已保存的密钥；换密钥时填入新值，保存后立即用新密钥重建凭据，失败会保留旧值并提示。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
  {
    id: "cloud.deviceName",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "本机设备名",
    description: "本机在私人云端上显示的设备名，方便同一服务端的多台设备之间区分。留空表示沿用 DSH Web；改名只影响后续同步请求里的展示名，不会改设备 id，也不会让已有数据重新归属。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
];

/** 宿主配置树：顶层按功能分区，叶分组一张页面，配置项按作者顺序挂在自己的叶子下。 */
export const HOST_CONFIG_NODES: HostConfigNode[] = [
  {
    kind: "group",
    id: "pages",
    title: { zh: "页面", en: "Pages" },
    children: [
  {
    kind: "group",
    id: "home",
    title: { zh: "首页", en: "Home" },
    children: HOME_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    id: "appearance",
    title: { zh: "页面外观", en: "Appearance" },
    children: APPEARANCE_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    id: "data",
    title: { zh: "数据页", en: "Data" },
    children: DATA_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    // Action 权限与审计日志合并成「Action」页（页签：列表 / 审计）后，配置分组跟着用同一名字；
    // 三个配置项的键名（audit.recordReads / audit.retentionDays / ui.auditPageSize）保持不动，
    // 移动分组不丢已有覆盖值。
    id: "action",
    title: { zh: "Action 页", en: "Action" },
    children: AUDIT_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    id: "queue",
    title: { zh: "事件队列页", en: "Event queue" },
    children: QUEUE_ITEMS.map((item) => ({ kind: "item", item })),
  },
    ],
  },
  {
    kind: "group",
    id: "storage",
    title: { zh: "数据与存储", en: "Data & storage" },
    children: [
  {
    kind: "group",
    id: "store.local",
    view: "store",
    title: { zh: "本机存储", en: "Local storage" },
    children: STORE_LOCAL_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    id: "store.cloud",
    view: "store",
    title: { zh: "云端传输", en: "Cloud transfer" },
    children: STORE_CLOUD_ITEMS.map((item) => ({ kind: "item", item })),
  },
    ],
  },
  {
    kind: "group",
    id: "backup",
    title: { zh: "备份与同步", en: "Backup & sync" },
    children: [
  {
    kind: "group",
    id: "backup.local",
    title: { zh: "备份页", en: "Backup" },
    children: preferenceItems.map((item) => ({ kind: "pref", item })),
  },
  {
    kind: "group",
    id: "cloud.connection",
    title: { zh: "云端连接", en: "Cloud connection" },
    children: CLOUD_CONNECTION_ITEMS.map((item) => ({ kind: "item", item })),
  },
  {
    kind: "group",
    id: "backup.cloud",
    title: { zh: "云端同步", en: "Cloud sync" },
    children: preferenceItems.map((item) => ({ kind: "pref", item })),
  },
    ],
  },
  {
    kind: "group",
    id: "automation",
    title: { zh: "自动化页", en: "Automation" },
    children: AUTOMATION_ITEMS.map((item) => ({ kind: "item", item })),
  },
];

const FLAT_GROUPS: HostConfigGroup[] = [];
const FLAT_ITEMS: HostConfigItem[] = [];

function flatten(nodes: HostConfigNode[], parentId: string): void {
  for (const node of nodes) {
    if (node.kind === "group") {
      FLAT_GROUPS.push({ id: node.id, title: node.title, parent: parentId || undefined, view: node.view });
      flatten(node.children, node.id);
    } else if (node.kind === "item") {
      FLAT_ITEMS.push({ ...node.item, group: parentId });
    }
  }
}

flatten(HOST_CONFIG_NODES, "");

/** 分组（含父分组），顺序即树上的深度优先顺序。 */
export const HOST_CONFIG_GROUPS: HostConfigGroup[] = FLAT_GROUPS;
/** 宿主自有配置项（不含备份与同步偏好）。 */
export const HOST_CONFIG_ITEMS: HostConfigItem[] = FLAT_ITEMS;

export const HOST_CONFIG_BY_ID: Map<string, HostConfigItem> = new Map(HOST_CONFIG_ITEMS.map((item) => [item.id, item]));

function optionValues(item: HostConfigItem): Array<string | number> {
  return (item.options || []).map((option) => option.value);
}

/** 数组型配置只接受字符串数组，逐项去重并夹到 200 项。 */
function coerceList(item: HostConfigItem, value: unknown): string[] {
  const list = Array.isArray(value) ? value : value === null || value === undefined || value === "" ? [] : [value];
  const out: string[] = [];
  for (const raw of list) {
    const text = String(raw === undefined || raw === null ? "" : raw).trim();
    if (!text) continue;
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(text)) throw new Error("配置项 " + item.id + " 里的 action 名不合法：" + text);
    if (!out.includes(text)) out.push(text);
  }
  if (out.length > 200) throw new Error("配置项 " + item.id + " 最多 200 项");
  return out;
}

/**
 * 把外部传入的值转成该配置项的存储形态。
 * 布尔接受 true/false 与旧开关文本；数字夹在 min–max 之间；字符串必须在 options 里。
 */
export function coerceHostConfigValue(item: HostConfigItem, value: unknown): HostConfigValue {
  if (item.type === "boolean") {
    if (typeof value === "boolean") return value;
    const text = String(value === undefined || value === null ? "" : value).trim().toLowerCase();
    if (["1", "true", "yes", "on"].includes(text)) return true;
    if (["0", "false", "no", "off", ""].includes(text)) return false;
    throw new Error("配置项 " + item.id + " 只能是 true/false");
  }
  if (item.type === "string[]") return coerceList(item, value);
  if (item.type === "string") {
    const text = String(value === undefined || value === null ? "" : value).trim();
    // 没有 options 的字符串项是自由文本（云端地址、密钥、设备名），只限长度。
    if (!optionValues(item).length) {
      if (text.length > 512) throw new Error("配置项 " + item.id + " 最多 512 个字符");
      return text;
    }
    if (!optionValues(item).map(String).includes(text)) {
      throw new Error("配置项 " + item.id + " 只能是 " + optionValues(item).join(" / "));
    }
    return text;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error("配置项 " + item.id + " 必须是数字");
  const floor = Math.floor(num);
  if (floor < item.min || floor > item.max) {
    throw new Error("配置项 " + item.id + " 必须在 " + item.min + "–" + item.max + " 之间");
  }
  if (!optionValues(item).length) return floor;
  if (!optionValues(item).includes(floor)) throw new Error("配置项 " + item.id + " 只能是 " + optionValues(item).join(" / "));
  return floor;
}

/** 从 meta 文本读回值；空字符串视为未设置，落回默认值。 */
export function readHostConfigValue(db: DatabaseSync | any, item: HostConfigItem): { value: HostConfigValue; overridden: boolean } {
  let raw = "";
  try {
    raw = metaGet(db, HOST_META_DOMAIN, item.id) ?? "";
  } catch {
    raw = "";
  }
  if (raw === "") return { value: item.defaultValue, overridden: false };
  if (item.type === "boolean") {
    const text = raw.trim().toLowerCase();
    return { value: ["1", "true", "yes", "on"].includes(text), overridden: true };
  }
  if (item.type === "string[]") {
    try {
      const parsed = JSON.parse(raw);
      return { value: coerceList(item, parsed), overridden: true };
    } catch {
      return { value: item.defaultValue, overridden: false };
    }
  }
  if (item.type === "string") {
    if (!optionValues(item).length) return { value: raw.trim(), overridden: true };
    return optionValues(item).map(String).includes(raw.trim())
      ? { value: raw.trim(), overridden: true }
      : { value: item.defaultValue, overridden: false };
  }
  const num = Number(raw);
  return Number.isFinite(num)
    ? { value: Math.min(item.max, Math.max(item.min, Math.floor(num))), overridden: true }
    : { value: item.defaultValue, overridden: false };
}

/** 值 → meta 文本；数组存 JSON，布尔存 1/0。 */
export function hostConfigText(item: HostConfigItem, value: HostConfigValue): string {
  if (item.type === "boolean") return value ? "1" : "0";
  if (item.type === "string[]") return JSON.stringify(value);
  return String(value);
}

/** 写一项配置（调用方负责事务与通知）。 */
export function writeHostConfigValue(db: DatabaseSync | any, item: HostConfigItem, value: HostConfigValue): void {
  metaSet(db, HOST_META_DOMAIN, item.id, hostConfigText(item, value));
}

/** 删一项配置覆盖（回到默认）。 */
export function resetHostConfigValue(db: DatabaseSync | any, item: HostConfigItem): void {
  metaDelete(db, HOST_META_DOMAIN, item.id);
}

/** configGet 回执里的单项声明（客户端只读这些字段，不认服务端类型名以外的实现细节）。 */
export function describeHostConfigItem(item: HostConfigItem): any {
  const out: any = {
    id: item.id,
    type: item.type,
    uiType: item.uiType,
    group: item.group,
    label: item.label,
    description: item.description,
    default: item.defaultValue,
    min: item.min,
    max: item.max,
    step: item.step,
  };
  if (item.options) out.options = item.options;
  if (item.condition) out.condition = item.condition;
  if (item.storage) out.storage = item.storage;
  return out;
}

/**
 * configSet 的 input 片段：逐项枚举键并 additionalProperties:false，
 * 漏一个键界面就保存失败，所以只能从同一份声明生成。
 */
export function hostConfigSchemaProperties(): Record<string, any> {
  const props: Record<string, any> = {};
  for (const item of HOST_CONFIG_ITEMS) {
    const values = optionValues(item);
    if (item.type === "boolean") {
      props[item.id] = { type: "boolean", description: item.label };
    } else if (item.type === "string[]") {
      props[item.id] = {
        type: "array",
        maxItems: 200,
        items: { type: "string", pattern: "^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$" },
        description: item.label + "：空数组表示不额外限制",
      };
    } else if (item.type === "string" && values.length) {
      props[item.id] = { type: "string", enum: values.map(String), description: item.label };
    } else if (item.type === "string") {
      props[item.id] = { type: "string", maxLength: 512, description: item.label };
    } else if (values.length) {
      props[item.id] = { type: "integer", enum: values, description: item.label };
    } else {
      props[item.id] = { type: "integer", minimum: item.min, maximum: item.max, description: item.label };
    }
  }
  return props;
}
