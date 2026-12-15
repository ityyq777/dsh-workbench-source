// Agent 可调用开关的 UI 回归：共享 Action 页的开关渲染与切换、不可放开的安全约束标记、
// 宿主 actions.list 数据源，以及各业务插件「默认仅界面」声明是否与迁移清单一致。
// 静态部分只读源码文本，不加载插件本体；动态部分用 data-ui-harness 的最小 React 同步渲染。
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const VIEW_SRC = resolve(ROOT, "packages/addons/lib/action-schema-view.cjs");

// 迷你 React 展开函数组件后会更新 node.children，但 props.children 仍是展开前的引用；
// 取子节点时优先用 node.children，避免遍历到未展开的旧树。
const kids = (node) => {
  const own = node && Array.isArray(node.children) && node.children.length ? node.children : null;
  const c = own || (node && node.props ? node.props.children : null);
  return c == null ? [] : Array.isArray(c) ? c.flat(Infinity).filter((x) => x != null) : [c];
};
const walk = (n) => (n && typeof n === "object" ? [n, ...kids(n).flatMap(walk)] : []);
const text = (n) => {
  if (n == null || typeof n === "boolean") return "";
  if (typeof n === "string" || typeof n === "number") return String(n);
  return kids(n).map(text).join(" ");
};
const hasClass = (n, cls) => String((n.props && n.props.className) || "").split(/\s+/).includes(cls);
const find = (tree, fn) => walk(tree).find(fn);
const findAll = (tree, fn) => walk(tree).filter(fn);
const settle = async () => { await new Promise((r) => setImmediate(r)); };
// jsx 工厂的 children 归一化：harness 的 expand 只接受数组。
const kidsOf = (props) => {
  const c = props ? props.children : null;
  return c == null || typeof c === "boolean" ? [] : Array.isArray(c) ? c.flat(Infinity).filter((x) => x != null) : [c];
};

function mount(payload, options = {}, lang = "zh") {
  const rt = createReact();
  const view = loadCjs(VIEW_SRC, { react: rt.React })(options);
  let tree = rt.mount(view.ActionSchemaView, { api: payload.api, lang });
  return {
    view,
    tree: () => tree,
    rerender() { tree = rt.rerender(); return tree; },
  };
}

const ORIGINS = ["ui", "plugin", "agent", "sync"];

const roster = {
  ok: true,
  shellVersion: "0.8.0",
  domains: [{ id: "wb-addon-vault", title: "保险箱", version: "1.4.2", actionCount: 3 }],
  actions: [
    { name: "vault.status", domain: "wb-addon-vault", description: "只读状态", input: { type: "object", properties: {} }, origins: ORIGINS.slice(), originsDeclared: ORIGINS.slice(), originsSource: "declared" },
    { name: "vault.secretList", domain: "wb-addon-vault", description: "密钥列表", input: { type: "object", properties: {} }, origins: ["ui"], originsDeclared: ["ui", "plugin"], originsSource: "declared" },
    // 老宿主 / agent 视角不带 origins：既不给多选，也不给「全部关闭」的假象。
    { name: "vault.legacy", domain: "wb-addon-vault", description: "未注入来源字段", input: { type: "object", properties: {} } },
  ],
};

