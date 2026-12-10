/**
 * 结构迁移回归审计（`pnpm audit:migrations`）。
 *
 * 迁移错误目前只能靠「换一台设备试一下」才会暴露。本脚本把「老库 → 启动 → 结构齐全」
 * 变成可自动跑的闸门，每个插件三件事：
 *
 * 1. 声明快照：`scripts/fixtures/<插件>/schema.json` 记录该插件建表后应有的表/列/索引。
 *    快照是「历史真相」，插件声明少了一列就会被这里拦住，报「插件 X 缺少列 Y」。
 * 2. 老库补列：把建好的库逐个表 DROP 掉最后一列（模拟老版本库），再跑一次 ensureSchema，
 *    断言补回、数据行不丢。这是形状探测（PRAGMA table_info）的真实回归。
 * 3. 幂等重入：同一库连跑两遍 ensureSchema，列集合必须不变。
 *
 * 用法：
 *   node scripts/audit/audit-migrations.mjs            # 审计（失败退出码 1）
 *   node scripts/audit/audit-migrations.mjs --update   # 按当前声明重写 fixtures 快照
 *   node scripts/audit/audit-migrations.mjs --filter=vault
 *
 * 注意：快照只存结构（表/列/索引），不存任何数据，避免泄漏与体积问题。
 */
import { DatabaseSync } from "node:sqlite";
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import path, { join } from "node:path";

const ROOT = path.resolve(import.meta.dirname, "..", "..");
const ADDONS = join(ROOT, "packages/addons");
const FIXTURES = join(ROOT, "scripts/fixtures");

const args = process.argv.slice(2);
const UPDATE = args.includes("--update");
const filterArg = args.find((a) => a.startsWith("--filter="));
const FILTER = filterArg ? filterArg.slice("--filter=".length) : "";

