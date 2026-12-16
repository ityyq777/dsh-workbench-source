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
        return wrap({ total: 2, enabled: 2, today: { ok: 3, error: 1, skipped: 0 }, userRules: 2, builtinRules: 0 });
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

// 档位由宿主传进来的 props.display 决定（宿主变体表裁决），视图不再自己量宽度。
// 每个用例独立 boot：迷你 React 的 hook 帧按调用顺序复用，换根组件会拿到上一根的帧。
function boot(display) {
  const rt = createReact();
  const windowStub = {
    // 视口宽度只用于 QuickMenu 弹层定位，不参与档位判断。
    innerWidth: 390,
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
    },
  );
  const api = makeApi();
  const props = {
    h: rt.React.createElement,
    React: rt.React,
    api: api.api,
    lang: "zh",
    t: t,
    display: display || { id: "narrow", width: 390 },
    onBack: () => {},
    head: (title, desc) => rt.React.createElement("div", { className: "wb-page-head" }, title, desc),
  };
  return { rt, view, props, api: busOf(api), windowStub };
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

function tabs(tree) { return byClass(tree, "wba-n-tab"); }
function activeTab(tree) { return tabs(tree).filter((n) => n.props && n.props["aria-selected"] === "true"); }
function tabByText(tree, text) { return tabs(tree).filter((n) => textOf(n).indexOf(text) !== -1)[0]; }

await check("窄档首屏直接是规则页（默认页签=规则，页签条常驻顶栏，不用两跳）", async () => {
  const booted = boot();
  await render(booted, booted.props);
  const tree = booted.rt.tree;
  assert.ok(anyByClass(tree, "wba-n-shell"), "display=narrow 应渲染窄档壳");
  assert.ok(!anyByClass(tree, "wb-tabs"), "窄档不应再渲染桌面 chip 页签条");
  assert.ok(anyByClass(tree, "wba-n-tabs"), "窄档应有常驻页签条");
  assert.equal(tabs(tree).length, 4, "页签条应列出四个页签");
  const active = activeTab(tree);
  assert.equal(active.length, 1, "同时只能有一个选中页签");
  assert.ok(textOf(active[0]).indexOf(t("rules.title")) !== -1, "默认页签应是规则：首屏即主任务");
  assert.ok(anyByClass(tree, "wba-n-back"), "窄档顶栏应有返回首页的返回键");
  // 主任务就是规则行本身：不必再点任何跳转。
  assert.equal(byClass(tree, "wba-n-row").length, 2, "首屏应直接是两行规则卡");
});

await check("规则行开关就地调 host.automation.ruleUpdate（失败回滚提示）", async () => {
  const booted = boot();
  await render(booted, booted.props);
  const tree = booted.rt.tree;
  const switches = findAll(tree, (n) => n.props && n.props.role === "switch");
  assert.equal(switches.length, 2, "每行右端应有开关");
  const before = booted.api.count("host.automation.ruleUpdate");
  fire(switches[0]);
  await settle(booted);
  assert.equal(booted.api.count("host.automation.ruleUpdate"), before + 1, "开关应就地调 ruleUpdate");
  const sent = booted.api.calls.filter((c) => c.action === "host.automation.ruleUpdate").pop();
  // 沙箱对象与宿主 realm 原型不同，deepStrictEqual 必误报，改比 JSON。
  assert.equal(JSON.stringify(sent.args), JSON.stringify({ id: "r1", enabled: false }), "应按当前状态取反提交");

  const booted2 = boot();
  booted2.api.api.toggleFails = true;
  await render(booted2, booted2.props);
  const sw2 = findAll(booted2.rt.tree, (n) => n.props && n.props.role === "switch")[1];
  assert.ok(sw2, "开关应在主行右端（非单独操作列）");
  fire(sw2);
  await settle(booted2);
  const html = textOf(booted2.rt.tree);
  assert.ok(html.indexOf(t("auto_narrow_toggleFailed", { reason: "宿主拒绝" })) !== -1, "失败后应显示回滚提示");
});

