#!/usr/bin/env node
/**
 * 依赖循环审计：确认全部业务插件 lib、跨插件共享后端（packages/addons/lib）
 * 与宿主 packages/shell/src 里都没有 ESM 运行期循环依赖。
 *
 * 背景：tasks 域曾把共享助手挂在注册表 lib/tasks.js 上，子模块为了拿
 * saveTaskRow/createTask 反向 import 注册表，形成
 *   tasks.js -> task/read/task-query.js -> tasks.js
 *   tasks.js -> task/write/task-bulk.js -> tasks.js
 * 两条循环。现在助手都在 lib/task/kernel.js，注册表只做再导出。
 *
 * 宿主侧不会出现「注册表↔子模块」那种环，它的耦合形态是「installNetwork 一次吃 26 个依赖」
 * （见 docs/AGENTS规范/08 与 01），环审计看不到；但共享后端改成只随宿主发布之后，
 * 插件 -> 共享后端 -> 插件 这种反向依赖必须能被发现，所以共享后端与宿主源码一起纳入。
 *
 * 实现：用 TypeScript 语法树解析 import / export-from / import() / require 的本地说明符
 * （注释与普通字符串不算），按文件建图后 DFS 找环。
 *  - **跳过 `import type` / `export type`**：类型导入编译后被擦除，运行期不存在这条边；
 *    不跳过会把 packages/shell/src 里 host-types.ts ↔ cloud-config.ts 这种纯类型环报成失败。
 *  - **`.js` 说明符要能落到 `.ts`**：宿主源码是 TypeScript，相对说明符一律写 `.js`，
 *    只认 `.js` 会得到「0 边、0 环」的假 PASS。
 *
 * 用法：node scripts/audit/audit-cycles.mjs [--json]
 * 退出码：0 无循环（PASS）；1 发现循环（FAIL）。
 */
import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";
import { sourceFiles } from "../shared/source-files.mjs";
import { listAddonNames } from "../shared/addons.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");
const JSON_OUT = process.argv.includes("--json");

/** 与 scripts/audit/audit-actions.mjs 同源：`lib/index.js` 里真的调了 registerDomain 的插件。 */
const ADDONS = listAddonNames({ withDomain: true });

/** 扫描单元：标签 + 根目录；宿主源码与共享后端一起进图。 */
const UNITS = [
  ...ADDONS.map((addon) => ({ label: addon, dir: join(ROOT, "packages/addons", addon, "lib") })),
  { label: "addons/lib", dir: join(ROOT, "packages/addons", "lib") },
  { label: "shell/src", dir: join(ROOT, "packages/shell", "src") },
];

const slash = (path) => path.split(sep).join("/");
const rel = (path) => slash(relative(ROOT, path));

/**
 * 解析本地说明符：同时支持含扩展名、`.js` 指向 `.ts`/`.tsx` 与目录 index 三种写法。
 * 少了 `.js → .ts` 的重映射，宿主源码的边会全部解析失败（假 PASS）。
 */
export function localTarget(file, specifier) {
  if (!specifier.startsWith(".")) return null;
  const base = resolve(dirname(file), specifier);
  const candidates = [
    base,
    base.replace(/\.js$/u, ".ts"),
    base.replace(/\.js$/u, ".tsx"),
    base + ".js",
    base + ".mjs",
    base + ".cjs",
    base + ".ts",
    base + ".tsx",
    join(base, "index.js"),
    join(base, "index.mjs"),
    join(base, "index.cjs"),
    join(base, "index.ts"),
  ];
  return candidates.find((path) => existsSync(path) && statSync(path).isFile()) || null;
}

/** 整条 import/export 是否只承载类型（编译后擦除，运行期没有这条边）。 */
function erasedByTypeOnly(node) {
  if (ts.isImportDeclaration(node)) {
    const clause = node.importClause;
    // `import "./x.js"` 没有子句，是纯副作用导入，运行期一定会执行——不能当成类型导入跳过。
    if (!clause) return false;
    if (clause.isTypeOnly) return true;
    if (clause.name) return false;
    const bindings = clause.namedBindings;
    if (!bindings) return true;
    if (ts.isNamespaceImport(bindings)) return false;
    return bindings.elements.length > 0 && bindings.elements.every((element) => element.isTypeOnly);
  }
  if (ts.isExportDeclaration(node)) return node.isTypeOnly === true;
  return false;
}

/** 收集运行期真正会执行的本地说明符（跳过纯类型导入与分号注释）。 */
export function runtimeImports(file, text) {
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true);
  const specifiers = [];
  function push(specifier) {
    if (specifier && ts.isStringLiteralLike(specifier)) specifiers.push(specifier.text);
  }
  function visit(node) {
    if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
      if (!erasedByTypeOnly(node)) push(node.moduleSpecifier);
    } else if (ts.isImportEqualsDeclaration(node)) {
      if (!node.isTypeOnly && ts.isExternalModuleReference(node.moduleReference)) push(node.moduleReference.expression);
    } else if (ts.isCallExpression(node)) {
      const dynamicImport = node.expression.kind === ts.SyntaxKind.ImportKeyword;
      const requireCall = ts.isIdentifier(node.expression) && node.expression.text === "require";
      if (dynamicImport || requireCall) push(node.arguments[0]);
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return specifiers;
}

export function collect() {
  const perUnit = new Map();
  const files = [];
  for (const { label, dir } of UNITS) {
    if (!existsSync(dir)) {
      perUnit.set(label, 0);
      continue;
    }
    // lib/client.js 与 lib/client.<name>.js（懒加载 chunk 产物，devtools 的 mermaid 有 3.5MB）
    // 之外，客户端生成物一律不参与手写源依赖图：拿打包结果当源码建图既慢又没意义。
    const list = sourceFiles(dir).filter((file) => {
      if (file === join(dir, "client.js")) return false;
      return !(dirname(file) === dir && /^client\.[\w-]+\.js$/.test(file.slice(dir.length + 1)));
    });
    perUnit.set(label, list.length);
    files.push(...list);
  }
  return { perUnit, files };
}

export function findCycles(files) {
  const local = new Set(files);
  const graph = new Map();
  for (const file of files) {
    const deps = [];
    for (const specifier of runtimeImports(file, readFileSync(file, "utf8"))) {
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

export function report({ json = JSON_OUT } = {}) {
  const { perUnit, files } = collect();
  const cycles = findCycles(files);
  const pass = cycles.length === 0;
  if (json) {
    console.log(JSON.stringify({
      addons: Object.fromEntries(perUnit),
      files: files.length,
      cycles: cycles.map((cycle) => cycle.map(rel)),
      pass,
    }, null, 2));
  } else {
    console.log(`依赖循环审计：${ADDONS.length} 个业务插件 lib + 共享后端 + 宿主 src，${files.length} 个源码文件`);
    for (const [label, count] of perUnit) console.log(`  ${label.padEnd(10)} ${String(count).padStart(3)} 个文件`);
    if (pass) {
      console.log("  循环：0 条");
      console.log(`PASS ${ADDONS.length} 个业务插件、共享后端与宿主源码均 0 循环`);
    } else {
      console.log(`  循环：${cycles.length} 条`);
      for (const cycle of cycles) console.log("  " + cycle.map(rel).join(" -> "));
      console.error("FAIL 发现依赖循环：请把共享助手抽到下游模块（如 lib/task/kernel.js），不要让子模块反向 import 注册表");
    }
  }
  return { cycles, files, perUnit, pass };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (!report().pass) process.exitCode = 1;
}
