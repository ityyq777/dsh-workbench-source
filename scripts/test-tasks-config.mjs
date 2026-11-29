/**
 * 任务插件配置移交宿主配置中心后的用例。
 *
 * 原先覆盖「建表 / 默认值 / 方案 CRUD」的后端断言随旧配置表一起删掉了，
 * 这里改为验证新的契约：
 * 1. configDecl() 能被宿主 validateConfigDecl 接受（分组、控件类型、默认值都合法）；
 * 2. registerDomain 带上 config 声明，views 不再有 config 页，同步/备份不再声明旧表；
 * 3. 读取改走 api.config.values() 的本地缓存，宿主 onChange 时失效，越界值回退默认并给 warning；
 * 4. 8 个旧配置 action 仍可用（兼容一个版本），只是转调宿主 wb.configCenter*。
 */
import { configDecl, bindHostConfig, configDomainId, loadConfig, configValues, configState, registerConfigActions, CONFIG_GROUPS, CONFIG_ITEMS } from "../packages/addons/tasks/lib/infra/config.js";
import { validateConfigDecl } from "../packages/shell/lib/config/config-center.js";

function assert(cond, msg) { if (!cond) throw new Error("ASSERT: " + msg); }
function eq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  assert(a === b, msg + "（实际：" + a + "，期望：" + b + "）");
}

// ── 1. 声明：旧 GROUPS/ITEMS 映射成宿主 DomainConfigDecl ──
const decl = configDecl();
validateConfigDecl("tasks", decl); // 不合法会直接抛错，消息里带具体项
assert(decl.groups.length === CONFIG_GROUPS.length, "分组数量应与 CONFIG_GROUPS 一致");
assert(decl.items.length === CONFIG_ITEMS.length, "配置项数量应与 CONFIG_ITEMS 一致");
eq(decl.items.map((item) => item.key), CONFIG_ITEMS.map((item) => item.id), "声明项的 key 应与旧 id 一一对应");
const byKey = new Map(decl.items.map((item) => [item.key, item]));
for (const item of decl.items) {
  assert(typeof item.name === "string" && item.name.length > 0, item.key + " 缺少中文名");
  assert(item.group && decl.groups.some((group) => group.key === item.group), item.key + " 的分组不存在");
  assert(item.default !== undefined, item.key + " 缺少默认值");
  if (item.uiType === "select" || item.uiType === "multiselect") {
    assert(Array.isArray(item.options) && item.options.length > 0, item.key + " 缺 options");
    for (const option of item.options) {
      assert(typeof option.label === "string" && option.label.length > 0, item.key + " 的选项缺 label");
      assert(typeof option.value === item.valueType.replace("[]", ""), item.key + " 的选项值类型与 valueType 不一致");
    }
  }
}
// 旧类型映射的关键几项：多态控件不能退化
eq(byKey.get("ui.bodyMode").uiType, "select", "enum 应映射为 select");
eq(byKey.get("ui.bodyMode").valueType, "string", "字符串枚举是 string");
eq(byKey.get("list.pageSize").valueType, "number", "数字枚举是 number");
eq(byKey.get("ui.expandDepth").uiType, "slider", "int 应映射为 slider");
eq(byKey.get("form.autoCreateTags").uiType, "switch", "bool 应映射为 switch");
eq(byKey.get("stats.sections").uiType, "multiselect", "multi 应映射为 multiselect");
eq(byKey.get("stats.sections").valueType, "string[]", "multi 的 valueType 是 string[]");

// ── 2. 注册声明：config 在、config 视图没了、旧表不再声明 ──
const { apply } = await import("../packages/addons/tasks/lib/index.js");
let domain = null;
apply({
  workbench: { registerDomain(def) { domain = def; return () => {}; } },
  effect(fn) { fn(); },
});
assert(domain && domain.id === "wb-addon-tasks", "应注册任务域");
eq(domain.config, decl, "registerDomain 应带上 configDecl()");
eq(domain.views.map((view) => view.id), ["stats", "tasks", "timeline"], "views 不应再有 config 页");
assert(!domain.tables.includes("task_config_scheme"), "tables 不应再声明 task_config_scheme");
assert(!domain.sync.tables.some((table) => table.name === "task_config_scheme"), "同步不应再声明 task_config_scheme");

