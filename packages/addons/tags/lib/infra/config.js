/**
 * 标签插件的配置：声明（GROUPS/ITEMS 是唯一事实源）+ 宿主统一配置中心的读取缓存。
 *
 * 配置方案由宿主维护（host_config_scheme，按域隔离）：本插件只在 registerDomain
 * 里声明 configDecl()，setup 时 bindHostConfig(api) 拿到 api.config，
 * 读值一律走 api.config.values()（声明默认值 + 当前方案覆盖项）。
 * 插件不再自建 tag_config_scheme 表、不再写 meta 覆盖项；旧表数据由宿主在
 * 注册声明时自动迁移。读取仍然宽松：宿主值不合法时回退声明默认值并给出 warnings。
 *
 * 旧的 tags.configGet/configSet/... 保留为兼容层（deprecated），
 * execute 转调宿主 wb.configCenter*，把宿主结果原样交回旧客户端。
 */

export const DOMAIN = "tags";
export const SCHEMA_VERSION = 1;
/** 兼容层转调宿主时使用的域 id；bindHostConfig 会按 api.addon.id 校正。 */
const DEFAULT_HOST_DOMAIN = "wb-addon-tags";
/** 兼容 action 的 description 前缀。 */
const DEPRECATED = "（已由宿主配置中心接管，保留一个版本）";

const GROUPS = [
  { id: "ui", zh: "界面", en: "Interface" },
  { id: "list", zh: "列表", en: "List" },
  { id: "form", zh: "新建与重命名", en: "Create & rename" },
  { id: "stats", zh: "统计", en: "Statistics" },
  { id: "data", zh: "数据", en: "Data" },
];

const SECTIONS = [
  { value: "usage", zh: "使用分布", en: "Usage distribution" },
  { value: "top", zh: "Top 100 标签", en: "Top 100 tags" },
  { value: "types", zh: "对象类型", en: "Object types" },
  { value: "trend", zh: "使用趋势", en: "Usage trend" },
  { value: "stale", zh: "沉睡标签", en: "Dormant tags" },
  { value: "recent", zh: "最近使用", en: "Recently used" },
];

