/**
 * 备份导入幂等自测（不启动 DSH）。
 *
 * 回归 2026-11-22 工资翻倍的根因：域的 importData 忽略导入策略、只 create 生成新 id，
 * 于是同一份备份导入两次就整份复制一遍。这里通过宿主真实的 /workbench/api/backup/* 路由
 * 连续导入两次同一份备份，断言 salary / calendar / contacts 三个域的行数不变、
 * 第二次全部计入 skipped，且策略被透传回来。
 */
import { copyFileSync, existsSync, mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const argv = process.argv.slice(2);
const dbFlagAt = argv.indexOf("--db");
// --db <路径>：拿真实库副本跑（用来验证「真实备份导入两次行数不变」的验收场景），
// 不带参数时用最小夹具，跑得快。
const sourceDb = dbFlagAt >= 0 ? argv[dbFlagAt + 1] : (process.env.WB_IDEM_DB || "");
const home = mkdtempSync(join(tmpdir(), "wb-backup-idem-"));
if (sourceDb) {
  if (!existsSync(sourceDb)) throw new Error("找不到数据库副本：" + sourceDb);
  copyFileSync(sourceDb, join(home, "workbench.db"));
}
process.env.WB_HOME = home;
const cleanups = [];
let host = null;
let handler = null;

const fakeCtx = {
  webServer: {
    register: (route) => {
      if (route && route.kind === "prefix" && route.path === "/workbench/api") handler = route.handler;
      return () => {};
    },
  },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};

function makeRes() {
  return {
    status: 0,
    headers: {},
    body: Buffer.alloc(0),
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers || {};
    },
    end(chunk) {
      this.body = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk === undefined ? "" : String(chunk));
    },
  };
}

async function call(method, path, body, headers) {
  const req = {
    method,
    url: path,
    headers: headers || {},
    async *[Symbol.asyncIterator]() {
      if (body) yield body;
    },
  };
  const res = makeRes();
  await handler(req, res);
  return res;
}

function parseJson(res) {
  try { return JSON.parse(res.body.toString("utf8")); } catch { return null; }
}

function counts() {
  const db = new DatabaseSync(join(home, "workbench.db"));
  try {
    const n = (sql) => db.prepare(sql).get().n;
    return {
      salary: n("SELECT COUNT(*) n FROM salary_record WHERE deleted_at IS NULL"),
      calendars: n("SELECT COUNT(*) n FROM calendar WHERE deleted_at IS NULL"),
      events: n("SELECT COUNT(*) n FROM calendar_event WHERE deleted_at IS NULL"),
      attendees: n("SELECT COUNT(*) n FROM calendar_attendee"),
      contacts: n("SELECT COUNT(*) n FROM contact WHERE deleted_at IS NULL"),
      groups: n("SELECT COUNT(*) n FROM contact_group WHERE deleted_at IS NULL"),
      fields: n("SELECT COUNT(*) n FROM contact_field"),
    };
  } finally {
    db.close();
  }
}

function moduleReport(report, id) {
  return (report && Array.isArray(report.results) ? report.results : []).find((row) => row.id === id) || null;
}

