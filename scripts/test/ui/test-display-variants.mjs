// 形态变体解析的回归测试：裁决规则、边界回落与设备矩阵快照。
// 引擎是纯函数模块（packages/addons/lib/display-variants.cjs），这里直接 require，
// 不依赖任何 DOM 垫片；矩阵来自 scripts/fixtures/device-matrix.json，与总览页模拟器共用。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const engine = require(resolve(ROOT, "packages/addons/lib/display-variants.cjs"));
const matrix = require(resolve(ROOT, "scripts/fixtures/device-matrix.json"));

const { resolveVariant, matchWhen, specificityOf, displayCacheKey, describeFromBox, whenText, hasVariants } = engine;

/** 把矩阵里的一条设备换算成视图容器盒描述符。 */
function displayOf(id) {
  const device = matrix.devices.find((d) => d.id === id);
  assert.ok(device, "设备矩阵缺少 " + id);
  return describeFromBox({ width: device.width, height: device.height }, device);
}

const component = (name) => function Named() { return name; };
const Wide = component("Wide");
const Compact = component("Compact");
const Short = component("Short");

// tasks 在 62 文档里拟声明的三条变体：动手实现前先让解析结果可核对。
const tasksView = {
  id: "tasks",
  component: Wide,
  display: [
    { id: "org-compact", when: { pointer: "coarse" }, component: Compact },
    { id: "compact", when: { maxWidth: 759 }, component: Compact },
    { id: "short", when: { maxHeight: 560 }, component: Short },
  ],
};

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

console.log("display-variants: 裁决规则");

check("没有声明 display 时回落 view.component", () => {
  const out = resolveVariant({ component: Wide }, displayOf("desktop"));
  assert.equal(out.reason, "no-variants");
  assert.equal(out.id, "default");
  assert.equal(out.component, Wide);
});

check("声明了但一条都不中时也回落，不白屏", () => {
  const out = resolveVariant({ component: Wide, display: [{ id: "tiny", when: { maxWidth: 200 }, component: Short }] }, displayOf("desktop"));
  assert.equal(out.reason, "no-match");
  assert.equal(out.component, Wide);
});

check("没有描述符时回落，不抛错", () => {
  const out = resolveVariant(tasksView, null);
  assert.equal(out.reason, "no-display");
  assert.equal(out.component, Wide);
});

check("空谓词是恒真兜底", () => {
  const out = resolveVariant({ component: Wide, display: [{ id: "always", when: {}, component: Compact }] }, displayOf("desktop"));
  assert.equal(out.id, "always");
});

check("同分时后写的覆盖先写的", () => {
  const view = {
    component: Wide,
    display: [
      { id: "first", when: { maxWidth: 759 }, component: Compact },
      { id: "second", when: { maxWidth: 759 }, component: Short },
    ],
  };
  assert.equal(resolveVariant(view, displayOf("phone-portrait")).id, "second");
});

check("all 的叶子累加，能压过单条件变体", () => {
  const view = {
    component: Wide,
    display: [
      { id: "narrow", when: { maxWidth: 759 }, component: Compact },
      { id: "touch-narrow", when: { all: [{ pointer: "coarse" }, { maxWidth: 759 }] }, component: Short },
    ],
  };
  assert.equal(resolveVariant(view, displayOf("phone-portrait")).id, "touch-narrow");
  // 同一条声明在有鼠标的窄分屏上只命中单条件，说明 all 不是「写死了就永远赢」。
  assert.equal(resolveVariant(view, displayOf("split-half")).id, "narrow");
});

check("any 只取命中的最强支，不会把所有命中支相加", () => {
  const when = { any: [{ pointer: "coarse" }, { maxWidth: 759 }] };
  // 手机同时命中两支，具体度必须仍为 1，否则它会凭空压过只写 maxWidth 的变体。
  assert.equal(specificityOf(when, displayOf("phone-portrait")), 1);
  const view = {
    component: Wide,
    display: [
      { id: "plain", when: { maxWidth: 759 }, component: Compact },
      { id: "either", when, component: Short },
    ],
  };
  assert.equal(resolveVariant(view, displayOf("phone-portrait")).id, "either", "同分时后写的仍应胜出");
});

check("hover:false 是有效条件，不能当缺省处理", () => {
  assert.equal(matchWhen({ hover: false }, displayOf("phone-portrait")), true);
  assert.equal(matchWhen({ hover: false }, displayOf("desktop")), false);
});

