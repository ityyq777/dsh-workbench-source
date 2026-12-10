/** 隔离的 SQLite 回归：只测 meta 记忆层（domain 分区、迁移、句柄隔离、宿主 action），不碰真实库与 profile。 */
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import {
  CONFIG_POINTER_KEY,
  HOST_META_DOMAIN,
  META_TABLE,
  createMetaHandle,
  inferMetaDomain,
  metaDelete,
  metaDomains,
  metaGet,
  metaList,
  metaSet,
  metaSetMany,
  migrateMetaDomains,
  migrateMetaLayout,
  resolveMetaKey,
} from "../../../packages/core/lib/index.js";
import { openDb, SCHEMA_SQL } from "../../../packages/core/lib/index.js";
import { createHostMetaActions } from "../../../packages/shell/lib/actions/host/host-meta.js";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));

function columns(db, table) {
  return db.prepare("PRAGMA table_info(" + table + ")").all().map((row) => row.name);
}

function oldDb() {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
  const insert = db.prepare("INSERT INTO meta (k, v) VALUES (?, ?)");
  insert.run("configScheme.wb-addon-tasks.active", "scheme-1");
  // 同域的历史两种写法（短名 + 完整包名）同时存在：完整包名那份是后写的，必须胜出。
  insert.run("configScheme.mail.active", "stale");
  insert.run("configScheme.wb-addon-mail.active", "scheme-2");
  insert.run("wb.localBackupSchemes", '{"items":[]}');
  insert.run("audit.recordReads", "1");
  insert.run("audit.retentionDays", "90");
  insert.run("origin-access.mail.send", "allow");
  insert.run("task_schema_version", "6");
  insert.run("tags_from_types_v1", "done");
  insert.run("task_timeline_migration:sync-candidate:x", "{}");
  insert.run("没人认识的旧键", "保留我");
  return db;
}

// ── 1. 旧库迁移：按 plugin 名补 domain，一条不丢 ──
{
  const db = oldDb();
  const logs = [];
  const result = migrateMetaDomains(db, (message) => logs.push(message));
  assert.equal(result.migrated, true, "旧结构应被重建");
  assert.equal(result.rows, 10, "迁移条数应等于旧库行数减掉撞车的指针（实际 " + result.rows + "）");
  assert.equal(columns(db, META_TABLE).join(","), "domain,key,v", "meta 应是 (domain, key, v) 三列");
  const pk = db.prepare("PRAGMA table_info(meta)").all().filter((row) => row.pk > 0).map((row) => row.name);
  assert.equal(pk.join(","), "domain,key", "联合主键应是 (domain, key)（实际 " + pk.join(",") + "）");

  assert.equal(
    metaGet(db, "wb-addon-tasks", CONFIG_POINTER_KEY),
    "scheme-1",
    "配置指针归任务插件自己的域，key 归一成 configScheme.active",
  );
  assert.equal(metaGet(db, "wb-addon-mail", CONFIG_POINTER_KEY), "scheme-2", "完整包名写法优先于短名写法");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "configScheme.wb-addon-tasks.active"), null, "旧指针不能留在 wb-shell");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "configScheme.mail.active"), null, "短名旧指针同样被搬走");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "wb.localBackupSchemes"), '{"items":[]}', "备份方案 store 归宿主");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "audit.recordReads"), "1");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "audit.retentionDays"), "90");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "origin-access.mail.send"), "allow");
  assert.equal(metaGet(db, "wb-addon-tasks", "task_schema_version"), "6", "任务插件标记归 wb-addon-tasks");
  assert.equal(metaGet(db, "wb-addon-tasks", "tags_from_types_v1"), "done");
  assert.equal(metaGet(db, "wb-addon-tasks", "task_timeline_migration:sync-candidate:x"), "{}");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "没人认识的旧键"), "保留我", "未识别的键落 wb-shell，不能丢");
  assert(logs.some((line) => line.includes("没有登记归属") && line.includes("没人认识的旧键")), "未识别的键要留日志：" + logs.join(" | "));

  // 迁移后再跑一次必须无副作用（可重入哨兵就是表结构本身）。
  const again = migrateMetaDomains(db, () => {});
  assert.equal(again.migrated, false, "第二次迁移应直接跳过");
  // 11 条旧键里两条 mail 指针撞成一条，所以新表是 10 行。
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM meta").get().n, 10, "重复迁移不能丢行");
  assert.equal(metaGet(db, "wb-addon-tasks", CONFIG_POINTER_KEY), "scheme-1");
}

