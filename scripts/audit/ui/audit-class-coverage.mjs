/**
 * 类名引用与样式一致性审计：JSX 里写了、样式表里却没有规则的类名找出来。
 *
 * 为什么要有它：2026-12「自动化页按钮没有底色」那次事故，根因不是样式写错，
 * 而是 JS 写 `wba-nfield`、样式写 `.wba-n-field`——两边都对得上语法，只有跑起来才看得出
 * 按钮是原生灰底。人眼看不出连字符差异，所以这类问题交给静态扫描兜底。
 *
 * 口径：
 * - 使用侧：`packages/shell/client/**` 与 `packages/addons/<插件>/client/**` 的 .cjs（跳过构建产物与样式文件），
 *   只认 className / cls( / cx( / classList.* 这些上下文里的字符串字面量；
 * - 样式侧：宿主与共享层的 `*style*.cjs`、各插件的 `*style*.cjs`（**真跑一遍 require** 再收集，所以模板拼接、
 *   共享基样式与前缀参数都能算进去），加上源码文件里就地注入的内联 CSS（如 `views/workspace-view.cjs`
 *   里 `injectCSS(...)` 的规则串）——只认字面量里出现的 `.类名{`/`.类名,` 形状，不猜变量；
 * - 三类结论：`missing`（完全没有规则）、`nearMiss`（去掉连字符后与已定义类同名，基本就是连字符写错）、
 *   `dynamic`（模板插值拼出来的类名，静态看不出版本，只能列出来人工核）；
 * - 豁免：`scripts/audit/ui/class-coverage-allowlist.json`，每条必须写 `reason`；
 * - `missing`/`nearMiss` 里没有豁免的项即为违规，退出码 1。
 *
 * 用法：
 *   node scripts/audit/ui/audit-class-coverage.mjs [--root <目录>] [--json] [--list] [--init]
 *   --json   机器可读输出
 *   --list   打印全部待核类名（默认只打印前 20 条）
 *   --init   把当前的 missing 写成 allowlist 基线（每条自动带出来源文件与「历史缺口」理由）
 */
import { readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const args = process.argv.slice(2);
const flag = (name) => args.includes("--" + name);
const valueOf = (name) => {
  const i = args.indexOf("--" + name);
  return i > -1 ? args[i + 1] : null;
};
const JSON_OUT = flag("json");
const LIST_ALL = flag("list");
const INIT = flag("init");
const cwd = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(valueOf("root") || path.join(cwd, "..", "..", ".."));
const ALLOWLIST = path.join(ROOT, "scripts/audit/ui/class-coverage-allowlist.json");
const require = createRequire(path.join(ROOT, "package.json"));

const CLIENT_DIRS = [
  path.join(ROOT, "packages/shell/client"),
  ...safeReaddir(path.join(ROOT, "packages/addons")).map((name) => path.join(ROOT, "packages/addons", name, "client")),
];
const LIB_DIR = path.join(ROOT, "packages/addons/lib");

function safeReaddir(dir) {
  try {
    return readdirSync(dir).filter((name) => !name.startsWith("."));
  } catch {
    return [];
  }
}

/** 递归收集文件；跳过 node_modules 与构建产物（bundle 里的类名不是事实源）。 */
function walk(dir, filter, out = []) {
  let entries = [];
  try {
    entries = readdirSync(dir);
  } catch {
    return out;
  }
  for (const name of entries) {
    if (name === "node_modules") continue;
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, filter, out);
    else if (filter(name, full)) out.push(full);
  }
  return out;
}

const isStyleFile = (name) => name.endsWith(".cjs") && /style/i.test(name);
const isSourceFile = (name) => name.endsWith(".cjs") && !/style/i.test(name);

function styleFiles() {
  const files = [];
  walk(path.join(ROOT, "packages/shell/client"), isStyleFile, files);
  walk(LIB_DIR, isStyleFile, files);
  for (const dir of CLIENT_DIRS.slice(1)) walk(dir, isStyleFile, files);
  return files;
}

function sourceFiles() {
  const files = [];
  walk(CLIENT_DIRS[0], isSourceFile, files);
  for (const dir of CLIENT_DIRS.slice(1)) walk(dir, isSourceFile, files);
  return files;
}

/** 把样式模块导出的字符串/数组/对象摊平成一整段 CSS。模块是函数就按默认前缀调一次。 */
function flatten(value, out = []) {
  if (typeof value === "string") out.push(value);
  else if (Array.isArray(value)) for (const item of value) flatten(item, out);
  else if (value && typeof value === "object") for (const item of Object.values(value)) flatten(item, out);
  return out;
}

const LITERAL_ONLY = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g;

