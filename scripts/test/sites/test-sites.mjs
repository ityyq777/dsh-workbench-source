import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { normalizeConfigDecl } from "../../../packages/shell/lib/config/config-center.js";

const dir = mkdtempSync(join(tmpdir(), "wb-sites-"));
const db = new DatabaseSync(join(dir, "sites.db"));
db.exec("CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)");
const tagDdl = [
  "CREATE TABLE tag (id TEXT PRIMARY KEY,name TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,deleted_at INTEGER,rev INTEGER NOT NULL DEFAULT 1)",
  "CREATE TABLE tag_mapping (id TEXT PRIMARY KEY,tag_id TEXT NOT NULL,item_id TEXT NOT NULL,item_type TEXT NOT NULL,created_at INTEGER NOT NULL,updated_at INTEGER NOT NULL,deleted_at INTEGER,rev INTEGER NOT NULL DEFAULT 1)",
];
for (const sql of tagDdl) db.exec(sql);
const now = Date.now();
db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)").run("tag-work", "工作", now, now);
db.prepare("INSERT INTO tag(id,name,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,NULL,1)").run("tag-life", "生活", now, now);

const events = [];
const defs = {};
let tagAddon = true;
const api = {
  db,
  addon: { id: "wb-addon-sites", version: "1.0.0", dir },
  shellVersion: "0.1.0",
  log: function () {},
  emit: function (event, data) { events.push({ event, data }); },
  action: function (name, def) { defs[name] = def; },
  tool: function () {},
  caps: { has: function (id) { return id === "wb-addon-tags" && tagAddon; } },
};
function hostCall(name, args) {
  const def = defs[name];
  if (!def) return Promise.reject(new Error("action 未注册：" + name));
  return Promise.resolve()
    .then(function () { return def.execute(args || {}, { origin: "plugin", emit: api.emit }); })
    .then(function (result) { return { ok: true, result: result }; })
    .catch(function (error) { return { ok: false, error: error && error.message ? error.message : String(error) }; });
}
api.call = hostCall;

const mod = await import("../../../packages/addons/sites/lib/index.js");
mod.setup(api);

const vaultMod = await import("../../../packages/addons/vault/lib/index.js");
const vaultDomain = vaultMod.createDomain({});
vaultDomain.setup({
  db: db,
  addon: { id: "wb-addon-vault", version: "0.2.0", dir: dir },
  shellVersion: "0.1.0",
  log: function () {},
  emit: function () {},
  action: function (name, def) { defs[name] = def; },
  tool: function () {},
  now: function () { return Date.now(); },
  call: hostCall,
  caps: { has: function () { return false; } },
});

function call(name, args) {
  return defs[name].execute(args || {}, { origin: "ui", emit: api.emit });
}
function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}

// 目录树
let r = call("siteNodes.create", { parentId: 0, name: "工作" });
const workId = r.node.id;
r = call("siteNodes.create", { parentId: workId, name: "后端" });
const backendId = r.node.id;
r = call("siteNodes.create", { parentId: 0, name: "生活" });
const lifeId = r.node.id;
assert(call("siteNodes.children", { id: 0 }).length === 2, "root children");
assert(call("siteNodes.children", { id: 0 })[0].children.length === 0, "lazy children are empty arrays");
const levels = call("siteNodes.pathChildren", { id: backendId });
assert(levels.length === 3 && levels[0].id === "0", "pathChildren levels");
assert(call("siteNodes.path", { id: backendId }).map(function (n) { return n.name; }).join("/") === "工作/后端", "node path names");

// 创建站点
r = call("sites.create", {
  siteName: "MDN",
  description: "Web 文档",
  siteLinks: [{ description: "主站", link: "https://developer.mozilla.org", isDefault: true }, { description: "中文", link: "https://developer.mozilla.org/zh-CN" }],
  dirIds: [backendId],
  tagIds: ["tag-work"],
});
const siteId = r.site.id;
assert(r.site.siteName === "MDN", "create site");
assert(r.site.defaultLink === "https://developer.mozilla.org", "default link");
assert(r.site.dirs.length === 1 && r.site.dirs[0].path.length === 2, "dirs path");
assert(r.site.tags.length === 1 && r.site.tags[0].name === "工作", "tags attached");

