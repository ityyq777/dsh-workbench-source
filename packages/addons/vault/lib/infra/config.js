/**
 * 凭据保险箱的配置声明与生效值读取层。
 *
 * CONFIG_NODES 是配置项的唯一事实源：分组（卡片）与配置项（行）按 children 顺序混排，宿主按深度优先
 * 顺序渲染；configDecl() 把它翻译成宿主统一配置中心的声明，随 registerDomain 一起登记。
 * 读取走 setup 注入的 api.config（首次取值后缓存，宿主推送变更时失效），默认值仍写在本文件。
 *
 * 分组 id 只影响展示，条目 id 才是用户覆盖值的存储键：分组可以自由重排、改名、加层级；
 * 条目 key 一旦发布就不要改，确需改名只能补 aliases。
 */

import { createConfigAdapter } from "../../../lib/backend/config-adapter.js";

export const DOMAIN = "vault";

// 业务代码按语义取默认值，避免在领域层再写一遍魔法数字。
export const DEFAULT_IDLE_MINUTES = 15;
export const DEFAULT_AUTO_HIDE_SECONDS = 30;

export const CONFIG_NODES = [
  { kind: "group", id: "lock", zh: "锁定", en: "Locking",
    children: [
      {
        kind: "item",
        // 空闲锁定由 vault.touch() 执行：超过这个分钟数就丢掉内存里的 DEK。
        id: "vault.idleMinutes", type: "int", surface: "ui", apply: "mount",
        default: DEFAULT_IDLE_MINUTES, min: 1, max: 120,
        zh: "空闲自动锁定（分钟）", en: "Auto lock (minutes)",
        hintZh: "解锁后连续多少分钟没有任何操作，保险箱就自动上锁并清掉内存里的密钥（1–120）。查看明文、复制、新建或修改条目都会把倒计时重新计满；到点后下一次操作会先锁定，再要求重新输入主密码。\n设 1 分钟最保守，离开座位片刻即锁；拉到 120 分钟适合长时间连续录入，但在共用电脑上暴露的窗口更长。",
        hintEn: "Minutes of inactivity (1–120) after which the vault locks itself and drops the in-memory key. Every reveal, copy, create or edit resets the countdown; once it has elapsed, the next action locks the vault and asks for the master passphrase again.\nUse 1 minute when you step away often, or up to 120 minutes for long editing sessions, knowing the vault stays open longer on a shared machine.",
      },
    ],
  },
  { kind: "group", id: "reveal", zh: "明文显示", en: "Plaintext",
    children: [
      {
        kind: "item",
        // 明文弹层的自动收回倒计时：到点立刻清空明文，点「继续显示」重新计满。
        id: "vault.autoHideSeconds", type: "int", surface: "ui", apply: "mount",
        default: DEFAULT_AUTO_HIDE_SECONDS, min: 5, max: 300,
        zh: "明文显示时长（秒）", en: "Plaintext timeout (seconds)",
        hintZh: "在保险箱里点「显示明文」后，明文在屏幕上停留的秒数（5–300）；倒计时走完就自动收起，如果之前复制过，剪贴板也会一并清空。弹层上的倒计时实时可见，点「继续显示」会重新计满一整轮，而不是无限续期。\n设为 5 秒适合有人可能经过时快速核对，调到 300 秒便于逐条抄录，但屏幕暴露的时间也更长。",
        hintEn: "Seconds (5–300) a revealed secret stays on screen in the vault before the overlay closes and clears anything it copied to the clipboard. The countdown is visible, and Continue restarts a full round rather than extending indefinitely.\nUse 5 seconds when someone may walk past, or up to 300 seconds to transcribe several entries, accepting that the secret is exposed longer.",
      },
    ],
  },
];

// 声明映射、绑定宿主句柄与读取缓存统一走共享适配器；本文件只留节点树与域策略。
const adapter = createConfigAdapter({ domain: DOMAIN, nodes: CONFIG_NODES });

export const CONFIG_GROUPS = adapter.CONFIG_GROUPS;
export const CONFIG_ITEMS = adapter.CONFIG_ITEMS;
export const configDecl = adapter.configDecl;
export const bindHostConfig = adapter.bindHostConfig;
export const loadConfig = adapter.loadConfig;
export const configValues = adapter.configValues;
