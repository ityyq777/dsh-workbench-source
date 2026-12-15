/**
 * 悬停 / 焦点态主题闸门。
 *
 * 用户反馈「列表项悬停时跟主题不一致」，根因是各插件的 hover/focus 规则里混进了写死颜色
 * （灰色底 rgba(127,127,127,…)、蓝色焦点环 rgba(37,99,235,…)、浅红 #fef2f2 等），
 * 浅色主题下看不出问题，深色主题下就出现灰块、蓝环、亮白斑。
 *
 * 这个脚本扫插件与共享层的样式字符串，拦两类回退：
 *  A. hover / focus / focus-visible / active 规则里出现固定色（#hex、rgb(a)、hsl(a)）；
 *     `var(--token, #fallback)` 这种带兜底的写法放行，因为兜底色只在 token 缺失时才会用到。
 *  B. 输入类控件（input / select / textarea 选择器）写了 outline:none，但同一文件里没有任何
 *     :focus-visible 规则给出 outline 或 box-shadow 之外的替代焦点指示。
 *
 * C. 属性选择器的值必须是合法标识符或带引号：`[data-required=1]` 里的 `1` 以数字开头，
 *    不是合法标识符，整条规则会被 CSS 解析器静默丢弃（选择器不报错、样式就是不生效）。
 *    数字、布尔、带点或空格的取值一律写成 `[data-x="1"]`。
 *
 * 只做静态兜底扫描，不替代实机核对：布局与对比度仍然要人工在浅色/深色下看一眼。
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../..", import.meta.url));
const ADDONS = join(root, "packages", "addons");
const SHELL_CLIENT = join(root, "packages", "shell", "client");

/**
 * 要扫的文件：各插件客户端源码（含 client/ui、client/views 等子目录）+ 共享客户端库。
 * 进入 client 目录后整棵子树都算样式来源；lib 是共享层，只扫根目录。
 */
function collectFiles(dir, inClient = false, out = []) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      if (name === "node_modules" || name === "dist" || name === "test") continue;
      const nextInClient = inClient || name === "client";
      const atRoot = dir === ADDONS;
      if (nextInClient || atRoot || dir.endsWith(sep + "lib")) collectFiles(full, nextInClient, out);
      continue;
    }
    if (name.endsWith(".cjs") || name.endsWith(".js")) out.push(full);
  }
  return out;
}

/** 去掉注释：注释里用反引号举的写法示例不是真样式，别拿它当违规。 */
function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:\\])\/\/[^\n]*/g, "$1");
}

/** 从源码里取出字符串字面量（样式都是字符串拼出来的），避免把 JS 语法当 CSS 解析。 */
function stringLiterals(raw) {
  const source = stripComments(raw);
  const out = [];
  const re = /"((?:[^"\\]|\\.)*)"|'((?:[^'\\]|\\.)*)'|`((?:[^`\\]|\\.|\$(?!\{))*)`/g;
  let hit;
  while ((hit = re.exec(source))) out.push(hit[1] ?? hit[2] ?? hit[3] ?? "");
  return out;
}

