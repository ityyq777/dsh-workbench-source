/**
 * 统一配置中心（host_config_scheme）的行为用例。
 *
 * 覆盖任务验收里「后端」那一半：声明校验、多态取值、方案 CRUD、按域隔离、
 * 只有生效值变化才通知、旧表迁移保住方案与选中项、同步/备份归属。
 * 界面部分（配置页渲染、侧栏消失）由客户端用例覆盖。
 */
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const { createConfigCenter, validateConfigDecl } = await import("../../../packages/shell/lib/config/config-center.js");
const { createHostConfigActions } = await import("../../../packages/shell/lib/config/host-config-actions.js");
const { hostConfigBackupDomain, hostConfigSyncDomain, migrateLegacyForDomain } = await import("../../../packages/shell/lib/config/config-host-domain.js");

const dir = mkdtempSync(join(tmpdir(), "wb-host-config-"));
const DB = join(dir, "config.db");

function openDb(file) {
  const db = new DatabaseSync(file);
  db.exec("CREATE TABLE IF NOT EXISTS meta (domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))");
  return db;
}

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}
function mustThrow(fn, part, msg) {
  try {
    fn();
  } catch (error) {
    assert(String((error && error.message) || error).includes(part), msg + "（实际：" + (error && error.message) + "）");
    return;
  }
  throw new Error("ASSERT(未抛错): " + msg);
}

const TASKS = "wb-addon-tasks";
const MAIL = "wb-addon-mail";

// 声明只写树：分组带 children，配置项是叶子，parent / group / order 由宿主推导。
const group = (key, title, children) => ({ kind: "group", key, title, children });
const item = (props) => ({ kind: "item", ...props });

const tasksDecl = {
  nodes: [
    group("list", "列表", [
      item({ key: "listPageSize", name: "每页条数", uiType: "slider", valueType: "number", min: 5, max: 100, step: 5, default: 12 }),
      item({ key: "showTimeline", name: "显示时间轴", uiType: "switch", valueType: "boolean", default: true }),
      item({ key: "titlePrefix", name: "标题前缀", uiType: "input", valueType: "string", minLength: 0, maxLength: 8, default: "" }),
    ]),
    group("stat", "统计", [
      item({ key: "statModules", name: "统计模块", uiType: "multiselect", valueType: "string[]", default: ["todo"], options: [{ value: "todo", label: "待办" }, { value: "done", label: "完成" }] }),
    ]),
  ],
};

const mailDecl = {
  nodes: [
    group("sync", "同步", [
      item({ key: "autoSync", name: "自动补收", uiType: "switch", valueType: "boolean", default: false }),
    ]),
  ],
};

// ── 1. 声明校验 ──
mustThrow(() => validateConfigDecl(TASKS, { nodes: [] }), "没有任何配置项", "空声明要被拒绝");
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", uiType: "switch", valueType: "boolean", default: true }), item({ key: "a", name: "A2", uiType: "switch", valueType: "boolean", default: false })] }),
  "key 重复",
  "重复配置项要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", uiType: "checkbox", valueType: "boolean", default: true })] }),
  "未知配置控件类型",
  "未知控件类型要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", uiType: "select", valueType: "string", default: "x" })] }),
  "必须声明 options",
  "枚举控件缺 options 要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", uiType: "switch", valueType: "string", default: "x" })] }),
  "必须是 boolean",
  "switch 配 string 要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", uiType: "slider", valueType: "number", min: 1, max: 10, default: 99 })] }),
  "不能大于",
  "默认值越界要在注册期暴露",
);
// 旧结构必须彻底下线：groups / items 两种旧字段与手写的 parent / group / order 都要拒绝。
mustThrow(
  () => validateConfigDecl(TASKS, { groups: [], items: [] }),
  "不再支持 groups / items",
  "旧的两张表声明要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [{ kind: "group", key: "list", title: "列表", parent: "x", children: [] }] }),
  "不要写 parent",
  "树形分组手写 parent 要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [{ kind: "group", key: "list", title: "列表", order: 1, children: [] }] }),
  "不要写 order",
  "树形分组手写 order 要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [item({ key: "a", name: "A", group: "list", uiType: "switch", valueType: "boolean", default: true })] }),
  "不要写 group",
  "树形配置项手写 group 要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [{ kind: "item", key: "a", name: "A", children: [], uiType: "switch", valueType: "boolean", default: true }] }),
  "配置项不能有 children",
  "配置项带 children 要被拒绝",
);
// 条件展示：合法声明通过；未知依赖键与自依赖在注册期就被拒绝。
validateConfigDecl(TASKS, { nodes: [
  item({ key: "a", name: "A", uiType: "switch", valueType: "boolean", default: true }),
  item({ key: "b", name: "B", uiType: "switch", valueType: "boolean", default: true, condition: { dependent_config_key: "a", condition_value: true } }),
] });
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [
    item({ key: "a", name: "A", uiType: "switch", valueType: "boolean", default: true, condition: { dependent_config_key: "nope", condition_value: true } }),
  ] }),
  "未声明的配置项",
  "条件依赖未声明的键要被拒绝",
);
mustThrow(
  () => validateConfigDecl(TASKS, { nodes: [
    item({ key: "a", name: "A", uiType: "switch", valueType: "boolean", default: true, condition: { dependent_config_key: "a", condition_value: true } }),
  ] }),
  "不能依赖自己",
  "条件自依赖要被拒绝",
);

