/**
 * 纯规则计算：字段取值、参数模板替换、条件判断，以及创建/更新规则时的
 * 触发、条件、action 参数校验与下次运行时间计算。
 *
 * 本模块不碰数据库、不发请求，便于单独测试；SQL 与执行流程在 engine /
 * exec-action 中。
 */

import { nextDailyAt, validTimeZone } from "./time.js";
import { checkAction } from "./whitelist.js";

/** 支持的条件运算符。 */
const OPS = new Set(["eq", "neq", "contains", "gt", "lt"]);

const SEGMENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** 400 错误：带 status 让宿主 HTTP 层按业务错误返回。 */
export function bad(message: string): Error & { status: number } {
  const error = new Error(message) as Error & { status: number };
  error.status = 400;
  return error;
}

/** 是否普通对象（排除 null、数组）。 */
export function plainObject(value: unknown): boolean {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

/** 字段路径：最多 3 段，每段为标识符，禁止原型链关键字。 */
function assertPath(path: unknown): string[] {
  const text = String(path || "").trim();
  const parts = text.split(".");
  if (
    !text ||
    parts.length > 3 ||
    parts.some((p) => !SEGMENT.test(p) || p === "__proto__" || p === "prototype" || p === "constructor")
  ) {
    throw bad("字段路径不合法：" + text);
  }
  return parts;
}

/** 按 a.b.c 读取嵌套字段；不存在返回 undefined（不会沿原型链取）。 */
export function pickPath(root: any, path: unknown): any {
  const parts = assertPath(path);
  let cur = root;
  for (const part of parts) {
    if (cur == null || typeof cur !== "object") return undefined;
    if (!Object.prototype.hasOwnProperty.call(cur, part)) return undefined;
    cur = cur[part];
  }
  return cur;
}

/** 参数模板替换：字符串里的 {{a.b}} 从 context 取值；数组/对象递归，深度受 50 限制。 */
export function render(value: any, context: any): any {
  if (typeof value === "string") {
    return value.replace(/\{\{\s*([A-Za-z0-9_.]+)\s*\}\}/g, (_: string, path: string) => {
      const got = pickPath(context, path);
      if (got == null) return "";
      return typeof got === "object" ? JSON.stringify(got).slice(0, 2000) : String(got);
    });
  }
  if (Array.isArray(value)) return value.slice(0, 50).map((item) => render(item, context));
  if (plainObject(value)) {
    const out: Record<string, unknown> = {};
    for (const key of Object.keys(value).slice(0, 50)) {
      if (key === "__proto__" || key === "constructor" || key === "prototype") continue;
      out[key] = render((value as any)[key], context);
    }
    return out;
  }
  return value;
}

/** 条件判断；没有条件视为通过，条件结构非法视为不通过。 */
export function conditionPass(condition: any, context: any): boolean {
  if (!condition) return true;
  if (!plainObject(condition) || !condition.field) return false;
  if (!OPS.has(condition.op)) return false;
  const left = pickPath(context, condition.field);
  const right = condition.value;
  if (condition.op === "eq") return left === right;
  if (condition.op === "neq") return left !== right;
  if (condition.op === "contains")
    return String(left == null ? "" : left).includes(String(right == null ? "" : right));
  if (right == null || left == null) return false;
  if (condition.op === "gt") return Number(left) > Number(right);
  return Number(left) < Number(right);
}

/** 规范化后的触发配置。 */
export interface NormalizedTrigger {
  triggerType: "schedule" | "event" | "manual";
  config: any;
}

/** 规范化后的条件。 */
export interface NormalizedCondition {
  field: string;
  op: string;
  value: any;
}

/** 规范化后的 action 调用。 */
export interface NormalizedAction {
  action: string;
  actionArgs: Record<string, unknown>;
}

/** 校验并规范化触发方式：interval / dailyAt / event / manual。 */
export function normalizeTrigger(input: any): NormalizedTrigger {
  const config = plainObject(input.triggerConfig) ? input.triggerConfig : {};
  const kind = config.kind || input.triggerType || "manual";
  if (kind === "interval") {
    // 秒级间隔给「每 15 秒抓一次」这类高频场景留口子；与分钟级二选一，默认仍走分钟。
    if (config.everySeconds !== undefined) {
      const everySeconds = Number(config.everySeconds);
      if (!Number.isInteger(everySeconds) || everySeconds < 5 || everySeconds > 604800) {
        throw bad("间隔需为 5–604800 秒");
      }
      return { triggerType: "schedule", config: { kind: "interval", everySeconds } };
    }
    const every = Number(config.everyMinutes);
    if (!Number.isInteger(every) || every < 1 || every > 10080) throw bad("间隔需为 1–10080 分钟");
    return { triggerType: "schedule", config: { kind: "interval", everyMinutes: every } };
  }
  if (kind === "dailyAt") {
    const time = String(config.time || "");
    if (!/^\d{2}:\d{2}$/.test(time)) throw bad("每日时间格式应为 HH:MM");
    const [h, m] = time.split(":").map(Number);
    if (h > 23 || m > 59) throw bad("每日时间不合法");
    const tz = String(config.tz || "Asia/Shanghai");
    if (!validTimeZone(tz)) throw bad("时区不合法：" + tz);
    const weekdays =
      Array.isArray(config.weekdays) && config.weekdays.length
        ? config.weekdays.map(Number)
        : [1, 2, 3, 4, 5, 6, 7];
    if (weekdays.some((d: number) => !Number.isInteger(d) || d < 1 || d > 7)) throw bad("weekdays 需为 1–7");
    return { triggerType: "schedule", config: { kind: "dailyAt", time, tz, weekdays } };
  }
  if (kind === "event") {
    const domainId = String(config.domainId || "");
    const event = String(config.event || "");
    if (!domainId || !event) throw bad("事件规则需要 domainId 与 event");
    return { triggerType: "event", config: { kind: "event", domainId, event } };
  }
  if (kind === "manual") return { triggerType: "manual", config: { kind: "manual" } };
  throw bad("未知触发类型：" + kind);
}

/** 校验并规范化条件；空值返回 null，字符串按 JSON 解析。 */
export function normalizeCondition(input: any): NormalizedCondition | null {
  let raw = input;
  if (raw == null || raw === "") return null;
  if (typeof raw === "string") {
    const trimmed = raw.trim();
    if (!trimmed) return null;
    try {
      raw = JSON.parse(trimmed);
    } catch {
      throw bad("条件必须是 JSON 对象");
    }
  }
  if (!plainObject(raw) || !raw.field || !OPS.has(raw.op)) throw bad("条件需要 field 与 op(eq/neq/contains/gt/lt)");
  assertPath(raw.field);
  return { field: String(raw.field), op: String(raw.op), value: raw.value };
}

/** 校验 action 是否在白名单内，并检查参数对象与 20KB 上限。 */
export function normalizeAction(name: unknown, args: unknown, allowed: unknown): NormalizedAction {
  const action = String(name || "").trim();
  const problem = checkAction(action, allowed);
  if (problem) throw bad(problem);
  const actionArgs = args == null ? {} : args;
  if (!plainObject(actionArgs)) throw bad("actionArgs 必须是对象");
  const json = JSON.stringify(actionArgs);
  if (json.length > 20000) throw bad("actionArgs 超过 20KB");
  return { action, actionArgs: actionArgs as Record<string, unknown> };
}

/** 计算下次运行时间；事件/手动触发返回 null。 */
export function nextAt(triggerType: string, config: any, from: number): number | null {
  if (triggerType === "schedule") {
    if (config.kind === "interval") {
      if (config.everySeconds) return from + config.everySeconds * 1000;
      return from + config.everyMinutes * 60000;
    }
    if (config.kind === "dailyAt") return nextDailyAt(from, config.time, config.tz, config.weekdays);
  }
  return null;
}

/** 未来排期展开用到的规则最小形状（只读，页面与测试共用）。 */
export interface UpcomingRule {
  id: string;
  name: string;
  enabled: boolean;
  execMode: string;
  triggerType: string;
  triggerConfig: any;
  nextRunAt: number;
  actionName?: string;
  origin?: string;
}

/** 时间线上的一次触发。 */
export interface UpcomingItem {
  ruleId: string;
  name: string;
  /** 触发时刻（毫秒时间戳） */
  at: number;
  /** interval / dailyAt / agent（事件与手动规则不落时间线） */
  kind: string;
  execMode: "action" | "agent";
  origin: "user" | "plugin";
  actionName: string;
  /** dailyAt 规则自己的时区；其它类型为空串 */
  tz: string;
  /** 原样带上触发配置与 AI 排程快照，页面据此生成描述 */
  triggerConfig: any;
  agentTiming: any;
}

/** 未来排期汇总：items 已按时间升序截断到 limit。 */
export interface UpcomingResult {
  now: number;
  hours: number;
  until: number;
  items: UpcomingItem[];
  /** 展开后的完整条数（items 可能因 limit 被截断） */
  total: number;
  /** 参与时间排期的规则数（含 AI 规则） */
  scheduledRules: number;
  disabledRules: number;
  eventRules: number;
  manualRules: number;
  agentRules: number;
  /** 有条目被单规则上限或总条数截断 */
  capped: boolean;
  /** 秒级轮询规则数：按秒检查到期项，展开会把队列占满，只计数 */
  pollRules: number;
  /** 轮询规则名，页面底部列出 */
  pollNames: string[];
}

/** 单条规则在一个窗口内最多展开多少次，防止「每 5 分钟」把队列占满。 */
/** 单条规则在未来窗口内最多展开多少个时刻：48 条足以覆盖 24 小时内的半小时规则。 */
const PER_RULE_CAP = 48;
const HOUR_MS = 3600000;
/** 检查间隔小于 1 分钟的规则视为常驻轮询（如每 30 秒扫到期项），不进时间线。 */
const POLL_MAX_SECONDS = 60;

/** 入参整数收敛：非数字或越界时用默认值，超上限时截到上限。 */
function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  const n = Math.floor(Number(value));
  if (!isFinite(n)) return fallback;
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

/**
 * 展开未来 hours 小时内会触发的规则时刻。
 *
 * 口径与调度器一致：以规则实际 nextRunAt 为首点（已过期则从 now 重算，
 * 因为引擎执行后会以执行时刻为锚重新排期），再用 nextAt 逐个外推。
 * 「交给 AI」规则只给宿主排程的下一次投递，宿主没给时刻就不猜。
 */
export function buildUpcoming(rules: UpcomingRule[] | any[], nowMs: number, opts: any = {}): UpcomingResult {
  const hours = clampInt(opts.hours, 1, 720, 24);
  const limit = clampInt(opts.limit, 1, 500, 120);
  /** 默认关闭：秒级轮询是常驻心跳，展开会挤满时间线；配置打开后按真实时刻展开。 */
  const pollInTimeline = opts.poll === true;
  const until = nowMs + hours * HOUR_MS;
  const items: UpcomingItem[] = [];
  const counts = {
    scheduledRules: 0,
    disabledRules: 0,
    eventRules: 0,
    manualRules: 0,
    agentRules: 0,
    pollRules: 0,
    pollNames: [] as string[],
  };
  let capped = false;
  (rules || []).forEach((rule: any) => {
    if (!rule || !rule.id) return;
    if (!rule.enabled) {
      counts.disabledRules++;
      return;
    }
    const config = plainObject(rule.triggerConfig) ? rule.triggerConfig : {};
    const agent = rule.execMode === "agent";
    // 秒级轮询是常驻心跳：展开会挤满时间线，用户要看的是真正处理到期项的业务排期。
    const everySeconds = Number(config.everySeconds) || 0;
    if (!agent && !pollInTimeline && config.kind === "interval" && everySeconds > 0 && everySeconds < POLL_MAX_SECONDS) {
      counts.pollRules++;
      counts.pollNames.push(String(rule.name || rule.id));
      return;
    }
    if (agent) counts.agentRules++;
    else if (rule.triggerType === "event") {
      counts.eventRules++;
      return;
    } else if (rule.triggerType === "manual") {
      counts.manualRules++;
      return;
    } else counts.scheduledRules++;

    const tz = !agent && config.kind === "dailyAt" ? String(config.tz || "") : "";
    const agentTiming = agent && plainObject(config.timing) ? config.timing : null;
    const next = Number(rule.nextRunAt) || 0;
    let at: number | null = agent
      ? next > nowMs
        ? next
        : null
      : next > nowMs
        ? next
        : nextAt(rule.triggerType, config, nowMs);

    let emitted = 0;
    while (at != null && at <= until) {
      if (emitted >= PER_RULE_CAP) {
        capped = true;
        break;
      }
      items.push({
        ruleId: String(rule.id),
        name: String(rule.name || rule.id),
        at,
        kind: agent ? "agent" : String(config.kind || "schedule"),
        execMode: agent ? "agent" : "action",
        origin: rule.origin === "plugin" ? "plugin" : "user",
        actionName: String(rule.actionName || ""),
        tz,
        triggerConfig: config,
        agentTiming,
      });
      emitted++;
      // AI 规则后续时刻由宿主排程决定，本地不虚构。
      if (agent) break;
      at = nextAt(rule.triggerType, config, at);
    }
  });
  items.sort(
    (a, b) => a.at - b.at || a.name.localeCompare(b.name) || a.ruleId.localeCompare(b.ruleId),
  );
  return {
    now: nowMs,
    hours,
    until,
    items: items.slice(0, limit),
    total: items.length,
    ...counts,
    capped: capped || items.length > limit,
  };
}
