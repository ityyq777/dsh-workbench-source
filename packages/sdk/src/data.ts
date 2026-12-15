import type { DomainSetupApi } from "./capabilities.js";

/**
 * 列表/分页的统一入参。
 *
 * 所有返回“一页列表”的 action 都只认这两个字段：`pageNumber` 从 1 开始，
 * `pageSize` 由各域声明默认值与上限。不要再混用 limit / offset / cursor /
 * page / pageSize 等多套名字——同一个“取下一页”在 agent 侧只能有一种写法。
 * 时间范围、筛选条件等业务参数仍由各域自己声明。
 */
export interface ListQuery {
  pageNumber?: number;
  pageSize?: number;
}

/**
 * 列表/分页的统一出参。
 *
 * `items` 是规范字段；各域可以继续返回业务附加字段，但列表本身必须放在
 * `items` 里，并同时给出这四个分页元数据，便于页面与 agent 用同一套逻辑翻页。
 */
export interface ListResult<T> {
  items: T[];
  total: number;
  pageNumber: number;
  pageSize: number;
  hasMore: boolean;
}

/**
 * 数据导出/导入上下文。
 * 宿主只负责压缩包与路由；业务插件用 version/schemaVersion 自己做兼容校验。
 */
export interface DomainDataContext {
  readonly shellVersion: string;
  /** 备份包格式版本（manifest.formatVersion） */
  readonly formatVersion: number;
  /** 导出时间（ISO 8601），导入时为备份文件里的时间 */
  readonly exportedAt: string;
}

/** 重复 ID 时的导入策略：最新优先（默认）/ 跳过本地已存在 / 强制覆盖。 */
export type DomainImportPolicy = "newest" | "skip" | "overwrite";

export interface DomainImportOptions {
  /** 由宿主按模块传入；缺省按 newest 处理 */
  policy?: DomainImportPolicy;
}

/** 单个业务插件的导入结果；导入失败不应抛到宿主之外。 */
export interface DomainImportReport {
  ok: boolean;
  imported?: number;
  skipped?: number;
  failed?: number;
  message?: string;
}

/** 一行同步数据：业务表的完整行；updated_at 毫秒时间戳。 */
export interface SyncRow {
  id: string;
  updated_at: number;
  created_at?: number;
  deleted_at?: number | null;
  rev?: number;
  [key: string]: unknown;
}

/** 旧的表模式，见 DomainSyncTable.mode 的弃用说明。 */
export type SyncMode = "row" | "tree";

/** 树表 reconcile：拿远端快照与本地行，返回要整表覆盖的最终行。 */
export interface SyncReconcileResult {
  rows: SyncRow[];
  /** 需要按行补推的脏表（可选，例如 reconcile 顺带修复了 A 类行） */
  dirtyRowTables?: string[];
}

/** 同步入站钩子：同步执行，与写行处于同一事务；抛错会回滚并由宿主记录死信。 */
export interface SyncIncomingContext {
  db: DomainSetupApi["db"];
  row: SyncRow;
  local: SyncRow | null;
}

export interface DomainSyncTable {
  normalizeIncoming?(context: SyncIncomingContext): SyncRow;
  afterApply?(context: SyncIncomingContext): void;
  name: string;
  /** 同步策略 id：缺省 `row`（行级）；`whole` 是整表 reconcile 覆盖；未知 id 报错不降级。 */
  strategy?: string;
  /** @deprecated 用 strategy 代替（tree 等价 whole），宿主归一后只提示一次弃用。 */
  mode?: SyncMode;
  /** 仅整体策略（whole）需要：合并远端快照与本地行（保留本地新节点、修孤儿），返回整表 */
  reconcile?(remoteRows: SyncRow[], localRows: SyncRow[]): SyncReconcileResult | Promise<SyncReconcileResult>;
  /** 唯一键组合；冲突时用于 lww-tombstone 处理（可选） */
  uniqueKeys?: string[][];
  uniquePolicy?: "lww" | "lww-tombstone";
}

export interface DomainSyncDef {
  tables: DomainSyncTable[];
}
