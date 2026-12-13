/**
 * 日历插件的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：一棵树同时描述分组（卡片）与配置项（行）：分组带 children，
 * 子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain
 * 一起登记。读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），
 * 默认值仍留在本文件——默认值与改造前的硬编码常量一致，升级后行为不变。
 */

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

export const DOMAIN = "calendar";

// 分组按「默认值 / 日程视图」两段组织：前者影响新建事件与服务端兜底，后者只影响桌面日程页的铺法。
export const CONFIG_NODES = [
  { kind: "group", id: "defaults", zh: "默认值", en: "Defaults",
    children: [
      {
        kind: "item",
        id: "calendar.defaultDuration",
        type: "int",
        surface: "ui",
        apply: "mount",
        default: 60,
        min: 5,
        max: 480,
        zh: "默认事件时长（分钟）",
        en: "Default event duration (minutes)",
        hintZh: "新建日程时默认的事件长度，单位分钟（5–480）。快速录入面板把它预填进「时长」输入框；日程页的新建表单不显示时长，直接用它在开始时间上算出结束时间，接口或备份只给了开始时间时也按它补全。\n设 15–30 分钟适合会议、提醒这类碎片安排，设 120–480 分钟适合培训、评审这类占半天的大块安排。",
        hintEn: "Default length of a new event, in minutes (5–480). The quick-create panel prefills its Minutes field with it; the agenda page form has no duration field and simply adds it to the start time, and server-side creation or import fills a missing end time the same way.\nUse 15–30 minutes for meetings and reminders, or 120–480 for half-day blocks such as training or reviews.",
      },
    ],
  },
  { kind: "group", id: "views", zh: "日程视图", en: "Agenda views",
    children: [
      {
        kind: "item",
        id: "calendar.upcomingDays",
        type: "int",
        surface: "ui",
        apply: "mount",
        default: 14,
        min: 1,
        max: 60,
        zh: "日程页未来天数",
        en: "Upcoming days on the agenda page",
        hintZh: "日程页从今天起往后铺多少天的日期分栏（1–60），另外固定保留一行「昨天」用来接住仍在进行的跨天日程；日历列表页不受这一项影响。\n设为 1–3 天得到紧凑的近日视图，调到 30–60 天可以一次看完一两个月的安排，代价是页面变得很长，要往下滚动很久。",
        hintEn: "How many day columns the agenda page lays out from today (1–60); a fixed yesterday row is added to catch multi-day events still running, and the calendar list page is unaffected.\n1–3 days gives a compact near-term view, while 30–60 shows one or two months at once, at the cost of a much longer page to scroll through.",
      },
    ],
  },
];

/**
 * 旧 type 映射：enum 的 valueType 由选项值的实际类型决定（数字枚举保持 number）。
 * 与宿主配置中心的 uiType/valueType 一一对应，配置页据此选共享控件。
 */
function valueTypeOf(item) {
  if (item.type === "bool") return "boolean";
  if (item.type === "int") return "number";
  if (item.type === "multi") return "string[]";
  if (item.type === "enum") {
    const first = (item.values || [])[0];
    return first && typeof first.value === "number" ? "number" : "string";
  }
  return "string";
}

function uiTypeOf(item) {
  if (item.type === "bool") return "switch";
  if (item.type === "int") return "slider";
  if (item.type === "multi") return "multiselect";
  if (item.type === "enum") return "select";
  return item.longText ? "textarea" : "input";
}

/** 单个配置项的声明；order 由宿主按它在声明树里的深度优先位置填。 */
function declItem(item) {
  const valueType = valueTypeOf(item);
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || item.hintEn || "",
    uiType: uiTypeOf(item),
    valueType: valueType,
    default: item.default,
  };
  if (valueType === "number") {
    if (item.min !== undefined) decl.min = item.min;
    if (item.max !== undefined) decl.max = item.max;
    decl.step = 1;
  }
  if (valueType === "string") {
    if (item.minLength !== undefined) decl.minLength = item.minLength;
    if (item.maxLength !== undefined) decl.maxLength = item.maxLength;
  }
  if (item.values) {
    decl.options = item.values.map(function (option) {
      return { value: valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
    });
  }
  return decl;
}

/**
 * 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。
 * 树原样交给宿主，parent / group / order 由宿主按深度优先顺序一次性推导。
 */
export function configDecl() {
  return { nodes: configDeclNodes(CONFIG_NODES, declItem) };
}


// ---- 宿主配置句柄与生效值缓存 ----

let hostApi = null;
let hostUnsubscribe = null;
let cachedValues = null;

/**
 * 绑定宿主配置句柄：api.config 提供 values()/scheme()/onChange(cb)。
 * 变更事件只清缓存，下一次读取自然拿到新值；返回退订函数便于测试清理。
 */
export function bindHostConfig(api) {
  // 重复绑定（测试或热重载）时先退掉旧订阅，避免旧句柄继续接收通知。
  if (typeof hostUnsubscribe === "function") {
    try { hostUnsubscribe(); } catch { /* 旧订阅已失效 */ }
  }
  hostUnsubscribe = null;
  hostApi = api && api.config && typeof api.config.values === "function" ? api.config : null;
  cachedValues = null;
  if (!hostApi || typeof hostApi.onChange !== "function") return null;
  hostUnsubscribe = hostApi.onChange(function () { cachedValues = null; });
  return typeof hostUnsubscribe === "function" ? hostUnsubscribe : null;
}

function defaults() {
  const values = Object.create(null);
  for (const item of flattenConfigNodes(CONFIG_NODES).items) {
    values[item.id] = item.default;
  }
  return values;
}

/** 生效值：声明默认值 + 当前方案覆盖项，由宿主计算；这里只缓存一次。 */
function currentValues() {
  if (cachedValues) return cachedValues;
  const values = defaults();
  let live = null;
  if (hostApi) {
    try { live = hostApi.values(); } catch { live = null; }
  }
  if (live && typeof live === "object") Object.assign(values, live);
  cachedValues = values;
  return cachedValues;
}

/** 读取配置。保留 values/overrides/warnings/scheme 结构，覆盖项与方案元数据归宿主。 */
export function loadConfig() {
  const scheme = hostApi && typeof hostApi.scheme === "function" ? hostApi.scheme() : null;
  return {
    values: Object.assign(Object.create(null), currentValues()),
    overrides: Object.create(null),
    warnings: [],
    scheme: scheme ? { id: String(scheme.id), name: String(scheme.name) } : null,
  };
}

export function configValues() {
  return loadConfig().values;
}
