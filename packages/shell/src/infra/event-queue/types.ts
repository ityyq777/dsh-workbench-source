/**
 * 事件队列的内部类型、常量与共享状态。
 *
 * 队列按职责拆成四个模块：
 *  - publish.ts：push 校验与 host_event 落库（广播的投递行留到 drain 展开）；
 *  - subscriptions.ts：订阅查询 action 的登记、校验与调用；
 *  - consume.ts：后台 drain、投递展开、重试与死信；
 *  - describe.ts：授权清单与运行对账。
 */
import type { ActionOrigin, DomainActionDef, DomainEventDecl, EventDeliveryMode } from "@wb/sdk";

/** 事件类型：小写开头，允许点/下划线/短横线，如 task.created、mail.received。 */
export const TYPE_RE = /^[a-z][a-z0-9_.-]{0,79}$/i;
export const ACTION_RE = /^[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)+$/i;
/** 订阅查询的缺省超时：卡住的查询按「未订阅」降级，不能拖住整轮 drain。 */
export const DEFAULT_SUBSCRIPTION_QUERY_TIMEOUT_MS = 1500;
/** 一次查询最多接受多少种事件类型，避免插件返回超长清单放大内存与日志。 */
export const MAX_QUERY_TYPES = 200;

export type Subscription = { domain: string; action: string };

export interface DeliveryRow {
  id: string;
  event_id: string;
  domain: string;
  action: string;
  attempts: number;
}

export interface EventRow {
  id: string;
  type: string;
  source: string;
  payload: string;
  created_at: number;
  mode: EventDeliveryMode;
}

/** type -> 发布方声明，只用于拒绝订阅定向类型与对账回传 mode/targets。 */
export interface PublishDecl {
  domain: string;
  mode: EventDeliveryMode;
  targets: string[];
}

/** 一轮 drain 内某个查询型域的订阅快照；error 非空表示本轮按「未订阅」降级。 */
export interface QuerySnapshot {
  action: string;
  types: string[];
  queriedAt: number;
  durationMs: number;
  error: string | null;
}

export interface EventQueueOptions {
  db: any;
  /** 固定以 plugin 来源执行 action；失败必须是 reject 而不是进程崩溃。 */
  invoke: (action: string, args: Record<string, unknown>, origin: ActionOrigin) => Promise<unknown>;
  log?: (...args: unknown[]) => void;
  now?: () => number;
  /** 单条投递最大尝试次数（含首次）。 */
  maxAttempts?: number;
  /** 首次重试延迟，之后每次翻倍。 */
  retryBaseMs?: number;
  /** 一轮最多取多少条投递 / 展开多少条广播事件。 */
  batchSize?: number;
  /** 单个消费 action 的执行上限，超时按失败处理，避免一条卡死整条队列。 */
  deliveryTimeoutMs?: number;
  /** 单轮里每个域的订阅查询上限；超时按「未订阅」降级并记入对账。 */
  subscriptionQueryTimeoutMs?: number;
  /** 后台补扫间隔：捞到期的重试、恢复失联投递、展开新事件。 */
  sweepIntervalMs?: number;
  /** running 超过这个时长视为进程失联，回退 pending 重投。 */
  staleRunningMs?: number;
  /** 终态事件保留时长，超过后清理。 */
  retentionMs?: number;
  /**
   * 目标域是否已安装/已启用。定向投递与运行时订阅都按它过滤：未安装的域直接跳过，
   * 不计投递也不进死信（与「广播无订阅者」口径一致）。
   */
  hasDomain?: (domain: string) => boolean;
  /**
   * 域 id → 本域 onEvent 消费入口。定向投递只按这条映射调用目标，
   * 不看订阅集合；返回 null 表示该域没有可投递入口。
   */
  resolveOnEvent?: (domain: string) => { domain: string; action: string } | null;
  /**
   * (域 id, action 名) → action 声明。用于校验订阅查询 action 确实在本域注册、
   * 且 origins 恰好是 ["plugin"]；不注入时跳过校验（仅测试/极简场景）。
   */
  resolveAction?: (domain: string, action: string) => DomainActionDef | null;
}

