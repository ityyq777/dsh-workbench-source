/**
 * 内置自动化规则的内存注册表。
 *
 * 规则定义不是用户数据，也不在注册阶段随 `DomainDef` 一起送来：域只登记
 * **一个清单 action 的名字**（`DomainDef.automations.manifestAction`），
 * 自动化服务在 `setup` 落定后调它，拿回这一版的规则清单。这样定义可以随配置、
 * 随数据变化，而动作归属校验也能在 action 注册表填满之后**查表**得出，
 * 不必再靠名字前缀猜（详见 docs/架构文档/21-自动化规则注册解耦方案.md）。
 *
 * 定义只活在内存（重启后由各域重新拉取），运行记录仍然落库，rule_id 用合成 id
 * `auto:{domainId}:{key}`。这里只做内存里的数据与调度时间，不认识 SQL：
 *  - 清单校验、用户覆盖（启停/参数）的持久化在 builtin.ts；
 *  - 拉取清单的时序与并发在 engine.ts；
 *  - 到点执行在 exec-action.ts，执行器通过 patchRuntime 回写最近状态与下次时间。
 */

import type { AutomationRule } from "./db.js";
import { nextAt } from "./rule.js";

/** 一条声明在内存里的定义部分（不含用户覆盖与运行状态）。 */
export interface BuiltinDeclRuntime {
  key: string;
  title: string;
  description: string;
  triggerType: string;
  triggerConfig: any;
  actionName: string;
  actionArgs: Record<string, unknown>;
  condition: unknown;
  defaultEnabled: boolean;
  editableArgs: boolean;
}

/** 清单拉取状态：域已登记指针，但还没有成功拉过。 */
export type ManifestPullState = "pending" | "ok" | "failed";

interface DomainEntry {
  domainId: string;
  /** 清单 action 名（域在注册阶段只声明这一个名字）。 */
  manifestAction: string;
  /** 声明方版本（清单返回时核对，用于提示「内置规则已更新」）。 */
  version: string;
  /** 声明了订阅查询 action 的域才允许事件触发。 */
  subscriptionAction: string;
  /** key → 声明定义；顺序即清单返回顺序。 */
  decls: Map<string, BuiltinDeclRuntime>;
  /** 因声明消失被停用的 key → 原本的启用状态（声明回来时恢复）。 */
  paused: Record<string, boolean>;
  /** 域已注销（dispose 时显式标记）：规则保留在内存里（页面标「插件已卸载」），但不再调度。 */
  uninstalled: boolean;
  pullState: ManifestPullState;
  pulledAt: number;
  lastError: string;
}

/** 域注册表：domainId → 该域的清单指针与声明。 */
const domains = new Map<string, DomainEntry>();

/** 规则表：合成 id → 规则（含用户覆盖后的启用状态与运行状态）。 */
const rules = new Map<string, AutomationRule>();

/** 合成 id：auto:{domainId}:{key}。 */
export function builtinRuleId(domainId: string, key: string): string {
  return "auto:" + domainId + ":" + key;
}

/** 内置规则的 id 是否属于本注册表。 */
export function isBuiltinId(id: unknown): boolean {
  return String(id || "").startsWith("auto:");
}

/** 某条声明当前的规则对象（没有返回 null）。 */
export function getRule(id: unknown): AutomationRule | null {
  const rule = rules.get(String(id || ""));
  return rule ? Object.assign({}, rule) : null;
}

/** 全部内置规则（拷贝，调用方可自由排序）。 */
export function listRules(): AutomationRule[] {
  return [...rules.values()].map((rule) => Object.assign({}, rule));
}

/** 某域的内置规则条数（能力目录展示用）。 */
export function countRules(domainId: string): number {
  let n = 0;
  for (const rule of rules.values()) if (rule.ownerDomain === domainId) n += 1;
  return n;
}

/** 某域是否已注销（页面状态判断用）。 */
export function isUninstalled(domainId: string): boolean {
  const entry = domains.get(String(domainId || ""));
  return Boolean(entry && entry.uninstalled);
}

/** 某域当前登记的定义 key 清单。 */
export function declaredKeys(domainId: string): string[] {
  const entry = domains.get(String(domainId || ""));
  return entry ? [...entry.decls.keys()] : [];
}

