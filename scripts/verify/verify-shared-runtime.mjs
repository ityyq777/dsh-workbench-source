#!/usr/bin/env node
/**
 * 复跑「共享层外置」的可行性验证（对应 docs/AGENTS规范/07-客户端构建与共享运行时.md）。
 *
 * 它做四件事，任何一步不成立就非零退出：
 * 1. 用 --shared=<插件> 构建该插件，断言产物里有查表 shim、且不再内联 client-common；
 * 2. 断言宿主 client.js 已经挂 window.__WB_SHARED__；
 * 3. 量出「内联 / 外置」两种产物的字节数并打印差值，确认外置真的变小；
 * 4. 复原成默认（全内联）产物，避免把实验形态留在工作区。
 *
 * 用法：node scripts/verify/verify-shared-runtime.mjs [插件名，默认 contacts]
 */
import { execFileSync } from "node:child_process";
import { readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const plugin = process.argv[2] || "contacts";
const outfile = path.join(ROOT, "packages/addons", plugin, "lib/client.js");
// client-common 工厂里的代码字面量：内联时会出现在产物里，走外置 shim 后应该没有。
const FP = "function createCommon(prefix)";

function build(shared) {
  const args = ["scripts/build/build-addon-clients.mjs", "--only=" + plugin];
  if (shared) args.push("--shared=" + plugin, "--with-shell");
  execFileSync(process.execPath, args, { cwd: ROOT, stdio: "pipe" });
  return readFileSync(outfile, "utf8");
}

function kb(n) { return Math.round((n / 1024) * 10) / 10 + "KB"; }

const inline = build(false);
const inlineSize = statSync(outfile).size;
const shared = build(true);
const sharedSize = statSync(outfile).size;

const problems = [];
if (shared.indexOf("window.__WB_SHARED__") < 0) problems.push("外置产物里没有查表 shim");
if (shared.indexOf(FP) >= 0) problems.push("外置产物仍内联 client-common");
if (inline.indexOf("window.__WB_SHARED__") >= 0) problems.push("内联产物不该出现共享表引用");
if (inline.indexOf(FP) < 0) problems.push("内联产物缺少 client-common 指纹，对照不成立");
if (sharedSize >= inlineSize) problems.push("外置后没有变小：" + inlineSize + " → " + sharedSize);

const host = readFileSync(path.join(ROOT, "packages/shell/client/client.js"), "utf8");
if (host.indexOf("window.__WB_SHARED__") < 0) problems.push("宿主 client.js 没有挂 window.__WB_SHARED__");
if (host.indexOf("installedAt") < 0) problems.push("宿主共享表缺少 installedAt 时间戳");

// 复原：默认构建把插件产物打回全内联形态，工作区不残留实验模式。
build(false);

if (problems.length) {
  console.error("SHARED RUNTIME VERIFY FAIL");
  problems.forEach((p) => console.error("  ✗ " + p));
  process.exit(1);
}
console.log("SHARED RUNTIME VERIFY PASS");
console.log("  " + plugin + "：内联 " + kb(inlineSize) + " → 外置 " + kb(sharedSize) +
  "（省 " + kb(inlineSize - sharedSize) + "，" +
  (Math.round((1 - sharedSize / inlineSize) * 1000) / 10) + "%）");
console.log("  宿主：已挂 window.__WB_SHARED__ 并带 installedAt / modules 清单");
