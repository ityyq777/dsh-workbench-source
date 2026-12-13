/**
 * 物品插件的配置：声明（CONFIG_NODES 是唯一事实源）+ 宿主统一配置中心的读取缓存。
 *
 * 配置方案由宿主维护（host_config_scheme，按域隔离）：本插件只在 registerDomain
 * 里声明 configDecl()，setup 时 bindHostConfig(api) 拿到 api.config，
 * 读值一律走 api.config.values()（声明默认值 + 当前方案覆盖项）。
 * 插件不再自建 storage_config_scheme 表、不再写 meta 覆盖项；旧表数据由宿主在
 * 注册声明时自动迁移。读取仍然宽松：宿主值不合法时回退声明默认值并给出 warnings。
 *
 * 插件不再注册 storage.config* 兼容 action：读写只走宿主 wb.configCenter*。
 * execute 转调宿主 wb.configCenter*，把宿主结果原样交回旧客户端。
 */

export const DOMAIN = "storage";
export const SCHEMA_VERSION = 1;
const option = (value) => ({ value, zh: String(value), en: String(value) });

/**
 * 唯一事实源：分组（卡片）与配置项（行）混在一张表里，数组顺序就是宿主配置页的顺序。
 * 分组后面紧跟它的直属项；子组仍是分组，按原分组先后排列。
 *
 * 分组按「用户在配置页上会问的一个问题」切：顶层「界面 / 列表 / 数据」只做导航，
 * 每个功能面下的叶子组只放回答同一问题的条目（1–2 条），所以叶子组不再兼管两件事。
 */
