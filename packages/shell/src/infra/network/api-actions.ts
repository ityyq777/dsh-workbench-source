/**
 * HTTP：`/workbench/api` 的界面 action 分发。
 *
 * 只管这一条正则分支：`POST /domains/:domainId/actions/:action`。
 * 归属表 `actionNames()` 决定 action 是否真属于该域，执行仍走宿主的 `invoke(action, body, "ui")`。
 */
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理 `/domains/:id/actions/:name`；返回 true 表示已回包。 */
export async function handleActionRoutes(r: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, send } = r;
  const { actionNames, invoke } = rt.ports;

  const actionM = /^\/domains\/([^/]+)\/actions\/([^/]+)$/.exec(p);
  if (actionM && m === "POST") {
    const id = decodeURIComponent(actionM[1]);
    const action = decodeURIComponent(actionM[2]);
    const owner = actionNames().find((a: { name: string; domainId: string }) => a.name === action);
    if (!owner || owner.domainId !== id) {
      send(404, { ok: false, error: "业务插件未注册该 action：" + action });
      return true;
    }
    const body = await r.bodyOf();
    const out = await invoke(action, body, "ui");
    send(200, { ok: true, result: out.result, text: out.text });
    return true;
  }

  return false;
}
