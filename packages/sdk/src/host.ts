import type { DomainDef } from "./domain-def.js";
import type { ActionOrigin, DomainViewDecl, DomainViewTitle, HostEventPublisher } from "./views.js";
import type { DomainCapabilities, SearchProvider } from "./capabilities.js";
import type { DomainTableDecl } from "./domain-tables.js";
import type { SyncMode } from "./data.js";

/** 宿主服务：ctx.workbench */
export interface WorkbenchHost {
  readonly db: any;
  readonly shellVersion: string;
  /** 为指定用户消息绑定一次角色，返回的函数可在派发失败时撤销绑定。 */
  bindMessageRole(sessionId: string, messageId: string, roleId: string): () => void;
  /** 注册业务域；重复 id 会被拒绝。返回注销函数。 */
  registerDomain(def: DomainDef): () => void;
  /** 跨插件能力探测；传完整域 id，包 id→域 id 的映射由宿主负责 */
  readonly caps: DomainCapabilities;
  /** 已注册业务域（给 HTTP / 客户端用） */
  listDomains(): DomainPublicInfo[];
  /** 以固定 plugin origin 执行一个 <namespace>.<action>；不接收 origin 参数。 */
  call(action: string, args?: Record<string, unknown>): Promise<{ result: unknown; text: string; domainId: string }>;
  /** 兼容旧名；同样固定 plugin origin，忽略调用方传入的 origin。 */
  invoke(
    action: string,
    args: Record<string, unknown>,
    origin?: ActionOrigin,
  ): Promise<{ result: unknown; text: string; domainId: string }>;
  /** 订阅宿主事件；返回取消函数。 */
  on(event: string, listener: (data: unknown) => void): () => void;
  /** 注册跨域搜索提供者；不注册就不参与聚合。返回注销函数。 */
  registerSearchProvider(provider: SearchProvider): () => void;
  /**
   * 宿主事件队列（只推不收）：宿主自己产生的事件也走同一条队列，
   * 与业务插件 push 的事件共用持久化、重试与死信策略。push 立即返回。
   */
  readonly events: HostEventPublisher;
  /** action -> 所属 domain */
  actionNames(): { name: string; domainId: string; description?: string }[];
  emit(event: string, data?: unknown): void;
  log(...args: unknown[]): void;
}

/** 首页栏目定义：由宿主给出顺序与中英文名，插件只声明 id。 */
export interface DomainCategoryInfo {
  id: string;
  title: DomainViewTitle;
  /** 兜底栏目：未声明或未知栏目的插件都归入这里 */
  fallback: boolean;
}

/**
 * 单域最近一次结构迁移的结果：宿主在 setup 外层用事务包住，失败回滚并把原因记在这里，
 * 插件页据此显示「迁移失败：原因」并给「重试 / 导出本域库」两个入口。
 */
export interface DomainMigrationInfo {
  domain: string;
  /** 迁移阶段（宿主固定为 "setup"；异步 setup 失败记 "setup-async"） */
  phase: string;
  ok: boolean;
  error: string | null;
  /** 毫秒时间戳 */
  at: number;
  /** 破坏性步骤前留下的整库快照路径；没有破坏性步骤时为 null */
  backup: string | null;
  durationMs: number;
}

export interface DomainPublicInfo {
  id: string;
  title: string;
  /** 宿主解析后的栏目 id；插件未声明或声明未知 id 时是兜底栏目 id */
  category: string;
  description?: string;
  version: string;
  enabled: boolean;
  error: string | null;
  /** 表名数组（老口径）；声明对象形式的完整信息在 tableDefs */
  tables: string[];
  /** 归一后的表声明（字符串写法也在这里变成对象），供宿主数据页与能力清单使用 */
  tableDefs: DomainTableDecl[];
  views: DomainViewDecl[];
  /** 是否实现数据导出/导入，客户端据此启用备份选项 */
  backup: { export: boolean; import: boolean };
  /** 声明贡献的界面插槽 id（未声明为空数组） */
  slots: string[];
  /** 声明渲染的界面插槽 id（即它提供落点） */
  slotHosts: string[];
  /** 同步参与方式（给 UI/诊断用）：mode 是从策略 kind 派生的兼容值（whole→tree，其余→row） */
  sync: { tables: { name: string; mode: SyncMode }[] };
  /**
   * 宿主统一配置中心接管了本域的配置（即 DomainDef.config 声明成功）。
   * 为真时客户端隐藏插件自带的「配置」视图，改由宿主配置页按声明渲染。
   */
  hostConfig?: { declared: boolean; groups: number; items: number; localOnly: boolean };
  /** 最近一次结构迁移结果；宿主还没跑过该域时为 null */
  migration?: DomainMigrationInfo | null;
}