// ── 3. 读取走 api.config 缓存，越界值回退默认 ──
const defaults = {};
for (const item of CONFIG_ITEMS) defaults[item.id] = Array.isArray(item.default) ? item.default.slice() : item.default;
let valuesCalls = 0;
let listener = null;
let hostValues = { ...defaults };
const hostConfig = {
  domain: "tasks",
  values() { valuesCalls += 1; return hostValues; },
  scheme() { return { id: "scheme-1", name: "方案甲" }; },
  onChange(cb) { listener = cb; return () => { listener = null; }; },
};
const forwarded = [];
const hostPayload = {};
function call(name, args) { forwarded.push({ name, args }); return Promise.resolve({ result: hostPayload[name] }); }
bindHostConfig({ addon: { id: "wb-addon-tasks" }, config: hostConfig, call });
assert(configDomainId() === "wb-addon-tasks", "转调宿主应使用业务域 id（registerDomain 的 id）");

eq(configValues(null), defaults, "未设置覆盖项时应得到声明默认值");
assert(valuesCalls === 1, "首次读取只应取一次宿主值（实际 " + valuesCalls + " 次）");
configValues(null);
assert(valuesCalls === 1, "再次读取应命中缓存，不再调宿主");
eq(loadConfig(null).scheme, { id: "scheme-1", name: "方案甲", updatedAt: null }, "scheme 应来自宿主");

// 越界/坏值：宿主写入 999 绕过配置页时，插件读取回退默认并给 warning
hostValues = { ...defaults, "list.pageSize": 999, "stats.sections": ["recentPublish", "trend"] };
assert(typeof listener === "function", "应订阅宿主 onChange");
listener({ reason: "set", itemKeys: ["list.pageSize"] });
const afterChange = loadConfig(null);
assert(valuesCalls === 2, "宿主通知后应重新取值");
eq(afterChange.values["list.pageSize"], 12, "越界值应回退默认");
assert(afterChange.warnings.some((w) => w.id === "list.pageSize"), "越界值应留下 warning");
eq(afterChange.values["stats.sections"], ["recent", "eventTrend"], "读取时旧区块 id 应迁移");
eq(afterChange.overrides["list.pageSize"], undefined, "回退默认的值不算覆盖项");

// 方案切换也走同一条失效路径
hostValues = { ...defaults };
listener({ reason: "scheme" });
eq(configValues(null), defaults, "切换方案后应读到新值");

// 旧 configState 结构保留（配置页/脚本仍可能读）：不再暴露方案表
const state = configState(null);
eq(state.domain, "tasks", "configState.domain");
eq(state.items.map((item) => item.id), CONFIG_ITEMS.map((item) => item.id), "configState.items");
eq(state.schemes, [], "configState 不再列方案表");

// ── 4. 兼容 action：原样转调宿主 ──
const defs = {};
registerConfigActions({ action(name, def) { defs[name] = def; } });
const compat = [
  "tasks.configGet", "tasks.configSet", "tasks.configReset",
  "tasks.configSchemeCreate", "tasks.configSchemeRename", "tasks.configSchemeDelete", "tasks.configSchemeActivate",
  "tasks.configOptions",
];
for (const name of compat) assert(typeof defs[name] && typeof defs[name].execute === "function", name + " 应保留");
for (const name of compat) assert(/由宿主配置中心接管/.test(defs[name].description || ""), name + " 的说明应写明已由宿主接管");

async function mustReject(run, part, msg) {
  try { await run(); }
  catch (err) {
    assert(String(err && err.message).includes(part), msg + "（实际：" + (err && err.message) + "）");
    return;
  }
  throw new Error("ASSERT: " + msg + "（没有报错）");
}

// 读类
hostPayload["wb.configCenterGet"] = { domain: "tasks", declared: decl, values: defaults, schemes: [] };
eq(await defs["tasks.configGet"].execute({}), hostPayload["wb.configCenterGet"], "configGet 应原样返回宿主快照");
eq(forwarded.at(-1), { name: "wb.configCenterGet", args: { domain: "wb-addon-tasks" } }, "configGet 转调参数");

// 写类：归一化后再转调，宿主不认的键/值在插件侧就拦下
forwarded.length = 0;
hostPayload["wb.configCenterSet"] = { domain: "tasks", values: defaults, changed: [{ key: "list.pageSize", value: 24 }] };
const setResult = await defs["tasks.configSet"].execute({ values: { "list.pageSize": 24, "stats.sections": ["recentPublish"] } });
eq(setResult, hostPayload["wb.configCenterSet"], "configSet 应原样返回宿主结果");
eq(forwarded.at(-1).name, "wb.configCenterSet", "configSet 转调 wb.configCenterSet");
eq(forwarded.at(-1).args.values, { "list.pageSize": 24, "stats.sections": ["recent"] }, "configSet 应转发归一化后的值");

