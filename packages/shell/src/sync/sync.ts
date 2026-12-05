import { applyIncoming } from "./sync-incoming.js";
import { declaredPersistence, persistentTableNames } from "../infra/table-persistence.js";
import type { SyncDomain, SyncTableBinding, SyncTransport, SyncSummaryRow } from "./sync-types.js";
export * from "./sync-types.js";
export { listConflicts, pruneConflicts, resolveConflict } from "./sync-conflicts.js";
import type { DatabaseSync } from "node:sqlite";
import type { SyncRow } from "@wb/sdk";
import { getSyncStateText, monoNow, pruneStaleConflicts, recordDeadLetter, setSyncStateText, tableExists, writeConflict } from "@wb/core";
import { addDelta, diffRows, emptyDelta, type SyncDelta } from "./sync-delta.js";
import type { SyncProgress, SyncReport, SyncRowFailure } from "./sync-progress.js";
export type { SyncDelta } from "./sync-delta.js";
export type { SyncProgress, SyncReport, SyncRowFailure, SyncTableProgress } from "./sync-progress.js";

export class SyncHttpError extends Error {
  status: number;
  code: string;
  body: Record<string, unknown>;

  constructor(status: number, code: string, message: string, body: Record<string, unknown> = {}) {
    super(message);
    this.name = "SyncHttpError";
    this.status = status;
    this.code = code;
    this.body = body;
  }
}

/** 服务端时钟校准 + 本地单调递增时钟。 */
export class SyncClock {
  private offset = 0;
  private last = 0;

  calibrate(serverTime: number, t1: number, t2: number): void {
    this.offset = Math.round(serverTime - (t1 + t2) / 2);
  }

  now(): number {
    const wall = Date.now() + this.offset;
    this.last = Math.max(wall, this.last + 1);
    return this.last;
  }

  getOffset(): number {
    return this.offset;
  }
}

/** 协议版本：v3 只比对「当前状态」，没有变更日志、没有表版本、没有游标。 */
const PROTOCOL = 3;
/** 一次推送最多带多少条变更（云端上限 500，取 200 是为了失败时少重传）。 */
const PUSH_BATCH = 200;
/** 一次按 id 取行最多带多少个 id（云端上限 500）。 */
const ROW_IDS_BATCH = 500;
/** 摘要分页大小（云端上限 5000，取 2000 让内存与请求体都温和）。 */
const SUMMARY_LIMIT = 2000;
/** 行级失败明细的留档上限：够排障，又不至于把 sync_state 撑成日志表。 */
const MAX_ROW_FAILURES = 50;
/** /sync/status 每次最多带多少条行级失败明细（顶栏高频轮询，只给最近几条）。 */
const STATUS_ROW_FAILURES = 20;

interface TableOutcome {
  pushed: number;
  pulled: number;
  repaired: number;
  local: SyncDelta;
  remote: SyncDelta;
  /** 本表没落地的行明细；树表恒为空（树表任何一行出错都直接抛，整表判失败）。 */
  failed: SyncRowFailure[];
}

/**
 * 宿主 v3 同步引擎：每张表把「本机当前行」与「云端当前摘要」按 updated_at 对一遍，
 * 谁新谁赢，双向补齐差异。没有变更日志、没有表版本、没有游标，因此云端被清空、
 * 换实例、单行脏数据都不会留下「以为同步过了」的静默缺口。
 * 业务差异（树表合并、唯一键收敛）仍在 DomainSyncTable.reconcile / normalizeIncoming 里。
 */
export class SyncEngine {
  private db: DatabaseSync;
  private domains: SyncDomain[];
  private transport: SyncTransport;
  private clock: SyncClock;
  private userId: string;
  private deviceId: string;
  private epoch: string;
  private onEvent?: (event: string, data: unknown) => void;
  private running = false;
  private sessionId = "";
  /** 最近一轮同步的进度快照，供 /sync/status 与界面读取。 */
  progress: SyncProgress | null = null;

