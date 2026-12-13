/**
 * 消息插件的配置项：白名单 schema（唯一事实源）+ 宿主统一配置中心的接入层。
 *
 * 所有权已上移：配置声明通过 registerDomain({ config: configDecl() }) 交给宿主，方案与
 * 覆盖项存在宿主的 host_config_scheme 表；本插件只在 setup 里 bindHostConfig(api) 缓存
 * 当前生效值，读取全部走 api.config.values()（宿主整批写入后由 onChange 让缓存失效），
 * 不再自建配置表、不再读写 meta、也不再把配置塞进同步与备份。
 *
 * 声明集中在 CONFIG_NODES 一张表里：分组与配置项按数组顺序排列，组节点后面紧跟它的
 * 直属项，宿主配置页按数组下标渲染（组=卡片、项=行），先后顺序在声明里就能看出来。
 *
 * 插件不再注册 message.config*（旧配置兼容 action） / message.config*（旧配置兼容 action） 兼容 action，
 * 内部原样转调宿主 wb.configCenter* 的 action 并返回宿主结果。
 */

export const CONFIG_DOMAIN = "wb-addon-message";
export const SCHEMA_VERSION = 1;

// 分组支持三级：parent 指向本级上级的 key，「提醒」「显示」只做容器，不带直属项。
// 组节点后面紧跟它的直属项，数组顺序就是宿主配置页的渲染顺序；分组只决定展示位置，
// 配置项的 key 才是覆盖值的存储键，所以分组可以自由拆并。
export const CONFIG_NODES = [
  // 「提醒」收与收到消息时的声音/安静有关的组：响不响（提示音）、什么时候不响（免打扰）、
  // 免打扰的时段（免打扰的子组，第三层）。
  { kind: "group", id: "alert", zh: "提醒", en: "Alerts" },
  { kind: "group", id: "sound", zh: "提示音", en: "Sound", parent: "alert" },
  {
    kind: "item",
    id: "sound.enabled", group: "sound", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "新消息提示音", en: "Sound for new messages",
    hintZh: "关闭后收到新消息不再发声（未读数照常增加）", hintEn: "When off, new messages stay silent (unread count still grows)",
  },
  {
    kind: "item",
    id: "sound.volume", condition: { dependent_config_key: "sound.enabled", condition_value: true }, group: "sound", type: "number", surface: "ui", apply: "mount", default: 0.4, min: 0, max: 1,
    zh: "音量", en: "Volume",
    hintZh: "0 到 1 之间，默认 0.4", hintEn: "Between 0 and 1, default 0.4",
  },
  {
    kind: "item",
    id: "sound.whileHidden", condition: { dependent_config_key: "sound.enabled", condition_value: true }, group: "sound", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "窗口不在前台也响", en: "Play while hidden",
    hintZh: "关闭时只在工作台可见时发声，避免后台突然响", hintEn: "When off, only sound while the workbench is visible",
  },
  // 总开关与放行级别留在「免打扰」自身，具体时段拆到子组，免得一屏四行混在一起。
  { kind: "group", id: "quiet", zh: "免打扰", en: "Quiet Hours", parent: "alert" },
  {
    kind: "item",
    id: "quiet.enabled", group: "quiet", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "启用免打扰", en: "Enable quiet hours",
    hintZh: "开启后时间段内不发声，消息照常入库", hintEn: "Inside the window messages are stored silently",
  },
  {
    kind: "item",
    id: "quiet.levels", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, group: "quiet", type: "multi", surface: "ui", apply: "mount", default: ["warning", "error"],
    zh: "免打扰仍响的级别", en: "Levels that still sound",
    hintZh: "默认只放行警告与错误", hintEn: "By default only warning and error are let through",
    values: [
      { value: "info", zh: "提示", en: "Info" },
      { value: "success", zh: "成功", en: "Success" },
      { value: "warning", zh: "警告", en: "Warning" },
      { value: "error", zh: "错误", en: "Error" },
    ],
  },
  // 时段是免打扰的子组（第三层）：只有「免打扰」打开后才看得见这两行。
  { kind: "group", id: "quiet.window", zh: "免打扰时段", en: "Quiet Window", parent: "quiet" },
  {
    kind: "item",
    id: "quiet.from", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, group: "quiet.window", type: "time", surface: "ui", apply: "mount", default: "22:00",
    zh: "免打扰开始", en: "Quiet from",
    hintZh: "24 小时制 HH:MM；跨零点自动按夜间区间处理", hintEn: "24h HH:MM; windows crossing midnight are handled",
  },
  {
    kind: "item",
    id: "quiet.to", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, group: "quiet.window", type: "time", surface: "ui", apply: "mount", default: "08:00",
    zh: "免打扰结束", en: "Quiet until",
    hintZh: "等于开始时间表示全天免打扰", hintEn: "Same as start means all day",
  },
  // 页面外观、列表、悬浮入口都属于界面呈现，收进同一个顶层容器。
  { kind: "group", id: "display", zh: "显示", en: "Display" },
  // 底色管的是整页外壳，单独成组放在最前：它决定一整页的观感。
  { kind: "group", id: "display.page", zh: "页面外观", en: "Page Appearance", parent: "display" },
  {
    kind: "item",
    // 底色归属主自己：宿主进消息页时读这一项，true 才把页面外壳换成只剩主题底层。
    id: "ui.pageTransparent", group: "display.page", type: "bool", surface: "ui", apply: "mount", default: false,
    zh: "背景透明", en: "Transparent background",
    hintZh: "打开后消息页只留主题底层，皮肤壁纸透出来；收件列表与卡片仍有自己的底色",
    hintEn: "When on, the page keeps only the base layer so the skin wallpaper shows through; the inbox and cards keep their own background",
  },
  { kind: "group", id: "list", zh: "列表分页", en: "List Pagination", parent: "display" },
  {
    kind: "item",
    id: "list.pageSize", group: "list", type: "enum", surface: "ui", apply: "mount", default: 20,
    zh: "每页条数", en: "Page size",
    hintZh: "收件箱每页显示多少条", hintEn: "Messages per page in Inbox",
    values: [
      { value: 12, zh: "12 条", en: "12" },
      { value: 20, zh: "20 条", en: "20" },
      { value: 50, zh: "50 条", en: "50" },
    ],
  },
  // 悬浮入口的「怎么显示」与「怎么收起」拆开：位置是常调项，收起行为基本一次调好。
  { kind: "group", id: "float", zh: "悬浮入口", en: "Floating Button", parent: "display" },
  {
    kind: "item",
    id: "float.enabled", group: "float", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "显示消息悬浮入口", en: "Show floating message button",
    hintZh: "任意页面右下角常驻消息按钮，带未读角标；关闭后该按钮立即隐藏", hintEn: "A persistent message button in the corner with unread badge; turning it off hides it",
  },
  {
    kind: "item",
    id: "float.position", group: "float", type: "enum", surface: "ui", apply: "mount", default: "bottom-right",
    zh: "悬浮入口位置", en: "Floating position",
    hintZh: "右下角默认避开输入区；与其它浮层冲突时可换到左下角", hintEn: "Bottom right avoids the input area; switch to bottom left when it collides",
    values: [
      { value: "bottom-right", zh: "右下角", en: "Bottom right" },
      { value: "bottom-left", zh: "左下角", en: "Bottom left" },
    ],
  },
  {
    kind: "item",
    id: "float.customPos", group: "float", type: "string", surface: "ui", apply: "mount", default: "", maxLength: 32,
    zh: "自定义位置", en: "Custom position",
    hintZh: "拖拽后自动写入「rx,ry」归一化中心；清空即回到默认角，一般无需手改",
    hintEn: "Written after a drag as normalized center \"rx,ry\"; clear it to return to the default corner",
  },
  { kind: "group", id: "float.behavior", zh: "贴边与收起", en: "Edge Behaviour", parent: "float" },
  {
    kind: "item",
    id: "float.idleSeconds", condition: { dependent_config_key: "float.enabled", condition_value: true }, group: "float.behavior", type: "int", surface: "ui", apply: "mount", default: 3, min: 0, max: 60,
    zh: "空闲多久贴边收起（秒）", en: "Idle seconds before edge collapse",
    hintZh: "0 表示不自动收起；只在按钮靠近左右边缘时生效", hintEn: "0 disables; only applies near the left or right edge",
  },
  {
    kind: "item",
    id: "float.edgeSnap", condition: { dependent_config_key: "float.enabled", condition_value: true }, group: "float.behavior", type: "bool", surface: "ui", apply: "mount", default: true,
    zh: "靠近边缘自动半隐藏", en: "Auto collapse at the edge",
    hintZh: "关闭后空闲也不会贴边，按钮始终完整显示", hintEn: "When off the button never collapses at the edge",
  },
  // 保留期管的是已读消息清理，和提醒、显示都无关，留在顶层。
  { kind: "group", id: "retention", zh: "数据保留", en: "Data Retention" },
  {
    kind: "item",
    id: "retention.readDays", group: "retention", type: "int", surface: "api", apply: "api", default: 30, min: 0, max: 3650,
    zh: "已读保留天数", en: "Keep read messages (days)",
    hintZh: "已读消息超过该天数自动清理；未读永不按时间清理，0 表示不按时间清理", hintEn: "Read messages older than this are pruned; unread never expires by time, 0 disables",
  },
];

