/**
 * automation.* 的 20 个 action 定义：读操作允许 agent，写操作仅 UI。
 *
 * 与业务插件源码 actions.js 的 action 名、描述、入参 schema、返回结构逐项一致。
 * 宿主只需提供 api.action / api.call / api.db / api.shellVersion / api.addon，
 * 因此这里既能挂到业务域（wb-addon-automation），也能挂成宿主元 action。
 *
 * 注意：源码本身没有 render 函数，所以这里也不添加；宿主会按 JSON.stringify 兜底。
 */

import type { ActionOrigin, DomainActionContext, DomainActionDef } from "@wb/sdk";
import type { AutomationEngine } from "./engine.js";
import { now } from "./db.js";
import { buildUpcoming } from "./rule.js";
import { DENIED_PATTERNS, isDenied } from "./whitelist.js";

/**
 * action 归属域：内化后归宿主的元 action 域 wb-shell（与 wb.eventList / wb.dataTables 一致），
 * 不再保留独立的 wb-addon-automation 域，卸载插件后页面路径不会 404。
 */
export const AUTOMATION_DOMAIN = "wb-shell";

const TABLE_WHITELIST: Record<string, string[]> = {
  host_automation_rule: [
    "id",
    "name",
    "enabled",
    "exec_mode",
    "trigger_type",
    "schedule_id",
    "last_status",
    "run_count",
    "error_count",
    "next_run_at",
    "updated_at",
  ],
  host_automation_run: ["id", "rule_id", "trigger", "status", "started_at", "finished_at", "error"],
};

/** 写操作来源校验：与源码 deny() 等价，403。 */
function deny(origin: ActionOrigin, allow: ActionOrigin[]): void {
  if (!allow.includes(origin)) {
    const error = new Error("该操作只允许 " + allow.join("/") + " 调用") as Error & { status: number };
    error.status = 403;
    throw error;
  }
}

/** 宿主注册 action 的最小接口。 */
export interface AutomationActionApi {
  action(name: string, def: DomainActionDef): void;
  /** 宿主 action 调用入口（plugin 来源）；可能是 invoke 包装后的 {result,...}，也可能是裸结果。 */
  call(name: string, args?: Record<string, unknown>, origin?: ActionOrigin): Promise<any>;
  db: any;
  shellVersion?: string;
  addon?: { version?: string };
}

/** actionSchema 里列出的 action 元信息。 */
export interface AutomationActionMeta {
  name: string;
  domain: string;
  description: string;
  input: Record<string, unknown>;
  examples: Record<string, unknown>[];
}

/**
 * 把 19 个 automation.* action 注册到宿主，并返回 actionSchema 用的元信息清单。
 * 返回的 defs 同时可用于宿主 Map<string, DomainActionDef> 形式的注册。
 */
