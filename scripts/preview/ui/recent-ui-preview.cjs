// Real components + real host outlet; all data stays in memory.
const React = require('react'), h = React.createElement;
const {createRoot} = require('react-dom/client');
const Outlet = require('../../../../packages/shell/client/view-outlet.cjs');
let addon;
window.__WB_HOST__ = {addons: [], registerAddon: a => addon = a};
try { require('../../../../packages/addons/tasks/client/client.src.cjs'); }
catch (err) { document.title = 'PREVIEW ERROR'; createRoot(document.getElementById('root')).render(React.createElement('pre', {style: {color: 'crimson', whiteSpace: 'pre-wrap'}}, String(err && err.stack || err))); throw err; }
const tree = [{id:'1',name:'全部任务',type:'2',children:[{id:'group',parent:'1',name:'研发组',type:'0',children:[{id:'table',parent:'group',name:'开发',type:'1'}]}]}];
const rows = Array.from({length:24}, (_,i) => ({id:'task'+i,title:['半星任务','零难度任务','未填任务','删表任务'][i%4]+i,difficulty:[2.5,0,null,5][i%4],tableId:i%4===3?null:'table',groupId:i%4===3?null:'group',tableDeleted:i%4===3,tableTitle:i%4===3?'已删除任务表':'开发',date:'2026-11-09',daysAgo:0}));
window.calls=[];
const api={subscribe:()=>()=>{},call:async(action,args={})=>{
 window.calls.push({action,args});let result=[];
 if(action==='wb.configCenterGet')result={values:{'ui.defaultTab':0,'ui.expandDepth':0,'list.sort':'difficulty','list.filterRestarted':true,'stats.sections':['today','kpi','eventTrend','status','priority','difficulty','recent'],'stats.showKpi':false}};
 if(action==='taskNodes.tree')result=tree;
 if(action==='taskNodes.path')result=[tree[0],tree[0].children[0],tree[0].children[0].children[0]];
 // 接取清单：同一批行补上真实接取日与接取人/办结人，用于核对「最近接取」列与空态文案。
 const claimedRows = rows.map((row,i) => Object.assign({}, row, {date:['2026-11-09','2026-11-07','2026-11-02','2026-10-30'][i%4], owner:i%3===0?'yyq':(i%3===1?'':(i%3===2?'agent':'yyq'))}));
 // 年度活动日历：只给少量天数，够画热力图即可（缺数据会显示「加载失败」）。
 if(action==='tasks.activityCalendar'){const days=Array.from({length:20},(_,i)=>({date:'2026-11-'+String(i+1).padStart(2,'0'),completed:i%3===0?2:0,published:i%2===0?1:0,shutdown:0,claimed:i%4===0?1:0,target:0}));result={year:2026,days,scope:{isRoot:true}};}
 if(action==='tasks.statsReport')result={generatedAt:Date.parse('2026-11-09T18:20:00+08:00'),totals:{total:24},lists:{recentPublish:rows,recentDone:rows,recentShutdown:rows,recentClaimed:claimedRows}};
 if(action==='tasks.list'){window.lastListArgs=args;result={records:[{id:'1',title:'全部该表任务',difficulty:2.5,status:'2',priority:0,tags:[]}],total:1,current:1,pageable:true};}
 return {ok:true,result};
}};
function App(){const [nav,setNav]=React.useState({id:'stats',params:{}});const navigate=(id,params={})=>setNav({id,params});
 return h(React.Fragment,null,h('nav',{style:{position:'fixed',top:0,background:'white',zIndex:5}},h('button',{onClick:()=>navigate('stats')},'返回统计'),h('button',{onClick:()=>navigate('tasks',{difficultyMissing:true})},'未填难度入口')),
 h('main',{id:'preview-scroll',style:{height:'640px',overflow:'auto',marginTop:32}},h(Outlet,{view:addon.views.find(v=>v.id===nav.id),viewProps:{api,lang:'zh',viewParams:nav.params,onNavigate:navigate}})));
}
const style=document.createElement('style');style.textContent='body{margin:20px;font:14px system-ui;color:#222;background:#fafafa}';document.head.appendChild(style);
createRoot(document.getElementById('root')).render(h(App));
// 截图用：?tab=claimed 时自动切到「最近接取」，省掉手工点击。
if(location.search.includes('tab=claimed'))setTimeout(function(){
 const tabs=[...document.querySelectorAll('[role=tab],.wbt-dims-tab')];
 const target=tabs.find(b=>/接取|Claimed/.test(b.textContent||''));
 if(target)target.click();
},60);