r = call("sites.list", { nodeId: 0, pageNumber: 1, pageSize: 16 });
assert(r.total === 1 && r.items.length === 1, "list root");
r = call("sites.list", { nodeId: workId });
assert(r.total === 0, "list parent excludes child sites (direct association)");
r = call("sites.list", { nodeId: backendId });
assert(r.total === 1, "list direct node");
r = call("sites.list", { nodeId: lifeId });
assert(r.total === 0, "list other subtree");
r = call("sites.list", { text: "mozilla" });
assert(r.total === 0, "text does not search links");
r = call("sites.list", { text: "web" });
assert(r.total === 1, "text searches description");
r = call("sites.list", { tagIds: ["tag-work"] });
assert(r.total === 1, "tag filter");
r = call("sites.list", { tagIds: ["tag-life"] });
assert(r.total === 0, "tag filter no match");

// 更新：换目录、去标签
r = call("sites.update", { id: siteId, siteName: "MDN 文档", dirIds: [workId], tagIds: [] });
assert(r.site.siteName === "MDN 文档", "update name");
assert(r.site.dirs.length === 1 && r.site.dirs[0].id === workId, "update dirs");
assert(call("sites.list", { nodeId: workId }).total === 1, "direct node lists its site after move");
assert(call("sites.list", { nodeId: backendId }).total === 0, "child node no longer lists moved site");
assert(r.site.tags.length === 0, "remove tags");
let tm = db.prepare("SELECT * FROM tag_mapping WHERE item_type='site' AND item_id=?").all(siteId);
assert(tm.length === 1 && tm[0].deleted_at, "tag mapping soft deleted");

// 重新加标签应复用软删行
r = call("sites.update", { id: siteId, tagIds: ["tag-work"] });
assert(r.site.tags.length === 1, "re-add tag");
tm = db.prepare("SELECT * FROM tag_mapping WHERE item_type='site' AND item_id=?").all(siteId);
assert(tm.length === 1 && !tm[0].deleted_at, "tag mapping revived");

// 移动子树
r = call("siteNodes.move", { sourceId: backendId, targetId: lifeId, moveType: 0 });
assert(r.ok, "move node");
const moved = call("siteNodes.path", { id: backendId }).map(function (n) { return n.name; }).join("/");
assert(moved === "生活/后端", "moved path");
r = call("sites.get", { id: siteId });
assert(r.dirs[0].path.map(function (n) { return n.name; }).join("/") === "工作", "site stays in old dir");

// 移回根级：以根级目录为 target + moveType=2，落在其同级（后端语义已支持，树空白区就是走这条）
r = call("siteNodes.move", { sourceId: backendId, targetId: lifeId, moveType: 2 });
assert(r.ok, "move node back to root level");
assert(call("siteNodes.path", { id: backendId }).map(function (n) { return n.name; }).join("/") === "后端", "root level path");
assert(call("siteNodes.children", { id: 0 }).map(function (n) { return n.name; }).join("/") === "工作/生活/后端", "root order after move");

// 删除目录：站点不删，映射清理
r = call("siteNodes.delete", { id: workId });
assert(r.deletedNodes === 1 && r.removedMappings === 1, "delete node subtree + mappings");
assert(call("sites.get", { id: siteId }) !== null, "site kept after node delete");
r = call("sites.list", { nodeId: workId });
assert(r.total === 0, "deleted node not listed");

// 删除站点（会顺带清理保险箱分组绑定，因此是异步接口）
r = await call("sites.delete", { id: siteId });
assert(r.deleted === true, "delete site");
assert(call("sites.list", {}).total === 0, "deleted site hidden");
const siteRow = db.prepare("SELECT * FROM site WHERE id=?").get(siteId);
assert(siteRow && siteRow.deleted_at, "site soft deleted");

