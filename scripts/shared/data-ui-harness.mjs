import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { createContext, runInContext } from "node:vm";
import { createReact } from "./react-shim.mjs";

export { createReact };

/**
 * 在 vm 沙箱里加载浏览器侧 CJS（视图/样式），用 deps 顶替外部依赖（如 require("react")）。
 * 相对路径依赖按需递归加载，与 esbuild 打包时的解析口径一致。
 */
export function loadCjs(entryFile, deps = {}, globals = {}, sharedCache) {
  // globals 用来补浏览器侧全局（document/navigator/定时器替身等），宿主数据页组件需要它们。
  const sandbox = createContext(Object.assign({
    console, Promise, Set, Map, WeakMap, JSON, Object, Array, String, Number, Boolean, URL,
    Error, RegExp, Date, Math, Symbol, parseInt, parseFloat, isNaN, isFinite, encodeURIComponent, decodeURIComponent,
    setTimeout, clearTimeout, setInterval, clearInterval,
  }, globals));
  // 传同一个 cache 就能跨 entry 共享模块实例：窄档「换壳不丢屏栈」要两个壳读到同一份 nav。
  const cache = sharedCache || new Map();
  function load(file) {
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} };
    cache.set(file, mod);
    const stubRequire = (name) => {
      if (Object.prototype.hasOwnProperty.call(deps, name)) return deps[name];
      if (name.startsWith(".")) return load(resolve(dirname(file), name));
      // lucide 图标：渲染断言只关心结构，图元给一个空组件即可（图标表按插件各自 require）。
      if (name.startsWith("lucide-react/")) return { default: function Icon() { return null; } };
      // react-dom 只在少数几处用来做 portal（如窄档顶栏的视图菜单）。垫片里没有真 DOM，
      // 所以给空对象：调用方的 createPortal 为 null，自动退回内联渲染，正好覆盖退化路径。
      if (name === "react-dom") return {};
      throw new Error("Unexpected runtime dependency: " + name);
    };
    runInContext(
      "(function (module, exports, require) {" + readFileSync(file, "utf8") + "\n})",
      sandbox,
    )(mod, mod.exports, stubRequire);
    return mod.exports;
  }
  return load(entryFile);
}
