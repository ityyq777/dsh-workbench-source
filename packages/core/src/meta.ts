/**
 * 本机 meta 表：宿主与插件唯一的「重启不丢」键值记忆层。
 *
 * 表结构（见 schema.ts）：meta(domain, key, v)，主键 (domain, key)。
 *
 * 三条硬规则：
 * 1. domain 用**完整插件包名**（DomainDef.id，如 wb-addon-tasks），宿主自身统一用 wb-shell；
 *    历史短名（tasks / mail 等）在迁移时原样保留，不做重命名，避免指针失效。
 * 2. 插件**不许直连这张表**：内部只经宿主注入的 `api.meta` 句柄（domain 由宿主固化，调用方传不进来），
 *    外部（界面 / agent / 其它插件）只经 `wb.metaDataGet` / `wb.metaDataSet` 两个 action。
 *    两条路径共用本模块的实现，SQL 只出现在这里。
 * 3. meta 不进云同步、不进备份包：这里存的是「按设备成立」的信息（例如当前激活的配置方案），
 *    换机不该把别人设备上的选择顶掉，详见 config-host-domain.ts 的注释。
 */
import type { DatabaseSync } from "node:sqlite";

export const META_TABLE = "meta";
/** 宿主自身在 meta 里的 domain。 */
export const HOST_META_DOMAIN = "wb-shell";
/** 任务插件在 meta 里的 domain（历史 key 的归属方）。 */
export const TASKS_META_DOMAIN = "wb-addon-tasks";

const DOMAIN_MAX = 120;
const KEY_MAX = 200;
const PREFIX_MAX = 200;
/** 单条值的上限（字符）：meta 是「小记忆」，不是数据表；超了应该建真正的表。 */
const VALUE_MAX = 262144;

export interface MetaEntry {
  domain: string;
  key: string;
  v: string;
}

/** 一条待写入的键值；value 为 null 表示删除该键。 */
export interface MetaWrite {
  key: string;
  value: string | null;
}

function fail(message: string, code: string): never {
  const error = new Error(message) as Error & { code?: string };
  error.code = code;
  throw error;
}

/** domain 必须是完整包名或宿主自身的 wb-shell：只挡控制字符与超长，不猜业务语义。 */
export function assertMetaDomain(domain: unknown): string {
  const text = typeof domain === "string" ? domain.trim() : "";
  if (!text) fail("meta domain 不能为空", "META_DOMAIN_REQUIRED");
  if (text.length > DOMAIN_MAX) fail("meta domain 过长（上限 " + DOMAIN_MAX + " 字）", "META_DOMAIN_INVALID");
  if (/[\u0000-\u001f\u007f]/.test(text)) fail("meta domain 不能含控制字符", "META_DOMAIN_INVALID");
  return text;
}

/** key 只挡控制字符与超长；允许点号与冒号，历史 key 原样可用。 */
export function assertMetaKey(key: unknown): string {
  const text = typeof key === "string" ? key : "";
  if (!text) fail("meta key 不能为空", "META_KEY_REQUIRED");
  if (text.length > KEY_MAX) fail("meta key 过长（上限 " + KEY_MAX + " 字）", "META_KEY_INVALID");
  if (/[\u0000-\u001f\u007f]/.test(text)) fail("meta key 不能含控制字符", "META_KEY_INVALID");
  return text;
}

/** 值统一转成字符串并限长：JSON、数字、布尔都由调用方自己序列化。 */
export function assertMetaValue(value: unknown): string {
  const text = value === undefined || value === null ? "" : String(value);
  if (text.length > VALUE_MAX) fail("meta 值过长（上限 " + VALUE_MAX + " 字符），请改用业务表", "META_VALUE_TOO_LONG");
  return text;
}

/** 读一个键；不存在返回 null。 */
export function metaGet(db: DatabaseSync | any, domain: string, key: string): string | null {
  const row = db
    .prepare("SELECT v FROM meta WHERE domain=? AND key=?")
    .get(assertMetaDomain(domain), assertMetaKey(key)) as { v?: unknown } | undefined;
  return row && row.v !== undefined && row.v !== null ? String(row.v) : null;
}

/** 批量读：缺失的键在返回对象里是 null（不是缺键），调用方不必自己补。 */
export function metaGetMany(
  db: DatabaseSync | any,
  domain: string,
  keys: string[],
): Record<string, string | null> {
  const own = assertMetaDomain(domain);
  const out: Record<string, string | null> = {};
  for (const key of keys) out[assertMetaKey(key)] = null;
  if (!keys.length) return out;
  const rows = db
    .prepare("SELECT key, v FROM meta WHERE domain=?")
    .all(own) as Array<{ key: string; v: unknown }>;
  for (const row of rows) {
    const key = String(row.key);
    if (key in out) out[key] = row.v === undefined || row.v === null ? null : String(row.v);
  }
  return out;
}

