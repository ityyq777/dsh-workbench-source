/**
 * 统一测试闸门：一条命令跑全量测试脚本，并发执行并按域汇总。
 *
 * 仓库里有上百个独立测试脚本（package.json 的 test:* 与 scripts/test/<域>/test-*.mjs），此前没有全量入口，
 * 改动后只能靠人挑脚本跑。这个脚本做三件事：
 *  1. 自动发现：以 package.json 的 test:* 为准（命令里已写好 node --test 之类的正确调用方式），
 *     再补上两处漏网的：scripts/test/ 下没被任何 test:* 引用到的 test-*.mjs，以及
 *     packages/ 里没登记的 *.test.mjs / *.test.cjs（它们只写在某个 test:* 里才会跑，
 *     漏登记就等于永远不执行——此前有 8 个文件这样躺了很久）；
 *  2. 并发执行：默认 4 路（SQLite 文件锁与端口占用决定上限），`--serial` 退回顺序执行；
 *  3. 汇总：按域分组打印、失败项给出重跑命令、非零退出；`--timing` 把每个脚本耗时写到
 *     .tmp/test-timings.json，用于维护 SLOW_SCRIPTS 分级。
 *
 * 用法：
 *   pnpm test               快速集（默认，跳过 SLOW_SCRIPTS 里的重型脚本）
 *   pnpm test:all           全量（含重型脚本）
 *   node scripts/run-tests.mjs --serial --group=all
 *   node scripts/run-tests.mjs --filter=mail --timing
 *
 * 说明：不接 CI（仓库既有决定）；不改任何测试脚本内容；跳过项必须写明原因。
 */

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const scripts = pkg.scripts || {};

/**
 * 交付前才跑的重型脚本及原因。判定依据来自一次 --timing 全量实测：
 * 这些脚本要么起真实宿主/桌面端、要么跑完整构建链路，单次 ≥8s，放进快速集会把内环拖慢。
 * 新增重型脚本时把它加到这张表并写明原因，不要用「跑得慢」当唯一理由。
 */
const SLOW_SCRIPTS = new Map([
  ["test:native", "起真实宿主进程并跑全套域接口，单次十余秒"],
  ["test:device-info", "需要桌面端 CLI 与真实 profile"],
  ["test:mail", "起完整 mail 域（含草稿/投递/主题）多轮 IO"],
  ["test:mail-message-queue", "依赖上一项的数据形状，数据量较大"],
  ["test:clients", "一次性构建并加载宿主与全部插件客户端产物"],
  ["test:shared-ui", "扫描全部插件源码与产物"],
  ["test:view-icons", "扫描全部视图文件"],
  ["test:structure", "递归遍历全仓源码"],
  ["test:audit-domains", "对 13 个插件做 TS AST 比对"],
  ["test:action-schema", "加载全部插件注册表并比对 action 清单"],
  ["audit:changelog", "扫 16 个包的 CHANGELOG"],
  ["audit:domains", "对 13 个插件做 TS AST 比对"],
  ["audit:structure", "递归遍历全仓源码"],
  ["audit:version", "扫全部插件 package.json 与产物"],
]);

const args = process.argv.slice(2);
const flag = (name) => args.includes("--" + name);
const value = (name, fallback) => {
  const hit = args.find((a) => a.startsWith("--" + name + "="));
  return hit ? hit.slice(name.length + 3) : fallback;
};

const wantTiming = flag("timing");
const serial = flag("serial");
const group = value("group", "fast"); // fast | all | slow
const filter = value("filter", "");
const concurrency = Math.max(1, Number(value("concurrency", "4")) || 4);

