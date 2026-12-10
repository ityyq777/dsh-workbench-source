// 手势原语回归：三个裁决的边界 + 三个 hook 接到假指针事件上真的会触发。
// 纯函数部分不碰 DOM；hook 部分用迷你 React 垫片挂一次组件，事件用手写的指针对象调用。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createReact } from "../../shared/data-ui-harness.mjs";

// 迷你 React 的 hook 槽位是实例级的：一个组件树一个实例，不能跨用例复用。
const G = (await import("../../../packages/addons/lib/gestures.cjs")).default;
const require = createRequire(import.meta.url);

const failures = [];
async function check(name, fn) {
  try {
    await fn();
    console.log("  ✓ " + name);
  } catch (error) {
    failures.push({ name, error });
    console.log("  ✗ " + name + "\n    " + (error && error.message));
  }
}
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** 造一个指针事件：只带判定用到的字段。 */
function pointer(x, y, extra) {
  return Object.assign({ clientX: x, clientY: y, pointerType: "touch", button: 0 }, extra || {});
}

await check("长按裁决：够久且没动才算，先滑走就取消", () => {
  assert.equal(G.longPressDecision({ elapsed: 500, moved: 0 }), true);
  assert.equal(G.longPressDecision({ elapsed: 499, moved: 0 }), false, "不到 500ms 不算");
  assert.equal(G.longPressDecision({ elapsed: 900, moved: 40 }), false, "滑走了就不算长按");
  assert.equal(G.longPressDecision({ elapsed: 900, moved: 40, ms: 200, tolerance: 60 }), true, "阈值可覆盖");
});

await check("下拉裁决：不在顶部、反向、未到阈值都不触发", () => {
  assert.deepEqual(G.pullDecision({ dy: 100, atTop: false }), { distance: 0, trigger: false });
  assert.deepEqual(G.pullDecision({ dy: -30 }), { distance: 0, trigger: false });
  assert.equal(G.pullDecision({ dy: 50 }).trigger, false, "未到 60px 不触发");
  assert.equal(G.pullDecision({ dy: 59 }).trigger, false);
  assert.equal(G.pullDecision({ dy: 60 }).trigger, true, "刚好 60px 就触发");
  assert.equal(G.pullDecision({ dy: 200 }).trigger, true);
  assert.equal(G.pullDecision({ dy: 100 }).distance, 55, "显示高度仍按阻尼折算");
  assert.equal(G.pullDecision({ dy: 400 }).distance, G.PULL_MAX, "显示距离封顶");
  assert.ok(G.pullDecision({ dy: 200 }).distance < 200, "要换算阻尼，不能一比一跟手");
});

await check("右滑返回裁决：竖着划、往左划、距离不够都不算", () => {
  assert.equal(G.swipeBackDecision({ dx: 90, dy: 0 }), true);
  assert.equal(G.swipeBackDecision({ dx: 40, dy: 0 }), false, "不到 80px 不算");
  assert.equal(G.swipeBackDecision({ dx: 40, dy: 0, velocity: 0.8 }), true, "速度快也算");
  assert.equal(G.swipeBackDecision({ dx: 90, dy: 200 }), false, "竖着划到底不是返回");
  assert.equal(G.swipeBackDecision({ dx: -90, dy: 0 }), false, "往左不算");
});

await check("跟手位移封顶容器宽度的三分之一", () => {
  assert.equal(G.followOffset(50, 360), 50);
  assert.equal(G.followOffset(999, 360), 120);
  assert.equal(G.followOffset(-10, 360), 0);
});

