/**
 * 宿主「系统就绪」判定。
 *
 * 业务插件在 `apply` 之后才逐个 `registerDomain`，有的 `setup` 还是异步的，
 * 宿主没有一条「全都装好了」的回调可用。这里用两条可解释的信号兜住：
 *
 *  1. 注册静默窗口：每次有域注册 / 异步 setup 落定，就把计时器往后推；
 *     窗口内没有新动静，才认为「这一批装完了」。这样连续注册的插件不会
 *     被拆成两批，晚到的域也能等上。
 *  2. 就绪兜底窗口：从宿主启动算起的硬上限。某个域的 setup 永远不结束时，
 *     到点也照发——「就绪」是系统的状态，不能被一个坏插件无限期拖住。
 *
 * 本模块不碰数据库也不认事件类型，只负责「什么时候算就绪」；发什么、怎么发
 * 由调用方注入，因此可以用假定时器把时序完整测出来（见 scripts/test/queue/test-event-queue.mjs）。
 */

export interface HostReadyOptions {
  /** 读当前已注册的业务域 id（触发时才读，保证载荷是发出那一刻的真实集合）。 */
  domainIds: () => string[];
  /** 宿主版本，写进载荷。 */
  version: string;
  /** 真正发事件。只调用一次。 */
  /** partial=true 表示兜底窗口到点时仍有域在异步 setup，域清单可能不全（订阅方需自行对账）。 */
  publish: (payload: { domains: string[]; version: string; at: number; partial: boolean }) => void;
  /** 注册静默窗口，默认 1500ms。 */
  quietMs?: number;
  /** 启动后的硬上限，默认 8000ms；到点即使还有 setup 没落定也发。 */
  fallbackMs?: number;
  now?: () => number;
  /** 定时器可注入，便于单测用假时钟推进。 */
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
  log?: (...args: unknown[]) => void;
}

export interface HostReadyTimer {
  /** 有域注册（或卸载）时调用，重置静默窗口。 */
  touch(): void;
  /** 异步 setup 开始：静默窗口要等它落定，但不影响兜底窗口。 */
  setupStarted(): void;
  /** 异步 setup 落定（成功或失败）：解除等待并重置静默窗口。 */
  setupSettled(): void;
  /** 停止计时，重启时复用即可重新等一轮。 */
  stop(): void;
  /** 是否已经发过。 */
  fired(): boolean;
}

const DEFAULT_QUIET_MS = 1500;
const DEFAULT_FALLBACK_MS = 8000;

function nonNegative(value: unknown, fallback: number): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function createHostReady(options: HostReadyOptions): HostReadyTimer {
  const quietMs = nonNegative(options.quietMs, DEFAULT_QUIET_MS);
  const fallbackMs = nonNegative(options.fallbackMs, DEFAULT_FALLBACK_MS);
  const now = options.now ?? (() => Date.now());
  const setTimer =
    options.setTimer ??
    ((fn: () => void, ms: number) => {
      const handle = setTimeout(fn, ms);
      // 宿主退出时不该被这个计时器吊住。
      (handle as unknown as { unref?: () => void }).unref?.();
      return handle;
    });
  const clearTimer = options.clearTimer ?? ((handle: unknown) => clearTimeout(handle as any));

  let quietTimer: unknown = null;
  let fallbackTimer: unknown = null;
  let pendingSetups = 0;
  let done = false;
  let stopped = false;

  const clearQuiet = () => {
    if (quietTimer !== null) {
      clearTimer(quietTimer);
      quietTimer = null;
    }
  };

  const fire = () => {
    if (done || stopped) return;
    done = true;
    clearQuiet();
    if (fallbackTimer !== null) {
      clearTimer(fallbackTimer);
      fallbackTimer = null;
    }
    const domains = options.domainIds().slice().sort();
    // 兜底窗口可能在任何域注册之前就到点（线上见过 domains: [] 的空快照）。空快照不是
    // 「没有插件」，是「还没注册」，发出去只会让订阅方误判——直接不发，等域注册后重排。
    if (!domains.length) {
      done = false;
      options.log?.("宿主就绪事件跳过：此时还没有任何业务域注册，等域注册后再发");
      armQuiet();
      return;
    }
    const payload = { domains, version: options.version, at: now(), partial: pendingSetups > 0 };
    try {
      options.publish(payload);
    } catch (e) {
      // 发不出去也不能让宿主启动失败：记录后由调用方的运行态排查。
      options.log?.("宿主就绪事件发布失败", e);
    }
  };

  const armQuiet = () => {
    if (done || stopped) return;
    clearQuiet();
    quietTimer = setTimer(() => {
      quietTimer = null;
      if (pendingSetups > 0) {
        // setup 还没落定：继续等，硬上限由 fallback 计时器兜底。
        armQuiet();
        return;
      }
      fire();
    }, quietMs);
  };

  fallbackTimer = setTimer(() => {
    fallbackTimer = null;
    fire();
  }, fallbackMs);
  armQuiet();

  return {
    touch() {
      if (done || stopped) return;
      armQuiet();
    },
    setupStarted() {
      if (done || stopped) return;
      pendingSetups += 1;
      armQuiet();
    },
    setupSettled() {
      if (done || stopped) return;
      pendingSetups = Math.max(0, pendingSetups - 1);
      armQuiet();
    },
    stop() {
      stopped = true;
      clearQuiet();
      if (fallbackTimer !== null) {
        clearTimer(fallbackTimer);
        fallbackTimer = null;
      }
    },
    fired() {
      return done;
    },
  };
}
