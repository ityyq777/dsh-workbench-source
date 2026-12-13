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
 *   （switch / slider / select / multiselect / actions），客户端 config-form.cjs 只认 uiType；
 * - `options` 的 value 统一用字符串或数字，展示文案放 label；
 * - `condition` 与服务端 config-condition.ts、客户端 config-condition.cjs 同一语义。
 */
import type { DatabaseSync } from "node:sqlite";
import { HOST_META_DOMAIN, metaDelete, metaGet, metaSet } from "@wb/core";

export type HostConfigValue = boolean | number | string | string[];

export interface HostConfigOption {
  value: string | number;
  label: string;
}

export interface HostConfigCondition {
  dependent_config_key: string;
  condition_value: unknown;
}

export interface HostConfigItem {
  id: string;
  type: "boolean" | "number" | "string" | "string[]";
  uiType: "switch" | "slider" | "select" | "multiselect" | "actions";
  defaultValue: HostConfigValue;
  min: number;
  max: number;
  step: number;
  group: string;
  label: string;
  description: string;
  options?: HostConfigOption[];
  condition?: HostConfigCondition;
}

/**
 * 配置页分组顺序：按「配置项管的是哪张页面」排，一张页面的配置进同一组，组名直接写页面名，
 * 用户要调某个页面的行为时不用在几个抽象分组之间找。页面自身还有明显分区时再按页内区块拆
 * （资源页分成「本机存储」与「云端字节」），所以个别分组会有 5–6 项；只有「页面外观」是跨页
 * 的全局外观（内建页呈现方式），单独成组。
 */
export const HOST_CONFIG_GROUPS = [
  "首页",
  "页面外观",
  "数据页",
  "审计页",
  "事件队列页",
  "资源页·本机存储",
  "资源页·云端字节",
  "备份页",
  "云端同步页",
  "自动化页",
];

const PAGE_SIZE_OPTIONS: HostConfigOption[] = [20, 50, 100, 200].map((value) => ({ value, label: String(value) }));

/** 资源库（宿主内置）的可调项：与业务域配置同屏，不再单独开配置区。 */
const RESOURCE_ITEMS: HostConfigItem[] = [
  {
    id: "store.quotaGB",
    type: "number",
    uiType: "slider",
    defaultValue: 10,
    min: 1,
    max: 1000,
    step: 1,
    group: "资源页·本机存储",
    label: "本机配额（GB）",
    description: "本机对象总大小上限，超出后拒绝导入",
  },
  {
    id: "store.trashDays",
    type: "number",
    uiType: "slider",
    defaultValue: 30,
    min: 0,
    max: 365,
    step: 1,
    group: "资源页·本机存储",
    label: "回收站保留天数",
    description: "0 表示不自动清空回收站；删除只打墓碑，对象宽限期后回收",
  },
  {
    id: "store.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    group: "资源页·本机存储",
    label: "临时文件保留天数",
    description: "导入或下载中断留下的 .part 超过这个天数会被清理",
  },
  {
    id: "store.blobGraceDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 90,
    step: 1,
    group: "资源页·本机存储",
    label: "无引用对象宽限期（天）",
    description: "资源失去最后一个引用后，对象在这段时间内仍保留，便于恢复",
  },
  {
    id: "store.autoScan",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    group: "资源页·本机存储",
    label: "打开资源页时巡检",
    description: "进入资源页时检查根、对象与行是否对得上",
  },
  {
    id: "cloud.uploadOnImport",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    group: "资源页·云端字节",
    label: "导入后上传字节",
    description: "导入成功把新内容传到云端，并负责「本机有、云端缺」的补传；关=纯本地库",
  },
  {
    id: "cloud.pullAllBytes",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    group: "资源页·云端字节",
    label: "全量拉取字节（仅字节）",
    description: "开启后同步会把云端有、本机没有的字节全部下载；不影响元数据对账",
  },
  {
    id: "cloud.uploadChunked",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    group: "资源页·云端字节",
    label: "分片上传",
    description: "关闭则整文件 PUT；分片用于断点与单片重传",
  },
  {
    id: "cloud.chunkMB",
    type: "number",
    uiType: "slider",
    defaultValue: 8,
    min: 5,
    max: 64,
    step: 1,
    group: "资源页·云端字节",
    label: "分片大小（MB）",
    description: "S3 后端下限 5MB；200MB 文件按 8MB 约 25 片",
  },
  {
    id: "cloud.maxConcurrent",
    type: "number",
    uiType: "slider",
    defaultValue: 2,
    min: 1,
    max: 4,
    step: 1,
    group: "资源页·云端字节",
    label: "并发传输数",
    description: "同一时刻的上传/下载任务数，与导入并发分开",
  },
  {
    id: "cloud.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    group: "资源页·云端字节",
    label: "未完成传输保留天数",
    description: "未完成上传/下载的 staging 与分片超过这个天数会被清理",
  },
];

