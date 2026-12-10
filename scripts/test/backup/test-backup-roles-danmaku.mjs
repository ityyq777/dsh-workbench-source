/**
 * 用户角色与弹幕的备份闭环自测（不启动 DSH）。
 *
 * 直接调宿主 backup.ts：
 *  - 导出：manifest.tables 里有 user_role 与 danmaku，payload 带角色正文与时间戳；
 *  - 导入：空库恢复出同样的角色与弹幕，重复导入不产生重复行；
 *  - newest 策略不覆盖本机较新的角色，overwrite 才覆盖。
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { createBackup, importBackup } from "../../../packages/shell/lib/infra/backup.js";
import { ensureRolesSyncTable, mirrorRole, rolesBackupDomain } from "../../../packages/shell/lib/infra/roles/sync.js";
import { DANMAKU_DDL } from "../../../packages/addons/danmaku/lib/db/db.js";
import { exportDanmakuData, importDanmakuData } from "../../../packages/addons/danmaku/lib/backup.js";

const zip = await import("../../../packages/shell/lib/infra/zip.js");
const DANMAKU_DOMAIN = "wb-addon-danmaku";
const ROLES_DOMAIN = "wb-shell-roles";

function database() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  for (const ddl of DANMAKU_DDL) db.exec(ddl);
  ensureRolesSyncTable(db);
  return db;
}

/** 与宿主装配一致的备份域：角色伪域 + 弹幕插件域。 */
function domainsFor(db, now) {
  return [
    { def: rolesBackupDomain(db, now), enabled: true, error: null },
    {
      def: {
        id: DANMAKU_DOMAIN,
        title: "弹幕",
        version: "test",
        description: "测试用弹幕域",
        tables: [{ name: "danmaku", persistence: "persistent", backupKey: "danmaku" }],
        sync: { tables: [] },
        exportData: () => exportDanmakuData(db),
        importData: (payload, _ctx, options) => importDanmakuData(db, payload, options && options.policy),
      },
      enabled: true,
      error: null,
    },
  ];
}

const definition = (name) => JSON.stringify({ name, description: "", instructions: "", actions: [] });
const roleIds = (db) => db.prepare("SELECT id FROM user_role ORDER BY id").all().map((r) => r.id);
const bodies = (db) => db.prepare("SELECT body FROM danmaku ORDER BY body").all().map((r) => r.body);

const a = database();
a.prepare("INSERT INTO user_role(id,version,definition) VALUES(?,?,?)").run("user:one", "v-one", definition("一"));
mirrorRole(a, { id: "user:one", version: "v-one", definition: definition("一"), at: 1000 });
a.prepare("INSERT INTO user_role(id,version,definition) VALUES(?,?,?)").run("user:two", "v-two", definition("二"));
mirrorRole(a, { id: "user:two", version: "v-two", definition: definition("二"), at: 1100 });
a.prepare("INSERT INTO danmaku(id,body,created_at,updated_at) VALUES(?,?,?,?)").run("d1", "先喝水", 1000, 1000);
a.prepare("INSERT INTO danmaku(id,body,created_at,updated_at) VALUES(?,?,?,?)").run("d2", "再继续", 1000, 1000);

// ── 1) 导出：两张表都进 manifest，角色 payload 带正文与时间戳 ──
const exported = await createBackup({ domains: domainsFor(a, () => 2000), shellVersion: "test-0.0.0" });
const files = zip.zipRead(exported.buffer);
const manifest = JSON.parse(files.get("manifest.json").toString("utf8"));
const refs = manifest.tables.map((t) => t.domain + "." + t.table).sort();
assert.deepEqual(refs, [DANMAKU_DOMAIN + ".danmaku", ROLES_DOMAIN + ".user_role"].sort(), "备份应包含用户角色与弹幕：" + JSON.stringify(refs));
const rolesPayload = JSON.parse(files.get("modules/" + ROLES_DOMAIN + ".json").toString("utf8"));
assert.equal(rolesPayload.roles.length, 2, "角色备份应包含两条角色");
assert.equal(rolesPayload.roles.find((r) => r.id === "user:one").updated_at, 1000, "角色备份应带镜像时间戳");
const danmakuPayload = JSON.parse(files.get("modules/" + DANMAKU_DOMAIN + ".json").toString("utf8"));
assert.equal(danmakuPayload.danmaku.length, 2, "弹幕备份应包含两条");

// ── 2) 导入空库：角色与弹幕都能恢复 ──
const b = database();
let report = await importBackup({ buffer: exported.buffer, domains: domainsFor(b, () => 3000) });
assert.equal(report.ok, true, "导入应成功：" + JSON.stringify(report.results));
assert.deepEqual(roleIds(b), ["user:one", "user:two"], "空库应恢复出两条角色");
assert.deepEqual(bodies(b), ["先喝水", "再继续"], "空库应恢复出两条弹幕");

// ── 3) 幂等：同一份备份再导一次不产生重复行 ──
report = await importBackup({ buffer: exported.buffer, domains: domainsFor(b, () => 4000) });
assert.equal(report.ok, true, "重复导入应成功");
assert.deepEqual(roleIds(b), ["user:one", "user:two"], "重复导入不应多出角色");
assert.deepEqual(bodies(b), ["先喝水", "再继续"], "重复导入不应多出弹幕");

// ── 4) newest：本机较新的角色不被旧备份覆盖；overwrite 才覆盖 ──
b.prepare("UPDATE user_role SET version=?,definition=? WHERE id=?").run("v-one-new", definition("一改"), "user:one");
mirrorRole(b, { id: "user:one", version: "v-one-new", definition: definition("一改"), at: 9000 });
report = await importBackup({ buffer: exported.buffer, domains: domainsFor(b, () => 9500) });
const keptVersion = b.prepare("SELECT version FROM user_role WHERE id='user:one'").get().version;
assert.equal(keptVersion, "v-one-new", "newest 策略不应把本机较新的角色改回旧版本");
const skippedRoles = report.results.find((r) => r.id === ROLES_DOMAIN);
assert.ok(skippedRoles.skipped >= 1, "回执应记下被保留的本机较新角色：" + JSON.stringify(skippedRoles));

report = await importBackup({
  buffer: exported.buffer,
  domains: domainsFor(b, () => 9600),
  policies: { [ROLES_DOMAIN + ".user_role"]: "overwrite" },
});
assert.equal(report.ok, true, "overwrite 导入应成功");
const restored = b.prepare("SELECT version FROM user_role WHERE id='user:one'").get().version;
assert.equal(restored, "v-one", "overwrite 策略应把角色改回备份里的版本");

console.log("BACKUP ROLES & DANMAKU TEST PASS", {
  tables: manifest.tables.length,
  roles: roleIds(b).length,
  danmaku: bodies(b).length,
});