export const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface" },
  // 「界面」原来的「外观与正文」「交互与提示」两组各混了两件不相干的事：页面底色与正文渲染、
  // 误删保护与库存提醒。现在按问题拆成四个并列叶子组，各自只回答一句话。
  { kind: "group", id: "ui.background", parent: "ui", zh: "页面底色", en: "Page Background" },
  {
    // 底色归属主自己：宿主进储物页时读这一项，true 才把页面外壳换成只剩主题底层。
    kind: "item",
    id: "ui.pageTransparent", group: "ui.background", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "背景透明", en: "Transparent background",
    hintZh: "打开后储物页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色",
    hintEn: "When on, the page keeps only the base layer so the skin wallpaper shows through; cards and tables keep their own background",
  },
  { kind: "group", id: "ui.body", parent: "ui", zh: "正文显示", en: "Body Display" },
  {
    kind: "item",
    id: "ui.bodyMode",
    group: "ui.body",
    type: "enum",
    default: "markdown",
    zh: "正文初始显示模式",
    en: "Initial body display mode",
    hintZh: "新挂载的描述使用此模式，每个正文块可独立切换。",
    hintEn: "Initial mode for newly mounted descriptions; each block can switch independently.",
    values: [
      { value: "markdown", zh: "Markdown 渲染", en: "Rendered Markdown" },
      { value: "text", zh: "纯文本", en: "Plain text" },
    ],
  },
  { kind: "group", id: "ui.delete", parent: "ui", zh: "删除确认", en: "Delete Confirmation" },
  {
    kind: "item",
    id: "ui.confirmDelete",
    group: "ui.delete",
    type: "bool",
    default: true,
    zh: "删除前确认",
    en: "Confirm deletion",
    hintZh: "关闭后点击删除立即生效，不再二次确认",
    hintEn: "When off, delete applies immediately without a second click",
  },
  { kind: "group", id: "ui.stock", parent: "ui", zh: "库存提醒", en: "Stock Hints" },
  {
    kind: "item",
    id: "ui.lowStockThreshold",
    group: "ui.stock",
    type: "int",
    default: 3,
    min: 0,
    max: 99,
    zh: "低库存阈值",
    en: "Low-stock threshold",
    hintZh: "数量低于该值时就地标为偏低；0 表示不提示。统计页的「偏低」计数同口径",
    hintEn: "Quantities below this are flagged in place; 0 disables the hint. Same rule for the Low count in Stats",
  },
  { kind: "group", id: "list", zh: "列表", en: "List" },
  // 记录页的两件事：一页显示多少（分页）与按什么排（排序）。「每页条数」独立成组；
  // 排序列与排序方向仍同组，因为它们回答的是同一个问题——默认按哪列、哪个方向。
  { kind: "group", id: "list.paging", parent: "list", zh: "每页条数", en: "Page Size" },
  {
    kind: "item",
    id: "list.pageSize",
    group: "list.paging",
    type: "enum",
    default: 16,
    zh: "每页条数",
    en: "Page size",
    hintZh: "记录页每页显示多少个物品",
    hintEn: "Items per page in Records",
    values: [8, 16, 24, 32, 48].map(option),
  },
  { kind: "group", id: "list.sort", parent: "list", zh: "排序规则", en: "Sort Rules" },
  {
    kind: "item",
    id: "list.sortColumn",
    group: "list.sort",
    type: "enum",
    default: "update_time",
    zh: "默认排序列",
    en: "Sort column",
    hintZh: "打开记录页时默认按哪一列排序",
    hintEn: "Column sorted by default in Records",
    values: ["update_time", "create_time", "name", "brand", "stock", "location"].map(option),
  },
  {
    kind: "item",
    id: "list.sortOrder",
    group: "list.sort",
    type: "enum",
    default: "desc",
    zh: "排序方向",
    en: "Sort order",
    hintZh: "升序或降序",
    hintEn: "Ascending or descending",
    values: ["asc", "desc"].map(option),
  },
  { kind: "group", id: "data", zh: "数据", en: "Data" },
  // 数据视图同理：分页与「显示哪些行列」是两件事。后一组把「含已删除」与「系统列」放在一起，
  // 因为它们回答的是同一个问题——这张表里哪些行、哪些列要出现。
  { kind: "group", id: "data.paging", parent: "data", zh: "每页行数", en: "Rows Per Page" },
  {
    kind: "item",
    id: "data.pageSize",
    group: "data.paging",
    type: "enum",
    default: 50,
    zh: "数据每页条数",
    en: "Data page size",
    hintZh: "「数据」视图默认每页显示多少行",
    hintEn: "Default rows per page in the Data view",
    values: [10, 25, 50, 100, 200].map(option),
  },
  { kind: "group", id: "data.columns", parent: "data", zh: "可见行列", en: "Visible Rows & Columns" },
  {
    kind: "item",
    id: "data.includeDeleted",
    group: "data.columns",
    type: "bool",
    default: false,
    zh: "包含已删除行",
    en: "Include deleted",
    hintZh: "默认只显示未软删的行",
    hintEn: "Deleted rows are hidden by default",
  },
  {
    kind: "item",
    id: "data.showSystemColumns",
    group: "data.columns",
    type: "bool",
    default: false,
    zh: "显示系统列",
    en: "System columns",
    hintZh: "是否显示 rev / created_at / updated_at / deleted_at",
    hintEn: "Show rev / created_at / updated_at / deleted_at",
  },
  // surface/apply 原本由旧 ITEMS 表末尾的 map 统一补默认值，合并后保持同样的兜底顺序（节点自带值优先）。
].map((node) => (node.kind === "item" ? { surface: "ui", apply: "mount", ...node } : node));

const BY_ID = Object.create(null);
for (const node of CONFIG_NODES) {
  if (node.kind === "item") BY_ID[node.id] = node;
}

/** 旧 type → 宿主控件类型。 */
function uiTypeOf(item) {
  if (item.type === "bool") return "switch";
  if (item.type === "int") return "slider";
  if (item.type === "enum") return "select";
  if (item.type === "multi") return "multiselect";
  if (item.type === "string") return item.maxLength !== undefined && item.maxLength > 200 ? "textarea" : "input";
  return "input";
}

