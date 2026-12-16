#!/usr/bin/env node
// 构建宿主和业务插件客户端：将源模块与 lucide-react 图标打进各自单文件。
// 源码在 client/client.src.cjs（CommonJS 风格，require("react") 由 DSH 模块加载器提供），
// 产物 lib/client.js 是包在 window.__ModuleLoader__.load({ factory }) 里的单文件。
import { build } from "esbuild";
import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { listAddonNames } from "../shared/addons.mjs";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const require = createRequire(import.meta.url);

/**
 * 构建集合 = 真有客户端的插件（有 `client/client.src.cjs`）。
 * 不手写：automation 是兼容保留包、没有客户端，判据天然把它排除；将来新插件带了
 * client 就自动进构建，不用再回来改这份清单。
 */
const ADDONS = listAddonNames({ withClient: true });

function wrapper(id) {
  return {
    banner: {
      js: [
        "// 由 scripts/build/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。",
        "window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };",
        "window.__ModuleLoader__.load({",
        '  id: ' + JSON.stringify(id) + ",",
        "  factory: function (require) {",
        "    var module = { exports: {} };",
        "    var exports = module.exports;",
      ].join("\n"),
    },
    footer: {
      js: "    return module.exports;\n  },\n});",
    },
  };
}

// 懒加载 chunk 的包装与主包不同：DSH 的模块加载器用 `chunk` 字段把注册表键
// 定为 `<包名>/<文件名>`，`require.async("./client.xxx.js")` 才能命中。
// 官方 chunk（如 dsh-client-ui-sidebar-documentpreview 的 client.excel.js）就是这个形状。
function chunkWrapper(id, fileName) {
  return {
    banner: {
      js: [
        "// 由 scripts/build/build-addon-clients.mjs 生成；懒加载 chunk，请修改对应 client/chunks/*.chunk.cjs 后重新构建。",
        "window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };",
        "window.__ModuleLoader__.load({",
        '  id: ' + JSON.stringify(id) + ",",
        '  chunk: ' + JSON.stringify(fileName) + ",",
        "  factory: function (require) {",
        "    var module = { exports: {} };",
        "    var exports = module.exports;",
      ].join("\n"),
    },
    footer: {
      js: "    return module.exports;\n  },\n});",
    },
  };
}


// 统一约束：react 只能以 require("react") 的形式留给运行时。产物里一旦出现内联的 react
// 模块（node_modules/.pnpm/react@…），说明 external 名单被改坏或漏配，直接让构建失败。
function assertNoInlinedReact(file) {
  const text = readFileSync(file, "utf8");
  const inlined = text.match(/node_modules\/\.pnpm\/react@[^/]*\/node_modules\/react\//);
  if (inlined) throw new Error(relative(ROOT, file) + " 内联了 react：" + inlined[0]);
}

function assertReactExternal(file) {
  assertNoInlinedReact(file);
  const text = readFileSync(file, "utf8");
  if (text.indexOf('require("react")') < 0) throw new Error(relative(ROOT, file) + ' 没有通过 require("react") 取 React');
}

// 可选：--only=a,b 只重建指定插件（改一个小插件时不必把别人未提交的改动烘进产物）。
// 不带 --only 时按全量构建宿主 + 全部插件；带 --only 时宿主默认跳过，可用 --with-shell 带上。
const argv = process.argv.slice(2);
const onlyArg = argv.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean)) : null;
const withShell = !ONLY || argv.includes("--with-shell");
const names = ONLY ? ADDONS.filter((n) => ONLY.has(n)) : ADDONS;
if (ONLY) {
  const unknown = [...ONLY].filter((n) => ADDONS.indexOf(n) < 0);
  if (unknown.length) throw new Error("未知插件：" + unknown.join("，") + "；可选：" + ADDONS.join("，"));
}

