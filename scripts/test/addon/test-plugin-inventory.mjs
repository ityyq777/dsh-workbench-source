/**
 * 插件清单一致性：目录里的插件与各处清单必须严丝合缝。
 *
 * 背景：清单原来各写各的（12 项 / 13 项 / 14 段文案），`devtools` 明明在 `lib/index.js`
 * 里 `registerDomain()` 注册了业务域，却被 6 个「12 项」清单排除——它的域从来没进过
 * domain/action 审计。清单少一项不会报错，只会静默漏审，所以这里把「目录即事实」钉住。
 *
 * 三档判据（都只看文件系统与源码里的真实调用，不经过 listAddons 的实现）：
 *   - 客户端构建集合：有 `client/client.src.cjs`；
 *   - 数据层集合：有 `lib/db/db.js`；
 *   - 业务域审计集合：`lib/index.js` 里真的调用了 `registerDomain(`，或 manifest 显式声明
 *     `wb.addon.domain === true`。
 *
 * 另外核对 stage-release 的发布文案：每个带 package.json 的插件都要有一段 ADDON_META，
 * 也不许留下已删插件的幽灵条目。文案内容不在这里校验（它本来就是给人读的）。
 */
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { ADDONS_ROOT, ROOT, listAddonNames } from "../../shared/addons.mjs";

/** `lib/index.js` 里真的调用了 registerDomain(...) 才算注册了业务域（只写注释不算）。 */
const REGISTER_DOMAIN = /\bregisterDomain\s*\(/;

function readManifest(name) {
  return JSON.parse(readFileSync(join(ADDONS_ROOT, name, "package.json"), "utf8"));
}

/** 目录即事实：带 package.json 的插件目录（`lib/` 是共享库，不是插件）。 */
const dirs = readdirSync(ADDONS_ROOT, { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .filter((name) => name !== "lib" && existsSync(join(ADDONS_ROOT, name, "package.json")))
  .sort();

// 独立重算三档判据：判据哪天漂了，这里先红，而不是等某个插件静默漏审。
const expectClient = dirs.filter((name) => existsSync(join(ADDONS_ROOT, name, "client", "client.src.cjs")));
const expectDb = dirs.filter((name) => existsSync(join(ADDONS_ROOT, name, "lib", "db", "db.js")));
const expectManifest = dirs.filter((name) => Boolean(readManifest(name).wb?.addon));
const expectDomain = dirs.filter((name) => {
  if (readManifest(name).wb?.addon?.domain === true) return true;
  const indexFile = join(ADDONS_ROOT, name, "lib", "index.js");
  return existsSync(indexFile) && REGISTER_DOMAIN.test(readFileSync(indexFile, "utf8"));
});

const listDiff = (actual, expected) => {
  const missing = expected.filter((name) => actual.indexOf(name) < 0);
  const extra = actual.filter((name) => expected.indexOf(name) < 0);
  return (missing.length ? "缺 " + missing.join("、") : "") +
    (missing.length && extra.length ? "；" : "") +
    (extra.length ? "多 " + extra.join("、") : "");
};

assert.deepEqual(listAddonNames({ withClient: true }), expectClient,
  "客户端构建集合与目录不一致（" + listDiff(listAddonNames({ withClient: true }), expectClient) +
  "）：带 client/client.src.cjs 的插件必须进 build-addon-clients 与插槽审计");
assert.deepEqual(listAddonNames({ withDb: true }), expectDb,
  "数据层集合与目录不一致（" + listDiff(listAddonNames({ withDb: true }), expectDb) +
  "）：有 lib/db/db.js 的插件必须进结构列审计与表持久性测试");
assert.deepEqual(listAddonNames({ withManifest: true }), expectManifest,
  "业务插件集合与目录不一致（" + listDiff(listAddonNames({ withManifest: true }), expectManifest) +
  "）：只有声明了 wb.addon 的包才进 profile");
assert.deepEqual(listAddonNames({ withDomain: true }), expectDomain,
  "业务域审计集合与目录不一致（" + listDiff(listAddonNames({ withDomain: true }), expectDomain) +
  "）：注册了业务域的插件必须进 audit-actions / audit-domains / audit-cycles");

// 用真实事故当绊线：devtools 注册了业务域，曾经被「12 项」清单漏掉一整个审计轮次。
assert.ok(listAddonNames({ withDomain: true }).includes("devtools"),
  "devtools 在 lib/index.js 里 registerDomain 了真实业务域，必须留在域审计集合里");
// 兼容保留包 automation 没有 wb.addon、没有客户端，不该被任何需要真能力的集合收进来。
assert.ok(!listAddonNames({ withManifest: true }).includes("automation"),
  "automation 是兼容保留包（没有 wb.addon），不该进业务插件口径");
assert.ok(!listAddonNames({ withClient: true }).includes("automation"),
  "automation 没有客户端，不该进客户端构建集合");

// ── 发布文案：ADDON_META 与实际包集合一致 ───────────────────────────────────
// stage-release.mjs 是「一执行就发布」的脚本，不能 import 取数据，所以只解析它的
// 顶层 key（固定两空格缩进 + `: {`），不碰文案正文。
const stageFile = join(ROOT, "scripts/build/stage-release.mjs");
const stageSource = readFileSync(stageFile, "utf8");
const start = stageSource.indexOf("const ADDON_META = {");
const end = stageSource.indexOf("\n};\n", start);
assert.ok(start >= 0 && end > start, "stage-release.mjs 里找不到 ADDON_META 声明");
const registered = [...stageSource.slice(start, end).matchAll(/^ {2}([a-z0-9-]+): \{$/gm)].map((m) => m[1]);

const unregistered = dirs.filter((name) => registered.indexOf(name) < 0);
const vanished = registered.filter((name) => dirs.indexOf(name) < 0);
assert.deepEqual(unregistered, [],
  "这些插件还没有发布文案（stage-release 会直接失败）：" + unregistered.join("、") +
  "；请在 scripts/build/stage-release.mjs 的 ADDON_META 补一段");
assert.deepEqual(vanished, [],
  "ADDON_META 里还有已删除插件的条目：" + vanished.join("、") + "；请同步删除");

console.log("PLUGIN INVENTORY PASS", {
  目录: dirs.length,
  声明wbAddon: expectManifest.length,
  有客户端: expectClient.length,
  有数据层: expectDb.length,
  注册业务域: expectDomain.length,
  发布文案: registered.length,
});
