/**
 * 对象库根：配置读取、marker、物理布局与磁盘工具。
 *
 * 物理对象只由 sha256 拼出（`objects/aa/bb/<sha>`），用户名字不进磁盘路径；
 * staging / quarantine 都留在根内，保证 rename 不跨卷。
 */
import { createHash } from "node:crypto";
import {
  accessSync,
  chmod,
  closeSync,
  constants as fsConstants,
  copyFileSync,
  createReadStream,
  existsSync,
  readdirSync,
  fstatSync,
  fsyncSync,
  mkdirSync,
  openSync,
  readFileSync,
  renameSync,
  rmSync,
  statfsSync,
  statSync,
  writeFileSync,
  writeSync,
} from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { homedir } from "node:os";
import { now, tx } from "../db.js";
import { domainError } from "./names.js";
import type { Dirent } from "node:fs";
import type { DatabaseSync } from "node:sqlite";

type Db = Pick<DatabaseSync, "prepare" | "exec">;
type StoreConfig = {
  values?: () => unknown;
  set?: (patch: Record<string, unknown>) => unknown;
};
type Api = {
  db: Db;
  config?: StoreConfig;
  emit?: (event: string, payload: Record<string, unknown>) => unknown;
  log?: (...args: unknown[]) => unknown;
  cloud?: unknown;
};
type Marker = { layout: string; [key: string]: unknown };
type StoreRow = {
  id: string;
  root_path: string;
  state: string;
  layout: string;
  fs_id: string | null;
  last_scan_at: number | null;
  last_error: string | null;
  updated_at: number;
};
type StorePatch = Partial<StoreRow> & {
  lastScanAt?: number;
  quarantineCount?: number;
  lastGcAt?: number;
};
type StoreState = "uninit" | "offline" | "readonly" | "mismatch" | "ready";
type StoreProbe = { state: StoreState; rootPath: string; layout: string; auto?: boolean };
type RelocateResult = { ok: true; source: string; target: string; files: number; bytes: number };
type QuarantineEntry = { path: string; name: string; mtimeMs: number; size: number };
type LegacyChmod = (path: string, mode: number) => void;

// 原代码以两参数调用异步 chmod（缺回调），运行时会抛错并被调用处 catch 吞掉；本轮只摘除类型免检，保持原行为。
const chmodLegacy = chmod as unknown as LegacyChmod;

const MARKER = ".wb-resources.json";
export const LAYOUT = "sha256-v1";

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

export function configValues(api: Api): Record<string, unknown> {
  try {
    return (api.config!.values!() || {}) as Record<string, unknown>;
  } catch {
    return {};
  }
}

/**
 * 没配根路径时的默认位置：与 workbench.db 同一个 WB_HOME 下。
 * 和 SQLite 的库文件一样，用户不用先选目录；想换位置再走迁移。
 */
export function defaultRootPath(): string {
  const home = process.env.WB_HOME || join(homedir(), ".dsh", "workbench");
  return join(home, "resources");
}

export function rootPathOf(api: Api): string {
  const text = String(configValues(api)["store.rootPath"] || "").trim();
  return resolve(text || defaultRootPath());
}

export function validSha(sha: unknown): sha is string {
  return typeof sha === "string" && /^[0-9a-f]{64}$/.test(sha);
}

export function objectRel(sha: unknown): string {
  if (!validSha(sha)) throw domainError("invalid_sha", "sha256 不合法");
  return join("objects", sha.slice(0, 2), sha.slice(2, 4), sha);
}

export function objectAbs(root: string, sha: unknown): string {
  return join(root, objectRel(sha));
}

export function stagingDir(root: string): string {
  return join(root, "staging");
}

export function quarantineDir(root: string): string {
  return join(root, "quarantine");
}

export function markerPath(root: string): string {
  return join(root, MARKER);
}

/** 读 marker；不存在返回 null，坏文件按 null 处理（随后重建）。 */
export function readMarker(root: string): Marker | null {
  try {
    const raw: unknown = JSON.parse(readFileSync(markerPath(root), "utf8"));
    if (!raw || typeof raw !== "object") return null;
    const layout = (raw as { layout?: unknown }).layout;
    return typeof layout === "string" ? (raw as Marker) : null;
  } catch {
    return null;
  }
}

