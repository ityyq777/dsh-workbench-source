import type { DatabaseSync } from "node:sqlite";
import type { DomainDef, DomainActionDef, DomainHookHandler, DomainSetupApi } from "@wb/sdk";
import type { MigrationResult } from "../infra/migration/guard.js";
import type { CloudConfig } from "../infra/cloud-config.js";
/** 同步凭据：共享云端来自登录令牌，私人云端由访问密钥合成。 */
export interface CloudCreds {
  accessToken: string;
  refreshToken: string;
  userId: string;
  deviceId: string;
}
export interface WbState {
  db: DatabaseSync;
  creds: CloudCreds | null;
  cloudUrl: string;
  /** 当前选择的云端类型与连接配置。 */
  cloudConfig: CloudConfig;
}

export interface RegisteredDomain {
  def: DomainDef;
  /** 宿主解析后的首页栏目 id（未声明或未知 id 已归入兜底栏目） */
  category: string;
  actions: Map<string, DomainActionDef>;
  hooks: Map<string, DomainHookHandler>;
  error: string | null;
  dispose: (() => void) | null;
  /** 注册时构造的初始化上下文；界面「重试」用它重跑同一个 setup（不重复注册 action） */
  setupApi?: DomainSetupApi;
  /** 最近一次迁移结果（宿主 meta 里的同一份数据，内存态给 publicInfo 直接用） */
  migration?: MigrationResult | null;
}
export type Subscriber = (event: string, data: unknown) => void;
