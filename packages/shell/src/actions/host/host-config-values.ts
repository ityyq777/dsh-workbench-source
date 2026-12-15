/**
 * 宿主配置项的取值与写入：类型强制、meta 文本互转、回执描述。
 *
 * 纯逻辑，不碰树：所有函数都接收调用方给的 `HostConfigItem`（来自 `host-config-items.ts`
 * 扁平出来的 `HOST_CONFIG_ITEMS`），只认声明里的字段，不认具体是哪一个配置项。
 *
 * `hostConfigSchemaProperties()` 不在这里：它要遍历整份 `HOST_CONFIG_ITEMS`，
 * 留在装配门面 `host-config-items.ts` 才不会形成两侧互相 import 的环。
 * `optionValues` 导出只给门面的 schema 生成复用，不是对外契约。
 */
import type { DatabaseSync } from "node:sqlite";
import { HOST_META_DOMAIN, metaDelete, metaGet, metaSet } from "@wb/core";
import type { HostConfigItem, HostConfigValue } from "./host-config-types.js";

export function optionValues(item: HostConfigItem): Array<string | number> {
  return (item.options || []).map((option) => option.value);
}

/** 数组型配置只接受字符串数组，逐项去重并夹到 200 项。 */
function coerceList(item: HostConfigItem, value: unknown): string[] {
  const list = Array.isArray(value) ? value : value === null || value === undefined || value === "" ? [] : [value];
  const out: string[] = [];
  for (const raw of list) {
    const text = String(raw === undefined || raw === null ? "" : raw).trim();
    if (!text) continue;
    if (!/^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$/.test(text)) throw new Error("配置项 " + item.id + " 里的 action 名不合法：" + text);
    if (!out.includes(text)) out.push(text);
  }
  if (out.length > 200) throw new Error("配置项 " + item.id + " 最多 200 项");
  return out;
}

/**
 * 把外部传入的值转成该配置项的存储形态。
 * 布尔接受 true/false 与旧开关文本；数字夹在 min–max 之间；字符串必须在 options 里。
 */
export function coerceHostConfigValue(item: HostConfigItem, value: unknown): HostConfigValue {
  if (item.type === "boolean") {
    if (typeof value === "boolean") return value;
    const text = String(value === undefined || value === null ? "" : value).trim().toLowerCase();
    if (["1", "true", "yes", "on"].includes(text)) return true;
    if (["0", "false", "no", "off", ""].includes(text)) return false;
    throw new Error("配置项 " + item.id + " 只能是 true/false");
  }
  if (item.type === "string[]") return coerceList(item, value);
  if (item.type === "string") {
    const text = String(value === undefined || value === null ? "" : value).trim();
    // 没有 options 的字符串项是自由文本（云端地址、密钥、设备名），只限长度。
    if (!optionValues(item).length) {
      if (text.length > 512) throw new Error("配置项 " + item.id + " 最多 512 个字符");
      return text;
    }
    if (!optionValues(item).map(String).includes(text)) {
      throw new Error("配置项 " + item.id + " 只能是 " + optionValues(item).join(" / "));
    }
    return text;
  }
  const num = Number(value);
  if (!Number.isFinite(num)) throw new Error("配置项 " + item.id + " 必须是数字");
  const floor = Math.floor(num);
  if (floor < item.min || floor > item.max) {
    throw new Error("配置项 " + item.id + " 必须在 " + item.min + "–" + item.max + " 之间");
  }
  if (!optionValues(item).length) return floor;
  if (!optionValues(item).includes(floor)) throw new Error("配置项 " + item.id + " 只能是 " + optionValues(item).join(" / "));
  return floor;
}

/** 从 meta 文本读回值；空字符串视为未设置，落回默认值。 */
export function readHostConfigValue(db: DatabaseSync | any, item: HostConfigItem): { value: HostConfigValue; overridden: boolean } {
  let raw = "";
  try {
    raw = metaGet(db, HOST_META_DOMAIN, item.id) ?? "";
  } catch {
    raw = "";
  }
  if (raw === "") return { value: item.defaultValue, overridden: false };
  if (item.type === "boolean") {
    const text = raw.trim().toLowerCase();
    return { value: ["1", "true", "yes", "on"].includes(text), overridden: true };
  }
  if (item.type === "string[]") {
    try {
      const parsed = JSON.parse(raw);
      return { value: coerceList(item, parsed), overridden: true };
    } catch {
      return { value: item.defaultValue, overridden: false };
    }
  }
  if (item.type === "string") {
    if (!optionValues(item).length) return { value: raw.trim(), overridden: true };
    return optionValues(item).map(String).includes(raw.trim())
      ? { value: raw.trim(), overridden: true }
      : { value: item.defaultValue, overridden: false };
  }
  const num = Number(raw);
  return Number.isFinite(num)
    ? { value: Math.min(item.max, Math.max(item.min, Math.floor(num))), overridden: true }
    : { value: item.defaultValue, overridden: false };
}

/** 值 → meta 文本；数组存 JSON，布尔存 1/0。 */
export function hostConfigText(item: HostConfigItem, value: HostConfigValue): string {
  if (item.type === "boolean") return value ? "1" : "0";
  if (item.type === "string[]") return JSON.stringify(value);
  return String(value);
}

/** 写一项配置（调用方负责事务与通知）。 */
export function writeHostConfigValue(db: DatabaseSync | any, item: HostConfigItem, value: HostConfigValue): void {
  metaSet(db, HOST_META_DOMAIN, item.id, hostConfigText(item, value));
}

/** 删一项配置覆盖（回到默认）。 */
export function resetHostConfigValue(db: DatabaseSync | any, item: HostConfigItem): void {
  metaDelete(db, HOST_META_DOMAIN, item.id);
}

/** configGet 回执里的单项声明（客户端只读这些字段，不认服务端类型名以外的实现细节）。 */
export function describeHostConfigItem(item: HostConfigItem): any {
  const out: any = {
    id: item.id,
    type: item.type,
    uiType: item.uiType,
    group: item.group,
    label: item.label,
    description: item.description,
    default: item.defaultValue,
    min: item.min,
    max: item.max,
    step: item.step,
  };
  if (item.options) out.options = item.options;
  if (item.condition) out.condition = item.condition;
  if (item.storage) out.storage = item.storage;
  return out;
}
