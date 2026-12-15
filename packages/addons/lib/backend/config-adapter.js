/**
 * 配置适配器工厂：13 个插件的「绑定宿主配置句柄 → 缓存生效值 → 类型强制」这一层共用一份实现。
 *
 * 声明侧（`config-nodes.js` 的 `walkConfigNodes`）与客户端读取侧（`config-client.cjs` 的
 * `useConfig` / `readConfig`）早已收敛，唯独中间这一层每个域各写一遍，合计约 3000 行，而且
 * 语义已经分叉：整型越界有的夹取有的抛错，布尔有的只认原生 `true`/`false` 有的认 `"on"`，
 * 多选空数组有的允许有的拒绝，`bindHostConfig` 有的返回退订函数有的返回 `boolean`。
 * 这些差异没有一个是「这个域才有的知识」，全是历史写法差异。
 *
 * 一个域一个适配器实例：共享模块进程内只加载一次，缓存与宿主句柄若放模块级变量，A 域绑定
 * 会改掉 B 域的缓存。域差异一律用参数或 hooks 表达，不在插件里再抄一遍骨架。
 *
 * 统一的读取语义（与宿主写入口 `config-center.ts` 的 `coerceItemValue` 对齐）：
 * - 只认声明过的键，未声明的键丢弃并给 `config_unknown_key` 告警；
 * - 缺值（`undefined`/`null`）直接用声明默认值，不告警——那是「没配」，不是「配坏了」；
 * - 坏值回退默认值并给 `config_invalid` 告警，读取不抛错：插件不该因为一条脏配置整体罢工；
 * - 越界默认回退默认值；需要「夹取」的域（弹幕要保证不卡死）用 `clamp: true` 显式声明。
 */

import { configDeclNodes, flattenConfigNodes } from "./config-nodes.js";

/** 整数值判断：`Number.isInteger` 对 `"3"` 为 false，而配置默认值可能是数字字符串。 */
function isIntegral(value) {
  return typeof value === "number" && Number.isInteger(value);
}

/**
 * 默认声明映射：把插件节点（`type`/`values`/`hintZh`…）翻成宿主 `DomainConfigItemDecl`。
 *
 * `valueType` 决定控件能接受什么，`uiType` 决定用哪个共享控件——宿主 `config-center.ts` 的
 * `coerceItemValue` 对 `slider` 一律取整，所以非整型数字必须显式落到 `input` 并声明 `step`。
 */
export function defaultItemDecl(node) {
  const decl = {
    key: node.id,
    name: node.zh,
    description: node.hintZh || node.hintEn || "",
    uiType: "input",
    valueType: "string",
    default: node.default,
  };
  const type = node.type || "string";
  if (type === "bool") {
    decl.uiType = "switch";
    decl.valueType = "boolean";
  } else if (type === "int" || type === "number") {
    decl.valueType = "number";
    const whole = type === "int" || (isIntegral(node.default) && isIntegral(node.min) && isIntegral(node.max));
    decl.uiType = whole ? "slider" : "input";
    decl.step = typeof node.step === "number" ? node.step : whole ? 1 : 0.1;
  } else if (type === "enum") {
    decl.uiType = "select";
    const options = (node.values || []).filter(Boolean);
    decl.valueType = options.every(function (option) { return typeof option.value === "number"; }) ? "number" : "string";
    decl.options = options.map(function (option) {
      return { value: decl.valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
    });
  } else if (type === "multi") {
    decl.uiType = "multiselect";
    decl.valueType = "string[]";
    decl.options = (node.values || []).filter(Boolean).map(function (option) {
      return { value: String(option.value), label: option.zh };
    });
  } else if (type === "string" || type === "time") {
    const long = node.longText || node.multiline || (typeof node.maxLength === "number" && node.maxLength > 200);
    decl.uiType = long ? "textarea" : "input";
    decl.valueType = "string";
    if (typeof node.minLength === "number") decl.minLength = node.minLength;
    if (typeof node.maxLength === "number") decl.maxLength = node.maxLength;
    if (node.pattern) decl.pattern = node.pattern;
  } else {
    // 新类型必须先教会这里怎么落控件，否则宿主会把它当字符串静默收下。
    throw new Error("配置项 " + node.id + " 的类型无法映射到宿主配置中心：" + type);
  }
  if (decl.valueType === "number") {
    if (typeof node.min === "number") decl.min = node.min;
    if (typeof node.max === "number") decl.max = node.max;
  }
  if (node.condition) decl.condition = node.condition;
  return decl;
}

/** 声明项字段里不进宿主声明的内部元数据，`configState().items` 需要它们。 */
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
    options: item.values,
  };
}

