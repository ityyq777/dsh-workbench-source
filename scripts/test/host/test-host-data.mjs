/**
 * 宿主「数据」「配置」两页的自测：不启动 DSH，直接以原生插件形态加载宿主，
 * 走真实 UI 入口 POST /workbench/api/domains/wb-shell/actions/<action>。
 * 覆盖：23 张平台表（原 14 张：含事件队列三张、自动化三张与角色三张，加上并入的宿主资源库 9 张；变更日志表已下线）、
 * 白名单拦截、分页与关键字、配置读写与恢复默认。
 */
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { RESOURCE_TABLES } from "../../../packages/shell/lib/resources/schema.js";

const home = mkdtempSync(join(tmpdir(), "wb-hostdata-"));
process.env.WB_HOME = home;
let host = null;
let webRoute = null;

const fakeCtx = {
  webServer: { register: (route) => { webRoute = route; return () => {}; } },
  tools: { register: () => () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => {} },
  agents: { get: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const dispose = fn(); return dispose; },
};

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

async function uiCall(action, args) {
  let status = 0;
  let payload = null;
  const chunks = [Buffer.from(JSON.stringify(args || {}))];
  const req = {
    method: "POST",
    url: "/workbench/api/domains/wb-shell/actions/" + encodeURIComponent(action),
    headers: {},
    async *[Symbol.asyncIterator]() {
      for (const c of chunks) yield c;
    },
  };
  const res = {
    writeHead(code) { status = code; },
    end(text) {
      try { payload = JSON.parse(String(text)); } catch { payload = { raw: String(text) }; }
    },
  };
  await webRoute.handler(req, res);
  return { status, payload };
}

