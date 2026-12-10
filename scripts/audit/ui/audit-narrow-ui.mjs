/**
 * 窄屏（≤760px）布局静态核对：找出会被固定宽度撑破的规则，以及没有窄屏收口的组件。
 *
 * 只做静态扫描，不渲染页面；真实观感仍要用预览页 + 无头 Chrome 截图确认。
 * 用法：node scripts/audit/ui/audit-narrow-ui.mjs [--json]
 * 退出码：发现“必须处理”的问题时为 1。
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const argRoot = process.argv.indexOf("--root");
const ROOT =
  argRoot > -1 ? path.resolve(process.argv[argRoot + 1]) : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const ADDONS = path.join(ROOT, "packages/addons");

const NARROW_LIMIT = 760;
/**
 * 宽屏媒体块的判定上限：≤960px 的媒体块通常就是「窄屏之前那一档」的收口
 * （mail 在 900px 把双栏改成单列、sites 在 860px 折叠侧栏）。
 * 覆盖率只看类名是否出现在这类媒体块里——它只能证明「作者想过窄屏」，
 * 不能证明收口足够，所以仍需预览截图复核。
 */
const COVER_LIMIT = 960;
/** 单个盒子允许的最大固定宽度：超过它，390px 视口就必然溢出（还要扣掉两侧留白）。 */
const WIDTH_BUDGET = 340;
/** 表格在窄屏被强制的最小宽度属于「必须按列裁剪」而不是横滑兜底。 */
const TABLE_MIN_BUDGET = 420;

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name === "lib") continue;
    // 构建产物是拼接压缩后的 bundle，扫描它只会得到一堆假阳性（源码才是唯一事实）。
    if (name === "client.js" || name.endsWith(".min.js")) continue;
    const full = path.join(dir, name);
    const st = statSync(full);
    if (st.isDirectory()) walk(full, out);
    else if (name.endsWith(".cjs") || name.endsWith(".js") || name.endsWith(".mjs")) out.push(full);
  }
  return out;
}

/** 把文件里的 CSS 字符串字面量拼起来，去掉 JS 包装，便于按规则扫描。 */
function cssText(file) {
  const raw = readFileSync(file, "utf8");
  const strings = raw.match(/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g) || [];
  return strings.map((s) => s.slice(1, -1)).join("\n");
}

