export interface DomainViewTitle {
  zh: string;
  en?: string;
}

export interface DomainViewDecl {
  id: string;
  title: string | DomainViewTitle;
}

/** action 调用来源：plugin 是插件后台调用，不能伪装成 ui。 */
export type ActionOrigin = "ui" | "agent" | "sync" | "plugin";

/** 全部来源，供默认值与界面多选使用。 */
export const ALL_ACTION_ORIGINS: readonly ActionOrigin[] = ["ui", "plugin", "agent", "sync"];

/** action 执行上下文：宿主注入来源与事件通道。 */
export interface DomainActionContext {
  /** ui/agent 本地写入需要进 change log；sync 回写不进；plugin 是插件后台 */
  origin: ActionOrigin;
  /** 广播到本业务域的所有订阅者（SSE -> 浏览器） */
  emit(event: string, data?: unknown): void;
}

/**
 * 一条已入队事件：宿主/插件 push 后由队列异步投递给订阅方的消费 action。
 * 消费 action 的入参就是这个形状（另加 deliveryId 便于幂等处理）。
 */
export interface DomainEvent {
  eventId: string;
  type: string;
  /** 推事件的来源：业务域 id，宿主自己推的是 "host" */
  source: string;
  payload: unknown;
  createdAt: number;
}

/**
 * 事件投递方式：广播的收件人由各域「此刻」的订阅集合决定（每轮 drain 运行时查询），
 * 定向的收件人由发布方在 push 时点名。
 */
export type EventDeliveryMode = "broadcast" | "targeted";

/** 消费 action 的实际入参：事件本身 + 本次投递 id + 投递方式。 */
export interface DomainEventDeliveryArgs extends DomainEvent {
  deliveryId: string;
  /** 本次投递是「自己订阅的广播」还是「别人定向发给我的」，便于插件记日志与做幂等 */
  deliveryMode: EventDeliveryMode;
}

/**
 * 定向投递选项：只有声明成 mode=targeted 的类型才允许传，且必须非空、
 * 是声明 targets 的子集（白名单即授权边界）。
 */
export interface DomainEventPushOptions {
  /** 本次投递的目标域清单；定向事件的收件人只来自这里，不看订阅登记表 */
  targets?: string[];
}

/**
 * 事件总线：push 是「写库即返回」的主 push 模式，不等订阅方执行；
 * 域要在 `DomainDef.events.subscriptionAction` 里提供订阅查询入口，
 * 并由一个 `origins: ["plugin"]` 的 onEvent action 消费。
 */
export interface DomainEventBus {
  /**
   * 推一条事件：同步落库后立刻返回，不等任何订阅方执行。
   *
   * 声明成 `mode: "targeted"` 的类型必须在 options.targets 里给出收件域，
   * 且每个都必须在发布方声明的白名单内；广播类型不接受 targets。
   *
   * 广播事件的投递行不再在 push 时生成，而是在后台 drain 时按各域运行时订阅集合
   * 展开，因此 `deliveries` 对广播恒为 0；定向事件仍返回本次实际点名到的投递数。
   */
  push(type: string, payload?: unknown, options?: DomainEventPushOptions): { id: string; deliveries: number };
  /** 队列现状（事件/投递/查询型域计数），给诊断与测试用。 */
  stats(): EventQueueStats;
}

/** 宿主侧队列句柄：宿主不给自己登记消费 action，但可以定向推送给指定域。 */
export interface HostEventPublisher {
  push(type: string, payload?: unknown, options?: DomainEventPushOptions): { id: string; deliveries: number };
  stats(): EventQueueStats;
}

export interface EventQueueStats {
  /** 声明了运行时订阅查询 action 的域数量 */
  queryDomains: number;
  events: Record<string, number>;
  deliveries: Record<string, number>;
}

/**
 * 订阅查询 action 的返回值：该域「此刻」订阅的完整事件类型集合。
 * 允许直接返回 string[]，也允许包一层 `{ types }`，方便以后扩字段。
 */
export type DomainEventSubscriptionQuery = string[] | { types: string[] };

/** 查询型域的最近一次查询快照（对账用；查询失败时按「未订阅」降级）。 */
export interface DomainEventSubscriptionSnapshot {
  /** 查询入口的完整 action 名 */
  action: string;
  /** 最近一次查询返回的集合；失败时为空 */
  types: string[];
  queriedAt: number | null;
  durationMs: number | null;
  /** 最近一次查询错误；成功为 null */
  error: string | null;
  /** 最近一次查询是否失败（失败时该域本轮按未订阅处理） */
  degraded: boolean;
}

/**
 * 事件声明：DomainDef.events 里的授权清单（不是展示文案），没声明的类型推不出去、也订阅不上。
 * 一个类型只能选一种投递语义，避免既走订阅又走定向造成双投：
 *  - broadcast（缺省）：收件人 = 各域此刻的订阅集合（每轮 drain 调各域 subscriptionAction 查询）；
 *  - targeted：收件人 = push 时 options.targets 指定的域，逐个调其 onEvent，targets 是白名单，push 只能取子集。
 */
export interface DomainEventDecl {
  /** 事件类型，如 mail.messages-synced */
  type: string;
  /** 一句话说明这条事件什么时候发、载荷大概长什么样 */
  description?: string;
  /** 投递方式，缺省 broadcast */
  mode?: EventDeliveryMode;
  /** mode=targeted 时的收件域白名单：必填、非空，push 只能从里面选子集 */
  targets?: string[];
}

