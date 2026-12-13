/**
 * 邮件插件的配置项：声明（唯一事实源）与读取。
 *
 * 配置所有权已交给宿主的统一配置中心：
 * - `configDecl()` 把下面的 CONFIG_NODES 映射成宿主声明，在 registerDomain 里登记；
 * - `bindHostConfig(api)` 在 setup 里接住宿主的 `api.config`（values/scheme/onChange）与
 *   `api.call`，之后读取一律走模块内缓存，宿主 onChange 时失效；
 * - 旧的 `mail_config_scheme` 表、meta 覆盖项与方案增删改查已经删除，升级时由宿主按域 id
 *   把旧表幂等搬进 `host_config_scheme`（方案指针沿用 `configScheme.<domain>.active`）。
 * 账户与密码类信息一律不进配置——凭据仍由保险箱托管。
 *
 * 配置项节点上的 `type` 是插件内部口径（bool/int/multi），只给界面渲染与兼容读回用：
 * 映射到宿主声明时 bool→switch/boolean、int→slider/number、multi→select/string。
 * 本插件的 multi 是「单选枚举、值存单个字符串」，不能映射成 multiselect 的 string[]。
 *
 * `apply` 声明生效时机：`mount` 要等视图重新挂载才生效；`background` 写完就由后台重新排期
 * （自动同步用），界面不必刷新。
 */

import { configDeclNodes, flattenConfigNodes } from "../../../lib/backend/config-nodes.js";

export const DOMAIN = "wb-addon-mail";
export const SCHEMA_VERSION = 1;

