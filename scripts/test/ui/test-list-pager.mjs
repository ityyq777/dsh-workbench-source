/**
 * 列表分页条回归：纯函数越界收敛 + 按钮禁用态与回调页码。
 *
 * 用 scripts/shared/data-ui-harness.mjs 的迷你 React 直接渲染，不经过构建产物。
 */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { resolve } from 'node:path';
import { loadCjs, createReact } from '../../shared/data-ui-harness.mjs';

const root = resolve(import.meta.dirname, '..', '..', '..');

const text = (node) =>
  Array.isArray(node)
    ? node.map(text).join('')
    : node && typeof node === 'object'
      ? text(node.children || node.props?.children)
      : String(node ?? '');

function findAll(node, pred, out = []) {
  if (Array.isArray(node)) {
    for (const child of node) findAll(child, pred, out);
    return out;
  }
  if (!node || typeof node !== 'object') return out;
  if (pred(node)) out.push(node);
  findAll(node.children || node.props?.children, pred, out);
  return out;
}

function mount(over) {
  const rt = createReact();
  const h = rt.React.createElement;
  const ListPager = loadCjs(resolve(root, 'packages/addons/lib/list-pager.cjs'), { react: rt.React });
  const state = { changes: [] };
  const props = Object.assign(
    {
      h,
      page: 1,
      pageSize: 10,
      total: 22,
      label: '集合',
      onChange(next) {
        state.changes.push(next);
        props.page = next;
        rt.rerender();
      },
    },
    over || {},
  );
  rt.mount(ListPager, props);
  return { rt, ListPager, state };
}

test('纯函数：页数、越界收敛、切片', () => {
  const ListPager = loadCjs(resolve(root, 'packages/addons/lib/list-pager.cjs'), { react: createReact().React });
  assert.equal(ListPager.pageCount(0, 10), 1, '空列表仍算第 1 页');
  assert.equal(ListPager.pageCount(20, 10), 2);
  assert.equal(ListPager.pageCount(21, 10), 3);
  assert.equal(ListPager.clampPage(9, 22, 10), 3, '超过末页要收到末页');
  assert.equal(ListPager.clampPage(0, 22, 10), 1);
  const list = Array.from({ length: 22 }, (_, i) => i + 1);
  assert.deepEqual(ListPager.pageSlice(list, 3, 10), [21, 22]);
  assert.deepEqual(ListPager.pageSlice(list, 9, 10), [21, 22], '越界页码先收敛再切');
});

test('第 1 页：上一页禁用、下一页可点、文案给区间与总数', () => {
  const { rt, state } = mount({ page: 1 });
  const buttons = findAll(rt.tree, (n) => n.type === 'button');
  assert.equal(buttons.length, 2);
  assert.equal(buttons[0].props.disabled, true, '第 1 页不能继续往前');
  assert.equal(buttons[1].props.disabled, false);
  assert.match(text(rt.tree), /第 1\/3 页 · 1–10 \/ 22/);
  assert.equal(buttons[0].props['aria-label'], '上一页');
  assert.equal(buttons[1].props['aria-label'], '下一页');
  buttons[1].props.onClick();
  assert.deepEqual(state.changes, [2], '点下一页只回调一次，页码 +1');
});

test('末页：下一页禁用，上一页可用', () => {
  const { rt, state } = mount({ page: 3 });
  const buttons = findAll(rt.tree, (n) => n.type === 'button');
  assert.equal(buttons[0].props.disabled, false);
  assert.equal(buttons[1].props.disabled, true);
  assert.match(text(rt.tree), /第 3\/3 页 · 21–22 \/ 22/);
  buttons[0].props.onClick();
  assert.deepEqual(state.changes, [2]);
});

test('越界页码渲染时自动收敛，不出现「第 9/3 页」', () => {
  const { rt } = mount({ page: 9 });
  assert.match(text(rt.tree), /第 3\/3 页/);
});

test('样式只吃主题 token，按钮有 focus 环', () => {
  const ListPager = loadCjs(resolve(root, 'packages/addons/lib/list-pager.cjs'), { react: createReact().React });
  assert.match(ListPager.styles, /\.wbp-pager-btn:focus-visible\{outline:2px solid var\(--wb-accent\)/);
  assert.match(ListPager.styles, /var\(--wb-border\)/);
  assert.doesNotMatch(ListPager.styles, /#[0-9a-fA-F]{3,6}\b/, '分页条不得写死色值');
});
