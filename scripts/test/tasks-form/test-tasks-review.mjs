/** Feedback 01a1bea8: isolated component events + real actions in a temporary WB_HOME. */
import assert from 'node:assert/strict';
import { readFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
const require = createRequire(import.meta.url);
const copy = require('../../../packages/addons/tasks/client/ui/copy.cjs');
const NF = require('../../../packages/addons/lib/number-field.cjs');
let state = [], cursor = 0;
const React = {
  createElement: (type, props, ...children) => ({ type, props: props || {}, children: children.flat(Infinity).filter(x => x != null) }),
  useState: value => { const i = cursor++; if (!(i in state)) state[i] = value; return [state[i], v => { state[i] = typeof v === 'function' ? v(state[i]) : v; }]; },
  useEffect() {}, useRef: () => ({ current: null }),
};
const render = (C, props) => { cursor = 0; return C(props); };
const all = node => node && typeof node === 'object' ? [node, ...node.children.flatMap(all)] : [];
const find = (node, predicate) => { const hit = all(node).find(predicate); assert.ok(hit, 'expected UI control'); return hit; };
const sandbox = { __ADDON_VERSION__: '0.0.0-test', window: { __WB_HOST__: { registerAddon() {} } }, module: {}, console,
  require: name => name === 'react' ? React : name.startsWith('../../lib/') ? require('../../../packages/addons/lib/' + name.slice('../../lib/'.length)) : name === './ui/body-mode.cjs' ? require('../../../packages/addons/tasks/client/ui/body-mode.cjs') : ['./ui/icons.cjs', './modals/edit-modal.cjs', './modals/create-modal.cjs', './item/task-item.cjs', './views/tasks-view.cjs', './views/shells/shell-base.cjs', './views/shells/pad-shell.cjs', './views/shells/compact-shell.cjs', './views/shells/narrow-shell.cjs', './views/shells/short-shell.cjs', './views/narrow/nav.cjs', './views/narrow/narrow-text.cjs', './views/narrow/row.cjs', './views/narrow/compose.cjs', './views/narrow/detail.cjs', './views/narrow/panels.cjs', './views/narrow/flow-kit.cjs', './views/narrow/single.cjs', './views/narrow/short.cjs', './views/narrow/two-tier.cjs', './views/narrow/three-pane.cjs', './views/layouts/tasks-state.cjs', './views/layouts/tasks-wide-layout.cjs', './views/layouts/tasks-overlays.cjs', './views/selection-bar.cjs', './views/claim-batch.cjs', './views/task-filter-model.cjs', './views/task-filter-panel.cjs', './item/difficulty-field.cjs', './modals/batch-modal.cjs', './views/timeline-view.cjs', './views/commands.cjs', './views/workspace-view.cjs', './views/timeline/narrow-shell.cjs', './views/workspace/narrow-shell.cjs', './views/workspace/copy.cjs', './timeline/task-timeline-modal.cjs', './views/slot-task-from-message.cjs'].includes(name) ? require('../../../packages/addons/tasks/client/' + name.slice(2)) : {},
};
const source = readFileSync('packages/addons/tasks/client/client.src.cjs', 'utf8');
runInNewContext(source.replace('  host.registerAddon({', '  window.test = { TaskItem, DoneModal, EditModal }; host.registerAddon({'), sandbox);
const { TaskItem, DoneModal, EditModal } = sandbox.window.test;
let cases = 0;
for (const lang of ['zh', 'en']) for (const status of ['0', '1', '2', '3']) {
  const task = { id: 'fixture', title: 'Task', description: 'Description', status, review: 'existing', priority: 4, difficulty: 2 };
  for (const next of ['changed', '', 'existing']) {
    state = []; const calls = [];
    const props = { task, t: copy[lang], lang, api: { call: async (action, patch) => { calls.push({ action, patch }); return { ok: true }; } }, onSaved() {}, onClose() {} };
    let tree = render(EditModal, props);
    const textareas = all(tree).filter(n => n.type === 'textarea');
    assert.equal(textareas.length, 2); assert.equal(textareas[0].props.value, 'Description'); assert.equal(textareas[1].props.value, 'existing');
    // 难度与优先级都换成共享数字控件：断言控件参数（范围/步长/初值），不再依赖 type="number"。
    const difficulty = find(tree, n => n.type === NF.NumberField && n.props.ariaLabel === copy[lang].difficulty);
    assert.equal(difficulty.props.value, 2); assert.equal(difficulty.props.min, 0); assert.equal(difficulty.props.max, 5); assert.equal(difficulty.props.step, 0.5);
    assert.equal(all(tree).some(n => n.type === NF.NumberField && n.props.max === 10 && n.props.min === 1), status !== '2');
    find(tree, n => n.type === 'input' && n.props.value === task.title).props.onChange({target:{value:'Raw <title>'}});
    textareas[0].props.onChange({target:{value:'**raw description** <script>literal</script>'}});
    textareas[1].props.onChange({ target: { value: next } }); tree = render(EditModal, props);
    find(tree, n => n.props.className === 'wbt-btn primary').props.onClick(); await Promise.resolve();
    const patch = calls[0].patch;
    assert.equal(patch.title, 'Raw <title>'); assert.equal(patch.description, '**raw description** <script>literal</script>');
    assert.equal(Object.hasOwn(patch, 'review'), next !== 'existing');
    if (next !== 'existing') assert.equal(patch.review, next);
    assert.equal(patch.difficulty, 2);
    assert.equal(Object.hasOwn(patch, 'priority'), status !== '2'); cases++;
  }
  for (const card of [false, true]) {
    state = []; const calls = [];
    const props = { task, card, lang, t: copy[lang], update: (_task, patch) => calls.push(patch) };
    const tree = render(TaskItem, props);
    for (const cls of ['wbt-title', 'wbt-review', 'wbt-desc wb-desc']) {
      const body = find(tree, n => n.props.className === cls);
      assert.equal(body.props.onDoubleClick, undefined); assert.equal(body.props.title, undefined);
      assert.ok(!all(body).some(n => n.type === 'textarea' || n.type === 'button'));
    }
    assert.deepEqual(calls, []); cases++;
  }
}
state = []; let completed;
const doneProps = { task: { id: 'fixture', title: 'Task', review: 'keep on completion' }, t: copy.en,
  api: { call: async (_action, args) => { completed = args; return { ok: true }; } }, onDone() {} };
find(render(DoneModal, doneProps), n => n.props.className === 'wbt-btn primary').props.onClick();
await Promise.resolve(); assert.equal(completed.review, 'keep on completion');
// Only this temporary directory is used; no profile installation or real database access.
const home = mkdtempSync(join(tmpdir(), 'wb-review-'));
process.env.WB_HOME = home;
const cleanups = []; let host;
try {
  const shell = await import('../../../packages/shell/lib/index.js');
  shell.apply({ provide: (_name, value) => { host = value; }, effect: fn => { const cleanup = fn(); if (typeof cleanup === 'function') cleanups.push(cleanup); }, tools: { register() {} }, webServer: { register() {} }, systemPrompt: { section() {}, getSectionOrder: () => 500 }, commands: { register() {} }, agents: { get() {} }, connection: { requestRejection() {} } });
  (await import('../../../packages/addons/tasks/lib/index.js')).apply({ workbench: host, effect: fn => { const cleanup = fn(); if (typeof cleanup === 'function') cleanups.push(cleanup); } });
  const call = (action, args) => host.invoke(action, args, 'agent');
  const get = async id => (await call('tasks.get', { id })).result.task;
  const tree = (await call('taskNodes.tree', {})).result;
  const flatten = nodes => nodes.flatMap(n => [n, ...flatten(n.children || [])]);
  const tableId = flatten(tree).find(n => String(n.type) === '1').id;
  await call('taskTimelines.create',{id:'review-fixture'});
  for (const status of ['0', '1', '2', '3']) {
    const id = (await call('tasks.create', { tableId, title: 'Review ' + status, source:1, timelineId:'review-fixture', status: status === '3' ? '0' : status })).result.id;
    if (status === '3') await call('tasks.create', { tableId, title: 'Review successor', source: 2, restartKey: id });
    for (const type of ['REVIEW', '4']) for (const review of ['some feeling', '']) {
      await call('tasks.update', { id, type, review });
      const task = await get(id); assert.equal(task.review, review); assert.equal(task.status, status); cases++;
    }
  }
  const id = (await call('tasks.create', { tableId, title: 'Retain', review: 'preserved', source:1, timelineId:'review-fixture' })).result.id;
  await call('tasks.update', { id, type: 'STATUS', status: '2', difficulty: 2 });
  assert.equal((await get(id)).review, 'preserved');
  await call('tasks.create', { tableId, title: 'Restarted successor', source: 2, restartKey: id });
  assert.equal((await get(id)).status, '2'); assert.equal((await get(id)).review, 'preserved');
  await call('tasks.update', { id, type: 'STATUS', status: '0' });
  assert.equal((await get(id)).review, 'preserved');
  await call('tasks.update', { id, type: 'REVIEW', review: '' }); assert.equal((await get(id)).review, '');
  console.log('TASKS REVIEW PASS', { cases, completionAndRestart: true, realDatabaseTouched: false });
} finally {
  for (const cleanup of cleanups.reverse()) cleanup();
  assert.ok(resolve(home).startsWith(resolve(tmpdir()) + '/wb-review-'));
  rmSync(home, { recursive: true, force: true });
}