// ── 输出根与产物清单 ───────────────────────────────────────────────────────
// 默认写回仓库（签入的 lib/client.js 就是交付物）。`--out-dir=<dir>` 把同一套产物按相同的
// packages/… 相对结构写到别处，`--manifest=<file>` 把实际产出的文件清单写成 JSON。
// 这两条只服务产物新鲜度闸门（scripts/verify/check-artifacts-fresh.mjs）：它用完全相同的
// 选项重建到临时目录再逐字节比对，所以 esbuild 选项必须留在这里、不能复制一份到闸门脚本里——
// 复制出去的那份迟早和这里漂移，闸门自己就成了假绿。
const outDirArg = argv.find((a) => a.startsWith("--out-dir="));
const OUT_ROOT = outDirArg ? resolve(ROOT, outDirArg.slice("--out-dir=".length)) : ROOT;
const manifestArg = argv.find((a) => a.startsWith("--manifest="));
const MANIFEST = manifestArg ? resolve(ROOT, manifestArg.slice("--manifest=".length)) : null;
/** 仓库相对路径 → 本次实际输出路径（默认就是仓库内原位置）。 */
const outPath = (relPath) => join(OUT_ROOT, relPath);
/** 本次真正写出的产物，按仓库相对路径记账，交付给 --manifest 与差异报告。 */
const produced = [];

// 外置成功后插件产物里不该再内联共享控件：既不许残留相对 lib 的 require，也必须出现查表 shim。
// 两个方向都断言，改坏任一端构建就红。路径要允许子目录（lib/client/xxx.cjs）——共享件
// 按功能分目录后，主包外置了却漏掉子目录的那几个，这条残留检查会整条失效。
const LEFTOVER_REQUIRE = /require\("\.\.?\/[^"]*lib\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.cjs"\)/;
// 产物里的中文必须是原字符：一旦 charset 被改回默认（ascii），所有中文文案又变成
// "\u8FD8\u6CA1\u6709\u5185\u5BB9"，签入仓库后等于不可维护。正则里的字符区间
// （[\u4e00-\u9fff]）本来就该写转义、且紧跟在 [ 或 - 后面，所以只拦「引号后直接跟中文转义」这一种形态。
const ESCAPED_CJK = /"\\u[4-9][0-9a-fA-F]{3}/;
function assertPlainChinese(file) {
  const hit = readFileSync(file, "utf8").match(ESCAPED_CJK);
  if (hit) {
    throw new Error(relative(ROOT, file) + " 又把中文写成了转义：" + hit[0] +
      "；检查 esbuild 选项里的 charset 是否还是 \"utf8\"");
  }
}

function assertSharedExternal(file, name) {
  const text = readFileSync(file, "utf8");
  if (text.indexOf("window.__WB_SHARED__") < 0) {
    throw new Error(relative(ROOT, file) + " 没有读 window.__WB_SHARED__，共享层外置没生效");
  }
  const leftover = text.match(LEFTOVER_REQUIRE);
  if (leftover) {
    throw new Error(relative(ROOT, file) + " 仍有相对共享控件引用：" + leftover[0] + "（该模块没进 SHARED_MODULES？）");
  }
  // 宿主产物必须读「本次构建的输出根」而不是仓库里的签入件：--out-dir 重建时仓库那份
  // 可能已经过期（共享表刚加过模块），拿它校验会让闸门卡在「旧宿主 + 新源码」上，
  // 报出一个与本次改动无关的缺模块错误。
  const hostFile = join(OUT_ROOT, "packages/shell/client/client.js");
  if (!existsSync(hostFile)) {
    throw new Error("找不到宿主产物 " + relative(ROOT, hostFile) + "：校验共享层需要本次构建先产出宿主 client.js");
  }
  const host = readFileSync(hostFile, "utf8");
  if (host.indexOf("window.__WB_SHARED__") < 0) {
    throw new Error("宿主 client.js 没有挂 window.__WB_SHARED__，" + name + " 会拿不到共享控件");
  }
  for (const mod of SHARED_MODULES) {
    if (host.indexOf(JSON.stringify(mod) + ":") < 0) {
      throw new Error("宿主共享表缺少模块 " + mod + "（" + name + " 可能用到）");
    }
  }
}