// 配置节点表（唯一事实源）：数组顺序就是宿主配置页的渲染顺序——组是卡片、项是行。
// 分组按「顶层 3 个、最深 2 层」组织：parent 指向同域另一个分组的 id，缺省的即顶层；
// 配置项的 group 只指向分组 id，分组本身既可以有子分组，也可以有直属项。
// 每个组节点后面紧跟它的直属项，于是父组在前、子组在后，项跟着自己的组。
// 分组 id 与标题只决定展示位置，配置项的 key 才是用户覆盖值的存储键，所以分组可以自由拆并。
export const CONFIG_NODES = [
  // 阅读与显示是纯容器（没有直属项），把与「看信」有关的四个组收在它下面：
  // 正文怎么显示 → 图片怎么加载 → 阅读时怎么标已读 → 列表一次加载多少。
  { kind: "group", id: "reading", zh: "阅读与显示", en: "Reading & Display",
    children: [
      { kind: "group", id: "display", zh: "正文显示", en: "Message Body",
        children: [
          {
            kind: "item",
            // 底色归属主自己：宿主进邮件页时读这一项，true 才把页面外壳换成只剩主题底层。
            id: "ui.pageTransparent", type: "bool", surface: "ui", apply: "mount", default: false,
            zh: "背景透明", en: "Transparent background",
            hintZh: "打开后邮件页外壳只保留主题底层，皮肤壁纸会透出来，卡片与正文区域仍有自己的底色。\n想让壁纸当背景时打开；普通主题底层本身不透明，观感几乎不变。宿主在进入邮件页时读取，切换后离开再回来才生效。",
            hintEn: "Keeps only the theme's base layer behind the Mail page so the skin wallpaper shows through; cards and the message area keep their own backgrounds. Turn it on when you want the wallpaper as the backdrop. On a normal theme the base layer is already opaque, so the page looks nearly the same. The host reads this when you enter Mail, so leave and re-enter after changing it.",
          },
          {
            kind: "item",
            id: "display.html", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "优先原信排版", en: "Prefer HTML layout",
            hintZh: "邮件正文优先按发件方写的 HTML 排版渲染，标题、表格与引用能保留原样；渲染在无脚本的沙箱里，邮件样式不会外泄到界面。\n关闭后所有邮件统一按纯文本显示，远程图片选项也随之隐藏，适合防跟踪或遇到排版错乱时使用。",
            hintEn: "Renders each message with the HTML layout its sender wrote, preserving headings, tables and quotes inside a sandboxed frame without scripts, so mail styles cannot leak into the app. When off, every message is shown as plain text and the remote-image option disappears with it. Turn it off to avoid tracking pixels or when a message's layout breaks.",
          },
          {
            kind: "item",
            id: "display.mailTheme", type: "multi", surface: "ui", apply: "mount", default: "original",
            values: ["original", "app"],
            zh: "正文配色", en: "Mail colour scheme",
            hintZh: "正文配色：original 沿用发件方原设计的纸面与墨色，浅色信浅纸、深色信深纸；app 让正文跟随界面主题，深色模式阅读更统一。\n单封邮件在阅读区页头还能临时切换，重开同一封会沿用那次选择；这里只决定默认。检测不到原信配色时退回界面主题。",
            hintEn: "Message colour scheme. original reuses the paper and ink colours detected in the sender's design — light mail keeps a light sheet, dark mail a dark one. app makes the body follow the app theme, which reads more consistently in dark mode. A single message can be switched in the reader header and that choice is remembered for it; this setting only supplies the default. When no original palette is detected, the app theme is used.",
          },
        ],
      },
      // 远程图片单独成组：它既是隐私开关（condition 依赖 display.html），也常被单独关掉。
      { kind: "group", id: "images", zh: "远程图片", en: "Remote Images",
        children: [
          {
            kind: "item",
            id: "images.remote", condition: { dependent_config_key: "display.html", condition_value: true }, type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "默认加载远程图片", en: "Show remote images",
            hintZh: "打开时正文里的远程图片直接加载；关闭后先显示占位，每封邮件可以点「显示图片」临时放行。\n远程图片会让发件方知道你在何时、从哪个 IP 读了信，重视隐私就关掉；纯文本邮件与内嵌附件图不受影响。只有「优先原信排版」开启时这一项才可见。",
            hintEn: "Loads remote images in message bodies straight away. When off, images show a placeholder and each message can reveal them for that reading only. Loading them tells the sender when and from which IP you opened the mail, so switch it off if privacy matters; plain-text mail and inline attachments are unaffected. This row appears only while Prefer HTML layout is on.",
          },
        ],
      },
      { kind: "group", id: "read", zh: "阅读行为", en: "Reading Behaviour",
        children: [
          {
            kind: "item",
            id: "read.autoSeen", type: "bool", surface: "ui", apply: "mount", default: true,
            zh: "打开即标为已读", en: "Mark as read on open",
            hintZh: "在列表里打开一封未读邮件时自动回写已读标记，未读数立刻减一。\n想先扫标题、之后再回到未读队列处理时关闭；关闭后需要自己点「标为已读」，邮件不会因为被看过就退出未读。只对服务器上有 UID 的邮件生效。",
            hintEn: "Marks a message as read when you open it from the list, so the unread count drops immediately. Turn it off to skim subjects and keep messages in the unread queue for later; you then mark them read yourself. It only applies to messages that have a server UID.",
          },
        ],
      },
      { kind: "group", id: "list", zh: "列表分页", en: "List Pagination",
        children: [
          {
            kind: "item",
            id: "list.pageSize", type: "int", surface: "ui", apply: "mount", default: 20, min: 10, max: 50,
            zh: "每次加载封数", en: "Messages per page",
            hintZh: "邮件列表一次加载并显示多少封，取 10–50，默认 20；同一数值也是每轮自动同步从服务器抓取的信头数量。\n调大翻页更少、一次看到更多，但单次请求与内存占用更大；调小更轻，新邮件多时要多翻几页。",
            hintEn: "How many messages the list loads and shows at once, from 10 to 50, defaulting to 20. The same number is the batch size each automatic sync fetch uses when pulling new headers from the server. Larger values mean fewer page turns and more mail on screen but heavier requests and memory; smaller values are lighter but need more paging when a lot of mail arrives.",
          },
        ],
      },
    ],
  },
  // 自动同步按「什么时候收 → 多久收一次 → 收到要不要提醒」拆成三个子组，
  // 顶层容器本身不带条目，只做导航。
  { kind: "group", id: "sync", zh: "自动同步", en: "Auto-Sync",
    children: [
      { kind: "group", id: "sync.trigger", zh: "自动收取时机", en: "When to Fetch",
        children: [
          {
            kind: "item",
            id: "autosync.enabled", type: "bool", surface: "ui", apply: "background", default: true,
            zh: "自动收取新邮件", en: "Fetch new mail automatically",
            hintZh: "后台按选定的同步方式检查收件箱并抓取新信，发现新邮件时按通知设置提醒。\n默认开启；关闭后连解锁也不再触发同步，只能从列表手动取信。保险箱锁着时整轮跳过，后台不读取也不缓存明文密码；改完立即重新排期，不必重启。",
            hintEn: "Checks the inbox in the background using the chosen sync method and fetches new mail when it appears, then notifies according to the notice setting. It is on by default. When off, even unlocking no longer triggers a sync, leaving only manual fetching from the list. Nothing runs while the vault is locked, and the background never keeps a plaintext password. Changes re-schedule immediately, with no restart.",
          },
          {
            kind: "item",
            id: "autosync.onUnlock", condition: { dependent_config_key: "autosync.enabled", condition_value: true }, type: "bool", surface: "ui", apply: "background", default: true,
            zh: "解锁保险箱后立即同步", en: "Sync right after the vault unlocks",
            hintZh: "保险箱解锁的那一刻立即跑一轮同步，不用等下一个定时点，适合开机后先解锁再收信的用法。\n只有在「自动收取新邮件」开启时这一项才出现；关掉后解锁不再触发，收信仍按选定的同步方式与间隔进行。",
            hintEn: "Runs one sync round the moment the credential vault is unlocked instead of waiting for the next scheduled check, which suits unlocking right after start-up. It is visible and active only while automatic fetching is on. Turn it off and unlocking no longer triggers anything; mail still arrives through the selected sync method and interval.",
          },
        ],
      },
      // 同步方式决定间隔的含义，所以排在间隔之前。
      { kind: "group", id: "sync.schedule", zh: "同步节奏", en: "Sync Cadence",
        children: [
          {
            kind: "item",
            id: "autosync.mode", condition: { dependent_config_key: "autosync.enabled", condition_value: true }, type: "multi", surface: "ui", apply: "background", default: "interval",
            values: ["interval", "idle"],
            valueLabels: {
              interval: { zh: "定时循环", en: "Interval" },
              idle: { zh: "IMAP 推送", en: "IMAP push (IDLE)" },
            },
            zh: "同步方式", en: "Sync method",
            hintZh: "定时循环每隔设定的秒数连一次服务器，兼容所有邮箱；IMAP 推送为每个账户保持一条长连接，服务器有新信就立刻通知，收信更快。\n推送模式下间隔仍作兜底检查；少数服务商不支持或会主动掐断长连接，收信不稳定时可改回定时循环。",
            hintEn: "Interval connects on a fixed cycle and works with every provider. IMAP push keeps a long-lived connection per account, so the server reports new mail immediately and delivery feels faster. Push still uses the interval as a safety-net check, and a few providers do not support IDLE or drop the connection; if fetching becomes unreliable, switch back to interval.",
          },
          {
            kind: "item",
            id: "autosync.intervalSec", condition: { dependent_config_key: "autosync.enabled", condition_value: true }, type: "int", surface: "ui", apply: "background", default: 300, min: 60, max: 1800,
            zh: "定时间隔（秒）", en: "Interval (seconds)",
            hintZh: "定时循环两轮检查之间隔多少秒，取 60–1800，默认 300（5 分钟）。\n调小收信更及时，但连接与登录更频繁，容易被服务商限流；调大到 1800 则半小时才检查一次。IMAP 推送模式下它还会作为断线兜底与锁定时等待的周期。",
            hintEn: "Seconds between checks in interval mode, from 60 to 1800, defaulting to 300 (five minutes). Shorter intervals deliver mail sooner but connect and log in more often, which providers may throttle; longer ones are gentler but can wait up to half an hour. In IMAP push mode it also sets the fallback check and how long a locked vault waits between retries.",
          },
        ],
      },
      { kind: "group", id: "sync.notify", zh: "新邮件通知", en: "New-Mail Notices",
        children: [
          {
            kind: "item",
            id: "autosync.notify", condition: { dependent_config_key: "autosync.enabled", condition_value: true }, type: "bool", surface: "ui", apply: "background", default: true,
            zh: "新邮件通知（推事件给订阅方）", en: "Publish new mail events for subscribers",
            hintZh: "自动同步真正抓到新邮件后，往宿主事件队列推一条 mail.messages-synced，订阅它的插件（如消息）会生成一条提醒。\n同一批新信按最大 UID 只提醒一次，不会重复；关掉后只是不再推通知，后台仍照常收信与写入。",
            hintEn: "Pushes a mail.messages-synced event onto the host event queue once a sync really inserts new messages, so subscribers such as the messages add-on can raise one notice. A batch is announced once, keyed by its highest UID, so it will not repeat. When off, no event is published; background fetching and writing still happen exactly as before.",
          },
        ],
      },
    ],
  },
  { kind: "group", id: "debug", zh: "诊断", en: "Diagnostics",
    children: [
      {
        kind: "item",
        id: "debug.fetch", type: "bool", surface: "ui", apply: "mount", default: false,
        zh: "记录正文取数细节", en: "Log body fetch details",
        hintZh: "读取邮件正文时把每个分段的 section、服务器声明尺寸、实际字节数与响应 key 打到宿主日志，前缀为 [mail.fetch]。\n只在正文下载失败、需要判断是服务器尺寸不对还是数据缺失时临时打开；平时开着会刷很多日志，排完记得关。",
        hintEn: "Logs every body segment while reading a message: its section, the size the server declared, the bytes actually received and the response key, under the [mail.fetch] prefix. Turn it on only to diagnose a body download failure, for example to tell a wrong declared size from missing data. It is noisy, so switch it back off when you are done.",
      },
    ],
  },
];

