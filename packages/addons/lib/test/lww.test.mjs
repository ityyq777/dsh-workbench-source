/**
 * tasks / sites 共用 LWW 合并骨架的跨插件回归测试。
 *
 * 先冻结改动前的两份实现（legacyTasksMerge / legacySitesMerge / legacyStableTs），把它当特性化基准；
 * 再验证共享实现（packages/addons/lib/backend/lww.js）在四个场景下与旧实现逐行一致：
 * 旧时间戳、同时间戳、缺列保护、同父同名冲突。
 * 运行：pnpm test:lww（node --test）。
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { mergeRows, stableTs } from "../backend/lww.js";
import { reconcileTaskTree, taskSync } from "../../tasks/lib/infra/sync.js";
import { reconcileSiteTree, siteMergeHooks, siteSync } from "../../sites/lib/infra/sync.js";
import { tagSync } from "../../tags/lib/infra/sync.js";

// ---------------------------------------------------------------------------
// 特性化基准：以下三份来自改动前的 plugins（tasks/sites）实现，只做对照，不参与运行时。
// 它们保证"收敛骨架"不会顺手改掉任何可见行为。
// ---------------------------------------------------------------------------

function legacyStableTs(rows) {
  let max = 0;
  for (const row of rows) max = Math.max(max, Number(row.updated_at) || 0);
  return max;
}

function legacyTasksMerge(remoteRows, localRows) {
  const map = new Map();
  for (const row of localRows || []) if (row && row.id) map.set(String(row.id), row);
  for (const row of remoteRows || []) {
    if (!row || !row.id) continue;
    const id = String(row.id);
    const cur = map.get(id);
    if (!cur || (Number(row.updated_at) || 0) >= (Number(cur.updated_at) || 0)) map.set(id, row);
  }
  return [...map.values()];
}

function legacySitesMerge(remoteRows, localRows) {
  const map = new Map();
  for (const row of localRows || []) if (row && row.id) map.set(String(row.id), row);
  for (const row of remoteRows || []) {
    if (!row || !row.id) continue;
    const id = String(row.id);
    const cur = map.get(id);
    if (!cur || (Number(row.updated_at) || 0) >= (Number(cur.updated_at) || 0)) {
      map.set(id, { ...row, description: row.description === undefined ? cur?.description ?? "" : row.description });
    }
  }
  return [...map.values()].map((row) => ({ ...row, description: row.description == null ? "" : String(row.description) }));
}

// 构造一棵合法的单根任务树（同一父 + 不同 name），供冲突/缺列等场景复用。
function taskNode(id, name, parentId = "1", extra = {}) {
  // 任务表没有 description 列：默认不带该字段，缺列行为才能被断言出来。
  return { id, name, type: "1", parent_id: parentId, path: `/${id}/`, sort: 0, depth: 1, created_at: 1, updated_at: 1, deleted_at: null, rev: 1, ...extra };
}

function siteNode(id, name, parentId = "0", extra = {}) {
  return { id, name, parent_id: parentId, path: `/${id}/`, sort: 0, depth: 1, created_at: 1, updated_at: 1, deleted_at: null, rev: 1, description: "", ...extra };
}

// 四类场景共用的远端/本地行矩阵：旧时间戳、同时间戳、缺列、单边行、无 id 行。
const SITE_REMOTE = [
  { id: "equal", name: "远端同刻", parent_id: "0", updated_at: 100, description: "远端描述" },
  { id: "older", name: "远端更旧", parent_id: "0", updated_at: 10, description: "远端旧" },
  { id: "newer", name: "远端更新", parent_id: "0", updated_at: 300, description: "远端新" },
  { id: "missing", name: "远端缺列", parent_id: "0", updated_at: 300 }, // 旧端整行没有 description
  { id: "null-desc", name: "远端空列", parent_id: "0", updated_at: 300, description: null },
  { id: "remote-only", name: "仅远端", parent_id: "0", updated_at: 300 },
  { id: "tomb", name: "墓碑", parent_id: "0", updated_at: 400, deleted_at: 400 },
  { name: "没有 id 的行", parent_id: "0", updated_at: 999 },
];
const SITE_LOCAL = [
  { id: "equal", name: "本地同刻", parent_id: "0", updated_at: 100, description: "本地描述" },
  { id: "older", name: "本地更新", parent_id: "0", updated_at: 200, description: "本地新" },
  { id: "newer", name: "本地旧", parent_id: "0", updated_at: 200, description: "本地旧" },
  { id: "missing", name: "本地名", parent_id: "0", updated_at: 200, description: "本地长描述" },
  { id: "null-desc", name: "本地空列", parent_id: "0", updated_at: 200, description: "本地描述" },
  { id: "local-only", name: "仅本地", parent_id: "0", updated_at: 50, description: "仅本地描述" },
  { id: "local-null", name: "本地缺列", parent_id: "0", updated_at: 50 },
];

test("stableTs：取最大 updated_at，缺失/非法按 0，绝不因旧快照回退", () => {
  const rows = [{ updated_at: 5 }, { updated_at: "300" }, { updated_at: null }, { updated_at: "bad" }, {}];
  assert.equal(stableTs(rows), 300);
  assert.equal(stableTs([]), 0);
  assert.equal(stableTs(rows), legacyStableTs(rows));
});

test("场景一 旧时间戳：远端更旧保留本地行，远端严格更新才覆盖", () => {
  const local = siteNode("n1", "本地名", "0", { updated_at: 100, description: "本地描述" });
  const older = siteNode("n1", "远端旧名", "0", { updated_at: 100 - 1, description: "远端旧描述" });
  const newer = siteNode("n1", "远端新名", "0", { updated_at: 100 + 1, description: "远端新描述" });

  assert.equal(mergeRows([older], [local])[0].name, "本地名", "远端更旧不能覆盖");
  assert.equal(mergeRows([older], [local])[0].description, "本地描述");
  assert.equal(mergeRows([newer], [local])[0].name, "远端新名", "远端更新要覆盖");
  // 远端没有对应本地行时直接新增。
  assert.equal(mergeRows([older], []).length, 1);

  assert.deepEqual(mergeRows([older], [local]), legacyTasksMerge([older], [local]));
  assert.deepEqual(mergeRows([newer], [local]), legacyTasksMerge([newer], [local]));
});

test("场景二 同时间戳：远端胜出（>=，与旧实现一致），不丢行", () => {
  const local = siteNode("n1", "本地名", "0", { updated_at: 100, description: "本地描述" });
  const same = siteNode("n1", "远端名", "0", { updated_at: 100, description: "远端描述" });
  assert.equal(mergeRows([same], [local])[0].name, "远端名", "时间戳相等时远端胜出");
  assert.equal(mergeRows([{ id: "z", name: "远端" }], [{ id: "z", name: "本地" }])[0].name, "远端", "两边都没有时间戳（按 0）时远端胜出");
  assert.equal(mergeRows([same], [local]).length, 1, "同 id 只保留一行");
  assert.deepEqual(mergeRows([same], [local]), legacyTasksMerge([same], [local]));
});

test("场景三 缺列：远端胜出但省略 description 时保留本地全文，其余行归一成字符串", () => {
  const merged = mergeRows(SITE_REMOTE, SITE_LOCAL, siteMergeHooks);

  // 共享实现与站点旧实现逐行一致（含顺序、缺列、null、墓碑、无 id 行）。
  assert.deepEqual(merged, legacySitesMerge(SITE_REMOTE, SITE_LOCAL));
  assert.deepEqual(mergeRows(SITE_REMOTE, SITE_LOCAL, siteMergeHooks), legacySitesMerge(SITE_REMOTE, SITE_LOCAL));
  // 合并结果还要能被再次合并（幂等），否则宿主整表推送会反复产生差异。
  assert.deepEqual(mergeRows(merged, merged, siteMergeHooks), legacySitesMerge(merged, merged));

  const byId = new Map(merged.map((row) => [row.id, row]));
  assert.equal(byId.get("missing").description, "本地长描述", "远端缺列沿用本地全文");
  assert.equal(byId.get("missing").name, "远端缺列", "缺列不影响其它字段的远端胜出");
  assert.equal(byId.get("null-desc").description, "", "显式 null 归一成空串，不当缺列");
  assert.equal(byId.get("remote-only").description, "", "本地无对应行时补齐空串");
  assert.equal(byId.get("local-only").description, "仅本地描述", "本地行也要归一，但保留原值");
  assert.equal(byId.get("local-null").description, "", "本地缺列归一成空串");
  assert.equal(byId.get("tomb").description, "", "墓碑同样按列结构归一");

  // 任务域没有 description 列，不能凭空补出来。
  const taskMerged = mergeRows(SITE_REMOTE, SITE_LOCAL);
  assert.deepEqual(taskMerged, legacyTasksMerge(SITE_REMOTE, SITE_LOCAL));
  assert.equal(taskMerged.find((row) => row.id === "local-null").description, undefined, "tasks 不加列");
});

test("场景四 同父同名冲突：tasks 抛 PATH_AMBIGUOUS 且不改输入，sites 原样保留", () => {
  const conflict = [taskNode("1", "任务", "0", { type: "0", depth: 0, updated_at: 10 }), taskNode("a", "storage"), taskNode("b", "storage")];
  const snapshot = JSON.stringify(conflict);

  assert.throws(
    () => reconcileTaskTree(conflict, []),
    (error) => {
      assert.equal(error.code, "PATH_AMBIGUOUS");
      assert.match(error.message, /同步发现同级同名节点/);
      assert.equal(error.details.candidates.length, 2, "冲突候选应带出两个 id");
      assert.ok(error.details.nextActions.length > 0);
      return true;
    },
  );
  assert.equal(JSON.stringify(conflict), snapshot, "冲突失败后输入行必须原样保留，便于重试");

  // 同一个冲突检测也是共享骨架的 hook：合并阶段就能阻断，而不是等树重排之后。
  assert.throws(() => mergeRows(conflict, [], { checkSiblingConflicts: checkForTest }), /PATH_AMBIGUOUS/);
  function checkForTest(rows) {
    const groups = new Map();
    for (const row of rows) {
      const key = JSON.stringify([String(row.parent_id || "0"), String(row.name)]);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(row);
    }
    assert.ok([...groups.values()].some((group) => group.length > 1), "hook 收到的应是存活行");
    throw Object.assign(new Error("PATH_AMBIGUOUS：同步发现同级同名节点"), { code: "PATH_AMBIGUOUS" });
  }

  // 不同父同名、软删的同名行都不算冲突（与旧实现一致）。
  assert.doesNotThrow(() => reconcileTaskTree([taskNode("1", "任务", "0", { type: "0", depth: 0 }), taskNode("a", "storage"), taskNode("b", "storage", "a")], []));
  const softDeleted = [taskNode("1", "任务", "0", { type: "0", depth: 0 }), taskNode("a", "storage"), taskNode("b", "storage", "1", { deleted_at: 99 })];
  assert.ok(reconcileTaskTree(softDeleted, []).rows.some((row) => row.id === "b" && row.deleted_at === 99), "墓碑保留且不参与冲突");

  // 站点域没有同名约束：同一父下同名行原样保留，只做列归一。
  const sites = [siteNode("a", "同名", "0"), siteNode("b", "同名", "0")];
  const siteRows = reconcileSiteTree(sites, []).rows;
  assert.equal(siteRows.filter((row) => row.name === "同名").length, 2);
  assert.ok(siteRows.every((row) => typeof row.description === "string"));
});

test("整表 reconcile 的可见结果保持：远端新行进入、本地独有行不丢、缺列不串域", () => {
  // tasks：无描述列，远端更新 + 本地行混合。
  const remote = [taskNode("1", "任务", "0", { type: "0", depth: 0 }), taskNode("a", "storage", "1", { updated_at: 300 }), taskNode("c", "新节点", "1", { updated_at: 300 })];
  const local = [taskNode("1", "任务", "0", { type: "0", depth: 0 }), taskNode("a", "storage", "1", { updated_at: 200, description: "本地" }), taskNode("b", "仅本地", "1", { updated_at: 100 })];
  const reconciled = reconcileTaskTree(remote, local).rows;
  assert.equal(reconciled.find((row) => row.id === "a").name, "storage");
  assert.ok(reconciled.some((row) => row.id === "c"), "远端新行进入结果");
  assert.ok(reconciled.some((row) => row.id === "b"), "本地独有行不丢");
  assert.equal(reconciled.find((row) => row.id === "c").description, undefined, "tasks 不引入 description 列");

  // sites：缺列 + 新旧混合同样走共享骨架。
  const siteResult = reconcileSiteTree(
    [{ id: "n1", name: "远端", parent_id: "0", updated_at: 200 }],
    [{ id: "n1", name: "本地", parent_id: "0", updated_at: 100, description: "保留我" }],
  ).rows;
  assert.equal(siteResult[0].description, "保留我");
  assert.equal(siteResult[0].name, "远端", "远端时间戳更新时其它列照常覆盖");
});

test("同步表清单：共享表只由属主域声明一次，不重复合并", () => {
  const domains = [
    ["tasks", taskSync],
    ["sites", siteSync],
    ["tags", tagSync],
  ];
  const owner = new Map();
  for (const [domain, definition] of domains) {
    const names = definition.tables.map((table) => table.name);
    assert.equal(new Set(names).size, names.length, `${domain} 内部表声明不能重名`);
    for (const name of names) {
      assert.equal(owner.has(name), false, `${name} 被 ${owner.get(name)} 与 ${domain} 重复声明`);
      owner.set(name, domain);
    }
  }
  // 共享/关联表归属固定：tag 与 tag_mapping 只在标签域，site_node_mapping 只在站点域。
  assert.equal(owner.get("tag"), "tags");
  assert.equal(owner.get("tag_mapping"), "tags");
  assert.equal(owner.get("site_node_mapping"), "sites");
  assert.equal(owner.get("task_node"), "tasks");
  assert.equal(owner.get("task_workspace_link"), "tasks");
  assert.equal(owner.get("vault_binding"), undefined, "vault 表由 vault 域自己声明");
});

test("两份重复实现已删除：sync.js 只调用共享骨架", () => {
  const tasksSource = readFileSync(new URL("../../tasks/lib/infra/sync.js", import.meta.url), "utf8");
  const sitesSource = readFileSync(new URL("../../sites/lib/infra/sync.js", import.meta.url), "utf8");
  for (const [name, source] of [["tasks", tasksSource], ["sites", sitesSource]]) {
    assert.doesNotMatch(source, /function\s+stableTs\s*\(/, `${name} 不应保留本地 stableTs`);
    assert.doesNotMatch(source, /function\s+mergeRows\s*\(/, `${name} 不应保留本地 mergeRows`);
    assert.match(source, /from\s+['"]\.\.\/\.\.\/\.\.\/lib\/backend\/lww\.js['"]/, `${name} 应引用共享骨架`);
  }
});
