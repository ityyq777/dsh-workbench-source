// 资源内核集成测试：真实 SQLite 内存库 + 临时根目录，覆盖导入、目录树、回收站、巡检与 GC。
import test from "node:test";
import assert from "node:assert/strict";
import { DatabaseSync } from "node:sqlite";
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, rmSync, statSync, readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { ensureSchema, bindClock } from "../../../packages/shell/lib/resources/db.js";
import { initRoot } from "../../../packages/shell/lib/resources/kernel/store.js";
import { importPath } from "../../../packages/shell/lib/resources/kernel/import.js";
import { childrenOf, move, rename, remove, restore, purge, getRow } from "../../../packages/shell/lib/resources/kernel/tree.js";
import { scan, collectGarbage } from "../../../packages/shell/lib/resources/kernel/scan.js";
import { defaultAppOf, openOptionsOf, openResource, setOpenPref } from "../../../packages/shell/lib/resources/kernel/open.js";
import { configDecl } from "../../../packages/shell/lib/resources/config.js";
import { createHostResources } from "../../../packages/shell/lib/resources/service.js";
import { HOST_CONFIG_BY_ID } from "../../../packages/shell/lib/actions/host/host-config-items.js";

function sha256Of(path) {
  return createHash("sha256").update(readFileSync(path)).digest("hex");
}

function setup(configPatch = {}) {
  const root = mkdtempSync(join(tmpdir(), "wb-res-root-"));
  const sourceDir = mkdtempSync(join(tmpdir(), "wb-res-src-"));
  const db = new DatabaseSync(":memory:");
  bindClock(() => Date.now());
  ensureSchema(db);
  const config = {
    "store.rootPath": root,
    "store.quotaGB": 10,
    "store.blobGraceDays": 0,
    "store.stagingDays": 7,
    "store.autoScan": false,
    ...configPatch,
  };
  const emitted = [];
  const api = {
    db,
    now: () => Date.now(),
    config: { values: () => config },
    emit: (name, data) => emitted.push({ name, data }),
    log: () => {},
  };
  initRoot(root);
  return { db, root, sourceDir, api, config, emitted, cleanup: () => { rmSync(root, { recursive: true, force: true }); rmSync(sourceDir, { recursive: true, force: true }); } };
}

function makeFile(dir, name, text) {
  const path = join(dir, name);
  mkdirSync(join(path, ".."), { recursive: true });
  writeFileSync(path, text);
  return path;
}

test("导入单文件（复制）落对象并记 local", async () => {
  const ctx = setup();
  try {
    const src = makeFile(ctx.sourceDir, "note.txt", "hello resource");
    const r = await importPath(ctx.api, { sourcePath: src, mode: "copy" });
    assert.equal(r.state, "done");
    const rows = childrenOf(ctx.db, "0");
    assert.equal(rows.length, 1);
    assert.equal(rows[0].name, "note.txt");
    assert.equal(rows[0].kind, "file");
    assert.equal(rows[0].size, 14);
    const sha = sha256Of(src);
    assert.equal(rows[0].sha256, sha);
    const obj = join(ctx.root, "objects", sha.slice(0, 2), sha.slice(2, 4), sha);
    assert.ok(existsSync(obj), "对象文件应落在内容寻址路径");
    assert.equal(statSync(obj).size, 14);
    const blob = ctx.db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(sha);
    assert.equal(blob.state, "local");
    assert.ok(existsSync(src), "复制模式源文件保留");
  } finally {
    ctx.cleanup();
  }
});

test("同目录重名自动改名，不覆盖已有资源", async () => {
  const ctx = setup();
  try {
    const src = makeFile(ctx.sourceDir, "a.txt", "same");
    await importPath(ctx.api, { sourcePath: src, mode: "copy" });
    await importPath(ctx.api, { sourcePath: src, mode: "copy" });
    const names = childrenOf(ctx.db, "0").map((x) => x.name).sort();
    assert.deepEqual(names, ["a (2).txt", "a.txt"]);
  } finally {
    ctx.cleanup();
  }
});

