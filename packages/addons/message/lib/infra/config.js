/**
 * 消息插件的配置项：白名单 schema（唯一事实源）+ 宿主统一配置中心的接入层。
 *
 * 所有权已上移：配置声明通过 registerDomain({ config: configDecl() }) 交给宿主，方案与
 * 覆盖项存在宿主的 host_config_scheme 表；本插件只在 setup 里 bindHostConfig(api) 缓存
 * 当前生效值，读取全部走 api.config.values()（宿主整批写入后由 onChange 让缓存失效），
 * 不再自建配置表、不再读写 meta、也不再把配置塞进同步与备份。
 *
 * 保留的 message.configXxx / message.configSchemeXxx 只是旧客户端的兼容层（标记已废弃），
 * 内部原样转调宿主 wb.configCenter* 的 action 并返回宿主结果。
 */

export const CONFIG_DOMAIN = "wb-addon-message";
export const SCHEMA_VERSION = 1;

const GROUPS = [
  { id: "sound", zh: "提示音", en: "Sound" },
  { id: "quiet", zh: "免打扰", en: "Quiet hours" },
  { id: "retention", zh: "保留期", en: "Retention" },
  { id: "list", zh: "列表", en: "List" },
  { id: "float", zh: "悬浮入口", en: "Floating button" },
];

const ITEMS = [
  {
    id: "sound.enabled", group: "sound", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "新消息提示音", en: "Sound for new messages",
    hintZh: "关闭后收到新消息不再发声（未读数照常增加）", hintEn: "When off, new messages stay silent (unread count still grows)",
  },
  {
    id: "sound.volume", group: "sound", type: "number", surface: "ui", apply: "mount", default: 0.4, min: 0, max: 1,
    zh: "音量", en: "Volume",
    hintZh: "0 到 1 之间，默认 0.4", hintEn: "Between 0 and 1, default 0.4",
  },
  {
    id: "sound.whileHidden", group: "sound", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "窗口不在前台也响", en: "Play while hidden",
    hintZh: "关闭时只在工作台可见时发声，避免后台突然响", hintEn: "When off, only sound while the workbench is visible",
  },
  {
    id: "quiet.enabled", group: "quiet", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "启用免打扰", en: "Enable quiet hours",
    hintZh: "开启后时间段内不发声，消息照常入库", hintEn: "Inside the window messages are stored silently",
  },
  {
    id: "quiet.from", group: "quiet", type: "time", surface: "ui", apply: "mount", default: "22:00",
    zh: "免打扰开始", en: "Quiet from",
    hintZh: "24 小时制 HH:MM；跨零点自动按夜间区间处理", hintEn: "24h HH:MM; windows crossing midnight are handled",
  },
  {
    id: "quiet.to", group: "quiet", type: "time", surface: "ui", apply: "mount", default: "08:00",
    zh: "免打扰结束", en: "Quiet until",
    hintZh: "等于开始时间表示全天免打扰", hintEn: "Same as start means all day",
  },
  {
    id: "quiet.levels", group: "quiet", type: "multi", surface: "ui", apply: "mount", default: ["warning", "error"],
    zh: "免打扰仍响的级别", en: "Levels that still sound",
    hintZh: "默认只放行警告与错误", hintEn: "By default only warning and error are let through",
    values: [
      { value: "info", zh: "提示", en: "Info" },
      { value: "success", zh: "成功", en: "Success" },
      { value: "warning", zh: "警告", en: "Warning" },
      { value: "error", zh: "错误", en: "Error" },
    ],
  },
  {
    id: "retention.readDays", group: "retention", type: "int", surface: "api", apply: "api", default: 30, min: 0, max: 3650,
    zh: "已读保留天数", en: "Keep read messages (days)",
    hintZh: "已读消息超过该天数自动清理；未读永不按时间清理，0 表示不按时间清理", hintEn: "Read messages older than this are pruned; unread never expires by time, 0 disables",
  },
  {
    id: "float.enabled", group: "float", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "显示消息悬浮入口", en: "Show floating message button",
    hintZh: "任意页面右下角常驻消息按钮，带未读角标；关闭后该按钮立即隐藏", hintEn: "A persistent message button in the corner with unread badge; turning it off hides it",
  },
  {
    id: "float.position", group: "float", type: "enum", surface: "ui", apply: "mount", default: "bottom-right",
    zh: "悬浮入口位置", en: "Floating position",
    hintZh: "右下角默认避开输入区；与其它浮层冲突时可换到左下角", hintEn: "Bottom right avoids the input area; switch to bottom left when it collides",
    values: [
      { value: "bottom-right", zh: "右下角", en: "Bottom right" },
      { value: "bottom-left", zh: "左下角", en: "Bottom left" },
    ],
  },
  {
    id: "float.customPos", group: "float", type: "string", surface: "ui", apply: "mount", default: "", maxLength: 32,
    zh: "自定义位置", en: "Custom position",
    hintZh: "拖拽后自动写入「rx,ry」归一化中心；清空即回到默认角，一般无需手改",
    hintEn: "Written after a drag as normalized center \"rx,ry\"; clear it to return to the default corner",
  },
  {
    id: "float.idleSeconds", group: "float", type: "int", surface: "ui", apply: "mount", default: 3, min: 0, max: 60,
    zh: "空闲多久贴边收起（秒）", en: "Idle seconds before edge collapse",
    hintZh: "0 表示不自动收起；只在按钮靠近左右边缘时生效", hintEn: "0 disables; only applies near the left or right edge",
  },
  {
    id: "float.edgeSnap", group: "float", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "靠近边缘自动半隐藏", en: "Auto collapse at the edge",
    hintZh: "关闭后空闲也不会贴边，按钮始终完整显示", hintEn: "When off the button never collapses at the edge",
  },
  {
    id: "list.pageSize", group: "list", type: "enum", surface: "ui", apply: "mount", default: 20,
    zh: "每页条数", en: "Page size",
    hintZh: "收件箱每页显示多少条", hintEn: "Messages per page in Inbox",
    values: [
      { value: 12, zh: "12 条", en: "12" },
      { value: 20, zh: "20 条", en: "20" },
      { value: 50, zh: "50 条", en: "50" },
    ],
  },
];

