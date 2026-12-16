/**
 * 共享控件接入覆盖率：14 个插件都必须走 packages/addons/lib/ 里的共享入口，
 * 不允许再各自维护图标表、按钮、骨架屏、对话框外壳。
 *
 * 这个测试是「全量接入」的可核对凭据：新增插件或改装控件时它会直接失败，
 * 而不是靠人工翻一遍目录。
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const ROOT = new URL('../../..', import.meta.url).pathname;
const ADDONS = join(ROOT, 'packages/addons');

const PLUGINS = readdirSync(ADDONS)
  .filter((name) => name !== 'lib' && statSync(join(ADDONS, name)).isDirectory())
  .filter((name) => existsSync(join(ADDONS, name, 'client')))
  .sort();

// 这个数字是故意留的绊线：插件增删是低频事件，放开数字的同时必须顺手把下面这几处
// 也改掉，否则清单会各自漂移、静默漏审（devtools 就这么漏了一整轮）。
assert.equal(PLUGINS.length, 13,
  '插件数量变了（现在 ' + PLUGINS.length + ' 个：' + PLUGINS.join('、') + '）。改这个数字之前先同步下面这些地方：\n' +
  '  · scripts/shared/addons.mjs —— 插件清单的唯一来源，其余脚本都从它取数\n' +
  '  · scripts/build/stage-release.mjs 的 ADDON_META —— 发布树的逐包市场文案（显式维护，不自动推导）\n' +
  '  · scripts/verify/check-profile-sync.mjs —— 待核包的目录与中文标签\n' +
  '  · scripts/test/infra/test-check-profile-sync.mjs —— 假源码树里按包数拼的 SOURCE_PKGS\n' +
  '  · docs/架构文档 与 docs/AGENTS规范 里的插件矩阵、插件计数\n' +
  '  · package.json 里按插件列出的脚本（如 test:vault / test:mail 的通配路径）');

// 共享入口 → 语义。插件至少要接一个，且图标必须走 lib/icons.cjs 工厂。
const SHARED = {
  'lib/client-common.cjs': '按钮/字段/提示/空态/加载',
  'lib/client-base-styles.cjs': '基础样式',
  'lib/icons.cjs': '图标渲染工厂',
  'lib/overlay.cjs': '对话框外壳',
  'lib/tag-filter.cjs': '标签筛选',
  'lib/stats-charts.cjs': '统计图表基件',
  'lib/button.cjs': '按钮工厂',
  'lib/skeleton.cjs': '骨架屏',
  'lib/filter-checklist.cjs': '筛选清单',
  'lib/date-picker.cjs': '日期控件',
  'lib/date-picker-styles.cjs': '日期控件样式',
  'lib/switch.cjs': '布尔开关',
  'lib/number-field.cjs': '数字输入',
  'lib/stepper.cjs': '步骤条',
  'lib/staged-dialog.cjs': '分阶段对话框外壳',
  'lib/inject-styles.cjs': '样式注入（数组/字符串规范化）',
  'lib/disclosure.cjs': '折叠面板',
  'lib/disclosure-styles.cjs': '折叠面板样式',
  'lib/dropdown-select.cjs': '下拉选择',
  'lib/quick-menu.cjs': '长按快捷面板',
  'lib/section-fold.cjs': '分区折叠（窄档分区头 + 展开）',
  'lib/state-panel.cjs': '状态面板（空/错/载统一壳）',
  'lib/toast.cjs': '轻提示（统一 toast 状态机与组件）',
};

// 宿主专用共享件：插件端「数据」页签与「Action」页签已下线，只由宿主客户端引用。
// 它们不在插件必选名单里，但必须真的有人用——否则就是死代码，同样失败。
const HOST_ONLY = {
  'lib/data-view.cjs': '数据页（宿主「数据」入口）',
  'lib/action-schema-view.cjs': 'Action 权限页（宿主多域模式）',
};

// 允许保留自研对话框的四处，理由写在 docs/AGENTS规范/UI/03-共享组件复用.md「控件复用审计」里。
const DIALOG_EXCEPTIONS = new Map([
  ['packages/addons/tasks/client/timeline/task-timeline-modal.cjs', '嵌套子弹窗时 Tab 只在最上层循环'],
  ['packages/addons/tasks/client/views/layouts/tasks-wide-layout.cjs', '宽档右侧目录抽屉，不是居中遮罩对话框；窄档同功能已改用共享面板栈'],
  ['packages/addons/mail/client/ui/secret-picker.cjs', '锚定弹层（popover），不是遮罩对话框'],
]);

const filesOf = (dir) => {
  const out = [];
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...filesOf(full));
    else if (/\.(cjs|js)$/.test(entry) && entry !== 'client.js') out.push(full);
  }
  return out;
};

const problems = [];
const rows = [];

for (const plugin of PLUGINS) {
  const files = filesOf(join(ADDONS, plugin, 'client'));
  const sources = files.map((file) => ({ file, rel: relative(ROOT, file), text: readFileSync(file, 'utf8') }));

  const used = Object.keys(SHARED).filter((entry) => sources.some((s) => s.text.includes(entry)));
  if (used.length === 0) problems.push(plugin + '：没有任何共享控件入口');

  // 图标：必须有 ui/icons.cjs，且除它以外不许再出现 lucide 的按需 require。
  const iconEntry = join(ADDONS, plugin, 'client/ui/icons.cjs');
  if (!existsSync(iconEntry)) problems.push(plugin + '：缺少 client/ui/icons.cjs（图标表应走 lib/icons.cjs 工厂）');
  else if (!readFileSync(iconEntry, 'utf8').includes('lib/icons.cjs')) problems.push(plugin + '：ui/icons.cjs 没走 lib/icons.cjs');
  for (const s of sources) {
    if (s.file === iconEntry) continue;
    if (s.text.includes('lucide-react/icons/')) problems.push(s.rel + '：内联 require lucide 图标，应改为读本插件 ui/icons.cjs');
  }

  // 不许再各自实现按钮 / 骨架屏 / 对话框外壳。
  for (const s of sources) {
    if (/function\s+(Button|Skeleton|Modal)\s*\(/.test(s.text)) {
      problems.push(s.rel + '：重复实现 Button/Skeleton/Modal，应改用 lib/button.cjs、lib/skeleton.cjs、lib/overlay.cjs');
    }
    // 折叠面板只能走共享控件：各写一套 <details> 就是又分叉出一份折叠头观感。
    if (/h\(\s*"details"/.test(s.text)) {
      problems.push(s.rel + '：手写 <details> 折叠面板，应改用 lib/disclosure.cjs');
    }
    // 下拉只能走共享控件：原生 <select> 的弹出层由系统绘制，配色不跟主题、窄档还会溢出。
    if (/(?:\bh2?|\bhh|jsx\.jsxs?|\bjsxs?)\(\s*["']select["']/.test(s.text) || /<select[\s>]/.test(s.text)) {
      problems.push(s.rel + '：还在用原生 <select>，应改用 lib/dropdown-select.cjs');
    }
    if (/role:\s*"dialog"/.test(s.text) && !DIALOG_EXCEPTIONS.has(s.rel)) {
      problems.push(s.rel + '：自写 role="dialog" 外壳，应改用 lib/overlay.cjs（确属特例请写进例外表与文档）');
    }
  }

  // 图标表里的键必须真实存在：`ICONS["list-checks"]` 引用一个没定义的键会静默变成首字回退，
  // 首页就只剩一个字（2026-11-21 任务 / 储物两处就是这么丢图标的）。
  if (existsSync(iconEntry)) {
    const table = readFileSync(iconEntry, 'utf8');
    const keys = new Set([...table.matchAll(/^\s*"?([\w-]+)"?\s*:/gm)].map((m) => m[1]));
    for (const s of sources) {
      if (s.file === iconEntry) continue;
      for (const m of s.text.matchAll(/(?:ICONS|GLYPHS)\[["']([\w-]+)["']\]/g)) {
        if (!keys.has(m[1])) problems.push(s.rel + '：引用了图标表里不存在的键 "' + m[1] + '"');
      }
    }
  }

  // 样式注入：样式模块常常返回数组（基础样式层就是数组），直接 `style.textContent = CSS`
  // 会被隐式 toString 成逗号拼接的非法 CSS，整张样式表只剩第一条规则——界面看起来"完全没样式"。
  // 允许三种写法：走 lib/inject-styles.cjs；赋值前显式 join；用 Array.isArray 归一化。
  for (const s of sources) {
    const assignsCss = /textContent\s*=\s*[A-Za-z_$][\w$]*\s*;/.test(s.text);
    if (!assignsCss) continue;
    const normalized =
      s.text.includes('lib/inject-styles.cjs') ||
      /\.join\(/.test(s.text) ||
      /Array\.isArray/.test(s.text) ||
      /require\([^)]*\)\s*\+\s*"\\n"/.test(s.text);
    if (!normalized) {
      problems.push(s.rel + '：把样式字符串直接赋给 textContent，数组会被拼成非法 CSS；请改用 lib/inject-styles.cjs');
    }
  }

  rows.push({ plugin, files: files.length, shared: used, usedEntries: used });
}

// 名单不能是空的承诺：每个必选共享入口至少要被一个业务插件引用，
// 否则说明它其实只服务宿主（应挪进 HOST_ONLY）或已经废弃。
const entryUsers = new Map(Object.keys(SHARED).map((entry) => [entry, []]));
for (const row of rows) {
  for (const entry of row.usedEntries) entryUsers.get(entry).push(row.plugin);
}
for (const [entry, users] of entryUsers) {
  if (users.length === 0) problems.push('共享入口 ' + entry + '（' + SHARED[entry] + '）没有任何业务插件引用：要么迁进 HOST_ONLY，要么从名单撤下');
}

// 宿主专用的两项必须真的被宿主客户端引用，避免名单与实况再次分叉。
const shellClient = join(ROOT, 'packages/shell/client');
const shellSources = filesOf(shellClient).map((file) => readFileSync(file, 'utf8')).join('\n');
for (const [entry, label] of Object.entries(HOST_ONLY)) {
  if (!shellSources.includes(entry)) problems.push('宿主专用共享件 ' + entry + '（' + label + '）在宿主客户端里没有引用');
}
// 宿主自己的页面同样不许留原生 <select>：它比插件更容易被漏掉（设置表单、审计筛选、自动化表单）。
for (const file of filesOf(shellClient)) {
  const text = readFileSync(file, 'utf8');
  if (/(?:\bh2?|\bhh|jsx\.jsxs?|\bjsxs?)\(\s*["']select["']/.test(text) || /<select[\s>]/.test(text)) {
    problems.push(relative(ROOT, file) + '：还在用原生 <select>，应改用 lib/dropdown-select.cjs');
  }
}

const report = rows.map((r) => r.plugin.padEnd(11) + String(r.files).padStart(3) + ' 个文件  ' + r.shared.join(', '));
console.log('共享控件接入矩阵：');
for (const line of report) console.log('  ' + line);

if (problems.length) {
  console.error('\n共享控件覆盖失败：');
  for (const p of problems) console.error('  - ' + p);
  process.exit(1);
}
console.log('\nSHARED UI COVERAGE PASS: ' + PLUGINS.length + ' 个插件全部接入共享控件；宿主专用入口 ' + Object.keys(HOST_ONLY).length + ' 项已核对引用');