/** 旧 type → 宿主值类型；数字枚举（如每页条数）的值类型仍是 number。 */
function valueTypeOf(item) {
  if (item.type === "bool") return "boolean";
  if (item.type === "int") return "number";
  if (item.type === "multi") return "string[]";
  if (item.type === "enum") {
    const first = item.values && item.values[0];
    return first && typeof first.value === "number" ? "number" : "string";
  }
  return "string";
}

/** 把一条配置项节点映射成宿主的配置项声明；order 由宿主按节点下标填。 */
function declItem(item) {
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
    group: item.group,
    uiType: uiTypeOf(item),
    valueType: valueTypeOf(item),
    default: item.default,
  };
  if (item.min !== undefined) decl.min = item.min;
  if (item.max !== undefined) decl.max = item.max;
  if (item.values) {
    decl.options = item.values.map(function (o) {
      return { value: o.value, label: o.zh, description: o.en };
    });
  }
  // 条件展示由宿主统一执行：声明里写依赖，页面不再逐处手写判断。
  if (item.condition) decl.condition = item.condition;

  return decl;
}

/**
 * 把 CONFIG_NODES 映射成宿主的 DomainConfigDecl（统一节点数组）；宿主注册时会校验
 * （分组必须存在、parent 必须指向本域分组且不成环、枚举必须有 options、
 * switch/slider 的类型与默认值），并按下标填 order。
 */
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

/* ── 宿主配置句柄与读取缓存 ───────────────────────────────── */

let hostConfig = null;
let hostUnsubscribe = null;
let cachedValues = null;

/** setup 时调用：绑定 api.config / api.call，并订阅本域变更以清缓存。 */
export function bindHostConfig(api) {
  if (hostUnsubscribe) {
    try { hostUnsubscribe(); } catch (e) { /* 旧订阅已失效 */ }
    hostUnsubscribe = null;
  }
  const config = api && api.config && typeof api.config.values === "function" ? api.config : null;
  hostConfig = config;
  cachedValues = null;
  if (hostConfig && typeof hostConfig.onChange === "function") {
    hostUnsubscribe = hostConfig.onChange(function () { cachedValues = null; });
  }
  return hostConfig !== null;
}

function defaultOf(item) {
  return Array.isArray(item.default) ? item.default.slice() : item.default;
}

/** 声明默认值 ← 宿主 api.config.values()；未绑定宿主时只用声明默认值（测试/降级）。 */
function effectiveValues() {
  if (cachedValues) return cachedValues;
  const values = Object.create(null);
  for (const item of CONFIG_ITEMS) values[item.id] = defaultOf(item);
  if (hostConfig) {
    let live = null;
    try { live = hostConfig.values(); } catch (e) { live = null; }
    if (live && typeof live === "object") {
      for (const id of Object.keys(live)) {
        if (BY_ID[id] && live[id] !== undefined) values[id] = live[id];
      }
    }
  }
  cachedValues = values;
  return values;
}

function currentScheme() {
  if (!hostConfig || typeof hostConfig.scheme !== "function") return null;
  try { return hostConfig.scheme(); } catch (e) { return null; }
}

function optionsOf(item) {
  return (item.values || []).map(function (o) {
    return { value: o.value, zh: o.zh, en: o.en };
  });
}

function publicItem(item) {
  const out = {
    id: item.id, group: item.group, surface: item.surface, apply: item.apply,
    type: item.type, default: item.default, zh: item.zh, en: item.en,
    hintZh: item.hintZh || "", hintEn: item.hintEn || "",
  };
  if (item.values) out.options = optionsOf(item);
  if (item.min !== undefined) out.min = item.min;
  if (item.max !== undefined) out.max = item.max;
  return out;
}

