/**
 * 表的数据性质：宿主「数据」页、云同步与备份共用这一处口径。
 *
 * 三态而不是两态：`undeclared` 表示插件只给了表名、没给性质。它**不是默认值**，
 * 而是一种要补齐的状态——既不进云同步也不进备份，数据页标成「未声明」。
 * 这样旧插件不会因为缺省被悄悄当成持久表，也不需要宿主替它选一边。
 *
 * 本模块只做归一，不碰数据库，供 actions / sync / backup 各层共用。
 */
import type { DomainTablePersistence } from "@wb/sdk";

export type TablePersistence = DomainTablePersistence | "undeclared";

/** 只认这两个字面量；其它值（含缺省、空串、大小写变体）一律按未声明处理。 */
export function readPersistence(value: unknown): TablePersistence {
  return value === "persistent" || value === "ephemeral" ? value : "undeclared";
}

/**
 * 把一份声明（字符串与对象混写）归一成「表名 → 性质」。
 * 重名只留第一条：声明顺序即优先级，与目录聚合的口径一致。
 */
export function declaredPersistence(tables: unknown): Map<string, TablePersistence> {
  const out = new Map<string, TablePersistence>();
  for (const raw of Array.isArray(tables) ? tables : []) {
    const decl: any = typeof raw === "string" ? { name: raw } : raw;
    const name = String(decl?.name ?? "").trim();
    if (!name || out.has(name)) continue;
    out.set(name, readPersistence(decl?.persistence));
  }
  return out;
}

/** 只有显式声明为 persistent 的表才允许进同步与备份。 */
export function isPersistent(value: unknown): boolean {
  return readPersistence(value) === "persistent";
}

/** 声明里所有持久表的表名集合，供同步引擎按声明过滤。 */
export function persistentTableNames(tables: unknown): Set<string> {
  const out = new Set<string>();
  for (const [name, persistence] of declaredPersistence(tables)) {
    if (persistence === "persistent") out.add(name);
  }
  return out;
}

/** 一条表声明的备份视角：备份用 key 定位行，label 用于界面与 manifest 展示。 */
export interface DeclaredTable {
  name: string;
  persistence: TablePersistence;
  /** 备份 payload 里承载本表行的键；null=内嵌在其它表里，不参与按表勾选。 */
  key: string | null;
  label: string;
}

/**
 * 把声明归一成备份用的表清单。
 * `backupKey` 缺省取表名；显式 null 表示内嵌（如日历出席人随事件导出），不可单表勾选。
 */
export function declaredTables(tables: unknown): DeclaredTable[] {
  const out: DeclaredTable[] = [];
  const seen = new Set<string>();
  for (const raw of Array.isArray(tables) ? tables : []) {
    const decl: any = typeof raw === "string" ? { name: raw } : raw;
    const name = String(decl?.name ?? "").trim();
    if (!name || seen.has(name)) continue;
    seen.add(name);
    const persistence = readPersistence(decl?.persistence);
    const backupKey = decl?.backupKey;
    const key = backupKey === null ? null : typeof backupKey === "string" && backupKey.trim() ? backupKey.trim() : name;
    out.push({ name, persistence, key, label: String(decl?.label ?? "").trim() || name });
  }
  return out;
}
