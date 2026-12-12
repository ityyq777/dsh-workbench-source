// 视图注册总览页的聚合层测试：一致性检查、设备矩阵同步、模拟器与运行时一致。
//
// 为什么不测页面像素：页面只是把纯函数结果画出来，真正会骗人的是「检查漏了」与
// 「预设和 fixture 漂移」。这两类都在这里挡住；渲染只做一次冒烟，防止模板写崩。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..", "..", "..");

const inventory = require(join(root, "packages/shell/client/pages/views/views-inventory.cjs"));
const engine = require(join(root, "packages/addons/lib/display-variants.cjs"));

let passed = 0;
const cases = [];
function check(name, fn) {
  cases.push({ name, fn });
}

// 假组件：只需要「是函数」，引擎不关心它渲染什么。
function Box() {}

function taskView() {
  return {
    id: "tasks",
    title: "记录",
    component: Box,
    display: [
      { id: "org-compact", when: { any: [{ pointer: "coarse" }, { platform: "android" }] }, component: Box },
      { id: "compact", when: { maxWidth: 759 }, component: Box },
      { id: "short", when: { maxHeight: 560 }, component: Box },
    ],
  };
}

const DOMAIN = {
  id: "wb-addon-tasks",
  title: "任务",
  version: "5.13.10",
  enabled: true,
  views: [{ id: "tasks", title: "记录" }, { id: "stats", title: "统计" }],
  slots: ["item.actions"],
  slotHosts: [],
};
// 真机上客户端 registerAddon 用的是完整域名（wb-addon-tasks），这里必须照实写，
// 用短名做 fixture 会让「服务端域 ↔ 客户端模块」对不上这类 bug 在测试里隐形。
const ADDON = { id: "wb-addon-tasks", title: "任务", version: "5.13.10", views: [taskView()] };
const SLOTS = [{ id: "item.actions", title: { zh: "条目操作", en: "Item actions" } }];

check("设备矩阵预设与 fixture 按 id 对齐", () => {
  const fixture = JSON.parse(readFileSync(join(root, "scripts/fixtures/device-matrix.json"), "utf8"));
  assert.equal(inventory.DEVICE_PRESETS.length, fixture.devices.length, "预设条数与 fixture 不一致");
  const byId = {};
  inventory.DEVICE_PRESETS.forEach((preset) => { byId[preset.id] = preset; });
  fixture.devices.forEach((device) => {
    const preset = byId[device.id];
    assert.ok(preset, `fixture 里的 ${device.id} 在预设里找不到`);
    // note 只是文档说明，不进客户端产物；这里只校验「事实字段」
    ["label", "width", "height", "pointer", "hover", "platform"].forEach((key) => {
      assert.equal(preset[key], device[key], `${device.id} 的「${key}」与 fixture 不一致`);
    });
  });
});

check("域 id 与客户端插件 id 能对上", () => {
  assert.equal(inventory.pluginKey("wb-addon-tasks"), "tasks");
  assert.equal(inventory.pluginKey("", "tasks"), "tasks");
  assert.equal(inventory.pluginKey("wb-addon-", "sites"), "sites");
});

check("不声明 display 时视作单个兜底壳", () => {
  const variants = inventory.variantsOf({ component: Box });
  assert.equal(variants.length, 1);
  assert.equal(variants[0].id, "default");
  assert.equal(variants[0].component, Box);
});

check("正常插件聚合出视图、变体与命中设备", () => {
  const model = inventory.buildInventory({ domains: [DOMAIN], addons: [ADDON], slots: SLOTS, contributions: [], display: null });
  assert.equal(model.totals.plugins, 1);
  assert.equal(model.totals.views, 2);
  const tasks = model.plugins[0].views[0];
  assert.equal(tasks.id, "tasks");
  assert.equal(tasks.variants.length, 3);
  assert.deepEqual(tasks.issues, []);
  const compact = tasks.variants.find((item) => item.id === "compact");
  assert.ok(compact.hits.includes("phone-small"), "窄屏应命中 compact");
  assert.ok(!compact.hits.includes("desktop"), "桌面不该命中 compact");
});

