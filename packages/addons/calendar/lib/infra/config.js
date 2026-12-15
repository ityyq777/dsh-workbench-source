/**
 * 日历插件的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：一棵树同时描述分组（卡片）与配置项（行）：分组带 children，
 * 子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain
 * 一起登记。读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），
 * 默认值仍留在本文件——默认值与改造前的硬编码常量一致，升级后行为不变。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "calendar";

// 分组按「默认值 / 日程视图」两段组织：前者影响新建事件与服务端兜底，后者只影响桌面日程页的铺法。
export const CONFIG_NODES = [
  { kind: "group", id: "defaults", zh: "默认值", en: "Defaults",
    children: [
      {
        kind: "item",
        id: "calendar.defaultDuration",
        type: "int",
        surface: "ui",
        apply: "mount",
        default: 60,
        min: 5,
        max: 480,
        zh: "默认事件时长（分钟）",
        en: "Default event duration (minutes)",
        hintZh: "新建日程时默认的事件长度，单位分钟（5–480）。快速录入面板把它预填进「时长」输入框；日程页的新建表单不显示时长，直接用它在开始时间上算出结束时间，接口或备份只给了开始时间时也按它补全。\n设 15–30 分钟适合会议、提醒这类碎片安排，设 120–480 分钟适合培训、评审这类占半天的大块安排。",
        hintEn: "Default length of a new event, in minutes (5–480). The quick-create panel prefills its Minutes field with it; the agenda page form has no duration field and simply adds it to the start time, and server-side creation or import fills a missing end time the same way.\nUse 15–30 minutes for meetings and reminders, or 120–480 for half-day blocks such as training or reviews.",
      },
    ],
  },
  { kind: "group", id: "views", zh: "日程视图", en: "Agenda views",
    children: [
      {
        kind: "item",
        id: "calendar.upcomingDays",
        type: "int",
        surface: "ui",
        apply: "mount",
        default: 14,
        min: 1,
        max: 60,
        zh: "日程页未来天数",
        en: "Upcoming days on the agenda page",
        hintZh: "日程页从今天起往后铺多少天的日期分栏（1–60），另外固定保留一行「昨天」用来接住仍在进行的跨天日程；日历列表页不受这一项影响。\n设为 1–3 天得到紧凑的近日视图，调到 30–60 天可以一次看完一两个月的安排，代价是页面变得很长，要往下滚动很久。",
        hintEn: "How many day columns the agenda page lays out from today (1–60); a fixed yesterday row is added to catch multi-day events still running, and the calendar list page is unaffected.\n1–3 days gives a compact near-term view, while 30–60 shows one or two months at once, at the cost of a much longer page to scroll through.",
      },
    ],
  },
];

// 声明映射、绑定宿主句柄与读取缓存统一走共享适配器；本文件只留节点树与域策略。
const adapter = createConfigAdapter({ domain: DOMAIN, nodes: CONFIG_NODES });

export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const loadConfig = adapter.loadConfig;
export const configValues = adapter.configValues;
