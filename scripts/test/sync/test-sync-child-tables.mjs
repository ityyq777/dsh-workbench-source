/**
 * 日历 / 联系人 / 工资三个域的同步清单与子表墓碑回归。
 *
 * 这三域早先写的是 `sync: { tables: [] }`——持久表不少，却一张都没进同步。补清单的同时，
 * 日历的参与人/提醒、联系人的多值字段/分组成员必须补上 `updated_at` 与 `deleted_at`：
 *  - 没有 updated_at，行级策略会把时间戳当 0，推上去只会被云端判成最旧；
 *  - 没有 deleted_at，「整组先 DELETE 再 INSERT」在别处拉取时会把旧行原样拉回来。
 *
 * 断言走真实路径：注册插件拿 DomainDef → 按它的声明建库 → 真跑域引擎的写路径 →
 * 真跑宿主的入站落库 applyIncoming。
 * 运行：pnpm test:sync-child-tables
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { applyIncoming } from "../../../packages/shell/lib/sync/sync-incoming.js";

/** 用假的 workbench 服务注册插件，拿回它真正交给宿主的 DomainDef。 */
async function register(addon) {
  const mod = await import(`../../../packages/addons/${addon}/lib/index.js`);
  const captured = [];
  const host = { registerDomain: (def) => (captured.push(def), () => {}) };
  mod.apply({ workbench: host, effect: (fn) => fn() });
  assert.equal(captured.length, 1, addon + " 应注册一个域");
  return captured[0];
}

function columns(db, table) {
  return new Set(db.prepare("PRAGMA table_info(" + table + ")").all().map((row) => row.name));
}

// ── 1) 三个域的同步清单不再是空数组，且每张同步表都具备行级同步的前提 ──
for (const [addon, schemaPath] of [
  ["calendar", "../../../packages/addons/calendar/lib/db/db.js"],
  ["contacts", "../../../packages/addons/contacts/lib/db/db.js"],
  ["salary", "../../../packages/addons/salary/lib/db/db.js"],
]) {
  const def = await register(addon);
  const persisted = def.tables.map((t) => t.name);
  const synced = def.sync.tables.map((t) => t.name);
  assert.deepEqual(synced, persisted, addon + " 的同步清单应覆盖全部持久表，实际：" + JSON.stringify(synced));
  const db = new DatabaseSync(":memory:");
  const mod = await import(schemaPath);
  mod.ensureSchema(db);
  for (const table of synced) {
    const cols = columns(db, table);
    assert.ok(cols.has("updated_at"), addon + " 的同步表 " + table + " 必须带 updated_at");
    assert.ok(cols.has("deleted_at"), addon + " 的同步表 " + table + " 必须带 deleted_at 存墓碑");
  }
  db.close();
}

// ── 2) 日历：子表插入带时间戳；整组替换改墓碑；入站远端行与墓碑都按行落地 ──
{
  const { ensureSchema } = await import("../../../packages/addons/calendar/lib/db/db.js");
  const { createCalendar } = await import("../../../packages/addons/calendar/lib/domain/calendar.js");
  const { importCalendarData } = await import("../../../packages/addons/calendar/lib/infra/backup.js");
  const db = new DatabaseSync(":memory:");
  ensureSchema(db);
  const engine = createCalendar({ db, host: {}, log: () => {} });
  const cal = engine.createCalendar({ name: "工作" });
  const ev = engine.createEvent({
    calendarId: cal.id,
    title: "周会",
    startAt: 1000,
    attendees: [{ name: "张三", email: "z@x.com" }, { name: "李四", email: "l@x.com" }],
    reminders: [{ minutesBefore: 15 }, { minutesBefore: 60 }],
  });
  assert.equal(ev.attendees.length, 2);
  const childRows = db.prepare("SELECT * FROM calendar_attendee WHERE event_id=?").all(ev.id);
  assert.ok(childRows.every((r) => Number(r.updated_at) > 0), "参与人行必须带非 0 的 updated_at");
  const zhang = childRows.find((r) => r.email === "z@x.com");
  const li = childRows.find((r) => r.email === "l@x.com");

  // 备份导入即整组替换：张三原地保留，李四改墓碑，60 分钟那条提醒消失。
  // 备份入口已下沉到 lib/infra/backup.js（骨架在共享 backup-core）：这里走真实入口，
  // 不再假设域引擎上还挂着 importBackup 方法。
  importCalendarData({ db }, {
    calendars: [{ id: cal.id, name: "工作" }],
    events: [{ id: ev.id, calendarId: cal.id, title: "周会", startAt: 1000, endAt: 4600000, attendees: [{ name: "张三", email: "z@x.com" }], reminders: [{ minutesBefore: 15 }] }],
  }, { policy: "overwrite" }, engine);
  const active = engine.event(ev.id);
  assert.deepEqual(active.attendees.map((a) => a.email), ["z@x.com"], "替换后只剩张三");
  assert.equal(active.attendees[0].id, zhang.id, "内容没变的参与人应复用原 id");
  assert.deepEqual(active.reminders.map((r) => r.minutesBefore), [15], "只剩 15 分钟那条提醒");
  const liAfter = db.prepare("SELECT * FROM calendar_attendee WHERE id=?").get(li.id);
  assert.ok(liAfter.deleted_at, "被移除的参与人应改墓碑而不是物理删除");
  assert.ok(Number(liAfter.updated_at) >= Number(li.deleted_at ?? 0), "墓碑也要推进 updated_at，否则推不上去");
  const gone = db.prepare("SELECT * FROM calendar_reminder WHERE event_id=? AND minutes_before=60").get(ev.id);
  assert.ok(gone && gone.deleted_at, "被移除的提醒同样要留墓碑");

  // 入站落库：远端新增的参与人要出现在事件里；远端墓碑落地后不再出现。
  const base = { id: "att_remote", event_id: ev.id, name: "王五", email: "w@x.com", role: "required", status: "needs-action", rev: 1, deleted_at: null };
  applyIncoming(db, { name: "calendar_attendee" }, { ...base, updated_at: 10000 }, 10000);
  assert.ok(engine.event(ev.id).attendees.some((a) => a.id === "att_remote"), "远端参与人应落到本机并出现在事件里");
  applyIncoming(db, { name: "calendar_attendee" }, { ...base, updated_at: 11000, deleted_at: 11000 }, 11000);
  assert.ok(!engine.event(ev.id).attendees.some((a) => a.id === "att_remote"), "远端墓碑落地后该参与人应消失");
  db.close();
}

