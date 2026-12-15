import { messageRow } from '../db/db.js';
import { activeAccount } from '../db/visibility.js';
import { normalizeListQuery } from '../../../lib/backend/list-page.js';

export function listMessages(db, input = {}) {
  const { accountId = '', mailbox = '', q = '', unread = false, unifiedInbox = false } = input;
  if (unifiedInbox && (accountId || mailbox)) throw new Error('统一收件箱不接受单独的账户或文件夹筛选');
  const page = normalizeListQuery(input, { defaultPageSize: 30, maxPageSize: 200 });
  const cond = [activeAccount('m.account_id')], args = [];
  if (unifiedInbox) cond.push(`m.uid>0 AND m.mailbox='INBOX' COLLATE NOCASE AND EXISTS (SELECT 1 FROM mail_account a WHERE a.id=m.account_id AND a.enabled=1)`);
  if (accountId) { cond.push('account_id=?'); args.push(accountId); }
  if (mailbox) { cond.push('mailbox=?'); args.push(mailbox); }
  if (unread) cond.push("flags NOT LIKE '%\\Seen%'");
  if (q) {
    const pattern = '%' + String(q).replace(/[\\%_]/g, '\\$&') + '%';
    cond.push("(subject LIKE ? ESCAPE '\\' OR from_addr LIKE ? ESCAPE '\\')"); args.push(pattern, pattern);
  }
  const where = cond.join(' AND ');
  const total = Number(db.prepare(`SELECT COUNT(*) AS n FROM mail_message m WHERE ${where}`).get(...args).n || 0);
  const rows = db.prepare(`SELECT id,account_id,mailbox,uid,uid_validity,message_id,subject,from_addr,from_name,to_addr,cc_addr,date_at,preview,body_at,flags,created_at,
    (SELECT att.filename FROM mail_attachment att WHERE att.message_id=m.id ORDER BY att.rowid LIMIT 1) AS attachment_name,
    (SELECT a.name FROM mail_account a WHERE a.id=m.account_id) AS account_name
    FROM mail_message m WHERE ${where} ORDER BY date_at DESC,id DESC LIMIT ? OFFSET ?`).all(...args, page.pageSize, page.offset);
  const items = rows.map(r => { const m = messageRow(r); delete m.body; return { ...m, accountName: r.account_name, hasAttachment: r.attachment_name != null ? true : null, attachmentName: r.attachment_name || '' }; });
  return { items, total, pageNumber: page.pageNumber, pageSize: page.pageSize, hasMore: page.offset + items.length < total };
}
