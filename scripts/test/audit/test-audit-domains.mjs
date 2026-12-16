#!/usr/bin/env node
/**
 * scripts/audit/audit-domains.mjs 与 @wb/sdk assertDomainDef 的回归测试。
 *
 * 只跑静态解析，不加载宿主、不连数据库：
 *  1. 把 packages/sdk/src 转译到临时目录，直接测 assertDomainDef 的 dev/production 两种口径；
 *  2. 在临时目录里构造正例与三类反例插件（缺建表 / action 未注册 / sync 表缺 updated_at），
 *     验证 auditPlugin() 能给出精确到「文件:行」的 FAIL；
 *  3. 真仓全部业务插件（由 scripts/shared/addons.mjs 枚举）必须全 PASS，防止以后声明漂移时测试也一起“通过”。
 *
 * 用法：node scripts/test/audit/test-audit-domains.mjs
 */
import { mkdirSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { ADDONS, auditPlugin } from "../../audit/audit-domains.mjs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const TMP = mkdtempSync(join(tmpdir(), "wb-audit-domains-"));

const failures = [];
function check(name, ok, detail) {
  if (ok) console.log(`  ✓ ${name}`);
  else {
    failures.push(name);
    console.log(`  ✗ ${name}${detail ? "：" + detail : ""}`);
  }
}

/** 把 SDK 的 TS 源转成 ESM，供测试直接 import（不依赖已构建的 lib）。 */
async function loadSdk() {
  const out = join(TMP, "sdk");
  mkdirSync(out, { recursive: true });
  const names = readdirSync(join(ROOT, "packages/sdk/src")).filter((f) => f.endsWith(".ts")).map((f) => f.slice(0, -3));
  for (const name of names) {
    const source = readFileSyncSafe(join(ROOT, "packages/sdk/src", name + ".ts"));
    const js = ts.transpileModule(source, {
      compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
      fileName: name + ".ts",
    }).outputText;
    writeFileSync(join(out, name + ".mjs"), js.replace(/from "(\.\/[a-z-]+)\.js"/g, 'from "$1.mjs"'), "utf8");
  }
  return import(pathToFileURL(join(out, "index.mjs")).href);
}

function readFileSyncSafe(path) {
  return require("node:fs").readFileSync(path, "utf8");
}

/** 写一个夹具插件：files 是 { 相对路径: 源码 }。 */
function fixture(name, files) {
  const dir = join(TMP, name, "lib");
  for (const [path, source] of Object.entries(files)) {
    const target = join(dir, path);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, source, "utf8");
  }
  return dir;
}

const GOOD_DOMAIN = `
import { action } from "./actions.js";
export const TABLES = ["demo_item"];
export function apply(ctx) {
  ctx.effect(() => ctx.workbench.registerDomain({
    id: "wb-addon-demo",
    title: "演示",
    version: "0.0.0",
    tables: [{ name: TABLES[0], persistence: "persistent" }],
    sync: { tables: [{ name: TABLES[0] }] },
    capability: { records: [{ kind: "item", title: "条目", description: "", when: [], primaryAction: "demo.itemSave" }] },
  }));
}
`;

const GOOD_DB = `
export const TABLES = ["demo_item"];
export const DDL = [
  "CREATE TABLE IF NOT EXISTS demo_item (" +
    "id TEXT PRIMARY KEY, updated_at INTEGER NOT NULL, deleted_at INTEGER)",
  "CREATE INDEX IF NOT EXISTS idx_demo ON demo_item(updated_at)",
];
`;

const GOOD_ACTIONS = `
import { action } from "dsh-workbench";
const uiOnly = (name) => action(name, {});
export function register() {
  action("demo.itemSave", {});
  uiOnly("demo.itemList");
}
`;

function goodFixture(name) {
  return fixture(name, { "index.js": GOOD_DOMAIN, "db.js": GOOD_DB, "actions.js": GOOD_ACTIONS });
}