const db = openDb(DB);
const events = [];
const center = createConfigCenter({ db, log: () => {}, notify: (domain, change) => events.push({ domain, change }) });

center.register(TASKS, tasksDecl);
center.register(MAIL, mailDecl);
assert(center.domains().length === 2, "两个域都要登记上");
assert(center.values(TASKS).listPageSize === 12, "默认值来自声明");
assert(center.values(TASKS).showTimeline === true, "布尔默认值");
assert(JSON.stringify(center.values(TASKS).statModules) === '["todo"]', "数组默认值");

// ── 2. 取值与约束 ──
mustThrow(() => center.set(TASKS, { listPageSize: 999 }), "不能大于", "超出 max 要被拒绝");
mustThrow(() => center.set(TASKS, { listPageSize: 3 }), "不能小于", "低于 min 要被拒绝");
mustThrow(() => center.set(TASKS, { nope: 1 }), "未知配置项", "未知 key 要被拒绝");
mustThrow(() => center.set(TASKS, { statModules: ["todo", "bad"] }), "含非法取值", "数组枚举越界要被拒绝");
mustThrow(() => center.set(TASKS, { titlePrefix: "123456789" }), "最多 8 个字符", "超长字符串要被拒绝");

const set1 = center.set(TASKS, { listPageSize: 20, showTimeline: "off", statModules: ["todo", "done", "todo"] });
assert(set1.itemKeys.length === 3, "三个项都变了");
assert(center.values(TASKS).listPageSize === 20, "数字写入生效");
assert(center.values(TASKS).showTimeline === false, "开关文本归一为布尔");
assert(center.values(TASKS).statModules.length === 2, "数组去重");
assert(events.length === 1 && events[0].domain === TASKS, "只通知被改的域");
assert(center.activeScheme(TASKS) !== null, "首次写入自动建并激活本机方案");

// 再存一遍同样的值：不写库、不通知
const revBefore = center.activeScheme(TASKS).rev;
center.set(TASKS, { listPageSize: 20, showTimeline: false, statModules: ["todo", "done"] });
assert(events.length === 1, "重复保存同样的值不重复通知");
assert(center.activeScheme(TASKS).rev === revBefore, "重复保存不涨 rev");
mustThrow(() => center.set(MAIL, undefined), "必须是对象", "values 必须是对象");

// 按域隔离：mail 的配置不受 tasks 影响
assert(center.values(MAIL).autoSync === false, "mail 用声明默认值");

// ── 3. 方案 CRUD ──
const baseScheme = center.activeScheme(TASKS);
const fresh = center.createScheme(TASKS, "默认起步", "default");
assert(center.activeScheme(TASKS).id === fresh.id, "新建即激活");
assert(center.values(TASKS).listPageSize === 12, "from=default 回到声明默认值");
assert(events.length === 2, "切到默认方案改变了生效值，要通知");

