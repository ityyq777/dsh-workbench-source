/**
 * 自动化窄屏 v2 的回归测试：用共享 React 垫片（scripts/shared/react-shim.mjs）
 * 真挂载宿主 automation-page.cjs 容器，按档位渲染不同壳组件，断言看得见的结构
 * 与就地操作（design：docs/specs/narrow/automation.md §10 的五条验收断言）。
 *
 * 与既有 test-automation-ui.mjs 的区别：那边用 renderToStaticMarkup 只验证
 * Body 组件的静态形态；这里要验证交互（开关就地启停、整屏分步、换档不重发），
 * 所以走垫片 mount + rerender 循环。
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const require = createRequire(import.meta.url);
const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const locale = require(resolve(ROOT, "packages/shell/client/automation/locale.cjs"));

const tick = () => new Promise((done) => setTimeout(done, 0));

/** 与 common.cjs 的 autoT 同一套映射：auto_ 前缀 + 点号换下划线 + {变量}。 */
function makeT(lang) {
  const dict = locale[lang] || {};
  return function (key, vars) {
    const raw = String(key);
    const text = dict[raw.indexOf("auto_") === 0 ? raw : "auto_" + raw.replace(/\./g, "_")];
    if (text === undefined) return raw;
    if (!vars) return text;
    return String(text).replace(/\{(\w+)\}/g, (m, name) => (vars[name] === undefined ? m : String(vars[name])));
  };
}
const t = makeT("zh");

/* ------------------------------------------------------------- 数据桩 */

const NOW = Date.parse("2026-12-09T20:00:00+08:00");
const RULES = [
  {
    id: "r1", name: "每日备份", enabled: true, origin: "user", execMode: "action",
    triggerConfig: { kind: "dailyAt", time: "23:00", tz: "Asia/Shanghai" },
    actionName: "vault.backup", nextRunAt: new Date(NOW + 3600e3).toISOString(),
    lastRunAt: new Date(NOW - 7200e3).toISOString(), lastStatus: "ok",
  },
  {
    id: "r2", name: "定时投递", enabled: true, origin: "user", execMode: "agent",
    triggerConfig: { kind: "interval", everyMinutes: 60 },
    agent: { prompt: "整理收件箱", timing: { kind: "every", every_seconds: 3600 } },
    nextRunAt: new Date(NOW + 1800e3).toISOString(), lastRun: { status: "error", startedAt: NOW - 3600e3, error: "宿主任务会话丢失" },
  },
];
const RUNS = [
  { id: "u1", ruleId: "r2", status: "error", startedAt: NOW - 3600e3, finishedAt: NOW - 3590e3, error: "宿主任务会话丢失" },
  { id: "u2", ruleId: "r1", status: "ok", startedAt: NOW - 7200e3, finishedAt: NOW - 7195e3, result: { ok: true } },
  { id: "u3", ruleId: "r1", status: "skipped", startedAt: NOW - 10800e3, finishedAt: NOW - 10800e3, result: null },
];

/** api 桩：记录每次调用的 action 与参数，按 action 决定成败。 */
function makeApi(opts) {
  const calls = [];
  const bus = {
    calls: calls,
    count(action) { return calls.filter((c) => c.action === action).length; },
  };
  bus.api = {
    post(url, args) {
      const action = decodeURIComponent(String(url).split("/actions/")[1] || "");
      calls.push({ action, args: args || {} });
      const wrap = (result) => Promise.resolve({ ok: true, result: result === undefined ? {} : result });
      if (action === "host.automation.ruleList") return wrap({ items: RULES });
      if (action === "host.automation.runList") return wrap({ items: RUNS });
      if (action === "host.automation.actionOptions") return wrap({ actions: ["message.send", "tasks.create"] });
      if (action === "host.automation.agentStatus") return wrap({ available: true, orphans: [] });
      if (action === "host.automation.stats") {
        return wrap({ total: 2, enabled: 2, today: { ok: 3, error: 1, skipped: 0 }, staleCount: 0, userRules: 2, builtinRules: 0 });
      }
      if (action === "host.automation.configGet") return wrap({ maxRules: 50, perHour: 120, allowedActions: ["message.send"] });
      if (action === "host.automation.actionCatalog") {
        return wrap({ items: [
          { name: "message.send", domain: "wb-addon-message" },
          { name: "tasks.create", domain: "wb-addon-tasks" },
        ] });
      }
      if (action === "host.automation.ruleUpdate") {
        if (bus.api.toggleFails) return Promise.resolve({ ok: false, error: "宿主拒绝" });
        return wrap({});
      }
      return wrap({});
    },
  };
  return bus;
}

