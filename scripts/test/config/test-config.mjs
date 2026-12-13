/**
 * 跨插件配置契约回归：11 个业务插件里声明了配置项的 7 个域，都要把配置交给宿主统一配置中心。
 *
 * 旧的用例验证的是「插件自己建 <domain>_config_scheme 表、自己管方案与覆盖项」，
 * 那套实现已经在 0.18.0 一次性下线（按用户拍板不做双写过渡），所以本脚本改为验证新契约：
 *
 * 1. 每个域的 configDecl() 都能被宿主 validateConfigDecl 接受（分组、控件、默认值、选项都合法）；
 * 2. 声明项数量与旧配置项数量一致，key 不重复，select/multiselect 必须带 options；
 * 3. 插件源码里不再出现旧配置表（CREATE TABLE / SELECT / 同步 / 备份声明全部不得残留）；
 * 4. 各插件不再注册 <domain>.configGet/configSet 等兼容 action（0.19.x 起彻底移除），
 *    配置与方案统一由宿主 wb.configCenter* 提供（读写用例见 test-host-config.mjs）。
 *
 * 单域更细的取值、缓存与 action 用例在 scripts/test-host-config.mjs 与各插件的
 * scripts/test-<plugin>-config.mjs / test-<plugin>.mjs 里，这里只守跨插件的统一契约。
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { normalizeConfigDecl, validateConfigDecl } from "../../../packages/shell/lib/config/config-center.js";

function assert(cond, msg) { if (!cond) throw new Error("ASSERT: " + msg); }

const ROOT = join(import.meta.dirname, "..", "..", "..");

/** 声明了配置的域：域 id、配置模块、旧配置表名、原配置项数量下限。 */
const DOMAINS = [
  { domain: "wb-addon-tasks", mod: "packages/addons/tasks/lib/infra/config.js", table: "task_config_scheme", minItems: 15 },
  { domain: "wb-addon-tags", mod: "packages/addons/tags/lib/infra/config.js", table: "tag_config_scheme", minItems: 8 },
  { domain: "wb-addon-sites", mod: "packages/addons/sites/lib/infra/config.js", table: "site_config_scheme", minItems: 8 },
  { domain: "wb-addon-storage", mod: "packages/addons/storage/lib/infra/config.js", table: "storage_config_scheme", minItems: 5 },
  { domain: "wb-addon-mail", mod: "packages/addons/mail/lib/infra/config.js", table: "mail_config_scheme", minItems: 5 },
  { domain: "wb-addon-message", mod: "packages/addons/message/lib/infra/config.js", table: "message_config_scheme", minItems: 3 },
  { domain: "wb-addon-danmaku", mod: "packages/addons/danmaku/lib/config.js", table: "danmaku_config_scheme", minItems: 3 },
];

const LEGACY_ACTIONS = ["configGet", "configSet", "configReset", "configOptions",
  "configSchemeCreate", "configSchemeRename", "configSchemeDelete", "configSchemeActivate"];

const UI_TYPES = new Set(["switch", "slider", "input", "textarea", "select", "multiselect", "modules"]);

