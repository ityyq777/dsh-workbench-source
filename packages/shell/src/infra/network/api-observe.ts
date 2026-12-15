/**
 * HTTP：`/workbench/api` 的观测与只读面。
 *
 * 管这几条分支（顺序与拆分前一致）：
 *   GET /events（SSE 订阅）、GET /domains（域清单 + 栏目表 + 壳版本）、
 *   GET|POST /role-catalog、GET|POST /session-role、
 *   GET /audit（列表 + 可选统计）、GET|HEAD /resources/content（内置资源出口，支持 Range）、
 *   GET /schema（只读 schema 快照）。
 *
 * 写操作分别在同目录：api-backup（备份与清库）、api-sync（同步）、api-cloud（云端配置）、
 * api-account（账号与设备）。
 */
import type { Subscriber } from "../../types/host-types.js";
import { sessionKey } from "../../session/roles.js";
import { publicCategories } from "../categories.js";
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理观测/只读分支；返回 true 表示已回包。 */
export async function handleObserveRoutes(r: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, url, send } = r;
  const { ports } = rt;
  const {
    subscribers,
    listDomains,
    SHELL_VERSION,
    sessionRoles,
    audit,
    schemaSnapshot,
    resourcesContent,
  } = ports;

  if (p === "/events" && m === "GET") {
    r.res.writeHead(200, {
      "content-type": "text/event-stream",
      "cache-control": "no-cache",
      connection: "keep-alive",
    });
    const sub: Subscriber = (event, data) =>
      r.res.write("event: " + event + "\ndata: " + JSON.stringify(data) + "\n\n");
    subscribers.add(sub);
    r.req.on?.("close", () => subscribers.delete(sub));
    return true;
  }

  if (p === "/domains" && m === "GET") {
    // categories 是宿主定义的栏目表（顺序即首页顺序）；客户端缺它时回退单网格渲染。
    send(200, { ok: true, domains: listDomains(), categories: publicCategories(), shellVersion: SHELL_VERSION });
    return true;
  }

  if (p === "/role-catalog" && (m === "GET" || m === "POST")) {
    try {
      const result = m === "GET" ? {roles: sessionRoles.catalog.list()} : sessionRoles.catalog.mutate(JSON.parse((await r.rawBodyOf(256 * 1024)).toString()));
      send(200, {ok: true, ...result});
    } catch (error) {
      send(400, {ok: false, error: error instanceof Error ? error.message : String(error)});
    }
    return true;
  }

  if (p === "/session-role" && (m === "GET" || m === "POST")) {
    try {
      const body = m === "POST" ? await r.bodyOf() : undefined;
      const sid = sessionKey(m === "GET" ? url.searchParams.get("sessionId") : body?.sessionId);
      const cfg = m === "GET" ? sessionRoles.info(sid) : sessionRoles.patch(sid, body);
      send(200, { ok: true, ...cfg });
    } catch (error) {
      send(400, { ok: false, error: error instanceof Error ? error.message : String(error) });
    }
    return true;
  }

  if (p === "/audit" && m === "GET") {
    // 审计页数据：列表 + 可选统计。参数与 audit.list 保持一致，便于同一套筛选复用到 UI。
    try {
      const q = url.searchParams;
      const pick = (key: string) => (q.get(key) === null ? undefined : String(q.get(key)));
      const result = audit.list({
        action: pick("action"),
        actionPrefix: pick("actionPrefix"),
        actor: pick("actor"),
        domain: pick("domain"),
        ok: pick("ok"),
        q: pick("q"),
        target: pick("target"),
        since: pick("since"),
        until: pick("until"),
        page: pick("page"),
        pageSize: pick("pageSize"),
      } as any);
      const stats = q.get("stats") === "1" ? audit.stats(pick("rangeDays") ?? 30) : null;
      send(200, { ok: true, shellVersion: SHELL_VERSION, ...result, stats });
    } catch (e) {
      send(500, { ok: false, error: String((e && (e as Error).message) || e) });
    }
    return true;
  }

  if (p === "/resources/content" && (m === "GET" || m === "HEAD")) {
    // 资源库内容出口：宿主内置能力，不在子插件 hook 链路上，支持 Range 续传。
    if (typeof resourcesContent !== "function") {
      send(503, { ok: false, error: "resources unavailable" });
      return true;
    }
    const out = await resourcesContent(Object.fromEntries(url.searchParams), r.req.headers.range);
    r.res.writeHead(out.status, out.headers || {});
    const body = out.body as { pipe?: (target: unknown) => unknown } | null | undefined;
    if (body && typeof body.pipe === "function") body.pipe(r.res);
    else r.res.end(out.body ? JSON.stringify(out.body) : "");
    return true;
  }

  if (p === "/schema" && m === "GET") {
    // 只读 schema 快照：Action 页用它渲染运行时注册，不经过 action 执行链路。
    try {
      const domain = String(url.searchParams.get("domain") ?? "").trim();
      send(200, { ok: true, readonly: true, ...schemaSnapshot(domain || undefined) });
    } catch (e: any) {
      send(500, { ok: false, error: String((e && e.message) || e) });
    }
    return true;
  }

  return false;
}