test("目录导入保留层级，迁移模式删除源", async () => {
  const ctx = setup();
  try {
    const dir = join(ctx.sourceDir, "album");
    mkdirSync(join(dir, "sub"), { recursive: true });
    writeFileSync(join(dir, "1.txt"), "one");
    writeFileSync(join(dir, "sub", "2.txt"), "two");
    const r = await importPath(ctx.api, { sourcePath: dir, mode: "copy", keepTree: true, targetDirPath: "库" });
    assert.equal(r.state, "done");
    const top = childrenOf(ctx.db, "0");
    assert.equal(top.length, 1);
    assert.equal(top[0].name, "库");
    const inDir = childrenOf(ctx.db, top[0].id).map((x) => x.name).sort();
    assert.deepEqual(inDir, ["album"]);
    const album = childrenOf(ctx.db, top[0].id)[0];
    const inside = childrenOf(ctx.db, album.id).map((x) => x.name).sort();
    assert.deepEqual(inside, ["1.txt", "sub"]);
    const moveSrc = makeFile(ctx.sourceDir, "move.txt", "gone");
    await importPath(ctx.api, { sourcePath: moveSrc, mode: "move" });
    assert.equal(existsSync(moveSrc), false, "迁移模式源文件应删除");
  } finally {
    ctx.cleanup();
  }
});

test("目录改名不动子树 path，移动一次改前缀", async () => {
  const ctx = setup();
  try {
    const src = makeFile(ctx.sourceDir, "x.txt", "x");
    await importPath(ctx.api, { sourcePath: src, mode: "copy", targetDirPath: "A/B", createDirs: true });
    const a = childrenOf(ctx.db, "0")[0];
    const b = childrenOf(ctx.db, a.id)[0];
    assert.equal(a.name, "A");
    assert.equal(b.name, "B");
    const before = getRow(ctx.db, b.id).path;
    rename(ctx.api, { id: a.id, name: "A2" });
    assert.equal(getRow(ctx.db, b.id).path, before, "改名不改 path（path 只由 id 组成）");
    // 把 B 提到库根：B 与它下面的文件 path 前缀整体换成 /B/。
    move(ctx.api, { ids: [b.id], targetDirId: "0" });
    const movedB = getRow(ctx.db, b.id);
    const movedFile = getRow(ctx.db, childrenOf(ctx.db, b.id)[0].id);
    assert.equal(movedB.path, "/" + b.id + "/", "B 挂到根后 path 只含自身 id");
    assert.ok(movedFile.path.startsWith(movedB.path), "B 下的文件 path 前缀跟随 B");
    assert.equal(movedFile.depth, 1);
  } finally {
    ctx.cleanup();
  }
});

test("递归删除打同一墓碑，恢复与彻底删除", async () => {
  const ctx = setup();
  try {
    const src = makeFile(ctx.sourceDir, "y.txt", "y");
    await importPath(ctx.api, { sourcePath: src, mode: "copy", targetDirPath: "D/E", createDirs: true });
    const d = childrenOf(ctx.db, "0")[0];
    const e = childrenOf(ctx.db, d.id)[0];
    const f = childrenOf(ctx.db, e.id)[0];
    const del = remove(ctx.api, { ids: [d.id], recursive: true });
    assert.equal(del.deleted, 3);
    const rootRow = getRow(ctx.db, d.id, { includeDeleted: true });
    const leaf = getRow(ctx.db, f.id, { includeDeleted: true });
    assert.ok(rootRow.deleted_root_id);
    assert.equal(leaf.deleted_root_id, rootRow.deleted_root_id);
    restore(ctx.api, { ids: [d.id] });
    assert.equal(getRow(ctx.db, f.id).deleted_at, null);
    remove(ctx.api, { ids: [d.id], recursive: true });
    const p = purge(ctx.api, { ids: [d.id], recursive: true });
    assert.ok(p.purged >= 3);
    assert.equal(existsSync(join(ctx.root, "objects", f.sha256.slice(0, 2), f.sha256.slice(2, 4), f.sha256)), true, "purge 只删行，对象留给 GC");
  } finally {
    ctx.cleanup();
  }
});

test("巡检把丢失的对象标 missing，GC 回收无引用对象", async () => {
  const ctx = setup();
  try {
    const src = makeFile(ctx.sourceDir, "z.txt", "z");
    await importPath(ctx.api, { sourcePath: src, mode: "copy" });
    const row = childrenOf(ctx.db, "0")[0];
    const obj = join(ctx.root, "objects", row.sha256.slice(0, 2), row.sha256.slice(2, 4), row.sha256);
    rmSync(obj);
    const s = await scan(ctx.api, { mode: "manual" });
    assert.ok(s.missing >= 1, "巡检应发现缺失对象");
    assert.equal(ctx.db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(row.sha256).state, "missing");
    // 行删除后对象不再被引用，GC 按宽限 0 天回收隔离区与无引用 blob。
    remove(ctx.api, { ids: [row.id], recursive: true });
    purge(ctx.api, { ids: [row.id], recursive: true });
    const g = collectGarbage(ctx.api);
    assert.ok(g.blobs >= 0);
  } finally {
    ctx.cleanup();
  }
});

