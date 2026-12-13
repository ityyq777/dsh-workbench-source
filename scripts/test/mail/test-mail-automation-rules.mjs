/**
 * 邮件域的自动化规则清单：条目随 autosync.enabled 出现/消失，周期入口只对插件来源开放。
 *
 * 这里不拉起真宿主，只把两个注册函数接到假 api 上：清单 action 的返回值与 action 元信息
 * 本来就只依赖配置与代码，用真宿主反而会把失败原因搅在一起。
 */
import assert from "node:assert/strict";
import { bindHostConfig, unbindHostConfig } from "../../../packages/addons/mail/lib/infra/config.js";
import { registerMailActions } from "../../../packages/addons/mail/lib/domain/actions.js";
import { registerAutoSyncActions } from "../../../packages/addons/mail/lib/domain/auto-sync.js";

function harness(values) {
  bindHostConfig({ config: { values: () => values, onChange: () => () => {} } });
  const actions = new Map();
  let runDueReason = "";
  const api = {
    action: (name, def) => actions.set(name, def),
    log: () => {},
    call: async () => ({ locked: false }),
    events: { push: () => {} },
    emit: () => {},
  };
  // 注册阶段只会执行 api.action(...)，不碰业务对象；执行阶段才用到它。
  const mailStub = new Proxy({}, { get: () => () => ({}) });
  registerMailActions(api, mailStub);
  registerAutoSyncActions(api, {
    runDue: async (reason) => {
      runDueReason = reason;
      return { mode: "interval", ran: 0, reason };
    },
    syncOnUnlock: async () => ({ skipped: true, reason: "locked" }),
    statusReport: () => ({ enabled: true, mode: "interval", intervalSec: 300, skippedLocked: 0, accounts: [] }),
  });
  return { actions, reason: () => runDueReason };
}

{
  const { actions } = harness({});
  const manifest = actions.get("mail.automationRules");
  assert.ok(manifest, "邮件域应提供规则清单 action");
  const { rules } = await manifest.execute({});
  const keys = rules.map((r) => r.key).sort();
  assert.deepEqual(keys, ["autosyncDue", "daily-unread-digest"], "自动同步开启时清单应有两条规则");
  const due = rules.find((r) => r.key === "autosyncDue");
  assert.equal(due.action.name, "mail.autosyncRun", "到期同步规则必须调本域内部入口");
  assert.equal(due.trigger.kind, "interval");
  assert.equal(due.trigger.everySeconds, 30, "检查粒度固定 30 秒，抓取间隔由 intervalSec 决定");
  assert.equal(due.defaultEnabled, true);
}

{
  // 关掉自动同步后不该留一条每 30 秒空转的规则；摘要只读本地缓存，不受影响。
  const { actions } = harness({ "autosync.enabled": false });
  const { rules } = await actions.get("mail.automationRules").execute({});
  assert.deepEqual(
    rules.map((r) => r.key),
    ["daily-unread-digest"],
    "自动同步关闭时清单只应剩摘要规则",
  );
}

{
  const { actions, reason } = harness({});
  const run = actions.get("mail.autosyncRun");
  assert.ok(run, "到期同步入口必须注册成 action");
  assert.deepEqual(run.origins, ["plugin"], "周期入口只允许插件来源（界面/agent 不点名调）");
  const out = await run.execute({});
  assert.equal(out.ran, 0);
  assert.equal(reason(), "schedule", "规则调用应带上调度原因");
}

unbindHostConfig();
console.log("OK 邮件自动化规则清单：条目随配置出现/消失，周期入口仅插件来源");
