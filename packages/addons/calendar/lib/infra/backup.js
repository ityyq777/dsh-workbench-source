/**
 * 日历模块的备份导出/导入（薄声明）。
 *
 * 通用骨架在 packages/addons/lib/backend/backup-core.js；这里只保留日历域的版本、
 * 回执、自然键与内嵌子表（参与人/提醒）。导出行是库表原始行（含墓碑与 rev），
 * 子表按事件内嵌成 attendees / reminders 两个数组，随事件一起搬运。
 */
import { assertBackupVersion, exportBackup, importBackup } from "../../../lib/backend/backup-core.js";
import { CALENDAR_COLUMNS, EVENT_COLUMNS, newId, now } from "../db/db.js";
import { defaultSpanMs } from "../domain/calendar.js";

export const SCHEMA_VERSION = 2;

const CALENDAR_TABLE = "calendar";
const EVENT_TABLE = "calendar_event";

function stampOf(row) {
  const stamp = now();
  return {
    created: Number(row && row.createdAt) > 0 ? Number(row.createdAt) : stamp,
    updated: Number(row && row.updatedAt) > 0 ? Number(row.updatedAt) : stamp,
    rev: Number(row && row.rev) > 0 ? Number(row.rev) : 1,
  };
}

/** 老备份是 camelCase 映射行（无墓碑、无 rev）：只做键名反解，值本来出自本域映射。 */
function legacyCalendar(row) {
  const stamp = stampOf(row);
  return {
    id: row.id || newId("cal"),
    name: String(row.name || ""),
    color: String(row.color || ""),
    tz: String(row.tz || "Asia/Shanghai"),
    created_at: stamp.created,
    updated_at: stamp.updated,
    deleted_at: null,
    rev: stamp.rev,
  };
}

function legacyEvent(row) {
  const stamp = stampOf(row);
  const startAt = Number(row.startAt);
  const endAt = Number(row.endAt ?? startAt + defaultSpanMs());
  return {
    id: row.id || newId("evt"),
    calendar_id: String(row.calendarId || ""),
    title: String(row.title || ""),
    description: String(row.description || ""),
    location: String(row.location || ""),
    start_at: startAt,
    end_at: endAt,
    all_day: row.allDay ? 1 : 0,
    tz: String(row.tz || "Asia/Shanghai"),
    rrule: String(row.rrule || ""),
    status: String(row.status || "confirmed"),
    created_at: stamp.created,
    updated_at: stamp.updated,
    deleted_at: null,
    rev: stamp.rev,
  };
}

function convertCalendar(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyCalendar(row);
  if (!next.id) next.id = newId("cal");
  return next;
}

function convertEvent(row) {
  const next = row && row.updated_at !== undefined ? Object.assign({}, row) : legacyEvent(row);
  if (!next.id) next.id = newId("evt");
  return next;
}

/**
 * 日历按名字认领本机已有行：备份里的日历 id 与本地不同源时，先把 id 换成本机那一行，
 * 事件随后按 id 映射表把 calendar_id 指回来。
 */
function locateCalendar(ctx, row) {
  const backupId = String(row.id || "");
  const same = backupId ? ctx.db.prepare("SELECT id FROM calendar WHERE id=?").get(backupId) : null;
  if (!same) {
    const byName = ctx.db.prepare("SELECT id FROM calendar WHERE deleted_at IS NULL AND name=? ORDER BY created_at LIMIT 1").get(String(row.name || ""));
    if (byName) row.id = byName.id;
  }
  ctx.calendarIds.set(backupId, String(row.id));
}

function locateEvent(ctx, row) {
  const same = ctx.db.prepare("SELECT id FROM calendar_event WHERE id=?").get(String(row.id || ""));
  if (same) return;
  const byNatural = ctx.db
    .prepare("SELECT id FROM calendar_event WHERE deleted_at IS NULL AND title=? AND start_at=? AND end_at=? ORDER BY created_at LIMIT 1")
    .get(String(row.title || ""), Number(row.start_at), Number(row.end_at));
  if (byNatural) row.id = byNatural.id;
}

