/**
 * 内置自动化规则：声明校验、用户覆盖持久化与来源状态。
 *
 * 规则定义由域名下的清单 action 在运行期返回（`DomainDef.automations.manifestAction`），
 * 不在注册阶段随 `DomainDef` 送来；这一层负责把清单校验成内存定义（registry.ts）
 * 并把用户覆盖（启停/参数）落到 host_automation_meta。
 *
 * 规则定义**只活在内存**（registry.ts），不写 host_automation_rule、不参与云同步；
 * 用户对内置规则的启停与参数覆盖属于「本机偏好」，只写 host_automation_meta
 * （宿主域的 sync.tables 已把它排除在同步之外）。
 *
 * 三条红线：
 * 1. 内置规则只允许调用**声明方本域**的 action；归属查宿主 action 注册表、
 *    按 action 登记的 domainId 判定（不靠名字前缀，也不给任何域开特例），
 *    跨域声明在清单落地阶段直接报错、零写入。
 *    理由：内置规则以 plugin 来源登记，跨域就等于任何插件都能点燃别的插件。
 * 2. trigger.kind=event 只对声明了 events.subscriptionAction 的域开放：事件类型由
 *    运行时订阅集合判定，注册期不做静态白名单校验（静态订阅数组已整体移除）。
 * 3. 内置规则的 trigger / action / condition 由代码决定，用户只能启停（editableArgs 时还能改参数）。
 */

import { metaGet, metaSet, now as dbNow, parseJson, type AutomationRule } from "./db.js";
import { bad, normalizeCondition, normalizeTrigger, plainObject } from "./rule.js";
import { validActionName } from "./guard.js";
import * as registry from "./registry.js";

export { builtinRuleId, isBuiltinId } from "./registry.js";

/**
 * action 归属查询：由宿主在装配时注入（查自己的 action 注册表，返回登记它时的 domainId）。
 * 这是内置规则授权的**唯一**判据——插件 action、元 action、内置 action 一视同仁。
 */
let actionOwnerResolver: ((name: string) => string) | null = null;

export function setActionOwnerResolver(fn: ((name: string) => string) | null): void {
  actionOwnerResolver = typeof fn === "function" ? fn : null;
}

/** action 登记在哪个域（没有登记返回空串）。 */
export function actionOwnerOf(action: string): string {
  const name = String(action || "");
  if (!name || !actionOwnerResolver) return "";
  return String(actionOwnerResolver(name) || "");
}

/** action 是否属于该域（内置规则的唯一授权边界）。 */
export function actionBelongsTo(domainId: string, action: string): boolean {
  const owner = actionOwnerOf(action);
  return Boolean(owner) && owner === String(domainId || "");
}

const KEY_RE = /^[a-z][a-z0-9_-]{0,40}$/i;

/**
 * 内置规则的最快周期：与引擎 30 秒心跳同频。
 * 内置规则豁免每小时次数闸门（见 exec-action），频率就由声明期的下限兜住；
 * 比心跳更快的间隔既不会被更早执行，也只会把运行历史刷满 skipped / 空跑记录。
 */
const MIN_INTERVAL_SEC = 30;

/** 单条声明的规范化结果（内存定义，与 registry.BuiltinDeclRuntime 同形）。 */
type NormalizedDecl = registry.BuiltinDeclRuntime;

/**
 * 校验并规范化一条声明；任何不合规都抛错（调用方决定是否整域跳过）。
 * 事件触发要求该域声明了 subscriptionAction：没有查询入口就收不到事件，
 * 规则注册了也永远不会触发，所以注册期直接拒绝而不是留一条死规则。
 */