/** 某域声明的插件版本（用于提示「内置规则已更新」）。 */
export function declaredVersion(domainId: string): string {
  const entry = domains.get(String(domainId || ""));
  return entry ? entry.version : "";
}

/** 某条声明的 editableArgs（用户能不能改参数）。 */
export function editableArgsOf(domainId: string, key: string): boolean {
  const entry = domains.get(String(domainId || ""));
  const decl = entry && entry.decls.get(String(key || ""));
  return Boolean(decl && decl.editableArgs);
}

/**
 * 登记（或刷新）一个域的清单指针。
 *
 * 注册阶段只做这一件事：**不调 action、不校验规则内容**（那一刻本域 action 还没登记）。
 * 指针变化时把状态打回 pending，旧声明留到新一轮拉取成功再整体替换——
 * 拉取失败不能让页面上的规则凭空消失。
 */
export function setManifestPointer(input: {
  domainId: string;
  manifestAction: string;
  version: string;
  subscriptionAction?: string;
}): { domainId: string; action: string; previous: string } {
  const domainId = String(input.domainId || "");
  const action = String(input.manifestAction || "");
  const previous = domains.get(domainId);
  const changed = Boolean(previous && previous.manifestAction !== action);
  const entry: DomainEntry = previous
    ? previous
    : {
        domainId,
        manifestAction: action,
        version: "",
        subscriptionAction: "",
        decls: new Map(),
        paused: {},
        uninstalled: false,
        pullState: "pending",
        pulledAt: 0,
        lastError: "",
      };
  entry.manifestAction = action;
  entry.version = String(input.version || "");
  entry.subscriptionAction = String(input.subscriptionAction || "");
  // 重新登记等于域又出现了：卸载标记与上一轮错误都要清掉。
  entry.uninstalled = false;
  if (changed) {
    entry.pullState = "pending";
    entry.lastError = "";
  }
  domains.set(domainId, entry);
  return { domainId, action, previous: previous ? previous.manifestAction : "" };
}

/** 某域登记的清单指针（没登记返回 null）。 */
export function manifestOf(domainId: string): { action: string; version: string; subscriptionAction: string } | null {
  const entry = domains.get(String(domainId || ""));
  if (!entry) return null;
  return { action: entry.manifestAction, version: entry.version, subscriptionAction: entry.subscriptionAction };
}

/** 全部登记了清单的域（host.ready 兜底对账用）。 */
export function manifestDomains(): string[] {
  return [...domains.keys()];
}

/** 某域最近一次清单拉取的状态（诊断与页面用）。 */
export function pullStateOf(domainId: string): { state: ManifestPullState; pulledAt: number; lastError: string } {
  const entry = domains.get(String(domainId || ""));
  if (!entry) return { state: "pending", pulledAt: 0, lastError: "" };
  return { state: entry.pullState, pulledAt: entry.pulledAt, lastError: entry.lastError };
}

/** 开始一次拉取（状态先落 pending，失败再落 failed）。 */
export function markPullStart(domainId: string): void {
  const entry = domains.get(String(domainId || ""));
  if (entry) entry.pullState = "pending";
}

/** 拉取成功：清单已整体替换。 */
export function markPullOk(domainId: string, at: number): void {
  const entry = domains.get(String(domainId || ""));
  if (!entry) return;
  entry.pullState = "ok";
  entry.pulledAt = at;
  entry.lastError = "";
  entry.uninstalled = false;
}

/** 拉取失败：保留上一版声明，只记错误（不回退成「已卸载」，也不清空规则）。 */
export function markPullFailed(domainId: string, error: string, at: number): void {
  const entry = domains.get(String(domainId || ""));
  if (!entry) return;
  entry.pullState = "failed";
  entry.pulledAt = at;
  entry.lastError = String(error || "").slice(0, 300);
}

/**
 * 触发器参数的稳定比较键：键序无关地铺平 JSON。
 *
 * `JSON.stringify` 对键序敏感，同一份 `{kind, everyMinutes}` 换个书写顺序就会被判成
 * 「触发器变了」；这里递归按键名排序后再比较，避免每次拉清单都白重算一遍 next_run_at。
 */
