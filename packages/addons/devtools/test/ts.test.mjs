import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const ts = require("../client/units/timestamp/ts.cjs");

test("10 位数字按秒解析", () => {
  const out = ts.parse("1700000000");
  assert.equal(out.ok, true);
  assert.equal(out.unit, "s");
  assert.equal(out.ms, 1700000000000);
});

test("13 位数字按毫秒解析，两者时间一致", () => {
  const seconds = ts.parse("1700000000");
  const millis = ts.parse("1700000000000");
  assert.equal(millis.unit, "ms");
  assert.equal(millis.ms, seconds.ms);
});

test("负数与小数秒", () => {
  assert.equal(ts.parse("-1").ms, -1000);
  assert.equal(ts.parse("1700000000.5").ms, 1700000000500);
});

test("强制单位：按秒/按毫秒时不按量级猜", () => {
  // 1700000000000 默认按毫秒；强制按秒时同串应被当成秒（年份越界则直接报错，不再猜）。
  assert.equal(ts.parse("1700000000000", "ms").ms, 1700000000000);
  assert.equal(ts.parse("1700000000000", "ms").unit, "ms");
  assert.equal(ts.parse("1700000000", "s").unit, "s");
  assert.equal(ts.parse("1700000000", "s").ms, 1700000000000);
  // 把 10 位秒数当毫秒：1970-01-01 附近，仍合法。
  assert.equal(ts.parse("1700000000", "ms").ms, 1700000000);
  // auto 与不传等价。
  assert.equal(ts.parse("1700000000", "auto").unit, "s");
  assert.equal(ts.parse("1700000000000", "auto").unit, "ms");
});

test("本地日期时间按本地时区解析", () => {
  const out = ts.parse("2023-11-15 08:30:00");
  assert.equal(out.ok, true);
  assert.equal(out.unit, "date");
  assert.equal(out.ms, new Date(2023, 10, 15, 8, 30, 0, 0).getTime());
});

test("本地格式化与解析互为逆运算", () => {
  const ms = new Date(2023, 10, 15, 8, 30, 5).getTime();
  assert.equal(ts.formatLocal(ms), "2023-11-15 08:30:05");
  assert.equal(ts.parse(ts.formatLocal(ms)).ms, ms);
});

test("UTC 与 ISO 输出", () => {
  const ms = Date.UTC(2023, 10, 15, 0, 0, 0);
  assert.equal(ts.formatUtc(ms), "2023-11-15 00:00:00 UTC");
  assert.equal(ts.toIso(ms), "2023-11-15T00:00:00.000Z");
  assert.equal(ts.parse("2023-11-15T00:00:00.000Z").ms, ms);
});

test("非法输入与空输入", () => {
  assert.equal(ts.parse("").empty, true);
  assert.equal(ts.parse("not a date").ok, false);
  assert.equal(ts.parse("2023-13-45").ok, false);
});

test("相对时间：过去/将来/刚刚", () => {
  const now = 1700000000000;
  assert.equal(ts.relative(now, now).dir, "now");
  const past = ts.relative(now - 90 * 1000, now);
  assert.equal(past.dir, "past");
  assert.equal(past.n, 2);
  assert.equal(past.unit, "minute");
  const future = ts.relative(now + 3 * 3600 * 1000, now);
  assert.equal(future.dir, "future");
  assert.equal(future.n, 3);
  assert.equal(future.unit, "hour");
  assert.equal(ts.relative(now + 2 * 86400000, now).unit, "day");
});
