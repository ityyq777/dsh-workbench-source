#!/usr/bin/env node
// 构建宿主和业务插件客户端：将源模块与 lucide-react 图标打进各自单文件。
// 源码在 client/client.src.cjs（CommonJS 风格，require("react") 由 DSH 模块加载器提供），
// 产物 lib/client.js 是包在 window.__ModuleLoader__.load({ factory }) 里的单文件。
import { build } from "esbuild";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = dirname(dirname(fileURLToPath(import.meta.url)));
const require = createRequire(import.meta.url);

const ADDONS = ["tasks", "tags", "sites", "storage", "message", "vault", "connector", "contacts", "calendar", "mail", "salary", "danmaku", "devtools"];

function wrapper(id) {
  return {
    banner: {
      js: [
        "// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。",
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


// 统一约束：react 只能以 require("react") 的形式留给运行时。产物里一旦出现内联的 react
// 模块（node_modules/.pnpm/react@…），说明 external 名单被改坏或漏配，直接让构建失败。
function assertReactExternal(file) {
  const text = readFileSync(file, "utf8");
  const inlined = text.match(/node_modules\/\.pnpm\/react@[^/]*\/node_modules\/react\//);
  if (inlined) throw new Error(relative(ROOT, file) + " 内联了 react：" + inlined[0]);
  if (text.indexOf('require("react")') < 0) throw new Error(relative(ROOT, file) + ' 没有通过 require("react") 取 React');
}

// 可选：--only=a,b 只重建指定插件（改一个小插件时不必把别人未提交的改动烘进产物）。
// 不带 --only 时按全量构建宿主 + 12 个插件；带 --only 时宿主默认跳过，可用 --with-shell 带上。
const argv = process.argv.slice(2);
const onlyArg = argv.find((a) => a.startsWith("--only="));
const ONLY = onlyArg ? new Set(onlyArg.slice("--only=".length).split(",").map((s) => s.trim()).filter(Boolean)) : null;
const withShell = !ONLY || argv.includes("--with-shell");
const names = ONLY ? ADDONS.filter((n) => ONLY.has(n)) : ADDONS;
if (ONLY) {
  const unknown = [...ONLY].filter((n) => ADDONS.indexOf(n) < 0);
  if (unknown.length) throw new Error("未知插件：" + unknown.join("，") + "；可选：" + ADDONS.join("，"));
}

// 外置成功后插件产物里不该再内联共享控件的实现。指纹用 client-common 工厂里的代码字面量
// （注释会被 esbuild 抹掉，样式类名各插件不一定用到，代码字面量最稳）。
const FINGERPRINT = "function createCommon(prefix)";
// 同时在产物里必须看到查表的 shim——两头都断言，改坏任一端构建就红。
function assertSharedExternal(file, name) {
  const text = readFileSync(file, "utf8");
  if (text.indexOf("window.__WB_SHARED__") < 0) {
    throw new Error(relative(ROOT, file) + " 没有读 window.__WB_SHARED__，共享层外置没生效");
  }
  if (text.indexOf(FINGERPRINT) >= 0) {
    throw new Error(relative(ROOT, file) + " 仍内联了 client-common（出现工厂实现 " + FINGERPRINT + "）");
  }
  const host = readFileSync(join(ROOT, "packages/shell/client/client.js"), "utf8");
  if (host.indexOf("window.__WB_SHARED__") < 0) {
    throw new Error("宿主 client.js 没有挂 window.__WB_SHARED__，" + name + " 会拿不到共享控件");
  }
}

// ── 共享层外置（window.__WB_SHARED__）────────────────────────────────────────
// packages/addons/lib 的共享控件原来被每个插件各打一份。DSH 给插件的 require 是固定表，
// 不能加 workbench 自己的模块名，所以由宿主挂 window.__WB_SHARED__
// （packages/shell/client/shared-runtime.cjs），这里用 onResolve/onLoad 把插件的相对导入
// 换成「查表」的小壳。缺模块一律显式抛错：宁可红屏并说清缺哪个，也不要静默白屏。
const SHARED_MODULES = ["client-common"];

// 哪些插件走外置：--shared=tasks,mail 或 WB_SHARED_ADDONS=tasks,mail。不给就全部内联，
// 等价于旧行为——分批迁移时才好逐个对比体积，也方便回退。
const sharedArg = argv.find((a) => a.startsWith("--shared="));
const SHARED_ADDONS = new Set(
  (sharedArg ? sharedArg.slice("--shared=".length) : process.env.WB_SHARED_ADDONS || "")
    .split(",").map((s) => s.trim()).filter(Boolean),
);

function sharedShimSource(name) {
  const missTable = JSON.stringify("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：" + name + " 无法加载");
  const missModule = JSON.stringify("[wb-shared] 宿主共享表缺少模块 " + name + "，表版本 ");
  return [
    "// 构建期 shim：共享控件由宿主 window.__WB_SHARED__ 提供，不在插件产物里内联。",
    "var t = window.__WB_SHARED__;",
    "if (!t || !t.modules) throw new Error(" + missTable + ");",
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
    build.onResolve({ filter: /(^|\/)lib\/[a-z0-9-]+\.cjs$/ }, (args) => {
      if (args.path.indexOf("../") !== 0 && args.path.indexOf("./") !== 0) return null;
      const name = args.path.split("/").pop().replace(/\.cjs$/, "");
      if (SHARED_MODULES.indexOf(name) < 0) return null;
      return { path: name, namespace: "wb-shared" };
    });
    build.onLoad({ filter: /.*/, namespace: "wb-shared" }, (args) => ({
      contents: sharedShimSource(args.path),
      loader: "js",
    }));
  },
};

const results = [];
const shellDir = join(ROOT, "packages/shell");
if (withShell) {
await build({
  entryPoints: [join(shellDir, "client/client.src.cjs")],
  outfile: join(shellDir, "client/client.js"),
  bundle: true, format: "cjs", platform: "browser", target: ["es2020"],
  // react-dom 与 react-dom/client 由 DSH 共享模块表提供（18.3.1），不能打进产物：
  // 否则会内联一整份 development 构建，既白占体积又与宿主运行时版本错配。
  external: ["react", "react/jsx-runtime", "react-dom", "react-dom/client"],
  legalComments: "none", logLevel: "warning",
  ...wrapper("dsh-workbench"),
});
assertReactExternal(join(shellDir, "client/client.js"));
results.push({ package: "dsh-workbench", version: require(join(shellDir, "package.json")).version });
}
for (const name of names) {
  const dir = join(ROOT, "packages/addons", name);
  const pkg = require(join(dir, "package.json"));
  const entry = join(dir, "client/client.src.cjs");
  const outfile = join(dir, "lib/client.js");
  const { banner, footer } = wrapper(pkg.name);
  const out = await build({
    entryPoints: [entry],
    outfile,
    bundle: true,
    write: true,
    format: "cjs",
    platform: "browser",
    target: ["es2020"],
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
  if (SHARED_ADDONS.has(name)) assertSharedExternal(outfile, name);
  results.push({ addon: name, package: pkg.name, version: pkg.wb?.addon?.version, outfile, shared: SHARED_ADDONS.has(name) });
}

console.log(JSON.stringify({ ok: true, clients: results }, null, 2));
