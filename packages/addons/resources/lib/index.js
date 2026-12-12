/**
 * 资源插件入口：注册域、表、同步声明、action 与内容 hook。
 *
 * 字节不跟着元数据走：resource 整表随账号对账，resource_blob 只记录本机持有哪份字节。
 */
import { createRequire } from "node:module";
import { existsSync, readFileSync, statSync } from "node:fs";
import { bindClock, ensureSchema } from "./db/db.js";
import { registerResourceActions } from "./domain/actions.js";
import { configDecl } from "./domain/config.js";
import { reconcileResourceTree } from "./domain/sync.js";
import { domainError } from "./kernel/names.js";
import { blobState, objectAbs, probeStore, rootPathOf, storeRow } from "./kernel/store.js";
import { scan } from "./kernel/scan.js";

const require = createRequire(import.meta.url);
const ADDON_VERSION = require("../package.json").version;
export const inject = ["workbench"];

/** 预览上限：hook 响应走 Buffer，超过就 413，让用户走「导出/打开」。 */
const PREVIEW_LIMIT = 8 * 1024 * 1024;

export const resourcesSync = {
  tables: [
    { name: "resource", strategy: "whole", reconcile: reconcileResourceTree },
    { name: "resource_link", strategy: "row", uniqueKeys: [["resource_id", "owner_type", "owner_id"]] },
  ],
};

export function setup(api) {
  bindClock(typeof api.now === "function" ? api.now : null);
  ensureSchema(api.db);
  registerResourceActions(api);
  api.registerHook("content", (req) => contentHook(api, req));
  const probe = probeStore(api);
  if (probe.state === "ready") {
    try {
      scan(api, { mode: "startup" });
    } catch (e) {
      api.log("resources startup scan skipped: " + e.message);
    }
  }
  api.log("resources domain ready");
}

function contentHook(api, req) {
  const method = String(req.method || "GET").toUpperCase();
  if (method !== "GET" && method !== "HEAD") {
    return { status: 405, headers: { "content-type": "application/json" }, body: { ok: false, error: "method not allowed" } };
  }
  const id = req.query && req.query.id;
  if (!id) return json(400, { ok: false, error: "missing id" });
  const row = api.db.prepare("SELECT * FROM resource WHERE id=? AND kind='file'").get(String(id));
  if (!row) return json(404, { ok: false, error: "not_found" });
  let root;
  try {
    root = rootPathOf(api);
  } catch (e) {
    return json(409, { ok: false, error: e.message });
  }
  const sha = row.sha256;
  if (!sha) return json(409, { ok: false, error: "no_bytes" });
  const state = blobState(api.db, sha);
  if (state !== "local") {
    return json(409, { ok: false, error: "bytes_not_local", state, hint: "先把这个资源同步到本机" });
  }
  const path = objectAbs(root, sha);
  if (!existsSync(path)) return json(404, { ok: false, error: "object_missing" });
  const size = statSync(path).size;
  if (size > PREVIEW_LIMIT) {
    return json(413, { ok: false, error: "too_large_for_preview", size, hint: "用导出功能或在桌面端打开" });
  }
  const download = req.query && (req.query.download === "1" || req.query.download === "true");
  const bytes = readFileSync(path);
  return {
    status: 200,
    headers: {
      "content-type": row.mime || "application/octet-stream",
      "content-length": String(size),
      "cache-control": "private, max-age=60",
      "content-disposition": (download ? "attachment; " : "inline; ") + "filename*=UTF-8''" + encodeURIComponent(row.name),
    },
    body: method === "HEAD" ? Buffer.alloc(0) : bytes,
  };
}

function json(status, value) {
  return { status, headers: { "content-type": "application/json" }, body: value };
}