await check("窄档规则编辑是整屏四步（顶部步骤 + 底部 sticky 上一步/下一步/保存）", async () => {
  const booted = boot();
  await render(booted, booted.props);
  const newBtn = byText(booted.rt.tree, t("auto_common_create"))[0];
  assert.ok(newBtn, "规则页底条应有新建规则");
  await asyncClick(newBtn);
  await settle(booted);
  const tree = booted.rt.tree;
  const editor = byClass(tree, "wba-n-editor")[0];
  assert.ok(editor, "编辑器应整屏渲染（wba-n-editor）");
  assert.ok(textOf(tree).indexOf(t("auto_narrow_step", { n: 1, total: 4 })) !== -1, "顶部应显示第 1/4 步");
  const nextBtn = byText(tree, t("auto_common_next"))[0];
  assert.ok(nextBtn, "底部 sticky 应有下一步");
  assert.ok(byText(tree, t("auto_common_save")).length === 0, "未到最后一步不应出现保存");
  const nameInput = byClass(tree, "wba-input")[0];
  assert.ok(nameInput, "第一步应有名称输入框");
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

await check("运行记录是竖排时间线（ul/li + 状态点 + 人话摘要），不是 table / 原始 JSON", async () => {
  const booted = boot();
  await render(booted, booted.props);
  const runTab = tabByText(booted.rt.tree, t("runs.title"));
  assert.ok(runTab, "页签条应有运行记录页签");
  await asyncClick(runTab);
  await settle(booted);
  const tree = booted.rt.tree;
  assert.ok(anyByClass(tree, "wba-n-tl"), "应渲染时间线列表 wba-n-tl");
  const items = byClass(tree, "wba-n-tl-item");
  assert.equal(items.length, 3, "时间线应有三条运行记录");
  assert.ok(findAll(items[0], (n) => classes(n).includes("wba-n-dot")).length >= 1, "每条应有状态点");
  assert.equal(findAll(tree, (n) => n.type === "table").length, 0, "窄档运行记录不应出现 table");
  // result 是人话摘要，不再直接铺 JSON.stringify(run.result)。
  assert.ok(textOf(tree).indexOf('{"ran"') === -1, "运行摘要不应是原始 JSON");
  await asyncClick(items[0]);
  await settle(booted);
  assert.ok(textOf(booted.rt.tree).indexOf(t("auto_runs.detail_title")) !== -1, "点时间线应打开运行详情面板");
  const failBtn = byText(booted.rt.tree, t("auto_narrow_failedOnly"))[0];
  assert.ok(failBtn, "时间线上方应有失败筛选入口");
  await asyncClick(failBtn);
  await settle(booted);
  assert.equal(byClass(booted.rt.tree, "wba-n-tl-item").length, 1, "只看失败应只剩一条");
});

await check("换档（narrow→compact→宽档）保留当前页签、不重取规则", async () => {
  const booted = boot();
  await render(booted, booted.props);
  await asyncClick(tabByText(booted.rt.tree, t("runs.title")));
  await settle(booted);
  const before = booted.api.count("host.automation.ruleList");
  assert.ok(before >= 1, "窄档应先拉一次规则");
  await render(booted, Object.assign({}, booted.props, { display: { id: "compact", width: 560 } }));
  assert.ok(anyByClass(booted.rt.tree, "wba-m-shell"), "compact 档应渲染中档壳");
  const midActive = activeTab(booted.rt.tree);
  assert.equal(midActive.length, 1, "中档也应只有一个选中页签");
  assert.ok(textOf(midActive[0]).indexOf(t("runs.title")) !== -1, "换档应保留当前页签");
  // 中档时间线换成两列结构（wba-m-tl-item），条数应与窄档一致。
  const midRows = byClass(booted.rt.tree, "wba-n-tl-item").length + byClass(booted.rt.tree, "wba-m-tl-item").length;
  assert.equal(midRows, 3, "换档后运行记录仍在");
  assert.equal(booted.api.count("host.automation.ruleList"), before, "换档不应重发 ruleList");
  // display 缺省 = 桌面档（宿主没给 display 时也必须有可用的兜底形态）。
  await render(booted, Object.assign({}, booted.props, { display: undefined }));
  assert.ok(!anyByClass(booted.rt.tree, "wba-m-shell"), "宽档不应再是中档壳");
  assert.ok(!anyByClass(booted.rt.tree, "wba-n-shell"), "宽档不应再是窄档壳");
  assert.ok(anyByClass(booted.rt.tree, "wb-page-head"), "宽档应画自己的页头");
});

await check("顶栏 ⋯ 收页级动作（刷新/权限/模板），页签不再藏进菜单", async () => {
  const booted = boot();
  await render(booted, booted.props);
  const tree = booted.rt.tree;
  const more = findAll(tree, (n) => n.type === "button" && n.props["aria-haspopup"] === "menu")[0];
  assert.ok(more, "顶栏应有 ⋯（aria-haspopup=menu）");
  await asyncClick(more);
  await settle(booted);
  const items = findAll(booted.rt.tree, (n) => n.props && n.props.role === "menuitem");
  assert.ok(items.length >= 1, "⋯ 菜单应有页级动作");
  const texts = items.map(textOf);
  assert.ok(!texts.some((x) => x.indexOf(t("runs.title")) !== -1), "页签不应再出现在 ⋯ 菜单里");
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