/** 时间型配置统一用 24 小时制 HH:MM，交给宿主按字符串 + pattern 校验。 */
const HHMM_PATTERN = "^([01][0-9]|2[0-3]):[0-5][0-9]$";

function options(item) {
  return (item.values || []).map((option) => ({ value: option.value, label: option.zh }));
}

/**
 * 单个配置项 → 宿主声明的映射。
 *
 * 与规格里的旧类型映射有一处有意偏离：number 型里的小数项（音量 0–1，默认 0.4）不能声明成
 * slider——宿主的 coerceItemValue 对 slider 一律 Math.round，0.4 会被抹成 0；这类项改用
 * input + step 0.1 保住小数，整数型仍按「int → slider」声明。
 */
function declItem(item, order) {
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
    group: item.group,
    order: order,
    default: Array.isArray(item.default) ? item.default.slice() : item.default,
  };
  if (item.type === "bool") {
    decl.uiType = "switch";
    decl.valueType = "boolean";
  } else if (item.type === "int") {
    decl.uiType = "slider";
    decl.valueType = "number";
  } else if (item.type === "number") {
    const integral = Number.isInteger(item.default) && Number.isInteger(item.min) && Number.isInteger(item.max);
    decl.uiType = integral ? "slider" : "input";
    if (!integral) decl.step = 0.1;
    decl.valueType = "number";
  } else if (item.type === "enum") {
    decl.uiType = "select";
    const numeric = (item.values || []).every((option) => typeof option.value === "number");
    decl.valueType = numeric ? "number" : "string";
    decl.options = options(item);
  } else if (item.type === "multi") {
    decl.uiType = "multiselect";
    decl.valueType = "string[]";
    decl.options = options(item);
  } else if (item.type === "time") {
    decl.uiType = "input";
    decl.valueType = "string";
    decl.pattern = HHMM_PATTERN;
    decl.maxLength = 5;
  } else {
    decl.uiType = "input";
    decl.valueType = "string";
  }
  if (item.min !== undefined) decl.min = item.min;
  if (item.max !== undefined) decl.max = item.max;
  if (item.maxLength !== undefined && decl.maxLength === undefined) decl.maxLength = item.maxLength;
  return decl;
}

/** 交给宿主配置中心的声明：分组与配置项都以本文件的 GROUPS / ITEMS 为唯一事实源。 */
export function configDecl() {
  return {
    groups: GROUPS.map((group, index) => ({ key: group.id, title: group.zh, order: index })),
    items: ITEMS.map((item, index) => declItem(item, index)),
  };
}

// ---------------------------------------------------------------------------
// 宿主配置中心的只读句柄 + 内存缓存
// ---------------------------------------------------------------------------

