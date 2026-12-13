/**
 * 配置项条件展示（condition）契约回归：
 *
 * 1. 声明校验：未知依赖键、自依赖、成环、非法取值、上下文键未登记/取值越界都要在注册期失败；
 * 2. 列表型依赖（stats.sections）：条件值写单个成员，表示「列表里包含它」；
 * 3. 客户端判定：严格相等、数组任一命中、上下文键、未就绪按不满足；
 * 4. 插件声明已迁移：tasks / mail / message / sites / tags 的关键项带上条件，且已透传到宿主声明。
 */
import assert from "node:assert/strict";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { normalizeConfigDecl, validateConfigDecl } from "../../../packages/shell/lib/config/config-center.js";

const ROOT = join(import.meta.dirname, "..", "..", "..");
const Condition = (await import(pathToFileURL(join(ROOT, "packages/shell/client/pages/config/config-condition.cjs")).href)).default;

function decl(items) {
  return { nodes: [{ kind: "group", key: "g", title: "组", children: items }] };
}
function item(key, extra) {
  return Object.assign({
    kind: "item", key, name: key, uiType: "switch", valueType: "boolean", default: false,
  }, extra || {});
}
function expectFail(items, pattern, label) {
  try {
    validateConfigDecl("test-domain", decl(items));
  } catch (error) {
    assert.match(String(error && error.message), pattern, label + "：错误信息应可读，实际 " + error);
    return;
  }
  throw new Error(label + "：应当校验失败但没有");
}

// ① 合法条件通过
validateConfigDecl("test-domain", decl([
  item("a"),
  item("b", { condition: { dependent_config_key: "a", condition_value: true } }),
]));
// ② 未知依赖键
expectFail([item("a"), item("b", { condition: { dependent_config_key: "nope", condition_value: true } })], /未声明的配置项 nope/, "未知依赖键");
// ③ 自依赖
expectFail([item("a", { condition: { dependent_config_key: "a", condition_value: true } })], /不能依赖自己/, "自依赖");
// ④ 成环 a→b→a
expectFail([
  item("a", { condition: { dependent_config_key: "b", condition_value: true } }),
  item("b", { condition: { dependent_config_key: "a", condition_value: true } }),
], /成环/, "成环");
// ⑤ 取值类型不匹配
expectFail([
  item("a", { uiType: "slider", valueType: "number", default: 1, min: 0, max: 10 }),
  item("b", { condition: { dependent_config_key: "a", condition_value: "x" } }),
], /不是 a 的合法取值/, "取值类型不匹配");
// ⑥ 上下文键：合法与非法取值
validateConfigDecl("test-domain", decl([
  item("b", { condition: { dependent_config_key: "cloud.mode", condition_value: ["private", "shared"] } }),
]));
expectFail([item("b", { condition: { dependent_config_key: "cloud.mode", condition_value: "local" } })], /上下文键 cloud\.mode 的非法取值/, "上下文键取值越界");
// ⑦ 未登记的上下文键不能被当作后门
expectFail([item("b", { condition: { dependent_config_key: "other.mode", condition_value: "x" } })], /未声明的配置项 other\.mode/, "未登记上下文键");
// ⑧ 列表型依赖按成员校验
validateConfigDecl("test-domain", decl([
  item("s", {
    uiType: "multiselect", valueType: "string[]", default: [], options: [{ value: "recent", label: "recent" }, { value: "status", label: "status" }],
  }),
  item("n", { uiType: "slider", valueType: "number", default: 1, min: 1, max: 9, condition: { dependent_config_key: "s", condition_value: "recent" } }),
]));
expectFail([
  item("s", { uiType: "multiselect", valueType: "string[]", default: [], options: [{ value: "recent", label: "recent" }] }),
  item("n", { condition: { dependent_config_key: "s", condition_value: "absent" } }),
], /不是 s 的合法成员/, "列表型依赖非法成员");