function stableKey(value: unknown): string {
  if (value === undefined) return "undefined";
  if (value === null || typeof value !== "object") return JSON.stringify(value);
  if (Array.isArray(value)) return "[" + value.map(stableKey).join(",") + "]";
  const record = value as Record<string, unknown>;
  return "{" + Object.keys(record).sort().map((key) => JSON.stringify(key) + ":" + stableKey(record[key])).join(",") + "}";
}

/**
 * 用一份新清单整体替换某域的定义；幂等，只写内存。
 *
 * 重复拉取只刷新定义与 origin_version，不动 id 与运行计数；清单里消失的旧规则
 * 停用并记进 paused（同名规则回来时恢复原来的启用状态），不物理删除。
 *
 * `next_run_at` 的取舍：触发器（类型 + 配置）没变就沿用旧值，到点节奏不被打断；
 * 触发器变了（典型是「每 N 分钟同步」的间隔改小/改大）必须按新配置重算，
 * 否则界面与调度器都还停在旧节奏上——配置改了却不生效就是这条路径造成的。
 */
export function applyDecls(input: {
  domainId: string;
  version: string;
  decls: BuiltinDeclRuntime[];
  /** 用户覆盖：enabled / args（来自本机偏好），有则以覆盖为准。 */
  overrides?: Record<string, { enabled?: boolean; args?: Record<string, unknown> }>;
  now: number;
}): { registered: string[]; paused: string[] } {
  const domainId = String(input.domainId || "");
  const previous = domains.get(domainId);
  const entry: DomainEntry = previous
    ? previous
    : {
        domainId,
        manifestAction: "",
        version: "",
        subscriptionAction: "",
        decls: new Map(),
        paused: {},
        uninstalled: false,
        pullState: "pending",
        pulledAt: 0,
        lastError: "",
      };
  entry.version = String(input.version || "");
  entry.decls = new Map();
  entry.uninstalled = false;
  const overrides = input.overrides || {};
  const registered: string[] = [];
  const paused: string[] = [];
  const seen = new Set<string>();

  for (const decl of input.decls) {
    entry.decls.set(decl.key, decl);
    seen.add(decl.key);
    const id = builtinRuleId(domainId, decl.key);
    const existing = rules.get(id);
    const override = overrides[decl.key] || null;
    // 启用状态优先级：用户覆盖 > 清单里消失前的暂停状态 > 已有状态 > 默认值。
    let enabled: boolean;
    if (override && override.enabled !== undefined) enabled = Boolean(override.enabled);
    else if (Object.prototype.hasOwnProperty.call(entry.paused, decl.key)) enabled = Boolean(entry.paused[decl.key]);
    else if (existing) enabled = existing.enabled;
    else enabled = decl.defaultEnabled;
    const actionArgs = override && override.args ? override.args : decl.actionArgs;
    const createdAt = existing ? existing.createdAt : input.now;
    const triggerChanged = !existing
      || existing.triggerType !== decl.triggerType
      || stableKey(existing.triggerConfig) !== stableKey(decl.triggerConfig);
    // 触发配置变了就不能留旧时间戳：先按新配置算一份，未变时才沿用旧值（旧值为 0 时同样重算）。
    const recomputedNext = Number(nextAt(decl.triggerType, decl.triggerConfig, input.now)) || 0;
    const keptNext = !triggerChanged && existing ? Number(existing.nextRunAt) || 0 : 0;
    rules.set(id, {
      id,
      name: decl.title,
      enabled,
      execMode: "action",
      agent: null,
      scheduleId: "",
      triggerType: decl.triggerType,
      triggerConfig: decl.triggerConfig,
      condition: decl.condition,
      actionName: decl.actionName,
      actionArgs,
      nextRunAt: enabled ? keptNext || recomputedNext : 0,
      lastRunAt: existing ? existing.lastRunAt : null,
      lastStatus: existing ? existing.lastStatus : "",
      runCount: existing ? existing.runCount : 0,
      errorCount: existing ? existing.errorCount : 0,
      createdAt,
      updatedAt: input.now,
      rev: existing ? existing.rev + 1 : 1,
      origin: "plugin",
      ownerDomain: domainId,
      ruleKey: decl.key,
      originVersion: entry.version,
    });
    registered.push(decl.key);
  }

  // 清单里消失：停用并记住原状态，不删（运行记录还要能追溯到规则名）。
  for (const rule of rules.values()) {
    if (rule.ownerDomain !== domainId || seen.has(rule.ruleKey)) continue;
    paused.push(rule.ruleKey);
    if (!Object.prototype.hasOwnProperty.call(entry.paused, rule.ruleKey)) entry.paused[rule.ruleKey] = rule.enabled;
    rule.enabled = false;
    rule.nextRunAt = 0;
    rule.updatedAt = input.now;
  }

  domains.set(domainId, entry);
  return { registered, paused };
}

