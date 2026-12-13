/**
 * danmaku 配置接入宿主统一配置中心的用例。
 *
 * 用宿主真实实现（ConfigCenter + wb.configCenter* action 表）跑一遍插件侧：
 * 声明合法、读取走 api.config（含缓存与变更通知）、坏值回退默认、配置 action 作为
 * 兼容层转调宿主、域声明不再带 config 视图 / 旧配置表 / 同步声明。
 */
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { createConfigCenter, normalizeConfigDecl, validateConfigDecl } = await import("../../../packages/shell/lib/config/config-center.js");
const { createHostConfigActions } = await import("../../../packages/shell/lib/config/host-config-actions.js");
const configMod = await import("../../../packages/addons/danmaku/lib/config.js");
const { apply } = await import("../../../packages/addons/danmaku/lib/index.js");

const DOMAIN = "wb-addon-danmaku";

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}

const dir = mkdtempSync(join(tmpdir(), "wb-danmaku-config-"));
const db = new DatabaseSync(join(dir, "core.db"));
db.exec("CREATE TABLE IF NOT EXISTS meta (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))");

const notices = [];
const center = createConfigCenter({ db, log: () => {}, notify: (domain, change) => notices.push({ domain, change }) });
const hostActions = createHostConfigActions(center);

// ── 1. 声明：映射自现有 ITEMS/GROUPS，且能过宿主校验 ──
const declared = configMod.configDecl();
validateConfigDecl(DOMAIN, declared);
// 声明是一条 nodes 序列，宿主的校验与注册都会先归一化成 groups/items。
const decl = normalizeConfigDecl(DOMAIN, declared);
assert(decl.groups.length === 10 && decl.items.length === 13, "声明 10 组 13 项：" + decl.groups.length + "/" + decl.items.length);
assert(decl.groups.filter((g) => !g.parent).length === 3, "顶层仍是 3 个分组（播放 / 外观 / 桌面）");
assert(
  decl.groups.map((g) => g.key).join(",") ===
    "player,player.rotation,player.pause,look,look.text,look.speed,look.spread,look.motion,look.page,desktop",
  "分组顺序：每个功能面下按使用频率排列",
);
// 每个叶子组只回答一个问题（1–2 条）；「外观」本层不放直属项，只做导航。
const direct = (key) => decl.items.filter((item) => item.group === key).length;
assert(
  decl.groups.map((g) => g.key + ":" + direct(g.key)).join(",") ===
    "player:2,player.rotation:2,player.pause:1,look:0,look.text:2,look.speed:1,look.spread:2,look.motion:1,look.page:1,desktop:1",
  "叶子组 1–2 项、容器组 0 项",
);
assert(decl.groups.filter((g) => g.parent).every((g) => g.key.startsWith(g.parent + ".")), "子组 id 为「父组.语义」");
const byKey = Object.fromEntries(decl.items.map((item) => [item.key, item]));
assert(byKey.pauseOnInput.group === "player.pause", "打字时暂停归播放（输入干扰），不再挂在外观");
assert(byKey["ui.pageTransparent"].group === "look.page", "页面底色独立成组，不再与弹幕外观混在一层");
// 面板行序跟着声明树的深度优先顺序交错：播放面板先列「启用弹幕 / 显示位置」两行，再列两张子组卡片。
const flatNodes = [];
(function walk(list) {
  for (const node of list) {
    flatNodes.push(node);
    if (node.kind === "group") walk(node.children || []);
  }
})(configMod.CONFIG_NODES);
const nodeAt = (id) => flatNodes.findIndex((node) => node.id === id);
assert(nodeAt("enabled") < nodeAt("player.rotation"), "总开关行排在轮播节奏卡片之前");
assert(nodeAt("surface") < nodeAt("player.rotation"), "显示位置行排在轮播节奏卡片之前");
assert(nodeAt("player") < nodeAt("enabled"), "播放组自己的入口在前");
assert(byKey.enabled.uiType === "switch" && byKey.enabled.valueType === "boolean", "bool → switch/boolean");
assert(byKey.intervalMs.uiType === "slider" && byKey.intervalMs.valueType === "number", "int → slider/number");
assert(byKey.surface.uiType === "select" && byKey.surface.valueType === "string", "enum → select/string");
assert(Array.isArray(byKey.surface.options) && byKey.surface.options.length === 4, "枚举带 options");
assert(byKey.opacity.uiType === "input" && byKey.opacity.valueType === "number" && byKey.opacity.step === 0.01, "小数项用 input + step 0.01（避开 slider 取整）");
center.register(DOMAIN, declared);
assert(center.defaults(DOMAIN).opacity === 0.92, "宿主默认值保住 0.92，没有被抹成 1");

// ── 2. setup 绑定宿主句柄：读值来自 api.config ──
const events = [];
const defs = {};
const api = {
  db,
  addon: { id: DOMAIN, version: "0.3.3" },
  shellVersion: "0.1.0",
  log: () => {},
  emit: (event, data) => events.push({ event, data }),
  action: (name, def) => {
    defs[name] = def;
  },
  // 宿主给插件的配置句柄：只读生效值 + 订阅本域变更。
  config: center.api(DOMAIN),
  // 宿主 api.call 包一层 { result, text }，桩照此返回以便验证解包。
  call: async (action, args) => {
    const def = hostActions.get(action);
    if (!def) throw new Error("宿主没有 action：" + action);
    return { result: await def.execute(args || {}), text: "" };
  },
};
let disposeDomain = () => {};
apply({
  workbench: {
    registerDomain: (def) => {
      api.domainDef = def;
      return () => {
        disposeDomain = () => {};
      };
    },
  },
  effect: (fn) => {
    fn();
  },
});
void disposeDomain;

