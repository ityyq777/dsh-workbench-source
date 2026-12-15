/**
 * HTTP：`/workbench/api` 的备份与清库面。
 *
 * 管这几条分支（顺序与拆分前一致）：
 *   GET /backup/domain-db（单域整库快照，迁移失败时也能把数据带走）、
 *   GET /backup/export（zip/json/csv/txt 导出，按 modules 或 tables 选域）、
 *   POST /backup/import（回导，策略头 x-wb-backup-policy）、
 *   POST /data/clear（先核对确认词，同步进行中拒绝）。
 */
import {
  createBackup,
  importBackup,
  normalizeBackupFormat,
  normalizeImportPolicy,
  type BackupError,
} from "../backup.js";
import { CLEAR_CONFIRM } from "../data-clear.js";
import { shortDomain, stampOf } from "../migration/guard.js";
import type { ApiRequest, NetworkRuntime } from "./ports.js";

/** 处理 `/backup/*` 与 `/data/clear`；返回 true 表示已回包。 */
export async function handleBackupRoutes(req: ApiRequest, rt: NetworkRuntime): Promise<boolean> {
  const { path: p, method: m, url, send, bodyOf, rawBodyOf } = req;
  const { ports, sync } = rt;
  const { state, clock, domains, log, emit, SHELL_VERSION, backupDomains, clearAllData } = ports;

  if (p === "/backup/domain-db" && m === "GET") {
    // 「导出本域库」：迁移失败的域不能用 modules 导出（backup 会挡 enabled=false），
    // 这里直接给整库快照文件，保证用户在任何失败形态下都能把数据拿出去。
    const domainId = String(url.searchParams.get("domain") ?? "").trim();
    if (!domainId) {
      send(400, { ok: false, error: "需要 domain" });
      return true;
    }
    if (!domains.has(domainId)) {
      send(404, { ok: false, error: "没有这个业务域：" + domainId });
      return true;
    }
    try {
      const raw = (state.db as any).serialize();
      const buffer = Buffer.from(raw);
      const filename = "workbench-" + shortDomain(domainId) + "-" + stampOf(clock.now()) + ".db";
      req.res.writeHead(200, {
        "content-type": "application/vnd.sqlite3",
        "content-disposition": "attachment; filename=\"" + filename + "\"",
        "content-length": buffer.length,
        "cache-control": "no-store",
      });
      req.res.end(buffer);
      return true;
    } catch (e) {
      log("业务域整库导出失败", domainId, e);
      send(500, { ok: false, code: "export", error: String((e && (e as Error).message) || e) });
      return true;
    }
  }

  if (p === "/backup/export" && m === "GET") {
    const raw = url.searchParams.get("modules");
    const ids = raw && raw !== "all" ? raw.split(",").map((x) => x.trim()).filter(Boolean) : null;
    // v2：按表导出，`tables=域.表名,...`；旧调用方的 `modules` 仍接受，等价于该模块全部持久表。
    const rawTables = url.searchParams.get("tables");
    const tableIds = rawTables && rawTables !== "all" ? rawTables.split(",").map((x) => x.trim()).filter(Boolean) : null;
    // format 缺省 zip（可回导）；json/csv/txt 是只读导出，MIME 由导出侧给出。
    const format = normalizeBackupFormat(url.searchParams.get("format"));
    try {
      const backup = await createBackup({ domains: backupDomains(), shellVersion: SHELL_VERSION, moduleIds: ids, tableIds, format });
      req.res.writeHead(200, {
        "content-type": backup.contentType,
        "content-disposition": "attachment; filename=\"" + backup.filename + "\"",
        "content-length": backup.buffer.length,
        "cache-control": "no-store",
      });
      req.res.end(backup.buffer);
      return true;
    } catch (e) {
      const err = e as any;
      const code = err && err.name === "BackupError" && err.code ? String(err.code) : "export";
      // 调用方可纠正的问题给 4xx（带 machine-readable code），导出执行期异常才算 500。
      const status = code === "incompatible" ? 422 : code === "export" ? 500 : 400;
      log("备份导出失败", code, ids && ids.length ? ids.join(",") : "all");
      send(status, { ok: false, code, error: String((e && (e as Error).message) || e) });
      return true;
    }
  }

  if (p === "/backup/import" && m === "POST") {
    try {
      const buf = await rawBodyOf();
      const policies: Record<string, string> = {};
      const rawPolicy = (req.req.headers as any)?.["x-wb-backup-policy"];
      if (typeof rawPolicy === "string" && rawPolicy) {
        try {
          const parsed = JSON.parse(rawPolicy);
          if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
            for (const key of Object.keys(parsed)) policies[key] = normalizeImportPolicy(parsed[key]);
          }
        } catch {
          // 策略头损坏时按默认 newest 处理，不阻断备份导入
        }
      }
      const result = await importBackup({ buffer: buf, domains: backupDomains(), policies });
      emit("backup-imported", { summary: result.summary, exportedAt: result.exportedAt });
      send(200, result);
      return true;
    } catch (e) {
      const err = e as BackupError;
      const code = err && err.code ? err.code : "invalid";
      send(code === "incompatible" ? 422 : 400, {
        ok: false,
        code,
        error: String((e && (e as Error).message) || e),
      });
      return true;
    }
  }

  if (p === "/data/clear" && m === "POST") {
    const body = await bodyOf();
    const confirm = String((body && body.confirm) || "").trim();
    if (confirm !== CLEAR_CONFIRM) {
      send(400, {
        ok: false,
        code: "confirm_required",
        error: "请先输入「" + CLEAR_CONFIRM + "」确认",
        confirm: CLEAR_CONFIRM,
      });
      return true;
    }
    if (sync.busy()) {
      send(409, { ok: false, code: "sync_running", error: "正在同步，请稍后再试" });
      return true;
    }
    try {
      const result = clearAllData();
      send(200, { ok: true, ...result });
      return true;
    } catch (e) {
      log("数据清空失败", String((e && (e as Error).message) || e));
      send(500, { ok: false, code: "clear_failed", error: String((e && (e as Error).message) || e) });
      return true;
    }
  }

  return false;
}