// ── 1b. 已经是新结构、但指针还留在 wb-shell 的库（0.21.0 早期版本）：归位到插件域 ──
{
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  const insert = db.prepare("INSERT INTO meta (domain, key, v) VALUES (?,?,?)");
  insert.run("wb-shell", "configScheme.wb-addon-mail.active", "cs-mail-new");
  insert.run("wb-shell", "configScheme.mail.active", "cs-mail-stale");
  insert.run("wb-shell", "configScheme.sites.active", "cs-sites");
  insert.run("wb-shell", "config.wb-addon-danmaku.intervalMs", "800");
  insert.run("wb-shell", "audit.recordReads", "1");
  insert.run("wb-addon-tasks", "task_schema_version", "6");
  const first = migrateMetaLayout(db, () => {});
  // 两条 mail 指针撞到同一个目标，所以是 3 个落点、4 行旧记录被清掉。
  assert.equal(first.moved, 3, "三个落点应被搬走（实际 " + first.moved + "）");
  assert.equal(metaGet(db, "wb-addon-mail", CONFIG_POINTER_KEY), "cs-mail-new", "完整包名那份胜出");
  assert.equal(metaGet(db, "wb-addon-sites", CONFIG_POINTER_KEY), "cs-sites", "短名写法补成完整包名");
  assert.equal(metaGet(db, "wb-addon-danmaku", "config.wb-addon-danmaku.intervalMs"), "800", "config.<插件 id>.<项> 也归位");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "configScheme.wb-addon-mail.active"), null, "旧位置不能留两份");
  assert.equal(metaGet(db, HOST_META_DOMAIN, "audit.recordReads"), "1", "宿主自己的键不动");
  assert.equal(metaGet(db, "wb-addon-tasks", "task_schema_version"), "6", "已经在正确域的键不动");
  // 幂等：再跑一次什么都不动，尤其不能把 configScheme.active 搬回 wb-shell。
  const second = migrateMetaLayout(db, () => {});
  assert.equal(second.moved, 0, "第二次归位应无事可做（实际 " + second.moved + "）");
  assert.equal(metaGet(db, "wb-addon-mail", CONFIG_POINTER_KEY), "cs-mail-new", "归一后的指针不能被搬回去");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM meta").get().n, 5, "重复归位不能增删行");
  // openDb 在新结构库上也要顺手归位（真实库正是这个形态）。
  const db2 = new DatabaseSync(":memory:");
  db2.exec(SCHEMA_SQL);
  db2.prepare("INSERT INTO meta (domain, key, v) VALUES (?,?,?)").run("wb-shell", "configScheme.wb-addon-mail.active", "cs-x");
  const logs2 = [];
  migrateMetaDomains(db2, (message) => logs2.push(message));
  assert.equal(metaGet(db2, "wb-addon-mail", CONFIG_POINTER_KEY), "cs-x", "新结构库打开时也要归位");
  assert(logs2.some((line) => line.includes("归位")), "归位要留日志：" + logs2.join(" | "));
}

// ── 2. 全新库：openDb 直接建新结构，迁移是空操作 ──
{
  const db = openDb(":memory:", "0", () => {});
  assert.equal(columns(db, META_TABLE).join(","), "domain,key,v", "新库 meta 应是三列");
  assert.equal(db.prepare("SELECT COUNT(*) AS n FROM meta").get().n, 0, "新库 meta 应为空");
}

