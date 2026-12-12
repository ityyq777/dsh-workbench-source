// 宿主侧描述符与视图出口的接线回归：量容器盒、写 CSS 上下文、按声明挑变体壳。
// 用 React 垫片在 node 里挂一次 ViewOutlet，断言渲染出的 data-wb-variant / data-wb-density，
// 不依赖真实浏览器（真实渲染核对看 addon-page-preview 与桌面端实机）。
import assert from "node:assert/strict";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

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
  const display = loadCjs("packages/shell/client/host/display.cjs", { react: rt.React }, globals);
  const outlet = loadCjs("packages/shell/client/chrome/view-outlet.cjs", { react: rt.React }, globals);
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

check("paint 四下安全区齐全，键盘高度只压 --wb-vh", () => {
  const env = makeEnv();
  env.document.documentElement.style = { setProperty(k, v) { this[k] = v; }, removeProperty(k) { delete this[k]; } };
  const { display } = loadShell(env);
  const el = { style: { setProperty(k, v) { this[k] = v; } }, dataset: {} };
  const facts = { width: 390, height: 844, aspect: 0.46, orientation: "portrait", pointer: "coarse", hover: false, platform: "web", safe: { top: 0, right: 21, bottom: 34, left: 21 } };
  display.paint(el, facts, { keyboard: 300 });
  assert.equal(el.style["--wb-safe-right"], "21px", "横屏刘海机的右侧缺口要下发");
  assert.equal(el.style["--wb-safe-left"], "21px", "左侧缺口要下发");
  assert.equal(el.style["--wb-vh"], "544px", "可见高度 = 844 - 键盘 300");
  assert.equal(env.document.documentElement.style["--wb-vw"], "390px", "根节点也要拿到变量（弹层走 Portal）");
  assert.equal(env.document.documentElement.style["--wb-safe-bottom"], "34px");
  display.paint(el, facts);
  assert.equal(el.style["--wb-vh"], "844px", "键盘收起后回到整屏高度");
});

check("padBox 把键盘高度加回去，描述符与换壳键都不变", () => {
  const { display } = loadShell(makeEnv());
  const variants = loadCjs("packages/addons/lib/display-variants.cjs", {});
  const base = { aspect: 0.46, orientation: "portrait", pointer: "coarse", hover: false, platform: "web", safe: { top: 0, right: 0, bottom: 34, left: 0 } };
  const normal = Object.assign({ width: 390, height: 844 }, base);
  const pressed = Object.assign({ width: 390, height: 544 }, base);
  const padded = display.padBox(pressed, 300);
  assert.equal(padded.height, 844, "加回键盘占用的 300");
  assert.equal(variants.displayCacheKey(padded), variants.displayCacheKey(normal), "键盘弹起不能让视图重挂");
  assert.equal(display.padBox(normal, 0), normal, "没有键盘时原样返回，不做多余对象分配");
});

