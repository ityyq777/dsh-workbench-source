/**
 * 分页参数归一：list / byIds / references 共用一份口径，避免各 action 各写一套夹取。
 *
 * 归一逻辑在共享层 `packages/addons/lib/backend/list-page.js#normalizeListQuery`，这里只声明
 * 标签域的默认页大小、单页上限、字段别名，以及「页码/条数越界就报错」的严格口径。
 */

import { normalizeListQuery } from "../../../lib/backend/list-page.js";

/** 默认页大小，与配置里的 list.pageSize 默认值一致。 */
export const DEFAULT_PAGE_SIZE = 18;

/** 单页上限，超过就截断而不是报错——前端传错不该让整页空掉。 */
export const MAX_PAGE_SIZE = 200;

/** 认 pageNumber/current/page 与 pageSize/size 两套字段名。 */
export function pageArgs(args) {
  const input = args || {};
  const { pageNumber, pageSize } = input;
  const page = normalizeListQuery(input, {
    defaultPageSize: DEFAULT_PAGE_SIZE,
    maxPageSize: MAX_PAGE_SIZE,
    pageNumberKeys: ["pageNumber", "current", "page"],
    pageSizeKeys: ["pageSize", "size"],
    pageNumber,
    pageSize,
    strict: true,
  });
  return { pageNumber: page.pageNumber, pageSize: page.pageSize };
}
