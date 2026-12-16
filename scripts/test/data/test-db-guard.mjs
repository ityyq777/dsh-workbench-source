/**
 * db 表白名单代理自测（node scripts/test/data/test-db-guard.mjs）。
 *
 * 覆盖：
 * 1. SQL 表引用抽取：写入、DDL、PRAGMA、CTE、注释与字符串、表值函数；
 * 2. 白名单判定：本域表放行、共享表按 access 放行、越界识别；
 * 3. 代理行为：warn 放行且落审计、enforce 抛 CROSS_DOMAIN_TABLE（带域/表/调用点）；
 * 4. 宿主接线：setup 拿到的 api.db 已被代理，enforce 时越界写让该域初始化失败；
 * 5. 宿主内建域：resources/automation/config/events/roles 的本域与共享表不误报，
 *    越界落审计（actor 标 host:<域 id>），enforce 下同样拦截。
 *
 * 依赖构建产物：先跑 `pnpm --filter @wb/sdk build` 与 `pnpm --filter dsh-workbench build`。
 */
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const home = mkdtempSync(join(tmpdir(), "wb-db-guard-"));
process.env.WB_HOME = home;
process.env.WB_DB_GUARD = "warn";

const {
  createGuardedDb,
  createDbGuardPolicy,
  checkSqlTables,
  dbGuardMode,
  findCallSite,
  isSqliteMetaTable,
} = await import("../../../packages/shell/lib/infra/db-guard/index.js");
const { extractSqlTables, sqlPreview } = await import("../../../packages/shell/lib/infra/db-guard/sql-tables.js");
const { AuditLog } = await import("../../../packages/shell/lib/infra/audit.js");

let passed = 0;
function ok(cond, message) {
  assert.ok(cond, message);
  passed += 1;
}

function eq(actual, expected, message) {
  assert.equal(actual, expected, message);
  passed += 1;
}

function tablesOf(sql) {
  return extractSqlTables(sql).map((r) => r.kind + ":" + r.name);
}

// ── 1. SQL 表引用抽取 ─────────────────────────────────────────────
eq(tablesOf("SELECT * FROM task t JOIN tag_mapping m ON m.item_id = t.id").join(","), "read:task,read:tag_mapping", "FROM/JOIN 应识别读");
eq(tablesOf("INSERT INTO tag_mapping(item_type, item_id, tag_id) VALUES (?, ?, ?)").join(","), "write:tag_mapping", "INSERT INTO 应识别写（括号是列清单）");
eq(tablesOf("UPDATE task SET title = ? WHERE id = ?").join(","), "write:task", "UPDATE 应识别写");
eq(tablesOf("DELETE FROM mail_message WHERE id = ?").join(","), "write:mail_message", "DELETE FROM 应识别写");
eq(tablesOf("WITH recent AS (SELECT * FROM tag) SELECT * FROM recent JOIN task ON 1 = 1").join(","), "read:tag,read:task", "CTE 名不应被当表");
eq(tablesOf("SELECT * FROM json_each(?)").join(","), "", "表值函数不应被当表");
eq(tablesOf("-- 注释里的 FROM fake\nSELECT 1 FROM real_t").join(","), "read:real_t", "注释应忽略");
eq(tablesOf("SELECT * FROM t WHERE note = 'from fake'").join(","), "read:t", "字符串字面量不应被当表");
eq(tablesOf("CREATE TABLE IF NOT EXISTS fixture(id INTEGER)").join(","), "ddl:fixture", "CREATE TABLE 应识别结构改动");
eq(tablesOf("CREATE UNIQUE INDEX IF NOT EXISTS idx ON site_node(name)").join(","), "ddl:site_node", "CREATE INDEX ... ON 应识别表");
eq(tablesOf("ALTER TABLE task_old RENAME TO task_new").join(","), "ddl:task_old,ddl:task_new", "ALTER TABLE RENAME TO 两个表名都要检查");
eq(tablesOf("PRAGMA table_info(mail_message)").join(","), "pragma:mail_message", "PRAGMA table_info 应识别结构探测");
eq(tablesOf("SELECT name FROM sqlite_master WHERE type = 'table'").join(","), "read:sqlite_master", "元表原样返回，由策略层放行");
ok(sqlPreview("SELECT * FROM t WHERE a = '机密'", 200).includes("?"), "sqlPreview 应把字符串替换成 ?");
ok(!sqlPreview("SELECT * FROM t WHERE a = '机密'", 200).includes("机密"), "sqlPreview 不应泄露字符串内容");

