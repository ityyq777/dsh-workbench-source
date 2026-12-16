/**
 * 结构审计：把有数据层的插件声明的列集合与真实库的 PRAGMA 形状逐列 diff。
 *
 * 做法：每个插件开一个内存 SQLite，只跑该插件的 ensureSchema，再把
 * SCHEMA_TABLES 里声明的列名与 PRAGMA table_info 的实际列名对比。
 * 能发现「声明了但没建 / 建了但没声明」的漂移，也是共享 schema 模块的回归网。
 *
 * 覆盖边界：这里只验证“全新库当前形状”；旧库补列由各插件自带的老库
 * fixture 测试覆盖（如 test:task-sort-removal、test:migrate-vault、
 * test:tags、test:sites 的老结构分支），不在本脚本里重造历史形状。
 */
import { DatabaseSync } from "node:sqlite";
import { listAddons } from "../shared/addons.mjs";

/**
 * 表导出名不能靠猜：多数插件导出 `SCHEMA_TABLES`，vault 导出 `VAULT_SCHEMA_TABLES`。
 * 差异只保留这一条显式配置，其余交给名字推导；将来真出现别的导出名，
 * 加载后会报「没有导出 SCHEMA_TABLES」，改这里一行即可，不会静默跳过。
 */
const TABLE_EXPORT = { vault: "VAULT_SCHEMA_TABLES" };

/** 有 `lib/db/db.js` 的插件（当前 12 个；纯前端域 devtools 没有 db，自然不在内）。 */
const PLUGINS = listAddons({ withDb: true }).map((addon) => ({
  id: addon.name,
  tableExport: TABLE_EXPORT[addon.name] || "SCHEMA_TABLES",
}));

function quoteIdent(name) {
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(String(name))) throw new Error("非法表名：" + String(name));
  return '"' + String(name) + '"';
}

function columnsOf(db, table) {
  return db.prepare("PRAGMA table_info(" + quoteIdent(table) + ")").all();
}

function diffTable(db, table) {
  const declared = table.columns.map(function (column) {
    return column.name;
  });
  const actualRows = columnsOf(db, table.name);
  if (!actualRows.length) return { missingTable: true, missing: declared, extra: [] };
  const actual = actualRows.map(function (row) {
    return row.name;
  });
  const actualSet = new Set(actual);
  const declaredSet = new Set(declared);
  return {
    missingTable: false,
    missing: declared.filter(function (name) {
      return !actualSet.has(name);
    }),
    extra: actual.filter(function (name) {
      return !declaredSet.has(name);
    }),
  };
}

let failed = 0;
for (const plugin of PLUGINS) {
  const modulePath = "../../packages/addons/" + plugin.id + "/lib/db/db.js";
  let mod;
  try {
    mod = await import(modulePath);
  } catch (e) {
    failed += 1;
    console.error("✗ " + plugin.id + "：加载 db 模块失败（" + String((e && e.message) || e) + "）");
    continue;
  }
  const tables = mod[plugin.tableExport];
  if (!Array.isArray(tables) || !tables.length) {
    failed += 1;
    console.error("✗ " + plugin.id + "：没有导出 " + plugin.tableExport + "，无法审计");
    continue;
  }
  if (typeof mod.ensureSchema !== "function") {
    failed += 1;
    console.error("✗ " + plugin.id + "：没有导出 ensureSchema，无法建库");
    continue;
  }
  const db = new DatabaseSync(":memory:");
  try {
    mod.ensureSchema(db, function () {});
  } catch (e) {
    failed += 1;
    console.error("✗ " + plugin.id + "：ensureSchema 失败（" + String((e && e.message) || e) + "）");
    db.close();
    continue;
  }
  const problems = [];
  let columnCount = 0;
  for (const table of tables) {
    columnCount += table.columns.length;
    const result = diffTable(db, table);
    if (result.missingTable) {
      problems.push("缺表 " + table.name);
      continue;
    }
    if (result.missing.length) problems.push(table.name + " 缺列：" + result.missing.join("、"));
    if (result.extra.length) problems.push(table.name + " 未声明列：" + result.extra.join("、"));
  }
  db.close();
  if (problems.length) {
    failed += 1;
    console.error("✗ " + plugin.id + "：" + problems.join("；"));
  } else {
    console.log("✔ " + plugin.id + "：" + tables.length + " 张表 / " + columnCount + " 列与声明一致");
  }
}

if (failed) {
  console.error("结构审计失败：" + failed + " 个插件存在漂移");
  process.exit(1);
}
console.log("结构审计通过：" + PLUGINS.length + " 个插件的声明列与真实库一致");