// ── 来源多选：勾选状态、切换、固定来源 ────────────────────────────────
{
  const calls = [];
  const api = {
    call(name, args) {
      calls.push({ name, args });
      if (name === "actions.setActionOrigins") {
        return Promise.resolve({ ok: true, result: { action: args.action, origins: args.origins, source: "meta" } });
      }
      assert.equal(name, "actions.list", "Action 页只读宿主注册表");
      assert.equal(args.domain, "wb-addon-vault", "单域模式只回本域");
      return Promise.resolve({ ok: true, result: roster });
    },
    schema() { throw new Error("Action 页不得走宿主统一 schema 接口"); },
  };
  const m = mount({ api }, { domain: "vault", prefix: "wbv" });
  await settle();
  let tree = m.rerender();
  assert.equal(calls.length, 1);

  const chips = findAll(tree, (n) => n.props && n.props["data-origin-row"]);
  assert.equal(chips.length, 8, "两条带 origins 的 action 各四个来源 chip；未注入来源的不渲染");
  assert.ok(chips.every((n) => n.type === "input" && n.props.type === "checkbox"), "来源多选用原生 checkbox");
  const rows = [...new Set(chips.map((n) => n.props["data-origin-row"]))];
  assert.deepEqual(rows, ["vault.status", "vault.secretList"]);
  const pressed = chips.filter((n) => n.props.checked === true).map((n) => n.props["data-origin-row"] + ":" + n.props["data-origin"]);
  assert.deepEqual(pressed, ["vault.status:ui", "vault.status:plugin", "vault.status:agent", "vault.status:sync", "vault.secretList:ui"]);
  assert.ok(!find(tree, (n) => n.props && n.props["data-origin-row"] === "vault.legacy"), "未注入 origins 时不给多选");
  // 声明是上界：secretList 只支持 ui/plugin，agent 与 sync 这两个 chip 必须点不动。
  const bound = chips.filter((n) => n.props["data-origin-row"] === "vault.secretList");
  assert.deepEqual(bound.map((n) => [n.props["data-origin"], n.props.disabled, n.props["data-origin-supported"]]),
    [["ui", false, "1"], ["plugin", false, "1"], ["agent", true, "0"], ["sync", true, "0"]], "只有 action 声明支持的来源才可配置");

  // 给「vault.secretList」加上 agent：只传 action + 归一后的数组，宿主负责归属与校验。
  calls.length = 0;
  const agentChip = chips.find((n) => n.props["data-origin-row"] === "vault.secretList" && n.props["data-origin"] === "agent");
  agentChip.props.onChange();
  await settle();
  tree = m.rerender();
  assert.equal(JSON.stringify(calls), JSON.stringify([{ name: "actions.setActionOrigins", args: { action: "vault.secretList", origins: ["ui", "agent"] } }]));
  const after = find(tree, (n) => n.props && n.props["data-origin-row"] === "vault.secretList" && n.props["data-origin"] === "agent");
  assert.equal(after.props.checked, true, "宿主返回后复选框应就地变为选中");
  assert.match(text(tree), /已更新允许来源/);

  // 再取消 ui 之外的最后一个来源：数组从 ["ui","agent"] 变 ["agent"]
  calls.length = 0;
  find(tree, (n) => n.props && n.props["data-origin-row"] === "vault.secretList" && n.props["data-origin"] === "ui").props.onChange();
  await settle();
  m.rerender();
  assert.equal(JSON.stringify(calls), JSON.stringify([{ name: "actions.setActionOrigins", args: { action: "vault.secretList", origins: ["agent"] } }]));
}