check("E1：服务端声明了视图但客户端没有组件", () => {
  const model = inventory.buildInventory({ domains: [DOMAIN], addons: [{ id: "wb-addon-tasks", views: [] }], slots: SLOTS, contributions: [] });
  const codes = model.plugins[0].views[0].issues.map((item) => item.code);
  assert.ok(codes.includes("E1"), "缺组件必须报 E1");
});

check("E2：客户端注册了服务端没声明的视图", () => {
  const addon = { id: "tasks", views: [taskView(), { id: "ghost", title: "幽灵", component: Box }] };
  const model = inventory.buildInventory({ domains: [DOMAIN], addons: [addon], slots: SLOTS, contributions: [] });
  assert.ok(model.plugins[0].issues.some((item) => item.code === "E2"));
});

check("E3/E4/E5：变体重复、缺组件、无可渲染变体", () => {
  const dup = inventory.inspectVariants({ component: Box, display: [{ id: "a", when: { maxWidth: 500 }, component: Box }, { id: "a", when: { maxHeight: 500 }, component: Box }] }, inventory.DEVICE_PRESETS);
  assert.equal(dup.issues.filter((item) => item.code === "E3").length, 1);
  assert.equal(dup.usable, 1);

  const bad = inventory.inspectVariants({ component: Box, display: [{ when: { maxWidth: 500 }, component: Box }, { id: "no-component", when: { maxWidth: 400 } }] }, inventory.DEVICE_PRESETS);
  assert.equal(bad.issues.filter((item) => item.code === "E4").length, 2);

  const none = inventory.inspectVariants({ component: Box, display: [{ when: { maxWidth: 10 }, component: Box }] }, inventory.DEVICE_PRESETS);
  assert.ok(none.issues.some((item) => item.code === "E5"), "没有可渲染变体要报 E5");
});

check("E6/W1/W3：插槽目录与落点检查", () => {
  const slots = [{ id: "item.actions", title: { zh: "条目操作" } }, { id: "view.toolbar", title: { zh: "视图工具条" } }];
  const domain = { ...DOMAIN, slots: ["item.actions", "ghost.slot"], slotHosts: ["view.toolbar"] };
  const model = inventory.buildInventory({ domains: [domain], addons: [ADDON], slots: slots, contributions: [] });
  const codes = model.plugins[0].issues.map((item) => item.code);
  assert.ok(codes.includes("E6"), "插槽不在目录里要报 E6");
  assert.ok(codes.includes("W3"), "声明的落点没人贡献要报 W3");

  const hosted = [{ id: "item.actions", title: { zh: "条目操作" } }];
  // 落点必须有属主声明 slotHosts，否则贡献不会显示在任何界面上（W1）。
  const host = { id: "wb-addon-mail", title: "邮件", views: [], slots: [], slotHosts: ["item.actions"] };
  const withContrib = inventory.buildInventory({
    domains: [DOMAIN, host],
    addons: [ADDON],
    slots: hosted,
    contributions: [{ slot: "item.actions", id: "mail.to-task", addonId: "mail", ok: true }],
  });
  assert.ok(!withContrib.plugins[0].issues.some((item) => item.code === "W1"), "有属主时不该报 W1");
  assert.equal(withContrib.slots[0].contributions.length, 1);
  assert.deepEqual(withContrib.slots[0].hosts, ["mail"]);
});