function cloneValue(value) {
  return Array.isArray(value) ? value.slice() : value;
}

/**
 * 建一个域适配器。返回的对象包含该域配置层要导出的全部符号，插件文件只需
 * `export const { configDecl, bindHostConfig, configValues } = createConfigAdapter({...})`。
 *
 * 参数（除 `domain`、`nodes` 外都可选）：
 * - `schemaVersion`：写进 `configState().schemaVersion`；
 * - `toItemDecl(node)`：自定义控件映射，默认 `defaultItemDecl`；
 * - `readMode`：`"strict"`（默认，逐项类型强制 + 告警）或 `"loose"`（只过滤未知键，原样采用）；
 * - `clamp`：越界值夹到边界而不是回退默认（弹幕这类「宁可偏一点也别不动」的域）；
 * - `lenientBool`：读取时也接受 `"true"/"1"/"on"` 这类字面量（直接读库的旧数据兜底）；
 * - `maxStringLength`：字符串类配置没声明 `maxLength` 时的兜底上限，默认 200；
 * - `requireApi`：`bindHostConfig` 拿不到宿主配置句柄时是否抛错（默认静默按默认值工作）；
 * - `schemes`：`configState().schemes` 的内容，传 `null` 就整键省略（mail 的老形状没有方案列表）；
 * - `schemeUpdatedAt`：`loadConfig().scheme` 是否补 `updatedAt: null`（tasks 的形状有，其余没有）；
 * - `itemRules(item)`：读取期额外约束，返回 `{ pattern, maxLength }`，用于节点里没写但声明里写了的（message 的 HH:MM）；
 * - `stateExtras(state, internals)`：`configState()` 里追加域自有字段，`internals.bound` 表示当前是否接着宿主句柄；
 * - `onHostChange(change)`：宿主推送变更、缓存刚失效时回调（mail 的自动同步重启用它）。
 */