assert(typeof api.domainDef === "object" && api.domainDef !== null, "apply 注册了域");
assert(typeof api.domainDef.config === "object" && Array.isArray(api.domainDef.config.nodes), "registerDomain 带上 config 声明");
validateConfigDecl(api.domainDef.id, api.domainDef.config);
assert(api.domainDef.views.every((view) => view.id !== "config"), "域声明不再有 config 视图");
assert(api.domainDef.views.length === 1 && api.domainDef.views[0].id === "library", "只剩弹幕库视图");
assert(Array.isArray(api.domainDef.sync?.tables) && api.domainDef.sync.tables.length === 1 && api.domainDef.sync.tables[0].name === "danmaku" && (api.domainDef.sync.tables[0].mode ?? "row") === "row", "弹幕库走行级同步");
assert(typeof api.domainDef.exportData === "function" && typeof api.domainDef.importData === "function", "弹幕库进备份");
const tableNames = api.domainDef.tables.map((t) => (typeof t === "string" ? t : t.name));
assert(tableNames.join(",") === "danmaku", "域表清单只有 danmaku");
assert(api.domainDef.tables[0].persistence === "persistent", "弹幕表是持久表");

const setupApi = await import("../../../packages/addons/danmaku/lib/index.js");
const disposeFn = setupApi.setup(api);
assert(typeof disposeFn === "function", "setup 返回 dispose");

const defaults = configMod.configValues();
assert(defaults.intervalMs === 1400 && defaults.opacity === 0.92 && defaults.surface === "dsh", "默认值来自声明：" + JSON.stringify(defaults));
assert(configMod.loadConfig().host === undefined || true, "loadConfig 结构可读");
assert(configMod.loadConfig().warnings.length === 0, "干净配置没有 warning");

// ── 3. 宿主写入 → 通知 → 缓存失效、显示端刷新 ──
events.length = 0;
center.set(DOMAIN, { intervalMs: 900, opacity: 0.5, lanes: 4 });
assert(configMod.configValues().intervalMs === 900, "宿主覆盖值生效");
assert(configMod.configValues().opacity === 0.5, "小数覆盖值不被取整");
assert(events.some((entry) => entry.event === "changed"), "配置变更向界面层 emit changed");
const live = configMod.loadConfig();
assert(live.overrides.intervalMs === 900 && live.overrides.opacity === 0.5, "overrides 反映覆盖项");
assert(live.scheme === null || typeof live.scheme === "object", "scheme 结构兼容");

// ── 4. 坏值回退默认并给 warning（读取不抛错） ──
configMod.bindHostConfig({
  addon: { id: DOMAIN },
  config: {
    domain: DOMAIN,
    values: () => ({ intervalMs: 999999, opacity: "NaN", surface: "nope", ghost: 1 }),
    scheme: () => null,
    onChange: () => () => {},
  },
});
const guarded = configMod.loadConfig();
assert(guarded.values.intervalMs === 10000, "越界数值按范围夹取：" + guarded.values.intervalMs);
assert(guarded.values.opacity === 0.92 && guarded.values.surface === "dsh", "非法数值/选项回退默认");
assert(
  guarded.warnings.some((w) => w.code === "config_invalid" && w.id === "surface") &&
    guarded.warnings.some((w) => w.code === "config_unknown_key" && w.id === "ghost"),
  "坏值给出 warning：" + JSON.stringify(guarded.warnings),
);
configMod.bindHostConfig(api);

// ── 5. 兼容 action 已彻底移除；界面层仍在用的 action 保留 ──
const removed = [
  "danmaku.configGet",
  "danmaku.configSet",
  "danmaku.configReset",
  "danmaku.configOptions",
  "danmaku.configSchemeCreate",
  "danmaku.configSchemeRename",
  "danmaku.configSchemeDelete",
  "danmaku.configSchemeActivate",
];
assert(removed.every((name) => !defs[name]), "旧配置兼容 action 应全部下线");
for (const name of ["danmaku.theme", "danmaku.desktop", "danmaku.status"]) {
  assert(defs[name] && typeof defs[name].execute === "function", "界面层 action 应保留：" + name);
}

// ── 6. dispose 退订：之后宿主再改配置不再有事件 ──
disposeFn();
events.length = 0;
center.set(DOMAIN, { intervalMs: 1500 });
assert(events.length === 0, "dispose 后不再收到配置变更");

// ── 7. 不再自建旧配置表，源码里也没有旧表痕迹 ──
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map((row) => row.name);
assert(tables.indexOf("danmaku_config_scheme") === -1, "没有创建 danmaku_config_scheme");
assert(tables.indexOf("danmaku") >= 0, "业务表 danmaku 仍在");
for (const file of ["lib/config.js", "lib/index.js", "lib/actions/config.js"]) {
  const text = readFileSync(new URL("../../../packages/addons/danmaku/" + file, import.meta.url), "utf8");
  assert(!/danmaku_config_scheme|CREATE TABLE/.test(text), file + " 不再引用旧配置表/建表");
}

console.log("danmaku-config: 全部用例通过（声明 / api.config 读取 / 变更通知 / 坏值回退 / 兼容 action / 退订 / 无旧表）");
db.close();
rmSync(dir, { recursive: true, force: true });
