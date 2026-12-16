/**
 * 表持久性声明（persistence）的回归测试。
 *
 * 覆盖三层：
 *   1. 归一：只认 persistent/ephemeral，缺省记「未声明」而不是默认成持久；
 *   2. 同步闸门：SyncEngine 只把 persistent 表放进同步清单，临时表与未声明表跳过，
 *      且 skippedTables() 能把这些表报出来（同步页据此解释「为什么不参与」）；
 *   3. 声明覆盖：每个插件的 tables 声明逐项给出 persistence，没有裸字符串漏网。
 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { SCHEMA_SQL } from "../../../packages/core/lib/schema.js";
import { SyncEngine, SyncClock } from "../../../packages/shell/lib/sync/sync.js";
import { declaredPersistence, persistentTableNames, readPersistence } from "../../../packages/shell/lib/infra/data/persistence.js";
import { createFakeCloud } from "../../shared/sync-fake-cloud.mjs";
import { listAddonNames } from "../../shared/addons.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

// ── 1) 归一：三态，缺省不设默认值 ──
assert.equal(readPersistence("persistent"), "persistent");
assert.equal(readPersistence("ephemeral"), "ephemeral");
for (const bad of [undefined, null, "", "PERSISTENT", "durable", 0, false, {}]) {
  assert.equal(readPersistence(bad), "undeclared", "非法性质应记未声明：" + JSON.stringify(bad));
}
const decls = declaredPersistence([
  "bare_name",
  { name: "row_ok", persistence: "persistent" },
  { name: "row_local", persistence: "ephemeral" },
  { name: "row_none" },
  "bare_name",
]);
assert.deepEqual([...decls], [
  ["bare_name", "undeclared"],
  ["row_ok", "persistent"],
  ["row_local", "ephemeral"],
  ["row_none", "undeclared"],
]);
assert.deepEqual([...persistentTableNames(["bare_name", { name: "row_ok", persistence: "persistent" }, { name: "row_local", persistence: "ephemeral" }])], ["row_ok"]);

// ── 2) 同步闸门：声明了但性质不是 persistent 的表，一律不进同步清单 ──
{
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  const make = (name) =>
    db.exec(
      "CREATE TABLE " + name + "(id TEXT PRIMARY KEY, title TEXT NOT NULL DEFAULT '', updated_at INTEGER NOT NULL DEFAULT 0, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)",
    );
  for (const name of ["keep_row", "drop_ephemeral", "drop_undeclared"]) make(name);
  db.prepare("INSERT INTO keep_row(id,title,updated_at) VALUES('k1','要同步',1000)").run();
  db.prepare("INSERT INTO drop_ephemeral(id,title,updated_at) VALUES('e1','仅本机',1000)").run();
  db.prepare("INSERT INTO drop_undeclared(id,title,updated_at) VALUES('u1','未声明',1000)").run();

  const cloud = createFakeCloud();
  const engine = new SyncEngine({
    db,
    domains: [
      {
        id: "wb-addon-probe",
        tables: [
          { name: "keep_row", persistence: "persistent" },
          { name: "drop_ephemeral", persistence: "ephemeral" },
          // 只给名字：等价于没声明性质，必须被跳过而不是默认同步
          "drop_undeclared",
        ],
        // 即使 sync.tables 里写了临时表，也必须在这里被挡掉
        sync: {
          tables: [
            { name: "keep_row", mode: "row" },
            { name: "drop_ephemeral", mode: "row" },
            { name: "drop_undeclared", mode: "row" },
          ],
        },
      },
    ],
    transport: cloud.transport,
    clock: new SyncClock(),
    userId: "owner",
    deviceId: "dev-a",
    epoch: "client-epoch-1",
  });

  const report = await engine.run();
  assert.equal(report.ok, true, "同步应成功：" + (report.error ?? ""));
  // report.tables 是本轮实际进入同步的表名清单；临时表与未声明表不该出现在这里。
  assert.deepEqual(report.tables, ["keep_row"], "只应同步 persistent 表，实际：" + JSON.stringify(report.tables));
  const progressNames = (engine.status().progress?.tables ?? []).map((t) => t.name);
  assert.deepEqual(progressNames, ["keep_row"], "进度快照里也不应出现临时表：" + JSON.stringify(progressNames));
  assert.ok(cloud.row("keep_row", "k1"), "持久表应真的推到云端");
  assert.ok(cloud.row("drop_ephemeral", "e1") == null, "临时表不得出现在云端");
  assert.ok(cloud.row("drop_undeclared", "u1") == null, "未声明表不得出现在云端");

  const skipped = engine.skippedTables();
  const skippedMap = Object.fromEntries(skipped.map((s) => [s.name, s.persistence]));
  assert.deepEqual(skippedMap, { drop_ephemeral: "ephemeral", drop_undeclared: "undeclared" }, "被跳过的表应如实报出性质：" + JSON.stringify(skipped));
  db.close();
}

// ── 3) 声明覆盖：每个插件的 tables 声明都逐项写了 persistence ──
// 只有真正声明了表的插件才在覆盖范围内：没有 db 模块的纯前端域（devtools 的 tables 就是显式空数组）
// 本来就不该有 persistence，用 withDb 把它们挡在外面，而不是让「表清单为空」变成一条假失败。
const ADDONS = listAddonNames({ withDb: true });

/** 从 `tables:` 后取出方括号内的原文（按括号配平，字符串里的括号不计）。 */
function arrayBody(text, start) {
  let depth = 0;
  let quote = "";
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      continue;
    }
    if (ch === "[") depth++;
    else if (ch === "]") {
      depth--;
      if (!depth) return text.slice(start + 1, i);
    }
  }
  throw new Error("tables 声明没有闭合的方括号");
}