/**
 * 内置自动化规则的触发声明（声明即授权，与 events.publishes 同构）：
 * interval（everyMinutes / everySeconds）、dailyAt（time + tz + weekdays）、event（本域事件）。
 */
export interface BuiltinAutomationTrigger {
  kind: "interval" | "dailyAt" | "event";
  /** kind=interval：1–10080 分钟（与 everySeconds 二选一） */
  everyMinutes?: number;
  /** kind=interval：5–604800 秒，给高频抓取一类场景用；优先级高于 everyMinutes */
  everySeconds?: number;
  /** kind=dailyAt：HH:MM */
  time?: string;
  /** kind=dailyAt：IANA 时区，缺省 Asia/Shanghai */
  tz?: string;
  /** kind=dailyAt：1（周一）–7（周日） */
  weekdays?: number[];
  /** kind=event：本域事件类型（由运行时订阅集合判定，注册期不硬校验） */
  event?: string;
}

/**
 * 子插件声明的内置自动化规则。红线：只允许调用**声明方本域**的 action（跨域调用可绕过用户白名单，
 * 等于任何插件都能点燃别的插件），宿主在注册阶段直接报错；用户可启停但不能删，也不能改
 * trigger/action/condition。
 *
 * 规则**不在注册阶段送进来**：插件在 setup 里注册一个清单 action（见 DomainAutomationsDecl），
 * 自动化服务在域 setup 落定后、配置变更后、以及 `host.ready` 兜底时调它取规则。
 */
export interface BuiltinAutomationDecl {
  /** 域内唯一键，跨版本对齐用；规则 id 由 `auto:{domainId}:{key}` 推导 */
  key: string;
  /** 规则标题（用户看到的名字） */
  title: string;
  description?: string;
  trigger: BuiltinAutomationTrigger;
  /** 被调用的本域 action 与参数模板；args 支持 `{{event.item.title}}` 占位 */
  action: { name?: string; args?: Record<string, unknown> };
  condition?: { field: string; op: string; value?: unknown } | string;
  /** 首次注册时默认是否启用，缺省 true */
  defaultEnabled?: boolean;
  /** 允许用户覆盖 actionArgs（trigger/action/condition 永远不可改） */
  editableArgs?: boolean;
}

/**
 * 规则清单指针：域的 `automations` 只声明「哪个 action 能取到规则」。
 *
 * 为什么是指针而不是静态数组：域自己注册的 action 是在 setup 里才进注册表的，
 * 注册阶段校验静态声明时本域还没有 action，"只允许调用本域 action" 只能靠名字前缀
 * 猜；改成运行期拉清单后，归属直接查 action 注册表登记的 domainId，判据只有一条。
 */
export interface DomainAutomationsDecl {
  /** 清单 action 的完整名字（如 `connector.automationRules`），必须在 setup 里注册 */
  manifestAction: string;
}

/** 域事件的声明与运行对账（宿主「事件队列」页的插件一栏用）。 */
export interface DomainEventsInfo {
  domain: string;
  /** 声明发布的类型 + 实际发送统计 */
  publishes: {
    type: string;
    description?: string;
    mode: EventDeliveryMode;
    targets?: string[];
    sent: number;
    lastAt?: number;
    lastStatus?: string;
  }[];
  /** 定向收到的事件（收件人不是靠订阅，而是别人按白名单点名的） */
  receives: {
    type: string;
    from: string;
    delivered: number;
    lastAt?: number;
  }[];
  /** 最近一次查询结果里出现的类型；registered=false 表示声明过但此刻不订阅 */
  listens: {
    type: string;
    description?: string;
    registered: boolean;
    actions: string[];
  }[];
  /** 队列里真实生效的订阅（含调用量与最近错误） */
  subscriptions: {
    type: string;
    action: string;
    createdAt: number;
    done: number;
    dead: number;
    pending: number;
    lastError?: string;
  }[];
  /** 查询入口与最近一次查询结果 */
  query?: DomainEventSubscriptionSnapshot;
}

export interface DomainActionDef<I = Record<string, unknown>, O = unknown> {
  description?: string;
  /** JSON Schema（给 Workbench tool / 文档用） */
  input?: Record<string, unknown>;
  execute(args: I, ctx: DomainActionContext): O | Promise<O>;
  /** 给 agent 看的文本渲染；缺省 JSON.stringify */
  render?(result: O): string;
  /** 可选调用示例；actions.help 会原样返回，便于 agent 自举 */
  examples?: Record<string, unknown>[];
  /**
   * action **本身支持**的调用来源（上界，多选）：ui / plugin / agent / sync。
   * 省略时为 ["ui", "plugin", "agent"]（sync 必须显式声明才会被允许）；
   * 写了就只放行列出的来源，越界调用得到 ACTION_ORIGIN_DENIED，界面也无法开启。
   * 常见写法：只给界面（安全约束）→ ["ui"]；支持 agent 但默认不给 → origins: ["ui", "agent"]
   * 配合 originsDefault: ["ui"]。
   * 界面可以在「Action 页」按 action 在上界内调整（落本机 meta，不进备份与云同步）。
   */
  origins?: ActionOrigin[];
  /**
   * **默认启用**的来源（必须 ⊆ origins）：省略时等于 origins（支持即默认开启）。
   * 用于「支持 agent 但默认不给 agent」这类策略：例如 origins: ["ui", "agent"]、
   * originsDefault: ["ui"]，用户可在界面把 agent 打开。
   */
  originsDefault?: ActionOrigin[];
}
