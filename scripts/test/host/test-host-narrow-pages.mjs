/**
 * 窄屏（窄档 ≤519 / 紧凑档 ≤759）配置页的两组用例（不启动 DSH），两段合一：
 *
 * A. 目录分组：窄档目录里曾有一组「数据与备份」只装一行「备份与导入」，而同一屏顶栏右上
 *    是同一个主按钮；紧凑档又把宿主配置装进标题叫「数据与备份」的组里，名不副实。
 * B. 配置面板内边距：配置内容被 push 成整屏面板后，面板内容区（全部面板共用）不给水平
 *    内边距，于是分组卡片贴着屏幕边缘。
 * C. 账号页与审计页的窄档：两页此前在 370/390 下把六项筛选、六列表格与登录表单全堆在首屏，
 *    这里钉住「宽档默认隐藏、窄档才命中的那几条规则」确实存在且方向正确。
 *
 * 三段都只断言数据与样式声明，不比对源码字串：分组构成抽成了纯函数，样式断言按选择器
 * 精确取声明块，重构时不随字串顺序漂移。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const fs = require("node:fs");
const path = require("node:path");
// 客户端源码已按功能分子目录：这里取 client 根目录，读文件时写子目录相对路径。
const CLIENT_DIR = path.join(path.dirname(require.resolve("../../../packages/shell/client/styles/styles.cjs")), "..");
const readClient = (name) => fs.readFileSync(path.join(CLIENT_DIR, name), "utf8");
const Narrow = require("../../../packages/shell/client/pages/config/settings-narrow.cjs");
const Compact = require("../../../packages/shell/client/pages/config/settings-compact.cjs");
const Parts = require("../../../packages/shell/client/pages/config/settings-parts.cjs");
const PAGE_LOCALE = require("../../../packages/shell/client/locale/pages-locale.cjs");
const PAGE_STYLES = require("../../../packages/shell/client/styles/pages-styles.cjs");
const PANEL_STYLES = require("../../../packages/addons/lib/panel-host-styles.cjs");

const t = (key) => key;

// ══════════════════════ A. 目录分组 ══════════════════════

const domains = [
  { key: "wb-addon-tasks", host: false, label: "tasks", hint: "wb-addon-tasks", meta: "默认", badge: 2 },
  { key: "wb-addon-mail", host: false, label: "mail", hint: "wb-addon-mail", meta: "默认", badge: 0 },
];
const hostEntry = [{ key: "wb-shell", host: true, label: "宿主", hint: "审计、数据备份与云端同步", meta: "", badge: 1 }];

// —— 1. 窄档目录：只有插件配置与宿主两组 ——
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
  "目录里不允许出现空组（settings-parts 的 directory 直接按组渲染组头）",
);
assert.ok(
  !narrow.some((g) => g.key === "backup" || g.entries.some((e) => e.key === "backup")),
  "窄档目录里不能再有备份入口，否则与顶栏主按钮重复",
);

// —— 2. 紧凑档目录：同样两组，组标题要求真实职责名 ——
const compact = Compact.compactGroups(t, domains, hostEntry);
assert.deepEqual(compact.map((g) => g.key), ["common", "plugins"], "紧凑档目录两组：宿主 + 插件配置");
assert.equal(compact[0].title, "config_host", "紧凑档装宿主配置的组必须叫「宿主」一类真实职责名");
assert.equal(compact[1].title, "config_plugins_group", "插件配置组标题保持不变");
assert.ok(
  !compact.some((g) => g.entries.some((e) => e.key === "backup")),
  "紧凑档目录里不能再有备份行（顶栏已有主按钮）",
);
// 紧凑档行只留标题与徽标，不再重复副标题；但 key 与徽标必须保留，否则点不进对应面板。
assert.deepEqual(compact[0].entries[0], { key: "wb-shell", label: "宿主", meta: "", badge: 1 }, "紧凑档宿主行必须保留 key 与徽标");
assert.equal(compact[1].entries.length, domains.length, "紧凑档插件配置行数必须与业务域数一致");

// —— 3. 顶栏：两档都只有一个备份主按钮，且真的打开备份面板 ——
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

// —— 4. 文案：删掉的键在中英两份里都不存在，仍在用的保留 ——
for (const lang of ["zh", "en"]) {
  const copy = PAGE_LOCALE[lang];
  assert.ok(copy, "pages-locale 必须有 " + lang + " 一份");
  assert.equal(copy.config_backup_group, undefined, lang + "：备份分组文案已无引用，应一并删除");
  assert.equal(copy.config_backup_entry_hint, undefined, lang + "：备份入口副文案已无引用，应一并删除");
  assert.ok(copy.config_backup_entry, lang + "：顶栏仍在用 config_backup_entry，不能删");
  assert.ok(copy.config_plugins_group, lang + "：插件配置组标题仍在用，不能删");
}

// ══════════════════════ B. 配置面板的水平内边距 ══════════════════════

// 两个样式模块导出的都是已经拼好的 CSS 文本。
assert.equal(typeof PAGE_STYLES, "string", "pages-styles.cjs 必须导出拼好的 CSS 文本");
assert.equal(typeof PANEL_STYLES, "string", "panel-host-styles.cjs 必须导出拼好的 CSS 文本");
const pageCss = PAGE_STYLES;
const panelCss = PANEL_STYLES;

/** 取某个选择器后面花括号里的声明块（按顶层选择器精确匹配，不做子串模糊）。 */
function declarations(css, selector) {
  const at = css.indexOf(selector + "{");
  assert.ok(at >= 0, "样式表里必须有 " + selector + " 规则");
  const start = at + selector.length + 1;
  const end = css.indexOf("}", start);
  assert.ok(end > start, selector + " 规则必须闭合");
  return css.slice(start, end);
}

