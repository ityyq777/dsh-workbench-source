/**
 * 自动化执行护栏：硬底线（不可配置）与 action 名合法性校验。
 *
 * 「谁能调用哪个 action」由宿主 Action 分发器按来源决定（ui / agent / sync / plugin）：
 * 规则自动化固定以 plugin 来源调用，AI 自动化在会话里跑、按 agent 来源收敛，
 * 自动化侧不再维护自己的允许清单。这里只剩自动化自身的安全禁令。
 */

/**
 * 永远不允许被自动化调用的 action（硬底线）。
 * host.automation.* 是宿主内置自动化的新名字，同样不能反过来被自动化调用（否则会递归）。
 */
export const DENIED = /^(vault|automation|audit)\.|^host\.automation\.|\.(delete|backup)/i;

/** 给界面展示的硬底线模式清单。 */
export const DENIED_PATTERNS = ["vault.*", "automation.*", "host.automation.*", "audit.*", "*.delete", "*.backup"];

const SEGMENT = /^[A-Za-z_][A-Za-z0-9_]*$/;

/** 是否命中硬底线。 */
export function isDenied(name: unknown): boolean {
  return DENIED.test(String(name || ""));
}

/** action 名必须是 2–3 段、每段为合法标识符。 */
export function validActionName(name: unknown): boolean {
  const text = String(name || "").trim();
  const parts = text.split(".");
  if (parts.length < 2 || parts.length > 3) return false;
  return parts.every((part) => SEGMENT.test(part));
}

/** 建规则前校验 action 名与硬底线；返回中文原因或空字符串。 */
export function checkAction(name: unknown): string {
  const action = String(name || "").trim();
  if (!action) return "缺少 actionName";
  if (isDenied(action)) return "该 action 不允许被自动化调用：" + action;
  return "";
}