// 标签搜索
r = call("siteTags.search", { text: "工" });
assert(r.total === 1 && r.items[0].name === "工作", "siteTags.search");
r = call("siteTags.byIds", { ids: ["tag-work", "tag-life"] });
assert(r.items.length === 2, "siteTags.byIds");

// 标签子插件卸载后：能力关闭、列表不再返回标签、表单传入的 tagIds 被忽略
r = call("sites.capabilities");
assert(r.tags === true, "capabilities.tags true when tags addon installed");
tagAddon = false;
r = call("sites.capabilities");
assert(r.tags === false, "capabilities.tags false when tags addon uninstalled");
// 未装标签插件时传 tagIds 必须报可读错误，而不是静默丢弃（与任务域同一套语义）
let taglessErr = null;
try {
  call("sites.create", { siteName: "无标签站点", dirIds: [lifeId], tagIds: ["tag-work"] });
} catch (e) {
  taglessErr = e;
}
assert(taglessErr && /标签域未安装/.test(taglessErr.message), "create with tagIds rejected when tags addon uninstalled");
r = call("sites.create", { siteName: "无标签站点", dirIds: [lifeId] });
const noTagSiteId = r.site.id;
assert(r.site.tags.length === 0, "create without tagIds keeps working when tags addon uninstalled");
assert(call("sites.get", { id: noTagSiteId }).tags.length === 0, "get hides tags when tags addon uninstalled");
assert(db.prepare("SELECT COUNT(*) AS n FROM tag_mapping WHERE item_id=? AND deleted_at IS NULL").get(noTagSiteId).n === 0, "no tag mapping written");
r = call("siteTags.search", { text: "工" });
assert(r.total === 0, "siteTags.search empty when tags addon uninstalled");
tagAddon = true;
r = call("sites.capabilities");
assert(r.tags === true, "capabilities.tags back after tags addon enabled");

// 1.13.0：站点下线账号实体，只保留「查关联的凭据分组」
assert(!defs["sites.accounts.list"] && !defs["sites.accounts.create"], "accounts actions removed");
assert(defs["sites.vaultGroups"], "sites.vaultGroups registered");
assert(
  db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name IN ('site_account','site_account_external')").all().length === 0,
  "account tables dropped",
);

r = call("sites.create", { siteName: "分组站点A", dirIds: [lifeId] });
const accSiteA = r.site.id;
r = call("sites.create", { siteName: "分组站点B", dirIds: [lifeId] });
const accSiteB = r.site.id;

r = call("sites.list", { text: "分组站点A" });
assert(r.items[0].accountCount === undefined, "list no longer reports accountCount");

let accErr = null;
try { await call("sites.vaultGroups", {}); } catch (e) { accErr = e; }
assert(accErr && accErr.message.indexOf("siteId") >= 0, "siteId required");
accErr = null;
try { await call("sites.vaultGroups", { siteId: "missing-site" }); } catch (e) { accErr = e; }
assert(accErr && accErr.message.indexOf("站点不存在") >= 0, "missing site rejected");

r = await call("sites.vaultGroups", { siteId: accSiteA });
assert(r.installed === true && r.items.length === 0, "no groups bound yet");

await call("vault.setup", { passphrase: "test-passphrase-123", mode: "A" });
await call("vault.unlock", { passphrase: "test-passphrase-123" });

r = await call("vault.groupCreate", { name: "分组站点A · 主账号" });
const groupA = r.id;
await call("vault.bind", { subjectType: "site", subjectId: accSiteA, groupId: groupA });
r = await call("vault.groupCreate", { name: "分组站点A · 备账号" });
const groupA2 = r.id;
await call("vault.bind", { subjectType: "site", subjectId: accSiteA, groupId: groupA2 });

