/**
 * 云端字节传输：上传（整文件 / 分片）、下载（断点续传）、check、配额。
 *
 * 原则：元数据对账不触发下载；只有用户动作、导入上传、缺云补传、pullAllBytes 四种来源入队。
 * 传输状态只存在于 resource_transfer（本机表），进度通过 resources.op 事件上报。
 */
import { createReadStream, createWriteStream, mkdirSync, openSync, readSync, closeSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { newId, now } from "../db.js";
import { commitStaged, objectAbs, openObjectStream, rootPathOf, stagingDir } from "./store.js";
import { domainError } from "./names.js";
import { configNum } from "./scan.js";
import type { DatabaseSync } from "node:sqlite";
import type { Readable } from "node:stream";

const PART_MIN = 5 * 1024 * 1024;
const PART_DEFAULT = 8 * 1024 * 1024;

type Db = Pick<DatabaseSync, "prepare" | "exec">;
type SqlValue = string | number | null;
type CloudFetchInit = Omit<RequestInit, "body"> & { body?: BodyInit | Readable | null; duplex?: "half" };
type CloudHandle = {
  available(): boolean;
  fetch(path: string, init?: CloudFetchInit): Promise<Response>;
};
type CloudApi = {
  db: Db;
  cloud?: CloudHandle | null;
  config: { values: () => Record<string, unknown> };
  emit: (event: string, payload: unknown) => void;
  log?: (...args: unknown[]) => unknown;
};
type TransferRow = {
  id: string;
  direction: string;
  sha256: string;
  state: string;
  bytes_done: number;
  bytes_total: number;
  attempts: number;
  upload_id: string | null;
  reason: string | null;
  error: string | null;
};
type TransferPartRow = { etag: string | null };
type TransferPatch = {
  state?: string;
  started_at?: number;
  attempts?: number;
  bytes_done?: number;
  upload_id?: string | null;
  part_size?: number;
  error?: string | null;
  next_at?: number | null;
  finished_at?: number;
};
type ResourceFileRow = { sha256: string; size: number };
type BlobSizeRow = { sha256: string; size: number };
type BlobStateRow = { state: string };
type RemoteFileRow = { sha: string; size: number };
type UploadPart = { n: number; etag: string | null };

function asRecord(value: unknown): Record<string, unknown> | null {
  return typeof value === "object" && value !== null ? (value as Record<string, unknown>) : null;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function errorCode(error: unknown): string {
  const record = asRecord(error);
  return record && "code" in record ? String(record.code) : "";
}

function isDeferred(error: unknown): boolean {
  const record = asRecord(error);
  return !!record && Boolean(record.deferred);
}

function cloud(api: CloudApi): CloudHandle {
  const handle = api.cloud;
  if (!handle || !handle.available()) throw domainError("cloud_unavailable", "云端未连接");
  return handle;
}

async function readJson(resp: Response): Promise<unknown> {
  const text = await resp.text();
  let data: unknown = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  if (!resp.ok) {
    const code = resp.status === 401 ? "cloud_auth_failed" : resp.status === 413 ? "cloud_quota_exceeded" : "cloud_error";
    const detail = asRecord(data)?.error;
    throw domainError(code, "云端返回 " + resp.status + (detail ? "：" + String(detail) : ""), { status: resp.status });
  }
  return data;
}

/** 云端有没有这些哈希：返回 { have:Set, missing:Set }。批 ≤200。 */
export async function checkHashes(api: CloudApi, hashes: string[]): Promise<{ have: Set<string>; missing: Set<string> }> {
  const unique = [...new Set(hashes.filter(Boolean))];
  const have = new Set<string>();
  const missing = new Set<string>();
  for (let i = 0; i < unique.length; i += 200) {
    const batch = unique.slice(i, i + 200);
    const resp = await cloud(api).fetch("/v1/files/check", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ hashes: batch }),
    });
    const data = await readJson(resp);
    const record = asRecord(data);
    for (const sha of (record && Array.isArray(record.have) && record.have) || []) {
      if (typeof sha === "string") have.add(sha);
    }
    for (const sha of (record && Array.isArray(record.missing) && record.missing) || []) {
      if (typeof sha === "string") missing.add(sha);
    }
  }
  return { have, missing };
}

