/**
 * 任务插件配置移交宿主配置中心后的用例。
 *
 * 原先覆盖「建表 / 默认值 / 方案 CRUD」的后端断言随旧配置表一起删掉了，
 * 这里改为验证新的契约：
 * 1. configDecl() 能被宿主 validateConfigDecl 接受（分组、控件类型、默认值都合法）；
 * 2. registerDomain 带上 config 声明，views 不再有 config 页，同步/备份不再声明旧表；
 * 3. 读取改走 api.config.values() 的本地缓存，宿主 onChange 时失效，越界值回退默认并给 warning；
 * 4. 8 个旧配置 action 已彻底移除，改为直接调宿主 wb.configCenter* 完成读写与方案操作。
 */
import { configDecl, bindHostConfig, loadConfig, configValues, configState, CONFIG_GROUPS, CONFIG_ITEMS } from "../../../packages/addons/tasks/lib/infra/config.js";
import { normalizeConfigDecl, validateConfigDecl } from "../../../packages/shell/lib/config/config-center.js";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);

function assert(cond, msg) { if (!cond) throw new Error("ASSERT: " + msg); }
function eq(actual, expected, msg) {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  assert(a === b, msg + "（实际：" + a + "，期望：" + b + "）");
}

// ── 1. 声明：旧 GROUPS/ITEMS 映射成宿主 DomainConfigDecl ──
const declared = configDecl();
validateConfigDecl("tasks", declared); // 不合法会直接抛错，消息里带具体项
// 声明是统一的 nodes 序列，宿主的注册与校验都会先归一化成 groups/items。
const decl = normalizeConfigDecl("tasks", declared);
// 分组重组后的形状写死：13 组 / 23 项，id、parent、直属项都不许漂。
assert(decl.groups.length === 13, "分组应恰好 13 个（实际 " + decl.groups.length + "）");
assert(decl.items.length === 23, "配置项应恰好 23 条（实际 " + decl.items.length + "）");
// 顶层顺序就是配置页卡片顺序：界面 → 列表与分页 → 新建表单 → 统计 → 数据表。
eq(decl.groups.filter((group) => !group.parent).map((group) => group.key), ["ui", "list", "form", "stats", "data"], "顶层分组顺序");
// 每个分组直接承载哪些项：直属项超过 3 条只允许 stats.recent（四张最近清单各一条配额）。
const directKeys = {};
for (const item of decl.items) (directKeys[item.group] ||= []).push(item.key);
const layout = decl.groups.map((group) => [group.key, group.parent || null, directKeys[group.key] || []]);
layout.sort((a, b) => a[0].localeCompare(b[0]));
eq(layout, [
  ["data", null, ["data.pageSize", "data.showSystemColumns", "data.includeDeleted"]],
  ["form", null, []],
  ["form.defaults", "form", ["form.defaultPriority", "form.defaultDifficulty", "form.defaultTargetOffset"]],
  ["form.tags", "form", ["form.autoCreateTags"]],
  ["list", null, ["list.pageSize", "list.sort"]],
  ["stats", null, []],
  ["stats.display", "stats", ["stats.sections", "stats.showKpi", "stats.top"]],
  ["stats.recent", "stats", ["stats.recentPublishLimit", "stats.recentDoneLimit", "stats.recentShutdownLimit", "stats.recentClaimedLimit"]],
  ["stats.time", "stats", ["stats.range", "stats.weekStartsOn"]],
  ["ui", null, []],
  ["ui.feedback", "ui", ["ui.confirmDelete"]],
  ["ui.page", "ui", ["ui.pageTransparent", "ui.bodyMode"]],
  ["ui.view", "ui", ["ui.defaultPreset", "ui.expandDepth"]],
], "分组 id、parent 与直属项必须与重组后的声明一致");
eq(decl.groups.map((group) => group.key), CONFIG_GROUPS.map((group) => group.id), "声明分组应与 CONFIG_GROUPS 同源同序");
eq(decl.items.map((item) => item.key), CONFIG_ITEMS.map((item) => item.id), "声明项的 key 应与 CONFIG_ITEMS 同源同序");
// 真建树：配置页根层只剩 5 张顶层卡片，容器卡片的「N 项」是整棵子树的合计。
const Tree = require("../../../packages/shell/client/pages/config/config-tree.cjs");
const tree = Tree.buildTree(decl.groups, decl.items, { lang: "zh" });
eq(tree.roots.map((node) => [node.key, node.title, node.count]), [
  ["ui", "界面", 5],
  ["list", "列表与分页", 2],
  ["form", "新建表单", 4],
  ["stats", "统计", 9],
  ["data", "数据表", 3],
], "配置页根层卡片与子树项数");
eq(Tree.findNode(tree, "ui").children.map((node) => [node.key, node.count]), [["ui.page", 2], ["ui.view", 2], ["ui.feedback", 1]], "界面子分组");
eq(Tree.findNode(tree, "form").children.map((node) => [node.key, node.count]), [["form.defaults", 3], ["form.tags", 1]], "新建表单子分组");
eq(Tree.findNode(tree, "stats").children.map((node) => [node.key, node.count]), [["stats.time", 2], ["stats.display", 3], ["stats.recent", 4]], "统计子分组");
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
const { apply } = await import("../../../packages/addons/tasks/lib/index.js");
let domain = null;
apply({
  workbench: { registerDomain(def) { domain = def; return () => {}; } },
  effect(fn) { fn(); },
});
assert(domain && domain.id === "wb-addon-tasks", "应注册任务域");
eq(domain.config, declared, "registerDomain 应带上 configDecl() 的原始声明");
// 断言的是「不再有 config 页」，不是这三条视图本身：工作区页签是客户端一直在用的，
// 服务端此前漏声明，这里一并把它列为应有项。
eq(domain.views.map((view) => view.id), ["stats", "tasks", "timeline", "workspace"], "views 不应再有 config 页");
// 0.30 起表声明是 [{name,persistence}]：先取名字再判断，否则 includes 永远为 false，等于没断言。
const tableNames = (domain.tables || []).map((table) => (typeof table === "string" ? table : table.name));
assert(!tableNames.includes("task_config_scheme"), "tables 不应再声明 task_config_scheme");
assert(tableNames.length === 6, "任务六张表应逐张声明数据性质，实际 " + tableNames.length + " 张");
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