forwarded.length = 0;
await mustReject(() => defs["tasks.configSet"].execute({ values: { "no.such.key": 1 } }), "未知配置项", "未知键应报错");
await mustReject(() => defs["tasks.configSet"].execute({ values: { "list.pageSize": 999 } }), "list.pageSize", "越界值应报错");
await mustReject(() => defs["tasks.configSet"].execute({ values: {} }), "没有要保存的配置项", "空批次应报错");
await mustReject(() => defs["tasks.configSet"].execute({ values: { "list.pageSize": 24, "nope.key": 1 } }), "nope.key", "整批校验失败应报错");
assert(forwarded.length === 0, "校验失败不应转到宿主（实际转了 " + forwarded.length + " 次）");

// 重置
forwarded.length = 0;
hostPayload["wb.configCenterReset"] = { domain: "tasks", reset: ["list.pageSize"] };
await defs["tasks.configReset"].execute({ ids: ["list.pageSize"] });
eq(forwarded.at(-1), { name: "wb.configCenterReset", args: { domain: "wb-addon-tasks", keys: ["list.pageSize"] } }, "configReset 转调参数");
await defs["tasks.configReset"].execute({});
eq(forwarded.at(-1).args, { domain: "wb-addon-tasks", keys: undefined }, "不带 ids 表示全部重置");
await mustReject(() => defs["tasks.configReset"].execute({ ids: ["nope.key"] }), "未知配置项", "重置未知键应报错");

// 方案 CRUD
forwarded.length = 0;
hostPayload["wb.configCenterSchemeCreate"] = { domain: "tasks", activeSchemeId: "s2" };
await defs["tasks.configSchemeCreate"].execute({ name: "工作日", from: "default" });
eq(forwarded.at(-1), { name: "wb.configCenterSchemeCreate", args: { domain: "wb-addon-tasks", name: "工作日", from: "default" } }, "schemeCreate 转调参数");
await defs["tasks.configSchemeCreate"].execute({ name: "默认来源" });
eq(forwarded.at(-1).args.from, "current", "方案来源缺省为 current");
await defs["tasks.configSchemeRename"].execute({ id: "s2", name: "改名" });
eq(forwarded.at(-1), { name: "wb.configCenterSchemeRename", args: { domain: "wb-addon-tasks", id: "s2", name: "改名" } }, "schemeRename 转调参数");
await defs["tasks.configSchemeDelete"].execute({ id: "s2" });
eq(forwarded.at(-1), { name: "wb.configCenterSchemeDelete", args: { domain: "wb-addon-tasks", id: "s2" } }, "schemeDelete 转调参数");
await defs["tasks.configSchemeActivate"].execute({});
eq(forwarded.at(-1).args.id, null, "空 id 表示回到默认");
await defs["tasks.configSchemeActivate"].execute({ id: "s3" });
eq(forwarded.at(-1).args.id, "s3", "切换方案转 id");

// 选项清单从宿主声明里取
const options = await defs["tasks.configOptions"].execute({});
eq(options.domain, "wb-addon-tasks", "configOptions.domain");
eq(options.groups, decl.groups, "configOptions 分组来自宿主声明");
eq(options.items, decl.items, "configOptions 项来自宿主声明");

// 未绑定宿主（例如单测直接 import）时明确报错，而不是静默返回默认值
bindHostConfig({ addon: { id: "wb-addon-tasks" }, config: null, call: null });
await mustReject(() => defs["tasks.configGet"].execute({}), "宿主配置中心不可用", "未绑定宿主时 configGet 应报错");

console.log("tasks-config: 全部用例通过（configDecl 契约 / 视图与同步声明 / api.config 缓存与回退 / 8 个兼容 action 转调）");

