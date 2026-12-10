/** Isolated in-memory DB; exercise registered actions, never the installed workbench. */
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { setup } from '../../../packages/addons/tasks/lib/index.js';
import { activityCalendar } from '../../../packages/addons/tasks/lib/stats/activity-calendar.js';
const db = new DatabaseSync(':memory:'), actions = new Map();
setup({db, addon:{version:'test'}, log(){}, hasDomain:()=>false, action:(name,def)=>actions.set(name,def)});
const call=(name,args={})=>actions.get(name).execute(args,{origin:'agent'});
const list=args=>call('tasks.list',{statuses:[],...args});
const ids=result=>result.records.map(r=>r.id);
const leap='2024-02-29';
// 5.6.0 起回执多一个 scope 回显节点范围；这里只关心活动本身，单独断言 scope 后剔除。
const noScope = (value) => { const {scope, ...rest} = value; return rest; };
try {
  db.exec("INSERT INTO task_node(id,name,type,parent_id,path,created_at,updated_at) VALUES('calendar','Calendar','1','1','/1/',0,0)");
  const insert=db.prepare('INSERT INTO task(id,title,status,table_id,publish_date,target_date,done_date,shutdown_date,restart_key,created_at,updated_at,deleted_at,claimed_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)');
  const add=(id,status,publish,done=null,shutdown=null,deleted=null,restart=null,claimed=null)=>insert.run(id,id,status,'calendar',publish,leap,done,shutdown,restart,Date.parse('2024-03-01T00:30:00+14:00'),0,deleted,claimed);
  add('done-a','2',leap,leap);
  add('done-b','2','2024-01-01',leap);
  add('closed','1',leap,leap,leap);
  add('active-stale','0',leap,leap,leap);
  add('restarted','3',leap,leap,leap,null,'source');
  add('restart-child','2','2024-03-01','2024-03-01',null,null,'source');
  add('deleted','2',leap,leap,null,123);
  add('previous','2','2023-12-31','2023-12-31');
  add('next','1','2025-01-01',null,'2025-01-01');
  add('bad-date','2','2024-02-30','2024-02-30');
  // 接取日优先取 claimed_at 的本地日；这里 09:00 UTC 在 UTC+14 与 UTC-8 都落在同一本地日。
  add('claimed-pref','2','2024-06-01',null,null,null,null,Date.UTC(2025,0,3,9));
  const before=db.prepare('SELECT total_changes() n').get().n;
  const calendar=call('tasks.activityCalendar',{year:2024});
  assert.deepEqual(noScope(calendar),{year:2024,days:[
    {date:'2024-01-01',publish:1,done:0,shutdown:0,claimed:1,target:0},
    {date:leap,publish:4,done:2,shutdown:1,claimed:1,target:10},
    {date:'2024-03-01',publish:1,done:1,shutdown:0,claimed:1,target:0},
    {date:'2024-06-01',publish:1,done:0,shutdown:0,claimed:0,target:0},
  ],totals:{publish:7,done:3,shutdown:1,claimed:3,target:10,total:14},max:{publish:4,done:2,shutdown:1,claimed:1,target:10,total:8}});
  const {requested:scopedRequested,...scopedRest}=calendar.scope;
  assert.deepEqual(scopedRest,{nodeId:'1',nodeTitle:'全部任务组',nodePath:'全部任务组',isRoot:true,tableCount:2,fallback:false},'回执回显生效的节点范围');
  assert.equal(calendar.scope.fallback,false,'根节点不标记回退');
  // 指定子树后活动口径收窄，scope 回显所选节点。
  const scoped=call('tasks.activityCalendar',{year:2024,nodeId:'calendar'});
  assert.equal(scoped.scope.nodeId,'calendar');
  assert.equal(scoped.scope.isRoot,false);
  assert.equal(scoped.scope.tableCount,1);
  assert.equal(scoped.totals.total,calendar.totals.total,'全部任务都挂在这张表上，口径一致');
  assert.equal(calendar.totals.total,14,'活动总数只累加四类事件，不含目标');
  assert.equal(calendar.max.total,8,'max.total 不受目标影响');
  assert.equal(calendar.totals.target,10,'目标按 target_date 计数，排除已删除任务');
  // 只在目标日有值的日期也要出现在 days 里，且仍不改变活动总数。
  db.prepare("UPDATE task SET target_date='2024-07-07' WHERE id='active-stale'").run();
  const planOnly=call('tasks.activityCalendar',{year:2024});
  const july=planOnly.days.find(day=>day.date==='2024-07-07');
  assert.deepEqual(july,{date:'2024-07-07',publish:0,done:0,shutdown:0,claimed:0,target:1},'只有目标计划的日期也返回');
  assert.equal(planOnly.totals.total,calendar.totals.total,'目标维度不改活动总数');
  assert.equal(planOnly.totals.target,10,'目标总数不变');
  db.prepare("UPDATE task SET target_date=? WHERE id='active-stale'").run(leap);
  const nextYear=call('tasks.activityCalendar',{year:2025});
  assert.deepEqual(nextYear.days,[
    {date:'2025-01-01',publish:1,done:0,shutdown:1,claimed:0,target:0},
    {date:'2025-01-03',publish:0,done:0,shutdown:0,claimed:1,target:0},
  ],'claimed_at 本地日优先于发布日');
  assert.equal(nextYear.totals.target,0,'跨年目标不计入其它年份');
  const before2=db.prepare('SELECT total_changes() n').get().n;
  call('tasks.activityCalendar',{year:2024});
  assert.equal(db.prepare('SELECT total_changes() n').get().n,before2,'calendar is read-only');
  const recentDone=call('tasks.statsReport',{range:'all',recentDoneLimit:50}).lists.recentDone;
  for(const day of calendar.days) {
    const recentIds=recentDone.filter(row=>row.date===day.date).map(row=>row.id).sort();
    assert.equal(recentIds.length,day.done,'statsReport recentDone matches calendar '+day.date);
    assert.deepEqual(recentIds,ids(list({activityDate:day.date,activityType:'done'})).sort());
  }
  let queries=0;
  activityCalendar({prepare(sql){if(/FROM task_node/.test(sql)) return db.prepare(sql);queries++;assert.match(sql,/GROUP BY/);return db.prepare(sql);}},{year:2024});
  assert.equal(queries,1,'one SQL aggregation, not per-day queries');
  for(const day of calendar.days) for(const type of ['publish','done','shutdown','claimed']) {
    const args={activityDate:day.date,activityType:type,sort:'created'};
    const result=list(args);
    assert.equal(result.total,day[type],day.date+' '+type);
    assert.equal(result.filter.activityType,type);
    const exported=call('tasks.export',{statuses:[],...args});
    assert.deepEqual(JSON.parse(exported.content).tasks.map(r=>r.id),ids(result));
  }
  assert.deepEqual(ids(list({activityDate:'2025-01-03',activityType:'claimed',sort:'created'})),['claimed-pref'],'claimed_at preferred over publish day');
  assert.equal(list({claimedFrom:leap,claimedTo:leap}).total,1,'claimed range falls back to publish day');
  assert.equal(list({claimedFrom:'2025-01-03',claimedTo:'2025-01-03'}).total,1,'claimed range prefers claimed_at');
  assert.equal(list({claimedFrom:'2024-06-01',claimedTo:'2024-06-01'}).total,0,'claimed_at overrides the publish day in a range');
  const swapped=list({claimedFrom:'2025-01-04',claimedTo:'2025-01-03'});
  assert.equal(swapped.notices[0].code,'claimed_range_swapped');assert.equal(swapped.filter.claimedFrom,'2025-01-03');
  assert.deepEqual(ids(list({activityDate:leap,sort:'created'})),['done-a','done-b']);
  assert.equal(list({activityDate:leap,activityType:'publish',status:'2'}).total,1,'AND with status');
  assert.deepEqual(ids(list({activityDate:leap,titleKey:'done-b'})),['done-b'],'AND with search');
  const page=list({activityDate:leap,activityType:'publish',sort:'created',pageNumber:2,pageSize:2});
  assert.equal(page.total,4);assert.deepEqual(ids(page),['done-a','restarted']);
  assert.deepEqual(noScope(call('tasks.activityCalendar',{year:2022})),{year:2022,days:[],totals:{publish:0,done:0,shutdown:0,claimed:0,target:0,total:0},max:{publish:0,done:0,shutdown:0,claimed:0,target:0,total:0}});
  for(const year of [undefined,null,'2024',2024.5,NaN,Infinity,1899,10000]) assert.throws(()=>call('tasks.activityCalendar',{year}),/year/);
  for(const year of [1900,2000,9999]) assert.equal(call('tasks.activityCalendar',{year}).year,year);
  for(const date of ['',null,'2023-02-29','1900-02-29','2024-04-31','2024-1-01','1899-12-31','10000-01-01',"2024-02-29' OR 1=1 --"]) {
    for(const action of ['tasks.list','tasks.export']) assert.throws(()=>call(action,{activityDate:date}),/activityDate/);
  }
  for(const type of ['all','restart','',null,1]) assert.throws(()=>list({activityDate:leap,activityType:type}),/activityType/);
  assert.throws(()=>list({activityType:'done'}),/activityDate/);
  assert.equal(list({activityDate:'2000-02-29'}).total,0);
  for(const tz of ['Pacific/Kiritimati','America/Los_Angeles','Asia/Shanghai']) {
    process.env.TZ=tz;assert.deepEqual(call('tasks.activityCalendar',{year:2024}),calendar,'stored local dates never shift with timezone');assert.deepEqual(call('tasks.activityCalendar',{year:2025}),nextYear,'claimed_at local day never shifts with timezone');
  }
  const schema=actions.get('tasks.activityCalendar').input;
  assert.deepEqual(schema.required,['year']);assert.equal(schema.properties.year.minimum,1900);assert.equal(schema.properties.year.maximum,9999);
  for(const name of ['tasks.list','tasks.export']) assert.deepEqual(actions.get(name).input.properties.activityType.enum,['publish','done','shutdown','claimed']);
  console.log('ACTIVITY CALENDAR PASS: claimed (COALESCE claimed_at/publish) + leap/year boundaries, sparse aggregation, status/deletion/restarted records, read-only, timezone, strict validation, list/export consistency, AND filters, sorting/pagination, schema');
} finally { db.close(); }
