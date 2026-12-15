/**
 * HTTP：`/workbench/api` 的云端配置面。
 *
 * 管这几条分支（顺序与拆分前一致）：
 *   GET /cloud/config（先从磁盘对齐再回显）、POST /cloud/config（写配置并清健康缓存）、
 *   POST /cloud/test（按草稿配置探测 /v1/health 与 /v1/me，设置页「测试连接」用）。
 */
import { actionErrorText } from "../../actions/action-output.js";
import { normalizeUrl } from "../cloud-config.js";
import { CLOUD_PROBE_TIMEOUT_MS } from "./cloud-client.js";
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理 `/cloud/*` 三条分支；返回 true 表示已回包。 */
export async function handleCloudRoutes(req: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, send, bodyOf } = req;
  const { ports, cloud } = rt;
  const { state, reloadCloudConfigFromDisk, publicCloudConfig, applyCloudConfig } = ports;

  if (p === "/cloud/config" && m === "GET") {
    // 命令行或别的进程可能刚改过配置文件，先对齐再回显。
    reloadCloudConfigFromDisk?.();
    send(200, {
      ok: true,
      ...publicCloudConfig(state.cloudConfig),
      cloud_url: state.cloudUrl,
      logged_in: Boolean(state.creds),
    });
    return true;
  }
  if (p === "/cloud/config" && m === "POST") {
    const b = await bodyOf();
    try {
      const cfg = applyCloudConfig(b);
      cloud.resetHealthCache();
      send(200, { ok: true, ...cfg });
    } catch (e) {
      send(400, { ok: false, error: actionErrorText(e) });
    }
    return true;
  }
  if (p === "/cloud/test" && m === "POST") {
    // 允许带草稿配置：设置页点“测试连接”时还没保存，必须按输入框里的地址与密钥探测，
    // 否则测的永远是上一次保存的地址。缺省才回落到已保存配置。
    const draft: any = await bodyOf().catch(() => ({}));
    const draftPrivate = (draft && draft.private) || {};
    let baseUrl = state.cloudConfig.sharedUrl;
    let token = "";
    let probeMode = state.cloudConfig.mode;
    if (draft && (draft.mode === "private" || draft.mode === "shared" || draft.mode === "none")) {
      probeMode = draft.mode;
    }
    if (probeMode === "none") {
      send(200, { ok: true, reachable: false, status: 0, mode: "none" });
      return true;
    }
    if (probeMode === "private") baseUrl = state.cloudConfig.private.url;
    if (probeMode === "private" && typeof draftPrivate.url === "string" && draftPrivate.url.trim()) {
      try {
        baseUrl = normalizeUrl(draftPrivate.url);
      } catch (e) {
        send(200, {
          ok: true,
          reachable: false,
          status: 0,
          error: actionErrorText(e),
          mode: probeMode,
          base_url: draftPrivate.url,
        });
        return true;
      }
    }
    if (probeMode === "private" && typeof draftPrivate.secret === "string" && draftPrivate.secret.trim()) {
      token = draftPrivate.secret.trim();
    } else if (probeMode === "private" && baseUrl === state.cloudConfig.private.url) {
      token = state.cloudConfig.private.secret;
    } else if (probeMode === "shared" && state.cloudConfig.mode === "shared") {
      token = state.creds?.accessToken || "";
    }
    const reasonOf = (e: unknown) => {
      const err: any = e;
      const cause = err && err.cause ? err.cause : null;
      const detail = (cause && (cause.code || cause.message)) || (err && err.message) || String(e);
      return String(detail);
    };
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), CLOUD_PROBE_TIMEOUT_MS);
    const started = Date.now();
    let health: Record<string, unknown>;
    try {
      const res = await fetch(baseUrl + "/v1/health", { signal: controller.signal });
      health = { reachable: res.ok, status: res.status, ...(res.ok ? await res.json() : {}) };
    } catch (e) {
      health = { reachable: false, status: 0, error: reasonOf(e) };
    } finally {
      clearTimeout(timer);
    }
    let account: any = null;
    if (token) {
      try {
        const res = await fetch(baseUrl + "/v1/me", {
          headers: { authorization: "Bearer " + token },
        });
        if (res.ok) account = await res.json();
        else if (res.status === 401) account = { unauthorized: true };
      } catch {
        account = null;
      }
    }
    send(200, {
      ok: true,
      ...health,
      base_url: baseUrl,
      latency_ms: Date.now() - started,
      authorized: Boolean(account && !account.unauthorized),
      unauthorized: Boolean(account && account.unauthorized),
      user: account && !account.unauthorized ? account.user : null,
      devices: account && !account.unauthorized && Array.isArray(account.devices) ? account.devices : [],
      mode: probeMode,
    });
    return true;
  }

  return false;
}
