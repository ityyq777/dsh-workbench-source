/**
 * 业务域生命周期：注册、单事务 setup、公开信息与备份模块。
 * 从宿主的 apply() 里剥离出来，闭包依赖全部经 deps 显式传入，
 * 方便单独核对「注册 → 迁移 → 备份」这条链路。
 */
import type {
  ActionOrigin,
  DomainActionDef,
  DomainDef,
  DomainPublicInfo,
  DomainSetupApi,
} from "@wb/sdk";
import type { BackupDomain } from "../backup.js";
import type { RegisteredDomain, WbState } from "../../types/host-types.js";

const DOMAIN_ID_RE = /^[a-z][a-z0-9_-]{2,63}$/;
const ACTION_RE = /^[a-z][a-z0-9_-]*(?:\.[a-z][a-z0-9_-]*)+$/i;

/** 生命周期用到的宿主闭包依赖；字段类型按调用点收窄，内部实现保持原样。 */
export interface DomainLifecycleDeps {
  log: (...args: unknown[]) => void;
  domains: Map<string, RegisteredDomain>;
  hostReady: any;
  eventQueue: any;
  configCenter: any;
  migrateLegacyForDomain: (center: any, db: any, domainId: string) => void;
  automation: any;
  state: WbState;
  shellVersion: string;
  migrationGuard: any;
  createGuardedDb: any;
  audit: any;
  createMetaHandle: (db: any, domainId: string) => any;
  invoke: (action: string, args: Record<string, unknown>, origin: ActionOrigin) => any;
  eventListeners: Map<string, Set<(data: unknown) => void>>;
  registerSearchProvider: any;
  emit: (event: string, data: unknown) => void;
  clock: { now(): number };
  setSyncStateText: (db: any, key: string, value: string) => void;
  getCloudRequest: () => ((path: string, init?: RequestInit) => Promise<Response>) | null;
  parseDomainRoles: any;
  resolveCategory: any;
  fallbackCategoryId: string;
  syncModeOf: any;
  persistentTableNames: any;
  rolesBackupDomain: any;
  hostConfigBackupDomain: any;
  resources: any;
  /** 宿主内建域的受守卫句柄：备份导出与导入同样受表白名单约束。 */
  configDb: any;
  rolesDb: any;
}