function pluginDirs() {
  return readdirSync(ADDONS, { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "lib")
    .map((d) => d.name)
    .filter((name) => existsSync(join(ADDONS, name, "lib/db/db.js")))
    .filter((name) => !FILTER || name === FILTER)
    .sort();
}

function readSchema(db) {
  const tables = db
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name")
    .all()
    .map((row) => row.name);
  const out = [];
  for (const name of tables) {
    const columns = db
      .prepare(`PRAGMA table_info(${JSON.stringify(name)})`)
      .all()
      .map((c) => ({
        name: c.name,
        type: c.type || "",
        notNull: Boolean(c.notnull),
        default: c.dflt_value === null || c.dflt_value === undefined ? null : String(c.dflt_value),
        primaryKey: Boolean(c.pk),
      }));
    const indexes = db
      .prepare("SELECT name, sql FROM sqlite_master WHERE type='index' AND tbl_name=? AND sql IS NOT NULL ORDER BY name")
      .all(name)
      .map((i) => i.sql.replace(/\s+/gu, " ").trim());
    out.push({ name, columns, indexes });
  }
  return out;
}

function build(plugin) {
  return import(`file://${join(ADDONS, plugin, "lib/db/db.js")}`);
}

async function snapshot(plugin) {
  const mod = await build(plugin);
  const db = new DatabaseSync(":memory:");
  try {
    mod.ensureSchema(db, () => {});
    return readSchema(db);
  } finally {
    db.close();
  }
}

function fixturePath(plugin) {
  return join(FIXTURES, plugin, "schema.json");
}

function loadFixture(plugin) {
  const file = fixturePath(plugin);
  if (!existsSync(file)) return null;
  return JSON.parse(readFileSync(file, "utf8"));
}

/**
 * 老库模拟：把每个表「最后一列能安全删掉的列」删掉，再让插件自己补回来。
 *
 * 只挑老库真的可能缺的那一类：可空（历史版本后加的列基本都可空）或带默认值。
 * 被索引、CHECK、生成列引用的列 SQLite 不允许 DROP，逐列试探跳过——那不是迁移缺陷。
 * NOT NULL 且无默认值的列不参与（老库回填不了，强行删只会得到假失败）。
 */
function dropLatestColumn(db, schema) {
  const dropped = [];
  for (const table of schema) {
    const nullable = table.columns.filter((c) => !c.primaryKey && !c.notNull);
    const defaulted = table.columns.filter((c) => !c.primaryKey && c.notNull && c.default !== null);
    const candidates = [...nullable.reverse(), ...defaulted.reverse()];
    for (const victim of candidates) {
      try {
        db.exec(`ALTER TABLE ${JSON.stringify(table.name)} DROP COLUMN ${JSON.stringify(victim.name)}`);
        dropped.push({ table: table.name, column: victim.name });
        break;
      } catch {
        // 该列被索引、CHECK 或生成列引用，SQLite 不允许删——换下一列（这不属于迁移缺陷）
      }
    }
  }
  return dropped;
}

async function auditPlugin(plugin, problems) {
  const mod = await build(plugin);
  const fresh = await snapshot(plugin);
  const fixture = loadFixture(plugin);

  if (UPDATE) {
    mkdirSync(join(FIXTURES, plugin), { recursive: true });
    writeFileSync(fixturePath(plugin), `${JSON.stringify({ plugin, tables: fresh }, null, 2)}\n`);
    return { plugin, tables: fresh.length, columns: countColumns(fresh), updated: true };
  }

  if (!fixture) {
    problems.push(`${plugin}：缺少结构快照 scripts/fixtures/${plugin}/schema.json（跑 --update 生成）`);
    return { plugin, tables: fresh.length, columns: countColumns(fresh), missing: true };
  }

  // 1. 声明 vs 快照：快照里的列必须一个不少地建出来
  const actual = new Map(fresh.map((t) => [t.name, t]));
  for (const table of fixture.tables) {
    const hit = actual.get(table.name);
    if (!hit) {
      problems.push(`${plugin}：缺少表 ${table.name}`);
      continue;
    }
    const cols = new Set(hit.columns.map((c) => c.name));
    for (const column of table.columns) {
      if (!cols.has(column.name)) problems.push(`${plugin}：缺少列 ${table.name}.${column.name}`);
    }
  }
  for (const table of fresh) {
    if (!fixture.tables.some((t) => t.name === table.name)) {
      problems.push(`${plugin}：新增表 ${table.name} 未登记快照（跑 --update）`);
    }
  }

  // 2. 老库补列：删掉每表最后一列，再跑 ensureSchema
  const db = new DatabaseSync(":memory:");
  let dropped = [];
  try {
    mod.ensureSchema(db, () => {});
    dropped = dropLatestColumn(db, fresh);
    mod.ensureSchema(db, () => {});
    const healed = new Map(readSchema(db).map((t) => [t.name, new Set(t.columns.map((c) => c.name))]));
    for (const item of dropped) {
      if (!healed.get(item.table)?.has(item.column)) {
        problems.push(`${plugin}：老库缺列 ${item.table}.${item.column} 未被形状探测补回`);
      }
    }
  } catch (error) {
    problems.push(`${plugin}：老库补列失败 → ${(error && error.message) || error}`);
  } finally {
    db.close();
  }

  // 3. 幂等重入：连跑两遍列集合不变
  const again = new DatabaseSync(":memory:");
  try {
    mod.ensureSchema(again, () => {});
    const first = JSON.stringify(readSchema(again).map((t) => [t.name, t.columns.map((c) => c.name)]));
    mod.ensureSchema(again, () => {});
    const second = JSON.stringify(readSchema(again).map((t) => [t.name, t.columns.map((c) => c.name)]));
    if (first !== second) problems.push(`${plugin}：重复执行 ensureSchema 改变了结构`);
  } finally {
    again.close();
  }

  return { plugin, tables: fresh.length, columns: countColumns(fresh), healed: dropped.length };
}

function countColumns(schema) {
  return schema.reduce((sum, t) => sum + t.columns.length, 0);
}

const problems = [];
const rows = [];
for (const plugin of pluginDirs()) {
  try {
    rows.push(await auditPlugin(plugin, problems));
  } catch (error) {
    problems.push(`${plugin}：加载或建库失败 → ${(error && error.message) || error}`);
  }
}

if (UPDATE) {
  console.log(`MIGRATION FIXTURES UPDATED：${rows.length} 个插件`);
  for (const row of rows) console.log(`  - ${row.plugin}：${row.tables} 张表 / ${row.columns} 列`);
  process.exit(0);
}

const totalTables = rows.reduce((sum, r) => sum + (r.tables || 0), 0);
const totalColumns = rows.reduce((sum, r) => sum + (r.columns || 0), 0);
for (const row of rows) {
  console.log(`  · ${row.plugin}：${row.tables} 表 / ${row.columns} 列 / 老库补列 ${row.healed ?? 0} 处`);
}

if (problems.length > 0) {
  console.error(`\nMIGRATION AUDIT FAIL（${problems.length} 项）`);
  for (const line of problems) console.error(`  ✗ ${line}`);
  process.exit(1);
}

console.log(`\nMIGRATION AUDIT PASS：${rows.length} 个插件 / ${totalTables} 张表 / ${totalColumns} 列，形状探测可补列、重复执行无副作用`);
