// @ts-nocheck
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

const MARKER = ".wb-resources.json";
export const LAYOUT = "sha256-v1";

export function configValues(api) {
  try {
    return api.config.values() || {};
  } catch {
    return {};
  }
}

/**
 * 没配根路径时的默认位置：与 workbench.db 同一个 WB_HOME 下。
 * 和 SQLite 的库文件一样，用户不用先选目录；想换位置再走迁移。
 */
export function defaultRootPath() {
  const home = process.env.WB_HOME || join(homedir(), ".dsh", "workbench");
  return join(home, "resources");
}

export function rootPathOf(api) {
  const text = String(configValues(api)["store.rootPath"] || "").trim();
  return resolve(text || defaultRootPath());
}

export function validSha(sha) {
  return typeof sha === "string" && /^[0-9a-f]{64}$/.test(sha);
}

export function objectRel(sha) {
  if (!validSha(sha)) throw domainError("invalid_sha", "sha256 不合法");
  return join("objects", sha.slice(0, 2), sha.slice(2, 4), sha);
}

export function objectAbs(root, sha) {
  return join(root, objectRel(sha));
}

export function stagingDir(root) {
  return join(root, "staging");
}

export function quarantineDir(root) {
  return join(root, "quarantine");
}

export function markerPath(root) {
  return join(root, MARKER);
}

/** 读 marker；不存在返回 null，坏文件按 null 处理（随后重建）。 */
export function readMarker(root) {
  try {
    const raw = JSON.parse(readFileSync(markerPath(root), "utf8"));
    return raw && typeof raw.layout === "string" ? raw : null;
  } catch {
    return null;
  }
}

/** 建立根目录、四个子目录与 marker，权限按 0700 / 0600。 */
export function initRoot(root) {
  mkdirSync(root, { recursive: true, mode: 0o700 });
  for (const sub of ["objects", "staging", "quarantine"]) mkdirSync(join(root, sub), { recursive: true, mode: 0o700 });
  const marker = readMarker(root);
  if (!marker) writeMarker(root);
  return readMarker(root);
}

export function writeMarker(root) {
  writeFileSync(
    markerPath(root),
    JSON.stringify({ app: "dsh-workbench-resources", layout: LAYOUT, createdAt: new Date().toISOString() }, null, 2) + "\n",
    { mode: 0o600 },
  );
  try {
    chmod(markerPath(root), 0o600);
  } catch {
    /* 某些文件系统不支持改权限，不阻断 */
  }
}

export function storeRow(db) {
  return db.prepare("SELECT * FROM resource_store_local WHERE id='default'").get() || null;
}