/* ------------------------------------------------------------- 挂载工具 */

// 每个用例独立 boot：迷你 React 的 hook 帧按调用顺序复用，换根组件会拿到上一根的帧。
function boot(width) {
  const rt = createReact();
  const roCalls = [];
  const windowStub = {
    innerWidth: width,
    innerHeight: 844,
    addEventListener() {},
    removeEventListener() {},
    confirm() { return true; },
  };
  const documentStub = {
    documentElement: {},
    getElementById() { return null; },
    // 面板栈的焦点陷阱会查面板表面：桩环境没有真 DOM，一律返回 null 即可跳过。
    querySelector() { return null; },
    querySelectorAll() { return []; },
    activeElement: null,
    createElement() { return { id: "", textContent: "", setAttribute() {}, style: {} }; },
    head: { appendChild() {} },
    addEventListener() {},
    removeEventListener() {},
  };
  const view = loadCjs(
    resolve(ROOT, "packages/shell/client/pages/automation/automation-page.cjs"),
    { react: rt.React },
    {
      window: windowStub,
      document: documentStub,
      // useShellWidth 的 ResizeObserver：测试里直接驱动回调模拟换档。
      ResizeObserver: function ResizeObserverStub(cb) {
        this.callback = cb;
        roCalls.push(this);
        this.observe = () => {};
        this.disconnect = () => {};
      },
    },
  );
  const api = makeApi();
  const props = {
    h: rt.React.createElement,
    React: rt.React,
    api: api.api,
    lang: "zh",
    t: t,
    head: (title, desc) => rt.React.createElement("div", { className: "wb-page-head" }, title, desc),
  };
  return { rt, view, props, api: busOf(api), roCalls, windowStub };
}
function busOf(bus) { return bus; }

async function render(booted, props) {
  const { rt } = booted;
  rt.mount(booted.view, props);
  for (let i = 0; i < 16; i += 1) {
    await tick();
    rt.rerender();
  }
  return rt;
}

async function settle(booted) {
  for (let i = 0; i < 10; i += 1) {
    await tick();
    booted.rt.rerender();
  }
}

function walk(node, out = []) {
  if (!node) return out;
  if (Array.isArray(node)) { for (const item of node) walk(item, out); return out; }
  if (typeof node !== "object") return out;
  out.push(node);
  for (const child of node.children || []) walk(child, out);
  return out;
}
function findAll(tree, pred) { return walk(tree).filter(pred); }
function classes(node) {
  const value = node && node.props && node.props.className;
  return typeof value === "string" ? value.split(" ").filter(Boolean) : [];
}
function byClass(tree, cls) { return findAll(tree, (node) => classes(node).includes(cls)); }
function anyByClass(tree, cls) { return byClass(tree, cls).length > 0; }
function textOf(node) {
  if (node === null || node === undefined) return "";
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (typeof node === "object") return textOf(node.children);
  return "";
}
function byText(tree, text) {
  return findAll(tree, (node) => node.type === "button" && textOf(node).indexOf(text) !== -1);
}
// 点击事件桩：菜单按钮会读 e.currentTarget.getBoundingClientRect 算弹出位置。
const RECT = { left: 0, top: 0, right: 44, bottom: 36, width: 44, height: 36 };
// 统一的事件桩：开关会 preventDefault，菜单按钮会读 currentTarget 矩形。
const EVENT = {
  key: "",
  preventDefault() {},
  stopPropagation() {},
  currentTarget: { getBoundingClientRect: () => RECT },
};
function asyncClick(node) {
  return node.props.onClick(EVENT);
}
function fire(node) { return node.props.onClick(EVENT); }

/* ----------------------------------------------------------------- 断言 */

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

console.log("automation 窄屏 v2：开关即主任务 / 整屏分步 / 时间线 / 换档不重发 / 页签收 ⋯");