// ── 2. 白名单策略 ────────────────────────────────────────────────
const policy = createDbGuardPolicy({
  id: "wb-addon-tasks",
  tables: ["task", { name: "task_node" }],
  sharedTables: ["tag", { name: "tag_mapping", access: "write", reason: "打标签" }, "task"],
});
eq(policy.domainId, "wb-addon-tasks", "策略应记录插件域");
ok(policy.own.has("task_node"), "tables 对象声明应进入本域白名单");
ok(!policy.shared.has("task"), "与 tabs 重复的共享声明应被忽略");
eq(checkSqlTables("INSERT INTO task_node(name) VALUES (?)", policy).length, 0, "本域表写入应放行");
eq(checkSqlTables("SELECT * FROM tag", policy).length, 0, "共享表只读应放行");
eq(checkSqlTables("INSERT INTO tag_mapping(item_id, tag_id) VALUES (?, ?)", policy).length, 0, "sharedTables 声明 write 后应放行写");
eq(checkSqlTables("INSERT INTO mail_message(subject) VALUES (?)", policy)[0].table, "mail_message", "未声明的表应判越界");
eq(checkSqlTables("WITH x AS (SELECT * FROM other_t) SELECT * FROM x", policy)[0].table, "other_t", "CTE 内部真实表也应检查");

const readonly = createDbGuardPolicy({ id: "wb-addon-sites", tables: ["site"], sharedTables: ["tag"] });
const readonlyViolation = checkSqlTables("INSERT INTO tag(name) VALUES (?)", readonly)[0];
ok(readonlyViolation && readonlyViolation.sharedReadonly === true, "共享表只声明读时写入应判越界并标记 sharedReadonly");
ok(isSqliteMetaTable("sqlite_sequence") && !isSqliteMetaTable("task"), "sqlite_ 元表应放行");
eq(dbGuardMode({}), "warn", "未设置 WB_DB_GUARD 应默认 warn");
eq(dbGuardMode({ WB_DB_GUARD: "enforce" }), "enforce", "WB_DB_GUARD=enforce 应拦截");
eq(dbGuardMode({ WB_DB_GUARD: "ENFORCE" }), "warn", "非精确匹配一律按 warn");
ok(findCallSite().includes("test-db-guard.mjs"), "调用点应定位到测试脚本：" + findCallSite());

// ── 3. 代理行为（真实 DatabaseSync + 真实审计表） ─────────────────
const raw = new DatabaseSync(join(home, "guard.db"));
raw.exec("CREATE TABLE task(id INTEGER PRIMARY KEY, title TEXT)");
raw.exec("CREATE TABLE task_node(id INTEGER PRIMARY KEY, name TEXT)");
raw.exec("CREATE TABLE tag(id INTEGER PRIMARY KEY, name TEXT)");
raw.exec("CREATE TABLE tag_mapping(item_id INTEGER, tag_id INTEGER)");
raw.exec("CREATE TABLE mail_message(id INTEGER PRIMARY KEY, subject TEXT)");

const audit = new AuditLog(raw, () => Date.now());
audit.ensureSchema();
const def = {
  id: "wb-addon-tasks",
  tables: ["task", "task_node"],
  sharedTables: ["tag", { name: "tag_mapping", access: "write", reason: "打标签" }],
};

const warnings = [];
const guard = createGuardedDb(raw, def, { mode: "warn", audit, warn: (m) => warnings.push(m), dedupe: false });

eq(Number(guard.prepare("INSERT INTO task_node(name) VALUES (?)").run("节点").changes), 1, "本域表写入应正常执行");
guard.exec("CREATE TABLE task_extra(id INTEGER)");
// 注：task_extra 未声明，DDL 也应告警；这里只是证明 exec 被代理且不阻断业务。
eq(warnings.length, 1, "本域声明外的 DDL 应告警一次：" + JSON.stringify(warnings));
ok(warnings[0].includes("wb-addon-tasks") && warnings[0].includes("task_extra") && warnings[0].includes("test-db-guard.mjs"), "告警应带域、表名、调用点：" + warnings[0]);

warnings.length = 0;
guard.prepare("INSERT INTO mail_message(subject) VALUES (?)").run("越界写入");
eq(warnings.length, 1, "跨域写应告警（warn 模式放行）");
ok(warnings[0].includes("mail_message") && warnings[0].includes("写入"), "告警应说明表名与操作：" + warnings[0]);
eq(raw.prepare("SELECT COUNT(*) AS n FROM mail_message").get().n, 1, "warn 模式不应阻断实际写入");

const auditRows = raw.prepare("SELECT action, domain, ok, error, args FROM audit_log WHERE action = 'db.guard' ORDER BY id").all();
ok(auditRows.length >= 2, "越界访问应写审计记录，实际 " + auditRows.length);
const lastAudit = auditRows[auditRows.length - 1];
eq(lastAudit.domain, "wb-addon-tasks", "审计应记录插件域");
eq(lastAudit.ok, 0, "审计应标记失败");
ok(String(lastAudit.error).includes("【db 白名单告警，未拦截】"), "warn 审计应标注未拦截：" + lastAudit.error);
ok(String(lastAudit.args).includes("mail_message") && String(lastAudit.args).includes("callSite"), "审计参数应含表名与调用点：" + lastAudit.args);

