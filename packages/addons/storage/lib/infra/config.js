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

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

export const DOMAIN = "storage";
export const SCHEMA_VERSION = 1;
const option = (value) => ({ value, zh: String(value), en: String(value) });

/**
 * 唯一事实源：分组（卡片）用 children 直接写出子分组与配置项，children 顺序就是宿主配置页的顺序。
 * 配置项是叶子，归属由它在哪个组的 children 里决定，不再手写 group / parent。
 *
 * 分组按「用户在配置页上会问的一个问题」切：顶层「界面 / 列表 / 数据」只做导航，
 * 每个功能面下的叶子组只放回答同一问题的条目（1–2 条），所以叶子组不再兼管两件事。
 */
export const CONFIG_NODES = [
  { kind: "group", id: "ui", zh: "界面", en: "Interface",
    children: [
      // 「界面」原来的「外观与正文」「交互与提示」两组各混了两件不相干的事：页面底色与正文渲染、
      // 误删保护与库存提醒。现在按问题拆成四个并列叶子组，各自只回答一句话。
      { kind: "group", id: "ui.background", zh: "页面底色", en: "Page Background",
        children: [
          {
            // 底色归属主自己：宿主进储物页时读这一项，true 才把页面外壳换成只剩主题底层。
            kind: "item",
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后储物页外壳只保留主题底色，皮肤壁纸从内容后面透出来；卡片、表格与面板仍各有自己的背景，文字对比度不受影响。这是储物页自己的设置，其他插件页保持原样；切换后要重新进入本页才看得到效果。",
            hintEn: "When on, the storage page shell keeps only the theme base so the skin wallpaper shows through from behind; cards, tables and panels keep their own backgrounds, so text contrast stays intact. This setting belongs to the storage page alone and leaves other addon pages unchanged; re-enter the page after switching to see the result.",
          },
        ],
      },
      { kind: "group", id: "ui.body", zh: "正文显示", en: "Body Display",
        children: [
          {
            kind: "item",
            id: "ui.bodyMode",
            type: "enum",
            default: "markdown",
            zh: "正文初始显示模式",
            en: "Initial body display mode",
            hintZh: "记录详情里的备注正文用哪种方式呈现：Markdown 会渲染标题、粗体、列表、引用、链接与代码块，纯文本则把符号原样显示。它只在从未显式选择过正文模式时播种默认值；详情里逐块切换只影响当次阅读、不回写，重新打开详情仍按这个默认。",
            hintEn: "How a record's remark is rendered in its detail: Markdown turns headings, bold, lists, quotes, links and code fences into formatting, while Plain text shows the characters as typed. It only seeds the default when no explicit body mode was chosen before; the per-block toggle inside a detail affects that reading only and never writes back, so reopening the detail follows this default again.",
            values: [
              { value: "markdown", zh: "Markdown 渲染", en: "Rendered Markdown" },
              { value: "text", zh: "纯文本", en: "Plain text" },
            ],
          },
        ],
      },
      { kind: "group", id: "ui.delete", zh: "删除确认", en: "Delete Confirmation",
        children: [
          {
            kind: "item",
            id: "ui.confirmDelete",
            type: "bool",
            default: true,
            zh: "删除前确认",
            en: "Confirm deletion",
            hintZh: "删除前是否先弹确认。打开时单条删除和选中多条后的批量删除都会先出确认层，取消即中止；关闭后点删除立即移除，批量删除也直接执行，没有撤销的机会。",
            hintEn: "Whether deleting asks for confirmation first. When on, both a single delete and a bulk delete of the selection open a confirm step that can still be cancelled; when off, the row disappears immediately and bulk delete runs without a second chance to back out.",
          },
        ],
      },
      { kind: "group", id: "ui.stock", zh: "库存提醒", en: "Stock Hints",
        children: [
          {
            kind: "item",
            id: "ui.lowStockThreshold",
            type: "int",
            default: 3,
            min: 0,
            max: 99,
            zh: "低库存阈值",
            en: "Low-stock threshold",
            hintZh: "数量低于这个数值就标为偏低：记录卡片、详情与统计页的偏低计数共用这条线，只有写成纯数字的数量参与判定，像 1~2 这样的文字不算。可填 0–99，填 0 表示不标偏低；越接近 99 被标出的物品越多，99 时只有库存达到 99 及以上才不亮标记。",
            hintEn: "Any quantity below this number is flagged as low: record cards, the detail panel and the Low count on the statistics page all use the same line, and only purely numeric quantities are judged, so text such as 1~2 is skipped. It accepts 0–99; 0 turns the flag off, and the closer it gets to 99 the more items are flagged, with only stock of 99 or more left unmarked at the top end.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "list", zh: "列表", en: "List",
    children: [
      // 记录页的两件事：一页显示多少（分页）与按什么排（排序）。「每页条数」独立成组；
      // 排序列与排序方向仍同组，因为它们回答的是同一个问题——默认按哪列、哪个方向。
      { kind: "group", id: "list.paging", zh: "每页条数", en: "Page Size",
        children: [
          {
            kind: "item",
            id: "list.pageSize",
            type: "enum",
            default: 16,
            zh: "每页条数",
            en: "Page size",
            hintZh: "记录页每页放多少个物品，可选 8、16、24、32、48。8 或 16 单页短、翻页勤，窄屏手机上加载更轻；32 或 48 一页看得更多，图多的列表要滚更久才到底。改完要重新载入应用，记录页才按新的数量分页。",
            hintEn: "How many items one page of Records holds: 8, 16, 24, 32 or 48. 8 or 16 keeps a page short and pages more often, which is lighter on a narrow phone; 32 or 48 shows more at once but image-heavy lists take longer to scroll past. A change takes effect after the app is reloaded.",
            values: [8, 16, 24, 32, 48].map(option),
          },
        ],
      },
      { kind: "group", id: "list.sort", zh: "排序规则", en: "Sort Rules",
        children: [
          {
            kind: "item",
            id: "list.sortColumn",
            type: "enum",
            default: "update_time",
            zh: "默认排序列",
            en: "Sort column",
            hintZh: "记录页首次载入时按哪一列排队：更新时间看最近改过的，创建时间看新入库的，名称、品牌、位置按文字顺序，数量按数字大小。点表头只在当前会话临时换列，重新加载应用后又回到这里；agent 调 storage.list 不带排序列时也用它。",
            hintEn: "The column Records sorts by when it first loads: update time shows recently edited items, create time shows new arrivals, name, brand and location sort as text, and stock as a number. Clicking a header changes the order only for the current session and an app reload returns to this column; storage.list calls without a sort column use it too.",
            values: ["update_time", "create_time", "name", "brand", "stock", "location"].map(option),
          },
          {
            kind: "item",
            id: "list.sortOrder",
            type: "enum",
            default: "desc",
            zh: "排序方向",
            en: "Sort order",
            hintZh: "配合上一项决定排序方向：降序让最近更新或数量最大的排在前面，升序则把最旧、最小的排到前面。首次载入记录页和 agent 调用不带方向时采用；表头点击仍可在当前会话临时切换。",
            hintEn: "Works with the column above to fix the direction: descending puts the most recently updated or largest quantities first, ascending puts the oldest and smallest first. It applies when Records first loads and to calls without a direction; header clicks still switch it for the session.",
            values: ["asc", "desc"].map(option),
          },
        ],
      },
    ],
  },
  { kind: "group", id: "data", zh: "数据", en: "Data",
    children: [
      // 数据视图同理：分页与「显示哪些行列」是两件事。后一组把「含已删除」与「系统列」放在一起，
      // 因为它们回答的是同一个问题——这张表里哪些行、哪些列要出现。
      { kind: "group", id: "data.paging", zh: "每页行数", en: "Rows Per Page",
        children: [
          {
            kind: "item",
            id: "data.pageSize",
            type: "enum",
            default: 50,
            zh: "数据每页条数",
            en: "Data page size",
            hintZh: "数据表浏览页每页的行数档位：10、25、50、100、200 行，默认 50；档位越小翻页越勤、单次加载越轻，越大则一屏看得更多。数据浏览已统一到宿主的「数据」页，该页的档位是 20、50、100、200，由宿主自己的设置决定，改这里不会影响它。",
            hintEn: "Rows per page for the data table browser: 10, 25, 50, 100 or 200, default 50; smaller steps page more often but load less at a time, larger ones show more per screen. Data browsing now lives on the host Data page, whose own steps are 20, 50, 100 and 200 and whose size comes from host settings, so changing this does not affect it.",
            values: [10, 25, 50, 100, 200].map(option),
          },
        ],
      },
      { kind: "group", id: "data.columns", zh: "可见行列", en: "Visible Rows & Columns",
        children: [
          {
            kind: "item",
            id: "data.includeDeleted",
            type: "bool",
            default: false,
            zh: "包含已删除行",
            en: "Include deleted",
            hintZh: "是否把软删除的行也列出来，默认只显示未删除的行。数据浏览已统一到宿主的「数据」页，那里的「包含已删除行」开关归宿主设置，改这里不影响该页，也不会恢复任何已删除的行。",
            hintEn: "Whether soft-deleted rows are listed too; by default only live rows appear. Data browsing now lives on the host Data page, whose include-deleted switch comes from host settings, so changing this has no effect there and restores no deleted rows either.",
          },
          {
            kind: "item",
            id: "data.showSystemColumns",
            type: "bool",
            default: false,
            zh: "显示系统列",
            en: "System columns",
            hintZh: "是否额外列出标为系统列的字段，宿主目前只把主键算作系统列，默认隐藏。数据浏览已统一到宿主的「数据」页，那里的系统列开关归宿主设置，改这里不影响该页；要核对主键取值，在宿主「数据」页里打开同名开关即可。",
            hintEn: "Whether columns flagged as system are listed too; the host currently treats only the primary key as a system column and hides it by default. Data browsing now lives on the host Data page, whose system-column switch comes from host settings, so changing this has no effect there; use that page's switch to inspect key values.",
          },
        ],
      },
    ],
  },
];

// 树只展开一次：parent / group 与声明顺序都由树的位置推导，下面所有读取都走这两份投影。
const FLAT = flattenConfigNodes(CONFIG_NODES);
// surface / apply 原本由旧 ITEMS 表末尾的 map 统一补默认值，现在补在投影上（节点自带值优先）。
const ITEMS = FLAT.items.map(function (item) {
  return Object.assign({ surface: "ui", apply: "mount" }, item);
});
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

/** 把一条配置项节点映射成宿主的配置项声明；group / order 由宿主按树的位置填。 */
function declItem(item) {
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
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
 * 把 CONFIG_NODES 映射成宿主的 DomainConfigDecl（树形节点）；宿主注册时会校验
 * （分组 key 唯一、枚举必须有 options、switch/slider 的类型与默认值），
 * 并按深度优先顺序一次性推导 parent / group / order。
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

// 旧调用点（configState / 单测）仍按 GROUPS、ITEMS 的形状读：这里只是 CONFIG_NODES 的两种投影。
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = ITEMS;