const report = [];
for (const entry of DOMAINS) {
  const mod = await import(join(ROOT, entry.mod));
  assert(typeof mod.configDecl === "function", entry.domain + " 必须导出 configDecl()");

  const declared = mod.configDecl();
  // 1. 宿主校验器是唯一裁判：分组、控件类型、默认值、选项、范围约束都在这里拦。
  validateConfigDecl(entry.domain, declared);
  // 2. 归一化后按扁平索引核对：顺序就是声明树的深度优先顺序。
  const decl = normalizeConfigDecl(entry.domain, declared);

  assert(Array.isArray(decl.groups) && decl.groups.length > 0, entry.domain + " 至少一个分组");
  assert(Array.isArray(decl.items) && decl.items.length >= entry.minItems,
    entry.domain + " 配置项不少于 " + entry.minItems + "，实际 " + decl.items.length);

  // 1.1 分组层级：parent 必须指向存在的分组、不能自指、链上不能成环（宿主 register 会拦，
  // 这里再守一遍，避免某个插件把声明改坏后要等到装进 profile 才发现）。
  const groupKeys = new Set(decl.groups.map((g) => g.key));
  assert(groupKeys.size === decl.groups.length, entry.domain + " 的分组 key 有重复");
  for (const group of decl.groups) {
    if (!group.parent) continue;
    assert(groupKeys.has(group.parent), entry.domain + " 的分组 " + group.key + " 指向不存在的上级 " + group.parent);
    assert(group.parent !== group.key, entry.domain + " 的分组 " + group.key + " 以自己为上级");
    const trail = new Set();
    let cursor = group.parent;
    while (cursor) {
      assert(!trail.has(cursor), entry.domain + " 的分组 " + group.key + " 的上级链成环：" + cursor);
      trail.add(cursor);
      const up = decl.groups.find((g) => g.key === cursor);
      cursor = up && up.parent;
    }
  }

  const keys = new Set();
  for (const item of decl.items) {
    assert(typeof item.key === "string" && item.key, entry.domain + " 的配置项缺 key");
    assert(!keys.has(item.key), entry.domain + " 的配置项 key 重复：" + item.key);
    keys.add(item.key);
    assert(typeof item.name === "string" && item.name, entry.domain + " 的 " + item.key + " 缺中文名");
    assert(item.default !== undefined, entry.domain + " 的 " + item.key + " 缺默认值（面板会渲染成空控件）");
    assert(UI_TYPES.has(item.uiType), entry.domain + " 的 " + item.key + " uiType 不合法：" + item.uiType);
    assert(decl.groups.some((g) => g.key === item.group), entry.domain + " 的 " + item.key + " 指向不存在的分组");
    if (item.uiType === "select" || item.uiType === "multiselect") {
      assert(Array.isArray(item.options) && item.options.length > 0,
        entry.domain + " 的 " + item.key + " 是枚举控件，必须带 options");
      const group = decl.groups.find((g) => g.key === item.group);
      assert(group, entry.domain + " 的 " + item.key + " 分组缺失");
    }
    if (item.uiType === "slider") {
      assert(typeof item.min === "number" && typeof item.max === "number",
        entry.domain + " 的 " + item.key + " 是滑块，必须声明 min/max");
      assert(item.min <= item.default && item.default <= item.max,
        entry.domain + " 的 " + item.key + " 默认值不在 min/max 之间");
    }
  }

  // 2. 旧配置表必须彻底消失：建表、读写、同步声明、备份声明都不许留。
  const files = entry.mod.endsWith("lib/config.js")
    ? [entry.mod, entry.mod.replace(/lib\/config\.js$/, "lib/index.js")]
    : [entry.mod, entry.mod.replace(/lib\/infra\/config\.js$/, "lib/index.js")];
  for (const rel of files) {
    const text = readFileSync(join(ROOT, rel), "utf8");
    assert(!new RegExp("CREATE TABLE[^\\n]*" + entry.table).test(text),
      rel + " 仍在建旧配置表 " + entry.table);
    assert(!new RegExp("FROM " + entry.table).test(text), rel + " 仍在读旧配置表 " + entry.table);
    assert(!new RegExp("INTO " + entry.table).test(text), rel + " 仍在写旧配置表 " + entry.table);
  }
  for (const rel of [files[1], entry.mod.replace(/lib\/(infra\/)?config\.js$/, "lib/infra/sync.js"), entry.mod.replace(/lib\/(infra\/)?config\.js$/, "lib/infra/backup.js")]) {
    let text;
    try { text = readFileSync(join(ROOT, rel), "utf8"); } catch { continue; }
    assert(!new RegExp('name: "' + entry.table + '"').test(text),
      rel + " 仍把旧配置表写进同步/备份声明");
  }

  // 3. 兼容 action 必须彻底移除：源码里不再出现 <short>.configGet/configSet 等旧名字。
  const short = entry.domain.replace("wb-addon-", "");
  const actionSources = [join(ROOT, files[0]), join(ROOT, files[1]),
    join(ROOT, entry.mod.replace(/lib\/(infra\/)?config\.js$/, "lib/actions/config.js"))].filter((p) => {
    try { readFileSync(p); return true; } catch { return false; }
  });
  const actionText = actionSources.map((p) => readFileSync(p, "utf8")).join("\n");
  for (const verb of LEGACY_ACTIONS) {
    assert(!actionText.includes(short + "." + verb),
      entry.domain + " 仍在注册已下线的兼容 action " + short + "." + verb);
  }

  report.push({
    domain: entry.domain,
    groups: decl.groups.length,
    items: decl.items.length,
    switches: decl.items.filter((i) => i.uiType === "switch").length,
    sliders: decl.items.filter((i) => i.uiType === "slider").length,
    selects: decl.items.filter((i) => i.uiType === "select" || i.uiType === "multiselect").length,
  });
}

console.log("CONFIG CONTRACT TEST PASS", { domains: report.length, detail: report });
