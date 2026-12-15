/**
 * 工资插件的配置声明与读取缓存。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按 children 顺序描述，分组可以再套分组，
 * configDecl() 只把它们映射成宿主统一配置中心的声明，随 registerDomain 一起登记；
 * 渲染、校验与存储都归宿主，插件不再自带配置表。
 *
 * 读取走 setup 注入的 api.config.values()：首次取值后缓存，宿主推送变更时失效。
 * 这里声明的默认值必须等于改动前的行为（2 位小数、按到账月统计、最近 8 个季度），
 * 升级后统计结果不变。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "salary";
export const SCHEMA_VERSION = 1;

export const CONFIG_NODES = [
  { kind: "group", id: "calc", zh: "金额计算", en: "Calculation",
    children: [
      {
        kind: "item",
        id: "salary.roundDigits", type: "int", surface: "api", apply: "api",
        default: 2, min: 0, max: 4,
        zh: "金额小数位", en: "Decimal places",
        hintZh: "工资记录里金额与百分比的保留小数位（0–4，默认 2）。录入、计算实发与统计汇总都按它四舍五入：两位正好对应人民币的元角分，设为 0 则取整到元，适合日元这类没有辅币的币种。\n调到 3–4 位能看到更细的社保、个税与同比涨幅，但列表和图表里的数字更长；它只影响之后录入与汇总的精度，不会回头改写已保存的记录。",
        hintEn: "Decimal places kept for amounts and percentages (0–4, default 2). Entry, net-pay calculation and statistics all round to it: two matches renminbi's fen, while 0 rounds to whole units for currencies without minor units.\nSetting 3–4 shows finer social insurance, tax and year-over-year figures, at the cost of longer numbers in lists and charts; it affects new entries and aggregates, not records already stored.",
      },
    ],
  },
  { kind: "group", id: "stats", zh: "统计", en: "Statistics",
    children: [
      {
        kind: "item",
        id: "salary.defaultBasis", type: "enum", surface: "api", apply: "api",
        default: "arrival",
        zh: "默认统计口径", en: "Default basis",
        hintZh: "打开工资统计页时默认按哪个日期分月：按到账月用实际发薪日，补发或跨月发放会落进真正拿到钱的那个月；按所属月用工资所属期，便于核对某个月应得的收入。\n页面顶部仍可随时切换口径，这里只决定首次进入时选中哪一个；选「按所属月」时，没填所属期的记录会被单独提示。",
        hintEn: "Which date salary statistics group months by when the page opens: pay date puts a retroactive or cross-month payment in the month the money actually arrived, while income period matches the month the pay was earned, which helps reconcile expected income.\nThe page toolbar can still switch at any time; this only sets the initial choice, and records without an income period are called out separately.",
        values: [
          { value: "arrival", zh: "按到账月", en: "By pay date" },
          { value: "income", zh: "按所属月", en: "By income period" },
        ],
      },
      {
        kind: "item",
        id: "salary.quarterWindow", type: "int", surface: "api", apply: "api",
        default: 8, min: 2, max: 40,
        zh: "季度折线跨度", en: "Quarterly window",
        hintZh: "统计页的季度折线最多画最近多少个季度（2–40），并且只统计真正有记录的季度，记录不足时有多少画多少。\n设 4–8 适合看近一两年的走势，调到 20–40 可以观察更长的涨跌周期；跨度越大，早期季度越稀疏，折线和标签也会更拥挤。",
        hintEn: "How many recent quarters (2–40) the statistics trend chart draws, counting only quarters that actually have records; with less data it draws what exists.\n4–8 suits a one- or two-year view, while 20–40 reveals longer cycles, at the cost of sparser early quarters and a more crowded line and labels.",
      },
    ],
  },
];

// 声明映射、绑定宿主句柄与读取缓存统一走共享适配器；本文件只留节点树与域策略。
const adapter = createConfigAdapter({ domain: DOMAIN, schemaVersion: SCHEMA_VERSION, nodes: CONFIG_NODES });

export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const configValues = adapter.configValues;
