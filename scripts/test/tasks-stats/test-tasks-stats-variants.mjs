// tasks 统计页四档壳的回归测试：跑 client.src.cjs 的真实注册，断言变体声明、设备命中与壳根标记。
// 只验看得见的结果：组件身份、谓词宽度、解析结果与渲染出的根节点形态，不对源码做字串顺序断言。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const engine = require(resolve(ROOT, "packages/addons/lib/display-variants.cjs"));
const matrix = require(resolve(ROOT, "scripts/fixtures/device-matrix.json"));
const pkg = require(resolve(ROOT, "packages/addons/tasks/package.json"));

const clientFile = resolve(ROOT, "packages/addons/tasks/client/client.src.cjs");

/**
 * 用一份全新的 React 垫片加载真实注册。
 * 垫片的 hooks 槽位跟着运行时实例走，换壳重挂必须换实例，否则第二个壳会读到上一个壳留下的槽位。
 */
function loadClient() {
  const rt = createReact();
  let registered = null;
  loadCjs(
    clientFile,
    { react: rt.React },
    { window: { __WB_HOST__: { registerAddon(next) { registered = next; } } }, __ADDON_VERSION__: pkg.version },
  );
  return { rt, addon: registered };
}

const { addon } = loadClient();

assert.ok(addon, "tasks 客户端没有注册 addon");
const view = (addon.views || []).find((item) => item.id === "stats");
assert.ok(view, "tasks 没有注册 stats 视图");
const variants = Array.isArray(view.display) ? view.display : [];
const byId = Object.fromEntries(variants.map((item) => [item.id, item]));

/** 把矩阵里的一条设备换算成视图容器盒描述符（与总览页模拟器同口径）。 */
function displayOf(id) {
  const device = matrix.devices.find((d) => d.id === id);
  assert.ok(device, "设备矩阵缺少 " + id);
  return engine.describeFromBox({ width: device.width, height: device.height }, device);
}

/** 深度优先找第一个带指定 props 键的节点（窄壳外面套了共享面板栈，根节点不一定是 body）。 */
function findByProp(node, key, out = []) {
  if (!node || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    node.forEach((child) => findByProp(child, key, out));
    return out;
  }
  if (node.props && node.props[key] !== undefined) out.push(node);
  const kids = node.children || (node.props && node.props.children);
  if (kids) findByProp(kids, key, out);
  return out;
}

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

console.log("tasks 统计页四档壳");

check("宽→窄声明三条变体：mid / compact / narrow，宽档另有兜底壳", () => {
  assert.equal(variants.length, 3, "变体数量应为 3，实际 " + variants.length);
  assert.deepEqual(Array.from(variants, (item) => item.id), ["mid", "compact", "narrow"]);
  assert.equal(typeof view.component, "function", "缺宽档兜底 component");
});

check("四个尺寸段各自一个壳组件，互不复用", () => {
  const shells = [view.component].concat(Array.from(variants, (item) => item.component));
  shells.forEach((component, i) => {
    assert.equal(typeof component, "function", "第 " + (i + 1) + " 个壳缺 component");
  });
  assert.equal(new Set(shells).size, 4, "存在两个尺寸段复用同一个壳组件（假变体）");
});

check("谓词宽度严格递减，最窄一档写在最后", () => {
  const widths = Array.from(variants, (item) => item.when && item.when.maxWidth);
  assert.deepEqual(widths, [899, 759, 519]);
  for (let i = 1; i < widths.length; i++) {
    assert.ok(widths[i] < widths[i - 1], "第 " + (i + 1) + " 条变体不比上一条窄");
  }
  assert.equal(byId.narrow.when.maxWidth, Math.min(...widths), "最窄档不在最后");
});

check("设备矩阵按 899 / 759 / 519 命中对应壳", () => {
  const expectShell = [
    ["desktop", null],
    ["tablet-portrait", "mid"],
    ["tablet-small-portrait", "compact"],
    ["phone-portrait", "narrow"],
    ["split-half", "narrow"],
  ];
  for (const [device, id] of expectShell) {
    const out = engine.resolveVariant(view, displayOf(device));
    if (id === null) {
      assert.equal(out.id, "default", device + " 应回落到宽档，实际 " + out.id);
      assert.equal(out.component, view.component);
    } else {
      assert.equal(out.id, id, device + " 应命中 " + id + "，实际 " + out.id);
      assert.equal(out.component, byId[id].component);
    }
  }
});

check("data-wb-variant 契约：宿主写 <view.id>.<变体 id>", () => {
  // 宿主 ViewOutlet 的属性取值是 view.id + "." + resolved.id，总览页模拟器与验收断言都读这一份。
  const expectVariant = [
    ["desktop", "stats.default"],
    ["tablet-portrait", "stats.mid"],
    ["tablet-small-portrait", "stats.compact"],
    ["phone-portrait", "stats.narrow"],
    ["split-half", "stats.narrow"],
  ];
  for (const [device, expected] of expectVariant) {
    const out = engine.resolveVariant(view, displayOf(device));
    assert.equal(view.id + "." + out.id, expected, device + " 的 data-wb-variant 不对");
  }
});

check("四档壳各自渲染出根类名与 data-wb-layout", () => {
  const shells = [["wide", view.component]].concat(Array.from(variants, (item) => [item.id, item.component]));
  for (const [id] of shells) {
    // 每个壳单独加载一次：组件实例与垫片实例一一对应，避免共用一个 hooks 表。
    const fresh = loadClient();
    const freshView = (fresh.addon.views || []).find((item) => item.id === "stats");
    const Component = id === "wide" ? freshView.component : freshView.display.find((item) => item.id === id).component;
    const tree = fresh.rt.mount(Component, { lang: "zh" });
    const [root] = findByProp(tree, "data-wb-layout");
    assert.ok(root, id + " 档没有渲染出 data-wb-layout 的根节点");
    assert.equal(root.props["data-wb-layout"], id, id + " 档 data-wb-layout 不对");
    const expectClass = id === "wide" ? "wbt-stats" : "wbt-stats-" + id;
    assert.ok(String(root.props.className).split(/\s+/).includes(expectClass), id + " 档缺根类名 " + expectClass);
  }
});

if (failures.length) {
  console.error("\ntasks 统计页变体测试 FAIL：" + failures.length + " 项");
  for (const { name, error } of failures) console.error("- " + name + "\n  " + (error && error.stack));
  process.exit(1);
}
console.log("\ntasks 统计页变体测试 PASS");