// ── 来源筛选：子插件页与宿主页都能按来源过滤 ────────────────────────
{
  const mixed = {
    ok: true, shellVersion: "0.8.0", domains: [],
    actions: [
      { name: "vault.status", domain: "wb-addon-vault", input: { type: "object", properties: {} }, origins: ["ui", "plugin", "agent"], originsDeclared: ["ui", "plugin", "agent"], originsSource: "declared" },
      { name: "vault.onlyUi", domain: "wb-addon-vault", input: { type: "object", properties: {} }, origins: ["ui"], originsDeclared: ["ui", "plugin"], originsSource: "declared" },
      { name: "vault.noAgent", domain: "wb-addon-vault", input: { type: "object", properties: {} }, origins: ["ui", "plugin"], originsDeclared: ["ui", "plugin"], originsSource: "declared" },
      { name: "vault.legacy", domain: "wb-addon-vault", input: { type: "object", properties: {} } },
    ],
  };
  const api = { call() { return Promise.resolve({ ok: true, result: mixed }); } };
  const m = mount({ api }, { domain: "vault", prefix: "wbv" });
  await settle();
  let tree = m.rerender();
  // 来源筛选已是共享下拉：先在工具栏上找到它的触发按钮（data-origin-filter 透传在按钮上），
  // 点开展开后浮层里才是 role="option" 的选项——断言点开这一下真的能看到四个来源 + 全部。
  const filter = find(tree, (n) => n.props && Object.prototype.hasOwnProperty.call(n.props, "data-origin-filter"));
  assert.ok(filter, "工具栏应有一个来源筛选下拉");
  assert.equal(filter.props["data-value"], "", "默认应为「全部来源」");
  filter.props.onClick();
  const options = findAll(m.rerender(), (n) => n.props && n.props.role === "option").map((n) => n.props["data-value"]);
  assert.deepEqual(options, ["", "ui", "plugin", "agent", "sync"], "筛选选项覆盖四个来源 + 全部");
  const names = () => findAll(m.tree(), (n) => n.type === "code" && String(n.props.children || "").startsWith("vault.")).map((n) => String(n.props.children));
  assert.equal(names().length, 4, "不筛选时四条都在");
  // 切来源同样只能通过界面：点开触发器 → 点选项。
  const originTrigger = () => find(m.rerender(), (n) => n.props && Object.prototype.hasOwnProperty.call(n.props, "data-origin-filter"));
  const originOption = (value) => find(m.rerender(), (n) => n.props && n.props.role === "option" && n.props["data-value"] === value);
  const pickOrigin = (value) => {
    if (!originOption(value)) originTrigger().props.onClick();
    const option = originOption(value);
    assert.ok(option, "找不到来源选项 " + value);
    option.props.onClick();
  };
  pickOrigin("agent");
  await settle();
  tree = m.rerender();
  assert.deepEqual(names(), ["vault.status"], "按 agent 筛只剩允许 agent 的那条（未注入来源的不算）");
  pickOrigin("plugin");
  await settle();
  tree = m.rerender();
  assert.deepEqual(names().sort(), ["vault.noAgent", "vault.status"], "按 plugin 筛得两条");
}

// ── 取消最后一个来源：拒绝并提示，不发请求 ───────────────────────────
{
  const one = { ok: true, shellVersion: "0.8.0", domains: [], actions: [{ name: "vault.only", domain: "wb-addon-vault", input: { type: "object", properties: {} }, origins: ["ui"], originsSource: "declared" }] };
  const calls = [];
  const api = {
    call(name, args) { calls.push({ name, args }); return Promise.resolve({ ok: true, result: one }); },
  };
  const m = mount({ api }, { domain: "vault", prefix: "wbv" });
  await settle();
  let tree = m.rerender();
  find(tree, (n) => n.props && n.props["data-origin"] === "ui" && n.props["data-origin-row"] === "vault.only").props.onChange();
  await settle();
  tree = m.rerender();
  assert.equal(calls.length, 1, "只剩一个来源时不许清空，不发写请求");
  assert.match(text(tree), /至少要保留一个来源/);
}

// ── 切换失败：显示原因、状态不变（不假装成功） ────────────────────────
{
  const fixture = { ok: true, shellVersion: "0.8.0", domains: [], actions: [{ name: "vault.status", domain: "wb-addon-vault", input: { type: "object", properties: {} }, origins: ["ui"], originsDeclared: ["ui", "agent"], originsSource: "declared" }] };
  const api = {
    call(name) {
      if (name === "actions.list") return Promise.resolve({ ok: true, result: fixture });
      return Promise.resolve({ ok: false, error: "本机 meta 写失败" });
    },
  };
  const m = mount({ api }, { domain: "vault", prefix: "wbv" });
  await settle();
  let tree = m.rerender();
  find(tree, (n) => n.props && n.props["data-origin"] === "agent" && n.props["data-origin-row"] === "vault.status").props.onChange();
  await settle();
  tree = m.rerender();
  assert.match(text(tree), /更新允许来源失败/);
  assert.match(text(tree), /本机 meta 写失败/);
  assert.equal(find(tree, (n) => n.props && n.props["data-origin"] === "agent").props.checked, false, "失败时来源保持原值");
}