// 结构性断言：插件产物里不许内联「本该外置」的共享件。
// 体积预算与 LEFTOVER_REQUIRE 都抓不到这类回退——被 esbuild 解析掉的模块不会残留 require，
// 几个小文件内联进产物也顶不破预算。只有读 metafile 的输入清单才看得见「这棵树里到底有谁」。
// INLINE_ALLOWED 是存量欠账（还没搬进共享表的共享件）：列出来是为了让「还没共享」这件事
// 每次构建都看得见，而不是让它悄悄躺着；新代码不要再往里加，该进 SHARED_MODULES。
const INLINE_ALLOWED = new Set([
  "icons", // 图标表按插件保留：合成总表会把所有插件的图标打进每个包（AGENTS 红线）
  "body-mode",
  "body-styles",
  "card-density",
  "highlight",
  "section-fold",
  "state-panel",
  "view-props",
]);
const inlineDebt = new Map();
function assertSharedNotInlined(metafile, name) {
  const libRoot = join(ROOT, "packages/addons/lib");
  const inlined = [];
  for (const input of Object.keys(metafile?.inputs || {})) {
    const rel = relative(libRoot, resolve(ROOT, input));
    if (!rel || rel.startsWith("..") || !rel.endsWith(".cjs")) continue;
    const shortName = rel.split("/").pop().replace(/\.cjs$/, "");
    if (SHARED_MODULES.indexOf(shortName) >= 0) continue;
    if (INLINE_ALLOWED.has(shortName)) {
      inlineDebt.set(shortName, (inlineDebt.get(shortName) || 0) + 1);
      continue;
    }
    inlined.push(relative(ROOT, resolve(libRoot, rel)));
  }
  if (inlined.length) {
    throw new Error(name + " 内联了 packages/addons/lib 下的共享件：" + inlined.join("，") +
      "；放子目录也要进 SHARED_MODULES（不进表等于没共享）");
  }
}

// ── 共享层外置（window.__WB_SHARED__）────────────────────────────────────────
// packages/addons/lib 的共享控件原来被每个插件各打一份。DSH 给插件的 require 是固定表，
// 不能加 workbench 自己的模块名，所以由宿主挂 window.__WB_SHARED__
// （packages/shell/client/host/shared-runtime.cjs），这里用 onResolve/onLoad 把插件的相对导入
// 换成「查表」的小壳。缺模块一律显式抛错：宁可红屏并说清缺哪个，也不要静默白屏。
// 参与外置的共享模块短名（= 文件名去 .cjs）。必须与 packages/shell/client/host/shared-runtime.cjs
// 的 MODULES 完全一致：少一个插件侧 shim 会在运行期抛「表里缺模块」，多一个宿主白挂。
// icons.cjs 故意不在名单里——图标表按插件保留，合成总表会把所有插件图标打进每个包。
const SHARED_MODULES = [
  "body-copy",
  "body-id",
  "body-toggle",
  "button",
  "card-list",
  "client-base-styles",
  "client-common",
  "clipboard",
  "config-client",
  "date-picker",
  "date-picker-styles",
  "description",
  "disclosure",
  "disclosure-styles",
  "density-layout",
  "display-variants",
  "dropdown-select",
  "envelope",
  "filter-checklist",
  "filter-checklist-styles",
  "gestures",
  "host-env",
  "i18n",
  "icon-label",
  "icon-toggle",
  "inject-styles",
  "list-pager",
  "markdown",
  "number-field",
  "overlay",
  "page-surface",
  "panel-host",
  "query",
  "quick-menu",
  "scroll-strip",
  "search-picker",
  "secret-field",
  "sheet",
  "skeleton",
  "split-panel",
  "staged-dialog",
  "stats-charts",
  "stepper",
  "sticky-bar",
  "switch",
  "tag-filter",
  "toast",
  "vault-lock",
  "visual-tokens",
];

