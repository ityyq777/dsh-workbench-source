/**
 * 备份导出/导入自测（不启动 DSH）。
 *
 * 通过宿主真正的 /workbench/api/backup/* 路由跑：
 *  - 导出 zip、manifest 模块清单与模块选择
 *  - 导入恢复被硬删的数据
 *  - 备份格式版本不兼容返回 422
 */
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const home = mkdtempSync(join(tmpdir(), "wb-backup-"));
process.env.WB_HOME = home;
const cleanups = [];
let host = null;
let handler = null;

const fakeCtx = {
  webServer: {
    register: (route) => {
      if (route && route.kind === "prefix" && route.path === "/workbench/api") handler = route.handler;
      return () => {};
    },
  },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};

function makeRes() {
  return {
    status: 0,
    headers: {},
    body: Buffer.alloc(0),
    writeHead(status, headers) {
      this.status = status;
      this.headers = headers || {};
    },
    end(chunk) {
      this.body = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk === undefined ? "" : String(chunk));
    },
  };
}

async function call(method, path, body, headers) {
  const req = {
    method,
    url: path,
    headers: headers || {},
    async *[Symbol.asyncIterator]() {
      if (body) yield body;
    },
  };
  const res = makeRes();
  await handler(req, res);
  return res;
}

function parseJson(res) {
  try { return JSON.parse(res.body.toString("utf8")); } catch { return null; }
}