r = await call("sites.vaultGroups", { siteId: accSiteA });
assert(r.items.length === 2, "one site can link multiple groups: " + r.items.length);
assert(r.items.some(function (g) { return g.id === groupA && g.name === "分组站点A · 主账号"; }), "group name returned");
assert(r.items.every(function (g) { return g.secretCount === 0; }), "secretCount starts at zero");

await call("vault.secretCreate", { name: "分组站点A · 主账号 · 密码", kind: "password", secret: "s1", groupId: groupA });
r = await call("sites.vaultGroups", { siteId: accSiteA });
const withSecrets = r.items.filter(function (g) { return g.id === groupA; })[0];
assert(withSecrets && withSecrets.secretCount === 1, "secretCount reflects group secrets");

await call("vault.unbind", { subjectType: "site", subjectId: accSiteA, groupId: groupA2 });
r = await call("sites.vaultGroups", { siteId: accSiteA });
assert(r.items.length === 1 && r.items[0].id === groupA, "unbind reflected on site side");

// 锁箱只影响明文，分组名与凭据数本来就只读，查询不受影响
await call("vault.lock", {});
r = await call("sites.vaultGroups", { siteId: accSiteA });
assert(r.items.length === 1, "group query works while vault locked");
await call("vault.unlock", { passphrase: "test-passphrase-123" });

await call("vault.bind", { subjectType: "site", subjectId: accSiteB, groupId: groupA });
r = await call("sites.vaultGroups", { siteId: accSiteB });
assert(r.items.length === 1 && r.items[0].id === groupA, "second site can share the same group");

// 删站点：软删 + 清掉保险箱里的 subject 绑定（分组本身保留）
r = await call("sites.delete", { id: accSiteB });
assert(r.deleted === true && r.removedBindings === 1, "delete site purges bindings: " + (r && r.removedBindings));
assert(
  db.prepare("SELECT COUNT(*) AS n FROM vault_binding WHERE subject_type='site' AND subject_id=?").get(accSiteB).n === 0,
  "binding rows purged",
);
accErr = null;
try { await call("sites.vaultGroups", { siteId: accSiteB }); } catch (e) { accErr = e; }
assert(accErr && accErr.message.indexOf("站点不存在") >= 0, "deleted site has no groups query");

// 数据页 action 已下线（数据浏览走宿主统一「数据」页，白名单来自表声明）；
// 账号表 site_account 早在 0.1.x 就并进保险箱，这里守住「不可能再有入口读到它」。
assert(defs["sites.dataTables"] === undefined, "站点插件不应再注册 sites.dataTables");
assert(defs["sites.dataQuery"] === undefined, "站点插件不应再注册 sites.dataQuery");

// 声明表：DomainDef.tables 与 package.json 只能列本域自建的表，tag_mapping 归标签域独占
const domainDefs = [];
mod.apply({
  workbench: { registerDomain: function (def) { domainDefs.push(def); return function () {}; } },
  effect: function (fn) { fn(); },
});
assert(domainDefs.length === 1, "registerDomain called once");
assert(
  Array.isArray(domainDefs[0].backupAfter) && domainDefs[0].backupAfter.indexOf("wb-addon-tags") >= 0,
  "sites 备份依赖 tags 的 tag_source/tag_mapping，恢复顺序必须声明在 tags 之后",
);
const declaredNames = domainDefs[0].tables.map(function (t) { return typeof t === "string" ? t : t.name; });
assert(
  declaredNames.join(",") === "site,site_node,site_node_mapping",
  "DomainDef.tables 不含 tag_mapping: " + declaredNames.join(","),
);
const sitesPkg = JSON.parse(readFileSync(new URL("../../../packages/addons/sites/package.json", import.meta.url), "utf8"));
assert(
  sitesPkg.wb.addon.tables.join(",") === "site,site_node,site_node_mapping",
  "package.json wb.addon.tables 同步收敛: " + sitesPkg.wb.addon.tables.join(","),
);

