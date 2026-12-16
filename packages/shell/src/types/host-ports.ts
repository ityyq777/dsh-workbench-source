/**
 * 宿主装配层的端口类型：`index.ts` 往各子系统注入的依赖面。
 *
 * 为什么单列成文件：端口是装配层与子系统之间的契约，两边都要引；写成 `any` 大对象时
 * 改一个字段没人知道谁在用，测试也没法只装一部分依赖。端口定义在消费方（谁用谁声明），
 * 实现方只做适配，宿主不 import DSH 的内部类型。
 *
 * 判据：能不能只装一部分依赖就把它建出来跑测试。
 */
import type { DatabaseSync } from "node:sqlite";
import type { ActionOrigin, DomainActionDef, DomainPublicInfo } from "@wb/sdk";
import type { RegisteredDomain, Subscriber, WbState } from "./host-types.js";
import type { AuditLog } from "../infra/audit.js";
import type { BackupDomain } from "../infra/backup.js";
import type { CloudConfig } from "../infra/cloud-config.js";
import type { EventQueue } from "../infra/event-queue.js";
import type { createSearch } from "../infra/search.js";
import type { SyncScheduleStatus } from "../infra/sync/schedule.js";
import type { SyncClock, SyncDomain } from "../sync/sync.js";
import type { createSessionRoles } from "../session/roles.js";

/** action 归属表的一行：界面路由据此把 action 找到属于哪个域。 */
export interface ActionNameEntry {
  name: string;
  domainId: string;
  description?: string;
}

/** 云端连接配置项（cloud-config.json）的读写适配器，由宿主装配层按实例注入。 */
export interface CloudConfigBridge {
  read: () => Record<string, unknown>;
  write: (values: Record<string, unknown>) => void;
}

/** 宿主 action 分发的依赖注入面。 */
export interface ActionsPorts {
  domains: Map<string, RegisteredDomain>;
  SHELL_VERSION: string;
  /** 把已注册域翻成公开信息（域名、版本、视图清单）。 */
  publicInfo: (rec: RegisteredDomain) => DomainPublicInfo;
  audit: AuditLog;
  clock: { now(): number };
  emit: (event: string, data: unknown) => void;
  /** 数据库入口；实际传入的是 db-guard 白名单代理，类型按 node:sqlite 收窄。 */
  db: DatabaseSync;
  search: ReturnType<typeof createSearch>;
  /** 宿主额外登记的元 action（自动化、资源、配置中心等），由 index.ts 装配后交进来。 */
  extraMetaActions?: Array<[string, DomainActionDef]>;
  builtinAutomations: (domainId: string) => number;
  /**
   * 事件队列的晚绑定入口：队列实例要在 createActions 之后才建（分发要用固定 plugin 来源的
   * invoke），所以这里只拿到占位，就绪后由 index.ts 填值。
   */
  queueRef: { value: EventQueue | null };
  sessionRoles: ReturnType<typeof createSessionRoles>;
  onHostPreferencesChanged: () => void;
  /** 晚绑定的云端配置桥：读本次 apply 的 cloudHost，没就绪或未提供时返回 null。 */
  cloudConfigBridge?: () => CloudConfigBridge | null;
}

/** 宿主 action 分发的对外接口；只有这五个成员，内部实现不外泄。 */
export interface ActionsApi {
  invoke: (
    action: string,
    args: Record<string, unknown>,
    origin: ActionOrigin,
  ) => Promise<{ result: unknown; text: string; domainId: string }>;
  actionNames: () => ActionNameEntry[];
  installTool: (ctx: {
    inject?: (deps: string[], fn: (scope: { planMode?: unknown }) => void) => void;
  }) => void;
  schemaSnapshot: (domain?: string) => { shellVersion: string; domains: unknown; actions: unknown[] };
  actionOwnerOf: (name: string) => string;
}

/**
 * 宿主给 `installNetwork` 的 cordis 上下文：只用到三个可选成员，不需要 import cordis 类型。
 * 挂卸载清理、注册 `/workbench/hooks` 与 `/workbench/api`、DSH 连接门拒绝。
 */
export interface NetworkContext {
  effect?: (fn: () => unknown, label?: string) => unknown;
  webServer?: {
    register?: (
      route: { kind: "prefix"; path: string; handler: (req: any, res: any) => unknown },
      label?: string,
    ) => unknown;
  };
  connection?: { requestRejection?: (req: any) => number | undefined };
}

/** 资源库内容出口的返回体（`packages/shell/src/resources/service.ts` 的 `readContent`）。 */
export interface ResourceContentResult {
  status: number;
  headers?: Record<string, string>;
  body?: unknown;
}

/**
 * 宿主 HTTP 面与云同步层的依赖注入面。
 *
 * 这里曾是一个 26 字段的 `any` 大对象：改一个字段没人知道谁在用，测试也没法只装一部分依赖。
 * 现在逐项命名、逐项给类型；端口类型定义在消费方，实现方在 `index.ts` 做适配。
 * 参照 `packages/shell/src/infra/automation/engine.ts` 的 `AutomationEngineOptions`：
 * 依赖全部注入，本模块不 import 任何宿主实现。
 */
export interface NetworkPorts {
  ctx: NetworkContext;
  state: WbState;
  /** 凭据落盘；登出时传 null。 */
  saveCreds: (creds: WbState["creds"]) => void;
  /** 云同步时钟（可校准 offset）：同步引擎按它给行打时间戳。 */
  clock: SyncClock;
  domains: Map<string, RegisteredDomain>;
  emit: (event: string, data: unknown) => void;
  subscribers: Set<Subscriber>;
  listDomains: () => DomainPublicInfo[];
  SHELL_VERSION: string;
  sessionRoles: ReturnType<typeof createSessionRoles>;
  audit: AuditLog;
  backupDomains: () => BackupDomain[];
  /** action 归属表：`/domains/:id/actions/:name` 用它判断 action 属于哪个域。 */
  actionNames: () => ActionNameEntry[];
  invoke: ActionsApi["invoke"];
  log: (...args: unknown[]) => void;
  schemaSnapshot: ActionsApi["schemaSnapshot"];
  applyCloudConfig: (body: unknown) => Record<string, unknown>;
  reloadCloudConfigFromDisk: () => boolean;
  publicCloudConfig: (config: CloudConfig) => Record<string, unknown>;
  clearAllData: () => Record<string, unknown>;
  /** 除业务域之外的同步伪域：配置中心、角色、资源。 */
  extraSyncDomains: () => SyncDomain[];
  getSyncSchedule: () => SyncScheduleStatus | null;
  onCredsChanged: () => void;
  dbPath: string;
  dataDir: string;
  resourcesContent: (query: Record<string, string>, rangeHeader?: string) => Promise<ResourceContentResult>;
}
