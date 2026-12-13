/**
 * 自动化引擎（宿主内置模块）统一出口。
 *
 * 原先由 packages/addons/automation 插件提供的服务端能力现在归宿主：
 * 规则表仍由 core schema 建，action 调用与宿主 schedule 服务由调用方注入。
 */

import type { BuiltinAutomationDecl } from "@wb/sdk";

/**
 * 宿主自己的周期性内置规则（域 wb-shell）。
 *
 * 宿主也有周期工作：审计日志按保留期清理、资源库按保留期巡检回收站与暂存区。
 * 它们以前写在业务代码里（审计按写入计数触发 prune、资源只在启动时扫一次），
 * 频率既不可见也不可停。按约定，周期工作只有一种表达——**本域 action + 内置规则**，
 * 所以这里把两项声明成规则，交给自动化服务统一定时调度：
 *
 * - 规则只能调用本域 action；归属按宿主 action 注册表里登记的 domainId 判定，
 *   宿主与插件走同一条判据（见 builtin.ts 的 setActionOwnerResolver / actionOwnerOf）。
 * - 用户可以在自动化页停用或改参数，宿主不再硬编码频率。
 * - 启动首扫不算周期调度：资源库仍在 start() 里先扫一遍，规则负责「之后每 24 小时」。
 * - 规则不随注册阶段送进来，而是由清单 action `wb-shell.automationRules` 在
 *   启动与配置变更时返回（见 docs/架构文档/21-自动化规则注册解耦方案.md）。
 */
export const HOST_AUTOMATION_DOMAIN = "wb-shell";

/** 宿主的规则清单 action：自动化服务在本域 setup 落定后调它取规则。 */
export const HOST_AUTOMATION_MANIFEST = "wb-shell.automationRules";

/** 审计清理每小时一次（保留期读 audit.retentionDays），资源巡检每 24 小时一次。 */
export const HOST_AUTOMATIONS: BuiltinAutomationDecl[] = [
  {
    key: "auditPrune",
    title: "清理过期审计日志",
    description:
      "按 audit.retentionDays（默认 7 天）清理本机审计日志，每小时一次。审计记录的是 agent 与界面的调用留痕，保留期内不会被删。",
    trigger: { kind: "interval", everyMinutes: 60 },
    // 不传 retentionDays：prune 省略参数时读当前配置，改配置后下一次清理立即生效。
    action: { name: "audit.prune", args: {} },
    defaultEnabled: true,
  },
  {
    key: "resourcesScan",
    title: "巡检资源库一致性",
    description:
      "检查资源根、对象与行记录是否一致，并按 store.trashDays / stagingDays / blobGraceDays 回收过期内容，每 24 小时一次（启动时另有一次首扫）。",
    trigger: { kind: "interval", everyMinutes: 24 * 60 },
    action: { name: "resources.scan", args: { mode: "manual" } },
    defaultEnabled: true,
  },
];

export {
  createAutomation,
  type AutomationConfig,
  type AutomationEngine,
  type AutomationEngineOptions,
  type AutomationImportResult,
  type AutomationRuleWithLastRun,
  type AutomationStats,
  type ManifestPointer,
  type ManifestPullResult,
  type RunRuleResult,
} from "./engine.js";

export {
  registerAutomationActions,
  AUTOMATION_DOMAIN,
  type AutomationActionApi,
  type AutomationActionMeta,
} from "./actions.js";

export { setActionOwnerResolver, actionOwnerOf, actionBelongsTo } from "./builtin.js";

export {
  setClock,
  bindClock,
  now,
  newId,
  parseJson,
  tx,
  ruleRow,
  runRow,
  metaGet,
  metaSet,
  type AutomationRule,
  type AutomationRun,
} from "./db.js";

export {
  zoneParts,
  weekdayOf,
  nextDailyAt,
  validTimeZone,
  localTimeText,
} from "./time.js";

export {
  DENIED,
  DENIED_PATTERNS,
  isDenied,
  validActionName,
  normalizeAllowedList,
  checkAction,
} from "./whitelist.js";

export {
  pickPath,
  render,
  conditionPass,
  normalizeTrigger,
  normalizeCondition,
  normalizeAction,
  nextAt,
  bad,
  plainObject,
  type NormalizedTrigger,
  type NormalizedCondition,
  type NormalizedAction,
} from "./rule.js";

export {
  createActionExecutor,
  type ActionExecutor,
  type ActionExecutorConfig,
  type ActionExecutorDeps,
  type ActionExecuteResult,
  type InvokeFn,
} from "./exec-action.js";

export {
  MAX_PROMPT,
  MAX_TITLE,
  recordSummary,
  createAgentBridge,
  type AgentBridge,
  type AgentSummary,
  type ScheduleEntry,
  type ScheduleHistoryPage,
  type ScheduleRecord,
  type ScheduleService,
  type ScheduleTarget,
  type ScheduleTiming,
} from "./agent-bridge.js";

export {
  TIMING_KINDS,
  TARGET_KINDS,
  normalizeTiming,
  normalizeTarget,
  normalizeAgent,
  createAgentRules,
  type AgentRulesDeps,
} from "./exec-agent.js";
