import { validateSharedTables, type DomainSharedTableDecl, type DomainTableDecl } from "./domain-tables.js";
import type { DomainAutomationsDecl, DomainEventDecl, DomainViewDecl } from "./views.js";
import type { DomainCapability, DomainSetupApi } from "./capabilities.js";
import type { DomainConfigDecl } from "./config.js";
import type { DomainRoleDef } from "./roles.js";
import type { DomainDataContext, DomainImportOptions, DomainImportReport, DomainSyncDef } from "./data.js";

/** 业务域定义：DSH 插件 apply() 里交给宿主。 */
export interface DomainDef {
  /** 稳定 id，如 wb-addon-tasks；用于 DOM / action 归属 / 跨插件探测 */
  id: string;
  title: string;
  description?: string;
  version: string;
  /**
   * 声明贡献的表（备份与文档用；建表仍由业务插件负责）。
   * 同时是宿主「数据」页的读取白名单：宿主只读这里声明过的表名，
   * 声明成对象时可以给出中文名、说明、默认排序列与列掩码。
   */
  tables?: Array<string | DomainTableDecl>;
  /** 跨域共享表：读写他域建的表须在此登记；字符串=只读，写要用 { name, access: "write" }。 */
  sharedTables?: Array<string | DomainSharedTableDecl>;
  /**
   * npm 更新来源：宿主「插件」页据此检查新版本并给一键安装入口；只接受官方 npm registry。
   * 不声明就只能在插件市场里手装。
   */
  update?: DomainUpdateSource;
  /**
   * 事件授权清单：`publishes` 里的类型才允许 api.events.push。
   * 订阅只有一个入口：`subscriptionAction` 指向本域一个无入参、`origins: ["plugin"]` 的 action，
   * 宿主每轮 drain 调用它并按返回的完整类型集合投递；没有静态订阅数组，也不存在登记表回退。
   */
  events?: {
    publishes?: DomainEventDecl[];
    /** 订阅查询 action 的完整名字（如 mail.eventSubscriptions），必须是本域已注册 action */
    subscriptionAction?: string;
  };
  /**
   * 内置自动化规则清单：只给指针，不给规则本身。
   *
   * 自动化服务在 setup 落定后调 `manifestAction` 取 `{ rules: [...] }`，规则集可以随配置、
   * 随数据变化；用户可启停但不能删。只允许调用本域 action；event 触发要求该域声明
   * subscriptionAction。清单里消失的规则停用并标记「插件已不再声明」，运行记录保留。
   */
  automations?: DomainAutomationsDecl;
  /** 同步声明：tables 为 [] 表示本域不同步（不回退）；表只写策略 id（缺省 row，whole 需 reconcile）；省略 sync 回退同步全部持久表，已 deprecated */
  sync?: DomainSyncDef;
  /** UI 视图贡献点：客户端模块注册同名 view 后出现在工作台首页 */
  views?: DomainViewDecl[];
  /**
   * 本插件往哪些界面插槽贡献组件（宿主白名单 id，见 WbSlotCatalogEntry）。只用于能力清单说明缺口：
   * 声明了贡献但落点属主没装时 capabilities 会写出"无落点"；渲染由客户端插槽注册表负责，这里不承载组件。
   */
  slots?: string[];
  /**
   * 本插件的界面**渲染**哪些插槽（即它会放 <Slot> 落点）。与 slots 合起来才能回答「谁贡献、谁提供落点」。
   */
  slotHosts?: string[];
  /** 首页栏目 id（宿主枚举，见 /workbench/api/domains 的 categories）；缺省/空串/未知一律落「其他」。 */
  category?: string;
  /** 能力清单：声明本域记录什么、首选 action；缺省时宿主回退到 description + action 列表 */
  capability?: DomainCapability;
  /**
   * 配置声明：本域有哪些配置项、分组与默认值。声明后宿主「配置」页负责渲染与写入，
   * 插件只读内存缓存（DomainSetupApi.config），不再维护自己的配置方案表。
   */
  config?: DomainConfigDecl;
  /** 可选的会话角色清单，完整标识由域 id 和本地角色 id 组成。 */
  roles?: DomainRoleDef[];
  /** 业务插件自己的建表/注册逻辑；宿主调用并保存返回值作为清理函数 */
  setup?(api: DomainSetupApi): void | (() => void) | Promise<void | (() => void)>;
  /** 导出本插件的业务数据；返回可 JSON 序列化的对象，由宿主写入压缩包。 */
  exportData?(ctx: DomainDataContext): unknown | Promise<unknown>;
  /** 导入排序依赖：备份清单中存在的这些域须先尝试导入；不要求安装，也不保证其导入成功。循环依赖在任何写入前拒绝。 */
  backupAfter?: string[];
  /** 导入本插件负责的数据；raw 是压缩包里的原始文本，插件自行 JSON.parse/校验。 */
  importData?(raw: string, ctx: DomainDataContext, options?: DomainImportOptions): DomainImportReport | Promise<DomainImportReport>;
}

/**
 * 声明形状自检：dev（NODE_ENV !== "production"）只 warn 并返回 false，production 直接抛错，
 * 免得带病声明上线。返回是否合法；宿主 registerDomain 另有一层同类校验。
 */
export function assertDomainDef(def: DomainDef): boolean {
  const d = (def || {}) as any;
  const bad: string[] = [];
  const fail = (msg: string) => bad.push(msg);
  const badTable = (t: any) => (typeof t === "string" ? !t : !t || typeof t.name !== "string");
  const records = d.capability && d.capability.records;
  const id = String(d.id || "");
  if (!/^wb-addon-[a-z0-9][a-z0-9_-]*$/.test(id)) fail("id 必须以 wb-addon- 开头，如 wb-addon-tasks");
  if (!String(d.title ?? "").trim()) fail("title 不能为空");
  if (!String(d.version ?? "").trim()) fail("version 不能为空");
  if (!Array.isArray(d.tables) || d.tables.length === 0) fail("tables 必须是非空数组");
  else if (d.tables.some(badTable)) fail("tables 每项须是表名或带 name 的对象");
  const sharedError = validateSharedTables(d.sharedTables);
  if (sharedError) fail(sharedError);
  if (d.actions !== undefined && !Array.isArray(d.actions)) fail("actions 必须是数组");
  if (d.sync !== undefined && !Array.isArray(d.sync && d.sync.tables)) fail("sync.tables 必须是数组");
  if (records !== undefined && !Array.isArray(records)) fail("capability.records 必须是数组");
  if (!bad.length) return true;
  const msg = "DomainDef " + String(d.id || "(缺 id)") + " 形状有问题：" + bad.join("；");
  const env = (globalThis as any).process?.env?.NODE_ENV;
  if (env === "production") throw new Error(msg);
  console.warn("[wb-sdk]", msg);
  return false;
}

/**
 * 插件的 npm 更新来源。声明之后宿主可以替你检查版本、给出安装动作；
 * 宿主只调它自己的插件管理器（profile 的安装记录仍由 DSH 维护，插件不手工改 profile）。
 */
export interface DomainUpdateSource {
  /** 目前只有 npm；留成字段是为了将来支持别的分发方式 */
  source: "npm";
  /** npm 包名，必须与本插件安装时的包名一致 */
  package: string;
  /** registry 地址，缺省为官方源 https://registry.npmjs.org；其它源会被拒绝 */
  registry?: string;
  /** 发布通道，如 latest / beta；缺省 latest */
  distTag?: string;
}