// ── 3. 读写与句柄隔离：每个插件只能碰自己那一份 ──
{
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  metaSet(db, "wb-addon-tasks", "b", "2");
  metaSet(db, "wb-addon-tasks", "a", "1");
  metaSet(db, "wb-addon-sites", "a", "别人的");
  assert.equal(metaGet(db, "wb-addon-tasks", "a"), "1", "同名 key 在不同域互不覆盖");
  assert.equal(metaGet(db, "wb-addon-tasks", "a"), "1");
  assert.deepEqual(metaList(db, "wb-addon-tasks").map((row) => row.key), ["a", "b"], "按 key 升序");
  assert.deepEqual(metaList(db, "wb-addon-tasks", "b").map((row) => row.key), ["b"], "前缀过滤");

  // 同一张表两个句柄：domain 在构造时固化，跨域读不到。
  const tasks = createMetaHandle(db, "wb-addon-tasks");
  const sites = createMetaHandle(db, "wb-addon-sites");
  assert.equal(tasks.domain, "wb-addon-tasks");
  assert.equal(tasks.get("a"), "1");
  assert.equal(sites.get("a"), "别人的");
  assert.equal(sites.get("b"), null, "别人域里没有的键读到 null");
  sites.set("c", "sites 专属");
  assert.equal(tasks.get("c"), null, "句柄写不进别人的域");

  tasks.setMany([
    { key: "m1", value: "x" },
    { key: "m2", value: "y" },
    { key: "m1", value: null },
  ]);
  assert.equal(tasks.get("m1"), null, "value=null 即删除");
  assert.equal(tasks.get("m2"), "y");

  assert.equal(metaDelete(db, "wb-addon-sites", "a"), true, "删到要返回 true");
  assert.equal(metaDelete(db, "wb-addon-sites", "a"), false, "重复删返回 false");
  assert.deepEqual(
    metaDomains(db).map((row) => row.domain).sort(),
    ["wb-addon-sites", "wb-addon-tasks"],
    "域列表要能列出来",
  );
}

// ── 4. 校验与批量事务 ──
{
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  // 错误码是契约（界面按 code 提示），文案可以改。
  const throwsCode = (fn, code) => {
    try {
      fn();
    } catch (error) {
      assert.equal(error.code, code, "应抛 " + code + "，实际 " + error.code + "：" + error.message);
      return;
    }
    assert.fail("应当抛 " + code);
  };
  throwsCode(() => createMetaHandle(db, ""), "META_DOMAIN_REQUIRED");
  throwsCode(() => metaSet(db, "wb-addon-tasks", "", "1"), "META_KEY_REQUIRED");
  throwsCode(() => metaSet(db, "wb-addon-tasks", "k".repeat(500), "1"), "META_KEY_INVALID");
  throwsCode(() => metaSet(db, "wb-addon-tasks", "ok", "x".repeat(300_000)), "META_VALUE_TOO_LONG");
  metaSet(db, "wb-addon-tasks", "keep", "1");
  throwsCode(
    () => metaSetMany(db, "wb-addon-tasks", [{ key: "n1", value: "1" }, { key: "", value: "2" }]),
    "META_KEY_REQUIRED",
  );
  assert.equal(metaGet(db, "wb-addon-tasks", "n1"), null, "失败的批次不能留下半截写入");
  assert.equal(metaGet(db, "wb-addon-tasks", "keep"), "1", "失败批次也不能动到已有行");
}

// ── 5. 语义推断表（迁移映射的唯一来源） ──
{
  // 配置方案指针属于插件自己：domain 就是该插件，不再堆到 wb-shell。
  assert.deepEqual(inferMetaDomain("configScheme.wb-addon-mail.active"), { domain: "wb-addon-mail", known: true });
  assert.deepEqual(inferMetaDomain("configScheme.mail.active"), { domain: "wb-addon-mail", known: true }, "短名要补成完整包名");
  assert.deepEqual(resolveMetaKey("configScheme.mail.active"), {
    domain: "wb-addon-mail",
    key: CONFIG_POINTER_KEY,
    known: true,
    priority: 1,
  }, "短名写法优先级低");
  assert.deepEqual(inferMetaDomain("wb.localBackupSchemes"), { domain: HOST_META_DOMAIN, known: true });
  assert.deepEqual(inferMetaDomain("audit.recordReads"), { domain: HOST_META_DOMAIN, known: true });
  assert.deepEqual(inferMetaDomain("origin-access.tasks.create"), { domain: HOST_META_DOMAIN, known: true });
  for (const key of ["task_schema_version", "task_migration_report", "tags_from_types_v1", "legacy_task_types"]) {
    assert.deepEqual(inferMetaDomain(key), { domain: "wb-addon-tasks", known: true }, key + " 应归任务插件");
  }
  assert.deepEqual(inferMetaDomain("task_timeline_migration:hash"), { domain: "wb-addon-tasks", known: true });
  assert.deepEqual(
    inferMetaDomain("config.wb-addon-danmaku.intervalMs"),
    { domain: "wb-addon-danmaku", known: true },
    "配置中心之前的 config.<插件 id>.<项> 要按键里的插件 id 归属",
  );
  assert.deepEqual(inferMetaDomain("done_priority_cleared"), { domain: HOST_META_DOMAIN, known: false }, "查不出归属的旧键落宿主并标记 known:false");
}