export async function quota(api: CloudApi): Promise<{ used: number; limit: number }> {
  const resp = await cloud(api).fetch("/v1/files/quota");
  const data = asRecord(await readJson(resp));
  return { used: Number(data && data.used) || 0, limit: Number(data && data.limit) || 0 };
}

function activeTransfer(db: Db, sha: string, direction: string): TransferRow | undefined {
  return db
    .prepare("SELECT * FROM resource_transfer WHERE sha256=? AND direction=? AND state IN ('queued','running')")
    .get(sha, direction) as TransferRow | undefined;
}

/** 入队；同 sha 同方向已在队列里就复用。 */
export function enqueue(
  api: CloudApi,
  { sha, size, direction, reason = "manual" }: { sha: string; size?: number | null; direction: string; reason?: string },
): string {
  const db = api.db;
  const existing = activeTransfer(db, sha, direction);
  if (existing) return existing.id;
  const id = newId();
  const ts = now();
  db.prepare(
    "INSERT INTO resource_transfer(id,direction,sha256,state,bytes_done,bytes_total,attempts,etag,upload_id,part_size,chunked,error,reason,created_at,updated_at,started_at,finished_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)",
  ).run(id, direction, sha, "queued", 0, size || 0, 0, null, null, 0, 1, null, reason, ts, ts, null, null);
  return id;
}

export function setTransfer(db: Db, id: string, patch: TransferPatch): void {
  const fields = Object.keys(patch) as Array<keyof TransferPatch>;
  const sql = "UPDATE resource_transfer SET " + fields.map((f) => f + "=?").join(",") + ",updated_at=? WHERE id=?";
  db.prepare(sql).run(...fields.map((f) => patch[f] as SqlValue), now(), id);
}

export function finishTransfer(db: Db, id: string, state: string, patch: TransferPatch = {}): void {
  setTransfer(db, id, { state, ...patch, finished_at: now() });
}

/** 通过 setup.cloud 拉流下载并续写；返回写入字节数。 */
async function downloadTo(api: CloudApi, transfer: TransferRow, targetPath: string): Promise<number> {
  const handle = cloud(api);
  const start = Number(transfer.bytes_done) || 0;
  const size = Number(transfer.bytes_total) || 0;
  const headers: Record<string, string> = {};
  if (start > 0) headers.range = "bytes=" + start + "-";
  const resp = await handle.fetch("/v1/files/blobs/" + transfer.sha256, { headers });
  if (resp.status === 401) throw domainError("cloud_auth_failed", "云端鉴权失败");
  if (resp.status === 404) throw domainError("blob_not_referenced", "云端对象不存在");
  if (!resp.ok && resp.status !== 206) throw domainError("cloud_error", "下载失败：HTTP " + resp.status);
  if (start > 0 && resp.status !== 206) {
    // 服务端不认 Range 时从头写。
    transfer.bytes_done = 0;
    writeFileSync(targetPath, Buffer.alloc(0));
  }
  const out = createWriteStream(targetPath, { flags: start > 0 ? "a" : "w", mode: 0o600 });
  const reader = resp.body!.getReader();
  let done = Number(transfer.bytes_done);
  for (;;) {
    const { value, done: ended } = await reader.read();
    if (ended) break;
    done += value.length;
    if (!out.write(Buffer.from(value))) await new Promise<void>((r) => out.once("drain", () => r()));
    if (done - Number(transfer.bytes_done) >= 1024 * 1024 || done === size) {
      setTransfer(api.db, transfer.id, { bytes_done: done });
      emitProgress(api, transfer, done);
    }
  }
  await new Promise<void>((resolve, reject) => out.end((err: unknown) => (err ? reject(err) : resolve())));
  if (size && done !== size) throw domainError("partial", "下载字节数不匹配：期望 " + size + "，实际 " + done);
  return done;
}

