import type { DatabaseSync } from "node:sqlite";
import type { DomainSyncTable, SyncRow } from "@wb/sdk";
import type { SyncDelta } from "./sync-delta.js";
import type { SyncRowFailure } from "./sync-progress.js";

/** 宿主侧同步域的最小视图（不 import 任何业务插件）。 */
export interface SyncDomain {
  id: string;
  /** 表声明原样透传：字符串或对象都可能有，性质由 infra/table-persistence 归一。 */
  tables?: unknown[];
  sync?: { tables: DomainSyncTable[] };
}

/** 策略粗分类：进度与界面只认这两类，新增策略 id 不用改界面分支。 */
export type SyncStrategyKind = "rows" | "whole";

/** 单表同步结果，由策略返回、引擎汇总。 */
export interface TableOutcome {
  pushed: number;
  pulled: number;
  repaired: number;
  local: SyncDelta;
  remote: SyncDelta;
  /** 本表没落地的行明细；整体策略恒为空（任何一行出错都直接抛，整表判失败）。 */
  failed: SyncRowFailure[];
}

/** 绑定的表 + 解析好的策略对象：表清单里的每一项都由它驱动。 */
export interface SyncTableBinding {
  domainId: string;
  table: DomainSyncTable;
  strategy: SyncStrategy;
}

/** 策略执行时能用的宿主能力：只有这些，策略不碰引擎私有状态。 */
export interface SyncStrategyContext {
  table: string;
  binding: SyncTableBinding;
  db: DatabaseSync;
  transport: SyncTransport;
  /** 同步会话 id：策略内按需取值（open 之前为空串）。 */
  sessionId(): string;
  /** 单调时钟：推送缺时间戳时用它兜底，避免同毫秒内反复取到同一个值。 */
  clock: { now(): number };
  tableExists(name: string): boolean;
  readRows(name: string): SyncRow[];
  replaceRows(name: string, rows: SyncRow[]): void;
  fetchRows(name: string, ids: string[]): Promise<SyncRow[]>;
  remoteSummary(name: string): Promise<Map<string, SyncSummaryRow>>;
  localRow(name: string, id: string): SyncRow | null;
}

/** 一种同步策略；新增策略只注册到宿主，不改引擎的 run()。 */
export interface SyncStrategy {
  /** 策略 id：表声明里写这个值；内置 "row" / "whole"。 */
  id: string;
  /** 界面文案：行级 / 整体… */
  label: string;
  kind: SyncStrategyKind;
  /** 声明校验：例如整体策略必须有 reconcile，缺了在建立清单时就报错。 */
  requires?(binding: SyncTableBinding): void;
  run(ctx: SyncStrategyContext): Promise<TableOutcome>;
}

/** 云端行摘要：只够判断「谁更新」，不含业务字段。 */
export interface SyncSummaryRow {
  id: string;
  deleted: boolean;
  updated_at: number;
}

export interface SyncOpenResult {
  session_id: string;
  server_time: number;
  expires_at: number;
}

export interface SyncSummaryResponse {
  ok: true;
  table: string;
  rows: SyncSummaryRow[];
  /** 下一页的 row_id 游标；只在 has_more 为真时有值。 */
  next: string | null;
  has_more: boolean;
  count: number;
  server_time: number;
}

export interface SyncRowsResponse {
  ok: true;
  table: string;
  rows: SyncRow[];
  server_time: number;
}

export interface SyncPushChange {
  table_name: string;
  row_id: string;
  op: "upsert" | "delete";
  payload: Record<string, unknown>;
  updated_at: number;
}

export interface SyncPushResponse {
  ok: true;
  accepted: number;
  results: {
    table_name: string;
    row_id: string;
    status: "accepted" | "stale" | "equal" | "invalid";
    error?: string;
    current?: Record<string, unknown>;
  }[];
  server_time: number;
}

export interface SyncFullResponse {
  ok: true;
  table: string;
  count: number;
  server_time: number;
}

/** 宿主注入的协议客户端；index.ts 用 cloudFetch 实现。 */
export interface SyncTransport {
  open(protocol: number, deviceId: string): Promise<SyncOpenResult>;
  summary(body: Record<string, unknown>): Promise<SyncSummaryResponse>;
  rows(body: Record<string, unknown>): Promise<SyncRowsResponse>;
  push(body: Record<string, unknown>): Promise<SyncPushResponse>;
  full(body: Record<string, unknown>): Promise<SyncFullResponse>;
  close(body: Record<string, unknown>): Promise<{ ok: true }>;
}
