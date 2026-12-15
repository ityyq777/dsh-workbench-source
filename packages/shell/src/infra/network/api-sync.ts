/**
 * HTTP：`/workbench/api` 的同步面。
 *
 * 管这几条分支（顺序与拆分前一致）：
 *   POST /sync/now（未登录直接 400，否则跑一轮）、GET /sync/status（引擎状态 + 进度 +
 *   云端可达性 + 自动同步排期）、GET /sync/conflicts、POST /sync/conflicts/prune、
 *   POST /sync/conflicts/:id/resolve。
 */
import { listConflicts, pruneConflicts, resolveConflict } from "../../sync/sync.js";
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理四条 `/sync/*` 分支；返回 true 表示已回包。 */
export async function handleSyncRoutes(req: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, url, send, bodyOf } = req;
  const { ports, cloud, sync } = rt;
  const { state, clock, getSyncSchedule } = ports;

  if (p === "/sync/now" && m === "POST") {
    if (!state.creds) {
      send(400, { ok: false, error: "not logged in" });
      return true;
    }
    const report = await sync.run();
    send(200, { ok: true, ...report });
    return true;
  }
  if (p === "/sync/status" && m === "GET") {
    const engine = sync.createEngine();
    const cloudHealth = state.creds
      ? await cloud.health()
      : { reachable: null, status: 0, checked_at: 0 };
    send(200, {
      ok: true,
      logged_in: Boolean(state.creds),
      ...engine.status(),
      // 声明为临时/未声明的表：同步页把它们列出来并说明「不参与同步」。
      excluded: engine.skippedTables(),
      running: sync.busy(),
      progress: sync.progress(),
      cloud: cloudHealth,
      // 自动同步的排期：页面据此显示「下次同步」或「已暂停」。
      schedule: getSyncSchedule ? getSyncSchedule() : null,
    });
    return true;
  }
  if (p === "/sync/conflicts" && m === "GET") {
    const limit = Number(url.searchParams.get("limit") ?? "100");
    send(200, { ok: true, conflicts: listConflicts(state.db, limit) });
    return true;
  }
  // 清理「已自动处置」的冲突留档：只删本地记录，不碰业务数据。
  if (p === "/sync/conflicts/prune" && m === "POST") {
    const removed = pruneConflicts(state.db);
    send(200, { ok: true, removed });
    return true;
  }
  const conflictM = /^\/sync\/conflicts\/(\d+)\/resolve$/.exec(p);
  if (conflictM && m === "POST") {
    const body = await bodyOf();
    const action = String(body.action ?? "");
    if (action !== "keep_local" && action !== "keep_server" && action !== "dismiss") {
      send(400, { ok: false, error: "action 必须是 keep_local/keep_server/dismiss" });
      return true;
    }
    const ok = resolveConflict(state.db, Number(conflictM[1]), action, clock.now(), sync.domains());
    send(ok ? 200 : 404, { ok });
    return true;
  }

  return false;
}