check("keyboard 量键盘高度、识别输入框、写 --wb-kb", () => {
  const rt = createReact();
  const env = makeEnv();
  const keyboard = loadCjs("packages/shell/client/host/keyboard.cjs", { react: rt.React }, { window: env.window, document: env.document });
  assert.equal(keyboard.measureInset({ innerHeight: 844, visualViewport: { height: 844, offsetTop: 0 } }), 0, "没有键盘");
  assert.equal(keyboard.measureInset({ innerHeight: 844, visualViewport: { height: 544, offsetTop: 0 } }), 300, "键盘 300");
  assert.equal(keyboard.measureInset({ innerHeight: 844, visualViewport: { height: 800, offsetTop: 24 } }), 0, "地址栏伸缩不算键盘");
  assert.equal(keyboard.measureInset({ innerHeight: 844 }), 0, "没有 visualViewport 不猜");
  assert.equal(keyboard.isTextField({ tagName: "TEXTAREA" }), true);
  assert.equal(keyboard.isTextField({ tagName: "INPUT", type: "search" }), true);
  assert.equal(keyboard.isTextField({ tagName: "INPUT", type: "checkbox" }), false);
  assert.equal(keyboard.isTextField({ isContentEditable: true }), true);
  const root = { style: { map: {}, setProperty(k, v) { this.map[k] = v; }, removeProperty(k) { delete this.map[k]; } } };
  const doc = { documentElement: root };
  keyboard.setInset(320, doc);
  assert.equal(root.style.map["--wb-kb"], "320px");
  keyboard.setInset(0, doc);
  assert.equal(root.style.map["--wb-kb"], undefined, "键盘收起时移除变量，让 CSS 的 var(...,0px) 兜底");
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

console.log("host-display: 窄档顶栏");

check("窄档菜单项：当前视图打勾，点选走与页签相同的路由", () => {
  const wire = loadCjs("packages/shell/client/chrome/view-menu.cjs", {}, {});
  const hits = [];
  const views = [{ id: "list", title: "清单" }, { id: "stats", title: "统计" }];
  const items = wire.menuItems(
    { views, activeView: views[1], addonId: "wb-addon-tasks", lang: "zh", go: (next) => hits.push(next) },
    (title) => title,
  );
  assert.equal(items.length, 2, "每个视图一条");
  assert.equal(items[0].label, "清单");
  assert.equal(items[1].label, "✓ 统计", "当前视图打勾");
  items[0].onSelect();
  assert.deepEqual(hits, ["addon:wb-addon-tasks:list"], "与页签同一条路由，不另造协议");
});

check("菜单锚点按真视口夹边：320 宽不会挤到屏幕外", () => {
  const wire = loadCjs("packages/shell/client/chrome/view-menu.cjs", {}, {});
  const anchor = wire.anchorFor({ left: 300, top: 10, bottom: 40, width: 30, height: 30 }, 3, { width: 320, height: 640 });
  assert.ok(anchor.left + anchor.width <= 320 - 8 + 0.001, "右边界夹进视口，320 宽也不横向溢出");
  assert.equal(anchor.bottom, 42, "贴在触发器下沿 2px");
  const flipped = wire.anchorFor({ left: 10, top: 600, bottom: 630, width: 30, height: 30 }, 4, { width: 320, height: 640 });
  assert.ok(flipped.bottom + 4 * 38 + 12 <= 640 - 8 + 0.001, "下方放不下就翻到上方");
});

check("菜单挂载点：挂在最近的 .wb-root 上，不再留在顶栏里", () => {
  // 顶栏带 backdrop-filter，自己就是一个层叠上下文；菜单留在里面会被页面里的粘性日期条
  // （z-index 1/2）压住。所以 portal 容器必须是顶栏外面的 .wb-root，而不是触发器父节点。
  const wire = loadCjs("packages/shell/client/chrome/view-menu.cjs", {}, {});
  const mk = (cls, parent) => ({
    cls,
    parent,
    closest(sel) {
      const want = sel.replace(/^\./, "");
      let n = this;
      while (n) {
        if (String(n.cls || "").split(/\s+/).includes(want)) return n;
        n = n.parent;
      }
      return null;
    },
  });
  const root = mk("wb-root wb-immersive", null);
  const bar = mk("wb-immersive-bar", root);
  const wrap = mk("wb-view-menu", bar);
  const trigger = mk("wb-menu-btn", wrap);
  assert.equal(wire.menuHostFor(trigger), root, "容器是顶栏外面的 .wb-root（token 与固定定位包含块都在它上面）");
  assert.notEqual(wire.menuHostFor(trigger), bar, "不能退回顶栏：那正是被遮挡的层叠上下文");
  assert.equal(wire.menuHostFor({}), null, "拿不到 DOM 时返回 null，调用方退回内联渲染，不抛错");
  assert.equal(wire.menuHostFor(null), null);
});

check("壳层样式：窄档顶栏只排像素，标题不再由 @media 藏掉", () => {
  const css = loadCjs("packages/shell/client/styles/styles.cjs", { react: createReact().React }, {});
  assert.ok(css.includes(".wb-root .wb-immersive-bar.wb-bar-narrow"), "窄档顶栏走类名，不写 @media 改结构");
  assert.ok(css.includes(".wb-view-menu .wb-menu-btn"), "「⋯」触发器有自己的像素规则");
  assert.ok(css.includes("padding-bottom:var(--wb-kb,0px)"), "键盘高度只压整屏壳层下沿");
  assert.ok(css.includes("[data-wb-lt600] .wb-root .wb-immersive-main{padding-bottom:max(10px,var(--wb-safe-bottom,0px))}"), "安全区只留一层");
  assert.ok(!/\.wb-immersive-title\{display:none\}/.test(css), "标题显隐由 JS 决定，样式里不能再藏");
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
