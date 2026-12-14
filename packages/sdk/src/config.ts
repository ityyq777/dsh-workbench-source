/**
 * 配置项控件类型：宿主配置页按它渲染控件，复用 packages/addons/lib 的共享组件
 * （switch→switch.cjs、slider/number→number-field.cjs、select/multiselect→共享下拉与清单等）。
 */
export type DomainConfigUiType = "switch" | "slider" | "input" | "textarea" | "select" | "multiselect" | "modules";

/** 配置值类型：宿主据此校验写入口，插件据此序列化。 */
export type DomainConfigValueType = "boolean" | "number" | "string" | "string[]";

/** 枚举/多选的候选值。 */
export interface DomainConfigOption {
  value: string;
  label: string;
  description?: string;
}

/**
 * 一个配置项的声明。多态体现在 uiType 与可选约束字段上：
 * number/slider 用 min/max/step，字符串用 minLength/maxLength/pattern，
 * select/multiselect 用 options。
 */
/** 配置项条件：依赖某个配置键（或页面上下文键）取值后才展示。 */
export interface DomainConfigCondition {
  /** 同域配置键，或宿主登记的上下文键（如 cloud.mode） */
  dependent_config_key: string;
  /** 严格相等比较；数组表示任一命中；依赖值本身是数组时按包含匹配 */
  condition_value: unknown | unknown[];
}

export interface DomainConfigItemDecl {
  /** 稳定键，全局在本域内唯一，如 list.pageSize */
  key: string;
  /** 中文名，配置页标题 */
  name: string;
  /** 一句话说明，配置页副标题 */
  description?: string;
  /** 所属分组 key：树形声明（`nodes` 里的 `children`）时由宿主按位置推导，作者不必手写 */
  group?: string;
  uiType: DomainConfigUiType;
  valueType: DomainConfigValueType;
  /** 组内排序，小的在前 */
  order?: number;
  /** 未覆盖时使用的值；必须与 valueType 匹配 */
  default: unknown;
  /** number 类约束 */
  min?: number;
  max?: number;
  step?: number;
  /** string 类约束 */
  minLength?: number;
  maxLength?: number;
  /** string 类约束：正则源码（宿主用 new RegExp 校验并捕获非法模式） */
  pattern?: string;
  /** select/multiselect 候选值 */
  options?: DomainConfigOption[];
  /**
   * 条件展示：只有依赖项被设成指定值（数组=任一命中）时才在配置页展示。
   * 条件不满足只隐藏行，不删除已保存值；多处条件可传数组表示 AND。
   */
  condition?: DomainConfigCondition | DomainConfigCondition[];
}

/**
 * 配置分组：配置页层级导航里的一个节点。
 *
 * 分组可以嵌分组，深度不限：用 `children` 把子分组与配置项按作者顺序混排，
 * 相对顺序一眼可见；`parent` 与配置项的 `group` 都由宿主按位置推导，声明里不用手抄。
 */
export interface DomainConfigGroupDecl {
  key: string;
  /** 节点标题；多语言由声明方给出当前语言文案 */
  title: string;
  description?: string;
  /**
   * 子节点：子分组与配置项混排，顺序即渲染顺序。
   * 给了 `children` 的分组走树形声明，`parent` 由宿主按位置推导。
   */
  children?: DomainConfigNodeDecl[];
  /** 上级分组 key：宿主按 children 位置推导后写入，声明里不要写 */
  parent?: string;
  /**
   * 同一父级下的排序，小的在前。与配置项的 order 共用一条序列：
   * 宿主按深度优先访问顺序写入，分组卡片与配置行据此按声明顺序交错。
   */
  order?: number;
}

/**
 * 统一节点声明：分组的 `kind` 是 `"group"`，配置项的 `kind` 是 `"item"`。
 *
 * 写成树：分组带 `children`，把子分组与配置项按顺序放进去；宿主做一次深度优先展开，
 * 按访问顺序填 `order`、按上级填配置项的 `group`，配置页据此交错渲染分组入口与配置行。
 * 配置项是叶子，给了 `children` 会报错。
 */
export type DomainConfigNodeDecl =
  | ({ kind: "group" } & DomainConfigGroupDecl)
  | ({ kind: "item" } & DomainConfigItemDecl);

/**
 * 一个业务域的配置声明。宿主据此渲染唯一的配置页、校验写入并按域存储方案；
 * 插件自己不再维护配置方案表，只在内存里缓存当前生效值。
 *
 * 只有一种写法：`nodes` 声明一棵树（`group.children` 混排子分组与配置项，顺序即渲染顺序）。
 */
export interface DomainConfigDecl {
  /** 配置树：分组带 children、配置项是叶子，深度优先顺序即渲染顺序 */
  nodes: DomainConfigNodeDecl[];
  /** 本域默认方案：不入库，宿主只把它显示在「默认」位置 */
  defaultScheme?: { name?: string; data?: Record<string, unknown> };
  /** true 表示本域方案只存本机、不参与云端同步（默认参与） */
  localOnly?: boolean;
}

/** 插件拿到的配置句柄：读当前生效值、读当前方案、订阅本域配置变更。 */
export interface DomainConfigApi {
  readonly domain: string;
  /** 当前生效配置（当前方案覆盖项 + 声明默认值）；无方案时等于默认值 */
  values(): Record<string, unknown>;
  /** 当前方案；使用默认方案时返回 null（此时不该再向宿主发刷新请求） */
  scheme(): { id: string; name: string } | null;
  /** 订阅本域配置变更；返回退订函数。回调在主线程同步执行，必须自己 try/catch。 */
  onChange(listener: (change: { reason: "set" | "reset" | "scheme"; itemKeys?: string[] }) => void): () => void;
}
