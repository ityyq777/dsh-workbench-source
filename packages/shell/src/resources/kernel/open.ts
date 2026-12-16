/**
 * 打开方式：按文件后缀记住用户选择的系统应用。
 * 可选应用来自本机系统登记（macOS LaunchServices、Linux .desktop 关联、Windows 注册表），
 * 打开时把库内对象硬链接到库根 open-cache/<资源 id>/<原文件名>，再交给所选应用。
 */
import { execFile, spawn } from "node:child_process";
import {
  copyFileSync,
  existsSync,
  linkSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { homedir } from "node:os";
import { basename, join } from "node:path";
import { now } from "../db.js";
import { blobState, objectAbs, rootPathOf } from "./store.js";
import { getRow } from "./tree.js";
import { domainError } from "./names.js";
import type { DatabaseSync } from "node:sqlite";

const EXT_MAX = 32;
const APP_ID_MAX = 2048;
type Db = Pick<DatabaseSync, "prepare" | "exec">;
type ResourceRow = ReturnType<typeof getRow>;
type OpenApp = { id: string; name: string; path: string };
type OpenArgs = { ext?: unknown; id?: string; appId?: unknown; appName?: unknown; remember?: boolean };
type OpenApi = {
  db: Db;
  listOpenApps?: (input: { ext: string; probe: string }) => unknown | Promise<unknown>;
  openLauncher?: (filePath: string, app: OpenApp) => void | Promise<void>;
};

function errorText(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

/** 后缀归一：小写、去掉前导点；空字符串表示「无扩展名」这一档。 */
export function normalizeExt(raw: unknown): string {
  const ext = String(raw == null ? "" : raw).trim().toLowerCase().replace(/^\.+/, "");
  if (ext.length > EXT_MAX || /[\/\\\s]/.test(ext)) throw domainError("bad_ext", "文件后缀不合法");
  return ext;
}

function normalizeAppId(raw: unknown): string {
  const appId = String(raw == null ? "" : raw).trim();
  if (!appId) return "";
  if (appId.length > APP_ID_MAX || /[\0\r\n]/.test(appId)) throw domainError("bad_app", "应用标识不合法");
  return appId;
}

function normalizeAppName(raw: unknown): string {
  return String(raw == null ? "" : raw)
    .trim()
    .replace(/\.app$/i, "")
    .slice(0, 200);
}

function appNameOf(id: unknown, name: unknown): string {
  const clean = normalizeAppName(name);
  if (clean) return clean;
  const base = basename(String(id || "")).replace(/\.app$/i, "");
  return base || String(id || "");
}

function normalizeApps(raw: unknown): OpenApp[] {
  const out: OpenApp[] = [];
  const seen = new Set<string>();
  for (const rawItem of Array.isArray(raw) ? raw : []) {
    const item = (rawItem && typeof rawItem === "object" ? rawItem : {}) as { id?: unknown; appId?: unknown; name?: unknown; path?: unknown };
    const rawId = item.id != null ? item.id : item.appId;
    const id = String(rawId == null ? "" : rawId).trim();
    if (!id || id.length > APP_ID_MAX || /[\0\r\n]/.test(id) || seen.has(id)) continue;
    seen.add(id);
    out.push({
      id,
      name: appNameOf(id, item.name),
      path: typeof item.path === "string" ? item.path : "",
    });
  }
  return out;
}

export function defaultAppOf(api: OpenApi, rawExt: unknown): { id: string; name: string } | null {
  const ext = normalizeExt(rawExt);
  const row = api.db.prepare("SELECT app_id, app_name FROM resource_open_pref WHERE ext=?").get(ext) as { app_id: string; app_name: string } | undefined;
  if (!row || !row.app_id) return null;
  return { id: row.app_id, name: appNameOf(row.app_id, row.app_name) };
}

export function listOpenPrefs(api: OpenApi): Record<string, { id: string; name: string }> {
  const prefs: Record<string, { id: string; name: string }> = {};
  const rows = api.db.prepare("SELECT ext, app_id, app_name FROM resource_open_pref WHERE app_id<>'' ORDER BY ext").all() as Array<{ ext: string; app_id: string; app_name: string }>;
  for (const row of rows) prefs[row.ext] = { id: row.app_id, name: appNameOf(row.app_id, row.app_name) };
  return prefs;
}

/** 设置或清除某后缀的默认应用；appId 为空表示清除。 */
export function setOpenPref(api: OpenApi, args: OpenArgs = {}): { ext: string; appId: string; appName: string } {
  const ext = normalizeExt(args.ext);
  const appId = normalizeAppId(args.appId);
  if (!appId) {
    api.db.prepare("DELETE FROM resource_open_pref WHERE ext=?").run(ext);
    return { ext, appId: "", appName: "" };
  }
  const appName = appNameOf(appId, args.appName);
  const ts = now();
  api.db
    .prepare(
      "INSERT INTO resource_open_pref(ext, method, app_id, app_name, updated_at) VALUES(?,'',?,?,?) ON CONFLICT(ext) DO UPDATE SET method='', app_id=excluded.app_id, app_name=excluded.app_name, updated_at=excluded.updated_at",
    )
    .run(ext, appId, appName, ts);
  return { ext, appId, appName };
}

function execText(command: string, args: string[], timeout = 8000): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    execFile(command, args, { timeout, maxBuffer: 2 * 1024 * 1024, windowsHide: true }, (err, stdout, stderr) => {
      if (err) {
        const detail = String(stderr || "").trim() || (err && err.message) || "命令执行失败";
        reject(new Error(detail));
        return;
      }
      resolve(String(stdout || ""));
    });
  });
}

