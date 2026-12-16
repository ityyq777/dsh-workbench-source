import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
const { ensureSchema } = await import("../lib/db/db.js");
const { createCalendar } = await import("../lib/domain/calendar.js");
const { exportCalendarData, importCalendarData } = await import("../lib/infra/backup.js");

function make() {
  const db = new DatabaseSync(":memory:");
  ensureSchema(db);
  const calls = [];
  const host = { call: async (name, args) => { calls.push([name, args]); return { result: { id: "m1" } }; } };
  return { db, calls, cal: createCalendar({ db, host, log: () => {} }) };
}

test("日历与事件 CRUD", () => {
  const { cal } = make();
  const c = cal.createCalendar({ name: "工作" });
  const ev = cal.createEvent({ calendarId: c.id, title: "周会", startAt: 1000, endAt: 2000, attendees: [{ email: "a@b.test" }], reminders: [{ minutesBefore: 10 }] });
  assert.equal(ev.title, "周会");
  assert.equal(ev.attendees.length, 1);
  assert.equal(ev.reminders[0].minutesBefore, 10);
  assert.equal(cal.eventsBetween({ from: 0, to: 3000 }).items.length, 1);
  const up = cal.updateEvent({ id: ev.id, title: "周会（改）" });
  assert.equal(up.title, "周会（改）");
  cal.deleteEvent(ev.id);
  assert.equal(cal.eventsBetween({ from: 0, to: 3000 }).items.length, 0);
});

test("默认日历与时间校验", () => {
  const { cal } = make();
  assert.throws(() => cal.createEvent({ title: "x", startAt: 1 }), /请先创建日历/);
  const c = cal.createCalendar({ name: "默认" });
  const ev = cal.createEvent({ title: "x", startAt: 10 });
  assert.equal(ev.calendarId, c.id);
  assert.equal(ev.endAt, 10 + 3600000);
  assert.throws(() => cal.createEvent({ title: "y", startAt: 20, endAt: 10 }), /时间不合法/);
});

test("提醒走 message.send 并带 dedupeKey", async () => {
  const { cal, calls } = make();
  cal.createCalendar({ name: "默认" });
  const ev = cal.createEvent({ title: "面试", startAt: 5000, location: "线上" });
  const r = await cal.remind({ id: ev.id, minutesBefore: 30 });
  assert.equal(r.sent, true);
  assert.equal(calls[0][0], "message.send");
  assert.equal(calls[0][1].dedupeKey, "cal:" + ev.id + ":30");
});

// 数据浏览已收敛到宿主统一「数据」页（按 calendars 域的表声明聚合），插件不再自带数据页，
// 也不再注册 calendar.dataTables/calendar.dataQuery。
test("不再提供数据页 action", () => {
  const { cal } = make();
  assert.equal(typeof cal.dataQuery, "undefined", "引擎不再实现 dataQuery");
  const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));
  assert.ok(!pkg.wb.addon.toolActions.includes("calendar.dataTables"), "action 清单不再有 dataTables");
  assert.ok(!pkg.wb.addon.toolActions.includes("calendar.dataQuery"), "action 清单不再有 dataQuery");
  assert.ok(!pkg.wb.addon.views.includes("data"), "视图清单不再有数据页");
});

test("搜索标题/描述/地点", () => {
  const { cal } = make();
  cal.createCalendar({ name: "A" });
  cal.createEvent({ title: "评审", startAt: 1, description: "工作台", location: "会议室" });
  assert.equal(cal.search("评审").length, 1);
  assert.equal(cal.search("工作台").length, 1);
  assert.equal(cal.search("会议室").length, 1);
});

test("备份导入幂等：同一份备份导入两次不新增日历或事件", () => {
  const { db, cal } = make();
  const c = cal.createCalendar({ name: "工作" });
  cal.createEvent({ calendarId: c.id, title: "周会", startAt: 1000, endAt: 2000, attendees: [{ email: "a@b.test" }], reminders: [{ minutesBefore: 10 }] });

  const backup = exportCalendarData({ db });
  const first = importCalendarData({ db }, JSON.stringify(backup), { policy: "newest" }, cal);
  assert.equal(first.failed, 0);
  assert.equal(cal.listCalendars().items.length, 1);
  assert.equal(cal.eventsBetween({ from: 0, to: 3000 }).items.length, 1);
  // 参与人与提醒不能被重复追加。
  const eventId = cal.eventsBetween({ from: 0, to: 3000 }).items[0].id;
  assert.equal(cal.event(eventId).attendees.length, 1);
  assert.equal(cal.event(eventId).reminders.length, 1);

  // 老备份没有 id 时按「名字 / 标题 + 起止」兜底，同样不产生第二份。
  const noIds = {
    calendars: backup.calendars.map(({ id, ...rest }) => rest),
    events: backup.events.map(({ id, ...rest }) => rest),
  };
  assert.equal(importCalendarData({ db }, JSON.stringify(noIds), { policy: "overwrite" }, cal).failed, 0);
  assert.equal(cal.listCalendars().items.length, 1);
  assert.equal(cal.eventsBetween({ from: 0, to: 3000 }).items.length, 1);

  const third = importCalendarData({ db }, JSON.stringify(noIds), { policy: "skip" }, cal);
  assert.equal(third.skipped, 2); // 一份日历 + 一个事件
});

test("导出不受单页 500 条限制：520 个事件全部进入备份", () => {
  const { db, cal } = make();
  const c = cal.createCalendar({ name: "批量" });
  for (let i = 0; i < 520; i += 1) {
    cal.createEvent({ calendarId: c.id, title: "事件" + i, startAt: 1000000 + i * 1000, endAt: 1000500 + i * 1000 });
  }
  assert.ok(cal.eventsBetween({ from: 0, to: 2000000 }).total >= 500);
  const backup = exportCalendarData({ db });
  assert.equal(backup.events.length, 520);
  assert.equal(backup.calendars.length, 1);
});

test("备份导入三档策略作用于事件", () => {
  const { db, cal } = make();
  const c = cal.createCalendar({ name: "工作" });
  const ev = cal.createEvent({ calendarId: c.id, title: "周会", startAt: 1000, endAt: 2000 });
  const newer = { ...ev, title: "备份新标题", updatedAt: ev.updatedAt + 5000 };
  const older = { ...ev, title: "备份旧标题", updatedAt: ev.updatedAt - 5000 };

  importCalendarData({ db }, { calendars: [], events: [newer] }, { policy: "skip" }, cal);
  assert.equal(cal.event(ev.id).title, "周会");
  importCalendarData({ db }, { calendars: [], events: [older] }, { policy: "newest" }, cal);
  assert.equal(cal.event(ev.id).title, "周会");
  importCalendarData({ db }, { calendars: [], events: [newer] }, { policy: "newest" }, cal);
  assert.equal(cal.event(ev.id).title, "备份新标题");
  importCalendarData({ db }, { calendars: [], events: [older] }, { policy: "overwrite" }, cal);
  assert.equal(cal.event(ev.id).title, "备份旧标题");
});
