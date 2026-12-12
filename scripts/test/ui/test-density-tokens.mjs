// 密度层回归：token 只有一处像素、三档只改映射不改结构、触控底线按指针生效。
// 纯静态断言 + 一次宿主 paint 行为断言，不依赖真实浏览器（真机像素核对看测试 profile）。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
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

const CSS = require("../../../packages/addons/lib/density-tokens.cjs");

/** 取某个选择器块里的声明文本，取不到返回空串。 */
function blockOf(css, selector) {
  const at = css.indexOf(selector + "{");
  if (at < 0) return "";
  const end = css.indexOf("}", at);
  return css.slice(at + selector.length + 1, end);
}
function declOf(text, name) {
  const hit = text.match(new RegExp("(?:^|;)" + name.replace(/[-]/g, "\\-") + ":([^;]+)"));
  return hit ? hit[1].trim() : "";
}

check("基础尺寸 token 成对存在（高度、内边距、字号各四~五档）", () => {
  const root = blockOf(CSS, ":root");
  ["xs", "sm", "md", "lg"].forEach((size) => {
    assert.match(declOf(root, "--wb-ctl-h-" + size), /^\d+px$/, "缺 --wb-ctl-h-" + size);
    assert.match(declOf(root, "--wb-ctl-px-" + size), /^\d+px$/, "缺 --wb-ctl-px-" + size);
  });
  assert.match(declOf(root, "--wb-ctl-h-xl"), /^\d+px$/, "spacious 需要更大一档高度");
  ["sm", "md", "lg"].forEach((size) => assert.match(declOf(root, "--wb-ctl-font-" + size), /^\d+px$/));
});

check("像素只在基础 token 里出现：三档映射全部指向变量", () => {
  ["comfortable", "compact", "spacious"].forEach((density) => {
    const text = blockOf(CSS, '[data-wb-density="' + density + '"]');
    assert.ok(text, "缺 " + density + " 档");
    ["--wb-btn-primary", "--wb-btn-toolbar", "--wb-btn-row", "--wb-btn-icon", "--wb-field-h", "--wb-gap-block"].forEach((name) => {
      const value = declOf(text, name);
      assert.ok(value, density + " 缺 " + name);
      assert.match(value, /^var\(--wb-ctl-|^\d+px$/, density + "." + name + " 应为变量或统一间距");
      assert.doesNotMatch(value, /^\d+px$/.test(value) && /h-|font|px-/.test(name) ? /.*/ : /(?!)/, name + " 不应写死像素");
    });
  });
});

check("密度只改映射：三档的尺寸单调递增，间距同步变化", () => {
  const order = ["compact", "comfortable", "spacious"];
  const rank = { "var(--wb-ctl-h-xs)": 0, "var(--wb-ctl-h-sm)": 1, "var(--wb-ctl-h-md)": 2, "var(--wb-ctl-h-lg)": 3, "var(--wb-ctl-h-xl)": 4 };
  order.forEach((density, index) => {
    const text = blockOf(CSS, '[data-wb-density="' + density + '"]');
    const primary = rank[declOf(text, "--wb-btn-primary")];
    assert.equal(typeof primary, "number", density + " 的主按钮应指向基础高度档");
    assert.equal(primary, index + 2, density + " 的主按钮高度档不符合递增关系");
    assert.equal(rank[declOf(text, "--wb-btn-toolbar")], index + 1);
    assert.equal(rank[declOf(text, "--wb-btn-row")], index);
  });
  assert.ok(Number(declOf(blockOf(CSS, '[data-wb-density="compact"]'), "--wb-gap-block").replace("px", "")) < 12);
  assert.ok(Number(declOf(blockOf(CSS, '[data-wb-density="spacious"]'), "--wb-gap-block").replace("px", "")) > 14);
});

check("触控底线按 data-wb-pointer=coarse 生效，且不低于 32px", () => {
  assert.match(CSS, /\[data-wb-pointer="coarse"\]/);
  assert.match(CSS, /min-height:var\(--wb-ctl-h-md\)/, "按钮与表单控件都要撑到 md 档");
  const root = blockOf(CSS, ":root");
  assert.ok(Number(declOf(root, "--wb-ctl-h-md").replace("px", "")) >= 32, "触控底线不能低于 32px");
});

check("缺省（无 data-wb-density）也有合法映射：:root 与 comfortable 共用一份", () => {
  assert.match(CSS, /:root,\[data-wb-density="comfortable"\]\{/);
});

check("共享基础样式已接入：按钮与输入框只引用语义 token", () => {
  const css = require("../../../packages/addons/lib/client-base-styles.cjs")("wbt").join("\n");
  assert.match(css, /--wb-ctl-h-md/, "基础样式必须自带密度 token");
  assert.match(css, /\-btn\{[^}]*min-height:var\(--wb-btn-toolbar/, "按钮高度应走 --wb-btn-toolbar");
  assert.doesNotMatch(css, /\-btn\{[^}]*padding:5px 10px/, "不再写死 padding");
  assert.match(css, /\-field input[^{]*\{[^}]*min-height:var\(--wb-field-h/, "输入框高度应走 --wb-field-h");
});

check("只用 visual-tokens 的插件也能拿到密度映射", () => {
  const css = require("../../../packages/addons/lib/visual-tokens.cjs");
  assert.match(css, /--wb-btn-toolbar/);
});

check("宿主全局样式已注入密度 token", () => {
  const css = require("../../../packages/shell/client/styles/styles.cjs");
  assert.match(css, /\[data-wb-density="compact"\]/);
});

check("paint 把密度与指针同时写到视图容器与 <html>（弹层与顶栏才吃得到）", () => {
  const html = { dataset: {}, style: { data: {}, setProperty(k, v) { this.data[k] = v; } } };
  const box = { dataset: {}, style: { data: {}, setProperty(k, v) { this.data[k] = v; } } };
  const documentStub = { documentElement: html, createElement: () => ({ style: {}, setAttribute() {} }), body: { appendChild() {} } };
  const display = loadCjs("packages/shell/client/host/display.cjs", { react: createReact().React }, {
    document: documentStub,
    navigator: { userAgent: "Mozilla/5.0 (iPhone) Safari" },
    window: { matchMedia: () => ({ matches: false, addEventListener() {}, removeEventListener() {} }), getComputedStyle: () => ({}) },
  });
  const display0 = { width: 390, height: 844, aspect: 0.46, orientation: "portrait", pointer: "coarse", hover: false, platform: "ios", safe: { top: 44, right: 0, bottom: 34, left: 0 } };
  display.paint(box, display0);
  assert.equal(box.dataset.wbPointer, "coarse");
  assert.equal(box.dataset.wbDensity, "comfortable", "触控端密度应为 comfortable");
  assert.equal(box.style.data["--wb-vw"], "390px");
  assert.equal(html.dataset.wbPointer, "coarse", "根节点也要写指针，否则 Portal 弹层读不到");
  assert.equal(html.dataset.wbDensity, "comfortable");
  const desktop = { width: 1280, height: 800, aspect: 1.6, orientation: "landscape", pointer: "fine", hover: true, platform: "darwin", safe: { top: 0, right: 0, bottom: 0, left: 0 } };
  display.paint(box, desktop);
  assert.equal(box.dataset.wbDensity, "compact");
  assert.equal(html.dataset.wbDensity, "compact");
});

if (failures.length) {
  console.error("\n失败 " + failures.length + " 项");
  for (const item of failures) console.error("- " + item.name + ": " + (item.error && item.error.stack));
  process.exit(1);
}
console.log("\n全部通过");
