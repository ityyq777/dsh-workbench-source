// @ts-nocheck
/**
 * 打开方式：按文件后缀记住默认打开方式（preview / browser / system），
 * 并在系统打开时把库内对象硬链接到库根 open-cache/<资源 id>/<原文件名>，
 * 既保留扩展名让系统按类型关联应用，又不暴露内容寻址路径。
 */
import { spawn } from "node:child_process";
import { copyFileSync, existsSync, linkSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { basename, join } from "node:path";
import { now } from "../db.js";
import { blobState, objectAbs, rootPathOf } from "./store.js";
import { getRow } from "./tree.js";
import { domainError } from "./names.js";

export const OPEN_METHODS = [
  { id: "preview", label: "内置预览", hint: "在资源页内预览图片、音视频、PDF 与文本" },
  { id: "browser", label: "浏览器打开", hint: "在新标签页中查看或播放内容" },
  { id: "system", label: "系统默认应用", hint: "把文件交给本机系统关联的应用打开" },
];

const METHOD_IDS = new Set(OPEN_METHODS.map((m) => m.id));
const EXT_MAX = 32;

/** 后缀归一：小写、去掉前导点；空字符串表示「无扩展名」这一档。 */
export function normalizeExt(raw) {
  const ext = String(raw == null ? "" : raw).trim().toLowerCase().replace(/^\.+/, "");
  if (ext.length > EXT_MAX || /[\/\\\s]/.test(ext)) throw domainError("bad_ext", "文件后缀不合法");
  return ext;
}

function normalizeMethod(raw) {
  const method = String(raw || "").trim().toLowerCase();
  return METHOD_IDS.has(method) ? method : "";
}

export function defaultMethodOf(api, rawExt) {
  const ext = normalizeExt(rawExt);
  const row = api.db.prepare("SELECT method FROM resource_open_pref WHERE ext=?").get(ext);
  return row && METHOD_IDS.has(row.method) ? row.method : "";
}

export function listOpenPrefs(api) {
  const prefs = {};
  for (const row of api.db.prepare("SELECT ext, method FROM resource_open_pref ORDER BY ext").all()) {
    if (METHOD_IDS.has(row.method)) prefs[row.ext] = row.method;
  }
  return prefs;
}

export function openOptionsOf(api, args = {}) {
  return {
    platform: process.platform,
    methods: OPEN_METHODS.map((m) => ({ id: m.id, label: m.label, hint: m.hint })),
    prefs: listOpenPrefs(api),
    default: defaultMethodOf(api, args.ext),
  };
}

/** 设置或清除某后缀的默认打开方式；method 为空表示清除。 */
export function setOpenPref(api, args = {}) {
  const ext = normalizeExt(args.ext);
  const rawMethod = args.method == null ? "" : String(args.method).trim().toLowerCase();
  if (rawMethod && !METHOD_IDS.has(rawMethod)) throw domainError("bad_method", "不支持的打开方式：" + args.method);
  if (!rawMethod) {
    api.db.prepare("DELETE FROM resource_open_pref WHERE ext=?").run(ext);
    return { ext, method: "" };
  }
  const ts = now();
  api.db
    .prepare(
      "INSERT INTO resource_open_pref(ext, method, updated_at) VALUES(?,?,?) ON CONFLICT(ext) DO UPDATE SET method=excluded.method, updated_at=excluded.updated_at",
    )
    .run(ext, rawMethod, ts);
  return { ext, method: rawMethod };
}

/** 把对象链接成带原后缀的临时副本，供系统应用打开。 */
export function materializeOpenFile(api, row) {
  const root = rootPathOf(api);
  const src = objectAbs(root, row.sha256);
  if (!existsSync(src)) throw domainError("missing", "本机对象文件不存在，请先巡检或重新同步");
  const raw = String(row.name || "");
  const safeName = basename(raw) === raw && raw !== "." && raw !== ".." && raw ? raw : row.id + (row.ext ? "." + row.ext : "");
  const dir = join(root, "open-cache", String(row.id));
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  // 改名后旧文件名的链接会残留，顺手清掉同目录里的其它名字。
  try {
    for (const name of readdirSync(dir)) {
      if (name !== safeName) rmSync(join(dir, name), { recursive: true, force: true });
    }
  } catch {
    /* 清理旧链接失败不阻断本次打开 */
  }
  const target = join(dir, safeName);
  let fresh = false;
  try {
    const st = statSync(target);
    fresh = st.isFile() && Number(st.size) === Number(row.size || 0);
  } catch {
    fresh = false;
  }
  if (!fresh) {
    try {
      rmSync(target, { force: true });
    } catch {
      /* 目标已不存在或无权删除时交给下面的写入报错 */
    }
    try {
      linkSync(src, target);
    } catch {
      // 跨卷或文件系统不支持硬链接时退回复制，副本只用于交给系统应用。
      copyFileSync(src, target);
    }
  }
  return target;
}

function spawnLaunch(command, args) {
  return new Promise((resolve, reject) => {
    let child;
    try {
      child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
    } catch (e) {
      reject(domainError("open_failed", "无法调用系统应用：" + (e && e.message ? e.message : String(e))));
      return;
    }
    let settled = false;
    child.once("error", (err) => {
      if (settled) return;
      settled = true;
      reject(domainError("open_failed", "无法调用系统应用：" + err.message));
    });
    child.once("spawn", () => {
      if (settled) return;
      settled = true;
      child.unref();
      resolve();
    });
  });
}

function defaultLaunch(filePath) {
  if (process.platform === "darwin") return spawnLaunch("open", [filePath]);
  if (process.platform === "win32") return spawnLaunch("cmd", ["/c", "start", "", filePath]);
  return spawnLaunch("xdg-open", [filePath]);
}

/**
 * 打开一个资源：未指定 method 时按后缀默认方式；两者都没有时抛 need_method
 * 交给前端弹出「打开方式」。remember=true 时同时把本次方式记为后缀默认。
 */
export async function openResource(api, args = {}) {
  const row = getRow(api.db, args.id);
  if (row.kind !== "file") throw domainError("not_file", "目录请直接进入");
  if (!row.sha256) throw domainError("no_content", "这个资源还没有内容");
  if (blobState(api.db, row.sha256) !== "local") throw domainError("not_local", "内容还没同步到本机，请先同步到本机");
  let method = "";
  if (args.method != null && String(args.method) !== "") {
    method = normalizeMethod(args.method);
    if (!method) throw domainError("bad_method", "不支持的打开方式：" + args.method);
  } else {
    method = defaultMethodOf(api, row.ext);
  }
  if (!method) throw domainError("need_method", "还没有为该格式设置默认打开方式");
  if (args.remember) setOpenPref(api, { ext: row.ext, method });
  const base = { id: row.id, name: row.name, ext: row.ext || "", method };
  if (method === "preview") return base;
  if (method === "browser") return { ...base, url: "/workbench/api/resources/content?id=" + encodeURIComponent(row.id) };
  const target = materializeOpenFile(api, row);
  const launcher = typeof api.openLauncher === "function" ? api.openLauncher : defaultLaunch;
  await launcher(target);
  return { ...base, path: target };
}
