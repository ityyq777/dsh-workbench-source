/**
 * 邮件域的表性质与备份/同步口径（不启动 DSH、不连 IMAP）：
 * 1. 文件夹、信头、附件行是「能从 IMAP 重建」的缓存 → persistence: ephemeral；
 * 2. 账户是真事实 → persistence: persistent，且是唯一进云同步清单的表；
 * 3. 缓存表保留 backupKey（messages/mailboxes）：宿主按「非持久表且 key 非空」算导入剔除集，
 *    没有 key 旧备份包里的段就没人认领；
 * 4. 备份包只装「持久表且 backupKey 非空」的表（宿主 backup.ts），所以 manifest 里
 *    不会再有 messages/mailboxes 段——由上面三条声明共同决定，这里直接断言声明关系。
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-mail-decl-"));
process.env.WB_HOME = home;

const cleanups = [];
let decl = null;

const fakeCtx = {
  webServer: { register: () => () => {} },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => () => {} },
  agents: { get: () => undefined },
  provide: () => {},
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

let failed = false;
try {
  // 只需要 registerDomain 的声明本身：其余宿主服务用最小桩，避免真起进程与数据库。
  const host = {
    registerDomain: (value) => { decl = value; return () => {}; },
    registerActions: () => () => {},
  };
  fakeCtx.provide = (name, value) => { if (name === "workbench" && !value) void 0; };
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  const mail = await import("../../../packages/addons/mail/lib/index.js");
  // 直接把桩宿主塞进 apply：apply 的第一件事就是读 ctx.workbench。
  mail.apply({ ...fakeCtx, workbench: host });
  assert(decl, "邮件域应调用 registerDomain");

  const tables = new Map(decl.tables.map((t) => [t.name, t]));
  assert(tables.get("mail_account").persistence === "persistent", "账户表必须是持久表（手填事实，无法重建）");
  for (const name of ["mail_mailbox", "mail_message", "mail_attachment"]) {
    assert(tables.get(name).persistence === "ephemeral", name + " 是缓存，必须标 ephemeral");
  }
  assert(tables.get("mail_mailbox").backupKey === "mailboxes", "文件夹缓存保留 backupKey（旧备份剔除靠它）");
  assert(tables.get("mail_message").backupKey === "messages", "信头缓存保留 backupKey（旧备份剔除靠它）");
  assert(tables.get("mail_attachment").backupKey === null, "附件行是内嵌表，不进备份");

  assert(Array.isArray(decl.sync && decl.sync.tables), "必须显式声明 sync.tables（空数组会被当成没声明）");
  assert(decl.sync.tables.length === 1 && decl.sync.tables[0].name === "mail_account", "同步清单只有邮件账户");
  for (const t of decl.sync.tables) {
    assert(tables.get(t.name).persistence === "persistent", "同步清单里的表必须是持久表：" + t.name);
  }

  // 备份包内容由声明决定：只有持久表才会进 manifest，缓存表的 backupKey 只用于导入剔除。
  const backupable = [...tables.values()].filter((t) => t.persistence === "persistent" && t.backupKey !== null);
  assert(backupable.length === 1 && backupable[0].name === "mail_account", "进备份的只有邮件账户表");
  assert(typeof decl.exportData === "function", "域仍要实现 exportData（宿主只在选中持久表时调它）");
} catch (error) {
  failed = true;
  console.error(error && (error.stack || error.message));
} finally {
  for (const fn of cleanups) { try { fn(); } catch { /* 关闭期异常不影响判定 */ } }
  try { rmSync(home, { recursive: true, force: true }); } catch { /* 临时目录清理失败忽略 */ }
}
if (failed) process.exit(1);
console.log("mail 表性质：OK");
