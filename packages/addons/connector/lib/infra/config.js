/**
 * 连接器插件的配置声明与读取缓存。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按 children 顺序描述，分组可以再套分组，
 * configDecl() 只把它们映射成宿主统一配置中心的声明，随 registerDomain 一起登记；
 * 具体渲染、校验与存储都归宿主，插件不再自带配置表。
 *
 * 读取走 setup 注入的 api.config.values()：首次取值后缓存，宿主推送变更时失效。
 * 这里声明的默认值必须等于改动前的硬编码常量，升级后行为不变。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "connector";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  { kind: "group", id: "fetch", zh: "来源与抓取", en: "Sources",
    children: [
      {
        kind: "item",
        id: "connector.maxItems", type: "int", surface: "api", apply: "api",
        default: 5000, min: 100, max: 50000,
        zh: "单次抓取条目上限", en: "Max items per run",
        hintZh: "连接器每次运行一个来源时，最多接收并写入多少条内容（100–50000）。驱动返回的列表会先截到这个长度，多出来的条目不落库，也不触发新条目通知。\n设为 100 适合高频小步同步，避免一次刷出太多条；调到 50000 适合首次导入大订阅源，但这一轮运行更慢，通知也会集中爆发。",
        hintEn: "How many fetched items a single source run may take (100–50000). The driver's list is truncated to this length; anything beyond is neither stored nor announced as a new item.\nKeep it at 100 for frequent small syncs, or raise it to 50000 for a first import of a large feed, at the cost of a slower run and a burst of notifications.",
      },
    ],
  },
  { kind: "group", id: "schedule", zh: "调度与重试", en: "Scheduling",
    children: [
      {
        kind: "item",
        id: "connector.maxBackoffHours", type: "int", surface: "api", apply: "api",
        default: 6, min: 1, max: 48,
        zh: "失败退避上限（小时）", en: "Max retry backoff (hours)",
        hintZh: "来源抓取失败后，下一次重试要等多久的上限，单位小时（1–48）。实际等待从一个调度间隔的 2 倍开始，连续失败逐次翻倍（最多翻到 64 倍），但不会超过这里设的小时数；封顶后一直按上限重试。\n设为 1 小时适合需要尽快补抓的实时来源，设为 48 小时则让长期失效的来源几乎不再打扰，但恢复后要等很久才会重新尝试。",
        hintEn: "Upper bound, in hours (1–48), on how long a source waits after a failed run. The delay starts at twice the source's schedule interval, doubles with each consecutive failure up to 64 times, and never exceeds this value; once capped it retries at the cap.\nUse 1 hour for feeds that must recover quickly, or 48 hours to leave a long-broken source mostly alone, knowing recovery then takes much longer to retry.",
      },
    ],
  },
  { kind: "group", id: "webhook", zh: "Webhook 接收", en: "Webhook",
    children: [
      {
        kind: "item",
        id: "connector.webhookMaxBodyKb", type: "int", surface: "api", apply: "api",
        default: 256, min: 16, max: 4096,
        zh: "Webhook 请求体上限（KB）", en: "Webhook body limit (KB)",
        hintZh: "Webhook 来源接收推送时允许的最大请求体，单位 KB（16–4096）。请求体超过上限会直接返回 413，不再解析、不入库，用这个上限挡住异常大包并保护本机内存。\n设为 16–64 适合只推标题和链接的轻量通知；若来源会带长正文或附件元数据，可上调到 512 以上，但单次解析占用的内存也随之增加。",
        hintEn: "Maximum request body a webhook source accepts, in KB (16–4096). A larger body is rejected with 413 before parsing or storing, which keeps oversized pushes from consuming local memory.\n16–64 KB suits lightweight notifications that carry only a title and link; raise it past 512 KB if a source sends long articles or attachment metadata, accepting the extra memory per parse.",
      },
    ],
  },
];

// 声明映射、绑定宿主句柄与读取缓存统一走共享适配器；本文件只留节点树与域策略。
const adapter = createConfigAdapter({ domain: DOMAIN, schemaVersion: SCHEMA_VERSION, nodes: CONFIG_NODES });

export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const configValues = adapter.configValues;
