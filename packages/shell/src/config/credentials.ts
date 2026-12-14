/**
 * 云端凭据文件（cloud-creds.json，0600）的读写。
 * 拆成独立模块，方便宿主启动、配置重载与交付核对时共用同一套校验。
 */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { WbState } from "../types/host-types.js";

/** 读取凭据；文件缺失、损坏或字段不全一律当作未登录。 */
export function readCreds(home: string): WbState["creds"] {
  try {
    const creds = JSON.parse(readFileSync(join(home, "cloud-creds.json"), "utf8"));
    if (![creds?.accessToken, creds?.userId, creds?.deviceId].every((v) => typeof v === "string" && v.trim())) return null;
    return creds;
  } catch {
    return null;
  }
}

/** 写入或删除凭据文件；写时固定 0600。 */
export function writeCreds(home: string, creds: WbState["creds"] | null): void {
  mkdirSync(home, { recursive: true });
  if (creds) {
    writeFileSync(join(home, "cloud-creds.json"), JSON.stringify(creds), { mode: 0o600 });
  } else if (existsSync(join(home, "cloud-creds.json"))) {
    rmSync(join(home, "cloud-creds.json"));
  }
}
