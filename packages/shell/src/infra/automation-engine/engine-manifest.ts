/**
 * 自动化引擎：域规则清单（manifest）的登记、拉取与对账。
 *
 * 域只登记一个清单 action 的名字，规则定义要等清单 action 返回后才进内存注册表；
 * 本模块负责这条链路的全部状态：登记防抖合并、同域单飞、调用超时、失败保留上一版、
 * 拉取状态诊断，以及域注销时停用它的内置规则。
 *
 * 依赖全部注入：db、invoke（宿主 action 调用入口）、log 与时钟。本模块不 import
 * 任何宿主实现，也不持有引擎的规则 CRUD、调度与执行状态；规则定义本身落在
 * automation/registry.ts，这里只推着它走。
 */

import {
  applyManifest,
  normalizeManifest,
  unregisterBuiltinRules,
  type BuiltinRegisterResult,
  type ActionOwnerResolver,
} from "../automation/builtin.js";
import type { InvokeFn } from "../automation/exec-action.js";
import * as registry from "../automation/registry.js";

/** 清单拉取的合并窗口：启动期多个域连续登记时合并成一次。 */
const PULL_DEBOUNCE_MS = 50;
/** 清单 action 的超时：域自己写的查询 action 不该慢过 2 秒，超时就保留上一版。 */
const PULL_TIMEOUT_MS = 2000;

/** 清单拉取结果（日志与诊断用）。 */
export interface ManifestPullResult {
  ok: boolean;
  domainId: string;
  registered?: string[];
  paused?: string[];
  error?: string;
}

/** 清单 action 的调用形状：域在注册阶段只登记这个名字。 */
export interface ManifestPointer {
  domainId: string;
  domainVersion: string;
  manifestAction: string;
  /** 声明了运行时订阅查询入口的域才允许事件触发；事件类型交给运行期集合判定。 */
  subscriptionAction?: string;
}

/** 某域清单拉取状态的诊断口径（能力清单与自动化页共用）。 */
export interface ManifestState {
  action: string;
  state: string;
  version: string;
  pulledAt: number;
  lastError: string;
  rules: number;
}

/** 清单子系统的依赖。 */
export interface ManifestHubDeps {
  db: any;
  /** 宿主 action 调用入口；清单 action 也走它。 */
  invoke: InvokeFn;
  log: (...args: unknown[]) => void;
  /** 打时间戳用：拉取状态与内置规则覆盖都按它记。 */
  now: () => number;
  /** action 归属查询：由宿主装配层注入，内置规则只允许调用声明方本域 action。 */
  actionOwnerOf: ActionOwnerResolver;
}

/** 清单子系统的对外方法（由 engine.ts 装进 AutomationEngine）。 */
export interface ManifestHub {
  registerManifest(input: ManifestPointer): void;
  pullManifest(domainId: string): Promise<ManifestPullResult>;
  pullAll(): Promise<void>;
  unregisterManifest(domainId: string): void;
  manifestState(domainId: string): ManifestState;
  manifestList(): Array<{ domainId: string } & ManifestState>;
}

export function createManifestHub({ db, invoke, log, now, actionOwnerOf }: ManifestHubDeps): ManifestHub {
  /** 同一域的重复登记合并成一次拉取；启动期十几个域一起登记时只多跑一轮。 */
  const pullTimers = new Map<string, any>();
  /** 单飞：同一域同一时刻只允许一次拉取在飞，后来的直接复用。 */
  const pulling = new Map<string, Promise<ManifestPullResult>>();

  function schedulePull(domainId: string): void {
    const existing = pullTimers.get(domainId);
    if (existing) clearTimeout(existing);
    const timer = setTimeout(() => {
      pullTimers.delete(domainId);
      void pullManifest(domainId);
    }, PULL_DEBOUNCE_MS);
    timer.unref?.();
    pullTimers.set(domainId, timer);
  }

  /**
   * 调清单 action 拉规则。
   *
   * 拉取失败（域还没 setup 完、action 报错、超时、返回形状不对）一律保留上一版定义：
   * 规则是持久偏好，不能因为一次抖动把在跑的规则变成幽灵。
   */
  async function pullManifest(domainId: string): Promise<ManifestPullResult> {
    const id = String(domainId || "");
    const manifest = registry.manifestOf(id);
    if (!manifest) return { ok: false, domainId: id, error: "该域没有登记规则清单" };
    const inflight = pulling.get(id);
    if (inflight) return inflight;

    const task = (async (): Promise<ManifestPullResult> => {
      registry.markPullStart(id);
      try {
        const response = await Promise.race([
          Promise.resolve(invoke(manifest.action, {}, "plugin")),
          new Promise((_resolve, reject) => {
            const timer = setTimeout(() => reject(new Error("清单 action 超时（" + PULL_TIMEOUT_MS + "ms）")), PULL_TIMEOUT_MS);
            timer.unref?.();
          }),
        ]);
        // 宿主 invoke 包了一层 { ok, result }，清单 action 的返回值在 result 上。
        const payload = response && (response as any).result !== undefined ? (response as any).result : response;
        const decls = normalizeManifest(payload, id, manifest.subscriptionAction, actionOwnerOf);
        const out: BuiltinRegisterResult = applyManifest({
          db,
          domainId: id,
          domainVersion: manifest.version,
          decls,
          now: now(),
        });
        registry.markPullOk(id, now());
        if (out.registered.length) log("内置自动化规则已注册", id, out.registered.join(","));
        if (out.paused.length) log("内置自动化规则清单里已消失，已停用", id, out.paused.join(","));
        return { ok: true, domainId: id, registered: out.registered, paused: out.paused };
      } catch (error) {
        const message = error && (error as Error).message ? (error as Error).message : String(error);
        registry.markPullFailed(id, message, now());
        log("内置自动化规则清单拉取失败（保留上一版）", id, message);
        return { ok: false, domainId: id, error: message };
      } finally {
        pulling.delete(id);
      }
    })();

    pulling.set(id, task);
    return task;
  }

  async function pullAll(): Promise<void> {
    const domains = registry.manifestDomains();
    await Promise.all(domains.map((domainId: string) => pullManifest(domainId)));
  }

  function registerManifest(input: ManifestPointer): void {
    const domainId = String(input.domainId || "");
    if (!domainId) return;
    registry.setManifestPointer({
      domainId,
      manifestAction: String(input.manifestAction || ""),
      version: String(input.domainVersion || ""),
      subscriptionAction: input.subscriptionAction,
    });
    log("已登记内置自动化规则清单", domainId, input.manifestAction);
    schedulePull(domainId);
  }

  function unregisterManifest(domainId: string): void {
    const timer = pullTimers.get(domainId);
    if (timer) {
      clearTimeout(timer);
      pullTimers.delete(domainId);
    }
    pulling.delete(domainId);
    unregisterBuiltinRules(db, domainId);
  }

  function manifestState(domainId: string): ManifestState {
    const manifest = registry.manifestOf(domainId);
    const pull = registry.pullStateOf(domainId);
    return {
      action: manifest ? manifest.action : "",
      state: pull.state,
      version: manifest ? manifest.version : "",
      pulledAt: pull.pulledAt,
      lastError: pull.lastError,
      rules: registry.declaredKeys(domainId).length,
    };
  }

  function manifestList(): Array<{ domainId: string } & ManifestState> {
    return registry.manifestDomains().map((domainId: string) => ({ domainId, ...manifestState(domainId) }));
  }

  return { registerManifest, pullManifest, pullAll, unregisterManifest, manifestState, manifestList };
}
