import type { SyncDelta } from "./sync-delta.js";

/**
 * 行级表里没能落地的一行。
 *
 * 行级表按行容错：一行脏数据不该拦住其它行、其它表，但「拦不住」不等于「不用报」。
 * 这些明细会汇总进 SyncReport / SyncProgress / sync_state，界面据此提示「部分行失败」，
 * 不再出现「同步成功、数据没到」的假象。
 */
export interface SyncRowFailure {
  table: string;
  row_id: string;
  /** 失败发生在哪个方向：pull = 云端行落本机，push = 本机行推云端后被判无效。 */
  phase: "pull" | "push";
  error: string;
}

/** 一轮同步的可见结果。 */
export interface SyncReport {
  ok: boolean;
  pushed: number;
  pulled: number;
  /** 本轮本机推上去的增删改合计（按表求和）。 */
  local: SyncDelta;
  /** 本轮从云端拉下来并落地的增删改合计（按表求和）。 */
  remote: SyncDelta;
  tables: string[];
  failed_tables: string[];
  /**
   * 行级表本轮没落地的行明细（空数组表示没有部分失败）。
   * 与 failed_tables 的区别：这里是「表同步成功、个别行没进」，属于可继续的告警而非整轮失败。
   */
  row_failures: SyncRowFailure[];
  error?: string;
  repaired: number;
  started_at: number;
  finished_at: number;
}

/** 单表进度：界面据此显示「哪些表好了、哪张在跑、哪张失败」。 */
export interface SyncTableProgress {
  name: string;
  /** 策略 id：由表声明解析（缺省 row），自定义策略也原样出现在这里。 */
  strategy: string;
  /** 策略粗分类：界面按它决定「整体」口径的文案，不认识的策略 id 按行级展示。 */
  kind: "rows" | "whole";
  /** 策略显示名（行级/整体），界面直接展示，不再按 mode 分支硬编码。 */
  label: string;
  ok: boolean;
  pushed?: number;
  pulled?: number;
  /** 本机这一侧本轮相对云端的增/改/删；失败时缺省，界面显示「—」。 */
  local?: SyncDelta;
  /** 云端这一侧本轮落到本机的增/改/删；失败时缺省。 */
  remote?: SyncDelta;
  ms: number;
  error?: string;
  /** 本表的行级失败条数（仅行级表可能非 0）；明细见 SyncProgress.row_failures。 */
  failed_rows?: number;
}

/** 一轮同步的进度快照；顶栏与账号页只读这一份，不再各自猜。 */
export interface SyncProgress {
  phase: string;
  running: boolean;
  total: number;
  index: number;
  current: string | null;
  tables: SyncTableProgress[];
  pushed: number;
  pulled: number;
  /** 本轮各表增删改的合计，页面顶部据此显示汇总一行。 */
  local: SyncDelta;
  remote: SyncDelta;
  failed: string[];
  /** 本轮行级失败的明细（含失败的表的行 id 与原因），顶栏提示与同步面板都用它。 */
  row_failures: SyncRowFailure[];
  ok?: boolean;
  finished_at?: number;
}
