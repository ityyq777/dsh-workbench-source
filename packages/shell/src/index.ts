/**
 * dsh-workbench：个人工作台 DSH 宿主插件。
 *
 * 只负责平台能力：本地 SQLite、账号/同步、HTTP 桥、SSE、Workbench 工具、
 * 业务域注册中心。任务/标签/站点是独立的 DSH 插件，通过 ctx.workbench
 * 注册自己的 action 与视图，宿主不 import 它们。
 *
 * 契约要点（已验证）：named export name/inject/apply；绝不 default export
 * （cordis-plugin-loader unwrapExports 优先取 exports.default，裸函数会丢具名 inject）。
 */
import { homedir } from "node:os";
import { join } from "node:path";
import { readCreds, writeCreds } from "./config/credentials.js";
import { createClock, createMetaHandle, metaSet, openDb, setSyncStateText } from "@wb/core";
import { parseDomainRoles } from "@wb/sdk";
import { createSessionRoles } from "./session/roles.js";
import { ensureRolesSyncTable, rolesBackupDomain, rolesSyncDomain, seedRolesSync } from "./infra/roles/sync.js";
import type {
  BuiltinAutomationDecl,
  DomainActionDef,
  SearchProvider,
  WorkbenchHost,
} from "@wb/sdk";
import {
  SyncClock,
  syncModeOf,
} from "./sync/sync.js";
import { AuditLog } from "./infra/audit.js";
import { createGuardedDb } from "./infra/db-guard/index.js";
import { createMigrationGuard, type MigrationResult } from "./infra/migration/guard.js";



import type { WbState, RegisteredDomain } from "./types/host-types.js";
import { createActions, type ActionsApi } from "./actions/actions.js";
import { guardBuiltinDb } from "./infra/db-guard/builtins.js";
import {
  createAutomation,
  registerAutomationActions,
  setClock,
  HOST_AUTOMATIONS,
  HOST_AUTOMATION_DOMAIN,
  HOST_AUTOMATION_MANIFEST,
} from "./infra/automation/index.js";
import { createEventQueue, type EventQueue } from "./infra/event-queue.js";
import { CONFIG_CHANGED_TYPE, HOST_EVENT_DECLS, HOST_READY_TYPE, configChangedDecl, type ConfigChangedPayload } from "./infra/host-events-decl.js";
import { createConfigCenter } from "./config/config-center.js";
import { hostConfigBackupDomain, hostConfigSyncDomain, migrateLegacyForDomain } from "./config/config-host-domain.js";
import { createHostResources } from "./resources/service.js";
import { createHostConfigActions } from "./config/host-config-actions.js";
import { hostConfigValues, type CloudConfigBridge } from "./actions/host/host-data.js";
import { createHostReady } from "./infra/host-ready.js";
import { createDomainLifecycle } from "./infra/domains/lifecycle.js";
import { createCloudHostConfig } from "./config/cloud-host.js";
import { installHostSessionServices } from "./session/host-services.js";
import { createAgentRun, type SessionControllerPort } from "./actions/agent-run.js";
import { installNetwork } from "./infra/network.js";
import { persistentTableNames } from "./infra/data/persistence.js";
import { createSyncScheduler, type SyncScheduleStatus } from "./infra/sync/schedule.js";
import { cloudSyncSchedule } from "./actions/backup-schemes.js";
import { createSearch } from "./infra/search.js";
import { FALLBACK_CATEGORY_ID, resolveCategory } from "./infra/categories.js";
import {
  cloudUrlForConfig,
  credsForConfig,
  loadCloudConfig,
  publicCloudConfig,
} from "./infra/cloud-config.js";

export const name = "dsh-workbench";
export const inject = ["webServer", "tools", "connection"];

/** 本地库与云端配置路径（05 文档约定目录）。 */
const WB_HOME = process.env.WB_HOME ?? join(homedir(), ".dsh", "workbench");
/** 主库文件路径：设备信息卡要报体积，单独存一份避免各处拼字符串。 */
const DB_PATH = join(WB_HOME, "workbench.db");
const CLOUD_DEFAULT = process.env.WB_CLOUD_URL ?? "http://127.0.0.1:8791";

