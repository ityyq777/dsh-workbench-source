/**
 * 迁移守卫自测：不启动 DSH，直接对编译产物 packages/shell/lib/infra/migration-guard.js 断言。
 *
 * 覆盖验收里的三条：
 * 1) 注入失败（只读库 / 唯一约束冲突）→ 整域回滚、数据不半写、失败原因可读；
 * 2) 破坏性步骤（DROP COLUMN）自动留快照，文件名带域与阶段；只保留最近 N 份，
 *    且不碰用户手工建的备份；事务内 VACUUM INTO 会被改写成等价快照；
 * 3) 一个域失败不影响另一个域成功。
 */
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("../../../", import.meta.url).pathname;
const libPath = join(ROOT, "packages/shell/lib/infra/migration-guard.js");

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

const dir = mkdtempSync(join(tmpdir(), "wb-migration-guard-"));
const { createMigrationGuard, destructiveKind } = await import(pathToFileURL(libPath).href);

function open(name) {
  return new DatabaseSync(join(dir, name));
}

// ── 1. 唯一约束冲突：回滚，数据没有半写，原因可读 ──
{
  const db = open("unique.db");
  db.exec("PRAGMA journal_mode = WAL");
  db.exec("CREATE TABLE t (id TEXT PRIMARY KEY, v TEXT)");
  db.exec("INSERT INTO t VALUES ('keep', '1')");
  const guard = createMigrationGuard({ db, dir, log: () => {} });
  let caught = null;
  try {
    guard.run("wb-addon-alpha", "setup", () => {
      db.exec("INSERT INTO t VALUES ('half', '2')");
      db.exec("INSERT INTO t VALUES ('keep', 'dup')");
    });
  } catch (e) {
    caught = e;
  }
  assert(caught && /UNIQUE|constraint/i.test(caught.message), "唯一约束失败必须抛出");
  const count = db.prepare("SELECT count(*) AS c FROM t").get().c;
  assert(count === 1, "回滚后表里只能有迁移前那一行，实际 " + count + " 行");
  const status = guard.status("wb-addon-alpha");
  assert(status && status.ok === false, "失败要记到该域状态里");
  assert(/UNIQUE|constraint/i.test(status.error || ""), "失败原因要可读：" + status.error);
  assert(status.domain === "wb-addon-alpha" && status.phase === "setup", "状态要带域与阶段");
  assert(typeof status.at === "number" && status.at > 0, "状态要带时间戳");
  db.close();
  console.log("✓ 1a 唯一约束失败 → 整域回滚、数据未半写、原因可读");
}

// ── 1b. 只读库：BEGIN IMMEDIATE 就失败，回滚兜底不能把原错误盖掉 ──
{
  const db = open("readonly.db");
  db.exec("CREATE TABLE t (a INTEGER)");
  db.exec("PRAGMA query_only = ON");
  const guard = createMigrationGuard({ db, dir, log: () => {} });
  let caught = null;
  try {
    guard.run("wb-addon-locked", "setup", () => db.exec("INSERT INTO t VALUES (1)"));
  } catch (e) {
    caught = e;
  }
  assert(caught && /readonly|read-only/i.test(caught.message), "只读库要报出可读错误，实际：" + (caught && caught.message));
  const status = guard.status("wb-addon-locked");
  assert(status && status.ok === false && /readonly/i.test(status.error || ""), "只读失败也要进状态");
  db.exec("PRAGMA query_only = OFF");
  assert(db.prepare("SELECT count(*) AS c FROM t").get().c === 0, "只读库不应写入任何行");
  db.close();
  console.log("✓ 1b 只读库注入 → 报错可读、无写入");
}

