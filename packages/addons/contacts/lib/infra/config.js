/**
 * 联系人插件的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：一棵树同时描述分组（卡片）与配置项（行）：分组带 children，
 * 子分组与配置项按作者顺序混排，宿主按深度优先顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain
 * 一起登记。读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），
 * 默认值仍留在本文件——默认值与改造前的硬编码上限一致，升级后行为不变。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "contacts";

// 只有一组：vCard 批量导入导出是一次性动作，上限调大就是「别再悄悄截断我」。
export const CONFIG_NODES = [
  { kind: "group", id: "batch", zh: "导入导出", en: "Import & export",
    children: [
      {
        kind: "item",
        id: "contacts.exportLimit",
        type: "int",
        surface: "api",
        apply: "api",
        default: 200,
        min: 1,
        max: 5000,
        zh: "一次导出的联系人数",
        en: "Contacts exported at once",
        hintZh: "在「导入导出」页点「导出全部」时最多写出多少张 vCard（1–5000）。联系人列表单页只返回 200 条，把上限设得更大时导出会连续翻页凑满，不再像旧版那样停在第 200 条。\n设 10 左右适合导出一小段做样例，设为 5000 可以把整本通讯录一次带走，代价是一次生成更长的文本。",
        hintEn: "How many vCards a full export may write (1–5000). The contact list returns 200 per page, so a larger limit makes the export page through until it reaches the cap instead of stopping at 200 as before.\nUse about 10 for a small sample, or 5000 to take the whole address book at once, at the cost of a longer generated text.",
      },
      {
        kind: "item",
        id: "contacts.importLimit",
        type: "int",
        surface: "api",
        apply: "api",
        default: 500,
        min: 1,
        max: 5000,
        zh: "一次导入的联系人数",
        en: "Contacts imported at once",
        hintZh: "在「导入导出」页粘贴 vCard 文本时最多读入多少张卡片（1–5000）。超出上限的卡片会被直接丢弃，也不计入结果里的「跳过」；「跳过」只统计姓名或字段不完整、创建失败的那些。\n设 50 左右适合先试导一小批核对字段，设为 5000 可以整本通讯录一次导完。",
        hintEn: "How many cards one pasted vCard import reads (1–5000). Cards beyond the cap are dropped silently and are not counted as skipped; skipped counts only cards that failed validation or creation.\nUse about 50 to test a small batch, or 5000 to bring a whole address book across in one go.",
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