async function testAssertDomainDef() {
  console.log("assertDomainDef：");
  const sdk = await loadSdk();
  check("导出 assertDomainDef", typeof sdk.assertDomainDef === "function");

  const warnings = [];
  const realWarn = console.warn;
  console.warn = (...args) => warnings.push(args.join(" "));
  process.env.NODE_ENV = "test";
  try {
    const good = {
      id: "wb-addon-demo",
      title: "演示",
      version: "0.0.0",
      tables: ["demo_item", { name: "demo_other" }],
      actions: ["demo.itemSave"],
      sync: { tables: [{ name: "demo_item" }] },
      capability: { records: [] },
    };
    check("合法声明返回 true", sdk.assertDomainDef(good) === true);
    check("合法声明不告警", warnings.length === 0, warnings.join(" / "));

    const badId = { ...good, id: "demo" };
    check("id 不以 wb-addon- 开头 → false", sdk.assertDomainDef(badId) === false);
    check("id 非法时 warn 一次", warnings.length === 1 && warnings[0].includes("wb-addon-"), warnings.join(" / "));

    warnings.length = 0;
    check("dev 模式不抛错", (() => {
      try {
        sdk.assertDomainDef(badId);
        return true;
      } catch {
        return false;
      }
    })());

    warnings.length = 0;
    check("tables 为空数组 → false", sdk.assertDomainDef({ ...good, tables: [] }) === false);
    check("tables 非数组 → false", sdk.assertDomainDef({ ...good, tables: "demo_item" }) === false);
    check("tables 项缺 name → false", sdk.assertDomainDef({ ...good, tables: [{ title: "x" }] }) === false);
    // sharedTables 是 db 白名单代理的放行依据，形状写错必须在注册期就拒绝。
    check("sharedTables 合法（表名 / 带 access 对象）仍 true", sdk.assertDomainDef({ ...good, sharedTables: ["tag", { name: "tag_mapping", access: "write", reason: "映射" }] }) === true);
    check("sharedTables 非数组 → false", sdk.assertDomainDef({ ...good, sharedTables: "tag" }) === false);
    check("sharedTables 空表名 → false", sdk.assertDomainDef({ ...good, sharedTables: ["  "] }) === false);
    check("sharedTables access 非法 → false", sdk.assertDomainDef({ ...good, sharedTables: [{ name: "tag", access: "rw" }] }) === false);
    check("actions 非数组 → false", sdk.assertDomainDef({ ...good, actions: "demo.itemSave" }) === false);
    check("title 为空 → false", sdk.assertDomainDef({ ...good, title: "  " }) === false);
    check("version 为空 → false", sdk.assertDomainDef({ ...good, version: "" }) === false);
    check("sync.tables 非数组 → false", sdk.assertDomainDef({ ...good, sync: { tables: "demo_item" } }) === false);
    check("capability.records 非数组 → false", sdk.assertDomainDef({ ...good, capability: { records: {} } }) === false);
    check("省略 actions/sync/capability 仍合法", sdk.assertDomainDef({ id: "wb-addon-demo", title: "演示", version: "0.0.0", tables: ["a"] }) === true);

    process.env.NODE_ENV = "production";
    check("production 模式抛错", (() => {
      try {
        sdk.assertDomainDef(badId);
        return false;
      } catch (error) {
        return String(error && error.message).includes("wb-addon-");
      }
    })());
    process.env.NODE_ENV = "test";
  } finally {
    console.warn = realWarn;
  }
}

function expectFailures(label, dir, needles) {
  const result = auditPlugin(dir);
  check(`${label} 判定为 FAIL`, result.failures.length > 0, JSON.stringify(result.failures));
  for (const needle of needles) {
    check(`${label} 命中「${needle}」`, result.failures.some((line) => line.includes(needle)), result.failures.join(" / "));
  }
  check(`${label} 定位到 文件:行`, result.failures.some((line) => /\.js:\d+/.test(line)), result.failures.join(" / "));
}