// —— 5. 外框存在且包住传入的内容 ——
const child = { type: "div", props: { className: "wbh-settings-pane" } };
const boxed = Parts.paneBody({ jsx: (type, props) => ({ type, props }) }, child);
assert.equal(boxed.props.className, "wbh-panel-pane", "配置面板必须套一层 .wbh-panel-pane");
assert.equal(boxed.props.children, child, "外框只负责内边距，内容必须原样透传");

// —— 6. 内边距落在配置面板自己的外框上：左右各 12px，底部带安全区 ——
const paneDecl = declarations(pageCss, ".wbh-panel-pane");
assert.match(paneDecl, /padding:8px 12px calc\(12px \+ var\(--wb-safe-bottom,0px\)\)/, ".wbh-panel-pane 必须左右 12px、底部并上安全区");
assert.match(paneDecl, /min-width:0/, "外框必须 min-width:0，否则长标题会把面板撑出横向滚动");

// —— 7. 共用面板层不许被顺手改：.wbpanel-content 依旧只有滚动与 flex，没有 padding ——
const contentDecl = declarations(panelCss, ".wbpanel-content");
assert.doesNotMatch(contentDecl, /padding/, "`.wbpanel-content` 是全部面板共用的，不能在这里加 padding");
assert.doesNotMatch(pageCss, /\.wbpanel-content\s*\{[^}]*padding/, "宿主样式也不得给 .wbpanel-content 补 padding");

// —— 8. 内边距不许做成页面收窄或窗口缩进（历史反向教训 01a24b59 / 01a202b4-3c26） ——
assert.doesNotMatch(paneDecl, /max-width/, "外框不得限制最大宽度，页面要撑满");
assert.doesNotMatch(paneDecl, /margin:[^;]*auto/, "外框不得居中收窄");

// ══════════════════════ C. 账号页与审计页的窄档 ══════════════════════

