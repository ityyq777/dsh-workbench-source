/**
 * 用户角色与弹幕的云同步闭环自测（不启动 DSH）。
 *
 * 两台「设备」各自一份库，跑同一套域声明过假云端：
 *  - 设备 A 本机新增/改写角色 → 镜像表带时间戳推上云；
 *  - 设备 B 从云端拉回，afterApply 把行回写业务表 user_role；
 *  - 删除角色留墓碑，B 拉回后 user_role 也跟着删掉；
 *  - 弹幕表已有 updated_at，可直接走行级 LWW。
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncClock, SyncEngine } from "../../../packages/shell/lib/sync/sync.js";
import { ensureRolesSyncTable, mirrorRole, rolesSyncDomain } from "../../../packages/shell/lib/infra/roles/sync.js";
import { DANMAKU_DDL } from "../../../packages/addons/danmaku/lib/db/db.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

const DANMAKU_DOMAIN = "wb-addon-danmaku";

function device() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  for (const ddl of DANMAKU_DDL) db.exec(ddl);
  ensureRolesSyncTable(db);
  return db;
}

/** 域声明与宿主装配一致：角色伪域只挂镜像表，弹幕挂自己的表。 */
function domainsFor(db) {
  return [
    rolesSyncDomain(db),
    {
      id: DANMAKU_DOMAIN,
      tables: [{ name: "danmaku", persistence: "persistent" }],
      sync: { tables: [{ name: "danmaku", mode: "row" }] },
    },
  ];
}

function engineFor(db, cloud, deviceId) {
  return new SyncEngine({
    db,
    domains: domainsFor(db),
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId,
    epoch: "client-epoch-1",
  });
}

function roleIds(db) {
  return db.prepare("SELECT id FROM user_role ORDER BY id").all().map((row) => row.id);
}
function danmakuBodies(db) {
  return db.prepare("SELECT body FROM danmaku WHERE deleted_at IS NULL ORDER BY body").all().map((row) => row.body);
}

const cloud = createFakeCloud();
const a = device();
const b = device();

// ── 1) A 本机建两个角色：镜像带时间戳，业务表与镜像同形 ──
const definition = (name) => JSON.stringify({ name, description: "", instructions: "", actions: [] });
mirrorRole(a, { id: "user:one", version: "v-one", definition: definition("一"), at: 1000 });
a.prepare("INSERT INTO user_role(id,version,definition) VALUES(?,?,?)").run("user:one", "v-one", definition("一"));
mirrorRole(a, { id: "user:two", version: "v-two", definition: definition("二"), at: 1100 });
a.prepare("INSERT INTO user_role(id,version,definition) VALUES(?,?,?)").run("user:two", "v-two", definition("二"));
// 弹幕：A 本机一条
a.prepare("INSERT INTO danmaku(id,body,created_at,updated_at) VALUES(?,?,?,?)").run("d1", "先喝水", 1000, 1000);

let report = await engineFor(a, cloud, "dev-a").run();
assert.equal(report.ok, true, "A 同步应成功：" + (report.error ?? ""));
assert.ok(report.tables.includes("user_role_sync"), "同步清单应包含角色镜像表：" + JSON.stringify(report.tables));
assert.ok(report.tables.includes("danmaku"), "同步清单应包含弹幕表：" + JSON.stringify(report.tables));
assert.ok(cloud.row("user_role_sync", "user:one"), "角色应推到云端");
assert.ok(cloud.row("danmaku", "d1"), "弹幕应推到云端");

// ── 2) B 拉回：afterApply 把镜像行回写 user_role ──
report = await engineFor(b, cloud, "dev-b").run();
assert.equal(report.ok, true, "B 同步应成功：" + (report.error ?? ""));
assert.deepEqual(roleIds(b), ["user:one", "user:two"], "B 应拿到两个角色，实际：" + JSON.stringify(roleIds(b)));
assert.deepEqual(danmakuBodies(b), ["先喝水"], "B 应拿到弹幕");
// 业务列与 A 完全一致（definition 原样搬运，不做二次序列化）
const aDef = a.prepare("SELECT definition FROM user_role WHERE id='user:one'").get().definition;
const bDef = b.prepare("SELECT definition FROM user_role WHERE id='user:one'").get().definition;
assert.equal(bDef, aDef, "角色定义应原样回写");

// ── 3) A 改写一个角色，B 拉回后拿到新版本 ──
mirrorRole(a, { id: "user:one", version: "v-one-b", definition: definition("一改"), at: 2000 });
a.prepare("UPDATE user_role SET version=?,definition=? WHERE id=?").run("v-one-b", definition("一改"), "user:one");
await engineFor(a, cloud, "dev-a").run();
await engineFor(b, cloud, "dev-b").run();
assert.equal(b.prepare("SELECT version FROM user_role WHERE id='user:one'").get().version, "v-one-b", "B 应拿到新版本");

// ── 4) A 删除角色留墓碑，B 拉回后也删掉 ──
a.prepare("DELETE FROM user_role WHERE id='user:two'").run();
mirrorRole(a, { id: "user:two", deleted: true, at: 3000 });
await engineFor(a, cloud, "dev-a").run();
await engineFor(b, cloud, "dev-b").run();
assert.deepEqual(roleIds(b), ["user:one"], "B 应跟着删掉 user:two，实际：" + JSON.stringify(roleIds(b)));

// ── 5) 幂等：再跑一轮不产生重复行，也不把本机较新的版本改回去 ──
const before = roleIds(a).length + danmakuBodies(a).length;
await engineFor(a, cloud, "dev-a").run();
await engineFor(a, cloud, "dev-a").run();
assert.equal(roleIds(a).length + danmakuBodies(a).length, before, "重复同步不应产生重复行");

console.log("SYNC ROLES & DANMAKU TEST PASS", {
  tables: report.tables.length,
  roles: roleIds(a).length,
  danmaku: danmakuBodies(a).length,
});
