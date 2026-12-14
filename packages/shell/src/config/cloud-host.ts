/**
 * 云端口径的宿主态：磁盘配置重载、界面写回、切换后首轮同步与本机清空。
 * 依赖全部显式传入，便于单独验证「存盘 → 重建凭据 → 清同步进度」这条链。
 */
import { clearDatabase, clearHostFiles } from "../infra/data-clear.js";
import {
  applyCloudConfigPatch,
  cloudConfigFingerprint,
  cloudConfigStamp,
  cloudUrlForConfig,
  credsForConfig,
  loadCloudConfig,
  publicCloudConfig,
  resetCloudSync,
  saveCloudConfig,
  type CloudConfig,
} from "../infra/cloud-config.js";
import type { WbState } from "../types/host-types.js";

export interface CloudHostDeps {
  state: WbState;
  /** 工作台数据目录（WB_HOME） */
  home: string;
  /** 未配置时的默认云地址 */
  cloudDefault: string;
  log: (...args: unknown[]) => void;
  emit: (event: string, data: unknown) => void;
  listDomains: () => unknown[];
  getRunSync: () => (() => Promise<unknown>) | null;
  onScheduleChanged: () => void;
  loadCreds: () => WbState["creds"];
}

export function createCloudHostConfig(deps: CloudHostDeps) {
  const { state, home, cloudDefault, log, emit, listDomains, getRunSync, onScheduleChanged, loadCreds } = deps;
  // 云端配置可能被命令行或另一个进程改写，用文件时间戳判断内存副本是否过期。
  let cloudConfigStampValue = cloudConfigStamp(home);

  /**
   * 磁盘上的云端配置改过（命令行、真机调试、另一个进程）就重新载入，
   * 避免界面继续按旧的内存副本显示「仅本机」。返回是否发生了变化。
   */
  function reloadCloudConfigFromDisk(): boolean {
    const stamp = cloudConfigStamp(home);
    if (stamp === cloudConfigStampValue) return false;
    cloudConfigStampValue = stamp;
    const next = loadCloudConfig(home, cloudDefault, loadCreds());
    if (cloudConfigFingerprint(next) === cloudConfigFingerprint(state.cloudConfig)) return false;
    state.cloudConfig = next;
    state.cloudUrl = cloudUrlForConfig(next);
    state.creds = credsForConfig(next, loadCreds());
    try {
      resetCloudSync(state.db);
    } catch (e) {
      log("重载云端配置后清空同步进度失败", e);
    }
    emit("account-changed", { logged_in: Boolean(state.creds), mode: next.mode });
    onScheduleChanged();
    log("已重新载入磁盘上的云端配置", next.mode);
    return true;
  }

  /** 应用界面提交的云端配置：保存、重建凭据、目标变化时清空同步进度。 */
  function applyCloudConfig(body: any): Record<string, unknown> {
    const next: CloudConfig = applyCloudConfigPatch(state.cloudConfig, body);
    const changed = cloudConfigFingerprint(next) !== cloudConfigFingerprint(state.cloudConfig);
    saveCloudConfig(home, next);
    cloudConfigStampValue = cloudConfigStamp(home);
    state.cloudConfig = next;
    state.cloudUrl = cloudUrlForConfig(next);
    state.creds = credsForConfig(next, loadCreds());
    if (changed) {
      try {
        resetCloudSync(state.db);
      } catch (e) {
        log("清空同步进度失败", e);
      }
    }
    emit("account-changed", { logged_in: Boolean(state.creds), mode: next.mode });
    onScheduleChanged();
    const runSync = getRunSync();
    if (changed && state.creds && runSync) {
      void runSync().catch((e) => log("切换云端后首轮同步失败", e));
    }
    return publicCloudConfig(next);
  }

  /**
   * 配置页里「云端连接」四项的值在 cloud-config.json：读走内存副本，写走 applyCloudConfig。
   * 这样云端类型就是一个普通配置项，配置页不需要再整组换成云端设置卡。
   */
  function readValues(): Record<string, unknown> {
    return {
      "cloud.mode": state.cloudConfig.mode,
      "cloud.privateUrl": state.cloudConfig.private.url,
      "cloud.privateSecret": "",
      "cloud.deviceName": state.cloudConfig.private.deviceName,
    };
  }

  function writeValues(values: Record<string, unknown>): void {
      const patch: { mode?: string; private: Record<string, unknown> } = { private: {} };
      for (const [id, value] of Object.entries(values)) {
        if (id === "cloud.mode") patch.mode = String(value);
        else if (id === "cloud.privateUrl") patch.private.url = String(value);
        else if (id === "cloud.privateSecret" && String(value)) patch.private.secret = String(value);
        else if (id === "cloud.deviceName") patch.private.deviceName = String(value);
      }
      if (!Object.keys(patch.private).length) delete (patch as { private?: unknown }).private;
      applyCloudConfig(patch);
    
  }

  /**
   * 清空本机数据：业务表、插件配置、同步游标与云端连接全部重置到初始状态。
   * 只删行不删表，业务域持有的是同一个 DatabaseSync 句柄，清空后仍可继续写入；
   * 云端连接文件删除后回到默认「仅本机」，后台同步循环因 creds 为空自动停摆。
   */
  function clearAllData(): Record<string, unknown> {
    const result = clearDatabase(state.db);
    const files = clearHostFiles(home);
    const next = loadCloudConfig(home, cloudDefault, null);
    state.cloudConfig = next;
    state.cloudUrl = cloudUrlForConfig(next);
    state.creds = null;
    emit("account-changed", { logged_in: false, mode: next.mode });
    emit("domains-changed", listDomains());
    emit("data-cleared", { tables: result.tables, rows: result.rows });
    onScheduleChanged();
    log("已清空本机数据", result.tables + " 张表 / " + result.rows + " 行", files.join(",") || "无状态文件");
    return { ...result, files, cloud: publicCloudConfig(next) };
  }

  return { reloadCloudConfigFromDisk, applyCloudConfig, clearAllData, readValues, writeValues };
}
