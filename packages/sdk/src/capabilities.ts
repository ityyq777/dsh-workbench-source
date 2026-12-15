import type { DomainCloudApi } from "./domain-cloud.js";
import type { DomainActionDef, DomainEventBus } from "./views.js";
import type { DomainConfigApi } from "./config.js";

/**
 * 本机 meta 句柄：读写「重启不丢」的小状态（schema 版本、迁移标记、当前方案等）。
 * domain 由宿主固化成本插件完整包名，调用方没有入口改它，跨域读写结构上不可能；
 * 与 `wb.metaDataGet` / `wb.metaDataSet` 共用宿主实现，插件侧不许再写 meta SQL。
 */
export interface DomainMetaApi {
  readonly domain: string;
  get(key: string): string | null;
  getMany(keys: string[]): Record<string, string | null>;
  set(key: string, value: string): void;
  /** 批量写：value 为 null 表示删除，整批一个事务 */
  setMany(writes: Array<{ key: string; value: string | null }>): number;
  delete(key: string): boolean;
  list(prefix?: string): Array<{ key: string; v: string }>;
}

/** 跨域搜索：一条命中。宿主只做聚合与排序，不跨域读表。 */
export interface SearchHit {
  id: string;
  title: string;
  snippet?: string;
  /** 外部链接；有则客户端可直接打开 */
  url?: string;
  /** 命中时间（毫秒），用于同分排序 */
  at?: number;
  /** 打开命中时优先进入的视图 id */
  view?: string;
  [key: string]: unknown;
}

/** 跨域搜索提供者：插件在 setup 注册，宿主并行调用。 */
export interface SearchProvider {
  domainId: string;
  search(q: string, opts: { limit: number }): SearchHit[] | Promise<SearchHit[]>;
}

export interface SearchQueryResult {
  q: string;
  items: (SearchHit & { domainId: string; score: number })[];
  domains: string[];
  partial: boolean;
  failed: string[];
  tookMs: number;
}

/**
 * 宿主能力探测：判断某个业务域当前是否可用。
 *
 * 调用方传完整域 id（如 `wb-addon-tags`）；包 id 与域 id 的映射由宿主负责，
 * 插件不要自己按包名前缀猜。旧版分散在宿主与 setupApi 上的 hasDomain/hasAddon
 * 已收敛到这一处，避免一处按域 id、一处按包 id 的语义漂移。
 */
export interface DomainCapabilities {
  has(domainId: string): boolean;
}

/** 业务插件在 setup 期间拿到的宿主 API（兼容旧 addon 的 setup 形态）。 */
export interface DomainSetupApi {
  readonly addon: { id: string; version: string; dir: string };
  /** 云端字节面（宿主账号页配置的私人与共享云端） */
  readonly cloud: DomainCloudApi;
  /** 宿主打开的 SQLite（node:sqlite DatabaseSync），事务由业务插件自己组织 */
  readonly db: any;
  readonly shellVersion: string;
  /** 本地写入时钟：已做服务端时钟校准并保证单调递增 */
  now(): number;
  /**
   * 宿主事件队列：push 立即返回（不等任何订阅方）；订阅集合由本域的
   * subscriptionAction 在每轮 drain 时回答，消费入口是唯一的 `<前缀>.onEvent`。
   */
  readonly events: DomainEventBus;
  /** 手动标记某张表为脏（可选；一般由 change log 自动判定） */
  markSyncDirty?(table?: string): void;
  /** 跨插件能力探测（如站点检测标签）；包 id→域 id 由宿主映射 */
  readonly caps: DomainCapabilities;
  /** 注册一个 action（同名再注册会覆盖，热重载友好） */
  action(name: string, def: DomainActionDef): void;
  /** 以固定 plugin origin 调用其它域的 action；不能指定 origin，避免伪装 ui。 */
  call(action: string, args?: Record<string, unknown>): Promise<{ result: unknown; text: string; domainId: string }>;
  /** 订阅宿主事件；返回取消函数。 */
  on(event: string, listener: (data: unknown) => void): () => void;
  /** 注册一个外部 HTTP hook，路径为 /workbench/hooks/<domain>/<name>。 */
  registerHook(name: string, handler: DomainHookHandler): void;
  /** 注册跨域搜索提供者；不注册就不参与聚合。返回注销函数。 */
  registerSearchProvider(provider: SearchProvider): () => void;
  /** 同 action；保留旧称便于迁移 */
  tool(name: string, def: DomainActionDef): void;
  /** 向本业务域的 SSE 订阅者广播 */
  emit(event: string, data?: unknown): void;
  /** 本域配置句柄：读当前生效值、读当前方案、订阅变更（声明了 DomainDef.config 才有） */
  readonly config: DomainConfigApi;
  /** 本域 meta 句柄：读写本域在宿主 meta 表里的那一份状态（domain 由宿主固化，不可跨域） */
  readonly meta: DomainMetaApi;
  log(...args: unknown[]): void;
}