export const HOST_CONFIG_ITEMS: HostConfigItem[] = [
  {
    id: "audit.recordReads",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    group: "审计页",
    label: "记录只读 action",
    description: "关闭时只记录写操作与被拦截的调用；打开后审计量会明显变大。",
  },
  {
    id: "audit.retentionDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 7,
    max: 3650,
    step: 1,
    group: "审计页",
    label: "审计保留天数",
    description: "超出保留期的记录在写入时惰性清理，默认 7 天，最长 3650 天。",
  },
  {
    id: "ui.homeCardMode",
    type: "string",
    uiType: "select",
    defaultValue: "standard",
    min: 0,
    max: 0,
    step: 0,
    group: "首页",
    label: "首页卡片密度",
    description: "标准卡片 / 紧凑卡片 / 列表视图；切换后立即生效，并随方案一起备份。",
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
    group: "首页",
    label: "首页置顶卡片",
    description: "最多 3 个插件 id；只影响窄屏与紧凑档的置顶区，宽档仍按栏目展示。",
  },
  {
    id: "ui.homeCardOrder",
    type: "string[]",
    uiType: "multiselect",
    defaultValue: [],
    min: 0,
    max: 0,
    step: 0,
    group: "首页",
    label: "首页卡片顺序",
    description: "插件 id 的有序列表；未列出的插件排在后面，保持原有栏目顺序。",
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
    group: "首页",
    label: "首页背景透明",
    description: "打开时首页只跟主题底层（皮肤主题下透出壁纸）；关掉后与其它页面一致，用主题底色铺满。",
  },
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
    group: "页面外观",
    label: "宿主页面呈现方式",
    description: "跟随首页 = 页面留在主内容槽里，跟随主区滚动；全屏 = 盖满整个窗口，与子插件点击后的形态一致。切换后立即生效。",
    options: [
      { value: "follow", label: "跟随首页" },
      { value: "fullscreen", label: "全屏" },
    ],
  },
  {
    id: "ui.dataPageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    group: "数据页",
    label: "数据页每页条数",
    description: "宿主「数据」页浏览表时默认每页多少行。",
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
    group: "数据页",
    label: "数据页显示系统列",
    description: "打开后主键、创建与更新时间等系统列也会列出。",
  },
  {
    id: "ui.dataIncludeDeleted",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    group: "数据页",
    label: "数据页包含已删除行",
    description: "打开后软删除的行也会出现在只读浏览里。",
  },
  {
    id: "ui.auditPageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    group: "审计页",
    label: "审计页每页条数",
    description: "审计日志页的默认分页大小，页内仍可临时切换。",
    options: PAGE_SIZE_OPTIONS,
  },
  {
    id: "ui.queuePageSize",
    type: "number",
    uiType: "select",
    defaultValue: 50,
    min: 20,
    max: 200,
    step: 1,
    group: "事件队列页",
    label: "队列每页条数",
    description: "事件队列页的默认分页大小。",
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
    group: "事件队列页",
    label: "自动刷新",
    description: "停在事件队列页时按下面的间隔轮询新事件。",
  },
  {
    id: "ui.queueRefreshSeconds",
    type: "number",
    uiType: "slider",
    defaultValue: 5,
    min: 2,
    max: 60,
    step: 1,
    group: "事件队列页",
    label: "刷新间隔（秒）",
    description: "仅在自动刷新打开时生效，改完立即按新间隔重建定时器。",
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
    group: "事件队列页",
    label: "清理保留天数",
    description: "「清理已投递」确认框里的默认天数，不会超过 365 天。",
  },
  {
    id: "automation.maxRules",
    type: "number",
    uiType: "slider",
    defaultValue: 50,
    min: 1,
    max: 500,
    step: 1,
    group: "自动化页",
    label: "规则数量上限",
    description: "保存与运行自动化规则时的硬上限，与自动化页同一份值。",
  },
  {
    id: "automation.perHour",
    type: "number",
    uiType: "slider",
    defaultValue: 60,
    min: 1,
    max: 600,
    step: 1,
    group: "自动化页",
    label: "每规则每小时上限",
    description: "同一条规则一小时内最多运行多少次。",
  },
  {
    id: "automation.allowedActions",
    type: "string[]",
    uiType: "actions",
    defaultValue: [] as string[],
    min: 0,
    max: 0,
    step: 0,
    group: "自动化页",
    label: "允许调用的 action",
    description: "留空表示不额外限制；选中的 action 才允许被自动化规则调用。",
  },


  ...RESOURCE_ITEMS,
];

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
    } else if (item.type === "string") {
      props[item.id] = { type: "string", enum: values.map(String), description: item.label };
    } else if (values.length) {
      props[item.id] = { type: "integer", enum: values, description: item.label };
    } else {
      props[item.id] = { type: "integer", minimum: item.min, maximum: item.max, description: item.label };
    }
  }
  return props;
}
