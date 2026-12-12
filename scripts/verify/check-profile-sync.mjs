#!/usr/bin/env node
/**
 * 核对「profile 已安装版本 == 源码版本」。
 *
 * 背景：插件是拷贝安装进 profile 的，源码改了、构建跑了，profile 里可能仍是旧拷贝；
 * 只重启只会重载旧代码。人工五步容易漏，这里把其中「回读 package.json + 入口冒烟」脚本化。
 *
 * 用法：
 *   node scripts/verify/check-profile-sync.mjs                       # 读 DSH_PROFILE / DSH_PROFILE_DIR
 *   node scripts/verify/check-profile-sync.mjs --profile desktop     # 指定 profile
 *   node scripts/verify/check-profile-sync.mjs --profile-dir ~/.dsh/profiles/desktop
 *   node scripts/verify/check-profile-sync.mjs --skip-import --json
 *
 * 退出码：0 全部一致；1 版本不一致或入口 import 失败；2 参数/环境错误。
 *
 * 不自动安装、不自动构建、不自动重启：脚本只核对，修复仍走 AGENTS.md 的交付流程。
 */
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

/** 源码侧包清单；host 在源码里叫 dsh-workbench，发布名是 dsh-workbench-host。 */
const PACKAGES = [
  { key: "host", label: "宿主", dir: "packages/shell-dist", names: ["dsh-workbench-host", "dsh-workbench"], addon: false },
  { key: "tasks", label: "任务", dir: "packages/addons/tasks", names: ["dsh-workbench-tasks"], addon: true },
  { key: "tags", label: "标签", dir: "packages/addons/tags", names: ["dsh-workbench-tags"], addon: true },
  { key: "sites", label: "站点", dir: "packages/addons/sites", names: ["dsh-workbench-sites"], addon: true },
  { key: "storage", label: "储物", dir: "packages/addons/storage", names: ["dsh-workbench-storage"], addon: true },
  { key: "message", label: "消息", dir: "packages/addons/message", names: ["dsh-workbench-message"], addon: true },
  { key: "vault", label: "保险箱", dir: "packages/addons/vault", names: ["dsh-workbench-vault"], addon: true },
  { key: "connector", label: "连接器", dir: "packages/addons/connector", names: ["dsh-workbench-connector"], addon: true },
  { key: "contacts", label: "联系人", dir: "packages/addons/contacts", names: ["dsh-workbench-contacts"], addon: true },
  { key: "calendar", label: "日历", dir: "packages/addons/calendar", names: ["dsh-workbench-calendar"], addon: true },
  { key: "mail", label: "邮件", dir: "packages/addons/mail", names: ["dsh-workbench-mail"], addon: true },
  { key: "salary", label: "工资", dir: "packages/addons/salary", names: ["dsh-workbench-salary"], addon: true },
  { key: "danmaku", label: "弹幕", dir: "packages/addons/danmaku", names: ["dsh-workbench-danmaku"], addon: true },
  { key: "devtools", label: "开发者工具", dir: "packages/addons/devtools", names: ["dsh-workbench-devtools"], addon: true },
];

const EXIT_OK = 0;
const EXIT_DIFF = 1;
const EXIT_ENV = 2;

function parseArgs(argv) {
  const opts = { profile: "", profileDir: "", source: ROOT, skipImport: false, json: false, help: false };
  const take = (i, flag) => {
    const value = argv[i + 1];
    if (!value || value.startsWith("--")) throw new UsageError(`参数 ${flag} 需要一个值`);
    return value;
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--profile") opts.profile = take(i++, "--profile");
    else if (arg === "--profile-dir") opts.profileDir = take(i++, "--profile-dir");
    else if (arg === "--source") opts.source = take(i++, "--source");
    else if (arg === "--skip-import") opts.skipImport = true;
    else if (arg === "--json") opts.json = true;
    else if (arg === "--help" || arg === "-h") opts.help = true;
    else throw new UsageError(`未知参数 ${arg}`);
  }
  return opts;
}