check("I1/I2/I3：id 对不上、视图 id 重复、没有视图", () => {
  const orphan = inventory.buildInventory({ domains: [DOMAIN], addons: [], slots: SLOTS, contributions: [] });
  assert.ok(orphan.plugins[0].issues.some((item) => item.code === "I1"));

  const dupViews = { ...DOMAIN, views: [{ id: "tasks", title: "A" }, { id: "tasks", title: "B" }] };
  const model = inventory.buildInventory({ domains: [dupViews], addons: [ADDON], slots: SLOTS, contributions: [] });
  assert.ok(model.plugins[0].issues.some((item) => item.code === "I2"));

  const empty = inventory.buildInventory({ domains: [{ id: "wb-addon-nothing", views: [] }], addons: [{ id: "wb-addon-nothing", views: [] }] });
  assert.ok(empty.plugins[0].issues.some((item) => item.code === "I3"));
});

check("W2：变体在矩阵内从未命中", () => {
  const view = { component: Box, display: [{ id: "never", when: { minWidth: 5000 }, component: Box }] };
  const result = inventory.inspectVariants(view, inventory.DEVICE_PRESETS);
  assert.ok(result.issues.some((item) => item.code === "W2"));
});

check("模拟器与 true 运行时解析器得出同一结论", () => {
  const view = taskView();
  inventory.DEVICE_PRESETS.forEach((device) => {
    const simulated = inventory.simulateView(view, device);
    const real = engine.resolveVariant(view, device);
    assert.equal(simulated.id, real.id, `${device.id} 的模拟结果与运行时不一致`);
    assert.equal(simulated.specificity, real.specificity);
  });
});

check("没有描述符时模拟器回落 default 并说明原因", () => {
  const result = inventory.simulateView(taskView(), null);
  assert.equal(result.id, "default");
  assert.equal(result.reason, "no-display");
});

check("问题清单按严重度排序并可筛掉提示", () => {
  const model = inventory.buildInventory({ domains: [{ ...DOMAIN, slots: ["ghost.slot"], slotHosts: ["view.toolbar"] }], addons: [ADDON], slots: SLOTS, contributions: [] });
  const all = inventory.collectIssues(model);
  const severities = all.map((item) => item.severity);
  const rank = { error: 0, warn: 1, info: 2 };
  for (let i = 1; i < severities.length; i += 1) {
    assert.ok(rank[severities[i - 1]] <= rank[severities[i]], "问题没有按严重度排序");
  }
  assert.ok(inventory.collectIssues(model, "error").every((item) => item.severity === "error"));
});

// 宿主内置页来源：注册表用测试垫片加载真文件，清单与变体数一律跟它比，不在这里手抄。
const loadRegistry = async () => {
  const { createReact, loadCjs } = await import("../../shared/data-ui-harness.mjs");
  const rt = createReact();
  const HV = loadCjs("packages/shell/client/host/host-variants.cjs", { react: rt.React }, {});
  const HI = loadCjs("packages/shell/client/host/host-icons.cjs", { react: rt.React }, {});
  return { PAGE_IDS: HV.PAGE_IDS, PAGES: HV.PAGES, resolveHostVariant: HV.resolveHostVariant, ICONS: HI.ICONS };
};

// 标题键 → 中文名：只用于断言「名称不是 id」，不复制整份 locale。
const HOST_TITLES = {
  tab_home: "首页", tab_data: "数据", tab_queue: "事件队列", tab_config: "配置",
  tab_theme: "主题", tab_account: "账号与同步", tab_audit: "审计日志", tab_actions: "Action 权限",
  tab_views: "视图", host_pages_group: "宿主内置页",
};
const hostT = (key) => HOST_TITLES[key] || key;

check("宿主内置页：条目与注册表 PAGE_IDS 逐条相等", async () => {
  const reg = await loadRegistry();
  const hostPages = inventory.hostPagesOf(reg.PAGES, { t: hostT });
  const model = inventory.buildInventory({ hostPages: hostPages, hostPagesTitle: hostT("host_pages_group") });
  const host = model.plugins[0];
  assert.equal(host.key, inventory.HOST_PAGES_KEY);
  assert.equal(host.builtin, true);
  assert.deepEqual(host.views.map((item) => item.id), reg.PAGE_IDS, "内置页 id 必须与 PAGES 顺序完全一致");
  assert.equal(host.title, "宿主内置页");
});