/** 域注销：停调度并标「插件已卸载」，但保留规则与运行计数（重装后接回）。 */
export function unregisterDomain(domainId: string): void {
  const entry = domains.get(String(domainId || ""));
  if (entry) {
    entry.uninstalled = true;
    entry.pullState = "pending";
  }
  for (const rule of rules.values()) {
    if (rule.ownerDomain !== domainId) continue;
    rule.nextRunAt = 0;
  }
}

/** 某域是否允许调度（未注销、且 key 仍在清单里）。 */
export function schedulable(rule: AutomationRule): boolean {
  const entry = domains.get(rule.ownerDomain);
  if (!entry || entry.uninstalled) return false;
  return entry.decls.has(rule.ruleKey);
}

/** 到点的内置规则（按 next_run_at 升序）。 */
export function dueRules(at: number, limit: number): AutomationRule[] {
  const out: AutomationRule[] = [];
  for (const rule of rules.values()) {
    if (!rule.enabled || !rule.nextRunAt || rule.nextRunAt > at) continue;
    out.push(rule);
  }
  out.sort((a, b) => a.nextRunAt - b.nextRunAt || String(a.id).localeCompare(String(b.id)));
  return out.slice(0, Math.max(0, limit));
}

/** 事件触发的内置规则。 */
export function eventRules(domainId: string, event: string): AutomationRule[] {
  const out: AutomationRule[] = [];
  for (const rule of rules.values()) {
    if (!rule.enabled || rule.triggerType !== "event") continue;
    const config = rule.triggerConfig || {};
    if (config.domainId !== domainId || config.event !== event) continue;
    out.push(rule);
  }
  return out;
}

/** 回写运行状态与下次时间（执行器调用；不涉及持久化）。 */
export function patchRuntime(
  id: unknown,
  patch: Partial<Pick<AutomationRule, "lastRunAt" | "lastStatus" | "runCount" | "errorCount" | "nextRunAt">> & {
    runCountDelta?: number;
    errorCountDelta?: number;
  },
): void {
  const rule = rules.get(String(id || ""));
  if (!rule) return;
  if (patch.lastRunAt !== undefined) rule.lastRunAt = patch.lastRunAt;
  if (patch.lastStatus !== undefined) rule.lastStatus = patch.lastStatus;
  if (patch.nextRunAt !== undefined) rule.nextRunAt = Number(patch.nextRunAt) || 0;
  if (patch.runCount !== undefined) rule.runCount = patch.runCount;
  if (patch.errorCount !== undefined) rule.errorCount = patch.errorCount;
  if (patch.runCountDelta) rule.runCount += patch.runCountDelta;
  if (patch.errorCountDelta) rule.errorCount += patch.errorCountDelta;
}

/** 用户改启停：只改内存状态，持久化由 builtin.ts 负责。 */
export function setEnabled(id: unknown, enabled: boolean): void {
  const rule = rules.get(String(id || ""));
  if (rule) rule.enabled = Boolean(enabled);
}

/** 用户改参数（仅 editableArgs=true 的规则允许，校验在 builtin.ts/engine）。 */
export function setArgs(id: unknown, args: Record<string, unknown>, edited: boolean): void {
  const rule = rules.get(String(id || ""));
  if (!rule) return;
  rule.actionArgs = args;
  if (edited) rule.rev += 1;
}

/** 把用户覆盖套到已注册的规则上（导入备份后即时生效）。 */
export function applyOverride(
  domainId: string,
  key: string,
  override: { enabled?: boolean; args?: Record<string, unknown> },
): boolean {
  const rule = rules.get(builtinRuleId(domainId, key));
  if (!rule) return false;
  if (override.enabled !== undefined) rule.enabled = Boolean(override.enabled);
  if (override.args) rule.actionArgs = override.args;
  return true;
}

/** 仅供测试与诊断：清空内存注册表（进程内重置）。 */
export function reset(): void {
  domains.clear();
  rules.clear();
}
