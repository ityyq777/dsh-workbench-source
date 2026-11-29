/**
 * 任务插件的配置项：白名单声明 + 宿主统一配置中心的读缓存。
 *
 * 配置的定义（ITEMS/GROUPS）仍是本文件里的唯一事实源，但「配置方案」的存储、
 * 校验与写入全部交给宿主：registerDomain 时用 configDecl() 声明，宿主登记到
 * host_config_scheme，并按 `configScheme.<业务域>.active` 决定本机当前方案。
 * 因此本文件不再建表、不再读写 meta 覆盖项、也不再做方案 CRUD。
 *
 * 读取路径是 `api.config.values()` 的本地缓存：首次读取时整份取回并按声明校验
 * 一次（越界/坏值回退默认并记 warning，与旧行为一致），宿主 onChange 时失效。
 * 旧配置 action（tasks.configGet 等）保留为兼容层，转调 wb.configCenter*。
 */

export const DOMAIN = "tasks";
export const SCHEMA_VERSION = 1;
// 宿主配置中心按业务域 id（registerDomain 的 id）索引，不是这里的 DOMAIN 简名；
// 旧配置表迁移也用同一个 id 推短名（wb-addon-tasks → task_config_scheme）。
const DEFAULT_HOST_DOMAIN = "wb-addon-tasks";

const GROUPS = [
  { id: "ui", zh: "界面", en: "Interface" },
  { id: "list", zh: "列表", en: "List" },
  { id: "form", zh: "新建", en: "Create" },
  { id: "stats", zh: "统计", en: "Statistics" },
  { id: "data", zh: "数据", en: "Data" },
];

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