// ── 宿主「Action 权限」页的取数与域勾选：一次取全部域，默认只勾 wb-shell ──────
{
  const hostRoster = {
    ok: true,
    shellVersion: "0.8.0",
    domains: [
      { id: "wb-addon-vault", title: "保险箱", version: "1.4.2", actionCount: 1 },
      { id: "wb-shell", title: "宿主元 action", actionCount: 2 },
    ],
    actions: [
      { name: "audit.list", domain: "wb-shell", description: "查审计", input: { type: "object", properties: { action: { type: "string" } } }, origins: ORIGINS.slice(), originsDeclared: ORIGINS.slice(), originsSource: "declared" },
      { name: "actions.setActionOrigins", domain: "wb-shell", description: "改允许来源", input: { type: "object", properties: {} }, origins: ["ui"], originsDeclared: ["ui"], originsSource: "declared" },
      { name: "vault.status", domain: "wb-addon-vault", description: "保险箱状态", input: { type: "object", properties: {} }, origins: ORIGINS.slice(), originsDeclared: ORIGINS.slice(), originsSource: "declared" },
    ],
  };
  const calls = [];
  const api = {
    call(name, args) {
      calls.push({ name, args });
      return Promise.resolve({ ok: true, result: hostRoster });
    },
    schema() { throw new Error("宿主页也不得走 /workbench/api/schema"); },
  };
  const m = mount({ api }, { domain: "wb-shell", source: "actions.list", multiDomain: true, prefix: "wb" });
  await settle();
  let tree = m.rerender();
  assert.equal(
    JSON.stringify(calls),
    JSON.stringify([{ name: "actions.list", args: { detail: true } }]),
    "多域页不带 domain 调 actions.list：一次拿到全部域与全量 schema",
  );
  assert.equal(m.view.DOMAIN, "wb-shell", "默认选中的仍是宿主元域");

  // 左侧域清单：每个已注册域一个原生复选框，外加一键全选。
  const picker = find(tree, (n) => n.props && n.props["data-domain-picker"] === "1");
  assert.ok(picker, "应渲染左侧域清单");
  // 宽档的域清单常显：窄档改由宿主 actions-card 壳把域选择收进抽屉，共享选域器不再自带折叠。
  assert.equal(picker.props["data-collapsed"], undefined, "共享选域器不自带窄档折叠，结构切换留给各档壳");
  let boxes = findAll(tree, (n) => n.props && n.props["data-domain"]);
  assert.equal(JSON.stringify(boxes.map((n) => n.props["data-domain"])), JSON.stringify(["wb-shell", "wb-addon-vault"]), "宿主元域排最前，其余域也不漏");
  assert.ok(boxes.every((n) => n.type === "input" && n.props.type === "checkbox"), "域清单必须是原生复选框");
  assert.ok(boxes[0].props.checked && !boxes[1].props.checked, "默认只勾宿主元域");
  const allBox = find(tree, (n) => n.props && n.props["data-domain-all"] === "1");
  assert.ok(allBox, "应有全选复选框");
  assert.equal(allBox.props.checked, false, "还有域没勾时全选不选中");

  let body = text(tree);
  assert.match(body, /宿主 action 的允许来源/);
  assert.match(body, /audit\.list/);
  assert.match(body, /2 \/ 2 个 action/, "默认只统计 wb-shell 的 action");
  assert.ok(!body.includes("vault.status"), "没勾的域不展示 action");
  assert.equal(findAll(tree, (n) => n.props && n.props["data-origin-row"]).length, 8, "两张卡 × 四个来源");
  const pinned = findAll(tree, (n) => n.props && n.props["data-origin-row"] === "actions.setActionOrigins");
  assert.ok(pinned.length === 4 && pinned.every((n) => n.props.disabled === true), "权限设置自身的来源被钉死，界面改不动");
  assert.ok(pinned.filter((n) => n.props["data-origin-supported"] === "0").length === 3, "只有 ui 在声明范围内，其余三个连开关都不该给");
  assert.ok(!body.includes("v1.4.2"), "只勾一个域时展示该域版本；宿主元域没有版本");
  assert.match(body, /已选 1 \/ 2/, "左栏进度显示已选域数");

  // 勾上第二个域：右侧换成两个域的 action，计数与已选数同步。
  boxes[1].props.onChange({});
  tree = m.rerender();
  body = text(tree);
  assert.ok(body.includes("vault.status"), "勾上的域应展示其 action");
  assert.match(body, /3 \/ 3 个 action/);
  assert.match(body, /已选 2 \/ 2/);
  assert.ok(!body.includes("v1.4.2"), "多选时页头不再显示单个域版本，避免误读为整页所属域");
  boxes = findAll(tree, (n) => n.props && n.props["data-domain"]);
  assert.ok(boxes.every((n) => n.props.checked === true), "两个域都勾上");
  const allBox2 = find(tree, (n) => n.props && n.props["data-domain-all"] === "1");
  assert.equal(allBox2.props.checked, true, "全部勾上时全选应为选中");

  // 全选一次清空：右侧给出「先勾域」的提示，而不是「该域没有注册 action」。
  allBox2.props.onChange({});
  tree = m.rerender();
  body = text(tree);
  assert.match(body, /先在左侧勾选要查看的域/);
  assert.ok(!find(tree, (n) => n.props && n.props["data-origin-row"]), "没勾域时不渲染任何来源开关");

  // 再点全选：一次勾回全部域。
  find(tree, (n) => n.props && n.props["data-domain-all"] === "1").props.onChange({});
  tree = m.rerender();
  assert.equal(findAll(tree, (n) => n.props && n.props["data-domain"]).filter((n) => n.props.checked).length, 2, "全选应把域全部勾上");
}

