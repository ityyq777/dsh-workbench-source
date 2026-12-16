import { randomUUID } from "node:crypto";
import { HOST_META_DOMAIN, metaGet, metaSet } from "@wb/core";
import type { DomainConfigCondition, DomainConfigItemDecl } from "@wb/sdk";
import { validateConfigConditions } from "../config/config-condition.js";
import { DEFAULT_INTERVAL_MINUTES, MAX_INTERVAL_MINUTES, MIN_INTERVAL_MINUTES, normalizeIntervalMinutes } from "../infra/sync/schedule.js";

/** 方案正文与激活指针同存一项本机元数据，写入方在事务内完成读改写。 */
const KEY = "wb.localBackupSchemes";
type Values = Record<string, unknown>;
type Scheme = { id: string; name: string; overrides: Values };
type Store = { activeId: string | null; schemes: Scheme[] };
const formats = ["zip", "json", "csv", "txt"];
/** 云端类型不是「仅本机」时才需要这些项；上下文值由云端卡按当前选中的类型提供。 */
const CLOUD_ONLY: DomainConfigCondition = { dependent_config_key: "cloud.mode", condition_value: ["private", "shared"] };
export const preferenceItems = [
  // uiType 与 labelKey 也写在声明里：表单只按声明取值与取词，不再按 id 写分支。
  { id: "backup.exportFormat", type: "select", uiType: "select", group: "backup.local", label: "默认导出格式", description: "打开备份页时预选的导出格式，可选 zip、json、csv、txt，默认 zip。只有 zip 是完整备份包、能再导入恢复；json、csv、txt 是按表拆开的只读导出，产物仍打包成 zip 并附 metadata.json，适合用表格软件查看。页内切换只对当次导出有效，不会写回这个默认值。", default: "zip", options: formats.map((value) => ({ value, labelKey: "backup_fmt_" + value })) },
  // 勾选单位是表（v2）：`域.表名`；旧值 backup.moduleIds 仍被读取，备份页按它的模块展开成表。
  { id: "backup.tableIds", type: "modules", uiType: "tables", group: "backup.local", label: "默认备份表", description: "打开备份页时默认勾选的表，元素是「域.表名」，默认 null 表示全部可备份的持久表都选中。显式保存空列表则一张都不预选；临时表、内嵌表和未声明的表不会出现在候选里，页内勾选只对当次导出有效。", default: null, maxItems: 512, itemPattern: "^[a-z][a-z0-9_-]{2,63}\\.[A-Za-z_][A-Za-z0-9_]{0,63}$" },
  { id: "backup.moduleIds", type: "modules", uiType: "modules", group: "backup.local", label: "默认备份模块（旧）", description: "旧版的默认备份模块列表，保留用于迁移。为 null 时不影响预选；是数组时按域名展开成这些模块的全部可备份表，且只在表级预选（backup.tableIds）为 null 时生效。新方案请改用「默认备份表」。", default: null, maxItems: 256, itemPattern: "^[a-zA-Z0-9][a-zA-Z0-9._-]{0,127}$" },
  // 云端相关项统一按「当前云端类型」声明：仅本机时整组不渲染（条件由宿主判定，组件不再手写分支）。
  { id: "cloud.conflictLimit", type: "number", uiType: "slider", group: "backup.cloud", label: "冲突列表条数", description: "账户页冲突清单一次请求多少条最近记录，范围 1–100 条，默认 20 条。只影响列表展示的条数，不改变冲突的保留与处置；调大能在一屏看到更多待处理冲突，返回的数据也更多。", default: 20, min: 1, max: 100, step: 1, condition: CLOUD_ONLY },
  // 同步调度三项：控制后台自动同步的时机与频率，只落本机方案，不参与云同步。
  // 两个开关默认关闭：升级后行为不变（仍是登录首轮 + 手动），需要自动同步的用户自己打开。
  { id: "cloud.syncOnStartup", type: "boolean", uiType: "switch", group: "backup.cloud", label: "启动后补同步", description: "宿主启动并就绪后是否补跑一轮同步，默认关闭。开启且已保存云端连接时，每次启动只补一次；未登录或云端类型为「仅本机」时跳过。关闭后启动不自动同步，仍可手动同步或靠循环同步。", default: false, condition: CLOUD_ONLY },
  { id: "cloud.syncLoopEnabled", type: "boolean", uiType: "switch", group: "backup.cloud", label: "循环同步", description: "是否按固定间隔在后台循环同步，默认关闭。打开后只要已登录且类型不是「仅本机」，宿主就按下面的间隔自动跑；关闭时只保留登录后的首轮同步、启动补同步与手动同步，改开关会立即重排定时器。", default: false, condition: CLOUD_ONLY },
  // 循环关闭时改间隔没有意义：条件不满足就整行不渲染（已存值保留）。
  { id: "cloud.syncIntervalMinutes", type: "number", uiType: "slider", group: "backup.cloud", label: "循环间隔（分钟）", description: "循环同步两轮之间的间隔，范围 " + MIN_INTERVAL_MINUTES + "–" + MAX_INTERVAL_MINUTES + " 分钟，默认 " + DEFAULT_INTERVAL_MINUTES + " 分钟。只有「循环同步」打开且已登录时才生效；保存后按新间隔重新计时，不会立刻补跑一轮，上一轮没结束时到点会被跳过并记下原因。", default: DEFAULT_INTERVAL_MINUTES, min: MIN_INTERVAL_MINUTES, max: MAX_INTERVAL_MINUTES, step: 1, condition: [{ dependent_config_key: "cloud.syncLoopEnabled", condition_value: true }, CLOUD_ONLY] },
];
/** 偏好项的条件同样走统一校验：非法声明在宿主启动时就失败，而不是渲染时静默失效。 */
validateConfigConditions("host-preferences", preferenceItems.map((item) => {
  const decl: DomainConfigItemDecl = {
    key: item.id,
    name: item.label,
    group: item.group,
    default: item.default,
  } as DomainConfigItemDecl;
  if (item.type === "boolean") Object.assign(decl, { uiType: "switch", valueType: "boolean" });
  else if (item.type === "select") Object.assign(decl, { uiType: "select", valueType: "string", options: (item as { options?: unknown[] }).options });
  else if (item.type === "modules") Object.assign(decl, { uiType: (item as { uiType?: string }).uiType || "modules", valueType: "string[]" });
  else Object.assign(decl, { uiType: "input", valueType: "number", min: (item as { min?: number }).min, max: (item as { max?: number }).max });
  const condition = (item as { condition?: DomainConfigItemDecl["condition"] }).condition;
  if (condition) decl.condition = condition;
  return decl;
}));
/** 这三项要驱动后台定时器，页面保存偏好后宿主得立刻按新值重排。 */
export const syncPreferenceIds = ["cloud.syncOnStartup", "cloud.syncLoopEnabled", "cloud.syncIntervalMinutes"];
type PreferenceShape = {
  id: string;
  type: string;
  description?: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: string }>;
  maxItems?: number;
  itemPattern?: string;
};
function preferenceShape(id: string): PreferenceShape | undefined {
  return preferenceItems.find(entry => entry.id === id) as unknown as PreferenceShape | undefined;
}
/**
 * configSet 输入契约里的备份偏好部分，直接从 preferenceItems 生成。
 * 约束（范围、步长、枚举、模块数量与字符规则）只在声明里写一份，校验函数与 agent 可见 schema 不会再各说各话。
 */