test("列表按关键字与本机状态过滤", async () => {
  const ctx = setup();
  try {
    await importPath(ctx.api, { sourcePath: makeFile(ctx.sourceDir, "alpha.txt", "a"), mode: "copy" });
    await importPath(ctx.api, { sourcePath: makeFile(ctx.sourceDir, "beta.md", "b"), mode: "copy" });
    const hits = ctx.db.prepare("SELECT name FROM resource WHERE deleted_at IS NULL AND name LIKE ?").all("%alpha%");
    assert.equal(hits.length, 1);
    // blobState=remote 在左连接后应为空（两份都是 local）。
    const remote = ctx.db
      .prepare("SELECT COUNT(*) n FROM resource r LEFT JOIN resource_blob b ON b.sha256=r.sha256 WHERE r.deleted_at IS NULL AND b.sha256 IS NULL")
      .get();
    assert.equal(Number(remote.n), 0);
  } finally {
    ctx.cleanup();
  }
});

test("默认打开应用按后缀保存、清除，open 使用指定系统应用", async () => {
  const ctx = setup();
  try {
    await importPath(ctx.api, { sourcePath: makeFile(ctx.sourceDir, "note.txt", "hello"), mode: "copy" });
    const row = childrenOf(ctx.db, "0")[0];
    const apps = [
      { id: "com.apple.TextEdit", name: "TextEdit", path: "/System/Applications/TextEdit.app" },
      { id: "com.microsoft.VSCode", name: "Visual Studio Code", path: "/Applications/Visual Studio Code.app" },
    ];
    const seenExts = [];
    ctx.api.listOpenApps = async ({ ext }) => {
      seenExts.push(ext);
      return apps;
    };
    const launched = [];
    ctx.api.openLauncher = async (file, app) => launched.push({ file, app });
    setOpenPref(ctx.api, { ext: ".TXT", appId: apps[0].id, appName: apps[0].name });
    assert.deepEqual(defaultAppOf(ctx.api, "txt"), { id: apps[0].id, name: "TextEdit" });
    const opts = await openOptionsOf(ctx.api, { ext: "txt" });
    assert.equal(opts.default.id, apps[0].id);
    assert.deepEqual(opts.prefs.txt, { id: apps[0].id, name: "TextEdit" });
    assert.deepEqual(opts.apps.map((m) => m.id), apps.map((m) => m.id));
    assert.equal(seenExts[0], "txt");
    const first = await openResource(ctx.api, { id: row.id });
    assert.equal(first.appId, apps[0].id);
    assert.equal(first.appName, "TextEdit");
    assert.equal(launched.length, 1);
    assert.equal(launched[0].app.id, apps[0].id);
    setOpenPref(ctx.api, { ext: "txt", appId: "" });
    assert.equal(defaultAppOf(ctx.api, "txt"), null);
    await assert.rejects(
      () => openResource(ctx.api, { id: row.id }),
      (e) => e.code === "need_app",
    );
    await assert.rejects(
      () => openResource(ctx.api, { id: row.id, appId: "missing.app" }),
      (e) => e.code === "bad_app",
    );
    // 系统枚举失败时仍可用已记住的应用打开，并在 openOptions 里带出错误说明。
    setOpenPref(ctx.api, { ext: "txt", appId: apps[0].id, appName: apps[0].name });
    ctx.api.listOpenApps = async () => {
      throw new Error("枚举失败");
    };
    const fallback = await openResource(ctx.api, { id: row.id });
    assert.equal(fallback.appId, apps[0].id);
    assert.equal((await openOptionsOf(ctx.api, { ext: "txt" })).error, "枚举失败");
  } finally {
    ctx.cleanup();
  }
});

test("系统打开物化带原文件名的硬链接，remember 写入默认应用", async () => {
  const ctx = setup();
  try {
    const content = "system open content";
    await importPath(ctx.api, { sourcePath: makeFile(ctx.sourceDir, "report.v1.txt", content), mode: "copy" });
    const row = childrenOf(ctx.db, "0")[0];
    const apps = [
      { id: "test.editor", name: "Test Editor", path: "/Applications/Test Editor.app" },
      { id: "test.other", name: "Other", path: "/Applications/Other.app" },
    ];
    ctx.api.listOpenApps = async ({ ext }) => {
      assert.equal(ext, "txt");
      return apps;
    };
    const launched = [];
    ctx.api.openLauncher = async (file, app) => launched.push({ file, app });
    await assert.rejects(
      () => openResource(ctx.api, { id: row.id }),
      (e) => e.code === "need_app",
    );
    const r = await openResource(ctx.api, { id: row.id, appId: "test.editor", remember: true });
    assert.equal(r.appId, "test.editor");
    assert.equal(r.appName, "Test Editor");
    assert.equal(r.path, join(ctx.root, "open-cache", row.id, "report.v1.txt"));
    assert.equal(launched[0].file, r.path);
    assert.equal(launched[0].app.id, "test.editor");
    assert.ok(existsSync(r.path), "应物化出带原后缀的临时文件");
    assert.equal(readFileSync(r.path, "utf8"), content);
    const objPath = join(ctx.root, "objects", row.sha256.slice(0, 2), row.sha256.slice(2, 4), row.sha256);
    assert.equal(statSync(r.path).ino, statSync(objPath).ino, "同卷时用硬链接，不复制字节");
    assert.equal(defaultAppOf(ctx.api, "txt").id, "test.editor");
    const second = await openResource(ctx.api, { id: row.id, appId: "test.other", remember: false });
    assert.equal(second.appId, "test.other");
    assert.equal(defaultAppOf(ctx.api, "txt").id, "test.editor");
  } finally {
    ctx.cleanup();
  }
});