/** 按顶层逗号切分数组元素（对象内部的逗号不算）。 */
function items(body) {
  const out = [];
  let depth = 0;
  let quote = "";
  let cur = "";
  for (let i = 0; i < body.length; i++) {
    const ch = body[i];
    if (quote) {
      cur += ch;
      if (ch === "\\") {
        cur += body[++i] ?? "";
        continue;
      }
      if (ch === quote) quote = "";
      continue;
    }
    if (ch === '"' || ch === "'" || ch === "`") {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === "{" || ch === "(" || ch === "[") depth++;
    else if (ch === "}" || ch === ")" || ch === "]") depth--;
    if (ch === "," && depth === 0) {
      out.push(cur.trim());
      cur = "";
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

const persistenceByAddon = {};
for (const addon of ADDONS) {
  const file = join(ROOT, "packages/addons", addon, "lib/index.js");
  const text = readFileSync(file, "utf8");
  // 只扫域声明里的 tables：sync: { tables: [...] } 里的项是同步策略，没有 persistence。
  const matches = [...text.matchAll(/(^|[^.\w])tables:\s*\[/g)].filter((m) => {
    const before = text.slice(0, m.index).trimEnd();
    // 跳过同步策略声明：sync: { tables: [...] } 与 `const xxxSync = { tables: [...] }`
    return !/sync:\s*\{$/i.test(before) && !/Sync\s*=\s*\{$/.test(before);
  });
  assert.equal(matches.length, 1, addon + " 应恰好有一处域级 tables 声明，实际 " + matches.length);
  // matches[0][0] 形如 `{ tables: [`，最后一位就是方括号本身
  const body = arrayBody(text, matches[0].index + matches[0][0].length - 1);
  const list = items(body);
  assert.ok(list.length, addon + " 的 tables 声明不应为空");
  persistenceByAddon[addon] = {};
  for (const item of list) {
    const nameM = /name:\s*"([^"]+)"/.exec(item) ?? /name:\s*([A-Za-z_$][\w$.\[\]]*)/.exec(item);
    const persistM = /persistence:\s*"(persistent|ephemeral)"/.exec(item);
    assert.ok(nameM, addon + " 的表声明缺少 name：" + item.slice(0, 120));
    assert.ok(persistM, addon + " 的表 " + nameM[1] + " 没写 persistence（裸字符串或漏字段都会让同步悄悄失效）");
    persistenceByAddon[addon][nameM[1]] = persistM[1];
  }
}

// 口径固化：这些表在库里只服务本机（无导出、不同步），必须是临时；其余业务表都随备份/同步走。
// 弹幕 0.4.2 起补了 exportData/importData 与 sync.tables，随备份与云同步，不再是临时表。
const EPHEMERAL = {
  message: ["message"],
  // 草稿含未发正文、投递队列是进程内任务；文件夹/信头/附件行能从 IMAP 重新同步，都不进备份与云同步。
  mail: ["mail_draft", "mail_delivery", "mail_mailbox", "mail_message", "mail_attachment"],
  // 来源注册表只在本机 meta 库（供 tag_mapping 写入门禁使用），不导出、不参与同步。
  tags: ["tag_source"],
  connector: ["connector_source_state", "connector_item", "connector_run"],
  // 旧主口令包裹快照只在本机留着以便日后恢复，声明成 ephemeral 就是不进备份、不入云。
  vault: ["vault_header_legacy"],
};
for (const [addon, names] of Object.entries(persistenceByAddon)) {
  const ephemeral = Object.entries(names)
    .filter(([, v]) => v === "ephemeral")
    .map(([k]) => k);
  const expected = EPHEMERAL[addon] ?? [];
  assert.deepEqual(ephemeral.sort(), expected.sort(), addon + " 的临时表清单与预期不一致：" + JSON.stringify(ephemeral));
}

console.log("TABLE PERSISTENCE TEST PASS", {
  addons: ADDONS.length,
  tables: Object.values(persistenceByAddon).reduce((n, m) => n + Object.keys(m).length, 0),
});