check("宿主内置页：变体数与 PAGES.display 一致、when 文本与名称图标齐备", async () => {
  const reg = await loadRegistry();
  const hostPages = inventory.hostPagesOf(reg.PAGES, { t: hostT });
  const model = inventory.buildInventory({ hostPages: hostPages, hostPagesTitle: "宿主内置页" });
  model.plugins[0].views.forEach((view) => {
    const page = reg.PAGES[view.id];
    assert.equal(view.variants.length, (page.display || []).length, `${view.id} 的变体数与 PAGES.display 不一致`);
    view.variants.forEach((variant) => {
      assert.ok(variant.whenText && variant.whenText.length > 0, `${view.id}/${variant.id} 缺 when 文本`);
      assert.equal(variant.ok, true, `${view.id}/${variant.id} 的壳组件不可用`);
    });
    assert.notEqual(view.title, view.id, `${view.id} 仍在用路由名当名称`);
    assert.ok(page.titleKey, `${view.id} 没声明 titleKey`);
    assert.ok(page.icon && reg.ICONS[page.icon], `${view.id} 的图标 ${page.icon} 没在 host-icons 里登记`);
  });
});

check("宿主内置页：模拟器在全部设备预设上等于真宿主 data-wb-variant", async () => {
  const reg = await loadRegistry();
  const hostPages = inventory.hostPagesOf(reg.PAGES, { t: hostT });
  const model = inventory.buildInventory({ hostPages: hostPages, hostPagesTitle: "宿主内置页" });
  model.plugins[0].views.forEach((view) => {
    inventory.DEVICE_PRESETS.forEach((device) => {
      const real = reg.resolveHostVariant(view.id, device);
      const expected = view.id + "." + (real.id === "default" ? "wide" : real.id);
      const simulated = inventory.simulateView(view, device);
      assert.equal(simulated.id, expected, `${view.id} 在 ${device.id} 上的模拟结果与真宿主不一致`);
    });
  });
});

check("宿主内置页：不产生任何一致性检查误报", async () => {
  const reg = await loadRegistry();
  const hostPages = inventory.hostPagesOf(reg.PAGES, { t: hostT });
  const plain = inventory.buildInventory({ domains: [DOMAIN], addons: [ADDON], slots: SLOTS, contributions: [], display: null });
  const withHost = inventory.buildInventory({
    domains: [DOMAIN], addons: [ADDON], slots: SLOTS, contributions: [], display: null,
    hostPages: hostPages, hostPagesTitle: "宿主内置页",
  });
  // 系统插件（域来源）的问题清单逐条不变：宿主页只是并列的来源，不该改动别的来源的结论。
  const systemPlain = plain.plugins.filter((item) => !item.builtin);
  const systemWith = withHost.plugins.filter((item) => !item.builtin);
  assert.deepEqual(systemWith.map((item) => item.issues), systemPlain.map((item) => item.issues));
  assert.equal(withHost.plugins[0].issues.length, 0, "宿主分组自己也不该有问题");
  assert.equal(withHost.totals.plugins, plain.totals.plugins + 1);
  assert.equal(withHost.totals.views, plain.totals.views + reg.PAGE_IDS.length);
  assert.equal(withHost.totals.error, plain.totals.error);
  assert.equal(withHost.totals.warn, plain.totals.warn);
  assert.equal(withHost.totals.info, plain.totals.info);
});

