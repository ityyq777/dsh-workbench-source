/**
 * 发布树的共享后端路径：插件里对 packages/addons/lib/backend 的相对引用，发布时一律
 * 改写成宿主包子路径 dsh-workbench-host/backend/*.js，插件包内不再留副本。
 *
 * 背景：danmaku 0.4.24 的 lib/config.js 里 `../../lib/backend/config-nodes.js` 被原样
 * 发出去，装到用户机器上解析成 node_modules/lib/backend，整个插件加载失败；而早先的
 * 「复制进插件包」做法让同一份共享后端有 13 份副本，版本不可追溯。
 */
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  findUnresolvedImports,
  rewriteSharedBackendImports,
  walkModuleFiles,
} from "../../../scripts/shared/release-imports.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const root = mkdtempSync(join(tmpdir(), "wb-release-imports-"));

function fixture(name, source) {
  const file = join(root, name);
  mkdirSync(join(file, ".."), { recursive: true });
  writeFileSync(file, source);
  return file;
}

try {
  mkdirSync(join(root, "lib", "backend"), { recursive: true });
  writeFileSync(join(root, "lib", "backend", "config-nodes.js"), "export const x = 1;\n");

  // 入口直接在 lib/ 下：应改写成 ./backend/
  const shallow = fixture(
    "lib/config.js",
    'import { x } from "../../lib/backend/config-nodes.js";\n',
  );
  // 入口在 lib/infra/ 下：应改写成 ../backend/
  const deep = fixture(
    "lib/infra/config.js",
    'import { x } from "../../../lib/backend/config-nodes.js";\n',
  );
  // 更深的子目录：应改写成 ../../backend/
  const deeper = fixture(
    "lib/actions/sub/config.js",
    'import { x } from "../../../../lib/backend/config-nodes.js";\n',
  );

  const files = walkModuleFiles(join(root, "lib"));
  assert.equal(rewriteSharedBackendImports(files), 3, "三个文件都应被改写");
  const hostSpec = 'from "dsh-workbench-host/backend/config-nodes.js"';
  assert.ok(readFileSync(shallow, "utf8").includes(hostSpec), "浅层入口应改写为宿主包子路径");
  assert.ok(readFileSync(deep, "utf8").includes(hostSpec), "深层入口应改写为宿主包子路径");
  assert.ok(readFileSync(deeper, "utf8").includes(hostSpec), "更深入口应改写为宿主包子路径");
  assert.equal(rewriteSharedBackendImports(files), 0, "重复执行应幂等");

  // 发布名可换（NPM_HOST_NAME）：改写目标要跟着换
  const renamed = fixture("lib/renamed.js", 'import { x } from "../../lib/backend/config-nodes.js";\n');
  rewriteSharedBackendImports([renamed], "wb-host");
  assert.ok(readFileSync(renamed, "utf8").includes('from "wb-host/backend/config-nodes.js"'), "换发布名时改写目标要跟着换");
  assert.deepEqual(findUnresolvedImports(root, walkModuleFiles(join(root, "lib"))), [], "改写后应全部可解析");

  // 坏路径要能被拦下来：指向 node_modules/lib 的旧写法
  const broken = fixture("lib/broken.js", 'import { x } from "../../lib/backend/missing.js";\n');
  const problems = findUnresolvedImports(root, [broken]);
  assert.equal(problems.length, 1, "解析不到的相对引用必须报出来");
  assert.match(problems[0], /lib\/broken\.js → \.\.\/\.\.\/lib\/backend\/missing\.js/u);

  // —— 宿主要真能解析这些子路径：exports 映射 + 发布树里真有这几份文件 ——
  const shellDist = join(repoRoot, "packages", "shell-dist");
  const hostPkg = JSON.parse(readFileSync(join(repoRoot, "packages", "shell", "package.json"), "utf8"));
  assert.equal(hostPkg.exports["./backend/*"], "./lib/backend/*", "宿主包必须声明 ./backend/* 子路径导出");
  if (!existsSync(join(shellDist, "lib", "backend", "schema.js"))) {
    throw new Error("packages/shell-dist 缺少 lib/backend：先跑 pnpm dist:shell 再跑本测试");
  }

  // 造一个「发布后的插件包」：取日历的 db.js 按发布规则改写，装进临时 node_modules 解析
  const install = mkdtempSync(join(tmpdir(), "wb-shared-backend-"));
  try {
    const pluginDir = join(install, "packages", "calendar");
    mkdirSync(join(pluginDir, "lib", "db"), { recursive: true });
    const moduleFile = join(pluginDir, "lib", "db", "db.js");
    cpSync(join(repoRoot, "packages", "addons", "calendar", "lib", "db", "db.js"), moduleFile);
    assert.equal(rewriteSharedBackendImports([moduleFile]), 1, "引用共享后端的模块应被改写");
    assert.match(readFileSync(moduleFile, "utf8"), /dsh-workbench-host\/backend\/schema\.js/u);
    assert.equal(existsSync(join(pluginDir, "lib", "backend")), false, "插件包内不应再有 lib/backend 副本");

    mkdirSync(join(install, "node_modules"), { recursive: true });
    symlinkSync(shellDist, join(install, "node_modules", "dsh-workbench-host"), "dir");
    const mod = await import(pathToFileURL(moduleFile).href);
    for (const name of ["bindClock", "now", "newId", "ensureSchema"]) {
      assert.equal(typeof mod[name], "function", `发布形态下应取到宿主共享后端的 ${name}`);
    }

    // 按导出映射取 API，而不是拼文件路径
    const checkFile = join(install, "packages", "check.js");
    writeFileSync(
      checkFile,
      'export { defineTable, ensureTable, tableExists } from "dsh-workbench-host/backend/schema.js";\n',
    );
    const shared = await import(pathToFileURL(checkFile).href);
    for (const name of ["defineTable", "ensureTable", "tableExists"]) {
      assert.equal(typeof shared[name], "function", `宿主包子路径应导出 ${name}`);
    }

    // 反向验证：宿主包里没有这个模块时解析必须失败，不要静默退回包里副本
    const missing = join(install, "packages", "missing.js");
    writeFileSync(missing, 'import x from "dsh-workbench-host/backend/not-there.js";\n');
    await assert.rejects(
      () => import(pathToFileURL(missing).href),
      /not-there|ERR_MODULE_NOT_FOUND|Cannot find/u,
      "缺共享模块时必须显式报错",
    );
  } finally {
    rmSync(install, { recursive: true, force: true });
  }

  console.log("RELEASE IMPORTS TEST PASS：浅层/深层入口改写正确，坏引用可拦截，共享后端在发布形态下可解析");
} finally {
  rmSync(root, { recursive: true, force: true });
}