await check("useLongPress：按住够久触发一次，随后那次 click 被吞掉", async () => {
  const seen = [];
  const { React, mount } = createReact();
  const h = React.createElement;
  function Probe() {
    const lp = G.useLongPress(React, { ms: 10, onLongPress: (point) => seen.push(point) });
    return h("div", Object.assign({ id: "probe" }, lp.handlers, {
      onClick: () => { if (!lp.consume()) seen.push("click"); },
    }));
  }
  const node = findNode(mount(Probe, {}), "probe");
  node.props.onPointerDown(pointer(10, 10));
  await wait(30);
  assert.equal(seen.length, 1, "长按应该触发一次");
  assert.equal(seen[0].clientX, 10, "长按回调要带上按下的位置");
  node.props.onPointerUp(pointer(10, 10));
  node.props.onClick();
  assert.equal(seen.length, 1, "长按之后紧跟的 click 必须被吞掉");
  node.props.onPointerDown(pointer(10, 10));
  node.props.onPointerUp(pointer(10, 10));
  node.props.onClick();
  assert.equal(seen.length, 2, "普通点击照常通过");
  assert.equal(seen[1], "click");
});

await check("useLongPress：按下后滑走就取消", async () => {
  let fired = 0;
  const { React, mount } = createReact();
  const h = React.createElement;
  function Probe() {
    const lp = G.useLongPress(React, { ms: 10, onLongPress: () => { fired += 1; } });
    return h("div", Object.assign({ id: "p2" }, lp.handlers));
  }
  const node = findNode(mount(Probe, {}), "p2");
  node.props.onPointerDown(pointer(10, 10));
  node.props.onPointerMove(pointer(10, 80));
  await wait(30);
  assert.equal(fired, 0, "滑动超过容差必须取消长按");
});

await check("usePullToRefresh：顶部下拉到阈值才刷新，回位后不刷新", async () => {
  let refreshed = 0;
  const container = { scrollTop: 0 };
  const { React, mount } = createReact();
  const h = React.createElement;
  function Probe() {
    const pr = G.usePullToRefresh(React, { containerRef: { current: container }, onRefresh: () => { refreshed += 1; } });
    return h("div", Object.assign({ id: "p3", "data-pull": pr.pull }, pr.handlers));
  }
  const node = findNode(mount(Probe, {}), "p3");
  node.props.onPointerDown(pointer(10, 0, { currentTarget: container }));
  node.props.onPointerMove(pointer(10, 50, { currentTarget: container }));
  node.props.onPointerUp(pointer(10, 50));
  assert.equal(refreshed, 0, "50px 没到阈值");

  node.props.onPointerDown(pointer(10, 0, { currentTarget: container }));
  node.props.onPointerMove(pointer(10, 200, { currentTarget: container }));
  node.props.onPointerUp(pointer(10, 200));
  assert.equal(refreshed, 1, "超过阈值触发一次刷新");

  container.scrollTop = 300;
  node.props.onPointerDown(pointer(10, 0, { currentTarget: container }));
  node.props.onPointerMove(pointer(10, 200, { currentTarget: container }));
  node.props.onPointerUp(pointer(10, 200));
  assert.equal(refreshed, 1, "列表已经滚下去时不能触发刷新");
});

await check("useEdgeSwipeBack：左边缘起手右滑够远才返回，内部起手不接", async () => {
  let backs = 0;
  const { React, mount } = createReact();
  const h = React.createElement;
  function Probe() {
    const sb = G.useEdgeSwipeBack(React, { onBack: () => { backs += 1; } });
    return h("div", Object.assign({ id: "p4", "data-offset": sb.offset }, sb.handlers));
  }
  const node = findNode(mount(Probe, {}), "p4");
  const rect = { left: 0, width: 360, top: 0, height: 800 };
  const target = { getBoundingClientRect: () => rect };

  // 从中间起手：不算边缘手势
  node.props.onPointerDown(pointer(200, 10, { currentTarget: target }));
  node.props.onPointerMove(pointer(320, 10, { currentTarget: target }));
  node.props.onPointerUp(pointer(320, 10, { currentTarget: target }));
  assert.equal(backs, 0, "非边缘起手不返回");

  node.props.onPointerDown(pointer(10, 10, { currentTarget: target }));
  node.props.onPointerMove(pointer(100, 12, { currentTarget: target }));
  node.props.onPointerUp(pointer(100, 12, { currentTarget: target }));
  assert.equal(backs, 1, "边缘右滑 90px 应返回");
});

