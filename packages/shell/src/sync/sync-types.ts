import type { DomainSyncTable, SyncRow } from "@wb/sdk";

/** 宿主侧同步域的最小视图（不 import 任何业务插件）。 */
export interface SyncDomain {
  id: string;
  /** 表声明原样透传：字符串或对象都可能有，性质由 infra/table-persistence 归一。 */
  tables?: unknown[];
  sync?: { tables: DomainSyncTable[] };
}

export interface SyncTableBinding {
  domainId: string;
  table: DomainSyncTable;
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