/** 源码文件里就地注入的 CSS：只从字符串字面量里认 `.类名{` 或 `.类名,` 的形状。 */
function inlineCss(files) {
  let css = "";
  for (const file of files) {
    const raw = readFileSync(file, "utf8");
    if (!raw.includes("{") || !/injectCss|injectCSS|CSS\.push|styles/.test(raw)) continue;
    for (const match of raw.matchAll(LITERAL_ONLY)) css += match[0].slice(1, -1) + "\n";
  }
  return css;
}

/** 收集已定义的类名。样式模块跑不起来时记进 failures，不静默跳过。 */
function collectDefined() {
  const failures = [];
  const styleList = styleFiles();
  const sourceList = sourceFiles();
  let css = "";
  for (const file of styleList) {
    try {
      const mod = require(file);
      css += flatten(typeof mod === "function" ? mod("wb") : mod).join("\n") + "\n";
    } catch (error) {
      failures.push(path.relative(ROOT, file) + "：" + (error && error.message));
    }
  }
  const defined = new Set();
  for (const match of css.matchAll(/\.(-?[A-Za-z_][\w-]*)/g)) defined.add(match[1]);
  // 源码内联注入的规则：只在「字符串里紧跟着 { 或 ,」时才算定义，避免把说明文字里的
  // 点号当成选择器（`docs/specs/x.md` 这类路径不会命中，因为后面不是 { 或 ,）。
  for (const match of inlineCss(sourceList).matchAll(/\.(-?[A-Za-z_][\w-]*)\s*(?=[{,:，])/g)) defined.add(match[1]);
  return { defined, failures, cssLength: css.length, styleList: styleList.length, sourceList: sourceList.length };
}

/**
 * 从 className 上下文里抽类名。
 * 只认 kebab-case 且带命名空间前缀的 token（wb* / is- / has-），避免把 action 名、域名 id、
 * 文件路径当成类名；`id:`、`htmlFor:`、`data-*`、`aria-*` 后面的字面量不算类名。
 */
const LITERAL = /"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g;
const CLASS_TOKEN = /^[a-z][a-z0-9]*(?:-[a-z0-9]+)+$/;
const CLASS_CONTEXT = /(className|classList\.(?:add|remove|toggle)|(?:^|[^.\w])cls\(|(?:^|[^.\w])cx\()/;
const NON_CLASS_KEY = /(?:\bid|htmlFor|key|data-[\w-]*|aria-[\w-]*|href|title|name|type|role|style)\s*[:=]\s*$/;

function collectUsed() {
  const used = new Map(); // 类名 → Set(来源文件)
  const dynamic = [];
  for (const file of sourceFiles()) {
    const rel = path.relative(ROOT, file);
    const lines = readFileSync(file, "utf8").split("\n");
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!CLASS_CONTEXT.test(line)) continue;
      if (line.includes("${")) dynamic.push({ file: rel, line: i + 1, snippet: line.trim().slice(0, 120) });
      for (const match of line.matchAll(LITERAL)) {
        const before = line.slice(0, match.index);
        if (NON_CLASS_KEY.test(before)) continue;
        for (const token of match[0].slice(1, -1).split(/[^A-Za-z0-9_-]+/)) {
          if (!CLASS_TOKEN.test(token) || token.length < 4) continue;
          if (!/^(?:wb|is-|has-)/.test(token)) continue;
          if (!used.has(token)) used.set(token, new Set());
          used.get(token).add(rel);
        }
      }
    }
  }
  return { used, dynamic };
}

function loadAllowlist() {
  try {
    const raw = JSON.parse(readFileSync(ALLOWLIST, "utf8"));
    const list = Array.isArray(raw.allow) ? raw.allow : [];
    const invalid = list.filter((entry) => !entry || typeof entry.class !== "string" || !String(entry.reason || "").trim());
    return { list, invalid };
  } catch (error) {
    if (error.code === "ENOENT") return { list: [], invalid: [], missingFile: true };
    return { list: [], invalid: [], broken: error.message };
  }
}

/** 归一化：去掉连字符后比较，能抓出「同名但连字符位置写错」的类。 */
const normalize = (name) => name.replace(/-/g, "");

function main() {
  const { defined, failures, styleList, sourceList } = collectDefined();
  const { used, dynamic } = collectUsed();
  const allowRaw = loadAllowlist();
  const allowed = new Map(allowRaw.list.map((entry) => [entry.class, entry.reason]));

  const byNormal = new Map();
  for (const name of defined) byNormal.set(normalize(name), name);

  const missing = [];
  const nearMiss = [];
  for (const name of [...used.keys()].sort()) {
    if (defined.has(name)) continue;
    const alias = byNormal.get(normalize(name));
    const from = [...used.get(name)];
    const entry = { name, from };
    if (alias) nearMiss.push({ ...entry, alias });
    else missing.push(entry);
  }

  const violations = [
    ...nearMiss.filter((item) => !allowed.has(item.name)),
    ...missing.filter((item) => !allowed.has(item.name)),
  ];
  const staleAllow = [...allowed.keys()].filter((name) => !missing.some((m) => m.name === name) && !nearMiss.some((m) => m.name === name));

  if (INIT) {
    const allow = [...missing.map((item) => ({
      class: item.name,
      reason:
        "历史缺口：正文引用了这个类但没有样式规则（来源 " +
        item.from.slice(0, 2).join("、") +
        "），补样式前先留在这里，别让新缺口混进豁免。",
    })), ...nearMiss.map((item) => ({ class: item.name, reason: "疑似连字符写错（已有 " + item.alias + "）" }))];
    const payload = {
      doc: "类名缺规则的豁免清单：每条必须写理由，且只豁免已经存在的历史缺口；新增缺口不要往这里加。",
      generatedAt: new Date().toISOString().slice(0, 10),
      allow,
    };
    writeFileSync(ALLOWLIST, JSON.stringify(payload, null, 2) + "\n");
    console.log(`[class-coverage] 已写入基线 ${allow.length} 条：${path.relative(ROOT, ALLOWLIST)}`);
    return 0;
  }

  const report = {
    root: ROOT,
    styleFiles: styleList,
    sourceFiles: sourceList,
    definedClasses: defined.size,
    usedClasses: used.size,
    missing: missing.length,
    nearMiss: nearMiss.length,
    dynamic: dynamic.length,
    allowed: allowed.size,
    staleAllow,
    violations: violations.map((item) => ({ class: item.name, from: item.from, alias: item.alias || null })),
    missingList: missing,
    nearMissList: nearMiss,
    dynamicList: dynamic,
    styleFailures: failures,
  };

  if (JSON_OUT) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    console.log(
      `[class-coverage] 样式文件 ${report.styleFiles} 个、源码文件 ${report.sourceFiles} 个；` +
        `已定义类 ${report.definedClasses} 个，引用类 ${report.usedClasses} 个，豁免 ${report.allowed} 条`,
    );
    if (failures.length) {
      console.log(`[class-coverage] 有 ${failures.length} 个样式模块加载失败（这些模块里的规则没算进去）：`);
      for (const item of failures) console.log("  ! " + item);
    }
    printGroup("● 连字符写错（去掉连字符后与已定义类同名）", nearMiss, (item) => `${item.name} → 已有 ${item.alias}`);
    printGroup("● 引用了但没有样式规则", missing, (item) => item.from.slice(0, 2).join("、"));
    if (dynamic.length) {
      console.log(`[class-coverage] 动态拼接待核 ${dynamic.length} 处（模板插值，静态不判定）：`);
      for (const item of dynamic.slice(0, LIST_ALL ? dynamic.length : 5)) console.log(`  · ${item.file}:${item.line} ${item.snippet}`);
    }
    if (staleAllow.length) {
      console.log(`[class-coverage] 豁免清单里有 ${staleAllow.length} 条已经对不上（类名消失或已补样式），可以删掉：`);
      for (const name of staleAllow) console.log("  - " + name);
    }
  }

  if (allowRaw.broken) {
    console.error("[class-coverage] 豁免清单不是合法 JSON：" + allowRaw.broken);
    return 1;
  }
  if (allowRaw.invalid.length) {
    console.error(`[class-coverage] 豁免清单有 ${allowRaw.invalid.length} 条没写 reason（每条都必须说明为什么可以没有样式）`);
    return 1;
  }
  if (failures.length) {
    console.error("[class-coverage] 有样式模块加载失败，审计结果不可信，先修好再跑。");
    return 1;
  }
  if (violations.length) {
    if (!JSON_OUT) {
      console.error(`\n[class-coverage] 失败：${violations.length} 个类名引用与样式不一致（先补规则，或写进豁免清单并说明理由）。`);
    }
    return 1;
  }
  if (!JSON_OUT) {
    const extra = missing.length ? `，另有 ${missing.length} 个历史缺口在豁免清单里` : "";
    console.log(`\n[class-coverage] 通过：没有新的类名/样式不一致${extra}。`);
  }
  return 0;
}

function printGroup(title, items, hint) {
  if (!items.length) return;
  const shown = LIST_ALL ? items : items.slice(0, 20);
  console.log(`${title} ${items.length} 个：`);
  for (const item of shown) console.log(`  · ${item.name}（${hint(item)}）`);
  if (shown.length < items.length) console.log(`  … 其余 ${items.length - shown.length} 个用 --list 查看`);
}

process.exit(main());