const renderPage = async (display, extra) => {
  // 页面里有 hooks，必须用垫片渲染；且模块里的 require("react") 要换成垫片，
  // 否则打进真实 React 会因为不在组件体内调用 hook 报「Invalid hook call」。
  const { createReact, loadCjs } = await import("../../shared/data-ui-harness.mjs");
  const rt = createReact();
  const sandboxGlobals = {
    document: {
      head: { appendChild() {} },
      body: { style: {} },
      getElementById: () => null,
      createElement: () => ({ setAttribute() {}, textContent: "", style: {}, appendChild() {}, addEventListener() {}, removeEventListener() {} }),
      addEventListener() {},
      removeEventListener() {},
      documentElement: { dataset: {}, style: { setProperty() {} } },
    },
  };
  const page = loadCjs("packages/shell/client/pages/views/inventory-page.cjs", { react: rt.React }, sandboxGlobals);
  return rt.mount(page, {
    jsx: { jsx: rt.React.createElement, jsxs: rt.React.createElement, Fragment: rt.React.Fragment },
    React: rt.React,
    h: rt.React.createElement,
    t: hostT,
    lang: "zh",
    snapshot: () => Object.assign({ domains: [DOMAIN], addons: [ADDON], slots: SLOTS, contributions: [], display: display }, extra || {}),
  });
};

check("宽档渲染三栏骨架（冒烟）", async () => {
  const tree = await renderPage({ width: 1440, height: 900, pointer: "fine", hover: true, platform: "web" });
  assert.ok(tree && typeof tree === "object", "页面没有返回元素");
  const text = JSON.stringify(tree);
  assert.ok(text.includes("wbvi-body"), "缺少三栏骨架");
  assert.ok(text.includes("1440"), "没有把当前设备尺寸画出来");
  assert.ok(!text.includes("wbvi-list"), "宽档不该走屏栈");
  // 默认选中的是第一个业务插件，所以宽档这里只需要看到宿主分组确实被列出（它在左栏）。
  assert.ok(text.includes("宿主内置页"), "宽档左栏缺宿主内置页分组");
});

check("窄档渲染屏：按域折叠清单 + 行卡一屏，点开才进详情", async () => {
  const tree = await renderPage({ width: 390, height: 844, pointer: "coarse", hover: false, platform: "web" });
  const text = JSON.stringify(tree);
  // 窄档的结构由变体壳决定：390 宽必须命中 views.narrow，而不是在组件里再判一次宽度。
  assert.ok(text.includes("views.narrow"), "窄档要命中 views.narrow 变体");
  assert.ok(text.includes("wbh-row"), "窄档首屏是视图行卡");
  assert.ok(!text.includes("wbvi-body"), "窄档不能再压三栏");
  assert.ok(text.includes("390"), "当前设备尺寸仍要能被看到（窄档在标题副行）");
  // 窄档是另一条渲染路径，宿主分组与图标必须同样出现。
  assert.ok(text.includes("宿主内置页"), "窄档缺宿主内置页分组");
  assert.ok(text.includes("首页"), "窄档缺宿主页名称");
  assert.ok(text.includes("wbvi-ico"), "窄档的宿主页行缺图标节点");
});

check("宽档选中宿主分组时，中栏按 <pageId>.wide 列出全部内置页", async () => {
  // 页里没有任何业务插件时，默认选中就落在置顶的宿主分组上，正好用来验宽档中栏这条渲染路径。
  const tree = await renderPage({ width: 1440, height: 900, pointer: "fine", hover: true, platform: "web" }, { domains: [], addons: [] });
  const text = JSON.stringify(tree);
  assert.ok(text.includes("宿主内置页"), "缺宿主内置页分组");
  assert.ok(text.includes("首页"), "缺宿主页名称（不能只画路由名 home）");
  assert.ok(text.includes("wbvi-ico"), "缺宿主页图标节点");
  assert.ok(text.includes("home.wide"), "宿主页变体没按 <pageId>.wide 口径显示");
  assert.ok(text.includes("主题"), "缺 theme 页名称");
});

let failed = 0;
for (const { name, fn } of cases) {
  try {
    await fn();
    passed += 1;
    console.log(`  ✓ ${name}`);
  } catch (error) {
    failed += 1;
    console.log(`  ✗ ${name}`);
    console.log(`      ${error && error.message ? error.message : error}`);
  }
}

console.log(`views-inventory: ${passed}/${cases.length} 通过`);
if (failed) process.exit(1);