// 切回原方案：值变了 → 通知
center.activateScheme(TASKS, baseScheme.id);
assert(center.values(TASKS).listPageSize === 20, "切回原方案取回覆盖项");
assert(events.length === 3, "切换方案改变了生效值，要通知");

// 再切一次同一个方案：值没变 → 不通知
center.activateScheme(TASKS, baseScheme.id);
assert(events.length === 3, "重复激活同一方案不重复通知");

// 改名不改生效值：不通知
center.renameScheme(TASKS, baseScheme.id, "我的本机配置");
assert(center.activeScheme(TASKS).name === "我的本机配置", "改名生效");
assert(events.length === 3, "改名不产生配置变更通知");

// 删除当前方案：回到默认值并通知
center.deleteScheme(TASKS, baseScheme.id);
assert(center.activeScheme(TASKS) === null, "删掉当前方案后没有活动方案");
assert(center.values(TASKS).listPageSize === 12, "没有方案时取声明默认值");
assert(events.length === 4, "删除当前方案要通知");
mustThrow(() => center.renameScheme(TASKS, baseScheme.id, "x"), "找不到配置方案", "已删方案不可再操作");

// 从默认起步新建方案：生效值没变，不通知（只有「值变了」才值得惊动插件）
const keep = center.createScheme(TASKS, "保留方案", "default");
const other = center.createScheme(TASKS, "另一个", "default");
assert(center.activeScheme(TASKS).id === other.id, "新建即激活");
assert(events.length === 4, "新建同值方案不产生配置变更通知");

// 删除非当前方案：不动指针、不通知
center.deleteScheme(TASKS, keep.id);
assert(center.activeScheme(TASKS).id === other.id, "删除非当前方案不动当前指针");
assert(events.length === 4, "删除非当前方案不通知");

// reset：回到默认并通知
center.set(TASKS, { listPageSize: 40 });
assert(events.length === 5, "改值通知");
center.reset(TASKS, ["listPageSize"]);
assert(center.values(TASKS).listPageSize === 12, "重置单项回到默认");
assert(events.length === 6, "重置通知");
center.reset(TASKS);
assert(events.length === 6, "重置全部但没有可重置的覆盖项时不通知");

// ── 4. action 层 ──
const actions = createHostConfigActions(center);
function call(name, args) {
  const def = actions.get(name);
  if (!def) throw new Error("缺少 action：" + name);
  return def.execute(args || {}, { origin: "ui" });
}
const listed = call("wb.configCenterDomains");
assert(listed.domains.length === 2, "列出两个域");
assert(listed.domains.every((item) => item.itemCount > 0), "每个域都要有配置项数");
assert(typeof listed.domains[0].activeSchemeName === "string", "带当前方案名");

const got = call("wb.configCenterGet", { domain: TASKS });
assert(got.declared.items.length === 4, "声明随快照返回");
assert(got.declared.items[0].uiType === "slider", "控件类型回传");
assert("condition" in got.declared.items[0], "condition 字段随声明回传（无依赖为 null）");
assert(got.defaults.listPageSize === 12, "默认值回传");
mustThrow(() => call("wb.configCenterGet", { domain: "wb-addon-vault" }), "没有声明配置", "未声明域要拒绝");

const saved = call("wb.configCenterSet", { domain: MAIL, values: { autoSync: true } });
assert(saved.values.autoSync === true, "action 写入生效");
assert(events[events.length - 1].domain === MAIL, "只通知 mail");
assert(events.filter((e) => e.domain === TASKS).length === 6, "tasks 的通知条数不受影响");

const created = call("wb.configCenterSchemeCreate", { domain: TASKS, name: "对比方案", from: "default" });
assert(created.schemes.length === 3, "方案列表包含新建的（含已删的也在库里但不返回）");
const activeId = created.activeSchemeId;
mustThrow(() => call("wb.configCenterSchemeActivate", { domain: MAIL, id: activeId }), "找不到配置方案", "跨域激活要被拒绝");
const activated = call("wb.configCenterSchemeActivate", { domain: TASKS, id: null });
assert(activated.activeSchemeId === null, "传 null 回到默认");
assert(activated.schemes.every((s) => s.active === false), "没有活动方案");

