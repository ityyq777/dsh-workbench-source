// 时间线统计区块的独立预览：只挂 TimelineSection，用来核对 5.9.0 的条数限制与表格形态。
// 数据全是内存样例，不连宿主也不连数据库；用法 node scripts/preview/plugin/timeline-stats-preview.mjs [端口]
import { build } from "esbuild";
import { createServer } from "node:http";

const PORT = Number(process.argv[2] || 4681);

const source = String.raw`
const React = require('react');
const h = React.createElement;
const { createRoot } = require('react-dom/client');
const section = require('./packages/addons/tasks/client/stats/timeline-section.cjs');
const charts = require('./packages/addons/tasks/client/stats/charts.cjs');
const styles = require('./packages/addons/tasks/client/ui/styles.cjs');
const shellCss = require('./packages/shell/client/styles/styles.cjs');
const ch = charts.makeCharts('wbt');

var DAY = 86400000;
function day(offset) {
  var d = new Date(Date.UTC(2026, 10, 17) - offset * DAY);
  return d.toISOString().slice(0, 10);
}
var NAMES = ['深色主题适配', '插件市场发布', '接取并发控制', '统计页分区重做', '事件队列运行时化', '凭据保险箱接线', '时间线成员面板'];
// 105 条有任务的时间线：前三条刻意留全零/全额完成/逾期三种极端，其余用正弦波铺开。
// 服务端按 taskCount 降序返回，doneRate 是百分比（0–100，保留一位小数），样例必须照这个契约造。
var rows = Array.from({ length: 105 }, function (_, i) {
  var total = Math.max(1, Math.round(6 + 5 * Math.sin(i / 2.6) + (105 - i) * 0.12));
  var done = i % 9 === 0 ? total : Math.round(total * (0.2 + (i % 6) * 0.13));
  var shutdown = i % 11 === 0 && total > 3 ? 1 : 0;
  var open = Math.max(0, total - done - shutdown);
  var overdue = i % 7 === 0 ? Math.min(open, (i % 3) + 1) : 0;
  return {
    id: 'tl-' + i,
    title: NAMES[i % 7] + ' · ' + (i + 1),
    taskCount: total, openCount: open, doneCount: done, shutdownCount: shutdown,
    overdueCount: overdue,
    doneRate: Math.round((done / total) * 1000) / 10,
    lastActivityDate: i % 13 === 0 ? null : day(i % 40),
  };
}).sort(function (a, b) { return b.taskCount - a.taskCount || (a.id < b.id ? -1 : 1); });
var members = {};
rows.forEach(function (row, i) {
  members[row.id] = Array.from({ length: Math.min(12, Math.max(1, row.taskCount)) }, function (_, k) {
    return { id: row.id + '-m' + k, title: '任务成员 ' + (k + 1) };
  });
});
function report(topLimit) {
  var limit = topLimit || 20;
  var top = rows.slice(0, limit);
  var overdue = rows.filter(function (r) { return r.overdueCount > 0; });
  return {
    totals: { timelines: 105, timelinesWithTasks: 105, emptyTimelines: 0, emptyRatio: 0, tasks: 486, assignedTasks: 331, unassignedTasks: 155, coverage: 68.1 },
    top: { limit: limit, total: rows.length, returned: top.length, truncated: rows.length > top.length, records: top },
    distribution: [{ key: '0', label: '0（空线）', count: 0 }, { key: '1', label: '1', count: 8 }, { key: '2-5', label: '2–5', count: 41 }, { key: '6-10', label: '6–10', count: 33 }, { key: '11-50', label: '11–50', count: 21 }, { key: '51+', label: '51+', count: 2 }],
    overdue: { limit: 20, returned: Math.min(overdue.length, 20), lineCount: overdue.length, truncated: overdue.length > 20, taskCount: overdue.reduce(function (a, r) { return a + r.overdueCount; }, 0), lines: overdue.slice(0, 20) },
    invariants: { assignedPlusUnassigned: true, linesPlusEmpty: true },
  };
}

var api = {
  subscribe: function () { return function () {}; },
  call: function (name, args) {
    if (name === 'tasks.timelineStats') return Promise.resolve({ ok: true, result: report(args && args.topLimit) });
    if (name === 'tasks.timeline') {
      var id = args && args.timelineId;
      // tasks.timeline 的成员清单字段是 records（与 tasks.list 不同）。
      return Promise.resolve({ ok: true, result: { records: members[id] || [], total: (members[id] || []).length } });
    }
    return Promise.resolve({ ok: true, result: {} });
  },
};

// 与真实客户端一致：预览页也要带主题 token，否则颜色回退成十六进制兜底。
var LIGHT = {
  '--wb-bg': '#f6f7f9', '--wb-card': '#ffffff', '--wb-surface': '#f1f3f5', '--wb-border': '#e3e6ea',
  '--wb-line': '#eceff2', '--wb-accent': '#11a89b', '--wb-muted': '#8a919c', '--wb-ok': '#2f9e44',
  '--wb-warn': '#e8a33d', '--wb-danger': '#e0483d', '--wb-fg': '#1f2329', '--wb-fg-2': '#5b6470',
  '--dsw-alias-bg-base': '#f6f7f9', '--dsw-alias-bg-layer-1': '#ffffff', '--dsw-alias-bg-skeleton': '#eceff2',
  '--dsw-alias-border-l1': '#e3e6ea', '--dsw-alias-border-l2': '#eceff2',
  '--dsw-alias-label-primary': '#1f2329', '--dsw-alias-label-secondary': '#5b6470', '--dsw-alias-label-tertiary': '#8a919c',
  '--dsw-alias-label-primary-inverted': '#ffffff', '--dsw-alias-brand-primary': '#11a89b',
  '--dsw-alias-state-business-primary': '#3b82f6', '--dsw-alias-state-success-primary': '#2f9e44',
  '--dsw-alias-state-error-primary': '#e0483d', '--dsw-alias-state-warn-primary': '#e8a33d',
  '--dsw-alias-state-warning-primary': '#e8a33d', '--dsw-alias-state-done-primary': '#7c6cf5',
  '--dsw-alias-state-idle-primary': '#9aa1ab',
};
var DARK = {
  '--wb-bg': '#15181d', '--wb-card': '#1d2127', '--wb-surface': '#232830', '--wb-border': '#2f353e',
  '--wb-line': '#272c34', '--wb-accent': '#2fd3c2', '--wb-muted': '#8b94a1', '--wb-ok': '#4ec46a',
  '--wb-warn': '#f0b45a', '--wb-danger': '#f0675c', '--wb-fg': '#e7eaee', '--wb-fg-2': '#b3bcc8',
  '--dsw-alias-bg-base': '#15181d', '--dsw-alias-bg-layer-1': '#1d2127', '--dsw-alias-bg-skeleton': '#262b33',
  '--dsw-alias-border-l1': '#2f353e', '--dsw-alias-border-l2': '#272c34',
  '--dsw-alias-label-primary': '#e7eaee', '--dsw-alias-label-secondary': '#b3bcc8', '--dsw-alias-label-tertiary': '#8b94a1',
  '--dsw-alias-label-primary-inverted': '#15181d', '--dsw-alias-brand-primary': '#2fd3c2',
  '--dsw-alias-state-business-primary': '#6aa5ff', '--dsw-alias-state-success-primary': '#4ec46a',
  '--dsw-alias-state-error-primary': '#f0675c', '--dsw-alias-state-warn-primary': '#f0b45a',
  '--dsw-alias-state-warning-primary': '#f0b45a', '--dsw-alias-state-done-primary': '#9d8dfb',
  '--dsw-alias-state-idle-primary': '#7c8697',
};
function paint(map) { Object.keys(map).forEach(function (k) { document.documentElement.style.setProperty(k, map[k]); }); }
var params = new URLSearchParams(location.search);
paint(params.get('theme') === 'dark' ? DARK : LIGHT);

var style = document.createElement('style');
style.textContent = [styles, shellCss].join('\n') + [
  'html,body{margin:0;padding:0}',
  'body{background:var(--wb-bg,#f6f7f9);color:var(--wb-fg,#1f2329);font:13px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}',
  '.preview{max-width:none;padding:0 20px 24px}',
  '.preview-bar{display:flex;gap:8px;align-items:center;padding:10px 0 14px;font-size:12px;color:var(--wb-muted,#8a919c)}',
  '.preview-bar button{font:inherit;padding:3px 10px;border-radius:6px;border:1px solid var(--wb-border,#e3e6ea);background:var(--wb-card,#fff);color:inherit;cursor:pointer}',
  '.preview-bar button[aria-pressed=true]{border-color:var(--wb-accent,#11a89b);color:var(--wb-accent,#11a89b)}',
].join('\n');
document.head.appendChild(style);

function App() {
  var pair = React.useState(params.get('theme') === 'dark' ? 'dark' : 'light');
  var theme = pair[0], setTheme = pair[1];
  function toggle(next) { paint(next === 'dark' ? DARK : LIGHT); setTheme(next); }
  // .wbt-* 视觉变量由 .wbt-root 提供（真实客户端把它挂在视图根上），预览同样要挂。
  return h('div', { className: 'preview wbt-root' },
    h('div', { className: 'preview-bar' },
      h('span', null, '任务时间线统计预览 · 内存样例数据'),
      h('button', { type: 'button', 'aria-pressed': theme === 'light', onClick: function () { toggle('light'); } }, '浅色'),
      h('button', { type: 'button', 'aria-pressed': theme === 'dark', onClick: function () { toggle('dark'); } }, '深色')),
    h(section.TimelineSection, { api: api, lang: 'zh', active: true, ch: ch }));
}
createRoot(document.getElementById('root')).render(h(App));
`;

const result = await build({
  stdin: { contents: source, resolveDir: process.cwd(), sourcefile: "timeline-stats-preview.jsx", loader: "jsx" },
  bundle: true,
  write: false,
  format: "iife",
  platform: "browser",
  jsx: "transform",
  define: { __ADDON_VERSION__: '"0.0.0-preview"' },
  logLevel: "silent",
});
const js = result.outputFiles[0].text;
const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><title>Tasks timeline stats preview</title></head><body><div id="root"></div><script>${js}</script></body></html>`;

createServer((req, res) => {
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
}).listen(PORT, "127.0.0.1", () => {
  console.log(`Preview http://127.0.0.1:${PORT}/?theme=light`);
});
