// 同步进度页的逐表增删改展示：口径文案、失败表「—」、汇总回退、中英文齐全、构建产物接线。
// 只测纯渲染函数与文案，不启动宿主；引擎侧统计由 scripts/test-sync-compare.mjs 覆盖。
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const require = createRequire(import.meta.url);
const ROOT = process.cwd();

function load(lang) {
  delete require.cache[require.resolve("../../../packages/shell/client/locale/locale.cjs")];
  delete require.cache[require.resolve("../../../packages/shell/client/chrome/system-tabs.cjs")];
  const locale = require("../../../packages/shell/client/locale/locale.cjs");
  const pack = locale[lang] ?? locale.zh;
  const t = (key) => pack[key] ?? key;
  const jsx = {
    jsx: (type, props) => ({ type, props: props ?? {} }),
    jsxs: (type, props) => ({ type, props: props ?? {} }),
  };
  const React = { useState: (v) => [v, () => {}], useEffect: () => {}, useMemo: (f) => f(), useRef: (v) => ({ current: v }),
    // store 订阅走 useSyncExternalStore：桩里直接读快照。
    useSyncExternalStore: (_sub, get) => get() };
  const mod = require("../../../packages/shell/client/chrome/system-tabs.cjs")(React, jsx);
  return { t, mod, locale };
}

const zh = load("zh");
const en = load("en");

// 1) 成功表：三连数字按「增/改/删」顺序，title 用中文说清每一项
{
  const cell = zh.mod.deltaCell({ jsx: (type, props) => ({ type, props }) }, zh.t,
    { inserted: 2, updated: 1, deleted: 3 }, "rows");
  assert.equal(cell.props.children, "2/1/3", "应按增/改/删顺序显示数字");
  assert.equal(cell.props.className, "wb-sync-delta");
  assert.match(cell.props.title, /新增 2 · 修改 1 · 删除 3/, "title 应写清三项，实际 " + cell.props.title);
  assert.doesNotMatch(cell.props.title, /整体策略/, "行级表不应带整体口径说明");
}

// 2) 失败表：没有统计就显示「—」，不能显示成 0/0/0
{
  const cell = zh.mod.deltaCell({ jsx: (type, props) => ({ type, props }) }, zh.t, undefined, "rows");
  assert.equal(cell.props.children, "—", "失败表应显示「—」");
  assert.equal(cell.props.title, "", "没有统计时不应编造 title");
}

// 3) 整体策略表：同一组数字是差异行数，title 必须说明口径
{
  const cell = zh.mod.deltaCell({ jsx: (type, props) => ({ type, props }) }, zh.t,
    { inserted: 1, updated: 0, deleted: 0 }, "whole");
  assert.match(cell.props.title, /整体策略/, "整体策略表应说明统计口径，实际 " + cell.props.title);
}

// 4) 汇总：引擎给的合计优先；老进度没有合计时按成功表求和，失败表不计入
{
  const direct = zh.mod.deltaTotals({ local: { inserted: 1, updated: 0, deleted: 0 }, remote: { inserted: 0, updated: 2, deleted: 0 }, tables: [] });
  assert.equal(zh.mod.deltaText(direct.local), "1/0/0");
  assert.equal(zh.mod.deltaText(direct.remote), "0/2/0");

  const summed = zh.mod.deltaTotals({
    tables: [
      { name: "a", ok: true, local: { inserted: 1, updated: 1, deleted: 0 }, remote: { inserted: 0, updated: 0, deleted: 1 } },
      { name: "b", ok: true, local: { inserted: 0, updated: 2, deleted: 1 }, remote: { inserted: 3, updated: 0, deleted: 0 } },
      { name: "c", ok: false },
    ],
  });
  assert.equal(zh.mod.deltaText(summed.local), "1/3/1", "成功表求和，失败表不计入");
  assert.equal(zh.mod.deltaText(summed.remote), "3/0/1");
}

// 5) 中英文案齐全：新增/修改/删除、口径说明、汇总标题都不能只写一种语言
{
  for (const [lang, pack] of [["zh", zh.locale.zh], ["en", zh.locale.en]]) {
    for (const key of ["sync_delta_hint", "sync_delta_summary", "sync_added", "sync_updated", "sync_deleted", "sync_tree_delta"]) {
      assert.ok(pack[key], lang + " 缺少文案 " + key);
    }
  }
  const cellEn = en.mod.deltaCell({ jsx: (type, props) => ({ type, props }) }, en.t,
    { inserted: 4, updated: 5, deleted: 6 }, "row");
  assert.match(cellEn.props.title, /inserted 4 · updated 5 · deleted 6/, "英文 title 应使用英文项名，实际 " + cellEn.props.title);
}