  constructor(opts: {
    db: DatabaseSync;
    domains: SyncDomain[];
    transport: SyncTransport;
    clock: SyncClock;
    userId: string;
    deviceId: string;
    epoch: string;
    onEvent?: (event: string, data: unknown) => void;
  }) {
    this.db = opts.db;
    this.domains = opts.domains;
    this.transport = opts.transport;
    this.clock = opts.clock;
    this.userId = opts.userId;
    this.deviceId = opts.deviceId;
    this.epoch = opts.epoch;
    this.onEvent = opts.onEvent;
  }

  isRunning(): boolean {
    return this.running;
  }

  private emit(event: string, data: unknown): void {
    try {
      this.onEvent?.(event, data);
    } catch {
      /* ignore */
    }
  }

  /**
   * 同步清单 = 声明为 persistent 的表。临时表与「未声明」表一律不进清单，
   * 这是唯一的闸门：即使域的 sync.tables 里写了它，也在这里被挡掉。
   */
  private bindings(): Map<string, SyncTableBinding> {
    const out = new Map<string, SyncTableBinding>();
    for (const domain of this.domains) {
      const persistent = persistentTableNames(domain.tables);
      const declared = domain.sync?.tables;
      if (declared && declared.length) {
        for (const table of declared) {
          if (out.has(table.name) || !persistent.has(table.name)) continue;
          out.set(table.name, { domainId: domain.id, table });
        }
        continue;
      }
      for (const name of persistent) {
        if (out.has(name)) continue;
        out.set(name, { domainId: domain.id, table: { name, mode: "row" } });
      }
    }
    return out;
  }

  /** 声明了但不会参与同步的表（临时/未声明），同步页用它解释「为什么没同步」。 */
  skippedTables(): Array<{ domainId: string; name: string; persistence: string }> {
    const out: Array<{ domainId: string; name: string; persistence: string }> = [];
    for (const domain of this.domains) {
      for (const [name, persistence] of declaredPersistence(domain.tables)) {
        if (persistence === "persistent") continue;
        out.push({ domainId: domain.id, name, persistence });
      }
    }
    return out;
  }

  private tableExists(table: string): boolean {
    return tableExists(this.db, table);
  }

  private readRows(table: string): SyncRow[] {
    if (!this.tableExists(table)) return [];
    return this.db.prepare("SELECT * FROM " + table + " ORDER BY id ASC").all() as unknown as SyncRow[];
  }

  private replaceRows(table: string, rows: SyncRow[]): void {
    if (!this.tableExists(table)) return;
    this.db.exec("BEGIN IMMEDIATE");
    try {
      this.db.prepare("DELETE FROM " + table).run();
      for (const row of rows) {
        const cols = Object.keys(row);
        if (!cols.length) continue;
        const stmt = this.db.prepare(
          "INSERT INTO " + table + " (" + cols.join(",") + ") VALUES(" + cols.map(() => "?").join(",") + ")",
        );
        stmt.run(...cols.map((c) => (row[c] === undefined ? null : (row[c] as never))));
      }
      this.db.exec("COMMIT");
    } catch (e) {
      try {
        this.db.exec("ROLLBACK");
      } catch {
        /* ignore */
      }
      throw e;
    }
  }

  private localRow(table: string, rowId: string): SyncRow | null {
    if (!this.tableExists(table)) return null;
    const row = this.db.prepare("SELECT * FROM " + table + " WHERE id=?").get(rowId) as SyncRow | undefined;
    return row ?? null;
  }

  /**
   * 把一行云端数据落到本机。失败不抛（单行脏数据不能拖垮整张表），但必须把原因带回去：
   * 上层据此记进 row_failures，让「表成功了、这行没进来」也能被界面看见。
   */
  private applyRemoteRow(
    table: string,
    binding: SyncTableBinding,
    row: SyncRow,
    serverTs: number,
  ): { ok: boolean; error?: string } {
    try {
      return { ok: applyIncoming(this.db, binding.table, row, serverTs) };
    } catch (e) {
      // 单行落库失败（缺列、约束冲突一类脏数据）不能拖垮整张表：记死信跳过，
      // 其余行照常同步，坏行留待人工处理。
      const message = String((e && (e as Error).message) || e);
      recordDeadLetter(this.db, table, String(row.id ?? "*"), "pull", JSON.stringify(row), message);
      return { ok: false, error: message };
    }
  }