try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  if (!host) throw new Error("workbench service not provided");
  if (!handler) throw new Error("workbench HTTP handler not registered");

  // storage 先安装，导出清单不能依赖 tags 已先注册。
  const storage = await import("../../../packages/addons/storage/lib/index.js");
  storage.apply({ workbench: host, effect: fakeCtx.effect });
  const tasks = await import("../../../packages/addons/tasks/lib/index.js");
  tasks.apply({ workbench: host, effect: fakeCtx.effect });
  const tags = await import("../../../packages/addons/tags/lib/index.js");
  tags.apply({ workbench: host, effect: fakeCtx.effect });
  const sites = await import("../../../packages/addons/sites/lib/index.js");
  sites.apply({ workbench: host, effect: fakeCtx.effect });

  const domains = host.listDomains();
  if (domains.length !== 4) throw new Error("expected 4 domains, got " + domains.length);
  for (const d of domains) {
    if (!d.backup || !d.backup.export || !d.backup.import) throw new Error("missing backup capability: " + d.id);
  }

  // 注册一个刻意不提供 exportData 的域：等价于消息插件「只落本机、不备份」的设计选择。
  host.registerDomain({ id: "wb-addon-noexport", title: "不备份探针", version: "0.0.1", tables: [], views: [] });
  if (host.listDomains().length !== 5) throw new Error("probe domain not registered");

  const fixtureTableId = (await host.invoke("taskNodes.create", { parentId: "1", type: "1", name: "备份回归任务表" }, "agent")).result.node.id;

  const created = await host.invoke("tasks.create", { tableId: fixtureTableId, title: "备份验收任务", priority: 7 }, "agent");
  const taskId = created.result.id;
  const created2 = await host.invoke("tasks.create", { tableId: fixtureTableId, title: "备份依赖任务", priority: 3 }, "agent");
  const task2Id = created2.result.id;
  const tag = await host.invoke("tags.create", { name: "备份验收标签" }, "agent");
  const node = await host.invoke("siteNodes.create", { parentId: "0", name: "备份验收目录" }, "agent");
  const site = await host.invoke("sites.create", {
    siteName: "备份验收站点",
    dirIds: [node.result.node.id],
    tagIds: [tag.result.id],
    siteLinks: [{ description: "官网", link: "https://example.com", isDefault: true }],
  }, "agent");

  const inventory = await host.invoke("storage.create", { name: "备份验收物品", stock: "1~2", tagIds: [tag.result.id] }, "agent");
  const inventoryId = inventory.result.storage.id;

  const exported = await call("GET", "/workbench/api/backup/export?modules=all");
  if (exported.status !== 200) throw new Error("export failed: " + exported.status + " " + exported.body.toString());
  if (!/application\/zip/.test(String(exported.headers["content-type"]))) throw new Error("export content-type is not zip");
  const zip = await import("../../../packages/shell/lib/infra/zip.js");
  const files = zip.zipRead(exported.body);
  const manifest = JSON.parse(files.get("manifest.json").toString("utf8"));
  if (manifest.kind !== "dsh-workbench-backup") throw new Error("bad manifest kind");
  if (manifest.formatVersion !== 2) throw new Error("bad manifest formatVersion");
  if (!Array.isArray(manifest.tables) || !manifest.tables.length) throw new Error("v2 manifest must list tables");
  const ruleTable = manifest.tables.find((x) => x.domain === "wb-shell" && x.table === "host_automation_rule");
  if (!ruleTable || ruleTable.key !== "rules") throw new Error("manifest table mapping missing: " + JSON.stringify(manifest.tables.map((x) => x.domain + "." + x.table)));
  if (manifest.tables.some((x) => !x.label || !x.file || typeof x.rows !== "number")) throw new Error("manifest table entry incomplete");
  const taskTableRow = manifest.tables.find((x) => x.domain === "wb-addon-tasks" && x.table === "task");
  if (!taskTableRow || taskTableRow.rows < 1) throw new Error("task table rows missing from manifest: " + JSON.stringify(taskTableRow));
  if (manifest.shellVersion !== shell.SHELL_VERSION) throw new Error("bad manifest shellVersion");
  if (manifest.modules.length !== 8) throw new Error("expected 8 modules（含宿主配置、用户角色与资源库）, got " + manifest.modules.length);
  if (!manifest.modules.some((m) => m.id === "wb-shell-resources")) throw new Error("资源库必须是宿主内置备份模块");
  if (!manifest.modules.some((m) => m.id === "wb-shell-config")) throw new Error("宿主配置模块 wb-shell-config 必须参与备份");
  const hostConfigBackup = JSON.parse(files.get("modules/wb-shell-config.json").toString("utf8"));
  if (hostConfigBackup.table !== "host_config_scheme" || !Array.isArray(hostConfigBackup.schemes)) throw new Error("宿主配置备份结构不对：要求 table=host_config_scheme 与 schemes 数组");
  if (!manifest.modules.some((m) => m.id === "wb-shell")) throw new Error("host built-in wb-shell module must be exported");
  for (const m of manifest.modules) {
    if (!files.has(m.file)) throw new Error("missing module file " + m.file);
  }
  if (manifest.modules.some((m) => m.id === "wb-addon-noexport")) throw new Error("skipped domain must not be exported");
  const skippedRow = (manifest.skipped || []).find((row) => row.id === "wb-addon-noexport");
  if (!skippedRow || skippedRow.reason !== "no-export") throw new Error("manifest.skipped missing no-export domain: " + JSON.stringify(manifest.skipped));
  if (manifest.skipped.length !== 1) throw new Error("unexpected skipped entries: " + JSON.stringify(manifest.skipped));
  console.log("full export skips no-export domain:", JSON.stringify(manifest.skipped));
  console.log("export ok:", manifest.modules.map((m) => m.id + "@" + m.version).join(", "));

  const taskBackup = JSON.parse(files.get("modules/wb-addon-tasks.json").toString("utf8"));
  if ("taskDeps" in taskBackup) throw new Error("taskDeps must not be exported after 5.0.0");
  const exportedTaskRow = taskBackup.tasks.find((t) => t.id === taskId);
  if (!exportedTaskRow || taskBackup.tasks.some((t) => "sort" in t)) throw new Error("task.sort must not be exported");
  const exportedNode = taskBackup.taskNodes.find((n) => n.id === fixtureTableId);
  if (!exportedNode || typeof exportedNode.sort !== "number") throw new Error("task_node.sort missing from backup");
  console.log("task backup extras ok: no taskDeps, node sort kept, no task sort");

  const inventoryBackup = JSON.parse(files.get("modules/wb-addon-storage.json").toString("utf8"));
  if (!inventoryBackup.storage.some(r => r.id === inventoryId && r.stock === "1~2")) throw new Error("storage record missing from backup");
  if (!inventoryBackup.tagMappings.some(r => r.item_id === inventoryId && r.item_type === "storage")) throw new Error("storage tags missing from backup");
  const onlyStorage = await call("GET", "/workbench/api/backup/export?modules=wb-addon-storage");
  const storageManifest = JSON.parse(zip.zipRead(onlyStorage.body).get("manifest.json").toString("utf8"));
  if (storageManifest.modules.length !== 1 || storageManifest.modules[0].id !== "wb-addon-storage") throw new Error("storage module selection failed");

  const onlyTasks = await call("GET", "/workbench/api/backup/export?modules=wb-addon-tasks");
  if (onlyTasks.status !== 200) throw new Error("selected export failed");
  const onlyFiles = zip.zipRead(onlyTasks.body);
  const onlyManifest = JSON.parse(onlyFiles.get("manifest.json").toString("utf8"));
  if (onlyManifest.modules.length !== 1 || onlyManifest.modules[0].id !== "wb-addon-tasks") {
    throw new Error("module selection failed");
  }
  console.log("selection ok:", onlyManifest.modules[0].id);

  // 缺省 modules 与 all 等价：都走全量导出（跳过不可导出域）。
  const defaultExport = await call("GET", "/workbench/api/backup/export");
  if (defaultExport.status !== 200) throw new Error("default export failed: " + defaultExport.status + " " + defaultExport.body.toString());
  const defaultManifest = JSON.parse(zip.zipRead(defaultExport.body).get("manifest.json").toString("utf8"));
  if (defaultManifest.modules.length !== 8 || (defaultManifest.skipped || []).length !== 1) {
    throw new Error("default export should equal all: " + JSON.stringify({ modules: defaultManifest.modules.length, skipped: defaultManifest.skipped }));
  }
  if (onlyManifest.skipped) throw new Error("explicit export must not carry skipped list");
  console.log("default export equals all ok");

  // 显式请求不可导出模块 / 未知模块：400 + machine-readable code，不再整包 500。
  const notExportable = await call("GET", "/workbench/api/backup/export?modules=wb-addon-noexport");
  const notExportableBody = parseJson(notExportable);
  if (notExportable.status !== 400) throw new Error("not-exportable must be 400, got " + notExportable.status);
  if (!notExportableBody || notExportableBody.code !== "not_exportable") throw new Error("not-exportable code missing: " + JSON.stringify(notExportableBody));
  if (!String(notExportableBody.error).includes("未实现数据导出")) throw new Error("not-exportable message not readable: " + notExportableBody.error);

  const unknownModule = await call("GET", "/workbench/api/backup/export?modules=wb-addon-missing");
  const unknownBody = parseJson(unknownModule);
  if (unknownModule.status !== 400 || !unknownBody || unknownBody.code !== "invalid") throw new Error("unknown module must be 400 invalid: " + unknownModule.status + " " + unknownModule.body.toString());
  if (!String(unknownBody.error).includes("模块未安装")) throw new Error("unknown module message missing: " + unknownBody.error);
  console.log("export 4xx codes ok:", unknownBody.code, notExportableBody.code);

  // createBackup 直接调用：空数组与 ["all"] 都按全量处理；显式不可导出模块抛 not_exportable。
  const { createBackup } = await import("../../../packages/shell/lib/infra/backup.js");
  const directDomains = [
    { enabled: true, error: null, def: { id: "wb-addon-alpha", title: "Alpha", version: "1.0.0", tables: [{ name: "rows", persistence: "persistent" }], exportData: () => ({ schemaVersion: 1, rows: [] }) } },
    { enabled: true, error: null, def: { id: "wb-addon-beta", title: "Beta", version: "1.0.0" } },
    { enabled: false, error: "boom", def: { id: "wb-addon-gamma", title: "Gamma", version: "1.0.0" } },
  ];
  const emptyIds = await createBackup({ domains: directDomains, shellVersion: "9.9.9", moduleIds: [] });
  if (emptyIds.manifest.modules.length !== 1 || emptyIds.manifest.modules[0].id !== "wb-addon-alpha") throw new Error("empty ids should export only exportable domains");
  if ((emptyIds.manifest.skipped || []).map((row) => row.id).join(",") !== "wb-addon-beta") throw new Error("empty ids skipped list wrong: " + JSON.stringify(emptyIds.manifest.skipped));
  const allIds = await createBackup({ domains: directDomains, shellVersion: "9.9.9", moduleIds: ["all"] });
  if (allIds.manifest.modules.length !== 1 || (allIds.manifest.skipped || []).length !== 1) throw new Error("['all'] should behave like full export");
  let codeError = null;
  try { await createBackup({ domains: directDomains, shellVersion: "9.9.9", moduleIds: ["wb-addon-beta"] }); } catch (e) { codeError = e; }
  if (!codeError || codeError.code !== "not_exportable") throw new Error("explicit non-exportable must throw not_exportable: " + String(codeError && codeError.code));
  let missingError = null;
  try { await createBackup({ domains: directDomains, shellVersion: "9.9.9", moduleIds: ["wb-addon-missing"] }); } catch (e) { missingError = e; }
  if (!missingError || missingError.code !== "invalid") throw new Error("unknown id must throw invalid: " + String(missingError && missingError.code));
  // v2 按表导出：只带选中的表；临时表 / 未声明表 / 内嵌表 / 坏标识都拒绝并给出可读原因。
  const tasksOnly = await call("GET", "/workbench/api/backup/export?tables=" + encodeURIComponent("wb-addon-tasks.task"));
  if (tasksOnly.status !== 200) throw new Error("table export failed: " + tasksOnly.status + " " + tasksOnly.body.toString());
  const tasksOnlyFiles = zip.zipRead(tasksOnly.body);
  const tasksOnlyManifest = JSON.parse(tasksOnlyFiles.get("manifest.json").toString("utf8"));
  if (tasksOnlyManifest.tables.length !== 1 || tasksOnlyManifest.tables[0].table !== "task") {
    throw new Error("table selection failed: " + JSON.stringify(tasksOnlyManifest.tables.map((x) => x.table)));
  }
  const tasksOnlyPayload = JSON.parse(tasksOnlyFiles.get("modules/wb-addon-tasks.json").toString("utf8"));
  if (!tasksOnlyPayload.tasks.some((t) => t.id === taskId)) throw new Error("selected table rows missing");
  if ((tasksOnlyPayload.taskNodes || []).length !== 0) throw new Error("unselected table rows must be empty");
  if (tasksOnlyPayload.schemaVersion === undefined) throw new Error("scalar context must survive table filtering");
  const ephemeralPick = await call("GET", "/workbench/api/backup/export?tables=" + encodeURIComponent("wb-shell.host_automation_run"));
  const ephemeralBody = parseJson(ephemeralPick);
  if (ephemeralPick.status !== 400 || !ephemeralBody || ephemeralBody.code !== "invalid" || !/未声明为持久表/.test(String(ephemeralBody.error))) {
    throw new Error("ephemeral table must be rejected: " + ephemeralPick.status + " " + JSON.stringify(ephemeralBody));
  }
  const undeclaredPick = await call("GET", "/workbench/api/backup/export?tables=" + encodeURIComponent("wb-addon-tasks.nope"));
  if (undeclaredPick.status !== 400 || !/表未声明/.test(String((parseJson(undeclaredPick) || {}).error))) throw new Error("undeclared table must be rejected");
  const badRefPick = await call("GET", "/workbench/api/backup/export?tables=not-a-ref");
  if (badRefPick.status !== 400 || !/表标识不合法/.test(String((parseJson(badRefPick) || {}).error))) throw new Error("bad table ref must be rejected");
  let embeddedError = null;
  try {
    await createBackup({
      domains: [{ enabled: true, error: null, def: { id: "wb-addon-emb", title: "Emb", version: "1.0.0", tables: [{ name: "child", persistence: "persistent", backupKey: null }], exportData: () => ({ parent: [] }) } }],
      shellVersion: "9.9.9", tableIds: ["wb-addon-emb.child"],
    });
  } catch (e) { embeddedError = e; }
  if (!embeddedError || embeddedError.code !== "invalid" || !/不能单独勾选/.test(String(embeddedError.message))) throw new Error("embedded table must be rejected: " + String(embeddedError && embeddedError.message));
  console.log("table selection ok: tasks.task only, ephemeral/undeclared/embedded rejected");

  // v2 导入：清单声称带临时表 → 整包拒绝；表级策略按 `域.表名` 生效。
  const badTableManifest = { ...manifest, tables: manifest.tables.map((x, i) => (i === 0 ? { ...x, persistence: "ephemeral" } : x)) };
  const badTableArchive = zip.zipCreate([...files].map(([name, data]) => ({
    name, data: name === "manifest.json" ? Buffer.from(JSON.stringify(badTableManifest)) : data,
  })));
  const badTableImport = await call("POST", "/workbench/api/backup/import", badTableArchive);
  if (badTableImport.status !== 400 || !/非持久表/.test(String((parseJson(badTableImport) || {}).error))) {
    throw new Error("import must reject non-persistent table claim: " + badTableImport.status + " " + badTableImport.body.toString());
  }
  const tablePolicyRes = await call("POST", "/workbench/api/backup/import", exported.body, { "x-wb-backup-policy": JSON.stringify({ "wb-addon-tasks.task": "skip" }) });
  const tablePolicyReport = parseJson(tablePolicyRes);
  if (!tablePolicyReport || !tablePolicyReport.ok) throw new Error("table-policy import failed: " + JSON.stringify(tablePolicyReport));
  const tasksResult = tablePolicyReport.results.find((r) => r.id === "wb-addon-tasks");
  if (!tasksResult || tasksResult.policy !== "skip" || !(tasksResult.tables || []).includes("task")) {
    throw new Error("table policy not applied: " + JSON.stringify(tasksResult));
  }
  console.log("v2 import ok: rejects ephemeral claims, table policy applied");

  console.log("createBackup semantics ok");

  // 可读导出：始终是 zip，metadata.json 放元数据，每张表一个 json/csv/txt 文件。
  const jsonExport = await call("GET", "/workbench/api/backup/export?modules=all&format=json");
  if (jsonExport.status !== 200) throw new Error("json export failed: " + jsonExport.status + " " + jsonExport.body.toString());
  if (!/application\/zip/.test(String(jsonExport.headers["content-type"]))) throw new Error("json export should be zip: " + jsonExport.headers["content-type"]);
  if (!/dsh-workbench-export-.*-json\.zip/.test(String(jsonExport.headers["content-disposition"]))) throw new Error("json filename wrong: " + jsonExport.headers["content-disposition"]);
  const jsonFiles = zip.zipRead(jsonExport.body);
  if (jsonFiles.has("manifest.json")) throw new Error("readable export must not carry manifest.json");
  const jsonMeta = JSON.parse(jsonFiles.get("metadata.json").toString("utf8"));
  if (jsonMeta.kind !== "dsh-workbench-export" || jsonMeta.format !== "json") throw new Error("json metadata wrong: " + JSON.stringify({ kind: jsonMeta.kind, format: jsonMeta.format }));
  if (jsonMeta.modules.length !== 8) throw new Error("json metadata modules wrong: " + jsonMeta.modules.length);
  const taskMeta = jsonMeta.modules.find((m) => m.id === "wb-addon-tasks");
  if (!taskMeta || !taskMeta.tables.length) throw new Error("json metadata tables missing");
  for (const table of taskMeta.tables) {
    if (!jsonFiles.has(table.file)) throw new Error("table file missing: " + table.file);
    const rows = JSON.parse(jsonFiles.get(table.file).toString("utf8"));
    if (!Array.isArray(rows)) throw new Error("table json must be row array: " + table.file);
    if (rows.length !== table.rows) throw new Error("table row count mismatch: " + table.file);
  }
  const tasksJson = jsonFiles.get("wb-addon-tasks.tasks.json").toString("utf8");
  if (!tasksJson.includes(taskId)) throw new Error("task row missing from table json");
  const reimportJson = await call("POST", "/workbench/api/backup/import", jsonExport.body);
  if (reimportJson.status < 400 || reimportJson.status >= 500) throw new Error("readable export must not import: " + reimportJson.status);
  console.log("json table export ok:", taskMeta.tables.map((x) => x.file).join(", "));

  const txtExport = await call("GET", "/workbench/api/backup/export?modules=wb-addon-storage&format=txt");
  if (txtExport.status !== 200) throw new Error("txt export failed: " + txtExport.status + " " + txtExport.body.toString());
  const txtFiles = zip.zipRead(txtExport.body);
  const txtMeta = JSON.parse(txtFiles.get("metadata.json").toString("utf8"));
  if (txtMeta.format !== "txt") throw new Error("txt metadata format wrong");
  const storageTxt = txtFiles.get("wb-addon-storage.storage.txt").toString("utf8");
  if (!storageTxt.includes("## storage") || !storageTxt.includes("备份验收物品")) throw new Error("txt table content missing: " + storageTxt.slice(0, 160));
  console.log("txt table export ok");

  const csvExport = await call("GET", "/workbench/api/backup/export?modules=wb-addon-storage&format=csv");
  if (csvExport.status !== 200) throw new Error("csv export failed: " + csvExport.status + " " + csvExport.body.toString());
  if (!/application\/zip/.test(String(csvExport.headers["content-type"]))) throw new Error("csv export should be zip: " + csvExport.headers["content-type"]);
  const csvFiles = zip.zipRead(csvExport.body);
  const csvNames = [...csvFiles.keys()].sort();
  if (!csvNames.includes("metadata.json") || !csvNames.includes("wb-addon-storage.storage.csv") || !csvNames.includes("wb-addon-storage.tagMappings.csv")) throw new Error("csv entries wrong: " + csvNames.join(","));
  const storageCsv = csvFiles.get("wb-addon-storage.storage.csv").toString("utf8");
  if (!storageCsv.startsWith("\uFEFF")) throw new Error("csv BOM missing");
  if (!storageCsv.includes("name") || !storageCsv.includes("备份验收物品")) throw new Error("csv header/row missing: " + storageCsv.slice(0, 160));
  console.log("csv table export ok:", csvNames.join(", "));

  const singleTable = await createBackup({
    domains: [{ enabled: true, error: null, def: { id: "wb-addon-one", title: "One", version: "1.0.0", tables: [{ name: "rows", persistence: "persistent" }], exportData: () => ({ rows: [{ id: "a", label: "甲,乙" }] }) } }],
    shellVersion: "9.9.9", moduleIds: [], format: "csv",
  });
  if (!/-csv\.zip$/.test(singleTable.filename)) throw new Error("single-table csv filename wrong: " + singleTable.filename);
  if (singleTable.contentType !== "application/zip") throw new Error("single-table csv content-type wrong: " + singleTable.contentType);
  const singleFiles = zip.zipRead(singleTable.buffer);
  if (!singleFiles.has("wb-addon-one.rows.csv")) throw new Error("single-table csv entry missing: " + [...singleFiles.keys()].join(","));
  if (!singleFiles.get("wb-addon-one.rows.csv").toString("utf8").includes('"甲,乙"')) throw new Error("csv cell quoting wrong");

  let emptyCsvError = null;
  try {
    await createBackup({
      domains: [{ enabled: true, error: null, def: { id: "wb-addon-flat", title: "Flat", version: "1.0.0", tables: [{ name: "items", persistence: "persistent" }], exportData: () => ({ items: [] }) } }],
      shellVersion: "9.9.9", moduleIds: [], format: "csv",
    });
  } catch (e) { emptyCsvError = e; }
  if (!emptyCsvError || emptyCsvError.code !== "invalid") throw new Error("no-table csv must throw invalid: " + String(emptyCsvError && emptyCsvError.code));

  const bogusFormat = await call("GET", "/workbench/api/backup/export?modules=wb-addon-tasks&format=bogus");
  if (bogusFormat.status !== 200 || !/application\/zip/.test(String(bogusFormat.headers["content-type"]))) throw new Error("unknown format must fall back to zip: " + bogusFormat.status);
  if (!zip.zipRead(bogusFormat.body).has("manifest.json")) throw new Error("unknown format must fall back to importable zip");
  console.log("readable export ok: table files + metadata.json, unknown->zip");

  // 旧备份包没有 manifest.skipped：仍可导入（新字段只对新包生效）。
  const legacyManifestNoSkip = { ...manifest };
  delete legacyManifestNoSkip.skipped;
  const noSkipArchive = zip.zipCreate([...files].map(([name, data]) => ({
    name, data: name === "manifest.json" ? Buffer.from(JSON.stringify(legacyManifestNoSkip)) : data,
  })));
  const noSkipReport = parseJson(await call("POST", "/workbench/api/backup/import", noSkipArchive));
  if (!noSkipReport?.ok || noSkipReport.summary.ok !== 8) throw new Error("manifest without skipped must still import: " + JSON.stringify(noSkipReport));
  console.log("manifest without skipped imports ok");

  const imported = await call("POST", "/workbench/api/backup/import", exported.body);
  if (imported.status !== 200) throw new Error("import failed: " + imported.status + " " + imported.body.toString());
  const report = parseJson(imported);
  if (!report || !report.ok || report.summary.ok !== 8) throw new Error("import report not ok: " + JSON.stringify(report));
  console.log("import ok:", report.summary);

  const db = new DatabaseSync(join(home, "workbench.db"));
  db.exec("DELETE FROM task; DELETE FROM storage; DELETE FROM tag_mapping WHERE item_type = 'storage';");
  db.close();
  const empty = await host.invoke("tasks.list", {}, "agent");
  if (empty.result.records.some((t) => t.id === taskId)) throw new Error("task should be gone after delete");
  const restored = await call("POST", "/workbench/api/backup/import", exported.body);
  if (restored.status !== 200) throw new Error("restore import failed");
  const restoredList = await host.invoke("tasks.list", {}, "agent");
  if (!restoredList.result.records.some((t) => t.id === taskId)) throw new Error("task was not restored");
  const checkDb = new DatabaseSync(join(home, "workbench.db"));
  const noDepTable = !checkDb.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='task_dep'").get();
  const restoredColumns = checkDb.prepare("PRAGMA table_info(task)").all();
  const restoredNode = checkDb.prepare("SELECT sort FROM task_node WHERE id = ?").get(fixtureTableId);
  checkDb.close();
  if (!noDepTable) throw new Error("restore recreated task_dep");
  if (restoredColumns.some((c) => c.name === "sort")) throw new Error("restore recreated task.sort");
  if (restoredNode.sort !== exportedNode.sort) throw new Error("task_node.sort was not restored");
  console.log("restore ok:", taskId, "no task_dep + node sort");

  // 旧 schema 1/2 备份携带 task.sort：恢复忽略旧字段，但保留任务与目录排序。
  for (const schemaVersion of [1, 2]) {
    const legacyTaskBackup = { ...taskBackup, schemaVersion, tasks: taskBackup.tasks.map((t, i) => ({ ...t, sort: 900 - i * 100 })) };
    const legacyData = Buffer.from(JSON.stringify(legacyTaskBackup));
    const legacyManifest = { ...manifest, modules: manifest.modules.map((m) => m.id === "wb-addon-tasks"
      ? { ...m, size: legacyData.length, sha256: createHash("sha256").update(legacyData).digest("hex") } : m) };
    const legacyArchive = zip.zipCreate([...files].map(([name, data]) => ({
      name, data: name === "modules/wb-addon-tasks.json" ? legacyData : name === "manifest.json" ? Buffer.from(JSON.stringify(legacyManifest)) : data,
    })));
    const clearTasks = new DatabaseSync(join(home, "workbench.db"));
    clearTasks.exec("DELETE FROM task;");
    clearTasks.close();
    const legacyReport = parseJson(await call("POST", "/workbench/api/backup/import", legacyArchive));
    if (!legacyReport?.ok) throw new Error("legacy task backup restore failed: " + JSON.stringify(legacyReport));
    const restoredTask = (await host.invoke("tasks.get", { id: taskId }, "agent")).result.task;
    if (restoredTask.title !== exportedTaskRow.title || "sort" in restoredTask) throw new Error("legacy sort leaked into restored task");
    const verifyLegacy = new DatabaseSync(join(home, "workbench.db"));
    if (verifyLegacy.prepare("PRAGMA table_info(task)").all().some((c) => c.name === "sort")) throw new Error("legacy backup recreated task.sort");
    if (verifyLegacy.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='task_dep'").get()) throw new Error("legacy backup recreated task_dep");
    if (verifyLegacy.prepare("SELECT sort FROM task_node WHERE id=?").get(fixtureTableId).sort !== exportedNode.sort) throw new Error("legacy backup changed node order");
    verifyLegacy.close();
  }
  console.log("legacy task backup schema 1/2 restore ok");

  // 旧备份里的 taskDeps 在 5.0.0 被忽略，并在导入回执里给出 notice。
  const depsBackup = { ...taskBackup, schemaVersion: 3, taskDeps: [{ id: "dep-1", task_id: taskId, depends_on_id: task2Id, created_at: 1, updated_at: 2, deleted_at: null, rev: 1 }] };
  const depsData = Buffer.from(JSON.stringify(depsBackup));
  const depsManifest = { ...manifest, modules: manifest.modules.map((m) => m.id === "wb-addon-tasks"
    ? { ...m, size: depsData.length, sha256: createHash("sha256").update(depsData).digest("hex") } : m) };
  const depsArchive = zip.zipCreate([...files].map(([name, data]) => ({
    name, data: name === "modules/wb-addon-tasks.json" ? depsData : name === "manifest.json" ? Buffer.from(JSON.stringify(depsManifest)) : data,
  })));
  const depsReport = parseJson(await call("POST", "/workbench/api/backup/import", depsArchive));
  const taskResult = (depsReport?.results || []).find((m) => m.id === "wb-addon-tasks") || {};
  if (!depsReport?.ok) throw new Error("deps backup import failed: " + JSON.stringify(depsReport));
  if (!String(taskResult.message || "").includes("taskDeps 已忽略")) throw new Error("taskDeps notice missing: " + JSON.stringify(depsReport));
  console.log("legacy taskDeps ignored with notice ok");
  const restoredInventory = await host.invoke("storage.list", { text: "备份验收物品" }, "agent");
  if (!restoredInventory.result.records.some(r => r.id === inventoryId && r.stock === "1~2")) throw new Error("storage record was not restored");
  const restoredDb = new DatabaseSync(join(home, "workbench.db"));
  const inventoryMappings = restoredDb.prepare("SELECT COUNT(*) AS n FROM tag_mapping WHERE item_type = 'storage' AND item_id = ? AND deleted_at IS NULL").get(inventoryId);
  restoredDb.close();
  if (inventoryMappings.n !== 1) throw new Error("storage tag restore must be idempotent across domain backups");

  // manifest 逆序 + 清空标签本体，证明恢复不依赖安装顺序或预存标签。
  const reversedManifest = { ...manifest, modules: [...manifest.modules].sort((a, b) => Number(b.id === "wb-addon-storage") - Number(a.id === "wb-addon-storage")) };
  const reversedArchive = zip.zipCreate([...files].map(([name, data]) => ({ name, data: name === "manifest.json" ? Buffer.from(JSON.stringify(reversedManifest)) : data })));
  const clearInventory = new DatabaseSync(join(home, "workbench.db"));
  clearInventory.exec("DELETE FROM storage; DELETE FROM tag_mapping; DELETE FROM tag;");
  clearInventory.close();
  const reverseRestore = parseJson(await call("POST", "/workbench/api/backup/import", reversedArchive));
  if (!reverseRestore?.ok || reverseRestore.summary.ok !== 8) throw new Error("reverse empty restore failed: " + JSON.stringify(reverseRestore));
  const restoredOrder = reverseRestore.results.map(r => r.id);
  if (restoredOrder.indexOf("wb-addon-tags") > restoredOrder.indexOf("wb-addon-storage")) throw new Error("backup dependency order ignored");
  const verifyInventory = new DatabaseSync(join(home, "workbench.db"));
  const restoredLink = verifyInventory.prepare("SELECT COUNT(*) AS n FROM storage s JOIN tag_mapping m ON m.item_id=s.id AND m.item_type='storage' JOIN tag t ON t.id=m.tag_id WHERE s.id=? AND s.deleted_at IS NULL AND m.deleted_at IS NULL AND t.deleted_at IS NULL").get(inventoryId);
  verifyInventory.close();
  if (restoredLink.n !== 1) throw new Error("reverse restore lost inventory tag relation");
  console.log("reverse empty inventory restore ok");

  // 通用依赖：循环必须在所有写入前拒绝；未包含的可选依赖不阻塞。
  const { importBackup } = await import("../../../packages/shell/lib/infra/backup.js");
  const stableOrder = [];
  const stableDomains = manifest.modules.map(m => ({enabled:true,error:null,def:{id:m.id,title:m.title,version:m.version,backupAfter:m.id === "wb-addon-storage" ? ["wb-addon-tags"] : [],importData:() => {stableOrder.push(m.id);return {ok:true};}}}));
  await importBackup({buffer: reversedArchive, domains: stableDomains});
  const stableSorted = stableOrder.slice().sort().join(",");
  if (stableSorted !== ["wb-addon-sites","wb-addon-storage","wb-addon-tags","wb-addon-tasks","wb-shell","wb-shell-config","wb-shell-resources","wb-shell-roles"].sort().join(",")) throw new Error("dependency sort is not stable: " + stableOrder);
  if (stableOrder.indexOf("wb-addon-tags") > stableOrder.indexOf("wb-addon-storage")) throw new Error("backupAfter 未生效：标签应在储物之前");
  let writes = 0;
  const cycleDomains = manifest.modules.map(m => ({enabled:true,error:null,def:{id:m.id,title:m.title,version:m.version,backupAfter:m.id === "wb-addon-storage" ? ["wb-addon-tags"] : m.id === "wb-addon-tags" ? ["wb-addon-storage"] : [],importData:() => {writes++; return {ok:true};}}}));
  let cycleRejected = false;
  try { await importBackup({buffer: reversedArchive, domains: cycleDomains}); } catch (error) { cycleRejected = String(error.message).includes("循环"); }
  if (!cycleRejected || writes !== 0) throw new Error("dependency cycle must reject before writes");
  const optional = await importBackup({buffer: onlyStorage.body, domains: [{enabled:true,error:null,def:{id:"wb-addon-storage",title:"storage",version:"1.0.0",backupAfter:["not-in-backup"],importData:() => ({ok:true})}}]});
  if (!optional.ok) throw new Error("missing optional ordering dependency blocked import");

  const dbFile = join(home, "workbench.db");
  function setLocalTask(title, updatedAt) {
    const d = new DatabaseSync(dbFile);
    d.prepare("UPDATE task SET title = ?, updated_at = ? WHERE id = ?").run(title, updatedAt, taskId);
    d.close();
  }
  function localTask() {
    const d = new DatabaseSync(dbFile);
    const row = d.prepare("SELECT title, updated_at FROM task WHERE id = ?").get(taskId);
    d.close();
    return row;
  }
  function policyResult(report, id) {
    const r = report && (report.results || []).find((x) => x.id === id);
    return r ? r.policy : null;
  }
  function importWithPolicy(policy) {
    const headers = policy ? { "x-wb-backup-policy": JSON.stringify({ "wb-addon-tasks": policy }) } : {};
    return call("POST", "/workbench/api/backup/import", exported.body, headers);
  }

  // overwrite：本地行更新，仍必须被较旧的备份行覆盖
  setLocalTask("本地较新标题", Date.now() + 600000);
  let policyRes = await importWithPolicy("overwrite");
  let policyReport = parseJson(policyRes);
  if (!policyReport || policyReport.ok !== true) throw new Error("overwrite import failed: " + JSON.stringify(policyReport));
  if (localTask().title !== "备份验收任务") throw new Error("overwrite did not replace newer local row");
  if (policyResult(policyReport, "wb-addon-tasks") !== "overwrite") throw new Error("overwrite policy not echoed");
  console.log("policy overwrite ok");

  // skip：本地行更旧也必须保留
  setLocalTask("本地保留标题", 1);
  policyRes = await importWithPolicy("skip");
  policyReport = parseJson(policyRes);
  if (!policyReport || policyReport.ok !== true) throw new Error("skip import failed: " + JSON.stringify(policyReport));
  if (localTask().title !== "本地保留标题") throw new Error("skip replaced local row");
  if (policyResult(policyReport, "wb-addon-tasks") !== "skip") throw new Error("skip policy not echoed");
  console.log("policy skip ok");

  // newest（默认）：备份行较新时覆盖本地较旧行
  policyRes = await importWithPolicy(null);
  policyReport = parseJson(policyRes);
  if (!policyReport || policyReport.ok !== true) throw new Error("newest import failed: " + JSON.stringify(policyReport));
  if (localTask().title !== "备份验收任务") throw new Error("newest did not apply newer backup row");
  if (policyResult(policyReport, "wb-addon-tasks") !== "newest") throw new Error("newest policy not defaulted");
  console.log("policy newest ok");

  const tamperedFiles = [];
  for (const [name, data] of files) {
    if (name === "manifest.json") {
      const bad = JSON.parse(data.toString("utf8"));
      bad.formatVersion = 99; // 未来版本：宿主必须明确拒绝而不是猜着导入
      tamperedFiles.push({ name, data: Buffer.from(JSON.stringify(bad), "utf8") });
    } else {
      tamperedFiles.push({ name, data });
    }
  }
  const incompatible = await call("POST", "/workbench/api/backup/import", zip.zipCreate(tamperedFiles));
  if (incompatible.status !== 422) throw new Error("expected 422, got " + incompatible.status);
  const bad = parseJson(incompatible);
  if (!bad || bad.code !== "incompatible") throw new Error("expected incompatible code");
  console.log("incompatible guard ok:", incompatible.status);

  const siteList = await host.invoke("sites.list", {}, "agent");
  if (!siteList.result.records.some((s) => s.id === site.result.site.id)) throw new Error("site not listed");
  console.log("BACKUP TEST PASS", { modules: manifest.modules.length, home });
} finally {
  for (const fn of cleanups.reverse()) { try { fn(); } catch {} }
  rmSync(home, { recursive: true, force: true });
}