await check("窄档规则行有 switch 且就地调 host.automation.ruleUpdate（失败回滚提示）", async () => {
  const booted = boot(390);
  await render(booted, booted.props);
  const tree = booted.rt.tree;
  assert.ok(anyByClass(tree, "wba-n-shell"), "390px 应渲染窄档壳");
  // 页签收进 ⋯：断言后再切到规则页签。
  assert.ok(!anyByClass(tree, "wb-tabs"), "窄档不应渲染 chip 页签条");
  const more = findAll(tree, (n) => n.type === "button" && classes(n).includes("wba-n-topmore"))[0];
  assert.ok(more, "顶栏应有 ⋯ 按钮");
  await asyncClick(more);
  await settle(booted);
  const tabBtn = byText(booted.rt.tree, t("rules.title"))[0];
  assert.ok(tabBtn, "⋯ 菜单里应有规则页签");
  await asyncClick(tabBtn);
  await settle(booted);

  const tree2 = booted.rt.tree;
  const rows = byClass(tree2, "wba-n-row");
  assert.equal(rows.length, 2, "规则页应渲染两行规则卡");
  const switches = findAll(tree2, (n) => n.props && n.props.role === "switch");
  assert.equal(switches.length, 2, "每行右端应有开关");
  const before = booted.api.count("host.automation.ruleUpdate");
  // 就地开关：点第一行（每日备份）的开关。
  fire(switches[0]);
  await settle(booted);
  assert.equal(booted.api.count("host.automation.ruleUpdate"), before + 1, "开关应就地调 ruleUpdate");
  const sent = booted.api.calls.filter((c) => c.action === "host.automation.ruleUpdate").pop();
  // 沙箱对象与宿主 realm 原型不同，deepStrictEqual 必误报，改比 JSON。
  assert.equal(JSON.stringify(sent.args), JSON.stringify({ id: "r1", enabled: false }), "应按当前状态取反提交");

  // 失败回滚：第二行开关失败，行内应出现原因提示。
  const booted2 = boot(390);
  booted2.api.api.toggleFails = true;
  await render(booted2, booted2.props);
  const more2 = findAll(booted2.rt.tree, (n) => n.type === "button" && classes(n).includes("wba-n-topmore"))[0];
  await asyncClick(more2);
  await settle(booted2);
  await asyncClick(byText(booted2.rt.tree, t("rules.title"))[0]);
  await settle(booted2);
  const sw2 = findAll(booted2.rt.tree, (n) => n.props && n.props.role === "switch")[1];
  assert.ok(sw2, "开关应在主行右端（非单独操作列）");
  fire(sw2);
  await settle(booted2);
  const html = textOf(booted2.rt.tree);
  assert.ok(html.indexOf(t("auto_narrow_toggleFailed", { reason: "宿主拒绝" })) !== -1, "失败后应显示回滚提示");
});

await check("窄档规则编辑是整屏四步（顶部步骤 + 底部 sticky 上一步/下一步/保存）", async () => {
  const booted = boot(390);
  await render(booted, booted.props);
  // 新建按钮在规则页签的底条：先经 ⋯ 菜单切到规则页签。
  const more0 = findAll(booted.rt.tree, (n) => n.type === "button" && classes(n).includes("wba-n-topmore"))[0];
  await asyncClick(more0);
  await settle(booted);
  await asyncClick(byText(booted.rt.tree, t("rules.title"))[0]);
  await settle(booted);
  // 新建规则 → 整屏编辑器第一屏。
  const newBtn = byText(booted.rt.tree, t("auto_common_create"))[0];
  assert.ok(newBtn, "底条应有新建规则");
  await asyncClick(newBtn);
  await settle(booted);
  const tree = booted.rt.tree;
  const editor = byClass(tree, "wba-n-editor")[0];
  assert.ok(editor, "编辑器应整屏渲染（wba-n-editor）");
  assert.ok(textOf(tree).indexOf(t("auto_narrow_step", { n: 1, total: 4 })) !== -1, "顶部应显示第 1/4 步");
  const nextBtn = byText(tree, t("auto_common_next"))[0];
  assert.ok(nextBtn, "底部 sticky 应有下一步");
  assert.ok(byText(tree, t("auto_common_save")).length === 0, "未到最后一步不应出现保存");
  // 第一步必填名称：先填名称再点下一步（真实流程也是先起名）。
  const nameInput = byClass(tree, "wba-input")[0];
  assert.ok(nameInput, "第一步应有名称输入框");
  // 文本输入走真实 DOM 事件形态（e.target.value）。
  nameInput.props.onChange({ target: { value: "窄档测试规则" } });
  await settle(booted);
  const nextBtn2 = byText(booted.rt.tree, t("auto_common_next"))[0];
  await asyncClick(nextBtn2);
  await settle(booted);
  assert.ok(textOf(booted.rt.tree).indexOf(t("auto_narrow_step", { n: 2, total: 4 })) !== -1, "下一步应进入第 2/4 步");
  const prevBtn = byText(booted.rt.tree, t("auto_common_back"))[0];
  assert.ok(prevBtn, "第 2 步应有上一步");
  await asyncClick(prevBtn);
  await settle(booted);
  assert.ok(textOf(booted.rt.tree).indexOf(t("auto_narrow_step", { n: 1, total: 4 })) !== -1, "上一步应回到第 1/4 步");
});