/** 分组与配置项的派生视图：别处仍按「两张表」读取，语义与合并前一致。 */
const FLAT = flattenConfigNodes(CONFIG_NODES);
export const CONFIG_GROUPS = FLAT.groups;
export const CONFIG_ITEMS = FLAT.items;

/** 枚举项的中文/英文标签：界面与回执都从这里取，避免两处各写一份。 */
export function valueLabels(item, id) {
  const labels = (item && item.valueLabels) || {};
  return labels[id] || { zh: id, en: id };
}

// ── 宿主配置中心的声明映射 ────────────────────────────────────────────────

function declItem(item) {
  const decl = {
    key: item.id,
    name: item.zh,
    default: item.default,
  };
  if (item.hintZh) decl.description = item.hintZh;
  if (item.type === "bool") {
    decl.uiType = "switch";
    decl.valueType = "boolean";
  } else if (item.type === "int") {
    decl.uiType = "slider";
    decl.valueType = "number";
    decl.step = 1;
    decl.min = item.min;
    decl.max = item.max;
  } else if (item.type === "multi") {
    // 本插件的 multi 是单选枚举（值存单个字符串），映射成 select + string。
    decl.uiType = "select";
    decl.valueType = "string";
    decl.options = (item.values || []).map(function (value) {
      return { value: value, label: valueLabels(item, value).zh };
    });
  } else {
    throw new Error("配置项 " + item.id + " 的类型无法映射到宿主配置中心：" + item.type);
  }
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


// ── 宿主配置句柄与读取缓存 ────────────────────────────────────────────────

// setup 时由 bindHostConfig 注入；之后所有读取都走这里，不再直接碰数据库。
let hostConfig = null;
// 缓存的是「默认值 + 宿主覆盖值」合并后的完整值；宿主 onChange 时整份作废。
let cachedValues = null;
let unsubscribe = null;

function itemDefaults() {
  const out = {};
  for (const item of CONFIG_ITEMS) out[item.id] = item.default;
  return out;
}

function hostValues() {
  if (cachedValues) return cachedValues;
  const values = itemDefaults();
  let raw = null;
  try {
    raw = hostConfig ? hostConfig.values() : null;
  } catch {
    // 宿主拿不到值（例如迁移还没跑完）时按默认值继续，不让界面起不来。
    raw = null;
  }
  if (raw && typeof raw === "object") {
    for (const item of CONFIG_ITEMS) {
      if (Object.prototype.hasOwnProperty.call(raw, item.id)) values[item.id] = raw[item.id];
    }
  }
  cachedValues = values;
  return cachedValues;
}

function currentScheme() {
  if (!hostConfig || typeof hostConfig.scheme !== "function") return null;
  try {
    const scheme = hostConfig.scheme();
    return scheme && scheme.id ? { id: String(scheme.id), name: String(scheme.name || "") } : null;
  } catch {
    return null;
  }
}

// 配置写入后要让后台重新排期（例如把间隔从 5 分钟改成 15 分钟），
// 由装配层注册回调，配置模块本身不反向依赖自动同步。
const changeListeners = [];

export function onConfigChange(fn) {
  if (typeof fn !== "function") throw new Error("onConfigChange 需要函数");
  changeListeners.push(fn);
  return function () {
    const index = changeListeners.indexOf(fn);
    if (index >= 0) changeListeners.splice(index, 1);
  };
}

function notifyChange(changed) {
  for (const fn of changeListeners.slice()) {
    try {
      fn(changed);
    } catch {
      // 回调失败不影响配置已落盘的事实，丢弃异常即可。
    }
  }
}

/** 退订宿主变更通知并丢掉缓存；重复调用安全。 */
export function unbindHostConfig() {
  if (typeof unsubscribe === "function") {
    try {
      unsubscribe();
    } catch {
      // 退订失败不影响重新绑定。
    }
  }
  unsubscribe = null;
  hostConfig = null;
  cachedValues = null;
}

/**
 * 接住宿主统一配置中心（setup 里调用一次）。
 * 保存 `api.config` 与 `api.call`，订阅变更通知：宿主改值/重置/换方案后立刻作废缓存，
 * 再把变更广播给后台排期（auto-sync）。
 */
export function bindHostConfig(api) {
  if (!api || typeof api !== "object") throw new Error("bindHostConfig 需要 setup 注入的 api");
  unbindHostConfig();
  const handle = api.config || null;
  hostConfig = handle && typeof handle.values === "function" ? handle : null;
  if (hostConfig && typeof hostConfig.onChange === "function") {
    unsubscribe = hostConfig.onChange(function (change) {
      cachedValues = null;
      notifyChange((change && change.itemKeys) || []);
    });
  }
  return unbindHostConfig;
}

/**
 * 生效中的配置值（含默认值）。
 * 读取走宿主配置中心缓存，返回拷贝，调用方改它不会污染缓存。
 */
export function loadConfig() {
  const values = Object.assign({}, hostValues());
  const overrides = {};
  for (const item of CONFIG_ITEMS) {
    if (JSON.stringify(values[item.id]) !== JSON.stringify(item.default)) overrides[item.id] = values[item.id];
  }
  return {
    values: values,
    overrides: overrides,
    warnings: [],
    scheme: currentScheme(),
  };
}

export function configValues() {
  return loadConfig().values;
}

/**
 * 兼容旧的读取形状（配置视图隐藏后只剩测试与内部排查用）。
 * 旧字段 `table`/`schemes` 随 `mail_config_scheme` 一起退场，方案列表由宿主配置页负责。
 */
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
    scheme: loaded.scheme,
  };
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
    valueLabels: item.valueLabels,
  };
}
