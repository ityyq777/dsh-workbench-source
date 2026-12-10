/**
 * db 白名单 warn 模式盘点（node scripts/audit/db-guard-inventory.mjs）。
 *
 * 用临时 WB_HOME 起一个真实宿主，把 packages/addons/* 的插件全部按原生形态加载，
 * 让它们的建表与初始化 SQL 真实经过 setupApi.db 代理；然后从 audit_log 里
 * 汇总 `db.guard` 记录，输出「插件 + 表 + 操作 + 调用点」清单，作为
 * `WB_DB_GUARD=enforce` 之前的整改依据。
 *
 * 只读盘点，不阻断任何业务；插件加载失败也会打印，不会中断其余插件。
 */
import { mkdtempSync, readdirSync, existsSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path, { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-db-guard-inventory-"));
process.env.WB_HOME = home;
process.env.WB_DB_GUARD = "warn";

const warnings = [];
const originalWarn = console.warn;
console.warn = (...args) => {
  warnings.push(args.map((a) => (a instanceof Error ? a.message : String(a))).join(" "));
};

const shell = await import("../../packages/shell/lib/index.js");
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
if (!host) throw new Error("宿主 workbench 服务未提供");

const addonRoot = path.resolve("packages/addons");
const dirs = readdirSync(addonRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== "lib")
  .map((d) => d.name)
  .sort();

const loadResults = [];
for (const name of dirs) {
  const entry = join(addonRoot, name, "lib", "index.js");
  if (!existsSync(entry)) continue;
  const before = host.listDomains().length;
  try {
    const mod = await import(entry);
    await mod.apply({ workbench: host, effect: fakeCtx.effect });
    const domains = host.listDomains().slice(before);
    loadResults.push({ name, domains: domains.map((d) => d.id + (d.error ? "（失败：" + d.error + "）" : "")) });
  } catch (error) {
    loadResults.push({ name, error: String((error && error.message) || error) });
  }
}

// 让异步 setup 落定
await new Promise((resolve) => setTimeout(resolve, 300));

// 再跑一轮只读 action：插件的 action 闭包持有 setup 时拿到的代理句柄，
// 这样标签等「运行时才发生的跨域读写」也能被盘点进来；只挑明显只读的入口。
const runtimeCalls = [];
for (const item of host.actionNames()) {
  if (!/\.(list|stats|summary|overview|tagOptions)$/.test(item.name)) continue;
  try {
    await host.invoke(item.name, { pageSize: 1 }, "plugin");
    runtimeCalls.push(item.name + "：ok");
  } catch (error) {
    runtimeCalls.push(item.name + "：跳过（" + String((error && error.message) || error).slice(0, 120) + "）");
  }
}
console.warn = originalWarn;

// 从审计账本读 db.guard；这里直接用 host.db 只是盘点脚本的便利，业务插件没有这条通道。
let rows = [];
try {
  rows = host.db.prepare("SELECT domain, args, error FROM audit_log WHERE action = 'db.guard' ORDER BY id").all();
} catch (error) {
  console.log("读取审计失败：", (error && error.message) || error);
}

const sharedOwner = new Map([
  ["tag", "wb-addon-tags"],
  ["tag_mapping", "wb-addon-tags"],
  ["tag_source", "wb-addon-tags"],
]);

const grouped = new Map();
for (const row of rows) {
  let args = {};
  try {
    args = typeof row.args === "string" ? JSON.parse(row.args) : row.args || {};
  } catch {
    args = {};
  }
  const key = row.domain + " | " + args.table + " | " + args.operation;
  const item = grouped.get(key) || {
    domain: row.domain,
    table: args.table,
    operation: args.operation,
    count: 0,
    callSite: args.callSite,
    sql: args.sql,
    error: row.error,
  };
  item.count += 1;
  grouped.set(key, item);
}

console.log("WB_HOME =", home);
console.log("\n插件加载：");
for (const result of loadResults) {
  console.log("  -", result.name, result.error ? "加载异常：" + result.error : result.domains.join(", "));
}

const items = [...grouped.values()].sort((a, b) =>
  a.domain === b.domain ? String(a.table).localeCompare(String(b.table)) : a.domain.localeCompare(b.domain),
);
console.log("\n越界告警共", items.length, "类：");
for (const item of items) {
  const owner = sharedOwner.get(String(item.table).toLowerCase());
  const kind = owner && owner !== item.domain ? "跨域（属主 " + owner + "）" : "本域未声明表";
  console.log(
    "  - " + item.domain + " | " + item.table + " | " + item.operation + " | " + kind +
      " | " + item.count + " 次 | " + item.callSite,
  );
  console.log("      SQL: " + String(item.sql || "").slice(0, 160));
}

const crossDomain = items.filter((item) => {
  const owner = sharedOwner.get(String(item.table).toLowerCase());
  return owner && owner !== item.domain;
});
console.log("\n真实跨域访问：", crossDomain.length, "类");
for (const item of crossDomain) {
  console.log("  - " + item.domain + " → " + item.table + "（" + item.operation + "）");
}

console.log("\n只读 action 探针：", runtimeCalls.length, "个");
for (const line of runtimeCalls) console.log("  -", line);

const runtimeWarnings = warnings.filter((line) => line.includes("跨域表访问告警"));
console.log("\n宿主 console.warn 告警条数：", runtimeWarnings.length);

for (const fn of cleanups.reverse()) { try { fn(); } catch {} }
rmSync(home, { recursive: true, force: true });
// 宿主有就绪窗口与同步调度定时器；盘点脚本完成即退出，不等待空转。
process.exit(0);
