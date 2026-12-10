/** Markdown/prefix/config regression: in-memory SQLite and fake browser storage only. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { performance } from 'node:perf_hooks';
import { DatabaseSync } from 'node:sqlite';
import { configDecl as tasksConfigDecl } from '../../../packages/addons/tasks/lib/infra/config.js';
import { configDecl as storageConfigDecl } from '../../../packages/addons/storage/lib/infra/config.js';
const require = createRequire(import.meta.url);
const { parse, createBody } = require('../../../packages/addons/lib/markdown.cjs');
const tick = String.fromCharCode(96), fence = tick.repeat(3);
const walk = n => Array.isArray(n) ? n.flatMap(walk) : n && typeof n === 'object' ? [n, ...walk(n.children || [])] : [];
const text = n => Array.isArray(n) ? n.map(text).join('') : n && typeof n === 'object' ? text(n.children) : String(n ?? '');
const tags = s => walk(parse(s)).map(n => n.tag);
for (let i = 1; i <= 6; i++) assert.ok(tags('#'.repeat(i) + ' heading').includes('h' + i));
assert.deepEqual(tags('a\nb\n\nc'), ['p', 'br', 'p']);
assert.deepEqual(tags('**bold** *italic* ' + tick + 'literal' + tick), ['p', 'strong', 'em', 'code']);
assert.deepEqual(tags('- parent\n  - child\n- sibling'), ['ul', 'li', 'ul', 'li', 'li']);
assert.deepEqual(tags('3. parent\n  1. child'), ['ol', 'li', 'ol', 'li']);
assert.equal(parse('3. start')[0].props.start, 3);
assert.deepEqual(tags('> quote\n\n---'), ['blockquote', 'p', 'hr']);
assert.deepEqual(tags(fence + 'js\n**raw** <script>x</script>\n' + fence), ['pre', 'code']);
assert.equal(text(parse(fence + '\n**raw**\n' + fence)), '**raw**');
assert.equal(text(parse(fence + '\nunclosed')), fence + '\nunclosed');
for (const source of ['[unclosed', '**open', '*open', tick + 'open', '<img src=x onerror=alert(1)>', '![image](https://example.test/x)', '__unknown__']) assert.equal(text(parse(source)), source);
assert.deepEqual(tags('\\*escaped\\* \\[link](https://example.test)'), ['p']);
for (const href of ['javascript:alert(1)', 'JaVaScRiPt:x', 'java\tscript:x', 'java\nscript:x', 'java\u0000script:x', 'data:text/html,x', 'vbscript:x', 'file:///x', '//evil.test', 'javascript&#58;x', 'javascript%3Ax', '%6aavascript:x', 'https&#58;//evil.test', 'https://bad\u0000.test']) assert.ok(!tags('[x](' + href + ')').includes('a'), href);
for (const href of ['https://example.test?q=needle', 'HTTP://example.test', 'mailto:x@example.test']) {
  const a = walk(parse('[needle](' + href + ')')).find(n => n.tag === 'a');
  assert.equal(a.props.href, href); assert.equal(a.props.target, '_blank'); assert.equal(a.props.rel, 'noopener noreferrer nofollow');
}
const source = '**same**'; assert.equal(parse(source), parse(source)); assert.notEqual(parse(source), parse(source, 'text')); assert.deepEqual(parse(source, 'text'), [source]);
const cached = parse('old-entry'); for (let i = 0; i < 110; i++) parse('entry-' + i); assert.notEqual(cached, parse('old-entry'));
const start = performance.now(); for (const value of ['['.repeat(200000), '[x]('.repeat(50000), '*'.repeat(200000), '> '.repeat(1000) + 'x']) parse(value);
assert.ok(performance.now() - start < 3000, 'adversarial parse bounded');
let state = [], cursor = 0;
const React = { createElement(type, props, ...children) { return { type, props: props || {}, children: children.flat(Infinity).filter(x => x != null) }; }, useState(v) { const i = cursor++; if (!(i in state)) state[i] = v; return [state[i], v => state[i] = v]; }, useRef() { return { current: null }; }, useEffect() {} };
const expand = n => Array.isArray(n) ? n.map(expand) : n && typeof n === 'object' ? typeof n.type === 'function' ? expand(n.type(n.props)) : { ...n, children: n.children.map(expand) } : n;
const Body = createBody(React, require('../../../packages/addons/tasks/client/ui/highlight.cjs')(React));
const rendered = expand(Body({ text: '**needle** [needle](https://example.test/needle)\n\n' + fence + '\nneedle **literal**\n' + fence, keyword: 'needle' }));
assert.equal(walk(rendered).filter(n => n.type === 'mark').length, 3);
assert.equal(walk(rendered).find(n => n.type === 'a').props.href, 'https://example.test/needle');
assert.ok(walk(rendered).every(n => !n.props.dangerouslySetInnerHTML));
const copy = require('../../../packages/addons/tasks/client/ui/copy.cjs');
const Task = require('../../../packages/addons/tasks/client/item/task-item.cjs')({ React, statusInfo: () => ({ zh: '开启', en: 'Active', cls: 'active' }), stars: () => '', pClass: () => 'low', today: () => '2026-11-09', daysBetween: () => 1, cx: (...x) => x.filter(Boolean).join(' '), Icon() {}, Countdown() {}, PathCrumbs() {} });
for (const lang of ['zh', 'en']) for (const card of [true, false]) {
  state = []; const calls = [];
  const props = { task: { id: 'x', title: 'title', description: '**description**', review: '*reflection*', status: '0', tags: [] }, t: copy[lang], lang, card, update: (_task, patch) => calls.push(patch) };
  const render = () => { cursor = 0; return Task(props); };
  let tree = render(); const labels = walk(tree).filter(n => n.props.className?.includes('wb-body-label'));
  assert.deepEqual(labels.map(text), lang === 'en' ? ['Description', 'Reflection'] : ['描述', '感受']);
  const sections = walk(tree).filter(n => n.type === "section");
  assert.equal(new Set(labels.map(n => n.props.id)).size, 2);
  assert.deepEqual(sections.map(n => n.props["aria-labelledby"]), labels.map(n => n.props.id));
  assert.deepEqual(walk(render()).filter(n => n.type === "section").map(n => n.props["aria-labelledby"]), sections.map(n => n.props["aria-labelledby"]));
  assert.ok(walk(tree).every(n => !n.props.onDoubleClick));
  for (const cls of ['wbt-title', 'wbt-desc wb-desc', 'wbt-review']) {
    const body = walk(tree).find(n => n.props.className === cls);
    assert.equal(body.props.onDoubleClick, undefined); assert.equal(body.props.title, undefined);
    assert.ok(!walk(body).some(n => n.type === 'button' || n.type === 'textarea'));
  }
  assert.ok(!walk(tree).some(n => n.props.className === 'wb-source-hint')); assert.deepEqual(calls, []);
  const controls = () => walk(render()).filter(n => n.props.onChange && n.props.mode);
  assert.deepEqual(controls().map(n => n.props.mode), ['markdown', 'markdown']);
  controls()[0].props.onChange('text');
  assert.deepEqual(controls().map(n => n.props.mode), ['text', 'markdown']);
  controls()[1].props.onChange('text');
  controls()[0].props.onChange('markdown');
  assert.deepEqual(controls().map(n => n.props.mode), ['markdown', 'text']);
  assert.ok(walk(render()).filter(n => n.props.className?.includes('wbt-body-heading')).every(n => walk(n).some(x => x.props.className?.includes('wb-body-label'))));
  let opened; props.onEdit = task => { opened = task; };
  walk(render()).find(n => n.type === 'button' && n.props['aria-label'] === copy[lang].edit).props.onClick(); assert.equal(opened, props.task);
  props.task.description = '  '; props.task.review = '\n'; assert.equal(walk(render()).filter(n => n.props.className?.includes('wb-body-label')).length, 0);
}
const css = require('../../../packages/addons/lib/body-styles.cjs');
const lum = rgb => rgb.map(x => x / 255).map(x => x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4).reduce((s, x, i) => s + x * [.2126, .7152, .0722][i], 0);
for (const fg of [[35,71,131],[21,77,67]]) assert.ok((lum([234.6,234.6,234.6]) + .05) / (lum(fg) + .05) >= 4.5, 'black accent at 8% on opaque white passes both themes');
for (const rule of ['font-size:11px','font-weight:600','letter-spacing:.06em','padding:1px 4px','border-radius:4px']) assert.ok(css.includes(rule));
// 配置读写直接走宿主配置中心：插件侧 tasks/storage.config* 兼容 action 已下线。
const { createConfigCenter: createHostCenter } = await import('../../../packages/shell/lib/config/config-center.js');
const { createHostConfigActions } = await import('../../../packages/shell/lib/config/host-config-actions.js');
function hostConfigCaller(domain, decl) {
  const cfgDb = new DatabaseSync(':memory:');
  cfgDb.exec('CREATE TABLE meta(domain TEXT NOT NULL, key TEXT NOT NULL, v TEXT NOT NULL, PRIMARY KEY(domain, key))');
  const center = createHostCenter({ db: cfgDb });
  center.register(domain, decl);
  const actions = createHostConfigActions(center);
  return async (name, args = {}) => {
    const def = actions.get(name);
    if (!def) throw new Error('宿主动作不存在：' + name);
    return await def.execute(Object.assign({ domain }, args), {});
  };
}
const taskCfg = hostConfigCaller('wb-addon-tasks', tasksConfigDecl());
assert.equal((await taskCfg('wb.configCenterGet')).values['ui.bodyMode'], 'markdown');
assert.equal((await taskCfg('wb.configCenterSet', { values: { 'ui.bodyMode': 'text' } })).values['ui.bodyMode'], 'text');
await assert.rejects(() => taskCfg('wb.configCenterSet', { values: { 'ui.bodyMode': 'html' } }));
assert.equal((await taskCfg('wb.configCenterReset', { keys: ['ui.bodyMode'] })).values['ui.bodyMode'], 'markdown');
const storageCfg = hostConfigCaller('wb-addon-storage', storageConfigDecl());
assert.equal((await storageCfg('wb.configCenterGet')).values['ui.bodyMode'], 'markdown');
assert.equal((await storageCfg('wb.configCenterSet', { values: { 'ui.bodyMode': 'text' } })).values['ui.bodyMode'], 'text');
await assert.rejects(() => storageCfg('wb.configCenterSet', { values: { 'ui.bodyMode': 'html' } }));
assert.equal((await storageCfg('wb.configCenterReset', { keys: ['ui.bodyMode'] })).values['ui.bodyMode'], 'markdown');
const listeners = new Map(), values = new Map(); globalThis.CustomEvent = class { constructor(type, props) { this.type = type; this.detail = props.detail; } };
globalThis.window = { localStorage: { getItem: k => values.get(k), setItem: (k,v) => values.set(k,v) }, dispatchEvent: e => (listeners.get(e.type) || []).forEach(fn => fn(e)), addEventListener: (k,fn) => listeners.set(k,[...(listeners.get(k)||[]),fn]), removeEventListener: (k,fn) => listeners.set(k,(listeners.get(k)||[]).filter(f => f !== fn)) };
const pref = require('../../../packages/addons/lib/body-mode.cjs'); assert.equal(pref.get(),'markdown'); pref.set('text'); assert.equal(pref.get(),'text');
let cleanup, observed; pref.useMode({ useState: () => ['text', v => observed = v], useEffect: fn => cleanup = fn() }); pref.set('markdown'); assert.equal(observed,'markdown'); values.set('wb.bodyMode','text'); window.dispatchEvent({type:'storage'}); assert.equal(observed,'text'); cleanup();
const Control = require('../../../packages/addons/tasks/client/ui/body-mode.cjs')(React);
let changed; const ctl = Control({ mode: 'markdown', label: '描述', t: copy.zh, Icon() {}, onChange: v => changed = v });
assert.equal(ctl.props['aria-pressed'], true);
assert.equal(ctl.props.title, '描述 · 当前：Markdown 渲染；切换为纯文本');
assert.equal(ctl.props['aria-label'], ctl.props.title);
for (const lang of ['zh', 'en']) for (const mode of ['text', 'markdown']) {
  const button = Control({ mode, label: copy[lang].review, t: copy[lang], Icon() {}, onChange: v => changed = v });
  assert.equal(button.props['aria-pressed'], mode === 'markdown');
  assert.ok(button.props.title.includes(copy[lang].review));
  assert.ok(button.props.title.includes(copy[lang].markdown));
  assert.ok(button.props.title.includes(copy[lang].plainText));
  assert.equal(button.children[0].children[0].props.name, mode === 'markdown' ? 'code-2' : 'pilcrow');
  button.props.onClick({ stopPropagation() {} }); assert.equal(changed, mode === 'markdown' ? 'text' : 'markdown');
}
ctl.props.onClick({stopPropagation(){}}); assert.equal(changed, 'text');
assert.equal(pref.get(), 'text', 'local toggle leaves global preference unchanged');
window.localStorage.getItem = () => { throw new Error('blocked'); }; window.localStorage.setItem = () => { throw new Error('blocked'); }; assert.equal(pref.get(),'markdown'); assert.doesNotThrow(()=>pref.set('text'));
delete globalThis.window; delete globalThis.CustomEvent;
console.log('TASK BODY PASS: Markdown subset, XSS, bounded parse/cache, leaf highlight, bilingual prefixes, source editing, config persistence/reset, local fallback');