/** 校验并规整一个值；失败时抛错（消息里带 id 与原因）。读取阶段用它兜底。 */
export function coerceValue(item, raw) {
  if (!item) throw new Error("未知配置项：" + String(raw));
  const label = item.id;
  if (raw === undefined) throw new Error("配置项缺少值：" + label);
  if (item.type === "bool") {
    if (typeof raw !== "boolean") throw new Error(label + " 需要布尔值");
    return raw;
  }
  if (item.type === "int") {
    const n = Number(raw);
    if (!Number.isInteger(n)) throw new Error(label + " 需要整数");
    if (item.min !== undefined && n < item.min) throw new Error(label + " 不能小于 " + item.min);
    if (item.max !== undefined && n > item.max) throw new Error(label + " 不能大于 " + item.max);
    return n;
  }
  if (item.type === "enum") {
    const allowed = (item.values || []).map(function (o) { return o.value; });
    if (allowed.indexOf(raw) < 0) throw new Error(label + " 取值非法：" + JSON.stringify(raw));
    return raw;
  }
  if (item.type === "multi") {
    if (!Array.isArray(raw)) throw new Error(label + " 需要数组");
    const allowed = (item.values || []).map(function (o) { return o.value; });
    const seen = [];
    for (const v of raw) {
      if (allowed.indexOf(v) < 0) throw new Error(label + " 含非法取值：" + JSON.stringify(v));
      if (seen.indexOf(v) < 0) seen.push(v);
    }
    return seen;
  }
  if (item.type === "string") {
    if (typeof raw !== "string") throw new Error(label + " 需要字符串");
    const max = item.maxLength || 200;
    if (raw.length > max) throw new Error(label + " 不能超过 " + max + " 个字符");
    return raw;
  }
  throw new Error(label + " 的类型不受支持：" + item.type);
}

/** 多选允许显式清空（宿主侧已校验），其余都走 coerceValue。 */
function readValue(item, raw) {
  if (item.type === "multi" && Array.isArray(raw) && raw.length === 0) return [];
  return coerceValue(item, raw);
}

/**
 * 读取配置：声明默认值 ← 宿主当前生效值，再附 warnings。
 * 宿主返回的值不合法时回退默认并记一条 warning，不抛错。
 */
export function loadConfig(_db) {
  const live = effectiveValues();
  const values = Object.create(null);
  const overrides = Object.create(null);
  const warnings = [];
  for (const item of CONFIG_ITEMS) {
    const fallback = defaultOf(item);
    const raw = Object.prototype.hasOwnProperty.call(live, item.id) ? live[item.id] : undefined;
    if (raw === undefined || raw === null) {
      values[item.id] = fallback;
      continue;
    }
    try {
      values[item.id] = readValue(item, raw);
    } catch (e) {
      warnings.push({ code: "config_invalid", id: item.id, message: String((e && e.message) || e) + "，已回退默认" });
      values[item.id] = fallback;
    }
    if (JSON.stringify(values[item.id]) !== JSON.stringify(fallback)) overrides[item.id] = values[item.id];
  }
  return { values: values, overrides: overrides, warnings: warnings, scheme: currentScheme() };
}

export function configValues(_db) {
  return loadConfig(_db).values;
}

/**
 * 旧版配置快照的兼容结构（旧调用点/test 用）。方案列表归宿主所有，
 * 需要时调 wb.configCenterGet；这里只给本机读到的当前方案。
 */
export function configState(_db) {
  const loaded = loadConfig(_db);
  return {
    domain: DOMAIN,
    schemaVersion: SCHEMA_VERSION,
    groups: CONFIG_GROUPS,
    items: CONFIG_ITEMS.map(publicItem),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    scheme: loaded.scheme,
    schemes: [],
  };
}

// 旧调用点（configState / 单测）仍按 GROUPS、ITEMS 的形状读：这里只是 CONFIG_NODES 的两种投影。
export const CONFIG_GROUPS = CONFIG_NODES.filter((node) => node.kind === "group").map(function (node) {
  const group = { id: node.id, zh: node.zh, en: node.en };
  if (node.parent) group.parent = node.parent;
  return group;
});

export const CONFIG_ITEMS = CONFIG_NODES.filter((node) => node.kind === "item").map(function (node) {
  const item = Object.assign({}, node);
  delete item.kind;
  return item;
});
