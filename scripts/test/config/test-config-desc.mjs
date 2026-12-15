/**
 * 配置项说明的质量闸门：说明文字必须是声明方逐条写下的完整文字，而不是表单拼出来的模板。
 *
 * 背景：配置页现在只在名称右侧放一个「说明」入口，点开才显示这一项的多行说明，控件下面
 * 不再有「范围提示」第二处文字。说明书因此必须自给自足——范围、取值影响都要写进正文。
 * 这里按声明本身校验，跑的是真实声明（插件走 import，宿主走源码抽样），不是「源码里有没有某段字」。
 */
import assert from "node:assert/strict";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = new URL("../../../", import.meta.url).pathname;
const ADDONS = join(ROOT, "packages/addons");

/** 空话与模板痕迹：说明要讲行为，不要讲「本项建议保持默认」。 */
const BANNED = [
  "该配置项",
  "本配置项",
  "可根据需要调整",
  "建议保持默认",
  "打开后生效",
  "取值范围：",
  "可选值：",
];

function fail(where, message) {
  assert.fail(where + "：" + message);
}

function checkText(where, text, min, extra) {
  assert.equal(typeof text, "string", where + " 说明必须是字符串");
  const body = text.trim();
  assert.ok(body.length >= min, where + " 说明太短（" + body.length + " < " + min + "）：" + body);
  for (const word of BANNED) {
    assert.ok(!body.includes(word), where + " 说明里出现空话或模板痕迹「" + word + "」");
  }
  if (extra) extra(body);
}

/** 数字项的正文要写出范围：范围仍写在声明里，但用户是从说明里读到的。 */
function numberRule(item, body) {
  const hasMin = item.min !== undefined && item.min !== null && item.min !== "";
  const hasMax = item.max !== undefined && item.max !== null && item.max !== "";
  if (!hasMin || !hasMax) return;
  assert.ok(body.includes(String(item.min)), item.id + " 说明里没写最小值 " + item.min);
  assert.ok(body.includes(String(item.max)), item.id + " 说明里没写最大值 " + item.max);
}

const pluginFiles = readdirSync(ADDONS)
  .map((name) => {
    const base = join(ADDONS, name, "lib");
    try {
      if (statSync(base).isDirectory()) {
        for (const candidate of [join(base, "config.js"), join(base, "infra", "config.js")]) {
          try {
            if (statSync(candidate).isFile()) return { name, file: candidate };
          } catch {}
        }
      }
    } catch {}
    return null;
  })
  .filter(Boolean);

assert.ok(pluginFiles.length >= 12, "应能发现至少 12 个插件的配置声明，实际 " + pluginFiles.length);

let plugins = 0;
let items = 0;
for (const { name, file } of pluginFiles) {
  const mod = await import(pathToFileURL(file).href);
  // 各插件导出形状不一：有的给 CONFIG_NODES 全量节点，有的只导 CONFIG_ITEMS。
  // 声明是树（分组带 children），配置项是叶子；导出 CONFIG_ITEMS 的插件直接用投影。
  const collectItems = (list, out) => {
    for (const node of list) {
      if (node.kind === "group") collectItems(node.children || [], out);
      else out.push(node);
    }
    return out;
  };
  const rows = Array.isArray(mod.CONFIG_ITEMS)
    ? mod.CONFIG_ITEMS
    : Array.isArray(mod.CONFIG_NODES)
      ? collectItems(mod.CONFIG_NODES, [])
      : null;
  assert.ok(rows, name + " 必须导出 CONFIG_ITEMS 或 CONFIG_NODES");
  plugins += 1;
  items += rows.length;
  for (const item of rows) {
    const where = name + " " + item.id;
    checkText(where + " hintZh", item.hintZh, 60, (body) => numberRule(item, body));
    checkText(where + " hintEn", item.hintEn, 80);
    assert.ok(item.hintZh !== item.zh, where + " 说明不能只是标题的复读");
  }
}
assert.ok(plugins >= 12, "插件声明数不足：" + plugins);
assert.ok(items >= 100, "配置项总数不足：" + items);

