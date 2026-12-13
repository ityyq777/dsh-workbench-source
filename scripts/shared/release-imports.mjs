/**
 * 发布树里的共享后端路径改写。
 *
 * 插件源码用 `../../lib/backend/x.js`（或三层）引用 `packages/addons/lib/backend`；
 * 发布到 npm 后共享后端被复制进 `<插件>/lib/backend/`，原来的相对路径会指到
 * `node_modules/lib` 而解析失败。这里按「文件所在目录到 `<插件>/lib/backend` 的真实
 * 相对深度」算出包内路径，不再假设插件把入口放在哪一层。
 *
 * 谁的目录层级变了都不会再静默写出坏路径，`findUnresolvedImports` 会在发布前把
 * 解析不到的相对引用直接报出来。
 */
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve, sep } from "node:path";

/** 源码里共享后端的相对前缀，例如 `../../../lib/backend/`。 */
const SHARED_PREFIX = /(?:\.\.\/)+lib\/backend\//gu;

/** 相对 specifier：指向同一个包里的其它文件。 */
const RELATIVE_SPECIFIER = /(?:\bfrom\s*|\bimport\s*|\brequire\s*\(\s*)(["'])(\.{1,2}\/[^"']*)\1/gu;

/** 把 `packages/addons` 下的相对路径换成发布包内的相对路径。 */
function backendSpecifier(pkgDir, file) {
  const target = join(pkgDir, "lib", "backend");
  const rel = relative(dirname(file), target).split(sep).join("/");
  return rel.startsWith(".") ? `${rel}/` : `./${rel}/`;
}

/** 按文件真实位置改写共享后端引用；返回改写的文件数。 */
export function rewriteSharedBackendImports(pkgDir, files) {
  let changed = 0;
  for (const file of files) {
    const src = readFileSync(file, "utf8");
    const spec = backendSpecifier(pkgDir, file);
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