export function createDomainLifecycle(deps: DomainLifecycleDeps) {
  const {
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
    getCloudRequest,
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
  } = deps;

  function publicInfo(rec: RegisteredDomain): DomainPublicInfo {
    return {
      id: rec.def.id,
      title: rec.def.title,
      category: rec.category,
      description: rec.def.description,
      version: rec.def.version,
      enabled: rec.error === null,
      error: rec.error,
      // tables 保持「表名数组」这个老口径；声明对象形式统一在 tableDefs 里给出。
      tables: (rec.def.tables ?? []).map((t: any) => (typeof t === "string" ? t : t?.name)).filter(Boolean),
      tableDefs: (rec.def.tables ?? [])
        .map((t: any) => (typeof t === "string" ? { name: t } : t))
        .filter((t: any) => t && t.name),
      views: rec.def.views ?? [],
      slots: rec.def.slots ?? [],
      slotHosts: rec.def.slotHosts ?? [],
      sync: {
        // 回退口径同样只认持久表：临时表/未声明表不在这里冒充成待同步表。
        // mode 是从策略 kind 派生的兼容值（whole→tree，其余→row），声明侧以 strategy 为准。
        tables:
          rec.def.sync?.tables?.map((t: any) => ({ name: t.name, mode: syncModeOf(t) })) ??
          [...persistentTableNames(rec.def.tables)].map((name) => ({ name, mode: "row" as const })),
      },
      backup: {
        export: typeof rec.def.exportData === "function",
        import: typeof rec.def.importData === "function",
      },
      // 迁移失败/成功的最近一次结果：插件页与插件列表据此显示原因、给「重试」入口。
      migration: migrationGuard.status(rec.def.id),
      // 配置已被宿主接管：客户端据此隐藏插件自带的配置视图（宿主配置页统一渲染）。
      hostConfig: configCenter.has(rec.def.id)
        ? {
            declared: true,
            groups: configCenter.decl(rec.def.id)?.groups.length ?? 0,
            items: configCenter.decl(rec.def.id)?.items.length ?? 0,
            localOnly: configCenter.decl(rec.def.id)?.localOnly === true,
          }
        : undefined,
    };
  }

  /**
   * 在一个事务里跑业务域 setup（结构迁移都发生在这一步）。
   * - 同步失败：整域回滚、rec.error 记原因，异常不外抛——其它域照常启动。
   * - 异步 setup：同步段在事务内提交；异步段失败只补记状态，明确「已提交的结构无法回滚」。
   */
  function runDomainSetup(rec: RegisteredDomain): void {
    const api = rec.setupApi;
    if (!api) return;
    rec.error = null;
    // 规则清单要等 setup 把自己的 action 注册进表之后才拉得到，所以每个落定点都补一次。
    const pullManifest = () => {
      if (!rec.def.automations) return;
      void automation.pullManifest(rec.def.id);
    };
    try {
      const result = migrationGuard.run(rec.def.id, "setup", () => rec.def.setup?.(api));
      if (result && typeof (result as Promise<unknown>).then === "function") {
        // 异步 setup 也是「还没装完」：就绪窗口要等它落定，兜底窗口照旧计时。
        hostReady.setupStarted();
        void (result as Promise<void | (() => void)>)
          .then((dispose) => {
            if (typeof dispose === "function") rec.dispose = dispose;
            pullManifest();
            hostReady.setupSettled();
            emit("domains-changed", listDomains());
          })
          .catch((e) => {
            rec.error = String((e && (e as Error).message) || e);
            migrationGuard.recordFailure(rec.def.id, "setup-async", e);
            log("业务域异步初始化失败", rec.def.id, e);
            pullManifest();
            hostReady.setupSettled();
            emit("domains-changed", listDomains());
          });
      } else if (typeof result === "function") {
        rec.dispose = result;
        pullManifest();
      } else {
        // 同步 setup 没有返回 dispose：它已经跑完，action 全部在表里了。
        pullManifest();
      }
    } catch (e) {
      rec.error = String((e && (e as Error).message) || e);
      log("业务域初始化失败（本域迁移已回滚）", rec.def.id, e);
    }
  }

  function registerAction(rec: RegisteredDomain, action: string, def: DomainActionDef): void {
    if (!ACTION_RE.test(action)) {
      throw new Error("非法 action 名（应形如 tasks.list）：" + action);
    }
    rec.actions.set(action, def);
  }

  function registerDomain(def: DomainDef): () => void {
    const domainId = String((def && def.id) || "");
    if (!def || !DOMAIN_ID_RE.test(domainId)) {
      log("registerDomain 非法 id", def && def.id);
      return () => {};
    }
    // 业务域 id 一律 wb-addon-<name>：声明含糊会让 action 归属、插槽归属与跨插件探测都失去锚点，
    // 因此显式告警一次；但保持原有的静默忽略行为（返回 noop），不打断插件加载。
    if (!domainId.startsWith("wb-addon-")) {
      log("registerDomain 非法 id（业务域 id 必须以 wb-addon- 开头）", domainId);
      return () => {};
    }
    if (domains.has(def.id)) {
      log("业务域已注册，忽略重复注册", def.id);
      return () => {};
    }
    // 栏目只做归组：未声明 / 空串 / 未知 id 落兜底栏目并打一条日志，不阻断注册。
    const category = resolveCategory(def.category);
    if (category.status === "missing") {
      log("业务域未声明首页栏目，已归入兜底栏目", def.id, FALLBACK_CATEGORY_ID);
    } else if (category.status === "unknown") {
      log("业务域声明了未知栏目 id，已归入兜底栏目", def.id, category.declared, "→", FALLBACK_CATEGORY_ID);
    }
    def = { ...def, roles: parseDomainRoles(def.id, def.roles) };
    const rec: RegisteredDomain = { def, category: category.id, actions: new Map(), hooks: new Map(), error: null, dispose: null, migration: null };
    domains.set(def.id, rec);
    // 有域注册就把就绪窗口往后推：连续注册的插件算一批，晚到的也能等上。
    hostReady.touch();
    // 静态订阅数组已整体移除（破坏性变更，无兼容期）：声明即报错，避免插件误以为还在生效。
    if ((def.events as { subscriptions?: unknown } | undefined)?.subscriptions !== undefined) {
      throw new Error(
        "DomainDef.events.subscriptions 已移除（破坏性变更，无兼容期）：" +
          def.id +
          " 请改用 DomainDef.events.subscriptionAction 声明订阅查询 action",
      );
    }
    // 声明即登记：定向类型从这里能被认出（定向投递白名单与观测面回传 mode/targets 都要用）。
    eventQueue.declare(def.id, def.events?.publishes);
    // 订阅改成运行时查询：登记本域的订阅查询入口，drain 时每轮问一次。
    eventQueue.declareSubscriptionQuery(def.id, def.events?.subscriptionAction);
    // 统一配置：声明即登记。旧 `<domain>_config_scheme` 表里的方案先幂等搬进 host_config_scheme，
    // 插件在 setup 里读 api.config.values() 就能直接看到升级前的配置。
    if (def.config) {
      try {
        configCenter.register(def.id, def.config);
        migrateLegacyForDomain(configCenter, state.db, def.id);
      } catch (e) {
        // 声明写错只废掉这个域的配置能力，不影响插件其它功能（与内置规则的处置一致）。
        log("业务域配置声明注册失败（该域配置页不可用）：", def.id, (e && (e as Error).message) || e);
      }
    }
    // 静态规则数组已整体移除（破坏性变更，无兼容期）：声明即报错，避免插件以为规则还在生效。
    if (Array.isArray(def.automations)) {
      throw new Error(
        "DomainDef.automations 已改为规则清单指针（破坏性变更，无兼容期）：" +
          def.id +
          " 请改成 { manifestAction: \"<本域查询 action>\" }，由该 action 返回 { rules: [...] }",
      );
    }
    // 声明即登记指针：真正的规则要等 setup 落定后由清单 action 给出（见 runDomainSetup）。
    if (def.automations && typeof def.automations === "object") {
      const manifestAction = String((def.automations as { manifestAction?: unknown }).manifestAction || "");
      if (!manifestAction) {
        throw new Error("DomainDef.automations.manifestAction 不能为空：" + def.id + " 需要指向本域的规则清单 action");
      }
      try {
        automation.registerManifest({
          domainId: def.id,
          domainVersion: def.version,
          manifestAction,
          subscriptionAction: def.events?.subscriptionAction,
        });
      } catch (e) {
        log("内置自动化规则清单登记失败（该域规则未生效）：", def.id, (e && (e as Error).message) || e);
      }
    }

    const setupApi: DomainSetupApi = {
      addon: { id: def.id, version: def.version, dir: "" },
      // 插件拿到的不是裸句柄：内层按 tables / sharedTables 白名单过滤跨域读写（db-guard），
      // 外层是迁移守卫——破坏性 SQL 首次出现前留快照，事务内的 VACUUM INTO 改写为 serialize。
      db: migrationGuard.wrap(def.id, createGuardedDb(state.db, def, { audit, actor: "plugin" })),
      shellVersion: SHELL_VERSION,
      // 包 id→域 id 的映射由宿主负责；插件只拿完整域 id 问 caps.has。
      caps: { has: (id: string) => domains.has(id) },
      config: configCenter.api(def.id),
      // meta 句柄的 domain 在这里固化成完整包名：插件拿到句柄也改不了归属，跨域读写结构上不可能。
      meta: createMetaHandle(state.db, def.id),
      action: (name: string, actionDef: DomainActionDef) => registerAction(rec, name, actionDef),
      tool: (name: string, actionDef: DomainActionDef) => registerAction(rec, name, actionDef),
      call: (action: string, args?: Record<string, unknown>) =>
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
      registerHook: (name: string, handler) => {
        if (!/^[a-z][a-z0-9_-]{1,40}$/.test(String(name || ""))) {
          throw new Error("非法 hook 名（小写字母开头，允许数字/_/-）：" + name);
        }
        rec.hooks.set(String(name), handler);
      },
      registerSearchProvider,
      emit: (event: string, data?: unknown) => emit("domain-event", { domainId: def.id, event, data: data ?? null }),
      events: {
        // 发布以 DomainDef.events.publishes 为授权清单：没声明直接报错。
        // 订阅不走 setup：订阅集合由 DomainDef.events.subscriptionAction 在每轮 drain 时回答，
        // 宿主统一投到本域唯一的 `<前缀>.onEvent`，插件按事件的 type 自己分派。
        push: (type: string, payload?: unknown, options?: { targets?: string[] }) =>
          eventQueue.push(type, payload, def.id, def.events?.publishes, options),
        stats: () => eventQueue.stats(),
      },
      now: () => clock.now(),
      markSyncDirty: (table?: string) => {
        if (table) setSyncStateText(state.db, "dirty:" + def.id + ":" + table, String(clock.now()));
      },
      log: (...args: unknown[]) => log("[" + def.id + "]", ...args),
      cloud: {
        available: () =>
          state.cloudConfig.mode !== "none" && Boolean(state.cloudUrl) && Boolean(state.creds?.accessToken),
        mode: () => state.cloudConfig.mode,
        baseUrl: () => state.cloudUrl,
        fetch: (path: string, init?: RequestInit) => {
          if (!path.startsWith("/v1/")) return Promise.reject(new Error("cloud.fetch 只接受 /v1/ 开头的路径"));
          if (!getCloudRequest()) return Promise.reject(new Error("云端请求尚未就绪"));
          return getCloudRequest()!(path, init);
        },
      },
    };

    // 「重试」要能重跑同一个 setup，但不重复注册 action / 配置，所以把上下文留在 rec 上。
    rec.setupApi = setupApi;
    runDomainSetup(rec);

    emit("domains-changed", listDomains());
    return () => {
      const live = domains.get(def.id);
      if (live !== rec) return;
      try {
        rec.dispose?.();
      } catch (e) {
        log("业务域清理失败", def.id, e);
      }
      // 内置规则随域卸载停调度（行保留，重装后同 key 幂等接回）。
      automation.unregisterManifest(def.id);
      domains.delete(def.id);
      emit("domains-changed", listDomains());
    };
  }

  function listDomains(): DomainPublicInfo[] {
    return [...domains.values()].map(publicInfo);
  }

  function backupDomains(): BackupDomain[] {
    const out: BackupDomain[] = [...domains.values()].map((rec) => ({
      def: rec.def,
      enabled: rec.error === null,
      error: rec.error,
    }));
    // 自动化内化后不再有独立域，但规则要跟着备份走：补一个宿主内置的导出模块。
    // 模块 id 用 wb-shell（与宿主元 action 域名一致）；旧备份里的 wb-addon-automation
    // 模块在导入侧按别名映射到这里，规则不会丢。
    out.push({
      def: automationBackupDomain(),
      enabled: true,
      error: null,
    });
    // 统一配置方案同样跟着备份走：宿主平台表不属于任何业务域，只能由宿主自己补模块。
    out.push({
      def: hostConfigBackupDomain(configDb, configCenter),
      enabled: true,
      error: null,
    });
    // 用户角色目录也是宿主平台表：跟着备份走，session 里选中的角色仍留本机。
    out.push({
      def: rolesBackupDomain(rolesDb, () => clock.now()),
      enabled: true,
      error: null,
    });

    // 资源库同样是宿主内置伪域：目录树与元数据随备份走，字节不进备份。
    out.push({
      def: resources.backupDomain(),
      enabled: true,
      error: null,
    });
    return out;
  }

  /** 宿主内置「自动化」备份模块：只导出规则，运行记录留在本机。 */
  function automationBackupDomain(): DomainDef {
    return {
      id: "wb-shell",
      title: "自动化",
      description: "定时、域事件或手动触发白名单 action；规则随备份迁移，运行记录只在本机",
      version: SHELL_VERSION,
      category: "auto",
      // 按表备份后重新定口径：规则与内置覆盖进备份（持久），运行记录只在本机（临时）。
      tables: [
        { name: "host_automation_rule", persistence: "persistent" as const, backupKey: "rules", label: "自动化规则" },
        { name: "host_automation_run", persistence: "ephemeral" as const, label: "自动化运行记录" },
        { name: "host_automation_meta", persistence: "persistent" as const, backupKey: "builtin", label: "自动化设置" },
      ],
      sync: { tables: [] },
      exportData: () => automation.exportData(),
      importData: (payload: string | Record<string, unknown>) => automation.importData(payload),
    } as unknown as DomainDef;
  }

  return { publicInfo, registerDomain, listDomains, backupDomains };
}
