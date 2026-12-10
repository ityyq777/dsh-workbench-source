/**
 * CHANGELOG 一致性审计。
 *
 * 发版时最容易忘的两件事：改了版本号却没写 CHANGELOG、写了 CHANGELOG 却没同步版本号。
 * 这里对宿主、SDK 与全部业务插件逐个核对：
 *   1. 同目录必须有 CHANGELOG.md；
 *   2. 文件头那行「当前版本：x.y.z」必须等于 package.json 的 version；
 *   3. 必须存在 `## x.y.z — YYYY-MM-DD` 形式的当前版本条目，且同一版本只能出现一次；
 *   4. 标题日期必须是合法的 YYYY-MM-DD，且不能晚于今天。
 *
 * 只做静态一致性检查，不判断条目写得够不够详细——那部分靠复核。
 */
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const addonsRoot = join(root, "packages", "addons");

/** 需要维护 CHANGELOG 的包：宿主、SDK，以及所有带 package.json 的业务插件。 */
const targets = [
  { label: "宿主", dir: join(root, "packages", "shell") },
  { label: "SDK", dir: join(root, "packages", "sdk") },
  ...readdirSync(addonsRoot)
    .filter(function (name) {
      return existsSync(join(addonsRoot, name, "package.json"));
    })
    .sort()
    .map(function (name) {
      return { label: name, dir: join(addonsRoot, name) };
    }),
];

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/u;
const today = new Date();
const todayStamp = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0"),
].join("-");

/** 校验单个包，返回问题列表（空数组表示通过）。 */
function check(target) {
  const problems = [];
  const pkgPath = join(target.dir, "package.json");
  const pkg = JSON.parse(readFileSync(pkgPath, "utf8"));
  const version = pkg.version;
  const file = join(target.dir, "CHANGELOG.md");

  if (!version) {
    problems.push("package.json 缺 version");
  }
  if (!existsSync(file)) {
    problems.push("缺 CHANGELOG.md");
    return { version: version ?? "?", problems: problems };
  }

  const text = readFileSync(file, "utf8");
  const lines = text.split("\n");

  if (!/^# \S/u.test(lines[0] ?? "")) {
    problems.push("首行必须是一级标题");
  }
  if (!text.includes("当前版本：" + version)) {
    problems.push("文件头「当前版本：」不是 " + version);
  }

  const headings = lines
    .map(function (line) {
      return /^## (\d+\.\d+\.\d+) — (\S+)$/u.exec(line);
    })
    .filter(Boolean)
    .map(function (m) {
      return { version: m[1], date: m[2] };
    });

  const current = headings.filter(function (h) {
    return h.version === version;
  });
  if (current.length === 0) {
    problems.push("缺 `## " + version + " — YYYY-MM-DD` 条目");
  }
  if (current.length > 1) {
    problems.push("当前版本 " + version + " 出现 " + current.length + " 次");
  }

  const seen = new Set();
  headings.forEach(function (h) {
    if (seen.has(h.version)) problems.push("版本条目标题重复：" + h.version);
    seen.add(h.version);
    if (!DATE_RE.test(h.date)) {
      problems.push("版本 " + h.version + " 的日期格式不是 YYYY-MM-DD：" + h.date);
      return;
    }
    if (h.date > todayStamp) {
      problems.push("版本 " + h.version + " 的日期在未来：" + h.date);
    }
  });

  return { version: version ?? "?", problems: problems, entries: headings.length };
}

const results = targets.map(function (target) {
  return { target: target, result: check(target) };
});

const failed = results.filter(function (row) {
  return row.result.problems.length > 0;
});

console.log("CHANGELOG 审计：" + results.length + " 个包，今天 " + todayStamp);
results.forEach(function (row) {
  const mark = row.result.problems.length === 0 ? "✓" : "✗";
  const detail =
    row.result.problems.length === 0
      ? "v" + row.result.version + "，" + row.result.entries + " 条版本记录"
      : row.result.problems.join("；");
  console.log("  " + mark + " " + row.target.label.padEnd(10, " ") + detail);
});

if (failed.length > 0) {
  console.error("\nCHANGELOG AUDIT FAIL：" + failed.length + " 个包不一致");
  process.exit(1);
}
console.log("\nCHANGELOG AUDIT PASS");