await check("useEdgeSwipeBack 的 ignoreSelector：横滑区里起手完全不接管", () => {
  const rt = createReact();
  const target = { getBoundingClientRect: () => ({ left: 0, width: 360 }) };
  // 手指落在自己的横滑条里：target.closest 命中忽略选择器，边缘判定都不该启动。
  const strip = { closest: (sel) => (sel === ".wbtc-chips" ? { className: "wbtc-chips" } : null) };
  let backs = 0;
  let tree = null;
  function Probe() {
    const swipe = G.useEdgeSwipeBack(rt.React, {
      enabled: true,
      onBack: () => { backs += 1; },
      ignoreSelector: ".wbtc-chips",
    });
    tree = rt.React.createElement("div", Object.assign({ id: "edge" }, swipe.handlers));
    return tree;
  }
  rt.mount(Probe, {});
  const node = findNode(tree, "edge");
  node.props.onPointerDown(pointer(6, 20, { currentTarget: target, target: strip }));
  node.props.onPointerMove(pointer(200, 20, { currentTarget: target, target: strip }));
  node.props.onPointerUp(pointer(200, 20, { currentTarget: target, target: strip }));
  assert.equal(backs, 0, "横滑区里的边缘右滑不该触发返回");

  // 同一个 hook，落在普通位置（closest 不命中）：边缘右滑照旧返回。
  const plain = { closest: () => null };
  node.props.onPointerDown(pointer(6, 20, { currentTarget: target, target: plain }));
  node.props.onPointerMove(pointer(200, 20, { currentTarget: target, target: plain }));
  node.props.onPointerUp(pointer(200, 20, { currentTarget: target, target: plain }));
  assert.equal(backs, 1);
});

await check("card-list / panel-host 都已接上共享手势（源码形态守卫）", () => {
  const fs = require("node:fs");
  const cards = fs.readFileSync("packages/addons/lib/card-list.cjs", "utf8");
  assert.match(cards, /require\("\.\/gestures\.cjs"\)/);
  assert.match(cards, /PullRefresh/);
  const panel = fs.readFileSync("packages/addons/lib/panel-host.cjs", "utf8");
  assert.match(panel, /swipeBackDecision/);
  // 窄屏 v2：长按由行组件接、菜单用共享 QuickMenu、下拉刷新走共享 PullRefresh，
  // 右滑返回由壳在「有屏或有面板」时启用。
  const row = fs.readFileSync("packages/addons/tasks/client/views/narrow/row.cjs", "utf8");
  assert.match(row, /require\("\.\.\/\.\.\/\.\.\/\.\.\/lib\/gestures\.cjs"\)/);
  assert.match(row, /useLongPress/, "行内长按要接共享手势");
  assert.match(row, /consume\(\)/, "长按后要吞掉那次 click");
  const kit = fs.readFileSync("packages/addons/tasks/client/views/narrow/flow-kit.cjs", "utf8");
  assert.match(kit, /require\("\.\.\/\.\.\/\.\.\/\.\.\/lib\/quick-menu\.cjs"\)/);
  assert.match(kit, /QM\.QuickMenu/, "长按要弹快捷面板");
  assert.match(kit, /clientX/, "快捷面板要贴触摸点");
  const single = fs.readFileSync("packages/addons/tasks/client/views/narrow/single.cjs", "utf8");
  assert.match(single, /CL\.PullRefresh/, "窄屏列表要接下拉刷新");
  assert.match(single, /useEdgeSwipeBack/);
  assert.match(single, /ignoreSelector/);
});

/** 在渲染树里按 id 找节点。 */
function findNode(tree, id) {
  let found = null;
  (function walk(node) {
    if (!node || typeof node !== "object" || found) return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    const props = node.props || {};
    if (props.id === id) { found = node; return; }
    const kids = node.children || props.children || [];
    (Array.isArray(kids) ? kids : [kids]).forEach(walk);
  })(tree);
  return found;
}

if (failures.length) {
  console.error("\n失败 " + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + ": " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\n全部通过");