// ── 4. 兼容 action 已彻底移除 ──
const configModule = await import("../../../packages/addons/tasks/lib/infra/config.js");
for (const key of ["registerConfigActions", "configDomainId"]) {
  assert(typeof configModule[key] === "undefined", "旧配置兼容层导出应已删除：" + key);
}

console.log("tasks-config: 全部用例通过（configDecl 契约 / 视图与同步声明 / api.config 缓存与回退 / 兼容层已下线）");

// ── 5. 与宿主配置中心真机联调：注册声明 → 写入 → 插件读到 ──
const { DatabaseSync } = await import("node:sqlite");
const { mkdtempSync, rmSync } = await import("node:fs");
const { tmpdir } = await import("node:os");
const { join } = await import("node:path");
const { createConfigCenter, CONFIG_TABLE } = await import("../../../packages/shell/lib/config/config-center.js");
const { createHostConfigActions } = await import("../../../packages/shell/lib/config/host-config-actions.js");
const { migrateLegacyForDomain } = await import("../../../packages/shell/lib/config/config-host-domain.js");

const dir = mkdtempSync(join(tmpdir(), "wb-tasks-config-"));
const db = new DatabaseSync(join(dir, "host.db"));
db.exec("CREATE TABLE IF NOT EXISTS meta (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))");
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

// 旧客户端/agent 现在直接调宿主 action：写入后读回
const setSnapshot = await invoke("wb.configCenterSet", { domain: "wb-addon-tasks", values: { "ui.bodyMode": "text" } });
eq(setSnapshot.values["ui.bodyMode"], "text", "wb.configCenterSet 应写进宿主配置中心");
const live = await invoke("wb.configCenterGet", { domain: "wb-addon-tasks" });
eq(live.values["ui.bodyMode"], "text", "wb.configCenterGet 应返回宿主快照");
assert(live.declared.items.length === 23, "wb.configCenterGet 应带 23 条宿主声明（实际 " + live.declared.items.length + "）");

// 方案：新建生效 → 切回默认 → 值回到默认
const created = await invoke("wb.configCenterSchemeCreate", { domain: "wb-addon-tasks", name: "联调方案", from: "current" });
const activeScheme = (created.schemes || []).find((scheme) => scheme.active);
assert(created.activeSchemeId && activeScheme && activeScheme.name === "联调方案", "新建方案应激活（首次写入时宿主已自动建「本机配置」方案）");
eq(created.values["ui.bodyMode"], "text", "新方案沿用当前值");
await invoke("wb.configCenterSchemeActivate", { domain: "wb-addon-tasks", id: null });
eq(center.activeScheme("wb-addon-tasks"), null, "空 id 应回到声明默认");
eq(configValues(null)["ui.bodyMode"], "markdown", "回到默认后插件读到默认值");

// ── 6. 旧库升级：task_config_scheme 搬到 host_config_scheme，方案与本机指针都不丢 ──
const legacyDb = new DatabaseSync(join(dir, "legacy.db"));
legacyDb.exec("CREATE TABLE IF NOT EXISTS meta (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))");
legacyDb.exec("CREATE TABLE IF NOT EXISTS task_config_scheme (id TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT NOT NULL, created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)");
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,NULL,1)").run("old-a", "旧方案", JSON.stringify({ "list.pageSize": 24 }), 1, 1);
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,NULL,1)").run("old-b", "当前方案", JSON.stringify({ "ui.bodyMode": "text" }), 2, 2);
// 旧版的任务配置表用短名做指针键（configScheme.tasks.active），迁移按 registerDomain 的 id 推短名。
legacyDb.prepare("INSERT INTO meta (domain,key,v) VALUES (?,?,?)").run("wb-shell", "configScheme.tasks.active", "old-b");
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
