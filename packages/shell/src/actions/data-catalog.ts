/**
 * 宿主「数据」页的目录聚合与只读查询。
 *
 * 目录由三部分组成：
 *   1. 宿主内置平台表（PLATFORM_TABLES，写死在这里而不是散在页面里）；
 *   2. 业务域在 DomainDef.tables 里声明的表——这是宿主直读的白名单来源；
 *   3. 可选发现：域仍提供 dataTables 时，把它列出来的表并进目录，但**只读得到**
 *      走该域自己的 dataQuery（未声明的表不进白名单，宿主绝不直读）。
 *
 * 资源库是宿主内置能力、不注册业务域，但它的 9 张表同样要能在数据页浏览：
 * 表清单直接取 resources/schema.ts 的 RESOURCE_TABLES（唯一来源，不另抄一份），
 * 归到「宿主平台表」分组下，属主记 wb-shell，由宿主直读。
 *
 * 只读与掩码都在这一层收口：SQL 只拼 SELECT，列名只认 PRAGMA 的真实列，
 * 声明了 mask 的列在输出前统一替换成 ***（插件返回的行也会再过一遍）。
 */
import type { DomainTableDecl, DomainTableColumnDecl } from "@wb/sdk";
import { readPersistence, type TablePersistence } from "../infra/data/persistence.js";
import { RESOURCE_TABLES } from "../resources/schema.js";

/** 目录里的一个表项。 */
export interface CatalogTable {
  name: string;
  /** 数据性质：persistent / ephemeral / undeclared（未声明） */
  persistence: TablePersistence;
  /** 中文展示名；缺省用表名 */
  label?: string;
  desc?: string;
  sort?: string;
  readonly?: boolean;
  columns?: Array<string | DomainTableColumnDecl>;
  /** 属主域 id；宿主内置表固定为 wb-shell */
  domainId: string;
  /** declared=域声明过（宿主可直读）；discovered=只由插件 dataTables 暴露 */
  source: "declared" | "discovered";
}

/** 左侧目录树的一个分组（宿主内置一组，每个声明了表的域一组）。 */
export interface CatalogGroup {
  id: string;
  title: string;
  tables: CatalogTable[];
}

/**
 * 资源库 9 张表并进「宿主平台表」：它们是宿主内置能力（不是业务插件），
 * 结构由 resources/schema.ts 的 RESOURCE_SCHEMA 建、清单取自 RESOURCE_TABLES。
 */
export const RESOURCE_CATALOG: DomainTableDecl[] = RESOURCE_TABLES.map((table) => ({
  name: table.name,
  persistence: table.persistence,
  label: table.label,
  desc: table.desc,
  sort: table.sort,
}));

/** 宿主内置平台表：列 shell 自己的库、审计、同步、事件队列、自动化运行记录与资源库。 */
export const PLATFORM_TABLES: DomainTableDecl[] = [
  { persistence: "ephemeral", name: "meta", label: "键值（meta）", sort: "domain", desc: "按 domain 分区的本机键值记忆（不参与同步与备份）", columns: [{ name: "domain", label: "归属域" }, { name: "key", label: "键" }, { name: "v", label: "值" }] },
  { persistence: "ephemeral", name: "conflict_shadow", label: "冲突留档", sort: "id", desc: "LWW 输方版本留档" },
  { persistence: "ephemeral", name: "sync_dead_letter", label: "同步死信", sort: "id", desc: "单行/单表连续失败" },
  { persistence: "ephemeral", name: "sync_state", label: "同步水位", sort: "k", desc: "水位、时钟、最后状态" },
  { persistence: "persistent", name: "user_role", label: "用户角色", sort: "id", desc: "用户自定义角色目录：版本号 + 定义 JSON（随云同步与备份，会话里选中的角色仍留本机）", columns: [{ name: "id", label: "角色 ID" }, { name: "version", label: "版本" }, { name: "definition", label: "定义（JSON）" }] },
  { persistence: "ephemeral", name: "session_role", label: "会话角色", sort: "session_id", desc: "只影响本机当前会话", columns: [{ name: "session_id", label: "会话 ID" }, { name: "role_id", label: "角色 ID" }, { name: "role_version", label: "角色版本" }, { name: "updated_at", label: "更新时间" }] },
  { persistence: "ephemeral", name: "session_message_role", label: "消息级角色绑定", sort: "session_id", desc: "单条消息绑定的角色与版本，回放时按它取定义；仅本机生效", columns: [{ name: "session_id", label: "会话 ID" }, { name: "message_id", label: "消息 ID" }, { name: "role_id", label: "角色 ID" }, { name: "role_version", label: "角色版本" }] },
  { persistence: "ephemeral", name: "audit_log", label: "审计日志", sort: "id", desc: "action 调用账本" },
  { persistence: "ephemeral", name: "host_event", label: "事件队列", sort: "created_at", desc: "push 进来的事件（queued/done/dead）" },
  { persistence: "ephemeral", name: "host_event_delivery", label: "事件投递", sort: "updated_at", desc: "按订阅集合展开的投递：pending/running/done/dead/skipped" },
  { persistence: "ephemeral", name: "host_event_subscription_probe", label: "订阅查询快照", sort: "domain", desc: "各域最近一次订阅查询的结果、时间与错误" },
  { persistence: "persistent", name: "host_automation_rule", label: "自动化规则", sort: "created_at", desc: "触发条件 + 已启用 action（或交给 AI 的提示词）" },
  { persistence: "ephemeral", name: "host_automation_run", label: "自动化运行记录", sort: "started_at", desc: "每次触发的成败与错误，仅本机" },
  { persistence: "persistent", name: "host_automation_meta", label: "自动化设置", sort: "key", desc: "可调用 action 白名单等本机配置" },
  ...RESOURCE_CATALOG,
];