// 共享件按功能分目录后（lib/client/{envelope,host-env,i18n,query}.cjs），文件位置只在这张表里
// 写一次：这里按 require 的相对路径解析出绝对路径，不再手抄第二份。抄歪的表现不是报错，而是
// 「外置悄悄没生效、每个产物各内联一份」——那正是这次要堵的洞。
const SHARED_DIR = join(ROOT, "packages/shell/client/host");
function sharedModuleFiles() {
  const src = readFileSync(join(SHARED_DIR, "shared-runtime.cjs"), "utf8");
  const start = src.indexOf("var MODULES = {");
  const end = src.indexOf("\n};", start);
  if (start < 0 || end < 0) throw new Error("shared-runtime.cjs 里找不到 MODULES");
  const files = new Map();
  for (const m of src.slice(start, end).matchAll(/"([a-z0-9-]+)":\s*require\("([^"]+)"\)/g)) {
    files.set(m[1], resolve(SHARED_DIR, m[2]));
  }
  return files;
}

const SHARED_FILES = sharedModuleFiles();
{
  const missing = SHARED_MODULES.filter((n) => !SHARED_FILES.has(n));
  const extra = [...SHARED_FILES.keys()].filter((n) => SHARED_MODULES.indexOf(n) < 0);
  if (missing.length || extra.length) {
    throw new Error("共享表与 SHARED_MODULES 对不上：" +
      (missing.length ? "shared-runtime.cjs 的 MODULES 里没有 " + missing.join("，") + "；" : "") +
      (extra.length ? "这里的 SHARED_MODULES 少登记 " + extra.join("，") : ""));
  }
}

// 表版本：与 shared-runtime.cjs 的 VERSION 比对，防止宿主更新了共享层而插件产物是老的。
function sharedTableVersion() {
  const src = readFileSync(join(ROOT, "packages/shell/client/host/shared-runtime.cjs"), "utf8");
  const m = src.match(/var VERSION = (\d+);/);
  if (!m) throw new Error("shared-runtime.cjs 里找不到 VERSION");
  return Number(m[1]);
}

// 哪些插件走外置。默认全走（第 9 条任务之后的新常态）；--shared=tasks,mail 只让列出的走，
// --shared=none 全内联（排查用）；--inline=a,b 把个别插件退回内联。
const sharedArg = argv.find((a) => a.startsWith("--shared="));
const SHARED_ONLY = sharedArg ? sharedArg.slice("--shared=".length) : process.env.WB_SHARED_ADDONS || "";
const inlineArg = argv.find((a) => a.startsWith("--inline="));
const INLINE_ONLY = new Set((inlineArg ? inlineArg.slice("--inline=".length) : "").split(",").map((s) => s.trim()).filter(Boolean));
const SHARED_ADDONS = new Set(
  SHARED_ONLY === "none" ? [] : SHARED_ONLY === "all" || SHARED_ONLY === ""
    ? ADDONS.filter((n) => !INLINE_ONLY.has(n))
    : SHARED_ONLY.split(",").map((s) => s.trim()).filter((n) => n && !INLINE_ONLY.has(n)),
);

const TABLE_VERSION = sharedTableVersion();

function sharedShimSource(name) {
  const missTable = JSON.stringify("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：" + name + " 无法加载");
  const missModule = JSON.stringify("[wb-shared] 宿主共享表缺少模块 " + name + "，表版本 ");
  return [
    "// 构建期 shim：共享控件由宿主 window.__WB_SHARED__ 提供，不在插件产物里内联。",
    "var t = window.__WB_SHARED__;",
    "if (!t || !t.modules) throw new Error(" + missTable + ");",
    "if (t.version !== " + TABLE_VERSION + ") {",
    "  throw new Error(" + JSON.stringify("[wb-shared] 共享表版本不匹配：插件需要 v") + " + " + TABLE_VERSION + " + " + JSON.stringify("，宿主是 v") + " + t.version);",
    "}",
    "if (!Object.prototype.hasOwnProperty.call(t.modules, " + JSON.stringify(name) + ")) {",
    "  throw new Error(" + missModule + " + (t.version || \"?\"));",
    "}",
    "if (!t.firstUseAt) t.firstUseAt = (typeof performance !== \"undefined\" && performance.now ? performance.now() : Date.now());",
    "module.exports = t.modules[" + JSON.stringify(name) + "];",
  ].join("\n");
}