function emitProgress(api: CloudApi, transfer: TransferRow, bytesDone: number): void {
  try {
    api.emit("resources.op", {
      kind: "transfer",
      transferId: transfer.id,
      direction: transfer.direction,
      sha256: transfer.sha256,
      state: "running",
      bytesDone,
      bytesTotal: Number(transfer.bytes_total) || 0,
    });
  } catch {
    /* 事件是可选的 */
  }
}

/** 整文件 PUT。 */
async function uploadWhole(api: CloudApi, transfer: TransferRow): Promise<number> {
  const root = rootPathOf(api);
  const path = objectAbs(root, transfer.sha256);
  const size = statSync(path).size;
  const resp = await cloud(api).fetch("/v1/files/blobs/" + transfer.sha256, {
    method: "PUT",
    headers: { "content-length": String(size), "content-type": "application/octet-stream" },
    body: createReadStream(path),
    duplex: "half",
  });
  if (resp.status !== 200 && resp.status !== 201) await readJson(resp);
  return size;
}

/** 分片上传：init → 逐片 PUT → complete。uploadId 存在 transfer 行里，崩溃后续跑。 */
async function uploadChunked(api: CloudApi, transfer: TransferRow): Promise<number> {
  const db = api.db;
  const root = rootPathOf(api);
  const path = objectAbs(root, transfer.sha256);
  const size = statSync(path).size;
  const chunkSize = Math.max(PART_MIN, Math.min(64 * 1024 * 1024, configNum(api, "cloud.chunkMB", 8) * 1024 * 1024));
  let uploadId = transfer.upload_id;
  if (!uploadId) {
    const resp = await cloud(api).fetch("/v1/files/uploads", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ sha256: transfer.sha256, size, partSize: chunkSize }),
    });
    const data = asRecord(await readJson(resp));
    const rawUploadId = data && (data.uploadId || data.upload_id);
    if (typeof rawUploadId !== "string" || !rawUploadId) throw domainError("cloud_error", "云端未返回 uploadId");
    uploadId = rawUploadId;
    setTransfer(db, transfer.id, { upload_id: uploadId, part_size: chunkSize });
  }
  const total = Math.max(1, Math.ceil(size / chunkSize));
  const parts: UploadPart[] = [];
  for (let n = 1; n <= total; n += 1) {
    const start = (n - 1) * chunkSize;
    const end = Math.min(size, start + chunkSize) - 1;
    const exist = db
      .prepare("SELECT etag FROM resource_transfer_part WHERE transfer_id=? AND part_no=? AND state='done'")
      .get(transfer.id, n) as TransferPartRow | undefined;
    if (exist) {
      parts.push({ n, etag: exist.etag });
      continue;
    }
    const resp = await cloud(api).fetch("/v1/files/uploads/" + encodeURIComponent(uploadId) + "/parts/" + n, {
      method: "PUT",
      headers: { "content-length": String(end - start + 1), "content-type": "application/octet-stream" },
      body: createReadStream(path, { start, end }),
      duplex: "half",
    });
    if (!resp.ok) await readJson(resp);
    const data = asRecord(await readJson(resp));
    const rawEtag = data && (data.etag || data.ETag);
    const etag: string | null = typeof rawEtag === "string" && rawEtag ? rawEtag : null;
    db.prepare(
      "INSERT INTO resource_transfer_part(transfer_id,part_no,bytes,etag,state,updated_at) VALUES(?,?,?,?,?,?) ON CONFLICT(transfer_id,part_no) DO UPDATE SET etag=excluded.etag,state='done',updated_at=excluded.updated_at",
    ).run(transfer.id, n, end - start + 1, etag, "done", now());
    parts.push({ n, etag });
    setTransfer(db, transfer.id, { bytes_done: end + 1 });
    emitProgress(api, transfer, end + 1);
  }
  const resp = await cloud(api).fetch("/v1/files/uploads/" + encodeURIComponent(uploadId) + "/complete", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ sha256: transfer.sha256, size, parts }),
  });
  await readJson(resp);
  return size;
}

