/**
 * 自动化窄屏 v2 预览：把宿主 automation-page.cjs 连同 automation/ 与共享控件打包进
 * 假宿主页面，供窄屏（320/390/834…）浅深截图核对。机制与 addon-page-preview.mjs 一致：
 * - react 走 window.React 桩（同一份实例，hooks 不炸）；
 * - api 桩实现 host.automation.* 的查询与写入动作，写在 localStorage 之外的内存态即可；
 * - 页面套宿主外壳（.wb-root > .wb-immersive > .wb-immersive-main > .wb-inner），
 *   #stage 按 ?w×?h 设成设备尺寸，useShellWidth 量到的就是真实档位。
 * 用法：node scripts/preview/narrow/automation-narrow-preview.mjs [--port 4701]
 * 页面参数：?theme=light|dark&lang=zh|en&w=320&h=568&tab=rules|runs|config|overview
 *   &click=<按钮文字>（无头截图用，挂载后自动点一次）&openEditor=1（直接开四步编辑）。
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const portArg = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? Number(process.argv[i + 1]) : 4701;
})();

/* ------------------------------------------------------- 产物与样式（服务端组装） */

const hostStyles = createRequire(import.meta.url)(
  path.join(ROOT, "packages/shell/client/styles/styles.cjs")
);
const autoStyles = require2(path.join(ROOT, "packages/shell/client/automation/styles.cjs"));
const sharedStyles = require2(path.join(ROOT, "packages/addons/lib/client-base-styles.cjs"))("wbctl");
const switchStyles = require2(path.join(ROOT, "packages/addons/lib/switch.cjs")).styles;
const stickyStyles = require2(path.join(ROOT, "packages/addons/lib/sticky-bar.cjs")).styles;
const stateStyles = require2(path.join(ROOT, "packages/addons/lib/state-panel.cjs")).styles;
const panelStyles = require2(path.join(ROOT, "packages/addons/lib/panel-host.cjs")).styles;
const menuStyles = require2(path.join(ROOT, "packages/addons/lib/quick-menu.cjs")).styles;
const numStyles = require2(path.join(ROOT, "packages/addons/lib/number-field.cjs")).styles;
const dsStyles = require2(path.join(ROOT, "packages/addons/lib/dropdown-select.cjs")).styles;
const discStyles = require2(path.join(ROOT, "packages/addons/lib/disclosure.cjs")).styles;

function require2(file) {
  return createRequire(import.meta.url)(file);
}

const pageCss = [
  Array.isArray(hostStyles) ? hostStyles.join("\n") : String(hostStyles || ""),
  String(autoStyles || ""),
  sharedStyles, switchStyles, stickyStyles, stateStyles, panelStyles, menuStyles,
  numStyles, dsStyles, discStyles,
].filter(Boolean).join("\n");

/* ------------------------------------------------------- 预览 bundle（服务端一次性构建） */

const bundle = await build({
  stdin: {
    contents: [
      'import page from "./packages/shell/client/pages/automation/automation-page.cjs";',
      'import locale from "./packages/shell/client/automation/locale.cjs";',
      "window.__AUTO_PAGE__ = page;",
      "window.__AUTO_LOCALE__ = locale;",
    ].join("\n"),
    resolveDir: ROOT,
    loader: "js",
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  define: { "process.env.NODE_ENV": '"development"' },
  plugins: [{
    name: "preview-react-global",
    setup(b) {
      b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => ({ path: a.path, namespace: "preview-react" }));
      b.onLoad({ filter: /.*/, namespace: "preview-react" }, (a) => {
        const src =
          a.path === "react" ? "module.exports = window.React;"
          : a.path === "react-dom" ? "module.exports = window.ReactDOM;"
          : a.path === "react-dom/client" ? "module.exports = window.ReactDOM;"
          : "module.exports = {};";
        return { contents: src, loader: "js" };
      });
    },
  }],
});

