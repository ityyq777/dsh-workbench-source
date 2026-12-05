import { declaredPersistence, persistentTableNames } from "../infra/table-persistence.js";
import type { SyncDomain, SyncStrategyContext, SyncTableBinding, SyncTransport, SyncSummaryRow } from "./sync-types.js";
export * from "./sync-types.js";
export { listConflicts, pruneConflicts, resolveConflict } from "./sync-conflicts.js";
// 策略注册表随同步引擎一起暴露：宿主/测试注册第三种策略只调 registerSyncStrategy。
export { listSyncStrategies, registerSyncStrategy, resolveSyncStrategy, strategyIdOf, syncModeOf, syncStrategyKindOf } from "./sync-strategies.js";
import type { DatabaseSync } from "node:sqlite";
import type { DomainSyncTable, SyncRow } from "@wb/sdk";
import { getSyncStateText, monoNow, pruneStaleConflicts, recordDeadLetter, setSyncStateText, tableExists } from "@wb/core";
import { addDelta, emptyDelta } from "./sync-delta.js";
import { resolveSyncStrategy, strategyIdOf } from "./sync-strategies.js";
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
/** 一次按 id 取行最多带多少个 id（云端上限 500）。 */
const ROW_IDS_BATCH = 500;
/** 摘要分页大小（云端上限 5000，取 2000 让内存与请求体都温和）。 */
const SUMMARY_LIMIT = 2000;
/** 行级失败明细的留档上限：够排障，又不至于把 sync_state 撑成日志表。 */
const MAX_ROW_FAILURES = 50;
/** /sync/status 每次最多带多少条行级失败明细（顶栏高频轮询，只给最近几条）。 */
const STATUS_ROW_FAILURES = 20;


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
   *
   * 每张表在这里就把策略解析成对象：未注册的策略 id、整体策略缺 reconcile 都在建清单
   * 时直接报错（错误带表名），不会等到跑到那张表才发现，也绝不静默降级成行级。
   * 清单顺序 = 域与表声明的书写顺序，run() 严格按它执行。
   */
  private bindings(): Map<string, SyncTableBinding> {
    const out = new Map<string, SyncTableBinding>();
    const bind = (domainId: string, table: DomainSyncTable): void => {
      if (out.has(table.name)) return;
      const strategy = resolveSyncStrategy(strategyIdOf(table), table.name);
      const binding: SyncTableBinding = { domainId, table, strategy };
      strategy.requires?.(binding);
      out.set(table.name, binding);
    };
    for (const domain of this.domains) {
      const persistent = persistentTableNames(domain.tables);
      const declared = domain.sync?.tables;
      if (declared && declared.length) {
        for (const table of declared) {
          if (!persistent.has(table.name)) continue;
          bind(domain.id, table);
        }
        continue;
      }
      for (const name of persistent) {
        // 没写 sync.tables 的域：按缺省策略（row）补一条声明。
        bind(domain.id, { name });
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
   * 策略执行上下文：只把策略需要的能力交出去（读表、拉云端、推协议），
   * 不暴露引擎内部字段；策略因此不认识 SyncEngine，第三种策略也不必改这里。
   */
  private strategyContext(table: string, binding: SyncTableBinding): SyncStrategyContext {
    return {
      table,
      binding,
      db: this.db,
      transport: this.transport,
      sessionId: () => this.sessionId,
      clock: { now: () => this.clock.now() },
      tableExists: (name) => this.tableExists(name),
      readRows: (name) => this.readRows(name),
      replaceRows: (name, rows) => this.replaceRows(name, rows),
      fetchRows: (name, ids) => this.fetchRows(name, ids),
      remoteSummary: (name) => this.remoteSummary(name),
      localRow: (name, id) => this.localRow(name, id),
    };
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
    const report: SyncReport = {
      ok: true,
      pushed: 0,
      pulled: 0,
      local: emptyDelta(),
      remote: emptyDelta(),
      tables: [],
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
      total: 0,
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
      // 清单在这里建：未注册的策略 id、整体策略缺 reconcile 都会带着表名抛出去，
      // 整轮记为失败——不静默降级，也不跑到一半才发现。
      const tables = this.bindings();
      report.tables = [...tables.keys()];
      progress.total = tables.size;
      const t1 = Date.now();
      const opened = await this.transport.open(PROTOCOL, this.deviceId);
      this.clock.calibrate(opened.server_time, t1, Date.now());
      setSyncStateText(this.db, "clock_offset", String(this.clock.getOffset()));
      this.sessionId = opened.session_id;

      // 逐表按清单顺序执行：顺序 = 域与表声明的书写顺序，不再按 tree/row 分两段。
      // 到底做什么由表绑定的策略决定，注册第三种策略不用改这里。
      for (const [name, binding] of tables) {
        const t0 = Date.now();
        const strategy = binding.strategy;
        setProgress({ current: name });
        try {
          const r = await strategy.run(this.strategyContext(name, binding));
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
          progress.tables.push({
            name,
            strategy: strategy.id,
            kind: strategy.kind,
            label: strategy.label,
            ok: true,
            pushed: r.pushed,
            pulled: r.pulled,
            local: r.local,
            remote: r.remote,
            failed_rows: r.failed.length,
            ms: Date.now() - t0,
          });
          setProgress({});
        } catch (e) {
          const msg = String((e && (e as Error).message) || e);
          report.failed_tables.push(name);
          tableErrors.push({ table: name, error: msg });
          progress.index += 1;
          progress.failed.push(name);
          // 失败也要报出策略：界面据此说明「这张表按哪种策略同步失败了」。
          progress.tables.push({
            name,
            strategy: strategy.id,
            kind: strategy.kind,
            label: strategy.label,
            ok: false,
            error: msg,
            ms: Date.now() - t0,
          });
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
}