const ITEMS = [
  {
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
  {
    id: "form.maxNameLength", group: "form", type: "int", surface: "api", apply: "api", default: 64, min: 8, max: 128,
    zh: "名称长度上限", en: "Max name length",
    hintZh: "新建与重命名时允许的最大字符数（8–128）", hintEn: "Characters allowed when creating or renaming (8–128)",
  },
  {
    id: "ui.confirmDelete", group: "ui", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "删除前确认", en: "Confirm before delete",
    hintZh: "关闭后点击删除立即生效，不再出现二次确认", hintEn: "When off, delete applies immediately without a second click",
  },
  {
    id: "ui.toastDuration", group: "ui", type: "int", surface: "ui", apply: "mount", default: 2600, min: 800, max: 8000,
    zh: "提示停留时长", en: "Toast duration",
    hintZh: "操作提示的停留毫秒数（800–8000）", hintEn: "How long a toast stays, in ms (800–8000)",
  },
  {
    id: "stats.range", group: "stats", type: "enum", surface: "ui", apply: "mount", default: "30d",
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
    id: "stats.top", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 100,
    zh: "榜单条数", en: "Ranking size",
    hintZh: "清单条数（5–100），沉睡最多 20、最近使用最多 10；Top 100 标签独立显示", hintEn: "List size (5–100), dormant up to 20, recent up to 10; Top 100 tags is independent",
  },
  {
    id: "stats.staleDays", group: "stats", type: "int", surface: "api", apply: "api", default: 90, min: 7, max: 3650,
    zh: "沉睡阈值（天）", en: "Dormant after (days)",
    hintZh: "多少天未使用算沉睡（7–3650）", hintEn: "Days without use before a tag counts as dormant (7–3650)",
  },
  {
    id: "stats.staleIncludeUnused", group: "stats", type: "bool", surface: "api", apply: "api", default: true,
    zh: "沉睡含从未使用", en: "Include never-used tags",
    hintZh: "关闭后，从未使用过的标签不进入沉睡清单", hintEn: "When off, never-used tags are excluded from the dormant list",
  },
  {
    id: "stats.sections", group: "stats", type: "multi", surface: "ui", apply: "mount",
    default: SECTIONS.map(function (s) { return s.value; }),
    zh: "显示的区块", en: "Visible sections",
    hintZh: "统计页展示哪些区块；KPI 由下一项单独控制", hintEn: "Sections rendered on Stats; KPIs are controlled separately",
    values: SECTIONS,
  },
  {
    id: "stats.showKpi", group: "stats", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "显示 KPI", en: "Show KPIs",
    hintZh: "统计页顶部那排数字卡片", hintEn: "The KPI row at the top of Stats",
  },
  {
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
    id: "data.showSystemColumns", group: "data", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "显示系统列", en: "Show system columns",
    hintZh: "是否显示 rev / created_at / updated_at / deleted_at", hintEn: "Show rev / created_at / updated_at / deleted_at",
  },
  {
    id: "data.includeDeleted", group: "data", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "包含已删除行", en: "Include deleted rows",
    hintZh: "默认只显示未软删的行", hintEn: "Deleted rows are hidden by default",
  },
];

const BY_ID = Object.create(null);
for (const item of ITEMS) BY_ID[item.id] = item;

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

/**
 * 把 GROUPS/ITEMS 映射成宿主的 DomainConfigDecl；宿主注册时会校验
 * （分组必须存在、枚举必须有 options、switch/slider 的类型与默认值）。
 */
export function configDecl() {
  return {
    groups: GROUPS.map(function (group, index) {
      return { key: group.id, title: group.zh, order: index };
    }),
    items: ITEMS.map(function (item, index) {
      const decl = {
        key: item.id,
        name: item.zh,
        description: item.hintZh || "",
        group: item.group,
        uiType: uiTypeOf(item),
        valueType: valueTypeOf(item),
        order: index,
        default: item.default,
      };
      if (item.min !== undefined) decl.min = item.min;
      if (item.max !== undefined) decl.max = item.max;
      if (decl.uiType === "slider") decl.step = 1;
      if (item.values) {
        decl.options = item.values.map(function (option) {
          return { value: option.value, label: option.zh, description: option.en };
        });
      }
      return decl;
    }),
  };
}

/* ── 宿主配置句柄与读取缓存 ───────────────────────────────── */

let hostConfig = null;
let hostCall = null;
let hostDomain = DEFAULT_HOST_DOMAIN;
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
  hostCall = api && typeof api.call === "function" ? api.call.bind(api) : null;
  hostDomain = api && api.addon && api.addon.id ? String(api.addon.id) : DEFAULT_HOST_DOMAIN;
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
  for (const item of ITEMS) values[item.id] = defaultOf(item);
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
  for (const item of ITEMS) {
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
    groups: GROUPS,
    items: ITEMS.map(publicItem),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    scheme: loaded.scheme,
    schemes: [],
  };
}

/* ── 兼容 action：转调宿主 wb.configCenter* ─────────────── */

function unwrap(reply) {
  return reply && reply.result !== undefined ? reply.result : reply;
}

async function delegate(name, args) {
  if (!hostCall) throw new Error("宿主配置中心不可用（setup 未注入 api.call）：" + name);
  return unwrap(await hostCall(name, args));
}

function hostSnapshotItems(r) {
  return r && r.declared && Array.isArray(r.declared.items) ? r.declared.items : [];
}

function activeName(r) {
  return r && r.activeSchemeId ? String(r.activeSchemeId) : "默认";
}

function renderSnapshot(r) {
  const items = hostSnapshotItems(r);
  const values = (r && r.values) || {};
  const lines = ["标签配置（" + items.length + " 项，当前方案 " + activeName(r) + "）"];
  for (const item of items) lines.push("- " + item.key + " = " + JSON.stringify(values[item.key]));
  return lines.join("\n");
}

function renderChanged(r) {
  const changed = r && Array.isArray(r.changed) ? r.changed.map(function (c) { return c.key; }) : [];
  return (changed.length ? "已保存标签配置：" + changed.join(", ") + "\n" : "") + renderSnapshot(r);
}

