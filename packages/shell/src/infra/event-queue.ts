/**
 * 宿主事件队列（主 push 模式）。
 *
 * 设计要点：
 *  - push 只落库并立即返回，**从不 await 消费者**；消费者的慢、抛错、域未加载
 *    都不会冒泡回 push 方。
 *  - 发布要授权：DomainDef.events.publishes 里声明过的类型才允许 push。
 *  - 订阅改成「运行时查询」：域在 DomainDef.events.subscriptionAction 里声明一个
 *    无入参、origins 恰好 ["plugin"] 的 action；后台 drain 每轮先并行问一遍各域
 *    「此刻订阅什么」，再按结果展开广播投递。域因此可以实时改变订阅集合，
 *    不需要重启、也不需要重新登记。
 *  - 投递独立成行，单条失败只改自己的状态：指数退避重试，超过上限进 dead
 *    并保留 last_error；同一条事件的其他投递互不影响。查询失败/超时按
 *    「未订阅」降级，不阻塞其他域，也不进死信。
 *  - 进程重启后未完成的投递会由 start() 继续，running 超过阈值的视为失联并重排。
 *
 * 实现按职责拆在 ./event-queue/ 下：types（类型与默认值）、publish（push）、
 * subscriptions（订阅查询）、consume（drain/重试/死信）、describe（对账）。
 */
import type { DomainEventDecl, DomainEventPushOptions, DomainEventsInfo } from "@wb/sdk";
import { describeDomain } from "./event-queue/describe.js";
import { declarePublishes, declareSubscriptionQuery } from "./event-queue/subscriptions.js";
import { pushEvent } from "./event-queue/publish.js";
import { drain, prune, start, stats, stop } from "./event-queue/consume.js";
import { createState, type EventQueueOptions, type QueueState } from "./event-queue/types.js";

export type { EventQueueOptions } from "./event-queue/types.js";

/**
 * 建事件队列。宿主只创建一份；测试里可以注入假的 invoke 与时钟。
 */
export function createEventQueue(options: EventQueueOptions) {
  const state: QueueState = createState(options);
  return {
    push(
      type: string,
      payload: unknown,
      source: string,
      publishes?: DomainEventDecl[],
      pushOptions?: DomainEventPushOptions,
    ): { id: string; deliveries: number } {
      return pushEvent(state, type, payload, source, publishes, pushOptions);
    },
    declare(domain: string, publishes?: DomainEventDecl[]): void {
      declarePublishes(state, domain, publishes);
    },
    /** 声明运行时订阅查询入口（DomainDef.events.subscriptionAction）；重复声明以后者为准。 */
    declareSubscriptionQuery(domain: string, action?: string): void {
      declareSubscriptionQuery(state, domain, action);
    },
    start(): void {
      start(state);
    },
    stop(): void {
      stop(state);
    },
    drain(): Promise<void> {
      return drain(state);
    },
    prune(): void {
      prune(state);
    },
    stats() {
      return stats(state);
    },
    describe(
      domain: string,
      events?: { publishes?: DomainEventDecl[]; subscriptionAction?: string },
    ): DomainEventsInfo {
      return describeDomain(state, domain, events);
    },
  };
}

export type EventQueue = ReturnType<typeof createEventQueue>;