async function runTransfer(api: CloudApi, transfer: TransferRow): Promise<void> {
  const db = api.db;
  setTransfer(db, transfer.id, { state: "running", started_at: now(), attempts: Number(transfer.attempts) + 1 });
  const fresh = db.prepare("SELECT * FROM resource_transfer WHERE id=?").get(transfer.id) as TransferRow;
  try {
    if (transfer.direction === "upload") {
      const chunked = Boolean(configNum(api, "cloud.uploadChunked", 1));
      const done = chunked ? await uploadChunked(api, fresh) : await uploadWhole(api, fresh);
      finishTransfer(db, transfer.id, "done", { bytes_done: done });
    } else {
      const root = rootPathOf(api);
      const dir = stagingDir(root);
      mkdirSync(dir, { recursive: true });
      const tmp = join(dir, "dl-" + transfer.id + ".part");
      const done = await downloadTo(api, fresh, tmp);
      const hash = createHash("sha256");
      await new Promise<void>((resolve, reject) => {
        const stream = createReadStream(tmp, { highWaterMark: 1024 * 1024 });
        stream.on("data", (c: Buffer | string) => hash.update(c));
        stream.on("error", reject);
        stream.on("end", resolve);
      });
      if (hash.digest("hex") !== transfer.sha256) throw domainError("corrupt", "下载后哈希不一致");
      commitStaged(root, tmp, transfer.sha256);
      db.prepare(
        "INSERT INTO resource_blob(sha256,size,state,verified_at,last_access_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?) ON CONFLICT(sha256) DO UPDATE SET state='local',size=excluded.size,verified_at=excluded.verified_at,last_access_at=excluded.last_access_at,updated_at=excluded.updated_at",
      ).run(transfer.sha256, done, "local", now(), now(), now(), now());
      finishTransfer(db, transfer.id, "done", { bytes_done: done });
    }
    api.emit("resources.changed", { kind: "transfer", direction: transfer.direction, sha256: transfer.sha256 });
  } catch (error: unknown) {
    const message = errorMessage(error);
    const attempts = Number(transfer.attempts) + 1;
    const transient = !["cloud_auth_failed", "blob_not_referenced", "cloud_quota_exceeded", "corrupt"].includes(errorCode(error));
    if (transient && attempts < 5) {
      setTransfer(db, transfer.id, { state: "queued", error: message, attempts, next_at: now() + backoffMs(attempts) });
    } else {
      finishTransfer(db, transfer.id, "failed", { error: message, attempts });
    }
    if (transient) throw Object.assign(new Error(message), { deferred: true });
    api.emit("resources.changed", { kind: "transfer-failed", sha256: transfer.sha256, error: message });
  }
}

function backoffMs(attempts: number): number {
  return [0, 2000, 8000, 30000, 120000, 600000][Math.min(5, attempts)] || 600000;
}

/** 按库记录在途 drain：同一库单飞，且不会把 A 实例的 draining 状态带给 B 实例。 */
const activeDrains = new WeakSet<object>();

interface DrainOptions {
  max?: number;
  shouldStop?: (() => boolean) | null;
}

/**
 * 处理队列：同方向待跑的一次跑一个，顺序稳定；单次最多 20 个，避免长占宿主。
 * `shouldStop` 让宿主卸载时在两段传输之间退出，不再碰已关闭的库。
 */