// 这两页的窄屏改造都是「容器持状态 + 每档一个独立壳 + panel-host 抽屉」：
// UI/08 红线 6 禁止在 CSS 里切结构（display:none 藏筛选、把表格改成块），
// UI/11 §3 要求筛选/目录进抽屉、§4 要求窄档记录改卡片流。所以这里钉住的是
// 变体声明 + 壳互不相同 + 样式层不再出现结构开关，具体交互由各页的行为测试覆盖。
const shellCss = require("../../../packages/shell/client/styles/styles.cjs");
assert.equal(typeof shellCss, "string", "styles.cjs 必须导出拼好的 CSS 文本");

// —— 9. 审计页：三档独立壳，样式里不许再用宽度藏结构 ——
assert.ok(!/wb-audit-(filter-toggle|table td\[data-label\])/.test(shellCss), "审计页结构切换必须交给 audit-cards.cjs 的独立壳，样式里不再出现窄档藏结构规则");
assert.ok(!/\[data-wb-lt760\] \.wb-audit-filters\[data-collapsed/.test(shellCss), "窄档筛选收起必须在抽屉里做，不能靠 CSS 隐藏主平面表单");
const auditNarrow = require("../../../packages/shell/client/pages/audit/audit-narrow.cjs").auditNarrow;
const auditCompact = require("../../../packages/shell/client/pages/audit/audit-compact.cjs").auditCompact;
const auditWide = require("../../../packages/shell/client/pages/audit/audit-wide.cjs").auditWide;
for (const [name, comp] of [["narrow", auditNarrow], ["compact", auditCompact], ["wide", auditWide]])
  assert.equal(typeof comp, "function", name + " 档壳必须是组件");
assert.notEqual(auditNarrow, auditCompact, "窄档与紧凑档不能是同一个组件");
assert.notEqual(auditCompact, auditWide, "紧凑档与宽档不能是同一个组件");
// Action 权限与审计日志已合并成「Action」页的两个页签：两页面板的变体表在 PANEL_VARIANTS，
// 不进 PAGES（它们不是独立入口，视图总览的内置页清单不该多出两条）。
const auditPage = require("../../../packages/shell/client/host/host-variants.cjs").PANEL_VARIANTS.audit;
assert.deepEqual(auditPage.display.map(d => [d.id, d.when.maxWidth]), [["compact", 759], ["narrow", 519]], "审页面板的变体表必须声明紧凑与窄两档");
assert.equal(auditPage.component, auditWide, "宽档兜底壳");
assert.equal(require("../../../packages/shell/client/host/host-variants.cjs").PAGES.audit, undefined, "审计不再单列成一页");

// —— 10. 账号页：形态切换必须是独立壳，样式里不许再用宽度藏结构 ——
// UI/08 红线 6：结构切换写在 CSS 里，换壳时抽屉栈与登录表单会一起清零；这里钉住两件事：
// 样式层不再出现账号页的结构开关，三档壳是三个互不相同的组件（React 才不会跨档复用）。
assert.ok(!/wb-acct-/.test(shellCss), "账号页结构切换必须交给 account-cards.cjs 的独立壳，样式里不再出现 wb-acct-* 开关");
const accountNarrow = require("../../../packages/shell/client/pages/account/account-narrow.cjs").accountNarrow;
const accountCompact = require("../../../packages/shell/client/pages/account/account-compact.cjs").accountCompact;
const accountWide = require("../../../packages/shell/client/pages/account/account-wide.cjs").accountWide;
for (const [name, comp] of [["narrow", accountNarrow], ["compact", accountCompact], ["wide", accountWide]])
  assert.equal(typeof comp, "function", name + " 档壳必须是组件");
assert.notEqual(accountNarrow, accountCompact, "窄档与紧凑档不能是同一个组件");
assert.notEqual(accountCompact, accountWide, "紧凑档与宽档不能是同一个组件");
const accountPage = require("../../../packages/shell/client/host/host-variants.cjs").PAGES.account;
assert.deepEqual(accountPage.display.map(d => [d.id, d.when.maxWidth]), [["compact", 759], ["narrow", 519]], "账号页的变体表必须声明紧凑与窄两档");
assert.equal(accountPage.component, accountWide, "宽档兜底壳");

// —— 11. Action 权限页：域清单与搜索进抽屉，action 改卡片流（UI/11 §2/§5） ——
// 共享选域器不许自带窄档折叠：结构切换属于宿主各档壳，共享件只画「域清单」这一件事
// （折叠按钮留在共享件里，插件单域页也会跟着多出无用控件）。
assert.ok(!/data-domain-toggle/.test(fs.readFileSync(path.join(CLIENT_DIR, "../../addons/lib/action-domain-picker.cjs"), "utf8")), "共享选域器不自带窄档折叠");
assert.ok(!/wb-as-domains\[data-collapsed/.test(fs.readFileSync(path.join(CLIENT_DIR, "../../addons/lib/action-schema-style.cjs"), "utf8")), "共享样式里不再有窄档折叠规则");
const actionsNarrow = require("../../../packages/shell/client/pages/actions/actions-narrow.cjs").actionsNarrow;
const actionsCompact = require("../../../packages/shell/client/pages/actions/actions-compact.cjs").actionsCompact;
const actionsWide = require("../../../packages/shell/client/pages/actions/actions-wide.cjs").actionsWide;
for (const [name, comp] of [["narrow", actionsNarrow], ["compact", actionsCompact], ["wide", actionsWide]])
  assert.equal(typeof comp, "function", name + " 档壳必须是组件");
assert.notEqual(actionsNarrow, actionsCompact, "窄档与紧凑档不能是同一个组件");
assert.notEqual(actionsCompact, actionsWide, "紧凑档与宽档不能是同一个组件");
const actionsPage = require("../../../packages/shell/client/host/host-variants.cjs").PANEL_VARIANTS.actions;
assert.deepEqual(actionsPage.display.map(d => [d.id, d.when.maxWidth]), [["compact", 759], ["narrow", 519]], "Action 权限面板的变体表必须声明紧凑与窄两档");
assert.equal(actionsPage.component, actionsWide, "宽档兜底壳");
assert.equal(require("../../../packages/shell/client/host/host-variants.cjs").PAGES.actions, undefined, "Action 权限不再单列成一页");
// 合并页自己的三档壳：宽/紧凑/窄必须是三个互不相同的组件，页签与面板在壳里。
const ActionShells = require("../../../packages/shell/client/pages/action/action-shells.cjs");
for (const [name, comp] of [["narrow", ActionShells.actionNarrow], ["compact", ActionShells.actionCompact], ["wide", ActionShells.actionWide]])
  assert.equal(typeof comp, "function", "Action 合并页 " + name + " 档壳必须是组件");
assert.notEqual(ActionShells.actionNarrow, ActionShells.actionCompact, "Action 合并页窄档与紧凑档不能是同一个组件");
assert.notEqual(ActionShells.actionCompact, ActionShells.actionWide, "Action 合并页紧凑档与宽档不能是同一个组件");
const mergedAction = require("../../../packages/shell/client/host/host-variants.cjs").PAGES.action;
assert.deepEqual(mergedAction.display.map(d => [d.id, d.when.maxWidth]), [["compact", 759], ["narrow", 519]], "Action 合并页的变体表必须声明紧凑与窄两档");
assert.equal(mergedAction.component, ActionShells.actionWide, "Action 合并页宽档兜底壳");
assert.deepEqual(ActionShells.TABS, ["list", "audit"], "合并页只有「列表」「审计」两个页签");
// 兼容入口只转发：老调用点仍然拿到宽档壳，不允许在 system-pages 里再写一份渲染。
const systemPages = require("../../../packages/shell/client/chrome/system-pages.cjs");
assert.equal(typeof systemPages.actionsPage, "function", "actionsPage 兼容入口保留");
assert.ok(!/createActionSchemaView/.test(readClient("chrome/system-pages.cjs")), "渲染只能有一份：system-pages 不再直接引用共享视图");

console.log("test-host-narrow-pages: ok");
