/**
 * 发布树的共享后端路径：插件入口放在 lib/ 还是 lib/infra/ 都要改成包内可解析的路径。
 *
 * 背景：danmaku 0.4.24 的 lib/config.js 里 `../../lib/backend/config-nodes.js` 被原样
 * 发出去，装到用户机器上解析成 node_modules/lib/backend，整个插件加载失败。
 */
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  findUnresolvedImports,
  rewriteSharedBackendImports,
  walkModuleFiles,
} from "../../../scripts/shared/release-imports.mjs";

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
  assert.equal(rewriteSharedBackendImports(root, files), 3, "三个文件都应被改写");
  assert.match(readFileSync(shallow, "utf8"), /from "\.\/backend\/config-nodes\.js"/u);
  assert.match(readFileSync(deep, "utf8"), /from "\.\.\/backend\/config-nodes\.js"/u);
  assert.match(readFileSync(deeper, "utf8"), /from "\.\.\/\.\.\/backend\/config-nodes\.js"/u);
  assert.deepEqual(findUnresolvedImports(root, walkModuleFiles(join(root, "lib"))), [], "改写后应全部可解析");

  // 坏路径要能被拦下来：指向 node_modules/lib 的旧写法
  const broken = fixture("lib/broken.js", 'import { x } from "../../lib/backend/missing.js";\n');
  const problems = findUnresolvedImports(root, [broken]);
  assert.equal(problems.length, 1, "解析不到的相对引用必须报出来");
  assert.match(problems[0], /lib\/broken\.js → \.\.\/\.\.\/lib\/backend\/missing\.js/u);

  console.log("RELEASE IMPORTS TEST PASS：浅层/深层入口改写正确，坏引用可拦截");
} finally {
  rmSync(root, { recursive: true, force: true });
}