// 校验
let err = null;
try { call("sites.create", { siteName: "  ", dirIds: [lifeId] }); } catch (e) { err = e; }
assert(err && err.message.indexOf("不能为空") >= 0, "blank site name rejected");
err = null;
try { call("sites.create", { siteName: "x", dirIds: ["missing"] }); } catch (e) { err = e; }
assert(err && err.message.indexOf("目录不存在") >= 0, "missing dir rejected");

assert(db.prepare("SELECT COUNT(*) AS n FROM sqlite_master WHERE name='sync_change_log'").get().n === 0, "变更日志表已下线");
assert(db.prepare("SELECT COUNT(*) AS n FROM site").get().n >= 1, "站点行仍在写入");
assert(db.prepare("SELECT COUNT(*) AS n FROM site_node").get().n >= 3, "节点行仍在写入（含已删除节点）");
assert(db.prepare("SELECT COUNT(*) AS n FROM tag_mapping").get().n >= 1, "标签映射仍在写入");
assert(events.some(function (e) { return e.event === "sites-changed"; }), "emit sites-changed");
assert(events.some(function (e) { return e.event === "site-nodes-changed"; }), "emit site-nodes-changed");

// 统一配置中心：声明合法、旧表不再建、读取走 api.config、旧 action 转调宿主
const { configDecl, bindHostConfig, configValues } = await import("../../../packages/addons/sites/lib/infra/config.js");
const { siteSync } = await import("../../../packages/addons/sites/lib/infra/sync.js");

assert(domainDefs[0].config, "DomainDef 带 config 声明");
const decl = normalizeConfigDecl("wb-addon-sites", domainDefs[0].config);
const groupKeys = new Set(decl.groups.map(function (g) { return g.key; }));
assert(decl.groups.length === 9, "配置分组数 9（界面 3 子组 + 统计 3 子组 + 数据表）" + decl.groups.length);
assert(decl.groups.filter((g) => !g.parent).length === 3, "顶层分组 3 个（界面 / 统计 / 数据），实际 " + decl.groups.filter((g) => !g.parent).length);
assert(decl.items.length === 17, "配置项数 17（删掉无人读取的 vault.idleMinutes 后）" + decl.items.length);
assert(normalizeConfigDecl("wb-addon-sites", configDecl()).items.length === decl.items.length, "configDecl() 与 DomainDef.config 同源");
// 分组细分规则：每个分组直接承载 ≤3 项、层级 ≤2 级（顶层 + 子组）、容器不能只挂一个子组。
const parents = new Map(decl.groups.map((g) => [g.key, g.parent || ""]));
for (const group of decl.groups) {
  const own = decl.items.filter((item) => item.group === group.key).length;
  assert(own <= 3, "分组直属条目不超过 3：" + group.key + " -> " + own);
  const children = decl.groups.filter((g) => g.parent === group.key);
  assert(own > 0 || children.length !== 1, "容器不能只挂一个子组：" + group.key);
  let depth = 1;
  let cursor = group.parent;
  while (cursor) { depth += 1; cursor = parents.get(cursor); }
  assert(depth <= 3, "分组层级不超过 3：" + group.key + " -> " + depth);
}
for (const group of decl.groups) assert(typeof group.key === "string" && group.key && group.title, "分组字段齐全：" + JSON.stringify(group));
const uiTypes = ["switch", "slider", "input", "textarea", "select", "multiselect"];
const valueTypes = ["boolean", "number", "string", "string[]"];
for (const item of decl.items) {
  assert(typeof item.key === "string" && item.key, "配置项 key");
  assert(typeof item.name === "string" && item.name, "配置项 name：" + item.key);
  assert(groupKeys.has(item.group), "配置项分组存在：" + item.key + " -> " + item.group);
  assert(uiTypes.indexOf(item.uiType) >= 0, "uiType 合法：" + item.key + " -> " + item.uiType);
  assert(valueTypes.indexOf(item.valueType) >= 0, "valueType 合法：" + item.key + " -> " + item.valueType);
  if (item.uiType === "switch") assert(item.valueType === "boolean" && typeof item.default === "boolean", "switch 默认布尔：" + item.key);
  if (item.uiType === "slider") {
    assert(item.valueType === "number" && typeof item.default === "number", "slider 默认数字：" + item.key);
    assert(item.min === undefined || item.default >= item.min, "默认值不低于下限：" + item.key);
    assert(item.max === undefined || item.default <= item.max, "默认值不高于上限：" + item.key);
  }
  if (item.uiType === "select" || item.uiType === "multiselect") {
    assert(Array.isArray(item.options) && item.options.length, "枚举必须有 options：" + item.key);
    const allowed = item.options.map(function (o) { return o.value; });
    for (const option of item.options) assert(typeof option.label === "string" && option.label, "选项带名称：" + item.key);
    if (item.uiType === "select") assert(allowed.indexOf(item.default) >= 0, "select 默认值在选项内：" + item.key);
    else {
      assert(Array.isArray(item.default), "multiselect 默认数组：" + item.key);
      for (const value of item.default) assert(allowed.indexOf(value) >= 0, "multiselect 默认值在选项内：" + item.key + " -> " + value);
    }
  }
  if (item.uiType === "input" || item.uiType === "textarea") assert(typeof item.default === "string", "文本默认字符串：" + item.key);
}
assert(
  domainDefs[0].views.map(function (v) { return v.id; }).join(",") === "stats,sites",
  "views 去掉 config: " + domainDefs[0].views.map(function (v) { return v.id; }).join(","),
);
assert(siteSync.tables.every(function (t) { return t.name !== "site_config_scheme"; }), "siteSync 不再声明旧配置表");
assert(
  db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='site_config_scheme'").get() === undefined,
  "插件不再创建 site_config_scheme 表",
);