await check("运行记录是竖排时间线（ul/li + 状态点），不是 table", async () => {
  const booted = boot(390);
  await render(booted, booted.props);
  const more = findAll(booted.rt.tree, (n) => n.type === "button" && classes(n).includes("wba-n-topmore"))[0];
  await asyncClick(more);
  await settle(booted);
  await asyncClick(byText(booted.rt.tree, t("runs.title"))[0]);
  await settle(booted);
  const tree = booted.rt.tree;
  assert.ok(anyByClass(tree, "wba-n-tl"), "应渲染时间线列表 wba-n-tl");
  const items = byClass(tree, "wba-n-tl-item");
  assert.equal(items.length, 3, "时间线应有三条运行记录");
  assert.ok(findAll(items[0], (n) => classes(n).includes("wba-n-dot")).length >= 1, "每条应有状态点");
  assert.equal(findAll(tree, (n) => n.type === "table").length, 0, "窄档运行记录不应出现 table");
  // 点一条 → bottom 详情面板。
  await asyncClick(items[0]);
  await settle(booted);
  assert.ok(textOf(booted.rt.tree).indexOf(t("auto_runs.detail_title")) !== -1, "点时间线应打开运行详情面板");
  // 失败筛选入口。
  const failBtn = byText(booted.rt.tree, t("auto_narrow_failedOnly"))[0];
  assert.ok(failBtn, "时间线上方应有失败筛选入口");
  await asyncClick(failBtn);
  await settle(booted);
  const filtered = byClass(booted.rt.tree, "wba-n-tl-item");
  assert.equal(filtered.length, 1, "只看失败应只剩一条");
});

await check("换档（390→560→800）不重置状态、不重发 ruleList", async () => {
  const booted = boot(390);
  await render(booted, booted.props);
  const before = booted.api.count("host.automation.ruleList");
  assert.ok(before >= 1, "窄档应先拉一次规则");
  // 390 → 560：mid 壳应出现，且不重发 ruleList。
  booted.windowStub.innerWidth = 560;
  booted.roCalls.forEach((ro) => ro.callback());
  await settle(booted);
  assert.ok(anyByClass(booted.rt.tree, "wba-m-shell"), "560px 应渲染中档壳");
  assert.ok(anyByClass(booted.rt.tree, "wb-tabs"), "中档应有一行分段页签");
  assert.equal(booted.api.count("host.automation.ruleList"), before, "换档不应重发 ruleList");
  // 560 → 800：回到桌面形态（wide 壳自取数据，容器取数器休眠）。
  booted.windowStub.innerWidth = 800;
  booted.roCalls.forEach((ro) => ro.callback());
  await settle(booted);
  assert.ok(!anyByClass(booted.rt.tree, "wba-m-shell"), "800px 不应再是中档壳");
  assert.equal(booted.api.count("host.automation.ruleList"), before, "回宽档仍不应重发（wide 自取）");
});

await check("页签窄档收进顶栏 ⋯ 且菜单能切换页签", async () => {
  const booted = boot(390);
  await render(booted, booted.props);
  const tree = booted.rt.tree;
  assert.ok(!anyByClass(tree, "wb-tabs"), "≤519 不应出现页签行");
  const more = findAll(tree, (n) => n.type === "button" && n.props["aria-haspopup"] === "menu")[0];
  assert.ok(more, "顶栏应有 ⋯（aria-haspopup=menu）");
  await asyncClick(more);
  await settle(booted);
  const menuItems = byText(booted.rt.tree, t("config.title"));
  assert.ok(menuItems.length >= 1, "⋯ 菜单应列出四个页签");
  await asyncClick(menuItems[0]);
  await settle(booted);
  assert.ok(anyByClass(booted.rt.tree, "wba-n-body"), "切到设置后应渲染窄档设置清单");
  const limit = byText(booted.rt.tree, t("config.limit.maxRules"));
  assert.ok(limit.length >= 1 || textOf(booted.rt.tree).indexOf(t("config.limit.maxRules")) !== -1, "设置页应显示上限分组");
});