// ── 5. 旧表迁移 ──
const legacyDb = openDb(join(dir, "legacy.db"));
legacyDb.exec("CREATE TABLE task_config_scheme (id TEXT PRIMARY KEY, name TEXT NOT NULL, data TEXT NOT NULL DEFAULT '{}', created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER, rev INTEGER NOT NULL DEFAULT 1)");
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,?,?)").run("legacy-1", "旧的紧凑视图", JSON.stringify({ listPageSize: 50, showTimeline: false }), 1000, 1000, null, 3);
legacyDb.prepare("INSERT INTO task_config_scheme (id,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,?,?)").run("legacy-2", "旧的全量视图", "{}", 2000, 2000, null, 1);
legacyDb.prepare("INSERT INTO meta (domain,key,v) VALUES (?,?,?)").run("wb-shell", "configScheme.tasks.active", "legacy-1");
const legacyEvents = [];
const legacyCenter = createConfigCenter({ db: legacyDb, log: () => {}, notify: (domain, change) => legacyEvents.push({ domain, change }) });
legacyCenter.register(TASKS, tasksDecl);
const migrated = migrateLegacyForDomain(legacyCenter, legacyDb, TASKS);
assert(migrated === "task_config_scheme", "按域短名找到旧表");
const schemes = legacyCenter.listSchemes(TASKS);
assert(schemes.length === 2, "方案数量与升级前一致（实际 " + schemes.length + "）");
assert(schemes[0].name === "旧的紧凑视图" && schemes[1].name === "旧的全量视图", "方案名称保持一致");
assert(schemes[0].data.listPageSize === 50, "覆盖项保持一致");
assert(legacyCenter.activeScheme(TASKS).id === "legacy-1", "升级前选中的方案升级后仍是当前方案");
assert(legacyCenter.values(TASKS).listPageSize === 50, "迁移后读到的就是旧库的值");
// 幂等：再跑一次不重复插入
migrateLegacyForDomain(legacyCenter, legacyDb, TASKS);
assert(legacyCenter.listSchemes(TASKS).length === 2, "迁移幂等");
// 没有旧表的域返回 null，不报错
assert(migrateLegacyForDomain(legacyCenter, legacyDb, MAIL) === null, "没有旧表时安静跳过");

// ── 6. 同步与备份归属 ──
const syncDomain = hostConfigSyncDomain(legacyCenter);
assert(syncDomain.id === "wb-shell-config", "同步伪域 id 固定");
assert(syncDomain.sync.tables[0].name === "host_config_scheme", "同步统一方案表");
// 0.31.1 起策略 id 缺省即 row（见 sync-strategies.ts 的 "row" 默认），不再要求显式写 mode。
assert((syncDomain.sync.tables[0].mode ?? "row") === "row", "按行同步统一表（缺省即 row）");
const pokeEvents = legacyEvents.length;
syncDomain.sync.tables[0].afterApply({ row: { domain: TASKS } });
assert(legacyEvents.length === pokeEvents + 1, "远端应用后要广播一次让插件刷新");
assert(legacyEvents[legacyEvents.length - 1].domain === TASKS, "广播只发给该域");

const backupDomain = hostConfigBackupDomain(legacyDb, legacyCenter);
const exported = backupDomain.exportData({ shellVersion: "0.0.0" });
assert(exported.schemes.length === 2, "备份导出全部方案");
assert(!("activeId" in exported), "备份不导出当前激活指针");

