/**
 * 工资插件的配置声明与读取缓存。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按数组顺序描述，
 * configDecl() 只把它们映射成宿主统一配置中心的声明，随 registerDomain 一起登记；
 * 渲染、校验与存储都归宿主，插件不再自带配置表。
 *
 * 读取走 setup 注入的 api.config.values()：首次取值后缓存，宿主推送变更时失效。
 * 这里声明的默认值必须等于改动前的行为（2 位小数、按到账月统计、最近 8 个季度），
 * 升级后统计结果不变。
 */

export const DOMAIN = "salary";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  { kind: "group", id: "calc", zh: "金额计算", en: "Calculation" },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics" },
  {
    kind: "item",
    id: "salary.roundDigits", group: "calc", type: "int", surface: "api", apply: "api",
    default: 2, min: 0, max: 4,
    zh: "金额小数位", en: "Decimal places",
    hintZh: "金额与百分比保留几位小数（0–4）；人民币用 2 位，日元这类无小数币种可设为 0",
    hintEn: "Decimal places kept for amounts and percentages (0–4); use 0 for currencies without minor units",
  },
  {
    kind: "item",
    id: "salary.defaultBasis", group: "stats", type: "enum", surface: "api", apply: "api",
    default: "arrival",
    zh: "默认统计口径", en: "Default basis",
    hintZh: "打开统计页时默认按发薪（到账）日期还是工资所属期聚合",
    hintEn: "Whether Stats aggregates by pay date or by income period by default",
    values: [
      { value: "arrival", zh: "按到账月", en: "By pay date" },
      { value: "income", zh: "按所属月", en: "By income period" },
    ],
  },
  {
    kind: "item",
    id: "salary.quarterWindow", group: "stats", type: "int", surface: "api", apply: "api",
    default: 8, min: 2, max: 40,
    zh: "季度折线跨度", en: "Quarterly window",
    hintZh: "统计页季度折线展示最近多少个有记录的季度（2–40）",
    hintEn: "How many of the latest quarters with records the trend chart shows (2–40)",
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

/** 生效值：声明默认值 + 当前方案覆盖项；宿主读失败就退回默认值，不影响已有记录。 */
function currentValues() {
  if (cachedValues) return cachedValues;
  const values = defaults();
  if (hostApi) {
    try {
      const live = hostApi.values();
      if (live && typeof live === "object") Object.assign(values, live);
    } catch (error) { /* 宿主配置未就绪，按默认值算 */ }
  }
  cachedValues = values;
  return cachedValues;
}

/** 服务端读取入口；调用方只读，不要改返回值。 */
export function configValues() {
  return currentValues();
}