// ── 3) 联系人：字段按内容原地改、退组改墓碑、重新加组唤醒同一行 ──
{
  const { ensureSchema } = await import("../../../packages/addons/contacts/lib/db/db.js");
  const { createContacts } = await import("../../../packages/addons/contacts/lib/domain/contacts.js");
  const db = new DatabaseSync(":memory:");
  ensureSchema(db);
  const engine = createContacts({ db, host: {}, log: () => {} });
  const group = engine.createGroup({ name: "同事" });
  const contact = engine.create({ name: "张三", fields: [{ kind: "email", value: "z@x.com" }, { kind: "phone", value: "123" }], groups: [group.id] });
  const emailId = contact.fields.find((f) => f.kind === "email").id;
  const phoneId = contact.fields.find((f) => f.kind === "phone").id;
  const memberId = db.prepare("SELECT id FROM contact_group_member WHERE contact_id=?").get(contact.id).id;

  const after = engine.update({ id: contact.id, fields: [{ kind: "phone", value: "123" }, { kind: "im", value: "wx-1" }], groups: [] });
  assert.equal(after.fields.length, 2, "替换后应剩两个字段");
  assert.ok(after.fields.some((f) => f.id === phoneId), "内容没变的字段应复用原 id");
  assert.ok(!after.fields.some((f) => f.id === emailId), "被删掉的字段不该再出现");
  const emailed = db.prepare("SELECT * FROM contact_field WHERE id=?").get(emailId);
  assert.ok(emailed.deleted_at, "被删掉的字段应改墓碑");
  assert.ok(Number(emailed.updated_at) > 0, "墓碑也要推进 updated_at");
  const member = db.prepare("SELECT * FROM contact_group_member WHERE id=?").get(memberId);
  assert.ok(member.deleted_at, "退组应改墓碑");

  // 重新加组：唤醒墓碑行，UNIQUE(group_id, contact_id) 不允许再插一条。
  const back = engine.update({ id: contact.id, groups: [group.id] });
  assert.deepEqual(back.groups.map((g) => g.id), [group.id]);
  const members = db.prepare("SELECT * FROM contact_group_member WHERE contact_id=? AND group_id=?").all(contact.id, group.id);
  assert.equal(members.length, 1, "同一「人-组」只允许一行");
  assert.equal(members[0].id, memberId, "唤醒应复用原 id");
  assert.equal(members[0].deleted_at, null, "唤醒后不再是墓碑");

  // 入站落库：远端字段行落地后按 deleted_at 过滤。
  const remote = { id: "cf_remote", contact_id: contact.id, kind: "email", label: "", value: "r@x.com", primary_flag: 0, sort: 5, rev: 1, deleted_at: null, updated_at: 9000 };
  applyIncoming(db, { name: "contact_field" }, remote, 9000);
  assert.ok(engine.one(contact.id).fields.some((f) => f.id === "cf_remote"), "远端字段应落地并出现在联系人上");
  applyIncoming(db, { name: "contact_field" }, { ...remote, updated_at: 9500, deleted_at: 9500 }, 9500);
  assert.ok(!engine.one(contact.id).fields.some((f) => f.id === "cf_remote"), "远端墓碑落地后该字段应消失");
  db.close();
}

console.log("SYNC CHILD TABLES TEST PASS：三域同步清单覆盖持久表、子表带 updated_at/deleted_at、整组替换改墓碑、入站墓碑生效");
