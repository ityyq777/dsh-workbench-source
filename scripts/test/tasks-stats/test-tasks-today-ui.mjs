// Real React markup and stats interaction regressions; no live API or persisted writes.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const require = createRequire(import.meta.url);
const Today = require('../../../packages/addons/tasks/client/stats/today.cjs');
const snapshot = {published: 8, claimed: 5, done: 3, shutdown: 0, avgDifficultyDone: 3, avgSample: 2, date: '2000-01-02'};
const markup = (today, lang) => renderToStaticMarkup(React.createElement(Today, {today, lang}));
for (const lang of ['zh', 'en']) {
  const html = markup(snapshot, lang);
  assert.equal((html.match(/role="group"/g) || []).length, 5);
  assert.ok(html.includes(lang === 'zh' ? '今日接取5条' : 'Claimed today: 5 tasks'));
  assert.ok(html.includes(lang === 'zh' ? '今日完成3条' : 'Completed today: 3 tasks'));
  assert.ok(html.includes(lang === 'zh' ? '今日关闭0条' : 'Closed today: 0 tasks'));
  assert.ok(html.includes('>3.0<span'));
  assert.ok(html.includes('>±2</span>'));
  assert.ok(html.includes('aria-description="2000-01-02"'));
  assert.ok(html.includes('aria-label="' + (lang === 'zh' ? '今日' : 'Today') + '"'));
  assert.doesNotMatch(html, /<h3|<time|wbt-today-date|wbt-today h3/);
  assert.equal((html.match(/class="wbt-kpi"/g) || []).length, 5);
  assert.doesNotMatch(html.replace(/<style>.*?style>/g, '').replace(/<[^>]+>/g, ''), /2000-01-02/);
  assert.ok(html.includes(lang === 'zh' ? '以服务端当前时间为准' : 'Based on the server'));
  const empty = markup({...snapshot, avgSample: 0, avgDifficultyDone: null}, lang);
  assert.ok(empty.includes('>—<span'));
  assert.ok(empty.includes(lang === 'zh' ? '无样本' : 'No samples'));
  assert.ok(markup({...snapshot, avgDifficultyDone: 2.66667}, lang).includes('>2.7<span'));
  assert.equal(markup(undefined, lang), '');
  assert.equal(markup(5, lang), '');
}
let states = [], cursor = 0, effects = [];
const memo = (fn, deps) => {const i = cursor++, old = states[i]; if (!old || deps.some((v,j) => v !== old.deps[j])) states[i] = {value: fn(), deps}; return states[i].value;};
const fakeReact = {
  createElement: (type, props, ...children) => ({type, key: props?.key, props: props || {}, children: children.flat(Infinity).filter(v => v != null)}),
  useState: value => {const i = cursor++; if (!(i in states)) states[i] = value; return [states[i], v => states[i] = typeof v === 'function' ? v(states[i]) : v];},
  useRef: value => {const i = cursor++; return states[i] ||= {current: value};},
  useMemo: memo, useCallback: (fn, deps) => memo(() => fn, deps), useEffect: (fn, deps) => memo(() => effects.push(fn), deps),
};
const config = {useConfig: () => ({ready: true, values: {'stats.sections': [], 'stats.showKpi': false}})};
const charts = {makeCharts: () => new Proxy({colors: [], pct: String}, {get: (o,k) => k in o ? o[k] : String(k)})};
const mod = {exports: {}};
// 四壳拆分后 body 只从模块级总线取数：加载真 store（依赖只有 bus.cjs），测试内先 reset() 隔离。
const loadCjs = (name, deps) => {const m = {exports: {}}; runInNewContext(readFileSync('packages/addons/tasks/client/stats/' + name, 'utf8'), {module: m, require: n => {assert(n in deps, 'unexpected require: ' + n); return deps[n];}}); return m.exports;};
const statsStore = loadCjs('store/index.cjs', {'./bus.cjs': loadCjs('store/bus.cjs', {})});
const stubs = {
  react: fakeReact,
  '../stats/store/index.cjs': statsStore,
  '../../../lib/config-client.cjs': config,
  // 窄档判据来自共享层；本测试只跑宽档渲染路径。
  '../../../lib/display-variants.cjs': {isCompact: () => false},
  '../stats/charts.cjs': charts,
  '../stats/today.cjs': Today,
  '../stats/heatmap.cjs': 'Heatmap',
  '../stats/task-link.cjs': () => null,
  '../stats/list-state.cjs': {listState: () => ({rows: []}), missingText: () => ''},
  '../stats/timeline-section.cjs': {TimelineSection: () => null},
  '../item/ranking-name.cjs': () => ({key: 'title'}),
  '../item/recent-columns.cjs': () => [],
  '../stats/node-scope-picker.cjs': () => null,
};
runInNewContext(readFileSync('packages/addons/tasks/client/views/stats.cjs', 'utf8'), {module: mod, require: name => { assert(name in stubs, 'unexpected require: ' + name); return stubs[name]; }});
const calls = [];
const api = {call: async (action, args) => {calls.push({action, args}); return {result: {today: snapshot, totals: {total: 1, active: 1, done: 0, overdue: 0}, rates: {}, breakdowns: {}, range: {from: '2000-01-01', to: '2000-01-31'}}};}};
statsStore.reset();
// TasksStatsView 现在直接渲染 body（沙箱无 document 退化路径），重渲染就是再调一次。
const render = () => {cursor = 0; return mod.exports.TasksStatsView({api, lang: 'zh'});};
const flush = async () => {const pending = effects; effects = []; pending.forEach(fn => fn()); for (let i=0;i<12;i++) await Promise.resolve();};
render(); await flush();
const walk = (n) => (n && typeof n === 'object' ? [n, ...(n.children || []).flatMap(walk)] : []);
const pick = (type) => walk(render()).find(n => n.type === type);
const view = render();
// 5.2.21 版面重排：时间范围切到页面顶部工具栏，不再夹在卡片之间。
assert.equal(view.children[0].type, 'RangeSwitch', '范围开关在页面顶部');
const grid = view.children[1];
assert.equal(grid.props.className, 'wbt-sgrid');
// 今日卡归入「今日」分区：存量归零时依然保留（当日快照独立于存量）。
const todaySect = grid.children[0];
assert.equal(todaySect.type, 'Section');
assert.equal(todaySect.props.title, '今日');
assert.equal(pick(Today).props.today, snapshot);
assert.ok(walk(render()).some(n => n.type === 'Section' && n.props.title === '活动与趋势'), '活动与趋势分区存在');
assert.equal(walk(render()).filter(n => n.type === 'Heatmap').length, 1);
const rangeSwitch = pick('RangeSwitch');
rangeSwitch.props.onChange('7d'); render(); await flush();
assert.equal(calls.at(-1).args.range, '7d');
assert.equal(pick(Today).props.today, snapshot, '切换范围不影响今日快照');
pick('RangeSwitch').props.onCustomChange({from: '1999-01-01', to: '1999-01-02'}); render(); await flush();
assert.equal(calls.at(-1).args.from, '1999-01-01');
assert.equal(pick(Today).props.today.date, '2000-01-02');
console.log('TODAY UI PASS: bilingual metrics (5 cards incl. claimed), precision, zero, empty, legacy, server date, order and range independence');
