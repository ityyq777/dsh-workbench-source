// 标签统计页四档壳的回归测试：跑 client.src.cjs 的真实注册，断言变体声明与设备命中。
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
const pkg = require(resolve(ROOT, "packages/addons/tags/package.json"));

const rt = createReact();
let addon = null;
const clientFile = resolve(ROOT, "packages/addons/tags/client/client.src.cjs");
loadCjs(
  clientFile,
  { react: rt.React },
  { window: { __WB_HOST__: { registerAddon(next) { addon = next; } } }, __ADDON_VERSION__: pkg.version },
);

assert.ok(addon, "tags 客户端没有注册 addon");
const view = (addon.views || []).find((item) => item.id === "stats");
assert.ok(view, "tags 没有注册 stats 视图");
const variants = Array.isArray(view.display) ? view.display : [];
const byId = Object.fromEntries(variants.map((item) => [item.id, item]));

/** 把矩阵里的一条设备换算成视图容器盒描述符（与总览页模拟器同口径）。 */
function displayOf(id) {
  const device = matrix.devices.find((d) => d.id === id);
  assert.ok(device, "设备矩阵缺少 " + id);
  return engine.describeFromBox({ width: device.width, height: device.height }, device);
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

console.log("tags 统计页四档壳");

check("宽→窄声明三条变体：mid / compact / narrow", () => {
  assert.equal(variants.length, 3, "变体数量应为 3，实际 " + variants.length);
  assert.deepEqual(Array.from(variants, (item) => item.id), ["mid", "compact", "narrow"]);
  assert.equal(typeof view.component, "function", "缺宽档兜底 component");
});

check("三条变体组件互不相同，也与宽档兜底不同", () => {
  const shells = Array.from(variants, (item) => item.component);
  shells.forEach((component, i) => {
    assert.equal(typeof component, "function", variants[i].id + " 缺 component");
  });
  assert.equal(new Set(shells).size, 3, "存在两个尺寸段复用同一个壳组件");
  shells.forEach((component, i) => {
    assert.notEqual(component, view.component, variants[i].id + " 与宽档兜底用了同一个组件");
  });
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

check("四档壳各自渲染出根类名与 data-wb-layout", () => {
  const shells = [["wide", view.component]].concat(variants.map((item) => [item.id, item.component]));
  for (const [id, Component] of shells) {
    const tree = rt.mount(Component, { lang: "zh" });
    assert.equal(tree.props["data-wb-layout"], id, id + " 档 data-wb-layout 不对");
    assert.ok(String(tree.props.className).includes("wbg-stats-" + id), id + " 档缺根类名");
  }
});

if (failures.length) {
  console.error("\ntags 统计页变体测试 FAIL：" + failures.length + " 项");
  for (const { name, error } of failures) console.error("- " + name + "\n  " + (error && error.stack));
  process.exit(1);
}
console.log("\ntags 统计页变体测试 PASS");