/** 建立根目录、四个子目录与 marker，权限按 0700 / 0600。 */
export function initRoot(root: string): Marker | null {
  mkdirSync(root, { recursive: true, mode: 0o700 });
  for (const sub of ["objects", "staging", "quarantine"]) mkdirSync(join(root, sub), { recursive: true, mode: 0o700 });
  const marker = readMarker(root);
  if (!marker) writeMarker(root);
  return readMarker(root);
}

export function writeMarker(root: string): void {
  writeFileSync(
    markerPath(root),
    JSON.stringify({ app: "dsh-workbench-resources", layout: LAYOUT, createdAt: new Date().toISOString() }, null, 2) + "\n",
    { mode: 0o600 },
  );
  try {
    chmodLegacy(markerPath(root), 0o600);
  } catch {
    /* 某些文件系统不支持改权限，不阻断 */
  }
}

export function storeRow(db: Db): StoreRow | null {
  return (db.prepare("SELECT * FROM resource_store_local WHERE id='default'").get() as StoreRow | undefined) || null;
}

export function saveStore(db: Db, patch: StorePatch): void {
  const ts = now();
  const current = storeRow(db);
  if (!current) {
    db.prepare(
      "INSERT INTO resource_store_local(id,root_path,state,layout,fs_id,last_scan_at,last_error,updated_at) VALUES('default',?,?,?,?,?,?,?)",
    ).run(patch.root_path || "", patch.state || "uninit", patch.layout || LAYOUT, patch.fs_id || null, patch.last_scan_at || null, patch.last_error || null, ts);
    return;
  }
  const next = { ...current, ...patch };
  db.prepare(
    "UPDATE resource_store_local SET root_path=?,state=?,layout=?,fs_id=?,last_scan_at=?,last_error=?,updated_at=? WHERE id='default'",
  ).run(next.root_path, next.state, next.layout, next.fs_id, next.last_scan_at, next.last_error, ts);
}

/** 当场判断根状态：配置为空=uninit，目录不在=offline，marker 布局不符=mismatch，否则 ready。 */
export function probeStore(api: Api): StoreProbe {
  const configured = String(configValues(api)["store.rootPath"] || "").trim();
  const abs = resolve(configured || defaultRootPath());
  const auto = !configured;
  if (!existsSync(abs)) {
    if (!auto) return { state: "offline", rootPath: abs, layout: LAYOUT };
    try {
      initRoot(abs);
    } catch {
      return { state: "offline", rootPath: abs, layout: LAYOUT, auto };
    }
  }
  try {
    accessSync(abs, fsConstants.W_OK);
  } catch {
    return { state: "readonly", rootPath: abs, layout: LAYOUT, auto };
  }
  const marker = readMarker(abs);
  if (marker && marker.layout !== LAYOUT) return { state: "mismatch", rootPath: abs, layout: marker.layout, auto };
  return { state: "ready", rootPath: abs, layout: (marker && marker.layout) || LAYOUT, auto };
}

function sha256File(path: string): string {
  const hash = createHash("sha256");
  hash.update(readFileSync(path));
  return hash.digest("hex");
}

function listObjects(root: string): string[] {
  const out: string[] = [];
  const base = join(root, "objects");
  const walk = (dir: string, rel: string): void => {
    let entries: Dirent[] = [];
    try {
      entries = readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const nextRel = rel ? rel + "/" + entry.name : entry.name;
      if (entry.isDirectory()) walk(join(dir, entry.name), nextRel);
      else if (entry.isFile() && !entry.name.startsWith(".")) out.push(nextRel);
    }
  };
  walk(base, "");
  return out;
}

/**
 * 把整个对象库迁到新根：复制并逐个校验 sha，写 marker 后切换配置。
 * 旧根原样保留，不删；用户确认后再自己处理。
 */