// 共享表：读放行、未声明写的共享表写入告警
warnings.length = 0;
guard.prepare("SELECT * FROM tag").all();
guard.prepare("INSERT INTO tag_mapping(item_id, tag_id) VALUES (?, ?)").run(1, 2);
eq(warnings.length, 0, "共享表读 / 声明 write 的写入不应告警");

// 去重：同一「表 + 操作 + 调用点」只告警一次
const dedupWarnings = [];
const dedupGuard = createGuardedDb(raw, { id: "wb-addon-sites", tables: ["site"], sharedTables: ["tag"] }, { mode: "warn", warn: (m) => dedupWarnings.push(m) });
dedupGuard.prepare("INSERT INTO tag(name) VALUES (?)").run("x");
dedupGuard.prepare("INSERT INTO tag(name) VALUES (?)").run("y");
eq(dedupWarnings.length, 1, "默认去重下同一越界应只告警一次：" + dedupWarnings.length);

// enforce：抛 CROSS_DOMAIN_TABLE，字段可定位
const enforceGuard = createGuardedDb(raw, def, { mode: "enforce" });
let error = null;
try {
  enforceGuard.prepare("DELETE FROM mail_message WHERE id = ?").run(1);
} catch (e) {
  error = e;
}
ok(error, "enforce 模式应抛错");
eq(error.code, "CROSS_DOMAIN_TABLE", "错误 code 应为 CROSS_DOMAIN_TABLE");
eq(error.domain, "wb-addon-tasks", "错误应带插件域");
eq(error.table, "mail_message", "错误应带表名");
eq(error.operation, "write", "错误应带操作类型");
ok(String(error.callSite).includes("test-db-guard.mjs"), "错误应带调用点：" + error.callSite);
ok(String(error.message).includes("跨域表访问被拦截") && String(error.message).includes("mail_message"), "错误消息应可读：" + error.message);
eq(raw.prepare("SELECT COUNT(*) AS n FROM mail_message").get().n, 1, "enforce 拦截后不应执行写入");

// exec 里的多语句同样检查
let execError = null;
try {
  enforceGuard.exec("BEGIN; INSERT INTO mail_message(subject) VALUES ('x'); COMMIT;");
} catch (e) {
  execError = e;
}
ok(execError && execError.code === "CROSS_DOMAIN_TABLE", "exec 多语句中的越界写也应拦截");

// transaction 若存在，事务内句柄也要受同一份白名单约束
let txError = null;
const fakeTx = {
  prepare: () => ({ run: () => ({}) }),
  exec: () => {},
  transaction: (fn) => fn(fakeTx),
};
const txGuard = createGuardedDb(fakeTx, def, { mode: "enforce" });
try {
  txGuard.transaction((tx) => tx.exec("UPDATE mail_message SET subject = 'x'"));
} catch (e) {
  txError = e;
}
ok(txError && txError.code === "CROSS_DOMAIN_TABLE", "transaction 内部句柄应被同一代理约束");

// ── 4. 宿主接线：setup 的 api.db 是代理 ──────────────────────────
const shell = await import("../../../packages/shell/lib/index.js");
let host = null;
const cleanups = [];
const fakeCtx = {
  webServer: { register: () => () => {} },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => () => {} },
  agents: { get: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};
shell.apply(fakeCtx);
ok(host, "宿主 workbench 服务应已提供");

host.db.exec("CREATE TABLE IF NOT EXISTS mail_message(id INTEGER PRIMARY KEY, subject TEXT)");
const wireWarnings = [];
const originalWarn = console.warn;
console.warn = (...args) => { wireWarnings.push(args.join(" ")); };
try {
  host.registerDomain({
    id: "wb-addon-fixture",
    title: "接线自测",
    version: "0.0.0",
    tables: ["fixture"],
    setup(api) {
      api.db.exec("CREATE TABLE fixture(id INTEGER)");
      api.db.prepare("INSERT INTO mail_message(subject) VALUES (?)").run("warn 放行");
    },
  });
} finally {
  console.warn = originalWarn;
}
const fixture = host.listDomains().find((d) => d.id === "wb-addon-fixture");
ok(fixture && !fixture.error, "warn 模式下越界写不应让插件初始化失败：" + (fixture && fixture.error));
ok(wireWarnings.some((m) => m.includes("wb-addon-fixture") && m.includes("mail_message")), "接线后越界写应产生告警：" + JSON.stringify(wireWarnings));