const ITEMS = [
  {
    id: "ui.bodyMode", group: "ui", type: "enum", surface: "ui", apply: "mount", default: "markdown",
    zh: "正文显示模式", en: "Body display mode",
    hintZh: "任务正文初始模式；每块可独立临时切换，默认 Markdown；储物描述仍跟随此配置", hintEn: "Initial task body mode (Markdown by default); each block can toggle independently. Storage descriptions follow this setting",
    values: [{ value: "markdown", zh: "Markdown", en: "Markdown" }, { value: "text", zh: "纯文本", en: "Plain text" }],
  },
  {
    id: "ui.defaultPreset", group: "ui", type: "enum", surface: "ui", apply: "mount", default: "",
    zh: "默认快捷筛选", en: "Default quick filter",
    hintZh: "打开记录页时自动套用的快捷查询预设；「全部」表示不套用（有会话筛选记忆时以记忆为准）",
    hintEn: "Quick filter applied when Records opens; All means none (session memory wins when present)",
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
    id: "ui.expandDepth", group: "ui", type: "int", surface: "ui", apply: "mount", default: 2, min: 0, max: 9,
    zh: "默认展开层级", en: "Default tree depth",
    hintZh: "左侧任务树初始展开到第几层（0 只展开根）", hintEn: "Initial tree depth (0 = root only)",
  },
  {
    id: "list.pageSize", group: "list", type: "enum", surface: "ui", apply: "mount", default: 12,
    zh: "每页条数", en: "Page size",
    hintZh: "记录页每页显示多少条", hintEn: "Rows per page in Records",
    values: [
      { value: 6, zh: "6 条", en: "6" },
      { value: 12, zh: "12 条", en: "12" },
      { value: 24, zh: "24 条", en: "24" },
      { value: 48, zh: "48 条", en: "48" },
    ],
  },
  {
    id: "list.sort", group: "list", type: "enum", surface: "ui", apply: "mount", default: "auto",
    zh: "默认排序", en: "Default sort",
    hintZh: "auto 表示沿用记录页的默认排序", hintEn: "auto keeps the default Records order",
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
  {
    id: "form.defaultPriority", group: "form", type: "int", surface: "ui", apply: "mount", default: 1, min: 0, max: 10,
    zh: "默认优先级", en: "Default priority",
    hintZh: "新建任务表单里的初始优先级", hintEn: "Initial priority in the create form",
  },
  {
    id: "form.defaultDifficulty", group: "form", type: "int", surface: "ui", apply: "mount", default: 0, min: 0, max: 5,
    zh: "默认难度", en: "Default difficulty",
    hintZh: "兼容旧配置；新建任务默认未设置（0），请按实际改动填写", hintEn: "Legacy setting; new tasks start unset (0), assess the actual change",
  },
  {
    id: "form.defaultTargetOffset", group: "form", type: "int", surface: "ui", apply: "mount", default: 0, min: -365, max: 365,
    zh: "目标日期偏移", en: "Target date offset",
    hintZh: "新建表单的目标日期相对今天的天数，0 表示当天", hintEn: "Target date offset in days from today (0 = today)",
  },
  {
    id: "form.autoCreateTags", group: "form", type: "bool", surface: "api", apply: "api", default: true,
    zh: "自动创建未知标签", en: "Auto-create unknown tags",
    hintZh: "关闭后，写入任务时遇到不存在的标签名会直接报错", hintEn: "When off, unknown tag names cause an error instead of being created",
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
    id: "stats.top", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 20,
    zh: "榜单条数", en: "Ranking size",
    hintZh: "排行/清单最多显示多少条（5–20）", hintEn: "Rows shown in rankings and lists (5–20)",
  },
  {
    id: "stats.weekStartsOn", group: "stats", type: "enum", surface: "api", apply: "api", default: 1,
    zh: "每周起始日", en: "Week starts on",
    hintZh: "按周分桶时，一周从哪天开始", hintEn: "First day of week when bucketing by week",
    values: [
      { value: 1, zh: "周一", en: "Monday" },
      { value: 0, zh: "周日", en: "Sunday" },
    ],
  },
  {
    id: "stats.sections", group: "stats", type: "multi", surface: "ui", apply: "mount",
    default: SECTIONS.map((s) => s.value),
    zh: "显示的区块", en: "Visible sections",
    hintZh: "统计页展示哪些区块；KPI 由下一项单独控制", hintEn: "Sections rendered on Stats; KPIs are controlled separately",
    values: SECTIONS,
    // 5.2.15 把三张最近清单卡并成一张「最近任务」：旧值里的三个 id 迁移到 recent，避免整项回退默认。
    // 5.2.21 删除与事件趋势重复的旧「新增/完成/到期趋势」卡：旧值 trend 迁到 eventTrend，
    // 否则整项会被判成非法取值并回退默认，用户失去其它区块的开关。
    aliases: { recentPublish: "recent", recentDone: "recent", recentShutdown: "recent", trend: "eventTrend" },
  },
  {
    id: "stats.recentPublishLimit", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
    zh: "最近发布条数", en: "Recently published rows",
    hintZh: "「最近发布」区块显示多少条（1–50）", hintEn: "Rows in Recently published (1–50)",
  },
  {
    id: "stats.recentDoneLimit", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
    zh: "最近完成条数", en: "Recently completed rows",
    hintZh: "「最近完成」区块显示多少条（1–50）", hintEn: "Rows in Recently completed (1–50)",
  },
  {
    id: "stats.recentShutdownLimit", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
    zh: "最近关闭条数", en: "Recently closed rows",
    hintZh: "「最近关闭」区块显示多少条（1–50）", hintEn: "Rows in Recently closed (1–50)",
  },
  {
    id: "stats.recentClaimedLimit", group: "stats", type: "int", surface: "ui", apply: "mount", default: 10, min: 1, max: 50,
    zh: "最近接取条数", en: "Recently claimed rows",
    hintZh: "「最近接取」页签显示多少条（1–50）；只统计有真实接取时间的任务", hintEn: "Rows in Recently claimed (1–50); only tasks with a real claim time",
  },
  {
    id: "ui.confirmDelete", group: "ui", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "删除前确认", en: "Confirm before delete",
    hintZh: "删除任务或任务单元时弹出确认框", hintEn: "Ask before deleting tasks or task units",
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

/* ── 声明：旧 ITEMS/GROUPS → 宿主 DomainConfigDecl ───────────────────── */

function optionsOf(item) {
  return (item.values || []).map(function (o) {
    return { value: o.value, label: o.zh };
  });
}

/** 旧 type 映射：bool→switch、int→slider、enum→select、multi→multiselect、string→input/textarea。 */
function uiOf(item) {
  if (item.type === "bool" || item.type === "boolean") return { uiType: "switch", valueType: "boolean" };
  if (item.type === "int" || item.type === "number") return { uiType: "slider", valueType: "number" };
  if (item.type === "multi") return { uiType: "multiselect", valueType: "string[]" };
  if (item.type === "enum") {
    const values = (item.values || []).map(function (o) { return o.value; });
    const numeric = values.length > 0 && values.every(function (v) { return typeof v === "number"; });
    return { uiType: "select", valueType: numeric ? "number" : "string" };
  }
  // 纯文本一律 input；旧 ITEMS 里暂时没有长文本项，保留 textarea 的映射入口。
  return { uiType: item.multiline ? "textarea" : "input", valueType: "string" };
}

function declItem(item, index) {
  const ui = uiOf(item);
  const out = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
    group: item.group,
    uiType: ui.uiType,
    valueType: ui.valueType,
    order: index,
    default: item.default,
  };
  if (item.min !== undefined) out.min = item.min;
  if (item.max !== undefined) out.max = item.max;
  if (ui.uiType === "slider") out.step = 1;
  if (item.values) out.options = optionsOf(item);
  return out;
}

/** 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。 */
export function configDecl() {
  return {
    groups: GROUPS.map(function (group, index) {
      return { key: group.id, title: group.zh, order: index };
    }),
    items: ITEMS.map(declItem),
  };
}

/* ── 读取：api.config 值缓存 ─────────────────────────────────────────── */

let hostConfig = null;
let hostCall = null;
let hostDomain = DEFAULT_HOST_DOMAIN;
let unsubscribe = null;
let cachedValues = null;
let cachedWarnings = [];

/** setup 时把宿主配置句柄与 action 调用器接进来；重复绑定会先退订旧监听。 */
export function bindHostConfig(api) {
  if (!api) return;
  hostConfig = api.config && typeof api.config.values === "function" ? api.config : null;
  hostCall = typeof api.call === "function" ? api.call : null;
  hostDomain = api.addon && api.addon.id ? String(api.addon.id) : DEFAULT_HOST_DOMAIN;
  if (unsubscribe) {
    try { unsubscribe(); } catch (e) { /* 旧监听已失效，忽略 */ }
    unsubscribe = null;
  }
  cachedValues = null;
  cachedWarnings = [];
  if (hostConfig && typeof hostConfig.onChange === "function") {
    unsubscribe = hostConfig.onChange(function () {
      cachedValues = null;
    });
  }
}

/** 兼容 action 转调宿主时用的业务域 id。 */
export function configDomainId() {
  return hostDomain;
}

/** 未绑定宿主的兜底（单测直接 import）：只给声明默认值，不再读任何库。 */
function defaultValues() {
  const values = Object.create(null);
  for (const item of ITEMS) values[item.id] = Array.isArray(item.default) ? item.default.slice() : item.default;
  return values;
}

function rawValues() {
  if (hostConfig) {
    try {
      const values = hostConfig.values();
      if (values && typeof values === "object") return values;
    }
    catch (e) { /* 宿主读失败就退回声明默认值，不影响任务页 */ }
  }
  return defaultValues();
}

/**
 * 首次读取时整份取回并按声明校验：宿主值越界（例如绕过配置页直接写库）也回退默认，
 * 与旧版「读取永远宽松」的口径保持一致。
 */
function computeValues() {
  const raw = rawValues();
  const values = Object.create(null);
  const warnings = [];
  for (const item of ITEMS) {
    const src = raw[item.id];
    if (src === undefined) {
      values[item.id] = Array.isArray(item.default) ? item.default.slice() : item.default;
      continue;
    }
    try {
      values[item.id] = coerceValue(item, src);
    }
    catch (e) {
      values[item.id] = Array.isArray(item.default) ? item.default.slice() : item.default;
      warnings.push({ code: "config_invalid", id: item.id, message: String((e && e.message) || e) + "，已回退默认" });
    }
  }
  return { values: values, warnings: warnings };
}

function currentValues() {
  if (!cachedValues) {
    const computed = computeValues();
    cachedValues = computed.values;
    cachedWarnings = computed.warnings;
  }
  return cachedValues;
}

function copyValues() {
  const src = currentValues();
  const out = {};
  for (const key of Object.keys(src)) out[key] = Array.isArray(src[key]) ? src[key].slice() : src[key];
  return out;
}

function currentScheme() {
  if (!hostConfig || typeof hostConfig.scheme !== "function") return null;
  const scheme = hostConfig.scheme();
  return scheme ? { id: String(scheme.id), name: String(scheme.name), updatedAt: null } : null;
}

/* ── 校验：兼容层与读缓存共用 ───────────────────────────────────────── */

/** 校验并规整一个值；失败时抛错（消息里带 id 与原因）。 */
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
    // aliases 把已合并/改名的旧取值迁到新值（例如 recentPublish → recent），迁移后仍按 allowed 校验。
    const src = item.aliases ? raw.map(function (v) { return String(v) in item.aliases ? item.aliases[String(v)] : v; }) : raw;
    const seen = [];
    for (const v of src) {
      if (allowed.indexOf(v) < 0) throw new Error(label + " 含非法取值：" + JSON.stringify(v));
      if (seen.indexOf(v) < 0) seen.push(v);
    }
    if (!seen.length) throw new Error(label + " 至少保留一项");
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

/** 旧调用点的签名带 db，忽略即可：数据源已经换成宿主配置中心。 */
export function loadConfig(_db) {
  const values = copyValues();
  const overrides = Object.create(null);
  for (const item of ITEMS) {
    if (JSON.stringify(values[item.id]) !== JSON.stringify(item.default)) overrides[item.id] = values[item.id];
  }
  return { values: values, overrides: overrides, warnings: cachedWarnings.slice(), scheme: currentScheme() };
}

/** 服务端只关心值。 */
export function configValues(_db) {
  return copyValues();
}

/** 旧配置页用的状态快照；新界面走宿主配置页，这里只为旧调用点保留。 */
export function configState(_db) {
  const loaded = loadConfig();
  return {
    domain: DOMAIN,
    schemaVersion: SCHEMA_VERSION,
    groups: GROUPS,
    items: ITEMS.map(function (item) {
      return { id: item.id, group: item.group, type: item.type, default: item.default, zh: item.zh, en: item.en };
    }),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    scheme: loaded.scheme,
    schemes: [],
  };
}

/* ── 兼容 action：原样转调宿主配置中心 ─────────────────────────────── */

function unwrap(res) {
  return res && typeof res === "object" && res.result !== undefined ? res.result : res;
}

async function forward(action, args) {
  if (!hostCall) throw new Error("宿主配置中心不可用：setup 未调用 bindHostConfig(api)");
  return unwrap(await hostCall(action, args));
}

function requireValues(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new Error("values 需要 { 配置项: 值 } 形式");
  const ids = Object.keys(raw);
  if (!ids.length) throw new Error("没有要保存的配置项");
  const values = Object.create(null);
  for (const id of ids) {
    const item = BY_ID[id];
    if (!item) throw new Error("未知配置项：" + id + "（可用 tasks.configOptions 查看全部）");
    values[id] = coerceValue(item, raw[id]);
  }
  return values;
}

function renderList(keys) {
  return (keys || []).join(", ");
}

export function registerConfigActions(api) {
  api.action("tasks.configGet", {
    description: "已由宿主配置中心接管，保留一个版本：读取本域配置声明、生效值与方案（转调 wb.configCenterGet）",
    input: { type: "object", properties: {} },
    execute: function () { return forward("wb.configCenterGet", { domain: configDomainId() }); },
    render: function (s) {
      const declared = (s && s.declared) || { items: [] };
      const values = (s && s.values) || {};
      const overrides = (s && s.overrides) || {};
      const lines = ["任务配置（" + declared.items.length + " 项）"];
      for (const item of declared.items) {
        lines.push("- " + item.key + " = " + JSON.stringify(values[item.key]) + (Object.hasOwn(overrides, item.key) ? "" : "（默认）"));
      }
      return lines.join("\n");
    },
  });

  api.action("tasks.configSet", {
    description: "已由宿主配置中心接管，保留一个版本：保存一项或多项配置（转调 wb.configCenterSet）",
    input: { type: "object", properties: { values: { type: "object", description: "要保存的配置项，键为配置 id、值为新值", additionalProperties: true } }, required: ["values"] },
    examples: [{ values: { "list.pageSize": 24, "stats.range": "90d" } }],
    execute: function (args) { return forward("wb.configCenterSet", { domain: configDomainId(), values: requireValues(args && args.values) }); },
    render: function (r) {
      const changed = (r && r.changed) || [];
      return "已保存任务配置：" + renderList(changed.map(function (c) { return c.key; }));
    },
  });

  api.action("tasks.configReset", {
    description: "已由宿主配置中心接管，保留一个版本：删除覆盖项回到默认值（转调 wb.configCenterReset）",
    input: {
      type: "object",
      properties: { ids: { type: "array", items: { type: "string" }, description: "要重置的配置 id" } },
    },
    execute: function (args) {
      const ids = args && args.ids;
      if (Array.isArray(ids)) {
        for (const id of ids) if (!BY_ID[id]) throw new Error("未知配置项：" + id);
      }
      return forward("wb.configCenterReset", { domain: configDomainId(), keys: Array.isArray(ids) && ids.length ? ids : undefined });
    },
    render: function (r) { return "已恢复默认：" + renderList((r && r.reset) || []); },
  });

  api.action("tasks.configSchemeCreate", {
    description: "已由宿主配置中心接管，保留一个版本：新建并激活配置方案（转调 wb.configCenterSchemeCreate）",
    input: {
      type: "object",
      properties: {
        name: { type: "string", description: "方案名称，1–100 个字符" },
        from: { type: "string", enum: ["current", "default"], description: "初始内容来源，默认 current" },
      },
      required: ["name"],
    },
    execute: function (args) {
      const from = args && args.from === "default" ? "default" : "current";
      return forward("wb.configCenterSchemeCreate", { domain: configDomainId(), name: args && args.name, from: from });
    },
    render: function () { return "已新建并启用配置方案"; },
  });

  api.action("tasks.configSchemeRename", {
    description: "已由宿主配置中心接管，保留一个版本：重命名配置方案（转调 wb.configCenterSchemeRename）",
    input: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } }, required: ["id", "name"] },
    execute: function (args) { return forward("wb.configCenterSchemeRename", { domain: configDomainId(), id: args && args.id, name: args && args.name }); },
    render: function () { return "配置方案已改名"; },
  });

  api.action("tasks.configSchemeDelete", {
    description: "已由宿主配置中心接管，保留一个版本：软删除配置方案（转调 wb.configCenterSchemeDelete）",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: function (args) { return forward("wb.configCenterSchemeDelete", { domain: configDomainId(), id: args && args.id }); },
    render: function () { return "配置方案已删除"; },
  });

  api.action("tasks.configSchemeActivate", {
    description: "已由宿主配置中心接管，保留一个版本：切换当前方案，空 id 表示回到默认（转调 wb.configCenterSchemeActivate）",
    input: { type: "object", properties: { id: { type: "string", description: "方案 id；省略或空串表示不使用方案" } } },
    execute: function (args) {
      const id = args && args.id;
      return forward("wb.configCenterSchemeActivate", { domain: configDomainId(), id: id ? String(id) : null });
    },
    render: function (r) { return r && r.activeSchemeId ? "已切换配置方案" : "已改为不使用方案（插件默认配置）"; },
  });

  api.action("tasks.configOptions", {
    description: "已由宿主配置中心接管，保留一个版本：列出可配置项与默认值（转调 wb.configCenterGet 的声明部分）",
    input: { type: "object", properties: {} },
    execute: async function () {
      const snapshot = await forward("wb.configCenterGet", { domain: configDomainId() });
      const declared = (snapshot && snapshot.declared) || {};
      return { domain: configDomainId(), groups: declared.groups || [], items: declared.items || [] };
    },
    render: function (r) {
      const items = (r && r.items) || [];
      const lines = ["可配置项 " + items.length + " 个"];
      for (const item of items) {
        lines.push("- " + item.key + "（" + item.uiType + "）默认 " + JSON.stringify(item.default) + (item.options ? "，可选 " + item.options.map(function (o) { return o.value; }).join("/") : ""));
      }
      return lines.join("\n");
    },
  });
}

export const CONFIG_GROUPS = GROUPS;
export const CONFIG_ITEMS = ITEMS;