try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  assert(host, "workbench service not provided");

  const probe = await uiCall("wb.dataTables", {});
  if (!probe.payload || !probe.payload.result) {
    throw new Error("wb.dataTables 未返回 result，HTTP " + probe.status + "：" + JSON.stringify(probe.payload));
  }
  // 1. 表清单：23 张平台表（原 14 张 + 资源库 9 张；sync_change_log 已下线），带列信息
  const tables = (await uiCall("wb.dataTables", {})).payload.result.tables;
  const names = tables.map((t) => t.name);
  for (const name of [
    "meta",
    "conflict_shadow",
    "sync_dead_letter",
    "sync_state",
    "user_role",
    "session_role",
    "session_message_role",
    "audit_log",
    "host_event",
    "host_event_delivery",
    "host_event_subscription_probe",
    "host_automation_rule",
    "host_automation_run",
    "host_automation_meta",
    ...RESOURCE_TABLES.map((t) => t.name),
  ]) {
    assert(names.includes(name), "缺少平台表 " + name + "（实际 " + names.join(",") + "）");
  }
  assert(!names.includes("task"), "业务表不应出现在宿主数据页");
  // 数据性质下发：平台表默认临时；只有确实进备份的自动化规则/设置与资源库两张持久表声明为持久。
  const persistentPlatform = new Set([
    "user_role",
    "host_automation_rule",
    "host_automation_meta",
    ...RESOURCE_TABLES.filter((t) => t.persistence === "persistent").map((t) => t.name),
  ]);
  const notEph = tables.filter((t) => t.persistence !== (persistentPlatform.has(t.name) ? "persistent" : "ephemeral")).map((t) => t.name);
  assert(!notEph.length, "平台表应全部声明为临时（实际仍有：" + notEph.join(",") + "）");
  assert(!names.includes("sync_change_log"), "变更日志表应已下线");
  const meta = tables.find((t) => t.name === "meta");
  assert(
    Array.isArray(meta.columns) &&
      meta.columns.map((c) => c.name).join(",") === "domain,key,v",
    "meta 应声明 (domain, key, v) 三列（实际 " + JSON.stringify((meta.columns || []).map((c) => c.name)) + "）",
  );
  // 列元信息：中文名与 kind 要下发（字段页签按它渲染），平台表声明了中文名
  assert(meta.columns.some((c) => c.label && c.label !== c.name), "平台表列应带中文名：" + JSON.stringify(meta.columns.slice(0, 3)));
  assert(meta.columns.every((c) => typeof c.kind === "string" && c.kind), "每列都应有渲染 kind");
  // 1a. 角色两表：目录要有只读入口，列声明要带中文名与渲染 kind（definition 按 text 走 JSON 高亮）
  const roleTable = tables.find((t) => t.name === "user_role");
  assert(roleTable && roleTable.label === "用户角色" && roleTable.readonly, "user_role 应以只读形式进目录：" + JSON.stringify(roleTable));
  assert(roleTable.columns.map((c) => c.name).join(",") === "id,version,definition", "user_role 应声明 id/version/definition：");
  assert(roleTable.columns.every((c) => c.label && c.label !== c.name && c.kind), "user_role 列声明应带中文名与 kind");
  const defCol = roleTable.columns.find((c) => c.name === "definition");
  assert(defCol.kind === "text", "definition 应作为文本列渲染（JSON 高亮由前端判形）：" + JSON.stringify(defCol));
  const msgRole = tables.find((t) => t.name === "session_message_role");
  assert(msgRole && msgRole.label === "消息级角色绑定" && msgRole.readonly, "session_message_role 应以只读形式进目录：" + JSON.stringify(msgRole));
  assert(msgRole.columns.map((c) => c.name).join(",") === "session_id,message_id,role_id,role_version", "session_message_role 列声明不全");
  // 1a-1. 两表都能真读：空库返回空页而不是报错
  const rolePage = (await uiCall("wb.dataQuery", { table: "user_role", page: 1, pageSize: 10 })).payload.result;
  assert(rolePage && Array.isArray(rolePage.rows) && rolePage.table === "user_role", "user_role 应能只读查询：" + JSON.stringify(rolePage).slice(0, 200));
  const msgRolePage = (await uiCall("wb.dataQuery", { table: "session_message_role", page: 1, pageSize: 10 })).payload.result;
  assert(msgRolePage && Array.isArray(msgRolePage.rows), "session_message_role 应能只读查询");

  // 1a-2. 资源库 9 张表并入「宿主平台表」分组：逐张可只读分页查询，空库返回空页不报错
  const platformPayload = (await uiCall("wb.dataTables", {})).payload.result;
  const platformGroup = platformPayload.groups.find((g) => g.id === "wb-shell");
  assert(platformGroup, "应有 wb-shell 宿主平台表分组");
  assert(platformGroup.title === "宿主平台表", "资源库表应挂进现有「宿主平台表」分组，不另开分组：" + platformGroup.title);
  for (const decl of RESOURCE_TABLES) {
    const entry = platformGroup.tables.find((t) => t.name === decl.name);
    assert(entry, "宿主平台表分组缺少资源库表 " + decl.name);
    assert(entry.label === decl.label && entry.persistence === decl.persistence, "资源库表应与 RESOURCE_TABLES 声明一致：" + decl.name);
    assert(entry.readonly && entry.exists && typeof entry.count === "number", "资源库表应存在、只读并带行数：" + decl.name);
    assert(entry.columns.length > 0 && entry.columns.every((c) => typeof c.kind === "string" && c.kind), "资源库表应有真实列元信息：" + decl.name);
    const res = await uiCall("wb.dataQuery", { table: decl.name, page: 1, pageSize: 10 });
    const page2 = res.payload && res.payload.result;
    assert(
      page2 && page2.table === decl.name && Array.isArray(page2.rows) && typeof page2.total === "number" && page2.total >= page2.rows.length,
      decl.name + " 应能只读分页查询不报错：" + JSON.stringify(res.payload).slice(0, 200),
    );
  }
  assert(platformPayload.whitelist === 14 + RESOURCE_TABLES.length, "白名单应含资源库 9 张表，实际 " + platformPayload.whitelist);
  assert(
    platformPayload.tables.every((t) => t.name.startsWith("resource") ? t.group === "wb-shell" && t.domain === "wb-shell" : true),
    "资源库表分组归属应为 wb-shell",
  );

  // 1b. 目录按域分组：宿主平台表自己一组，表项同时出现在扁平列表里（老口径兼容）
  const payload = (await uiCall("wb.dataTables", {})).payload.result;
  assert(Array.isArray(payload.groups) && payload.groups.length >= 1, "dataTables 应返回分组目录");
  const platform = payload.groups.find((g) => g.id === "wb-shell");
  assert(platform && platform.tables.length === tables.length, "宿主平台表应单独成组且覆盖全部表");
  assert(payload.tables.every((t) => t.group && t.groupTitle), "扁平列表应带分组信息");

  // 2. 白名单：未声明的业务表拒绝（声明过的才可读）
  const denied = await uiCall("wb.dataQuery", { table: "task" });
  assert(/未知表|只浏览声明过/.test(String(denied.payload.text) + String(denied.payload.error)), "未声明的业务表应被白名单拒绝");

  // 3. 分页与关键字
  const pageRes = await uiCall("wb.dataQuery", { table: "meta", page: 1, pageSize: 5 });
  const page = pageRes.payload.result;
  assert(Array.isArray(page.rows) && page.pageSize === 10 && page.rows.length <= 10, "分页字段不对");
  // 回执要能让 agent 看到列与行内容（例如直接读出 task_workspace 里的工作区 id）
  const pageText = String(pageRes.payload.text);
  assert(/meta 第 1\/\d+ 页/.test(pageText) && pageText.includes("列：") && pageText.includes("（主键："), "查询回执应回显列与主键：" + pageText.slice(0, 300));

  // 4. 配置读默认值
  let config = (await uiCall("wb.configGet", {})).payload.result;
  assert(config.items.some((i) => i.id === "audit.recordReads"), "缺少 audit.recordReads");
  assert(config.items.some((i) => i.id === "audit.retentionDays"), "缺少 audit.retentionDays");
  // 配置项的 id 就是 meta 的键，改 id 等于丢用户设置。
  const newIds = [
    "ui.homeCardMode", "ui.homeCardOrder", "ui.homeCardPins", "ui.homeTransparent", "ui.pageShell", "ui.dataPageSize", "ui.dataShowSystemColumns", "ui.dataIncludeDeleted", "ui.auditPageSize",
    "ui.queuePageSize", "ui.queueAutoRefresh", "ui.queueRefreshSeconds", "ui.queueRetentionDays",
    "automation.maxRules", "automation.perHour",
  ];
  for (const id of newIds) assert(config.items.some((i) => i.id === id), "缺少配置项 " + id);
  assert(Number(config.values["audit.retentionDays"]) === 7, "审计保留期默认应为 7 天（实际 " + config.values["audit.retentionDays"] + "）");
  assert(config.values["ui.homeCardMode"] === "standard", "首页卡片密度默认 standard");
  assert(JSON.stringify(config.values["ui.homeCardOrder"]) === "[]", "首页顺序默认空数组");
  assert(JSON.stringify(config.values["ui.homeCardPins"]) === "[]", "首页置顶默认空数组");
  assert(config.values["ui.homeTransparent"] === true, "首页背景透明默认开（实际 " + JSON.stringify(config.values["ui.homeTransparent"]) + "）");
  assert(config.values["ui.pageShell"] === "follow", "宿主页面呈现方式默认跟随首页（实际 " + JSON.stringify(config.values["ui.pageShell"]) + "）");
  // 分组是两层树：分组键是稳定英文 id（标题只是展示文案，改文案不该影响任何逻辑），
  // 父分组只做导航、自身不承载配置项，配置项挂在叶分组上，叶子单组最多 6 项。
  const groupById = new Map(config.groups.map((g) => [g.id, g]));
  const PARENTS = ["pages", "storage", "backup"];
  const LEAVES = ["home", "appearance", "data", "action", "queue", "store.local", "store.cloud", "backup.local", "cloud.connection", "backup.cloud", "automation"];
  for (const id of [...PARENTS, ...LEAVES]) assert(groupById.has(id), "缺少配置分组 " + id + "（实际 " + [...groupById.keys()].join(",") + "）");
  assert(config.groups.length === PARENTS.length + LEAVES.length, "分组总数应为 3 个父分组 + 11 个叶分组（含云端连接）");
  const perGroup = new Map();
  for (const item of config.items) perGroup.set(item.group, (perGroup.get(item.group) || 0) + 1);
  for (const [group, count] of perGroup) assert(count <= 6, "分组「" + group + "」有 " + count + " 项，超过 6 项");
  for (const leaf of LEAVES) {
    assert(perGroup.has(leaf), "叶分组「" + leaf + "」没有任何配置项");
    assert(perGroup.get(leaf) <= 6, "叶分组「" + leaf + "」有 " + perGroup.get(leaf) + " 项，超过 6 项");
  }
  for (const parent of PARENTS) {
    assert(perGroup.get(parent) === undefined, "父分组「" + parent + "」不该直接挂配置项");
    const children = config.groups.filter((g) => g.parent === parent);
    assert(children.length >= 2, "父分组「" + parent + "」至少要有两个子分组（实际 " + children.length + "）");
  }
  for (const group of config.groups) if (group.parent) assert(groupById.has(group.parent), "分组「" + group.id + "」的上级 " + group.parent + " 不存在");
  for (const group of config.groups) assert(group.view !== "cloud", "云端不再整组换成专用视图：" + group.id);
  // 云端连接是普通分组：类型/地址/密钥/设备名都是配置项，值落在 cloud-config.json。
  const connectionIds = ["cloud.mode", "cloud.privateUrl", "cloud.privateSecret", "cloud.deviceName"];
  for (const id of connectionIds) {
    const item = config.items.find((i) => i.id === id);
    assert(item, "缺少云端连接项 " + id);
    assert(item.group === "cloud.connection", id + " 应归入云端连接分组（实际 " + item.group + "）");
    assert(item.storage === "cloud", id + " 的值应存 cloud-config.json（实际 " + item.storage + "）");
  }
  // 云端同步项是备份方案偏好，分组键必须稳定。
  const cloudSyncIds = ["cloud.conflictLimit", "cloud.syncOnStartup", "cloud.syncLoopEnabled", "cloud.syncIntervalMinutes"];
  for (const id of cloudSyncIds) {
    const item = config.items.find((i) => i.id === id);
    assert(item, "缺少云端同步项 " + id);
    assert(item.group === "backup.cloud", id + " 应归入云端同步页分组（实际 " + item.group + "）");
  }
  // 传输项与同步项分属两张卡：不能又并回一个组，否则资源页的库设置会混进同步策略。
  for (const id of ["cloud.uploadChunked", "cloud.chunkMB", "cloud.maxConcurrent"]) {
    const item = config.items.find((i) => i.id === id);
    assert(item && item.group === "store.cloud", id + " 应归入云端传输分组（实际 " + (item && item.group) + "）");
  }
  const refresh = config.items.find((i) => i.id === "ui.queueRefreshSeconds");
  assert(refresh.condition && refresh.condition.dependent_config_key === "ui.queueAutoRefresh", "刷新间隔应挂在自动刷新开关上：" + JSON.stringify(refresh.condition));

  // 5. 写配置并回读
  const setRes = (await uiCall("wb.configSet", { values: { "audit.retentionDays": 120 } })).payload;
  assert(setRes && setRes.result && setRes.result.values && Number(setRes.result.values["audit.retentionDays"]) === 120, "保存配置应成功：" + JSON.stringify(setRes).slice(0, 200));
  config = (await uiCall("wb.configGet", {})).payload.result;
  assert(Number(config.values["audit.retentionDays"]) === 120, "配置应写入 meta 并回读 120：" + JSON.stringify(config.values));
  // 有行时回执要回显 k=v，agent 才能直接读出主键（如工作区 id）
  const metaText = String((await uiCall("wb.dataQuery", { table: "meta", page: 1, pageSize: 10, search: "audit.retentionDays" })).payload.text);
  assert(metaText.includes("key=audit.retentionDays") && /- \S+=\S+ · /.test(metaText), "查询回执应回显行内容：" + metaText.slice(0, 300));

  // 6. 非法值拒绝
  const bad = await uiCall("wb.configSet", { values: { "audit.retentionDays": 3 } });
  assert(/1~3650|7|范围/.test(String(bad.payload.text) + String(bad.payload.error)), "越界配置应被拒绝");

  // 7. 恢复默认
  await uiCall("wb.configReset", { ids: ["audit.retentionDays"] });
  config = (await uiCall("wb.configGet", {})).payload.result;
  assert(Number(config.values["audit.retentionDays"]) === 7 && !config.overrides["audit.retentionDays"], "恢复默认后应回到默认值 7");

  // 7b. 枚举：卡片密度只认三档，呈现方式只认两类
  let rejected = await uiCall("wb.configSet", { values: { "ui.homeCardMode": "huge" } });
  assert(/standard/.test(String(rejected.payload.text) + String(rejected.payload.error)), "卡片密度只认三档");
  rejected = await uiCall("wb.configSet", { values: { "ui.pageShell": "windowed" } });
  assert(/fullscreen/.test(String(rejected.payload.text) + String(rejected.payload.error)), "呈现方式只认 follow / fullscreen");
  await uiCall("wb.configSet", { values: { "ui.pageShell": "fullscreen" } });
  config = (await uiCall("wb.configGet", {})).payload.result;
  assert(config.values["ui.pageShell"] === "fullscreen" && config.overrides["ui.pageShell"] === "fullscreen", "呈现方式应能存成 fullscreen 并回读");
  await uiCall("wb.configReset", { ids: ["ui.pageShell"] });
  await uiCall("wb.configSet", { values: { "ui.homeCardMode": "list" } });
  config = (await uiCall("wb.configGet", {})).payload.result;
  assert(config.values["ui.homeCardMode"] === "list" && config.overrides["ui.homeCardMode"] === "list", "卡片密度应回读 list");
  await uiCall("wb.configReset", { ids: ["ui.homeCardMode"] });

  // 7c. 云端连接项走桥：读的是 cloud-config 内存副本，写也交给桥、不进 meta。
  {
    const { openDb } = await import("../../../packages/core/lib/index.js");
    const { createHostDataActions } = await import("../../../packages/shell/lib/actions/host/host-data.js");
    const writes = [];
    // 独立实例显式注入桥：桥不落模块级变量，热重载/重复 apply 不会串到另一个宿主实例。
    const actions = createHostDataActions(openDb(":memory:"), {
      domains: new Map(),
      cloudConfigBridge: () => ({
      read: () => ({ "cloud.mode": "private", "cloud.privateUrl": "http://127.0.0.1:8792", "cloud.privateSecret": "", "cloud.deviceName": "本机" }),
      write: (values) => writes.push(values),
      }),
    });
    const cloudConfig = actions.get("wb.configGet").execute({});
    assert(cloudConfig.values["cloud.mode"] === "private", "云端类型应读桥上的值：" + JSON.stringify(cloudConfig.values["cloud.mode"]));
    assert(cloudConfig.values["cloud.privateUrl"] === "http://127.0.0.1:8792", "私人云端地址应读桥上的值");
    actions.get("wb.configSet").execute({ values: { "cloud.mode": "shared" } });
    assert(writes.length === 1 && writes[0]["cloud.mode"] === "shared", "云端项写入应交给桥：" + JSON.stringify(writes));
    // 去掉桥后必须退回声明默认值，不能读到上一个实例残留的桥。
    const withoutBridge = createHostDataActions(openDb(":memory:"), { domains: new Map() });
    const fallback = withoutBridge.get("wb.configGet").execute({});
    assert(fallback.values["cloud.mode"] === "none", "未提供桥的实例应退回默认值：" + JSON.stringify(fallback.values["cloud.mode"]));
  }

  const { verifyBackupSchemes } = await import("./test-host-backup-schemes.mjs");
  await verifyBackupSchemes(async (action, args) => {
    const { payload } = await uiCall(action, args);
    if (!payload?.result) throw new Error(payload?.error || payload?.text || action);
    return payload.result;
  });
  console.log("HOST DATA TEST PASS", { tables: names.length });
  // 宿主注册了同步定时器，事件循环不会自己空转退出
  process.exit(0);
} catch (e) {
  console.error("HOST DATA TEST FAIL:", e && e.stack ? e.stack : e);
  process.exit(1);
} finally {
  rmSync(home, { recursive: true, force: true });
}
