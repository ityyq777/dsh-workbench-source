import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const engine = require("../client/units/text/regex-engine.cjs");

test("基础匹配：默认全局，位置与值都对", () => {
  const result = engine.analyze("\\d+", "g", "订单 2024，共 3 件");
  assert.equal(result.ok, true);
  assert.equal(result.empty, false);
  assert.equal(result.matches.length, 2);
  assert.deepEqual(result.matches[0], { index: 3, end: 7, value: "2024", groups: [] });
  assert.deepEqual(result.matches[1], { index: 10, end: 11, value: "3", groups: [] });
});

test("g 关闭：只取第一个匹配", () => {
  const result = engine.analyze("\\d+", "", "1 2 3");
  assert.equal(result.matches.length, 1);
  assert.equal(result.matches[0].value, "1");
});

test("空表达式：返回 empty，不当作错误", () => {
  const result = engine.analyze("", "g", "任意文本");
  assert.equal(result.ok, true);
  assert.equal(result.empty, true);
  assert.equal(result.matches.length, 0);
});

test("非法表达式：返回可读错误，不抛异常", () => {
  const result = engine.analyze("(", "g", "abc");
  assert.equal(result.ok, false);
  assert.equal(result.matches.length, 0);
  assert.match(result.error, /Invalid regular expression|unterminated|Unterminated/i);
});

test("捕获组：值、位置与未参与匹配的组", () => {
  const result = engine.analyze("(\\d{4})-(\\d{2})", "g", "2024-12 2025-01");
  const first = result.matches[0];
  assert.equal(first.groups.length, 2);
  assert.deepEqual(first.groups[0], { index: 1, value: "2024", start: 0, end: 4 });
  assert.deepEqual(first.groups[1], { index: 2, value: "12", start: 5, end: 7 });

  const optional = engine.analyze("(a)?(b)", "g", "b");
  assert.deepEqual(optional.matches[0].groups[0], { index: 1, value: null, start: -1, end: -1 });
});

test("零宽匹配：每个位置都算一次，且不会死循环", () => {
  const result = engine.analyze("(?=a)", "g", "aaa");
  assert.equal(result.matches.length, 3);
  assert.deepEqual(
    result.matches.map((item) => item.index),
    [0, 1, 2],
  );
});

test("i / m / s 标志生效", () => {
  assert.equal(engine.analyze("abc", "i", "ABC").matches.length, 1);
  assert.equal(engine.analyze("^b", "m", "a\nb").matches[0].index, 2);
  assert.equal(engine.analyze("a.b", "s", "a\nb").matches.length, 1);
});

test("匹配上限：多出的匹配标记 truncated", () => {
  const result = engine.analyze("a", "g", "aaaa", { maxMatches: 2 });
  assert.equal(result.matches.length, 2);
  assert.equal(result.truncated, true);
});

test("高亮分段：普通文本与 mark 交替，零宽不产生空 mark", () => {
  const result = engine.analyze("\\d+", "g", "a12b3");
  const parts = engine.highlightSegments("a12b3", result.matches);
  assert.deepEqual(parts, [
    { text: "a", match: -1 },
    { text: "12", match: 0 },
    { text: "b", match: -1 },
    { text: "3", match: 1 },
  ]);

  const zero = engine.analyze("(?=a)", "g", "a");
  assert.deepEqual(engine.highlightSegments("a", zero.matches), [{ text: "a", match: -1 }]);
});
