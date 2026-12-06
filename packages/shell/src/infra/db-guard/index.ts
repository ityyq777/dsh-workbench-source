/**
 * 插件 db 表白名单代理：把跨域读写挡在结构层。
 *
 * 插件在 setup 里拿到的 `api.db` 是这里包出来的代理，不再直连宿主库：
 * - `prepare` / `exec` 先抽取 SQL 里的表名，对照本域 `DomainDef.tables`
 *   与显式声明的 `sharedTables`；
 * - 越界时默认只告警（`WB_DB_GUARD=warn`），在审计里留一条 `db.guard`；
 *   设 `WB_DB_GUARD=enforce` 才抛错（`error.code = "CROSS_DOMAIN_TABLE"`）；
 * - `transaction` 若目标库提供，也把事务内句柄包成同一份白名单代理；
 * - 其余属性/方法原样透传（绑定到真实句柄），插件代码不需要感知代理存在。
 *
 * 告警与报错都带「插件域 / 表名 / 调用点」，调用点取插件自己的栈帧，
 * 方便直接把越界 SQL 定位到文件行号。
 */
import type { DomainDef, DomainSharedTableDecl } from "@wb/sdk";
import type { AuditLog } from "../audit.js";
import { extractSqlTables, sqlPreview, type SqlTableKind, type SqlTableRef } from "./sql-tables.js";

/** 拦截模式：warn 只告警，enforce 直接抛错。 */
export type DbGuardMode = "warn" | "enforce";

export interface DbGuardOptions {
  /** 覆盖环境变量推断的模式（测试用） */
  mode?: DbGuardMode;
  /** 宿主审计账本；写入失败由 AuditLog 自己吞掉，不影响业务 */
  audit?: Pick<AuditLog, "record">;
  /** 审计 actor，默认 plugin（插件自身 SQL） */
  actor?: string;
  /** 告警函数，默认 console.warn */
  warn?: (message: string) => void;
  /** 同一「表 + 操作」是否只告警一次，默认 true（避免每次 prepare 刷屏） */
  dedupe?: boolean;
}

/** 本域的白名单策略：own 可读写，shared 按 access 决定能否写。 */
export interface DbGuardPolicy {
  domainId: string;
  /** 小写表名 → 声明里的原始写法 */
  own: Map<string, string>;
  /** 小写表名 → 共享声明 */
  shared: Map<string, { name: string; writable: boolean; reason?: string }>;
}

/** 越界访问的报错形状：code 固定，供插件与测试按结构识别。 */
export interface CrossDomainTableError extends Error {
  code: "CROSS_DOMAIN_TABLE";
  domain: string;
  table: string;
  operation: SqlTableKind;
  callSite: string;
}

/** 一次越界访问的判定结果。 */
export interface DbGuardViolation {
  table: string;
  kind: SqlTableKind;
  /** 共享表但没声明写权限时为 true */
  sharedReadonly: boolean;
  reason?: string;
}

const OPERATION_LABEL: Record<SqlTableKind, string> = {
  read: "读取",
  write: "写入",
  ddl: "改动结构",
  pragma: "结构探测",
};

/** `WB_DB_GUARD=enforce` 才拦截，其余（含未设置、拼错）一律 warn。 */
export function dbGuardMode(env: NodeJS.ProcessEnv = process.env): DbGuardMode {
  return env.WB_DB_GUARD === "enforce" ? "enforce" : "warn";
}

/** 平台元表：schema 探测与 sqlite 自增序列表，任何域都放行。 */
export function isSqliteMetaTable(name: string): boolean {
  return name.toLowerCase().startsWith("sqlite_");
}