/** 缺省值补齐后的选项；运行时只读。 */
export interface QueueOptions {
  db: any;
  invoke: EventQueueOptions["invoke"];
  log: (...args: unknown[]) => void;
  now: () => number;
  maxAttempts: number;
  retryBaseMs: number;
  batchSize: number;
  deliveryTimeoutMs: number;
  subscriptionQueryTimeoutMs: number;
  sweepIntervalMs: number;
  staleRunningMs: number;
  retentionMs: number;
  hasDomain?: EventQueueOptions["hasDomain"];
  resolveOnEvent?: EventQueueOptions["resolveOnEvent"];
  resolveAction?: EventQueueOptions["resolveAction"];
}

export interface QueueState {
  db: any;
  opts: QueueOptions;
  publishes: Map<string, PublishDecl>;
  /** 声明了 subscriptionAction 的域：domain -> action。 */
  queryDomains: Map<string, string>;
  /** 当前 drain 轮的订阅快照；每轮每域只查一次。 */
  round: Map<string, QuerySnapshot> | null;
  draining: boolean;
  again: boolean;
  timer?: ReturnType<typeof setTimeout>;
  sweep?: ReturnType<typeof setInterval>;
  lastPrune: number;
}

export function normalizeOptions(options: EventQueueOptions): QueueOptions {
  return {
    db: options.db,
    invoke: options.invoke,
    log: options.log ?? (() => {}),
    now: options.now ?? (() => Date.now()),
    maxAttempts: options.maxAttempts ?? 5,
    retryBaseMs: options.retryBaseMs ?? 250,
    batchSize: options.batchSize ?? 20,
    deliveryTimeoutMs: options.deliveryTimeoutMs ?? 15_000,
    subscriptionQueryTimeoutMs: options.subscriptionQueryTimeoutMs ?? DEFAULT_SUBSCRIPTION_QUERY_TIMEOUT_MS,
    sweepIntervalMs: options.sweepIntervalMs ?? 500,
    staleRunningMs: options.staleRunningMs ?? 60_000,
    retentionMs: options.retentionMs ?? 7 * 24 * 3600 * 1000,
    hasDomain: options.hasDomain,
    resolveOnEvent: options.resolveOnEvent,
    resolveAction: options.resolveAction,
  };
}

/** 建一份空白队列状态；只给 createEventQueue 用。 */
export function createState(options: EventQueueOptions): QueueState {
  return {
    db: options.db,
    opts: normalizeOptions(options),
    publishes: new Map(),
    queryDomains: new Map(),
    round: null,
    draining: false,
    again: false,
    lastPrune: 0,
  };
}

/** 事件声明的类型（仅取类型名），对账复用。 */
export function declTypes(decls?: DomainEventDecl[]): string[] {
  return (decls || []).map((decl) => String(decl?.type ?? "")).filter(Boolean);
}

/**
 * 给一段异步工作加超时；超时后它的成功/失败都被忽略（不会再有未处理的 rejection）。
 * 定时器 unref，不阻止进程退出。
 */
export function withTimeout(work: Promise<unknown>, ms: number, message: () => string): Promise<unknown> {
  return new Promise((resolve, reject) => {
    // 超时定时器不能 unref：查询本身挂住时，这个定时器是唯一能唤醒 drain 的引用，
    // 否则进程可能在没有其他句柄时直接退出，留下永远不结算的 await。
    const handle = setTimeout(() => reject(new Error(message())), ms);
    work.then(
      (value) => {
        clearTimeout(handle);
        resolve(value);
      },
      (error) => {
        clearTimeout(handle);
        reject(error);
      },
    );
  });
}
