// 宿主侧描述符与视图出口的接线回归：量容器盒、写 CSS 上下文、按声明挑变体壳。
// 用 React 垫片在 node 里挂一次 ViewOutlet，断言渲染出的 data-wb-variant / data-wb-density，
// 不依赖真实浏览器（真实渲染核对看 addon-page-preview 与桌面端实机）。
import assert from "node:assert/strict";
import { createReact, loadCjs } from "./data-ui-harness.mjs";

const failures = [];
function check(name, fn) {
  try {
    fn();
    console.log("  ✓ " + name);
  } catch (error) {
    failures.push({ name, error });
    console.log("  ✗ " + name + "\n    " + (error && error.message));
  }
}

/** 造一份「浏览器环境」替身：媒体查询、安全区探针、平台标识都由入参决定。 */
function makeEnv(options) {
  const env = options || {};
  const flags = {
    coarse: env.coarse === undefined ? true : env.coarse,
    hover: env.hover === undefined ? false : env.hover,
    none: Boolean(env.none),
  };
  const probe = { style: { cssText: "" }, setAttribute() {} };
  const documentStub = {
    documentElement: { dataset: { platform: env.platform || "web" }, clientWidth: 1280, clientHeight: 800 },
    createElement() { return probe; },
    body: { appendChild() {} },
    addEventListener() {},
    removeEventListener() {},
  };
  const windowStub = {
    matchMedia(text) {
      return {
        media: text,
        matches: text.includes("pointer: coarse") ? flags.coarse : text.includes("pointer: none") ? flags.none : text.includes("hover: hover") ? flags.hover : false,
        addEventListener() {},
        removeEventListener() {},
      };
    },
    getComputedStyle() {
      return { paddingTop: (env.safeTop || 0) + "px", paddingRight: "0px", paddingBottom: (env.safeBottom || 0) + "px", paddingLeft: "0px" };
    },
    addEventListener() {},
    removeEventListener() {},
  };
  return { window: windowStub, document: documentStub, userAgent: env.userAgent || "Mozilla/5.0" };
}

function loadShell(env) {
  const rt = createReact();
  const globals = {
    window: env.window,
    document: env.document,
    navigator: { userAgent: env.userAgent || "Mozilla/5.0" },
    ResizeObserver: function ResizeObserver() { this.observe = function () {}; this.disconnect = function () {}; },
    requestAnimationFrame(fn) { fn(); return 1; },
    cancelAnimationFrame() {},
  };
  const display = loadCjs("packages/shell/client/display.cjs", { react: rt.React }, globals);
  const outlet = loadCjs("packages/shell/client/view-outlet.cjs", { react: rt.React }, globals);
  return { rt, display, outlet };
}

/** 提供一个量得出宽高的容器节点（getBoundingClientRect 是真实测量入口）。 */
function boxRef(width, height) {
  const node = { getBoundingClientRect: () => ({ width, height }), clientWidth: width, clientHeight: height, style: {}, dataset: {} };
  return { node, ref: { current: node } };
}

console.log("host-display: 纯函数");

check("boxOf 读 getBoundingClientRect，缺失时退回 clientWidth", () => {
  const { display } = loadShell(makeEnv());
  const { node } = boxRef(390, 844);
  const box = display.boxOf(node);
  assert.equal(box.width, 390);
  assert.equal(box.height, 844);
  const fallback = display.boxOf({ clientWidth: 500, clientHeight: 300 });
  assert.equal(fallback.width, 500);
  assert.equal(fallback.height, 300);
});

check("envFacts 归一指针、悬停、平台与安全区", () => {
  const { display } = loadShell(makeEnv({ coarse: false, hover: true, platform: "darwin", safeBottom: 34 }));
  const facts = display.envFacts();
  assert.equal(facts.pointer, "fine");
  assert.equal(facts.hover, true);
  assert.equal(facts.platform, "darwin");
  assert.equal(facts.safe.top, 0);
  assert.equal(facts.safe.right, 0);
  assert.equal(facts.safe.bottom, 34);
  assert.equal(facts.safe.left, 0);
});