function normalizeDecl(raw: any, domainId: string, subscriptionAction?: string): NormalizedDecl {
  if (!plainObject(raw)) throw bad("内置自动化声明必须是对象");
  const key = String(raw.key || "").trim();
  if (!KEY_RE.test(key)) throw bad("内置规则 key 不合法（小写字母开头，允许数字/_/-，≤41 字）：" + key);
  const title = String(raw.title || "").trim().slice(0, 120);
  if (!title) throw bad("内置规则缺少 title：" + key);
  const triggerInput = plainObject(raw.trigger) ? raw.trigger : {};
  const kind = String(triggerInput.kind || "");
  if (kind !== "interval" && kind !== "dailyAt" && kind !== "event") {
    throw bad("内置规则 trigger.kind 只支持 interval / dailyAt / event：" + key);
  }
  let triggerType: string;
  let triggerConfig: any;
  if (kind === "event") {
    const event = String(triggerInput.event || "").trim();
    if (!event) throw bad("内置规则事件触发需要 trigger.event：" + key);
    // 事件类型由 subscriptionAction 的返回值在运行期判定，注册期只要求声明了查询入口。
    if (!subscriptionAction) {
      throw bad(
        "内置规则事件触发需要 DomainDef.events.subscriptionAction：" +
          event +
          "（" +
          key +
          "；没有订阅查询入口就收不到事件）",
      );
    }
    triggerType = "event";
    triggerConfig = { kind: "event", domainId, event };
  } else {
    const normalized = normalizeTrigger({
      triggerType: "schedule",
      triggerConfig:
        kind === "interval"
          ? { kind: "interval", everyMinutes: triggerInput.everyMinutes, everySeconds: triggerInput.everySeconds }
          : { kind: "dailyAt", time: triggerInput.time, tz: triggerInput.tz, weekdays: triggerInput.weekdays },
    });
    triggerType = normalized.triggerType;
    triggerConfig = normalized.config;
    if (triggerConfig.kind === "interval") {
      const everySec = triggerConfig.everySeconds
        ? Number(triggerConfig.everySeconds)
        : Number(triggerConfig.everyMinutes) * 60;
      if (!(everySec >= MIN_INTERVAL_SEC)) {
        throw bad("内置规则周期不得快于 " + MIN_INTERVAL_SEC + " 秒（与引擎心跳同频）：" + key);
      }
    }
  }
  const actionInput = plainObject(raw.action) ? raw.action : {};
  const actionName = String(actionInput.name || "").trim();
  if (!validActionName(actionName)) throw bad("内置规则 action.name 不合法：" + key);
  if (!actionBelongsTo(domainId, actionName)) {
    const owner = actionOwnerOf(actionName);
    throw bad(
      "内置规则只能调用声明方本域 action：" +
        "规则 " +
        key +
        " 声明了 " +
        actionName +
        "，但 " +
        (owner ? "它登记在 " + owner : "它还没有登记在任何域") +
        "，声明的域是 " +
        domainId +
        "（内置规则只能调用本域 action，跨域已拒绝）",
    );
  }
  // 内置规则由插件自己声明，等价于插件调用自己，因此豁免 plugin 来源开关与硬底线；
  // 但仍然校验参数结构与体积，避免把脏数据塞进内存。
  const actionArgs = actionInput.args == null ? {} : actionInput.args;
  if (!plainObject(actionArgs)) throw bad("内置规则 action.args 必须是对象：" + key);
  if (JSON.stringify(actionArgs).length > 20000) throw bad("内置规则 action.args 超过 20KB：" + key);
  const condition = normalizeCondition(raw.condition);
  return {
    key,
    title,
    description: String(raw.description || "").slice(0, 500),
    triggerType,
    triggerConfig,
    actionName,
    actionArgs: actionArgs as Record<string, unknown>,
    condition,
    defaultEnabled: raw.defaultEnabled !== false,
    editableArgs: raw.editableArgs === true,
  };
}

/** 一个域的用户覆盖：key → { enabled?, args? }。 */
export type BuiltinOverrides = Record<string, { enabled?: boolean; args?: Record<string, unknown> }>;

const OVERRIDE_PREFIX = "builtin-overrides:";
/** 老版本的 meta 键：内存化之后不再使用，迁移时清掉。 */
const LEGACY_META_PREFIX = ["builtin:", "builtin-edited:", "builtin-pending:"];

