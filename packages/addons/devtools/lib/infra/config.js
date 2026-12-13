/**
 * 开发者工具的配置声明。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按数组顺序描述，
 * configDecl() 只把它们映射成宿主统一配置中心的声明，随 registerDomain 一起登记。
 *
 * 本插件是纯前端工具集，没有服务端逻辑，因此不提供 api.config 读取缓存；
 * 生效值由客户端通过共享模块 config-client.cjs 的 useConfig(api, "devtools", fallback) 读取，
 * 读取失败时回退到视图里的 fallback，与声明默认值保持一致。
 */

export const DOMAIN = "devtools";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  { kind: "group", id: "timestamp", zh: "时间戳", en: "Timestamp" },
  {
    kind: "item",
    id: "devtools.timestampUnit", group: "timestamp", type: "enum", surface: "ui", apply: "mount",
    default: "auto",
    zh: "纯数字时间戳单位", en: "Numeric timestamp unit",
    hintZh: "时间戳工具把纯数字输入当成秒还是毫秒。自动按数值大小判断：小于 1000 亿按秒，否则按毫秒，常见的 10 位秒和 13 位毫秒都不用改；也可以强制全部按秒或全部按毫秒解释。\n如果手里的数值单位固定、又落在自动判断的另一侧（例如把 10 位秒级值按毫秒算会显示成 1970 年），就按来源锁定单位；日期字符串输入不受这一项影响。",
    hintEn: "Whether bare numeric input in the timestamp tool is read as seconds or milliseconds. Auto decides by magnitude, treating anything under 100 billion as seconds and larger values as milliseconds, which covers the usual 10-digit seconds and 13-digit milliseconds; you can also force seconds or milliseconds.\nPin a unit when a source is fixed but the automatic guess lands on the wrong side, for example a 10-digit seconds value shown as 1970 when forced to milliseconds. Date strings are unaffected.",
    values: [
      { value: "auto", zh: "自动识别", en: "Auto" },
      { value: "s", zh: "按秒", en: "Seconds" },
      { value: "ms", zh: "按毫秒", en: "Milliseconds" },
    ],
  },
];

/** 单个配置项的宿主声明；order 由宿主按它在 CONFIG_NODES 里的下标填。 */
function declItem(item) {
  const first = (item.values || [])[0];
  const valueType =
    item.type === "bool" ? "boolean"
      : item.type === "int" ? "number"
        : item.type === "multi" ? "string[]"
          : item.type === "enum" && first && typeof first.value === "number" ? "number"
            : "string";
  const uiType =
    item.type === "bool" ? "switch"
      : item.type === "int" ? "slider"
        : item.type === "multi" ? "multiselect"
          : item.type === "enum" ? "select"
            : "input";
  const decl = {
    key: item.id,
    name: item.zh,
    description: item.hintZh || item.hintEn || "",
    group: item.group,
    uiType: uiType,
    valueType: valueType,
    default: item.default,
  };
  if (valueType === "number") {
    if (item.min !== undefined) decl.min = item.min;
    if (item.max !== undefined) decl.max = item.max;
    decl.step = 1;
  }
  if (item.values) {
    decl.options = item.values.map(function (option) {
      return { value: valueType === "number" ? Number(option.value) : String(option.value), label: option.zh };
    });
  }
  return decl;
}

/** 宿主 DomainConfigDecl：registerDomain({ config: configDecl() }) 用。 */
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