/** 派生视图：只取分组 / 只取配置项（元素与 CONFIG_NODES 里的同名字段一致）。 */
export const CONFIG_GROUPS = CONFIG_NODES.filter((node) => node.kind === "group")
  .map((node) => { const copy = Object.assign({}, node); delete copy.kind; return copy; });
export const CONFIG_ITEMS = CONFIG_NODES.filter((node) => node.kind === "item")
  .map((node) => { const copy = Object.assign({}, node); delete copy.kind; return copy; });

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
function declItem(item) {
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
    group: item.group,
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
  // 条件展示由宿主统一执行：声明里写依赖，页面不再逐处手写判断。
  if (item.condition) decl.condition = item.condition;

  return decl;
}

/** 交给宿主配置中心的声明：分组与配置项都以本文件的 CONFIG_NODES 为唯一事实源，数组顺序即渲染顺序。 */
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

// ---------------------------------------------------------------------------
// 宿主配置中心的只读句柄 + 内存缓存
// ---------------------------------------------------------------------------

let hostConfig = null;
let stopListening = null;
let valuesCache = null;

/** 声明里的默认值（数组按值复制，避免调用方改到 CONFIG_NODES）。 */
function declaredValues() {
  const values = {};
  for (const item of CONFIG_ITEMS) {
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
      for (const item of CONFIG_ITEMS) {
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
  for (const item of CONFIG_ITEMS) {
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
    groups: CONFIG_GROUPS,
    items: CONFIG_ITEMS.map(publicItem),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    scheme: loaded.scheme,
    schemes: [],
  };
}