// ── 宿主页模块：真实挂载 actionsPage，确认走 wb-shell 的 action 端点 ──────
{
  const rt = createReact();
  const pages = loadCjs(resolve(ROOT, "packages/shell/client/chrome/system-pages.cjs"), { react: rt.React });
  const hostRoster = {
    ok: true,
    shellVersion: "0.8.0",
    domains: [{ id: "wb-shell", title: "宿主元 action", actionCount: 1 }],
    actions: [{ name: "audit.list", domain: "wb-shell", description: "查审计", input: { type: "object", properties: {} }, origins: ORIGINS.slice(), originsDeclared: ORIGINS.slice(), originsSource: "declared" }],
  };
  const posts = [];
  const api = {
    post(path, body) {
      posts.push({ path, body });
      return Promise.resolve({ ok: true, result: hostRoster });
    },
  };
  const t = (key) => ({ tab_action: "Action", tab_action_list: "列表", tab_action_audit: "审计", tab_actions: "Action 权限", actions_desc: "按域查看 action", action_desc: "Action 页" }[key] || key);
  const jsxJsx = (type, props) => {
    const p = Object.assign({}, props);
    const kidsIn = p.children;
    delete p.children;
    return rt.React.createElement(type, p, ...(Array.isArray(kidsIn) ? kidsIn : kidsIn === undefined ? [] : [kidsIn]));
  };
  const jsx = { jsx: jsxJsx, jsxs: jsxJsx };
  const el = pages.actionsPage({ jsx, t, lang: "zh", api, head: (title, desc) => rt.React.createElement("div", { className: "head" }, title, desc) });
  rt.mount(function HostPage() { return el; }, {});
  await settle();
  const tree = rt.rerender();
  assert.equal(posts.length, 1, "宿主页只发一次 actions.list 请求");
  assert.equal(posts[0].path, "/domains/wb-shell/actions/actions.list", "宿主页直接打 wb-shell 的 action 端点");
  assert.equal(JSON.stringify(posts[0].body), JSON.stringify({ detail: true }), "多域页向宿主要全量清单");
  assert.match(text(tree), /Action 权限/);
  assert.match(text(tree), /audit\.list/);
  const cards = pages.manageCards({ t, systemCard: (key, icon, title) => rt.React.createElement("b", { "data-card": key }, title) });
  // 「数据」与「数据备份」合并成一个入口后少一张卡：备份页签收进数据页里；
  // 0.35.41 下线工作台自己的插件页后，「插件」卡也不再有。
  assert.equal(cards.length, 10, "Action 与审计合卡、合并备份页签、下线插件页、加资源卡后共十张卡");
  assert.equal(
    JSON.stringify(cards.map((c) => c.props["data-card"])),
    JSON.stringify(["roles", "actions", "queue", "automation", "resources", "views", "data", "config", "theme", "account"]),
    "首页管理卡只剩一张 Action 卡，不再有独立审计卡",
  );
}

