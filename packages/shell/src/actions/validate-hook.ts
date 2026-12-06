/**
 * 分发器的入参校验钩子：把校验器接到「找到 action 定义」与「写审计」之间。
 *
 * 单独成文件是为了让 actions.ts 不因这几十行越过 600 行告警线（01-代码风格与目录.md）；
 * 真正的校验逻辑在 validate-args.ts，这里只负责拦截与留痕。
 */
import type { ActionOrigin } from "@wb/sdk";
import { INVALID_ARGS, formatIssues, validateArgs, validationMode } from "./validate-args.js";

export function createArgsValidator(deps: {
  findActionDef: (name: string) => { domainId: string; def: { input?: unknown } } | null | undefined;
  record: (entry: Record<string, unknown>) => unknown;
}) {
  const { findActionDef, record } = deps;

  /** 校验通过即返回；失败时按模式硬抛或告警 + 审计。 */
  return function assertArgsValid(action: string, args: Record<string, unknown>, origin: ActionOrigin): void {
    const found = findActionDef(action);
    if (!found) return;
    const issues = validateArgs(found.def.input, args, action);
    if (!issues.length) return;
    const message = formatIssues(action, issues);
    if (validationMode() === "enforce") {
      const error = new Error(message) as Error & { code?: string };
      error.code = INVALID_ARGS;
      throw error;
    }
    // 告警模式：留一条审计（force 保证只读 action 也能查到），不打断业务调用。
    console.warn("[workbench] 入参校验告警", message);
    record({
      action,
      domain: found.domainId,
      actor: origin,
      ok: false,
      error: "【入参告警，未拦截】" + message,
      args,
      durationMs: 0,
      force: true,
    });
  };
}
