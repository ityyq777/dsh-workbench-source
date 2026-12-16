/**
 * 插件清单的唯一来源。
 *
 * 背景：审计脚本、构建脚本、测试各自硬编码一份插件清单，项数已经各不相同
 * （12 项 / 13 项 / 14 段文案）。最严重的一次是 `devtools` 真的在
 * `lib/index.js` 里 `registerDomain()` 注册了业务域，却被 6 个「12 项」清单排除，
 * 于是它的域从来没过过 domain/action 审计——清单少一项不会报错，只会静默漏审。
 *
 * 因此清单不再手写：目录扫描 + `package.json` 声明是唯一事实，各处按能力选择口径。
 * 目录里没有 `package.json` 的直接跳过（`lib/` 是共享库，不是插件），
 * 有 `package.json` 但没 `wb.addon` 的是兼容保留包（目前只有 automation），
 * 用 `withManifest` 把它挡在「业务插件」口径之外。
 *
 * 判据全部是「文件在不在」与「源码里有没有那次调用」，都是可验证的事实：
 *  - `hasClient`：存在 `client/client.src.cjs`（能构建出 `lib/client.js` 才算有客户端）；
 *  - `hasDb`：存在 `lib/db/db.js`（能建库、能声明表）；
 *  - `hasDomain`：`lib/index.js` 里真的调用了 `registerDomain(`，或 manifest 显式声明
 *    `wb.addon.domain === true`——只写注释不算。
 *
 * 用法：
 *   import { listAddons } from "../shared/addons.mjs";
 *   const audited = listAddons({ withDomain: true });  // 13 个真实业务域（含 devtools）
 *   const built = listAddons({ withClient: true });    // 13 个带客户端的插件（automation 不在）
 *   const schemas = listAddons({ withDb: true });      // 12 个有 db 模块的插件
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));
/** 仓库根：从 scripts/shared/ 上两级。调用方拿它拼 packages/addons/<name> 之外的路径。 */
export const ROOT = join(HERE, "..", "..");
/** 插件目录根。 */
export const ADDONS_ROOT = join(ROOT, "packages", "addons");

/** `lib/index.js` 里真的调用了 registerDomain(...) 才算注册了业务域（注释里的字眼不算）。 */
const REGISTER_DOMAIN = /\bregisterDomain\s*\(/;

function readJson(file) {
  return JSON.parse(readFileSync(file, "utf8"));
}

/** 扫描单个插件目录，把「能查到的能力」整理成一个对象。 */
function describe(name) {
  const dir = join(ADDONS_ROOT, name);
  const pkg = readJson(join(dir, "package.json"));
  const addon = (pkg.wb && pkg.wb.addon) || null;
  const indexFile = join(dir, "lib", "index.js");
  const hasIndex = existsSync(indexFile);
  const indexSource = hasIndex ? readFileSync(indexFile, "utf8") : "";
  return {
    name,
    dir,
    // 相对仓库根的路径（正斜杠）：发布后换根（--source <dir>）时拼别的根目录仍可用。
    relDir: relative(ROOT, dir).split(sep).join("/"),
    packageName: pkg.name,
    packageJson: pkg,
    addon,
    addonId: (addon && addon.id) || "",
    title: (addon && addon.title) || "",
    version: pkg.version,
    hasIndex,
    hasClient: existsSync(join(dir, "client", "client.src.cjs")),
    hasDb: existsSync(join(dir, "lib", "db", "db.js")),
    hasDomain: Boolean((addon && addon.domain === true) || REGISTER_DOMAIN.test(indexSource)),
  };
}

/**
 * 列出插件。
 *
 * 不带任何条件时返回目录下所有带 `package.json` 的插件（当前 14 个，含兼容保留包
 * automation）。多个条件同时给出时取交集。
 *
 * @param {object} [options]
 * @param {boolean} [options.withClient] 只保留能构建客户端产物的插件（有 client/client.src.cjs）
 * @param {boolean} [options.withDb] 只保留有数据层的插件（有 lib/db/db.js）
 * @param {boolean} [options.withDomain] 只保留真的注册了业务域的插件（lib/index.js 调 registerDomain）
 * @param {boolean} [options.withManifest] 只保留声明了 wb.addon 的业务插件（排除兼容保留包）
 * @returns {Array<object>} 按目录名排序的插件描述对象
 */
export function listAddons(options = {}) {
  const { withClient, withDb, withDomain, withManifest } = options;
  return readdirSync(ADDONS_ROOT, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .filter((name) => name !== "lib" && existsSync(join(ADDONS_ROOT, name, "package.json")))
    .sort()
    .map(describe)
    .filter((item) => {
      if (withClient && !item.hasClient) return false;
      if (withDb && !item.hasDb) return false;
      if (withDomain && !item.hasDomain) return false;
      if (withManifest && !item.addon) return false;
      return true;
    });
}

/** `listAddons()` 的简写：只要目录名。清单类消费者（审计循环、构建列表）用这个。 */
export function listAddonNames(options = {}) {
  return listAddons(options).map((item) => item.name);
}
