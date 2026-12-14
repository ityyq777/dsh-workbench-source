/**
 * @wb/sdk：DSH 原生业务插件与工作台宿主之间的契约。
 * dsh-workbench 是宿主；各业务插件是普通 cordis 插件，inject ["workbench"] 后在 apply 里调
 * ctx.workbench.registerDomain({...}) 注册自己的 action / view / 表。
 *
 * 契约按主题拆到同目录的 views / data / config / capabilities / domain-def / host / client-slots，
 * 这里只做汇总再导出，保持 `@wb/sdk` 的公开入口不变。
 */

export { parseDomainRoles, type DomainRoleDef } from "./roles.js";
export * from "./domain-tables.js";
export type { DomainCloudApi } from "./domain-cloud.js";
export * from "./display.js";

export * from "./views.js";
export * from "./data.js";
export * from "./config.js";
export * from "./capabilities.js";
export * from "./domain-def.js";
export * from "./host.js";
export * from "./client-slots.js";