const reactBundle = await build({
  stdin: {
    contents: `import React from "react"; import ReactDOM from "react-dom/client"; window.React = React; window.ReactDOM = ReactDOM;`,
    resolveDir: ROOT,
    loader: "js",
  },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  define: { "process.env.NODE_ENV": '"development"' },
});

/* ------------------------------------------------------- 假数据：与真 action 同形 */

const NOW = Date.now();
const MIN = 60 * 1000;
function tsAgo(mins) { return NOW - mins * MIN; }
function tsIn(mins) { return NOW + mins * MIN; }

const RULES = [
  { id: "r1", name: "工作日晨报", enabled: true, execMode: "action", origin: "user",
    triggerType: "dailyAt", triggerConfig: { kind: "dailyAt", at: "09:00" },
    actionName: "message.send", nextRunAt: tsIn(45),
    lastRun: { status: "ok", startedAt: tsAgo(24 * 60 + 60), finishedAt: tsAgo(24 * 60 + 60) + 1200 } },
  { id: "r2", name: "收件箱异常告警", enabled: true, execMode: "action", origin: "user",
    triggerType: "interval", triggerConfig: { kind: "interval", everyMinutes: 30 },
    actionName: "message.send", nextRunAt: tsIn(12),
    lastRun: { status: "error", startedAt: tsAgo(90), finishedAt: tsAgo(90) + 900,
      error: "message.send 被额度策略拒绝：perHour 超限" } },
  { id: "r3", name: "跟进任务每日生成", enabled: true, execMode: "agent", origin: "user",
    triggerType: "schedule", triggerConfig: { kind: "schedule" },
    actionName: "tasks.create", agent: { timing: { kind: "daily", daily: { time: "08:30", time_zone: "+08:00" } } },
    nextRunAt: tsIn(11 * 60),
    lastRun: { status: "ok", startedAt: tsAgo(60), finishedAt: tsAgo(60) + 21000 } },
  { id: "r4", name: "标签回收周清点", enabled: true, execMode: "agent", origin: "user",
    triggerType: "schedule", triggerConfig: { kind: "schedule" },
    actionName: "tasks.create", agent: { timing: { kind: "weekly", weekly: { days: [1], time: "20:00", time_zone: "+08:00" } } },
    nextRunAt: tsIn(3 * 24 * 60),
    lastRun: { status: "ok", startedAt: tsAgo(5 * 24 * 60), finishedAt: tsAgo(5 * 24 * 60) + 18000 } },
  { id: "r5", name: "插件内置巡检", enabled: true, execMode: "action", origin: "plugin",
    triggerType: "interval", triggerConfig: { kind: "interval", everyMinutes: 120 },
    actionName: "host.audit", nextRunAt: tsIn(60),
    lastRun: { status: "ok", startedAt: tsAgo(60), finishedAt: tsAgo(60) + 240 } },
  { id: "r6", name: "过期备份提醒", enabled: false, execMode: "action", origin: "user",
    triggerType: "dailyAt", triggerConfig: { kind: "dailyAt", at: "18:00" },
    actionName: "message.send", lastRun: null },
  { id: "r7", name: "周报草稿汇总", enabled: false, execMode: "agent", origin: "user",
    triggerType: "schedule", triggerConfig: { kind: "schedule" },
    actionName: "tasks.create", agent: { timing: { kind: "every", every_seconds: 7 * 24 * 3600 } },
    lastRun: { status: "error", startedAt: tsAgo(8 * 24 * 60), finishedAt: tsAgo(8 * 24 * 60) + 41000,
      error: "agent 会话不可用：投递被暂停" } },
];

function ruleNameOf(id) {
  const hit = RULES.filter((r) => r.id === id)[0];
  return hit ? hit.name : id;
}