check("平台缺失时按 UA 兜底", () => {
  const env = makeEnv({ userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" });
  env.document.documentElement.dataset.platform = "";
  const { display } = loadShell(env);
  assert.equal(display.envFacts().platform, "ios");
});

check("paint 写变量与 data 属性，只碰 wb 前缀", () => {
  const { display } = loadShell(makeEnv());
  const el = { style: { setProperty(k, v) { this[k] = v; } }, dataset: {} };
  display.paint(el, { width: 390, height: 844, aspect: 0.46, orientation: "portrait", pointer: "coarse", hover: false, platform: "web", safe: { top: 0, right: 0, bottom: 34, left: 0 } });
  assert.equal(el.style["--wb-vw"], "390px");
  assert.equal(el.style["--wb-ar"], "0.46");
  assert.equal(el.style["--wb-safe-bottom"], "34px");
  assert.equal(el.dataset.wbPointer, "coarse");
  assert.equal(el.dataset.wbHover, "none");
  assert.equal(el.dataset.wbOrient, "portrait");
  // 宽度阶梯：存在即「可用宽度 < N」，CSS 侧只用 [data-wb-lt760] 这种存在式选择器，
  // 阈值只出现在宿主，插件与共享层不再写 @media(max-width)。
  assert.equal(el.dataset.wbLt420, "", "390px 满足 <420");
  assert.equal(el.dataset.wbLt480, "", "390px 满足 <480");
  assert.equal(el.dataset.wbLt760, "", "390px 满足 <760");
  assert.equal(el.dataset.wbLt1440, "", "390px 满足 <1440");
  assert.equal(el.dataset.wbCompact, "", "触控端必须标 compact");
  const wide = { style: { setProperty() {} }, dataset: {} };
  display.paint(wide, { width: 1280, height: 800, aspect: 1.6, orientation: "landscape", pointer: "fine", hover: true, platform: "web", safe: { top: 0, right: 0, bottom: 0, left: 0 } });
  assert.equal(wide.dataset.wbLt1180, undefined, "1280px 不满足 <1180");
  assert.equal(wide.dataset.wbLt1440, "", "1280px 满足 <1440");
  assert.equal(wide.dataset.wbCompact, undefined, "宽屏鼠标不标 compact");
});

check("densityOf：触控端一律 comfortable，只有够宽够高的桌面窗口才收紧", () => {
  const { display } = loadShell(makeEnv());
  assert.equal(display.densityOf(null), "comfortable", "没有描述符时用缺省档");
  assert.equal(display.densityOf({ pointer: "coarse", width: 1280, height: 800 }), "comfortable", "触控优先于尺寸：手指需要更大的点按目标");
  assert.equal(display.densityOf({ pointer: "coarse", width: 390, height: 844 }), "comfortable");
  assert.equal(display.densityOf({ pointer: "fine", width: 700, height: 900 }), "comfortable", "窗口不够宽就不收紧");
  assert.equal(display.densityOf({ pointer: "fine", width: 1280, height: 520 }), "comfortable", "矮窗也不收紧");
  assert.equal(display.densityOf({ pointer: "fine", width: 1280, height: 800 }), "compact");
  assert.equal(display.densityOf({ pointer: "fine", width: 2560, height: 1080 }), "compact");
});

console.log("host-display: 视图出口");

const Wide = function Wide() { return "wide"; };
const Compact = function Compact() { return "compact"; };
const Short = function Short() { return "short"; };
const viewOf = {
  id: "tasks",
  component: Wide,
  display: [
    { id: "org-compact", when: { pointer: "coarse" }, component: Compact },
    { id: "compact", when: { maxWidth: 759 }, component: Compact },
    { id: "short", when: { maxHeight: 560 }, component: Short },
  ],
};

/** 在渲染树里找带 data-view-id 的那层。 */
function slotOf(tree, viewId) {
  let found = null;
  (function walk(node) {
    if (!node || typeof node !== "object" || found) return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.props && node.props["data-view-id"] === viewId) { found = node; return; }
    const kids = node.children || (node.props && node.props.children) || [];
    (Array.isArray(kids) ? kids : [kids]).forEach(walk);
  })(tree);
  return found;
}

check("手机容器 → 命中 compact，并写出变体与密度属性", () => {
  const { rt, outlet } = loadShell(makeEnv({ coarse: true, hover: false }));
  const { ref } = boxRef(390, 844);
  const slot = slotOf(rt.mount(outlet, { view: viewOf, hostRef: ref, viewProps: { lang: "zh" } }), "tasks");
  assert.equal(slot.props["data-wb-variant"], "tasks.compact");
  assert.equal(slot.props["data-wb-density"], "comfortable");
});

check("桌面容器 → 无命中回落视图自身组件", () => {
  const { rt, outlet } = loadShell(makeEnv({ coarse: false, hover: true }));
  const { ref } = boxRef(1280, 800);
  const slot = slotOf(rt.mount(outlet, { view: viewOf, hostRef: ref, viewProps: { lang: "zh" } }), "tasks");
  assert.equal(slot.props["data-wb-variant"], "tasks.default");
  assert.equal(slot.props["data-wb-density"], "compact");
});

check("矮窗 → 命中 short（宽度够也按高度判）", () => {
  const { rt, outlet } = loadShell(makeEnv({ coarse: false, hover: true }));
  const { ref } = boxRef(1280, 520);
  const tree = rt.mount(outlet, { view: viewOf, hostRef: ref, viewProps: { lang: "zh" } });
  assert.equal(slotOf(tree, "tasks").props["data-wb-variant"], "tasks.short");
});

check("下发给插件的是 display/density/variant 三个事实，不含布局结论", () => {
  const { rt, outlet } = loadShell(makeEnv({ coarse: true, hover: false }));
  const { ref } = boxRef(390, 844);
  let seen = null;
  const Probe = function Probe(props) { seen = props; return "probe"; };
  const view = { id: "probe", component: Probe, display: [{ id: "tight", when: { maxWidth: 480 }, component: Probe }] };
  rt.mount(outlet, { view: view, hostRef: ref, viewProps: { lang: "zh", addonId: "wb-addon-tasks" } });
  assert.equal(seen.variant, "tight");
  assert.equal(seen.density, "comfortable");
  assert.equal(seen.display.width, 390);
  assert.equal(seen.display.pointer, "coarse");
  assert.equal(seen.addonId, "wb-addon-tasks", "原有 viewProps 必须原样透传");
  assert.equal(seen.isMobile, undefined, "宿主不给 isMobile 这类结论");
});

check("没有声明 display 的视图照旧渲染，标成 default", () => {
  const { rt, outlet } = loadShell(makeEnv());
  const { ref } = boxRef(1280, 800);
  const tree = rt.mount(outlet, { view: { id: "plain", component: Wide }, hostRef: ref, viewProps: {} });
  assert.equal(slotOf(tree, "plain").props["data-wb-variant"], "plain.default");
});

check("插件显式声明 density 时优先于推导值", () => {
  const { rt, outlet } = loadShell(makeEnv({ coarse: true, hover: false }));
  const { ref } = boxRef(390, 844);
  const tree = rt.mount(outlet, { view: { id: "dense", component: Wide, density: "spacious" }, hostRef: ref, viewProps: {} });
  assert.equal(slotOf(tree, "dense").props["data-wb-density"], "spacious");
});

if (failures.length) {
  console.error("\n失败 " + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + ": " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\n全部通过");
