/**
 * 渲染顺序断言工具的自测：正向通过，反向/跨容器/缺组件都要报出可读原因。
 * 这类 helper 一旦静默通过，下游的 z-order 断言就形同虚设。
 */
import assert from "node:assert/strict";
import { assertSiblingsInOrder, stripLiterals } from "../../shared/source-order.mjs";

assertSiblingsInOrder('return h("div", null, h(A, {}), h(B, {}));', ["A", "B"], "顺序");
assertSiblingsInOrder('return h("div", null, h(deps.A, {}), h(B, {}));', ["deps.A", "B"], "带命名空间");

assert.throws(
  () => assertSiblingsInOrder('return h("div", null, h(B, {}), h(A, {}));', ["A", "B"], "顺序"),
  /实际顺序：A → B/u,
  "顺序写反要报出实际顺序",
);
assert.throws(
  () => assertSiblingsInOrder('return h("div", null, h(A, {})); h("p", null, h(B, {}));', ["A", "B"], "顺序"),
  /不是同一次 h\(\.\.\.\) 调用的子节点/u,
  "跨容器要单独报错，不能只比下标",
);
assert.throws(
  () => assertSiblingsInOrder('return h("div", null, h(A, {}));', ["A", "C"], "顺序"),
  /找不到 h\(C\)/u,
  "组件缺失要报缺失名",
);
// 注释与字符串里的 h(...) 不能参与判定
assert.throws(
  () => assertSiblingsInOrder('// h(A, {})\nconst s = "h(B, {})";\nreturn h("div", null, h(B, {}));', ["A", "B"], "顺序"),
  /找不到 h\(A\)/u,
  "注释与字符串里的调用不算",
);
assert.equal(stripLiterals('a // h(A)\n"h(B)"').includes("h(A)"), false, "清洗后注释内容应消失");

console.log("SOURCE ORDER TEST PASS: 正向、反向、跨容器、缺组件与字面量清洗");
