#!/usr/bin/env node
/**
 * 窄屏 v2 验收：设备矩阵全量截图。
 *
 * 覆盖「插件 × 视图 × 设备 × 主题」四维笛卡尔积，产物落到
 * docs/验收截图/narrow/matrix/<插件>/<插件>-<视图>-<宽>x<高>-<主题>.png。
 *
 * 驱动方式与 scripts/preview/narrow/automation-narrow-shots.mjs 一致：先用
 * scripts/preview/host/addon-page-preview.mjs 起假宿主预览服务（一次一个「插件-视图」串行，
 * 换视图就换服务），再用无头 Chrome 按 --window-size 截图。与 automation 脚本的差别：
 *   1. spawnSync 串行太慢，这里用 spawn + 分批 Promise.all（默认 4 路并发）；
 *   2. 每个 Chrome 独立 --user-data-dir，并行实例不会抢同一个 profile；
 *   3. 单张失败不中断整轮，最后汇总失败清单并以非 0 退出码收尾。
 *
 * 用法：
 *   node scripts/preview/narrow/narrow-matrix-shots.mjs [--port 4700] [--only tasks,mail] [--scale 2]
 *        [--concurrency 4] [--budget 9000] [--chrome <可执行路径>]
 *
 * --only 只跑指定插件（逗号分隔），用于先跑通管线或补跑；省略则跑全表。
 * --scale 是 --force-device-scale-factor（默认 2）：CSS 视口仍是 <宽>x<高>，
 *   PNG 实际像素是 宽*scale × 高*scale，二倍图便于核对 1px 边框与字号。
 * --budget 是 --virtual-time-budget（毫秒）：让异步取数与首帧样式跑完再截。
 */
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { once } from "node:events";
import net from "node:net";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PREVIEW = path.join(ROOT, "scripts/preview/host/addon-page-preview.mjs");
const OUT_ROOT = path.join(ROOT, "docs/验收截图/narrow/matrix");

/* ------------------------------------------------------------------ 参数 */

const argv = process.argv.slice(2);
function opt(name, dflt) {
  const i = argv.indexOf("--" + name);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : dflt;
}
const basePort = Number(opt("port", "4700"));
const scale = Math.max(1, Number(opt("scale", "2")) || 2);
const concurrency = Math.min(8, Math.max(1, Number(opt("concurrency", "4")) || 4));
const budget = Math.max(2000, Number(opt("budget", "9000")) || 9000);
const chrome = opt("chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome");
const only = opt("only", "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

/* ------------------------------------------------------- 视图表 / 设备表（写死） */

/** 插件 → 视图 id。顺序就是出图顺序，也是日志里的进度顺序。 */
const VIEWS = {
  tasks: ["stats", "tasks", "timeline", "workspace"],
  tags: ["stats", "tags"],
  sites: ["stats", "sites"],
  storage: ["stats", "storage"],
  vault: ["status", "secrets", "sets", "groups"],
  mail: ["messages", "compose", "accounts"],
  message: ["stats", "inbox"],
  calendar: ["events", "calendars", "config"],
  contacts: ["contacts", "groups", "importExport", "config"],
  connector: ["stats", "sources", "items", "runs", "config"],
  danmaku: ["library"],
  salary: ["stats", "records"],
  devtools: ["tools"],
};

/**
 * 十档设备：宽高取自 scripts/fixtures/device-matrix.json（那边 id 带 -portrait / -ultrawide
 * 后缀，文件名只要求「宽x高」，这里保留短 id 只用于日志；尺寸改动先改 fixture 再改这里）。
 */
const DEVICES = [
  { id: "phone-portrait", width: 390, height: 844 },
  { id: "phone-landscape", width: 844, height: 390 },
  { id: "tablet-small", width: 673, height: 841 },
  { id: "tablet-portrait", width: 834, height: 1112 },
  { id: "tablet-landscape", width: 1112, height: 834 },
  { id: "split-half", width: 500, height: 1200 },
  { id: "desktop", width: 1280, height: 800 },
  { id: "ultrawide", width: 2560, height: 1080 },
  { id: "desktop-short", width: 1280, height: 520 },
  { id: "phone-small", width: 320, height: 568 },
];

const THEMES = ["light", "dark"];

/* ---------------------------------------------------------------- 小工具 */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function portFree(port) {
  return new Promise((resolve) => {
    const srv = net.createServer();
    srv.once("error", () => resolve(false));
    srv.once("listening", () => srv.close(() => resolve(true)));
    srv.listen(port, "127.0.0.1");
  });
}

async function findFreePort(start) {
  for (let p = start; p < start + 40; p += 1) {
    if (await portFree(p)) return p;
  }
  throw new Error(`从 ${start} 起找不到空闲端口`);
}

/** 起预览服务；返回 { child, log }。端口被占或产物缺失时服务会自行退出，由 waitReady 判定。 */
function startPreview(plugin, view, port) {
  const child = spawn(process.execPath, [PREVIEW, plugin, "--view", view, "--port", String(port)], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
  });
  let log = "";
  const onData = (d) => {
    log += String(d);
    if (log.length > 8000) log = log.slice(-8000);
  };
  child.stdout.on("data", onData);
  child.stderr.on("data", onData);
  return { child, log: () => log };
}