/* ---------- 宿主：配置项说明与备份偏好说明 ---------- */
// 宿主声明是 TypeScript 源码，这里只抽样校验文案字段（条目结构与渲染由 test-host-data 覆盖）。
function hostDescriptions(file) {
  const source = readFileSync(file, "utf8");
  // 文件里先把范围/默认值声明成常量，再用字符串拼接写说明；这里把它们还原成真实文案。
  const consts = new Map();
  const constRe = /\bconst\s+([A-Za-z_$][\w$]*)\s*=\s*(-?\d+(?:\.\d+)?|"(?:[^"\\]|\\.)*")/g;
  let constMatch = null;
  while ((constMatch = constRe.exec(source)) !== null) {
    const raw = constMatch[2];
    consts.set(constMatch[1], raw.startsWith('"') ? raw.slice(1, -1) : raw);
  }
  const found = [];
  const lines = source.split("\n");
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index];
    const head = /\b(?:description|desc)\s*:\s*/.exec(line);
    if (!head) continue;
    let expression = line.slice(head.index + head[0].length).trim();
    // 类型声明（`: string;`）不算说明。
    if (!/^["`]|^[A-Za-z_$]/.test(expression)) continue;
    if (/^(string|boolean|number)\b/.test(expression)) continue;
    // 说明可能跨行、用 + 拼接，一直读到表达式结束。
    let guard = 0;
    while (/[+]$/.test(expression) && index + 1 < lines.length && guard < 20) {
      index += 1;
      expression += "\n" + lines[index].trim();
      guard += 1;
    }
    // 只读表达式本身：字符串字面量、数字、以及文件里声明的常量，遇到下个属性就停。
    let pos = 0;
    let text = "";
    for (let step = 0; step < 64; step += 1) {
      const rest = expression.slice(pos);
      const literal = /^\s*"((?:[^"\\]|\\.)*)"/.exec(rest);
      const number = /^\s*-?\d+(?:\.\d+)?/.exec(rest);
      const identifier = /^\s*[A-Za-z_$][\w$]*/.exec(rest);
      let piece = null;
      if (literal) {
        piece = literal[1];
        pos += literal[0].length;
      } else if (number) {
        piece = number[0].trim();
        pos += number[0].length;
      } else if (identifier) {
        // 常量可能来自 import，取不到就把位置留空，继续读后面的字面量。
        piece = consts.has(identifier[0].trim()) ? consts.get(identifier[0].trim()) : "";
        pos += identifier[0].length;
      } else {
        break;
      }
      text += piece;
      const plus = /^\s*\+/.exec(expression.slice(pos));
      if (!plus) break;
      pos += plus[0].length;
    }
    text = text.replace(/\\n/g, "\n").replace(/\\"/g, '"');
    if (text) found.push(text);
  }
  return found;
}

// 宿主配置项已按域拆到 actions/host/host-config-decls-*.ts（host-config-items.ts 只做装配门面），
// 说明文字全部落在这些声明文件里；这里按声明顺序逐个读，口径与拆分前一致：
// 只读声明、不读门面与取值逻辑（取值逻辑里的 label 拼接不是说明文字）。
const HOST_DECL_FILES = ["host-config-decls-pages.ts", "host-config-decls-store.ts", "host-config-decls-cloud.ts"];
const HOST_ACTION_DIR = join(ROOT, "packages/shell/src/actions/host");
const hostItems = HOST_DECL_FILES.flatMap((name) => hostDescriptions(join(HOST_ACTION_DIR, name)));
const hostPrefs = hostDescriptions(join(ROOT, "packages/shell/src/actions/backup-schemes.ts"));
assert.ok(hostItems.length >= 25, "宿主配置项说明应有 25 条以上，实际 " + hostItems.length);
assert.ok(hostPrefs.length >= 5, "备份偏好说明应有 5 条以上，实际 " + hostPrefs.length);
hostItems.forEach((text, index) => checkText("宿主配置项#" + (index + 1), text, 60));
hostPrefs.forEach((text, index) => checkText("备份偏好#" + (index + 1), text, 60));

console.log(
  "CONFIG DESC TEST PASS：插件声明 " + plugins + " 个 / " + items + " 条，宿主 " + (hostItems.length + hostPrefs.length) + " 条",
);