export function preferenceConfigSchemaProperties(): Record<string, any> {
  const properties: Record<string, any> = {};
  for (const raw of preferenceItems) {
    const item = raw as unknown as PreferenceShape;
    if (item.type === "select") properties[item.id] = { type: "string", enum: (item.options || []).map(option => option.value), description: item.description };
    else if (item.type === "boolean") properties[item.id] = { type: "boolean", description: item.description };
    else if (item.type === "number") properties[item.id] = {
      type: item.step === 1 ? "integer" : "number",
      ...(item.min !== undefined ? { minimum: item.min } : {}),
      ...(item.max !== undefined ? { maximum: item.max } : {}),
      description: item.description,
    };
    else if (item.type === "modules") properties[item.id] = {
      type: ["array", "null"],
      ...(item.maxItems !== undefined ? { maxItems: item.maxItems } : {}),
      items: { type: "string", ...(item.itemPattern ? { pattern: item.itemPattern } : {}) },
      description: item.description,
    };
  }
  return properties;
}
export function preferenceValue(id: string, raw: unknown): unknown {
  if (id === "backup.exportFormat" && typeof raw === "string" && formats.includes(raw)) return raw;
  if (id === "cloud.conflictLimit" && typeof raw === "number" && Number.isInteger(raw) && raw >= 1 && raw <= 100) return raw;
  if (id === "cloud.syncOnStartup" || id === "cloud.syncLoopEnabled") {
    const value = booleanValue(raw);
    if (value !== null) return value;
  }
  if (id === "cloud.syncIntervalMinutes") {
    const value = typeof raw === "number" ? raw : Number(raw);
    if (Number.isInteger(value) && value >= MIN_INTERVAL_MINUTES && value <= MAX_INTERVAL_MINUTES) return value;
  }
  if (id === "backup.moduleIds") {
    const shape = preferenceShape(id);
    if (raw === null) return null;
    if (shape && shape.maxItems !== undefined && shape.itemPattern &&
      Array.isArray(raw) && raw.length <= shape.maxItems &&
      raw.every(v => typeof v === "string" && new RegExp(shape.itemPattern!).test(v))) return [...new Set(raw)];
  }
  if (id === "backup.tableIds") {
    const shape = preferenceShape(id);
    if (raw === null) return null;
    if (shape && shape.maxItems !== undefined && shape.itemPattern &&
      Array.isArray(raw) && raw.length <= shape.maxItems &&
      raw.every(v => typeof v === "string" && new RegExp(shape.itemPattern!).test(v))) return [...new Set(raw)];
  }
  throw new Error("无效的宿主偏好值：" + id);
}
/** 开关偏好既接受布尔，也接受界面/agent 常见的文本写法，非法返回 null 交给调用方报错。 */
function booleanValue(raw: unknown): boolean | null {
  if (typeof raw === "boolean") return raw;
  if (raw === 1 || raw === "1" || raw === "true") return true;
  if (raw === 0 || raw === "0" || raw === "false") return false;
  return null;
}
export function loadStore(db: any): Store {
  const raw = metaGet(db, HOST_META_DOMAIN, KEY);
  return raw ? JSON.parse(raw) : { activeId: null, schemes: [] };
}
export function saveStore(db: any, store: Store) {
  metaSet(db, HOST_META_DOMAIN, KEY, JSON.stringify(store));
}
export function activeScheme(store: Store) { return store.schemes.find(s => s.id === store.activeId); }
/**
 * 主进程读同步调度配置：默认值叠加当前方案覆盖项。
 * 脏数据（手改 meta、旧版本残留）一律回落默认值，避免非法间隔让定时器永不触发。
 */