export async function drain(
  api: CloudApi,
  { max = 20, shouldStop = null }: DrainOptions = {},
): Promise<{ busy: true } | { processed: number }> {
  const db = api.db;
  if (activeDrains.has(db)) return { busy: true };
  activeDrains.add(db);
  let processed = 0;
  try {
    for (let i = 0; i < max; i += 1) {
      if (shouldStop && shouldStop()) break;
      const row = db
        .prepare("SELECT * FROM resource_transfer WHERE state='queued' AND (next_at IS NULL OR next_at<=?) ORDER BY created_at LIMIT 1")
        .get(now()) as TransferRow | undefined;
      if (!row) break;
      try {
        await runTransfer(api, row);
      } catch (e: unknown) {
        if (!isDeferred(e)) break;
      }
      processed += 1;
    }
    return { processed };
  } finally {
    activeDrains.delete(db);
  }
}

/** 用户手动同步到本机（单个/批量/整源 sha）。 */
export function toLocal(
  api: CloudApi,
  { ids = [], sha, limit = 200 }: { ids?: unknown[]; sha?: unknown; limit?: number } = {},
): { queued: number } {
  const db = api.db;
  const list: unknown[] = Array.isArray(ids) ? ids.slice(0, limit) : [];
  const shas = new Map<string, number>();
  if (sha) {
    const row = db
      .prepare("SELECT sha256,size FROM resource WHERE sha256=? AND kind='file' LIMIT 1")
      .get(String(sha)) as ResourceFileRow | undefined;
    if (row) shas.set(row.sha256, Number(row.size));
  }
  for (const id of list) {
    const row = db
      .prepare("SELECT sha256,size FROM resource WHERE id=? AND kind='file' AND deleted_at IS NULL")
      .get(String(id)) as ResourceFileRow | undefined;
    if (row && row.sha256) shas.set(row.sha256, Number(row.size));
  }
  let queued = 0;
  for (const [key, size] of shas) {
    const blob = db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(key) as BlobStateRow | undefined;
    if (blob && blob.state === "local") continue;
    enqueue(api, { sha: key, size, direction: "download", reason: "user" });
    queued += 1;
  }
  return { queued };
}

/** 用户主动上传到云端（单个/批量）。 */
export function toCloud(
  api: CloudApi,
  { ids = [], limit = 200 }: { ids?: unknown[]; limit?: number } = {},
): { queued: number } {
  const db = api.db;
  let queued = 0;
  for (const id of (ids || []).slice(0, limit)) {
    const row = db
      .prepare("SELECT sha256,size FROM resource WHERE id=? AND kind='file' AND deleted_at IS NULL")
      .get(String(id)) as ResourceFileRow | undefined;
    if (!row || !row.sha256) continue;
    const blob = db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(row.sha256) as BlobStateRow | undefined;
    if (!blob || blob.state !== "local") continue;
    enqueue(api, { sha: row.sha256, size: Number(row.size), direction: "upload", reason: "user" });
    queued += 1;
  }
  return { queued };
}

/**
 * 对账后的补传与全量拉取：
 * - 本机 local、云端 check 缺 → 入上传队列（只推不拉）；
 * - pullAllBytes 开启 → 云端有而本机没有的行入下载队列（只拉 live 行）。
 */
export async function reconcile(
  api: CloudApi,
  { max = 200 }: { max?: number } = {},
): Promise<{ pushed: number; pulled: number; checked: number; uploadOnImport?: boolean }> {
  const db = api.db;
  const result: { pushed: number; pulled: number; checked: number; uploadOnImport?: boolean } = { pushed: 0, pulled: 0, checked: 0 };
  if (!api.cloud || !api.cloud.available()) return result;
  const local = db.prepare("SELECT sha256,size FROM resource_blob WHERE state='local' LIMIT ?").all(max) as BlobSizeRow[];
  const { missing } = await checkHashes(api, local.map((row) => row.sha256));
  for (const row of local) {
    result.checked += 1;
    if (missing.has(row.sha256) && configNum(api, "cloud.uploadOnImport", 1)) {
      enqueue(api, { sha: row.sha256, size: Number(row.size), direction: "upload", reason: "repair" });
      result.pushed += 1;
    }
  }
  if (configNum(api, "cloud.pullAllBytes", 0)) {
    const remote = db
      .prepare(
        "SELECT DISTINCT r.sha256 AS sha, r.size AS size FROM resource r LEFT JOIN resource_blob b ON b.sha256=r.sha256 WHERE r.kind='file' AND r.deleted_at IS NULL AND r.sha256 IS NOT NULL AND b.sha256 IS NULL LIMIT ?",
      )
      .all(max) as RemoteFileRow[];
    for (const row of remote) enqueue(api, { sha: row.sha, size: Number(row.size), direction: "download", reason: "pullAll" });
    result.pulled = remote.length;
  }
  result.uploadOnImport = Boolean(configNum(api, "cloud.uploadOnImport", 1));
  return result;
}

