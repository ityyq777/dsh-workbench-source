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

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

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
 * 配置节点：组=卡片、项=行，子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染。
 * 顶层入口收敛为「界面 / 列表 / 统计 / 数据表」四个，子分组 id 用「父组.含义」；
 * 数组里按原分组先后排列，每个组节点后面紧跟它的直属项（项的 group 指向所属组，子分组用 parent 挂父组）。
 * 每个分组直接承载的条目不超过 3 条：界面按页面外观 / 操作反馈 / 新建与重命名拆，
 * 统计按默认范围与榜单 / 展示内容 / 沉睡标签拆；只挂一个子组的容器不再空点一层。
 */
const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface",
    children: [
      { kind: "group", id: "ui.page", zh: "页面外观", en: "Page appearance",
        children: [
          {
            kind: "item",
            // 底色归属主自己：宿主进标签页时读这一项，true 才把页面外壳换成只剩主题底层。
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后标签页只保留主题底层，皮肤壁纸从页面外壳透出来；卡片与表格仍保留各自底色，所以普通纯色主题下几乎看不出变化，只有换用带壁纸的主题才明显。",
            hintEn: "Keep only the base theme layer on the tags page so a skin wallpaper shows through the shell. Cards and tables keep their own backgrounds, so with plain flat themes the change is barely visible. Only the page shell changes.",
          },
        ],
      },
      { kind: "group", id: "ui.feedback", zh: "操作反馈", en: "Action feedback",
        children: [
          {
            kind: "item",
            id: "ui.confirmDelete", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "删除前确认", en: "Confirm before delete",
            hintZh: "删除标签前是否需要二次确认，默认开启：第一次点删除把按钮切成确认态，再点一次才真正删除。关闭后单击即删，适合连续清理时省一次点击。",
            hintEn: "Ask for a second click before deleting a tag, on by default: the first click turns the control into a confirm state and the second one deletes. When off, a single click deletes, which speeds up repeated cleanup. Only the delete control changes; the tag data is otherwise untouched.",
          },
          {
            kind: "item",
            id: "ui.toastDuration", type: "int", surface: "ui", apply: "mount", default: 2600, min: 800, max: 8000,
            zh: "提示停留时长", en: "Toast duration",
            hintZh: "新建、重命名、删除等操作提示停留的毫秒数，范围 800 到 8000，默认 2600。低于 800 会回退到默认值；调短少挡内容，调长方便看清报错文案。",
            hintEn: "How long toasts for create, rename and delete stay visible, in milliseconds, 800 to 8000, default 2600. Values below 800 fall back to the default; shorter blocks less content, longer leaves time to read an error. Every toast in the plugin uses this duration, not only the delete one.",
          },
        ],
      },
      { kind: "group", id: "form", zh: "新建与重命名", en: "Create & rename",
        children: [
          {
            kind: "item",
            id: "form.maxNameLength", type: "int", surface: "api", apply: "api", default: 64, min: 8, max: 128,
            zh: "名称长度上限", en: "Max name length",
            hintZh: "新建与重命名标签时允许的最大字符数，范围 8 到 128，默认 64。超长的名称在前端就被拦下、不会提交，后端也按同一上限再校验一次；调低不影响已有标签。",
            hintEn: "Maximum characters allowed when creating or renaming a tag, 8 to 128, default 64. Longer names are rejected before they are submitted and checked again against the same limit on the server; lowering it leaves existing tags untouched. Server-side creates and renames use the same limit, so the form is not the only gate.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "list", zh: "列表", en: "List",
    children: [
      {
        kind: "item",
        id: "list.pageSize", type: "enum", surface: "ui", apply: "mount", default: 18,
        zh: "每页条数", en: "Page size",
        hintZh: "标签记录页每页显示多少个标签，可选 12、18、24、36、48 个，默认 18。每页越大，单屏看到的标签越多、翻页次数越少，但一次加载的数据也更多。",
        hintEn: "Tags shown per page in Records: 12, 18, 24, 36 or 48, default 18. A larger page shows more tags at once with fewer page flips, at the cost of loading more rows each time. It sets the default page size only.",
        values: [
          { value: 12, zh: "12 个", en: "12" },
          { value: 18, zh: "18 个", en: "18" },
          { value: 24, zh: "24 个", en: "24" },
          { value: 36, zh: "36 个", en: "36" },
          { value: 48, zh: "48 个", en: "48" },
        ],
      },
    ],
  },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics",
    children: [
      { kind: "group", id: "stats.defaults", zh: "默认范围与榜单", en: "Range & ranking",
        children: [
          {
            kind: "item",
            id: "stats.range", type: "enum", surface: "ui", apply: "mount", default: "30d",
            zh: "默认时间范围", en: "Default range",
            hintZh: "打开统计页时默认选中的时间范围，可选近 7 天、30 天、90 天、1 年或全部，默认近 30 天。它只决定初始区间；在页内手动切换后，本次会一直沿用你的选择。",
            hintEn: "Range selected when the Stats page opens: last 7 days, 30 days, 90 days, 1 year or all, default 30 days. It only sets the initial window; once you switch ranges on the page, your choice is kept for the rest of the session.",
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
            id: "stats.top", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 100,
            zh: "榜单条数", en: "Ranking size",
            hintZh: "统计页清单最多显示多少条，范围 5 到 100，默认 10。沉睡标签最多 20 条、最近使用最多 10 条，都受这个值再压一层；Top 100 标签榜固定显示 100 条，不受影响。",
            hintEn: "Rows shown in the Stats lists, 5 to 100, default 10. Dormant tags are capped at 20 rows and recently used at 10, both further limited by this value; the Top 100 tags ranking always shows 100 and ignores it.",
          },
        ],
      },
      { kind: "group", id: "stats.display", zh: "展示内容", en: "Displayed content",
        children: [
          {
            kind: "item",
            id: "stats.sections", type: "multi", surface: "ui", apply: "mount",
            default: SECTIONS.map(function (s) { return s.value; }),
            zh: "显示的区块", en: "Visible sections",
            hintZh: "统计页显示哪些区块，默认全开，共六块：使用分布、Top 100 标签、对象类型、使用趋势、沉睡标签与最近使用。关掉的区块不渲染；顶部 KPI 由下一项单独控制。",
            hintEn: "Which blocks the Stats page renders; all six are on by default: usage distribution, top 100 tags, object types, usage trend, dormant tags and recently used. Disabled blocks are not rendered at all, and the KPI row is controlled by the next option.",
            values: SECTIONS,
          },
          {
            kind: "item",
            id: "stats.showKpi", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "显示 KPI", en: "Show KPIs",
            hintZh: "统计页顶部那排数字卡片是否显示，默认显示，内容是标签总数、已用与未用数量。关掉后页面从图表开始，省下一屏高度，但这些数字仍会参与图表统计。",
            hintEn: "Show the KPI cards at the top of Stats (total tags, used and unused counts). When off the page starts with the charts instead, saving a screen of height while the same totals are still computed. It only affects the tags Stats page.",
          },
        ],
      },
      { kind: "group", id: "stats.stale", zh: "沉睡标签", en: "Dormant tags",
        children: [
          {
            kind: "item",
            id: "stats.staleDays", condition: { dependent_config_key: "stats.sections", condition_value: "stale" }, type: "int", surface: "api", apply: "api", default: 90, min: 7, max: 3650,
            zh: "沉睡阈值（天）", en: "Dormant after (days)",
            hintZh: "多少天没用过就算沉睡，范围 7 到 3650 天，默认 90。按标签最后一次被使用的时间比较；调小会列出更多沉睡标签，调大则清单更短。",
            hintEn: "Days without use before a tag counts as dormant, 7 to 3650, default 90, measured from its last-used time. A smaller value puts more tags on the dormant list and a larger one shortens it. Never-used tags follow the next option.",
          },
          {
            kind: "item",
            id: "stats.staleIncludeUnused", condition: { dependent_config_key: "stats.sections", condition_value: "stale" }, type: "bool", surface: "api", apply: "api", default: true,
            zh: "沉睡含从未使用", en: "Include never-used tags",
            hintZh: "从未被使用过的标签是否也算沉睡，默认算。关闭后沉睡清单只保留曾经用过、但超过上面天数的标签，新建后一直没被引用的标签不再出现。",
            hintEn: "Whether never-used tags count as dormant, on by default. When off the list keeps only tags that were used at some point but exceed the day threshold above, so tags created and never referenced drop out. The toggle changes which tags are listed, not the tag data itself.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "data", zh: "数据表", en: "Data table",
    children: [
      {
        kind: "item",
        id: "data.pageSize", type: "enum", surface: "ui", apply: "mount", default: 50,
        zh: "数据页每页条数", en: "Data rows per page",
        hintZh: "数据表浏览页每页的行数档位：10、25、50、100、200 行，默认 50。数据浏览已统一到宿主的「数据」页，该页行数由宿主自己的设置决定，改这里不会影响它。",
        hintEn: "Rows per page for the data table browser: 10, 25, 50, 100 or 200, default 50. Data browsing now lives on the host Data page, which uses the host's own page-size setting, so changing this does not affect it. The host reads its own key instead of this one.",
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
        id: "data.showSystemColumns", type: "bool", surface: "ui", apply: "mount", default: false,
        zh: "显示系统列", en: "Show system columns",
        hintZh: "是否显示系统列，默认关闭。插件自带的数据浏览页已经下线，表数据统一在宿主的「数据」页查看：那里只把主键当作系统列，系统列开关也放在宿主自己的配置里，改这里对宿主页面没有任何影响，保留该声明只为兼容旧配置。",
        hintEn: "Whether to show system columns, off by default. This plugin's own data browser is gone and tables are browsed on the host Data page, which treats only the primary key as a system column and keeps its switch in the host settings. Changing this option has no effect on that page and is kept for old configurations.",
      },
      {
        kind: "item",
        id: "data.includeDeleted", type: "bool", surface: "ui", apply: "mount", default: false,
        zh: "包含已删除行", en: "Include deleted rows",
        hintZh: "是否把软删除的行也列出来，默认只显示未删除的行。数据浏览已统一到宿主的「数据」页，那里的「包含已删除行」开关归宿主设置，改这里不影响该页。",
        hintEn: "Whether soft-deleted rows are listed too; by default only live rows appear. Data browsing now lives on the host Data page, whose include-deleted switch comes from host settings, so changing this has no effect there, and no rows are restored either.",
      },
    ],
  },
];

const FLAT = flattenConfigNodes(CONFIG_NODES);
const BY_ID = Object.create(null);
for (const item of FLAT.items) BY_ID[item.id] = item;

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

/** 把一条配置项节点映射成宿主声明项；order 由宿主按声明树的先序位置填。 */
function declItem(node) {
  const decl = {
    key: node.id,
    name: node.zh,
    description: node.hintZh || "",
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
 * 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。
 * 树原样交给宿主，parent / group / order 由宿主按深度优先顺序一次性推导。
 */
export function configDecl() {
  return { nodes: configDeclNodes(CONFIG_NODES, declItem) };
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
 * 组 / 项视图：不再另立事实表，一律由声明树展开派生，顺序与深度优先一致。
 * 组=卡片、项=行，宿主按先序渲染。
 */
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = FLAT.items;
