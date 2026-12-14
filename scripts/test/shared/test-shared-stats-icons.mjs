/**
 * 共享统计基件的指标图标口径与窄档排布回归测试。
 *
 * 事故背景：统计页 KPI 的图标尺寸曾写死 13px，既不在插件图标的四档之内
 * （inline 14 / card 16 / section 20 / empty 28），窄档两列、三列时标签折行还会因为
 * 行内 `align-items:center` 把图标浮到两行中间；圆环图在 320 档与右侧图例同排，
 * 168px 的圆环把卡片撑出横向溢出。
 *
 * 这里锁住三条不变量：
 *  1. 默认图标尺寸走 inline 档 14，插件可用 icoSize 覆盖；
 *  2. 指标标签行按首行对齐（align-items:flex-start），不再让图标垂直居中；
 *  3. 窄档下圆环等比缩到可用宽度，图例位置由 legendBottom 结构开关决定而不是 CSS 改 flex-direction。
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const lib = require('../../../packages/addons/lib/stats-charts.cjs');

// css() 会往 document.head 注入 <style>，给最小垫片让渲染辅助函数能跑通。
const injected = [];
globalThis.document = {
  getElementById: () => null,
  createElement: () => ({ set textContent(v) { injected.push(v); }, set id(v) {} }),
  head: { appendChild() {} },
};

const PREFIX = 'wbs';
const FakeIcon = (props) => props;
const charts = lib.makeCharts(PREFIX, { icons: { box: FakeIcon } });
const css = lib.css(PREFIX, []);

/** 取指标卡里图标节点的 props（Kpi 的子树固定是 kpi-l 下第一个孩子）。 */
function iconProps(node) {
  const labelRow = node.props.children[0];
  assert.equal(labelRow.props.className, `${PREFIX}-kpi-l`, '标签行类名必须保持');
  const ico = labelRow.props.children[0];
  assert.ok(ico, '带 icon 的指标卡必须渲染图标节点');
  return ico.props;
}

const kpi = charts.Kpi({ label: '已归档', value: 12, icon: 'box' });
assert.equal(iconProps(kpi).size, 14, '默认图标尺寸必须是 inline 档 14，不得再写死 13');

const overridden = lib
  .makeCharts(PREFIX, { icons: { box: FakeIcon }, icoSize: 16 })
  .Kpi({ label: '已归档', value: 12, icon: 'box' });
assert.equal(iconProps(overridden).size, 16, 'icoSize 覆盖必须继续生效');

// 标签行：首行对齐 + 允许收缩 + 行高固定，窄档折行时图标停在首行。
assert.match(
  css,
  /\.wbs-kpi-l\{[^}]*align-items:flex-start/,
  '指标标签行必须按首行对齐（align-items:flex-start）',
);
assert.match(css, /\.wbs-kpi-l\{[^}]*min-width:0/, '标签行必须允许在窄卡片里收缩');
assert.match(css, /\.wbs-kpi-l\{[^}]*line-height:1\.35/, '标签行要固定行高，图标抬升量才有确定基准');
assert.match(css, /\.wbs-kpi-l \.wbs-ico\{[^}]*margin-top:1px/, '14px 图标在 1.35 行高下抬 1px 才与首行文字齐平');
assert.match(
  css,
  /:where\(\[data-wb-lt600\]\) \.wbs-kpi-l\{[^}]*gap:4px/,
  '320 档标签行间距必须收到 4px',
);
assert.match(
  css,
  /:where\(\[data-wb-lt600\]\) \.wbs-donut svg\{max-width:100%;height:auto\}/,
  '320 档圆环必须等比缩到可用宽度，不能横向溢出卡片',
);

// 图例位置是结构开关：legendBottom 往下走，其余仍走右侧横排。
const wide = charts.Donut({ data: [{ label: '任务', count: 3 }], total: 3, lang: 'zh' });
assert.equal(wide.props.className.split(/\s+/).includes(`${PREFIX}-donut-bottom`), false, '宽档图例保持在圆环右侧');
const bottom = charts.Donut({ data: [{ label: '任务', count: 3 }], total: 3, lang: 'zh', legendBottom: true });
assert.ok(
  bottom.props.className.split(/\s+/).includes(`${PREFIX}-donut-bottom`),
  'legendBottom 必须产出 donut-bottom 类，由壳的规格决定图例是否沉底',
);

console.log(`[test-shared-stats-icons] PASS · 图标 inline 14 档、首行对齐与 320 档圆环缩放均已锁定`);
