#!/usr/bin/env node
/**
 * 产物新鲜度闸门：签入的客户端产物必须与当前源码一致。
 *
 * 背景：大量测试断言的是源码 `client/client.src.cjs`，只有少数几个读签入产物 `lib/client.js`。
 * 改完源码忘了 `pnpm build`，仓库里那份旧产物照样会被装上去，而测试是全绿的——这正是要堵的洞。
 *
 * 判定方式：用**完全相同的 esbuild 选项**把当前源码重建到临时目录，再与签入产物逐字节比对。
 * 选项只在 scripts/build/build-addon-clients.mjs 里写一份，本脚本只负责起临时目录、调构建、
 * 比对与清理，不复制任何构建逻辑——复制出去的那份迟早与真构建漂移，闸门自己就成了假绿。
 *
 * 结论口径：
 *   - 逐字节相同 = 新鲜；
 *   - 字节不同 = 老化，列出全部差异文件后退出 1；
 *   - 源码已不再产出、却还签在仓库里的旧产物（改过 chunk 短名、删过懒加载 chunk）= 老化，同样退出 1。
 *
 * 本脚本不写仓库里的任何产物，也不放宽比较范围。要让闸门变绿只有一条路：真的跑 `pnpm build`
 * 重新生成并签入产物。因此它在「源码已改、产物未重建」的工作树里是红的，这是正确结果。
 */
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { listAddons } from "../shared/addons.mjs";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const BUILD_SCRIPT = join(ROOT, "scripts/build/build-addon-clients.mjs");
// 排查闸门本身时有用：保留临时目录，人工比对重建结果与签入件的差别。
const KEEP_TMP = process.argv.includes("--keep-tmp");

/** 签入产物里可能存在的文件名：主包 client.js 与懒加载 chunk client.<短名>.js。 */
const ARTIFACT_RE = /^client(\.[a-z0-9-]+)?\.js$/;

function fileSize(file) {
  try {
    return statSync(file).size;
  } catch {
    return null;
  }
}

/**
 * 找出「源码已不再产出、却还躺在仓库里」的旧产物。
 * 只扫构建集合里的插件（有 client 源码的那些）与宿主，避免把别人的源码文件当成产物。
 */
function findExtraArtifacts(expected) {
  const extras = [];
  const scan = (relDir) => {
    const dir = join(ROOT, relDir);
    if (!existsSync(dir)) return;
    for (const entry of readdirSync(dir)) {
      if (!ARTIFACT_RE.test(entry)) continue;
      const rel = relDir + "/" + entry;
      if (!expected.has(rel)) extras.push({ rel, size: fileSize(join(ROOT, rel)) });
    }
  };
  scan("packages/shell/client");
  for (const addon of listAddons({ withClient: true })) scan(addon.relDir + "/lib");
  return extras;
}

function main() {
  const tmpRoot = mkdtempSync(join(tmpdir(), "wb-artifacts-"));
  const manifestPath = join(tmpRoot, "manifest.json");
  try {
    const run = spawnSync(
      process.execPath,
      [BUILD_SCRIPT, "--out-dir=" + tmpRoot, "--manifest=" + manifestPath],
      { cwd: ROOT, encoding: "utf8", env: { ...process.env } },
    );
    if (run.status !== 0) {
      console.error("[artifacts] 重建失败：构建脚本本身报错，这不是「产物老化」的判定。");
      if (run.stdout) console.error(run.stdout.trimEnd());
      if (run.stderr) console.error(run.stderr.trimEnd());
      process.exitCode = 1;
      return;
    }
    if (!existsSync(manifestPath)) {
      console.error("[artifacts] 构建没有产出清单 " + manifestPath + "，无法比对。");
      process.exitCode = 1;
      return;
    }

    const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
    const files = manifest.files ?? [];
    if (!files.length) {
      console.error("[artifacts] 产物清单是空的：构建集合为空就等于闸门形同虚设。");
      process.exitCode = 1;
      return;
    }

    const stale = [];
    const absent = [];
    for (const file of files) {
      const repoFile = join(ROOT, file.rel);
      if (!existsSync(repoFile)) {
        absent.push({ rel: file.rel, freshSize: fileSize(file.outfile) });
        continue;
      }
      const repoBytes = readFileSync(repoFile);
      const freshBytes = readFileSync(file.outfile);
      if (!repoBytes.equals(freshBytes)) {
        stale.push({ rel: file.rel, repoSize: repoBytes.length, freshSize: freshBytes.length });
      }
    }

    const expected = new Set(files.map((file) => file.rel));
    const extras = findExtraArtifacts(expected);

    console.log("[artifacts] 用同一套构建选项重建了 " + files.length + " 个产物（临时目录 " + tmpRoot + "）");
    for (const item of absent) {
      console.log("  ✗ " + item.rel + " 没有签入（源码会产出 " + item.freshSize + " 字节）");
    }
    for (const item of stale) {
      console.log("  ✗ " + item.rel + " 已老化：签入 " + item.repoSize + " 字节，重建 " + item.freshSize + " 字节");
    }
    for (const item of extras) {
      console.log("  ✗ " + item.rel + " 是源码已不再产出的旧产物（" + item.size + " 字节）");
    }

    const bad = absent.length + stale.length + extras.length;
    if (bad) {
      console.error("[artifacts] 产物已老化：" + bad + " 个文件与当前源码不一致。");
      console.error("[artifacts] 处理方式：跑 `pnpm build` 重新生成并签入 lib/client.js；本闸门不放宽比较、也不代为改写产物。");
      process.exitCode = 1;
      return;
    }
    console.log("[artifacts] 新鲜：签入产物与当前源码逐字节一致（" + files.length + " 个文件）");
  } finally {
    if (KEEP_TMP) console.log("[artifacts] 保留临时目录：" + tmpRoot);
    else rmSync(tmpRoot, { recursive: true, force: true });
  }
}

main();
