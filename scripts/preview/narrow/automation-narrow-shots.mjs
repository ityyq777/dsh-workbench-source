#!/usr/bin/env node
/**
 * automation 窄屏验收截图批量出图。
 *
 * 前置：先起预览服务 `node scripts/preview/narrow/automation-narrow-preview.mjs --port 4701`。
 * 本脚本用无头 Chrome（Google Chrome 的 headless 模式）对预览页逐个
 * 页签 × 三档尺寸 × 浅深主题截图，直接写到 docs/验收截图/narrow/automation/。
 * 页签/编辑器开合由预览页 URL 参数在页面内自动完成（?tab= / ?openEditor=1），
 * 无头 Chrome 不能交互，因此截图只拍「参数已表达的状态」。
 *
 * 用法：node scripts/preview/narrow/automation-narrow-shots.mjs [--port 4701] [--chrome <路径>]
 */
import { spawnSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const args = process.argv.slice(2);
function opt(name, dflt) {
  const i = args.indexOf("--" + name);
  return i >= 0 && args[i + 1] ? args[i + 1] : dflt;
}
const port = opt("port", "4701");
const chrome = opt("chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
const outDir = resolve("docs/验收截图/narrow/automation");
mkdirSync(outDir, { recursive: true });

// 四页签 × 三档 × 浅深；另加窄档整屏编辑器（任务差异化主证据）。
const SIZES = [
  [320, 568],
  [390, 844],
  [834, 1112],
];
const TABS = ["overview", "rules", "runs", "config"];
const THEMES = ["light", "dark"];

const jobs = [];
for (const tab of TABS) {
  for (const [w, h] of SIZES) {
    for (const theme of THEMES) {
      jobs.push({ name: `automation-${tab}-${w}x${h}-${theme}.png`, query: `tab=${tab}&w=${w}&h=${h}&theme=${theme}` });
    }
  }
}
for (const [w, h] of [[320, 568], [390, 844]]) {
  for (const theme of THEMES) {
    // 编辑器是整屏面板，不传 tab（避免页签切换计时器把顶栏 ⋯ 菜单点开留在画面里）。
    jobs.push({ name: `automation-editor-${w}x${h}-${theme}.png`, query: `openEditor=1&w=${w}&h=${h}&theme=${theme}` });
  }
}

let fail = 0;
for (const job of jobs) {
  const url = `http://127.0.0.1:${port}/?${job.query}&bare=1`;
  // virtual-time-budget：让页签切换计时器、取数 promise 都跑完再截；
  // bare=1 时舞台从 (0,0) 铺满窗口，window-size 即画布尺寸。
  const res = spawnSync(chrome, [
    "--headless=new",
    "--disable-gpu",
    "--hide-scrollbars",
    "--force-device-scale-factor=2",
    "--virtual-time-budget=9000",
    `--window-size=${job.name.match(/-(\d+)x(\d+)-/)[1]},${job.name.match(/-(\d+)x(\d+)-/)[2]}`,
    `--screenshot=${resolve(outDir, job.name)}`,
    url,
  ], { stdio: ["ignore", "ignore", "pipe"] });
  const ok = res.status === 0;
  if (!ok) fail += 1;
  console.log((ok ? "✓ " : "✗ ") + job.name + (ok ? "" : "  stderr: " + String(res.stderr).slice(0, 200)));
}
console.log(fail ? `完成，${fail} 张失败` : `全部 ${jobs.length} 张完成 → ${outDir}`);
process.exit(fail ? 1 : 0);