/**
 * 宿主 API 版本：业务插件用它做兼容判断，也是界面与备份 manifest 里显示的版本。
 * 必须与 packages/shell/package.json 的 version 一致（test:ownership-host 会拦）。
 */
export const SHELL_VERSION = "0.48.2";

const DOMAIN_ID_RE = /^[a-z][a-z0-9_-]{2,63}$/;
const ACTION_RE = /^[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)+$/i;

/** 就绪时序的环境变量覆盖：测试用它把窗口压到毫秒级，正式运行走默认值。 */
function envMs(name: string, fallback: number): number {
  const n = Number(process.env[name]);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

const loadCreds = () => readCreds(WB_HOME);
const saveCreds = (creds: WbState["creds"] | null) => writeCreds(WB_HOME, creds);

/** SSE 订阅者集合（UI 实时刷新）。 */
type Subscriber = (event: string, data: unknown) => void;

export function apply(ctx: any): void {
  // 云端类型先于同步：私人云端用配置里的密钥合成凭据，共享云端沿用登录令牌。
  const sharedCreds = loadCreds();
  const initialConfig = loadCloudConfig(WB_HOME, CLOUD_DEFAULT, sharedCreds);
  // 打开库时宿主自己的 logger 还没构造好（log 依赖 emit 事件链），迁移日志先攒着，log 就绪后一次性吐出。
  const bootLogs: string[] = [];
  const state: WbState = {
    db: openDb(DB_PATH, SHELL_VERSION, (message) => bootLogs.push(message)),
    creds: credsForConfig(initialConfig, sharedCreds),
    cloudUrl: cloudUrlForConfig(initialConfig),
    cloudConfig: initialConfig,
  };
  /** 业务域 setup.cloud 的原始请求入口；network 安装完成后才有值。 */
  let cloudRequestHolder: ((path: string, init?: RequestInit) => Promise<Response>) | null = null;
  const subscribers = new Set<Subscriber>();
  const domains = new Map<string, RegisteredDomain>();
  const clock = new SyncClock();
  // 配置时钟独立于 clock（SyncClock 带校准偏移）；createClock 保证同一毫秒内严格递增，否则 LWW 会把本机改动判给远端。
  const configClock = createClock();
  // 迁移守卫：每个业务域的 setup 单事务执行，失败整域回滚；最近一次结果写进宿主 meta 供界面读取。
  // 只包单域、不跨域——一个域迁移失败不能把已经成功的域也回滚掉。
  const migrationGuard = createMigrationGuard({
    db: state.db,
    dir: WB_HOME,
    log: (...args: unknown[]) => bootLogs.push(args.map(String).join(" ")),
    onRecord: (record: MigrationResult) => {
      try {
        metaSet(state.db, "wb-shell", "migration:" + record.domain, JSON.stringify(record));
      } catch (e) {
        bootLogs.push("迁移结果持久化失败 " + record.domain + " " + String(e));
      }
    },
  });

  const eventListeners = new Map<string, Set<(data: unknown) => void>>();
  const emit = (event: string, data: unknown) => {
    for (const s of subscribers) {
      try {
        s(event, data);
      } catch {
        /* 单个订阅者断开不影响其他订阅者 */
      }
    }
    for (const key of [event, "*"]) {
      const set = eventListeners.get(key);
      if (!set) continue;
      for (const listener of set) {
        try {
          listener(data);
        } catch {
          /* 单个插件监听器出错不影响其它监听器 */
        }
      }
    }
  };
  const log = (...args: unknown[]) => console.warn("[dsh-workbench]", ...args);
  // 审计日志：本机行为账本；表初始化与过期清理失败都不应影响宿主启动。
  const audit = new AuditLog(state.db, () => clock.now());
  try {
    audit.ensureSchema();
    audit.prune();
  } catch (e) {
    log("审计日志初始化失败", e);
  }
  // 宿主内建能力与插件域走同一套白名单守卫；roles 必须在建自己的表之前就拿到守卫句柄。
  const rolesDb = guardBuiltinDb(state.db, "roles", audit);
  // 角色目录要上云：业务表 user_role 没有时间戳，先补齐承载时间戳的镜像表。
  ensureRolesSyncTable(rolesDb);
  const seededRoles = seedRolesSync(rolesDb, () => clock.now());
  const sessionRoles = createSessionRoles(rolesDb, domains, emit, () => clock.now());
  ctx.on?.("agent/inbox/claimed", sessionRoles.claim);
  ctx.on?.("agent/inbox/discarded", sessionRoles.discard);
  if (seededRoles > 0) log("已补齐用户角色同步镜像 " + seededRoles + " 行");
  for (const message of bootLogs.splice(0)) log(message);

  // ── 跨域搜索：插件注册 provider，宿主只聚合，不读业务表 ──
  const searchProviders = new Map<string, SearchProvider>();
  function registerSearchProvider(provider: SearchProvider): () => void {
    const id = String(provider?.domainId || "");
    if (!id || typeof provider.search !== "function") {
      log("registerSearchProvider 参数不合法", provider);
      return () => {};
    }
    searchProviders.set(id, provider);
    return () => {
      if (searchProviders.get(id) === provider) searchProviders.delete(id);
    };
  }
  const search = createSearch(searchProviders, (...args: unknown[]) => log(...args));
  // host.agentRun 要用 DSH 的会话服务，但服务是在后面 installService 才拿到的：
  // 这里先给一个可写的持有者，action 定义通过闭包读它，拿到服务前后都能工作。
  const sessionScope: { value: SessionControllerPort | null } = { value: null };
  const agentRun = createAgentRun({ getSessionController: () => sessionScope.value });

  // 队列实例要在 createActions 之后才建（分发要用固定 plugin 来源的 invoke）：
  // 先给 action 层一个可写持有者，「事件队列」页读授权清单与重投都从这里取。
  const queueRef: { value: EventQueue | null } = { value: null };

  // ── 自动化──
  // 引擎与 19 个 automation.* action 都归宿主：action 挂 wb-shell 元 action 表，
  // 页面在宿主客户端（client/automation-page.cjs）。旧的 wb-addon-automation 插件
  // 若仍安装，下面 startAutomation 会做双跑防护，只让其中一份引擎运行。
  /** action 分发的晚绑定持有者：自动化引擎先建，invoke 由 createActions 产出。 */
  const invokeRef: { value: ActionsApi["invoke"] } = {
    value: async () => {
      throw new Error("自动化引擎在 action 分发就绪前被调用");
    },
  };
  const getSchedule = () => {
    try {
      const svc = typeof ctx.get === "function" ? ctx.get("schedule", false) : null;
      return svc && typeof svc.create === "function" ? svc : null;
    } catch {
      return null;
    }
  };
  // 自动化域的 db 层与引擎必须共用一个时钟：同一个动作在「行时间戳」和「运行记录时间戳」上
  // 各取一套 Date.now 时，同一毫秒内的先后关系会互相矛盾（db.ts 里只是兜底用的墙钟）。
  setClock(() => clock.now());
  // 本次 apply 的云端配置桥由 cloudHost 晚绑定填入；退出时清空，不跨 apply 共享模块级引用。
  const cloudConfigBridge: { value: CloudConfigBridge | null } = { value: null };
  // action 归属表要等 createActions 建好才存在；自动化引擎拿同一个闭包，不在模块级留全局。
  let actionOwnerRef: ((name: string) => string) | null = null;
  const automationDb = guardBuiltinDb(state.db, "automation", audit);
  const automation = createAutomation({
    db: automationDb,
    invoke: (name: string, args?: Record<string, unknown>) => invokeRef.value(name, args ?? {}, "plugin"),
    log,
    getSchedule,
    now: () => clock.now(),
    // 内置规则的调度状态依赖「域是否仍安装」；卸载后立刻停跑。
    // wb-shell 是宿主的规则域，不在 domains 里；不认它会让宿主的规则一拉就被判「插件已卸载」。
    hasDomain: (id: string) => id === HOST_AUTOMATION_DOMAIN || domains.has(id),
    actionOwnerOf: (name: string) => actionOwnerRef?.(name) ?? "",
    // 内置规则豁免白名单，调用另留一条可读日志（正式审计由 invoke 统一记）。
    audit: (entry: { action: string; domain: string; ok: boolean; error?: string }) =>
      log("[automation]", entry.domain, entry.action, entry.ok ? "ok" : "failed", entry.error || ""),
  });
  /** automation.* 的 DomainActionDef：先收集，再随 createActions 一起进 META_ACTIONS。 */
  const automationDefs = new Map<string, DomainActionDef>();
  registerAutomationActions(
    {
      action: (actionName: string, def: DomainActionDef) => automationDefs.set(actionName, def),
      call: (actionName: string, args?: Record<string, unknown>) => invokeRef.value(actionName, args ?? {}, "plugin"),
      db: automationDb,
      shellVersion: SHELL_VERSION,
    },
    automation,
  );

  // 同步调度器在 installNetwork 之后才建，这里先留可替换的接线点：
  // 配置保存、登录登出、云端切换、宿主就绪都通过它们触发重排或补同步。
  let reconfigureSyncSchedule: () => void = () => {};
  let hostReadyScheduleHook: (() => void) | null = null;
  // 偏好改完的收口：调度器重排 + 重拉宿主规则清单（后者带着「每 N 分钟」触发器参数，不重拉就还是旧配置）
  const onHostPreferencesChanged = () => {
    reconfigureSyncSchedule();
    void automation.pullManifest(HOST_AUTOMATION_DOMAIN);
  };

  // 统一配置中心：各业务域只声明 schema，方案与覆盖项由宿主集中存 host_config_scheme。
  // 必须先于 createActions 建好，wb.configCenter* 这组元 action 要把它一起带进分发表。
  const configDb = guardBuiltinDb(state.db, "config", audit);
  const configCenter = createConfigCenter({ db: configDb, log, now: () => configClock.now() });

  // 资源库是宿主内置能力（与事件队列、自动化同类）：表、action、同步伪域与内容出口
  // 都在 resources/service.ts 里装配，不再作为子插件安装。
  const resourcesDb = guardBuiltinDb(state.db, "resources", audit);
  const resources = createHostResources({
    db: resourcesDb,
    now: () => clock.now(),
    log,
    emit,
    configValues: () => hostConfigValues(resourcesDb, () => cloudConfigBridge.value),
    cloud: () => {
      const mode = (state.cloudConfig && state.cloudConfig.mode) || "none";
      return {
        available: () => mode !== "none" && !!state.cloudUrl && !!(state.creds && state.creds.accessToken),
        mode: () => mode,
        baseUrl: () => state.cloudUrl || "",
        fetch: (path: string, init?: RequestInit) => {
          if (typeof path !== "string" || !path.startsWith("/v1/")) return Promise.reject(new Error("只允许 /v1/ 路径"));
          if (!cloudRequestHolder) return Promise.reject(new Error("云端请求尚未就绪"));
          return cloudRequestHolder(path, init);
        },
      };
    },
  });
  resources.ensure();

  // 规则驱动的循环同步：清单 action 在它之外，宿主 action host.syncRun 要等调度器建好才有指向。
  let syncRuleRunHolder: (() => Promise<unknown>) | null = null;
  const { invoke, actionNames, installTool, schemaSnapshot, actionOwnerOf } = createActions({
    domains,
    SHELL_VERSION,
    publicInfo: (rec: RegisteredDomain) => lifecycle.publicInfo(rec),
    audit,
    clock,
    emit,
    db: state.db,
    search,
    sessionRoles,
    extraMetaActions: [
      ["host.agentRun", agentRun],
      // 宿主的规则清单 action：自动化服务在 setup 落定后调它取规则（与插件的形态完全一致）。
      [
        HOST_AUTOMATION_MANIFEST,
        {
          description: "宿主自己的内置自动化规则清单（自动化服务内部调用，界面不直接展示）",
          input: { type: "object", properties: {} },
          origins: ["plugin"],
          originsDefault: [],
          agentVisible: false,
          execute: () => {
            // 循环同步的规则随配置出现/消失：关掉「循环同步」就不该留一条空转的定时规则。
            const rules: BuiltinAutomationDecl[] = HOST_AUTOMATIONS.slice();
            const sync = cloudSyncSchedule(configDb);
            if (sync.loopEnabled) {
              rules.push({
                key: "syncLoop",
                title: "每 " + sync.intervalMinutes + " 分钟同步云端",
                description:
                  "按 cloud.syncIntervalMinutes 把本机改动推到云端、把远端变化拉回来；手动同步与启动补同步仍走原有入口，这条只负责循环那部分。",
                trigger: { kind: "interval", everyMinutes: sync.intervalMinutes },
                action: { name: "host.syncRun", args: {} },
                defaultEnabled: true,
              });
            }
            return { rules, version: SHELL_VERSION };
          },
        } as DomainActionDef,
      ],
      [
        "host.syncRun",
        {
          description: "内部：按循环同步配置跑一轮云端同步（由自动化规则 auto:wb-shell:syncLoop 调用）",
          input: { type: "object", properties: {} },
          origins: ["plugin"],
          originsDefault: [],
          agentVisible: false,
          execute: () => (syncRuleRunHolder ? syncRuleRunHolder() : { skipped: true, reason: "not-ready" }),
        } as DomainActionDef,
      ],
      ...automationDefs.entries(),
      ...resources.actions.entries(),
      ...createHostConfigActions(configCenter).entries(),
    ],
    builtinAutomations: (domainId: string) => automation.builtinCount(domainId),
    onHostPreferencesChanged,
    queueRef,
    cloudConfigBridge: () => cloudConfigBridge.value,
  });

  invokeRef.value = invoke;

  // 内置规则「只允许调用本域 action」的唯一判据：查 action 登记时的 domainId。
  // 插件、元 action、宿主内置 action 一视同仁，没有名字前缀启发式，也没有域特例。
  actionOwnerRef = actionOwnerOf;

  // 宿主自己的周期工作与插件同构：wb-shell 只登记清单 action，规则由它在拉取时返回。
  // 登记后去抖拉一次；此时宿主 action 已随 createActions 全部进表，归属校验能查表。
  try {
    automation.registerManifest({
      domainId: HOST_AUTOMATION_DOMAIN,
      domainVersion: SHELL_VERSION,
      manifestAction: HOST_AUTOMATION_MANIFEST,
    });
  } catch (e) {
    // 清单拉不到只废掉这几条宿主规则，宿主本身照常启动（与插件的处置一致）。
    log("宿主内置自动化规则清单登记失败（本次未生效）：", (e && (e as Error).message) || e);
  }

  // 宿主事件队列：push 写库即返回，订阅方的消费 action 由后台 drain 异步分发。
  // 必须在 createActions 之后建，因为分发要用它固定 plugin 来源的 invoke。
  const eventsDb = guardBuiltinDb(state.db, "events", audit);
  const eventQueue = createEventQueue({
    db: eventsDb,
    invoke,
    log,
    // 定向投递只按「已安装的域 + 它的 onEvent 入口」投，未安装的直接跳过（不落死信）。
    hasDomain: (id: string) => domains.has(id),
    resolveOnEvent: (id: string) => {
      const rec = domains.get(id);
      if (!rec) return null;
      const hit = [...rec.actions.keys()].find((name) => name.endsWith(".onEvent"));
      return hit ? { domain: id, action: hit } : null;
    },
    // 订阅查询 action 的授权边界与 onEvent 一致：必须是本域已注册、origins 恰好 ["plugin"]。
    resolveAction: (id: string, action: string) => domains.get(id)?.actions.get(action) ?? null,
  });
  queueRef.value = eventQueue;
  /** 宿主的事件声明：配置变更的收件人白名单跟着「已声明配置的域」走，不硬编码插件 id。 */
  const hostEventDecls = () => [...HOST_EVENT_DECLS, configChangedDecl(configCenter.domains())];
  // 配置变更只投给被改的那个域：持久化进事件队列，插件重启或迟投也能补上。
  configCenter.setNotify((domain, change) => {
    const payload: ConfigChangedPayload = {
      domain,
      reason: change.reason,
      itemKeys: change.itemKeys,
      activeSchemeId: configCenter.activeScheme(domain)?.id ?? null,
      activeSchemeName: configCenter.activeScheme(domain)?.name ?? null,
      at: clock.now(),
    };
    try {
      eventQueue.push(CONFIG_CHANGED_TYPE, payload, "host", hostEventDecls(), { targets: [domain] });
    } catch (error) {
      // 该域没有 onEvent 入口时整条事件被拒，配置本身已经保存成功，不能因此回滚。
      log("[config] 配置变更事件未能投递", domain, (error && (error as Error).message) || error);
    }
    // 规则清单可以跟着配置变（例如「只对启用的来源建规则」），保存后重新拉一份。
    void automation.pullManifest(domain);
  });
  const hostEvents = {
    // 宿主也是发布方：类型必须先在 HOST_EVENT_DECLS 里声明，否则直接报错，
    // 避免「宿主发了、页面的授权清单里却查不到」这种漂移。
    push: (type: string, payload?: unknown, options?: { targets?: string[] }) =>
      eventQueue.push(type, payload, "host", hostEventDecls(), options),
    stats: () => eventQueue.stats(),
  };

  // 「系统就绪」广播：静默窗口等这批插件注册完、异步 setup 落定，兜底窗口防止坏插件拖住。
  // 时间窗可被环境变量压小，仅用于测试；正式运行用默认值。
  const hostReady = createHostReady({
    domainIds: () => [...domains.keys()],
    version: SHELL_VERSION,
    publish: (payload) => {
      eventQueue.push(HOST_READY_TYPE, payload, "host", HOST_EVENT_DECLS);
      // 就绪后再补一轮同步：只在这里触发一次，调度器内部做幂等。
      try {
        hostReadyScheduleHook?.();
      } catch (error) {
        log("启动补同步触发失败", error);
      }
      // 就绪兜底对账：启动期哪一域拉清单失败（setup 外抛、异步段没落定），这里补一轮。
      void automation.pullAll();
    },
    quietMs: envMs("WB_HOST_READY_QUIET_MS", 1500),
    fallbackMs: envMs("WB_HOST_READY_FALLBACK_MS", 8000),
    log,
  });

  // 业务域注册 / setup / 备份模块统一交给 lifecycle：这里只做依赖接线，
  // publicInfo 由 action 运行时按需回调，因此先传惰性包装、后建实例。
  const lifecycle = createDomainLifecycle({
    log,
    domains,
    hostReady,
    eventQueue,
    configCenter,
    migrateLegacyForDomain,
    automation,
    state,
    shellVersion: SHELL_VERSION,
    migrationGuard,
    createGuardedDb,
    audit,
    createMetaHandle,
    invoke,
    eventListeners,
    registerSearchProvider,
    emit,
    clock,
    setSyncStateText,
    getCloudRequest: () => cloudRequestHolder,
    parseDomainRoles,
    resolveCategory,
    fallbackCategoryId: FALLBACK_CATEGORY_ID,
    syncModeOf,
    persistentTableNames,
    rolesBackupDomain,
    hostConfigBackupDomain,
    resources,
    configDb,
    rolesDb,
  });
  const { registerDomain, listDomains, backupDomains } = lifecycle;

  const host: WorkbenchHost = {
    db: state.db,
    shellVersion: SHELL_VERSION,
    registerDomain,
    bindMessageRole: sessionRoles.bindMessageRole,
    caps: { has: (id: string) => domains.has(id) },
    listDomains,
    call: (action: string, args?: Record<string, unknown>) => invoke(action, args ?? {}, "plugin"),
    invoke: (action: string, args: Record<string, unknown>, _origin?: unknown) =>
      invoke(action, args ?? {}, "plugin"),
    on: (event: string, listener: (data: unknown) => void) => {
      const key = String(event || "*");
      let set = eventListeners.get(key);
      if (!set) {
        set = new Set();
        eventListeners.set(key, set);
      }
      set.add(listener);
      return () => {
        set!.delete(listener);
      };
    },
    registerSearchProvider,
    actionNames,
    emit,
    events: hostEvents,
    log,
  };
  ctx.provide?.("workbench", host);
  eventQueue.start();
  ctx.effect?.(
    () => () => eventQueue.stop(),
    "wb-event-queue",
  );
  ctx.effect?.(
    () => () => hostReady.stop(),
    "wb-host-ready",
  );

  // 自动化的域事件触发：监听宿主统一 domain-event（{domainId,event,data}），
  // 与插件版 api.on("domain-event") 等价；监听器出错不影响其它监听器。
  {
    const key = "domain-event";
    let set = eventListeners.get(key);
    if (!set) {
      set = new Set();
      eventListeners.set(key, set);
    }
    set.add((data: unknown) => {
      try {
        automation.onEvent(data);
      } catch (e) {
        log("自动化事件触发失败", e);
      }
    });
  }

  // 引擎启动 + 共存检查：业务插件是在宿主 apply 之后才注册域的，所以延迟一拍再确认
  // 旧插件是否仍安装。两套自动化现在各用各的 action 名（host.automation.* 对 automation.*）
  // 与各自的表（host_automation_* 对 automation_*），可以同时运行，不再互相停引擎。
  automation.start();
  ctx.effect?.(
    () => () => automation.stop(),
    "wb-automation",
  );
  {
    const timer = setTimeout(() => {
      if (domains.has("wb-addon-automation")) {
        log(
          "检测到同时安装了自动化插件（wb-addon-automation 域）：两套自动化共存，" +
            "插件规则由插件引擎执行、宿主规则由宿主引擎执行，各自只读写自己的表",
        );
        return;
      }
      log("automation 已内化为宿主能力", SHELL_VERSION);
    }, 4000);
    if (typeof timer.unref === "function") timer.unref();
  }

  installHostSessionServices({ ctx, log, sessionScope, sessionRoles });

  // 切换云端后要立刻首轮同步，但 runSync 由 installNetwork 返回，用占位函数打破循环引用。
  let runSyncHolder: (() => Promise<unknown>) | null = null;
  const cloudHost = createCloudHostConfig({
    state,
    home: WB_HOME,
    cloudDefault: CLOUD_DEFAULT,
    log,
    emit,
    listDomains,
    getRunSync: () => runSyncHolder,
    onScheduleChanged: () => reconfigureSyncSchedule(),
    loadCreds,
  });
  const { reloadCloudConfigFromDisk, applyCloudConfig, clearAllData } = cloudHost;
  cloudConfigBridge.value = { read: cloudHost.readValues, write: cloudHost.writeValues };

  const syncScheduleStatus: { get: () => SyncScheduleStatus | null } = { get: () => null };
  const { runSync, cloudRequest } = installNetwork({ ctx, state, saveCreds, clock, domains, emit, subscribers, listDomains, SHELL_VERSION, sessionRoles, audit, backupDomains, actionNames, invoke, log, schemaSnapshot, applyCloudConfig, reloadCloudConfigFromDisk, publicCloudConfig, clearAllData, resourcesContent: (query: any, range?: string) => resources.readContent(query, range), extraSyncDomains: () => [hostConfigSyncDomain(configCenter), rolesSyncDomain(rolesDb), resources.syncDomain()], getSyncSchedule: () => syncScheduleStatus.get(), onCredsChanged: () => reconfigureSyncSchedule(), dbPath: DB_PATH, dataDir: WB_HOME });
  runSyncHolder = runSync;
  installTool(ctx);

  // ── 同步调度：启动补同步 + 可开关的循环同步 + 可调间隔（配置见「云端」偏好） ──
  // 间隔与开关都来自本机配置方案；配置一改就重建定时器，不需要重启宿主。
  const scheduler = createSyncScheduler({
    // 循环那一段交给自动化规则：调度器只算 next_run_at 给界面看，不再自建定时器。
    ruleDriven: true,
    readConfig: () => cloudSyncSchedule(configDb),
    canSync: () => Boolean(state.creds),
    run: () => runSync(),
    onChange: (status) => emit("sync-status", status),
    log: (message: string, detail?: unknown) => log(message, detail),
  });
  cloudRequestHolder = (path, init) => cloudRequest(path, init);
  const resourcesRuntime = resources.start();
  syncScheduleStatus.get = () => scheduler.status();
  syncRuleRunHolder = () => scheduler.runInterval();
  reconfigureSyncSchedule = () => scheduler.reconfigure();
  hostReadyScheduleHook = () => scheduler.onHostReady();
  scheduler.start();
  ctx.effect?.(
    () => () => {
      scheduler.stop();
      resourcesRuntime.stop(); // 先停资源库定时器，再逐域 dispose：否则重载后旧定时器还会对已关闭的库调 drain
      actionOwnerRef = null;
      cloudConfigBridge.value = null;
      for (const rec of domains.values()) {
        try {
          rec.dispose?.();
        } catch {
          /* ignore */
        }
      }
      domains.clear();
    },
    "wb-sync-loop",
  );
}
