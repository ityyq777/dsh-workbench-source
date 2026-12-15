/**
 * 发布树里的共享后端路径改写。
 *
 * 插件源码用 `../../lib/backend/x.js`（或三层）引用 `packages/addons/lib/backend`；
 * 这份代码随宿主发布（`dist-shell` 把它拷进 `packages/shell-dist/lib/backend/`，
 * 并通过 `dsh-workbench-host` 的 `./backend/*` 子路径导出）。发布时把源码里的相对
 * 引用改写成 `dsh-workbench-host/backend/x.js`，插件包内不再保留第二份副本。
 *
 * 与客户端 `shared-runtime.cjs` 的共享表同构：只有一份实现，版本跟着宿主走。
 * `findUnresolvedImports` 仍会在发布前把解析不到的相对引用直接报出来。
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { PUBLISHED_HOST_NAME } from "../build/host-identity.mjs";

/** 源码里共享后端的相对前缀，例如 `../../../lib/backend/`。 */
const SHARED_PREFIX = /(?:\.\.\/)+lib\/backend\//gu;

/** 相对 specifier：指向同一个包里的其它文件。 */
const RELATIVE_SPECIFIER = /(?:\bfrom\s*|\bimport\s*|\brequire\s*\(\s*)(["'])(\.{1,2}\/[^"']*)\1/gu;

/**
 * 把共享后端的相对引用改写成宿主包子路径；返回改写的文件数。
 *
 * 默认改写目标是发布名 `dsh-workbench-host`；`stage-release` 支持用 NPM_HOST_NAME
 * 换发布名，所以要把它传进来。
 */
export function rewriteSharedBackendImports(files, hostName = PUBLISHED_HOST_NAME) {
  const spec = `${hostName}/backend/`;
  let changed = 0;
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const next = src.replace(SHARED_PREFIX, spec);
    if (next === src) continue;
    writeFileSync(file, next);
    changed += 1;
  }
  return changed;
}

/** 列出包里解析不到的相对引用，用于发布前的硬校验。 */
export function findUnresolvedImports(pkgDir, files) {
  const problems = [];
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    for (const match of src.matchAll(RELATIVE_SPECIFIER)) {
      const spec = match[2];
      const target = resolve(dirname(file), spec);
      if (existsSync(target) || existsSync(`${target}.js`) || existsSync(`${target}.cjs`)) continue;
      if (existsSync(join(target, "index.js"))) continue;
      problems.push(`${relative(pkgDir, file)} → ${spec}`);
    }
  }
  return problems;
}

/** 递归列出目录里的 .js/.mjs/.cjs。 */
export function walkModuleFiles(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walkModuleFiles(full));
    else if (entry.isFile() && /\.(?:js|mjs|cjs)$/u.test(entry.name) && statSync(full).size > 0) {
      out.push(full);
    }
  }
  return out;
}
