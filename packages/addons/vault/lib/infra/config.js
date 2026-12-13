/**
 * 凭据保险箱的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）同在一张数组里，宿主按数组
 * 顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain 一起登记。
 * 读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），默认值仍写在本文件。
 *
 * 分组 id 只影响展示，条目 id 才是用户覆盖值的存储键：分组可以自由重排、改名、加层级；
 * 条目 key 一旦发布就不要改，确需改名只能补 aliases。
 */

export const DOMAIN = "vault";

// 业务代码按语义取默认值，避免在领域层再写一遍魔法数字。
export const DEFAULT_IDLE_MINUTES = 15;
export const DEFAULT_AUTO_HIDE_SECONDS = 30;

export const CONFIG_NODES = [
  { kind: "group", id: "lock", zh: "锁定", en: "Locking" },
  {
    kind: "item",
    // 空闲锁定由 vault.touch() 执行：超过这个分钟数就丢掉内存里的 DEK。
    id: "vault.idleMinutes", group: "lock", type: "int", surface: "ui", apply: "mount",
    default: DEFAULT_IDLE_MINUTES, min: 1, max: 120,
    zh: "空闲自动锁定（分钟）", en: "Auto lock (minutes)",
    hintZh: "解锁后连续多少分钟没有任何操作，保险箱就自动上锁并清掉内存里的密钥（1–120）。查看明文、复制、新建或修改条目都会把倒计时重新计满；到点后下一次操作会先锁定，再要求重新输入主密码。\n设 1 分钟最保守，离开座位片刻即锁；拉到 120 分钟适合长时间连续录入，但在共用电脑上暴露的窗口更长。",
    hintEn: "Minutes of inactivity (1–120) after which the vault locks itself and drops the in-memory key. Every reveal, copy, create or edit resets the countdown; once it has elapsed, the next action locks the vault and asks for the master passphrase again.\nUse 1 minute when you step away often, or up to 120 minutes for long editing sessions, knowing the vault stays open longer on a shared machine.",
  },
  { kind: "group", id: "reveal", zh: "明文显示", en: "Plaintext" },
  {
    kind: "item",
    // 明文弹层的自动收回倒计时：到点立刻清空明文，点「继续显示」重新计满。
    id: "vault.autoHideSeconds", group: "reveal", type: "int", surface: "ui", apply: "mount",
    default: DEFAULT_AUTO_HIDE_SECONDS, min: 5, max: 300,
    zh: "明文显示时长（秒）", en: "Plaintext timeout (seconds)",
    hintZh: "在保险箱里点「显示明文」后，明文在屏幕上停留的秒数（5–300）；倒计时走完就自动收起，如果之前复制过，剪贴板也会一并清空。弹层上的倒计时实时可见，点「继续显示」会重新计满一整轮，而不是无限续期。\n设为 5 秒适合有人可能经过时快速核对，调到 300 秒便于逐条抄录，但屏幕暴露的时间也更长。",
    hintEn: "Seconds (5–300) a revealed secret stays on screen in the vault before the overlay closes and clears anything it copied to the clipboard. The countdown is visible, and Continue restarts a full round rather than extending indefinitely.\nUse 5 seconds when someone may walk past, or up to 300 seconds to transcribe several entries, accepting that the secret is exposed longer.",
  },
];

// 旧调用方仍按「分组表 + 配置项表」取数据，这里从 CONFIG_NODES 过滤派生，与节点表同序同源。
export const CONFIG_GROUPS = CONFIG_NODES.filter(function (node) { return node.kind === "group"; })
  .map(function (node) { const copy = Object.assign({}, node); delete copy.kind; return copy; });
export const CONFIG_ITEMS = CONFIG_NODES.filter(function (node) { return node.kind === "item"; })
  .map(function (node) { const copy = Object.assign({}, node); delete copy.kind; return copy; });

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

/** 单个配置项的声明；order 由宿主按它在 CONFIG_NODES 里的下标填。 */
function declItem(item) {
  const valueType = valueTypeOf(item);
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || item.hintEn || "",
    group: item.group,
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
  if (item.condition) decl.condition = item.condition;
  return decl;
}

/** 把 CONFIG_NODES 翻译成宿主统一配置中心的声明（DomainConfigDecl）。 */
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

// ---- 宿主配置句柄与生效值缓存 ----

let hostApi = null;
let hostUnsubscribe = null;
let cachedValues = null;

/**
 * 绑定宿主配置句柄：api.config 提供 values()/scheme()/onChange(cb)。
 * 变更事件只清缓存，下一次读取自然拿到新值；返回退订函数便于测试清理。
 * 测试里 setup 传的 api 可能没有 config（宿主未就绪），这里必须容忍 null。
 */
export function bindHostConfig(api) {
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

/** 读取配置：保留旧返回结构（values/overrides/warnings/scheme），方案元数据归宿主。 */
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