const sharedShimPlugin = {
  name: "wb-shared-modules",
  setup(build) {
    // 路径必须落在某个 lib/ 下，但目录层数不设限：共享件放在 lib/ 还是 lib/client/ 都要命中。
    // 之前写死 /(^|\/)lib\/[a-z0-9-]+\.cjs$/，子目录里的共享件全部漏掉，而且不报错；
    // 但也不能放开到「任意相对 .cjs」——插件自己就有 message/client/float/button.cjs 这种
    // 与共享件同名的本地模块，放太宽会把它们换成查表而炸在运行期。
    build.onResolve({ filter: /(^|\/)lib\/(?:[a-z0-9-]+\/)*[a-z0-9-]+\.cjs$/ }, (args) => {
      if (args.path.indexOf("../") !== 0 && args.path.indexOf("./") !== 0) return null;
      const name = args.path.split("/").pop().replace(/\.cjs$/, "");
      if (SHARED_MODULES.indexOf(name) < 0) return null;
      // 短名相同、文件不同（两个目录各有一份同名共享件）会把两份实现静默混成一份，
      // 产物里看不出来。只认共享表指向的那一份。
      const actual = resolve(args.resolveDir, args.path);
      if (actual !== SHARED_FILES.get(name)) {
        throw new Error("共享模块短名冲突：" + relative(ROOT, actual) + " 与共享表里的 " +
          relative(ROOT, SHARED_FILES.get(name)) + " 都叫 " + name + "，请改名或合并");
      }
      return { path: name, namespace: "wb-shared" };
    });
    build.onLoad({ filter: /.*/, namespace: "wb-shared" }, (args) => ({
      contents: sharedShimSource(args.path),
      loader: "js",
    }));
  },
};

// 产物字符集必须显式写 utf8：esbuild 默认 charset=ascii，会把代码里的中文全部写成
// "\u8FD8\u6CA1\u6709\u5185\u5BB9" 这种转义，而 lib/client.js 与宿主 client.js 都要签入仓库，
// 签进去以后没人读得懂，改文案只能靠猜。宿主与插件两处 build 都要带这条。
const CHARSET = "utf8";