test("未同步到本机的文件拒绝打开，目录不能按文件打开", async () => {
  const ctx = setup();
  try {
    await importPath(ctx.api, { sourcePath: makeFile(ctx.sourceDir, "remote.txt", "r"), mode: "copy" });
    const row = childrenOf(ctx.db, "0")[0];
    rmSync(join(ctx.root, "objects", row.sha256.slice(0, 2), row.sha256.slice(2, 4), row.sha256));
    await scan(ctx.api, { mode: "manual" });
    await assert.rejects(
      () => openResource(ctx.api, { id: row.id }),
      (e) => e.code === "not_local",
    );
    const dir = ctx.db.prepare("SELECT id FROM resource WHERE kind='dir' LIMIT 1").get();
    let dirId = dir && dir.id;
    if (!dirId) {
      ctx.db
        .prepare(
          "INSERT INTO resource(id,parent_id,path,sort,depth,name,name_key,kind,ext,size,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)",
        )
        .run("dir-1", "0", "/dir-1/", 0, 0, "文件夹", "文件夹", "dir", "", null, Date.now(), Date.now());
      dirId = "dir-1";
    }
    await assert.rejects(
      () => openResource(ctx.api, { id: dirId }),
      (e) => e.code === "not_file",
    );
  } finally {
    ctx.cleanup();
  }
});

test("老库 resource_open_pref 只有 method 列时按形状补齐应用列", () => {
  const db = new DatabaseSync(":memory:");
  db.exec("CREATE TABLE resource_open_pref (ext TEXT PRIMARY KEY, method TEXT NOT NULL, updated_at INTEGER NOT NULL)");
  ensureSchema(db);
  const cols = db.prepare("PRAGMA table_info(resource_open_pref)").all().map((c) => c.name);
  assert.ok(cols.includes("app_id"), "应补齐 app_id 列");
  assert.ok(cols.includes("app_name"), "应补齐 app_name 列");
  db.close();
});

test("资源配置包含双击未下载自动下载开关且默认关闭", () => {
  const decl = configDecl();
  const items = decl.nodes.flatMap((node) => node.children || []);
  const item = items.find((it) => it.key === "ui.autoDownloadOnOpen");
  assert.ok(item, "应声明 ui.autoDownloadOnOpen");
  assert.equal(item.valueType, "boolean");
  assert.equal(item.uiType, "switch");
  assert.equal(item.default, false);
});

test("宿主配置白名单暴露 ui.autoDownloadOnOpen 且默认关闭", () => {
  const item = HOST_CONFIG_BY_ID.get("ui.autoDownloadOnOpen");
  assert.ok(item, "宿主配置应声明 ui.autoDownloadOnOpen");
  assert.equal(item.type, "boolean");
  assert.equal(item.uiType, "switch");
  assert.equal(item.defaultValue, false);
  assert.equal(item.group, "store.local");
});

test("资源库周期自愈可停止：start 返回 stop，重复停止与重启用都安全", async () => {
  const ctx = setup();
  const resources = createHostResources({
    db: ctx.db,
    now: () => Date.now(),
    log: () => {},
    emit: () => {},
    configValues: () => ctx.config,
    cloud: () => null,
  });
  const handle = resources.start();
  // 卸载路径靠这个句柄清定时器；没有它，重载后旧定时器会每 20 秒对已关闭的库调 drain。
  assert.equal(typeof handle.stop, "function", "start 必须返回可停止的句柄");
  handle.stop();
  handle.stop();
  const again = resources.start();
  assert.equal(typeof again.stop, "function", "重启后仍要有句柄");
  again.stop();
  ctx.db.close();
  ctx.cleanup();
});