check("platform 数组只算一个叶子", () => {
  assert.equal(specificityOf({ platform: ["web", "android"] }, displayOf("desktop")), 1);
  assert.equal(matchWhen({ platform: ["android"] }, displayOf("desktop")), false);
});

check("未知谓词键只让该变体不命中，兄弟变体照常裁决", () => {
  const view = {
    component: Wide,
    display: [
      { id: "typo", when: { maxWidht: 759 }, component: Short },
      { id: "ok", when: { maxWidth: 759 }, component: Compact },
    ],
  };
  assert.equal(resolveVariant(view, displayOf("phone-portrait")).id, "ok");
});

check("变体缺 id 或 component 时跳过，不拖垮整条声明", () => {
  const view = {
    component: Wide,
    display: [
      { when: { maxWidth: 759 }, component: Short },
      { id: "nocomp", when: { maxWidth: 759 } },
      { id: "good", when: { maxWidth: 759 }, component: Compact },
    ],
  };
  assert.equal(resolveVariant(view, displayOf("phone-portrait")).id, "good");
});

check("unsupported 变体仍然返回组件，只是标记出来", () => {
  const view = { component: Wide, display: [{ id: "tools", when: { maxWidth: 759 }, component: Compact, unsupported: true }] };
  const out = resolveVariant(view, displayOf("phone-portrait"));
  assert.equal(out.unsupported, true);
  assert.equal(out.component, Compact);
});

check("hasVariants 只认带组件的声明", () => {
  assert.equal(hasVariants({ display: [{ id: "x", when: {} }] }), false);
  assert.equal(hasVariants({ display: [] }), false);
  assert.equal(hasVariants(tasksView), true);
});

console.log("display-variants: 描述符推导");

check("宽高取整、宽高比两位小数、方向三态", () => {
  const phone = describeFromBox({ width: 390.4, height: 844.2 }, { pointer: "coarse", hover: false });
  assert.deepEqual([phone.width, phone.height, phone.aspect, phone.orientation], [390, 844, 0.46, "portrait"]);
  const wide = describeFromBox({ width: 1280, height: 800 }, { pointer: "fine", hover: true });
  assert.deepEqual([wide.aspect, wide.orientation], [1.6, "landscape"]);
  const square = describeFromBox({ width: 700, height: 700 }, {});
  assert.equal(square.orientation, "square");
});

check("指针归一与平台默认值", () => {
  assert.equal(describeFromBox({ width: 1, height: 1 }, { pointer: "none" }).pointer, "none");
  assert.equal(describeFromBox({ width: 1, height: 1 }, {}).pointer, "fine");
  assert.equal(describeFromBox({ width: 1, height: 1 }, {}).platform, "web");
  assert.deepEqual(describeFromBox({ width: 1, height: 1 }, {}).safe, { top: 0, right: 0, bottom: 0, left: 0 });
});

check("缓存键忽略像素抖动，但保留能力差异", () => {
  const base = displayOf("desktop");
  assert.equal(displayCacheKey({ ...base, width: 1280.4 }), displayCacheKey({ ...base, width: 1279.6 }));
  assert.notEqual(displayCacheKey(base), displayCacheKey({ ...base, pointer: "coarse" }));
  assert.notEqual(displayCacheKey(base), displayCacheKey({ ...base, hover: false }));
});

check("whenText 能读且不参与裁决", () => {
  assert.equal(whenText({ all: [{ pointer: "coarse" }, { maxWidth: 759 }] }), "全部满足（指针 = coarse；宽度 ≤ 759）");
  assert.equal(whenText(undefined), "兜底（无条件）");
});

console.log("display-variants: 设备矩阵快照");

const snapshot = {
  "phone-portrait": "compact",
  "phone-landscape": "short",
  "tablet-small-portrait": "compact",
  "tablet-portrait": "org-compact",
  "tablet-landscape": "org-compact",
  "split-half": "compact",
  desktop: "default",
  "desktop-ultrawide": "default",
  "desktop-short": "short",
  "phone-small": "compact",
};

for (const device of matrix.devices) {
  check(device.id + "（" + device.width + "×" + device.height + "）→ " + snapshot[device.id], () => {
    const out = resolveVariant(tasksView, displayOf(device.id));
    assert.equal(out.id, snapshot[device.id], device.id + " 的裁决结果变了；确认是有意改动再更新快照");
  });
}

if (failures.length) {
  console.error("\n失败 " + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + ": " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\n全部通过");