/** 事件的所属日历按备份 id 映射到本机 id；映射不到就落到第一个日历（与旧导入一致）。 */
function resolveEvent(ctx, row) {
  const wanted = String(row.calendar_id == null ? "" : row.calendar_id);
  let target = ctx.calendarIds.get(wanted);
  if (!target && wanted) {
    const same = ctx.db.prepare("SELECT id FROM calendar WHERE id=?").get(wanted);
    if (same) target = wanted;
  }
  if (!target) {
    const first = ctx.db.prepare("SELECT id FROM calendar WHERE deleted_at IS NULL ORDER BY created_at LIMIT 1").get();
    target = first && first.id;
  }
  if (!target) throw new Error("请先创建日历");
  row.calendar_id = target;
}

/** 事件的参与人与提醒整组替换：旧行改墓碑而不是物理删除，其它设备才看得到「删掉了」。 */
function writeChildren(ctx, row, original) {
  const engine = ctx.spec && ctx.spec.children;
  if (!engine || typeof engine.writeChildren !== "function") throw new Error("日历引擎未就绪，无法写入参与人与提醒");
  engine.writeChildren(row.id, original);
}

const spec = {
  schemaVersion: SCHEMA_VERSION,
  mode: "rows",
  parse: (raw) => (raw && typeof raw === "object" ? raw : JSON.parse(String(raw))),
  prepare(ctx) {
    ctx.calendarIds = new Map();
  },
  validate(ctx) {
    const data = ctx.data;
    if (!data || !Array.isArray(data.calendars) || !Array.isArray(data.events)) throw new Error("日历备份结构不完整");
    if (data.schemaVersion !== undefined) assertBackupVersion(data.schemaVersion, { min: 1, max: SCHEMA_VERSION, label: "日历" });
  },
  structureMessage: () => "日历备份结构不完整",
  tables: [
    { table: CALENDAR_TABLE, key: "calendars", columns: CALENDAR_COLUMNS, revFloor: true, convert: convertCalendar, locate: locateCalendar },
    {
      table: EVENT_TABLE,
      key: "events",
      columns: EVENT_COLUMNS,
      revFloor: true,
      convert: convertEvent,
      locate: locateEvent,
      resolve: resolveEvent,
      afterRow: writeChildren,
    },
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
      message: ctx.failed ? "部分日历/事件导入失败：" + ctx.errors.join("；") : undefined,
    };
  },
};

/** 只导出事件内嵌的两个子表：参与人与提醒不单独成表，随事件整体还原。 */
function readEvents(db) {
  const events = db.prepare("SELECT * FROM calendar_event ORDER BY start_at ASC,id ASC").all();
  const attendees = new Map();
  for (const row of db.prepare("SELECT event_id,id,name,email,role,status FROM calendar_attendee WHERE deleted_at IS NULL ORDER BY rowid").all()) {
    if (!attendees.has(row.event_id)) attendees.set(row.event_id, []);
    attendees.get(row.event_id).push({ id: row.id, name: row.name, email: row.email, role: row.role, status: row.status });
  }
  const reminders = new Map();
  for (const row of db.prepare("SELECT event_id,id,minutes_before,channel,enabled FROM calendar_reminder WHERE deleted_at IS NULL ORDER BY minutes_before").all()) {
    if (!reminders.has(row.event_id)) reminders.set(row.event_id, []);
    // enabled 落库是 0/1，这里转成布尔：整组替换按 `enabled === false` 判断，0 会被当成可用。
    reminders.get(row.event_id).push({ id: row.id, minutesBefore: row.minutes_before, channel: row.channel, enabled: !!row.enabled });
  }
  return events.map((row) =>
    Object.assign({}, row, { attendees: attendees.get(row.id) || [], reminders: reminders.get(row.id) || [] }),
  );
}

export function exportCalendarData(api) {
  return exportBackup(api, {
    schemaVersion: SCHEMA_VERSION,
    tables: [
      { table: CALENDAR_TABLE, key: "calendars", orderBy: "created_at ASC,id ASC" },
      { table: EVENT_TABLE, key: "events", read: (ctx) => readEvents(ctx.db) },
    ],
  });
}

export function importCalendarData(api, raw, options, engine) {
  return importBackup(api, raw, options, Object.assign({}, spec, { children: engine }));
}
