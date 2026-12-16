/** 共享层测试垫片：给「加载 lib/client.js 产物」的测试补上 window.__WB_SHARED__。
 *
 * 插件产物里的相对共享控件引用在构建期被换成了读 `window.__WB_SHARED__` 的小壳
 * （见 scripts/build/build-addon-clients.mjs 的 sharedShimSource），浏览器里由宿主
 * packages/shell/client/host/shared-runtime.cjs 挂表。Node 侧的渲染测试没有宿主，就得自己挂一份：
 * 表里的条目取自 packages/addons/lib 的源码，用与预览脚本同一套 react 垫片加载，
 * 保证测试看到的共享控件与真宿主是同一份实现，而不是另写一套桩。
 */
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createContext, runInContext } from "node:vm";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

/**
 * 从 shared-runtime.cjs 读出参与外置的模块：短名 → 源文件绝对路径。
 * 文件位置以表里的 require 路径为准，共享件放 lib/ 还是 lib/client/ 测试都不必跟着改。
 */
export function sharedModuleFiles() {
  const dir = resolve(ROOT, "packages/shell/client/host");
  const src = readFileSync(resolve(dir, "shared-runtime.cjs"), "utf8");
  const block = src.slice(src.indexOf("var MODULES = {"), src.indexOf("var VERSION ="));
  const files = new Map();
  for (const m of block.matchAll(/"([a-z0-9-]+)":\s*require\("([^"]+)"\)/g)) {
    files.set(m[1], resolve(dir, m[2]));
  }
  return files;
}

/**
 * 造一张共享表：{ version, host, modules, installedAt }。
 * deps 用来顶替 react 一类外部依赖（传测试自己的垫片，渲染断言才看得见结构）。
 */
export function createSharedTable(deps = {}, globals = {}) {
  const version = Number(
    readFileSync(resolve(ROOT, "packages/shell/client/host/shared-runtime.cjs"), "utf8")
      .match(/var VERSION = (\d+);/)[1],
  );
  const sandbox = createContext(Object.assign({
    console, Promise, Set, Map, WeakMap, JSON, Object, Array, String, Number, Boolean,
    Error, RegExp, Date, Math, Symbol, parseInt, parseFloat, isNaN, isFinite,
    encodeURIComponent, decodeURIComponent, setTimeout, clearTimeout, setInterval, clearInterval,
  }, globals));
  const cache = new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} };
    cache.set(file, mod);
    const stubRequire = (name) => {
      if (Object.prototype.hasOwnProperty.call(deps, name)) return deps[name];
      if (name.startsWith(".")) return load(resolve(dirname(file), name));
      if (name.startsWith("lucide-react/")) return { default: function Icon() { return null; } };
      throw new Error("共享表测试垫片：不认识的依赖 " + name + "（" + file + "）");
    };
    runInContext(
      "(function (module, exports, require) {" + readFileSync(file, "utf8") + "\n})",
      sandbox,
    )(mod, mod.exports, stubRequire);
    return mod.exports;
  }
  const modules = {};
  for (const [name, file] of sharedModuleFiles()) modules[name] = load(file);
  return { version, host: "dsh-workbench", modules, installedAt: 0 };
}

/** 把共享表挂到给定全局对象（vm 沙箱的 window / globalThis）上，返回这张表。 */
export function installSharedTable(target, deps = {}, globals = {}) {
  const table = createSharedTable(deps, globals);
  target.__WB_SHARED__ = table;
  return table;
}