// 6) 构建产物接线：页面确实渲染汇总行与逐表三连，且进度字段名没被写错
{
  const client = readFileSync(resolve(ROOT, "packages/shell/client/client.js"), "utf8");
  assert.match(client, /wb-sync-deltas/, "构建产物应包含逐表统计容器");
  assert.match(client, /sync_delta_hint/, "构建产物应包含口径说明文案");
  assert.match(client, /wb-sync-delta-sum/, "构建产物应包含顶部汇总行");
  // 逐表渲染 0.27 起搬进 sync-panel.cjs：面板按表对账，字段名照样不许写错。
  const panelSrc = readFileSync(resolve(ROOT, "packages/shell/client/pages/account/sync-panel.cjs"), "utf8");
  assert.match(panelSrc, /entry\.local/, "逐表渲染应读进度里的 local 字段");
  assert.match(panelSrc, /entry\.remote/, "逐表渲染应读进度里的 remote 字段");
  // 0.27.1 起改成表格 + 分色数字：三类数字各一粒胶囊，表头列固定，不再用箭头和斜杠。
  assert.match(panelSrc, /wb-sync-num/, "逐表数字应走分色胶囊");
  assert.match(panelSrc, /wb-sync-thead/, "逐表对账应有固定表头");
  assert.ok(!/↑/.test(panelSrc), "逐表行不应再用上箭头表示本机侧变更");
  assert.ok(!/↓/.test(panelSrc), "逐表行不应再用下箭头表示云端侧变更");
  // 列名按「变更落在哪一侧」：本机变更取引擎 remote（拉到本机），云端变更取 local（推进云端），
  // 两侧方向相反，写反了会把「云端新增」显示成本机新增。
  assert.match(panelSrc, /entry\.remote : null, entryKind\(entry\), "device"/, "本机变更列应读 remote 并标 device 口径");
  assert.match(panelSrc, /entry\.local : null, entryKind\(entry\), "cloud"/, "云端变更列应读 local 并标 cloud 口径");
  // 进度按策略表达：整体口径由策略 kind 决定，状态前缀直接显示注册表给的 label。
  assert.match(panelSrc, /entry\.kind === "whole"/, "整体口径应由策略 kind 判定，不再比对 mode");
  assert.match(panelSrc, /strategyLabel\(t, entry\)/, "状态前缀应显示策略 label");
  // 旧 mode 只在兼容函数里出现一次（老进度快照兜底），状态渲染不再按它分支。
  assert.equal((panelSrc.match(/entry\.mode/g) ?? []).length, 1, "旧 mode 只允许出现在兼容兜底处");
  for (const pack of [zh.locale.zh, zh.locale.en]) {
    for (const key of ["sync_col_device", "sync_col_cloud", "sync_col_device_hint", "sync_col_cloud_hint",
      "sync_device_ins_hint", "sync_device_upd_hint", "sync_device_del_hint",
      "sync_cloud_ins_hint", "sync_cloud_upd_hint", "sync_cloud_del_hint"]) {
      assert.ok(pack[key], "缺少文案 " + key);
    }
  }
  assert.match(zh.locale.zh.sync_col_device_hint, /云端有、本机没有/, "本机新增应说清方向");
  assert.match(zh.locale.zh.sync_col_cloud_hint, /本机有、云端没有/, "云端新增应说清方向");
}

// 7) 「不参与同步的表」：临时表与未声明表要能在同步页看见原因，而不是悄悄消失
{
  const panelSrc = readFileSync(resolve(ROOT, "packages/shell/client/pages/account/sync-panel.cjs"), "utf8");
  assert.match(panelSrc, /ss\.excluded/, "同步页应读 /sync/status 的 excluded 字段");
  assert.match(panelSrc, /data-sync-excluded/, "不参与同步的表应有独立区块");
  assert.match(panelSrc, /Disclosure/, "区块外壳复用共享 Disclosure，不手写折叠");
  assert.match(panelSrc, /sync_excluded_tables/, "区块标题走文案表");
  const client = readFileSync(resolve(ROOT, "packages/shell/client/client.js"), "utf8");
  assert.match(client, /wb-sync-excluded/, "构建产物应包含不参与同步的表区块");
  const styles = readFileSync(resolve(ROOT, "packages/shell/client/styles/styles.cjs"), "utf8");
  assert.match(styles, /\.wb-sync-excluded-badge/, "需要徽标样式");
  assert.match(styles, /var\(--wb-warn\)/, "未声明态用 warn 主题色");
  // 跳过原因有三种新增写法（空清单、缺 updated_at、回退来源），都要有文案与渲染分支。
  assert.match(panelSrc, /sync_fallback_notice/, "未声明 sync 的回退来源要在面板上标出");
  assert.match(panelSrc, /item\.reason === "empty_list"/, "空清单原因要走独立徽标");
  assert.match(panelSrc, /item\.reason === "missing_updated_at"/, "缺列原因要走独立徽标");
  for (const [lang, pack] of [["zh", zh.locale.zh], ["en", zh.locale.en]]) {
    for (const key of ["sync_excluded_tables", "sync_excluded_meta", "sync_excluded_kind_ephemeral",
      "sync_excluded_kind_undeclared", "sync_excluded_kind_empty_list", "sync_excluded_kind_missing_updated_at",
      "sync_excluded_hint", "sync_fallback_notice"]) {
      assert.ok(pack[key], lang + " 缺少文案 " + key);
    }
  }
  assert.match(zh.locale.zh.sync_excluded_kind_ephemeral, /临时/, "中文应显示「临时」");
  assert.match(zh.locale.zh.sync_excluded_kind_undeclared, /未声明/, "中文应显示「未声明」");
  assert.match(zh.locale.zh.sync_excluded_kind_empty_list, /空清单/, "中文应显示「空清单」");
  assert.match(zh.locale.zh.sync_excluded_kind_missing_updated_at, /updated_at/, "缺列徽标应直说列名");
}

// 7.1) 「未落库的行」文案方向：push 被云端拒收与 pull 落库失败都要说清，不能只写「没落进本机」
{
  assert.match(zh.locale.zh.sync_partial_hint, /推送|云端/, "中文失败提示要说明推送方向");
  assert.match(zh.locale.zh.sync_partial_hint, /拉取|本机/, "中文失败提示要说明拉取方向");
  assert.match(zh.locale.en.sync_partial_hint, /push|Cloud/, "英文失败提示要说明推送方向");
  assert.doesNotMatch(zh.locale.zh.sync_partial_hint, /没能落进本机：/, "不能再把双向失败都写成「没落进本机」");
}

console.log("SYNC PROGRESS UI TEST PASS：逐表增改删、失败表「—」、树表口径、汇总求和、不参与同步的表、中英文案、构建接线");