/** 轮询到服务能返回 HTML；超时或进程提前退出都算失败。 */
async function waitReady(port, child, timeoutMs = 45000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (child.exitCode !== null) return false;
    try {
      const res = await fetch(`http://127.0.0.1:${port}/?theme=light&w=1&h=1`, {
        signal: AbortSignal.timeout(3000),
      });
      if (res.ok) {
        await res.text();
        return true;
      }
    } catch {
      /* 还没起来，继续等 */
    }
    await sleep(200);
  }
  return false;
}

async function stopPreview(child) {
  if (!child || child.exitCode !== null) return;
  child.kill("SIGTERM");
  const timer = setTimeout(() => {
    if (child.exitCode === null) child.kill("SIGKILL");
  }, 4000);
  try {
    await once(child, "exit");
  } catch {
    /* 已退出 */
  }
  clearTimeout(timer);
}

/** PNG 头里的像素尺寸；文件不存在或不是 PNG 时返回 null。 */
function pngSize(file) {
  try {
    const buf = readFileSync(file);
    if (buf.length < 24 || buf.readUInt32BE(0) !== 0x89504e47) return null;
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  } catch {
    return null;
  }
}

/* ------------------------------------------------------------ 单张截图 */

/**
 * 起一个无头 Chrome 截一张图。
 * profileDir 必须每张独立：并行实例共用 profile 会互相抢锁（SingletonLock），
 * 第二张起直接失败或复用旧页面 —— 那正是「并发后一堆白图」的常见原因。
 */
function capture({ url, file, width, height, profileDir }) {
  return new Promise((resolve) => {
    const started = Date.now();
    const args = [
      "--headless=new",
      "--disable-gpu",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-networking",
      "--disable-sync",
      "--mute-audio",
      `--force-device-scale-factor=${scale}`,
      `--virtual-time-budget=${budget}`,
      `--user-data-dir=${profileDir}`,
      `--window-size=${width},${height}`,
      `--screenshot=${file}`,
      url,
    ];
    const child = spawn(chrome, args, { stdio: ["ignore", "ignore", "pipe"] });
    let stderr = "";
    child.stderr.on("data", (d) => {
      if (stderr.length < 4000) stderr += String(d);
    });
    // 兜底：Chrome 卡住时不拖死整轮（virtual-time-budget 走完仍不退就强杀）。
    const guard = setTimeout(() => child.kill("SIGKILL"), budget + 60000);
    const finish = (result) => {
      clearTimeout(guard);
      try {
        rmSync(profileDir, { recursive: true, force: true });
      } catch {
        /* 临时目录清不掉不影响产物 */
      }
      resolve({ ...result, ms: Date.now() - started, file });
    };
    child.on("error", (e) => finish({ ok: false, reason: "spawn 失败：" + e.message }));
    child.on("close", (code) => {
      let bytes = 0;
      try {
        bytes = statSync(file).size;
      } catch {
        /* 没产出文件 */
      }
      const dims = pngSize(file);
      const expected = { width: width * scale, height: height * scale };
      const ok = code === 0 && !!dims;
      const wrongSize = ok && (dims.width !== expected.width || dims.height !== expected.height);
      finish({
        ok: ok && !wrongSize,
        code,
        bytes,
        dims,
        expected,
        reason: !ok
          ? `退出码 ${code}${stderr ? "；" + stderr.split("\n").filter(Boolean).slice(-1)[0].slice(0, 160) : ""}`
          : wrongSize
            ? `尺寸 ${dims.width}x${dims.height} ≠ 期望 ${expected.width}x${expected.height}`
            : "",
      });
    });
  });
}

/* ------------------------------------------------------------------ 主流程 */