const RUNS = [
  { id: "run10", ruleId: "r3", trigger: "schedule", status: "running", startedAt: tsAgo(2), finishedAt: null },
  { id: "run9", ruleId: "r2", trigger: "interval", status: "error", startedAt: tsAgo(90), finishedAt: tsAgo(90) + 900,
    error: "message.send 被额度策略拒绝：perHour 超限", result: null },
  { id: "run8", ruleId: "r1", trigger: "dailyAt", status: "ok", startedAt: tsAgo(24 * 60 + 60),
    finishedAt: tsAgo(24 * 60 + 60) + 1200, result: "已发送到收件箱" },
  { id: "run7", ruleId: "r5", trigger: "interval", status: "skipped", startedAt: tsAgo(24 * 60 + 180),
    finishedAt: tsAgo(24 * 60 + 180) + 30, result: "已有同名记录，跳过" },
  { id: "run6", ruleId: "r3", trigger: "schedule", status: "ok", startedAt: tsAgo(24 * 60 + 210),
    finishedAt: tsAgo(24 * 60 + 210) + 21000, result: "生成 2 条跟进任务" },
  { id: "run5", ruleId: "r7", trigger: "schedule", status: "error", startedAt: tsAgo(8 * 24 * 60),
    finishedAt: tsAgo(8 * 24 * 60) + 41000, error: "agent 会话不可用：投递被暂停", result: null },
  { id: "run4", ruleId: "r1", trigger: "dailyAt", status: "ok", startedAt: tsAgo(2 * 24 * 60),
    finishedAt: tsAgo(2 * 24 * 60) + 1100, result: "已发送到收件箱" },
  { id: "run3", ruleId: "r4", trigger: "schedule", status: "ok", startedAt: tsAgo(5 * 24 * 60),
    finishedAt: tsAgo(5 * 24 * 60) + 18000, result: "周清点完成：回收 3 个标签" },
];

const STABLE_ACTIONS = ["message.send", "tasks.create", "tasks.update", "notes.create", "sites.create"];

/* ------------------------------------------------------- 页面模板 */

const LIGHT_TOKENS =
  "--wb-bg:#f5f7fa;--wb-card:#ffffff;--wb-surface:#fbfcfe;--wb-border:#e5e7eb;--wb-line:#e8eaef;" +
  "--wb-accent:#0a8f7d;--wb-muted:#6b7280;--wb-ok:#1a9c62;--wb-warn:#b7791f;--wb-danger:#bd3b32;" +
  "--dsw-alias-label-primary:#1f2328;--dsw-alias-label-secondary:#5b6472;--dsw-alias-label-tertiary:#8a93a6;" +
  "--dsw-alias-bg-base:#f5f7fa;--dsw-alias-bg-layer-1:#ffffff;--dsw-alias-bg-layer-2:#f7f8fa;" +
  "--dsw-alias-border-l1:#e8eaef;--dsw-alias-border-l2:#e5e7eb;--dsw-alias-brand-primary:#0a8f7d;" +
  "--dsw-alias-label-primary-inverted:#ffffff;--dsw-alias-state-success-primary:#1a9c62;" +
  "--dsw-alias-state-warn-primary:#b7791f;--dsw-alias-state-error-primary:#bd3b32;--dsw-alias-interactive-bg-hover:rgba(15,23,42,.045);color-scheme:light";
const DARK_TOKENS =
  "--wb-bg:#0b1020;--wb-card:#1a1e2a;--wb-surface:#141826;--wb-border:#2f3646;--wb-line:#262c3a;" +
  "--wb-accent:#5b9cff;--wb-muted:#8a93a6;--wb-ok:#4ec98b;--wb-warn:#e0a94a;--wb-danger:#f07b72;" +
  "--dsw-alias-label-primary:#e8ecf4;--dsw-alias-label-secondary:#aab3c5;--dsw-alias-label-tertiary:#8a93a6;" +
  "--dsw-alias-bg-base:#0b1020;--dsw-alias-bg-layer-1:#1a1e2a;--dsw-alias-bg-layer-2:#141826;" +
  "--dsw-alias-border-l1:#262c3a;--dsw-alias-border-l2:#2f3646;--dsw-alias-brand-primary:#5b9cff;" +
  "--dsw-alias-label-primary-inverted:#0b1020;--dsw-alias-state-success-primary:#4ec98b;" +
  "--dsw-alias-state-warn-primary:#e0a94a;--dsw-alias-state-error-primary:#f07b72;color-scheme:dark";