export function createConfigAdapter(options) {
  const config = options || {};
  const nodes = Array.isArray(config.nodes) ? config.nodes : [];
  const flat = flattenConfigNodes(nodes);
  const items = flat.items;
  const byId = new Map(items.map(function (item) { return [item.id, item]; }));
  const toItemDecl = typeof config.toItemDecl === "function" ? config.toItemDecl : defaultItemDecl;
  const readMode = config.readMode === "loose" ? "loose" : "strict";
  const clamp = config.clamp === true;
  const lenientBool = config.lenientBool === true;
  const maxStringLength = typeof config.maxStringLength === "number" ? config.maxStringLength : 200;
  const decorate = typeof config.decorateItem === "function" ? config.decorateItem : null;
  const publicOf = typeof config.publicItem === "function" ? config.publicItem : publicItem;
  const stateExtras = typeof config.stateExtras === "function" ? config.stateExtras : null;
  const itemRules = typeof config.itemRules === "function" ? config.itemRules : null;
  const schemes = config.schemes === null ? null : Array.isArray(config.schemes) ? config.schemes : [];
  const schemeUpdatedAt = config.schemeUpdatedAt === true;
  const onHostChange = typeof config.onHostChange === "function" ? config.onHostChange : null;

  const ITEMS = decorate ? items.map(function (item) { return decorate(item); }) : items;
  const GROUPS = flat.groups;

  let hostApi = null;
  let hostUnsubscribe = null;
  let cached = null;

  function declareValues() {
    const values = {};
    for (const item of items) values[item.id] = cloneValue(item.default);
    return values;
  }

  function allowedValues(item) {
    return (item.values || []).filter(Boolean).map(function (option) { return option.value; });
  }

  function sameValue(left, right) {
    return left === right || String(left) === String(right);
  }

  /**
   * 单个配置项取值：返回 `{ value, warning }`，`warning` 为空串表示这一项没问题。
   * 缺值不告警、坏值回退默认值告警——两者在语义上不是一回事。
   */
  function coerce(item, raw) {
    const fallback = cloneValue(item.default);
    if (raw === undefined || raw === null) return { value: fallback, warning: "" };
    if (readMode === "loose") return { value: raw, warning: "" };
    const bad = function (message) {
      return { value: fallback, warning: item.id + ": " + message };
    };
    const type = item.type || "string";
    if (type === "bool") {
      if (typeof raw === "boolean") return { value: raw, warning: "" };
      if (lenientBool) {
        const text = String(raw).trim().toLowerCase();
        if (text === "true" || text === "1" || text === "on") return { value: true, warning: "" };
        if (text === "false" || text === "0" || text === "off") return { value: false, warning: "" };
      }
      return bad("需要布尔值");
    }
    if (type === "int" || type === "number") {
      const num = Number(raw);
      if (!Number.isFinite(num)) return bad("需要数字");
      let value = num;
      if (type === "int" && !Number.isInteger(num)) return bad("需要整数");
      if (typeof item.min === "number" && value < item.min) {
        if (!clamp) return bad("不能小于 " + item.min);
        value = item.min;
      }
      if (typeof item.max === "number" && value > item.max) {
        if (!clamp) return bad("不能大于 " + item.max);
        value = item.max;
      }
      return { value: value, warning: "" };
    }
    if (type === "enum") {
      const allowed = allowedValues(item);
      for (const option of allowed) {
        if (sameValue(option, raw)) return { value: option, warning: "" };
      }
      return bad("取值非法：" + JSON.stringify(raw));
    }
    if (type === "multi") {
      if (!Array.isArray(raw)) return bad("需要数组");
      if (raw.length === 0) {
        // 宿主写入口允许清空多选，读取侧再拒绝就会与「已校验」的事实矛盾。
        return { value: [], warning: "" };
      }
      const allowed = allowedValues(item);
      const seen = [];
      for (const value of raw) {
        const hit = allowed.find(function (option) { return sameValue(option, value); });
        if (hit === undefined) return bad("含非法取值：" + JSON.stringify(value));
        if (seen.indexOf(hit) < 0) seen.push(hit);
      }
      return { value: seen, warning: "" };
    }
    if (type === "string" || type === "time") {
      if (typeof raw !== "string") return bad("需要字符串");
      const rules = (itemRules && itemRules(item)) || null;
      const limit = rules && typeof rules.maxLength === "number" ? rules.maxLength : item.maxLength;
      const patternSource = (rules && rules.pattern) || item.pattern;
      const max = typeof limit === "number" ? limit : maxStringLength;
      if (max > 0 && raw.length > max) return bad("不能超过 " + max + " 个字符");
      if (typeof item.minLength === "number" && raw.length < item.minLength) {
        return bad("不能少于 " + item.minLength + " 个字符");
      }
      if (patternSource) {
        let pattern;
        try {
          pattern = new RegExp(patternSource);
        } catch {
          return bad("的 pattern 不是合法正则");
        }
        if (!pattern.test(raw)) return bad("格式不合法");
      }
      return { value: raw, warning: "" };
    }
    return bad("的类型不受支持：" + type);
  }

  /** 旧区块 id 迁移：`aliases` 是配置项声明的，取值改了名字要让老库里的旧值继续生效。 */
  function applyAliases(item, value) {
    const map = item.aliases;
    if (!map) return value;
    if (Array.isArray(value)) {
      return value.map(function (entry) {
        return Object.prototype.hasOwnProperty.call(map, String(entry)) ? map[String(entry)] : entry;
      });
    }
    return Object.prototype.hasOwnProperty.call(map, String(value)) ? map[String(value)] : value;
  }

  /** 一次性算出生效值 + 覆盖项 + 告警，缓存到宿主推送变更。 */
  function compute() {
    if (cached) return cached;
    const values = declareValues();
    const overrides = {};
    const warnings = [];
    const seen = new Set();
    const warn = function (entry) {
      if (seen.has(entry.id + "|" + entry.code)) return;
      seen.add(entry.id + "|" + entry.code);
      warnings.push(entry);
    };
    let live = null;
    if (hostApi) {
      try {
        live = hostApi.values();
      } catch {
        live = null;
      }
    }
    if (live && typeof live === "object") {
      for (const key of Object.keys(live)) {
        const item = byId.get(key);
        if (!item) {
          warn({ code: "config_unknown_key", id: key, message: "未知配置项已忽略：" + key });
          continue;
        }
        // 别名先换算再校验：旧区块 id 本身不在新选项里，先校验会被判成非法值。
        const result = coerce(item, applyAliases(item, live[key]));
        const value = result.value;
        values[key] = value;
        if (result.warning) warn({ code: "config_invalid", id: key, message: result.warning + "，已回退默认" });
        else if (JSON.stringify(value) !== JSON.stringify(item.default)) overrides[key] = cloneValue(value);
      }
    }
    cached = { values: values, overrides: overrides, warnings: warnings };
    return cached;
  }

  function schemeOf() {
    const scheme = hostApi && typeof hostApi.scheme === "function" ? hostApi.scheme() : null;
    if (!scheme) return null;
    const trimmed = { id: String(scheme.id), name: String(scheme.name) };
    // 宿主 scheme() 只给 id/name；要 updatedAt 的域（tasks 的读取形状）自己声明。
    if (schemeUpdatedAt) trimmed.updatedAt = null;
    return trimmed;
  }

  function loadConfig() {
    const current = compute();
    const values = {};
    for (const key of Object.keys(current.values)) values[key] = cloneValue(current.values[key]);
    const overrides = {};
    for (const key of Object.keys(current.overrides)) overrides[key] = cloneValue(current.overrides[key]);
    return { values: values, overrides: overrides, warnings: current.warnings.slice(), scheme: schemeOf() };
  }

  function configValues() {
    return loadConfig().values;
  }

  function configDecl() {
    return { nodes: configDeclNodes(nodes, toItemDecl) };
  }

  /**
   * 绑定宿主配置句柄（`api.config`：`values()`/`scheme()`/`onChange(cb)`）。
   * 返回幂等的退订函数：重复绑定、dispose 与测试清理都直接调它，不再有「有的返 boolean」这种坑。
   */
  function bindHostConfig(api, onChange) {
    if (typeof hostUnsubscribe === "function") {
      try {
        hostUnsubscribe();
      } catch {
        /* 旧订阅已失效 */
      }
    }
    hostUnsubscribe = null;
    hostApi = api && api.config && typeof api.config.values === "function" ? api.config : null;
    cached = null;
    if (!hostApi) {
      if (config.requireApi === true) throw new Error("bindHostConfig 需要 setup 注入的 api");
      return function () {};
    }
    if (typeof hostApi.onChange !== "function") return function () {};
    const unsubscribe = hostApi.onChange(function (change) {
      cached = null;
      if (typeof onHostChange === "function") onHostChange(change);
      if (typeof onChange === "function") onChange(change);
    });
    hostUnsubscribe = typeof unsubscribe === "function" ? unsubscribe : null;
    let released = false;
    return function release() {
      if (released) return;
      released = true;
      const own = hostUnsubscribe;
      hostUnsubscribe = null;
      if (typeof own === "function") {
        try {
          own();
        } catch {
          /* 宿主已经清理过订阅 */
        }
      }
    };
  }

  function unbindHostConfig() {
    if (typeof hostUnsubscribe === "function") {
      try {
        hostUnsubscribe();
      } catch {
        /* 宿主已经清理过订阅 */
      }
    }
    hostUnsubscribe = null;
    hostApi = null;
    cached = null;
  }

  function configState() {
    const live = loadConfig();
    const state = {
      domain: config.domain,
      schemaVersion: config.schemaVersion,
      groups: GROUPS.map(function (group) { return Object.assign({}, group); }),
      items: ITEMS.map(publicOf),
      values: live.values,
      overrides: live.overrides,
      warnings: live.warnings,
      scheme: live.scheme,
    };
    if (schemes) state.schemes = schemes.slice();
    if (stateExtras) Object.assign(state, stateExtras(state, { bound: Boolean(hostApi) }));
    return state;
  }

  return {
    DOMAIN: config.domain,
    SCHEMA_VERSION: config.schemaVersion,
    CONFIG_NODES: nodes,
    CONFIG_GROUPS: GROUPS,
    CONFIG_ITEMS: ITEMS,
    configDecl: configDecl,
    bindHostConfig: bindHostConfig,
    unbindHostConfig: unbindHostConfig,
    loadConfig: loadConfig,
    configValues: configValues,
    configState: configState,
    /** 单项取值：测试与「宿主写入口之外直接写库」的排查用它，读取路径不必再自己判。 */
    coerceValue: function (id, raw) {
      const item = byId.get(id);
      if (!item) throw new Error("未知配置项：" + id);
      const result = coerce(item, raw);
      if (result.warning) throw new Error(result.warning);
      return result.value;
    },
  };
}
