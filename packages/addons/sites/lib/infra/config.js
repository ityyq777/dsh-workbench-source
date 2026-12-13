/**
 * 站点插件的配置声明与兼容读取层。
 *
 * CONFIG_NODES 仍是配置项的唯一事实源：一棵树同时描述分组（卡片）与配置项（行）：分组带 children，
 * 子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain
 * 一起登记。读取走 setup 注入的 api.config
 * （首次取值后缓存，宿主推送变更时失效），默认值仍留在本文件。
 *
 * 方案表（建表、覆盖项、CRUD、同步与备份）已全部交给宿主 host_config_scheme：
 * 旧库里的 site_config_scheme 由宿主在登记声明时自动迁移，本插件不再读写它。
 * 插件不再注册 sites.config* 兼容 action：读写只走宿主 wb.configCenter*。
 */

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

export const DOMAIN = "sites";
export const SCHEMA_VERSION = 1;

const SECTIONS = [
  { value: "links", zh: "链接数量分布", en: "Link count" },
  { value: "fresh", zh: "新鲜度", en: "Freshness" },
  { value: "nodes", zh: "目录分布", en: "Directory distribution" },
  { value: "trend", zh: "新增趋势", en: "Creation trend" },
  { value: "topTags", zh: "Top 标签", en: "Top tags" },
  { value: "stale", zh: "陈旧站点", en: "Stale sites" },
  { value: "dup", zh: "重复 URL", en: "Duplicate URLs" },
  { value: "orphan", zh: "无目录站点", en: "Sites without directory" },
  { value: "emptyNodes", zh: "空目录", en: "Empty directories" },
];

