/**
 * 形态声明审计：把「谁在什么时候换整棵树」从口头约定变成可执行检查。
 *
 * 只看三件事，都能静态判定，不需要渲染页面：
 * ①声明本身自洽——变体 id 唯一、谓词非空、组件真的定义了、被声明的视图 id 真的注册了；
 * ②声明可达——用设备矩阵里的每一台设备跑一遍引擎，至少要有一台命中（否则就是写了永不生效的规则）；
 * ③阈值不散落——插件源码里不许再出现「按视口宽度做布局判断」的写法，宽度阈值只准出现在声明里一次。
 *
 * 用法：node scripts/audit-display-variants.mjs [--json] [--root <仓库根>]
 * 退出码：1 表示存在必须处理的问题。
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const engine = require("../packages/addons/lib/display-variants.cjs");

const argRoot = process.argv.indexOf("--root");
const ROOT =
  argRoot > -1 ? path.resolve(process.argv[argRoot + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ADDONS = path.join(ROOT, "packages/addons");
const asJson = process.argv.includes("--json");

/** 允许在插件里直接读的能力查询：它们描述输入方式，不是布局断点。 */
const ALLOWED_MEDIA = [/prefers-reduced-motion/, /any-pointer/, /\(pointer:/, /\(hover:/, /prefers-color-scheme/];

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "lib") continue;
    const full = path.join(dir, name);
    if (statSync(full).isDirectory()) walk(full, out);
    else if (name.endsWith(".cjs")) out.push(full);
  }
  return out;
}

function addonNames() {
  return readdirSync(ADDONS).filter((name) => existsSync(path.join(ADDONS, name, "package.json")));
}

