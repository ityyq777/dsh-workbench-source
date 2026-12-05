import type { SyncDelta } from "./sync-delta.js";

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
  error?: string;
  repaired: number;
  started_at: number;
  finished_at: number;
}

/** 单表进度：界面据此显示「哪些表好了、哪张在跑、哪张失败」。 */
export interface SyncTableProgress {
  name: string;
  mode: string;
  ok: boolean;
  pushed?: number;
  pulled?: number;
  /** 本机这一侧本轮相对云端的增/改/删；失败时缺省，界面显示「—」。 */
  local?: SyncDelta;
  /** 云端这一侧本轮落到本机的增/改/删；失败时缺省。 */
  remote?: SyncDelta;
  ms: number;
  error?: string;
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
  ok?: boolean;
  finished_at?: number;
}