/** 读某域的用户覆盖（本机偏好）。 */
export function readOverrides(db: any, domainId: string): BuiltinOverrides {
  const parsed = parseJson<any>(metaGet(db, OVERRIDE_PREFIX + domainId), null);
  if (!plainObject(parsed)) return {};
  const out: BuiltinOverrides = {};
  for (const key of Object.keys(parsed)) {
    const item = parsed[key];
    if (!plainObject(item)) continue;
    const next: { enabled?: boolean; args?: Record<string, unknown> } = {};
    if (item.enabled !== undefined) next.enabled = Boolean(item.enabled);
    if (plainObject(item.args)) next.args = item.args as Record<string, unknown>;
    if (next.enabled !== undefined || next.args) out[key] = next;
  }
  return out;
}

/** 写某域的用户覆盖；空对象时删除该键，别在 meta 里留空壳。 */
export function writeOverrides(db: any, domainId: string, overrides: BuiltinOverrides): void {
  const key = OVERRIDE_PREFIX + domainId;
  if (!Object.keys(overrides).length) {
    db.prepare("DELETE FROM host_automation_meta WHERE key=?").run(key);
    return;
  }
  metaSet(db, key, JSON.stringify(overrides));
}

/** 记一条用户覆盖（启停或参数）。 */
function patchOverride(db: any, domainId: string, key: string, patch: { enabled?: boolean; args?: Record<string, unknown> }): void {
  const overrides = readOverrides(db, domainId);
  const current = overrides[key] || {};
  const next = Object.assign({}, current, patch);
  overrides[key] = next;
  writeOverrides(db, domainId, overrides);
}

/** 应用结果：新建/更新的键与因声明消失被停用的键。 */
export interface BuiltinRegisterResult {
  registered: string[];
  paused: string[];
}

/**
 * 校验清单 action 的返回值，规范化成内存定义。
 *
 * 清单 action 返回 `{ rules: [...] }`（也接受裸数组）。任何一条不合规都整份拒绝：
 * 清单是域自己写的代码，写错就该在拉取日志里看见，而不是静默丢半份。
 */
export function normalizeManifest(raw: unknown, domainId: string, subscriptionAction?: string): NormalizedDecl[] {
  const payload: any = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : null;
  const list = Array.isArray(raw) ? raw : Array.isArray(payload && payload.rules) ? payload.rules : null;
  if (!list) throw bad("规则清单必须返回 { rules: [...] }（" + domainId + " 的清单 action 返回了 " + typeof raw + "）");
  const decls: NormalizedDecl[] = [];
  const seen = new Set<string>();
  for (const item of list) {
    const decl = normalizeDecl(item, domainId, subscriptionAction);
    if (seen.has(decl.key)) throw bad("内置规则 key 重复：" + decl.key);
    seen.add(decl.key);
    decls.push(decl);
  }
  return decls;
}

/**
 * 把一份已校验的清单落地（幂等、只写内存）。
 *
 * 重复拉取只刷新定义与 origin_version，不动 id 与运行计数；清单里消失的旧规则
 * 停用并记进 paused（同名规则回来时恢复原来的启用状态），不物理删除。
 */
export function applyManifest(input: {
  db: any;
  domainId: string;
  domainVersion: string;
  decls: NormalizedDecl[];
  now?: number;
}): BuiltinRegisterResult {
  const db = input.db;
  const domainId = String(input.domainId || "");
  return registry.applyDecls({
    domainId,
    version: String(input.domainVersion || ""),
    decls: input.decls,
    overrides: readOverrides(db, domainId),
    now: input.now ?? dbNow(),
  });
}

/** 域注销：停调度并标「插件已卸载」，规则与运行计数保留（重装后幂等接回）。 */
export function unregisterBuiltinRules(_db: any, domainId: string): void {
  registry.unregisterDomain(domainId);
}

