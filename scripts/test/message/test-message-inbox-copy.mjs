/**
 * 消息收件箱文案回归：宿主 viewProps 的 `t` 是 locale 绑定函数（t(key) 形态），不是字典。
 *
 * 曾经的现场：withCopy 写 `t: p.t || COPY[lang]`，函数是真值 → 插件永远用自己的 COPY 用不上，
 * `t.unreadCount` 恒 undefined；收件箱宽档直接 `.replace` 于是抛
 * `Cannot read properties of undefined (reading 'replace')`，主内容槽错误边界再把整个工作台渲染成 null。
 *
 * 这里守三件事：
 * ①取值：函数 / 空对象 / 缺失三种输入都必须回落到插件自己的字典；
 * ②渲染：宽档在三种输入下都渲染出中文文案且不抛错（0 条与有数据两种口径）；
 * ③渲染：宽/中/紧凑/窄四档都不因为拿不到字典而崩。
 */
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { createReact, loadCjs } from '../../shared/data-ui-harness.mjs';

const ROOT = new URL('../../..', import.meta.url).pathname;
const MSG = join(ROOT, 'packages/addons/message/client');

const picker = loadCjs(join(MSG, 'ui/copy-pick.cjs'));
const COPY = loadCjs(join(MSG, 'ui/copy.cjs'));
/** 换过一次沙箱加载的两个模块不是同一份实例，比较文案值而不是引用。 */
const sameCopy = (actual, expected, message) => {
  assert.equal(actual && actual.unreadCount, expected.unreadCount, message);
  assert.equal(actual && actual.pageInfo, expected.pageInfo, message);
};

// ---------- ① 取值：只认真正的字典 ----------
sameCopy(picker.pick('zh', (key) => key), COPY.zh, '函数 t 必须被忽略，回落到 zh 字典');
sameCopy(picker.pick('zh', {}), COPY.zh, '空对象 t 必须被忽略，回落到 zh 字典');
sameCopy(picker.pick('zh', undefined), COPY.zh, '缺失 t 必须回落到 zh 字典');
sameCopy(picker.pick('en', null), COPY.en, '缺失 t 的英文档回落到 en 字典');
assert.equal(picker.isDict([1, 2]), false, '数组不是字典');
const custom = Object.assign({}, COPY.zh, { total: '合计 {n}' });
assert.equal(picker.pick('zh', custom).total, '合计 {n}', '真正的字典按原样采用，便于测试替换文案');

// ---------- 渲染辅助 ----------
function findAll(node, test, out = []) {
  if (!node || typeof node === 'string' || typeof node === 'number') return out;
  if (Array.isArray(node)) { node.forEach((child) => findAll(child, test, out)); return out; }
  if (test(node)) out.push(node);
  const kids = node.children || (node.props && node.props.children);
  if (kids) findAll(kids, test, out);
  return out;
}
const hasClass = (node, name) => String((node && node.props && node.props.className) || '').split(/\s+/).includes(name);
/** 取某个类名节点里的可见文本（元素树里的字符串子节点拼起来）。 */
function textOf(node) {
  const texts = [];
  const walk = (n) => {
    if (typeof n === 'string' || typeof n === 'number') { texts.push(String(n)); return; }
    if (!n || typeof n !== 'object') return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (n.children) walk(n.children);
  };
  walk(node);
  return texts.join('');
}
function textByClass(tree, name) {
  const hits = findAll(tree, (node) => hasClass(node, name));
  return hits.map(textOf).join(' | ');
}

const records = [
  { id: 'm1', title: '一条未读', level: 'info', source: 'test', read: false, createdAt: 1797300000000 },
  { id: 'm2', title: '两条已读', level: 'warn', source: 'test', read: true, createdAt: 1797290000000, readAt: 1797295000000 },
];
function fakeApi(payload) {
  return {
    call: (name) => Promise.resolve(name === 'message.list'
      ? Object.assign({ records: [], total: 0, unread: 0, pageNumber: 1, pageSize: 20 }, payload)
      : {}),
    subscribe: () => () => {},
  };
}

const variants = {
  wide: join(MSG, 'views/inbox.cjs'),
  mid: join(MSG, 'views/inbox/mid.cjs'),
  compact: join(MSG, 'views/inbox/compact.cjs'),
  narrow: join(MSG, 'views/inbox/narrow.cjs'),
};

const tick = () => new Promise((resolve) => setTimeout(resolve, 5));

// ---------- ② 宽档：三种 t 输入都不崩且有中文文案 ----------
for (const [label, t] of [['不传 t', undefined], ['函数 t', (key) => key], ['空对象 t', {}]]) {
  const rt = createReact();
  const View = loadCjs(variants.wide, { react: rt.React, 'react/jsx-runtime': { jsx: rt.React.createElement } }, {}, new Map());
  const tree = rt.mount(View, { api: fakeApi({}), lang: 'zh', t });
  await tick();
  rt.rerender();
  const sum = textByClass(rt.tree, 'wbm-sumbox');
  assert.match(sum, /未读 0 条 · 共 0 条/, label + '：宽档摘要应是中文文案，实际「' + sum + '」');
  assert.match(textByClass(rt.tree, 'wbm-pageinfo'), /第 1 \/ 1 页/, label + '：分页文案应是中文');
  assert.ok(tree, label + '：渲染应产出元素树');
}

// ---------- ③ 有数据口径：未读/总数与分页都来自真实数据 ----------
{
  const rt = createReact();
  const View = loadCjs(variants.wide, { react: rt.React }, {}, new Map());
  rt.mount(View, { api: fakeApi({ records, total: 41, unread: 2, pageNumber: 2, pageSize: 20 }), lang: 'zh', t: (key) => key });
  await tick();
  rt.rerender();
  assert.match(textByClass(rt.tree, 'wbm-sumbox'), /未读 2 条 · 共 41 条/, '有数据时摘要口径应正确');
  assert.match(textByClass(rt.tree, 'wbm-pageinfo'), /第 2 \/ 3 页/, '多页时页码应正确（41 条 / 每页 20 条）');
}

// ---------- ④ 英文档：切 en 用英文原文 ----------
{
  const rt = createReact();
  const View = loadCjs(variants.wide, { react: rt.React }, {}, new Map());
  rt.mount(View, { api: fakeApi({}), lang: 'en', t: (key) => key });
  await tick();
  rt.rerender();
  assert.match(textByClass(rt.tree, 'wbm-pageinfo'), /Page 1 \/ 1/, '英文档分页文案应是英文原文');
}

// ---------- ⑤ 四档都不因为拿不到字典而崩 ----------
for (const [name, file] of Object.entries(variants)) {
  const rt = createReact();
  const View = loadCjs(file, { react: rt.React }, {}, new Map());
  assert.equal(typeof View, 'function', name + ' 档应导出组件');
  rt.mount(View, { api: fakeApi({ records }), lang: 'zh', t: (key) => key });
  await tick();
  rt.rerender();
  assert.ok(rt.tree, name + ' 档应渲染出元素树（函数 t 不应让它崩）');
}

console.log('message 收件箱文案回归通过');
