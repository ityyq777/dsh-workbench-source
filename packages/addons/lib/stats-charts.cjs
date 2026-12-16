// 统计页通用自绘图表基件（无第三方图表库）。
//
// 站点、标签、任务三处原本各存一份，站点与标签两份只差图标表和少量业务样式；
// 这里保留唯一实现，插件通过 options.icons / options.styles 注入差异。
// 颜色全部取自 DSH 主题 token（--dsw-alias-*），深浅色主题下自动切换，不要写死色值。
"use strict";

var React = require("react");
var h = React.createElement;
var DP = require("./date-picker.cjs");

// 全部取自 DSH 主题 token（--dsw-alias-*），深浅色主题下自动切换，不要写死色值。
var COLORS = [
  "var(--dsw-alias-state-business-primary)",
  "var(--dsw-alias-state-success-primary)",
  "var(--dsw-alias-state-warn-primary)",
  "var(--dsw-alias-state-error-primary)",
  "var(--dsw-alias-state-done-primary)",
  "var(--dsw-alias-state-idle-primary)",
];

function css(prefix, extra) {
  return [
    ".@-stats{display:flex;flex-direction:column;gap:14px;padding:4px 2px 24px;color:var(--dsw-alias-label-primary)}",
    ".@-stoolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".@-seg{display:inline-flex;border:1px solid var(--dsw-alias-border-l2);border-radius:9px;overflow:hidden;background:var(--dsw-alias-bg-layer-1)}",
    ".@-seg button{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-size:12px;padding:6px 10px;cursor:pointer;white-space:nowrap}",
    ".@-seg button.@-on{background:var(--dsw-alias-brand-primary);color:var(--dsw-alias-label-primary-inverted)}",
    ".@-range{display:inline-flex;align-items:center;gap:4px}",
    ".@-date{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-secondary);font-family:inherit;font-size:12px;padding:4px 2px;width:116px;outline:none}",
    ".@-date::-webkit-calendar-picker-indicator{opacity:.55;cursor:pointer}",
    ".@-dash{color:var(--dsw-alias-label-tertiary);font-size:12px}",
    ".@-clear{appearance:none;border:0;background:transparent;color:var(--dsw-alias-label-tertiary);font-size:14px;line-height:1;padding:2px 4px;cursor:pointer;border-radius:4px}",
    ".@-clear:hover{color:var(--dsw-alias-state-error-primary);background:var(--dsw-alias-bg-skeleton)}",
    ".@-hint{font-size:11px;color:var(--dsw-alias-state-error-primary);white-space:nowrap}",
    ".@-ghost{appearance:none;border:1px solid var(--dsw-alias-border-l2);background:var(--dsw-alias-bg-layer-1);color:var(--dsw-alias-label-secondary);border-radius:8px;font-size:12px;padding:6px 10px;cursor:pointer;display:inline-flex;align-items:center;gap:5px;font-family:inherit}",
    ".@-ghost:disabled{opacity:.6;cursor:progress}",
    ".@-ico{display:block;flex:none}",
    // 12px×1.35 行高约 16px，14px 图标抬 1px 与文字中线对齐；标签折行时图标停在首行。
    ".@-kpi-l .@-ico{opacity:.7;margin-top:1px}",
    ".@-ghost:hover{border-color:var(--dsw-alias-brand-primary);color:var(--dsw-alias-brand-primary)}",
    ".@-muted{color:var(--dsw-alias-label-tertiary);font-size:12px}",
    ".@-sgrid{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:12px}",
    ".@-scard{grid-column:span 6;min-width:0;background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:14px 16px}",
    ".@-span-3{grid-column:span 3}.@-span-4{grid-column:span 4}.@-span-6{grid-column:span 6}.@-span-8{grid-column:span 8}.@-span-12{grid-column:span 12}",
    ".@-chead{display:flex;align-items:baseline;gap:8px;margin-bottom:10px;flex-wrap:wrap}",
    ".@-ctitle{font-size:13px;font-weight:600;color:var(--dsw-alias-label-primary)}",
    ".@-cnote{font-size:11px;color:var(--dsw-alias-label-tertiary)}",
    ".@-kpis{grid-column:span 12;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}",
    ".@-kpi{background:var(--dsw-alias-bg-layer-1);border:1px solid var(--dsw-alias-border-l2);border-radius:12px;padding:12px 14px;min-width:0}",
    // 图标与 label 首行对齐：align-items:flex-start 让标签折行时图标停在首行，
    // 不再浮在两行中间（窄档 320/390 两列、三列时最常见的「错位」）。
    ".@-kpi-l{font-size:12px;color:var(--dsw-alias-label-tertiary);display:flex;align-items:flex-start;gap:6px;min-width:0;line-height:1.35}",
    ".@-kpi-v{font-size:26px;line-height:1.25;font-weight:650;margin-top:4px;font-variant-numeric:tabular-nums}",
    ".@-kpi-u{font-size:12px;font-weight:400;color:var(--dsw-alias-label-tertiary);margin-left:3px}",
    ".@-kpi-h{font-size:11px;color:var(--dsw-alias-label-tertiary);margin-top:3px}",
    // tone 用独立命名空间（@-kpi-tone-*）：早先直接拼成 .@-warn / .@-ok，
    // 与「警示条」.@-warn 的 grid-column:span 12 撞名，KPI 卡在网格里被撑成整行并造出隐式列。
    ".@-kpi.@-kpi-tone-danger .@-kpi-v{color:var(--dsw-alias-state-error-primary)}",
    ".@-kpi.@-kpi-tone-warn .@-kpi-v{color:var(--dsw-alias-state-warn-primary)}",
    ".@-kpi.@-kpi-tone-ok .@-kpi-v{color:var(--dsw-alias-state-success-primary)}",
    ".@-donut{display:flex;align-items:center;gap:16px;flex-wrap:wrap}",
    // 圆环尺寸由容器决定：卡片窄于 svg 固有宽度时（例如中档四列里的一张卡）
    // 固定 168px 会顶出卡片边框被裁掉一块，这里允许它在固有宽度内收缩。
    ".@-donut svg{flex:0 1 auto;max-width:100%;height:auto}",
    // legendBottom 变体：圆环居中、图例移到下方（仅排布细节，不含结构开关语义）
    ".@-donut.@-donut-bottom{flex-direction:column;align-items:center}",
    ".@-donut.@-donut-bottom .@-legend{width:100%;min-width:0}",
    ".@-legend{display:flex;flex-direction:column;gap:7px;min-width:120px;flex:1}",
    ".@-leg{display:flex;align-items:center;gap:7px;font-size:12px;color:var(--dsw-alias-label-secondary)}",
    ".@-dot{width:8px;height:8px;border-radius:50%;flex:0 0 auto}",
    ".@-leg b{margin-left:auto;font-weight:600;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
    ".@-bars{display:flex;flex-direction:column;gap:9px}",
    ".@-bar{display:grid;grid-template-columns:minmax(72px,1.2fr) 3fr auto;gap:8px;align-items:center;font-size:12px}",
    ".@-bar-l{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-secondary)}",
    ".@-bar-t{display:block;height:8px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);overflow:hidden}",
    ".@-bar-f{display:block;height:100%;border-radius:6px;background:var(--dsw-alias-state-business-primary);min-width:2px}",
    ".@-bar-v{font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-primary);font-weight:600;min-width:34px;text-align:right}",
    ".@-stack{display:flex;flex-direction:column;gap:10px}",
    ".@-srow-l{font-size:12px;color:var(--dsw-alias-label-secondary);margin-bottom:4px;display:flex}",
    ".@-srow-l b{margin-left:auto;color:var(--dsw-alias-label-primary);font-variant-numeric:tabular-nums}",
    ".@-strack{display:flex;height:10px;border-radius:6px;overflow:hidden;background:var(--dsw-alias-bg-skeleton)}",
    ".@-seg-f{height:100%}",
    // 高度含顶部留白，统一按 border-box 计算，柱形像素高度与样式表里的 58px 文字/间距口径一致。
    ".@-hist{display:flex;align-items:flex-end;gap:8px;height:150px;padding-top:16px;box-sizing:border-box}",
    ".@-hbar{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;min-width:0;height:100%}",
    // 数值行与标签行固定 16px 行高：柱形高度按「总高 - 16 顶部留白 - 42 文字与间距」换算，避免两端对不上。
    ".@-hbar-v{font-size:11px;line-height:16px;color:var(--dsw-alias-label-secondary);font-variant-numeric:tabular-nums}",
    ".@-hbar-f{width:100%;max-width:44px;border-radius:5px 5px 0 0;background:var(--dsw-alias-state-business-primary);min-height:2px}",
    ".@-hbar-l{font-size:11px;line-height:16px;color:var(--dsw-alias-label-tertiary);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}",
    ".@-trend{width:100%;height:auto;display:block}",
    ".@-tlegend{display:flex;gap:14px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}",
    ".@-trend-wrap{position:relative}",
    ".@-trend-hit{fill:transparent}",
    ".@-trend-slot{fill:transparent;cursor:crosshair}",
    ".@-trend-cross{stroke:var(--dsw-alias-border-l2);stroke-width:1;stroke-dasharray:3 3}",
    ".@-tlegend{display:flex;gap:10px;flex-wrap:wrap;margin-top:6px;font-size:11px;color:var(--dsw-alias-label-tertiary)}",
    ".@-tleg-item{appearance:none;border:0;background:transparent;color:inherit;font:inherit;display:inline-flex;align-items:center;gap:5px;padding:2px 4px;border-radius:5px;cursor:pointer}",
    ".@-tleg-item.off{opacity:.45;text-decoration:line-through}",
    ".@-tleg-item:hover{background:var(--dsw-alias-bg-skeleton)}",
    ".@-table-scroll{max-width:100%;overflow-x:auto}.@-table{width:100%;border-collapse:collapse;font-size:12px}",
    ".@-table th{text-align:left;font-weight:500;color:var(--dsw-alias-label-tertiary);padding:6px 8px;border-bottom:1px solid var(--dsw-alias-border-l2);white-space:nowrap}",
    ".@-table td{padding:7px 8px;border-bottom:1px solid var(--dsw-alias-border-l1);color:var(--dsw-alias-label-secondary);vertical-align:top}",
    ".@-table tr:last-child td{border-bottom:0}",
    ".@-table th.@-num,.@-table td.@-num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}",
    ".@-empty{padding:26px 8px;text-align:center;color:var(--dsw-alias-label-tertiary);font-size:12px}",
    ".@-err{display:flex;align-items:center;gap:10px;background:color-mix(in srgb,var(--dsw-alias-state-error-primary) 8%,transparent);border:1px solid color-mix(in srgb,var(--dsw-alias-state-error-primary) 30%,transparent);color:var(--dsw-alias-state-error-primary);border-radius:10px;padding:10px 12px;font-size:12px}",
    ".@-warn{grid-column:span 12;border:1px dashed var(--dsw-alias-state-warn-primary);border-radius:10px;padding:9px 12px;font-size:12px;color:var(--dsw-alias-state-warn-primary);background:color-mix(in srgb,var(--dsw-alias-state-warn-primary) 6%,transparent)}",
    ".@-sk{height:14px;border-radius:6px;background:var(--dsw-alias-bg-skeleton);margin:7px 0;animation:@-pulse 1.2s ease-in-out infinite}",
    "@keyframes @-pulse{0%,100%{opacity:.55}50%{opacity:1}}",
    ":where([data-wb-lt900]) .@-scard{grid-column:span 12}:where([data-wb-lt900]) .@-span-3, :where([data-wb-lt900]) .@-span-4, :where([data-wb-lt900]) .@-span-6, :where([data-wb-lt900]) .@-span-8{grid-column:span 12}:where([data-wb-lt900]) .@-kpis{grid-template-columns:repeat(2,minmax(0,1fr))}",
    ":where([data-wb-lt600]) .@-stats{padding-bottom:16px}:where([data-wb-lt600]) .@-hist{height:130px}:where([data-wb-lt600]) .@-kpi-v{font-size:22px}:where([data-wb-lt600]) .@-kpi-l{gap:4px}",
    // 圆环图在 320 档的卡片里等比缩到可用宽度，不横向溢出卡片（短屏档半宽卡只有 ~150px）。
    ":where([data-wb-lt600]) .@-donut svg{max-width:100%;height:auto}",
    "@media (prefers-reduced-motion:reduce){.@-sk{animation:none}}",
  ]
    .concat(extra || [])
    .concat([require("./date-picker-styles.cjs")(prefix)])
    .join("\n")
    .replace(/@-/g, prefix + "-");
}


