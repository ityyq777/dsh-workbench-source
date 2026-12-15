/**
 * 自动化引擎：用量统计口径。
 *
 * 只做只读汇总——用户规则与运行记录的条数、今日运行分布、内置规则的健康度
 * （启用 / 停用 / 声明已消失 / 插件已卸载）。不登记规则、不调度、不写库，
 * 也不碰宿主配置。
 *
 * 依赖全部注入：db 与三个回调（now / config / hasDomain）；内置规则定义来自
 * automation/registry.ts 的内存注册表。本模块不 import 任何宿主实现，也不持有
 * 引擎的闭包状态，可以用假 db 直接跑。
 */

import { builtinStateOf } from "../automation/builtin.js";
import type { AutomationRule } from "../automation/db.js";
import * as registry from "../automation/registry.js";
// 只借类型：engine.ts 再导出本模块，import type 编译后被擦除，不形成运行期环。
import type { AutomationConfig } from "../automation/engine.js";

/** 自动化用量统计（页面「概览」与能力目录共用）。 */
export interface AutomationStats {
  total: number;
  enabled: number;
  today: Record<string, number>;
  config: AutomationConfig;
  agentRules: number;
  agentEnabled: number;
  /** 用户自定义规则条数 */
  userRules: number;
  /** 插件内置规则条数 */
  builtinRules: number;
  builtinEnabled: number;
  builtinDisabled: number;
  /** 声明已消失 / 插件已卸载的内置规则条数 */
  builtinStale: number;
  builtinUninstalled: number;
}

/**
 * 汇总一次统计。
 *
 * 配置与域存活判定由引擎以函数传入：统计要的是「此刻」的口径，不能把启动时的
 * 快照缓存下来。
 */
export function computeStats(input: {
  db: any;
  now: () => number;
  config: () => AutomationConfig;
  hasDomain: (domainId: string) => boolean;
}): AutomationStats {
  const { db, now, config, hasDomain } = input;
  const builtinAll = registry.listRules();
  const total =
    db.prepare("SELECT COUNT(*) AS n FROM host_automation_rule WHERE deleted_at IS NULL").get().n + builtinAll.length;
  const enabled =
    db.prepare("SELECT COUNT(*) AS n FROM host_automation_rule WHERE deleted_at IS NULL AND enabled=1").get().n +
    builtinAll.filter((rule: AutomationRule) => rule.enabled).length;
  const today = now() - 86400000;
  const runs = db.prepare("SELECT status, COUNT(*) AS n FROM host_automation_run WHERE started_at>=? GROUP BY status").all(today);
  const map: Record<string, number> = {};
  for (const row of runs) map[row.status] = row.n;
  const agentRuleCount = db
    .prepare("SELECT COUNT(*) AS n FROM host_automation_rule WHERE deleted_at IS NULL AND exec_mode='agent'")
    .get().n;
  const agentEnabled = db
    .prepare("SELECT COUNT(*) AS n FROM host_automation_rule WHERE deleted_at IS NULL AND exec_mode='agent' AND enabled=1")
    .get().n;
  const userRules = db
    .prepare("SELECT COUNT(*) AS n FROM host_automation_rule WHERE deleted_at IS NULL AND origin='user'")
    .get().n;
  let builtinEnabled = 0;
  let builtinDisabled = 0;
  let builtinStale = 0;
  let builtinUninstalled = 0;
  for (const rule of builtinAll) {
    const state = builtinStateOf(rule, hasDomain);
    if (state === "stale") builtinStale += 1;
    else if (state === "uninstalled") builtinUninstalled += 1;
    else if (rule.enabled) builtinEnabled += 1;
    else builtinDisabled += 1;
  }
  return {
    total,
    enabled,
    today: map,
    config: config(),
    agentRules: agentRuleCount,
    agentEnabled,
    userRules,
    builtinRules: builtinAll.length,
    builtinEnabled,
    builtinDisabled,
    builtinStale,
    builtinUninstalled,
  };
}