/** 把 DomainDef 的 tables / sharedTables 归一成运行时白名单。 */
export function createDbGuardPolicy(
  def: Pick<DomainDef, "id" | "tables" | "sharedTables">,
): DbGuardPolicy {
  const own = new Map<string, string>();
  for (const decl of def.tables || []) {
    const name = typeof decl === "string" ? decl : (decl && decl.name) || "";
    if (name) own.set(name.toLowerCase(), name);
  }
  const shared = new Map<string, { name: string; writable: boolean; reason?: string }>();
  for (const decl of (def.sharedTables || []) as Array<string | DomainSharedTableDecl>) {
    const item = typeof decl === "string" ? { name: decl } : decl;
    if (!item || typeof item.name !== "string" || !item.name) continue;
    const name = item.name;
    if (own.has(name.toLowerCase())) continue; // 本域表不需要共享声明
    shared.set(name.toLowerCase(), {
      name,
      writable: item.access === "write",
      reason: item.reason,
    });
  }
  return { domainId: String(def.id || ""), own, shared };
}

/** 按白名单判定一组表引用；同一表不同操作各一条。 */
function violationsOf(refs: SqlTableRef[], policy: DbGuardPolicy): DbGuardViolation[] {
  const out: DbGuardViolation[] = [];
  for (const ref of refs) {
    if (isSqliteMetaTable(ref.name)) continue;
    const key = ref.name.toLowerCase();
    if (policy.own.has(key)) continue;
    const shared = policy.shared.get(key);
    if (!shared) {
      out.push({ table: ref.name, kind: ref.kind, sharedReadonly: false });
      continue;
    }
    // PRAGMA 只读结构探测，共享表声明了读就放行
    if (ref.kind === "read" || ref.kind === "pragma") continue;
    if (!shared.writable) {
      out.push({ table: ref.name, kind: ref.kind, sharedReadonly: true, reason: shared.reason });
    }
  }
  return out;
}

/** 判定一条 SQL 是否越界；返回全部越界表（同一表不同操作各一条）。 */
export function checkSqlTables(sql: string, policy: DbGuardPolicy): DbGuardViolation[] {
  return violationsOf(extractSqlTables(sql), policy);
}

/**
 * 取调用点：跳过 db-guard 自身与 node 内部的栈帧，返回 `相对路径:行:列`。
 * 拿不到时返回「未知调用点」，不影响拦截本身。
 */
export function findCallSite(stack?: string): string {
  const raw = stack ?? new Error().stack ?? "";
  for (const line of raw.split("\n").slice(1)) {
    const text = line.trim().replace(/^at\s+/, "");
    if (!text) continue;
    if (text.includes("/db-guard/")) continue;
    if (text.includes("node:internal") || /\bnode:/.test(text)) continue;
    const match = text.match(/(file:\/\/)?([^\s()]+):(\d+):(\d+)/);
    if (!match) continue;
    let file = match[2];
    if (file.startsWith("file://")) file = file.slice(7);
    try {
      if (file.startsWith(process.cwd() + "/")) file = file.slice(process.cwd().length + 1);
    } catch {
      /* 取不到 cwd 时保留绝对路径 */
    }
    return file + ":" + match[3] + ":" + match[4];
  }
  return "未知调用点";
}

/** 同一 SQL 文本的表抽取结果缓存：业务 action 每次都新 prepare 同一条 SQL，缓存能省掉重复词法扫描。 */
const extractionCache = new Map<string, SqlTableRef[]>();
const EXTRACTION_CACHE_MAX = 500;

function extractCached(sql: string): SqlTableRef[] {
  const hit = extractionCache.get(sql);
  if (hit) return hit;
  const refs = extractSqlTables(sql);
  if (extractionCache.size >= EXTRACTION_CACHE_MAX) extractionCache.clear();
  extractionCache.set(sql, refs);
  return refs;
}

function cacheAwareCheck(sql: string, policy: DbGuardPolicy): DbGuardViolation[] {
  // 表引用缓存只缓存抽取结果；白名单判定必须每次重算（不同插件域策略不同）。
  return violationsOf(extractCached(sql), policy);
}

