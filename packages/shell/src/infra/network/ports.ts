/**
 * network 子模块的内部契约。
 *
 * 拆分后几块之间只通过这里声明的窄面互相看到：云端客户端、同步核心、单次 HTTP 请求的上下文，
 * 以及路由处理器能拿到的运行时。对外导出面仍然只有 `installNetwork`（见 `index.ts`）；
 * 端口类型本身仍定义在 `types/host-ports.ts`，本文件不改它、也不重复声明。
 */
import type { SyncDomain, SyncEngine } from "../../sync/sync.js";
import type { NetworkPorts } from "../../types/host-ports.js";

/** 同步身份：账号、设备与同步纪元（来自云凭据与本地 sync_state）。 */
export interface SyncIdentity {
  userId: string;
  deviceId: string;
  epoch: string;
}

/** 云端请求客户端：对应拆分前的 cloudFetch / cloudRequest / cloudHealth 三件套。 */
export interface CloudClient {
  /** 带 access token 的 JSON 请求；401 时尝试 refresh 一次，超时/网络错误收敛成带 code 的异常。 */
  fetchJson(
    path: string,
    init?: RequestInit & { json?: unknown },
    retry?: boolean,
    timeoutMs?: number,
  ): Promise<any>;
  /** 原始 Response 版本：给业务域的 setup.cloud 用，业务域自己读状态码与字节流。 */
  request(path: string, init?: RequestInit, retry?: boolean): Promise<Response>;
  /** 轻量健康探测；结果缓存 10s，失败不抛异常。 */
  health(): Promise<Record<string, unknown>>;
  /** 登录、登出、切换云端后清掉健康缓存，下一次探测重新打。 */
  resetHealthCache(): void;
}

/** 同步核心：身份、域清单、进度快照、引擎装配与 runSync 都在这里。 */
export interface SyncCore {
  /** 业务域 + 宿主伪域的同步清单（/sync/status 与冲突处置共用）。 */
  domains(): SyncDomain[];
  /** 账号/设备/纪元的本地绑定；未登录时抛 "not logged in"。 */
  ensureIdentity(): SyncIdentity;
  /** 按当前状态新建一台引擎（未登录时身份为空串），/sync/status 与 /device 用它取状态。 */
  createEngine(): SyncEngine;
  run(): Promise<Record<string, unknown>>;
  busy(): boolean;
  progress(): Record<string, unknown> | null;
}

/** /workbench/api 每次请求的上下文：解析结果、读体助手与 JSON 回包。 */
export interface ApiRequest {
  req: any;
  res: any;
  url: URL;
  /** 去掉 `/workbench/api` 前缀后的路径。 */
  path: string;
  method: string;
  send(code: number, obj: unknown): void;
  bodyOf(): Promise<any>;
  rawBodyOf(maxBytes?: number): Promise<Buffer>;
}

/** 单条路由的处理器：返回 true 表示这一条已经回包，false 表示不归它管。 */
export type ApiRoute = (r: ApiRequest, rt: NetworkRuntime) => boolean | Promise<boolean>;

/** 路由处理器能看到的共享设施；顺序敏感的路由链由 `index.ts` 按拆分前顺序拼装。 */
export interface NetworkRuntime {
  ports: NetworkPorts;
  cloud: CloudClient;
  sync: SyncCore;
}