/** 偏好默认值只有 preferenceItems 一处，避免调度器和表单各写一份「默认开/关」。 */
function preferenceDefault(id: string): unknown {
  const item = preferenceItems.find((entry) => entry.id === id);
  return item ? item.default : undefined;
}
export function cloudSyncSchedule(db: any): { onStartup: boolean; loopEnabled: boolean; intervalMinutes: number } {
  const overrides = activeScheme(loadStore(db))?.overrides ?? {};
  return {
    onStartup: booleanValue(overrides["cloud.syncOnStartup"]) ?? (preferenceDefault("cloud.syncOnStartup") === true),
    loopEnabled: booleanValue(overrides["cloud.syncLoopEnabled"]) ?? (preferenceDefault("cloud.syncLoopEnabled") === true),
    intervalMinutes: normalizeIntervalMinutes(overrides["cloud.syncIntervalMinutes"] ?? DEFAULT_INTERVAL_MINUTES),
  };
}
function add(store: Store, name: string, overrides: Values) {
  const scheme = { id: randomUUID(), name, overrides: { ...overrides } };
  store.schemes.push(scheme);
  store.activeId = scheme.id;
  return scheme;
}
export function writableScheme(store: Store) { return activeScheme(store) ?? add(store, "本机配置", {}); }
export function atomic<T>(db: any, run: () => T): T {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = run();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
export function schemeActions(db: any, snapshot: () => any): Map<string, any> {
  function mutation(description: string, properties: Values, required: string[], mutate: (s: Store, a: any) => void) {
    return { description, origins: ["ui", "plugin", "agent"], input: { type: "object", properties, required, additionalProperties: false },
      execute: (args: any) => atomic(db, () => {
        const store = loadStore(db);
        mutate(store, args || {});
        saveStore(db, store);
        return snapshot();
      }) };
  }
  const id = { type: "string", minLength: 1 }, name = { type: "string", minLength: 1, maxLength: 100 };
  function scheme(store: Store, id: unknown) {
    const found = store.schemes.find(s => s.id === id);
    if (!found) throw new Error("找不到宿主配置方案");
    return found;
  }
  function title(raw: unknown) {
    if (typeof raw !== "string" || !raw.trim() || raw.length > 100) throw new Error("方案名称须为 1–100 字");
    return raw.trim();
  }
  return new Map([
    ["wb.configSchemeCreate", mutation("新建并激活本机备份偏好方案。from=current 复制当前方案，default 从默认值开始。", { name, from: { type: "string", enum: ["current", "default"] } }, ["name"], (s, a) => {
      if (a.from !== undefined && a.from !== "current" && a.from !== "default") throw new Error("未知方案来源");
      add(s, title(a.name), a.from === "default" ? {} : activeScheme(s)?.overrides ?? {});
    })],
    ["wb.configSchemeRename", mutation("重命名本机备份偏好方案。", { id, name }, ["id", "name"], (s, a) => { scheme(s, a.id).name = title(a.name); })],
    ["wb.configSchemeDelete", mutation("删除本机备份偏好方案。删除当前方案后使用默认备份偏好。", { id }, ["id"], (s, a) => {
      const found = scheme(s, a.id);
      s.schemes = s.schemes.filter(v => v !== found);
      if (s.activeId === found.id) s.activeId = null;
    })],
    ["wb.configSchemeActivate", mutation("切换本机备份偏好方案。省略 id 或传空值回到默认偏好。", { id: { type: ["string", "null"] } }, [], (s, a) => {
      s.activeId = a.id == null || a.id === "" ? null : scheme(s, a.id).id;
    })],
  ]);
}