/** 一条记录类型声明：告诉 agent 这个业务域“记录什么、什么时候记、怎么记”。 */
export interface DomainRecordCapability {
  /** 记录类型，与业务域实体一致，如 task / site / tag */
  kind: string;
  /** 给 agent 看的中文名，如“任务” */
  title: string;
  /** 一句话说明这个类型是什么 */
  description: string;
  /** 应该记录的时机；一条一句，便于 agent 判断 */
  when: string[];
  /** 不应该记录的时机；用于抑制误记 */
  notFor?: string[];
  /** 首选写入 action，必须是本域已注册的 action，如 tasks.create */
  primaryAction: string;
  /** 该 action 的关键参数名，按推荐填写顺序 */
  keyArgs?: string[];
  /** 幂等/去重说明；没有内置去重时明确写出如何查重 */
  dedupe?: string;
  /** 与其它记录类型的关系 */
  relations?: DomainRecordRelation[];
  /** 可直接套用的调用示例 */
  examples?: DomainRecordExample[];
}

/** 记录类型之间的关系（如 task 通过 tagIds 关联 tag）。 */
export interface DomainRecordRelation {
  kind: string;
  via: string;
  description: string;
}

/** 可直接套用的调用示例；action 固定为对应记录的 primaryAction。 */
export interface DomainRecordExample {
  purpose?: string;
  args: Record<string, unknown>;
}

/** 业务域能力清单：插件向 DSH 声明自己负责记录什么。 */
export interface DomainTaskOwnership {
  /** 本域业务记录与开发工作项的职责边界，不包含任何环境特定表 id。 */
  boundary: string;
  /** 未配置时的确定性候选检索词；不是自动路由规则。 */
  query: string;
}

export interface DomainCapability {
  /** 宿主通过 capabilities.setTaskTarget 显式配置开发工作项归属，读取时校验实际表。 */
  taskOwnership?: DomainTaskOwnership;
  /** 一句话说明这个域负责记录什么 */
  summary: string;
  /** 该域可记录的对象类型 */
  records: DomainRecordCapability[];
  /** 整个域不适合做什么 */
  notFor?: string[];
  /** 其它需要 agent 知道的约束（日期格式、状态码、依赖等） */
  notes?: string[];
}

/** 外部 hook 请求；body 已按上限读入内存。 */
export interface DomainHookRequest {
  method: string;
  path: string;
  query: Record<string, string>;
  headers: Record<string, string | string[] | undefined>;
  remoteAddress?: string;
  body: Uint8Array;
}

export interface DomainHookResponse {
  status?: number;
  headers?: Record<string, string>;
  /** 对象按 JSON 返回；字符串原样返回；Buffer/Uint8Array 作为二进制。 */
  body?: unknown;
}

export type DomainHookHandler = (req: DomainHookRequest) => DomainHookResponse | Promise<DomainHookResponse>;
