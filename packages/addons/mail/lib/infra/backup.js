/**
 * 邮件账户的备份导出/导入（薄声明）。
 *
 * 只搬运账户配置：邮件、文件夹、附件与草稿不进入备份。密码本身存在保险箱里，
 * 行上只有 secret_id 引用，所以导出时把该列清空——换机还原时用户重新填密码，
 * 同机还原则由 preWrite 把本机原有的 secret_id 保留下来。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../../lib/backend/backup-core.js";
import { ACCOUNT_COLUMNS, newId, now } from "../db/db.js";

export const SCHEMA_VERSION = 4;

const ACCOUNT_TABLE = "mail_account";

function stampOf(row) {
  const stamp = now();
  return {
    created: Number(row && row.createdAt) > 0 ? Number(row.createdAt) : stamp,
    updated: Number(row && row.updatedAt) > 0 ? Number(row.updatedAt) : stamp,
    rev: Number(row && row.rev) > 0 ? Number(row.rev) : 1,
  };
}

/** 老备份是 camelCase 映射行（没有墓碑与 rev，schemaVersion 3 及更早）：只做键名反解。 */
function legacyAccount(row) {
  const stamp = stampOf(row);
  return {
    id: row.id || newId("acc"),
    name: String(row.name || ""),
    email: String(row.email || ""),
    account_set_id: String(row.accountSetId || ""),
    imap_host: String(row.imapHost || ""),
    imap_port: Number(row.imapPort) || 993,
    imap_tls: row.imapTls === false ? 0 : 1,
    smtp_host: String(row.smtpHost || ""),
    smtp_port: Number(row.smtpPort) || 465,
    smtp_tls: row.smtpTls === false ? 0 : 1,
    username: String(row.username || ""),
    secret_id: "",
    enabled: row.enabled === false ? 0 : 1,
    created_at: stamp.created,
    updated_at: stamp.updated,
    deleted_at: null,
    rev: stamp.rev,
  };
}

function convertAccount(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyAccount(row);
  if (!next.id) next.id = newId("acc");
  // 备份里的 secret_id 指向别的保险箱条目，跨机还原时没有意义。
  next.secret_id = "";
  return next;
}

/** 账户按邮箱地址认领本机已有行：同一份备份导入两次不应再建第二个账户。 */
function locateAccount(ctx, row) {
  const same = ctx.db.prepare("SELECT id FROM mail_account WHERE id=?").get(String(row.id || ""));
  if (same) return;
  const email = String(row.email || "").trim().toLowerCase();
  if (!email) return;
  const byEmail = ctx.db
    .prepare("SELECT id,email FROM mail_account WHERE deleted_at IS NULL")
    .all()
    .find((r) => String(r.email || "").trim().toLowerCase() === email);
  if (byEmail) row.id = byEmail.id;
}

/**
 * 已有远端邮件缓存时不允许换 IMAP 主机或登录名（与界面保存同一条规矩）：
 * 备份里的账户配置与本地不同源时跳过这一行，宁可少还原一个账户，也不让缓存挂到别的邮箱上。
 */
function guardEndpoint(ctx, row, existing) {
  if (!existing) return undefined;
  const endpointChanged = String(row.imap_host || "").toLowerCase() !== String(existing.imap_host || "").toLowerCase() || Number(row.imap_port) !== Number(existing.imap_port);
  const loginChanged = String(row.username || "") !== String(existing.username || "");
  if (!endpointChanged && !loginChanged) {
    row.secret_id = String(existing.secret_id || "");
    return undefined;
  }
  const cached = ctx.db.prepare("SELECT 1 FROM mail_message WHERE account_id=? AND uid>0 UNION ALL SELECT 1 FROM mail_mailbox WHERE account_id=? LIMIT 1").get(existing.id, existing.id);
  if (cached) return "skip";
  row.secret_id = String(existing.secret_id || "");
  return undefined;
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => (raw && typeof raw === "object" ? raw : JSON.parse(String(raw))),
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.accounts)) throw new Error("邮件备份结构不完整");
    if (data.schemaVersion !== undefined) assertBackupVersion(data.schemaVersion, { min: 1, max: SCHEMA_VERSION, label: "邮件" });
  },
  tables: [
    { table: ACCOUNT_TABLE, key: "accounts", columns: ACCOUNT_COLUMNS, revFloor: true, convert: convertAccount, locate: locateAccount, preWrite: guardEndpoint },
  ],
  fail(ctx, message) {
    return { ok: false, imported: 0, skipped: 0, failed: 1, policy: ctx.policy, message };
  },
  success(ctx) {
    return {
      ok: ctx.failed === 0,
      imported: ctx.imported,
      skipped: ctx.skipped,
      failed: ctx.failed,
      policy: ctx.policy,
      message: ctx.failed ? "部分邮件账户导入失败：" + ctx.errors.join("；") : undefined,
    };
  },
};

export function exportMailData(api) {
  return exportBackup(api, {
    schemaVersion: SCHEMA_VERSION,
    tables: [
      {
        table: ACCOUNT_TABLE,
        key: "accounts",
        read: (ctx) =>
          ctx.db
            .prepare("SELECT * FROM mail_account ORDER BY created_at ASC,id ASC")
            .all()
            .map((row) => Object.assign({}, row, { secret_id: "" })),
      },
    ],
  });
}

export function importMailData(api, raw, options) {
  return importBackup(api, raw, options, spec);
}