/** 内置规则的当前状态；用户规则恒为 active。 */
export type BuiltinOriginState = "active" | "updated" | "stale" | "uninstalled";

/** 状态文案（页面直接显示）。 */
export const ORIGIN_STATE_TEXT: Record<BuiltinOriginState, string> = {
  active: "内置规则",
  updated: "内置规则已更新",
  stale: "插件已不再声明",
  uninstalled: "插件已卸载",
};

/**
 * 计算内置规则状态：
 * - uninstalled：声明域已注销或不在本次进程的域清单里，停调度；
 * - stale：域在，但最近一次清单没有这个 key（声明被删除），停调度；
 * - updated：域版本与规则记录的 origin_version 不一致（提示去看变更），照常跑；
 * - active：正常。
 *
 * 没有「loading」这一档：规则只有在一份清单成功落地之后才存在，拉取中的新域
 * 页面上根本看不到规则；拉取失败也保留上一版定义（见 registry.markPullFailed），
 * 不会把在跑的规则变成幽灵。
 */
export function builtinStateOf(rule: AutomationRule, hasDomain: (id: string) => boolean): BuiltinOriginState {
  if (rule.origin !== "plugin") return "active";
  if (registry.isUninstalled(rule.ownerDomain) || !hasDomain(rule.ownerDomain)) return "uninstalled";
  const keys = registry.declaredKeys(rule.ownerDomain);
  if (keys.indexOf(rule.ruleKey) < 0) return "stale";
  const version = registry.declaredVersion(rule.ownerDomain);
  if (version && rule.originVersion && version !== rule.originVersion) return "updated";
  return "active";
}

/** 内置规则是否还应该被调度（卸载/声明消失的都不跑）。 */
export function builtinSchedulable(rule: AutomationRule, hasDomain: (id: string) => boolean): boolean {
  if (rule.origin !== "plugin") return true;
  if (!registry.schedulable(rule)) return false;
  const state = builtinStateOf(rule, hasDomain);
  return state === "active" || state === "updated";
}

/** 给规则对象补上来源状态（页面用；不落库）。 */
export function decorateOrigin(rule: any, hasDomain: (id: string) => boolean): any {
  if (!rule) return rule;
  const state = builtinStateOf(rule, hasDomain);
  return Object.assign({}, rule, { originState: state, originStateText: ORIGIN_STATE_TEXT[state] });
}

/** 某域当前的内置规则条数（能力目录用）。 */
export function countBuiltinRules(_db: any, domainId: string): number {
  return registry.countRules(domainId);
}

/** 该内置规则是否允许用户改参数（声明了 editableArgs）。 */
export function builtinEditableArgs(rule: AutomationRule): boolean {
  if (rule.origin !== "plugin") return false;
  return registry.editableArgsOf(rule.ownerDomain, rule.ruleKey);
}

/** 用户改启停：改内存状态并写本机覆盖。 */
export function setBuiltinEnabled(db: any, rule: AutomationRule, enabled: boolean, now: number = dbNow()): void {
  registry.setEnabled(rule.id, enabled);
  patchOverride(db, rule.ownerDomain, rule.ruleKey, { enabled: Boolean(enabled) });
  registry.patchRuntime(rule.id, { nextRunAt: enabled ? now : 0 });
}

/** 用户改参数（仅 editableArgs 的规则；调用方已做权限校验）。 */
export function setBuiltinArgs(
  db: any,
  rule: AutomationRule,
  args: Record<string, unknown>,
  now: number = dbNow(),
): void {
  registry.setArgs(rule.id, args, true);
  patchOverride(db, rule.ownerDomain, rule.ruleKey, { args });
  registry.patchRuntime(rule.id, { lastStatus: rule.lastStatus, nextRunAt: now });
}