let hostConfig = null;
let hostCall = null;
let stopListening = null;
let valuesCache = null;

/** 声明里的默认值（数组按值复制，避免调用方改到 ITEMS）。 */
function declaredValues() {
  const values = {};
  for (const item of ITEMS) {
    values[item.id] = Array.isArray(item.default) ? item.default.slice() : item.default;
  }
  return values;
}

/**
 * setup 里接上宿主配置中心：读当前生效值并订阅变更。
 * 之后所有同步读取都命中 valuesCache，只有宿主写入（或方案切换/重置/远端应用）才让缓存失效。
 */
export function bindHostConfig(api) {
  if (typeof stopListening === "function") {
    try { stopListening(); } catch { /* 旧句柄可能已随宿主卸载，忽略 */ }
  }
  stopListening = null;
  valuesCache = null;
  hostCall = api && typeof api.call === "function" ? api.call : null;
  hostConfig = api && api.config && typeof api.config.values === "function" ? api.config : null;
  if (!hostConfig || typeof hostConfig.onChange !== "function") return;
  try {
    const off = hostConfig.onChange(function () { valuesCache = null; });
    if (typeof off === "function") stopListening = off;
  } catch {
    stopListening = null;
  }
}

/** 宿主的当前生效值；声明注册失败时值为空对象，读取侧回落到声明默认值。 */
function hostValues() {
  if (!hostConfig) return null;
  try {
    const values = hostConfig.values();
    return values && typeof values === "object" ? values : null;
  } catch {
    return null;
  }
}

function readValues() {
  if (!valuesCache) {
    const values = declaredValues();
    const current = hostValues();
    if (current) {
      for (const item of ITEMS) {
        if (current[item.id] !== undefined) values[item.id] = current[item.id];
      }
    }
    valuesCache = values;
  }
  return valuesCache;
}