export function relocateStore(api: Api, targetPath: unknown): RelocateResult {
  const source = rootPathOf(api);
  const target = resolve(String(targetPath || "").trim());
  if (!target) throw domainError("invalid_target", "目标路径为空");
  if (target === source) throw domainError("same_path", "目标路径与当前根路径相同");
  const inside = (a: string, b: string): boolean => a === b || a.startsWith(b + sep);
  if (inside(target, source) || inside(source, target)) throw domainError("invalid_target", "目标目录不能是当前库的子孙目录，反之亦然");
  const oldMarker = readMarker(target);
  if (oldMarker && existsSync(join(target, "objects"))) throw domainError("target_not_empty", "目标目录已经是一个资源库，请换一个空目录");
  const files = listObjects(source);
  const needed = usedBytes(api.db);
  mkdirSync(target, { recursive: true, mode: 0o700 });
  const free = freeBytes(target);
  if (free !== null && free < needed + 256 * 1024 ** 2) throw domainError("insufficient_space", "目标卷剩余空间不足");
  let copied = 0;
  const total = files.length;
  announce("running", 0);
  for (const rel of files) {
    const from = join(source, rel);
    const to = join(target, rel);
    mkdirSync(dirname(to), { recursive: true, mode: 0o700 });
    const staging = to + ".migrating";
    copyFileSync(from, staging);
    const expect = rel.split("/").pop();
    if (sha256File(staging) !== expect) {
      rmSync(staging, { force: true });
      throw domainError("sha_mismatch", "复制校验失败：" + rel);
    }
    renameSync(staging, to);
    copied += 1;
    if (copied % 20 === 0 || copied === total) announce("running", copied);
  }
  initRoot(target);
  if (api.config!.set) api.config!.set({ "store.rootPath": target });
  else throw domainError("store_not_ready", "配置中心不可用，无法切换根路径");
  announce("done", copied);
  return { ok: true, source, target, files: copied, bytes: needed };

  function announce(state: string, done: number): void {
    try {
      api.emit!("resources.op", { op: "relocate", state, total, done });
    } catch {
      /* 事件失败不影响迁移 */
    }
  }
}

/**
 * 打开对象库：默认根不存在时自动建库（首次使用零交互），
 * 只有用户显式配置了不可用的路径才报错。
 */
export function openStore(api: Api): StoreProbe {
  let probe = probeStore(api);
  if (probe.state === "uninit") {
    try {
      initRoot(probe.rootPath);
    } catch (e) {
      throw domainError("store_unwritable", "无法创建对象库根目录：" + errorMessage(e));
    }
    probe = probeStore(api);
  }
  return probe;
}

/** 根必须 ready，否则写操作直接拒绝。 */
export function requireReadyStore(api: Api): StoreProbe {
  const probe = openStore(api);
  if (probe.state !== "ready") {
    const map: Record<Exclude<StoreState, "ready">, [string, string]> = {
      uninit: ["store_not_ready", "对象库根目录尚未就绪"],
      offline: ["store_offline", "根目录不可访问，可能被移动或拔盘"],
      readonly: ["store_readonly", "根目录不可写"],
      mismatch: ["store_mismatch", "根目录的布局版本与当前插件不一致"],
    };
    const [code, message] = map[probe.state] || ["store_not_ready", "资源库未就绪"];
    throw domainError(code, message);
  }
  // 根刚被用户选中时可能还没有 objects/staging/quarantine 与 marker；写操作前幂等补齐。
  initRoot(probe.rootPath);
  return probe;
}

/** 可用空间（字节）；拿不到时返回 null，调用方降级为不阻断。 */
export function freeBytes(path: string): number | null {
  try {
    const stat = statfsSync(path);
    return Number(stat.bavail) * Number(stat.bsize);
  } catch {
    return null;
  }
}

export function quotaBytes(api: Api): number {
  const gb = Number(configValues(api)["store.quotaGB"]);
  return (Number.isFinite(gb) && gb > 0 ? gb : 10) * 1024 ** 3;
}

export function usedBytes(db: Db): number {
  const row = db.prepare("SELECT COALESCE(SUM(size),0) n FROM resource_blob").get() as { n: number };
  return Number(row.n) || 0;
}

/** 导入前的空间/配额预检。 */
export function assertRoom(api: Api, db: Db, needBytes: number): void {
  const root = rootPathOf(api);
  const free = freeBytes(root);
  if (free !== null && free < needBytes * 1.05 + 256 * 1024 ** 2) {
    throw domainError("insufficient_space", "根所在卷剩余空间不足");
  }
  if (usedBytes(db) + needBytes > quotaBytes(api)) throw domainError("quota_exceeded", "超过资源库配额");
}