export function saveStore(db, patch) {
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
export function probeStore(api) {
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

function sha256File(path) {
  const hash = createHash("sha256");
  hash.update(readFileSync(path));
  return hash.digest("hex");
}

function listObjects(root) {
  const out = [];
  const base = join(root, "objects");
  const walk = (dir, rel) => {
    let entries = [];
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
export function relocateStore(api, targetPath) {
  const source = rootPathOf(api);
  const target = resolve(String(targetPath || "").trim());
  if (!target) throw domainError("invalid_target", "目标路径为空");
  if (target === source) throw domainError("same_path", "目标路径与当前根路径相同");
  const inside = (a, b) => a === b || a.startsWith(b + sep);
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
  if (api.config.set) api.config.set({ "store.rootPath": target });
  else throw domainError("store_not_ready", "配置中心不可用，无法切换根路径");
  announce("done", copied);
  return { ok: true, source, target, files: copied, bytes: needed };

  function announce(state, done) {
    try {
      api.emit("resources.op", { op: "relocate", state, total, done });
    } catch {
      /* 事件失败不影响迁移 */
    }
  }
}

/**
 * 打开对象库：默认根不存在时自动建库（首次使用零交互），
 * 只有用户显式配置了不可用的路径才报错。
 */
export function openStore(api) {
  let probe = probeStore(api);
  if (probe.state === "uninit") {
    try {
      initRoot(probe.rootPath);
    } catch (e) {
      throw domainError("store_unwritable", "无法创建对象库根目录：" + ((e && e.message) || e));
    }
    probe = probeStore(api);
  }
  return probe;
}

/** 根必须 ready，否则写操作直接拒绝。 */
export function requireReadyStore(api) {
  const probe = openStore(api);
  if (probe.state !== "ready") {
    const map = {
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
export function freeBytes(path) {
  try {
    const stat = statfsSync(path);
    return Number(stat.bavail) * Number(stat.bsize);
  } catch {
    return null;
  }
}

export function quotaBytes(api) {
  const gb = Number(configValues(api)["store.quotaGB"]);
  return (Number.isFinite(gb) && gb > 0 ? gb : 10) * 1024 ** 3;
}

export function usedBytes(db) {
  return Number(db.prepare("SELECT COALESCE(SUM(size),0) n FROM resource_blob").get().n) || 0;
}

/** 导入前的空间/配额预检。 */
export function assertRoom(api, db, needBytes) {
  const root = rootPathOf(api);
  const free = freeBytes(root);
  if (free !== null && free < needBytes * 1.05 + 256 * 1024 ** 2) {
    throw domainError("insufficient_space", "根所在卷剩余空间不足");
  }
  if (usedBytes(db) + needBytes > quotaBytes(api)) throw domainError("quota_exceeded", "超过资源库配额");
}

export function fsyncFile(path) {
  const fd = openSync(path, "r");
  try {
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
}

export function fsyncDir(path) {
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
export function writeFileAtomic(target, data, mode = 0o600) {
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  const part = target + ".part";
  const fd = openSync(part, "w", mode);
  try {
    writeSync(fd, data);
    fsyncSync(fd);
  } finally {
    closeSync(fd);
  }
  renameSync(part, target);
  fsyncDir(dirname(target));
}

/** 把 staging 文件提交成对象；目标已存在时删 staging 并返回 deduped。 */
export function commitStaged(root, stagingPath, sha) {
  const target = objectAbs(root, sha);
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  if (existsSync(target)) {
    rmSync(stagingPath, { force: true });
    return { path: target, deduped: true };
  }
  renameSync(stagingPath, target);
  try {
    chmod(target, 0o600);
  } catch {
    /* 忽略不支持 chmod 的文件系统 */
  }
  fsyncDir(dirname(target));
  return { path: target, deduped: false };
}

/** 打开只读流（内容 hook 与导出共用，调用方负责 close）。 */
export function openObjectStream(path, start, end) {
  return createReadStream(path, typeof start === "number" ? { start, end } : undefined);
}

export function objectSize(path) {
  try {
    return statSync(path).size;
  } catch {
    return null;
  }
}

export function blobState(db, sha) {
  if (!sha) return "none";
  const row = db.prepare("SELECT state FROM resource_blob WHERE sha256=?").get(sha);
  return row ? row.state : "none";
}

/** 写本机对象清单：有行=本机持有；state 只会有 local / corrupt。 */
export function markBlob(db, sha, size, state = "local") {
  const ts = now();
  const exists = db.prepare("SELECT sha256 FROM resource_blob WHERE sha256=?").get(sha);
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

export function forgetBlob(db, sha) {
  db.prepare("DELETE FROM resource_blob WHERE sha256=?").run(sha);
}

/** 计算 sha 引用数（只算存活文件行）。 */
export function liveRefs(db, sha) {
  return Number(db.prepare("SELECT COUNT(*) n FROM resource WHERE sha256=? AND kind='file' AND deleted_at IS NULL").get(sha).n) || 0;
}

/** 在事务里做一次「写行 + 写 blob」，导入与恢复共用。 */
export function withTx(db, fn) {
  return tx(db, fn);
}

export { existsSync, fstatSync };

/** 清掉超过 maxAgeMs 的 staging 残留（导入中断、下载中断留下的 .part）。 */
export function gcStaging(root, maxAgeMs) {
  const dir = stagingDir(root);
  let removed = 0;
  let entries = [];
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
export function quarantineEntries(root) {
  const base = quarantineDir(root);
  const out = [];
  let dirs = [];
  try {
    dirs = readdirSyncImpl(base);
  } catch {
    return out;
  }
  for (const sub of dirs) {
    const dir = join(base, sub);
    let names = [];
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