// ── 2. 破坏性步骤自动快照、命名带域与阶段、保留 N 份且不误删手工备份 ──
{
  // 用户手工建的备份：命名风格不同（无 .db / 完全自定名），清理逻辑绝不能碰。
  const manual = [
    "workbench.db.bak-20200101-000000-pre-vault070",
    "workbench.db.bak-20200101-000000-pre-tasks-schema8",
    "my-own-copy.db",
  ];
  for (const name of manual) writeFileSync(join(dir, name), "manual");

  const db = open("destructive.db");
  db.exec("CREATE TABLE t (a TEXT, b TEXT, c TEXT, d TEXT, e TEXT, f TEXT)");
  db.exec("INSERT INTO t VALUES ('1','2','3','4','5','6')");
  const guard = createMigrationGuard({ db, dir, keep: 2, log: () => {} });
  const wrapped = guard.wrap("wb-addon-tasks", db);

  guard.run("wb-addon-tasks", "schema8", () => wrapped.exec("ALTER TABLE t DROP COLUMN b"));
  const first = guard.backups("wb-addon-tasks");
  assert(first.length === 1, "第一次删列要产生一份快照，实际 " + first.length);
  const name = first[0].split("/").pop();
  assert(/^workbench\.db\.bak-\d{8}-\d{6}-pre-tasks-schema8\.db$/.test(name), "快照文件名要带域与阶段：" + name);

  // 快照是「动手之前」的状态：打开它还能看到被删的列。
  const snap = new DatabaseSync(first[0]);
  const cols = snap.prepare("PRAGMA table_info(t)").all().map((row) => row.name);
  assert(cols.indexOf("b") >= 0, "快照必须是删列之前的状态");
  snap.close();

  // 再删三列：4 份快照按 keep=2 收敛到 2 份。
  guard.run("wb-addon-tasks", "schema8", () => wrapped.exec("ALTER TABLE t DROP COLUMN c"));
  guard.run("wb-addon-tasks", "schema8", () => wrapped.exec("ALTER TABLE t DROP COLUMN d"));
  guard.run("wb-addon-tasks", "schema8", () => wrapped.exec("ALTER TABLE t DROP COLUMN e"));
  const kept = guard.backups("wb-addon-tasks");
  assert(kept.length === 2, "保留最近 2 份快照，实际 " + kept.length);
  assert(guard.status("wb-addon-tasks").backup, "最近一次结果要带快照路径");

  for (const name of manual) assert(existsSync(join(dir, name)), "手工备份不能被清理逻辑删掉：" + name);
  db.close();
  console.log("✓ 2  删列前自动快照，文件名带域/阶段，保留 2 份且不误删手工备份");
}

