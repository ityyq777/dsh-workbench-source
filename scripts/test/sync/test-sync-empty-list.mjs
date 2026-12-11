/**
 * 空 sync 清单与行级表结构校验的回归测试。
 *
 * 覆盖四件事（对应同步协议的一次收紧）：
 *   1. `sync.tables: []` = 本域明确不参与云同步，不再回退成「同步全部持久表」；
 *   2. 省略 `sync` 仍回退同步全部持久表，但只告警一次，并在状态里标出回退来源；
 *   3. 行级表缺 `updated_at` 列时不进清单（推送注定被云端拒收），并给出原因；
 *   4. `whole` 策略不受这条限制（整表覆盖不依赖行时间戳）。
 * 另外静态确认 message 仍显式写着空清单、mail 已改成「只同步账户」：改写回「省略」都会让它们重新开始上传。
 * calendar / contacts / salary 已经补了持久表清单，不再属于这一组。
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

function hostDb() {
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  db.exec(
    "CREATE TABLE note(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  // 没有 updated_at：模拟 mail_attachment 那类「历史表结构与行级策略不匹配」的表。
  db.exec("CREATE TABLE bare(id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '')");
  db.exec(
    "CREATE TABLE node(id TEXT PRIMARY KEY, name TEXT NOT NULL DEFAULT '', parent_id TEXT, sort INTEGER NOT NULL DEFAULT 0, " +
      "updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
  );
  return db;
}

function engineOf(db, domains, cloud) {
  return new SyncEngine({
    db,
    domains,
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });
}

const db = hostDb();
db.prepare("INSERT INTO note(id,title,updated_at) VALUES('n1','本地较新',1000)").run();
db.prepare("INSERT INTO bare(id,name) VALUES('b1','本机独有')").run();

// ── 1) 空清单：本域不同步，持久表也不回退 ──
{
  const cloud = createFakeCloud();
  const domains = [
    {
      id: "local-only",
      tables: [
        { name: "note", persistence: "persistent" },
        { name: "bare", persistence: "persistent" },
      ],
      sync: { tables: [] },
    },
  ];
  const engine = engineOf(db, domains, cloud);
  const report = await engine.run();
  assert.equal(report.ok, true, "空清单不应让同步失败：" + (report.error ?? ""));
  assert.deepEqual(report.tables, [], "空清单的域不该有任何表进同步清单");
  assert.equal(cloud.row("note", "n1"), null, "空清单的域不得推送 note");
  assert.equal(cloud.row("bare", "b1"), null, "空清单的域不得推送 bare");
  const skipped = Object.fromEntries(engine.skippedTables().map((it) => [it.name, it.reason]));
  assert.deepEqual(skipped, { note: "empty_list", bare: "empty_list" }, "空清单的表应如实报出原因：" + JSON.stringify(engine.skippedTables()));
}

// ── 2) 省略 sync：迁移期回退，但只告警一次且状态里标出来源 ──
{
  const cloud = createFakeCloud();
  const domains = [{ id: "legacy", tables: [{ name: "note", persistence: "persistent" }] }];
  const warnings = [];
  const original = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    const engine = engineOf(db, domains, cloud);
    const first = await engine.run();
    assert.equal(first.ok, true, "回退路径仍应同步成功：" + (first.error ?? ""));
    assert.deepEqual(first.tables, ["note"], "省略 sync 的域按回退同步全部持久表");
    assert.ok(cloud.row("note", "n1"), "回退的表应真的推到云端");
    assert.deepEqual(engine.fallbackDomains(), ["legacy"], "回退来源要能被数据页读到");
    assert.ok(engine.status().fallback_domains.includes("legacy"), "状态接口应标出回退的域");
    await engine.run();
    const fallbackWarnings = warnings.filter((line) => line.includes("未声明 sync.tables"));
    assert.equal(fallbackWarnings.length, 1, "回退告警只许响一次，实际：" + JSON.stringify(fallbackWarnings));
  } finally {
    console.warn = original;
  }
}

// ── 3) 行级表缺 updated_at：建清单时就拦下，并给出原因 ──
{
  const cloud = createFakeCloud();
  const domains = [
    {
      id: "mixed",
      tables: [
        { name: "note", persistence: "persistent" },
        { name: "bare", persistence: "persistent" },
      ],
      sync: { tables: [{ name: "note" }, { name: "bare" }] },
    },
  ];
  const warnings = [];
  const original = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  try {
    const engine = engineOf(db, domains, cloud);
    const first = await engine.run();
    assert.equal(first.ok, true, "缺列的表被跳过，不该让整轮失败：" + (first.error ?? ""));
    assert.deepEqual(first.tables, ["note"], "缺 updated_at 的行级表不该进清单");
    assert.equal(cloud.row("bare", "b1"), null, "缺列的表不得被推送");
    assert.equal(engine.status().row_failures_total, 0, "跳过不等于失败：不该再产生未落库行");
    const skipped = Object.fromEntries(engine.skippedTables().map((it) => [it.name, it.reason]));
    assert.equal(skipped.bare, "missing_updated_at", "跳过原因应写清楚：" + JSON.stringify(engine.skippedTables()));
    await engine.run();
    const skipWarnings = warnings.filter((line) => line.includes("缺少 updated_at 列"));
    assert.equal(skipWarnings.length, 1, "同一张表的跳过日志只记一次，实际：" + JSON.stringify(skipWarnings));
  } finally {
    console.warn = original;
  }
}

// ── 4) whole 策略不受 updated_at 限制：整表覆盖不依赖行时间戳 ──
{
  const cloud = createFakeCloud();
  const domains = [
    {
      id: "trees",
      tables: [{ name: "bare", persistence: "persistent" }],
      sync: {
        tables: [
          {
            name: "bare",
            strategy: "whole",
            reconcile: (remoteRows, localRows) => ({ rows: [...localRows] }),
          },
        ],
      },
    },
  ];
  const engine = engineOf(db, domains, cloud);
  const report = await engine.run();
  assert.equal(report.ok, true, "整体策略应照常执行：" + (report.error ?? ""));
  assert.deepEqual(report.tables, ["bare"], "整体策略的表即使缺列也要进清单");
  assert.ok(cloud.row("bare", "b1"), "整体策略应把行整表推上去");
}

// ── 5) 声明清单必须显式写出来，别改回「省略」 ──
{
  const messageSrc = readFileSync(join(ROOT, "packages/addons/message/lib/index.js"), "utf8");
  assert.match(messageSrc, /sync:\s*\{\s*tables:\s*\[\s*\]\s*\}/, "message 必须显式声明空 sync 清单（本域不同步）");
  // 邮件域 0.16.3 起只同步账户：缓存表降为 ephemeral，清单里只留 mail_account。
  const mailSrc = readFileSync(join(ROOT, "packages/addons/mail/lib/index.js"), "utf8");
  assert.match(
    mailSrc,
    /sync:\s*\{\s*tables:\s*\[\s*\{\s*name:\s*"mail_account"\s*\}\s*\]\s*\}/,
    "mail 必须显式只同步 mail_account（空数组会被当成没声明而回退成全表）",
  );
}

console.log("SYNC EMPTY LIST TEST PASS：空清单不同步、省略回退并只告警一次、缺 updated_at 不进清单、整体策略豁免、message 仍空清单、mail 只同步账户");