export function registerAutomationActions(
  api: AutomationActionApi,
  engine: AutomationEngine,
): AutomationActionMeta[] {
  const defs: AutomationActionMeta[] = [];

  const action = (name: string, def: DomainActionDef): void => {
    defs.push({
      name,
      domain: AUTOMATION_DOMAIN,
      description: def.description || "",
      input: def.input || { type: "object", properties: {} },
      examples: def.examples || [],
    });
    api.action(name, def);
  };

  action("host.automation.status", {
    description: "自动化域状态：规则数量、启用数、今日运行与配置",
    input: { type: "object", properties: {} },
    execute: () => engine.stats(),
  });

  action("host.automation.ruleList", {
    description: "列出自动化规则及最近一次运行；「交给 AI」规则会附带宿主任务的实时状态",
    input: { type: "object", properties: {} },
    execute: async () => ({ items: await engine.listRulesLive() }),
  });

  action("host.automation.ruleGet", {
    description: "读取一条规则详情",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: (args: any) => engine.getRule(args.id),
  });

  action("host.automation.ruleCreate", {
    origins: ["ui", "agent", "plugin"],
    originsDefault: ["ui", "agent", "plugin"],
    description:
      "创建规则；写操作仅 UI。execMode=action 时直接调用白名单 action，execMode=agent 时由宿主「自动化任务」按时把提示词投给会话",
    input: {
      type: "object",
      properties: {
        name: { type: "string", description: "规则名称，1–80 字；AI 规则同时作为宿主任务标题（≤120 字）" },
        enabled: { type: "boolean" },
        execMode: {
          type: "string",
          enum: ["action", "agent"],
          description: "执行方式：action=调用工作台 action（默认），agent=交给 AI 在会话里执行",
        },
        triggerType: { type: "string", enum: ["schedule", "event", "manual"] },
        triggerConfig: { type: "object", description: "execMode=action 时使用：kind=interval/dailyAt/event/manual" },
        condition: { type: "object" },
        actionName: { type: "string", description: "execMode=action 时必填：已在设置中启用的 action" },
        actionArgs: { type: "object" },
        agent: {
          type: "object",
          description:
            "execMode=agent 时必填：{prompt, timing, target}。timing.kind=every/daily/weekly/cron/rrule/at/after；target.kind=new_once/new/session",
          properties: {
            prompt: { type: "string", description: "每次投递给 agent 的指令" },
            timing: { type: "object", description: "宿主 ScheduleTiming 结构" },
            target: { type: "object", description: "宿主 ScheduleTargetRequest 结构" },
          },
        },
      },
      required: ["name"],
    },
    execute: async (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      return engine.createRule({
        name: args.name,
        enabled: args.enabled,
        execMode: args.execMode,
        triggerType: args.triggerType,
        triggerConfig: args.triggerConfig,
        condition: args.condition,
        actionName: args.actionName,
        actionArgs: args.actionArgs,
        agent: args.agent,
      });
    },
  });

  action("host.automation.ruleUpdate", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description: "局部更新规则；写操作仅 UI。AI 规则的改动会同步到宿主任务；执行方式创建后不可修改",
    input: {
      type: "object",
      properties: {
        id: { type: "string" },
        name: { type: "string" },
        enabled: { type: "boolean" },
        execMode: {
          type: "string",
          enum: ["action", "agent"],
          description: "只能传入与现有值相同的执行方式，用于防止误改；不同会被拒绝",
        },
        triggerType: { type: "string", enum: ["schedule", "event", "manual"] },
        triggerConfig: { type: "object" },
        condition: { type: "object" },
        actionName: { type: "string" },
        actionArgs: { type: "object" },
        agent: {
          type: "object",
          description: "execMode=agent 时整体替换：{prompt, timing, target}",
          properties: {
            prompt: { type: "string" },
            timing: { type: "object" },
            target: { type: "object" },
          },
        },
      },
      required: ["id"],
    },
    execute: async (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      return engine.updateRule({
        id: args.id,
        name: args.name,
        enabled: args.enabled,
        execMode: args.execMode,
        triggerType: args.triggerType,
        triggerConfig: args.triggerConfig,
        condition: args.condition,
        actionName: args.actionName,
        actionArgs: args.actionArgs,
        agent: args.agent,
      });
    },
  });

  action("host.automation.ruleDelete", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description: "软删规则；仅 UI",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      return engine.deleteRule(args.id);
    },
  });

  action("host.automation.ruleRun", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description: "立即执行一次规则；action 规则仍受白名单、条件和频率限制，AI 规则会请求宿主立即投递一次",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      return engine.runRule(args.id, "manual", {});
    },
  });

  action("host.automation.ruleHistory", {
    description: "AI 规则的宿主投递记录（最近在前）；回执只表示 prompt 进了会话收件箱，不代表执行成功",
    input: {
      type: "object",
      properties: {
        id: { type: "string", description: "规则 id" },
        limit: { type: "number", description: "1–100，默认 20" },
        before: { type: "string", description: "上一页最旧一条的消息 id，用于翻页" },
      },
      required: ["id"],
    },
    execute: async (args: any) => {
      const rule = engine.getRule(args.id);
      if (!rule) throw new Error("规则不存在");
      if (rule.execMode !== "agent" || !rule.scheduleId) {
        return { id: args.id, records: [], earlierRecordsUnavailable: false, earlierRecordsPruned: false };
      }
      return engine.agentHistory(rule.scheduleId, args.limit, args.before);
    },
  });

  action("host.automation.agentStatus", {
    description: "宿主「自动化任务」能力：能否使用 AI 执行方式、最小间隔、标题上限、以及未纳入工作台的宿主任务",
    input: { type: "object", properties: {} },
    execute: () => engine.agentStatus(),
  });

  action("host.automation.upcoming", {
    description:
      "未来触发排期：按当前时间展开未来 N 小时内将触发的规则时刻（只读）。时间规则按触发器逐个外推，" +
      "「交给 AI」规则只给宿主排程的下一次投递；事件与手动规则不进入时间线",
    input: {
      type: "object",
      properties: {
        hours: { type: "integer", minimum: 1, maximum: 720, description: "窗口小时数，默认 24，最大 720（30 天）" },
        limit: { type: "integer", minimum: 1, maximum: 500, description: "最多返回条数，默认 120" },
      },
    },
    execute: (args: any) =>
      buildUpcoming(engine.listRules() as any[], now(), Object.assign({}, args || {}, { poll: engine.config().pollInTimeline })),
  });

  action("host.automation.refresh", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description:
      "重新拉取插件内置规则清单（插件改了规则或装回插件后对账用）。不传 domain 时刷新所有已登记清单的域；" +
      "返回每个域的清单 action、拉取状态与规则条数",
    input: {
      type: "object",
      properties: { domain: { type: "string", description: "只刷新某个域（如 wb-addon-connector），省略=全部" } },
    },
    execute: async (args: any) => {
      const domain = String((args && args.domain) || "").trim();
      if (domain) {
        await engine.pullManifest(domain);
        return { items: [Object.assign({ domainId: domain }, engine.manifestState(domain))] };
      }
      await engine.pullAll();
      return { items: engine.manifestList() };
    },
  });

  action("host.automation.manifestList", {
    description: "内置规则清单的拉取状态：每个域登记的清单 action、拉取结果、上次错误与规则条数",
    input: { type: "object", properties: {} },
    execute: () => ({ items: engine.manifestList() }),
  });

  action("host.automation.runList", {
    description: "运行记录列表",
    input: { type: "object", properties: { ruleId: { type: "string" }, limit: { type: "number" } } },
    execute: (args: any) => ({ items: engine.runList({ ruleId: args.ruleId, limit: args.limit }) }),
  });

  action("host.automation.runGet", {
    description: "单条运行记录",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"] },
    execute: (args: any) => engine.runGet(args.id),
  });

  action("host.automation.stats", {
    description: "首页卡片统计",
    input: { type: "object", properties: {} },
    execute: () => engine.stats(),
  });

  action("host.automation.configGet", {
    description: "读取自动化配置",
    input: { type: "object", properties: {} },
    execute: () => engine.config(),
  });

  action("host.automation.configSet", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description: "修改最大规则数、每小时上限、允许调用的 action 与排期是否展开秒级轮询；仅 UI",
    input: {
      type: "object",
      properties: {
        maxRules: { type: "number" },
        perHour: { type: "number" },
        allowedActions: { type: "array", items: { type: "string" } },
        pollInTimeline: { type: "boolean" },
      },
    },
    execute: (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      const patch: Record<string, unknown> = {};
      if (args && args.maxRules !== undefined) patch.maxRules = args.maxRules;
      if (args && args.perHour !== undefined) patch.perHour = args.perHour;
      if (args && args.allowedActions !== undefined) patch.allowedActions = args.allowedActions;
      if (args && args.pollInTimeline !== undefined) patch.pollInTimeline = args.pollInTimeline;
      return engine.saveConfig(patch);
    },
  });

  action("host.automation.actionOptions", {
    description: "本机已启用的 action 清单、硬底线、action 触发类型与执行方式",
    input: { type: "object", properties: {} },
    execute: () => ({
      actions: engine.config().allowedActions,
      denied: DENIED_PATTERNS,
      triggers: ["interval", "dailyAt", "event", "manual"],
      execModes: ["action", "agent"],
    }),
  });

  action("host.automation.actionCatalog", {
    description: "列出宿主全部可被自动化调用的 action（过滤硬底线与 automation 自身）",
    input: { type: "object", properties: {} },
    execute: async () => {
      try {
        const raw: any = await api.call("actions.list", {}, "plugin");
        // 宿主 invoke 返回 { result, text, domainId }，业务插件 api.call 返回裸结果；
        // 两种形状都取一次，避免内化后永远拿到空候选。
        const res = raw && raw.result !== undefined ? raw.result : raw;
        const rows = Array.isArray(res && res.actions) ? res.actions : [];
        const items = rows
          .map((row: any) => ({
            name: String((row && row.name) || ""),
            domain: String((row && row.domain) || ""),
            description: String((row && row.description) || ""),
            origins: row && Array.isArray(row.origins) ? row.origins : [],
          }))
          .filter((row: any) => row.name && !isDenied(row.name))
          .sort((a: any, b: any) => a.name.localeCompare(b.name));
        return { items, error: "" };
      } catch (error) {
        // actions.list 不可用时退化为空候选，设置页仍可手动添加。
        return { items: [], error: String((error && (error as Error).message) || error) };
      }
    },
  });

  action("host.automation.actionSchema", {
    description: "自证 action 清单与输入 schema（供 Action 页读取）",
    input: { type: "object", properties: {} },
    execute: () => ({
      shellVersion: api.shellVersion || "",
      domains: [{ id: AUTOMATION_DOMAIN, version: (api.addon && api.addon.version) || "0.2.0" }],
      actions: defs,
    }),
  });

  action("host.automation.dataTables", {
    description: "数据表白名单与列",
    input: { type: "object", properties: {} },
    execute: () => ({ tables: Object.keys(TABLE_WHITELIST), columns: TABLE_WHITELIST }),
  });

  action("host.automation.dataQuery", {
    origins: ["ui", "agent"],
    originsDefault: ["ui"],
    description: "只读查询白名单表；仅 UI",
    input: {
      type: "object",
      properties: { table: { type: "string" }, limit: { type: "number" }, offset: { type: "number" } },
      required: ["table"],
    },
    execute: (args: any, ctx: DomainActionContext) => {
      deny(ctx.origin, ["ui", "agent"]);
      const table = String(args.table || "");
      if (!TABLE_WHITELIST[table]) throw new Error("表不在白名单：" + table);
      const limit = Math.max(1, Math.min(200, Number(args.limit) || 50));
      const offset = Math.max(0, Number(args.offset) || 0);
      const cols = TABLE_WHITELIST[table].join(",");
      return {
        table,
        rows: api.db.prepare("SELECT " + cols + " FROM " + table + " ORDER BY rowid DESC LIMIT ? OFFSET ?").all(
          limit,
          offset,
        ),
      };
    },
  });

  return defs;
}