  /** 拉全某张表的云端摘要（分页游标按 row_id 升序推进，不会漏行也不会重复）。 */
  private async remoteSummary(table: string): Promise<Map<string, SyncSummaryRow>> {
    const out = new Map<string, SyncSummaryRow>();
    let after: string | null = null;
    for (;;) {
      const page = await this.transport.summary({
        session_id: this.sessionId,
        table,
        ...(after ? { after } : {}),
        limit: SUMMARY_LIMIT,
      });
      for (const row of page.rows ?? []) out.set(String(row.id), row);
      if (!page.has_more || !page.next) break;
      after = page.next;
    }
    return out;
  }

  /** 按 id 批量取云端完整行；云端没这两行时直接省略。 */
  private async fetchRows(table: string, ids: string[]): Promise<SyncRow[]> {
    const out: SyncRow[] = [];
    for (let i = 0; i < ids.length; i += ROW_IDS_BATCH) {
      const slice = ids.slice(i, i + ROW_IDS_BATCH);
      if (!slice.length) continue;
      const page = await this.transport.rows({ session_id: this.sessionId, table, ids: slice });
      for (const row of page.rows ?? []) out.push(row as SyncRow);
    }
    return out;
  }

  private report(partial: Partial<SyncReport>): void {
    const now = this.clock.now();
    setSyncStateText(this.db, "last_sync_at", String(now));
    setSyncStateText(this.db, "last_sync_ok", partial.ok ? "1" : "0");
    setSyncStateText(this.db, "last_sync_error", partial.error ?? "");
    setSyncStateText(this.db, "failed_tables", JSON.stringify(partial.failed_tables ?? []));
    // 行级失败单独留档：表算成功，但「这几行没进来」必须能被界面读到，
    // 否则又回到「同步成功、数据没到」。总数另存，避免明细被截断后计数失准。
    const rowFailures = partial.row_failures ?? [];
    setSyncStateText(this.db, "row_failures", JSON.stringify(rowFailures.slice(0, MAX_ROW_FAILURES)));
    setSyncStateText(this.db, "row_failures_total", String(rowFailures.length));
  }

  status(): Record<string, unknown> {
    const failedRaw = getSyncStateText(this.db, "failed_tables");
    let failed: string[] = [];
    try {
      const v = JSON.parse(failedRaw);
      if (Array.isArray(v)) failed = v.map(String);
    } catch {
      /* ignore */
    }
    // 行级失败明细：读不到就当没有（旧库里没有这两个键），读到了就带上最近几条。
    let rowFailures: SyncRowFailure[] = [];
    try {
      const v = JSON.parse(getSyncStateText(this.db, "row_failures") || "[]");
      if (Array.isArray(v)) {
        rowFailures = v
          .filter((it) => it && typeof it === "object")
          .slice(0, STATUS_ROW_FAILURES)
          .map((it) => {
            const raw = it as Record<string, unknown>;
            return {
              table: String(raw.table ?? ""),
              row_id: String(raw.row_id ?? ""),
              phase: raw.phase === "push" ? "push" : "pull",
              error: String(raw.error ?? ""),
            };
          });
      }
    } catch {
      /* ignore */
    }
    const conflicts = this.db
      .prepare("SELECT COUNT(*) AS n FROM conflict_shadow")
      .get() as { n: number };
    const dead = this.db
      .prepare("SELECT COUNT(*) AS n FROM sync_dead_letter")
      .get() as { n: number };
    return {
      running: this.running,
      user_id: getSyncStateText(this.db, "account_user_id"),
      device_id: this.deviceId,
      epoch: this.epoch,
      clock_offset: Number(getSyncStateText(this.db, "clock_offset")) || 0,
      last_sync_at: Number(getSyncStateText(this.db, "last_sync_at")) || 0,
      last_sync_ok: getSyncStateText(this.db, "last_sync_ok") === "1",
      last_sync_error: getSyncStateText(this.db, "last_sync_error"),
      failed_tables: failed,
      // 行级部分失败：ok 仍可能是 true，界面必须看这个字段才知道「有行没进来」。
      row_failures: rowFailures,
      row_failures_total: Number(getSyncStateText(this.db, "row_failures_total")) || 0,
      conflicts: conflicts.n,
      conflicts_refreshed_at: Number(getSyncStateText(this.db, "conflicts_refreshed_at")) || 0,
      conflicts_pruned: Number(getSyncStateText(this.db, "conflicts_pruned")) || 0,
      dead_letters: dead.n,
      progress: this.progress,
    };
  }

