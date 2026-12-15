import type { SessionControllerPort } from "../actions/agent-run.js";
/**
 * 会话角色相关的宿主服务安装：会话控制器与系统提示段落。
 * 服务是否可用由 DSH 决定，缺服务时只记日志，不阻断宿主启动。
 */
export interface HostSessionDeps {
  ctx: any;
  log: (...args: unknown[]) => void;
  /** DSH 会话服务的晚绑定持有者：服务在 installService 之后才拿到。 */
  sessionScope: { value: SessionControllerPort | null };
  sessionRoles: { prompt(agent: any): string };
}

export function installHostSessionServices(deps: HostSessionDeps): void {
  const { ctx, log, sessionScope, sessionRoles } = deps;

  const trackOn = (scope: any, dispose: unknown) => {
    if (typeof dispose === "function" && typeof scope.effect === "function") scope.effect(() => dispose);
  };
  const installService = (deps: string[], fn: (scope: any) => void) => {
    if (typeof ctx.inject === "function") {
      try {
        ctx.inject(deps, fn);
        return;
      } catch (e) {
        log("注入服务失败", deps.join(","), e);
      }
    }
    try {
      fn(ctx);
    } catch (e) {
      log("安装会话服务失败", deps.join(","), e);
    }
  };

  // 「新建 agent 会话」用的会话控制器：宿主没加载时为 null，action 调用会给明确报错。
  installService(["sessionController"], (scope) => {
    const controller = scope.sessionController;
    sessionScope.value = controller && typeof controller.create === "function" ? controller : null;
  });

  installService(["systemPrompt"], (scope) => {
    const sp = scope.systemPrompt;
    if (!sp || typeof sp.section !== "function") return;
    let order = 510;
    try {
      order = sp.getSectionOrder("PLAN_POLICY") + 10;
    } catch {
      /* 老版本没有命名 order 时退回 510 */
    }
    const dispose = sp.section({
      name: "workbench:session-role",
      order,
      text: (context: any) => {
        return sessionRoles.prompt(context?.agent);
      },
    });
    trackOn(scope, dispose);
  });
}
