// @ts-nocheck
/** 资源库的 SQLite 小工具：时钟、id、事务、分页与存在性判断。 */
import { randomBytes } from "node:crypto";
import { createClock } from "@wb/core";
import { ensureResourceSchema } from "./schema.js";

/**
 * 资源域是**同步域**（`packages/shell/src/index.ts` 的 `extraSyncDomains`，`resource_link` 等表
 * 按 updated_at 做行级 LWW），时钟必须是宿主那一份 `SyncClock`：注入后原样采用，注入前用本地
 * 墙钟兜底，两条路径都严格单调。
 *
 * 这里曾经手写 `Math.max(base, real) + clockTick` 再 `Math.floor`，0.001 的刻度正好被抹平，
 * 连续写入拿到同一个 updated_at——合并时本机改动静默输给远端。时钟统一从 `@wb/core` 取。
 */
const clock = createClock();

/** 绑定宿主时钟（资源域启动时由 resources/service.ts 传入）；传空回到本地墙钟。 */
export function bindClock(nowFn: any): void {
  clock.bind(nowFn);
}

export function now(): number {
  return clock.now();
}

export function newId(): string {
  const ts = Date.now().toString(16).padStart(12, "0");
  return ts + "-" + randomBytes(10).toString("hex");
}

export function tx(db: any, fn: () => any): any {
  db.exec("BEGIN IMMEDIATE");
  try {
    const out = fn();
    db.exec("COMMIT");
    return out;
  } catch (e) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* 回滚失败交给上层诊断 */
    }
    throw e;
  }
}

export function tableExists(db: any, name: string): boolean {
  const row = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name=?").get(name);
  return !!row;
}

export function pageInfo(total: number, page: unknown, size: unknown) {
  const pages = Math.ceil(total / Number(size)) || 0;
  const current = Math.min(Math.max(1, Math.floor(Number(page) || 1)), Math.max(1, pages));
  return {
    total,
    current,
    size: Number(size),
    pages,
    pageable: { pageNumber: current, pageSize: Number(size), offset: (current - 1) * Number(size) },
  };
}

export function sizeOf(value: unknown, fallback = 20, max = 200): number {
  const n = Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.min(max, Math.floor(n)) : fallback;
}

export function ensureSchema(db: any): void {
  ensureResourceSchema(db);
}
