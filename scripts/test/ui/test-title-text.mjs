/**
 * title-text.cjs 验收 + 宿主「不许把本地化标题对象直接当子节点渲染」的源码守卫。
 *
 * 背景（2026-12-06 事故）：插件可以声明 `title: { zh, en }`（工资记录、日程等工作台域），
 * 宿主若直接把它塞进 React children 就会抛
 * 「Minified React error #31: object with keys {zh, en}」，导致 main 插槽整块 crash、
 * 工作台首页白屏，而服务端一切正常。这里既测取值函数，也拦住回退写法。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const { pickTitle } = await import(join(ROOT, "packages/shell/client/parts/title-text.cjs")).then((m) => m.default || m);

// 1) 取值语义
assert.equal(pickTitle("任务", "zh"), "任务", "字符串原样返回");
assert.equal(pickTitle({ zh: "工资记录", en: "Records" }, "zh"), "工资记录");
assert.equal(pickTitle({ zh: "工资记录", en: "Records" }, "en"), "Records");
assert.equal(pickTitle({ zh: "工资记录" }, "en"), "工资记录", "缺语言时退回 zh");
assert.equal(pickTitle({ en: "Records" }, "zh"), "Records", "只有 en 时退回 en");
assert.equal(pickTitle(null, "zh"), "", "空值返回空串");
assert.equal(pickTitle(undefined, "zh"), "", "undefined 返回空串");
assert.equal(pickTitle(42, "zh"), "", "非字符串非对象返回空串");

// 2) 源码守卫：宿主渲染层不许把 `.title` 直接当子节点/拼进字符串
const SELF = "packages/shell/client/parts/title-text.cjs";
function walk(dir, out) {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) {
      if (name === "node_modules") continue;
      walk(full, out);
    } else if (name.endsWith(".cjs")) {
      out.push(full);
    }
  }
  return out;
}

// 允许直接用的例外：这里拿到的是已经归一过的字符串（view-tabs 走 pickTitle、homeCategories 已归一）。
const offenders = [];
for (const file of walk(join(ROOT, "packages/shell/client"), [])) {
  const rel = relative(ROOT, file).split("\\").join("/");
  if (rel === SELF) continue;
  const lines = readFileSync(file, "utf8").split("\n");
  lines.forEach((line, index) => {
    if (line.trim().startsWith("//")) return;
    if (line.includes("pickTitle")) return;
    // 直接把某个 xxx.title 交给 JSX children，或把它拼进用户可见文案
    // 四种踩过的写法：直接当子节点、放进 children 数组、被 `|| 默认值` 兜底、拼进字符串。
    const titleExpr = /[A-Za-z_$][\w.$]*\.title\b/;
    const risky =
      /children:\s*[A-Za-z_$][\w.$]*\.title\s*[,}]/.test(line) ||
      /children:\s*\[[^\]]*[A-Za-z_$][\w.$]*\.title\b/.test(line) ||
      (titleExpr.test(line) && /\|\(/.test(line.replace(/\|\|/g, "|("))) ||
      /"\s*[^"'`]*["'`]\s*\+\s*[A-Za-z_$][\w.$]*\.title\b/.test(line) ||
      /\b[A-Za-z_$][\w.$]*\.title\s*\+\s*["'`]/.test(line);
    if (risky) offenders.push(`${rel}:${index + 1} ${line.trim()}`);
  });
}
assert.deepEqual(offenders, [], `宿主渲染层必须先用 pickTitle 归一标题：\n${offenders.join("\n")}`);

console.log("✓ title-text：取值语义 9 项 + 宿主渲染层源码守卫通过");