function buildMessage(policy: DbGuardPolicy, violation: DbGuardViolation, callSite: string, mode: DbGuardMode): string {
  const head = mode === "enforce" ? "跨域表访问被拦截" : "跨域表访问告警";
  const op = OPERATION_LABEL[violation.kind];
  const target = violation.kind === "ddl" ? "表 " + violation.table + " 的结构" : "表 " + violation.table;
  const why = violation.sharedReadonly
    ? "共享表只声明了读权限（sharedTables.access 需为 write）"
    : "未在本域 tables / sharedTables 声明";
  return `${head}：插件域 ${policy.domainId} 试图${op}${target}，${why}。调用点 ${callSite}`;
}

function makeError(
  policy: DbGuardPolicy,
  violation: DbGuardViolation,
  callSite: string,
  mode: DbGuardMode,
): CrossDomainTableError {
  const message = buildMessage(policy, violation, callSite, mode);
  const error = new Error(message) as CrossDomainTableError;
  error.name = "CrossDomainTableError";
  error.code = "CROSS_DOMAIN_TABLE";
  error.domain = policy.domainId;
  error.table = violation.table;
  error.operation = violation.kind;
  error.callSite = callSite;
  return error;
}

/**
 * 给一个数据库句柄套上白名单代理。
 * 插件拿到的代理与真实句柄共享同一个连接，事务语义不变。
 */
export function createGuardedDb<T extends object>(
  db: T,
  def: Pick<DomainDef, "id" | "tables" | "sharedTables">,
  options: DbGuardOptions = {},
): T {
  return guardHandle(db, createDbGuardPolicy(def), options);
}

function guardHandle<T extends object>(target: T, policy: DbGuardPolicy, options: DbGuardOptions): T {
  const mode = options.mode ?? dbGuardMode();
  const dedupe = options.dedupe !== false;
  const warn = options.warn ?? ((message: string) => console.warn(message));
  const warned = new Set<string>();

  const report = (violation: DbGuardViolation, sql: string): void => {
    const callSite = findCallSite();
    // 去重按「表 + 操作」而不是调用点：同一越界 SQL 可能从多个行号触发，
    // 调用点仍写进本条告警与审计，防止每个调用点都刷一条。
    const key = violation.table.toLowerCase() + "|" + violation.kind;
    if (mode === "warn" && dedupe) {
      if (warned.has(key)) return;
      warned.add(key);
    }
    const message = buildMessage(policy, violation, callSite, mode);
    try {
      options.audit?.record({
        action: "db.guard",
        domain: policy.domainId,
        actor: options.actor ?? "plugin",
        ok: false,
        error: (mode === "warn" ? "【db 白名单告警，未拦截】" : "") + message,
        args: {
          table: violation.table,
          operation: violation.kind,
          callSite,
          sql: sqlPreview(sql),
          ...(violation.reason ? { reason: violation.reason } : {}),
        },
        durationMs: 0,
        force: true,
      });
    } catch {
      /* 审计失败绝不影响业务；AuditLog.record 自身也吞异常，这里再兜一层 */
    }
    if (mode === "enforce") throw makeError(policy, violation, callSite, mode);
    warn("[workbench] " + message);
  };

  const inspect = (sql: unknown): void => {
    if (typeof sql !== "string" || !sql.trim()) return;
    for (const violation of cacheAwareCheck(sql, policy)) report(violation, sql);
  };

  const handler: ProxyHandler<T> = {
    get(obj, prop) {
      const value = Reflect.get(obj, prop, obj);
      if (typeof value !== "function") return value;
      if (prop === "prepare" || prop === "exec") {
        return (sql: string, ...rest: unknown[]) => {
          inspect(sql);
          return value.call(obj, sql, ...rest);
        };
      }
      if (prop === "transaction") {
        // node:sqlite 目前没有 transaction；将来若有，也要把事务内句柄一并包住。
        return (fn: unknown, ...rest: unknown[]) => {
          const wrapped =
            typeof fn === "function"
              ? (tx: object) => (fn as (handle: object) => unknown)(guardHandle(tx, policy, options))
              : fn;
          return value.call(obj, wrapped, ...rest);
        };
      }
      return value.bind(obj);
    },
  };
  return new Proxy(target, handler);
}