/** 从 position 处的 `[` 或 `{` 起做配对，返回闭合处的下标（跳过字符串里的括号）。 */
function matchBracket(text, from) {
  const open = text[from];
  const close = open === "[" ? "]" : "}";
  let depth = 0;
  let quote = null;
  for (let i = from; i < text.length; i += 1) {
    const ch = text[i];
    if (quote) {
      if (ch === "\\") i += 1;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'") { quote = ch; continue; }
    if (ch === open) depth += 1;
    else if (ch === close) {
      depth -= 1;
      if (depth === 0) return i;
    }
  }
  return -1;
}

/**
 * 从 client.src.cjs 抽 view 的 display 声明。
 * 一个视图对象形如 `{ id: "tasks", ... display: [...] }`，所以只要从 `display: [` 往前找最近的 `id: "..."`，
 * 就不会把前一个视图的 id 认成本视图的 id。
 */
function readDeclarations(source) {
  const out = [];
  for (const found of source.matchAll(/display:\s*\[/g)) {
    const openAt = found.index + found[0].length - 1;
    const closeAt = matchBracket(source, openAt);
    if (closeAt < 0) {
      out.push({ viewId: "(无法配对)", arrayText: "", variants: [], broken: true });
      continue;
    }
    const before = source.slice(0, openAt);
    const idMatches = [...before.matchAll(/id:\s*"([^"]+)"/g)];
    const viewId = idMatches.length ? idMatches[idMatches.length - 1][1] : "(未知视图)";
    const arrayText = source.slice(openAt, closeAt + 1);
    out.push({ viewId, arrayText, variants: parseVariants(arrayText) });
  }
  return out;
}

/** 解析 `[{ id, when, component }]`：只支持字面量，遇到函数调用或变量就记问题。 */
function parseVariants(arrayText) {
  const variants = [];
  for (const found of arrayText.matchAll(/\{\s*id:\s*"([^"]+)"/g)) {
    const objAt = found.index;
    const objEnd = matchBracket(arrayText, objAt);
    const body = objEnd > objAt ? arrayText.slice(objAt, objEnd + 1) : arrayText.slice(objAt);
    const whenAt = body.search(/when:\s*\{/);
    const componentAt = /component:\s*([A-Za-z_$][\w$]*)/.exec(body);
    if (whenAt < 0 || !componentAt) {
      variants.push({ ok: false, raw: body.trim().slice(0, 80) });
      continue;
    }
    const braceAt = body.indexOf("{", whenAt);
    const whenEnd = matchBracket(body, braceAt);
    const whenSrc = body.slice(braceAt, whenEnd + 1);
    let when = null;
    try {
      when = new Function("return (" + whenSrc + ");")();
    } catch (error) {
      variants.push({ ok: false, raw: body.trim().slice(0, 80), error: String(error.message || error) });
      continue;
    }
    variants.push({ ok: true, id: found[1], when, component: componentAt[1] });
  }
  return variants;
}

const problems = [];
const notes = [];
const matrix = JSON.parse(readFileSync(path.join(ROOT, "scripts/fixtures/device-matrix.json"), "utf8")).devices;

for (const name of addonNames()) {
  const entryFile = path.join(ADDONS, name, "client/client.src.cjs");
  if (!existsSync(entryFile)) continue;
  const source = readFileSync(entryFile, "utf8");
  const declarations = readDeclarations(source);
  const sources = walk(path.join(ADDONS, name, "client"));

  for (const decl of declarations) {
    const ids = new Set();
    for (const variant of decl.variants) {
      if (!variant.ok) {
        problems.push(`${name}/${decl.viewId}：变体声明无法静态解析（只允许字面量）：${variant.raw.slice(0, 60)}`);
        continue;
      }
      if (ids.has(variant.id)) problems.push(`${name}/${decl.viewId}：变体 id 重复 "${variant.id}"`);
      ids.add(variant.id);
      const objectKeys = Object.keys(variant.when);
      if (objectKeys.length === 0) problems.push(`${name}/${decl.viewId}/${variant.id}：谓词为空，会与兜底同级`);
      if (!source.includes(`function ${variant.component}`) && !new RegExp(`var ${variant.component}\\s*=`).test(source)) {
        problems.push(`${name}/${decl.viewId}/${variant.id}：组件 ${variant.component} 在 client.src.cjs 里没有定义`);
      }
      // 可达性：设备矩阵里至少有一台命中这个变体
      const hit = matrix.some((device) =>
        engine.resolveVariant({ component: () => null, display: [{ id: variant.id, when: variant.when, component: () => null }] }, device).id === variant.id,
      );
      if (!hit) problems.push(`${name}/${decl.viewId}/${variant.id}：设备矩阵里没有任何一台命中，声明永不生效`);
    }
    if (decl.variants.length === 0) problems.push(`${name}/${decl.viewId}：display 数组为空，等于没声明`);
    // 声明的视图必须在 views 里注册（同一份 client.src 里出现该 id）
    if (!new RegExp(`id:\\s*"${decl.viewId}"`).test(source)) problems.push(`${name}：声明的视图 ${decl.viewId} 不在 views 列表里`);
  }

  // 阈值不得散落：插件源码里按视口宽度做布局判断的写法一律拦下。
  for (const file of sources) {
    const text = readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    if (/\bwindow\.innerWidth\b|\bdocument\.documentElement\.clientWidth\b/.test(text)) {
      problems.push(`${rel}：直接读视口宽度，应改用宿主下发的 display 或容器查询`);
    }
    for (const media of text.matchAll(/matchMedia\(\s*(["'])(.+?)\1/g)) {
      const query = media[2];
      if (!ALLOWED_MEDIA.some((allowed) => allowed.test(query))) {
        problems.push(`${rel}：matchMedia("${query}") 是自造断点；只允许 pointer/hover/动效/配色这类能力查询`);
      }
    }
  }

  // 阈值不得散落（续）：形态判断只准读宿主解析出的 variant。
  // 插件侧自己量容器（ResizeObserver / 比较 display.width）等于把「事实」与「决策」混在一处，
  // 后台标签页的节流还会让判定失真；兜底 isCompact() 只服务于「还没声明变体」的迁移态。
  for (const file of sources) {
    const text = readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    if (/new\s+ResizeObserver\b/.test(text)) {
      problem: problems.push(`${rel}：插件侧 new ResizeObserver 是在自己量容器；宽度由宿主写进 display 与 [data-wb-*] 属性`);
    }
    if (/display\s*\.\s*width\s*[<>]=?/.test(text)) {
      problems.push(`${rel}：直接比较 display.width 做形态判断；在 views[].display 里声明变体，组件内读 props.variant`);
    }
  }
  if (!declarations.length && sources.some((file) => /isCompact\(|narrowOf\(/.test(readFileSync(file, "utf8")))) {
    problems.push(`${name}：还在用 isCompact()/narrowOf() 兜底判断形态却没有声明 views[].display 变体（结构切换必须由宿主裁决）`);
  }

  // 阈值不得散落（续）：按视口宽度改布局的媒体查询一律拦下——窄档收口只能写
  // `[data-wb-ltN]`（宿主下发的宽度阶梯）或 `@container`。
  let layoutMedia = 0;
  for (const file of sources) {
    const text = readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    for (const block of text.matchAll(/@media[^{]*max-width:\s*(\d+)px[^{]*\{([\s\S]*?)\n\}/g)) {
      if (/grid-template-columns|flex-direction\s*:\s*column|display:\s*none/.test(block[2])) {
        layoutMedia += 1;
        problems.push(`${rel}：@media(max-width:${block[1]}px) 里改布局；改用 [data-wb-lt${block[1]}] 或 @container`);
      }
    }
  }
}

// 设备矩阵回归：把「每台设备上每个声明视图会挑到哪个变体」固定成基线，
// 谁改了谓词或设备矩阵，这里的差异会立刻显形——不用等真机才发现形态串了。
{
  const matrixPath = path.join(ROOT, "scripts/fixtures/device-matrix.json");
  const baselinePath = path.join(ROOT, "scripts/fixtures/display-baseline.json");
  const devices = JSON.parse(readFileSync(matrixPath, "utf8")).devices;
  const snapshot = {};
  for (const name of addonNames()) {
    const file = path.join(ADDONS, name, "client/client.src.cjs");
    if (!existsSync(file)) continue;
    for (const decl of readDeclarations(readFileSync(file, "utf8"))) {
      const usable = decl.variants.filter((variant) => variant.ok);
      if (!usable.length) continue;
      const view = { display: usable.map((variant) => ({ id: variant.id, when: variant.when, component: function () { return null; } })) };
      snapshot[name + "/" + decl.viewId] = devices.map((device) => ({
        device: device.id,
        variant: engine.resolveVariant(view, engine.describeFromBox(
          { width: device.width, height: device.height },
          { pointer: device.pointer, hover: device.hover, platform: device.platform },
        )).id,
      }));
    }
  }
  if (process.argv.includes("--update-baseline")) {
    writeFileSync(baselinePath, JSON.stringify(snapshot, null, 2) + "\n");
    notes.push("已更新设备矩阵基线 scripts/fixtures/display-baseline.json");
  } else if (!existsSync(baselinePath)) {
    problems.push("缺少 scripts/fixtures/display-baseline.json；先跑 node scripts/audit-display-variants.mjs --update-baseline");
  } else {
    const baseline = JSON.parse(readFileSync(baselinePath, "utf8"));
    const keys = new Set([...Object.keys(baseline), ...Object.keys(snapshot)]);
    for (const key of keys) {
      const want = JSON.stringify(baseline[key] || null);
      const got = JSON.stringify(snapshot[key] || null);
      if (want !== got) problems.push(`${key}：设备矩阵裁决与基线不一致（改了谓词或矩阵就 --update-baseline 并说明原因）`);
    }
  }
}

const payload = { problems, notes, declarations: addonNames().reduce((acc, name) => {
  const file = path.join(ADDONS, name, "client/client.src.cjs");
  if (existsSync(file)) {
    const decls = readDeclarations(readFileSync(file, "utf8"));
    if (decls.length) acc[name] = decls.map((d) => ({ view: d.viewId, variants: d.variants.map((v) => (v.ok ? v.id : "(无法解析)")) }));
  }
  return acc;
}, {}) };

if (asJson) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  for (const note of notes) console.log("[提示] " + note);
  for (const problem of problems) console.log("[问题] " + problem);
  const declared = Object.keys(payload.declarations);
  console.log(`[audit-display-variants] 已声明变体的插件：${declared.length ? declared.join("、") : "（暂无）"}`);
}
process.exit(problems.length ? 1 : 0);
