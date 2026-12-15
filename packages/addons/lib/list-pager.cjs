"use strict";
/**
 * 列表分页条（共享件）。
 *
 * 只负责控制与展示：上一页 / 第 X/Y 页 · a–b / N / 下一页。切片由调用方做——
 * 数据源可能是「客户端全量 + 本地过滤」（保险箱集合页、分组页），也可能是服务端
 * 分页（data-view.cjs 自己那一套），组件不假设数据与 total 的关系。
 *
 * 纯函数 pageCount / clampPage 单独导出，视图可以在渲染前把越界页码收敛掉，
 * 不需要为了「删掉最后一页的最后一条」再额外做一次状态同步。
 */
function pageCount(total, pageSize) {
  var size = Math.max(1, Number(pageSize) || 1);
  var rest = Math.max(0, Number(total) || 0);
  return Math.max(1, Math.ceil(rest / size));
}

function clampPage(page, total, pageSize) {
  var pages = pageCount(total, pageSize);
  var n = Number(page) || 1;
  if (n < 1) return 1;
  if (n > pages) return pages;
  return n;
}

/** 取当前页的切片：越界页码先收敛，再切。 */
function pageSlice(list, page, pageSize) {
  var rows = list || [];
  var size = Math.max(1, Number(pageSize) || 1);
  var p = clampPage(page, rows.length, size);
  return rows.slice((p - 1) * size, p * size);
}

function ListPager(props) {
  var h = props.h;
  var prefix = props.prefix || "wbp";
  var total = Math.max(0, Number(props.total) || 0);
  var size = Math.max(1, Number(props.pageSize) || 10);
  var page = clampPage(props.page, total, size);
  var pages = pageCount(total, size);
  var from = total ? (page - 1) * size + 1 : 0;
  var to = Math.min(total, page * size);
  var label = props.label || "列表";
  var ctx = { page: page, pages: pages, total: total, pageSize: size, from: from, to: to };
  // infoText 支持字符串或函数；函数拿到分页上下文，调用方可以自己拼语言与口径。
  var info = typeof props.infoText === "function"
    ? props.infoText(ctx)
    : props.infoText != null
      ? props.infoText
      : "第 " + page + "/" + pages + " 页" + (total ? " · " + from + "–" + to + " / " + total : "");
  var locked = props.disabled === true;
  var buttonClass = props.buttonClass || prefix + "-pager-btn";
  function go(next) {
    var p = clampPage(next, total, size);
    if (p !== page && props.onChange) props.onChange(p);
  }
  return h("div", { className: prefix + "-pager" + (props.className ? " " + props.className : "") },
    h("button", {
      type: "button",
      className: buttonClass,
      disabled: locked || page <= 1,
      "aria-label": props.prevLabel || "上一页",
      onClick: function () { go(page - 1); },
    }, props.prevText || "‹ 上一页"),
    h("span", { className: prefix + "-pager-info", "aria-live": "polite", "aria-label": label + "分页" }, info),
    props.extra != null ? props.extra : null,
    h("button", {
      type: "button",
      className: buttonClass,
      disabled: locked || page >= pages,
      "aria-label": props.nextLabel || "下一页",
      onClick: function () { go(page + 1); },
    }, props.nextText || "下一页 ›"));
}

module.exports = ListPager;
module.exports.pageCount = pageCount;
module.exports.clampPage = clampPage;
module.exports.pageSlice = pageSlice;

// 只吃主题 token：边框、文字、focus 环都跟随 --wb-*；窄屏换行不溢出。
module.exports.styles =
  ".wbp-pager{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px solid var(--wb-line)}"
  + ".wbp-pager-btn{appearance:none;border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;line-height:1.4;padding:4px 10px;border-radius:8px;cursor:pointer;white-space:nowrap}"
  + ".wbp-pager-btn:hover:not(:disabled){border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 6%,var(--wb-surface))}"
  + ".wbp-pager-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}"
  + ".wbp-pager-btn:disabled{opacity:.45;cursor:not-allowed}"
  + ".wbp-pager-info{font-size:11.5px;color:var(--wb-muted);white-space:nowrap}";