export function fsyncFile(path: string): void {
  const fd = openSync(path, "r");
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

export function fsyncDir(path: string): void {
  try {
    const fd = openSync(path, "r");
    try {
      fsyncSync(fd);
    } finally {
      closeSync(fd);
    }
  } catch {
    /* 目录 fsync 在部分平台不支持 */
  }
}

/** 原子落盘：先写临时文件、fsync，再 rename；跨目录 rename 由调用方保证同卷。 */
export function writeFileAtomic(target: string, data: string | Uint8Array, mode = 0o600): void {
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  const part = target + ".part";
  const fd = openSync(part, "w", mode);
  try {
    if (typeof data === "string") writeSync(fd, data);
    else writeSync(fd, data);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(part, target);
  fsyncDir(dirname(target));
}

/** 把 staging 文件提交成对象；目标已存在时删 staging 并返回 deduped。 */
export function commitStaged(root: string, stagingPath: string, sha: string): { path: string; deduped: boolean } {
  const target = objectAbs(root, sha);
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  if (existsSync(target)) {
    rmSync(stagingPath, { force: true });
    return { path: target, deduped: true };
  }
  renameSync(stagingPath, target);
  try {
    chmodLegacy(target, 0o600);
  } catch {
    /* 忽略不支持 chmod 的文件系统 */
  }
  fsyncDir(dirname(target));
  return { path: target, deduped: false };
}

/** 打开只读流（内容 hook 与导出共用，调用方负责 close）。 */
export function openObjectStream(path: string, start?: number, end?: number): ReturnType<typeof createReadStream> {
  return createReadStream(path, typeof start === "number" ? { start, end } : undefined);
}

export function objectSize(path: string): number | null {
  try {
    return statSync(path).size;
  } catch {
    return null;
  }
}

export function blobState(db: Db, sha: string | null | undefined): string {
  if (!sha) return "none";
  const row = db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(sha) as { state: string } | undefined;
  return row ? row.state : "none";
}

/** 写本机对象清单：有行=本机持有；state 只会有 local / corrupt。 */
export function markBlob(db: Db, sha: string, size: number, state = "local"): void {
  const ts = now();
  const exists = db.prepare("SELECT sha256 FROM resource_blob WHERE sha256=?").get(sha) as { sha256: string } | undefined;
  if (exists) {
    db.prepare("UPDATE resource_blob SET size=?,state=?,verified_at=?,updated_at=? WHERE sha256=?").run(size, state, ts, ts, sha);
  } else {
    db.prepare("INSERT INTO resource_blob(sha256,size,state,verified_at,last_access_at,created_at,updated_at) VALUES(?,?,?,?,?,?,?)").run(
      sha,
      size,
      state,
      ts,
      ts,
      ts,
      ts,
    );
  }
}

export function forgetBlob(db: Db, sha: string): void {
  db.prepare("DELETE FROM resource_blob WHERE sha256=?").run(sha);
}

/** 计算 sha 引用数（只算存活文件行）。 */
export function liveRefs(db: Db, sha: string | null): number {
  const row = db
    .prepare("SELECT COUNT(*) n FROM resource WHERE sha256=? AND kind='file' AND deleted_at IS NULL")
    .get(sha) as { n: number };
  return Number(row.n) || 0;
}

/** 在事务里做一次「写行 + 写 blob」，导入与恢复共用。 */
export function withTx<T>(db: Db, fn: () => T): T {
  const out: unknown = tx(db, fn);
  return out as T;
}

export { existsSync, fstatSync };

/** 清掉超过 maxAgeMs 的 staging 残留（导入中断、下载中断留下的 .part）。 */
export function gcStaging(root: string, maxAgeMs: number): number {
  const dir = stagingDir(root);
  let removed = 0;
  let entries: string[] = [];
  try {
    entries = readdirSyncImpl(dir);
  } catch {
    return 0;
  }
  const cutoff = Date.now() - Math.max(0, Number(maxAgeMs) || 0);
  for (const name of entries) {
    const full = join(dir, name);
    try {
      const stat = statSync(full);
      if (!stat.isFile() || stat.mtimeMs >= cutoff) continue;
      rmSync(full, { force: true });
      removed += 1;
    } catch {
      /* 并发删除 */
    }
  }
  return removed;
}

/** 隔离区清单：只用于展示与到期清理，不参与引用计算。 */
export function quarantineEntries(root: string): QuarantineEntry[] {
  const base = quarantineDir(root);
  const out: QuarantineEntry[] = [];
  let dirs: string[] = [];
  try {
    dirs = readdirSyncImpl(base);
  } catch {
    return out;
  }
  for (const sub of dirs) {
    const dir = join(base, sub);
    let names: string[] = [];
    try {
      names = readdirSyncImpl(dir);
    } catch {
      continue;
    }
    for (const name of names) {
      const full = join(dir, name);
      try {
        const stat = statSync(full);
        if (stat.isFile()) out.push({ path: full, name, mtimeMs: stat.mtimeMs, size: stat.size });
      } catch {
        /* 忽略 */
      }
    }
  }
  return out;
}

import { readdirSync as readdirSyncImpl } from "node:fs";
