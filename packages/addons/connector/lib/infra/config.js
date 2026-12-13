/**
 * 连接器插件的配置声明与读取缓存。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按数组顺序描述，
 * configDecl() 只把它们映射成宿主统一配置中心的声明，随 registerDomain 一起登记；
 * 具体渲染、校验与存储都归宿主，插件不再自带配置表。
 *
 * 读取走 setup 注入的 api.config.values()：首次取值后缓存，宿主推送变更时失效。
 * 这里声明的默认值必须等于改动前的硬编码常量，升级后行为不变。
 */

export const DOMAIN = "connector";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  { kind: "group", id: "fetch", zh: "来源与抓取", en: "Sources" },
  { kind: "group", id: "schedule", zh: "调度与重试", en: "Scheduling" },
  { kind: "group", id: "webhook", zh: "Webhook 接收", en: "Webhook" },
  {
    kind: "item",
    id: "connector.maxItems", group: "fetch", type: "int", surface: "api", apply: "api",
    default: 5000, min: 100, max: 50000,
    zh: "单次抓取条目上限", en: "Max items per run",
    hintZh: "每次运行最多接收来源返回的多少条内容（100–50000），超出部分直接丢弃",
    hintEn: "How many items a single run may take from a source (100–50000); extra items are dropped",
  },
  {
    kind: "item",
    id: "connector.maxBackoffHours", group: "schedule", type: "int", surface: "api", apply: "api",
    default: 6, min: 1, max: 48,
    zh: "失败退避上限（小时）", en: "Max retry backoff (hours)",
    hintZh: "来源连续失败时按 60/120/240…秒指数退避，最长等这么久再试（1–48 小时）",
    hintEn: "After repeated failures the retry delay doubles from 60s; it never exceeds this cap (1–48 hours)",
  },
  {
    kind: "item",
    id: "connector.webhookMaxBodyKb", group: "webhook", type: "int", surface: "api", apply: "api",
    default: 256, min: 16, max: 4096,
    zh: "Webhook 请求体上限（KB）", en: "Webhook body limit (KB)",
    hintZh: "推送请求体超过这个大小直接返回 413，保护本机内存（16–4096 KB）",
    hintEn: "Push bodies larger than this are rejected with 413 to protect local memory (16–4096 KB)",
  },
];

/** 单个配置项的宿主声明；order 由宿主按它在 CONFIG_NODES 里的下标填。 */
function declItem(item) {
  const first = (item.values || [])[0];
  const valueType =
    item.type === "bool" ? "boolean"
      : item.type === "int" ? "number"
        : item.type === "multi" ? "string[]"
          : item.type === "enum" && first && typeof first.value === "number" ? "number"
            : "string";
  const uiType =
    item.type === "bool" ? "switch"
      : item.type === "int" ? "slider"
        : item.type === "multi" ? "multiselect"
          : item.type === "enum" ? "select"
            : "input";
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || item.hintEn || "",
    group: item.group,
    uiType: uiType,
    valueType: valueType,
    default: item.default,
  };
  if (valueType === "number") {
    if (item.min !== undefined) decl.min = item.min;
    if (item.max !== undefined) decl.max = item.max;
    decl.step = 1;
  }
  if (item.values) {
    decl.options = item.values.map(function (option) {
      return { value: valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
    });
  }
  return decl;
}

/** 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。 */
export function configDecl() {
  return {
    nodes: CONFIG_NODES.map(function (node) {
      if (node.kind === "group") {
        return { kind: "group", key: node.id, title: node.zh, parent: node.parent };
      }
      return Object.assign({ kind: "item" }, declItem(node));
    }),
  };
}

let hostApi = null;
let unsubscribe = null;
let cachedValues = null;

/** setup 时绑定 api.config；重复绑定先退订旧监听，返回退订函数。 */
export function bindHostConfig(api) {
  if (unsubscribe) {
    try { unsubscribe(); } catch (error) { /* 旧订阅已失效，忽略 */ }
  }
  unsubscribe = null;
  hostApi = api && api.config && typeof api.config.values === "function" ? api.config : null;
  cachedValues = null;
  if (hostApi && typeof hostApi.onChange === "function") {
    unsubscribe = hostApi.onChange(function () { cachedValues = null; });
  }
  return unsubscribe;
}

function defaults() {
  const values = Object.create(null);
  for (const node of CONFIG_NODES) {
    if (node.kind === "item") values[node.id] = Array.isArray(node.default) ? node.default.slice() : node.default;
  }
  return values;
}

/** 生效值：声明默认值 + 当前方案覆盖项；宿主读失败就退回默认值，不影响抓取。 */
function currentValues() {
  if (cachedValues) return cachedValues;
  const values = defaults();
  if (hostApi) {
    try {
      const live = hostApi.values();
      if (live && typeof live === "object") Object.assign(values, live);
    } catch (error) { /* 宿主配置未就绪，按默认值跑 */ }
  }
  cachedValues = values;
  return cachedValues;
}

/** 服务端读取入口；调用方只读，不要改返回值。 */
export function configValues() {
  return currentValues();
}