  private ensureAccount(): void {
    const cur = getSyncStateText(this.db, "account_user_id");
    if (!cur) {
      setSyncStateText(this.db, "account_user_id", this.userId);
      return;
    }
    if (cur !== this.userId) {
      throw new Error("本地数据已绑定账号 " + cur + "；切换账号请使用新的 WB_HOME 数据目录");
    }
  }

  async run(): Promise<SyncReport> {
    if (this.running) {
      return {
        ok: false,
        pushed: 0,
        pulled: 0,
        local: emptyDelta(),
        remote: emptyDelta(),
        tables: [],
        failed_tables: [],
        row_failures: [],
        error: "sync already running",
        repaired: 0,
        started_at: this.clock.now(),
        finished_at: this.clock.now(),
      };
    }
    this.running = true;
    const startedAt = this.clock.now();
    // 留档刷新的水位：必须在任何一次 writeConflict 之前取，且用与本机写入同源的 monoNow()。
    // 不能用 clock.now()（带服务端校准偏移），也不能用 Date.now()：monoNow() 为保证单调会在
    // 同一毫秒内逐次 +1，可能略微超前于挂钟，用挂钟做水位会漏掉这些本该被清掉的旧记录。
    const conflictPruneBefore = monoNow();
    // 本轮真正同步成功的表：只清这些表的旧留档，失败的表保留上一条排障线索。
    const okTables: string[] = [];
    // 失败表的原始原因：failed_tables 只留表名供界面按表着色，错误详情单独汇总成 last_sync_error。
    const tableErrors: Array<{ table: string; error: string }> = [];
    const tables = this.bindings();
    const report: SyncReport = {
      ok: true,
      pushed: 0,
      pulled: 0,
      local: emptyDelta(),
      remote: emptyDelta(),
      tables: [...tables.keys()],
      failed_tables: [],
      row_failures: [],
      repaired: 0,
      started_at: startedAt,
      finished_at: startedAt,
    };
    // 进度快照：顶栏与账号页都只读这一份，避免界面各自猜「同步到哪了」。
    const progress: SyncProgress = {
      phase: "open",
      running: true,
      total: tables.size,
      index: 0,
      current: null,
      tables: [],
      pushed: 0,
      pulled: 0,
      local: emptyDelta(),
      remote: emptyDelta(),
      failed: [],
      row_failures: [],
    };
    this.progress = progress;
    const setProgress = (patch: Partial<SyncProgress>): void => {
      Object.assign(progress, patch);
      this.emit("sync-status", { ...progress });
    };
    this.emit("sync-status", { ...progress });
    try {
      this.ensureAccount();
      const t1 = Date.now();
      const opened = await this.transport.open(PROTOCOL, this.deviceId);
      this.clock.calibrate(opened.server_time, t1, Date.now());
      setSyncStateText(this.db, "clock_offset", String(this.clock.getOffset()));
      this.sessionId = opened.session_id;
      const treeTables = [...tables.entries()].filter(([, b]) => b.table.mode === "tree");
      const rowTables = [...tables.entries()].filter(([, b]) => b.table.mode !== "tree");

      // B 类先做整表收敛，再处理 A 类行；避免树节点引用尚未同步的行。
      for (const [name, binding] of treeTables) {
        const t0 = Date.now();
        setProgress({ current: name });
        try {
          const r = await this.syncTreeTable(name, binding);
          report.pushed += r.pushed;
          report.pulled += r.pulled;
          report.repaired += r.repaired;
          progress.index += 1;
          progress.pushed = report.pushed;
          progress.pulled = report.pulled;
          okTables.push(name);
          addDelta(report.local, r.local);
          addDelta(report.remote, r.remote);
          progress.local = { ...report.local };
          progress.remote = { ...report.remote };
          progress.tables.push({ name, mode: "tree", ok: true, pushed: r.pushed, pulled: r.pulled, local: r.local, remote: r.remote, ms: Date.now() - t0 });
          setProgress({});
        } catch (e) {
          const msg = String((e && (e as Error).message) || e);
          report.failed_tables.push(name);
          tableErrors.push({ table: name, error: msg });
          progress.index += 1;
          progress.failed.push(name);
          progress.tables.push({ name, mode: "tree", ok: false, error: msg, ms: Date.now() - t0 });
          recordDeadLetter(this.db, name, "*", "table", null, msg);
          setProgress({});
        }
      }
      for (const [name, binding] of rowTables) {
        const t0 = Date.now();
        setProgress({ current: name });
        try {
          const r = await this.syncRowTable(name, binding);
          report.pushed += r.pushed;
          report.pulled += r.pulled;
          report.repaired += r.repaired;
          // 行级失败不判整表失败（一行脏数据不该拦住其它行），但必须汇总进本轮结果：
          // 否则「表成功」会被界面读成「全部同步好了」，正是这次保险箱事故的骗点。
          if (r.failed.length) report.row_failures.push(...r.failed);
          progress.index += 1;
          progress.pushed = report.pushed;
          progress.pulled = report.pulled;
          progress.row_failures = report.row_failures.slice();
          okTables.push(name);
          addDelta(report.local, r.local);
          addDelta(report.remote, r.remote);
          progress.local = { ...report.local };
          progress.remote = { ...report.remote };
          progress.tables.push({ name, mode: "row", ok: true, pushed: r.pushed, pulled: r.pulled, local: r.local, remote: r.remote, failed_rows: r.failed.length, ms: Date.now() - t0 });
          setProgress({});
        } catch (e) {
          const msg = String((e && (e as Error).message) || e);
          report.failed_tables.push(name);
          tableErrors.push({ table: name, error: msg });
          progress.index += 1;
          progress.failed.push(name);
          progress.tables.push({ name, mode: "row", ok: false, error: msg, ms: Date.now() - t0 });
          recordDeadLetter(this.db, name, "*", "table", null, msg);
          setProgress({});
        }
      }
      // 留档跟着同步轮次走：本轮没再判过的旧记录清掉，面板只反映最近一次同步的结论。
      // 只在本轮确有成功的表时执行；一张表都没同步成功时不清理，避免把排障线索一并抹掉。
      if (okTables.length > 0) {
        const pruned = pruneStaleConflicts(this.db, okTables, conflictPruneBefore);
        setSyncStateText(this.db, "conflicts_refreshed_at", String(Date.now()));
        setSyncStateText(this.db, "conflicts_pruned", String(pruned));
      }
      report.ok = report.failed_tables.length === 0;
      if (!report.ok) {
        // 表名 + 原因一起说：只报「部分表同步失败：a, b」等于把排障起点藏起来。
        const detail = tableErrors.map((it) => it.table + "（" + it.error + "）").join("；");
        report.error = "部分表同步失败：" + (detail || report.failed_tables.join(", "));
      }
    } catch (e) {
      report.ok = false;
      report.error = String((e && (e as Error).message) || e);
    } finally {
      report.finished_at = this.clock.now();
      this.report(report);
      this.progress = {
        phase: "done",
        running: false,
        ok: report.ok,
        total: progress.total,
        index: progress.index,
        current: null,
        pushed: report.pushed,
        pulled: report.pulled,
        local: { ...report.local },
        remote: { ...report.remote },
        failed: progress.failed.slice(),
        row_failures: report.row_failures.slice(),
        tables: progress.tables.slice(),
        finished_at: report.finished_at,
      };
      this.emit("sync-status", {
        ...this.progress,
        failed_tables: report.failed_tables,
        error: report.error ?? "",
      });
      this.emit("sync-done", {
        ok: report.ok,
        pushed: report.pushed,
        pulled: report.pulled,
        local: { ...report.local },
        remote: { ...report.remote },
        failed_tables: report.failed_tables,
        row_failures: report.row_failures.slice(),
        error: report.error ?? "",
      });
      this.running = false;
      try {
        await this.transport.close({ session_id: this.sessionId, success: report.ok });
      } catch {
        /* close 幂等；网络失败不影响本轮结果 */
      }
      this.sessionId = "";
    }
    return report;
  }

