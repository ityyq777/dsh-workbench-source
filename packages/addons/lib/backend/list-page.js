/**
 * 列表分页的共享实现。
 *
 * 契约见 `packages/sdk/src/data.ts` 的 `ListQuery` / `ListResult`：
 * 入参只认 pageNumber/pageSize，出参必须有 items + total/pageNumber/pageSize/hasMore。
 * 各域只声明自己的默认页大小与上限，避免同一个“下一页”在不同插件里换名字。
 */

/** 归一化分页入参；非法值按默认值处理，不抛错（schema 已在宿主侧提示）。 */
export function normalizeListQuery(args, options) {
  var opts = options || {};
  var defaultPageSize = Number(opts.defaultPageSize) || 20;
  var maxPageSize = Number(opts.maxPageSize) || 200;
  var rawPage = Number(args && args.pageNumber);
  var rawSize = Number(args && args.pageSize);
  var pageNumber = Number.isFinite(rawPage) && rawPage >= 1 ? Math.floor(rawPage) : 1;
  var pageSize = Number.isFinite(rawSize) && rawSize >= 1 ? Math.floor(rawSize) : defaultPageSize;
  pageSize = Math.min(maxPageSize, Math.max(1, pageSize));
  return { pageNumber: pageNumber, pageSize: pageSize, offset: (pageNumber - 1) * pageSize };
}

/** 组装规范列表出参；额外字段通过 extra 合并，但不允许覆盖规范字段。 */
export function listResult(items, total, page, extra) {
  var rows = Array.isArray(items) ? items : [];
  var count = Number(total);
  if (!Number.isFinite(count) || count < 0) count = rows.length;
  var p = page || { pageNumber: 1, pageSize: rows.length || 20, offset: 0 };
  var out = Object.assign({}, extra || {}, {
    items: rows,
    total: count,
    pageNumber: p.pageNumber,
    pageSize: p.pageSize,
    hasMore: p.offset + rows.length < count,
  });
  return out;
}