const STATE_RE = /:(hover|focus|focus-visible|active)\b/i;
const ATTR_SEL_RE = /\[\s*([A-Za-z-]+)\s*=\s*([^\]"']*)\]/g;
const IDENT_RE = /^-?[A-Za-z_][A-Za-z0-9_-]*$/;

/** C. 属性选择器的值不是合法标识符、又没加引号（例如 `[data-required=1]`）。 */
function bareNonIdentAttr(blob) {
  const out = [];
  let hit;
  ATTR_SEL_RE.lastIndex = 0;
  while ((hit = ATTR_SEL_RE.exec(blob))) {
    const value = hit[2].trim();
    if (!value || IDENT_RE.test(value)) continue;
    out.push(`[${hit[1]}=${value}]`);
  }
  return out;
}
const VAR_RE = /var\((?:[^()]|\([^()]*\))*\)/g;
const FIXED_COLOR_RE = /#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(/;

function hasFixedColor(decls) {
  // 先抹掉 var(...)（连同兜底值）再找固定色，`var(--wb-accent,#2563eb)` 不算违规。
  return FIXED_COLOR_RE.test(decls.replace(VAR_RE, ""));
}

/**
 * 把文件里的字符串字面量拼成一段 CSS 再找规则：很多规则是跨字面量拼出来的
 * （`"...:hover{transform:none;"` 与下一行的 `"box-shadow:...}"`），逐条扫会漏掉。
 */
function rulesOf(file) {
  const blob = stringLiterals(readFileSync(file, "utf8")).join("");
  const rules = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let hit;
  while ((hit = re.exec(blob))) rules.push({ selector: hit[1].replace(/\s+/g, " ").trim(), decls: hit[2] });
  return rules;
}

const failures = [];
let ruleCount = 0;

const addonFiles = collectFiles(ADDONS);
const shellFiles = collectFiles(SHELL_CLIENT);

// C. 属性选择器的值没加引号又不是合法标识符，整条规则会被 CSS 解析器丢掉。
// 这一条对宿主客户端同样适用（宿主与共享层的样式字符串共用一套解析规则）。
for (const file of [...addonFiles, ...shellFiles]) {
  const rel = relative(root, file).split(sep).join("/");
  for (const bad of bareNonIdentAttr(stringLiterals(readFileSync(file, "utf8")).join(""))) {
    failures.push({
      file: rel,
      selector: bad,
      reason: '属性选择器的值不是合法标识符，整条规则会被 CSS 解析器静默丢弃；写成 [data-x="1"]',
    });
  }
}

// A/B 只扫插件与共享层：宿主底座的悬停态早有一套历史写法，不在本闸门的收口范围内。
for (const file of addonFiles) {
  const rel = relative(root, file).split(sep).join("/");
  const rules = rulesOf(file);
  ruleCount += rules.length;
  for (const { selector, decls } of rules) {
    if (STATE_RE.test(selector) && hasFixedColor(decls)) {
      failures.push({
        file: rel,
        selector,
        reason: "悬停/焦点态里出现固定色，深色主题下会与主题脱节；改用 var(--wb-*) 或 color-mix",
      });
    }
  }
  // B. 输入控件写了 outline:none，却没有任何 focus-visible 替代焦点环。
  const outlineNone = rules.filter((r) => /outline:\s*none/i.test(r.decls) && /(input|select|textarea)/i.test(r.selector));
  if (outlineNone.length) {
    const ring = rules.some(
      (r) => /:focus(-visible)?\b/i.test(r.selector) && /outline:\s*(?!none)|box-shadow:/i.test(r.decls),
    );
    if (!ring) {
      for (const rule of outlineNone) {
        failures.push({
          file: rel,
          selector: rule.selector,
          reason: "输入控件 outline:none 且同文件没有 :focus-visible 替代焦点环，键盘聚焦时看不见落点",
        });
      }
    }
  }
}

// ---- D. 页面底色契约：默认不透明，要透明由页面属主自己开（lib/page-surface.cjs） ----
{
  const require_ = createRequire(import.meta.url);
  const PageSurface = require_("../../../packages/addons/lib/page-surface.cjs");
  const fail = (selector, reason) => failures.push({ file: "packages/addons/lib/page-surface.cjs", selector, reason });
  // 最小 document 桩：属主页面只在挂载期碰 documentElement.dataset。
  const el = { dataset: {} };
  globalThis.document = { documentElement: el };
  if (PageSurface.current()) fail("current()", "初始状态应为不透明");
  PageSurface.apply(true);
  if (el.dataset[PageSurface.ATTR] !== "" || !PageSurface.current())
    fail("apply(true)", "透明必须靠在 <html> 上写出空值属性生效");
  const restore = PageSurface.mount(true);
  restore();
  if (PageSurface.current() || el.dataset[PageSurface.ATTR] !== undefined)
    fail("mount()", "卸载必须还原成不透明，否则会漏到下一个页面");
  PageSurface.apply(true);
  PageSurface.apply(true);
  PageSurface.apply(false);
  if (PageSurface.current()) fail("apply(false)", "关掉后必须清掉属性");
  if (PageSurface.ATTR !== "wbPageTransparent") fail("ATTR", "属性名是宿主样式与插件共用的契约");

  const css = readFileSync(join(SHELL_CLIENT, "styles", "styles.cjs"), "utf8");
  const rule = "html[data-wb-page-transparent] .wb-root{background:var(--dsw-alias-bg-base,transparent);backdrop-filter:none}";
  if (!css.includes(rule)) {
    fail("html[data-wb-page-transparent] .wb-root", "缺少插件页透明规则：只留主题 base 并去掉毛玻璃");
  }
  const rootRule = css.match(/\.wb-root\{[^}]*\}/);
  if (!rootRule || !rootRule[0].includes("--dsw-alias-bg-layer-2")) {
    fail(".wb-root", "默认不透明的页面仍要垫 layer-2");
  }
  // 只有「首页开关」与「插件显式接管」允许把底色改成只剩 base，别处再出现就是偷偷全站透明
  for (const match of css.matchAll(/\{[^}]*background:var\(--dsw-alias-bg-base,transparent\)[^}]*\}/g)) {
    const head = css.slice(css.lastIndexOf("\n", match.index) + 1, match.index).trim().replace(/^.*?"/, "").trim();
    if (!head.includes("wb-home-transparent") && !head.includes("data-wb-page-transparent")) {
      fail(head, "只有首页与插件显式接管能把底色改成只剩 base");
    }
  }
  // 首页的开关是宿主自己的配置项，不再有第二个全局页面透明配置项（用户明确否决）。
  // 宿主配置项已按域拆成 actions/host/host-config-*.ts（门面只做装配），所以整组一起读：
  // 断言语义不变——声明里必须有 ui.homeTransparent，且任何声明文件都不许出现第二个页面透明键。
  const hostConfigDir = join(root, "packages", "shell", "src", "actions", "host");
  const hostConfigSources = readdirSync(hostConfigDir)
    .filter((name) => /^host-config-[\w-]+\.ts$/.test(name))
    .sort()
    .map((name) => readFileSync(join(hostConfigDir, name), "utf8"))
    .join("\n");
  if (!hostConfigSources.includes('id: "ui.homeTransparent"')) fail("actions/host/host-config-*.ts", "首页透明开关必须由宿主配置项管理");
  if (hostConfigSources.includes("pageTransparent")) fail("actions/host/host-config-*.ts", "不能再加第二个全局页面透明配置项");
}

if (failures.length) {
  console.error(`THEME STATES FAIL：${failures.length} 处主题或选择器写法问题\n`);
  for (const item of failures) {
    console.error(`- ${item.file}\n  ${item.selector}\n  ${item.reason}`);
  }
  process.exit(1);
}

console.log(`THEME STATES PASS：扫描 ${ruleCount} 条样式规则，悬停/焦点态全部走主题 token，属性选择器写法合法。`);