process.env.WB_DB_GUARD = "enforce";
host.registerDomain({
  id: "wb-addon-fixture-enforce",
  title: "接线自测（enforce）",
  version: "0.0.0",
  tables: ["fixture2"],
  setup(api) {
    api.db.exec("CREATE TABLE fixture2(id INTEGER)");
    api.db.prepare("INSERT INTO mail_message(subject) VALUES (?)").run("应被拦截");
  },
});
const enforced = host.listDomains().find((d) => d.id === "wb-addon-fixture-enforce");
ok(enforced && /跨域表访问被拦截/.test(String(enforced.error)) && String(enforced.error).includes("mail_message"), "enforce 模式下越界写应让初始化失败并记录拦截原因：" + (enforced && enforced.error));

// ── 5. 宿主内建域接入同一白名单守卫 ───────────────────────────────
{
  const { BUILTIN_DB_DEFS, guardBuiltinDb } = await import("../../../packages/shell/lib/infra/db-guard/builtins.js");
  const recorder = () => {
    const records = [];
    return { records, record: (entry) => records.push(entry) };
  };
  const tablesOf = (def) =>
    [...(def.tables || []), ...(def.sharedTables || [])].map((item) => (typeof item === "string" ? item : item.name));

  process.env.WB_DB_GUARD = "warn";
  for (const [name, def] of Object.entries(BUILTIN_DB_DEFS)) {
    const db = new DatabaseSync(":memory:");
    for (const table of tablesOf(def)) db.exec(`CREATE TABLE "${table}" (id INTEGER PRIMARY KEY, v TEXT)`);
    const audit = recorder();
    const guarded = guardBuiltinDb(db, name, audit);
    for (const table of tablesOf(def)) guarded.prepare(`SELECT * FROM "${table}"`).get();
    ok(audit.records.length === 0, `${name} 的本域/共享表读取不应告警：` + JSON.stringify(audit.records));
    db.close();
  }

  {
    const db = new DatabaseSync(":memory:");
    db.exec("CREATE TABLE resource(id INTEGER PRIMARY KEY)");
    db.exec("CREATE TABLE host_event(id INTEGER PRIMARY KEY, type TEXT)");
    const audit = recorder();
    const guarded = guardBuiltinDb(db, "resources", audit);
    guarded.prepare("INSERT INTO host_event(type) VALUES (?)").run("x");
    ok(audit.records.length === 1, "内建域跨域写应落一条审计");
    const entry = audit.records[0];
    ok(entry.action === "db.guard" && entry.domain === "wb-shell-resources", "审计应标内建域：" + JSON.stringify(entry));
    ok(entry.actor === "host:wb-shell-resources", "内建域 actor 应与插件区分：" + JSON.stringify(entry));
    ok(entry.args?.table === "host_event" && entry.args?.operation === "write", "应记录表名与写操作：" + JSON.stringify(entry.args));
    db.close();
  }

  {
    const db = new DatabaseSync(":memory:");
    db.exec("CREATE TABLE meta(domain TEXT, key TEXT, v TEXT)");
    const resourceAudit = recorder();
    guardBuiltinDb(db, "resources", resourceAudit)
      .prepare("INSERT INTO meta(domain, key, v) VALUES (?, ?, ?)")
      .run("wb-shell-resources", "k", "v");
    ok(resourceAudit.records.length === 1 && resourceAudit.records[0].args?.reason, "resources 写只读共享 meta 应告警：" + JSON.stringify(resourceAudit.records));
    const automationAudit = recorder();
    guardBuiltinDb(db, "automation", automationAudit)
      .prepare("INSERT INTO meta(domain, key, v) VALUES (?, ?, ?)")
      .run("wb-shell", "syncInterval", "5");
    ok(automationAudit.records.length === 0, "automation 写共享 meta 应放行：" + JSON.stringify(automationAudit.records));
    db.close();
  }

  process.env.WB_DB_GUARD = "enforce";
  {
    const db = new DatabaseSync(":memory:");
    db.exec("CREATE TABLE session_role(id INTEGER PRIMARY KEY)");
    const guarded = guardBuiltinDb(db, "events", recorder());
    assert.throws(
      () => guarded.prepare("SELECT * FROM session_role"),
      (error) =>
        error?.code === "CROSS_DOMAIN_TABLE" &&
        error?.table === "session_role" &&
        error?.domain === "wb-shell-events",
      "enforce 下内建事件域读角色表应被拦截",
    );
    passed += 1;
    db.close();
  }
  process.env.WB_DB_GUARD = "warn";
}

raw.close();
rmSync(home, { recursive: true, force: true });
console.log(`DB GUARD TEST PASS：${passed} 条断言`);