// ── 静态接线：宿主页面 / 文案 / 各插件声明 ───────────────────────────
{
  // 页面路由已拆到 pages/workbench/page.cjs；client.src.cjs 只剩宿主入口与桥。
  const shellClient = readFileSync(resolve(ROOT, "packages/shell/client/pages/workbench/page.cjs"), "utf8");
  const systemPages = readFileSync(resolve(ROOT, "packages/shell/client/chrome/system-pages.cjs"), "utf8");
  // 页面按屏宽裁决到三档壳：路由挂容器，容器再交给变体表，宽档兜底仍是共享双栏视图。
  assert.match(shellClient, /require\("\.\.\/action\/action-page\.cjs"\)\.ActionPagesView/, "宿主路由应挂到 Action 合并页容器");
  assert.match(shellClient, /route === "actions" \|\| route === "audit"/, "旧 audit 深链保留为兼容入口");
  const actionsWideSrc = readFileSync(resolve(ROOT, "packages/shell/client/pages/actions/actions-wide.cjs"), "utf8");
  assert.match(actionsWideSrc, /createActionSchemaView\(\{\s*domain: "wb-shell",\s*source: "actions\.list",\s*multiDomain: true/, "宽档复用共享 Action 页的多域模式");
  assert.match(actionsWideSrc, /actions\/" \+ encodeURIComponent\(action\)/, "宿主页应直接打 wb-shell 的 action 端点");
  const variantsSrc = readFileSync(resolve(ROOT, "packages/shell/client/host/host-variants.cjs"), "utf8");
  // Action 权限与审计日志合并后：PAGES 里只有一条 action（合并页自己三档），
  // 两页面板在 PANEL_VARIANTS 里各自三档（不进 PAGES，免得视图总览多出两条页面）。
  assert.match(variantsSrc, /action: \{[\s\S]{0,200}?component: ActionShells\.actionWide/, "PAGES 里要有合并后的 action 页");
  assert.match(variantsSrc, /PANEL_VARIANTS = \{[\s\S]{0,200}?id: "actions",[\s\S]{0,200}?component: ActionsWide\.actionsWide/, "面板变体表保留 Action 权限三档");
  assert.match(variantsSrc, /id: "audit",[\s\S]{0,200}?component: AuditWide\.auditWide/, "面板变体表保留审计三档");
  // 首页卡片区已拆到 home-cards.cjs：壳只负责把 manageCards 传进去，渲染在 home-cards 里。
  const homeCards = readFileSync(resolve(ROOT, "packages/shell/client/pages/home/home-cards.cjs"), "utf8");
  assert.match(shellClient, /manageCards: SystemPages\.manageCards/, "首页管理区应有 Action 权限等入口");
  assert.match(homeCards, /props\.manageCards\(\{/, "home-cards 应渲染管理入口网格");
  assert.ok(!/agentListPage/.test(shellClient), "Agent 权限清单页的路由必须删掉");

  assert.ok(!/agentListPage|agent_list_/.test(systemPages), "宿主页模块不得残留 Agent 权限清单实现");

  const locale = readFileSync(resolve(ROOT, "packages/shell/client/locale/locale.cjs"), "utf8");
  assert.equal((locale.match(/tab_actions:/g) || []).length, 2, "中英文都要有「Action 权限」文案");
  assert.ok(!/tab_agent_list|agent_list_desc|agent_list_col_/.test(locale), "Agent 权限清单的死键必须清掉");

  // 声明层：权限只剩 origins 一个字段，agentEnabled / agentLocked 必须绝迹。
  const pluginFile = (id) => resolve(ROOT, "packages/addons", id, "lib/domain/actions.js");
  // 口径：原 agentEnabled:false → origins: ["ui", "agent"] + originsDefault: ["ui"]
  // （本身支持 agent、默认只给界面，用户可在界面打开）；原 agentLocked → origins: ["ui"]（不可放开）。
  // 数字跟随当前注册表（新增/下线 action 时要一起改），它挡的是「某个 action 的来源声明被误改」。
  const expected = {
    calendar: { ui: 0, agentOff: 7 },
    contacts: { ui: 0, agentOff: 6 },
    mail: { ui: 2, agentOff: 11 },
    salary: { ui: 0, agentOff: 0 },
    // vault.repairAad 支持 agent 且默认开放（agentOn），不走 originsDefault 降级，所以单独计。
    vault: { ui: 11, agentOff: 0, agentOn: 1 },
  };
  for (const [id, want] of Object.entries(expected)) {
    const src = readFileSync(pluginFile(id), "utf8");
    assert.equal((src.match(/origins: \["ui"\]/g) || []).length, want.ui, id + " 的 origins:[\"ui\"] 声明数量");
    assert.equal((src.match(/origins: \["ui", "agent"\]/g) || []).length, want.agentOff + (want.agentOn || 0), id + " 的 origins:[\"ui\", \"agent\"] 声明数量");
    assert.equal((src.match(/originsDefault: \["ui"\]/g) || []).length, want.agentOff, id + " 的 originsDefault:[\"ui\"] 数量应与「支持但默认关闭」一致");
    assert.ok(!/agentEnabled|agentLocked/.test(src), id + " 不得残留 agentEnabled / agentLocked（权限只用来源数组）");
  }

  // 插件自己的执行期 guard 原样保留：数组是第一道门，execute 里的 origin 判断是第二道。
  const contacts = readFileSync(pluginFile("contacts"), "utf8");
  assert.match(contacts, /origin !== "ui" && origin !== "agent"/, "contacts 的 origin guard 应放行 agent、继续拒绝 plugin/sync");
  const vault = readFileSync(pluginFile("vault"), "utf8");
  assert.equal((vault.match(/only\(ctx, \["ui", "agent"/g) || []).length, 7, "原本就允许 agent 的读类保持原样");
  // 只给插件的后台动作必须声明 plugin，否则邮件同步这类跨插件调用会被来源闸门拦下
  // （2026-11-21 的教训：vault.lease 写成 ["ui"] 后邮件同步报「不允许 plugin 来源调用」）。
  assert.equal((vault.match(/origins: \["plugin"\]/g) || []).length, 4, "后台专用动作应声明只给 plugin");
  assert.equal((vault.match(/origins: \["ui", "plugin"\]/g) || []).length, 3, "界面与后台都能调的应声明 ui+plugin");
  for (const name of ["vault.lease", "vault.subjectRegister", "vault.subjectSecrets", "vault.bindingPurge"]) {
    const at = vault.indexOf('api.action("' + name + '"');
    assert.ok(vault.slice(at, at + 120).includes('origins: ["plugin"]'), name + " 必须声明 plugin 来源");
  }
  for (const name of ["vault.setup", "vault.secretReveal", "vault.lease"]) {
    assert.ok(vault.includes('], "' + name + '")'), name + " 的原 guard 必须保留（来源数组放开也不能绕过它）");
  }

  // 共享 Action 页与宿主实现：不得再出现旧的开关协议。
  const viewSrc = readFileSync(VIEW_SRC, "utf8");
  assert.ok(!/setAgentAccess|agentEnabled|agentLocked/.test(viewSrc), "共享 Action 页不得残留 agent 开关协议");
  const actionsSrc = readFileSync(resolve(ROOT, "packages/shell/src/actions/actions.ts"), "utf8");
  assert.ok(!/setAgentAccess|createAgentAccess/.test(actionsSrc), "宿主不得再注册 agent 开关");
  assert.match(actionsSrc, /actions\.setActionOrigins/, "宿主应提供来源设置动作");
  assert.match(actionsSrc, /ACTION_ORIGIN_DENIED/, "越界来源应有独立错误码");
}

console.log("AGENT ACCESS UI TEST PASS");