// 读取走 api.config.values()：绑定时缓存，宿主 onChange 后失效
let configListener = null;
let liveValues = { "list.pageSize": 32 };
bindHostConfig({
  addon: { id: "wb-addon-sites" },
  call: hostCall,
  config: {
    values: function () { return liveValues; },
    scheme: function () { return { id: "s1", name: "方案一" }; },
    onChange: function (fn) { configListener = fn; return function () { configListener = null; }; },
  },
});
assert(configValues()["list.pageSize"] === 32, "读取取宿主值：" + configValues()["list.pageSize"]);
liveValues = { "list.pageSize": 24 };
assert(configValues()["list.pageSize"] === 32, "宿主变更前保持缓存");
assert(typeof configListener === "function", "已订阅宿主变更");
configListener({});
assert(configValues()["list.pageSize"] === 24, "宿主变更后缓存失效");

// 旧配置兼容 action 已彻底下线：注册表里不再有 sites.config* 旧名字。
for (const name of [
  "sites.configGet",
  "sites.configSet",
  "sites.configReset",
  "sites.configSchemeCreate",
  "sites.configSchemeRename",
  "sites.configSchemeDelete",
  "sites.configSchemeActivate",
  "sites.configOptions",
]) {
  assert(!defs[name], "旧配置兼容 action 应已删除：" + name);
}

// 批量创建：整批单事务、全成或全不成、dryRun 零写入、标签门禁整批生效。
const siteCountNow = function () { return Number(db.prepare("SELECT COUNT(*) AS n FROM site").get().n); };
const bulkBefore = siteCountNow();
const bulkEventsBefore = events.length;