async function main() {
  for (const p of only) {
    if (!VIEWS[p]) {
      console.error(`未知插件：${p}；可选：${Object.keys(VIEWS).join(", ")}`);
      process.exit(2);
    }
  }
  const plugins = only.length ? only : Object.keys(VIEWS);

  const missing = plugins.filter((p) => !existsSync(path.join(ROOT, "packages/addons", p, "lib/client.js")));
  if (missing.length) {
    console.error(`缺少构建产物：${missing.map((p) => `packages/addons/${p}/lib/client.js`).join(", ")}；先跑 pnpm build`);
    process.exit(2);
  }

  const port = await findFreePort(basePort);
  const tmpRoot = mkdtempSync(path.join(tmpdir(), "wb-matrix-"));
  const total = plugins.reduce((n, p) => n + VIEWS[p].length, 0) * DEVICES.length * THEMES.length;
  let done = 0;
  const failures = [];
  const startedAt = Date.now();

  console.log(
    `矩阵截图：${plugins.length} 插件 / ${plugins.reduce((n, p) => n + VIEWS[p].length, 0)} 视图 / ` +
      `${DEVICES.length} 设备 / ${THEMES.length} 主题 = ${total} 张，` +
      `并发 ${concurrency}，scale ${scale}，budget ${budget}ms，端口 ${port}`,
  );

  try {
    for (const plugin of plugins) {
      const outDir = path.join(OUT_ROOT, plugin);
      mkdirSync(outDir, { recursive: true });
      for (const view of VIEWS[plugin]) {
        const srv = startPreview(plugin, view, port);
        const ready = await waitReady(port, srv.child);
        if (!ready) {
          // 服务没起来：这个视图的 20 张全部记失败，不中断后面的插件。
          const why = srv.log().trim().split("\n").slice(-2).join(" / ") || "预览服务未就绪";
          console.log(`✗ ${plugin}/${view} 预览服务启动失败：${why}`);
          for (const device of DEVICES) {
            for (const theme of THEMES) {
              failures.push({ plugin, view, device, theme, reason: why });
              done += 1;
            }
          }
          await stopPreview(srv.child);
          continue;
        }

        const jobs = [];
        for (const device of DEVICES) for (const theme of THEMES) jobs.push({ device, theme });
        let cursor = 0;
        const worker = async () => {
          while (cursor < jobs.length) {
            const job = jobs[cursor];
            cursor += 1;
            const { device, theme } = job;
            const file = path.join(outDir, `${plugin}-${view}-${device.width}x${device.height}-${theme}.png`);
            // 视图由预览服务的 --view 固定（一个服务一个视图），页面只认 w/h/theme/bare。
            const url =
              `http://127.0.0.1:${port}/?theme=${theme}&lang=zh&w=${device.width}&h=${device.height}` +
              `&bare=1`;
            const profileDir = path.join(tmpRoot, `${plugin}-${view}-${device.id}-${theme}`);
            const r = await capture({ url, file, width: device.width, height: device.height, profileDir });
            done += 1;
            if (!r.ok) {
              failures.push({ plugin, view, device, theme, reason: r.reason });
              console.log(`✗ [${done}/${total}] ${plugin}/${view} ${device.width}x${device.height} ${theme} — ${r.reason}`);
            } else {
              // 只报可疑（<2KB 基本是白屏或纯色），正常图不刷屏。
              const warn = r.bytes < 2048 ? "  ⚠ 体积偏小，疑似空白" : "";
              console.log(
                `✓ [${done}/${total}] ${plugin}/${view} ${device.width}x${device.height} ${theme} ` +
                  `${r.dims.width}x${r.dims.height} ${Math.round(r.bytes / 1024)}KB ${r.ms}ms${warn}`,
              );
            }
          }
        };
        await Promise.all(Array.from({ length: Math.min(concurrency, jobs.length) }, worker));
        await stopPreview(srv.child);
      }
    }
  } finally {
    try {
      rmSync(tmpRoot, { recursive: true, force: true });
    } catch {
      /* 忽略 */
    }
  }

  const ok = total - failures.length;
  const minutes = ((Date.now() - startedAt) / 60000).toFixed(1);
  console.log("");
  console.log(`完成：${ok}/${total} 张成功，${failures.length} 张失败，用时 ${minutes} 分钟`);
  console.log(`输出目录：${path.relative(ROOT, OUT_ROOT)}`);
  if (failures.length) {
    const byKey = new Map();
    for (const f of failures) {
      const key = `${f.plugin}/${f.view}`;
      byKey.set(key, (byKey.get(key) || 0) + 1);
    }
    console.log("失败分布：" + [...byKey].map(([k, n]) => `${k}×${n}`).join("，"));
    const first = failures.slice(0, 8);
    for (const f of first) console.log(`  ✗ ${f.plugin}/${f.view} ${f.device.id} ${f.theme}：${f.reason}`);
    process.exitCode = 1;
  }
}

main().catch((e) => {
  console.error(e && e.stack ? e.stack : e);
  process.exit(1);
});