// --- 1. 发现 ---------------------------------------------------------------
/** 测试脚本清单：{ name, command, domain, slow, reason }。 */
function discover() {
  const found = [];
  const uncovered = [];
  const covered = new Set();
  for (const [name, command] of Object.entries(scripts)) {
    if (name === "test" || name === "test:all") continue;
    if (!name.startsWith("test:")) continue;
    const slow = SLOW_SCRIPTS.get(name);
    for (const rel of filesInCommand(command)) covered.add(rel);
    found.push({ name, command, domain: domainOf(name), slow: Boolean(slow), reason: slow || "" });
  }
  // 兜底一：没被 test:* 引用到的 scripts/test/ 独立脚本，直接交给 node 跑。
  const base = join(root, "scripts", "test");
  const walk = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) { walk(join(dir, entry.name)); continue; }
      const file = entry.name;
      if (!/^test-.+\.mjs$/.test(file)) continue;
      const rel = relative(root, join(dir, file)).split("\\").join("/");
      if (covered.has(rel)) continue;
      const name = "test:" + file.replace(/^test-/, "").replace(/\.mjs$/, "");
      uncovered.push(rel);
      found.push({ name, command: "node " + rel, domain: domainOf(name), slow: false, reason: "" });
    }
  };
  if (existsSync(base)) walk(base);
  // 兜底二：packages/ 下的包内测试。它们是 node:test 文件，调用方式是 `node --test <文件>`
  // （.cjs 同样支持）。不遍历到这里，没写进 test:* 的文件就永远不会被执行——
  // 此前有 8 个文件正是这样躺了很久：取消一次登记没人发现，因为没有任何入口会跑它们。
  const walkPackages = (dir) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!WALK_SKIP.has(entry.name)) walkPackages(join(dir, entry.name));
        continue;
      }
      if (!/\.test\.(mjs|cjs)$/.test(entry.name)) continue;
      const rel = relative(root, join(dir, entry.name)).split("\\").join("/");
      if (covered.has(rel)) continue;
      uncovered.push(rel);
      const name = packageTestName(rel);
      found.push({ name, command: "node --test " + rel, domain: domainOf(name), slow: false, reason: "" });
    }
  };
  for (const entry of readdirSync(join(root, "packages"), { withFileTypes: true })) {
    if (entry.isDirectory() && !WALK_SKIP.has(entry.name)) walkPackages(join(root, "packages", entry.name));
  }
  // 闸门最后防线：脚本没登记 test:* 时仍会兜底执行，但必须显式报出来，避免某个 test:* 路径写错后静默跑空。
  if (uncovered.length) {
    console.warn(`\n⚠ 有 ${uncovered.length} 个测试文件未被任何 test:* 引用，已兜底执行：`);
    for (const rel of uncovered) console.warn("  · " + rel);
  }
  // 名字必须唯一（输出与 --filter 都靠它），冲突时补序号而不是丢弃——丢一个就是少跑一个测试。
  const seen = new Map();
  return found.map((item) => {
    const hit = seen.get(item.name) ?? 0;
    seen.set(item.name, hit + 1);
    return hit === 0 ? item : { ...item, name: `${item.name}-${hit + 1}` };
  });
}

/** 遍历 packages/ 时要跳过的目录：依赖、构建产物与临时目录里没有需要跑的源码测试。 */
const WALK_SKIP = new Set(["node_modules", "dist", ".tmp", ".git"]);

/**
 * 包内测试的脚本名：`packages/addons/danmaku/test/narrow-render.test.mjs` → `test:danmaku-narrow-render`。
 * 带上包名是为了同名文件不撞（danmaku 与 connector 各有一个 narrow-render.test.mjs）。
 */