/** 生成一个带目标后缀的探测文件，供系统按文件类型枚举可用应用。 */
function probeFilePath(api: OpenApi, ext: string): string {
  const root = rootPathOf(api);
  const dir = join(root, "open-cache", "probe");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const file = join(dir, "probe" + (ext ? "." + ext : ""));
  if (!existsSync(file)) writeFileSync(file, "");
  return file;
}

const MAC_APPS_JXA = [
  'ObjC.import("AppKit");',
  "function run(argv) {",
  "  var url = $.NSURL.fileURLWithPath(argv[0]);",
  "  var apps = $.NSWorkspace.sharedWorkspace.URLsForApplicationsToOpenURL(url);",
  "  var out = [];",
  "  if (apps) {",
  "    var fm = $.NSFileManager.defaultManager;",
  "    for (var i = 0; i < apps.count; i++) {",
  "      var path = ObjC.unwrap(apps.objectAtIndex(i).path);",
  "      if (!path) continue;",
  "      var bundle = $.NSBundle.bundleWithPath(path);",
  "      var id = bundle ? ObjC.unwrap(bundle.bundleIdentifier) : null;",
  "      var name = ObjC.unwrap(fm.displayNameAtPath(path));",
  '      out.push({ path: path, id: id || path, name: name || "" });',
  "    }",
  "  }",
  "  return JSON.stringify(out);",
  "}",
].join("\n");