try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  if (!host) throw new Error("workbench service not provided");
  if (!handler) throw new Error("workbench HTTP handler not registered");

  for (const name of ["salary", "calendar", "contacts"]) {
    const mod = await import(`../../../packages/addons/${name}/lib/index.js`);
    mod.apply({ workbench: host, effect: fakeCtx.effect });
  }

  // 造三域数据：两笔工资（同日多笔合法）、一个日历 + 一个带参与人的事件、一个带字段的联系人。
  // 夹具走域的 HTTP action 路由（origin=ui），与界面点击同一条链路。
  const act = async (domainId, action, body) => {
    const res = await call("POST", `/domains/${domainId}/actions/${action}`, Buffer.from(JSON.stringify(body || {})), { "content-type": "application/json" });
    const parsed = parseJson(res);
    if (res.status !== 200 || !parsed || parsed.ok !== true) throw new Error(`夹具创建失败 ${action}: ` + res.body.toString());
    return parsed.result;
  };
  if (!sourceDb) {
    await act("wb-addon-salary", "salary.recordCreate", { payDate: "2026-11-15", grossPay: 9000, netPay: 7600, note: "导入幂等夹具一" });
    await act("wb-addon-salary", "salary.recordCreate", { payDate: "2026-10-15", grossPay: 9100, netPay: 7700, note: "导入幂等夹具二" });
    const calendarId = (await act("wb-addon-calendar", "calendar.calendarCreate", { name: "导入幂等日历" })).id;
    await act("wb-addon-calendar", "calendar.eventCreate", {
      calendarId,
      title: "导入幂等事件",
      startAt: 1763000000000,
      endAt: 1763003600000,
      attendees: [{ email: "a@b.test" }],
    });
    await act("wb-addon-contacts", "contacts.create", {
      name: "导入幂等联系人",
      org: "Acme",
      fields: [{ kind: "email", value: "idem@a.test" }],
    });
  }

  const before = counts();
  if (!sourceDb && (before.salary !== 2 || before.calendars !== 1 || before.events !== 1 || before.contacts !== 1)) {
    throw new Error("夹具数据没造齐：" + JSON.stringify(before));
  }

  const exported = await call("GET", "/workbench/api/backup/export?modules=all");
  if (exported.status !== 200) throw new Error("export failed: " + exported.status + " " + exported.body.toString());

  const first = await call("POST", "/workbench/api/backup/import", exported.body);
  const firstReport = parseJson(first);
  if (first.status !== 200 || !firstReport || firstReport.ok !== true) throw new Error("首次导入失败：" + JSON.stringify(firstReport));
  const afterFirst = counts();
  if (JSON.stringify(afterFirst) !== JSON.stringify(before)) {
    throw new Error("首次导入改变行数：" + JSON.stringify(before) + " -> " + JSON.stringify(afterFirst));
  }

  // 同一份备份再导一次：这是历史上写出重复工资的那一步。
  const second = await call("POST", "/workbench/api/backup/import", exported.body);
  const secondReport = parseJson(second);
  if (second.status !== 200 || !secondReport || secondReport.ok !== true) throw new Error("二次导入失败：" + JSON.stringify(secondReport));
  const afterSecond = counts();
  if (JSON.stringify(afterSecond) !== JSON.stringify(before)) {
    throw new Error("二次导入后行数变化：" + JSON.stringify(before) + " -> " + JSON.stringify(afterSecond));
  }

  const moduleRows = {
    "wb-addon-salary": before.salary,
    "wb-addon-calendar": before.calendars + before.events,
    "wb-addon-contacts": before.contacts,
  };
  for (const id of Object.keys(moduleRows)) {
    const row = moduleReport(secondReport, id);
    if (!row) throw new Error("二次导入缺少模块报告：" + id);
    if (row.imported !== 0 || row.failed !== 0) throw new Error(id + " 二次导入不应写入：" + JSON.stringify(row));
    if (row.policy !== "newest") throw new Error(id + " 策略未按默认 newest 透传：" + JSON.stringify(row));
    // 库副本里该模块本来就没有行时，skipped=0 才是对的。
    if (moduleRows[id] > 0 && !(row.skipped >= 1)) throw new Error(id + " 二次导入应计入 skipped：" + JSON.stringify(row));
  }
  const salaryRow = moduleReport(secondReport, "wb-addon-salary");
  if (salaryRow.skipped < before.salary) {
    throw new Error("工资模块二次导入应跳过至少 " + before.salary + " 行：" + JSON.stringify(salaryRow));
  }

  console.log("备份导入幂等通过（" + (sourceDb ? "真实库副本 " + sourceDb : "最小夹具") + "）：", JSON.stringify({ before, second: {
    salary: salaryRow.imported + "/" + salaryRow.skipped,
    calendar: moduleReport(secondReport, "wb-addon-calendar").skipped,
    contacts: moduleReport(secondReport, "wb-addon-contacts").skipped,
  } }));
} finally {
  for (const fn of cleanups.reverse()) {
    try { fn(); } catch { /* 忽略清理异常 */ }
  }
  rmSync(home, { recursive: true, force: true });
}
