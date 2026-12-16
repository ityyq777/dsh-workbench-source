/**
 * 宿主内建域的表归属声明。
 *
 * 插件域的表白名单来自 DomainDef，经 lifecycle 包进 createGuardedDb；
 * 宿主自己的 resources / automation / config / events / roles 同样有持久化契约，
 * 不能因为「装配层自己人」就永远直连裸库。这里集中列出各内建能力读写的表，
 * 由装配层用同一份 createGuardedDb 包装后注入，越界同样告警/拦截并记审计。
 *
 * 宿主 action 分发层（configSet / dataQuery 等）与同步器要按已安装域动态读写
 * 任意业务表，不属于静态白名单能表达的范围，单独保留裸库入口，不在本清单里。
 */
import type { DatabaseSync } from "node:sqlite";
import type { DomainDef } from "@wb/sdk";
import type { AuditLog } from "../audit.js";
import { createGuardedDb } from "./index.js";

/** 内建子系统的表归属：own 全权读写，shared 按 access 判定。 */
export interface BuiltinDbDef {
  id: string;
  tables: NonNullable<DomainDef["tables"]>;
  sharedTables?: NonNullable<DomainDef["sharedTables"]>;
}

export const BUILTIN_DB_DEFS = {
  resources: {
    id: "wb-shell-resources",
    tables: [
      "resource",
      "resource_link",
      "resource_blob",
      "resource_transfer",
      "resource_transfer_part",
      "resource_op",
      "resource_origin_local",
      "resource_store_local",
      "resource_open_pref",
    ],
    // 资源库内核读宿主配置项（配额、传输并发等）只经 meta 读取。
    sharedTables: [{ name: "meta", access: "read", reason: "读取宿主配置项" }],
  },
  automation: {
    id: "wb-shell-automation",
    tables: ["host_automation_rule", "host_automation_run", "host_automation_meta"],
    // 自动化引擎的调度参数与宿主通用 meta 键共存。
    sharedTables: [{ name: "meta", access: "write", reason: "读写调度参数" }],
  },
  config: {
    id: "wb-shell-config",
    tables: ["host_config_scheme"],
    sharedTables: [{ name: "meta", access: "write", reason: "保存当前方案指针" }],
  },
  events: {
    id: "wb-shell-events",
    tables: ["host_event", "host_event_delivery", "host_event_subscription_probe"],
  },
  roles: {
    id: "wb-shell-roles",
    tables: ["user_role", "user_role_sync", "session_role", "session_message_role"],
  },
} as const satisfies Record<string, BuiltinDbDef>;

export type BuiltinDbName = keyof typeof BUILTIN_DB_DEFS;

/** 按内建域白名单包一层代理；审计 actor 带上 `host:` 前缀，和插件 SQL 区分开。 */
export function guardBuiltinDb(
  db: DatabaseSync,
  name: BuiltinDbName,
  audit?: Pick<AuditLog, "record">,
): DatabaseSync {
  const def = BUILTIN_DB_DEFS[name];
  return createGuardedDb(db, def, { audit, actor: "host:" + def.id });
}