const results = [];
const chunkResults = [];
const shellDir = join(ROOT, "packages/shell");
if (withShell) {
const SHELL_REL = "packages/shell/client/client.js";
const shellOut = outPath(SHELL_REL);
await build({
  entryPoints: [join(shellDir, "client/client.src.cjs")],
  outfile: shellOut,
  bundle: true, format: "cjs", platform: "browser", target: ["es2020"],
  charset: CHARSET,
  // react-dom 与 react-dom/client 由 DSH 共享模块表提供（18.3.1），不能打进产物：
  // 否则会内联一整份 development 构建，既白占体积又与宿主运行时版本错配。
  external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
  legalComments: "none", logLevel: "warning",
  ...wrapper("dsh-workbench"),
});
assertReactExternal(shellOut);
assertPlainChinese(shellOut);
produced.push({ package: "dsh-workbench", rel: SHELL_REL, outfile: shellOut });
results.push({ package: "dsh-workbench", version: require(join(shellDir, "package.json")).version });
}
for (const name of names) {
  const dir = join(ROOT, "packages/addons", name);
  const pkg = require(join(dir, "package.json"));
  const entry = join(dir, "client/client.src.cjs");
  const relOut = "packages/addons/" + name + "/lib/client.js";
  const outfile = outPath(relOut);
  const { banner, footer } = wrapper(pkg.name);
  const out = await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    write: true,
    format: "cjs",
    platform: "browser",
    target: ["es2020"],
    // metafile 只用来核对「产物里到底内联了哪些共享件」（assertSharedNotInlined）；
    // absWorkingDir 固定成仓库根，metafile 里的输入路径才是稳定可比对的形式。
    metafile: true,
    absWorkingDir: ROOT,
    // 中文按原字符落盘，别让 esbuild 转成 \uXXXX（见上面 CHARSET 的说明）。
    charset: CHARSET,
    // 同一份宿主共享模块表，插件客户端也走外置 react / react-dom。
    external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
    legalComments: "none",
    logLevel: "warning",
    // 版本号由构建注入，客户端注册、服务端注册都只认 package.json，不再手写字面量。
    define: { __ADDON_VERSION__: JSON.stringify(pkg.version) },
    // 走外置的插件：相对导入被换成读 window.__WB_SHARED__ 的小壳。
    plugins: SHARED_ADDONS.has(name) ? [sharedShimPlugin] : undefined,
    banner: { js: banner.js },
    footer: { js: footer.js },
  });
  const errors = out.errors?.length ?? 0;
  if (errors) throw new Error(name + " build failed");
  assertReactExternal(outfile);
  assertPlainChinese(outfile);
  assertSharedNotInlined(out.metafile, name);
  if (SHARED_ADDONS.has(name)) assertSharedExternal(outfile, name);
  results.push({ addon: name, package: pkg.name, version: pkg.wb?.addon?.version, outfile, shared: SHARED_ADDONS.has(name) });
  produced.push({ addon: name, package: pkg.name, rel: relOut, outfile });

  // 可选懒加载 chunk：wb.clientChunks 列出短名，源码放 client/chunks/<短名>.chunk.cjs，
  // 产物固定为 lib/client.<短名>.js。chunk 不参与主包预算（它不在首屏图里），
  // 但单独卡上限，避免有人把整棵依赖树塞进「懒加载」绕开主包闸门。
  for (const chunk of pkg.wb?.clientChunks || []) {
    if (!/^[a-z0-9][a-z0-9-]*$/.test(chunk)) {
      throw new Error(name + " 的 wb.clientChunks 短名不合法：" + chunk + "（只允许小写字母、数字、短横线）");
    }
    const chunkFile = "client." + chunk + ".js";
    const chunkEntry = join(dir, "client/chunks", chunk + ".chunk.cjs");
    const chunkRel = "packages/addons/" + name + "/lib/" + chunkFile;
    const chunkOutfile = outPath(chunkRel);
    const chunkWrap = chunkWrapper(pkg.name, chunkFile);
    await build({
      entryPoints: [chunkEntry],
      outfile: chunkOutfile,
      bundle: true,
      write: true,
      format: "cjs",
      platform: "browser",
      target: ["es2020"],
      charset: CHARSET,
      external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
      legalComments: "none",
      logLevel: "warning",
      // 懒加载 chunk 只承载第三方运行时（如 mermaid），不参与首屏，按可读性换体积没有意义；
      // 主包仍不 minify，中文字符串照旧按原字符落盘。
      minify: true,
      define: { __ADDON_VERSION__: JSON.stringify(pkg.version) },
      plugins: SHARED_ADDONS.has(name) ? [sharedShimPlugin] : undefined,
      banner: { js: chunkWrap.banner.js },
      footer: { js: chunkWrap.footer.js },
    });
    assertNoInlinedReact(chunkOutfile);
    assertPlainChinese(chunkOutfile);
    chunkResults.push({ addon: name, chunk: chunkFile, size: statSync(chunkOutfile).size });
    produced.push({ addon: name, chunk: chunkFile, rel: chunkRel, outfile: chunkOutfile });
  }
}