  /**
   * A 类行级表：云端摘要（id/deleted/updated_at）与本地整行做双向差集。
   * - 本地有、云端没有 → 推
   * - 本地更新 → 推；云端更新 → 拉
   * - 时间戳相同视为同版本（一次成功同步后两侧必然相等），但 deleted 标记不一致说明
   *   有一侧漏了墓碑，按服务端胜拉回来并记一条冲突，免得本地一直以为这行还活着。
   */
  private async syncRowTable(table: string, binding: SyncTableBinding): Promise<TableOutcome> {
    if (!this.tableExists(table)) throw new Error("表不存在：" + table + "（业务插件未初始化？）");
    const remote = await this.remoteSummary(table);
    const localRows = this.readRows(table);
    const localDelta = emptyDelta();
    const remoteDelta = emptyDelta();
    const localIds = new Set<string>();
    const toPush: SyncRow[] = [];
    const toPull: string[] = [];
    const ties: string[] = [];
    for (const row of localRows) {
      const id = String(row.id);
      localIds.add(id);
      const cur = remote.get(id);
      if (!cur) {
        toPush.push(row);
        continue;
      }
      const localTs = Number(row.updated_at) || 0;
      const localDeleted = row.deleted_at !== null && row.deleted_at !== undefined;
      if (localTs > cur.updated_at) toPush.push(row);
      else if (localTs < cur.updated_at) toPull.push(id);
      else if (localDeleted !== cur.deleted) {
        toPull.push(id);
        ties.push(id);
      }
    }
    for (const id of remote.keys()) {
      if (!localIds.has(id)) toPull.push(id);
    }
    // 推送侧口径（顺序固定）：云端没有该 id → 增（本地已是墓碑也算增，避免「新增后即删」
    // 被算成两端各一次）；云端有且本地是墓碑 → 删；其余 → 改。
    for (const row of toPush) {
      const tombstone = row.deleted_at !== null && row.deleted_at !== undefined;
      if (!remote.has(String(row.id))) localDelta.inserted += 1;
      else if (tombstone) localDelta.deleted += 1;
      else localDelta.updated += 1;
    }

    let pulled = 0;
    let repaired = 0;
    // 行级失败明细：一行没落地也要留证并上报，否则「表成功」就等于「什么都没发生」。
    const failures: SyncRowFailure[] = [];
    if (toPull.length) {
      const rows = await this.fetchRows(table, toPull);
      const wanted = new Map(toPull.map((id) => [id, true]));
      for (const row of rows) {
        const id = String(row.id);
        if (!wanted.has(id)) continue;
        const local = this.localRow(table, id);
        const serverTs = Number(row.updated_at) || 0;
        const applied = this.applyRemoteRow(table, binding, row, serverTs);
        if (applied.ok) {
          pulled += 1;
          // 拉取侧口径：本地原本没有 → 增；远端是墓碑 → 删；其余 → 改。
          const remoteDeleted = row.deleted_at !== null && row.deleted_at !== undefined;
          if (!local) remoteDelta.inserted += 1;
          else if (remoteDeleted) remoteDelta.deleted += 1;
          else remoteDelta.updated += 1;
        } else {
          repaired += 1;
          failures.push({ table, row_id: id, phase: "pull", error: applied.error ?? "落库失败" });
        }
        // 同刻时间戳的冲突在落地之后再记：落地过程自己也会记一条（kind=pull-equal），
        // 由这里覆盖成更明确的语义，并且冲突表按业务实体唯一，最终只留一行。
        if (local && ties.includes(id)) {
          writeConflict(this.db, table, id, "pull", "server", local, row as Record<string, unknown>, serverTs,
            Number(local.updated_at) || 0);
        }
      }
    }

    let pushed = 0;
    for (let i = 0; i < toPush.length; i += PUSH_BATCH) {
      const slice = toPush.slice(i, i + PUSH_BATCH);
      const changes = slice.map((row) => {
        const updatedAt = Number(row.updated_at) || this.clock.now();
        const deleted = row.deleted_at !== null && row.deleted_at !== undefined;
        return {
          table_name: table,
          row_id: String(row.id),
          op: deleted ? ("delete" as const) : ("upsert" as const),
          payload: row as unknown as Record<string, unknown>,
          updated_at: updatedAt,
        };
      });
      const res = await this.transport.push({ session_id: this.sessionId, changes });
      for (const r of res.results ?? []) {
        if (r.status === "stale" && r.current) {
          // 云端比本机新（或同时间戳但内容不同）：云端胜，把它的当前行落回本地并留证。
          const local = this.localRow(table, r.row_id);
          const serverTs = Number((r.current as Record<string, unknown>).updated_at) || 0;
          if (local) {
            writeConflict(this.db, table, r.row_id, "push", "server", local, r.current, serverTs,
              Number(local.updated_at) || 0);
          }
          const landed = this.applyRemoteRow(table, binding, r.current as unknown as SyncRow, serverTs);
          if (landed.ok) {
            pulled += 1;
            const current = r.current as Record<string, unknown>;
            const remoteDeleted = current.deleted_at !== null && current.deleted_at !== undefined;
            if (!local) remoteDelta.inserted += 1;
            else if (remoteDeleted) remoteDelta.deleted += 1;
            else remoteDelta.updated += 1;
          } else {
            repaired += 1;
            failures.push({ table, row_id: r.row_id, phase: "push", error: landed.error ?? "落库失败" });
          }
        } else if (r.status === "invalid") {
          const message = r.error ?? "invalid";
          recordDeadLetter(this.db, table, r.row_id, "upsert", null, message);
          repaired += 1;
          failures.push({ table, row_id: r.row_id, phase: "push", error: message });
        }
      }
      pushed += slice.length;
      if (slice.length < PUSH_BATCH) break;
    }
    return { pushed, pulled, repaired, failed: failures, local: localDelta, remote: remoteDelta };
  }