export function apply(ctx) {
  const host = ctx.workbench;
  if (!host) throw new Error("dsh-workbench 未加载：缺少 workbench 服务");
  let domainApi;
  ctx.effect(
    () =>
      host.registerDomain({
        id: "wb-addon-resource",
        title: "资源",
        description: "资源：本地对象库（目录树、导入/迁移、回收站）与云端字节按需同步",
        version: ADDON_VERSION,
        update: { source: "npm", package: "dsh-workbench-resources" },
        category: "assets",
        tables: [
          { name: "resource", persistence: "persistent", label: "资源树" },
          { name: "resource_link", persistence: "persistent", label: "资源引用" },
          { name: "resource_blob", persistence: "ephemeral", label: "本机对象" },
          { name: "resource_transfer", persistence: "ephemeral", label: "传输队列" },
          { name: "resource_transfer_part", persistence: "ephemeral", label: "分片进度" },
          { name: "resource_op", persistence: "ephemeral", label: "进行中的操作" },
          { name: "resource_origin_local", persistence: "ephemeral", label: "本机来源" },
          { name: "resource_store_local", persistence: "ephemeral", label: "本机库状态" },
        ],
        sync: resourcesSync,
        config: configDecl(),
        views: [
          { id: "resources", title: { zh: "资源", en: "Resources" } },
          { id: "health", title: { zh: "库状态", en: "Store" } },
        ],
        capability: {
          taskOwnership: {
            boundary: "用户文件/目录的纳管、移动、删除用 resources.*；开发资源功能的工作项用 tasks.create，不把文件记成任务。",
            query: "resources",
          },
          summary:
            "资源管理：把本机文件/目录复制或迁移进对象库，提供目录树、搜索、回收站；元数据随账号对账，字节按需同步到本机（分片上传、断点下载、缺云补传）。",
          requires: ["选择一个本机根目录（配置 store.rootPath 或库状态页）"],
          records: [
            {
              kind: "resource",
              title: "资源",
              description: "对象库中的文件或目录节点",
              when: ["用户要求导入/整理/删除本机文件", "用户询问某个资源在哪台设备上有字节"],
              notFor: ["编辑文档内容", "代替系统文件管理器浏览整个磁盘"],
              primaryAction: "resources.import",
              keyArgs: ["sourcePath", "mode", "targetDirPath"],
              dedupe: "先用 resources.list 按名字搜索",
              relations: [],
              examples: [
                { purpose: "复制导入一张照片", args: { sourcePath: "/Users/me/photo.jpg", mode: "copy", targetDirPath: "/照片" } },
                { purpose: "迁移一个目录", args: { sourcePath: "/Users/me/旧资料", mode: "move", targetDirPath: "/资料", createDirs: true } },
              ],
            },
          ],
          fields: [
            { name: "sourcePath", type: "string", description: "本机绝对路径，不能已经在库根里" },
            { name: "mode", type: "string", description: "copy 保留源；move 成功入库后才删源" },
            { name: "targetDirPath", type: "string", description: "库内逻辑目录，如 /照片/2024；缺省为根" },
          ],
          notes: [
            "根路径由用户选；不同设备根可以不同，内容按 sha 对齐。",
            "同步只对账元数据；字节默认不下载，用户点「同步到本机」或开启全量拉取才会下载。",
          ],
          warnings: ["move 会删除源文件；入库失败时不会删源。"],
        },
        setup: (api) => {
          domainApi = api;
          setup(api);
        },
        exportData: () => exportResourcesData(domainApi),
        importData: (raw, _ctx, options) => importResourcesData(domainApi, raw, options),
      }),
    "resources-domain",
  );
}

/** 备份：只导元数据与引用；字节不进 JSON（太大），由对象库自行备份。 */
export function exportResourcesData(api) {
  const db = api.db;
  return {
    version: 1,
    resources: db.prepare("SELECT * FROM resource ORDER BY created_at").all(),
    links: db.prepare("SELECT * FROM resource_link").all(),
  };
}

export function importResourcesData(api, raw, options = {}) {
  const payload = typeof raw === "string" ? JSON.parse(raw) : raw || {};
  const rows = Array.isArray(payload.resources) ? payload.resources : [];
  const links = Array.isArray(payload.links) ? payload.links : [];
  if (!rows.length && !links.length) throw domainError("bad_backup", "备份里没有资源数据");
  const db = api.db;
  db.exec("BEGIN IMMEDIATE");
  try {
    if (options.replace) {
      db.prepare("DELETE FROM resource").run();
      db.prepare("DELETE FROM resource_link").run();
    }
    const insert = db.prepare(
      "INSERT INTO resource(id,parent_id,path,sort,depth,name,name_key,kind,ext,mime,size,sha256,origin,note,created_at,updated_at,deleted_at,deleted_root_id,rev) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET parent_id=excluded.parent_id,path=excluded.path,sort=excluded.sort,depth=excluded.depth,name=excluded.name,name_key=excluded.name_key,kind=excluded.kind,ext=excluded.ext,mime=excluded.mime,size=excluded.size,sha256=excluded.sha256,origin=excluded.origin,note=excluded.note,updated_at=excluded.updated_at,deleted_at=excluded.deleted_at,deleted_root_id=excluded.deleted_root_id,rev=excluded.rev",
    );
    for (const row of rows) {
      insert.run(
        row.id,
        row.parent_id || "0",
        row.path,
        row.sort || 0,
        row.depth || 0,
        row.name,
        row.name_key,
        row.kind,
        row.ext || "",
        row.mime || null,
        row.size === undefined ? null : row.size,
        row.sha256 || null,
        row.origin || "copy",
        row.note || "",
        row.created_at,
        row.updated_at,
        row.deleted_at ?? null,
        row.deleted_root_id ?? null,
        row.rev || 1,
      );
    }
    for (const link of links) {
      db.prepare(
        "INSERT INTO resource_link(id,resource_id,owner_type,owner_id,created_at,updated_at,deleted_at,rev) VALUES(?,?,?,?,?,?,?,?) ON CONFLICT(id) DO NOTHING",
      ).run(link.id, link.resource_id, link.owner_type, link.owner_id, link.created_at, link.updated_at, link.deleted_at ?? null, link.rev || 1);
    }
    db.exec("COMMIT");
  } catch (e) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* ignore */
    }
    throw e;
  }
  return { imported: rows.length, links: links.length };
}

export { storeRow };