const page = (theme, lang, width, height, tab, click, openEditor) => `<!doctype html><html lang="${lang}" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>automation narrow preview</title>
<style>:root{${theme === "dark" ? DARK_TOKENS : LIGHT_TOKENS}}${pageCss}
html,body{margin:0;padding:0}
body{background:var(--wb-bg,#f5f7fa);color:var(--wb-text,#0f172a)}
#stage{min-height:100vh}
${width ? `#stage{width:${width}px;margin:0 auto;border-left:1px solid var(--wb-line);border-right:1px solid var(--wb-line)}` : ""}
${width && height ? `#stage{position:relative;height:${height}px;min-height:0;overflow:hidden;margin:24px auto;border-radius:16px;border:1px solid var(--wb-line);box-shadow:0 12px 36px rgba(15,23,42,.16);transform:translateZ(0)}
.wb-immersive{position:absolute;inset:0;width:${width}px;height:${height}px;min-height:0}
.wb-root{height:100%;box-sizing:border-box}
.wb-immersive{display:flex;flex-direction:column}
.wb-immersive-main{flex:1;min-height:0;display:flex;flex-direction:column}
.wb-immersive-main>.wb-inner{flex:1;min-height:0;height:100%;display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden}
.wb-immersive-main>.wb-inner>*{flex:1;min-height:0}` : ""}
</style></head>
<body><div id="stage"></div>
<script>
if (new URLSearchParams(location.search).get("bare") === "1") {
  var st = document.getElementById("stage");
  st.style.margin = "0"; st.style.border = "0"; st.style.borderRadius = "0"; st.style.boxShadow = "none";
  document.documentElement.style.overflow = "hidden";
}
</script>
<script src="/react.js"></script>
<script>
window.__LOGS = [];
window.addEventListener("error", function (e) { window.__LOGS.push("[win-error] " + e.message + " @" + (e.filename||"") + ":" + (e.lineno||"")); });
window.addEventListener("unhandledrejection", function (e) { window.__LOGS.push("[unhandled] " + String((e.reason && e.reason.message) || e.reason)); });
var _ce = console.error.bind(console);
console.error = function () { try { window.__LOGS.push("[cerr] " + Array.prototype.map.call(arguments, String).join(" ").slice(0, 300)); } catch (_) {} _ce.apply(console, arguments); };
</script>
<script src="/page.js"></script>
<script>
(async function () {
  var React = window.React;
  var ReactDOM = window.ReactDOM;
  var h = React.createElement;
  var locale = window.__AUTO_LOCALE__;
  var dict = locale[${JSON.stringify(lang)}] || {};
  function t(key, vars) {
    var text = dict[key];
    if (text === undefined) return key;
    if (!vars) return text;
    return String(text).replace(/\\{(\\w+)\\}/g, function (m, name) { return vars[name] === undefined ? m : String(vars[name]); });
  }
  // 假 api：路径尾段是 action 名；写操作改内存态再回数据，供开关/删除/保存核对。
  var store = ${JSON.stringify({ rules: RULES, runs: RUNS })};
  var ACTIONS = ${JSON.stringify(STABLE_ACTIONS)};
  var counters = { toggle: 0 };
  window.__previewCalls = [];
  function actionOf(url) {
    var parts = String(url).split("/");
    return decodeURIComponent(parts[parts.length - 1]);
  }
  var failToggle = new URLSearchParams(location.search).get("failToggle") === "1";
  var api = {
    post: function (url, args) {
      var action = actionOf(url);
      window.__previewCalls.push({ action: action, args: args || null });
      if (action === "host.automation.ruleUpdate") {
        if (failToggle) return Promise.reject(new Error("本地额度校验失败"));
        var rule = store.rules.filter(function (r) { return r.id === args.id; })[0];
        if (rule) rule.enabled = args.enabled !== undefined ? args.enabled : !rule.enabled;
        counters.toggle += 1;
        return Promise.resolve(Object.assign({}, rule));
      }
      if (action === "host.automation.ruleDelete") {
        store.rules = store.rules.filter(function (r) { return r.id !== args.id; });
        return Promise.resolve({ ok: true });
      }
      if (action === "host.automation.ruleRun") {
        var run = { id: "run" + (store.runs.length + 1), ruleId: args.id, trigger: "manual", status: "ok",
          startedAt: Date.now(), finishedAt: Date.now() + 800, result: "手动运行完成" };
        store.runs.unshift(run);
        return Promise.resolve(run);
      }
      if (action === "host.automation.configSet") return Promise.resolve(Object.assign({}, args));
      if (action === "host.automation.ruleCreate") return Promise.resolve(Object.assign({ id: "r" + (store.rules.length + 1) }, args));
      // 函数过不了 JSON：查询动作在页面侧现算（数据本体已内联进 store 与 ACTIONS）。
      var res;
      if (action === "host.automation.ruleList") {
        res = { items: store.rules.map(function (r) { return Object.assign({}, r, { lastRun: r.lastRun && Object.assign({}, r.lastRun) }); }) };
      } else if (action === "host.automation.runList") {
        res = { items: store.runs, cursor: null, limit: (args && args.limit) || 200 };
      } else if (action === "host.automation.actionOptions") {
        res = { actions: ACTIONS, denied: ["vault.read"] };
      } else if (action === "host.automation.agentStatus") {
        res = { available: true, orphans: [] };
      } else if (action === "host.automation.stats") {
        res = { total: store.rules.length, enabled: store.rules.filter(function (r) { return r.enabled; }).length,
          today: { ok: 3, error: 1, skipped: 1 }, userRules: 6, builtinRules: 1 };
      } else if (action === "host.automation.configGet") {
        res = { maxRules: 200, perHour: 30,
          allowedActions: ["message.send", "tasks.create", "tasks.update", "notes.create"] };
      } else if (action === "host.automation.actionCatalog") {
        res = { items: ACTIONS.map(function (name) {
          return { name: name, domain: name.split(".")[0],
            description: name === "message.send" ? "发送一条消息" : "创建或更新一条记录" };
        }) };
      } else if (action === "host.automation.ruleHistory") {
        res = { records: store.runs.filter(function (r) { return r.ruleId === args.id; }).map(function (r) {
          return { messageId: "m" + r.id, deliveredAt: r.startedAt, prompt: r.error || r.result || "已触发" };
        }), earlierRecordsUnavailable: false };
      } else { console.log("[fixture-missing] " + action); res = {}; }
      return Promise.resolve(res);
    },
    get: function (url, args) { return this.post(url, args); },
  };
  var Page = window.__AUTO_PAGE__;
  function pageHead(title, desc) {
    return h("div", { className: "wb-page-head" },
      h("div", { className: "wb-page-title" },
        h("button", { className: "wb-back", type: "button", "aria-label": "返回首页" },
          h("span", { className: "wb-back-icon", "aria-hidden": "true" }, "←"),
          h("span", { className: "wb-back-label" }, "返回首页")),
        h("span", { className: "wb-home-icon" }, "⚡"),
        h("h2", null, title),
        desc ? h("span", { className: "wb-page-desc" }, desc) : null));
  }
  var props = {
    h: h, jsx: { jsx: h, jsxs: h, Fragment: React.Fragment }, React: React,
    api: api, lang: ${JSON.stringify(lang)}, t: t, head: pageHead,
  };
  // 顶栏 + 页签初始值：?tab= 让截图直接落在指定页签（容器把状态放壳外，换档不丢）。
  var frame = h("div", { className: "wb-root" },
    h("div", { className: "wb-immersive" },
      h("div", { className: "wb-immersive-bar" },
        h("button", { type: "button", className: "wb-back", "aria-label": "返回首页" },
          h("span", { className: "wb-back-icon", "aria-hidden": "true" }, "←"),
          h("span", { className: "wb-back-label" }, "返回首页"))),
      h("div", { className: "wb-immersive-main" },
        h("div", { className: "wb-inner wb-wide" }, h(Page, props)))));
  var root = ReactDOM.createRoot(document.getElementById("stage"));
  root.render(frame);
  var query = new URLSearchParams(location.search);
  // ?tab=<key>：挂载后自动切页签（窄档经 ⋯ 菜单、宽档直接点页签），复用真实切换路径。
  var wantsTab = ${JSON.stringify(tab || "")};
  if (wantsTab) {
    var labels = { overview: "概览", rules: "规则", runs: "运行记录", config: "设置" };
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      // 窄档菜单项是 role=menuitem；宽档页签是 button.wb-tab。两种都按文本命中。
      var items = Array.prototype.slice.call(document.querySelectorAll("[role=menuitem],button.wb-tab"));
      var hit = items.filter(function (n) { return (n.textContent || "").trim().indexOf(labels[wantsTab]) >= 0; })[0];
      if (hit) { clearInterval(timer); hit.click(); return; }
      // 窄档：先点一次顶栏 ⋯ 把菜单打开，再等下一轮点项。
      var more = Array.prototype.slice.call(document.querySelectorAll("button")).filter(function (n) {
        return (n.getAttribute("aria-label") || "") === "页面";
      })[0];
      if (more && tries % 2 === 1) more.click();
      if (tries >= 25) clearInterval(timer);
    }, 500);
  }
  var wantsClick = ${JSON.stringify(click || "")};
  if (wantsClick) {
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var nodes = Array.prototype.slice.call(document.querySelectorAll("button,[role=button],a,li"));
      var hit = nodes.filter(function (n) { return (n.textContent || "").trim().indexOf(wantsClick) >= 0; })[0];
      if (hit) { clearInterval(timer); hit.click(); return; }
      if (tries >= 25) { clearInterval(timer); console.log("[preview] 没找到要点击的按钮：" + wantsClick); }
    }, 400);
  }
  var wantsEditor = ${JSON.stringify(openEditor ? "1" : "")};
  if (wantsEditor) {
    // 四步整屏编辑：先确保在规则页签，再点「新建规则」底条主按钮。
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var nodes = Array.prototype.slice.call(document.querySelectorAll("button,[role=button]"));
      // 规则页签点「新建规则」；落在概览页签时点「全部规则」——onNavigate("rules")
      // 也会置 wantNew，同样开出整屏编辑器。
      // 等数据链路就绪（ruleList 已回包）再点，避免取数中途点进空表单态。
      var ready = (window.__previewCalls || []).some(function (c) { return c.action === "host.automation.ruleList"; });
      if (!ready) return;
      var hit = nodes.filter(function (n) {
        var txt = (n.textContent || "").trim();
        return txt.indexOf("新建规则") >= 0 || txt.indexOf("全部规则") >= 0;
      })[0];
      // 编辑器没开出来就一直补点（历史：数据未就绪时点过一次后面状态被吞，面板没出来）。
      if (hit) hit.click();
      if (tries >= 30) clearInterval(timer);
    }, 400);
  }
})();
</script>
</body></html>`;

/* ------------------------------------------------------- 服务 */

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname === "/page.js") {
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(bundle.outputFiles[0].text);
    return;
  }
  if (url.pathname === "/react.js") {
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(reactBundle.outputFiles[0].text);
    return;
  }
  const q = url.searchParams;
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(page(
    q.get("theme") === "dark" ? "dark" : "light",
    q.get("lang") === "en" ? "en" : "zh",
    Number(q.get("w")) || 0,
    Number(q.get("h")) || 0,
    q.get("tab") || "",
    q.get("click") || "",
    q.get("openEditor") === "1",
  ));
});

server.listen(portArg, () => {
  console.log(`automation narrow preview: http://127.0.0.1:${portArg}/?theme=light&w=320&h=568&tab=rules`);
});
