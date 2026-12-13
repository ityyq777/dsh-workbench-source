/**
 * 标签插件的配置：声明（CONFIG_NODES 是唯一事实源）+ 宿主统一配置中心的读取缓存。
 *
 * 配置方案由宿主维护（host_config_scheme，按域隔离）：本插件只在 registerDomain
 * 里声明 configDecl()，setup 时 bindHostConfig(api) 拿到 api.config，
 * 读值一律走 api.config.values()（声明默认值 + 当前方案覆盖项）。
 * 插件不再自建 tag_config_scheme 表、不再写 meta 覆盖项；旧表数据由宿主在
 * 注册声明时自动迁移。读取仍然宽松：宿主值不合法时回退声明默认值并给出 warnings。
 *
 * 插件不再注册 tags.config* 兼容 action：旧客户端与 agent 直接调宿主 wb.configCenter*，
 * 本文件只保留声明、读取缓存与（测试/内部排查用的）旧快照结构。
 */

export const DOMAIN = "tags";
export const SCHEMA_VERSION = 1;

/** 「统计」页可显示的区块：既是 stats.sections 的候选取值，也是它的默认值来源。 */
const SECTIONS = [
  { value: "usage", zh: "使用分布", en: "Usage distribution" },
  { value: "top", zh: "Top 100 标签", en: "Top 100 tags" },
  { value: "types", zh: "对象类型", en: "Object types" },
  { value: "trend", zh: "使用趋势", en: "Usage trend" },
  { value: "stale", zh: "沉睡标签", en: "Dormant tags" },
  { value: "recent", zh: "最近使用", en: "Recently used" },
];

/**
 * 配置节点：组=卡片、项=行，宿主按数组顺序渲染。
 * 顶层入口收敛为「界面 / 列表 / 统计 / 数据表」四个，子分组 id 用「父组.含义」；
 * 数组里按原分组先后排列，每个组节点后面紧跟它的直属项（项的 group 指向所属组，子分组用 parent 挂父组）。
 * 每个分组直接承载的条目不超过 3 条：界面按页面外观 / 操作反馈 / 新建与重命名拆，
 * 统计按默认范围与榜单 / 展示内容 / 沉睡标签拆；只挂一个子组的容器不再空点一层。
 */