/**
 * 生成某一插件前缀下的一套统计图表基件（不自带样式注入，供插件组合后复用）。
 * options.icons 是插件自带的图标表；没有图标表时 Kpi 不渲染图标。
 */
function primitives(prefix, options) {
  var opts = options || {};
  var ICONS = opts.icons || {};
  // KPI 图标尺寸：默认走插件图标的 inline 档 14（见 lib/icons.cjs 的 create：props.size || 14），
  // 与统计页工具栏、行内图标同档；插件可用 icoSize 覆盖成更高的档位。
  var ICO_SIZE = opts.icoSize || 14;
  // 图例与饼图提示是否展示数据项备注（部分插件的数据带 note 字段）。
  var showNote = !!opts.showNote;

  function ico(name, size) {
    var C = ICONS[name];
    if (!C) return null;
    return h(C, { size: size || ICO_SIZE, strokeWidth: 2, "aria-hidden": "true", className: prefix + "-ico" });
  }

  function num(lang, n) {
    var v = Number(n);
    if (!isFinite(v)) return "—";
    try {
      return new Intl.NumberFormat(lang === "en" ? "en-US" : "zh-CN").format(v);
    } catch (e) {
      return String(v);
    }
  }
  function pct(v, digits) {
    if (v === null || v === undefined || !isFinite(Number(v))) return "—";
    return (Number(v) * 100).toFixed(digits === undefined ? 1 : digits) + "%";
  }
  function timeText(ms) {
    if (!ms) return "";
    var d = new Date(Number(ms));
    function p(n) { return String(n).padStart(2, "0"); }
    return p(d.getHours()) + ":" + p(d.getMinutes()) + ":" + p(d.getSeconds());
  }
  function dateText(ms) {
    if (!ms) return "—";
    var d = new Date(Number(ms));
    function p(n) { return String(n).padStart(2, "0"); }
    return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
  }

  function Card(props) {
    var cls = prefix + "-scard" + (props.span ? " " + prefix + "-span-" + props.span : "");
    return h("section", { className: cls },
      (props.title || props.right) ? h("div", { className: prefix + "-chead" },
        h("span", { className: prefix + "-ctitle" }, props.title),
        props.note ? h("span", { className: prefix + "-cnote" }, props.note) : null,
        props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null,
      ) : null,
      props.children,
    );
  }

  function Kpi(props) {
    // 注意：tone 必须落在独立命名空间里，不能直接拼成 prefix + "-" + tone——
    // 否则 tone:"warn" 会拿到「警示条」.@-warn 的 grid-column:span 12，把 KPI 网格撑坏。
    var tone = props.tone ? " " + prefix + "-kpi-tone-" + props.tone : "";
    return h("div", { className: prefix + "-kpi" + tone },
      h("div", { className: prefix + "-kpi-l" }, ico(props.icon, ICO_SIZE), props.label),
      h("div", { className: prefix + "-kpi-v" },
        props.value === null || props.value === undefined ? "—" : (typeof props.value === "number" ? num(props.lang, props.value) : props.value),
        props.unit ? h("span", { className: prefix + "-kpi-u" }, props.unit) : null,
      ),
      props.hint ? h("div", { className: prefix + "-kpi-h" }, props.hint) : null,
    );
  }

  function Donut(props) {
    var data = (props.data || []).filter(function (d) { return Number(d.count) > 0; });
    var total = Number(props.total || 0);
    var size = props.size || 168;
    var r = size / 2 - 16;
    var c = 2 * Math.PI * r;
    var offset = 0;
    var aria = props.aria || data.map(function (d) { return d.label + " " + d.count; }).join("，");
    // legendBottom：图例从圆环右侧改到下方居中（窄壳横排放不下右侧图例时用）
    return h("div", { className: prefix + "-donut" + (props.legendBottom ? " " + prefix + "-donut-bottom" : "") },
      h("svg", { width: size, height: size, viewBox: "0 0 " + size + " " + size, role: "img", "aria-label": aria },
        h("circle", { cx: size / 2, cy: size / 2, r: r, fill: "none", stroke: "var(--dsw-alias-bg-skeleton)", strokeWidth: 18 }),
        total > 0 ? data.map(function (d, i) {
          var len = (Number(d.count) / total) * c;
          var seg = h("circle", {
            key: d.key || d.label || i,
            cx: size / 2, cy: size / 2, r: r, fill: "none",
            stroke: d.color || COLORS[i % COLORS.length], strokeWidth: 18,
            strokeDasharray: len + " " + (c - len),
            strokeDashoffset: -offset,
            transform: "rotate(-90 " + size / 2 + " " + size / 2 + ")",
            strokeLinecap: "butt",
          }, h("title", null, d.label + "：" + d.count + (showNote && d.note ? "（" + d.note + "）" : "")));
          offset += len;
          return seg;
        }) : null,
        h("text", { x: size / 2, y: size / 2 - 2, textAnchor: "middle", fill: "var(--dsw-alias-label-primary)", fontSize: 24, fontWeight: 650 }, num(props.lang, total)),
        h("text", { x: size / 2, y: size / 2 + 18, textAnchor: "middle", fill: "var(--dsw-alias-label-tertiary)", fontSize: 11 }, props.centerLabel || ""),
      ),
      h("div", { className: prefix + "-legend" }, (props.data || []).map(function (d, i) {
        return h("div", { key: d.key || d.label || i, className: prefix + "-leg" },
          h("span", { className: prefix + "-dot", style: { background: d.color || COLORS[i % COLORS.length] } }),
          h("span", null, d.label, showNote && d.note ? h("i", { className: prefix + "-leg-note" }, "· " + d.note) : null),
          h("b", null, num(props.lang, d.count)),
        );
      })),
    );
  }

  function BarList(props) {
    var data = props.data || [];
    var max = Number(props.max || 0) || data.reduce(function (m, d) { return Math.max(m, Number(d.value || 0)); }, 0) || 1;
    return h("div", { className: prefix + "-bars" }, data.map(function (d, i) {
      var v = Number(d.value || 0);
      return h("div", { key: d.key || d.label || i, className: prefix + "-bar" },
        h("span", { className: prefix + "-bar-l", title: d.title || d.label }, d.label),
        h("span", { className: prefix + "-bar-t" }, h("span", { className: prefix + "-bar-f", style: { width: Math.max(2, (v / max) * 100) + "%", background: d.color || props.color || COLORS[0] } })),
        h("span", { className: prefix + "-bar-v" }, props.format ? props.format(v) : num(props.lang, v)),
      );
    }));
  }

  function StackedRows(props) {
    var rows = props.rows || [];
    var keys = props.keys || [];
    return h("div", { className: prefix + "-stack" }, rows.map(function (row, ri) {
      var total = Number(row.total || 0) || 1;
      return h("div", { key: row.key || ri },
        h("div", { className: prefix + "-srow-l" }, h("span", null, row.label), h("b", null, num(props.lang, row.total))),
        h("div", { className: prefix + "-strack" }, keys.map(function (k, i) {
          var v = Number((row.parts && row.parts[k.key]) || 0);
          if (v <= 0) return null;
          return h("span", {
            key: k.key, className: prefix + "-seg-f", title: k.label + " " + v,
            style: { width: (v / total) * 100 + "%", background: k.color || COLORS[i % COLORS.length] },
          });
        })),
      );
    }));
  }

  // 折线趋势：调用方给 data（每个点一个 bucket）与 series（每条线的 key/label）。
  // 可选 props：
  //   visible/onToggle  逐线开关（传 onToggle 时图例变成按钮，纵轴只按可见线取量级）
  //   active/onHover    悬停某一点（图例不变，画十字线与热区）
  //   format            刻度与提示的数值格式（金额类插件传自己的货币格式）
  //   label             横轴文案，默认取 bucket 的后半段
  //   note              每个点的补充说明（如「2 笔」），拼进点提示
  //   emptyText         空数据文案
  // 图表按容器真实像素宽做 viewBox：SVG 不再整体缩放，坐标轴字号才和界面文字一致。
  // 量不到宽（mini React / SSR）时退回 640，与旧输出保持一致。
  function useWidth() {
    // 精简渲染环境（测试里的迷你 hooks）可能没有 useRef：退回固定宽度，不抛错。
    if (typeof React.useRef !== "function" || typeof React.useEffect !== "function") return [null, 0];
    var state = React.useState(0);
    var ref = React.useRef(null);
    var setWidth = state[1];
    // 优先在绘制前量到宽度，避免宽屏首帧先按 640 画一次再跳变。
    var useIso = React.useLayoutEffect || React.useEffect;
    useIso(function () {
      var node = ref.current;
      if (!node) return undefined;
      function read() {
        var w = node.clientWidth || 0;
        if (w > 0) setWidth(w);
      }
      read();
      if (typeof ResizeObserver === "undefined") return undefined;
      var ro = new ResizeObserver(read);
      ro.observe(node);
      return function () { ro.disconnect(); };
    }, []);
    return [ref, state[0]];
  }

  function Trend(props) {
    var data = props.data || [];
    var series = props.series || [];
    var lang = props.lang;
    var fmt = typeof props.format === "function" ? props.format : function (v) { return num(lang, v); };
    var visible = props.visible || null;
    var shown = series.filter(function (s) { return !visible || visible[s.key] !== false; });
    if (!data.length) return h("div", { className: prefix + "-empty" }, props.emptyText || "暂无数据");
    var size = useWidth();
    var width = Math.max(260, size[1] || props.width || 640);
    var height = props.height || 200;
    var left = props.left || 60, right = 12, top = 14, bottom = 26;
    var pw = width - left - right, ph = height - top - bottom;
    var max = 0;
    data.forEach(function (d) {
      shown.forEach(function (s) { max = Math.max(max, Math.abs(Number(d[s.key] || 0))); });
    });
    // 刻度取 1/2/2.5/5×10^n，金额量级也能保持整刻度
    var raw = Math.max(max, 1) / 4;
    var exp = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10));
    var norm = raw / exp;
    var mult = norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 5 ? 5 : 10;
    var step = mult * exp;
    var axisMax = step * 4;
    function x(i) { return left + (data.length <= 1 ? pw / 2 : (i / (data.length - 1)) * pw); }
    function y(v) { return top + ph - (Math.max(0, Number(v) || 0) / axisMax) * ph; }
    var active = typeof props.active === "number" ? props.active : null;
    var band = data.length > 1 ? pw / (data.length - 1) : pw;
    var labelIdx = [];
    var labelStep = Math.max(1, Math.ceil(data.length / 8));
    for (var i = 0; i < data.length; i += labelStep) labelIdx.push(i);
    if (labelIdx[labelIdx.length - 1] !== data.length - 1) labelIdx.push(data.length - 1);
    var aria = props.aria || shown.map(function (s) {
      return s.label + " " + data.reduce(function (n, d) { return n + Number(d[s.key] || 0); }, 0);
    }).join("，");
    var ticks = [];
    for (var t = 0; t <= 4; t++) ticks.push(step * t);
    var children = [];
    if (typeof props.onHover === "function") {
      children.push(h("rect", {
        key: "hit-area", x: left, y: top, width: pw, height: ph, className: prefix + "-trend-hit",
        onMouseLeave: function () { props.onHover(null); },
      }));
      data.forEach(function (d, di) {
        children.push(h("rect", {
          key: "hit" + di, x: x(di) - band / 2, y: top, width: band, height: ph, className: prefix + "-trend-slot",
          onMouseEnter: function () { props.onHover(di); },
        }));
      });
    }
    ticks.forEach(function (v, ti) {
      children.push(h("g", { key: "t" + ti },
        h("line", { x1: left, x2: width - right, y1: y(v), y2: y(v), stroke: "var(--dsw-alias-border-l1)", strokeWidth: 1 }),
        h("text", { x: left - 8, y: y(v) + 3, textAnchor: "end", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, fmt(v)),
      ));
    });
    if (active !== null && data[active]) {
      children.push(h("line", {
        key: "cross", x1: x(active), y1: top, x2: x(active), y2: top + ph, className: prefix + "-trend-cross",
      }));
    }
    shown.forEach(function (s, si) {
      var color = s.color || COLORS[series.indexOf(s) % COLORS.length];
      var pts = data.map(function (d, di) { return x(di) + "," + y(d[s.key]); }).join(" ");
      if (data.length > 1) {
        children.push(h("polyline", {
          key: "line" + s.key, points: pts, fill: "none", stroke: color, strokeWidth: 2,
          strokeLinejoin: "round", strokeLinecap: "round",
          // className 供插件用自有色调样式挂靠，也方便测试按系列归类
          className: prefix + "-trend-line" + (s.className ? " " + s.className : ""),
        }));
      }
      data.forEach(function (d, di) {
        children.push(h("circle", {
          key: "dot" + s.key + di, cx: x(di), cy: y(d[s.key]), fill: color,
          r: di === active ? 5 : 3, className: prefix + "-trend-dot" + (di === active ? " is-hot" : ""),
        }, h("title", null, labelOf(d, di) + " · " + s.label + " " + fmt(d[s.key]) + (props.note ? " · " + props.note(d) : ""))));
      });
    });
    function labelOf(d, di) {
      if (typeof props.label === "function") return props.label(d, di);
      return String(d.bucket === undefined ? di + 1 : d.bucket).slice(5);
    }
    labelIdx.forEach(function (di) {
      children.push(h("text", { key: "x" + di, x: x(di), y: height - 8, textAnchor: "middle", fontSize: 11, fill: "var(--dsw-alias-label-tertiary)" }, labelOf(data[di], di)));
    });
    var legend = props.showLegend === false ? null : h("div", { className: prefix + "-tlegend" }, series.map(function (s, si) {
      var off = !!(visible && visible[s.key] === false);
      var color = s.color || COLORS[si % COLORS.length];
      var inner = [h("span", { key: "d", className: prefix + "-dot", style: { background: color } }), s.label];
      if (typeof props.onToggle !== "function") {
        return h("span", { key: s.key, className: prefix + "-tleg-item" + (off ? " off" : "") }, inner);
      }
      return h("button", {
        key: s.key, type: "button", className: prefix + "-tleg-item" + (off ? " off" : ""),
        "aria-pressed": !off, title: (off ? "显示" : "隐藏") + s.label,
        onClick: function () { props.onToggle(s.key); },
      }, inner);
    }));
    return h("div", { className: prefix + "-trend-wrap", ref: size[0] },
      h("svg", { className: prefix + "-trend", viewBox: "0 0 " + width + " " + height, width: width, height: height, role: "img", "aria-label": aria }, children),
      legend,
    );
  }

  function Histogram(props) {
    var data = props.data || [];
    var max = data.reduce(function (m, d) { return Math.max(m, Number(d.count || 0)); }, 0) || 1;
    // 可选 height：窄壳传更矮的像素值；缺省走样式表 .@-hist 默认高度。
    // 可选 onSelect：给了就把数量 > 0 的柱子做成可下钻的按钮（键盘 Enter/Space 同点按）。
    var interactive = typeof props.onSelect === "function";
    var hint = props.selectHint || "";
    // 显式给高度时按像素换算柱高：百分比柱高的基准是整列，会和数值行/标签行抢空间，
    // 被 flex 压扁后顶部的柱子会塌到同一高度；这里先扣掉 16px 顶部留白 + 两行 16px + 两个 5px 间距。
    var totalHeight = Number(props.height) || 0;
    var plotHeight = totalHeight ? Math.max(24, totalHeight - 58) : 0;
    return h("div", { className: prefix + "-hist", style: props.height ? { height: props.height } : undefined, role: interactive ? "group" : "img", "aria-label": props.aria || data.map(function (d) { return d.label + " " + d.count; }).join("，") },
      data.map(function (d, i) {
        var count = Number(d.count || 0), canPick = interactive && count > 0;
        return h("div", {
          key: d.key || d.label || i,
          className: prefix + "-hbar" + (canPick ? " " + prefix + "-hbar-link" : ""),
          title: canPick && hint ? d.label + "：" + count + " · " + hint : d.label + "：" + count,
          role: canPick ? "button" : undefined,
          tabIndex: canPick ? 0 : undefined,
          "aria-label": canPick ? d.label + "：" + count + (hint ? "，" + hint : "") : undefined,
          onClick: canPick ? function () { props.onSelect(d); } : undefined,
          onKeyDown: canPick ? function (e) {
            if (e.key === "Enter" || e.key === " " || e.key === "Spacebar") { e.preventDefault(); props.onSelect(d); }
          } : undefined,
        },
          h("span", { className: prefix + "-hbar-v" }, num(props.lang, d.count)),
          h("span", { className: prefix + "-hbar-f", style: { height: (totalHeight ? Math.max(2, Math.round((count / max) * plotHeight)) + "px" : Math.max(2, (count / max) * 100) + "%"), background: d.color || props.color || COLORS[0] } }),
          h("span", { className: prefix + "-hbar-l" }, d.label),
        );
      }),
    );
  }

  function DataTable(props) {
    var cols = props.columns || [];
    var rows = props.rows || [];
    // missing：列还补齐时给一条可读提示，而不是空表（tasks 的「补齐难度」入口就挂在这）。
    if (props.missing) return h(Missing, { text: props.missingText });
    if (!rows.length) return h("div", { className: prefix + "-empty" }, props.empty || "暂无数据");
    // 列级 className 约定（与 tasks 私有版对齐）：视图按 data-wb-variant 声明白名单裁列时用
    function clsOf(c) { return [c.num ? prefix + "-num" : "", c.className || ""].filter(Boolean).join(" "); }
    return h("div", { className: prefix + "-table-scroll", tabIndex: 0, role: "region", "aria-label": props.lang === "en" ? "Data table" : "数据表格" }, h("table", { className: prefix + "-table" },
      h("thead", null, h("tr", null, cols.map(function (c) { return h("th", { key: c.key, className: clsOf(c) }, c.label); }))),
      h("tbody", null, rows.map(function (row, ri) {
        return h("tr", { key: row.id || row.key || ri }, cols.map(function (c) {
          return h("td", { key: c.key, className: clsOf(c) }, c.render ? c.render(row) : row[c.key]);
        }));
      })),
    ));
  }

  // 快捷范围 + 手选起止日期：两者互斥，选中预设会清掉自定义区间。
  function RangeSwitch(props) {
    var custom = props.custom || null;
    var from = custom && custom.from ? custom.from : "";
    var to = custom && custom.to ? custom.to : "";
    function setDate(key, value) {
      if (typeof props.onCustomChange !== "function") return;
      var next = { from: from, to: to };
      next[key] = value;
      props.onCustomChange(next);
    }
    return h("div", { className: prefix + "-stoolbar" },
      h("div", { className: prefix + "-seg", role: "group", "aria-label": props.aria || "时间范围" }, (props.options || []).map(function (o) {
        return h("button", {
          key: o.key, type: "button", className: o.key === props.value ? prefix + "-on" : "",
          "aria-pressed": !!props.value && o.key === props.value,
          onClick: function () { props.onChange(o.key); },
        }, o.label);
      })),
      h("div", { className: prefix + "-range", role: "group", "aria-label": props.customAria || "自定义日期范围" },
        h(DP.RangePicker, {
          React: React, h: h, prefix: prefix, lang: props.lang, label: props.customAria || "自定义日期范围",
          value: { from: from, to: to }, max: props.today || undefined, clearable: false,
          onChange: function (next) {
            if (typeof props.onCustomChange !== "function") return;
            props.onCustomChange({ from: next.from, to: next.to });
          },
        }),
        (from || to) ? h("button", {
          type: "button", className: prefix + "-clear", "aria-label": props.clearLabel || "清除自定义范围",
          title: props.clearLabel || "清除自定义范围",
          onClick: function () { if (props.onCustomClear) props.onCustomClear(); },
        }, "×") : null,
      ),
      props.customHint ? h("span", { className: prefix + "-hint", role: "status" }, props.customHint) : null,
      h("button", { type: "button", className: prefix + "-ghost", disabled: !!props.loading, onClick: props.onRefresh }, ico("refresh", 13), props.refreshLabel || "刷新"),
      h("span", { className: prefix + "-muted" }, props.generatedAt ? (props.timeLabel || "截至") + " " + timeText(props.generatedAt) : ""),
      props.right ? h("span", { style: { marginLeft: "auto" } }, props.right) : null,
    );
  }

  function Empty(props) {
    return h("div", { className: prefix + "-empty" }, props.text || "暂无数据");
  }

  // 能力降级提示：与空态分开两类语义（缺键/未声明 ≠ 空数组），role=status 让读屏也能听到。
  function Missing(props) {
    return h("div", { className: prefix + "-empty " + prefix + "-missing", role: "status" }, props.text || "暂无数据");
  }

  function Skeleton() {
    return h("div", { className: prefix + "-sgrid" },
      h("div", { className: prefix + "-kpis" }, [0, 1, 2, 3].map(function (i) {
        return h("div", { key: i, className: prefix + "-kpi" },
          h("div", { className: prefix + "-sk", style: { width: "40%" } }),
          h("div", { className: prefix + "-sk", style: { width: "65%", height: 26 } }),
        );
      })),
      [0, 1].map(function (i) {
        return h("div", { key: "c" + i, className: prefix + "-scard " + prefix + "-span-6" },
          h("div", { className: prefix + "-sk", style: { width: "30%" } }),
          h("div", { className: prefix + "-sk", style: { height: 120 } }),
        );
      }),
    );
  }

  function ErrorBar(props) {
    return h("div", { className: prefix + "-err", role: "alert" },
      h("span", null, props.message),
      props.onRetry ? h("button", { type: "button", className: prefix + "-ghost", onClick: props.onRetry }, props.retryLabel || "重试") : null,
    );
  }

  function Warnings(props) {
    var items = props.items || [];
    if (!items.length) return null;
    return h("div", { className: prefix + "-warn", role: "status" }, items.map(function (w) { return w.message; }).join("；"));
  }

  return {
    Card: Card, Kpi: Kpi, Donut: Donut, BarList: BarList, StackedRows: StackedRows,
    Trend: Trend, Histogram: Histogram, DataTable: DataTable, RangeSwitch: RangeSwitch,
    Empty: Empty, Missing: Missing, Skeleton: Skeleton, ErrorBar: ErrorBar, Warnings: Warnings,
    num: num, pct: pct, timeText: timeText, dateText: dateText, colors: COLORS, useWidth: useWidth,
  };
}

/**
 * 统计图表入口：注入样式后返回同一套基件。
 * options.styles 是插件额外需要的 CSS 片段（仍可用 @- 前缀占位）。
 */
function makeCharts(prefix, options) {
  var opts = options || {};
  if (typeof document !== "undefined" && !document.getElementById(prefix + "-charts-css")) {
    var el = document.createElement("style");
    el.id = prefix + "-charts-css";
    el.textContent = css(prefix, opts.styles);
    document.head.appendChild(el);
  }
  return primitives(prefix, opts);
}

module.exports = { makeCharts: makeCharts, primitives: primitives, css: css, colors: COLORS };
