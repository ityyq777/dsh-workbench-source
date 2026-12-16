#!/usr/bin/env node
/**
 * 业务域注册自检（只读静态扫描，不连数据库、不加载插件）。
 *
 * `registerDomain()` 里的声明是宿主与 agent 的契约：声明了表就该真建表，
 * 声明了 action 引用就该真注册，声明进 sync 的表就该具备行级同步需要的
 * `updated_at`。声明与实现一旦漂移，宿主数据页会读到空表、能力清单会指向
 * 不存在的 action，同步引擎则会在运行期悄悄跳过整张表（missing_updated_at）。
 *
 * 本脚本用 TypeScript AST 静态解析全部业务插件（packages/addons/<name>/lib），
 * 对每个域做三项比对：
 *   1. DomainDef.tables 里的表名，是否都能在插件 lib 的 CREATE TABLE 里找到；
 *   2. DomainDef 里出现的 action 名（capability.records[].primaryAction、
 *      events.subscriptionAction、automations.manifestAction），是否都由
 *      `action(...)` / `api.action(...)` / `registerAction(...)` 真正注册；
 *   3. DomainDef.sync.tables 里按行级策略（缺省 row）启用的表，是否具备
 *      `updated_at` 列——口径与 packages/shell/src/sync/sync.ts 的
 *      `PRAGMA table_info(...)` 实测一致（whole 策略不要求）。
 *
 * 所有 FAIL 都带「文件:行」，有 FAIL 时退出码为 1。
 * 用法：node scripts/audit/audit-domains.mjs
 */
import { existsSync, readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { listAddonNames } from "../shared/addons.mjs";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

/**
 * 业务域清单 = `lib/index.js` 里真的调了 registerDomain 的插件。
 * 不手写：清单少一项只会静默漏审（devtools 就因此长期失审）。automation 是兼容保留包，
 * 不注册域，会被这个判据自然排除。
 */
export const ADDONS = listAddonNames({ withDomain: true });

const UNKNOWN = Symbol("unknown");

/**
 * 值里是否混进了求不出的占位。数组元素可以是 UNKNOWN，而 Symbol 一旦进了
 * `String()` / `Array#join` 就会抛 TypeError——审计脚本不该被一份奇怪的源码整段崩掉，
 * 求不出来就按 UNKNOWN 处理。
 */
function containsUnknown(value) {
  if (value === UNKNOWN) return true;
  if (Array.isArray(value)) return value.some(containsUnknown);
  return false;
}

/** 能安全转字符串才转；含 UNKNOWN 的返回 UNKNOWN，别把求不出的拼接冒充成真的 DDL 文本。 */
function stringOf(value) {
  return containsUnknown(value) ? UNKNOWN : String(value);
}
/** 模板串里求不出的片段用这个占位，避免被当成真实的列名或表名。 */
const MARKER = "\u0000";
const ACTION_CALLS = new Set(["action", "registerAction", "tool"]);

const cacheFiles = new Map();

/** 递归列出插件 lib 下的手写源（排除构建产物 client.js）。 */
export function listLibFiles(dir) {
  const out = [];
  const walk = (current) => {
    for (const name of readdirSync(current).sort()) {
      const path = join(current, name);
      const stat = statSync(path);
      if (stat.isDirectory()) walk(path);
      else if (stat.isFile() && /\.(?:js|mjs|cjs)$/.test(name)) {
        // lib/client.js 是构建产物；lib/client.<name>.js 是懒加载 chunk 产物（devtools 的 mermaid
        // 有 3.5MB），它们的源码在 client/ 下。拿打包结果当源码求值没有意义，而且里面全是第三方
        // 代码——之前只排除 client.js，devtools 一进审计集合就把 AST 求值器搞崩了。
        if (name === "client.js") continue;
        if (current === dir && /^client\.[\w-]+\.js$/.test(name)) continue;
        out.push(path);
      }
    }
  };
  if (existsSync(dir)) walk(dir);
  return out;
}

function lineOf(file, node) {
  const sf = readFileSync(file, "utf8") && cacheFiles.get(file)?.sf;
  const source = sf || ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  return source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
}

function where(file, node) {
  return `${relative(ROOT, file)}:${lineOf(file, node)}`;
}

/** 解析并缓存一个文件的 AST、顶层声明与 import/export 映射。 */
function analyze(file) {
  if (cacheFiles.has(file)) return cacheFiles.get(file);
  const text = readFileSync(file, "utf8");
  const sf = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  const info = { file, text, sf, imports: new Map(), locals: new Map(), exports: new Map() };
  cacheFiles.set(file, info);

  const remember = (map, key, value) => {
    if (key) map.set(key, value);
  };
  for (const stmt of sf.statements) {
    const exported = (stmt.modifiers || []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
    if (ts.isImportDeclaration(stmt) && stmt.importClause) {
      const module = String(stmt.moduleSpecifier.text || "");
      const bindings = stmt.importClause.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const el of bindings.elements) {
          remember(info.imports, el.name.text, { module, imported: (el.propertyName || el.name).text });
        }
      }
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue;
        const rec = { kind: "var", node: decl, file };
        remember(info.locals, decl.name.text, rec);
        if (exported) remember(info.exports, decl.name.text, rec);
      }
    } else if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      const rec = { kind: "fn", node: stmt, file };
      remember(info.locals, stmt.name.text, rec);
      if (exported) remember(info.exports, stmt.name.text, rec);
    } else if (ts.isClassDeclaration(stmt) && stmt.name) {
      const rec = { kind: "class", node: stmt, file };
      remember(info.locals, stmt.name.text, rec);
      if (exported) remember(info.exports, stmt.name.text, rec);
    } else if (ts.isExportDeclaration(stmt)) {
      const from = stmt.moduleSpecifier ? String(stmt.moduleSpecifier.text || "") : "";
      const clause = stmt.exportClause;
      if (clause && ts.isNamedExports(clause)) {
        for (const el of clause.elements) {
          remember(info.exports, el.name.text, { kind: "export", local: (el.propertyName || el.name).text, module: from });
        }
      }
    }
  }
  return info;
}