// ⑨ 客户端判定
assert.equal(Condition.visible({}, { a: 1 }, null), true, "无条件恒展示");
assert.equal(Condition.visible({ condition: { dependent_config_key: "a", condition_value: true } }, { a: true }, null), true);
assert.equal(Condition.visible({ condition: { dependent_config_key: "a", condition_value: true } }, { a: false }, null), false);
assert.equal(Condition.visible({ condition: { dependent_config_key: "a", condition_value: ["x", "y"] } }, { a: "y" }, null), true);
assert.equal(Condition.visible({ condition: { dependent_config_key: "a", condition_value: ["x"] } }, { a: "z" }, null), false);
// 列表值按包含匹配
assert.equal(Condition.visible({ condition: { dependent_config_key: "s", condition_value: "recent" } }, { s: ["status", "recent"] }, null), true);
assert.equal(Condition.visible({ condition: { dependent_config_key: "s", condition_value: "recent" } }, { s: ["status"] }, null), false);
// 上下文键优先，未就绪按不满足
assert.equal(Condition.visible({ condition: { dependent_config_key: "cloud.mode", condition_value: "private" } }, {}, { "cloud.mode": "private" }), true);
assert.equal(Condition.visible({ condition: { dependent_config_key: "cloud.mode", condition_value: "private" } }, {}, {}), false);
// 多条条件 = AND
assert.equal(Condition.visible({ condition: [
  { dependent_config_key: "a", condition_value: true },
  { dependent_config_key: "b", condition_value: 2 },
] }, { a: true, b: 2 }, null), true);
assert.equal(Condition.visible({ condition: [
  { dependent_config_key: "a", condition_value: true },
  { dependent_config_key: "b", condition_value: 2 },
] }, { a: true, b: 3 }, null), false);

// ⑩ 插件声明已迁移：逐项断言声明形状（宿主注册时还会再校验一次）
const MIGRATED = {
  "wb-addon-tasks": { file: "packages/addons/tasks/lib/infra/config.js", items: { "stats.sections": null, "stats.recentDoneLimit": ["stats.sections", "recent"] } },
  "wb-addon-mail": { file: "packages/addons/mail/lib/infra/config.js", items: { "autosync.enabled": null, "autosync.intervalSec": ["autosync.enabled", true], "images.remote": ["display.html", true] } },
  "wb-addon-message": { file: "packages/addons/message/lib/infra/config.js", items: { "sound.enabled": null, "sound.volume": ["sound.enabled", true], "quiet.from": ["quiet.enabled", true] } },
  "wb-addon-sites": { file: "packages/addons/sites/lib/infra/config.js", items: { "stats.staleDays": ["stats.sections", "stale"] } },
  "wb-addon-tags": { file: "packages/addons/tags/lib/infra/config.js", items: { "stats.staleIncludeUnused": ["stats.sections", "stale"] } },
};
for (const [domain, spec] of Object.entries(MIGRATED)) {
  const mod = await import(pathToFileURL(join(ROOT, spec.file)).href);
  const declared = mod.configDecl();
  validateConfigDecl(domain, declared);
  const d = normalizeConfigDecl(domain, declared);
  const byKey = new Map(d.items.map((entry) => [entry.key, entry]));
  for (const [key, expected] of Object.entries(spec.items)) {
    const entry = byKey.get(key);
    assert.ok(entry, domain + " 缺少配置项 " + key);
    if (expected === null) {
      assert.equal(entry.condition, undefined, domain + " 的 " + key + " 不应带条件");
      continue;
    }
    assert.ok(entry.condition, domain + " 的 " + key + " 应声明条件");
    assert.equal(entry.condition.dependent_config_key, expected[0], domain + " 的 " + key + " 依赖键不正确");
    assert.deepEqual(entry.condition.condition_value, expected[1], domain + " 的 " + key + " 条件值不正确");
  }
}

// ⑪ 宿主云端偏好：四项都声明「非仅本机」，间隔额外依赖循环开关（AND）。
const hostPrefs = (await import(pathToFileURL(join(ROOT, "packages/shell/lib/actions/backup-schemes.js")).href)).preferenceItems;
// 分组只是展示文案，按 id 取项，避免调整配置页分组时把这条契约测试一起改红。
const cloudPrefIds = ["cloud.conflictLimit", "cloud.syncOnStartup", "cloud.syncLoopEnabled", "cloud.syncIntervalMinutes"];
const cloudPrefs = hostPrefs.filter((item) => cloudPrefIds.includes(item.id));
assert.equal(cloudPrefs.length, 4, "云端偏好应为 4 项，实际 " + cloudPrefs.length);
for (const item of cloudPrefs) {
  const list = Array.isArray(item.condition) ? item.condition : [item.condition];
  const modeCond = list.find((c) => c && c.dependent_config_key === "cloud.mode");
  assert.ok(modeCond, item.id + " 应声明 cloud.mode 条件");
  assert.deepEqual(modeCond.condition_value, ["private", "shared"], item.id + " 的云端类型条件值不正确");
}
const intervalPref = cloudPrefs.find((item) => item.id === "cloud.syncIntervalMinutes");
assert.ok(Array.isArray(intervalPref.condition), "间隔项应同时受循环开关与云端类型约束");
assert.ok(intervalPref.condition.some((c) => c.dependent_config_key === "cloud.syncLoopEnabled"), "间隔项应保留循环开关条件");

console.log("CONFIG CONDITION TEST PASS：声明校验（未知键/自依赖/成环/取值/上下文/列表成员）、客户端判定、5 个插件声明迁移、宿主云端偏好依赖");
