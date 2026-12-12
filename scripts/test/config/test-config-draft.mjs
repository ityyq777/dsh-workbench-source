/**
 * 配置表单文本控件的「停手再提交」队列单测。
 *
 * 覆盖：连续输入只提交最后一份值、失焦立即提交、空串也要落库、cancel 丢弃、默认去抖窗口。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const Draft = require("../../../packages/shell/client/pages/config/config-draft.cjs");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* ---------- 1. 连续输入只在停手后提交一次 ---------- */
const typed = [];
const queue = Draft.createCommitQueue({ delay: 10, commit: (value) => typed.push(value) });
queue.schedule("a");
queue.schedule("ab");
queue.schedule("abc");
assert.equal(queue.hasPending(), true, "输入期间有挂起值");
await sleep(30);
assert.deepEqual(typed, ["abc"], "连续输入只发一次，且是最后一份值");
assert.equal(queue.hasPending(), false, "提交后不再挂起");

/* ---------- 2. 失焦立即提交，不等去抖窗口 ---------- */
const flushed = [];
const quick = Draft.createCommitQueue({ delay: 5000, commit: (value) => flushed.push(value) });
quick.schedule("x");
quick.flush();
assert.deepEqual(flushed, ["x"], "flush 立刻提交挂起值");
assert.equal(quick.hasPending(), false, "flush 后清空挂起标记");
quick.flush();
assert.deepEqual(flushed, ["x"], "没有挂起值时 flush 不发请求");

/* ---------- 3. 清空输入框同样要落库 ---------- */
const blanks = [];
const empty = Draft.createCommitQueue({ delay: 5000, commit: (value) => blanks.push(value) });
empty.schedule("");
empty.flush();
assert.deepEqual(blanks, [""], "空串也是有效值，不能被当成「没有挂起值」丢掉");

/* ---------- 4. cancel 之后不再提交 ---------- */
const dropped = [];
const cancelled = Draft.createCommitQueue({ delay: 5, commit: (value) => dropped.push(value) });
cancelled.schedule("y");
cancelled.cancel();
await sleep(20);
assert.deepEqual(dropped, [], "cancel 放弃挂起值，不再触发提交");

/* ---------- 5. 默认去抖窗口 ---------- */
assert.equal(Draft.DEFAULT_DELAY, 400, "默认停手 400ms 再落库");

console.log("CONFIG DRAFT TEST PASS");
