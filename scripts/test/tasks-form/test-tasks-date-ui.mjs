/** Real component event regressions; API calls are isolated spies, never production writes. */
import assert from 'node:assert/strict';
import Module, { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import RealReact from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
const require = createRequire(import.meta.url), dir = '../../../packages/addons/tasks/client/';
const copy = require(dir+'ui/copy.cjs');
let state=[], cursor=0, effects=[];
const memo=(fn,deps)=>{const i=cursor++,old=state[i];if(!old||deps.some((v,j)=>v!==old.deps[j]))state[i]={value:fn(),deps};return state[i].value;};
const React={
  createElement:(type,props,...children)=>({type,key:props?.key,props:props||{},children:children.flat(Infinity).filter(x=>x!=null)}),
  useState:v=>{const i=cursor++;if(!(i in state))state[i]=v;return [state[i],v=>state[i]=typeof v==='function'?v(state[i]):v];},
  useId:()=>"date-test", useRef:v=>{const i=cursor++;return state[i] ||= {current:v};}, useMemo:memo,
  useCallback:(fn,deps)=>memo(()=>fn,deps), useEffect:(fn,deps)=>memo(()=>{effects.push(fn);},deps),
};
// 共享数字控件在模块顶层 require("react")，假 React 测试必须先拦截，否则会走到真 React 的 hook 报错。
const loadModule=Module._load;
Module._load=function(request,parent){if(request==='react'&&parent&&/number-field\.cjs$/.test(parent.filename||''))return React;return loadModule.apply(this,arguments);};
const NF=require('../../../packages/addons/lib/number-field.cjs');
const SW=require('../../../packages/addons/lib/switch.cjs');
const walk=n=>n&&typeof n==='object'?[n,...n.children.flatMap(walk)]:[];
const text=n=>n&&typeof n==='object'?n.children.map(text).join(''):String(n??'');
// DateFilter 只把 props 转给共享 RangePicker，RangePicker 再组合 Calendar；两者都是函数组件，
// 用假 React 直接调用只能拿到组件元素，所以需要递归展开到宿主元素才找得到 aria 与 data-day。
const expand=(node)=>{if(node&&typeof node==='object'&&typeof node.type==='function'){const inner=node.type({...node.props,React,h:React.createElement});return {...inner,children:inner.children.map(expand)};}if(node&&typeof node==='object'&&Array.isArray(node.children))return {...node,children:node.children.map(expand)};return node;};
const find=(tree,pred)=>{const n=walk(tree).find(pred);assert.ok(n,'expected control');return n;};
const reset=()=>{state=[];cursor=0;effects=[];};
const render=(C,p)=>{cursor=0;return C(p);};
const flush=async()=>{const jobs=effects;effects=[];jobs.forEach(fn=>fn());for(let i=0;i<12;i++)await Promise.resolve();};
const dirPath='packages/addons/tasks/client/';
function load(name,extra={}) { const mod={exports:{}};runInNewContext(readFileSync(dirPath+name,'utf8'),{module:mod,require:n=>n==='react'?React:extra[n]||createRequire(require.resolve(dir+name))(n),document:{getElementById(){return true;},addEventListener(){},removeEventListener(){}},Date,isFinite});return mod.exports; }
const dates=load('ui/date-filter.cjs');
assert.equal(dates.validDate('2025-02-29'),false);assert.equal(dates.validDate('2024-02-29'),true);
assert.equal(dates.validDate('2026-04-31'),false);assert.equal(dates.validDate('0000-01-01'),false);
const noop=()=>null,config={useConfig:()=>({ready:true,values:{'ui.defaultTab':8}})};
const View=require(dir+'views/tasks-view.cjs')({React,configClient:config,COPY:copy,TABS:[{id:8,en:'All'},{id:5,en:'Done'}],allTables:()=>[],treeWalk:()=>[],treeFlat:()=>[],cx:(...s)=>s.join(' '),injectCss:noop,Icon:noop,PathCrumbs:noop,TagFilter:noop});
reset();const calls=[];const props={lang:'en',api:{subscribe:()=>noop,call:async(action,args)=>{calls.push({action,args});return {ok:true,result:action==='tasks.list'?{items:[],total:30,pageNumber:1,pageSize:20,hasMore:true}:[]};}}};
const outer=View(props),Body=outer.type;
const draw=()=>render(Body,outer.props),list=()=>calls.filter(c=>c.action==='tasks.list').at(-1).args;
draw();await flush();
const status=key=>find(draw(),n=>n.props['data-status']===key);
const date=key=>find(draw(),n=>n.props.kind===key&&n.props.value?.from!==undefined);
const change=async(key,edge,value)=>{const control=date(key);control.props.onChange({...control.props.value,[edge.toLowerCase()]:value});draw();await flush();};
assert.equal(status('all').props.checked,true);
status('all').props.onChange();draw();await flush();
find(draw(),n=>n.type==='button'&&n.children.some(c=>c?.props?.name==='right')).props.onClick();draw();await flush();assert.equal(list().pageNumber,2);
await change('publish','From','2026-11-01');assert.equal(list().publishFrom,'2026-11-01');assert.equal(list().publishTo,undefined);assert.equal(list().pageNumber,1);
await change('publish','To','2026-11-09');assert.equal(list().publishTo,'2026-11-09');
await change('publish','From','2026-11-12');assert.equal(list().publishFrom,'2026-11-09');assert.equal(list().publishTo,'2026-11-12');assert.ok(text(draw()).includes('dates swapped'));
await change('publish','From','2026-02-30');assert.equal(list().publishFrom,'2026-11-09');assert.ok(text(draw()).includes('valid date'));
find(draw(),n=>n.type==='input'&&n.props.placeholder===copy.en.search).props.onChange({target:{value:'needle'}});
find(draw(),n=>n.type==='form').props.onSubmit({preventDefault(){}});
find(draw(),n=>n.props.ids&&n.props.onChange).props.onChange(['tag-a']);
status('0').props.onChange();draw();await flush();
assert.equal(status('all').props.checked,false);assert.ok(!date('done','From').props.disabled);assert.ok(!date('shutdown','From').props.disabled);
await change('done','From','2026-11-01');assert.deepEqual(list().statuses,[0,2]);assert.ok(text(draw()).includes('selected automatically'));assert.ok(!date('done','From').props.disabled);
find(draw(),n=>n.props['data-preset']==='urgent').props.onClick();draw();await flush();assert.deepEqual(list().statuses,[0]);assert.equal(list().priorityMin,8);assert.equal(list().priorityMax,10);assert.equal(list().difficultyMin,undefined);assert.ok(!("urgent" in list()));
status('3').props.onChange();draw();await flush();assert.deepEqual(list().statuses,[0,3]);assert.equal(list().priorityMin,8);
assert.equal(list().publishFrom,undefined,'preset replaces every condition');await change('publish','From','2026-11-09');assert.equal(list().publishFrom,'2026-11-09');assert.equal(list().titleKey,'needle');assert.deepEqual(list().tagIds,['tag-a']);
await change('done','To','2026-11-09');assert.equal(list().doneTo,'2026-11-09');
status('2').props.onChange();draw();await flush();assert.equal(list().doneTo,undefined);assert.ok(!date('done','To').props.disabled);
status('all').props.onChange();draw();await flush();assert.deepEqual(list().statuses,[]);assert.ok(!("urgent" in list()));assert.equal(list().priorityMin,undefined);
await change('done','From','2026-11-08');assert.deepEqual(list().statuses,[2]);assert.ok(text(draw()).includes('selected automatically'));
status('2').props.onChange();draw();await flush();assert.equal(status('all').props.checked,true);assert.equal(list().doneFrom,undefined);assert.equal(list().doneTo,undefined);
find(draw(),n=>n.props['aria-label']===copy.en.refresh).props.onClick();await flush();assert.equal(list().publishTo,undefined);
outer.props.viewParams={activityDate:'2026-11-09',activityType:'done'};draw();await flush();draw();await flush();assert.equal(list().publishFrom,undefined);assert.equal(list().publishTo,undefined);assert.equal(list().doneFrom,'2026-11-09');assert.equal(list().doneTo,'2026-11-09');assert.deepEqual(list().statuses,[2]);
reset();const tableOuter=View({...props,viewParams:{tableId:'table-a',groupId:'1'}});render(tableOuter.type,tableOuter.props);await flush();assert.equal(list().tableId,'table-a');assert.equal(list().publishFrom,undefined);assert.equal(list().publishTo,undefined);
for(const lang of ['zh','en']) {
 reset();const changed=[];const p={lang,value:{from:'2026-11-01',to:'2026-11-09'},onChange:v=>changed.push(v)};
 const drawDate=()=>{cursor=0;return expand(dates.DateFilter(p));};
 const trigger=()=>find(drawDate(),n=>n.props['aria-expanded']!==undefined);
 assert.equal(trigger().props['aria-expanded'],false);assert.ok(!walk(drawDate()).some(n=>n.props.type==='date'));
 trigger().props.onClick();assert.equal(trigger().props['aria-expanded'],true);
 const day=d=>find(drawDate(),n=>n.props['data-day']===d);
 day('2026-11-09').props.onClick();assert.equal(changed.length,0);
 day('2026-11-01').props.onClick();assert.equal(changed.at(-1).from,'2026-11-01');assert.equal(changed.at(-1).to,'2026-11-09');assert.equal(changed.at(-1).swapped,true);assert.equal(trigger().props['aria-expanded'],false);
 trigger().props.onClick();day('2026-11-05').props.onClick();day('2026-11-05').props.onClick();assert.equal(changed.at(-1).from,changed.at(-1).to);
 trigger().props.onClick();day('2026-11-08').props.onClick();find(drawDate(),n=>n.type==='button'&&text(n)===(lang==='en'?'Only start':'仅起始日期')).props.onClick();assert.equal(changed.at(-1).to,'');
 trigger().props.onClick();find(drawDate(),n=>n.props['aria-label']===(lang==='en'?'Next month':'下个月')).props.onClick();assert.ok(day('2026-12-01'));
 day('2026-12-01').props.onKeyDown({key:'ArrowLeft',preventDefault(){},currentTarget:{getAttribute:()=>'2026-12-01'}});assert.ok(day('2026-11-30'));
 find(drawDate(),n=>n.props['aria-label']===(lang==='en'?'Clear range':'清除范围')).props.onClick();assert.equal(changed.at(-1).from,'');assert.equal(changed.at(-1).to,'');
}
const ch=require(dir+'stats/charts.cjs').makeCharts('test-date');
for(const C of [ch.DateRangePicker,ch.RangeSwitch]) {
 // 自定义范围改由共享日期选择器承载，原生 input 的 min/max 已不存在：断言换成当前契约。
 const html=renderToStaticMarkup(RealReact.createElement(C,{custom:{from:'2026-11-01',to:'2026-11-09'},today:C===ch.RangeSwitch?'2026-11-08':undefined,customHint:'hint',options:C===ch.RangeSwitch?[{key:'7d',label:'7 days'}]:[],value:'7d',onChange(){}}));
 assert.ok(html.includes('2026-11-01 — 2026-11-09'));
 assert.ok(html.includes('role="status"'));
 assert.ok(html.includes('清除自定义范围'));
 assert.equal(html.includes('7 days'),C===ch.RangeSwitch);
 assert.equal(html.includes('刷新'),C===ch.RangeSwitch);
 // 上限与弹层契约：共享选择器的触发按钮带 aria-haspopup。
 assert.ok(html.includes('aria-haspopup="dialog"'));
}
const fakeCharts=load('stats/charts.cjs').makeCharts('partial');
let partialCalls=[],clearCalls=0;
// 共享选择器接管自定义范围后不再有原生 input/onInvalidInput：改为验证「只填一端读作起」「两端提交一次」「清除按钮」。
const partialTree=()=>{cursor=0;return expand(fakeCharts.DateRangePicker({custom:{from:'2026-11-01',to:''},onCustomChange:v=>partialCalls.push(v),onCustomClear:()=>clearCalls++}));};
assert.ok(text(partialTree()).includes('2026-11-01 起'),'single endpoint reads as onward');
find(partialTree(),n=>n.props['aria-expanded']!==undefined).props.onClick();
find(partialTree(),n=>n.props['data-day']==='2026-11-03').props.onClick();
find(partialTree(),n=>n.props['data-day']==='2026-11-07').props.onClick();
assert.deepEqual({...partialCalls.at(-1)},{from:'2026-11-03',to:'2026-11-07'});
find(partialTree(),n=>n.props['aria-label']==='清除自定义范围').props.onClick();
assert.equal(clearCalls,1);
// 优先级/难度区间：草稿提交、自动交换、互斥、紧急派生、刷新保留与导航回显
globalThis.sessionStorage = (() => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), clear: () => m.clear() }; })();
const model = require(dir+'views/task-filter-model.cjs');
assert.deepEqual(model.empty().priority, {min:'0',max:'10'});
assert.equal(model.all(model.empty()), true);
assert.equal(model.limit(model.empty(),'priority','min','11'), null, 'over the priority ceiling');
assert.equal(model.limit(model.empty(),'difficulty','max','0').value.difficulty.max, '0', 'zero is a valid endpoint');
assert.equal(model.limit(model.empty(),'difficulty','max','abc'), null, 'letters are rejected');
assert.equal(model.limit(model.empty(),'difficulty','max','2.5').value.difficulty.max,'2.5','difficulty accepts half steps');
assert.equal(model.limit(model.empty(),'difficulty','max','0.5').value.difficulty.max,'0.5','difficulty starts at half');
assert.equal(model.limit(model.empty(),'difficulty','max','2.3'), null, 'difficulty rejects non half steps');
assert.equal(model.limit(model.empty(),'difficulty','max','5.5'), null, 'difficulty stays within 0.5-5');
assert.equal(model.limit(model.empty(),'priority','min','2.5'), null, 'priority stays whole');
assert.deepEqual(model.limits.difficulty,{min:0,max:5,step:0.5});
const single = model.limit(model.empty(),'difficulty','min','5');
assert.equal(single.value.difficulty.min,'5');assert.equal(single.swapped,false,'a single endpoint needs no counterpart');
const both = model.limit({...model.empty(),difficulty:{min:'5',max:''}},'difficulty','max','2');
assert.deepEqual(both.value.difficulty,{min:'2',max:'5'}); assert.equal(both.swapped,true); assert.equal(both.clearsMissing,true);
assert.equal(model.args({...model.empty(),priority:{min:'6',max:'10'}}).priorityMin,6);
const urgentValue = {...model.empty(), priority:{min:'6',max:'10'}};
assert.ok(!('urgent' in model.args(urgentValue)), 'urgent is never sent');
assert.equal(model.activePreset(model.presetValue('urgent')),'urgent');
assert.equal(model.activePreset(model.empty()),'');
assert.deepEqual(model.args({...model.empty(),target:{from:'',to:'2026-11-09'}}).targetTo,'2026-11-09');
assert.equal(model.all({...model.empty(),difficulty:{min:'3',max:''}}),false);
assert.equal(model.includes({...model.empty(),difficulty:{min:'3',max:''}},'2'),true,'ranges do not drop status matches');
const saved = urgentValue; model.save(saved,false,{tableId:'t1'});
assert.deepEqual(model.load({tableId:'t1'}).value.priority,{min:'6',max:'10'});
assert.equal(model.load({tableId:'t2'}),null,'a different navigation target drops stale filters');
model.save({...saved,difficulty:{min:'3',max:'5'}},true,{});
const restored = model.load({});
assert.equal(restored.missing,false,'difficulty range wins over the stored missing flag');
assert.deepEqual(restored.value.difficulty,{min:'3',max:'5'});
model.save(model.empty(),false,{});
reset();const rangeCalls=[];const rangeProps={...props,api:{subscribe:()=>noop,call:async(action,args)=>{rangeCalls.push({action,args});return {ok:true,result:action==='tasks.list'?{items:[],total:0,pageNumber:1,pageSize:20,hasMore:false}:[]};}}};
const rangeOuter=View(rangeProps),RangeBody=rangeOuter.type;
const rangeDraw=()=>render(RangeBody,rangeOuter.props);
const rangeList=()=>rangeCalls.filter(c=>c.action==='tasks.list').at(-1).args;
rangeDraw();await flush();
const limitInputs=()=>walk(rangeDraw()).filter(n=>n.type===NF.NumberField);
const priorityMin=()=>limitInputs().find(n=>n.props.ariaLabel==='Minimum Priority');
const priorityMax=()=>limitInputs().find(n=>n.props.ariaLabel==='Maximum Priority');
const difficultyMax=()=>limitInputs().find(n=>n.props.ariaLabel==='Maximum Difficulty');
assert.equal(limitInputs().length,4,'two endpoints for each dimension');
assert.equal(priorityMin().props.max,10);assert.equal(difficultyMax().props.max,5);
assert.equal(priorityMin().props.step,1);assert.equal(difficultyMax().props.step,0.5,'difficulty steps by half');
assert.equal(difficultyMax().props.min,0);assert.equal(limitInputs().find(n=>n.props.ariaLabel==='Minimum Difficulty').props.step,0.5,'both difficulty endpoints step by half');
assert.equal(priorityMin().props.value,'0');assert.equal(priorityMin().props.allowEmpty,true,'清空端点即取消该边界');
assert.equal(priorityMin().props.integer,true);assert.equal(difficultyMax().props.integer,false);
const nfInput=node=>walk(node.type(node.props)).find(n=>n.type==='input'&&n.props.onChange);
const typeInto=(node,text)=>{const el=nfInput(node);el.props.onChange({target:{value:text}});};
// 共享控件只在失焦/回车时提交，必须重新渲染拿到新的闭包再失焦，否则提交的是旧草稿。
const commit=node=>{nfInput(node).props.onBlur();};
typeInto(priorityMin(),'6');assert.equal(rangeList().priorityMin,undefined,'draft is not committed while typing');
rangeDraw();commit(priorityMin());
rangeDraw();await flush();
assert.equal(rangeList().priorityMin,6);assert.equal(rangeList().priorityMax,10);
typeInto(priorityMax(),'10');commit(priorityMax());
rangeDraw();await flush();
assert.equal(rangeList().priorityMax,10);
assert.equal(find(rangeDraw(),n=>n.props['data-preset']==='urgent').props['aria-pressed'],false,'P6–10 is no longer a preset signature');
typeInto(priorityMin(),'11');commit(priorityMin());
const invalidOut=priorityMin().type(priorityMin().props);
assert.equal(rangeList().priorityMin,6,'invalid input keeps the previous range');
assert.ok(text(invalidOut).includes('between 0 and 10'),'越界只红字提示，不改写也不提交');
assert.equal(nfInput(priorityMin()).props.value,'11','草稿保留用户键入值，不被夹取');
rangeDraw();await flush();
// 设置难度区间会取消「仅未填难度」；勾选它又会清空难度区间。
typeInto(difficultyMax(),'3');commit(difficultyMax());
rangeDraw();await flush();
assert.equal(rangeList().difficultyMax,3);
// 「仅未填难度」是共享开关组件，渲染前只是元素，需调用一次拿到 role="switch" 的按钮。
const missingSwitch=find(rangeDraw(),n=>n.type===SW.Switch);
missingSwitch.type(missingSwitch.props).props.onClick({preventDefault(){}});
rangeDraw();await flush();
assert.equal(rangeList().difficultyMax,undefined,'checking the missing filter clears the difficulty range');
assert.equal(find(rangeDraw(),n=>n.props['data-status']==='all').props.checked,false);
// 显式导航回显四个值。
reset();const navOuter=View({...props,viewParams:{priorityMin:6,priorityMax:10,difficultyMin:2,difficultyMax:4}});
render(navOuter.type,navOuter.props);await flush();
assert.equal(list().priorityMin,6);assert.equal(list().priorityMax,10);assert.equal(list().difficultyMin,2);assert.equal(list().difficultyMax,4);
assert.equal(find(draw(),n=>n.props['data-preset']==='urgent').props['aria-pressed'],false);
assert.deepEqual(list().statuses,[]);
console.log('TASK DATE UI PASS: single/double/empty, invalid dates, swap notice, AND filters, quick presets, reset page, refresh/tab preservation, activity navigation, statistics compatibility');
