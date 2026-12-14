/**
 * 宿主偏好（界面 / 事件队列 / 审计 / 自动化）与客户端接线的回归测试。
 *
 * A. 首页卡片密度以宿主配置为唯一真相：渲染出来的根节点带对应 mode-* 类。
 * B. 0.25.0 之前留在 localStorage 的值一次性迁成配置覆盖项，迁完打标记；之后旧键不再生效。
 * C. 事件队列四项默认值的归一（非法值就地回落，不因配置脏数据报错）。
 * D. 审计保留期默认 7 天，读取时夹在 7–3650。
 * E. 客户端构建产物确实把配置接进去了（数据页展示项、审计页条数、队列默认值）。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createContext, runInContext } from "node:vm";
import { join } from "node:path";

const root = new URL("../../../", import.meta.url).pathname;

function reactStub() {
  return {
    createElement: (type, props, ...children) => ({
      type,
      props: Object.assign({}, props || {}, children.length ? { children: children.length === 1 ? children[0] : children } : {}),
    }),
    Fragment: "Fragment",
    createContext: (v) => ({ Provider: (p) => p, Consumer: () => null, _currentValue: v }),
    useContext: () => ({}), useId: () => "id",
    useMemo: (fn) => fn(), useCallback: (fn) => fn, useRef: (v) => ({ current: v }),
    // store 订阅走 useSyncExternalStore：桩里直接读快照。
    useSyncExternalStore: (_sub, get) => get(),
    forwardRef: (render) => render, memo: (c) => c,
    Component: function Component(props) { this.props = props || {}; this.state = {}; },
  };
}

function nodes(node) {
  const out = [];
  (function walk(n) {
    if (!n || typeof n !== "object") return;
    out.push(n);
    for (const child of [n.props?.children].flat(Infinity)) walk(child);
  })(node);
  return out;
}

/** 加载构建产物里的壳客户端；返回渲染首页的 helper 与请求记录。 */
async function harness({ configValues, configOverrides, storage, configSetFails }) {
  const react = reactStub();
  // 只执行副作用、不执行清理函数：清理会把「等请求回来再 setState」的 alive 标记提前置假。
  react.useEffect = (fn) => { fn(); };
  const jsx = { jsx: react.createElement, jsxs: react.createElement, Fragment: "Fragment" };
  const calls = [];
  const state = { values: Object.assign({}, configValues) };
  const fetch = async (url, init) => {
    const path = String(url);
    const method = (init && init.method) || "GET";
    if (path.includes("/workbench/api/domains") && method === "GET") return { json: async () => ({ ok: true, domains: [], shellVersion: "0.25.0" }) };
    if (path.includes("wb.configGet")) {
      calls.push({ action: "wb.configGet" });
      return { json: async () => ({ ok: true, result: { values: Object.assign({}, state.values), overrides: Object.assign({}, configOverrides) } }) };
    }
    if (path.includes("wb.configSet")) {
      const body = JSON.parse((init && init.body) || "{}");
      calls.push({ action: "wb.configSet", values: body.values });
      if (configSetFails) return { json: async () => ({ ok: false, error: "boom" }) };
      Object.assign(state.values, body.values);
      Object.assign(configOverrides, body.values);
      return { json: async () => ({ ok: true, result: { values: state.values, overrides: configOverrides } }) };
    }
    return { json: async () => ({ ok: true }) };
  };
  const document = {
    documentElement: { lang: "zh" }, head: { appendChild: () => {} }, getElementById: () => null,
    createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "" }),
  };
  const sandbox = {
    console, setTimeout, clearTimeout, fetch,
    EventSource: function () { this.addEventListener = () => {}; this.close = () => {}; },
    navigator: { language: "zh-CN" }, document,
    // 外壳要订阅设备描述符：真实浏览器有这些监听口，桩里补上最小实现。
    addEventListener() {}, removeEventListener() {}, matchMedia: () => null,
    innerWidth: 1400, innerHeight: 900,
    getComputedStyle: () => ({ getPropertyValue: () => "", paddingTop: "0px", paddingRight: "0px", paddingBottom: "0px", paddingLeft: "0px" }),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    ResizeObserver: function () { this.observe = () => {}; this.disconnect = () => {}; },
    localStorage: storage || { getItem: () => null, setItem: () => {} },
  };
  sandbox.window = sandbox;
  createContext(sandbox);
  runInContext(readFileSync(join(root, "packages/shell/client/client.js"), "utf8"), sandbox, { filename: "client.js" });
  const factory = sandbox.__ModuleLoader__.modules["dsh-workbench"];
  const mod = factory((name) => (name === "react" ? react : name === "react/jsx-runtime" ? jsx : {}));
  let mainSlot = null;
  mod.apply({
    effect: () => {},
    locale: { register: () => () => {}, bind: () => (k) => k },
    theme: { subscribe: () => () => {} },
    slots: { inject: (name, cb) => { if (cb) cb(); }, register: (slot, slotRender) => { if (slot && slot.name === "main") mainSlot = slotRender; return () => {}; } },
  });
  const states = [];
  let cursor = 0;
  react.useState = (initial) => {
    const i = cursor++;
    if (!(i in states)) states[i] = typeof initial === "function" ? initial() : initial;
    return [states[i], (value) => { states[i] = typeof value === "function" ? value(states[i]) : value; }];
  };
  function renderPage() {
    cursor = 0;
    let page = mainSlot();
    for (let depth = 0; depth < 6 && typeof page.type === "function"; depth += 1) page = page.type(page.props);
    return page;
  }
  renderPage();
  await new Promise((r) => setTimeout(r, 20));
  const out = { page: renderPage(), render: renderPage, calls, states };
  return out;
}

