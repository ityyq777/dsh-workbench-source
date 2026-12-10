/**
 * 共享统计基件 KPI 的 tone 类名回归测试。
 *
 * 事故背景：Kpi 组件一度把 tone 直接拼成 `${prefix}-${tone}`，于是 tone:"warn" 的卡片
 * 同时拿到「警示条」的 `.@-warn`，继承它的 `grid-column: span 12`；在窄档两列网格里
 * 这会把一张卡撑满整行并造出 10 条隐式列，整块 KPI 区塌成一行行竖排字。
 * 这里锁住两条不变量：tone 只出现在独立命名空间里，且不与语义块类名重名。
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const lib = require('../../../packages/addons/lib/stats-charts.cjs');

// 渲染基件时会往 document.head 注入 <style>，这里给最小垫片让 css() 能跑通。
const injected = [];
globalThis.document = {
  getElementById: () => null,
  createElement: () => ({ set textContent(v) { injected.push(v); }, set id(v) {} }),
  head: { appendChild() {} },
};

const PREFIX = 'wbs';
const charts = lib.makeCharts(PREFIX, { icons: {}, styles: [] });
const css = lib.css(PREFIX, []);
const TONES = ['warn', 'ok', 'danger'];

for (const tone of TONES) {
  const node = charts.Kpi({ label: '测试', value: 1, tone });
  const cls = node.props.className.split(/\s+/);
  assert.ok(cls.includes(`${PREFIX}-kpi`), `${tone}: 必须保留基类`);
  assert.ok(cls.includes(`${PREFIX}-kpi-tone-${tone}`), `${tone}: tone 必须落在独立命名空间`);
  assert.ok(
    !cls.includes(`${PREFIX}-${tone}`),
    `${tone}: 不得再产出 ${PREFIX}-${tone}，会与「警示条」等语义块撞名`,
  );
}

// 无 tone 时不应多出任何类。
const plain = charts.Kpi({ label: '测试', value: 1 });
assert.equal(plain.props.className, `${PREFIX}-kpi`, '无 tone 时类名应保持干净');

// 语义块 .@-warn 自身仍要保留整行定位（这是它的职责，不能被悄悄改掉）。
assert.match(css, /\.wbs-warn\{grid-column:span 12/, '警示条仍需独占整行');

// 取色规则必须指向新命名空间，否则 tone 只剩类名没有颜色。
for (const tone of TONES) {
  assert.match(
    css,
    new RegExp(`\\.wbs-kpi\\.wbs-kpi-tone-${tone} \\.wbs-kpi-v\\{color:`),
    `${tone}: 缺少取色规则`,
  );
}

console.log(`[test-shared-kpi-tone] PASS · ${TONES.length} 个 tone 均与语义块类名隔离`);