// ── 2b. 事务内 VACUUM INTO（保险箱 migrateV8 的写法）改写成 serialize 快照 ──
{
  const db = open("vacuum.db");
  db.exec("CREATE TABLE t (a TEXT)");
  db.exec("INSERT INTO t VALUES ('v')");
  const guard = createMigrationGuard({ db, dir, log: () => {} });
  const wrapped = guard.wrap("wb-addon-vault", db);
  const target = join(dir, "vacuum-out.db");
  guard.run("wb-addon-vault", "schema8", () => wrapped.exec("VACUUM INTO '" + target.replace(/'/g, "''") + "'"));
  assert(existsSync(target), "事务内 VACUUM INTO 要真的写出文件");
  const copy = new DatabaseSync(target);
  assert(copy.prepare("SELECT count(*) AS c FROM t").get().c === 1, "快照内容要是事务内的当前数据");
  copy.close();
  db.close();
  console.log("✓ 2b 事务内 VACUUM INTO → serialize 等价快照（保险箱老库可用）");
}

// ── 3. 一个域失败不影响另一个域 ──
{
  const db = open("multi.db");
  db.exec("CREATE TABLE t (id TEXT PRIMARY KEY)");
  const guard = createMigrationGuard({ db, dir, log: () => {} });
  let failed = false;
  try {
    guard.run("wb-addon-bad", "setup", () => {
      db.exec("INSERT INTO t VALUES ('bad-half')");
      throw new Error("模拟结构迁移失败");
    });
  } catch {
    failed = true;
  }
  guard.run("wb-addon-good", "setup", () => db.exec("INSERT INTO t VALUES ('good')"));
  assert(failed, "坏域必须抛错");
  assert(guard.status("wb-addon-bad").ok === false, "坏域状态是失败");
  assert(guard.status("wb-addon-good").ok === true, "好域状态是成功");
  const rows = db.prepare("SELECT id FROM t ORDER BY id").all().map((row) => row.id);
  assert(rows.indexOf("good") >= 0, "好域的数据要保留");
  assert(rows.indexOf("bad-half") < 0, "坏域的写入要回滚");
  db.close();
  console.log("✓ 3  单域失败回滚，另一个域照常提交");
}

// ── 4. 宿主接线：真实 registerDomain 走守卫（失败回滚、状态可读、重试可用、破坏性留快照） ──
{
  const home = mkdtempSync(join(tmpdir(), "wb-migration-host-"));
  process.env.WB_HOME = home;
  const shell = await import(pathToFileURL(join(ROOT, "packages/shell/lib/index.js")).href);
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
  assert(host, "宿主 workbench 服务应已提供");

  let attempts = 0;
  // 第一次注入失败，第二次重试成功：第一次建的表与行都必须回滚干净。
  host.registerDomain({
    id: "wb-addon-migbad",
    title: "迁移失败自测",
    version: "0.0.0",
    tables: ["bad_t"],
    setup(api) {
      api.db.exec("CREATE TABLE IF NOT EXISTS bad_t(id TEXT PRIMARY KEY)");
      api.db.exec("INSERT OR IGNORE INTO bad_t VALUES ('half')");
      if (attempts++ === 0) throw new Error("模拟结构迁移失败");
    },
  });
  host.registerDomain({
    id: "wb-addon-miggood",
    title: "正常域自测",
    version: "0.0.0",
    tables: ["good_t"],
    setup(api) {
      api.db.exec("CREATE TABLE IF NOT EXISTS good_t(id TEXT)");
      api.db.exec("INSERT INTO good_t VALUES ('ok')");
    },
  });
  host.registerDomain({
    id: "wb-addon-migdrop",
    title: "破坏性迁移自测",
    version: "0.0.0",
    tables: ["drop_t"],
    setup(api) {
      api.db.exec("CREATE TABLE drop_t(a TEXT, b TEXT)");
      api.db.exec("ALTER TABLE drop_t DROP COLUMN b");
    },
  });

  const bad = host.listDomains().find((d) => d.id === "wb-addon-migbad");
  assert(bad && /模拟结构迁移失败/.test(String(bad.error)), "失败域要记录可读原因，实际：" + (bad && bad.error));
  assert(!bad.enabled, "失败域 enabled 必须是 false");
  assert(bad.migration && bad.migration.ok === false && bad.migration.phase === "setup", "publicInfo 要带最近一次迁移结果");
  assert(/模拟结构迁移失败/.test(String(bad.migration.error)), "迁移结果里要有原因");

  const good = host.listDomains().find((d) => d.id === "wb-addon-miggood");
  assert(good && !good.error && good.enabled, "另一个域不能被失败域连带关掉：" + (good && good.error));
  const goodRows = host.db.prepare("SELECT count(*) AS c FROM good_t").get().c;
  assert(goodRows === 1, "正常域的数据要落盘");

  const badTable = host.db.prepare("SELECT 1 AS x FROM sqlite_master WHERE type='table' AND name='bad_t'").get();
  assert(!badTable, "失败域建的表必须随事务回滚");

  // 元信息：失败结果写进宿主 meta，重启后插件页还能读到。
  const metaRow = host.db.prepare("SELECT v FROM meta WHERE domain='wb-shell' AND key='migration:wb-addon-migbad'").get();
  assert(metaRow && /模拟结构迁移失败/.test(String(metaRow.v)), "失败结果要写进宿主 meta");

  // 破坏性迁移自动留快照，文件名带域与阶段。
  const snapshots = readdirSync(home).filter((name) => /^workbench\.db\.bak-\d{8}-\d{6}-pre-migdrop-setup\.db$/.test(name));
  assert(snapshots.length === 1, "真实链路里删列前也要有带域/阶段的快照，实际 " + JSON.stringify(readdirSync(home)));
  const snapshot = new DatabaseSync(join(home, snapshots[0]));
  const cols = snapshot.prepare("PRAGMA table_info(drop_t)").all().map((row) => row.name);
  assert(cols.indexOf("b") >= 0, "快照必须是删列之前的结构");
  snapshot.close();

  // 重试：宿主用注册时的 setupApi 重跑，成功后错误态与迁移状态一起翻绿。
  const retried = await host.call("host.addons.retryMigration", { id: "wb-addon-migbad" });
  const retryBody = retried && retried.result !== undefined ? retried.result : retried;
  assert(retryBody && retryBody.ok === true, "重试应成功，实际：" + JSON.stringify(retryBody));
  const after = host.listDomains().find((d) => d.id === "wb-addon-migbad");
  assert(!after.error && after.enabled, "重试成功后该域要恢复可用");
  assert(after.migration && after.migration.ok === true, "重试成功后迁移状态要是成功");
  assert(host.db.prepare("SELECT count(*) AS c FROM bad_t").get().c === 1, "重试成功后数据要真正写进去");

  for (const fn of cleanups) {
    try { fn(); } catch { /* 清理失败不影响断言 */ }
  }
  rmSync(home, { recursive: true, force: true });
  delete process.env.WB_HOME;
  console.log("✓ 4  宿主接线：失败回滚 + 原因进 publicInfo/meta + 其它域不受影响 + 破坏性快照 + 重试恢复");
}

// ── 5. 插件页渲染：迁移失败的行要显示原因，并给出「重试 / 导出本域库」 ──
{
  const { createRequire } = await import("node:module");
  const req = createRequire(import.meta.url);
  const jsxRuntime = req("react/jsx-runtime");
  const addonsPage = req("../../../packages/shell/client/addons-page.cjs");

  // 假 React：addons-page 只用 useState/useEffect，按调用顺序存状态即可复现真实渲染。
  let state = [];
  let cursor = 0;
  let effects = [];
  const React = {
    useState(init) {
      const i = cursor++;
      if (!(i in state)) state[i] = init;
      return [state[i], (next) => { state[i] = typeof next === "function" ? next(state[i]) : next; }];
    },
    useEffect(fn) { effects.push(fn); },
  };
  const row = {
    id: "wb-addon-tasks",
    title: "任务",
    version: "5.5.3",
    installed: "5.5.3",
    update: null,
    managed: false,
    error: "模拟结构迁移失败",
    migration: { phase: "setup", ok: false, error: "模拟结构迁移失败", at: 1, backup: null },
  };
  const api = { call: async () => ({ ok: true, result: { supported: true, manager: false, profile: "dev", addons: [row], note: "" } }) };
  const page = () => {
    cursor = 0;
    return addonsPage({ jsx: jsxRuntime, React, api, t: (key) => key, lang: "zh", head: () => null });
  };
  // 函数组件要展开成宿主元素才找得到 data-*；AddonsBody 只在展开时调一次 hooks。
  const walk = (node, out = []) => {
    if (!node || typeof node !== "object") return out;
    if (Array.isArray(node)) { node.forEach((child) => walk(child, out)); return out; }
    if (typeof node.type === "function") { walk(node.type({ ...node.props, key: node.key }), out); return out; }
    out.push(node);
    walk(node.props?.children, out);
    return out;
  };
  const text = (node) => (node == null ? "" : Array.isArray(node) ? node.map(text).join("") : typeof node === "object" ? text(node.props?.children) : String(node));

  // 先展开一次：AddonsBody 是函数组件，只有被调用才会注册 useEffect（加载列表）。
  const first = walk(page());
  for (const fn of effects) fn();
  effects = [];
  for (let i = 0; i < 12; i++) await Promise.resolve();
  const nodes = walk(page());
  const statusNode = nodes.find((node) => node.props?.["data-addon-status"] === row.id);
  assert(statusNode, "插件页要渲染该行的状态列");
  assert(/migration_failed/.test(text(statusNode)), "失败行要显示「迁移失败」，实际：" + text(statusNode));
  assert(/模拟结构迁移失败/.test(statusNode.props?.title || ""), "原因同时放在 title 里便于悬停查看");
  const labels = nodes.filter((node) => node.type === "button").map(text);
  assert(labels.indexOf("plugins_retry") >= 0, "失败行要给「重试」按钮");
  assert(labels.indexOf("migration_export") >= 0, "失败行要给「导出本域库」按钮");
  assert(first, "首次渲染不能为空");
  console.log("✓ 5  插件页：失败行显示「迁移失败：原因」+ 重试 + 导出本域库");
}

// 识别器给日志用：三种破坏性语句都要能认出来。
assert(destructiveKind("ALTER TABLE t DROP COLUMN x") === "drop-column", "识别 DROP COLUMN");
assert(destructiveKind("ALTER TABLE t RENAME TO old_t") === "rename-table", "识别 RENAME TO");
assert(destructiveKind("DROP TABLE IF EXISTS task_dep") === "drop-table", "识别 DROP TABLE");

rmSync(dir, { recursive: true, force: true });
console.log("\n全部通过：test-migration-guard");
