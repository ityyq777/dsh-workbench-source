import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { DatabaseSync } from 'node:sqlite';
import { ensureSchema } from '../../../packages/addons/tasks/lib/db/db.js';
import { statsReport } from '../../../packages/addons/tasks/lib/stats/stats.js';

const db = new DatabaseSync(':memory:');
try {
  ensureSchema(db, () => {});
  const insert = db.prepare("INSERT INTO task(id,title,table_id,status,publish_date,target_date,created_at,updated_at,deleted_at) VALUES(?,?,?,?,'2026-11-09','2026-11-09',?,?,?)");
  for (const [id,status,deleted] of [['a','0',null],['b','2',null],['c','2',null],['r','3',null],['k','4',null],['deleted','1',1]]) insert.run(id,id,'fixture',status,1,1,deleted);
  const before = db.prepare('SELECT total_changes() n').get().n;
  const report = statsReport(db, { range: 'all' });
  assert.deepEqual(report.breakdowns.status.map(s => [s.key,s.count]), [['0',1],['1',0],['2',2],['4',1]], '已接取单列计入状态构成');
  assert.equal(report.breakdowns.status.find(s => s.key === '0').label, '已开启');
  assert.equal(report.totals.restarted,1);
  assert.equal(report.totals.total,5,'other KPI totals retain their existing meaning');
  assert.equal(report.totals.claimed,1);
  assert.equal(db.prepare('SELECT total_changes() n').get().n,before);
} finally { db.close(); }

let fixture, hook;
const React = {
  createElement: (type,props,...children) => ({type,props:props||{},key:props?.key,children:children.flat(Infinity)}),
  useMemo: fn => fn(), useCallback: fn => fn, useEffect: () => {}, useRef: value => ({current:value}),
  // 数据槽位：range/dimension/recent 三个 useState 之后才是 data（第 4 个）。
  useState: value => [++hook === 4 ? fixture : value, () => {}],
};
function load(path, dependencies) {
  const module = {exports:{}};
  vm.runInNewContext(readFileSync(new URL(path,import.meta.url),'utf8'), {module,require: name => {assert(name in dependencies,name);return dependencies[name];},Intl,Date,console});
  return module.exports;
}
const charts = load('../../../packages/addons/tasks/client/stats/charts.cjs', {
  react: React,
  '../../../lib/date-picker.cjs': load('../../../packages/addons/lib/date-picker.cjs', { react: React }),
  '../../../lib/stats-charts.cjs': load('../../../packages/addons/lib/stats-charts.cjs', { react: React, './date-picker.cjs': load('../../../packages/addons/lib/date-picker.cjs', { react: React }) }),
  '../../../lib/date-picker-styles.cjs': () => '',
  './trend-interaction.cjs': { useTrendInteraction: () => ({}) },
});
// 四壳拆分后 body 订阅模块级总线；沙箱里加载真 store（其依赖只有 bus.cjs），
// 每轮用例前 reset() 清掉上一 fixture 的状态。
const statsStore = load('../../../packages/addons/tasks/client/stats/store/index.cjs', { './bus.cjs': load('../../../packages/addons/tasks/client/stats/store/bus.cjs', {}) });
const view = load('../../../packages/addons/tasks/client/views/stats.cjs', {
  react:React, '../stats/charts.cjs':charts, '../../../lib/config-client.cjs':{useConfig:()=>({ready:true,values:{}})},
  '../stats/store/index.cjs':statsStore,
  '../item/recent-columns.cjs':()=>[], '../item/ranking-name.cjs':()=>({key:'title'}), '../stats/heatmap.cjs':()=>null, '../stats/today.cjs':()=>null, '../stats/timeline-section.cjs':{TimelineSection:()=>null},
  '../stats/task-link.cjs':()=>null,
  '../stats/node-scope-picker.cjs':()=>null,
  '../stats/list-state.cjs':{listState:()=>({rows:[]}), missingText:()=>''},
});
function nodes(node) { return node && typeof node==='object' ? [node,...(node.children||[]).flatMap(nodes)] : []; }
const TOKENS = {'0':'business','1':'error','2':'success','4':'warn'};
for (const lang of ['zh','en']) for (const counts of [{'0':0,'1':2,'2':3,'4':1},{'0':2,'1':0,'2':3,'4':0},{'0':0,'1':0,'2':0,'4':0}]) {
  // Shuffled legacy payload proves colors follow keys, and restarted never leaks into the chart.
  fixture={totals:{total:99,restarted:94},breakdowns:{status:['2','3','4','0','1'].map(key=>({key,label:'legacy-'+key,count:key==='3'?94:counts[key]}))}};
  hook=0;
  statsStore.reset();
  statsStore.set({ loaded:true, data:fixture, loading:false });
  // TasksStatsView 现在直接渲染 body（沙箱无 document 退化宽档），取 children 即可。
  const outer=view.TasksStatsView({lang,api:{}});
  const body=outer;
  const card=nodes(body).find(n=>n.key==='status');
  assert(card);
  const donut=card.children[0];
  const total=Object.values(counts).reduce((a,b)=>a+b,0);
  assert.equal(donut.props.total,total);
  assert.equal(donut.props.data.length,4,'已接取进入环形图');
  assert(!donut.props.data.some(s=>s.key==='3'));
  assert(donut.props.aria.includes((lang==='en'?'Tasks':'总任务')+' '+total));
  assert(!/legacy|Restarted|已重启/.test(donut.props.aria));
  const rendered=nodes(donut.type(donut.props));
  const segments=rendered.filter(n=>n.type==='circle'&&n.props.strokeDasharray);
  const dots=rendered.filter(n=>n.props.className==='wbt-dot');
  assert.equal(dots.length,4,'zero values retain their legend');
  assert.equal(segments.length,Object.values(counts).filter(Boolean).length,'zero values consume no arc');
  for(const d of donut.props.data) {
    const token=TOKENS[d.key];
    assert(d.color.includes('--dsw-alias-state-'+token+'-primary'));
    const segment=segments.find(n=>n.key===d.key);
    if(d.count) assert.equal(segment.props.stroke,d.color);
    assert(dots.some(n=>n.props.style.background===d.color));
  }
  if(total) assert(Math.abs(segments.reduce((sum,n)=>sum+Number(n.props.strokeDasharray.split(' ')[0]),0)-2*Math.PI*68)<1e-8);
}
console.log('STATUS CHART PASS: read-only four-state backend (incl. claimed), preserved KPI counts, reordered/legacy data, zero legends, full circle, semantic colors and bilingual accessible totals');