// ── 6. 宿主 action：agent 能读、不能写 ──
{
  const db = new DatabaseSync(":memory:");
  db.exec(SCHEMA_SQL);
  const actions = createHostMetaActions(db);
  assert.deepEqual([...actions.keys()].sort(), ["wb.metaDataDomains", "wb.metaDataGet", "wb.metaDataSet"]);

  const get = actions.get("wb.metaDataGet");
  const set = actions.get("wb.metaDataSet");
  assert.ok(get.origins.includes("ui") && get.origins.includes("agent"), "读 action 要给 agent");
  assert.deepEqual(set.origins, ["ui"], "写 action 只能界面调用（agent 看不到也调不到）");
  assert.equal(set.input.properties.domain.type, "string");
  assert.ok(!Object.hasOwn(set.input.properties, "confirm"), "写接口不需要额外的确认字段");
  assert.ok(get.input.required.includes("domain"), "读也必须显式给 domain");

  set.execute({ domain: "wb-addon-tasks", key: "task_schema_version", value: "6" });
  set.execute({
    domain: "wb-addon-tasks",
    entries: [
      { key: "a", value: "1" },
      { key: "b", value: "2" },
      { key: "stale", value: null },
    ],
  });
  assert.equal(get.execute({ domain: "wb-addon-tasks", key: "task_schema_version" }).value, "6");
  const many = get.execute({ domain: "wb-addon-tasks", keys: ["a", "b", "nope"] });
  assert.deepEqual(many.entries.map((row) => row.v), ["1", "2", null], "缺失键要显式 null");
  assert.deepEqual(get.execute({ domain: "wb-addon-tasks", prefix: "task_" }).entries.map((row) => row.key), ["task_schema_version"]);
  assert.equal(get.execute({ domain: "wb-addon-tasks" }).entries.length, 3, "不给 key 列全量");
  assert.throws(() => get.execute({}), /domain/, "缺 domain 直接拒绝");
  assert.throws(() => set.execute({ domain: "wb-addon-tasks", key: "x", value: 1 }), /字符串或 null/, "value 只接受字符串");
  assert.throws(
    () => set.execute({ domain: "wb-addon-tasks", key: "x", entries: [{ key: "y", value: "1" }] }),
    /不能同时/,
    "单条与批量不能混用",
  );
  const domains = actions.get("wb.metaDataDomains").execute({});
  assert.equal(domains.hostDomain, HOST_META_DOMAIN);
  assert.ok(domains.domains.some((row) => row.domain === "wb-addon-tasks" && row.count === 3), "域计数要准：" + JSON.stringify(domains.domains));
}

// ── 7. 下线直连：除 core/meta.ts 与 host-meta.ts 的注释外，没有 raw meta SQL ──
{
  const files = [];
  const walk = (dir) => {
    for (const name of readdirSync(dir)) {
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/\.(js|ts)$/.test(name) && name !== "client.js") files.push(full);
    }
  };
  for (const dir of ["packages/core/src", "packages/shell/src", "packages/sdk/src"]) walk(join(ROOT, dir));
  for (const name of readdirSync(join(ROOT, "packages/addons"))) {
    const lib = join(ROOT, "packages/addons", name, "lib");
    try {
      if (statSync(lib).isDirectory()) walk(lib);
    } catch {
      /* 有的包没有服务端代码 */
    }
  }
  const pattern = /\b(FROM|INTO|UPDATE|JOIN)\s+meta\b/i;
  // 注释里写「以前是 INSERT INTO meta(k,v)」不算直连，先剥掉注释再匹配。
  const code = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\/\/.*$/gm, "");
  const offenders = files.filter((file) => pattern.test(code(readFileSync(file, "utf8"))));
  assert.deepEqual(
    offenders.map((file) => relative(ROOT, file)),
    ["packages/core/src/meta.ts"],
    "meta 表的 SQL 只能留在 core/meta.ts，其他文件必须走句柄或 action",
  );
}

console.log(
  "META DOMAINS PASS: 旧库迁移与幂等、新库结构、域隔离与句柄、校验与批量事务、语义映射、宿主 action 权限、直连清零",
);
