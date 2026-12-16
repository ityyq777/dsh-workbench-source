// In-memory production entry bundle + component behavior. Never writes generated files or real DBs.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildSync } from "esbuild";
import { runInNewContext } from "node:vm";
// 客户端入口用构建期注入的 __ADDON_VERSION__ 声明版本，这里按 package.json 补同一个 define。
const STORAGE_VERSION = JSON.parse(readFileSync("packages/addons/storage/package.json", "utf8")).version;
const bundle = entry => buildSync({ entryPoints: [entry], bundle: true, write: false,
  format: "cjs", platform: "browser", external: ["react"], logLevel: "silent",
  define: { __ADDON_VERSION__: JSON.stringify(STORAGE_VERSION) } }).outputFiles[0].text;
let active, dirty, effects, tree, root, props;
const frames = new Map();
const React = {
  // 与真实 React 一致：单个字符串子节点直接作为 props.children，组件据此推断 aria-label。
  createElement(type, p, ...children) {
    // 与 React 对齐：没有位置子节点时取 props.children（共享按钮把子节点放 props 里，
    // jsx 运行时下位置参数会被当成 key 丢掉）。
    const kids = children.length ? children : p && p.children !== undefined ? [].concat(p.children) : [];
    return { type, props: { ...p, children: kids.length === 1 ? kids[0] : kids }, children: kids };
  },
  Fragment: "fragment", forwardRef: fn => p => fn(p, null),
  createContext: value => ({ value }), useContext: c => c.value,
  useMemo(fn,deps=[]) { const f=active,i=f.i++,old=f.slots[i]; if(!old||deps.some((v,j)=>v!==old.deps[j])) f.slots[i]={deps,value:fn()}; return f.slots[i].value; },
  useCallback(fn,deps) { return React.useMemo(()=>fn,deps); },
  useState(value) { const f=active,i=f.i++; if (!(i in f.slots)) f.slots[i]=typeof value==='function'?value():value; return [f.slots[i], v=>{ f.slots[i]=typeof v==='function'?v(f.slots[i]):v; dirty=true; }]; },
  useRef(value) { const f=active,i=f.i++; return f.slots[i] ||= { current:value }; },
  useEffect(fn,deps=[]) { const f=active,i=f.i++,old=f.slots[i]; if (!old || deps.some((v,j)=>v!==old.deps[j])) effects.push(()=>{old?.cleanup?.();f.slots[i]={deps,cleanup:fn()};}); }
};
const styles=[]; let addon;
const document={head:{appendChild:s=>styles.push(s.textContent)},getElementById:()=>null,querySelector:()=>null,
  createElement:()=>({setAttribute(){}}),addEventListener(){},removeEventListener(){},activeElement:null};
// Native EventTarget preserves listener registration, delivery and cleanup semantics.
const stored = new Map();
const window = Object.assign(new EventTarget(), {
  __WB_HOST__: { registerAddon: a => addon = a },
  localStorage: { getItem: key => stored.get(key) ?? null, setItem: (key, value) => stored.set(key, String(value)) },
});
const context={module:{exports:{}},window,document,URL,Event,CustomEvent,
  require:n=>{assert.equal(n,'react');return React;},setTimeout,clearTimeout,console};
// setTimeout 桩：真实定时器在虚拟机里永不触发，标签筛选的搜索防抖就永远跑不起来。
// 这里只收集回调，由测试在合适时机手动冲刷；clearTimeout 仍按 id 取消。
const pendingTimers=[];
function setTimeout(fn){pendingTimers.push(fn);return pendingTimers.length;}
function clearTimeout(id){pendingTimers[id-1]=null;}
function flushTimers(){for(let i=0;i<pendingTimers.length;i++){const fn=pendingTimers[i];if(fn)fn();}pendingTimers.length=0;}
// 可控时钟：配置客户端按域缓存 30s，尾部用例要越过 TTL 让新 api 桩的配置值生效。
let fakeNow = 1_000_000;
context.Date = { now: () => fakeNow };
const production = buildSync({ entryPoints: ['packages/addons/storage/client/client.src.cjs'], bundle: true, write: false,
  metafile: true, format: 'cjs', platform: 'browser', target: ['es2020'], external: ['react'], legalComments: 'none', logLevel: 'silent',
  define: { __ADDON_VERSION__: JSON.stringify(STORAGE_VERSION) } });