/** 导入完成后按开关上传新 sha。 */
export function uploadAfterImport(api: CloudApi, shas: string[]): number {
  if (!api.cloud || !api.cloud.available()) return 0;
  if (!configNum(api, "cloud.uploadOnImport", 1)) return 0;
  let queued = 0;
  for (const sha of shas) {
    const row = api.db.prepare("SELECT size FROM resource_blob WHERE sha256=?").get(sha) as Pick<BlobSizeRow, "size"> | undefined;
    if (enqueue(api, { sha, size: row ? Number(row.size) : 0, direction: "upload", reason: "import" })) queued += 1;
  }
  // 入队后立刻踢一次队列；失败只记日志，下一次定时 drain 会重试。
  if (queued > 0) {
    try {
      Promise.resolve(drain(api)).catch((e: unknown) => {
        if (api.log) api.log("[resources] 上传队列启动失败：" + errorMessage(e));
      });
    } catch (e: unknown) {
      if (api.log) api.log("[resources] 上传队列启动失败：" + errorMessage(e));
    }
  }
  return queued;
}

export function transfers(
  api: CloudApi,
  { state, direction, limit = 100 }: { state?: string; direction?: string; limit?: number } = {},
) {
  const db = api.db;
  const where: string[] = [];
  const params: string[] = [];
  if (state) {
    where.push("state=?");
    params.push(state);
  }
  if (direction) {
    where.push("direction=?");
    params.push(direction);
  }
  const rows = db
    .prepare("SELECT * FROM resource_transfer" + (where.length ? " WHERE " + where.join(" AND ") : "") + " ORDER BY created_at DESC LIMIT ?")
    .all(...params, limit) as TransferRow[];
  return rows.map((row) => ({
    id: row.id,
    direction: row.direction,
    sha256: row.sha256,
    state: row.state,
    bytesDone: Number(row.bytes_done),
    bytesTotal: Number(row.bytes_total),
    reason: row.reason,
    error: row.error,
    attempts: Number(row.attempts),
  }));
}

export function cancelTransfer(api: CloudApi, id: unknown): { canceled: true } {
  const db = api.db;
  const row = db.prepare("SELECT * FROM resource_transfer WHERE id=?").get(String(id)) as TransferRow | undefined;
  if (!row) throw domainError("not_found", "传输任务不存在");
  finishTransfer(db, row.id, "canceled", {});
  if (row.upload_id) {
    try {
      cloud(api).fetch("/v1/files/uploads/" + encodeURIComponent(row.upload_id), { method: "DELETE" });
    } catch {
      /* 中止失败留给服务端 GC */
    }
  }
  return { canceled: true };
}

export function retryTransfer(api: CloudApi, id: unknown): { retried: true } {
  const db = api.db;
  const row = db.prepare("SELECT * FROM resource_transfer WHERE id=?").get(String(id)) as TransferRow | undefined;
  if (!row) throw domainError("not_found", "传输任务不存在");
  setTransfer(db, row.id, { state: "queued", error: null, next_at: null, bytes_done: 0 });
  db.prepare("DELETE FROM resource_transfer_part WHERE transfer_id=?").run(row.id);
  return { retried: true };
}

export { openObjectStream, readSync, closeSync, openSync };
