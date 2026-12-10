#!/usr/bin/env node
/**
 * 依赖循环审计：确认 12 个业务插件的 lib 里没有 ESM 循环依赖。
 *
 * 背景：tasks 域曾把共享助手挂在注册表 lib/tasks.js 上，子模块为了拿
 * saveTaskRow/createTask 反向 import 注册表，形成
 *   tasks.js -> task/read/task-query.js -> tasks.js
 *   tasks.js -> task/write/task-bulk.js -> tasks.js
 * 两条循环。现在助手都在 lib/task/kernel.js，注册表只做再导出。
 *
 * 实现：用 TypeScript 语法树解析 import / export-from / import() / require 的
 * 本地说明符（注释与普通字符串不算），按文件建图后 DFS 找环；跨插件
 * （A/lib -> B/lib）的边同样跟踪，避免 barrel 文件把反向依赖藏起来。
 *
 * 用法：node scripts/audit/audit-cycles.mjs [--json]
 * 退出码：0 无循环（PASS）；1 发现循环（FAIL）。
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import { importsOf } from "./audit-structure.mjs";
import { sourceFiles } from "../shared/source-files.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const JSON_OUT = process.argv.includes("--json");

/** 与 scripts/audit/audit-actions.mjs 的 12 个业务插件保持一致。 */
const ADDONS = [
  "tasks", "tags", "sites", "storage", "message", "vault",
  "connector", "contacts", "calendar", "mail", "salary", "danmaku",
];

const slash = (path) => path.split(sep).join("/");
const rel = (path) => slash(relative(ROOT, path));

/** 解析本地说明符；含扩展名与目录 index 两种写法。 */
function localTarget(file, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(file), specifier);
  for (const candidate of [base, base + ".js", base + ".mjs", base + ".cjs", base + ".ts", base + ".tsx",
    join(base, "index.js"), join(base, "index.mjs"), join(base, "index.cjs")]) {
    if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
  }
  return null;
}

function collect() {
  const perAddon = new Map();
  const files = [];
  for (const addon of ADDONS) {
    const libRoot = join(ROOT, "packages/addons", addon, "lib");
    if (!existsSync(libRoot)) {
      perAddon.set(addon, 0);
      continue;
    }
    // lib/client.js 是 build:clients 生成物，不参与手写源依赖图。
    const list = sourceFiles(libRoot).filter((file) => file !== join(libRoot, "client.js"));
    perAddon.set(addon, list.length);
    files.push(...list);
  }
  return { perAddon, files };
}

function findCycles(files) {
  const local = new Set(files);
  const graph = new Map();
  for (const file of files) {
    const deps = [];
    for (const specifier of importsOf(file, readFileSync(file, "utf8"))) {
      const target = localTarget(file, specifier);
      if (target && local.has(target)) deps.push(target);
    }
    graph.set(file, deps);
  }
  const WHITE = 0, GREY = 1, BLACK = 2;
  const color = new Map(files.map((file) => [file, WHITE]));
  const stack = [];
  const cycles = [];
  function dfs(file) {
    color.set(file, GREY);
    stack.push(file);
    for (const dep of graph.get(file)) {
      const state = color.get(dep);
      if (state === GREY) cycles.push(stack.slice(stack.indexOf(dep)).concat(dep));
      else if (state === WHITE) dfs(dep);
    }
    stack.pop();
    color.set(file, BLACK);
  }
  for (const file of files) if (color.get(file) === WHITE) dfs(file);
  const seen = new Set();
  return cycles.filter((cycle) => {
    const key = [...new Set(cycle)].sort().join("|");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

const { perAddon, files } = collect();
const cycles = findCycles(files);
const pass = cycles.length === 0;

if (JSON_OUT) {
  console.log(JSON.stringify({
    addons: Object.fromEntries(perAddon),
    files: files.length,
    cycles: cycles.map((cycle) => cycle.map(rel)),
    pass,
  }, null, 2));
} else {
  console.log(`依赖循环审计：${ADDONS.length} 个业务插件 lib，${files.length} 个源码文件`);
  for (const [addon, count] of perAddon) console.log(`  ${addon.padEnd(10)} ${String(count).padStart(3)} 个文件`);
  if (pass) {
    console.log("  循环：0 条");
    console.log("PASS 12 个业务插件 0 循环");
  } else {
    console.log(`  循环：${cycles.length} 条`);
    for (const cycle of cycles) console.log("  " + cycle.map(rel).join(" -> "));
    console.error("FAIL 发现依赖循环：请把共享助手抽到下游模块（如 lib/task/kernel.js），不要让子模块反向 import 注册表");
  }
}
if (!pass) process.exitCode = 1;