class UsageError extends Error {}

function expandHome(input) {
  if (input === "~") return homedir();
  if (input.startsWith("~/")) return join(homedir(), input.slice(2));
  return input;
}

function resolveTargets(opts) {
  const profile = opts.profile || process.env.DSH_PROFILE || "desktop";
  const fromEnv = process.env.DSH_PROFILE_DIR || "";
  const profileDir = resolve(expandHome(opts.profileDir || fromEnv || join(homedir(), ".dsh", "profiles", profile)));
  const source = resolve(expandHome(opts.source || ROOT));
  return { profile, profileDir, source };
}

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

function readManifest(dir) {
  const file = join(dir, "package.json");
  if (!existsSync(file)) return null;
  try {
    return readJson(file);
  } catch (error) {
    throw new UsageError(`无法解析 ${file}: ${error.message}`);
  }
}

function displayWidth(text) {
  let width = 0;
  for (const char of String(text)) {
    width += /[\u1100-\u115f\u2e80-\ua4cf\ua960-\ua97f\uac00-\ud7a3\uf900-\ufaff\ufe10-\ufe19\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(char) ? 2 : 1;
  }
  return width;
}

function pad(text, width) {
  const value = String(text ?? "");
  return value + " ".repeat(Math.max(0, width - displayWidth(value)));
}

/** 从 profile 根 package.json 的 dependencies 里取安装源描述。 */
function readInstallSpec(profileDir, name) {
  const manifest = readManifest(profileDir);
  const deps = manifest?.dependencies || {};
  const value = deps[name];
  if (typeof value !== "string") return "";
  return value;
}

/** `file:`/`link:` 指向的目录是否还存在（只提示，不因缺失判失败）。 */
function installSourceExists(spec) {
  const match = /^(?:file|link):(.+)$/.exec(spec || "");
  if (!match) return null;
  return existsSync(resolve(expandHome(match[1])));
}

function collectSource(sourceRoot) {
  const errors = [];
  const packages = [];
  for (const pkg of PACKAGES) {
    const dir = join(sourceRoot, pkg.dir);
    const manifest = readManifest(dir);
    if (!manifest) {
      errors.push({ code: "SOURCE_MISSING", message: `源码缺包：${dir}/package.json 不存在（先 pnpm build && pnpm dist:shell？）` });
      continue;
    }
    const version = String(manifest.version || "").trim();
    if (!version) {
      errors.push({ code: "SOURCE_VERSION_MISSING", message: `源码包 ${pkg.name || pkg.dir} 没有 version 字段` });
      continue;
    }
    if (pkg.addon) {
      const addonVersion = String(manifest.wb?.addon?.version || "").trim();
      if (addonVersion !== version) {
        errors.push({
          code: "SOURCE_MANIFEST_INCONSISTENT",
          message: `源码包 ${manifest.name} 的 version=${version} 与 wb.addon.version=${addonVersion || "(空)"} 不一致`,
        });
        continue;
      }
    }
    packages.push({ ...pkg, sourceName: manifest.name, sourceVersion: version });
  }
  return { packages, errors };
}

/**
 * 核对宿主 bundle 是否重复。
 *
 * 背景（2026-12-06 事故）：发布树里的 host 包名是 `dsh-workbench-host`，而 `packages/shell-dist`
 * 的包名是 `dsh-workbench`；两者都用 `dsh.bundle.patch` 往 patch 里 insert 同一行
 * `id: workbench`。DSH 的 loader 把重复 id 折叠成「后者胜」，一旦 `dsh-workbench` 排在
 * bundles 末尾就会顶掉 `dsh-workbench-host`：它的前端模块 id 与各子插件
 * `dsh.client.inject: ["dsh-workbench-host"]` 对不上，全部插件报「`window.__WB_HOST__`
 * 不存在」，工作台前端整块不渲染，而服务端一切正常。这里把它变成退出码 1 的硬错误。
 */
function auditHostBundles(profileDir) {
  const errors = [];
  const manifestPath = join(profileDir, "package.json");
  if (!existsSync(manifestPath)) return errors;
  let manifest;
  try {
    manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  } catch (error) {
    return [
      {
        code: "PROFILE_MANIFEST_UNREADABLE",
        message: `profile 的 package.json 无法解析：${error.message}`,
      },
    ];
  }
  const bundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : [];
  if (bundles.includes("dsh-workbench")) {
    const index = bundles.lastIndexOf("dsh-workbench");
    errors.push({
      code: "DUPLICATE_HOST_BUNDLE",
      message:
        `profile 的 dsh.profile.bundles 含重复宿主：dsh-workbench（第 ${index + 1}/${bundles.length} 项）` +
        " 与 dsh-workbench-host 争同一个 `id: workbench` 行，后者胜会把宿主前端顶掉。" +
        " 删掉 bundles 里的 dsh-workbench 再重启；安装宿主请用发布树的 packages/host。",
    });
  }
  return errors;
}

/** `file:`/`link:` 依赖的目标目录；不是本地依赖返回空串。 */
function dependencyDir(profileDir, spec) {
  const match = /^(?:file|link):(.+)$/.exec(spec || "");
  if (!match) return "";
  return resolve(profileDir, expandHome(match[1]));
}

/** 目录里 package.json 的 name；读不到返回空串（坏文件另外由主流程报错）。 */
function manifestName(dir) {
  try {
    return String(readManifest(dir)?.name || "");
  } catch {
    return "";
  }
}

/**
 * 核对「依赖名 == 目标包名」与「目录名 == manifest name」。
 *
 * 背景（2026-12-12 事故）：子插件的宿主依赖被写成
 * `"dsh-workbench-host": "file:…/packages/shell-dist"`，而那个目录的包名是
 * `dsh-workbench`。pnpm hoisted 于是在每个子插件下装出一层
 * `node_modules/dsh-workbench-host`，目录名是宿主、manifest 名却是旧的单体包。
 * DSH 的 client-modules 按 loader 行名解析模块、再校验最近 package.json 的 name，
 * 名字对不上就直接跳过：profile 里只有一个宿主 bundle、服务端全正常，
 * 前端却整块不渲染，一条报错都没有。这里把两种形态都变成硬错误。
 */
function auditHostAliases(profileDir) {
  const errors = [];
  const manifest = readManifest(profileDir);
  for (const [key, spec] of Object.entries(manifest?.dependencies || {})) {
    const dir = dependencyDir(profileDir, spec);
    if (!dir || !existsSync(join(dir, "package.json"))) continue;
    const target = manifestName(dir);
    if (target && target !== key) {
      errors.push({
        code: "HOST_DEPENDENCY_ALIAS",
        message:
          `profile 依赖 ${key} 指向的目录包名是 ${target}（${dir}）：依赖名必须等于目标 package.json 的 name，` +
          "否则安装树里会出现「目录名对、包名不对」的别名目录，DSH 的 client-modules 会静默丢弃该模块。",
      });
    }
  }

  // 目录名与 manifest name 不一致的宿主别名目录（顶层与各子插件的嵌套 node_modules 都算）。
  const modulesDir = join(profileDir, "node_modules");
  const scopes = [];
  for (const entry of readdirSync(modulesDir, { withFileTypes: true })) {
    if (entry.name.startsWith("@")) {
      for (const inner of readdirSync(join(modulesDir, entry.name), { withFileTypes: true })) {
        scopes.push(join(modulesDir, entry.name, inner.name));
      }
    } else if (entry.isDirectory()) {
      scopes.push(join(modulesDir, entry.name));
    }
  }
  const shadowed = [];
  for (const scope of scopes) {
    const nestedDir = join(scope, "node_modules");
    if (!existsSync(nestedDir)) continue;
    for (const nested of readdirSync(nestedDir, { withFileTypes: true })) {
      if (!nested.isDirectory() || !nested.name.startsWith("dsh-workbench")) continue;
      const dir = join(nestedDir, nested.name);
      const name = manifestName(dir);
      if (name && name !== nested.name) shadowed.push(`${dir} → name=${name}`);
    }
  }
  for (const scope of scopes) {
    const name = manifestName(scope);
    if (!name || !name.startsWith("dsh-workbench")) continue;
    // 期望名取相对 node_modules 的路径（带 scope 的包是 @scope/name，不是末段目录名）。
    if (name !== scope.slice(modulesDir.length + 1)) shadowed.push(`${scope} → name=${name}`);
  }
  if (shadowed.length > 0) {
    const sample = shadowed.slice(0, 3).join("；");
    errors.push({
      code: "HOST_ALIAS_SHADOW",
      message:
        `发现 ${shadowed.length} 个「目录名与 manifest name 不一致」的宿主别名目录：${sample}` +
        (shadowed.length > 3 ? " …" : "") +
        "。DSH 的 client-modules 按名字解析，命中的 manifest name 对不上就静默丢弃宿主客户端" +
        "（工作台整块不渲染）。根因是某个包的宿主依赖 key 与目标包名不一致；" +
        "修好依赖后删掉 profile 的 node_modules 重装，不要手改目录名。",
    });
  }
  return errors;
}

/**
 * 核对选中 bundle 的安装方式：本地 bundle 必须是 `file:` 实体拷贝，不能是 `link:`。
 *
 * 背景（2026-12-12 第二次事故）：把 15 个工作台包用 `link:` 装进 profile 后，
 * 侧栏的「工作台」再次消失。日志里只有两行
 * `workbench (dsh-workbench-host): failed to import: ModuleNotFoundError: Cannot find package 'dsh-workbench-host'`
 * （`workbench-vault` 同样），其余子插件全部 `pending (waiting for service: workbench)`。
 * 原因：Node 解析裸包名时从模块的真实路径往上找 node_modules，而 `link:` 装的是符号链接，
 * 真实路径在仓库里（`/Users/yyq/.dsh/workbench/local-packages/...`），那里没有 profile 的
 * node_modules；于是「子插件 patch 里插入的跨包共享行」（`- { id: workbench, name: 'dsh-workbench-host' }`、
 * `workbench-vault`）按声明方目录解析不到宿主包，整条宿主后端不加载；自插自行（`workbench-tasks`
 * 这类）因为 Node 的包自引用仍然能解析，所以只有宿主与 vault 掉线，更难发现。
 * `file:` 安装会把包实体拷进 profile 的 node_modules，解析链因此回到 profile。
 */
function auditLinkInstalls(profileDir) {
  const errors = [];
  const manifest = readManifest(profileDir);
  const bundles = Array.isArray(manifest?.dsh?.profile?.bundles) ? manifest.dsh.profile.bundles : [];
  const deps = manifest?.dependencies || {};
  // 只有「依赖了别的 bundle」的被链接包才会插跨包共享行，也才会在真实路径上解析失败；
  // 纯个人插件的 link: 安装是正常用法，不拦。
  const linked = [];
  for (const bundle of bundles) {
    const spec = deps[bundle];
    if (typeof spec !== "string" || !spec.startsWith("link:")) continue;
    const dir = dependencyDir(profileDir, spec);
    let targetDeps = {};
    try {
      targetDeps = readManifest(dir)?.dependencies || {};
    } catch {
      targetDeps = {};
    }
    const crossed = Object.keys(targetDeps).filter((name) => name !== bundle && bundles.includes(name));
    if (crossed.length > 0) linked.push(`${bundle} → ${spec.slice(5)}（依赖 bundle：${crossed.join("、")}）`);
  }
  if (linked.length > 0) {
    const sample = linked.slice(0, 3).join("；");
    errors.push({
      code: "BUNDLE_LINK_INSTALL",
      message:
        `发现 ${linked.length} 个 bundle 用 link: 安装且依赖别的 bundle：${sample}` +
        (linked.length > 3 ? " …" : "") +
        "。link: 是符号链接，Node 会从仓库里的真实路径解析裸包名，profile 的 node_modules 不在解析链上；" +
        "子插件 patch 里插入的跨包共享行（宿主行 workbench、workbench-vault）因此解析不到包，" +
        "日志报 failed to import: ModuleNotFoundError，宿主后端整块不加载、工作台前端不渲染。" +
        "请改用 file: 实体拷贝安装（把安装树复制一份、跨包依赖改写成 file: 相对路径），装完再核对。",
    });
  }
  return errors;
}

async function main() {
  let opts;
  try {
    opts = parseArgs(process.argv.slice(2));
  } catch (error) {
    console.error(`✗ ${error.message}`);
    console.error("用法：node scripts/verify/check-profile-sync.mjs [--profile <name>] [--profile-dir <path>] [--source <dir>] [--skip-import] [--json]");
    process.exitCode = EXIT_ENV;
    return;
  }
  if (opts.help) {
    console.log("用法：node scripts/verify/check-profile-sync.mjs [--profile <name>] [--profile-dir <path>] [--source <dir>] [--skip-import] [--json]");
    return;
  }

  const { profile, profileDir, source } = resolveTargets(opts);
  const errors = [];
  const warnings = [];
  const rows = [];

  const sourceResult = collectSource(source);
  errors.push(...sourceResult.errors);

  if (!existsSync(profileDir)) {
    errors.push({ code: "PROFILE_DIR_MISSING", message: `profile 目录不存在：${profileDir}` });
    return finish({ opts, profile, profileDir, source, rows, errors, warnings });
  }
  const modulesDir = join(profileDir, "node_modules");
  if (!existsSync(modulesDir)) {
    errors.push({ code: "PROFILE_NODE_MODULES_MISSING", message: `profile 缺少 node_modules：${modulesDir}` });
    return finish({ opts, profile, profileDir, source, rows, errors, warnings });
  }

  errors.push(...auditHostBundles(profileDir));
  errors.push(...auditHostAliases(profileDir));
  errors.push(...auditLinkInstalls(profileDir));

  for (const pkg of sourceResult.packages) {
    const row = {
      key: pkg.key,
      label: pkg.label,
      sourceName: pkg.sourceName,
      sourceVersion: pkg.sourceVersion,
      installedName: "",
      installedVersion: "",
      dir: "",
      via: "",
      sourceExists: null,
      manifestOk: true,
      importOk: null,
      importError: "",
      ok: false,
    };
    let hit = null;
    for (const name of pkg.names) {
      const dir = join(modulesDir, name);
      if (existsSync(join(dir, "package.json"))) {
        hit = { name, dir };
        break;
      }
    }
    if (!hit) {
      errors.push({ code: "PROFILE_PACKAGE_MISSING", message: `profile 未安装 ${pkg.names.join(" / ")}（${profileDir}）` });
      rows.push(row);
      continue;
    }
    row.installedName = hit.name;
    row.dir = hit.dir;
    row.via = readInstallSpec(profileDir, hit.name);
    row.sourceExists = installSourceExists(row.via);
    if (row.sourceExists === false) warnings.push(`${hit.name} 的安装源 ${row.via} 已不存在（版本仍可能对得上，只提示）`);
    try {
      const manifest = readManifest(hit.dir);
      row.installedVersion = String(manifest?.version || "").trim();
      if (pkg.addon) {
        const addonVersion = String(manifest?.wb?.addon?.version || "").trim();
        if (addonVersion !== row.installedVersion) {
          row.manifestOk = false;
          errors.push({
            code: "PROFILE_MANIFEST_INCONSISTENT",
            message: `已安装 ${hit.name} 的 version=${row.installedVersion || "(空)"} 与 wb.addon.version=${addonVersion || "(空)"} 不一致`,
          });
        }
      }
    } catch (error) {
      errors.push({ code: "PROFILE_MANIFEST_BROKEN", message: error.message });
    }

    if (!opts.skipImport) {
      const entry = join(hit.dir, "lib/index.js");
      try {
        if (!existsSync(entry)) throw new Error(`入口不存在：${entry}`);
        await import(pathToFileURL(entry).href);
        row.importOk = true;
      } catch (error) {
        row.importOk = false;
        row.importError = String(error?.message || error).split("\n")[0];
      }
    }

    row.ok = row.installedVersion !== "" && row.installedVersion === row.sourceVersion;
    rows.push(row);
  }

  return finish({ opts, profile, profileDir, source, rows, errors, warnings });
}

function finish({ opts, profile, profileDir, source, rows, errors, warnings }) {
  const importFailed = rows.filter((row) => row.importOk === false);
  const mismatched = rows.filter((row) => row.installedVersion && !row.ok);
  const ok = errors.length === 0 && rows.length === PACKAGES.length && mismatched.length === 0 && importFailed.length === 0;
  const exitCode = errors.length > 0 ? EXIT_ENV : ok ? EXIT_OK : EXIT_DIFF;

  if (opts.json) {
    const payload = {
      ok,
      exitCode,
      profile,
      profileDir,
      source,
      skipImport: opts.skipImport,
      packages: rows.map((row) => ({
        key: row.key,
        name: row.installedName || row.sourceName,
        sourceName: row.sourceName,
        sourceVersion: row.sourceVersion,
        installedVersion: row.installedVersion,
        ok: row.ok,
        via: row.via,
        sourceExists: row.sourceExists,
        importOk: row.importOk,
        importError: row.importError,
      })),
      errors,
      warnings,
    };
    console.log(JSON.stringify(payload, null, 2));
    process.exitCode = exitCode;
    return;
  }

  console.log(`profile：${profile}（${profileDir}）`);
  console.log(`源码：${source}`);
  console.log("");
  const head = ["包", "源码版本", "已安装版本", "版本", "入口", "安装源"];
  const table = rows.map((row) => [
    row.label,
    row.sourceVersion || "-",
    row.installedVersion || "(缺失)",
    row.ok ? "一致" : "不一致",
    opts.skipImport ? "跳过" : row.importOk === false ? "失败" : "通过",
    row.via || "-",
  ]);
  const widths = head.map((cell, index) => Math.max(displayWidth(cell), ...table.map((line) => displayWidth(line[index]))));
  const line = (cells) => cells.map((cell, index) => pad(cell, widths[index])).join("  ").trimEnd();
  console.log(line(head));
  console.log(widths.map((width) => "-".repeat(width)).join("  "));
  for (const cells of table) console.log(line(cells));

  for (const row of importFailed) console.log(`\n✗ ${row.installedName} 入口 import 失败：${row.importError}`);
  for (const row of mismatched) {
    console.log(`\n✗ ${row.installedName}：源码 ${row.sourceVersion}，已安装 ${row.installedVersion}，需重新构建安装`);
  }
  for (const error of errors) console.log(`\n✗ ${error.message}`);
  for (const warning of warnings) console.log(`\n! ${warning}`);

  console.log("");
  if (ok) console.log("✓ profile 已安装版本与源码一致");
  else if (exitCode === EXIT_ENV) console.log("✗ 参数或环境错误，未能完成核对");
  else console.log("✗ 存在差异：按 AGENTS.md 交付流程重新构建并安装到该 profile");
  process.exitCode = exitCode;
}

await main();
