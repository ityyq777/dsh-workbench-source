/**
 * HTTP：`/workbench/api` 的账号与设备面。
 *
 * 管这几条分支（顺序与拆分前一致）：
 *   GET /account（登录态 + 云端可达性）、GET /device（只读本机组装）、
 *   POST /account/login（共享云端登录/注册，成功后清健康缓存并补一轮同步）、
 *   POST /account/logout（私人云端不允许退出，其余清凭据）。
 * 凭据写入点只有这里与 cloud-client 的 401 刷新两处。
 */
import { hostname } from "node:os";
import { actionErrorText } from "../../actions/action-output.js";
import { buildDeviceInfo } from "../device/info.js";
import { CLOUD_PROBE_TIMEOUT_MS } from "./cloud-client.js";
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理 `/account*` 与 `/device`；返回 true 表示已回包。 */
export async function handleAccountRoutes(req: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, send, bodyOf } = req;
  const { ports, cloud, sync } = rt;
  const { state, saveCreds, emit, log, onCredsChanged, SHELL_VERSION, dbPath, dataDir } = ports;

  if (p === "/account" && m === "GET") {
    ports.reloadCloudConfigFromDisk?.();
    // 云端连不上不等于「没配置云端」：类型照已保存的配置回显，另用 cloud_reachable
    // 说明这一轮探测结果，界面才能区分「仅本机」与「私人云端但服务没起来」。
    const cloudMode = state.cloudConfig.mode;
    if (!state.creds) {
      send(200, { ok: true, logged_in: false, mode: cloudMode, cloud_reachable: null });
      return true;
    }
    try {
      const me = await cloud.fetchJson("/v1/me", undefined, true, CLOUD_PROBE_TIMEOUT_MS);
      send(200, { ok: true, logged_in: true, mode: cloudMode, cloud_reachable: true, user: me.user, devices: me.devices });
    }
    catch (e) {
      send(200, {
        ok: true,
        logged_in: false,
        mode: cloudMode,
        cloud_reachable: false,
        cloud_error: actionErrorText(e),
      });
    }
    return true;
  }
  if (p === "/device" && m === "GET") {
    // 只读本机、不探测云端：云端连不上时这张卡仍要能说清「这台机器是谁」。
    // 字段由 buildDeviceInfo 逐个挑，密钥/令牌一律不进入返回体。
    const status = sync.createEngine().status();
    send(200, buildDeviceInfo({
      db: state.db,
      dbPath: String(dbPath ?? ""),
      dataDir: String(dataDir ?? ""),
      shellVersion: SHELL_VERSION,
      cloudConfig: state.cloudConfig,
      creds: state.creds ? { userId: state.creds.userId, deviceId: state.creds.deviceId } : null,
      sync: status,
      hostname: hostname(),
      env: process.env,
    }));
    return true;
  }
  if (p === "/account/login" && m === "POST") {
    if (state.cloudConfig.mode !== "shared") {
      send(400, { ok: false, error: "当前云端类型不是共享云端" });
      return true;
    }
    const b = await bodyOf();
    const deviceId = state.creds?.deviceId ?? "shell-" + Math.random().toString(36).slice(2, 10);
    const resp = await cloud.fetchJson(b.signup ? "/v1/auth/signup" : "/v1/auth/login", {
      method: "POST",
      json: { email: b.email, password: b.password, device_id: deviceId, device_name: "DSH Web" },
    });
    if (resp.ok) {
      state.creds = {
        accessToken: resp.accessToken,
        refreshToken: resp.refreshToken,
        userId: resp.userId,
        deviceId: resp.deviceId,
      };
      saveCreds(state.creds);
      cloud.resetHealthCache();
      emit("account-changed", { logged_in: true });
      onCredsChanged?.();
      void sync.run().catch((e) => log("登录后首轮同步失败", e));
    }
    send(resp.ok ? 200 : 401, resp);
    return true;
  }
  if (p === "/account/logout" && m === "POST") {
    if (state.cloudConfig.mode === "private") {
      send(400, { ok: false, error: "私人云端不需要退出登录，请在云端设置中停用" });
      return true;
    }
    state.creds = null;
    saveCreds(null);
    cloud.resetHealthCache();
    emit("account-changed", { logged_in: false });
    onCredsChanged?.();
    send(200, { ok: true });
    return true;
  }

  return false;
}