  /**
   * B 类树形表：拉云端全量 → 交给业务 reconcile 合并（path/sort/depth 由业务重算）
   * → 整表覆盖写回。没有表版本，所以不存在 409 重试链，也不会因为版本号对不上而跳过。
   *
   * 失败口径与行级表相反：树表是整树结构，缺一个节点就会让 path/depth 与父子关系变得
   * 不可解释，所以任何一步出错（reconcile 抛错、本机整表替换失败、云端没有收下全部行）
   * 都直接抛出去，由 run() 记进 failed_tables 并把整轮标为失败，绝不吞成「部分成功」。
   */
  private async syncTreeTable(table: string, binding: SyncTableBinding): Promise<TableOutcome> {
    if (!binding.table.reconcile) throw new Error("树表缺少 reconcile：" + table);
    if (!this.tableExists(table)) throw new Error("表不存在：" + table);
    const summary = await this.remoteSummary(table);
    const remoteRows = await this.fetchRows(table, [...summary.keys()]);
    const localRows = this.readRows(table);
    const result = await binding.table.reconcile(remoteRows, localRows);
    const rows = Array.isArray(result?.rows) ? result.rows : localRows;
    this.replaceRows(table, rows);
    const pushed = await this.transport.full({ session_id: this.sessionId, table, rows });
    // 云端只收下部分行同样是「有一行没同步成功」，按树表口径整表判失败。
    const received = Number(pushed.count ?? rows.length);
    if (received !== rows.length) {
      throw new Error("树表 " + table + " 云端只收下 " + received + "/" + rows.length + " 行，按整表失败处理");
    }
    // 整表上传的是全量行，统计要的是差异：本机侧相对「同步前的云端」、云端侧相对
    // 「同步前的本机」，两边都以合并后的最终行为基准。
    const localDelta = diffRows(remoteRows, rows);
    const remoteDelta = diffRows(localRows, rows);
    return {
      pushed: rows.length,
      pulled: remoteRows.length,
      repaired: 0,
      failed: [],
      local: localDelta,
      remote: remoteDelta,
    };
  }
}