const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface" },
  { kind: "group", id: "ui.page", zh: "页面外观", en: "Page appearance", parent: "ui" },
  {
    kind: "item",
    // 底色归属主自己：宿主进标签页时读这一项，true 才把页面外壳换成只剩主题底层。
    id: "ui.pageTransparent", group: "ui.page", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "背景透明", en: "Transparent background",
    hintZh: "打开后标签页只留主题底层，皮肤壁纸透出来；卡片与表格仍有自己的底色",
    hintEn: "When on, the page keeps only the base layer so the skin wallpaper shows through; cards and tables keep their own background",
  },
  { kind: "group", id: "ui.feedback", zh: "操作反馈", en: "Action feedback", parent: "ui" },
  {
    kind: "item",
    id: "ui.confirmDelete", group: "ui.feedback", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "删除前确认", en: "Confirm before delete",
    hintZh: "关闭后点击删除立即生效，不再出现二次确认", hintEn: "When off, delete applies immediately without a second click",
  },
  {
    kind: "item",
    id: "ui.toastDuration", group: "ui.feedback", type: "int", surface: "ui", apply: "mount", default: 2600, min: 800, max: 8000,
    zh: "提示停留时长", en: "Toast duration",
    hintZh: "操作提示的停留毫秒数（800–8000）", hintEn: "How long a toast stays, in ms (800–8000)",
  },
  { kind: "group", id: "form", zh: "新建与重命名", en: "Create & rename", parent: "ui" },
  {
    kind: "item",
    id: "form.maxNameLength", group: "form", type: "int", surface: "api", apply: "api", default: 64, min: 8, max: 128,
    zh: "名称长度上限", en: "Max name length",
    hintZh: "新建与重命名时允许的最大字符数（8–128）", hintEn: "Characters allowed when creating or renaming (8–128)",
  },
  { kind: "group", id: "list", zh: "列表", en: "List" },
  {
    kind: "item",
    id: "list.pageSize", group: "list", type: "enum", surface: "ui", apply: "mount", default: 18,
    zh: "每页条数", en: "Page size",
    hintZh: "记录页每页显示多少个标签", hintEn: "Tags per page in Records",
    values: [
      { value: 12, zh: "12 个", en: "12" },
      { value: 18, zh: "18 个", en: "18" },
      { value: 24, zh: "24 个", en: "24" },
      { value: 36, zh: "36 个", en: "36" },
      { value: 48, zh: "48 个", en: "48" },
    ],
  },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics" },
  { kind: "group", id: "stats.defaults", zh: "默认范围与榜单", en: "Range & ranking", parent: "stats" },
  {
    kind: "item",
    id: "stats.range", group: "stats.defaults", type: "enum", surface: "ui", apply: "mount", default: "30d",
    zh: "默认时间范围", en: "Default range",
    hintZh: "打开统计页时默认选择的时间范围", hintEn: "Range selected when opening Stats",
    values: [
      { value: "7d", zh: "近 7 天", en: "7 days" },
      { value: "30d", zh: "近 30 天", en: "30 days" },
      { value: "90d", zh: "近 90 天", en: "90 days" },
      { value: "365d", zh: "近 1 年", en: "1 year" },
      { value: "all", zh: "全部", en: "All" },
    ],
  },
  {
    kind: "item",
    id: "stats.top", group: "stats.defaults", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 100,
    zh: "榜单条数", en: "Ranking size",
    hintZh: "清单条数（5–100），沉睡最多 20、最近使用最多 10；Top 100 标签独立显示", hintEn: "List size (5–100), dormant up to 20, recent up to 10; Top 100 tags is independent",
  },
  { kind: "group", id: "stats.display", zh: "展示内容", en: "Displayed content", parent: "stats" },
  {
    kind: "item",
    id: "stats.sections", group: "stats.display", type: "multi", surface: "ui", apply: "mount",
    default: SECTIONS.map(function (s) { return s.value; }),
    zh: "显示的区块", en: "Visible sections",
    hintZh: "统计页展示哪些区块；KPI 由下一项单独控制", hintEn: "Sections rendered on Stats; KPIs are controlled separately",
    values: SECTIONS,
  },
  {
    kind: "item",
    id: "stats.showKpi", group: "stats.display", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "显示 KPI", en: "Show KPIs",
    hintZh: "统计页顶部那排数字卡片", hintEn: "The KPI row at the top of Stats",
  },
  { kind: "group", id: "stats.stale", zh: "沉睡标签", en: "Dormant tags", parent: "stats" },
  {
    kind: "item",
    id: "stats.staleDays", condition: { dependent_config_key: "stats.sections", condition_value: "stale" }, group: "stats.stale", type: "int", surface: "api", apply: "api", default: 90, min: 7, max: 3650,
    zh: "沉睡阈值（天）", en: "Dormant after (days)",
    hintZh: "多少天未使用算沉睡（7–3650）", hintEn: "Days without use before a tag counts as dormant (7–3650)",
  },
  {
    kind: "item",
    id: "stats.staleIncludeUnused", condition: { dependent_config_key: "stats.sections", condition_value: "stale" }, group: "stats.stale", type: "bool", surface: "api", apply: "api", default: true,
    zh: "沉睡含从未使用", en: "Include never-used tags",
    hintZh: "关闭后，从未使用过的标签不进入沉睡清单", hintEn: "When off, never-used tags are excluded from the dormant list",
  },
  { kind: "group", id: "data", zh: "数据表", en: "Data table" },
  {
    kind: "item",
    id: "data.pageSize", group: "data", type: "enum", surface: "ui", apply: "mount", default: 50,
    zh: "数据页每页条数", en: "Data rows per page",
    hintZh: "「数据」视图默认每页显示多少行", hintEn: "Default rows per page in the Data view",
    values: [
      { value: 10, zh: "10 行", en: "10" },
      { value: 25, zh: "25 行", en: "25" },
      { value: 50, zh: "50 行", en: "50" },
      { value: 100, zh: "100 行", en: "100" },
      { value: 200, zh: "200 行", en: "200" },
    ],
  },
  {
    kind: "item",
    id: "data.showSystemColumns", group: "data", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "显示系统列", en: "Show system columns",
    hintZh: "是否显示 rev / created_at / updated_at / deleted_at", hintEn: "Show rev / created_at / updated_at / deleted_at",
  },
  {
    kind: "item",
    id: "data.includeDeleted", group: "data", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "包含已删除行", en: "Include deleted rows",
    hintZh: "默认只显示未软删的行", hintEn: "Deleted rows are hidden by default",
  },
];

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

/** 把一条配置项节点映射成宿主声明项；order 由宿主按 nodes 数组下标填。 */
function declItem(node) {
  const decl = {
    key: node.id,
    name: node.zh,
    description: node.hintZh || "",
    group: node.group,
    uiType: uiTypeOf(node),
    valueType: valueTypeOf(node),
    default: node.default,
  };
  if (node.min !== undefined) decl.min = node.min;
  if (node.max !== undefined) decl.max = node.max;
  if (decl.uiType === "slider") decl.step = 1;
  if (node.values) {
    decl.options = node.values.map(function (option) {
      return { value: option.value, label: option.zh, description: option.en };
    });
  }
  // 条件展示由宿主统一执行：声明里写依赖，页面不再逐处手写判断。
  if (node.condition) decl.condition = node.condition;

  return decl;
}

/**
 * 把 CONFIG_NODES 映射成宿主的 DomainConfigDecl：组节点给分组声明、项节点给配置项声明，
 * 宿主按 nodes 数组顺序渲染（order 由它按下标填）。宿主注册时会校验
 * （分组必须存在、枚举必须有 options、switch/slider 的类型与默认值）。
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

/**
 * 组 / 项视图：不再另立事实表，一律由 CONFIG_NODES 过滤派生，顺序与数组一致。
 * 组=卡片、项=行，宿主按 nodes 数组顺序渲染。
 */
export const CONFIG_GROUPS = CONFIG_NODES.filter(function (node) { return node.kind === "group"; })
  .map(function (node) { const copy = Object.assign({}, node); delete copy.kind; return copy; });
export const CONFIG_ITEMS = CONFIG_NODES.filter(function (node) { return node.kind === "item"; })
  .map(function (node) { const copy = Object.assign({}, node); delete copy.kind; return copy; });