/** 列一个域的全部键值；给了 prefix 只列该前缀。按 key 升序，便于界面与日志稳定。 */
export function metaList(db: DatabaseSync | any, domain: string, prefix?: string): MetaEntry[] {
  const own = assertMetaDomain(domain);
  if (prefix === undefined || prefix === null || prefix === "") {
    const rows = db
      .prepare("SELECT domain, key, v FROM meta WHERE domain=? ORDER BY key ASC")
      .all(own) as MetaEntry[];
    return rows.map((row) => ({ domain: String(row.domain), key: String(row.key), v: String(row.v) }));
  }
  const head = String(prefix);
  if (head.length > PREFIX_MAX) fail("meta 前缀过长（上限 " + PREFIX_MAX + " 字）", "META_KEY_INVALID");
  const rows = db
    .prepare("SELECT domain, key, v FROM meta WHERE domain=? AND substr(key,1,?)=? ORDER BY key ASC")
    .all(own, head.length, head) as MetaEntry[];
  return rows.map((row) => ({ domain: String(row.domain), key: String(row.key), v: String(row.v) }));
}

/** 写一个键（upsert）。 */
export function metaSet(db: DatabaseSync | any, domain: string, key: string, value: string): void {
  db.prepare(
    "INSERT INTO meta(domain, key, v) VALUES(?,?,?) ON CONFLICT(domain, key) DO UPDATE SET v=excluded.v",
  ).run(assertMetaDomain(domain), assertMetaKey(key), assertMetaValue(value));
}

/** 删一个键；原本不存在返回 false。 */
export function metaDelete(db: DatabaseSync | any, domain: string, key: string): boolean {
  const out = db
    .prepare("DELETE FROM meta WHERE domain=? AND key=?")
    .run(assertMetaDomain(domain), assertMetaKey(key));
  return Number((out as { changes?: number }).changes ?? 0) > 0;
}

/** 批量写（单条也走这里）：整批在一个事务里，任一条非法就整批不落库。返回实际写入/删除条数。 */
export function metaSetMany(db: DatabaseSync | any, domain: string, writes: MetaWrite[]): number {
  const own = assertMetaDomain(domain);
  if (!Array.isArray(writes) || !writes.length) fail("没有要写入的键值", "META_WRITE_EMPTY");
  const prepared = writes.map((item) => ({
    key: assertMetaKey(item && item.key),
    value: item && item.value === null ? null : assertMetaValue(item && item.value),
  }));
  const upsert = db.prepare(
    "INSERT INTO meta(domain, key, v) VALUES(?,?,?) ON CONFLICT(domain, key) DO UPDATE SET v=excluded.v",
  );
  const remove = db.prepare("DELETE FROM meta WHERE domain=? AND key=?");
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const item of prepared) {
      if (item.value === null) remove.run(own, item.key);
      else upsert.run(own, item.key, item.value);
    }
    db.exec("COMMIT");
    return prepared.length;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw error;
  }
}

/** 清空某个域的全部键（插件卸载时按域清理，避免残留）。返回删除条数。 */
export function metaClearDomain(db: DatabaseSync | any, domain: string): number {
  const out = db.prepare("DELETE FROM meta WHERE domain=?").run(assertMetaDomain(domain));
  return Number((out as { changes?: number }).changes ?? 0);
}

/** 已有哪些 domain（按字典序）：给界面与日志用，不暴露值。 */
export function metaDomains(db: DatabaseSync | any): Array<{ domain: string; count: number }> {
  const rows = db
    .prepare("SELECT domain, COUNT(*) AS n FROM meta GROUP BY domain ORDER BY domain ASC")
    .all() as Array<{ domain: string; n: number }>;
  return rows.map((row) => ({ domain: String(row.domain), count: Number(row.n) || 0 }));
}

/**
 * 插件侧句柄：domain 由宿主固化，调用方没有任何入口改它，跨域在结构上就不可能。
 * 与 action 共用上面的实现，插件既不写 SQL，也看不到表结构。
 */
export interface MetaHandle {
  readonly domain: string;
  get(key: string): string | null;
  getMany(keys: string[]): Record<string, string | null>;
  set(key: string, value: string): void;
  setMany(writes: MetaWrite[]): number;
  delete(key: string): boolean;
  list(prefix?: string): Array<{ key: string; v: string }>;
}

export function createMetaHandle(db: DatabaseSync | any, domain: string): MetaHandle {
  const own = assertMetaDomain(domain);
  return {
    domain: own,
    get: (key) => metaGet(db, own, key),
    getMany: (keys) => metaGetMany(db, own, keys),
    set: (key, value) => metaSet(db, own, key, value),
    setMany: (writes) => metaSetMany(db, own, writes),
    delete: (key) => metaDelete(db, own, key),
    list: (prefix) => metaList(db, own, prefix).map((row) => ({ key: row.key, v: row.v })),
  };
}

/**
 * 历史裸 key → 归属域的映射（一次性迁移用）。
 *
 * 只认这几类，其余一律当成宿主的键并告警：宁可留在 wb-shell 让人看见，也不静默丢。
 */
