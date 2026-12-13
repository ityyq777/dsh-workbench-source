/**
 * 同步调度器：把「启动补同步 + 循环开关 + 间隔分钟数」收成一份可观察的状态。
 *
 * 设计约束（对应配置项 cloud.syncOnStartup / cloud.syncLoopEnabled / cloud.syncIntervalMinutes）：
 * - 全模块只保留一个定时器句柄，改配置先清后按新间隔重建，保存即生效、不需要重启宿主。
 * - 自动触发统一走调用方注入的 run()（宿主里就是 runSync），并发去重仍由 runSync 的 syncBusy 负责；
 *   调度器自己只拦「上一轮还没跑完又到点」的情况，并把跳过原因记进状态。
 * - 时钟与定时器可注入，单测用假时钟推进，不依赖真实等待。
 */

/** 循环间隔的下限（分钟）。1 分钟是当前 30 秒节奏的可接受替代。 */
export const MIN_INTERVAL_MINUTES = 1;
/** 循环间隔的上限（分钟）。一天之内足够覆盖低频场景，避免误填巨大值长期不再同步。 */
export const MAX_INTERVAL_MINUTES = 720;
/** 读取到非法间隔时回落的默认值。 */
export const DEFAULT_INTERVAL_MINUTES = 1;

/** 触发来源：启动补同步、间隔到点、登录首轮、手动、切换云端后首轮。 */
export type SyncTrigger = "startup" | "interval" | "login" | "manual" | "cloud-switch";

/** 从本机配置方案读到的调度配置。 */
export interface SyncScheduleConfig {
  onStartup: boolean;
  loopEnabled: boolean;
  intervalMinutes: number;
}

/** /sync/status.schedule 的返回体，页面据此显示「下次同步 / 已暂停 / 跳过原因」。 */
export interface SyncScheduleStatus {
  /** 循环同步是否真的在跑：开关打开且当前有可用凭据。 */
  enabled: boolean;
  interval_minutes: number;
  /** 下一次自动同步的时间戳（毫秒）；关闭循环时为 null。 */
  next_run_at: number | null;
  last_trigger: SyncTrigger | null;
  last_trigger_at: number | null;
  /** 最近一次触发是否正常完成；被并发去重跳过时为 false。 */
  last_trigger_ok: boolean | null;
  /** 最近一次跳过的原因码，成功后自动清空。 */
  skipped_reason: string | null;
  startup_done: boolean;
}

export interface SyncRunResult {
  ok?: boolean;
  skipped?: boolean;
  error?: string;
}

export interface SyncSchedulerDeps {
  readConfig: () => SyncScheduleConfig;
  /** 当前是否具备同步条件：已保存云端连接且有凭据。 */
  canSync: () => boolean;
  run: (reason: SyncTrigger) => Promise<SyncRunResult | void>;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
  /**
   * 循环同步由宿主自动化规则驱动时置 true：本模块只算 next_run_at 给界面看，
   * 不再自己起定时器（规则的触发器就是那条 setInterval 的替代品）。
   */
  ruleDriven?: boolean;
  /** 状态变化通知：宿主用来推 sync-status 事件，页面不必轮询。 */
  onChange?: (status: SyncScheduleStatus) => void;
  log?: (message: string, detail?: unknown) => void;
}

export interface SyncScheduler {
  start(): void;
  stop(): void;
  /** 配置保存、登录/登出、云端类型切换后调用：按新配置重建定时器。 */
  reconfigure(): void;
  /** 收到宿主「系统就绪」广播：按需补一轮，整机只做一次。 */
  onHostReady(): void;
  /** 规则入口：自动化服务按间隔调一次，等价于原来定时器到点。 */
  runInterval(): Promise<void>;
  status(): SyncScheduleStatus;
}

/** 把任意输入收成 1–720 的整数；非法值回落到默认间隔而不是报错，避免配置脏值导致永不同步。 */
export function normalizeIntervalMinutes(raw: unknown): number {
  const value = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(value)) return DEFAULT_INTERVAL_MINUTES;
  const minutes = Math.floor(value);
  if (minutes < MIN_INTERVAL_MINUTES || minutes > MAX_INTERVAL_MINUTES) return DEFAULT_INTERVAL_MINUTES;
  return minutes;
}