function testScanner() {
  console.log("auditPlugin 扫描：");

  const good = auditPlugin(goodFixture("good"));
  check("正例 PASS", good.failures.length === 0, JSON.stringify(good.failures));
  check("正例识别域 id", good.id === "wb-addon-demo", good.id);
  check("正例统计 tables/actions/sync", good.tables === 1 && good.actions === 1 && good.sync === 1, JSON.stringify(good));

  // 反例一：声明了表但没建表。
  expectFailures(
    "缺建表",
    fixture("missing-table", {
      "index.js": GOOD_DOMAIN.replace('tables: [{ name: TABLES[0], persistence: "persistent" }]', 'tables: [{ name: "demo_ghost" }]').replace(
        "sync: { tables: [{ name: TABLES[0] }] },",
        "",
      ),
      "db.js": GOOD_DB,
      "actions.js": GOOD_ACTIONS,
    }),
    ["demo_ghost"],
  );

  // 反例二：primaryAction 指向没注册的 action。
  expectFailures(
    "action 未注册",
    fixture("missing-action", {
      "index.js": GOOD_DOMAIN.replace("demo.itemSave", "demo.itemSaveNothing"),
      "db.js": GOOD_DB,
      "actions.js": GOOD_ACTIONS,
    }),
    ["demo.itemSaveNothing"],
  );

  // 反例三：sync 启用的表没有 updated_at（宿主行级同步会整表跳过）。
  expectFailures(
    "sync 缺 updated_at",
    fixture("missing-updated-at", {
      "index.js": GOOD_DOMAIN,
      "db.js": 'export const TABLES = ["demo_item"];\nexport const DDL = ["CREATE TABLE IF NOT EXISTS demo_item (id TEXT PRIMARY KEY)"];\n',
      "actions.js": GOOD_ACTIONS,
    }),
    ["updated_at"],
  );

  // 反例四：sync 表根本没建。
  expectFailures(
    "sync 表未建",
    fixture("sync-ghost", {
      "index.js": GOOD_DOMAIN.replace("sync: { tables: [{ name: TABLES[0] }] }", 'sync: { tables: [{ name: "demo_sync_ghost" }] }'),
      "db.js": GOOD_DB,
      "actions.js": GOOD_ACTIONS,
    }),
    ["demo_sync_ghost"],
  );

  // 反例五：域 id 不是 wb-addon- 前缀。
  expectFailures("域 id 非法", fixture("bad-id", { "index.js": GOOD_DOMAIN.replace('"wb-addon-demo"', '"demo"'), "db.js": GOOD_DB, "actions.js": GOOD_ACTIONS }), ["wb-addon-"]);

  // 反例六：regidterDomain 参数解不开（静态解析失败要报出来，不能静默算 PASS）。
  expectFailures(
    "registerDomain 参数不可解析",
    fixture("opaque-domain", {
      "index.js": 'import { build } from "./build.js";\nexport function apply(ctx) { ctx.workbench.registerDomain(makeIt()); }\n',
    }),
    ["无法静态解析"],
  );

  // 反例七：capability 由函数返回时解析不出 primaryAction，不能当 0 引用静默放过。
  expectFailures(
    "capability 不可解析",
    fixture("opaque-capability", {
      "index.js": `import { action } from "./actions.js";
export function capabilityDecl() { return { records: [] }; }
export function apply(ctx) {
  ctx.effect(() => ctx.workbench.registerDomain({
    id: "wb-addon-demo",
    title: "演示",
    version: "0.0.0",
    tables: ["demo_item"],
    capability: capabilityDecl(),
  }));
}
`,
      "db.js": GOOD_DB,
      "actions.js": GOOD_ACTIONS,
    }),
    ["capability"],
  );

  // 边界：模板串里有求不出的片段时，字面量列名仍要被识别（salary 的 MONEY_FIELDS 就是这种写法）。
  const salaryLike = auditPlugin(
    fixture("template-ddl", {
      "index.js": GOOD_DOMAIN.replace('tables: [{ name: TABLES[0], persistence: "persistent" }]', 'tables: [{ name: "demo_item" }]'),
      "db.js": 'export const DDL = [`CREATE TABLE IF NOT EXISTS demo_item (id TEXT, ${FIELDS.map((f) => f).join(", ")}, updated_at INTEGER)`];\n',
      "actions.js": GOOD_ACTIONS,
    }),
  );
  check("模板串 DDL 仍识别表名与 updated_at", salaryLike.failures.length === 0, JSON.stringify(salaryLike.failures));

  // 边界：createDomain(host) 间接注册（connector / vault 的写法）要能回溯。
  const indirect = auditPlugin(
    fixture("indirect-domain", {
      "index.js": 'export function apply(ctx) { ctx.effect(() => ctx.workbench.registerDomain(createDomain())); }\nfunction createDomain() {\n  return { id: "wb-addon-demo", title: "演示", version: "0.0.0", tables: ["demo_item"] };\n}\n',
      "db.js": GOOD_DB,
      "actions.js": GOOD_ACTIONS,
    }),
  );
  check("createDomain(host) 间接注册可解析", indirect.failures.length === 0 && indirect.tables === 1, JSON.stringify(indirect.failures));
}

function testRealAddons() {
  console.log("真仓 " + ADDONS.length + " 个业务插件：");
  for (const name of ADDONS) {
    const result = auditPlugin(join(ROOT, "packages/addons", name, "lib"));
    check(`${result.id || name} 声明与实现一致`, result.failures.length === 0, JSON.stringify(result.failures));
  }
}

async function main() {
  await testAssertDomainDef();
  testScanner();
  testRealAddons();
  if (failures.length) {
    console.error(`\n域注册自检测试失败：${failures.length} 项。`);
    process.exitCode = 1;
  } else {
    console.log("\n域注册自检测试通过。");
  }
}

main();