const TABLE_NAME_RE = /^[A-Za-z_][A-Za-z0-9_]{0,63}$/;
const HOST_DOMAIN = "wb-shell";

/** 把声明的表归一成对象形式；字符串写法等价于只给名字。非法名字直接丢弃。 */
export function normalizeTableDecl(raw: string | DomainTableDecl): CatalogTable | null {
  // 字符串写法只给名字、没给 persistence，产物按「未声明」处理（见 infra/data/persistence）。
  const decl: DomainTableDecl =
    typeof raw === "string" ? ({ name: raw } as DomainTableDecl) : raw || ({} as DomainTableDecl);
  const name = String(decl.name ?? "").trim();
  if (!TABLE_NAME_RE.test(name)) return null;
  const columns: Array<string | DomainTableColumnDecl> = [];
  for (const col of Array.isArray(decl.columns) ? decl.columns : []) {
    const item = typeof col === "string" ? { name: col } : col;
    const colName = String(item?.name ?? "").trim();
    if (!TABLE_NAME_RE.test(colName)) continue;
    columns.push(typeof col === "string" ? colName : { ...item, name: colName });
  }
  const out: CatalogTable = { name, persistence: readPersistence(decl.persistence), domainId: HOST_DOMAIN, source: "declared" };
  if (decl.label) out.label = String(decl.label);
  if (decl.desc) out.desc = String(decl.desc);
  if (decl.sort && TABLE_NAME_RE.test(String(decl.sort))) out.sort = String(decl.sort);
  if (decl.readonly) out.readonly = true;
  if (columns.length) out.columns = columns;
  return out;
}

/** 一个域声明的表：字符串与对象混写都接受，重名只留第一条。 */
export function declaredTablesOf(domainId: string, tables: unknown): CatalogTable[] {
  const out: CatalogTable[] = [];
  const seen = new Set<string>();
  for (const raw of Array.isArray(tables) ? tables : []) {
    const entry = normalizeTableDecl(raw as any);
    if (!entry || seen.has(entry.name)) continue;
    seen.add(entry.name);
    entry.domainId = domainId;
    out.push(entry);
  }
  return out;
}

/**
 * 只靠声明就能得到的目录：宿主内置一组 + 每个声明了表的域一组。
 * 可选发现（域自己的 dataTables）由调用方补进对应分组。
 */
export function declaredCatalog(domains: Map<string, { def: { id: string; title: string; tables?: unknown } }>): CatalogGroup[] {
  const groups: CatalogGroup[] = [];
  const platform = declaredTablesOf(HOST_DOMAIN, PLATFORM_TABLES);
  if (platform.length) groups.push({ id: HOST_DOMAIN, title: "宿主平台表", tables: platform });
  for (const rec of domains.values()) {
    const declared = declaredTablesOf(rec.def.id, rec.def.tables);
    if (declared.length) groups.push({ id: rec.def.id, title: rec.def.title || rec.def.id, tables: declared });
  }
  return groups;
}

/** 把可选发现的表并进目录：未声明的按 discovered 记，已声明的只补 label 不覆盖来源。 */
export function mergeDiscovered(groups: CatalogGroup[], domainId: string, title: string, tables: unknown): void {
  const list: any[] = Array.isArray(tables) ? tables : [];
  if (!list.length) return;
  let group = groups.filter((g) => g.id === domainId)[0];
  if (!group) {
    group = { id: domainId, title: title || domainId, tables: [] };
    groups.push(group);
  }
  for (const raw of list) {
    const name = String(raw?.name ?? "").trim();
    if (!TABLE_NAME_RE.test(name)) continue;
    const hit = group.tables.filter((t) => t.name === name)[0];
    if (hit) {
      if (!hit.label && raw?.label) hit.label = typeof raw.label === "string" ? raw.label : raw.label.zh || raw.label.en;
      continue;
    }
    // 只由插件 dataTables 暴露的表没有声明，数据性质同样是「未声明」。
    const entry: CatalogTable = { name, persistence: "undeclared", domainId, source: "discovered" };
    if (raw?.label) entry.label = typeof raw.label === "string" ? raw.label : raw.label.zh || raw.label.en;
    if (raw?.desc) entry.desc = String(raw.desc);
    group.tables.push(entry);
  }
}