// 1) 全部合法：一次写入 3 条，回执带上 id/dirIds/tagIds，事件只发一次聚合形态。
let bulk = call("sites.bulkCreate", {
  records: [
    { siteName: "批量一", description: "第一条", siteLinks: [{ description: "主站", link: "https://a.example.com", isDefault: true }], dirIds: [backendId], tagIds: ["tag-work"] },
    { siteName: "批量二", dirIds: [backendId, lifeId] },
    { siteName: "批量三", dirIds: [lifeId], tagIds: ["tag-life"], bindable: false },
  ],
});
assert(bulk.created === 3 && bulk.sites.length === 3, "bulkCreate 创建 3 条，实际 " + bulk.created);
assert(bulk.sites.every(function (x) { return typeof x.id === "string" && x.id.length > 0; }), "回执每条都带 id");
assert(bulk.sites[0].dirIds.join(",") === backendId, "回执带目录 id");
assert(bulk.sites[0].tagIds.join(",") === "tag-work", "回执带标签 id");
assert(bulk.sites[1].dirIds.length === 2, "回执支持多目录");
assert(siteCountNow() === bulkBefore + 3, "库内新增 3 条");
assert(call("sites.get", { id: bulk.sites[2].id }).bindable === 0, "bindable 透传");
assert(call("sites.list", { nodeId: lifeId }).total >= 2, "批量站点按目录可查");
const bulkEvents = events.slice(bulkEventsBefore).filter(function (e) { return e.event === "sites-changed"; });
assert(bulkEvents.length === 1, "批量创建只发一次 sites-changed，实际 " + bulkEvents.length);
assert(bulkEvents[0].data.op === "bulkCreate" && bulkEvents[0].data.count === 3 && bulkEvents[0].data.ids.length === 3, "聚合事件载荷正确");

// 2) 第 2 条非法：整批拒绝且零写入（校验在写入前完成，不依赖回滚）。
let bulkError = null;
try {
  call("sites.bulkCreate", { records: [{ siteName: "合法", dirIds: [backendId] }, { siteName: "", dirIds: [backendId] }, { siteName: "也被拒", dirIds: [backendId] }] });
} catch (e) { bulkError = e; }
assert(bulkError && /第 2 条/.test(bulkError.message), "错误必须带「第 2 条」下标：" + (bulkError && bulkError.message));
assert(/站点名称/.test(bulkError.message), "错误保留原字段原因：" + bulkError.message);
assert(siteCountNow() === bulkBefore + 3, "非法批次零写入");

// 3) dryRun：只预演，库内不变、不发事件。
const dryEventsBefore = events.filter(function (e) { return e.event === "sites-changed"; }).length;
bulk = call("sites.bulkCreate", { records: [{ siteName: "预演一", dirIds: [backendId] }, { siteName: "预演二", dirIds: [lifeId], tagIds: ["tag-work"] }], dryRun: true });
assert(bulk.dryRun === true && bulk.created === 0 && bulk.wouldCreate === 2, "dryRun 回执");
assert(bulk.sites.every(function (x) { return !x.id && x.dryRun === true; }), "dryRun 不返回真实 id");
assert(siteCountNow() === bulkBefore + 3, "dryRun 零写入");
assert(events.filter(function (e) { return e.event === "sites-changed"; }).length === dryEventsBefore, "dryRun 不发事件");

// 4) 标签域不可用但带了 tagIds：整批拒绝（不是静默丢标签）。
tagAddon = false;
bulkError = null;
try {
  call("sites.bulkCreate", { records: [{ siteName: "无标签域", dirIds: [backendId], tagIds: ["tag-work"] }] });
} catch (e) { bulkError = e; }
tagAddon = true;
assert(bulkError && /标签/.test(bulkError.message), "标签域不可用时整批拒绝：" + (bulkError && bulkError.message));
assert(siteCountNow() === bulkBefore + 3, "标签域拒绝时零写入");

// 5) 入参与上限守卫。
bulkError = null;
try { call("sites.bulkCreate", { records: [] }); } catch (e) { bulkError = e; }
assert(bulkError && /records/.test(bulkError.message), "空批次报错");
bulkError = null;
try { call("sites.bulkCreate", { records: [{ siteName: "x", dirIds: [backendId] }].concat(new Array(200).fill({ siteName: "y", dirIds: [backendId] })) }); } catch (e) { bulkError = e; }
assert(bulkError && /200/.test(bulkError.message), "超过 200 条拒绝：" + (bulkError && bulkError.message));
assert(defs["sites.bulkCreate"], "sites.bulkCreate 已注册");