/* --------------------------------------------------- 类名与样式一致性（任务 03） */

/** 读 automation 目录下所有 .cjs 源码，抽 className 里的 wba-* 类名（不含 id 与 keyframes）。 */
function collectClassNames() {
  const dirs = ["packages/shell/client/automation", "packages/shell/client/automation/parts", "packages/shell/client/automation/shells"];
  const found = new Map();
  for (const dir of dirs) {
    for (const file of readdirSync(resolve(ROOT, dir))) {
      if (!file.endsWith(".cjs")) continue;
      const source = readFileSync(resolve(ROOT, dir, file), "utf8");
      for (const match of source.matchAll(/className:\s*"([^"]*)"/g)) {
        for (const name of match[1].split(/\s+/)) {
          if (!name.startsWith("wba-")) continue;
          if (!found.has(name)) found.set(name, new Set());
          found.get(name).add(file);
        }
      }
    }
  }
  return found;
}

await check("自动化源码引用的每个 wba-* 类都有样式规则（不再出现只在 JS 里的裸类名）", async () => {
  const css = require(resolve(ROOT, "packages/shell/client/automation/styles.cjs"));
  const missing = [];
  for (const [name, files] of collectClassNames()) {
    if (!css.includes("." + name)) missing.push(name + " ← " + [...files].join(","));
  }
  assert.deepEqual(missing, [], "这些类被 JS 引用但样式里没有规则：\n" + missing.join("\n"));
});

await check("类名命名统一为带连字符的 wba-n-*（旧的非连字符写法已清空）", async () => {
  const legacy = ["wba-nfield", "wba-nform", "wba-nlabel", "wba-nrow-between", "wba-ngrow", "wba-sec-title"];
  const hits = [];
  for (const dir of ["packages/shell/client/automation", "packages/shell/client/automation/parts", "packages/shell/client/automation/shells"]) {
    for (const file of readdirSync(resolve(ROOT, dir))) {
      if (!file.endsWith(".cjs")) continue;
      const source = readFileSync(resolve(ROOT, dir, file), "utf8");
      for (const name of legacy) {
        const re = new RegExp("(^|[^a-z0-9-])" + name + "(?![a-z0-9-])");
        if (re.test(source)) hits.push(name + " ← " + file);
      }
    }
  }
  assert.deepEqual(hits, [], "仍有旧类名：" + hits.join("；"));
});

await check("按钮四态都有规则：hover / active / focus-visible / disabled", async () => {
  const css = require(resolve(ROOT, "packages/shell/client/automation/styles.cjs"));
  // 壳内裸 button 的四态兜底统一挂在 :where(...) 作用域下，权重为 0，按类的规则可以覆盖。
  const scope = ":where(.wba-wrap,.wba-n-shell,.wba-m-shell,.wba-wide,.wba-panel,.wba-modal) button";
  assert.ok(css.includes(scope + "{"), "缺少壳内裸 button 的外观复位");
  for (const state of [":hover", ":active", ":focus-visible", ":disabled"]) {
    assert.ok(css.includes(scope + state), "壳内裸 button 缺少 " + state + " 兜底");
  }
  // 「⋯」菜单按钮自带 hover/active/展开态，四态在真实控件上也都有。
  for (const state of [":hover", ":active", "[aria-expanded=true]"]) {
    assert.ok(css.includes(".wba-n-topmore" + state), "「⋯」按钮缺少 " + state + " 规则");
  }
  assert.ok(css.includes("appearance:none"), "按钮复位应含 appearance:none（去掉系统灰底）");
  assert.ok(css.includes("font:inherit"), "按钮复位应含 font:inherit（跟随主题字体）");
});

await check("自动化样式不写死颜色（只能走主题 token）", async () => {
  const source = readFileSync(resolve(ROOT, "packages/shell/client/automation/styles.cjs"), "utf8");
  const hard = source.match(/#[0-9a-fA-F]{3,8}\b|rgba?\(/g) || [];
  assert.deepEqual(hard, [], "出现写死颜色：" + hard.join(","));
});

if (failures.length) {
  failures.forEach((f) => console.error("\n" + f.error && (f.error.stack || f.error.message)));
  process.exit(1);
}
console.log("全部通过");
