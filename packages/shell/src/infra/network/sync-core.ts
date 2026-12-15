/**
 * 同步核心：`/v1/sync/*` 传输层、同步域清单、同步身份（account_user_id / sync_epoch）、
 * runSync 与进度快照。
 *
 * 路由只是它的调用方：四条 `/sync/*` 分支在 `api-sync.ts`，`/device` 与 `/sync/status`
 * 借用 `createEngine()` 取状态。这里不注册任何 HTTP 路由。
 */
import { randomUUID } from "node:crypto";
import { getSyncStateText, setSyncStateText } from "@wb/core";
import { SyncEngine, SyncHttpError, type SyncDomain, type SyncTransport } from "../../sync/sync.js";
import type { NetworkPorts } from "../../types/host-ports.js";
import type { CloudClient, SyncCore, SyncIdentity } from "./ports.js";

/** 建一份同步核心；busy 与进度快照都留在这一份实例上，等价于拆分前的模块级闭包。 */
export function createSyncCore(ports: NetworkPorts, cloud: CloudClient): SyncCore {
  const { state, clock, domains, emit, extraSyncDomains } = ports;

  /** 把 /v1/sync/* 的错误响应转成可判别的 SyncHttpError。 */
  async function syncCall(path: string, json: Record<string, unknown>): Promise<any> {
    const r = await cloud.fetchJson(path, { method: "POST", json });
    if (r && r.ok === false) {
      const code = String(r.code ?? "sync_error");
      // 409 只留给「另一台设备正在同步」；会话失效类错误走 401，宿主据此重新 open，
      // 不再像 v2 那样把会话过期的 401 当成 409 去重试树表版本。
      const status =
        code === "sync_locked" ? 409 : code.startsWith("session_") ? 401 : Number(r.status) || 400;
      throw new SyncHttpError(status, code, String(r.error ?? code), r);
    }
    return r;
  }

  const syncTransport: SyncTransport = {
    open: (protocol, deviceId) => syncCall("/v1/sync/open", { protocol, device_id: deviceId }),
    summary: (body) => syncCall("/v1/sync/summary", body),
    rows: (body) => syncCall("/v1/sync/rows", body),
    push: (body) => syncCall("/v1/sync/push", body),
    full: (body) => syncCall("/v1/sync/full", body),
    close: (body) => syncCall("/v1/sync/close", body),
  };

  function syncDomains(): SyncDomain[] {
    // 业务域之后接上宿主自己的伪域（统一配置方案）：它们不是可注册插件，
    // 但同样需要按「域 → 表」参与同步。
    const extra = typeof extraSyncDomains === "function" ? extraSyncDomains() : [];
    return [
      ...[...domains.values()].map((rec) => ({
        id: rec.def.id,
        tables: rec.def.tables,
        sync: rec.def.sync,
      })),
      ...extra,
    ];
  }

  function ensureSyncIdentity(): SyncIdentity {
    if (!state.creds) throw new Error("not logged in");
    const bound = getSyncStateText(state.db, "account_user_id");
    if (!bound) setSyncStateText(state.db, "account_user_id", state.creds.userId);
    let epoch = getSyncStateText(state.db, "sync_epoch");
    if (!epoch) {
      epoch = randomUUID();
      setSyncStateText(state.db, "sync_epoch", epoch);
    }
    return { userId: state.creds.userId, deviceId: state.creds.deviceId, epoch };
  }

  let syncBusy = false;
  // 进度快照：engine 每轮都新建，进度只能留在模块里，/sync/status 与顶栏才有同一份。
  let syncProgress: Record<string, unknown> | null = null;
  const onSyncEvent = (event: string, data: unknown): void => {
    if (event === "sync-status") syncProgress = data as Record<string, unknown>;
    emit(event, data);
  };

  async function runSync(): Promise<Record<string, unknown>> {
    if (syncBusy) return { ok: false, error: "sync already running", skipped: true };
    syncBusy = true;
    try {
      const identity = ensureSyncIdentity();
      const engine = new SyncEngine({
        db: state.db,
        domains: syncDomains(),
        transport: syncTransport,
        clock,
        userId: identity.userId,
        deviceId: identity.deviceId,
        epoch: identity.epoch,
        onEvent: onSyncEvent,
      });
      const report = await engine.run();
      return report as unknown as Record<string, unknown>;
    } finally {
      syncBusy = false;
    }
  }

  /** 未登录时身份按空串装配，与拆分前 /sync/status、/device 的写法一致。 */
  function createEngine(): SyncEngine {
    const identity = state.creds ? ensureSyncIdentity() : null;
    return new SyncEngine({
      db: state.db,
      domains: syncDomains(),
      transport: syncTransport,
      clock,
      userId: identity?.userId ?? "",
      deviceId: identity?.deviceId ?? "",
      epoch: identity?.epoch ?? "",
      onEvent: onSyncEvent,
    });
  }

  return {
    domains: syncDomains,
    ensureIdentity: ensureSyncIdentity,
    createEngine,
    run: runSync,
    busy: () => syncBusy,
    progress: () => syncProgress,
  };
}