function fakeStorage(initial) {
  const map = new Map(Object.entries(initial || {}));
  return {
    map,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
  };
}

function modeOf(page) {
  const found = nodes(page).find((n) => typeof n.props?.className === "string" && /(^|\s)wb-home(\s|$)/.test(n.props.className));
  assert.ok(found, "应渲染首页根节点");
  return found.props["data-card-mode"] || "";
}

try {
  // A. 配置即真相
  {
    const { page } = await harness({ configValues: { "ui.homeCardMode": "list" }, configOverrides: { "ui.homeCardMode": "list" } });
    assert.equal(modeOf(page), "list", "首页密度应取宿主配置");
  }
  // B. 旧 localStorage 一次性迁移
  {
    const storage = fakeStorage({ "wb.home.cardMode": "small" });
    const overrides = {};
    const { page, calls } = await harness({ configValues: {}, configOverrides: overrides, storage });
    const sets = calls.filter((c) => c.action === "wb.configSet");
    assert.equal(sets.length, 1, "应有且只有一次迁移写入");
    assert.deepEqual(sets[0].values, { "ui.homeCardMode": "small" }, "应把旧值写成覆盖项");
    assert.equal(storage.map.get("wb.home.cardModeMigrated"), "1", "迁完应打标记");
    assert.equal(modeOf(page), "small", "迁移后立即按旧值渲染");
  }
  // C. 已迁移：旧键不再生效
  {
    const storage = fakeStorage({ "wb.home.cardMode": "list", "wb.home.cardModeMigrated": "1" });
    const overrides = {};
    const { page, calls } = await harness({ configValues: {}, configOverrides: overrides, storage });
    assert.equal(calls.filter((c) => c.action === "wb.configSet").length, 0, "已迁移不应再写配置");
    assert.equal(modeOf(page), "standard", "旧键不应再影响首页");
  }
  // D. 配置已有覆盖项时旧值不覆盖它
  {
    const storage = fakeStorage({ "wb.home.cardMode": "small" });
    const overrides = { "ui.homeCardMode": "list" };
    const { page, calls } = await harness({ configValues: { "ui.homeCardMode": "list" }, configOverrides: overrides, storage });
    assert.equal(calls.filter((c) => c.action === "wb.configSet").length, 0, "配置优先，不应被旧值覆盖");
    assert.equal(modeOf(page), "list");
    assert.equal(storage.map.get("wb.home.cardModeMigrated"), "1", "即使不写配置也要打标记，避免每次启动重试");
  }

  // C. 事件队列默认值归一
  const queueMod = await import("../../../packages/shell/client/pages/queue/event-queue-page.cjs").catch(() => null);
  // .cjs 带 lucide require，改用构建产物里的模块导出更稳：直接从源码文本抽函数不现实，
  // 这里用 node:vm 以 stub require 加载源文件。
  const vm = await import("node:vm");
  const qsandbox = {
    console, setTimeout, clearTimeout,
    require: (name) => (name.startsWith("lucide-react") ? { default: () => null } : {}),
    module: { exports: {} }, exports: {},
  };
  qsandbox.module.exports = qsandbox.exports;
  vm.runInNewContext(readFileSync(join(root, "packages/shell/client/pages/queue/event-queue-page.cjs"), "utf8"), qsandbox, { filename: "event-queue-page.cjs" });
  const { normalizeQueueDefaults } = qsandbox.module.exports;
  assert.ok(typeof normalizeQueueDefaults === "function", "应导出 normalizeQueueDefaults");
  // vm 里造出来的对象原型不同，deepStrictEqual 会因引用不等而失败，这里比 JSON。
  const json = (v) => JSON.stringify(v);
  assert.equal(json(normalizeQueueDefaults({ pageSize: 100, autoRefresh: true, refreshSeconds: 15, retentionDays: 30 })), json({
    pageSize: 100, autoRefresh: true, refreshSeconds: 15, retentionDays: 30,
  }));
  assert.equal(json(normalizeQueueDefaults({ pageSize: 33, autoRefresh: "true", refreshSeconds: 0, retentionDays: 999 })), json({
    pageSize: 50, autoRefresh: false, refreshSeconds: 5, retentionDays: 7,
  }));
  assert.equal(json(normalizeQueueDefaults(null)), json({ pageSize: 50, autoRefresh: false, refreshSeconds: 5, retentionDays: 7 }));
  assert.equal(normalizeQueueDefaults({ refreshSeconds: 2.7 }).refreshSeconds, 2, "秒数取整");

  // D. 审计保留期默认 7 天
  const { openDb } = await import("../../../packages/core/lib/index.js");
  const audit = await import("../../../packages/shell/lib/infra/audit.js");
  assert.equal(audit.AUDIT_LIMITS.retentionDays, 7, "审计保留期默认值应为 7 天");
  const db = openDb(":memory:");
  audit.setAuditMeta(db, "audit.retentionDays", "3");
  const log = new audit.AuditLog(db, () => Date.now());
  assert.equal(log.retentionDays(), 7, "低于下限应夹回 7");
  audit.setAuditMeta(db, "audit.retentionDays", "9999");
  assert.equal(log.retentionDays(), 3650, "高于上限应夹回 3650");
  audit.setAuditMeta(db, "audit.retentionDays", "");
  assert.equal(log.retentionDays(), 7, "未设置时用默认 7");

  // E. 客户端产物接线
  const clientJs = readFileSync(join(root, "packages/shell/client/client.js"), "utf8");
  for (const needle of ["ui.homeCardMode", "ui.pageShell", "ui.auditPageSize", "ui.queuePageSize", "ui.queueAutoRefresh", "ui.queueRefreshSeconds", "ui.queueRetentionDays"]) {
    assert.ok(clientJs.includes(needle), "client.js 应包含 " + needle);
  }
  // 全屏档的外壳：宿主页在 fullscreen 下要套既有的沉浸式外壳，且不叠第二条第 wb-immersive-bar。
  assert.ok(clientJs.includes("wb-host-shell"), "client.js 应渲染宿主全屏壳");
  assert.ok(clientJs.includes("wb-host-shell-main"), "client.js 应渲染宿主全屏壳主区");
  // 设置面板里内嵌的那份工作台带 inline，不套全屏壳。
  assert.ok(/inline: true/.test(clientJs), "设置页内嵌工作台应传 inline: true");
  // 审计页大小改由页面容器从配置中心读；原先由路由直接透传 defaultPageSize，
  // 拆出 audit-page.cjs 后这条透传不存在了，改钉住真正的读取点。
  const auditPageSrc = readFileSync(join(root, "packages/shell/client/pages/audit/audit-page.cjs"), "utf8");
  assert.ok(auditPageSrc.includes('preferences["ui.auditPageSize"]'), "audit-page.cjs 必须从 preferences 读 ui.auditPageSize");
  const hostPages = readFileSync(join(root, "packages/shell/client/host/host-pages.cjs"), "utf8");
  for (const needle of ["ui.dataPageSize", "ui.dataShowSystemColumns", "ui.dataIncludeDeleted", "data.pageSize"]) {
    assert.ok(hostPages.includes(needle), "host-pages.cjs 应映射 " + needle);
  }
  const configForm = readFileSync(join(root, "packages/shell/client/pages/config/config-form.cjs"), "utf8");
  // 自动化允许清单已删掉，宿主配置页不再需要 actions 专用控件。
  assert.ok(!configForm.includes('ui === "actions"'), "config-form 不应再有 actions 控件分支");
  const queueSrc = readFileSync(join(root, "packages/shell/client/pages/queue/event-queue-page.cjs"), "utf8");
  assert.ok(!queueSrc.includes("olderThanDays: 7"), "清理天数不应再写死 7");
  assert.ok(!queueSrc.includes("5000)"), "轮询间隔不应再写死 5000");

  console.log("HOST PREFS TEST PASS：配置即真相、旧值一次性迁移、队列默认值、审计保留期、客户端接线");
} catch (e) {
  console.error("HOST PREFS TEST FAIL:", e && e.stack ? e.stack : e);
  process.exit(1);
}
