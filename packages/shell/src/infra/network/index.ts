/**
 * network 子模块的装配入口（原 `infra/network.ts`，行为与导出面不变）。
 *
 * 这里只做三件事：
 *   1. 按文件职责建出云端客户端与同步核心；
 *   2. 注册 `/workbench/hooks` 与 `/workbench/api` 两条 prefix 路由，并把
 *      `/workbench/api` 的 if 链换成同顺序的路由表；
 *   3. 返回 `{ runSync, cloudRequest }`，供宿主 index.ts 的晚绑定持有者接线。
 *
 * 路由文件与自己管的分支：
 *   api-observe.ts  /events /domains /role-catalog /session-role /audit /resources/content /schema
 *   api-backup.ts   /backup/domain-db /backup/export /backup/import /data/clear
 *   api-actions.ts  /domains/:id/actions/:name
 *   api-sync.ts     /sync/now /sync/status /sync/conflicts /sync/conflicts/prune /sync/conflicts/:id/resolve
 *   api-cloud.ts    /cloud/config /cloud/test
 *   api-account.ts  /account /device /account/login /account/logout
 */
import { actionErrorText } from "../../actions/action-output.js";
import type { NetworkPorts } from "../../types/host-ports.js";
import { createCloudClient } from "./cloud-client.js";
import { createSyncCore } from "./sync-core.js";
import { installHooks } from "./hooks.js";
import { handleObserveRoutes } from "./api-observe.js";
import { handleBackupRoutes } from "./api-backup.js";
import { handleActionRoutes } from "./api-actions.js";
import { handleSyncRoutes } from "./api-sync.js";
import { handleCloudRoutes } from "./api-cloud.js";
import { handleAccountRoutes } from "./api-account.js";
import type { ApiRequest, ApiRoute, NetworkRuntime } from "./ports.js";

export type { NetworkContext, NetworkPorts, ResourceContentResult } from "../../types/host-ports.js";

export function installNetwork(ports: NetworkPorts): {
  runSync: () => Promise<Record<string, unknown>>;
  cloudRequest: (path: string, init?: RequestInit, retry?: boolean) => Promise<Response>;
} {
  const cloud = createCloudClient(ports);
  const sync = createSyncCore(ports, cloud);
  const runtime: NetworkRuntime = { ports, cloud, sync };

  // 顺序与拆分前的 if 链一致：观测 → 备份 → action 分发 → 同步 → 云端 → 账号。
  const routes: ApiRoute[] = [
    handleObserveRoutes,
    handleBackupRoutes,
    handleActionRoutes,
    handleSyncRoutes,
    handleCloudRoutes,
    handleAccountRoutes,
  ];

  const { ctx } = ports;
  installHooks(ports);

  // ── HTTP：/workbench/api/*（同域 cookie 之外的连接门由 host connection.requestRejection 兜底）──
  ctx.effect?.(
    () =>
      ctx.webServer?.register?.(
        {
          kind: "prefix" as const,
          path: "/workbench/api",
          handler: async (req: any, res: any) => {
            const rejection = ctx.connection?.requestRejection?.(req);
            if (rejection !== undefined) {
              res.statusCode = rejection;
              res.end(JSON.stringify({ ok: false, error: "connection rejected" }));
              return;
            }
            const url = new URL(req.url ?? "", "http://local");
            const p = url.pathname.replace(/^\/workbench\/api/, "");
            const m = req.method ?? "GET";
            const bodyOf = async () => {
              const chunks: Buffer[] = [];
              for await (const c of req) chunks.push(c as Buffer);
              try {
                return JSON.parse(Buffer.concat(chunks).toString() || "{}");
              } catch {
                return {};
              }
            };
            const rawBodyOf = async (maxBytes = 64 * 1024 * 1024) => {
              const chunks: Buffer[] = [];
              let total = 0;
              for await (const c of req) {
                const buf = c as Buffer;
                total += buf.length;
                if (total > maxBytes) throw new Error("请求体超过上限（" + Math.round(maxBytes / 1024 / 1024) + "MB）");
                chunks.push(buf);
              }
              return Buffer.concat(chunks);
            };
            const send = (code: number, obj: unknown) => {
              res.writeHead(code, { "content-type": "application/json" });
              res.end(JSON.stringify(obj));
            };
            const request: ApiRequest = { req, res, url, path: p, method: m, send, bodyOf, rawBodyOf };

            try {
              for (const route of routes) {
                if (await route(request, runtime)) return;
              }
              return send(404, { ok: false, error: "no route " + m + " " + p });
            } catch (e) {
              return send(500, { ok: false, error: actionErrorText(e) });
            }
          },
        },
        "workbench-http",
      ),
    "workbench-http",
  );

  return { runSync: sync.run, cloudRequest: cloud.request };
}