function packageTestName(rel) {
  const key = rel
    .replace(/^packages\//, "")
    .replace(/^addons\//, "")
    .replace(/\.test\.(mjs|cjs)$/, "")
    .split("/")
    .filter((part) => part !== "test")
    .join("-");
  return "test:" + key;
}

/**
 * 把 test:* 命令里出现的测试文件展开成真实路径，供「兜底不重复跑」去重。
 * 命令里既有显式文件，也有 `packages/addons/vault/test/*.test.mjs` 这类末尾通配；
 * 不展开通配，兜底会把同一批文件再跑一遍。
 */
function filesInCommand(command) {
  const files = [];
  const escapeRe = (text) => text.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
  for (const raw of command.split(/[\s&|;()]+/)) {
    const token = raw.replace(/^["']|["']$/g, "");
    if (!/\.(mjs|cjs)$/.test(token)) continue;
    if (!token.startsWith("scripts/") && !token.startsWith("packages/")) continue;
    if (!token.includes("*")) {
      if (existsSync(join(root, token))) files.push(token);
      continue;
    }
    const slash = token.lastIndexOf("/");
    const dir = token.slice(0, slash);
    const pattern = new RegExp("^" + token.slice(slash + 1).split("*").map(escapeRe).join("[^/]*") + "$");
    if (!existsSync(join(root, dir))) continue;
    for (const entry of readdirSync(join(root, dir), { withFileTypes: true })) {
      if (entry.isFile() && pattern.test(entry.name)) files.push(dir + "/" + entry.name);
    }
  }
  return files;
}

/** 按脚本名的首段归类，只用于把输出分块，不参与执行。 */
function domainOf(name) {
  const body = name.replace(/^test:/, "").replace(/^audit:/, "audit-");
  const head = body.split("-")[0];
  const map = {
    tasks: "任务", tags: "标签", sites: "站点", storage: "储物", mail: "邮件", message: "消息",
    vault: "保险箱", salary: "工资", calendar: "日历", contacts: "联系人", connector: "连接器",
    danmaku: "弹幕", automation: "自动化", devtools: "开发者工具", data: "数据页", clients: "客户端",
    host: "宿主", native: "宿主", structure: "结构", slots: "插槽", shared: "共享控件", lww: "共享后端",
    action: "Action", agent: "Agent", market: "市场", release: "发布", migrate: "迁移", audit: "审计",
    view: "视图", client: "客户端", sync: "同步", home: "首页", db: "数据库", schema: "表结构",
  };
  return map[head] || head;
}

// --- 2. 执行 ---------------------------------------------------------------
function run(item) {
  return new Promise((resolve) => {
    const started = Date.now();
    const child = spawn(item.command, {
      cwd: root,
      shell: true,
      env: { ...process.env, FORCE_COLOR: "0" },
    });
    let out = "";
    child.stdout.on("data", (b) => { out += b; });
    child.stderr.on("data", (b) => { out += b; });
    child.on("close", (code) => {
      resolve({ ...item, code, ms: Date.now() - started, out });
    });
  });
}

async function pool(items, limit, worker) {
  const results = new Array(items.length);
  let cursor = 0;
  async function next() {
    while (cursor < items.length) {
      const index = cursor++;
      results[index] = await worker(items[index]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, next));
  return results;
}

// --- 3. 汇总 ---------------------------------------------------------------
function failureTail(out) {
  const lines = out.split("\n").filter((l) => l.trim());
  const hits = lines.filter((l) => /Error|AssertionError|ASSERT:|失败|FAIL|✗/i.test(l));
  const picked = (hits.length ? hits : lines).slice(-4);
  return picked.join("\n");
}

async function main() {
  const all = discover();
  let items = all;
  if (group === "fast") items = items.filter((i) => !i.slow);
  if (group === "slow") items = items.filter((i) => i.slow);
  if (filter) items = items.filter((i) => i.name.includes(filter) || i.domain.includes(filter));

  const skipped = group === "fast" ? all.filter((i) => i.slow) : [];
  console.log(
    `测试闸门：${items.length} 个脚本（组=${group}），并发=${serial ? 1 : concurrency}` +
      (skipped.length ? `，跳过重型 ${skipped.length} 个（交付前用 pnpm test:all）` : ""),
  );
  if (!items.length) {
    console.log("没有匹配的脚本。");
    return 0;
  }

  const started = Date.now();
  const results = await pool(items, serial ? 1 : concurrency, run);
  const total = Date.now() - started;

  const byDomain = new Map();
  for (const r of results) {
    if (!byDomain.has(r.domain)) byDomain.set(r.domain, []);
    byDomain.get(r.domain).push(r);
  }
  for (const [domain, list] of [...byDomain.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
    const ok = list.filter((r) => r.code === 0).length;
    console.log(`\n[${domain}] ${ok}/${list.length} 通过`);
    for (const r of list) {
      const mark = r.code === 0 ? "✓" : "✗";
      console.log(`  ${mark} ${r.name.padEnd(34)} ${String(r.ms + "ms").padStart(7)}`);
      if (r.code !== 0) console.log("      " + failureTail(r.out).replace(/\n/g, "\n      "));
    }
  }

  const failed = results.filter((r) => r.code !== 0);
  if (skipped.length) {
    console.log("\n跳过（重型，交付前跑 pnpm test:all）：");
    for (const s of skipped) console.log(`  - ${s.name}：${s.reason}`);
  }
  if (wantTiming) {
    const dir = join(root, ".tmp");
    mkdirSync(dir, { recursive: true });
    const file = join(dir, "test-timings.json");
    writeFileSync(
      file,
      JSON.stringify(
        results.map((r) => ({ name: r.name, ms: r.ms, ok: r.code === 0 })).sort((a, b) => b.ms - a.ms),
        null,
        2,
      ) + "\n",
    );
    console.log("耗时明细：" + relative(root, file));
  }
  console.log(
    `\n合计 ${results.length - failed.length}/${results.length} 通过，总耗时 ${(total / 1000).toFixed(1)}s` +
      `（${serial ? "顺序" : "并发 " + concurrency}）`,
  );
  if (failed.length) {
    console.log("\n失败项与重跑命令：");
    for (const r of failed) console.log(`  - ${r.name}\n      pnpm ${r.name}`);
    return 1;
  }
  return 0;
}

main().then((code) => process.exit(code));