function activeScheme() {
  if (!hostConfig || typeof hostConfig.scheme !== "function") return null;
  try {
    const scheme = hostConfig.scheme();
    return scheme && scheme.id ? { id: String(scheme.id), name: String(scheme.name || "") } : null;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// 兼容读取面：其它模块仍按 loadConfig(db) / configValues(db) 调用，db 参数已废弃
// ---------------------------------------------------------------------------

/** 兼容旧签名：db 参数不再读取，配置全部来自宿主配置中心。 */
export function loadConfig(_db) {
  const values = readValues();
  const defaults = declaredValues();
  const overrides = {};
  for (const item of ITEMS) {
    if (JSON.stringify(values[item.id]) !== JSON.stringify(defaults[item.id])) overrides[item.id] = values[item.id];
  }
  // 宿主写入前已按声明校验，读路径不再产生 warnings。
  return { values: { ...values }, overrides: overrides, warnings: [], scheme: activeScheme() };
}

/** 兼容旧签名：业务代码只关心生效值（返回副本，避免调用方改到缓存）。 */
export function configValues(_db) {
  return { ...readValues() };
}

function publicItem(item) {
  return {
    id: item.id,
    group: item.group,
    type: item.type,
    surface: item.surface,
    apply: item.apply,
    default: item.default,
    zh: item.zh,
    en: item.en,
    hintZh: item.hintZh,
    hintEn: item.hintEn,
    min: item.min,
    max: item.max,
    values: item.values,
  };
}

/**
 * 兼容旧的 configState 结构。方案列表由宿主配置页维护，本机不再缓存副本，
 * 需要方案时请直接用宿主 wb.configCenterGet。
 */
export function configState(_db) {
  const loaded = loadConfig();
  return {
    domain: CONFIG_DOMAIN,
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

// ---------------------------------------------------------------------------
// 兼容 action：旧客户端仍在调 message.configXxx，全部转调宿主统一配置中心
// ---------------------------------------------------------------------------

/** 调宿主 action 并取出结果（api.call 返回 { result, text, domainId } 信封）。 */
async function callHost(action, args) {
  if (typeof hostCall !== "function") {
    throw new Error("消息配置已由宿主统一配置中心接管，但当前宿主没有提供 action 调用入口（api.call）");
  }
  const out = await hostCall(action, args);
  return out && typeof out === "object" && "result" in out ? out.result : out;
}

function itemCount(result) {
  if (result && result.declared && Array.isArray(result.declared.items)) return result.declared.items.length;
  return Object.keys((result && result.values) || {}).length;
}

/** 宿主的 changed 是 [{ key, value }]，旧版是配置项 id 数组，两种都渲染得出来。 */
function changedText(result) {
  return ((result && result.changed) || [])
    .map((entry) => (entry && typeof entry === "object" ? entry.key : entry))
    .join("、");
}

function schemeNameOf(result) {
  const schemes = (result && result.schemes) || [];
  const id = result && result.activeSchemeId;
  const hit = id ? schemes.find((scheme) => scheme.id === id) : null;
  return hit ? hit.name : "默认配置";
}

const DEPRECATED = "【已废弃，保留一个版本】已由宿主统一配置中心接管（等价 ";

export function registerConfigActions(api) {
  const domain = CONFIG_DOMAIN;

  api.action("message.configGet", {
    description: DEPRECATED + "wb.configCenterGet domain=wb-addon-message）。只读：消息配置的声明、当前生效值、覆盖项与方案列表；新代码请直接调宿主 action。",
    input: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => callHost("wb.configCenterGet", { domain: domain }),
    render: (r) => "消息配置 " + itemCount(r) + " 项；覆盖 " + Object.keys((r && r.overrides) || {}).length + " 项。",
  });

  api.action("message.configSet", {
    description: DEPRECATED + "wb.configCenterSet）。写入配置覆盖项，值由宿主按声明校验（越界/格式错会抛错）；没有当前方案时宿主自动建「本机配置」并激活。",
    input: {
      type: "object",
      properties: {
        values: { type: "object", description: "要写入的配置项，如 {\"sound.enabled\": false, \"quiet.from\": \"22:30\"}" },
      },
      required: ["values"],
    },
    examples: [{ purpose: "关闭提示音并设置免打扰", args: { values: { "sound.enabled": false, "quiet.enabled": true, "quiet.from": "22:30" } } }],
    execute: async (args) => callHost("wb.configCenterSet", { domain: domain, values: args && args.values }),
    render: (r) => "已更新消息配置：" + changedText(r),
  });

  api.action("message.configReset", {
    description: DEPRECATED + "wb.configCenterReset）。从当前方案里清除配置覆盖项；不传 ids 表示全部重置。",
    input: {
      type: "object",
      properties: { ids: { type: "array", items: { type: "string" }, description: "要重置的配置项 id 列表" } },
    },
    execute: async (args) => callHost("wb.configCenterReset", { domain: domain, keys: args && args.ids }),
    render: (r) => "已重置 " + ((r && r.reset) || []).length + " 个配置项。",
  });

  api.action("message.configSchemeCreate", {
    description: DEPRECATED + "wb.configCenterSchemeCreate）。新建配置方案并立即切换过去；from=current 复制当前值，from=default 从声明默认值开始。",
    input: { type: "object", properties: { name: { type: "string", description: "方案名称，1–100 个字" }, from: { type: "string", enum: ["current", "default"] } }, required: ["name"] },
    execute: async (args) => callHost("wb.configCenterSchemeCreate", { domain: domain, name: args && args.name, from: args && args.from }),
    render: (r) => "已新建并启用配置方案：" + schemeNameOf(r),
  });

  api.action("message.configSchemeRename", {
    description: DEPRECATED + "wb.configCenterSchemeRename）。重命名配置方案。",
    input: { type: "object", properties: { id: { type: "string" }, name: { type: "string" } }, required: ["id", "name"] },
    execute: async (args) => callHost("wb.configCenterSchemeRename", { domain: domain, id: args && args.id, name: args && args.name }),
    render: (r) => "配置方案已改名：" + schemeNameOf(r),
  });

  api.action("message.configSchemeDelete", {
    description: DEPRECATED + "wb.configCenterSchemeDelete）。软删除配置方案；删除当前方案后回到声明默认值。",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: async (args) => callHost("wb.configCenterSchemeDelete", { domain: domain, id: args && args.id }),
    render: (r) => "配置方案已删除，当前方案 " + schemeNameOf(r),
  });

  api.action("message.configSchemeActivate", {
    description: DEPRECATED + "wb.configCenterSchemeActivate）。切换当前设备的配置方案；id 传空表示不使用方案、回到声明默认配置。",
    input: { type: "object", properties: { id: { type: "string" } } },
    execute: async (args) => callHost("wb.configCenterSchemeActivate", { domain: domain, id: args && args.id }),
    render: (r) => (r && r.activeSchemeId ? "已切换配置方案" : "已改为不使用方案（插件默认配置）"),
  });
}