const productionBytes = production.outputFiles[0].contents.length;
// 体积上限从 250KB 提到 450KB：窄屏 v2 把储物的窄档卡片/步进器/面板栈收进主包，
// 未压缩入口实测 404KB（压缩后 196KB）；共享控件依旧外置（react external + icons 按需），
// 涨的是真实功能代码。上限留 10% 余量，再涨就该查是不是又内联了共享控件。
assert.ok(productionBytes < 450_000, 'storage entry must stay below 450KB unminified; got ' + productionBytes);
const iconInputs = Object.keys(production.metafile.inputs).filter(p => p.includes('/lucide-react/') && p.includes('/icons/'));
assert.ok(iconInputs.length > 0 && iconInputs.length <= 30, 'bundle only the selected glyphs and aliases, got ' + iconInputs.length);
runInNewContext(production.outputFiles[0].text, context);
console.log('Storage memory bundle:', productionBytes, 'bytes;', iconInputs.length, 'icon modules');
function expand(n,path='r') {
  if(Array.isArray(n))return n.map((v,i)=>expand(v,path+'/'+(v?.props?.key??i)));
  if(!n||typeof n!=='object')return n;
  if(typeof n.type==='function'){const key=path+':'+n.type.name;active=frames.get(key)||{slots:[],i:0};frames.set(key,active);active.i=0;return expand(n.type(n.props),key);}
  return {...n,children:expand(n.children,path)};
}
function render(){let guard=0;do{dirty=false;effects=[];tree=expand(React.createElement(root,props));for(const e of effects)e();}while(dirty&&++guard<30);assert.ok(guard<30);}
function resetFrames(){for(const frame of frames.values())for(const slot of frame.slots)slot?.cleanup?.();frames.clear();}
async function settle(){for(let i=0;i<20;i++){await Promise.resolve();if(dirty)render();}}
function all(n=tree,out=[]){if(Array.isArray(n))n.forEach(v=>all(v,out));else if(n&&typeof n==='object'){out.push(n);all(n.children,out);}return out;}
function text(n){return Array.isArray(n)?n.map(text).join(''):n&&typeof n==='object'?text(n.children):String(n??'');}
const cls=c=>all().filter(n=>(n.props.className||'').split(' ').includes(c));
const calls=[];
const item={id:'one',name:'Test inventory',remark:'**Stored body**',stock:'0',brand:'Maker',unit:'box',tags:[{id:'tag',name:'Tag'}],imgList:['https://example.test/a.png','https://example.test/b.png']};
const api={async call(name,args){calls.push({name,args});const values={};
  const result=(name==='wb.configCenterGet'||name.endsWith('configGet'))?{values,items:[{id:'list.pageSize',group:'list',type:'number',zh:'分页',en:'Page size',default:12}],groups:[{id:'list',zh:'列表',en:'List'}],overrides:{}}:
    name.endsWith('capabilities')?{tags:true}:name.endsWith('stats')?{total:1,tagged:1,withImages:1,recent:[item]}:
    name.endsWith('dataList')?{rows:[item],total:1,columns:[{name:'name',type:'TEXT'}]}:
    name==='storageTags.search'?{items:[{id:"tag",name:"Tag"}],total:1,hasMore:false}:name.endsWith('list')?{items:[item],total:24,pageNumber:1,pageSize:16,hasMore:true}:{};
  return {ok:true,result};}};