export function registerConfigActions(api) {
  const domain = hostDomain;

  api.action("tags.configGet", {
    description: DEPRECATED + "读取标签配置；等价 wb.configCenterGet（声明、当前生效值、覆盖项与方案列表）",
    input: { type: "object", properties: {} },
    execute: async function () { return delegate("wb.configCenterGet", { domain: domain }); },
    render: renderSnapshot,
  });

  api.action("tags.configSet", {
    description: DEPRECATED + "保存一项或多项配置；等价 wb.configCenterSet（整批原子，按声明校验）",
    input: { type: "object", properties: { values: { type: "object", description: "要保存的配置项，键为配置 id、值为新值", additionalProperties: true } }, required: ["values"] },
    examples: [{ values: { "list.pageSize": 24, "stats.staleDays": 60 } }],
    execute: async function (args) { return delegate("wb.configCenterSet", { domain: domain, values: args && args.values }); },
    render: renderChanged,
  });

  api.action("tags.configReset", {
    description: DEPRECATED + "删除配置覆盖项、回到声明默认值；等价 wb.configCenterReset（keys 为空表示全部重置）",
    input: { type: "object", properties: { ids: { type: "array", items: { type: "string" }, description: "要重置的配置 id" } } },
    execute: async function (args) { return delegate("wb.configCenterReset", { domain: domain, keys: args && args.ids }); },
    render: function (r) {
      const reset = r && Array.isArray(r.reset) ? r.reset : [];
      return "已恢复默认：" + reset.join(", ") + "\n" + renderSnapshot(r);
    },
  });

  api.action("tags.configSchemeCreate", {
    description: DEPRECATED + "新建配置方案并立即启用；等价 wb.configCenterSchemeCreate（from=current 复制当前值，from=default 从默认值开始）",
    input: { type: "object", properties: { name: { type: "string", description: "方案名称，1–64 个字符" }, from: { type: "string", enum: ["current", "default"] } }, required: ["name"] },
    execute: async function (args) { return delegate("wb.configCenterSchemeCreate", { domain: domain, name: args && args.name, from: args && args.from }); },
    render: function (r) { return "已新建并启用配置方案：" + activeName(r); },
  });

  api.action("tags.configSchemeRename", {
    description: DEPRECATED + "重命名配置方案；等价 wb.configCenterSchemeRename",
    input: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } }, required: ["id", "name"] },
    execute: async function (args) { return delegate("wb.configCenterSchemeRename", { domain: domain, id: args && args.id, name: args && args.name }); },
    render: function () { return "配置方案已改名"; },
  });

  api.action("tags.configSchemeDelete", {
    description: DEPRECATED + "删除配置方案；等价 wb.configCenterSchemeDelete（删除当前方案后回到声明默认值）",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: async function (args) { return delegate("wb.configCenterSchemeDelete", { domain: domain, id: args && args.id }); },
    render: function () { return "配置方案已删除"; },
  });

  api.action("tags.configSchemeActivate", {
    description: DEPRECATED + "切换当前配置方案；等价 wb.configCenterSchemeActivate（id 传空表示回到声明默认值）",
    input: { type: "object", properties: { id: { type: "string" } } },
    execute: async function (args) {
      const raw = args && args.id;
      return delegate("wb.configCenterSchemeActivate", { domain: domain, id: raw === undefined || raw === null || raw === "" ? null : String(raw) });
    },
    render: function (r) { return r && r.activeSchemeId ? "已切换配置方案：" + activeName(r) : "已改为不使用方案（插件默认配置）"; },
  });

  api.action("tags.configOptions", {
    description: DEPRECATED + "列出可配置项、控件类型与默认值；等价 wb.configCenterGet 的 declared 部分",
    input: { type: "object", properties: {} },
    execute: async function () { return delegate("wb.configCenterGet", { domain: domain }); },
    render: function (r) {
      const items = hostSnapshotItems(r);
      const lines = ["可配置项 " + items.length + " 个（声明由宿主配置中心登记）"];
      for (const item of items) {
        const options = Array.isArray(item.options) && item.options.length
          ? "，可选 " + item.options.map(function (o) { return o.value; }).join("/")
          : "";
        lines.push("- " + item.key + "（" + item.uiType + "，" + item.valueType + "）默认 " + JSON.stringify(item.default) + options);
      }
      return lines.join("\n");
    },
  });
}

export const CONFIG_GROUPS = GROUPS;
export const CONFIG_ITEMS = ITEMS;
