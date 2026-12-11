/**
 * 窄档 / 紧凑档配置页「目录分组」的用例（不启动 DSH）。
 *
 * 背景：窄屏配置页的目录里曾经有一组「数据与备份」，组头下只有一行「备份与导入」，
 * 而同一屏的顶栏右上也挂着同名主按钮——同一个入口出现两次，还多花一组高度；
 * 紧凑档又把「宿主配置」装进一个标题叫「数据与备份」的组里，名不副实。
 *
 * 这里不比对源码字串，而是直接断言三档壳用来渲染目录的数据：
 *  1) 窄档目录只有「插件配置」「宿主」两组，没有备份组，也没有只剩一行的组；
 *  2) 紧凑档目录同理，且组标题取真实职责名（config_host），不再取备份分组文案；
 *  3) 两档顶栏仍然只有一个备份主按钮，回调确实触发备份面板（唯一入口）；
 *  4) 已无引用的文案键从 locale 中英两份一起删掉，仍被顶栏使用的保留。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Narrow = require("../../../packages/shell/client/settings-narrow.cjs");
const Compact = require("../../../packages/shell/client/settings-compact.cjs");
const Parts = require("../../../packages/shell/client/settings-parts.cjs");
const PAGE_LOCALE = require("../../../packages/shell/client/pages-locale.cjs");

const t = (key) => key;

const domains = [
  { key: "wb-addon-tasks", host: false, label: "tasks", hint: "wb-addon-tasks", meta: "默认", badge: 2 },
  { key: "wb-addon-mail", host: false, label: "mail", hint: "wb-addon-mail", meta: "默认", badge: 0 },
];
const hostEntry = [{ key: "wb-shell", host: true, label: "宿主", hint: "审计、数据备份与云端同步", meta: "", badge: 1 }];

// ── 1. 窄档目录：只有插件配置与宿主两组 ──
const narrow = Narrow.narrowGroups(t, domains, hostEntry);
assert.deepEqual(narrow.map((g) => g.key), ["plugins", "host"], "窄档目录应只剩「插件配置」「宿主」两组");
assert.deepEqual(
  narrow.map((g) => g.title),
  ["config_plugins_group", "config_host"],
  "窄档组标题必须取真实职责文案，不能再用备份分组文案",
);
assert.equal(narrow[0].entries, domains, "插件配置组必须原样带上业务域条目");
assert.equal(narrow[1].entries, hostEntry, "宿主组必须原样带上宿主条目");
assert.ok(
  narrow.every((g) => g.entries.length > 0),
  "目录里不允许出现空组或只剩占位的组（settings-parts 的 directory 直接按组渲染组头）",
);
assert.ok(
  !narrow.some((g) => g.key === "backup" || g.entries.some((e) => e.key === "backup")),
  "窄档目录里不能再有备份入口，否则与顶栏主按钮重复",
);

// ── 2. 紧凑档目录：同样两组，组标题要求真实职责名 ──
const compact = Compact.compactGroups(t, domains, hostEntry);
assert.deepEqual(compact.map((g) => g.key), ["common", "plugins"], "紧凑档目录两组：宿主 + 插件配置");
assert.equal(compact[0].title, "config_host", "紧凑档装宿主配置的组必须叫「宿主」一类真实职责名");
assert.equal(compact[1].title, "config_plugins_group", "插件配置组标题保持不变");
assert.ok(
  !compact.some((g) => g.entries.some((e) => e.key === "backup")),
  "紧凑档目录里不能再有备份行（顶栏已有主按钮）",
);
// 紧凑档行只留标题与徽标，不再重复副标题；但徽标与键必须保留，否则点不进对应面板。
assert.deepEqual(compact[0].entries[0], { key: "wb-shell", label: "宿主", meta: "", badge: 1 }, "紧凑档宿主行必须保留 key 与徽标");
assert.equal(compact[1].entries.length, domains.length, "紧凑档插件配置行数必须与业务域数一致");

// ── 3. 顶栏：两档都只有一个备份主按钮，且真的打开备份面板 ──
for (const [name, mod] of [["窄档", Narrow.settingsNarrow], ["紧凑档", Compact.settingsCompact]]) {
  assert.equal(typeof mod, "function", name + "必须导出壳组件");
}
let opened = 0;
const actions = Parts.topActions(t, () => { opened += 1; });
assert.equal(actions.length, 1, "顶栏只允许一个备份主按钮");
assert.equal(actions[0].key, "backup", "顶栏备份按钮的 key 必须保持 backup");
assert.equal(actions[0].primary, true, "备份按钮仍是顶栏主按钮");
assert.equal(actions[0].label, "config_backup_entry", "备份按钮文案键保持不变");
actions[0].onPress();
assert.equal(opened, 1, "顶栏按钮必须直接触发备份面板，不再经过目录分支");

// ── 4. 文案：删掉的键在中英两份里都不存在，仍在用的保留 ──
for (const lang of ["zh", "en"]) {
  const copy = PAGE_LOCALE[lang];
  assert.ok(copy, "pages-locale 必须有 " + lang + " 一份");
  assert.equal(copy.config_backup_group, undefined, lang + "：备份分组文案已无引用，应一并删除");
  assert.equal(copy.config_backup_entry_hint, undefined, lang + "：备份入口副文案已无引用，应一并删除");
  assert.ok(copy.config_backup_entry, lang + "：顶栏仍在用 config_backup_entry，不能删");
  assert.ok(copy.config_plugins_group, lang + "：插件配置组标题仍在用，不能删");
}

console.log("test-host-settings-groups: ok");