export function createSyncScheduler(deps: SyncSchedulerDeps): SyncScheduler {
  const now = deps.now ?? (() => Date.now());
  const setTimer = deps.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearTimer = deps.clearTimer ?? ((handle: unknown) => clearTimeout(handle as ReturnType<typeof setTimeout>));
  const ruleDriven = deps.ruleDriven === true;

  let timer: unknown = null;
  let running = false;
  let stopped = false;
  let startupDone = false;
  /** 已排定定时器所用的配置键，用来判断「配置没变就不打断当前倒计时」。 */
  let armKey = "";

  const status: SyncScheduleStatus = {
    enabled: false,
    interval_minutes: DEFAULT_INTERVAL_MINUTES,
    next_run_at: null,
    last_trigger: null,
    last_trigger_at: null,
    last_trigger_ok: null,
    skipped_reason: null,
    startup_done: false,
  };

  function snapshot(): SyncScheduleStatus {
    return { ...status };
  }

  function emitChange(): void {
    try {
      deps.onChange?.(snapshot());
    } catch (error) {
      deps.log?.("同步调度状态通知失败", error);
    }
  }

  function config(): SyncScheduleConfig {
    const raw = deps.readConfig();
    return {
      onStartup: raw?.onStartup !== false,
      loopEnabled: raw?.loopEnabled !== false,
      intervalMinutes: normalizeIntervalMinutes(raw?.intervalMinutes),
    };
  }

  function disarm(): void {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
    status.next_run_at = null;
    armKey = "";
  }

  function arm(minutes: number): void {
    disarm();
    const delay = minutes * 60_000;
    if (ruleDriven) {
      // 规则驱动：只记「下一次预计在什么时候」，真正的到点由自动化引擎负责。
      armKey = String(minutes);
      status.next_run_at = now() + delay;
      return;
    }
    armKey = String(minutes);
    status.next_run_at = now() + delay;
    timer = setTimer(() => {
      timer = null;
      void fire("interval");
    }, delay);
  }

  function reconfigure(): void {
    if (stopped) return;
    const cfg = config();
    status.interval_minutes = cfg.intervalMinutes;
    status.startup_done = startupDone;
    if (!cfg.loopEnabled) {
      disarm();
      status.enabled = false;
      status.skipped_reason = "loop_disabled";
      emitChange();
      return;
    }
    if (!deps.canSync()) {
      disarm();
      status.enabled = false;
      status.skipped_reason = "not_logged_in";
      emitChange();
      return;
    }
    status.enabled = true;
    if (status.skipped_reason === "loop_disabled" || status.skipped_reason === "not_logged_in" || status.skipped_reason === "startup_no_creds") {
      status.skipped_reason = null;
    }
    // 配置没变且定时器还在，就别打断倒计时；其余情况（改间隔、刚跑完、刚登录）都重排。
    if (timer !== null && armKey === String(cfg.intervalMinutes)) {
      emitChange();
      return;
    }
    arm(cfg.intervalMinutes);
    emitChange();
  }

  async function fire(reason: SyncTrigger): Promise<void> {
    if (stopped) return;
    if (running) {
      status.skipped_reason = "sync_busy";
      emitChange();
      return;
    }
    const cfg = config();
    if (reason === "interval" && !cfg.loopEnabled) {
      disarm();
      status.enabled = false;
      status.skipped_reason = "loop_disabled";
      emitChange();
      return;
    }
    if (!deps.canSync()) {
      disarm();
      status.enabled = false;
      status.skipped_reason = reason === "startup" ? "startup_no_creds" : "not_logged_in";
      emitChange();
      return;
    }
    running = true;
    status.last_trigger = reason;
    status.last_trigger_at = now();
    status.skipped_reason = null;
    emitChange();
    try {
      const result = await deps.run(reason);
      const skipped = Boolean(result && (result as SyncRunResult).skipped);
      status.last_trigger_ok = !skipped;
      if (skipped) status.skipped_reason = "sync_busy";
    } catch (error) {
      status.last_trigger_ok = false;
      deps.log?.("自动同步失败（" + reason + "）", error);
    } finally {
      running = false;
      // 跑完再按最新配置排下一轮：改过间隔后不会残留旧节奏。
      reconfigure();
    }
  }

  return {
    start() {
      stopped = false;
      reconfigure();
    },
    stop() {
      stopped = true;
      disarm();
      status.enabled = false;
      status.next_run_at = null;
      emitChange();
    },
    reconfigure,
    runInterval: () => fire("interval"),
    onHostReady() {
      if (stopped || startupDone) return;
      startupDone = true;
      status.startup_done = true;
      const cfg = config();
      if (!cfg.onStartup) {
        status.skipped_reason = "startup_disabled";
        emitChange();
        return;
      }
      if (!deps.canSync()) {
        status.skipped_reason = "startup_no_creds";
        emitChange();
        return;
      }
      void fire("startup");
    },
    status: snapshot,
  };
}
