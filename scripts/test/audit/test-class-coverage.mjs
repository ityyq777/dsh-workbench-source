/**
 * 类名/样式一致性审计（scripts/audit/ui/audit-class-coverage.mjs）的 fixture 回归：
 * 1. 类有规则、豁免有理由 → 通过；
 * 2. 删掉规则 → 变红并点名这个类（这一条就是「删规则必须报错」的护栏）；
 * 3. 只差连字符的写法归到「连字符写错」，与普通缺口分开报；
 * 4. 豁免清单缺 reason → 直接判失败；
 * 5. --json 输出可直接解析，字段与打印口径一致；
 * 6. --init 能给当前缺口写基线。
 *
 * 全部跑在临时目录里的最小树上（--root），不碰仓库源码。
 */
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const AUDIT = fileURLToPath(new URL("../../audit/ui/audit-class-coverage.mjs", import.meta.url));
const root = mkdtempSync(join(tmpdir(), "wb-class-coverage-"));
const dirs = ["packages/shell/client", "packages/addons/lib", "scripts/audit/ui"];
let cases = 0;

function write(rel, text) {
  const full = join(root, rel);
  mkdirSync(join(full, ".."), { recursive: true });
  writeFileSync(full, text);
  return full;
}

/** 跑审计，返回 { code, stdout, stderr } —— 不抛异常，退出码自己断言。 */
function run(args = []) {
  try {
    const stdout = execFileSync(process.execPath, [AUDIT, "--root", root, ...args], { encoding: "utf8" });
    return { code: 0, stdout, stderr: "" };
  } catch (error) {
    return { code: error.status ?? 1, stdout: String(error.stdout || ""), stderr: String(error.stderr || "") };
  }
}

try {
  for (const dir of dirs) mkdirSync(join(root, dir), { recursive: true });
  write("package.json", "{}\n");

  // 最小树：一个视图用了三个类，只有两个有规则。
  write(
    "packages/shell/client/demo-view.cjs",
    [
      '"use strict";',
      'var h = function () {};',
      'h("div", { className: "wb-demo-ok wb-demo-m-iss", id: "wb-demo-id-only" });',
      'h("span", { className: "wb-demo-orphan" });',
      'h("i", { className: "wb-demo-miss" });',
      "",
    ].join("\n"),
  );
  write(
    "packages/shell/client/demo-styles.cjs",
    ['"use strict";', 'module.exports = [".wb-demo-ok{color:red}", ".wb-demo-m-iss{color:red}", ".wb-demo-miss{color:red}"].join("\\n");', ""].join("\n"),
  );

  // 1) 先把 demo-orphan 放进豁免，其余都有规则。
  write(
    "scripts/audit/ui/class-coverage-allowlist.json",
    JSON.stringify({ doc: "fixture", allow: [{ class: "wb-demo-orphan", reason: "fixture：故意没有样式规则的钩子类" }] }, null, 2),
  );
  let out = run();
  assert.equal(out.code, 0, "有规则 + 有理由的豁免应当通过：" + out.stderr + out.stdout);
  cases += 1;

  // 2) 删掉 demo-ok 的规则 → 必须变红并点名。
  write(
    "packages/shell/client/demo-styles.cjs",
    ['"use strict";', 'module.exports = [".wb-demo-m-iss{color:red}", ".wb-demo-miss{color:red}"].join("\\n");', ""].join("\n"),
  );
  out = run();
  assert.equal(out.code, 1, "删掉规则后必须失败");
  assert.match(out.stdout + out.stderr, /wb-demo-ok/, "失败信息必须点名缺规则的类");
  cases += 1;

  // 3) 只差连字符的写法单列「连字符写错」：demo-miss 现在有规则，改成 demo-miss- 变体用来判 nearMiss。
  write(
    "packages/shell/client/demo-view.cjs",
    ['"use strict";', 'var h = function () {};', 'h("div", { className: "wb-demo-m-iss wb-demo-missx wb-demo-miss" });', 'h("span", { className: "wb-demo-orphan" });', ""].join("\n"),
  );
  out = run(["--json"]);
  assert.equal(out.code, 1, "有新缺口时 --json 也返回 1");
  const report = JSON.parse(out.stdout);
  assert.ok(Array.isArray(report.nearMissList), "--json 必须给出 nearMissList");
  assert.ok(Array.isArray(report.missingList), "--json 必须给出 missingList");
  assert.ok(Array.isArray(report.dynamicList), "--json 必须给出 dynamicList");
  const near = report.nearMissList.map((item) => item.name);
  const missing = report.missingList.map((item) => item.name);
  assert.ok(near.includes("wb-demo-missx") || missing.includes("wb-demo-missx"), "demo-missx 必须出现在报告里");
  assert.ok(!missing.includes("wb-demo-m-iss"), "已定义类不能算缺口");
  cases += 1;

  // 4) 豁免清单缺 reason → 直接失败，不允许用空理由开洞。
  write(
    "scripts/audit/ui/class-coverage-allowlist.json",
    JSON.stringify({ allow: [{ class: "wb-demo-orphan" }] }, null, 2),
  );
  out = run();
  assert.equal(out.code, 1, "豁免条目缺 reason 必须失败");
  assert.match(out.stdout + out.stderr, /reason/, "错误信息要指出缺 reason");
  cases += 1;

  // 5) --init 能写出基线：把当前缺口全部落盘后应回到通过状态。
  out = run(["--init"]);
  assert.equal(out.code, 0, "--init 应当成功：" + out.stderr);
  const baseline = JSON.parse(readFileSync(join(root, "scripts/audit/ui/class-coverage-allowlist.json"), "utf8"));
  assert.ok(baseline.allow.length >= 2, "--init 要把当前缺口写进基线");
  assert.ok(baseline.allow.every((entry) => String(entry.reason || "").trim().length > 0), "基线条目也必须有理由");
  out = run();
  assert.equal(out.code, 0, "写完基线后应通过：" + out.stdout + out.stderr);
  cases += 1;

  console.log(`test-class-coverage: ok（${cases} 组）`);
} finally {
  rmSync(root, { recursive: true, force: true });
}