/** 导出内置规则的「用户覆盖」：启用状态与参数；规则定义属于代码，不进备份。 */
export function exportBuiltinOverrides(db: any): any[] {
  const out: any[] = [];
  const rows = db
    .prepare("SELECT key,value FROM host_automation_meta WHERE key LIKE ?")
    .all(OVERRIDE_PREFIX + "%") as { key: string; value: string }[];
  for (const row of rows) {
    const domainId = String(row.key).slice(OVERRIDE_PREFIX.length);
    if (!domainId) continue;
    const overrides = parseJson<BuiltinOverrides>(row.value, {});
    if (!plainObject(overrides)) continue;
    for (const key of Object.keys(overrides)) {
      const item = overrides[key];
      if (!plainObject(item)) continue;
      const entry: any = { ownerDomain: domainId, ruleKey: key };
      if (item.enabled !== undefined) entry.enabled = Boolean(item.enabled);
      if (item.args) entry.actionArgs = item.args;
      if (entry.enabled === undefined && !entry.actionArgs) continue;
      out.push(entry);
    }
  }
  out.sort((a, b) =>
    a.ownerDomain === b.ownerDomain ? String(a.ruleKey).localeCompare(String(b.ruleKey)) : String(a.ownerDomain).localeCompare(String(b.ownerDomain)),
  );
  return out;
}

/**
 * 导入内置规则覆盖：写成本机偏好；插件已注册时立刻生效，没注册的等它回来再套。
 * 返回记录下来的覆盖条数（定义本身不迁移，所以这里不是「新建了几条规则」）。
 */
export function importBuiltinOverrides(db: any, list: unknown): number {
  const rows = Array.isArray(list) ? list : [];
  let applied = 0;
  for (const raw of rows.slice(0, 500)) {
    if (!plainObject(raw)) continue;
    const domainId = String(raw.ownerDomain || "");
    const key = String(raw.ruleKey || "");
    if (!domainId || !key) continue;
    const patch: { enabled?: boolean; args?: Record<string, unknown> } = {};
    if (raw.enabled !== undefined) patch.enabled = Boolean(raw.enabled);
    if (plainObject(raw.actionArgs)) patch.args = raw.actionArgs as Record<string, unknown>;
    if (patch.enabled === undefined && !patch.args) continue;
    patchOverride(db, domainId, key, patch);
    registry.applyOverride(domainId, key, patch);
    applied += 1;
  }
  return applied;
}

/**
 * 把内置规则从数据库迁到内存（旧版本写过 host_automation_rule 的 plugin 行）。
 *
 * 幂等：plugin 行先读成用户覆盖（启用状态与参数），再删除；老的 meta 登记
 * （builtin:/builtin-edited:/builtin-pending:）一并清掉。返回清理的行数。
 */
export function migrateLegacyBuiltins(db: any, log?: (...args: unknown[]) => void): number {
  let rows: any[] = [];
  try {
    rows = db
      .prepare("SELECT * FROM host_automation_rule WHERE origin='plugin'")
      .all() as any[];
  } catch {
    return 0;
  }
  for (const row of rows) {
    const domainId = String(row.owner_domain || "");
    const key = String(row.rule_key || "");
    if (!domainId || !key) continue;
    const patch: { enabled?: boolean; args?: Record<string, unknown> } = {};
    if (row.enabled !== undefined) patch.enabled = Boolean(row.enabled);
    const args = parseJson<any>(row.action_args, null);
    if (plainObject(args)) patch.args = args;
    if (patch.enabled !== undefined || patch.args) patchOverride(db, domainId, key, patch);
  }
  if (rows.length) {
    db.prepare("DELETE FROM host_automation_rule WHERE origin='plugin'").run();
    log?.("[automation] 已把 " + rows.length + " 条内置规则从数据库迁到内存注册表（启用状态与参数转为本机偏好）");
  }
  for (const prefix of LEGACY_META_PREFIX) {
    try {
      db.prepare("DELETE FROM host_automation_meta WHERE key LIKE ?").run(prefix + "%");
    } catch {
      /* 老库没有 meta 表：忽略 */
    }
  }
  return rows.length;
}