// 分组按「界面 / 统计 / 数据」三个顶层组织，最多两级，每个分组直接承载的条目不超过 3 条。
// 「界面」是纯容器，按使用场景拆成页面与反馈、列表与排序、新建站点；
// 「统计」分默认视图、展示内容与区块阈值三组；「数据」直接承载数据表的三项——
// 只挂一个子组时不再空点一层。账号保险箱的自动锁定归 vault 域自己声明，这里不再重复。
export const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface",
    children: [
      { kind: "group", id: "ui.page", zh: "页面与反馈", en: "Page & feedback",
        children: [
          {
            kind: "item",
            // 底色归属主自己：宿主进站点页时读这一项，true 才把页面外壳换成只剩主题底层。
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后站点页只保留主题底层，皮肤壁纸从页面外壳透出来；卡片与表格仍保留各自底色，所以普通纯色主题下几乎看不出变化，只有换用带壁纸的主题才明显。",
            hintEn: "Keep only the base theme layer on the sites page so a skin wallpaper shows through the shell. Cards and tables keep their own backgrounds, so with plain flat themes the change is barely visible. It affects the page shell only.",
          },
          {
            kind: "item",
            id: "ui.confirmDelete", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "删除前确认", en: "Confirm before delete",
            hintZh: "删除站点前是否先确认，默认开启：单条删除会弹出确认对话框，批量删除会弹浏览器原生确认。关闭后两种删除都立即执行，不再有第二次询问。",
            hintEn: "Ask before deleting a site, on by default: a single delete opens a confirm dialog and a bulk delete asks through the browser's native dialog. When off, both paths delete immediately with no second prompt. Nothing is removed in the background.",
          },
          {
            kind: "item",
            id: "ui.toastDuration", type: "int", surface: "ui", apply: "mount", default: 2600, min: 800, max: 8000,
            zh: "提示停留时长", en: "Toast duration",
            hintZh: "保存、删除等操作提示停留的毫秒数，范围 800 到 8000，默认 2600。低于 800 会回退到默认值；调短更少挡住页面内容，调长方便看清失败原因。",
            hintEn: "How long operation toasts for save and delete stay on screen, in milliseconds, 800 to 8000, default 2600. Values below 800 fall back to the default; shorter hides less of the page, longer gives time to read a failure. Every toast in the plugin uses this duration, not just the delete one.",
          },
        ],
      },
      { kind: "group", id: "list", zh: "列表与排序", en: "List & sorting",
        children: [
          {
            kind: "item",
            id: "list.pageSize", type: "enum", surface: "ui", apply: "mount", default: 16,
            zh: "每页条数", en: "Page size",
            hintZh: "记录页打开时每页显示多少个站点，可选 8、16、24、32、48 个，默认 16。页脚可临时改档，点「重置筛选」会回到这里设定的值。",
            hintEn: "Sites shown per page when Records opens: 8, 16, 24, 32 or 48, default 16. The footer can change it for the current session, and Reset filters returns to this value. A larger page shows more rows but makes each page heavier to load.",
            values: [
              { value: 8, zh: "8 个", en: "8" },
              { value: 16, zh: "16 个", en: "16" },
              { value: 24, zh: "24 个", en: "24" },
              { value: 32, zh: "32 个", en: "32" },
              { value: 48, zh: "48 个", en: "48" },
            ],
          },
          {
            kind: "item",
            id: "list.sortColumn", type: "enum", surface: "ui", apply: "mount", default: "update_time",
            zh: "默认排序列", en: "Default sort column",
            hintZh: "记录页默认按哪一列排序，可选更新时间、创建时间或站点名称，默认更新时间。它决定打开页面时的初始顺序，点列头可把顺序临时换到别的列。",
            hintEn: "Column used for the default order on Records: updated time (default), created time or site name. It sets the initial order when the page opens, and clicking a column header switches the order for the current session. Sorting happens in the browser, so stored records are not touched.",
            values: [
              { value: "update_time", zh: "更新时间", en: "Updated" },
              { value: "create_time", zh: "创建时间", en: "Created" },
              { value: "site_name", zh: "站点名称", en: "Name" },
            ],
          },
          {
            kind: "item",
            id: "list.sortOrder", type: "enum", surface: "ui", apply: "mount", default: "desc",
            zh: "默认排序方向", en: "Default sort order",
            hintZh: "配合上面的排序列使用：降序把最新更新或名称靠后的站点放在前面，升序反过来，默认降序。重复点同一列头也能切换方向，但不会改写这里的默认值。",
            hintEn: "Direction applied to the default sort column: descending (default) puts the most recently updated or later-by-name sites first, ascending reverses it. Clicking the same column header toggles the direction as well, without changing this default, and it never reorders records on the server or rewrites stored data.",
            values: [
              { value: "desc", zh: "降序", en: "Descending" },
              { value: "asc", zh: "升序", en: "Ascending" },
            ],
          },
        ],
      },
      { kind: "group", id: "form", zh: "新建站点", en: "Create site",
        children: [
          {
            kind: "item",
            id: "form.defaultBindable", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "新增默认可绑定", en: "Bindable by default",
            hintZh: "新建站点时如果没有显式指定「可绑定」，记录就取这里的值：开启则可被其它插件绑定，关闭则默认不可绑定。界面新建表单不单独暴露该开关，编辑已有站点不会改动它原来的值。",
            hintEn: "Value used when a site is created without an explicit bindable flag: on lets other plugins bind it, off makes it unbindable by default. The create form does not expose the switch separately, and editing an existing site never rewrites its current flag.",
          },
          {
            kind: "item",
            id: "form.maxLinks", type: "int", surface: "api", apply: "api", default: 10, min: 1, max: 50,
            zh: "链接数上限", en: "Max links",
            hintZh: "一个站点最多保存多少条链接，范围 1 到 50，默认 10。新建、编辑或导入时超过上限会报错并拒绝写入；调低后已有站点里多出的链接不会自动删除。",
            hintEn: "Maximum links a site may keep, 1 to 50, default 10. Creating, editing or importing beyond the limit fails with an error; lowering the value does not trim links already stored on existing sites, so they keep their data until edited.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics",
    children: [
      { kind: "group", id: "stats.defaults", zh: "默认视图", en: "Default view",
        children: [
          {
            kind: "item",
            id: "stats.range", type: "enum", surface: "ui", apply: "mount", default: "30d",
            zh: "默认时间范围", en: "Default range",
            hintZh: "打开统计页时默认选中的时间范围，可选近 7 天、30 天、90 天、1 年或全部，默认近 30 天。它只决定初始区间，页顶仍可切换；范围越大，新增与趋势覆盖的时间越长。",
            hintEn: "Range selected when the Stats page opens: last 7 days, 30 days, 90 days, 1 year or all, default 30 days. It only sets the initial window and can still be switched on the page; a wider range covers more time in the trend and new-site totals.",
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
            id: "stats.top", type: "int", surface: "ui", apply: "mount", default: 10, min: 5, max: 20,
            zh: "榜单条数", en: "Ranking size",
            hintZh: "统计页榜单与清单最多显示多少行，范围 5 到 20，默认 10。目录分布、陈旧站点、无目录站点与空目录都按这个条数截断；设得越大，单张卡片越长、页面越长。",
            hintEn: "Rows shown in the Stats rankings and lists, 5 to 20, default 10. Directory distribution, stale sites, sites without a directory and empty directories are all cut to this size; larger values make each card taller and the page longer.",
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
            hintZh: "统计页显示哪些区块，默认全开，共九块：链接数量分布、新鲜度、目录分布、新增趋势、Top 标签、陈旧站点、重复 URL、无目录站点与空目录。关掉的区块不渲染；顶部 KPI 由下一项单独控制。",
            hintEn: "Which blocks the Stats page renders; all nine are on by default: link counts, freshness, directory distribution, creation trend, top tags, stale sites, duplicate URLs, sites without a directory and empty directories. Disabled blocks are not rendered at all, and the KPI row is controlled by the next option.",
            values: SECTIONS,
          },
          {
            kind: "item",
            id: "stats.showKpi", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "显示 KPI", en: "Show KPIs",
            hintZh: "统计页顶部那排数字卡片是否显示，默认显示，内容包括站点总数、可绑定数、有标签数与标签覆盖率。关掉后页面直接从图表开始，省下一屏高度。",
            hintEn: "Show the KPI cards at the top of Stats (total sites, bindable, tagged and tag coverage). When off the page starts straight with the charts, saving a screen of height; totals are still computed for the charts. The KPIs are simple counts of the current site list, not a trend.",
          },
        ],
      },
      { kind: "group", id: "stats.threshold", zh: "区块阈值", en: "Section thresholds",
        children: [
          {
            kind: "item",
            id: "stats.staleDays", condition: { dependent_config_key: "stats.sections", condition_value: "stale" }, type: "int", surface: "api", apply: "api", default: 90, min: 7, max: 3650,
            zh: "陈旧阈值（天）", en: "Stale after (days)",
            hintZh: "新鲜度分档里最后一档的分界天数，范围 7 到 3650，默认 90：更新时间在 31 天到该值之间算一档，超过它算更旧。调大把更多站点留在中间档，调小让更多站点落到最旧一档。",
            hintEn: "Boundary for the oldest freshness bucket, 7 to 3650 days, default 90: updates between 31 days and this value form one bucket, anything older the next. Raising it keeps more sites in the middle bucket, lowering it moves more into the oldest one.",
          },
          {
            kind: "item",
            id: "stats.duplicateLimit", condition: { dependent_config_key: "stats.sections", condition_value: "dup" }, type: "int", surface: "api", apply: "api", default: 5, min: 1, max: 20,
            zh: "重复 URL 组数", en: "Duplicate groups",
            hintZh: "重复 URL 清单最多列多少组，范围 1 到 20，默认 5。每组内最多再展开 5 个站点；调大能一次看到更多重复项，但整块会更高。",
            hintEn: "How many duplicate-URL groups the list shows, 1 to 20, default 5, with up to five sites listed inside each group. Raising it gives a fuller duplicate audit at the cost of a taller block; lower it to keep the page compact.",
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
    const seen = [];
    for (const v of raw) {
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


/** 旧 type 映射：enum 的 valueType 由选项值的实际类型决定（数字枚举保持 number）。 */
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

function declOptions(item, valueType) {
  return (item.values || []).map(function (option) {
    return { value: valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
  });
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
  if (item.values) decl.options = declOptions(item, valueType);
  // 条件展示由宿主统一执行：声明里写依赖，页面不再逐处手写判断。
  if (item.condition) decl.condition = item.condition;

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
  for (const item of CONFIG_ITEMS) values[item.id] = item.default;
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

/**
 * 读取配置。保留旧返回结构（values/overrides/warnings/scheme），
 * 但覆盖项与方案元数据现在归宿主，插件不再自己计算 overrides。
 */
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

export function configState() {
  const loaded = loadConfig();
  return {
    domain: DOMAIN,
    schemaVersion: SCHEMA_VERSION,
    groups: CONFIG_GROUPS,
    items: CONFIG_ITEMS.map(publicItem),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    // 方案表归宿主，这里只保留旧字段名便于旧调用方与日志辨认。
    table: "host_config_scheme",
    scheme: loaded.scheme,
    schemes: [],
  };
}

// 旧调用方仍按「分组表 + 配置项表」取数据，这里由声明树展开派生，与节点表同序同源。
const FLAT = flattenConfigNodes(CONFIG_NODES);
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = FLAT.items;