function resolveModule(fromFile, spec) {
  if (!spec || !spec.startsWith(".")) return null;
  const base = resolve(dirname(fromFile), spec);
  const candidates = [base, base.replace(/\.js$/, ".ts"), base + ".js", base + ".mjs"];
  for (const candidate of candidates) {
    if (existsSync(candidate) && statSync(candidate).isFile() && /\.(?:js|mjs|cjs|ts)$/.test(candidate)) return candidate;
  }
  return null;
}

/** 找到某个名字在文件里的声明（局部优先，其次 import 的导出）。 */
function findBinding(file, name, seen) {
  const key = file + "\0" + name;
  if (seen.has(key)) return null;
  seen.add(key);
  const info = analyze(file);
  const local = info.locals.get(name);
  if (local) return local;
  const imported = info.imports.get(name);
  if (!imported) return null;
  const target = resolveModule(file, imported.module);
  if (!target) return null;
  const targetInfo = analyze(target);
  const exported = targetInfo.exports.get(imported.imported);
  if (!exported) return null;
  if (exported.kind === "export") {
    if (exported.module) {
      const reexport = resolveModule(target, exported.module);
      if (!reexport) return null;
      const source = analyze(reexport).exports.get(exported.local);
      return source ? followExport(source, seen) : null;
    }
    return findBinding(target, exported.local, seen);
  }
  return exported;
}

function followExport(rec, seen) {
  if (rec && rec.kind === "export") {
    if (rec.module) {
      const target = resolveModule(rec.file, rec.module);
      const next = target && analyze(target).exports.get(rec.local);
      return next ? followExport(next, seen) : null;
    }
    return findBinding(rec.file, rec.local, seen);
  }
  return rec;
}

function unwrap(node) {
  let current = node;
  while (current && (ts.isParenthesizedExpression(current) || ts.isAsExpression?.(current))) current = current.expression;
  return current;
}

function propertyName(name) {
  if (!name) return null;
  if (ts.isIdentifier(name) || ts.isStringLiteral(name) || ts.isNumericLiteral(name)) return name.text;
  return null;
}

/** 把表达式解析到实际节点（identifier/import 追一层），用于取 sync 对象/数组的 AST。 */
function resolveNode(node, file, seen = new Set()) {
  const current = unwrap(node);
  if (!current) return null;
  if (ts.isIdentifier(current)) {
    const binding = findBinding(file, current.text, seen);
    if (!binding || binding.kind === "fn" || binding.kind === "class") return null;
    return resolveNode(binding.node && binding.node.initializer, binding.file || file, seen);
  }
  if (ts.isObjectLiteralExpression(current) || ts.isArrayLiteralExpression(current)) return { node: current, file };
  return null;
}