// 配置页已下线（1.7.0 起配置统一在宿主配置页），储物插件只剩「统计」「储物」两个视图。
assert.deepEqual(Array.from(addon.views,v=>v.id),['stats','storage'],'Action 页签已收敛到宿主「Action 权限」页，自带配置页已下线');
for(const v of addon.views){
  resetFrames();root=v.component;props={api,lang:'en'};render();
  assert.equal(cls('wbi-skeleton-card').length,3,v.id+' initial loading has three cards');
  await settle();
  const icons=all().filter(n=>n.type==='svg');assert.ok(icons.length>=3,v.id+' has at least three actual SVG icons');
  for(const svg of icons){assert.ok([11,14,16,48].includes(Number(svg.props.width)));assert.equal(svg.props.strokeWidth,2);assert.equal(String(svg.props['aria-hidden']),'true',v.id+' icon aria-hidden');}
  for(const n of all().filter(n=>n.type==='button'&&(n.props.className||'').includes('wbi-icon'))){
    assert.ok(n.props['aria-label'],v.id+' labeled action');
    // 纯图标按钮靠 title 补悬浮提示；图标 + 文字按钮不再挂 title（文字就印在按钮上，再弹原生提示是噪音）。
    if(n.props.className.includes('wbi-icon-only')){assert.ok(n.props.title,v.id+' titled action');assert.equal(text(n),'');}
  }
  // 窄屏 v2 顶栏图标按钮只剩 aria-label，所以两种取法都要认。
  const refresh=all().find(n=>n.type==="button"&&(text(n)==="Refresh"||n.props['aria-label']==="Refresh"));
  assert.ok(refresh,v.id+" refresh control"); const before=calls.length; refresh.props.onClick(); await settle();
  assert.ok(calls.length>before,v.id+" refresh invokes real component callback");
  if(v.id==='storage'){
    // 窄屏 v2：备注正文收进详情面板，先开详情再验证 Markdown 体与逐块切换。
    const openDetail=()=>{cls('wbi-item')[0].props.onClick();render();};
    openDetail(); await settle();
    assert.equal(cls('wb-markdown').length,1,'storage-only installation defaults to Markdown');
    assert.ok(all().some(n=>n.type==='strong'&&text(n)==='Stored body'));
    window.localStorage.setItem('wb.bodyMode','text');
    window.dispatchEvent(new Event('storage'));render();
    assert.equal(cls('wb-markdown').length,1,'global storage events cannot change a mounted description');
    const localToggle = () => cls('wb-body-toggle')[0];
    assert.equal(localToggle().props['aria-pressed'],true);
    localToggle().props.onClick({stopPropagation(){}});render();
    assert.equal(cls('wb-body-text').length,1,'local button switches only this description');
    assert.equal(text(cls('wb-body-text')[0]),'**Stored body**');
    assert.equal(localToggle().props['aria-pressed'],false);
    assert.ok(all(localToggle()).some(n=>n.type==='svg'&&n.props.className.includes('lucide-pilcrow')));
    window.localStorage.setItem('wb.bodyMode','markdown');
    window.dispatchEvent(new CustomEvent('wb-body-mode',{detail:'markdown'}));render();
    assert.equal(cls('wb-body-text').length,1,'same-window global events cannot replace local state');
    localToggle().props.onClick({stopPropagation(){}});render();
    assert.equal(cls('wb-markdown').length,1);
    assert.ok(calls.every(c=>!c.name.startsWith('tasks.')),'storage never calls task config APIs');
    // 关闭详情，回到卡片流。
    const closeBtn=all().find(n=>n.type==='button'&&n.props['aria-label']==='关闭');
    assert.ok(closeBtn,'detail panel offers a close button');
    closeBtn.props.onClick();render();await settle();
    assert.ok(!cls('wb-body-toggle').length,'closing the panel unmounts the description');
    // 顶栏：新增是主按钮；数量在卡片上就地步进，失焦才提交。
    const button=label=>all().find(n=>n.type==='button'&&(text(n)===label||n.props['aria-label']===label));
    const latest=()=>calls.filter(c=>c.name==='storage.list').at(-1).args;
    assert.ok(button('Add').props.className.includes('wbi-primary'));
    const stockInput=all().find(n=>n.type==='input'&&(n.props.className||'').includes('wbctl-num-input'));
    assert.ok(stockInput,'card exposes an inline quantity field');
    stockInput.props.onChange({target:{value:'2'}});
    // 输入触发重渲染后要重新取节点：旧节点上的 onBlur 还是失焦前的闭包。
    render();
    const stockInputAfter=all().find(n=>n.type==='input'&&(n.props.className||'').includes('wbctl-num-input'));
    stockInputAfter.props.onBlur();
    await settle();
    const updateCall=calls.filter(c=>c.name==='storage.update').at(-1);
    assert.equal(updateCall.args.stock,'2','blur commits the inline quantity');
    assert.equal(updateCall.args.id,'one','blur commits to the edited record');
    // 排序收进筛选面板。
    button('Filter').props.onClick();render();await settle();
    const sortBtn=button('Desc ↓');
    assert.ok(sortBtn,'sort order lives in the filter panel');
    sortBtn.props.onClick();render();await settle();
    assert.equal(latest().sortOrder,'asc','sort button changes list request');
    // 翻页仍是底部页码。
    const next=all().find(n=>n.type==='button'&&text(n).startsWith('Next'));
    assert.ok(next,'pager offers next page');
    next.props.onClick();render();await settle();
    assert.equal(latest().pageNumber,2,'pager requests the next page');
    // 标签筛选收进筛选面板，选中即过滤并重置页码。
    const tfBtn=all().find(n=>n.type==='button'&&text(n).startsWith('Tag filter'));
    assert.ok(tfBtn,'filter panel exposes the tag filter control');
    tfBtn.props.onClick({stopPropagation(){}});render();flushTimers();await settle();
    // 多选清单的选项是 label + 原生 checkbox，勾选即切换。
    const option=all().find(n=>n.type==='label'&&String(n.props.className||'').includes('wbck-opt')&&text(n)==='Tag');
    assert.ok(option,'tag picker lists the searched tag');
    const optionBox=all(option).find(n=>n.type==='input');
    assert.ok(optionBox,'tag option is a real checkbox');
    optionBox.props.onChange();render();await settle();
    assert.equal(latest().tagIds[0],'tag','picking a tag filters the real request');
    assert.equal(latest().pageNumber,1,'filter resets pagination');
    const clearBtn=all().find(n=>n.type==='button'&&n.props.title==='Clear');
    assert.ok(clearBtn,'tag filter menu offers clear');
    clearBtn.props.onClick({stopPropagation(){}});render();await settle();
    assert.equal(latest().tagIds.length,0,'clear removes filter');
    // 筛选面板还开着：先关掉再回卡片流（panel-stack 禁止在底部面板上再压面板）。
    const doneBtn=all().find(n=>n.type==='button'&&text(n)==='Done');
    assert.ok(doneBtn,'filter panel offers a done button');
    doneBtn.props.onClick();render();await settle();
    // 编辑走整屏面板。
    openDetail(); await settle();
    button('Edit').props.onClick();render();await settle();
    assert.ok(all().some(n=>n.props.role==='dialog'),'edit still opens editor');
  }
  root=v.icon;resetFrames();render();assert.equal(all().filter(n=>n.type==='svg').length,1,'tab icon renders');
}
assert.ok(!calls.some(c=>c.name==='storage.dataTables'),'插件不再调用自带的存储数据页 action（数据浏览走宿主统一数据页）');
resetFrames(); root=addon.views.find(v=>v.id==='storage').component;
// 配置播种的前提是本地从未显式选择过正文模式：清掉上面用例留下的偏好与记号。
stored.clear();
// 配置客户端按域缓存 30s：把时钟推过 TTL，新的 api 桩才能注入不同配置。
fakeNow += 60_000;
props={lang:'en',api:{async call(name,args){const response=await api.call(name,args);// 配置页下线后页面直接读宿主配置中心，改名不影响注入的初始值。
  if(name==='wb.configCenterGet'||name==='storage.configGet')response.result.values['ui.bodyMode']='text';return response;}}};