// ── 5. 与宿主配置中心真机联调：注册声明 → 写入 → 插件读到 ──
const { DatabaseSync } = await import("node:sqlite");
const { mkdtempSync, rmSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");
const { createConfigCenter, CONFIG_TABLE } = await import("../packages/shell/lib/config/config-center.js");
const { createHostConfigActions } = await import("../packages/shell/lib/config/host-config-actions.js");
const { migrateLegacyForDomain } = await import("../packages/shell/lib/config/config-host-domain.js");

const dir = mkdtempSync(join(tmpdir(), "wb-tasks-config-"));
const db = new DatabaseSync(join(dir, "host.db"));
db.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
const center = createConfigCenter({ db });
center.register("wb-addon-tasks", configDecl());
eq(CONFIG_TABLE, "host_config_scheme", "宿主配置表名");
eq(center.values("wb-addon-tasks"), defaults, "宿主生效值应等于插件声明默认值");

const hostActions = createHostConfigActions(center);
const invoke = (name, args) => {
  const action = hostActions.get(name);
  if (!action) throw new Error("宿主没有 action：" + name);
  return Promise.resolve(action.execute(args, {}));
};
bindHostConfig({ addon: { id: "wb-addon-tasks" }, config: center.api("wb-addon-tasks"), call: invoke });

// 宿主侧直接写库（等价别的入口改了配置）：插件缓存随 onChange 失效
center.set("wb-addon-tasks", { "list.pageSize": 48 });
eq(configValues(null)["list.pageSize"], 48, "宿主写入后插件应读到新值");

// 插件兼容 action 端到端写进宿主，再读回来
await defs["tasks.configSet"].execute({ values: { "ui.bodyMode": "text" } });
eq(center.values("wb-addon-tasks")["ui.bodyMode"], "text", "兼容 action 应写进宿主配置中心");
const live = await defs["tasks.configGet"].execute({});
eq(live.values["ui.bodyMode"], "text", "configGet 应返回宿主快照");
const liveOptions = await defs["tasks.configOptions"].execute({});
assert(liveOptions.items.length === CONFIG_ITEMS.length, "configOptions 应来自宿主声明");

// 方案：新建生效 → 切回默认 → 值回到默认
const created = await defs["tasks.configSchemeCreate"].execute({ name: "联调方案", from: "current" });
const activeScheme = (created.schemes || []).find((scheme) => scheme.active);
assert(created.activeSchemeId && activeScheme && activeScheme.name === "联调方案", "新建方案应激活（首次写入时宿主已自动建「本机配置」方案）");
eq(created.values["ui.bodyMode"], "text", "新方案沿用当前值");
await defs["tasks.configSchemeActivate"].execute({ id: "" });
eq(center.activeScheme("wb-addon-tasks"), null, "空 id 应回到声明默认");
eq(configValues(null)["ui.bodyMode"], "markdown", "回到默认后插件读到默认值");

// ── 6. 旧库升级：task_config_scheme 搬到 host_config_scheme，方案与本机指针都不丢 ──
const legacyDb = new DatabaseSync(join(dir, "legacy.db"));
legacyDb.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
legacyDb.exec("CREATE TABLE IF NOT EXISTS task_config_scheme (id TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)");
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,NULL,1)").run("old-a", "旧方案", JSON.stringify({ "list.pageSize": 24 }), 1, 1);
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,NULL,1)").run("old-b", "当前方案", JSON.stringify({ "ui.bodyMode": "text" }), 2, 2);
// 旧版的任务配置表用短名做指针键（configScheme.tasks.active），迁移按 registerDomain 的 id 推短名。
legacyDb.prepare("INSERT INTO meta (k,v) VALUES (?,?)").run("configScheme.tasks.active", "old-b");
const legacyCenter = createConfigCenter({ db: legacyDb });
legacyCenter.register("wb-addon-tasks", configDecl());
const migrated = migrateLegacyForDomain(legacyCenter, legacyDb, "wb-addon-tasks");
eq(migrated, "task_config_scheme", "应认出旧的任务配置表并迁移");
eq(legacyCenter.listSchemes("wb-addon-tasks").map((scheme) => scheme.name), ["旧方案", "当前方案"], "旧方案行应整体搬过来");
eq(legacyCenter.activeScheme("wb-addon-tasks").name, "当前方案", "旧指针指向的方案升级后仍然生效");
bindHostConfig({ addon: { id: "wb-addon-tasks" }, config: legacyCenter.api("wb-addon-tasks"), call: invoke });
eq(legacyCenter.listSchemes("wb-addon-tasks")[0].data["list.pageSize"], 24, "非当前方案的覆盖项原样保留");
eq(configValues(null)["ui.bodyMode"], "text", "旧当前方案的覆盖项升级后仍生效");
eq(configValues(null)["list.pageSize"], 12, "非当前方案的项不参与生效值");

legacyDb.close();
db.close();
rmSync(dir, { recursive: true, force: true });
console.log("tasks-config: 端到端联调通过（宿主注册声明 / 写入通知 / 兼容 action 往返 / 方案切换 / 旧表迁移）");