function resolveObject(node, file) {
  const resolved = resolveNode(node, file);
  return resolved && ts.isObjectLiteralExpression(resolved.node) ? resolved : null;
}

function getProp(objectNode, key) {
  if (!objectNode || !ts.isObjectLiteralExpression(objectNode)) return null;
  for (const prop of objectNode.properties) {
    if ((ts.isPropertyAssignment(prop) || ts.isShorthandPropertyAssignment(prop) || ts.isMethodDeclaration(prop)) && propertyName(prop.name) === key) {
      return prop;
    }
  }
  return null;
}

/** 求值：只覆盖 DomainDef 里会出现的字面量、常量、import、数组与对象。 */
function evalValue(node, file, seen = new Set()) {
  const current = unwrap(node);
  if (!current) return UNKNOWN;
  if (ts.isStringLiteral(current) || ts.isNoSubstitutionTemplateLiteral(current)) return current.text;
  if (ts.isNumericLiteral(current)) return Number(current.text);
  if (current.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (current.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (current.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isIdentifier(current)) {
    if (current.text === "undefined") return undefined;
    const binding = findBinding(file, current.text, seen);
    if (!binding || binding.kind === "fn" || binding.kind === "class") return UNKNOWN;
    return evalValue(binding.node && binding.node.initializer, binding.file || file, seen);
  }
  if (ts.isTemplateExpression(current)) {
    // 模板串里求不出的片段（如 `${FIELDS.map(...).join(",")}`）留占位符而不是整体放弃，
    // 这样 DDL 里字面量写死的表名与列名仍可被校验。
    let out = current.head.text;
    for (const span of current.templateSpans) {
      const value = evalValue(span.expression, file, seen);
      out += (value === UNKNOWN ? MARKER : String(value)) + span.literal.text;
    }
    return out;
  }
  if (ts.isArrayLiteralExpression(current)) {
    const out = [];
    for (const el of current.elements) {
      if (ts.isSpreadElement(el)) {
        const value = evalValue(el.expression, file, seen);
        if (Array.isArray(value)) out.push(...value);
        else out.push(UNKNOWN);
      } else out.push(evalValue(el, file, seen));
    }
    return out;
  }
  if (ts.isObjectLiteralExpression(current)) {
    const out = {};
    for (const prop of current.properties) {
      if (ts.isSpreadAssignment(prop)) {
        const value = evalValue(prop.expression, file, seen);
        if (value && typeof value === "object" && !Array.isArray(value)) Object.assign(out, value);
      } else if (ts.isPropertyAssignment(prop)) {
        const key = propertyName(prop.name);
        if (key) out[key] = evalValue(prop.initializer, file, seen);
      } else if (ts.isShorthandPropertyAssignment(prop)) {
        out[prop.name.text] = evalValue(prop.name, file, seen);
      } else if (ts.isMethodDeclaration(prop)) {
        const key = propertyName(prop.name);
        if (key) out[key] = UNKNOWN;
      }
    }
    return out;
  }
  if (ts.isBinaryExpression(current)) {
    const left = evalValue(current.left, file, seen);
    const right = evalValue(current.right, file, seen);
    if (left === UNKNOWN || right === UNKNOWN) return UNKNOWN;
    if (current.operatorToken.kind === ts.SyntaxKind.PlusToken) {
      if (typeof left === "string" || typeof right === "string") {
        const l = stringOf(left);
        const r = stringOf(right);
        if (l === UNKNOWN || r === UNKNOWN) return UNKNOWN;
        return l + r;
      }
      return Number(left) + Number(right);
    }
    if (current.operatorToken.kind === ts.SyntaxKind.QuestionQuestionToken) return left ?? right;
  }
  if (ts.isPropertyAccessExpression(current)) {
    const object = evalValue(current.expression, file, seen);
    if (object && typeof object === "object" && current.name.text in object) return object[current.name.text];
    return UNKNOWN;
  }
  if (ts.isElementAccessExpression(current)) {
    const object = evalValue(current.expression, file, seen);
    const key = evalValue(current.argumentExpression, file, seen);
    if ((Array.isArray(object) || typeof object === "string" || (object && typeof object === "object")) && (typeof key === "string" || typeof key === "number")) {
      return object[key];
    }
    return UNKNOWN;
  }
  if (ts.isCallExpression(current)) {
    const callee = current.expression;
    // 只支持 [..].join(";") 这类纯拼接，足够覆盖 DDL 的常见写法。
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === "join") {
      const array = evalValue(callee.expression, file, seen);
      const sep = current.arguments.length ? evalValue(current.arguments[0], file, seen) : ",";
      if (Array.isArray(array) && typeof sep === "string") {
        // 求不出的元素用 MARKER 占位（与模板串一致）：字面量列照样能被校验，
        // 含占位符的部分在 parseCreateStatements 里会被跳过，不会冒充成真实列。
        return array.map((item) => (containsUnknown(item) ? MARKER : String(item))).join(sep);
      }
    }
    // 声明式列数组常用 [..].concat(动态列)：保留能求出的字面量列，求不出的元素留 UNKNOWN。
    if (ts.isPropertyAccessExpression(callee) && callee.name.text === "concat") {
      const array = evalValue(callee.expression, file, seen);
      if (Array.isArray(array)) {
        const out = array.slice();
        for (const arg of current.arguments) {
          const value = evalValue(arg, file, seen);
          if (Array.isArray(value)) out.push(...value);
          else out.push(value);
        }
        return out;
      }
    }
    return UNKNOWN;
  }
  return UNKNOWN;
}

function forEachNode(node, visit) {
  visit(node);
  node.forEachChild((child) => forEachNode(child, visit));
}

/** 从一份 SQL 文本里抽 CREATE TABLE 的表名与列名（含 ALTER TABLE ADD COLUMN 补列）。 */
function parseCreateStatements(sql) {
  const found = [];
  const create = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?["`\[]?([A-Za-z_][A-Za-z0-9_]*)["`\]]?\s*\(/gi;
  let match;
  while ((match = create.exec(sql))) {
    const open = sql.indexOf("(", match.index + match[0].length - 1);
    let depth = 0;
    let end = -1;
    for (let i = open; i < sql.length; i += 1) {
      const ch = sql[i];
      if (ch === "'" || ch === '"' || ch === "`") {
        const quote = ch;
        i += 1;
        while (i < sql.length && sql[i] !== quote) i += sql[i] === "\\" ? 2 : 1;
      } else if (ch === "(") depth += 1;
      else if (ch === ")") {
        depth -= 1;
        if (depth === 0) {
          end = i;
          break;
        }
      }
    }
    if (end < 0) continue;
    const body = sql.slice(open + 1, end);
    const columns = new Set();
    let level = 0;
    let start = 0;
    const parts = [];
    for (let i = 0; i < body.length; i += 1) {
      const ch = body[i];
      if (ch === "'" || ch === '"' || ch === "`") {
        const quote = ch;
        i += 1;
        while (i < body.length && body[i] !== quote) i += body[i] === "\\" ? 2 : 1;
      } else if (ch === "(") level += 1;
      else if (ch === ")") level -= 1;
      else if (ch === "," && level === 0) {
        parts.push(body.slice(start, i));
        start = i + 1;
      }
    }
    parts.push(body.slice(start));
    const CONSTRAINT = /^(?:CONSTRAINT|PRIMARY|UNIQUE|CHECK|FOREIGN)\b/i;
    for (const part of parts) {
      const name = (part.trim().match(/^["`\[]?([A-Za-z_][A-Za-z0-9_]*)["`\]]?/) || [])[1];
        if (name && !CONSTRAINT.test(part.trim()) && !name.includes(MARKER) && !part.includes(MARKER)) columns.add(name);
    }
    if (!match[1].includes(MARKER)) found.push({ name: match[1], columns });
    create.lastIndex = end + 1;
  }
  const alter = /ALTER\s+TABLE\s+["`\[]?([A-Za-z_][A-Za-z0-9_]*)["`\]]?\s+ADD\s+(?:COLUMN\s+)?["`\[]?([A-Za-z_][A-Za-z0-9_]*)["`\]]?/gi;
  while ((match = alter.exec(sql))) found.push({ name: match[1], columns: new Set([match[2]]) });
  return found;
}

/** 扫描插件 lib 里所有能静态求出的建表语句。 */
export function collectTables(pluginDir) {
  const tables = new Map();
  for (const file of listLibFiles(pluginDir)) {
    const info = analyze(file);
    forEachNode(info.sf, (node) => {
      let expr = null;
      if (ts.isVariableDeclaration(node) && node.initializer) expr = node.initializer;
      else if (ts.isCallExpression(node)) {
        // 共享建表声明：defineTable({ name, columns }) 由 schema.js 生成 SQL，
        // 这里直接读声明对象，避免把「DDL 只有一份事实来源」判成没有 CREATE TABLE。
        if (ts.isIdentifier(node.expression) && node.expression.text === "defineTable" && node.arguments[0]) {
          const def = evalValue(node.arguments[0], file);
          if (def && typeof def === "object" && typeof def.name === "string" && Array.isArray(def.columns)) {
            const columns = def.columns.map((column) => column && column.name).filter((name) => typeof name === "string");
            const existing = tables.get(def.name);
            if (existing) {
              for (const column of columns) existing.columns.add(column);
            } else {
              tables.set(def.name, { name: def.name, columns: new Set(columns), file, node: node.arguments[0] });
            }
          }
        }
        for (const arg of node.arguments) scanValue(evalValue(arg, file), arg, file);
        return;
      }
      if (!expr) return;
      scanValue(evalValue(expr, file), expr, file);
    });

    function scanValue(value, node, sourceFile) {
      if (typeof value === "string") {
        if (!/CREATE\s+TABLE/i.test(value)) return;
        for (const { name, columns } of parseCreateStatements(value)) {
          const existing = tables.get(name);
          if (existing) {
            for (const column of columns) existing.columns.add(column);
          } else {
            tables.set(name, { name, columns: new Set(columns), file: sourceFile, node });
          }
        }
      } else if (Array.isArray(value)) {
        for (const item of value) scanValue(item, node, sourceFile);
      }
    }
  }
  return tables;
}

/** 收集插件自己包了一层再转调 action(...) 的注册辅助函数名，如 mail 的 uiOnly。 */
function collectWrappers(info) {
  const wrappers = new Set();
  const forwardsToAction = (body) => {
    if (!body) return false;
    let hit = false;
    forEachNode(body, (node) => {
      if (hit || !ts.isCallExpression(node)) return;
      const callee = node.expression;
      const name = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
      if (ACTION_CALLS.has(name)) hit = true;
    });
    return hit;
  };
  forEachNode(info.sf, (node) => {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer) {
      const init = unwrap(node.initializer);
      if ((ts.isArrowFunction(init) || ts.isFunctionExpression(init)) && forwardsToAction(init.body)) wrappers.add(node.name.text);
    } else if (ts.isFunctionDeclaration(node) && node.name && forwardsToAction(node.body)) {
      wrappers.add(node.name.text);
    }
  });
  return wrappers;
}

/** 扫描插件 lib 里真正注册的 action 名（action(...) / api.action(...) / registerAction(...) 及其本地包装）。 */
export function collectActions(pluginDir) {
  const actions = new Map();
  for (const file of listLibFiles(pluginDir)) {
    const info = analyze(file);
    const wrappers = collectWrappers(info);
    forEachNode(info.sf, (node) => {
      if (!ts.isCallExpression(node)) return;
      const callee = node.expression;
      const name = ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
      if (!ACTION_CALLS.has(name) && !wrappers.has(name)) return;
      const arg = node.arguments[0];
      if (!arg) return;
      const value = evalValue(arg, file);
      if (typeof value === "string" && /^[a-z][a-z0-9_-]*\.[a-z][a-z0-9_.-]*$/i.test(value)) {
        if (!actions.has(value)) actions.set(value, { name: value, file, node });
      }
    });
  }
  return actions;
}

function findReturnedObject(file, fnName, seen = new Set()) {
  const key = file + "\0" + fnName;
  if (seen.has(key)) return null;
  seen.add(key);
  const binding = findBinding(file, fnName, new Set());
  if (!binding) return null;
  if (binding.kind === "fn") {
    if (binding.node.body && ts.isBlock(binding.node.body)) {
      for (const stmt of binding.node.body.statements) {
        if (ts.isReturnStatement(stmt) && stmt.expression) {
          const value = unwrap(stmt.expression);
          if (ts.isObjectLiteralExpression(value)) return { node: value, file: binding.file };
          if (ts.isCallExpression(value)) {
            const nested = findReturnedObject(binding.file, calleeName(value), seen);
            if (nested) return nested;
          }
        }
      }
    }
    return null;
  }
  if (binding.kind === "var" && binding.node.initializer) {
    const init = unwrap(binding.node.initializer);
    if (ts.isArrowFunction(init) || ts.isFunctionExpression(init)) {
      if (ts.isBlock(init.body)) {
        for (const stmt of init.body.statements) {
          if (ts.isReturnStatement(stmt) && stmt.expression) {
            const value = unwrap(stmt.expression);
            if (ts.isObjectLiteralExpression(value)) return { node: value, file: binding.file };
          }
        }
      } else if (ts.isObjectLiteralExpression(unwrap(init.body))) {
        return { node: unwrap(init.body), file: binding.file };
      }
    }
  }
  return null;
}

function calleeName(call) {
  const callee = call.expression;
  return ts.isIdentifier(callee) ? callee.text : ts.isPropertyAccessExpression(callee) ? callee.name.text : "";
}

/** 找出插件里所有 registerDomain(...) 的对象字面量；createDomain(host) 形式回溯 return。 */
export function collectDomains(pluginDir) {
  const domains = [];
  const problems = [];
  for (const file of listLibFiles(pluginDir)) {
    const info = analyze(file);
    forEachNode(info.sf, (node) => {
      if (!ts.isCallExpression(node) || calleeName(node) !== "registerDomain") return;
      const arg = unwrap(node.arguments[0]);
      if (!arg) {
        problems.push(`${relative(ROOT, file)}:${lineOf(file, node)} registerDomain 没有参数`);
        return;
      }
      if (ts.isObjectLiteralExpression(arg)) {
        domains.push({ node: arg, file, call: node });
        return;
      }
      if (ts.isCallExpression(arg) || ts.isIdentifier(arg)) {
        const name = ts.isCallExpression(arg) ? calleeName(arg) : arg.text;
        const returned = findReturnedObject(file, name);
        if (returned) {
          domains.push({ node: returned.node, file: returned.file, call: node });
          return;
        }
      }
      problems.push(`${relative(ROOT, file)}:${lineOf(file, node)} 无法静态解析 registerDomain 的参数（请用对象字面量或同文件 createDomain）`);
    });
  }
  return { domains, problems };
}

/**
 * 读 `tables` 声明。
 *
 * state 区分四种情况：`missing`（属性根本没写——数据页白名单不允许隐式省略，报错）、
 * `unresolved`（写了但静态求不出表名，无法校验，报错）、`empty`（显式 `tables: []`，
 * 表示「本插件没有表」，纯前端域如 devtools 就属于这种，合法）与 `declared`（有具体表）。
 */
function declaredTableEntries(domainNode, file) {
  const prop = getProp(domainNode, "tables");
  if (!prop) return { state: "missing", entries: [] };
  const value = unwrap(prop.initializer);
  let arrayNode = null;
  let arrayFile = file;
  if (ts.isArrayLiteralExpression(value)) arrayNode = value;
  else {
    const resolved = resolveNode(value, file);
    if (resolved && ts.isArrayLiteralExpression(resolved.node)) {
      arrayNode = resolved.node;
      arrayFile = resolved.file;
    }
  }
  if (!arrayNode) return { state: "unresolved", entries: [] };
  const entries = arrayTableEntries(arrayNode, arrayFile);
  if (entries.length) return { state: "declared", entries };
  // 空数组是显式声明；有元素却一个名字都解析不出来，就不能冒充「没有表」。
  return { state: arrayNode.elements.length ? "unresolved" : "empty", entries };
}

function arrayTableEntries(arrayNode, file) {
  const out = [];
  for (const element of arrayNode.elements) {
    const el = unwrap(element);
    if (ts.isStringLiteral(el) || ts.isNoSubstitutionTemplateLiteral(el)) {
      out.push({ name: el.text, node: el, file });
      continue;
    }
    if (ts.isObjectLiteralExpression(el)) {
      const nameProp = getProp(el, "name");
      if (!nameProp || !ts.isPropertyAssignment(nameProp)) continue;
      const name = evalValue(nameProp.initializer, file);
      if (typeof name === "string") out.push({ name, node: nameProp.initializer, file, entry: el });
    }
  }
  return out;
}

function declaredActionRefs(domainNode, file) {
  const refs = [];
  const unresolved = [];
  const push = (name, node, sourceFile, kind) => {
    if (typeof name === "string") refs.push({ name, node, file: sourceFile, kind });
    else unresolved.push(kind);
  };
  const capability = getProp(domainNode, "capability");
  if (capability) {
    const capabilityValue = unwrap(capability.initializer);
    const capabilityResolved =
      capabilityValue && ts.isObjectLiteralExpression(capabilityValue) ? { node: capabilityValue, file } : resolveObject(capabilityValue, file);
    if (!capabilityResolved) unresolved.push("capability");
    else {
      const recordsProp = getProp(capabilityResolved.node, "records");
      const records = recordsProp && resolveNode(recordsProp.initializer, capabilityResolved.file);
      if (recordsProp && (!records || !ts.isArrayLiteralExpression(records.node))) unresolved.push("capability.records");
      if (records && ts.isArrayLiteralExpression(records.node)) {
        for (const record of records.node.elements) {
          if (!ts.isObjectLiteralExpression(unwrap(record))) continue;
          const primary = getProp(unwrap(record), "primaryAction");
          if (primary && ts.isPropertyAssignment(primary)) {
            push(evalValue(primary.initializer, records.file), primary.initializer, records.file, "capability.records[].primaryAction");
          }
        }
      }
    }
  }
  const events = getProp(domainNode, "events");
  if (events) {
    const eventsResolved = unwrap(events.initializer);
    const eventsObject = eventsResolved && ts.isObjectLiteralExpression(eventsResolved) ? { node: eventsResolved, file } : resolveObject(eventsResolved, file);
    if (!eventsObject) unresolved.push("events");
    else {
      const subscription = getProp(eventsObject.node, "subscriptionAction");
      if (subscription && ts.isPropertyAssignment(subscription)) {
        push(evalValue(subscription.initializer, eventsObject.file), subscription.initializer, eventsObject.file, "events.subscriptionAction");
      }
    }
  }
  const automations = getProp(domainNode, "automations");
  if (automations) {
    // 规则本身由清单 action 运行期返回，静态只能校验「指针指向的 action 真的注册了」。
    const automationsResolved = resolveObject(automations.initializer, file);
    if (!automationsResolved) unresolved.push("automations");
    else {
      const manifest = getProp(automationsResolved.node, "manifestAction");
      if (!manifest || !ts.isPropertyAssignment(manifest)) unresolved.push("automations.manifestAction");
      else {
        push(
          evalValue(manifest.initializer, automationsResolved.file),
          manifest.initializer,
          automationsResolved.file,
          "automations.manifestAction",
        );
      }
    }
  }
  return { refs, unresolved };
}

function declaredSyncEntries(domainNode, file) {
  const prop = getProp(domainNode, "sync");
  if (!prop) return { declared: false, entries: [] };
  const resolved = resolveObject(prop.initializer, file);
  if (!resolved) return { declared: true, entries: [], broken: true };
  const tablesProp = getProp(resolved.node, "tables");
  if (!tablesProp) return { declared: true, entries: [], broken: true };
  const tables = resolveNode(tablesProp.initializer, resolved.file);
  if (!tables || !ts.isArrayLiteralExpression(tables.node)) return { declared: true, entries: [], broken: true };
  const entries = [];
  for (const element of tables.node.elements) {
    const el = unwrap(element);
    if (!ts.isObjectLiteralExpression(el)) continue;
    const nameProp = getProp(el, "name");
    if (!nameProp || !ts.isPropertyAssignment(nameProp)) continue;
    const name = evalValue(nameProp.initializer, tables.file);
    if (typeof name !== "string") continue;
    const strategyProp = getProp(el, "strategy");
    const modeProp = getProp(el, "mode");
    const strategy = strategyProp ? evalValue(strategyProp.initializer, tables.file) : modeProp ? evalValue(modeProp.initializer, tables.file) : "row";
    entries.push({ name, node: nameProp.initializer, file: tables.file, strategy: strategy === "whole" ? "whole" : "rows" });
  }
  return { declared: true, entries };
}

/**
 * 审计单个插件目录；返回 { id, failures: [...], notes: [...] }。
 * 供测试脚本直接构造夹具调用。
 */
export function auditPlugin(pluginDir) {
  const name = pluginDir.split(/[\\/]/).pop();
  const result = { name, id: null, failures: [], notes: [], tables: 0, actions: 0, sync: 0 };
  const { domains, problems } = collectDomains(pluginDir);
  for (const problem of problems) result.failures.push(problem);
  if (!domains.length) {
    if (!problems.length) result.failures.push(`${relative(ROOT, pluginDir)}：未找到 registerDomain 声明`);
    return result;
  }
  if (domains.length > 1) {
    result.notes.push(`发现 ${domains.length} 处 registerDomain 声明，逐个校验`);
  }
  const created = collectTables(pluginDir);
  const actions = collectActions(pluginDir);

  for (const domain of domains) {
    const idValue = evalValue(getProp(domain.node, "id")?.initializer, domain.file);
    const id = typeof idValue === "string" ? idValue : "";
    result.id = result.id || id;
    if (!/^wb-addon-[a-z0-9][a-z0-9_-]*$/.test(id)) {
      result.failures.push(`域 id 非法（应形如 wb-addon-xxx）：${JSON.stringify(id || "(缺失)")}（${where(domain.file, domain.node)}）`);
    }
    const tableDecl = declaredTableEntries(domain.node, domain.file);
    const declared = tableDecl.entries;
    result.tables = declared.length;
    if (tableDecl.state === "missing") {
      result.failures.push(`未声明 tables（${where(domain.file, domain.node)}）`);
    } else if (tableDecl.state === "unresolved") {
      result.failures.push(`tables 声明无法静态解析，无法校验表名（${where(domain.file, domain.node)}）`);
    } else if (tableDecl.state === "empty") {
      result.notes.push("tables: []——显式声明没有表，跳过建表校验");
    }
    for (const table of declared) {
      if (!created.has(table.name)) {
        result.failures.push(`声明的表 ${table.name} 在插件 SCHEMA 里没有 CREATE TABLE（声明于 ${where(table.file, table.node)}）`);
      }
    }
    const { refs, unresolved } = declaredActionRefs(domain.node, domain.file);
    result.actions = refs.length;
    for (const kind of unresolved) {
      result.failures.push(`${kind} 声明无法静态解析，无法确认 action 是否真的注册（${where(domain.file, domain.node)}）`);
    }
    for (const ref of refs) {
      if (!actions.has(ref.name)) {
        result.failures.push(`声明的 action ${ref.name}（${ref.kind}）没有真正注册（声明于 ${where(ref.file, ref.node)}）`);
      }
    }
    const sync = declaredSyncEntries(domain.node, domain.file);
    result.sync = sync.entries.length;
    if (sync.broken) result.failures.push(`sync 声明无法静态解析（${where(domain.file, domain.node)}）`);
    for (const entry of sync.entries) {
      const table = created.get(entry.name);
      if (!table) {
        result.failures.push(`sync 表 ${entry.name} 在插件 SCHEMA 里没有 CREATE TABLE（声明于 ${where(entry.file, entry.node)}）`);
      } else if (entry.strategy === "rows" && !table.columns.has("updated_at")) {
        result.failures.push(`sync 表 ${entry.name} 缺少 updated_at 列，行级同步会被宿主跳过（声明于 ${where(entry.file, entry.node)}；建表于 ${where(table.file, table.node)}）`);
      }
    }
  }
  return result;
}

function main() {
  const results = [];
  for (const name of ADDONS) {
    const dir = join(ROOT, "packages/addons", name, "lib");
    results.push(auditPlugin(dir));
  }
  let failed = 0;
  console.log(`业务域注册自检：${results.length} 个插件`);
  for (const result of results) {
    const title = result.id || result.name;
    if (!result.failures.length) {
      console.log(`  ✓ ${title}（${result.name}）：tables ${result.tables}，action 引用 ${result.actions}，sync ${result.sync}`);
    } else {
      failed += 1;
      console.log(`  ✗ ${title}（${result.name}）`);
      for (const failure of result.failures) console.log(`      - ${failure}`);
    }
    for (const note of result.notes) console.log(`      · ${note}`);
  }
  if (failed) {
    console.error(`\n域注册自检失败：${failed}/${results.length} 个插件声明与实现不一致。`);
    process.exitCode = 1;
  } else {
    console.log(`\n域注册自检通过：${results.length} 个插件的 tables / actions / sync 声明均与实现一致。`);
  }
  return results;
}

const invokedDirectly = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (invokedDirectly) main();
