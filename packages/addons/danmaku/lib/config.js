"use strict";
// 配置项元数据与读取：CONFIG_NODES 是唯一事实源——组是配置页的一张卡、项是卡里的
// 一行，两者写在同一份数组里，子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染，组节点后面紧跟它的直属项；
// CONFIG_GROUPS / CONFIG_ITEMS 只是这份表的两个筛选视图，不再维护第二张表。
// 「配置项的值」与「配置方案」由宿主统一配置中心维护（表 host_config_scheme），
// 本插件只在内存里缓存当前生效值。插件不建自己的 <域>_config_scheme 表，也不再
// 读写 meta 里的覆盖项。组节点支持 parent 形成多级分组（子组 id 统一写作
// 「父组.含义」），只影响配置页的层级导航，不改变配置项的取值与读取路径。

import { configDeclNodes, flattenConfigNodes } from "../../lib/backend/config-nodes.js";

export const DOMAIN = "wb-addon-danmaku";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  // 顶层组收敛为「播放 / 外观 / 桌面」三个功能面；每个功能面下按「用户在配置页上会问的
  // 一个问题」切成叶子组，叶子组只放回答同一问题的条目（1–2 条）。
  // 每个组节点后面紧跟它的直属项，数组顺序就是配置页的渲染顺序。
  { kind: "group", id: "player", zh: "播放", en: "Playback",
    children: [
      // 「播放」本层保留最常用的两行：要不要出现、出现在哪一端——这是同一个问题，拆开反而
      // 让总开关多一层点击。轮播节奏与打字暂停各自成组，因为它们问的是另外两件事。
      {
        kind: "item",
        id: "enabled",
        type: "bool",
        surface: "ui",
        apply: "runtime",
        default: true,
        zh: "启用弹幕",
        en: "Enabled",
        hintZh: "关掉后 DSH 窗口层与桌面层都不再出现新的弹幕，正在轮播的也会停下，库里的弹幕条目原样保留。想临时静一静又不想删内容时关它；重新打开即恢复轮播，单条自己的开关仍然有效。",
        hintEn: "Turning it off stops new danmaku on both the DSH window layer and the desktop layer and halts the rotation, while every entry in the library is kept. Use it to silence the overlay for a while without deleting lines; switching it back on resumes rotation, and each entry's own switch still decides whether that line can appear.",
      },
      {
        kind: "item",
        id: "surface",
        type: "enum",
        surface: "ui",
        apply: "runtime",
        default: "dsh",
        zh: "显示位置",
        en: "Surface",
        values: [
          { value: "dsh", zh: "仅 DSH 窗口", en: "DSH window only" },
          { value: "desktop", zh: "仅桌面", en: "Desktop only" },
          { value: "both", zh: "DSH 窗口 + 桌面", en: "Both" },
          { value: "none", zh: "都不显示", en: "Nowhere" },
        ],
        hintZh: "弹幕出现在哪一端：仅 DSH 窗口跟随应用主界面；仅桌面用独立透明窗覆盖屏幕，应用最小化后仍可见；两端同时开；都不显示则任何一端都不出现，只剩库里的内容。桌面层首次启用可能下载 Electron 运行时。",
        hintEn: "Where danmaku appear: the DSH window draws inside the app; Desktop uses separate transparent windows over the screen and stays visible when the app is minimized; Both runs the two at once; Nowhere draws nothing anywhere and only the library remains. Enabling the desktop layer may download the Electron runtime the first time.",
      },
      { kind: "group", id: "player.rotation", zh: "轮播节奏", en: "Rotation Pacing",
        children: [
          {
            kind: "item",
            id: "intervalMs",
            type: "int",
            surface: "ui",
            apply: "runtime",
            default: 1400,
            min: 400,
            max: 10000,
            zh: "出现间隔（毫秒）",
            en: "Interval (ms)",
            hintZh: "两条弹幕之间的等待时间，范围 400–10000 毫秒，越小越密。设 400 时几乎连续往外冒，两个显示层共用这一节奏；设 10000 时十秒才出一条，适合库很大、只想偶尔看到一句。首条约在 1.2 秒内出现，之后才按此间隔。",
            hintEn: "The wait between two danmaku, from 400 to 10000 milliseconds; lower is denser. At 400 lines come almost back to back and both display layers share the one rhythm; at 10000 only one line appears every ten seconds, which suits a big library you want to glance at. The first line shows within about 1.2 seconds, then this interval takes over.",
          },
          {
            kind: "item",
            id: "order",
            type: "enum",
            surface: "ui",
            apply: "runtime",
            default: "shuffle",
            zh: "轮播顺序",
            en: "Order",
            values: [
              { value: "shuffle", zh: "随机（每轮不重复）", en: "Shuffle (no repeat per round)" },
              { value: "sequence", zh: "按列表顺序", en: "List order" },
            ],
            hintZh: "随机模式用洗牌袋：一轮里每条至少出现一次，库里的「出现权重」越高，入袋次数越多、出现越频繁，洗完重洗并避免与上一条重复。按列表顺序则从第一条起逐条循环，适合有先后的句子。",
            hintEn: "Shuffle draws from a bag: every entry appears once per round, entries with a higher weight in the library are added more times and show more often, and the bag reshuffles without repeating the previous line. List order walks entries from the top and loops, which suits lines whose sequence matters.",
          },
        ],
      },
      // 「打字时暂停」是输入干扰问题，不是外观问题：原来塞在「外观 / 动效」里，用户按外观找
      // 不到它；移到播放这一面，它和轮播节奏并列，各自回答「什么时候走」与「什么时候停」。
      { kind: "group", id: "player.pause", zh: "输入暂停", en: "Pause While Typing",
        children: [
          {
            kind: "item",
            id: "pauseOnInput",
            type: "bool",
            surface: "ui",
            apply: "runtime",
            default: true,
            zh: "打字时暂停",
            en: "Pause while typing",
            hintZh: "在输入框、文本域或可编辑区域里打字时弹幕暂停；停手 3 秒或焦点移开约 0.12 秒后自动继续。只是点一下输入框、没有输入不会触发暂停，看列表、点按钮也不受影响。",
            hintEn: "Typing inside an input, textarea or editable area pauses the overlay; it resumes 3 seconds after you stop or about 0.12 seconds after focus leaves. Clicking an input without typing does not pause it, and reading lists or pressing buttons is unaffected.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "look", zh: "外观", en: "Appearance",
    children: [
      // 「外观」本层不再挂直属项：「背景透明」管的是弹幕页外壳，和弹幕本身的文字/速度/范围
      // 不是一件事，单独成组；原来的「滚动与布局」三项也被拆成「滚动速度」与「占屏范围」。
      { kind: "group", id: "look.text", zh: "文字显示", en: "Text Display",
        children: [
          {
            kind: "item",
            id: "fontSize",
            type: "int",
            surface: "ui",
            apply: "runtime",
            default: 15,
            min: 11,
            max: 28,
            zh: "字号（像素）",
            en: "Font size (px)",
            hintZh: "弹幕文字的字号，范围 11–28 像素，默认 15。调小到 11–13 让长句少占横向空间、一屏能容更多行；调大到 24–28 在桌面大屏或远看时更清楚，但每条更宽、滚过的时间也更长。库条目自己填了字号时以单条为准。",
            hintEn: "Font size for danmaku text, 11 to 28 pixels, default 15. Smaller values such as 11–13 keep long lines narrow so more fit on screen; larger ones such as 24–28 stay readable on a big desktop monitor or from a distance but make every line wider and longer to scroll past. An entry with its own font size overrides this.",
          },
          {
            kind: "item",
            id: "opacity",
            type: "number",
            surface: "ui",
            apply: "runtime",
            default: 0.92,
            min: 0.2,
            max: 1,
            zh: "不透明度",
            en: "Opacity",
            hintZh: "弹幕文字的不透明度，范围 0.2–1，默认 0.92，每次改 0.01。调到 0.3 左右文字很淡、几乎只当背景气氛；接近 1 则完全实心，浅色壁纸上更清楚。播放区与桌面层都跟随，库条目自带透明度时以单条为准。",
            hintEn: "Opacity of danmaku text, from 0.2 to 1 in steps of 0.01, default 0.92. Around 0.3 the text is faint and mostly ambient; close to 1 it is fully solid and stays legible over a light wallpaper. The playback area and the desktop layer both follow it, and an entry with its own opacity overrides this.",
          },
        ],
      },
      { kind: "group", id: "look.speed", zh: "滚动速度", en: "Scroll Speed",
        children: [
          {
            kind: "item",
            id: "speed",
            type: "int",
            surface: "ui",
            apply: "runtime",
            default: 150,
            min: 40,
            max: 500,
            zh: "滚动速度（像素/秒）",
            en: "Speed (px/s)",
            hintZh: "弹幕横向飞过的速度，单位像素每秒，范围 40–500，默认 150。40–80 慢慢飘过，适合长句细读，但屏幕同时挤着更多条；300–500 一闪而过，干扰小却来不及看完。实际停留时间还跟句子长度有关，句子越宽走得越久。",
            hintEn: "How fast danmaku travel across the screen in pixels per second, 40 to 500, default 150. Values like 40–80 drift slowly and suit reading long lines, though more lines crowd the screen at once; 300–500 flash past with little distraction but are hard to finish. Actual time on screen also depends on line length: wider text stays longer.",
          },
        ],
      },
      { kind: "group", id: "look.spread", zh: "占屏范围", en: "Screen Footprint",
        children: [
          {
            kind: "item",
            id: "lanes",
            type: "int",
            surface: "ui",
            apply: "runtime",
            default: 7,
            min: 1,
            max: 12,
            zh: "泳道数",
            en: "Lanes",
            hintZh: "弹幕占用的横向泳道数，范围 1–12，默认 7。设 1–3 时所有句子挤在少数几行、重叠更多；设 10–12 铺满整个高度，屏幕矮时每行会被压到最低 24 像素。范围还会被「占屏范围」裁短，上半屏只在上半屏分泳道。",
            hintEn: "How many horizontal lanes danmaku use, 1 to 12, default 7. Values like 1–3 squeeze every line into a few rows with more overlap; 10–12 spreads them over the full height, and on a short screen each lane shrinks to a 24-pixel minimum. The band setting can cut the area short, so Upper splits lanes only in the top half.",
          },
          {
            kind: "item",
            id: "band",
            type: "enum",
            surface: "ui",
            apply: "runtime",
            default: "full",
            zh: "分布区域",
            en: "Band",
            values: [
              { value: "full", zh: "整屏", en: "Whole screen" },
              { value: "upper", zh: "上半屏", en: "Upper half" },
              { value: "lower", zh: "下半屏", en: "Lower half" },
            ],
            hintZh: "弹幕占屏幕的哪一段：全屏从顶部约 6 像素铺到 92% 高度，适合当背景满屏滚动；上半屏只占顶部到 50%，下半屏从 45% 起，给下方的窗口或任务栏留出视线。库条目指定了范围时以单条为准。",
            hintEn: "Which part of the screen danmaku occupy: Full spans from about 6 pixels at the top down to 92% of the viewport for a whole-screen effect; Upper keeps to the top half and Lower starts at 45%, leaving the rest of the screen clear. An entry with its own band overrides this.",
          },
        ],
      },
      { kind: "group", id: "look.motion", zh: "动效", en: "Motion",
        children: [
          {
            kind: "item",
            id: "motion",
            type: "enum",
            surface: "ui",
            apply: "runtime",
            default: "auto",
            zh: "动效",
            en: "Motion",
            values: [
              { value: "auto", zh: "跟随系统（减少动态时静止淡出）", en: "Follow system (fade when reduced motion)" },
              { value: "off", zh: "直接淡出", en: "Always fade" },
            ],
            hintZh: "自动跟随系统的「减少动态效果」偏好：系统开着就原地淡入淡出，否则从左向右飞。选「关闭动效」则无论系统怎么设都只用原地淡入淡出约 4.2 秒，画面更安静，适合容易晕动或录屏时不想有横穿文字。",
            hintEn: "Auto follows the system's reduce-motion preference: fade in and out in place when it is on, otherwise fly from left to right. With Off, every line only fades in place for about 4.2 seconds whatever the system says, which is calmer and keeps screen recordings free of crossing text.",
          },
        ],
      },
      { kind: "group", id: "look.page", zh: "页面底色", en: "Page Background",
        children: [
          {
            kind: "item",
            // 底色归属主自己：宿主进弹幕页时读这一项，true 才把页面外壳换成只剩主题底层。
            id: "ui.pageTransparent",
            type: "bool",
            surface: "ui",
            apply: "mount",
            default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后弹幕页外壳只保留主题底色，皮肤壁纸从后面透出来；播放区与弹幕列表仍各有自己的底色，文字不会直接压到壁纸上。这是弹幕页自己的设置，其他插件页保持原样；切换后重新进入本页才看得到效果。",
            hintEn: "When on, the danmaku page shell keeps only the theme base so the skin wallpaper shows through; the playback area and the library list keep their own backgrounds, so text never sits directly on the wallpaper. It applies to the danmaku page alone, and you need to re-enter the page after switching.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "desktop", zh: "桌面", en: "Desktop",
    children: [
      {
        kind: "item",
        id: "desktopDisplays",
        type: "enum",
        surface: "ui",
        apply: "desktop",
        default: "all",
        zh: "覆盖屏幕",
        en: "Displays",
        values: [
          { value: "all", zh: "全部屏幕", en: "All displays" },
          { value: "primary", zh: "仅主屏", en: "Primary only" },
        ],
        hintZh: "桌面层覆盖哪些屏幕：全部为每个显示器各开一个透明窗，笔记本外接屏时弹幕会同时铺满；仅主屏只在系统主显示器上出现，副屏留给其他窗口。只在「显示位置」含桌面时起作用，切换后窗口会按新选择重建。",
        hintEn: "Which screens the desktop layer covers: All opens one transparent window per display, so an external monitor gets danmaku too; Primary only uses the system's main display and leaves secondary screens clear. It only matters when Surface includes Desktop, and the windows are rebuilt as soon as you switch.",
      },
    ],
  },
];

// 两个筛选视图供读取路径与诊断快照使用；顺序沿用节点表次序，不另立事实源。
const FLAT = flattenConfigNodes(CONFIG_NODES);
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = FLAT.items;

const ITEM_BY_ID = new Map(CONFIG_ITEMS.map((item) => [item.id, item]));

// ── 宿主统一配置中心 ───────────────────────────────────────────────────────

/** 模块级宿主句柄：setup 里由 bindHostConfig 注入。 */
let hostConfig = null;
let unsubscribe = null;
/** 生效值缓存：null 表示需要重新读一次（首次读取或宿主通知变更后）。 */
let cache = null;

/**
 * 节点上的 type → 宿主 DomainConfigDecl 的 uiType / valueType。
 * 注意：小数项不能声明成 slider——宿主对 slider 一律取整（0.92 会被抹成 1），
 * 所以 number 走 input 控件 + step 0.01，由宿主按 valueType=number 校验范围。
 */
function declTypes(item) {
  if (item.type === "bool") return { uiType: "switch", valueType: "boolean" };
  if (item.type === "int") return { uiType: "slider", valueType: "number" };
  if (item.type === "number") return { uiType: "input", valueType: "number" };
  if (item.type === "enum") return { uiType: "select", valueType: "string" };
  if (item.type === "multi") return { uiType: "multiselect", valueType: "string[]" };
  if (item.type === "textarea") return { uiType: "textarea", valueType: "string" };
  return { uiType: "input", valueType: "string" };
}

/**
 * 单个项节点 → 宿主 DomainConfigDecl 的 item 字段。
 * 不含 order：宿主按声明树的先序位置决定渲染顺序，不另写一份顺序。
 */
function declItem(item) {
  const types = declTypes(item);
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || "",
    uiType: types.uiType,
    valueType: types.valueType,
    default: item.default,
  };
  if (typeof item.min === "number") decl.min = item.min;
  if (typeof item.max === "number") decl.max = item.max;
  if (types.valueType === "number") decl.step = types.uiType === "slider" ? 1 : 0.01;
  if (Array.isArray(item.values) && item.values.length) {
    decl.options = item.values.map((option) => ({ value: option.value, label: option.zh }));
  }
  return decl;
}

/**
 * 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。
 * 树原样交给宿主，parent / group / order 由宿主按深度优先顺序一次性推导。
 */
export function configDecl() {
  return { nodes: configDeclNodes(CONFIG_NODES, declItem) };
}


/**
 * 绑定宿主配置句柄：保存 api.config（读生效值）与 api.call（兼容 action 转调用），
 * 订阅本域变更并在通知时清缓存。onChange 可选，在缓存失效之后调用（此时读到的是新值）。
 * 返回退订函数，setup 的 dispose 里调用。
 */
export function bindHostConfig(api, onChange) {
  if (typeof unsubscribe === "function") {
    try {
      unsubscribe();
    } catch (error) {
      /* 旧订阅已失效，继续重绑 */
    }
  }
  unsubscribe = null;
  hostConfig = api && api.config && typeof api.config.values === "function" ? api.config : null;
  cache = null;
  if (hostConfig && typeof hostConfig.onChange === "function") {
    unsubscribe = hostConfig.onChange((change) => {
      cache = null;
      if (typeof onChange !== "function") return;
      try {
        onChange(change || {});
      } catch (error) {
        /* 监听方异常不能影响配置中心自己的通知循环 */
      }
    });
  }
  // 退订句柄只认本次订阅：重绑过之后旧句柄不会误杀新订阅。
  const own = unsubscribe;
  let released = false;
  return function unbind() {
    if (released) return;
    released = true;
    if (typeof own === "function") {
      try {
        own();
      } catch (error) {
        /* 已退订 */
      }
    }
    if (unsubscribe === own) unsubscribe = null;
    cache = null;
  };
}

function coerce(item, raw) {
  if (raw === undefined || raw === null) return { value: item.default, warning: "" };
  if (item.type === "bool") {
    if (typeof raw === "boolean") return { value: raw };
    const text = String(raw).toLowerCase();
    if (text === "true" || text === "1" || text === "on") return { value: true };
    if (text === "false" || text === "0" || text === "off") return { value: false };
    return { value: item.default, warning: `${item.id}: 需要布尔值` };
  }
  if (item.type === "int" || item.type === "number") {
    const num = Number(raw);
    if (!Number.isFinite(num)) return { value: item.default, warning: `${item.id}: 需要数字` };
    const min = item.min === undefined ? num : item.min;
    const max = item.max === undefined ? num : item.max;
    const bounded = Math.min(max, Math.max(min, num));
    return { value: item.type === "int" ? Math.round(bounded) : bounded };
  }
  if (item.type === "enum") {
    const allowed = (item.values || []).map((option) => option.value);
    return allowed.includes(raw) ? { value: raw } : { value: item.default, warning: `${item.id}: 取值不在选项内` };
  }
  return { value: String(raw) };
}

export function publicItem(item) {
  return {
    id: item.id,
    group: item.group,
    type: item.type,
    surface: item.surface,
    default: item.default,
    min: item.min,
    max: item.max,
    values: item.values,
    zh: item.zh,
    en: item.en,
    hintZh: item.hintZh,
    hintEn: item.hintEn,
  };
}

/** 从宿主的生效值重建缓存；坏值/未知项都退化为 warning，不抛错。 */
function readState() {
  const values = Object.create(null);
  const overrides = Object.create(null);
  const warnings = [];
  for (const item of CONFIG_ITEMS) values[item.id] = item.default;
  if (hostConfig) {
    let raw = null;
    try {
      raw = hostConfig.values();
    } catch (error) {
      warnings.push({ code: "config_read_failed", message: "读取宿主配置失败：" + String((error && error.message) || error) });
    }
    if (raw && typeof raw === "object") {
      for (const id of Object.keys(raw)) {
        const item = ITEM_BY_ID.get(id);
        if (!item) {
          warnings.push({ code: "config_unknown_key", id: id, message: "未知配置项已忽略：" + id });
          continue;
        }
        const got = coerce(item, raw[id]);
        if (got.warning) warnings.push({ code: "config_invalid", id: id, message: got.warning + "，已回退默认" });
        values[id] = got.value;
      }
    }
  }
  // 覆盖项按「生效值 ≠ 声明默认值」推断：宿主句柄不暴露覆盖项明细，这里只求兼容旧读法。
  for (const item of CONFIG_ITEMS) {
    if (JSON.stringify(values[item.id]) !== JSON.stringify(item.default)) overrides[item.id] = values[item.id];
  }
  let scheme = null;
  if (hostConfig && typeof hostConfig.scheme === "function") {
    try {
      scheme = hostConfig.scheme() || null;
    } catch (error) {
      scheme = null;
    }
  }
  return { values: values, overrides: overrides, warnings: warnings, scheme: scheme };
}

/**
 * 读取当前生效配置：声明默认值 ← 宿主当前方案的覆盖项，再附 warnings。
 * 返回结构沿用旧版 { values, overrides, warnings, scheme }，调用点不用改。
 */
export function loadConfig() {
  if (!cache) cache = readState();
  return cache;
}

export function configValues() {
  return loadConfig().values;
}

/** 配置页/诊断用的快照（兼容旧读法；宿主配置页读的是 wb.configCenterGet）。 */
export function configState() {
  const loaded = loadConfig();
  return {
    domain: DOMAIN,
    schemaVersion: SCHEMA_VERSION,
    host: Boolean(hostConfig),
    groups: CONFIG_GROUPS,
    items: CONFIG_ITEMS.map(publicItem),
    values: loaded.values,
    overrides: loaded.overrides,
    warnings: loaded.warnings,
    scheme: loaded.scheme,
  };
}
