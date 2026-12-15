/**
 * 产出 packages/shell-dist：dsh plugin add file: 可直接安装。
 * 内联 core 与 SDK 的运行时产物，保证安装后无需解析工作区依赖。
 *
 * 产物直接用发布身份（包名 dsh-workbench-host，patch 行名与客户端模块 id 同步改写）：
 * 各子插件的宿主依赖 key 也是这个名字，装出来「目录名 == manifest name == loader 行名」。
 * 若这里仍写内部名 dsh-workbench，任何按 key 装的目录都会变成
 * `node_modules/dsh-workbench-host` 里躺着 name=`dsh-workbench` 的宿主，DSH 的
 * client-modules 解析不到就静默丢弃宿主客户端，工作台整块不渲染。
 */
import { cpSync, readFileSync, writeFileSync, rmSync, mkdirSync, readdirSync, existsSync } from "node:fs";
import { dirname, join, relative, sep } from "node:path";
import { PUBLISHED_HOST_NAME, rewriteHostClient, rewriteHostPatch } from "./host-identity.mjs";

const root = join(import.meta.dirname, "..", "..");
const out = join(root, "packages", "shell-dist");
rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, "lib"), { recursive: true });
mkdirSync(join(out, "client"), { recursive: true });

// 增量编译可能留下已删除模块的输出。发行包只收录当前源码对应的产物。
for (const pkg of ["shell", "core", "sdk"]) {
  const base = join(root, "packages", pkg);
  const lib = join(base, "lib");
  const dest = pkg === "shell" ? join(out, "lib") : join(out, "lib", pkg);
  cpSync(lib, dest, { recursive: true, filter(path) {
    const rel = relative(lib, path);
    if (!/\.(?:js|d\.ts)(?:\.map)?$/.test(rel)) return true;
    return existsSync(join(base, "src", rel.replace(/\.(?:d\.ts|js)(?:\.map)?$/, ".ts")));
  } });
}

// 共享后端（源码在 packages/addons/lib/backend）随宿主发布：插件发布后统一写成
// `dsh-workbench-host/backend/*.js`，包内不再各留一份副本，版本跟着宿主走。
// 与客户端 shared-runtime.cjs 的共享表对称：只有一份实现，失配由包版本暴露。
cpSync(join(root, "packages", "addons", "lib", "backend"), join(out, "lib", "backend"), {
  recursive: true,
});

function inlinePackages(dir) {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, name.name);
    if (name.isDirectory()) {
      inlinePackages(p);
      continue;
    }
    if (!name.name.endsWith(".js")) continue;
    const src = readFileSync(p, "utf8");
    const rewritten = src.replace(/(["'])@wb\/(core|sdk)\1/g, (_, quote, pkg) => {
      const path = relative(dirname(p), join(out, "lib", pkg, "index.js")).split(sep).join("/");
      return quote + (path.startsWith(".") ? path : "./" + path) + quote;
    });
    if (rewritten !== src) writeFileSync(p, rewritten);
  }
}
inlinePackages(join(out, "lib"));

// 客户端 bundle 与插件元数据
cpSync(join(root, "packages", "shell", "client", "client.js"), join(out, "client", "client.js"));
cpSync(join(root, "packages", "shell", "cordis.patch.yml"), join(out, "cordis.patch.yml"));
cpSync(join(root, "packages", "shell", "CHANGELOG.md"), join(out, "CHANGELOG.md"));
const pkg = JSON.parse(readFileSync(join(root, "packages", "shell", "package.json"), "utf8"));
delete pkg.dependencies;
delete pkg.devDependencies;
delete pkg.scripts;
pkg.name = PUBLISHED_HOST_NAME;
pkg.main = "lib/index.js";
writeFileSync(join(out, "package.json"), JSON.stringify(pkg, null, 2) + "\n");
// patch 行名与客户端模块 id 必须跟着包名一起改成发布身份。
rewriteHostPatch(join(out, "cordis.patch.yml"));
rewriteHostClient(join(out, "client", "client.js"));
console.log("shell-dist ready:", out);