/** 按 (表, 域) 查目录项；不给域时要求表名在全目录里唯一。 */
export function findCatalogTable(groups: CatalogGroup[], name: string, domainId?: string): CatalogTable | null {
  const hits: CatalogTable[] = [];
  for (const g of groups) for (const t of g.tables) if (t.name === name) hits.push(t);
  if (!hits.length) return null;
  if (domainId) return hits.filter((t) => t.domainId === domainId)[0] ?? null;
  return hits.length === 1 ? hits[0] : null;
}

/** 声明的列元信息：按列名索引，供宿主把真实列与中文名/掩码对齐。 */
export function columnDecls(table: CatalogTable): Map<string, DomainTableColumnDecl> {
  const map = new Map<string, DomainTableColumnDecl>();
  for (const col of Array.isArray(table.columns) ? table.columns : []) {
    const item = typeof col === "string" ? { name: col } : col;
    if (item?.name) map.set(String(item.name), item as DomainTableColumnDecl);
  }
  return map;
}

const TEXT_TYPES = /CHAR|CLOB|TEXT/i;
const NUM_TYPES = /INT|REAL|FLOA|DOUB|NUM|DEC/i;

/** 由列名与声明类型猜渲染用的 kind（与业务插件数据页的口径一致）。 */
export function kindOf(name: string, type: string): string {
  if (/^(id|.*_id)$/i.test(name)) return "id";
  if (/_(at|time)$|^created_at$|^updated_at$/i.test(name)) return "timestamp";
  if (/^(deleted_at|.*_at)$/i.test(name) && !/^(created|updated)/i.test(name)) return "timestamp";
  if (TEXT_TYPES.test(type)) return "text";
  if (NUM_TYPES.test(type)) return "number";
  if (/BLOB/i.test(type)) return "text";
  return "text";
}

/** 去掉换行等控制字符，避免 SQL 里拼进奇怪的东西（列名本来也只来自 PRAGMA）。 */
export function safeIdent(name: string): string {
  return TABLE_NAME_RE.test(name) ? name : "";
}

/**
 * 打码：可打码列的权威来源是**表声明**，不是插件回执里的输出列。
 *
 * 失败方向必须是「宁可多打，不可漏打」。声明了 `mask` 的列如果没出现在输出列里，
 * 说明声明与实现已经漂移（属主没按声明返回列，或表结构与声明不一致）。这里不静默跳过：
 * - 行里只要出现同名列就一律打码（按声明名匹配，不看 `columns`）；
 * - 把一条告警带回执，同时交给宿主记一条审计，漂移才看得见。
 *
 * 为什么缺列时不直接抛错：直读路径的行来自 `SELECT *`，库里不存在的列压根不会出现在行里，
 * 抛错只会把一次声明漂移变成打不开的数据页（历史表、视图、降级过的库都会中招）；
 * 而真正能泄露的那条路径——属主自己返回的行比它给的 `columns` 多出密文列——按声明名
 * 打码之后已经被堵住。所以降级为「显式告警 + 按声明名打码」，而不是让整页失败。
 */
export function maskRows(input: {
  rows: any[];
  columns: any[];
  table: any;
  tableName: string;
  warn?: (message: string) => void;
}): { rows: any[]; warnings: string[] } {
  const { rows, columns, table, tableName, warn } = input;
  const declared = columnDecls(table);
  const declaredMasked: string[] = [];
  for (const [name, decl] of declared) if (decl?.mask) declaredMasked.push(name);
  const outputColumns = Array.isArray(columns) ? columns : [];
  // 属主自己标的 mask 也算数：并集只多不少，收窄口径会让插件已打的码退回去。
  const fromColumns = outputColumns.filter((c: any) => c && c.mask).map((c: any) => String(c.name));
  const maskedNames = [...new Set([...declaredMasked, ...fromColumns])];
  if (!maskedNames.length || !Array.isArray(rows)) return { rows, warnings: [] };

  const warnings: string[] = [];
  const present = new Set(outputColumns.map((c: any) => String(c?.name ?? "")));
  const missing = declaredMasked.filter((name) => !present.has(name));
  if (missing.length) {
    const message = "表 " + tableName + " 声明打码的列未出现在输出列里：" + missing.join("、") + "（已按声明名继续打码）";
    warnings.push(message);
    try {
      warn?.(message);
    } catch {
      /* 告警本身失败不影响打码 */
    }
  }

  const masked = rows.map((row) => {
    if (!row || typeof row !== "object") return row;
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(row)) out[key] = maskedNames.indexOf(key) >= 0 && row[key] !== null ? "***" : row[key];
    return out;
  });
  return { rows: masked, warnings };
}