export function inferMetaDomain(key: string): { domain: string; known: boolean } {
  // 配置方案指针：configScheme.<domain>.active。
  // 指针由宿主读写、插件连它的存在都不该知道，所以归 wb-shell，key 原样保留。
  if (/^configScheme\..+\.active$/.test(key)) return { domain: HOST_META_DOMAIN, known: true };
  // 宿主自己的键：备份偏好、审计、来源权限开关。
  if (key === "wb.localBackupSchemes") return { domain: HOST_META_DOMAIN, known: true };
  if (key === "audit.recordReads" || key === "audit.retentionDays") {
    return { domain: HOST_META_DOMAIN, known: true };
  }
  if (key.startsWith("origin-access.")) return { domain: HOST_META_DOMAIN, known: true };
  // 任务插件的迁移标记：schema 版本、旧的类型字段、时间线迁移记录。
  if (key === "task_schema_version" || key === "task_migration_report") {
    return { domain: TASKS_META_DOMAIN, known: true };
  }
  if (key === "tags_from_types_v1" || key === "legacy_task_types") {
    return { domain: TASKS_META_DOMAIN, known: true };
  }
  if (key.startsWith("task_timeline_migration:")) return { domain: TASKS_META_DOMAIN, known: true };
  // 配置中心之前的「插件自带配置」：config.<插件 id>.<配置项>，键里就带归属，直接摘出来。
  const legacyConfig = /^config\.(wb-addon-[a-z0-9-]+)\.[^.]/.exec(key);
  if (legacyConfig) return { domain: legacyConfig[1], known: true };
  return { domain: HOST_META_DOMAIN, known: false };
}

export interface MetaMigrationResult {
  /** 本次是否真的重建了表；已经是新结构时为 false */
  migrated: boolean;
  /** 搬过去的行数 */
  rows: number;
  /** 没识别出归属、落进 wb-shell 的历史 key（调用方负责告警） */
  unknown: string[];
}

function tableColumns(db: DatabaseSync | any, table: string): string[] {
  try {
    const rows = db.prepare("PRAGMA table_info(" + table + ")").all() as Array<{ name: string }>;
    return rows.map((row) => String(row.name));
  } catch {
    return [];
  }
}

/**
 * 把历史单键表 meta(k, v) 重建为 meta(domain, key, v)。
 *
 * SQLite 不能改主键，只能重建：CREATE 新表 → INSERT SELECT → DROP 旧表 → RENAME。
 * 整个重建在一个事务里，中途崩溃会整体回滚，下次启动重跑；跑完表里已有 domain 列，
 * 再次调用直接返回 migrated=false —— 也就是「形状本身就是幂等哨兵」，不需要额外的版本位。
 */
export function migrateMetaDomains(db: DatabaseSync | any, log?: (message: string) => void): MetaMigrationResult {
  const columns = tableColumns(db, META_TABLE);
  if (!columns.length) {
    // 表还不存在：SCHEMA_SQL 会按新结构建，这里无事可做。
    return { migrated: false, rows: 0, unknown: [] };
  }
  if (columns.includes("domain")) return { migrated: false, rows: 0, unknown: [] };
  if (!columns.includes("k")) {
    // 既没有 domain 也没有 k：不是我们认识的结构，宁可报错也不要静默清空。
    throw new Error("meta 表结构无法识别（列：" + columns.join(",") + "），拒绝自动迁移");
  }

  const legacy = db.prepare("SELECT k, v FROM meta").all() as Array<{ k: string; v: string }>;
  const unknown: string[] = [];
  const mapped = legacy.map((row) => {
    const key = String(row.k);
    const owner = inferMetaDomain(key);
    if (!owner.known) unknown.push(key);
    return { domain: owner.domain, key, v: row.v === undefined || row.v === null ? "" : String(row.v) };
  });

  db.exec("BEGIN IMMEDIATE");
  try {
    // 上次迁移中断可能留下半成品，先清掉再来。
    db.exec("DROP TABLE IF EXISTS meta_v2");
    db.exec(
      "CREATE TABLE meta_v2 (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))",
    );
    const insert = db.prepare("INSERT INTO meta_v2(domain, key, v) VALUES(?,?,?)");
    for (const row of mapped) insert.run(row.domain, row.key, row.v);
    db.exec("DROP TABLE meta");
    db.exec("ALTER TABLE meta_v2 RENAME TO meta");
    db.exec("COMMIT");
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw error;
  }

  if (log) {
    log("[meta] 重建 meta 表为 (domain, key) 联合主键，迁移 " + mapped.length + " 条");
    if (unknown.length) {
      log(
        "[meta] 以下历史 key 没有登记归属，已留在 " +
          HOST_META_DOMAIN +
          " 域（如需归属请手工改正）：" +
          unknown.slice(0, 20).join("、") +
          (unknown.length > 20 ? " 等 " + unknown.length + " 个" : ""),
      );
    }
  }
  return { migrated: true, rows: mapped.length, unknown };
}
