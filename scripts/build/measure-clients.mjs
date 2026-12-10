#!/usr/bin/env node
/**
 * 量各插件客户端产物的体积，并给出「共享层外置」的收益对照。
 *
 * 用法：
 *   node scripts/build/measure-clients.mjs            # 打印当前产物体积
 *   node scripts/build/measure-clients.mjs --inline   # 用全内联方式重打一遍再对照（会改产物，最后复原）
 *
 * 预算由 scripts/build/build-addon-clients.mjs 的 WB_CLIENT_BUDGET_KB 把关，这里只是账面。
 */
import { execFileSync } from "node:child_process";
import { readdirSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const KB = (n) => Math.round((n / 1024) * 10) / 10;

function sizes() {
  const rows = [];
  for (const name of readdirSync(path.join(ROOT, "packages/addons"))) {
    const file = path.join(ROOT, "packages/addons", name, "lib/client.js");
    try {
      rows.push([name, statSync(file).size]);
    } catch {
      // 没有客户端产物的目录（如纯共享库）跳过
    }
  }
  return rows.sort((a, b) => b[1] - a[1]);
}

function total(rows) {
  return rows.reduce((a, [, n]) => a + n, 0);
}

function table(rows) {
  return rows.map(([name, n]) => "  " + name.padEnd(10) + KB(n).toFixed(1).padStart(7) + "KB").join("\n");
}

// 先按默认（全外置）重打一遍，避免上一次对照把产物留在内联形态。
execFileSync(process.execPath, ["scripts/build/build-addon-clients.mjs"], { cwd: ROOT, stdio: "pipe" });
const shared = sizes();
console.log("共享层外置（默认构建）：");
console.log(table(shared));
console.log("  合计 " + KB(total(shared)) + "KB / " + shared.length + " 个插件");

if (process.argv.includes("--inline")) {
  execFileSync(process.execPath, ["scripts/build/build-addon-clients.mjs", "--shared=none"], { cwd: ROOT, stdio: "pipe" });
  const inline = sizes();
  const a = total(shared);
  const b = total(inline);
  console.log("\n全内联（对照，--shared=none）：");
  console.log(table(inline));
  console.log("  合计 " + KB(b) + "KB");
  console.log("\n外置省下 " + KB(b - a) + "KB（" + Math.round((1 - a / b) * 1000) / 10 + "%）");
  // 复原成默认（外置）产物，别把对照形态留在工作区。
  execFileSync(process.execPath, ["scripts/build/build-addon-clients.mjs"], { cwd: ROOT, stdio: "pipe" });
  console.log("已复原为默认（外置）产物");
}