function usableMacAppPath(path: string): boolean {
  if (/\/Library\/Caches\//.test(path) || /\/\.cache\//.test(path) || /\/node_modules\//.test(path)) return false;
  if (/\/Application Support\/[^/]+\/updates\//.test(path)) return false;
  return existsSync(path);
}

async function appsOnMac(probe: string): Promise<OpenApp[]> {
  const out = await execText("osascript", ["-l", "JavaScript", "-e", MAC_APPS_JXA, probe], 12000);
  let parsed: unknown;
  try {
    parsed = JSON.parse(out.trim() || "[]");
  } catch {
    throw new Error("无法解析系统返回的应用列表");
  }
  const apps: OpenApp[] = [];
  const seenPath = new Set<string>();
  const seenId = new Set<string>();
  for (const rawItem of Array.isArray(parsed) ? parsed : []) {
    const item = (rawItem && typeof rawItem === "object" ? rawItem : {}) as { path?: unknown; id?: unknown; name?: unknown };
    const path = String(item.path || "");
    if (!path || seenPath.has(path) || !usableMacAppPath(path)) continue;
    seenPath.add(path);
    const id = String(item.id || path);
    if (seenId.has(id)) continue;
    seenId.add(id);
    apps.push({ id, name: appNameOf(id, item.name), path });
  }
  apps.sort((a, b) => a.name.localeCompare(b.name, "zh-Hans-CN"));
  return apps;
}

async function appsOnLinux(probe: string): Promise<OpenApp[]> {
  let mime = "";
  try {
    mime = (await execText("xdg-mime", ["query", "filetype", probe], 4000)).trim();
  } catch {
    mime = "";
  }
  if (!mime) {
    try {
      mime = (await execText("file", ["-b", "--mime-type", probe], 4000)).trim();
    } catch {
      mime = "";
    }
  }
  if (!mime) return [];
  const dirs = ["/usr/share/applications", "/usr/local/share/applications", join(homedir(), ".local/share/applications")];
  const apps: OpenApp[] = [];
  const seen = new Set<string>();
  for (const dir of dirs) {
    let names: string[] = [];
    try {
      names = readdirSync(dir).filter((n) => n.endsWith(".desktop"));
    } catch {
      continue;
    }
    for (const name of names) {
      const id = join(dir, name);
      if (seen.has(id)) continue;
      let text = "";
      try {
        text = readFileSync(id, "utf8");
      } catch {
        continue;
      }
      if (/^NoDisplay=true$/m.test(text) || /^Hidden=true$/m.test(text)) continue;
      if (!/^Type=Application$/m.test(text)) continue;
      const m = /^MimeType=(.*)$/m.exec(text);
      const types = m ? m[1].split(";").map((s) => s.trim()).filter(Boolean) : [];
      if (!types.includes(mime)) continue;
      const label = /^Name=(.*)$/m.exec(text);
      seen.add(id);
      apps.push({ id, name: appNameOf(name, label ? label[1] : name), path: id });
    }
  }
  apps.sort((a, b) => a.name.localeCompare(b.name));
  return apps;
}

async function appsOnWindows(ext: string): Promise<OpenApp[]> {
  if (!ext) return [];
  const safe = ext.replace(/'/g, "''");
  const script = [
    "$ErrorActionPreference='SilentlyContinue'",
    `$ext='.${safe}'`,
    "$root='Registry::HKEY_CLASSES_ROOT'",
    "$out=@()",
    "$seen=@{}",
    "function Add-App($exe) {",
    "  if (-not $exe) { return }",
    "  $exe=$exe.Trim().Trim('\"')",
    "  $p=$exe",
    "  if (-not (Test-Path -LiteralPath $p)) {",
    "    $c=Get-Command $exe -ErrorAction SilentlyContinue",
    "    if ($c) { $p=$c.Source }",
    "  }",
    "  if (-not $p) { return }",
    "  $name=[System.IO.Path]::GetFileNameWithoutExtension($p)",
    "  if (-not $seen.ContainsKey($p)) { $seen[$p]=$true; $out += [pscustomobject]@{ id=$p; name=$name; path=$p } }",
    "}",
    "$progids=@()",
    "foreach ($sub in @('OpenWithProgids','OpenWithList')) {",
    "  $key=Join-Path $root ($ext + '\\' + $sub)",
    "  if (Test-Path $key) {",
    "    $props=Get-ItemProperty $key",
    "    foreach ($n in $props.PSObject.Properties) {",
    "      if ($n.Name -like 'PS*' -or $n.Name -eq '(default)' -or $n.Name -eq 'MRUList') { continue }",
    "      if ($sub -eq 'OpenWithList') {",
    "        $c=Get-Command $n.Name -ErrorAction SilentlyContinue; if ($c) { Add-App $c.Source }",
    "      } else { $progids += $n.Name }",
    "    }",
    "  }",
    "}",
    "foreach ($id in $progids) {",
    "  $k=Join-Path $root ($id + '\\shell\\open\\command')",
    "  if (Test-Path $k) {",
    "    $cmd=(Get-ItemProperty $k).'(default)'",
    "    if ($cmd -match '^\"([^\"]+)\"') { Add-App $Matches[1] } elseif ($cmd -match '^(\\S+)') { Add-App $Matches[1] }",
    "  }",
    "}",
    "if ($out.Count -eq 0) { '[]' } else { $out | ConvertTo-Json -Compress }",
  ].join("\n");
  const out = await execText("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], 15000);
  let parsed: unknown;
  try {
    parsed = JSON.parse(out.trim() || "[]");
  } catch {
    return [];
  }
  return normalizeApps(Array.isArray(parsed) ? parsed : [parsed]);
}

/** 枚举系统里能打开该后缀的应用；测试可通过 api.listOpenApps 注入。 */
export async function listOpenApps(api: OpenApi, args: OpenArgs = {}): Promise<OpenApp[]> {
  const ext = normalizeExt(args.ext != null ? args.ext : "");
  if (typeof api.listOpenApps === "function") {
    const raw = await api.listOpenApps({ ext, probe: probeFilePath(api, ext) });
    return normalizeApps(raw);
  }
  let apps: unknown;
  try {
    if (process.platform === "darwin") apps = await appsOnMac(probeFilePath(api, ext));
    else if (process.platform === "win32") apps = await appsOnWindows(ext);
    else apps = await appsOnLinux(probeFilePath(api, ext));
  } catch (e) {
    throw domainError("no_apps", "读取系统打开方式失败：" + errorText(e));
  }
  return normalizeApps(apps);
}

export async function openOptionsOf(api: OpenApi, args: OpenArgs = {}) {
  const row = args.id ? getRow(api.db, args.id) : null;
  const ext = normalizeExt(row ? row.ext : args.ext != null ? args.ext : "");
  let apps: OpenApp[] = [];
  let error = "";
  if (row || args.ext != null) {
    try {
      apps = await listOpenApps(api, { ext });
    } catch (e) {
      error = errorText(e) || "读取系统打开方式失败";
    }
  }
  return {
    platform: process.platform,
    apps,
    prefs: listOpenPrefs(api),
    default: ext ? defaultAppOf(api, ext) : null,
    error,
  };
}

/** 把对象链接成带原后缀的临时副本，供系统应用打开。 */
export function materializeOpenFile(api: OpenApi, row: ResourceRow): string {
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

function spawnLaunch(command: string, args: string[]): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    try {
      const child = spawn(command, args, { detached: true, stdio: "ignore", windowsHide: true });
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
    } catch (e) {
      reject(domainError("open_failed", "无法调用系统应用：" + errorText(e)));
    }
  });
}

async function launchApp(api: OpenApi, filePath: string, app: OpenApp): Promise<void> {
  if (typeof api.openLauncher === "function") {
    await api.openLauncher(filePath, app);
    return undefined;
  }
  if (process.platform === "darwin") {
    const target = app.path && existsSync(app.path) ? app.path : /[\/]/.test(app.id) && existsSync(app.id) ? app.id : "";
    if (target) return spawnLaunch("open", ["-a", target, filePath]);
    if (app.id && !/[\/]/.test(app.id)) return spawnLaunch("open", ["-b", app.id, filePath]);
    return spawnLaunch("open", [filePath]);
  }
  if (process.platform === "win32") {
    const exe = app.path && existsSync(app.path) ? app.path : existsSync(app.id) ? app.id : "";
    if (exe) return spawnLaunch(exe, [filePath]);
    return spawnLaunch("cmd", ["/c", "start", "", filePath]);
  }
  if (app.path && app.path.endsWith(".desktop")) return spawnLaunch("gio", ["launch", app.path, filePath]);
  if (app.path && existsSync(app.path)) return spawnLaunch(app.path, [filePath]);
  return spawnLaunch("gio", ["launch", app.id, filePath]);
}

/**
 * 打开一个资源：未指定 appId 时按后缀默认应用；都没有时抛 need_app
 * 交给前端弹出「打开方式」。remember=true 时同时把本次应用记为后缀默认。
 */
export async function openResource(api: OpenApi, args: OpenArgs = {}) {
  const row = getRow(api.db, args.id);
  if (row.kind !== "file") throw domainError("not_file", "目录请直接进入");
  if (!row.sha256) throw domainError("no_content", "这个资源还没有内容");
  if (blobState(api.db, row.sha256) !== "local") throw domainError("not_local", "内容还没同步到本机，请先同步到本机");
  let appId = normalizeAppId(args.appId);
  const pref = defaultAppOf(api, row.ext);
  if (!appId && pref) appId = pref.id;
  if (!appId) throw domainError("need_app", "还没有为该格式选择系统应用");
  let apps: OpenApp[] = [];
  try {
    apps = await listOpenApps(api, { ext: row.ext });
  } catch (e) {
    if (!pref || pref.id !== appId) throw domainError("no_apps", errorText(e) || "读取系统打开方式失败");
  }
  let app: OpenApp | null = apps.find((it) => it.id === appId) || null;
  if (!app && pref && pref.id === appId) {
    app = { id: pref.id, name: pref.name, path: /[\/]/.test(pref.id) ? pref.id : "" };
  }
  if (!app) throw domainError("bad_app", "所选应用不可用或不能打开该类型的文件");
  if (args.remember) setOpenPref(api, { ext: row.ext, appId: app.id, appName: app.name });
  const target = materializeOpenFile(api, row);
  await launchApp(api, target, app);
  return { id: row.id, name: row.name, ext: row.ext || "", appId: app.id, appName: app.name, path: target };
}
