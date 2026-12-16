/**
 * 列表分页的共享实现。
 *
 * 契约见 `packages/sdk/src/data.ts` 的 `ListQuery` / `ListResult`：
 * 入参只认 pageNumber/pageSize，出参必须有 items + total/pageNumber/pageSize/hasMore。
 * 各域只声明自己的默认页大小、单页上限与字段别名（都写成参数，别依赖共享层的缺省），
 * 避免同一个“下一页”在不同插件里换名字、换默认值。
 */

/** 从若干别名里取第一个有值的字段，返回 Number（都没有时 NaN）。 */
function pickNumber(args, keys) {
  if (!args) return NaN;
  for (var i = 0; i < keys.length; i += 1) {
    var value = args[keys[i]];
    if (value === undefined || value === null || value === "") continue;
    return Number(value);
  }
  return NaN;
}

/**
 * 归一化分页入参；非法值按该域声明的默认值处理，不抛错（schema 已在宿主侧提示）。
 *
 * @param {object} args 原始入参。
 * @param {object} options
 * @param {number} options.defaultPageSize 该域自己的默认页大小。
 * @param {number} options.maxPageSize 该域自己的单页上限，超出按上限截断。
 * @param {string[]} [options.pageNumberKeys] 页码字段别名，第一个有值的生效。
 * @param {string[]} [options.pageSizeKeys] 每页条数字段别名，第一个有值的生效。
 * @param {number} [options.pageNumber] 已按规范键读到的页码，传了就优先于别名查找。
 * @param {number} [options.pageSize] 已按规范键读到的每页条数，传了就优先于别名查找。
 * @param {boolean} [options.strict] 页码/条数给了有限值但小于 1 时抛错（标签域既有口径），否则夹到默认值。
 * @returns {{pageNumber:number, pageSize:number, offset:number}}
 */
export function normalizeListQuery(args, options) {
  var opts = options || {};
  var defaultPageSize = Number(opts.defaultPageSize) || 20;
  var maxPageSize = Number(opts.maxPageSize) || 200;
  var pageKeys = Array.isArray(opts.pageNumberKeys) && opts.pageNumberKeys.length ? opts.pageNumberKeys : ["pageNumber"];
  var sizeKeys = Array.isArray(opts.pageSizeKeys) && opts.pageSizeKeys.length ? opts.pageSizeKeys : ["pageSize"];

  // 调用方在自己的代码里显式读过规范键时从 options 传值：`pickNumber` 走 `args[keys[i]]`
  // 动态取值，`scripts/audit/audit-actions.mjs` 的静态扫描看不到，只有域侧读一次才算「真读」。
  var rawPage = opts.pageNumber === undefined ? pickNumber(args, pageKeys) : Number(opts.pageNumber);
  var pageNumber = Number.isFinite(rawPage) ? Math.floor(rawPage) : 1;
  if (pageNumber < 1) {
    if (opts.strict && Number.isFinite(rawPage)) throw new Error("pageNumber 必须从 1 开始");
    pageNumber = 1;
  }

  var rawSize = opts.pageSize === undefined ? pickNumber(args, sizeKeys) : Number(opts.pageSize);
  var pageSize = Number.isFinite(rawSize) ? Math.floor(rawSize) : defaultPageSize;
  if (pageSize < 1) {
    if (opts.strict && Number.isFinite(rawSize)) throw new Error("pageSize 必须大于 0");
    pageSize = defaultPageSize;
  }
  pageSize = Math.min(maxPageSize, Math.max(1, pageSize));

  return { pageNumber: pageNumber, pageSize: pageSize, offset: (pageNumber - 1) * pageSize };
}

/**
 * 组装规范列表出参：{ items, total, pageNumber, pageSize, hasMore } + extra 里的域内字段。
 *
 * extra 先铺、规范字段后覆盖，域内键不许盖掉分页字段。hasMore 按「本页最后一条之后还有没有行」
 * 算，等价于各域原有的 `pageNumber * pageSize < total` 与 `offset + items.length < total`。
 *
 * @param {object} spec
 * @param {Array} spec.items 本页数据。
 * @param {number} spec.total 筛选后的真实总数。
 * @param {number} spec.pageNumber 页码。
 * @param {number} spec.pageSize 每页条数；未分页的接入方传 0（表示“没分页，本页就是上限”）。
 * @param {number} [spec.offset] 本页偏移，缺省按 `(pageNumber-1)*pageSize` 算。
 * @param {object} [spec.extra] 域内附加字段。
 */
export function listResult(spec) {
  var s = spec || {};
  var rows = Array.isArray(s.items) ? s.items : [];
  var total = Number(s.total);
  if (!Number.isFinite(total) || total < 0) total = rows.length;
  var pageNumber = Number(s.pageNumber);
  if (!Number.isFinite(pageNumber) || pageNumber < 1) pageNumber = 1;
  pageNumber = Math.floor(pageNumber);
  var pageSize = Number(s.pageSize);
  if (!Number.isFinite(pageSize) || pageSize < 0) pageSize = rows.length || 20;
  pageSize = Math.floor(pageSize);
  var offset = Number(s.offset);
  if (!Number.isFinite(offset) || offset < 0) offset = (pageNumber - 1) * pageSize;
  return Object.assign({}, s.extra || {}, {
    items: rows,
    total: total,
    pageNumber: pageNumber,
    pageSize: pageSize,
    hasMore: offset + rows.length < total,
  });
}