/** 收集所有 @media 块（含嵌套花括号的简化处理）与其中的选择器文本。 */
function mediaBlocks(css) {
  const blocks = [];
  const re = /@media[^{]*\{/g;
  let m;
  while ((m = re.exec(css))) {
    const start = m.index + m[0].length;
    let depth = 1;
    let i = start;
    while (i < css.length && depth > 0) {
      if (css[i] === "{") depth++;
      else if (css[i] === "}") depth--;
      i++;
    }
    const head = m[0].slice(0, -1).trim();
    const limit = narrowLimit(head);
    blocks.push({ head, limit, body: css.slice(start, i - 1) });
  }
  return blocks;
}

function narrowLimit(head) {
  const hit = /max-width\s*:\s*(\d+)px/.exec(head);
  if (!hit) return null;
  return Number(hit[1]);
}

/** 选择器里出现的类名，用于判断某条规则在窄屏媒体块里是否有收口。 */
function classesIn(text) {
  const set = new Set();
  for (const m of text.matchAll(/\.([a-zA-Z0-9_-]+)/g)) set.add(m[1]);
  return set;
}

const IGNORE_CLASS = /(?:^|[-_])(sr-only|visually-hidden)$/;

function auditFile(file) {
  const css = cssText(file);
  if (!css.includes("{") || !css.includes("}")) return [];
  const blocks = mediaBlocks(css);
  const narrowClasses = new Set();
  for (const b of blocks) {
    if (b.limit !== null && b.limit <= COVER_LIMIT) {
      for (const c of classesIn(b.body)) narrowClasses.add(c);
    }
  }
  // 窄档收口现在主要写在宿主阶梯属性上（`:where([data-wb-lt760]) .x{…}`）与
  // 形态标记类上（`.wbt-compact .x{…}`），两者都算「这个类有窄档收口」。
  for (const m of css.matchAll(/:where\(\[data-wb-lt(\d+)\]\)([^{}]*)\{/g)) {
    if (Number(m[1]) > COVER_LIMIT) continue;
    for (const c of classesIn(m[2])) narrowClasses.add(c);
  }
  for (const m of css.matchAll(/([^{}]*\[class\*?="-?compact"\][^{}]*|[^{}]*\.\w*-compact[^{}]*)\{/g)) {
    for (const c of classesIn(m[1])) narrowClasses.add(c);
  }
  // 规则本身（不在 media 里）也要看：media 外的固定宽度才是窄屏溢出的元凶。
  const outside = css.replace(/@media[^{]*\{/g, "@media-disabled{");
  const issues = [];
  const declRe = /([^{}]+)\{([^{}]*)\}/g;
  let m;
  while ((m = declRe.exec(outside))) {
    const selector = m[1].trim();
    const body = m[2];
    if (selector.startsWith("@")) continue;
    // 带 max-width 兜底的固定宽度（如 width:560px;max-width:96vw）不会撑破窄屏，跳过。
    if (/max-width\s*:\s*(?:\d+(?:\.\d+)?(?:%|vw)|calc\()/.test(body) || /width\s*:\s*min\(/.test(body)) {
      // 仅当 max-width 不是固定像素值时才认为安全
      if (!/max-width\s*:\s*\d+px/.test(body)) continue;
    }
    // 两列以上的固定栅格：把 minmax(240px,…) 与裸 px 轨道加起来，超过预算就算问题。
    const grid = /grid-template-columns\s*:\s*([^;}]+)/.exec(body);
    if (grid) {
      const tracks = grid[1].split(/\s+/).filter(Boolean);
      const fixed = tracks.reduce((sum, t) => {
        const px = /^minmax\((\d+)px/.exec(t) || /^min\((\d+)px/.exec(t) || /^(\d+)px$/.exec(t);
        return sum + (px ? Number(px[1]) : 0);
      }, 0);
      const classes = [...classesIn(selector)].filter((c) => !IGNORE_CLASS.test(c));
      const covered = classes.some((c) => narrowClasses.has(c));
      if (fixed > WIDTH_BUDGET && classes.length && !covered) {
        issues.push({
          file: path.relative(ROOT, file),
          selector,
          value: fixed,
          kind: "grid-columns",
        });
      }
    }
    const minW = /min-width\s*:\s*(\d+)px/.exec(body);
    const fixW = /(?<!min-|max-)width\s*:\s*(\d+)px/.exec(body);
    const value = minW ? Number(minW[1]) : fixW ? Number(fixW[1]) : null;
    if (value === null) continue;
    const classes = [...classesIn(selector)].filter((c) => !IGNORE_CLASS.test(c));
    if (!classes.length) continue;
    const isTable = /table/.test(selector);
    const budget = isTable ? TABLE_MIN_BUDGET : WIDTH_BUDGET;
    if (value <= budget) continue;
    // 同一元素在别的规则里用 vw/% 收过 max-width 时（如 .wbt-modal.wide 继承
    // .wbt-modal 的 max-width:96vw），固定宽度不会真实溢出。
    const capped = classes.some((c) =>
      new RegExp("\\." + c + "[^{}]*\\{[^}]*max-width\\s*:\\s*[^;}]*vw").test(css),
    );
    if (capped) continue;
    const covered = classes.some((c) => narrowClasses.has(c));
    if (covered) continue;
    issues.push({
      file: path.relative(ROOT, file),
      selector,
      value,
      kind: isTable ? "table-min-width" : minW ? "min-width" : "width",
    });
  }
  return issues;
}

/**
 * 按视口猜剩余高度：`calc(100vh - 260px)` 这类写法在移动端浏览器地址栏收放、
 * 宿主顶栏高度变化时都会算错，而且与「滚动只在叶子」的范围链冲突。
 * 唯一允许的 100vh 是页面根上的 `height:100vh;height:100dvh` 兜底对。
 */
const VH_ALLOW = /height\s*:\s*100vh\s*;\s*height\s*:\s*100dvh/;

function auditViewportGuess(file) {
  const out = [];
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (!line.includes("100vh")) return;
    if (VH_ALLOW.test(line)) return;
    // 注释里提到 100vh 是在解释规矩，不是规矩本身。
    if (/^\s*(\/\/|\*|\/\*)/.test(line)) return;
    out.push({
      file: path.relative(ROOT, file),
      selector: "line " + (index + 1),
      value: 0,
      kind: "viewport-guess",
    });
  });
  return out;
}

/**
 * 视口断点只准出现在宿主：插件与共享层用宿主写下的 `[data-wb-ltN]`（可用宽度 < N）表达窄档。
 * 两边都写断点，就会出现「宿主按 760 压单列、插件按 900 又展开」这种互相打架的样式。
 */
function auditViewportMedia(file) {
  const out = [];
  const css = cssText(file);
  const re = /@media([^{]*)\{/g;
  let m;
  while ((m = re.exec(css))) {
    const head = m[1];
    if (/prefers-/.test(head)) continue;
    if (!/(max|min)-width\s*:\s*\d+px/.test(head)) continue;
    out.push({ file: path.relative(ROOT, file), selector: "@media" + head.trim(), value: 0, kind: "viewport-media" });
  }
  return out;
}

/**
 * 「唯一滚动层」契约的两半，静态核对：
 *
 * A. 宿主必须给视图根留滚动兜底。范围链把 `.wb-view-host` 与各层容器压成 `overflow:hidden`，
 *    滚动权下放给视图内部；若宿主没给视图根兜底，以裸根节点渲染的视图（既没有 overflow:auto、
 *    内部也没有滚动元素）内容一超出就被裁掉且滚不动——2026-12-06 那批回归就是这么来的。
 * B. 自称管滚动的视图根（`.<x>-root` / `.<x>-page` 这类根类声明 `overflow:hidden`）必须另有
 *    滚动槽（插件里某个类声明 `overflow:auto`），否则内容同样滚不动。
 *
 * 只做形状检查，不判断「滚得对不对」：真实观感仍靠预览页 + 无头浏览器截图。
 */
const ROOT_CLASS = /^\.([a-z][a-z0-9-]*)-(root|page|stats|wrap)$/i;
const SHELL_FALLBACK = /\.wb-view-host>:where\(\*\)\{[^}]*overflow\s*:\s*(?:auto|scroll)/;

/** A：宿主视图宿主容器必须给视图根留一个能滚的槽位。 */
function auditViewRootFallback(file) {
  if (!file.endsWith(path.join("shell", "client", "styles.cjs"))) return [];
  const css = cssText(file);
  if (SHELL_FALLBACK.test(css)) return [];
  return [{ file: path.relative(ROOT, file), selector: ".wb-view-host>*", value: 0, kind: "view-root-fallback" }];
}

/**
 * A 的另一半：面板栈底座是「视图宿主」的替代层（`.wbpanel-host{display:contents}` 把它提升成
 * 外层 flex 布局的直接子项），被面板栈包住的视图换成了底座的直接子节点，命中不到
 * `.wb-view-host>:where(*)`。底座若只给 `overflow:hidden` 不给子节点滚动槽，
 * 窄档统计页这类「裸根视图 + 面板栈」的内容一超高就整块被裁、页面滚不动。
 */
const PANEL_FALLBACK = /\.wbpanel-base>:where\(\*\)\{[^}]*overflow\s*:\s*(?:auto|scroll)/;

function auditPanelBaseFallback(file) {
  if (!file.endsWith(path.join("addons", "lib", "panel-host-styles.cjs"))) return [];
  if (PANEL_FALLBACK.test(cssText(file))) return [];
  return [{ file: path.relative(ROOT, file), selector: ".wbpanel-base>*", value: 0, kind: "panel-base-fallback" }];
}

/** B：声明 overflow:hidden 的视图根，插件里必须真有一个滚动槽。 */
function auditPluginScroll(file, pluginCss) {
  // 「滚动槽」不只是出现 overflow:auto：它还得是个被限高的盒子（flex:1 / min-height:0 / height），
  // 否则可能只是横向滚动的表格外框，竖向照样滚不动。
  const hasSlot = /\{[^}]*(?:flex\s*:\s*1|min-height\s*:\s*0|height\s*:\s*(?:100%|auto|100vh|100dvh))[^}]*overflow(?:-y)?\s*:\s*(?:auto|scroll)|\{[^}]*overflow(?:-y)?\s*:\s*(?:auto|scroll)[^}]*(?:flex\s*:\s*1|min-height\s*:\s*0|height\s*:\s*(?:100%|auto|100vh|100dvh))/i.test(
    pluginCss,
  );
  const out = [];
  for (const m of cssText(file).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const selector = m[1].trim();
    const body = m[2];
    if (selector.startsWith("@") || /[,>+~\s:[\]]/.test(selector)) continue;
    if (!ROOT_CLASS.test(selector)) continue;
    if (!/overflow\s*:\s*hidden/.test(body)) continue;
    out.push({
      file: path.relative(ROOT, file),
      selector,
      value: 0,
      kind: hasSlot ? null : "root-clips-scroll",
    });
  }
  return out.filter((it) => it.kind);
}

const files = [];
for (const plugin of readdirSync(ADDONS)) {
  const dir = path.join(ADDONS, plugin, "client");
  try {
    walk(dir, files);
  } catch {
    /* 插件没有 client 目录 */
  }
}

// 宿主外壳同样受范围链约束，单独扫一遍 packages/shell/client。
const shellDir = path.join(ROOT, "packages/shell/client");
let shellFiles = [];
try {
  shellFiles = walk(shellDir);
} catch {
  /* 没有宿主客户端目录（例如只装了插件） */
}

// 每个插件的整包 CSS：视图根的滚动槽可能写在另一个文件里（styles.cjs / client.src.cjs）。
const pluginCss = new Map();
for (const file of files) {
  const plugin = file.split(path.sep).slice(-3)[0];
  pluginCss.set(plugin, (pluginCss.get(plugin) || "") + "\n" + cssText(file));
}

const issues = files
  .flatMap(auditFile)
  .concat(files.flatMap(auditViewportMedia))
  .concat(files.concat(shellFiles).flatMap(auditViewportGuess))
  .concat(files.flatMap((file) => auditPluginScroll(file, pluginCss.get(file.split(path.sep).slice(-3)[0]) || "")))
  .concat(shellFiles.flatMap(auditViewRootFallback))
  .concat(auditPanelBaseFallback(path.join(ADDONS, "lib", "panel-host-styles.cjs")));
const byPlugin = new Map();
for (const it of issues) {
  const plugin = it.file.split("/")[2] || "-";
  if (!byPlugin.has(plugin)) byPlugin.set(plugin, []);
  byPlugin.get(plugin).push(it);
}

if (process.argv.includes("--json")) {
  console.log(JSON.stringify({ issues }, null, 2));
} else if (!issues.length) {
  console.log("NARROW UI AUDIT PASS: 没有发现超出窄屏预算的固定宽度");
} else {
  for (const [plugin, list] of [...byPlugin].sort()) {
    console.log(`\n${plugin}（${list.length}）`);
    for (const it of list) {
      console.log(`  ${it.kind} ${it.value}px  ${it.selector}`);
      console.log(`    ${it.file}`);
    }
  }
}
process.exit(issues.length ? 1 : 0);
