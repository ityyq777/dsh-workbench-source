import type { DomainViewTitle } from "./views.js";
import type { ViewDensity, ViewVariantDecl } from "./display.js";

/** 宿主声明的界面插槽 id；插件只能往这些槽贡献组件。 */
export type WbSlotId =
  | "item.actions"
  | "view.toolbar"
  | "settings.sections"
  | "home.card.footer"
  | "secret.picker";

/** 插槽目录项：宿主给出 id、中英文名、说明与 props 契约。 */
export interface WbSlotCatalogEntry {
  id: WbSlotId | string;
  title: DomainViewTitle;
  description: string;
  /** 渲染时传给贡献组件的 props 形状说明（给人看） */
  props: Record<string, string>;
}

/**
 * 条目引用：item.actions 这类"针对单条对象"的插槽统一用它。
 * 定义在宿主而不是属主，是为了贡献方可移植——同一个按钮能挂到邮件、站点、连接器条目上。
 */
export interface WbItemRef {
  /** 带命名空间的对象类型，如 "mail.message" */
  kind: string;
  id: string;
  title?: string;
  subtitle?: string;
  url?: string;
  /** 属主自用字段；贡献方不得依赖，只可原样透传 */
  [key: string]: unknown;
}

/** 一条插槽贡献：插件向别的插件的界面挂一个组件。 */
export interface WbSlotContribution {
  slot: WbSlotId | string;
  /** 同一插槽内唯一；重复注册后到者被拒，不覆盖 */
  id: string;
  /** 升序；缺省 100。相同 order 按 id 字典序，保证与安装顺序无关 */
  order?: number;
  title?: string | DomainViewTitle;
  icon?: any;
  component: any;
  /** 单独调用 registerSlot 时的归属插件；写在 registerAddon.slots 里可省略 */
  addonId?: string;
}

/** 贡献组件收到的 props。 */
export interface WbSlotRenderProps {
  slot: string;
  ownerId: string | null;
  contributorId: string;
  lang: "zh" | "en";
  t(key: string): string;
  /** 贡献方自己域的 api（跨域写入仍走它自己的 action 与审计） */
  api: any;
  /** 跳到贡献方自己的视图 */
  onNavigate(viewId?: string, params?: Record<string, unknown>): boolean;
  /** item.actions 专用 */
  item?: WbItemRef;
  /** 其它插槽的载荷，按 WbSlotCatalogEntry.props 约定 */
  [key: string]: unknown;
}

/** 浏览器侧宿主桥（宿主注入到 window.__WB_HOST__）。 */
export interface WbHostBridge {
  /** 工作台 HTTP API 的挂载前缀；插件不要自己写死 /workbench/api */
  readonly basePath: string;
  /** 取某个域的客户端 API：call / schema / onDomainEvent / caps */
  apiFor(domainId: string): WbClientApi;
  /** 客户端能力探测；包 id→域 id 由宿主负责 */
  readonly caps: { has(domainId: string): boolean };
  /** 业务客户端模块注册视图；宿主首页据此生成卡片 */
  registerAddon(mod: WbClientModule): void;
  /** 已注册的业务客户端模块（只读快照） */
  readonly addons: WbClientModule[];
  /** 最近一次客户端加载错误 */
  error(): string | null;
  /** 跨插件跳转：跳到某个插件的某个视图，可带视图参数 */
  navigateAddon(addonId: string, viewId?: string, params?: Record<string, unknown>): boolean;
  /** 插槽落点组件：属主插件在自己界面里渲染它 */
  Slot: any;
  /** 宿主插槽目录（白名单） */
  readonly slots: WbSlotCatalogEntry[];
  /** 单独注册贡献；推荐用 registerAddon.slots（卸载插件时能按 addonId 撤销） */
  registerSlot(addonId: string, contrib: WbSlotContribution): boolean;
  registerSlot(contrib: WbSlotContribution): boolean;
  /** 诊断快照 */
  slotContributions(slotId: string): { slot: string; id: string; addonId: string; order: number; title: string | DomainViewTitle | null; ok: boolean; error: string | null }[];
}

/** 业务域客户端 API：能力探测、action 调用与域事件订阅都走这一份。 */
export interface WbClientApi {
  readonly domainId: string;
  readonly basePath: string;
  readonly caps: { has(domainId: string): boolean };
  call(action: string, args?: Record<string, unknown>, opts?: { signal?: AbortSignal }): Promise<any>;
  schema(domain?: string): Promise<any>;
  subscribe(fn: (payload: any) => void): () => void;
  /** 订阅宿主转发的域事件；types 可为单个类型或类型数组，handler 收到 {domainId,event,data} */
  onDomainEvent(types: string | string[], handler: (payload: any) => void): () => void;
  isConnected(): boolean;
  onConnection(fn: (connected: boolean) => void): () => void;
}

/** 业务客户端模块注册的视图。 */
export interface WbClientModule {
  id: string;
  title?: string;
  description?: string;
  version?: string;
  views: {
    id: string;
    title: string | DomainViewTitle;
    component: any;
    /** 可选函数组件；宿主传 size=14、strokeWidth=2、aria-hidden=true。非函数忽略；lucide forwardRef 请包函数。 */
    icon?: any;
    /**
     * 多形态声明：有序变体集合，宿主按设备能力描述符挑一个 component 渲染。
     * 省略表示「单壳视图」，宿主直接渲染上面的 component，不参与形态裁决。
     * 一条都不命中时同样回落到 component，不会白屏。
     */
    display?: readonly ViewVariantDecl[];
    /** 密度档：只影响控件尺寸映射，不改变结构。省略时由宿主按描述符推导。 */
    density?: ViewDensity;
  }[];
  /** 往别的插件界面贡献的组件；声明在这里才能随插件卸载一起撤销。 */
  slots?: WbSlotContribution[];
}
