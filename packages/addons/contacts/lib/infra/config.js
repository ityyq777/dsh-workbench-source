/**
 * 联系人插件的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：一张数组同时描述分组（卡片）与配置项（行），
 * 宿主按数组顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain
 * 一起登记。读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），
 * 默认值仍留在本文件——默认值与改造前的硬编码上限一致，升级后行为不变。
 */

export const DOMAIN = "contacts";

// 只有一组：vCard 批量导入导出是一次性动作，上限调大就是「别再悄悄截断我」。
export const CONFIG_NODES = [
  { kind: "group", id: "batch", zh: "导入导出", en: "Import & export" },
  {
    kind: "item",
    id: "contacts.exportLimit",
    group: "batch",
    type: "int",
    surface: "api",
    apply: "api",
    default: 200,
    min: 1,
    max: 5000,
    zh: "一次导出的联系人数",
    en: "Contacts exported at once",
    hintZh: "在「导入导出」页点「导出全部」时最多写出多少张 vCard（1–5000）。联系人列表单页只返回 200 条，把上限设得更大时导出会连续翻页凑满，不再像旧版那样停在第 200 条。\n设 10 左右适合导出一小段做样例，设为 5000 可以把整本通讯录一次带走，代价是一次生成更长的文本。",
    hintEn: "How many vCards a full export may write (1–5000). The contact list returns 200 per page, so a larger limit makes the export page through until it reaches the cap instead of stopping at 200 as before.\nUse about 10 for a small sample, or 5000 to take the whole address book at once, at the cost of a longer generated text.",
  },
  {
    kind: "item",
    id: "contacts.importLimit",
    group: "batch",
    type: "int",
    surface: "api",
    apply: "api",
    default: 500,
    min: 1,
    max: 5000,
    zh: "一次导入的联系人数",
    en: "Contacts imported at once",
    hintZh: "在「导入导出」页粘贴 vCard 文本时最多读入多少张卡片（1–5000）。超出上限的卡片会被直接丢弃，也不计入结果里的「跳过」；「跳过」只统计姓名或字段不完整、创建失败的那些。\n设 50 左右适合先试导一小批核对字段，设为 5000 可以整本通讯录一次导完。",
    hintEn: "How many cards one pasted vCard import reads (1–5000). Cards beyond the cap are dropped silently and are not counted as skipped; skipped counts only cards that failed validation or creation.\nUse about 50 to test a small batch, or 5000 to bring a whole address book across in one go.",
  },
];

/**
 * 旧 type 映射：enum 的 valueType 由选项值的实际类型决定（数字枚举保持 number）。
 * 与宿主配置中心的 uiType/valueType 一一对应，配置页据此选共享控件。
 */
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
  if (item.values) {
    decl.options = item.values.map(function (option) {
      return { value: valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
    });
  }
  return decl;
}

/**
 * 把 CONFIG_NODES 翻译成宿主统一配置中心的声明（DomainConfigDecl）。
 * 分组可带 parent 形成层级；数组顺序即渲染顺序，非法声明由宿主在 registerDomain 时拒绝。
 */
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
  for (const node of CONFIG_NODES) {
    if (node.kind === "item") values[node.id] = node.default;
  }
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

/** 读取配置。保留 values/overrides/warnings/scheme 结构，覆盖项与方案元数据归宿主。 */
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
