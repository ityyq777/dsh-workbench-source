// 同步 v3「当前状态对比」的算法回归：谁新谁赢、双向补齐、冲突留档、树表整体覆盖、幂等。
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { SCHEMA_SQL } from "../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../packages/shell/lib/sync/sync.js";
import { writeConflict } from "../packages/core/lib/repo.js";
import { applyIncoming } from "../packages/shell/lib/sync/sync-incoming.js";
import { createFakeCloud } from "./sync-fake-cloud.mjs";

function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec(
    "CREATE TABLE note(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  db.exec(
    "CREATE TABLE node(id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', parent_id TEXT, sort INTEGER NOT NULL DEFAULT 0, " +
      "updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  return db;
}

function engineFor(db, cloud, tables, transport) {
  return new SyncEngine({
    db,
    domains: [{ id: "notes", sync: { tables: tables ?? [{ name: "note", mode: "row" }] } }],
    transport: transport ?? cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

const db = hostDb();
const insert = db.prepare("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES(?,?,?,?,?)");
const titleOf = (id) => db.prepare("SELECT title FROM note WHERE id=?").get(id)?.title;

// ── 1) 双向补齐：本地更新的推上去，云端更新的拉下来，云端独有的落到本地。
{
  const cloud = createFakeCloud();
  insert.run("local-newer", "本地较新", 2000, null, 1);
  insert.run("remote-newer", "本地较旧", 1000, null, 1);
  cloud.put("note", { id: "remote-newer", title: "云端较新", updated_at: 3000, deleted_at: null, rev: 2 });
  cloud.put("note", { id: "remote-only", title: "云端独有", updated_at: 2500, deleted_at: null, rev: 1 });

  const report = await engineFor(db, cloud).run();
  assert.equal(report.ok, true, "同步应成功：" + (report.error ?? ""));
  assert.equal(cloud.row("note", "local-newer").title, "本地较新", "本地较新的行应推上去");
  assert.equal(titleOf("remote-newer"), "云端较新", "云端较新的行应覆盖本地");
  assert.ok(db.prepare("SELECT 1 FROM note WHERE id='remote-only'").get(), "云端独有的行应落到本地");
  assert.equal(report.pushed, 1, "只应推送本地较新与本地独有的行");
  assert.equal(report.pulled, 2, "应拉取两条云端更新的行");
}

// ── 2) 同时间戳但墓碑状态不一致：按服务端胜拉回来，并留下一条冲突证据。
{
  const cloud = createFakeCloud();
  insert.run("tie", "同刻行", 4000, null, 1);
  cloud.put("note", { id: "tie", title: "同刻行（云端已删）", updated_at: 4000, deleted_at: 4000, rev: 2 });

  const report = await engineFor(db, cloud).run();
  assert.equal(report.ok, true);
  const local = db.prepare("SELECT deleted_at FROM note WHERE id='tie'").get();
  assert.equal(local.deleted_at, 4000, "同时间戳下应由云端的墓碑胜出");
  const conflict = db.prepare("SELECT * FROM conflict_shadow WHERE row_id='tie'").get();
  assert.ok(conflict, "同时间戳冲突应写入 conflict_shadow");
  assert.equal(conflict.kind, "pull");
  assert.equal(conflict.resolution, "server");
}

// ── 3) 推送途中被别的设备抢先（云端已更新）：返回 stale，本地改用云端当前行。
{
  const cloud = createFakeCloud();
  insert.run("race", "本地想写", 5000, null, 1);
  // 让 push 之前云端先出现一条更新的行，模拟另一台设备在两次请求之间写入。
  const racing = {
    ...cloud.transport,
    async push(body) {
      for (const change of body.changes ?? []) {
        cloud.put(change.table_name, { ...change.payload, title: "别的设备写的", updated_at: change.updated_at + 1000, rev: 2 });
      }
      return cloud.transport.push(body);
    },
  };

  const report = await engineFor(db, cloud, undefined, racing).run();
  assert.equal(report.ok, true, "同步应成功：" + (report.error ?? ""));
  assert.equal(titleOf("race"), "别的设备写的", "被抢先时应采用云端当前行");
  const conflict = db.prepare("SELECT * FROM conflict_shadow WHERE row_id='race'").get();
  assert.ok(conflict, "被抢先的推送应写入 conflict_shadow");
  assert.equal(conflict.kind, "push");
  assert.equal(conflict.resolution, "server");
}

// ── 4) 本地软删同步为云端墓碑；再跑一轮无变化则不推送不拉取。
{
  const cloud = createFakeCloud();
  insert.run("gone", "待删除", 6000, null, 1);
  await engineFor(db, cloud).run();
  db.prepare("UPDATE note SET deleted_at=?, updated_at=? WHERE id='gone'").run(7000, 7000);

  const report = await engineFor(db, cloud).run();
  assert.equal(report.ok, true);
  assert.equal(cloud.row("note", "gone").deleted_at, 7000, "本地软删应作为墓碑推到云端");

  const idle = await engineFor(db, cloud).run();
  assert.equal(idle.pushed, 0, "无变化时不应推送");
  assert.equal(idle.pulled, 0, "无变化时不应拉取");
}

// ── 5) 树表：拉云端全量 → 业务 reconcile 合并 → /full 整表覆盖。
{
  const cloud = createFakeCloud();
  const merge = (remoteRows, localRows) => {
    const byId = new Map();
    for (const row of remoteRows) byId.set(String(row.id), { ...row });
    for (const row of localRows) {
      const cur = byId.get(String(row.id));
      if (!cur || Number(row.updated_at) >= Number(cur.updated_at)) byId.set(String(row.id), { ...row });
    }
    const rows = [...byId.values()].sort((a, b) => String(a.id).localeCompare(String(b.id)));
    rows.forEach((row, index) => {
      row.sort = index + 1;
    });
    return { rows, dirtyRowTables: [] };
  };
  cloud.put("node", { id: "r1", name: "云端一", parent_id: null, sort: 1, updated_at: 1000, deleted_at: null, rev: 1 });
  cloud.put("node", { id: "r2", name: "云端二", parent_id: null, sort: 2, updated_at: 1000, deleted_at: null, rev: 1 });
  db.prepare("INSERT INTO node(id,name,parent_id,sort,updated_at,deleted_at,rev) VALUES('l1','本地一',NULL,9,2000,NULL,1)").run();

  const report = await engineFor(db, cloud, [{ name: "node", mode: "tree", reconcile: merge }]).run();
  assert.equal(report.ok, true, "树表同步应成功：" + (report.error ?? ""));
  assert.equal(cloud.count("node"), 3, "树表应整表覆盖为合并后的三行");
  assert.equal(cloud.row("node", "l1").sort, 1, "合并后应按 id 重新排 sort（l1 排第一）");
  assert.equal(cloud.calls.full, 1, "树表每轮应整表覆盖一次");

  const again = await engineFor(db, cloud, [{ name: "node", mode: "tree", reconcile: merge }]).run();
  assert.equal(again.ok, true, "树表再跑一轮仍应成功");
  assert.equal(cloud.count("node"), 3, "覆盖不应改变行数");
}

// 用例：同一个业务行反复出现冲突时，conflict_shadow 只保留一条（按实体唯一）
{
  const db = hostDb();
  const cloud = createFakeCloud();
  db.prepare("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES('tie','同刻行',4000,NULL,1)").run();
  cloud.put("note", { id: "tie", title: "同刻行（云端已删）", updated_at: 4000, deleted_at: 4000, rev: 2 });
  const engine = engineFor(db, cloud);
  for (let round = 0; round < 3; round += 1) {
    // 每轮都把本地恢复成「未删、同刻」，让同一业务行反复产生一次 LWW 决策
    db.prepare("UPDATE note SET deleted_at=NULL,updated_at=4000,rev=rev+1 WHERE id='tie'").run();
    await engine.run();
  }
  const rows = db.prepare("SELECT COUNT(*) AS n FROM conflict_shadow WHERE table_name='note' AND row_id='tie'").get();
  assert.equal(rows.n, 1, "同一个业务行只应留一条冲突记录，实际 " + rows.n);
  const total = db.prepare("SELECT COUNT(*) AS n FROM conflict_shadow").get();
  assert.equal(total.n, 1, "冲突表总量应等于涉及的业务行数");
}

// 用例：留档跟着同步轮次走——本轮没再判过的旧记录，下一轮同步结束时被清掉
{
  const db = hostDb();
  const cloud = createFakeCloud();
  db.prepare("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES('round','同刻行',4000,NULL,1)").run();
  cloud.put("note", { id: "round", title: "同刻行（云端已删）", updated_at: 4000, deleted_at: 4000, rev: 2 });
  const engine = engineFor(db, cloud);
  const countOf = () => db.prepare("SELECT COUNT(*) AS n FROM conflict_shadow WHERE row_id='round'").get().n;
  await engine.run();
  assert.equal(countOf(), 1, "第一轮同刻墓碑应记一条留档");
  assert.ok(engine.status().conflicts_refreshed_at > 0, "刷新时间应写进状态，供面板显示");
  // 第二轮两侧已经一致，不会再产生 LWW 判定 → 旧留档必须被刷新清掉（以最新一次同步为准）
  await engine.run();
  assert.equal(countOf(), 0, "第二轮没有新的判定，旧留档应被清掉，实际仍剩 " + countOf());
  assert.equal(engine.status().conflicts, 0, "状态条计数同步归零");
}

// 用例：直接写冲突也按实体覆盖（不依赖唯一索引），避免同一行刷屏
{
  const db = hostDb();
  for (let i = 0; i < 5; i += 1) {
    writeConflict(db, "note", "same", "push", "server", { id: "same", title: "本机" + i }, { id: "same", title: "云端" }, 2000 + i, 1000 + i);
  }
  const rows = db.prepare("SELECT * FROM conflict_shadow WHERE table_name='note' AND row_id='same'").all();
  assert.equal(rows.length, 1, "同一业务行多次写冲突应只留一条，实际 " + rows.length);
  assert.equal(JSON.parse(rows[0].server_updated_at ? String(rows[0].local_payload) : "{}").title, "本机4", "应保留最后一次的内容");
}

// 用例：云端那份比本机旧（本机刚回填/刚改过），落地必须保住本机，不能拿旧副本覆盖
{
  const db = hostDb();
  const cloud = createFakeCloud();
  const engine = engineFor(db, cloud);
  // 本机行是新的（updated_at 5000），云端那份还是旧的（3000）且缺 claimed_at
  db.prepare("INSERT INTO note(id,title,updated_at,deleted_at,rev) VALUES(?,?,?,?,?)").run("stale-1", "本机新标题", 5000, null, 1);
  cloud.put("note", { id: "stale-1", title: "云端旧标题", updated_at: 3000, deleted_at: null, rev: 1 });
  const applied = applyIncoming(db, { name: "note", mode: "row" }, cloud.row("note", "stale-1"), 3000);
  assert.equal(applied, false, "远端更旧时不得落地");
  const kept = db.prepare("SELECT title, updated_at FROM note WHERE id=?").get("stale-1");
  assert.equal(kept.title, "本机新标题", "本机较新的内容必须保留");
  assert.equal(kept.updated_at, 5000);
  // 同一轮同步会把本机版本推上去，云端随之被抬到 5000
  await engine.run();
  assert.equal(cloud.row("note", "stale-1").title, "本机新标题", "下一轮推送应把云端抬到本机版本");
  assert.equal(cloud.row("note", "stale-1").updated_at, 5000);
}

db.close();
console.log("当前状态对比通过：双向补齐、同刻墓碑云端胜、推送被抢先改用云端、远端更旧不覆盖本机、软删同步、树表整表覆盖、无变化幂等、冲突按业务实体唯一、留档随轮次刷新");