// 存量欠账一次说清：这些共享件还没进表，每个用到它的产物各内联一份。
if (inlineDebt.size) {
  const debt = [...inlineDebt.entries()].sort((a, b) => b[1] - a[1]).map(([n, c]) => n + "×" + c).join("，");
  console.log("[shared] 尚未外置的共享件（各产物自留一份）：" + debt);
}

// ── 体积预算：拦住「悄悄退回内联」────────────────────────────────────────────
// 插件客户端合计的体积是这条任务的核心指标：共享层外置后从 3.29MB 降到 2.25MB。
// 一旦某个插件的产物重新内联共享控件，体积会立刻弹回 3.2MB 以上，这里直接把构建判红，
// 而不是等人去看体积表。预算用 env 可调（WB_CLIENT_BUDGET_KB）。
// 历史实测表：0.35.x 窄屏二期（sites/mail/vault/salary 抽屉视图）约 2.47MB；
// 统计页三期（69 号）约 2.61MB；窄屏 v2 全量落地（14 域各拆三/四档独立壳）后实测 3615KB，
// 分域为 tasks 696 / vault 384 / devtools 384 / mail 332 / sites 300 / salary 240 / connector 204 /
// storage 196 / tags 188 / message 184 / contacts 184 / danmaku 176 / calendar 168（KB），
// 与各域复杂度成比例、无单域异常膨胀，属于真实功能增长而非共享控件回退（--shared 断言仍全绿）。
// 判红界线按 3615KB 实测 + 约 10% 余量定在 4.0MB；再涨就该查是不是有产物内联了共享控件。
const BUDGET_KB = Number(process.env.WB_CLIENT_BUDGET_KB || 4000);
{
  const sizes = [];
  for (const r of results) {
    if (!r.outfile) continue;
    sizes.push([r.addon, statSync(r.outfile).size]);
  }
  const totalKb = Math.round(sizes.reduce((a, [, n]) => a + n, 0) / 1024);
  // 只有「全量外置」的默认构建才卡预算：--shared=none / --inline= 是排查用的对照形态，
  // 本来就该是内联的大体积，卡住反而没法复现对照。
  if (SHARED_ADDONS.size === ADDONS.length && totalKb > BUDGET_KB) {
    const worst = sizes.sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([n, b]) => n + " " + Math.round(b / 1024) + "KB").join("，");
    throw new Error("插件客户端合计 " + totalKb + "KB，超过预算 " + BUDGET_KB + "KB（最大：" + worst +
      "）：检查是不是有产物又内联了共享控件（SHARED_MODULES / sharedShimPlugin）。");
  }
  console.log("[size] 插件客户端合计 " + totalKb + "KB（预算 " + BUDGET_KB + "KB）");
}

// 懒加载 chunk 的单文件上限：主包预算不统计它们，但「懒加载」不是无上限口袋。
// 默认 4MB 足够放一份完整 mermaid；真要超过，应重新评估是否该换渲染方案。
const CHUNK_BUDGET_KB = Number(process.env.WB_CLIENT_CHUNK_BUDGET_KB || 4096);
for (const r of chunkResults) {
  const kb = Math.round(r.size / 1024);
  if (kb > CHUNK_BUDGET_KB) {
    throw new Error(r.addon + " 的懒加载 chunk " + r.chunk + " 为 " + kb + "KB，超过单 chunk 预算 " + CHUNK_BUDGET_KB + "KB");
  }
  console.log("[size] 懒加载 chunk " + r.addon + "/" + r.chunk + " " + kb + "KB（上限 " + CHUNK_BUDGET_KB + "KB）");
}

// 产物清单：闸门据此知道「这套源码应该产出哪些文件」，不用在闸门里重抄一遍路径规则，
// 也就不会出现「构建改了产物名、闸门还在比对旧名字」这种静默失效。
if (MANIFEST) {
  writeFileSync(MANIFEST, JSON.stringify({ outDir: OUT_ROOT, files: produced }, null, 2) + "\n");
}

console.log(JSON.stringify({ ok: true, clients: results, chunks: chunkResults }, null, 2));
