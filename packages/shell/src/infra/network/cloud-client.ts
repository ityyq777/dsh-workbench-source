/**
 * 云端请求客户端：`/v1/*` 的 fetch 封装、401 刷新一次、健康探测（10s TTL 缓存）。
 *
 * 只管「怎么带令牌、怎么超时、怎么刷新」，不管具体路由：云端配置与探测在 `api-cloud.ts`，
 * 账号与设备在 `api-account.ts`，同步传输层在 `sync-core.ts`。
 */
import type { NetworkPorts } from "../../types/host-ports.js";
import type { CloudClient } from "./ports.js";

/**
 * 云端请求的默认超时。云端地址配错、或者私人云服务没起来时，TCP 会一直挂着等内核超时，
 * 页面就会一直停在加载态；所以每个云端请求都必须带 deadline，内置探测用 3s，普通数据
 * 请求给 5s。
 */
export const CLOUD_TIMEOUT_MS = 5_000;
export const CLOUD_PROBE_TIMEOUT_MS = 3_000;

/** 把超时与网络错误收敛成一句能读懂的原因，交给 /account 的 cloud_error 回显。 */
function cloudRequestError(error: unknown, timeoutMs: number): Error {
  const e = error as { name?: unknown; message?: unknown; cause?: { code?: unknown; message?: unknown } | null };
  const message = String(e?.message ?? error ?? "");
  const aborted = e?.name === "AbortError" || /abort/i.test(message);
  if (aborted) return Object.assign(new Error("cloud request timed out after " + timeoutMs + "ms"), { code: "CLOUD_TIMEOUT" });
  const cause = e?.cause ? String(e.cause.code ?? e.cause.message ?? "") : "";
  return Object.assign(new Error("cloud request failed: " + message + (cause ? " (" + cause + ")" : "")), { code: "CLOUD_UNREACHABLE" });
}

/** 建一份云端客户端；`state.creds` 的写入点只在 401 刷新这一处（登录/登出在 api-account）。 */
export function createCloudClient(ports: NetworkPorts): CloudClient {
  const { state, saveCreds } = ports;

  /**
   * 云端 fetch 封装（带 access token；401 时尝试 refresh 一次）。
   * 第四个参数是超时预算：它保证请求一定有结果，调用方拿到的要么是数据、要么是带原因的异常。
   */
  async function cloudFetch(path: string, init?: RequestInit & { json?: unknown }, retry = true, timeoutMs = CLOUD_TIMEOUT_MS): Promise<any> {
    const headers: Record<string, string> = {
      "content-type": "application/json",
      ...(init?.headers as Record<string, string>),
    };
    if (state.creds) headers.authorization = "Bearer " + state.creds.accessToken;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    let res: Response;
    try {
      res = await fetch(state.cloudUrl + path, {
        ...init,
        headers,
        body: init?.json ? JSON.stringify(init.json) : init?.body,
        signal: init?.signal ?? controller.signal,
      });
    } catch (e) {
      throw cloudRequestError(e, timeoutMs);
    } finally {
      clearTimeout(timer);
    }
    if (res.status === 401 && retry && state.creds?.refreshToken) {
      const refreshController = new AbortController();
      const refreshTimer = setTimeout(() => refreshController.abort(), timeoutMs);
      const r = await fetch(state.cloudUrl + "/v1/auth/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refresh_token: state.creds.refreshToken }),
        signal: refreshController.signal,
      }).catch((e) => { throw cloudRequestError(e, timeoutMs); }).then((x) => { clearTimeout(refreshTimer); return x; }).then((x) => x.json());
      if (r.ok) {
        state.creds = {
          accessToken: r.accessToken,
          refreshToken: r.refreshToken,
          userId: r.userId,
          deviceId: r.deviceId,
        };
        saveCreds(state.creds);
        return cloudFetch(path, init, false, timeoutMs);
      }
      state.creds = null;
      saveCreds(null);
    }
    return res.json();
  }

  /**
   * 原始 Response 版本：给业务域的 setup.cloud 用。业务域自己读状态码与字节流，
   * 宿主只负责带令牌、401 刷新一次；不设固定超时，长下载由调用方给 signal。
   */
  async function cloudRequest(path: string, init: RequestInit = {}, retry = true): Promise<Response> {
    const headers: Record<string, string> = { ...(init.headers as Record<string, string>) };
    if (state.creds) headers.authorization = "Bearer " + state.creds.accessToken;
    let res: Response;
    try {
      res = await fetch(state.cloudUrl + path, { ...init, headers });
    } catch (e) {
      throw cloudRequestError(e, CLOUD_TIMEOUT_MS);
    }
    if (res.status === 401 && retry && state.creds?.refreshToken) {
      const refreshed = await fetch(state.cloudUrl + "/v1/auth/refresh", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ refresh_token: state.creds.refreshToken }),
      })
        .then((x) => x.json())
        .catch(() => null);
      if (refreshed?.ok) {
        state.creds = {
          accessToken: refreshed.accessToken,
          refreshToken: refreshed.refreshToken,
          userId: refreshed.userId,
          deviceId: refreshed.deviceId,
        };
        saveCreds(state.creds);
        return cloudRequest(path, init, false);
      }
      state.creds = null;
      saveCreds(null);
    }
    return res;
  }

  /** 云端健康检查缓存：首页/账号页共用，避免同步事件风暴时反复探测。 */
  let cloudHealthCache: { at: number; value: Record<string, unknown> } | null = null;

  /** 轻量探测云端是否可达；结果缓存 10s，失败不抛异常。 */
  async function cloudHealth(): Promise<Record<string, unknown>> {
    const now = Date.now();
    if (cloudHealthCache && now - cloudHealthCache.at < 10_000) return cloudHealthCache.value;
    const started = now;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CLOUD_PROBE_TIMEOUT_MS);
    let value: Record<string, unknown>;
    try {
      const res = await fetch(state.cloudUrl + "/v1/health", { signal: controller.signal });
      value = {
        reachable: res.ok,
        status: res.status,
        checked_at: Date.now(),
        latency_ms: Date.now() - started,
      };
    } catch (e) {
      value = {
        reachable: false,
        status: 0,
        checked_at: Date.now(),
        latency_ms: Date.now() - started,
        error: String((e && (e as Error).message) || e),
      };
    } finally {
      clearTimeout(timer);
    }
    cloudHealthCache = { at: now, value };
    return value;
  }

  return {
    fetchJson: cloudFetch,
    request: cloudRequest,
    health: cloudHealth,
    resetHealthCache: () => {
      cloudHealthCache = null;
    },
  };
}
