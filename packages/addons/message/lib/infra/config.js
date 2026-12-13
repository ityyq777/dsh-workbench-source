/**
 * 消息插件的配置项：白名单 schema（唯一事实源）+ 宿主统一配置中心的接入层。
 *
 * 所有权已上移：配置声明通过 registerDomain({ config: configDecl() }) 交给宿主，方案与
 * 覆盖项存在宿主的 host_config_scheme 表；本插件只在 setup 里 bindHostConfig(api) 缓存
 * 当前生效值，读取全部走 api.config.values()（宿主整批写入后由 onChange 让缓存失效），
 * 不再自建配置表、不再读写 meta、也不再把配置塞进同步与备份。
 *
 * 声明集中在 CONFIG_NODES 一棵树里：分组用 children 直接带子分组与配置项，按作者顺序混排，
 * 深度优先顺序就是配置页顺序（组=卡片、项=行），层级与先后关系在声明里一眼可见。
 *
 * 插件不再注册 message.config*（旧配置兼容 action） / message.config*（旧配置兼容 action） 兼容 action，
 * 内部原样转调宿主 wb.configCenter* 的 action 并返回宿主结果。
 */

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

export const CONFIG_DOMAIN = "wb-addon-message";
export const SCHEMA_VERSION = 1;

// 分组支持三级：parent 指向本级上级的 key，「提醒」「显示」只做容器，不带直属项。
// 组节点后面紧跟它的直属项，数组顺序就是宿主配置页的渲染顺序；分组只决定展示位置，
// 配置项的 key 才是覆盖值的存储键，所以分组可以自由拆并。
export const CONFIG_NODES = [
  // 「提醒」收与收到消息时的声音/安静有关的组：响不响（提示音）、什么时候不响（免打扰）、
  // 免打扰的时段（免打扰的子组，第三层）。
  { kind: "group", id: "alert", zh: "提醒", en: "Alerts",
    children: [
      { kind: "group", id: "sound", zh: "提示音", en: "Sound",
        children: [
          {
            kind: "item",
            id: "sound.enabled", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "新消息提示音", en: "Sound for new messages",
            hintZh: "控制收到新消息时是否播放提示音。关掉后提示音完全静音，未读计数与悬浮按钮角标照常增加；开着时下面的音量、后台发声与免打扰才有意义。",
            hintEn: "Controls the tone played when a new message arrives. When off, messages arrive silently while the unread count and the floating badge keep updating; the volume, background and quiet-hours options below only matter while it is on. Delivery and storage are never affected.",
          },
          {
            kind: "item",
            id: "sound.volume", condition: { dependent_config_key: "sound.enabled", condition_value: true }, type: "number", surface: "ui", apply: "mount", default: 0.4, min: 0, max: 1,
            zh: "音量", en: "Volume",
            hintZh: "提示音的音量，取值 0 到 1，步长 0.1，默认 0.4。0 等于静音，1 最响；它只缩放内置合成音，不改变系统音量，也不影响消息入库。",
            hintEn: "Volume of the alert tone, from 0 to 1 in 0.1 steps, default 0.4. 0 is silent and 1 is the loudest; it only scales the built-in synthesized tone, never the system volume, and never affects whether messages are stored.",
          },
          {
            kind: "item",
            id: "sound.whileHidden", condition: { dependent_config_key: "sound.enabled", condition_value: true }, type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "窗口不在前台也响", en: "Play while hidden",
            hintZh: "工作台窗口在后台时是否仍然发声：关闭时只在页面可见时响，避免切到别的应用后突然出声；打开后即使窗口被遮住，收到新消息也照常提醒。",
            hintEn: "Whether the tone still plays while the workbench window is in the background. Off by default, so only a visible workbench makes noise; turn it on when you need audible alerts even with another app in front. Unread counts are unaffected either way.",
          },
        ],
      },
      // 总开关与放行级别留在「免打扰」自身，具体时段拆到子组，免得一屏四行混在一起。
      { kind: "group", id: "quiet", zh: "免打扰", en: "Quiet Hours",
        children: [
          {
            kind: "item",
            id: "quiet.enabled", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "启用免打扰", en: "Enable quiet hours",
            hintZh: "开启后，在设定的时段内收到的消息默认不发声，消息本身照常入库、未读照常累加；时段内还能响的级别由下一项决定，关掉则全天按提示音设置发声。",
            hintEn: "When on, messages that arrive inside the window below stay silent; they are still stored and still count as unread. Which levels may break through is set by the next option, and with this off the normal sound settings apply all day.",
          },
          {
            kind: "item",
            id: "quiet.levels", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, type: "multi", surface: "ui", apply: "mount", default: ["warning", "error"],
            zh: "免打扰仍响的级别", en: "Levels that still sound",
            hintZh: "免打扰时段内仍然发声的级别，默认只放行警告与错误，其余级别静音。勾选的级别越多，安静的时段被打断得越频繁；不开免打扰时这一项不显示。",
            hintEn: "Message levels that may still play during quiet hours; by default only warning and error get through and the rest stay silent. The more levels you tick, the more often a quiet window is interrupted. The option only appears while quiet hours are on.",
            values: [
              { value: "info", zh: "提示", en: "Info" },
              { value: "success", zh: "成功", en: "Success" },
              { value: "warning", zh: "警告", en: "Warning" },
              { value: "error", zh: "错误", en: "Error" },
            ],
          },
          // 时段是免打扰的子组（第三层）：只有「免打扰」打开后才看得见这两行。
          { kind: "group", id: "quiet.window", zh: "免打扰时段", en: "Quiet Window",
            children: [
              {
                kind: "item",
                id: "quiet.from", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, type: "time", surface: "ui", apply: "mount", default: "22:00",
                zh: "免打扰开始", en: "Quiet from",
                hintZh: "免打扰时段的开始时刻，24 小时制 HH:MM，默认 22:00。结束时刻早于开始时会按跨零点区间处理，例如 22:00 到 08:00 覆盖整夜。",
                hintEn: "Start of the quiet window in 24-hour HH:MM, default 22:00. If the end time is earlier, the window wraps past midnight, so 22:00 to 08:00 covers the whole night. It applies to every new message, not to stored history, and repeats every day, weekends included.",
              },
              {
                kind: "item",
                id: "quiet.to", condition: { dependent_config_key: "quiet.enabled", condition_value: true }, type: "time", surface: "ui", apply: "mount", default: "08:00",
                zh: "免打扰结束", en: "Quiet until",
                hintZh: "免打扰时段的结束时刻，24 小时制 HH:MM，默认 08:00，这一分钟本身不算在时段内。与开始时刻设成相同的值表示全天免打扰。",
                hintEn: "End of the quiet window in 24-hour HH:MM, default 08:00, and the ending minute itself is already outside. Setting it equal to the start time keeps quiet hours running all day, so every level stays silent around the clock. The window repeats daily, weekends included.",
              },
            ],
          },
        ],
      },
    ],
  },
  // 页面外观、列表、悬浮入口都属于界面呈现，收进同一个顶层容器。
  { kind: "group", id: "display", zh: "显示", en: "Display",
    children: [
      // 底色管的是整页外壳，单独成组放在最前：它决定一整页的观感。
      { kind: "group", id: "display.page", zh: "页面外观", en: "Page Appearance",
        children: [
          {
            kind: "item",
            // 底色归属主自己：宿主进消息页时读这一项，true 才把页面外壳换成只剩主题底层。
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后消息页只保留主题底层，皮肤壁纸从页面外壳透出来；收件列表与卡片仍保留各自底色，所以普通纯色主题下几乎看不出变化，只有换用带壁纸的主题才明显。",
            hintEn: "Keep only the base theme layer on the message page so a skin wallpaper shows through the shell. The inbox list and cards keep their own backgrounds, so with plain flat themes the change is barely visible. Only the host page shell is affected.",
          },
        ],
      },
      { kind: "group", id: "list", zh: "列表分页", en: "List Pagination",
        children: [
          {
            kind: "item",
            id: "list.pageSize", type: "enum", surface: "ui", apply: "mount", default: 20,
            zh: "每页条数", en: "Page size",
            hintZh: "收件箱每页的条数档位：12、20、50 条，默认 20。收件箱当前固定按 20 条一页请求，改档只保存偏好，不会改变实际分页与翻页节奏。",
            hintEn: "Page size for the inbox: 12, 20 or 50 rows, default 20. The inbox currently always requests 20 rows per page, so changing this only stores the preference and does not repaginate the list. Reloading does not apply it either.",
            values: [
              { value: 12, zh: "12 条", en: "12" },
              { value: 20, zh: "20 条", en: "20" },
              { value: 50, zh: "50 条", en: "50" },
            ],
          },
        ],
      },
      // 悬浮入口的「怎么显示」与「怎么收起」拆开：位置是常调项，收起行为基本一次调好。
      { kind: "group", id: "float", zh: "悬浮入口", en: "Floating Button",
        children: [
          {
            kind: "item",
            id: "float.enabled", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "显示消息悬浮入口", en: "Show floating message button",
            hintZh: "在任意页面右下角常驻一个消息按钮并带未读角标，默认开启。关闭后按钮立即隐藏、角标清零；重新打开后再收到消息或页面重新可见时角标会补齐。",
            hintEn: "A persistent message button with an unread badge in the page corner, on by default. Turning it off hides the button at once and clears the badge; after turning it back on the count catches up with the next message or the next time the page becomes visible.",
          },
          {
            kind: "item",
            id: "float.position", type: "enum", surface: "ui", apply: "mount", default: "bottom-right",
            zh: "悬浮入口位置", en: "Floating position",
            hintZh: "没有拖动过按钮时的默认停靠角，可选右下角或左下角，默认右下角。两个角位都会自动抬到输入框上方；右下角与其它浮层重叠时改到左下角。",
            hintEn: "Default corner when the button has not been dragged: bottom right (default) or bottom left. Both corners lift the button above the bottom composer, so switch to the left only when something else already occupies the bottom right. A position saved by dragging overrides this corner.",
            values: [
              { value: "bottom-right", zh: "右下角", en: "Bottom right" },
              { value: "bottom-left", zh: "左下角", en: "Bottom left" },
            ],
          },
          {
            kind: "item",
            id: "float.customPos", type: "string", surface: "ui", apply: "mount", default: "", maxLength: 32,
            zh: "自定义位置", en: "Custom position",
            hintZh: "拖动悬浮按钮松手后自动写入的归一化中心坐标，格式为「rx,ry」，两个数都在 0 到 1 之间，最长 32 个字符。清空或写入非法值会回退到上一项设置的角位，一般不用手改。",
            hintEn: "Normalized centre \"rx,ry\" written automatically when a drag ends; both numbers are between 0 and 1 and the value is capped at 32 characters. Clearing it or entering something invalid falls back to the corner above, so manual edits are rarely needed.",
          },
          { kind: "group", id: "float.behavior", zh: "贴边与收起", en: "Edge Behaviour",
            children: [
              {
                kind: "item",
                id: "float.idleSeconds", condition: { dependent_config_key: "float.enabled", condition_value: true }, type: "int", surface: "ui", apply: "mount", default: 3, min: 0, max: 60,
                zh: "空闲多久贴边收起（秒）", en: "Idle seconds before edge collapse",
                hintZh: "指针空闲多少秒后让悬浮按钮半隐藏贴边，范围 0 到 60 秒，默认 3。0 表示永不自动收起；只有按钮距左或右边缘 48 像素以内才会贴边，悬停、聚焦或拖拽中都不收起。",
                hintEn: "Seconds of pointer idle before the floating button tucks halfway off the edge, 0 to 60, default 3. 0 disables it, and it only happens within 48 px of the left or right edge, never while the button is hovered, focused or dragged.",
              },
              {
                kind: "item",
                id: "float.edgeSnap", condition: { dependent_config_key: "float.enabled", condition_value: true }, type: "bool", surface: "ui", apply: "mount", default: true,
                zh: "靠近边缘自动半隐藏", en: "Auto collapse at the edge",
                hintZh: "是否允许悬浮按钮空闲时半隐藏贴边，默认开启。关闭后按钮始终完整显示，即使贴着左右边缘也不会缩进去；开启时还要配合上一项的空闲秒数才生效。",
                hintEn: "Whether the floating button may tuck halfway off the edge when idle, on by default. When off it always stays fully visible even next to the edge; when on it also needs a non-zero idle time from the option above.",
              },
            ],
          },
        ],
      },
    ],
  },
  // 保留期管的是已读消息清理，和提醒、显示都无关，留在顶层。
  { kind: "group", id: "retention", zh: "数据保留", en: "Data Retention",
    children: [
      {
        kind: "item",
        id: "retention.readDays", type: "int", surface: "api", apply: "api", default: 30, min: 0, max: 3650,
        zh: "已读保留天数", en: "Keep read messages (days)",
        hintZh: "已读消息超过这个天数就自动清理，范围 0 到 3650 天，默认 30。0 表示不按时间清理；未读消息永远不按时间删除，清理在发送新消息时顺带执行，单次最多 200 条。",
        hintEn: "Read messages older than this are pruned automatically, 0 to 3650 days, default 30. 0 disables time-based pruning; unread messages never expire by age, and pruning runs alongside sending a new message, at most 200 rows per pass. Separately, once the inbox holds 5000 rows the oldest read messages are dropped regardless of this value.",
      },
    ],
  },
];

/** 派生视图：只取分组 / 只取配置项（元素与 CONFIG_NODES 里的同名字段一致）。 */
const FLAT = flattenConfigNodes(CONFIG_NODES);
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = FLAT.items;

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

/**
 * 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。
 * 树原样交给宿主，parent / group / order 由宿主按深度优先顺序一次性推导。
 */
export function configDecl() {
  return { nodes: configDeclNodes(CONFIG_NODES, declItem) };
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
