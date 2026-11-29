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

const { createConfigCenter, validateConfigDecl } = await import("../packages/shell/lib/config/config-center.js");
const { createHostConfigActions } = await import("../packages/shell/lib/config/host-config-actions.js");
const configMod = await import("../packages/addons/danmaku/lib/config.js");
const { apply } = await import("../packages/addons/danmaku/lib/index.js");

const DOMAIN = "wb-addon-danmaku";

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}

const dir = mkdtempSync(join(tmpdir(), "wb-danmaku-config-"));
const db = new DatabaseSync(join(dir, "core.db"));
db.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
db.exec("CREATE TABLE IF NOT EXISTS sync_change_log (seq INTEGER PRIMARY KEY AUTOINCREMENT, table_name TEXT NOT NULL, row_id TEXT NOT NULL, op TEXT NOT NULL, payload TEXT, origin TEXT NOT NULL, updated_at INTEGER NOT NULL)");

const notices = [];
const center = createConfigCenter({ db, log: () => {}, notify: (domain, change) => notices.push({ domain, change }) });
const hostActions = createHostConfigActions(center);

// ── 1. 声明：映射自现有 ITEMS/GROUPS，且能过宿主校验 ──
const decl = configMod.configDecl();
validateConfigDecl(DOMAIN, decl);
assert(decl.groups.length === 3 && decl.items.length === 12, "声明 3 组 12 项：" + decl.groups.length + "/" + decl.items.length);
const byKey = Object.fromEntries(decl.items.map((item) => [item.key, item]));
assert(byKey.enabled.uiType === "switch" && byKey.enabled.valueType === "boolean", "bool → switch/boolean");
assert(byKey.intervalMs.uiType === "slider" && byKey.intervalMs.valueType === "number", "int → slider/number");
assert(byKey.surface.uiType === "select" && byKey.surface.valueType === "string", "enum → select/string");
assert(Array.isArray(byKey.surface.options) && byKey.surface.options.length === 4, "枚举带 options");
assert(byKey.opacity.uiType === "input" && byKey.opacity.valueType === "number" && byKey.opacity.step === 0.01, "小数项用 input + step 0.01（避开 slider 取整）");
center.register(DOMAIN, decl);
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
assert(typeof api.domainDef.config === "object" && Array.isArray(api.domainDef.config.items), "registerDomain 带上 config 声明");
validateConfigDecl(api.domainDef.id, api.domainDef.config);
assert(api.domainDef.views.every((view) => view.id !== "config"), "域声明不再有 config 视图");
assert(api.domainDef.views.length === 1 && api.domainDef.views[0].id === "library", "只剩弹幕库视图");
assert(api.domainDef.sync === undefined && api.domainDef.exportData === undefined && api.domainDef.importData === undefined, "去掉同步/导出/导入声明");
assert(api.domainDef.tables.join(",") === "danmaku", "域表清单只有 danmaku");

const setupApi = await import("../packages/addons/danmaku/lib/index.js");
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

// ── 5. 兼容 action：async、转调宿主 wb.configCenter* 并解包 result ──
const compat = [
  "danmaku.configGet",
  "danmaku.configSet",
  "danmaku.configReset",
  "danmaku.configSchemeCreate",
  "danmaku.configSchemeRename",
  "danmaku.configSchemeDelete",
  "danmaku.configSchemeActivate",
];
assert(compat.every((name) => defs[name] && typeof defs[name].execute === "function"), "兼容 action 齐全");
assert(compat.every((name) => defs[name].execute.constructor.name === "AsyncFunction"), "配置 action 已改为 async");
assert(compat.every((name) => /已由宿主配置中心接管/.test(defs[name].description)), "兼容 action 标注已由宿主中心接管");

const got = await defs["danmaku.configGet"].execute({});
assert(got.domain === DOMAIN && got.values.intervalMs === 900, "configGet 读到宿主值");
assert(got.declared && got.declared.items.length === 12, "configGet 带宿主声明");
assert(Array.isArray(got.items) && got.items.length === 12 && Array.isArray(got.groups), "configGet 保留旧形状 items/groups");

const saved = await defs["danmaku.configSet"].execute({ values: { lanes: 6 } });
assert(saved.changed.join(",") === "lanes" && saved.values.lanes === 6, "configSet 落到宿主方案");

const reset = await defs["danmaku.configReset"].execute({ ids: ["lanes"] });
assert(reset.values.lanes === 7, "configReset 按 keys 回默认");

const created = await defs["danmaku.configSchemeCreate"].execute({ name: "安静模式", from: "default" });
assert(created.state.scheme && created.state.scheme.name === "安静模式", "建方案并启用");
assert(created.state.values.intervalMs === 1400, "from=default 从声明默认值开始");
const schemeId = created.state.scheme.id;

const renamed = await defs["danmaku.configSchemeRename"].execute({ id: schemeId, name: "静音模式" });
assert(renamed.state.scheme.name === "静音模式", "方案改名");
const back = await defs["danmaku.configSchemeActivate"].execute({ id: "" });
assert(back.id === null, "id 传空 → 回到默认");
const removed = await defs["danmaku.configSchemeDelete"].execute({ id: schemeId });
assert(removed.state.schemes.every((scheme) => scheme.id !== schemeId), "方案删除");
assert(removed.state.schemes.length === 1 && removed.state.schemes[0].name === "本机配置", "设置过的域留下兜底的「本机配置」");
assert(removed.state.activeSchemeId === null, "删掉当前方案后回到默认");

// 没有宿主连接时给明确错误，而不是静默返回假数据。
configMod.bindHostConfig({ addon: { id: DOMAIN } });
let noHost = null;
try {
  await defs["danmaku.configGet"].execute({});
} catch (error) {
  noHost = error;
}
assert(noHost && /宿主配置中心不可用/.test(noHost.message), "未注入 api.call 时报错：" + (noHost && noHost.message));
configMod.bindHostConfig(api);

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
  const text = readFileSync(new URL("../packages/addons/danmaku/" + file, import.meta.url), "utf8");
  assert(!/danmaku_config_scheme|CREATE TABLE/.test(text), file + " 不再引用旧配置表/建表");
}

console.log("danmaku-config: 全部用例通过（声明 / api.config 读取 / 变更通知 / 坏值回退 / 兼容 action / 退订 / 无旧表）");
db.close();
rmSync(dir, { recursive: true, force: true });
