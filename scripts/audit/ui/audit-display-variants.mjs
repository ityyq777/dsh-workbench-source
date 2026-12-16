/**
 * 形态声明审计：把「谁在什么时候换整棵树」从口头约定变成可执行检查。
 *
 * 只看四件事，都能静态判定，不需要渲染页面：
 * ①声明本身自洽——变体 id 唯一、谓词非空、组件真的定义了、被声明的视图 id 真的注册了；
 * ②声明可达——用设备矩阵里的每一台设备跑一遍引擎，至少要有一台命中（否则就是写了永不生效的规则）；
 * ③阈值不散落——插件源码里不许再出现「按视口宽度做布局判断」的写法，宽度阈值只准出现在声明里一次；
 * ④一个尺寸段一个壳——同一视图里多条变体不许指向同一个组件，且 `[data-wb-ltN]` / `@container`
 *   里不许再按宽度改结构（藏元素、改方向、改列数）；壳内分档说明该拆的没拆。
 *
 * 用法：node scripts/audit/ui/audit-display-variants.mjs [--json] [--root <仓库根>]
 * 退出码：1 表示存在必须处理的问题。
 */
import { readFileSync, readdirSync, statSync, existsSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const engine = require("../../../packages/addons/lib/display-variants.cjs");
const ladderModule = require("../../../packages/addons/lib/density-layout.cjs");

const argRoot = process.argv.indexOf("--root");
const ROOT =
  argRoot > -1 ? path.resolve(process.argv[argRoot + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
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

/** 壳内分档的结构属性：出现即说明这条宽度规则在改结构，不只是改像素。 */
const STRUCTURAL_RULES = [
  { re: /grid-template-columns\s*:/, label: "改列数" },
  { re: /flex-direction\s*:/, label: "改主轴方向" },
  { re: /flex-wrap\s*:\s*wrap/, label: "折行" },
  { re: /display\s*:\s*none/, label: "隐藏元素" },
];

/**
 * 这一轮承诺整改的插件：它们的壳内分档直接判红。
 * 其余插件的同类写法属于历史欠账，只报「待整改」并在收口时按同一口径继续拆，
 * 免得门禁一上线就全仓飘红、谁都不看。
 */
const SHELL_SPLIT_TARGETS = new Set(["sites", "mail", "vault", "salary", "tasks"]);

/** 把注释内容抹成空格、把字符串拼接拼回一行，保持长度不变，方便按下标定位。 */
function flattenSource(text) {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, " "))
    .replace(/(["'])\s*\+\s*\1/g, (join) => " ".repeat(join.length));
}

/**
 * 扫 `[data-wb-ltN]` 与 `@container` 规则体，找出里面改结构的属性。
 * 只做单层规则体解析（够用且不会误伤嵌套 media），返回 { selector, label, at }。
 */
function scanStructuralBlocks(text) {
  const out = [];
  const flat = flattenSource(text);
  const patterns = [
    /:where\(\s*\[data-wb-lt\d+[^\]]*\]\s*\)[^{}]*/g,
    /@container[^{}]*/g,
  ];
  for (const pattern of patterns) {
    for (const head of flat.matchAll(pattern)) {
      const openAt = flat.indexOf("{", head.index + head[0].length - 1);
      if (openAt < 0) continue;
      const closeAt = matchBracket(flat, openAt);
      if (closeAt < 0) continue;
      const body = flat.slice(openAt, closeAt + 1);
      for (const rule of STRUCTURAL_RULES) {
        if (rule.re.test(body)) {
          const selector = (flat.slice(head.index, openAt).replace(/\s+/g, " ").trim() || "@container").slice(0, 90);
          out.push({ selector, label: rule.label, at: head.index });
          break;
        }
      }
    }
  }
  return out;
}

/** 从 position 处的 `[`、`{` 或 `(` 起做配对，返回闭合处的下标（跳过字符串里的括号）。 */
function matchBracket(text, from) {
  const open = text[from];
  const close = open === "[" ? "]" : open === "(" ? ")" : "}";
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
 * 断点数字只写在 packages/addons/lib/density-layout.cjs；入口里 `when: L.when("pad")` 引用的是
 * 本文件处 require 出来的阶梯实例。审计要按入口自己声明的 createLadder(...) 重建同一份阶梯，
 * 否则域偏差（如短屏 560）会被当成默认 420 去算矩阵。
 */
function ladderOf(source) {
  const declared = source.match(/\.createLadder\((\{[\s\S]*?\})\);/);
  if (!declared) return ladderModule.createLadder();
  try {
    return ladderModule.createLadder(new Function("return (" + declared[1] + ");")());
  } catch {
    return ladderModule.createLadder();
  }
}

/**
 * 从 client.src.cjs 抽 view 的 display 声明。
 * 一个视图对象形如 `{ id: "tasks", ... display: [...] }`，所以只要从 `display: [` 往前找最近的 `id: "..."`，
 * 就不会把前一个视图的 id 认成本视图的 id。
 * 同时记录该视图对象的「兜底 component」：宿主 resolveVariant 未命中任何变体时回落 view.component，
 * 它同样占据一个尺寸段，必须参与「同视图各变体组件互不相同」的比对——此前只比 display 数组内部，
 * 「compact 变体与兜底同组件」的假变体正好漏网（69 号设计稿附录发现的盲区）。
 */
function readDeclarations(source) {
  const out = [];
  for (const found of source.matchAll(/display:\s*\[/g)) {
    const openAt = found.index + found[0].length - 1;
    const closeAt = matchBracket(source, openAt);
    if (closeAt < 0) {
      out.push({ viewId: "(无法配对)", arrayText: "", variants: [], broken: true, fallbackComponent: null });
      continue;
    }
    const before = source.slice(0, openAt);
    const idMatches = [...before.matchAll(/id:\s*"([^"]+)"/g)];
    const viewId = idMatches.length ? idMatches[idMatches.length - 1][1] : "(未知视图)";
    // 兜底组件：display 之前、同一视图对象里最近的一个 component 引用（视图对象先写 component 再写 display；
    // 上一个视图的 display 数组结尾在它更前面，所以取到的仍是本视图的兜底）。
    const compMatches = [...before.matchAll(/component:\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)/g)];
    const fallbackComponent = compMatches.length ? compMatches[compMatches.length - 1][1] : null;
    const arrayText = source.slice(openAt, closeAt + 1);
    out.push({ viewId, arrayText, variants: parseVariants(arrayText, ladderOf(source)), fallbackComponent });
  }
  return out;
}

/** 解析 `[{ id, when, component }]`：谓词可以是字面量对象，也可以是共享阶梯的 `L.when("档位")`。 */
function parseVariants(arrayText, ladder) {
  const variants = [];
  for (const found of arrayText.matchAll(/\{\s*id:\s*"([^"]+)"/g)) {
    const objAt = found.index;
    const objEnd = matchBracket(arrayText, objAt);
    const body = objEnd > objAt ? arrayText.slice(objAt, objEnd + 1) : arrayText.slice(objAt);
    const whenLitAt = body.search(/when:\s*\{/);
    const whenCallAt = body.search(/when:\s*(?:Object\.assign\(\s*)?L\.when\(/);
    const whenAt = whenLitAt >= 0 ? whenLitAt : whenCallAt;
    // 组件引用允许成员表达式（statsView.TasksStatsView 这类再导出写法），不再只认裸标识符。
    const componentAt = /component:\s*([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*)/.exec(body);
    if (whenAt < 0 || !componentAt) {
      variants.push({ ok: false, raw: body.trim().slice(0, 80) });
      continue;
    }
    let when = null;
    try {
      if (whenLitAt >= 0) {
        const braceAt = body.indexOf("{", whenAt);
        const whenEnd = matchBracket(body, braceAt);
        if (whenEnd < 0) throw new Error("谓词没配对");
        // 字面量里也可能嵌 L.when("pad")（any/all 组合），同样在阶梯作用域里求值。
        when = new Function("L", "return (" + body.slice(braceAt, whenEnd + 1) + ");")(ladder);
      } else {
        // 复合形态 `Object.assign(L.when("pad"), { minWidth: 760 })` 要整段求值，不能只截 L.when(...)。
        const callAt = body.indexOf("L.when(", whenAt);
        const assignAt = body.lastIndexOf("Object.assign(", callAt);
        const start = assignAt >= whenAt - 20 && assignAt >= 0 ? assignAt : callAt;
        const parenEnd = matchBracket(body, body.indexOf("(", start));
        if (parenEnd < 0) throw new Error("谓词没配对");
        when = new Function("L", "return (" + body.slice(start, parenEnd + 1) + ");")(ladder);
      }
    } catch (error) {
      variants.push({ ok: false, raw: body.trim().slice(0, 80), error: String(error.message || error) });
      continue;
    }
    variants.push({ ok: true, id: found[1], when, component: componentAt[1] });
  }
  return variants;
}

/** 组件引用是否能在 client.src.cjs 里静态找到定义（裸标识符或成员表达式的末段）。 */
function componentDefined(source, ref) {
  const last = ref.split(".").pop();
  if (source.includes(`function ${last}`)) return true;
  if (new RegExp(`var ${last}\\s*=`).test(source)) return true;
  // 再导出的命名空间对象：`var statsView = require(...)` 之类在别处定义也算存在
  if (ref.includes(".") && new RegExp(`var ${ref.split(".")[0]}\\s*=`).test(source)) return true;
  return false;
}

/**
 * 逐个变体声明的通用校验：id 唯一、谓词非空、组件有定义、设备矩阵可达、
 * 兜底与各变体组件互不相同、同组 maxWidth 必须窄的后写、声明的视图 id 确实存在。
 * 插件视图与宿主内置页共用这一份——宿主页的声明也走同一个裁决器，没有理由少查。
 */
function checkDeclarations(name, source) {
  for (const decl of readDeclarations(source)) {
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
    if (!componentDefined(source, variant.component)) {
      problems.push(`${name}/${decl.viewId}/${variant.id}：组件 ${variant.component} 在 client.src.cjs 里找不到定义`);
    }
    // 可达性：设备矩阵里至少有一台命中这个变体
    const hit = matrix.some((device) =>
      engine.resolveVariant({ component: () => null, display: [{ id: variant.id, when: variant.when, component: () => null }] }, device).id === variant.id,
    );
    if (!hit) problems.push(`${name}/${decl.viewId}/${variant.id}：设备矩阵里没有任何一台命中，声明永不生效`);
  }
  if (decl.variants.length === 0) problems.push(`${name}/${decl.viewId}：display 数组为空，等于没声明`);
  // 一个尺寸段一个壳：多条变体（含未命中时的兜底组件）不许指向同一个组件。
  const componentOwner = new Map();
  if (decl.fallbackComponent) componentOwner.set(decl.fallbackComponent, "default（兜底）");
  for (const variant of decl.variants) {
    if (!variant.ok) continue;
    if (componentOwner.has(variant.component)) {
      problems.push(
        `${name}/${decl.viewId}：变体 "${componentOwner.get(variant.component)}" 与 "${variant.id}" 指向同一个组件 ${variant.component}；` +
          "一个尺寸段必须一个独立壳（VIEW_VARIANT_SHARED_COMPONENT）",
      );
    } else {
      componentOwner.set(variant.component, variant.id);
    }
  }
  // 同分变体按声明顺序覆盖（宿主 resolveVariant 用 >=），所以「同一组谓词键」里窄的必须后写。
  // 反着写不会报错，只会在窄屏上静默落回更宽的那一档——vault 0.9.3 就这么错过一次。
  const byKeySet = new Map();
  for (const variant of decl.variants) {
    if (!variant.ok) continue;
    const keys = Object.keys(variant.when).sort().join(",");
    if (!byKeySet.has(keys)) byKeySet.set(keys, []);
    byKeySet.get(keys).push(variant);
  }
  for (const [keys, group] of byKeySet) {
    if (group.length < 2 || keys !== "maxWidth") continue;
    const widths = group.map((variant) => variant.when.maxWidth);
    const descending = widths.every((width, index) => index === 0 || widths[index - 1] > width);
    if (!descending) {
      problems.push(
        `${name}/${decl.viewId}：变体 ${group.map((variant) => variant.id).join(" → ")} 的 maxWidth 顺序是 ` +
          `${widths.join(" → ")}；同分变体后写者胜，最窄的一档必须写在最后（VARIANT_ORDER_INVERTED）`,
      );
    }
  }
  // 声明的视图必须在 views 里注册（同一份 client.src 里出现该 id）
  if (!new RegExp(`id:\\s*"${decl.viewId}"`).test(source)) problems.push(`${name}：声明的视图 ${decl.viewId} 不在 views 列表里`);
}
}

const problems = [];
const notes = [];
const pendingShellSplit = [];
const matrix = JSON.parse(readFileSync(path.join(ROOT, "scripts/fixtures/device-matrix.json"), "utf8")).devices;

for (const name of addonNames()) {
  const entryFile = path.join(ADDONS, name, "client/client.src.cjs");
  if (!existsSync(entryFile)) continue;
  const source = readFileSync(entryFile, "utf8");
  const declarations = readDeclarations(source);
  const sources = walk(path.join(ADDONS, name, "client"));

  checkDeclarations(name, source);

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

  // 壳内不许分档：`[data-wb-ltN]` 与 `@container` 只准改像素（内边距/字号/图标/圆角/间距），
  // 出现改列数、改方向、折行、藏元素就说明该拆的壳没拆。确属控件级可见性（按钮/图标/caret）
  // 时在同一行写 `/* variant-audit-allow: 理由 */` 显式豁免，理由会被带进审计输出。
  for (const file of sources) {
    const text = readFileSync(file, "utf8");
    const rel = path.relative(ROOT, file);
    let deferred = 0;
    for (const hit of scanStructuralBlocks(text)) {
      const line = text.slice(Math.max(0, hit.at - 240), hit.at + 240);
      if (/variant-audit-allow/.test(line)) continue;
      if (!SHELL_SPLIT_TARGETS.has(name)) {
        deferred += 1;
        continue;
      }
      problems.push(
        `${rel}：${hit.selector} 里 ${hit.label}——这是壳内按宽度分档，应拆成独立变体与独立壳（VARIANT_SHELL_STRUCTURAL_RULE）`,
      );
    }
    if (deferred) pendingShellSplit.push(`${name}（${deferred} 处）`);
  }
}


// 宿主内置页的变体声明也要覆盖：`host-variants.cjs` 与插件 `client.src.cjs` 用同一份
// `resolveVariant`，所以同样校验 id、谓词、组件定义、设备矩阵可达与「一档一个壳」。
const HOST_VARIANTS_FILE = path.join(ROOT, "packages/shell/client/host/host-variants.cjs");
// 新增或改名宿主页壳文件时，必须把相对 `pages/` 的路径登记到这份清单里——下面「壳内不许自己
// 量宽度」的扫描只走这里列出的文件，漏登记不会报错，只会让违规写法悄悄漏过去
// （`automation-page.cjs` 当初用 `useShellWidth` 自量容器宽度，就是因为不在名单里没被拦住）。
const HOST_SHELL_FILES = [
  "host-variants.cjs",
  "home-narrow.cjs",
  "home-compact.cjs",
  "home-wide.cjs",
  "views-list.cjs",
  "views-narrow.cjs",
  "views-compact.cjs",
  "views-pad.cjs",
  "views-wide.cjs",
  "views-parts.cjs",
  "inventory-page.cjs",
  "data-page.cjs",
  "data-narrow.cjs",
  "data-compact.cjs",
  "data-pad.cjs",
  "data-wide.cjs",
  "host-data-parts.cjs",
  "queue-host.cjs",
  "queue-wide.cjs",
  "queue-narrow.cjs",
  "queue-compact.cjs",
  "queue-pad.cjs",
  "queue-short.cjs",
  "queue-cards.cjs",
  "queue-controller.cjs",
  "automation-page.cjs",
  "automation/shells/index.cjs",
  "automation/shells/narrow.cjs",
  "automation/shells/mid.cjs",
  "automation/shells/wide.cjs",
  "resources-host.cjs",
  "resources/narrow.cjs",
  "resources/compact.cjs",
  "roles/roles-narrow.cjs",
  "roles/roles-compact.cjs",
];
if (existsSync(HOST_VARIANTS_FILE)) {
  const hostSource = readFileSync(HOST_VARIANTS_FILE, "utf8");
  checkDeclarations("host", hostSource);
  // 宿主壳同样不许自己量宽度：形态只由 display 裁决，壳内读 props.variant。
  for (const file of HOST_SHELL_FILES) {
    const full = path.join(ROOT, "packages/shell/client", file);
    if (!existsSync(full)) continue;
    const text = readFileSync(full, "utf8");
    const rel = path.relative(ROOT, full);
    if (/\bwindow\.innerWidth\b|\bdocument\.documentElement\.clientWidth\b/.test(text)) {
      problems.push(`${rel}：宿主壳直接读视口宽度，形态应由 host-variants.cjs 裁决`);
    }
    if (/new\s+ResizeObserver\b/.test(text)) {
      problems.push(`${rel}：宿主壳自己 new ResizeObserver 量容器；宽度由 display.cjs 统一量`);
    }
    if (/display\s*\.\s*width\s*[<>]=?/.test(text)) {
      problems.push(`${rel}：宿主壳比较 display.width 做形态判断；改用变体声明与 props.variant`);
    }
  }
  const hostDecls = readDeclarations(hostSource);
  if (!hostDecls.length) problems.push("host：host-variants.cjs 里没有可识别的变体声明");
}

// 设备矩阵回归：把「每台设备上每个声明视图会挑到哪个变体」固定成基线，
// 谁改了谓词或设备矩阵，这里的差异会立刻显形——不用等真机才发现形态串了。
{
  const matrixPath = path.join(ROOT, "scripts/fixtures/device-matrix.json");
  const baselinePath = path.join(ROOT, "scripts/fixtures/display-baseline.json");
  const devices = JSON.parse(readFileSync(matrixPath, "utf8")).devices;
  const snapshot = {};
  function fillSnapshot(name, source) {
    for (const decl of readDeclarations(source)) {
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
  for (const name of addonNames()) {
    const file = path.join(ADDONS, name, "client/client.src.cjs");
    if (!existsSync(file)) continue;
    fillSnapshot(name, readFileSync(file, "utf8"));
  }
  if (existsSync(HOST_VARIANTS_FILE)) fillSnapshot("host", readFileSync(HOST_VARIANTS_FILE, "utf8"));
  if (process.argv.includes("--update-baseline")) {
    writeFileSync(baselinePath, JSON.stringify(snapshot, null, 2) + "\n");
    notes.push("已更新设备矩阵基线 scripts/fixtures/display-baseline.json");
  } else if (!existsSync(baselinePath)) {
    problems.push("缺少 scripts/fixtures/display-baseline.json；先跑 node scripts/audit/ui/audit-display-variants.mjs --update-baseline");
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

const payload = { problems, notes, pendingShellSplit, declarations: addonNames().reduce((acc, name) => {
  const file = path.join(ADDONS, name, "client/client.src.cjs");
  if (existsSync(file)) {
    const decls = readDeclarations(readFileSync(file, "utf8"));
    if (decls.length) acc[name] = decls.map((d) => ({ view: d.viewId, variants: d.variants.map((v) => (v.ok ? v.id : "(无法解析)")) }));
  }
  return acc;
}, {}) };

if (existsSync(HOST_VARIANTS_FILE)) {
  payload.hostDeclarations = readDeclarations(readFileSync(HOST_VARIANTS_FILE, "utf8")).map((d) => ({
    page: d.viewId,
    variants: d.variants.map((v) => (v.ok ? v.id : "(无法解析)")),
  }));
}

if (asJson) {
  console.log(JSON.stringify(payload, null, 2));
} else {
  for (const note of notes) console.log("[提示] " + note);
  for (const problem of problems) console.log("[问题] " + problem);
  if (pendingShellSplit.length) {
    console.log(`[待整改] 以下插件仍有壳内分档写法（历史欠账，按同一口径陆续拆壳）：${pendingShellSplit.join("、")}`);
  }
  const declared = Object.keys(payload.declarations);
  console.log(`[audit-display-variants] 已声明变体的插件：${declared.length ? declared.join("、") : "（暂无）"}`);
  const hostPages = (payload.hostDeclarations || []).map((item) => item.page);
  console.log(`[audit-display-variants] 已声明变体的宿主页：${hostPages.length ? hostPages.join("、") : "（暂无）"}`);
}
process.exit(problems.length ? 1 : 0);