const restoreDir = openDb(join(dir, "restore.db"));
const restoreCenter = createConfigCenter({ db: restoreDir, log: () => {}, notify: () => {} });
restoreCenter.register(TASKS, tasksDecl);
const restoreDomain = hostConfigBackupDomain(restoreDir, restoreCenter);
const report = restoreDomain.importData(JSON.stringify(exported));
assert(report.imported === 2 && report.failed === 0, "导入两条方案");
const restored = restoreCenter.listSchemes(TASKS);
assert(restored.length === 2 && restored[0].name === "旧的紧凑视图", "导入后方案与备份一致");
assert(restoreCenter.activeScheme(TASKS) === null, "备份导入不改变本机当前方案指针");
const bad = restoreDomain.importData("{not json");
assert(bad.ok === false && String(bad.message).includes("不是合法 JSON"), "坏备份要给出可读错误而不是抛栈");

// ── 7. 生效值来自"声明默认 + 当前方案覆盖项"，跨域互不影响 ──
restoreCenter.register(MAIL, mailDecl);
restoreCenter.set(MAIL, { autoSync: true });
assert(restoreCenter.values(TASKS).autoSync === undefined, "mail 的项不会漏进 tasks");
assert(restoreCenter.values(MAIL).autoSync === true, "mail 自己的值生效");

// ── 8. 单调时钟：同一毫秒连调 ≥5 次，updated_at 必须严格递增 ──
// 注入一个冻结在 1000 的时钟来模拟「同一毫秒里的连续写入」。方案表随云同步走行级 LWW，
// 时间戳相等时远端胜——本机刚改的配置会静默输给远端，所以时钟必须由 createClock 收口成严格递增。
const clockDb = openDb(join(dir, "config-clock.db"));
const clockCenter = createConfigCenter({ db: clockDb, log: () => {}, now: () => 1000 });
clockCenter.register(TASKS, tasksDecl);
const stamps = [];
for (let i = 0; i < 5; i += 1) {
  clockCenter.set(TASKS, { listPageSize: 20 + i });
  stamps.push(clockCenter.activeScheme(TASKS).updatedAt);
}
for (let i = 1; i < stamps.length; i += 1) {
  assert(
    stamps[i] > stamps[i - 1],
    "第 " + (i + 1) + " 次写入的 updated_at 必须严格大于前一次（实际 " + stamps.join(",") + "）",
  );
}
assert(stamps[0] >= 1000, "时间戳以注入时钟为基准，不掺本机墙钟");

// 新建 / 软删方案走同一个时钟：配置中心不能有一处再回去取墙钟。
const clockScheme = clockCenter.createScheme(TASKS, "时钟方案", "default");
assert(clockScheme.createdAt > stamps[stamps.length - 1], "新建方案的 created_at 必须继续递增（实际 " + clockScheme.createdAt + "）");
clockCenter.deleteScheme(TASKS, clockScheme.id);
const deletedRow = clockDb.prepare("SELECT updated_at, rev FROM host_config_scheme WHERE id=?").get(clockScheme.id);
assert(Number(deletedRow.rev) === clockScheme.rev + 1, "软删要涨 rev");
assert(Number(deletedRow.updated_at) > clockScheme.createdAt, "软删的 updated_at 也走同一时钟");

// 备份导入缺时间戳时的兜底也用它：老备份没有时间戳，现取墙钟等于又开一条会回拨的时间来源。
const imported = hostConfigBackupDomain(clockDb, clockCenter).importData(
  JSON.stringify({ formatVersion: 1, schemes: [{ id: "no-ts", domain: TASKS, name: "缺时间戳", data: "{}" }] }),
);
assert(imported.imported === 1, "缺时间戳的方案也要导入");
const importedRow = clockDb.prepare("SELECT created_at, updated_at FROM host_config_scheme WHERE id=?").get("no-ts");
assert(Number(importedRow.created_at) > Number(deletedRow.updated_at), "缺时间戳的导入沿用配置中心的单调时钟");
assert(Number(importedRow.updated_at) === Number(importedRow.created_at), "同一行补齐的创建与更新时间一致");

db.close();
clockDb.close();
legacyDb.close();
restoreDir.close();
rmSync(dir, { recursive: true, force: true });
console.log("host-config: 全部用例通过（声明校验 / 取值约束 / 方案 CRUD / 按域隔离 / 去重通知 / 旧表迁移 / 同步备份归属 / 单调时钟 / action 层）");