render(); await settle();
// v2：配置注入的正文模式体现在详情面板里，先开详情再断言。
cls('wbi-item')[0].props.onClick();render();await settle();
assert.equal(cls('wb-body-text').length,1,'storage config initial value reaches Records → detail description');
assert.equal(cls('wb-markdown').length,0);
const css=styles.join(String.fromCharCode(10));
for(const token of ['--wb-radius-card','--wb-space-md','--wb-border','--wb-description-bg','--wb-motion:140ms'])assert.ok(css.includes(token),token);
// v2：KPI 的 480px 容器查询已换成 display 变体，不再断言固定容器查询；
// 仍断言按钮标签隐藏、减动效与图标按钮尺寸这三条像素契约。
assert.match(css,/wbi-btn-label{display:none/);
assert.match(css,/prefers-reduced-motion:reduce/);assert.match(css,/animation:none!important/);
assert.match(css,/wbi-icon-only{width:32px;height:32px/);
// Assert the loaded CSS contract, including selectors shared by all rendered button families.
const rule=selector=>[...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].filter(m=>m[1].trim().split(',').map(s=>s.trim()).includes(selector)).map(m=>m[2]).join(';');
assert.match(css,/--wb-btn-bg:transparent/);
assert.match(css,/--wb-btn-hover-bg:color-mix\(in oklab,currentColor 6%,transparent\)/);
assert.match(css,/--wb-btn-active-bg:color-mix\(in oklab,currentColor 11%,transparent\)/);
assert.match(css,/--wb-btn-size-sm:32px/);
assert.match(css,/--wb-btn-focus:2px solid var\(--dsw-alias-brand-primary,#2563eb\)/);
assert.match(css,/--wb-btn-focus-offset:2px/);
// 数据页已收敛到宿主统一「数据」页（6da3a38），`.wbi-data :is(button)` 一族随之消失；
// 这里只校验仍在用的按钮族。
for(const selector of ['.wbi-btn','.wbi-image']){
  assert.match(rule(selector),/border:none/);
  assert.match(rule(selector),/background:var\(--wb-btn-bg\)/);
  assert.match(rule(selector+':enabled:hover'),/background:var\(--wb-btn-hover-bg\)/);
  assert.match(rule(selector+':enabled:active'),/background:var\(--wb-btn-active-bg\)/);
  assert.match(rule(selector+':focus-visible'),/outline:var\(--wb-btn-focus\);outline-offset:var\(--wb-btn-focus-offset\)/);
}
// 0.7.40 起样式不再写死色兜底：token 必须直接引用，缺变量时由主题层兜（见 AGENTS 界面红线 3）。
assert.match(rule('.wbi-btn.wbi-primary'),/color:var\(--dsw-alias-label-primary-inverted\)/);
assert.match(rule('.wbi-btn.wbi-primary:enabled:hover'),/var\(--wb-btn-primary-bg\)/);
assert.match(rule('.wbi-btn.wbi-danger:enabled:hover'),/color:var\(--wb-btn-danger-fg\)/);
assert.equal(rule('.wbi-danger'),'','danger does not color idle buttons red');
assert.doesNotMatch(rule('.wbi-chip'),/background:/,'chips use the same transparent base');
assert.match(rule('.wbi-stock'),/display:inline-flex;align-items:center;gap:5px/);
assert.equal(rule('.wbi-stock .wbi-svg'),'','stock spacing must not treat its icon as a separator');
assert.doesNotMatch(rule('.wbi-btn'),/border:1px solid/);
// Run the established gallery/selection regression scenarios against real bundled lucide.
const lucideCode=bundle('packages/addons/storage/client/ui/icons.cjs');
const iconModule={exports:{}};runInNewContext(lucideCode,{module:iconModule,require:()=>React});
for(const [name,size,expected] of [["box",48,14],["box",99,14],["empty",48,48],["tag",11,11]]){
  root=iconModule.exports.Icon;props={name,size};frames.clear();render();
  assert.equal(Number(all().find(n=>n.type==="svg").props.width),expected,"only empty states allow 48px");
}
assert.ok(readFileSync("packages/addons/tasks/client/ui/styles.cjs","utf8").includes("visual-tokens.cjs"));
await import("./test-storage-cards.mjs");
await import("./test-storage-selection.mjs");
console.log('PASS storage visual: real bundle/SVG, four views and tabs, labels, tokens, skeletons, gallery and selection regressions');
