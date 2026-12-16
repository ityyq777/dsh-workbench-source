/**
 * wb-addon-calendar：本地日历、事件、参与人与提醒。
 * 当前版本：0.3.0（以 package.json 为准）。
 * 版本历史见 CHANGELOG.md。
 */
import { bindClock, ensureSchema } from "./db/db.js";
import { createRequire } from "node:module";

// 版本号只认 package.json：首页插件卡读的就是这里注册的 version。
const ADDON_VERSION = createRequire(import.meta.url)("../package.json").version;
import { createCalendar } from "./domain/calendar.js";
import { registerCalendarActions } from "./domain/actions.js";
import { bindHostConfig, configDecl } from "./infra/config.js";
import { exportCalendarData, importCalendarData } from "./infra/backup.js";

export const inject = ["workbench"];
let engine = null;
let domainApi = null;

function requireApi() {
  if (!domainApi) throw new Error("日历模块尚未初始化");
  return domainApi;
}

export function setup(api) {
  // 配置句柄先绑：引擎与 action 都在它之后创建，读到的一定是当前方案的生效值。
  bindHostConfig(api);
  if (typeof api.now === "function") bindClock(api.now);
  ensureSchema(api.db);
  domainApi = api;
  engine = createCalendar({ db: api.db, host: api, log: api.log });
  registerCalendarActions(api, engine);
  if (typeof api.registerSearchProvider === "function") {
    api.registerSearchProvider({ domainId: "wb-addon-calendar", search: (q, opts) => engine.search(q, opts) });
  }
  api.log("calendar domain ready", api.addon.version);
}

export function apply(ctx) {
  const host = ctx.workbench;
  if (!host) throw new Error("dsh-workbench 未加载：缺少 workbench 服务");
  ctx.effect(() => host.registerDomain({
    id: "wb-addon-calendar",
    title: "日历",
    description: "本地日历、事件、参与人、提醒；RRULE 只存原文，提醒复用消息插件",
    version: ADDON_VERSION,
    // 更新来源：宿主「插件」页按它查新版本并安装（只认官方 npm registry）。
    update: { source: "npm", package: "dsh-workbench-calendar" },
    category: "work",
    // 四张日历表随备份迁移，也参与云同步：参与人/提醒是事件的行级子表，删改靠墓碑传播。
    tables: [
      { name: "calendar", persistence: "persistent", backupKey: "calendars" },
      { name: "calendar_event", persistence: "persistent", backupKey: "events" },
      { name: "calendar_attendee", persistence: "persistent", backupKey: null },
      { name: "calendar_reminder", persistence: "persistent", backupKey: null },
    ],
    sync: {
      tables: [
        { name: "calendar" },
        { name: "calendar_event" },
        { name: "calendar_attendee" },
        { name: "calendar_reminder" },
      ],
    },
    views: [
      { id: "events", title: { zh: "日程", en: "Agenda" } },
      { id: "calendars", title: { zh: "日历", en: "Calendars" } },
      { id: "config", title: { zh: "设置", en: "Settings" } },
    ],
    // 默认时长与日程页铺法交宿主配置中心，配置页可见可调（见 lib/infra/config.js）。
    config: configDecl(),
    capability: {
      taskOwnership: { boundary: "日程用 calendar.eventCreate；需要跟进的行动项用 tasks.create。", query: "calendar" },
      summary: "保存本地日历与事件，支持参与人、提醒和跨域搜索；不做 CalDAV 同步。",
      records: [{ kind: "event", title: "日程", description: "标题、起止时间、时区、地点、参与人、提醒。", when: ["安排会议或日程", "查询某段时间的安排"], notFor: ["任务", "邮件"], primaryAction: "calendar.eventCreate", keyArgs: ["title", "startAt", "endAt"] }],
      fields: [
        { name: "title", type: "string", description: "事件标题，必填" },
        { name: "startAt", type: "number", description: "开始 UTC 毫秒" },
        { name: "endAt", type: "number", description: "结束 UTC 毫秒，默认开始 +1h" },
        { name: "tz", type: "string", description: "IANA 时区" },
      ],
      notFor: ["不做 CalDAV 同步", "不展开 RRULE"],
      notes: ["日历、事件与参与人会随云同步在多台设备间收敛；备份同样包含日历与事件。", "提醒通过 message.send 发送，不新建通知通道。"],
    },
    // 逐行导入：同一份备份重复导入不产生第二份日历/事件（自然键兜底 + 策略在骨架里裁决）。
    exportData: () => exportCalendarData(requireApi()),
    importData: (payload, _ctx, options) => importCalendarData(requireApi(), payload, options, engine),
    setup,
  }), "calendar-domain");
}

export const CALENDAR_DOMAIN = "wb-addon-calendar";