// 会话角色：站点收录者。声明面只做边界约束，actions 只用于展示与检索。
const roles = domainDefs[0].roles;
assert(Array.isArray(roles) && roles.length === 1, "声明 1 个会话角色，实际 " + (roles ? roles.length : roles));
const collector = roles[0];
assert(collector.id === "collector" && collector.name === "站点收录者", "角色 id/名称：" + collector.id);
assert(collector.version === "1.0.0", "角色版本 " + collector.version);
assert(collector.description && collector.description.length > 8, "角色描述非空");
assert(collector.instructions.indexOf("查重") >= 0 && collector.instructions.indexOf("目录") >= 0, "instructions 覆盖查重与定目录步骤");
assert(collector.instructions.indexOf("3–8") >= 0, "instructions 写明每站点标签数量");
assert(collector.instructions.split("\n").length <= 200, "instructions 行数 ≤200");
assert(Buffer.byteLength(collector.instructions, "utf8") <= 6 * 1024, "instructions 体积 ≤6KB");
// 本域动作只能写真实存在的 action（tags.* 属标签域，本测试没装标签插件，跳过）。
for (const name of collector.actions) {
  if (name.indexOf("tags.") === 0) continue;
  assert(defs[name], "角色引用了未注册的 action：" + name);
}
for (const name of ["sites.capabilities", "sites.list", "sites.get", "sites.create", "sites.update", "sites.bulkCreate", "siteNodes.create", "tags.create"]) {
  assert(collector.actions.indexOf(name) >= 0, "角色动作清单缺 " + name);
}
assert(new Set(collector.actions).size === collector.actions.length, "角色动作清单无重复");

// 客户端契约：根节点行不再渲染、移动模式开关复用共享控件、根级放置区与拖拽语义存在。
// 客户端已按目录树/弹窗/主体拆分（client.src.cjs 只剩注册），断言按整包拼接读取，避免拆一次就误报。
const clientSrc = [
  "client.src.cjs", "ui/copy.cjs", "ui/icons.cjs", "ui/rules.cjs", "ui/config-shell.cjs", "views/sites-body.cjs",
  "views/layouts/sites-state.cjs", "views/parts/tree-pane.cjs",
  "views/parts/main-parts.cjs", "views/panels/modals.cjs",
]
  .map(function (rel) {
    return readFileSync(new URL("../../../packages/addons/sites/client/" + rel, import.meta.url), "utf8");
  })
  .join("\n");
assert(!clientSrc.includes('className: "wbs-caret plain"'), "目录树不再渲染根节点行");
assert(clientSrc.includes("wbs-rootdrop") && clientSrc.includes("onDropRoot"), "目录树有根级放置区");
assert(clientSrc.includes("draggable: moveModeOn"), "仅移动模式开启时节点可拖");
assert(clientSrc.includes("tree.expanded[node.id] ? 2 : 0"), "折叠目录落子目录、展开目录落同级");
assert(clientSrc.includes('require("../../../../lib/icon-toggle.cjs")') && clientSrc.includes('text(lang, "moveMode")'), "移动模式复用共享纯图标模式按钮");
assert(!clientSrc.includes("SW.Switch"), "移动模式不再用布尔开关");
assert(clientSrc.includes("rootDropEmpty"), "根级无参照时给出可读提示");

console.log("SITES TEST PASS", { events: events.length, sites: db.prepare("SELECT COUNT(*) AS n FROM site").get().n, nodes: db.prepare("SELECT COUNT(*) AS n FROM site_node").get().n, tables: db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().length });
db.close();
rmSync(dir, { recursive: true, force: true });
