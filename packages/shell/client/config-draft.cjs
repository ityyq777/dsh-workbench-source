"use strict";
/**
 * 配置表单里文本控件的「停手再提交」队列。
 *
 * 为什么需要它：配置页每改一项都会整份写库，父级落库期间把整个表单置 busy 并按服务端
 * 快照回写值。如果按键直接落库，移动端聚焦中的输入框会在一次请求里被 disable——iOS/Android
 * 随即收起软键盘，输入框失焦，用户只能一个字一个字地点回来。
 *
 * 所以文本控件先改本地草稿，停手 `delay` 毫秒（或失焦）再提交一次；连续输入只发最后一份值。
 * 队列只负责「攒值、去抖、立即提交」，草稿与服务端值的合并留在控件里，方便单测。
 */
var DEFAULT_DELAY = 400;

/**
 * 建一个提交队列。
 * @param {{ delay?: number, commit: (value: string) => any }} options
 *   `commit` 收到本次要落库的值；返回 Promise 时队列不等待它（提交失败由调用方提示）。
 * @returns {{ schedule: Function, flush: Function, hasPending: Function, cancel: Function }}
 */
function createCommitQueue(options) {
  var settings = options || {};
  var delay = typeof settings.delay === "number" && settings.delay >= 0 ? settings.delay : DEFAULT_DELAY;
  var commit = settings.commit;
  var timer = null;
  var pending = null;
  var waiting = false;

  function stopTimer() {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  }

  /** 立刻提交挂起的值；没有挂起值时不发请求。 */
  function flush() {
    stopTimer();
    if (!waiting) return null;
    var value = pending;
    pending = null;
    waiting = false;
    if (typeof commit !== "function") return null;
    return commit(value);
  }

  return {
    /** 记下最新的值并重新计时：连续输入只保留最后一次。 */
    schedule: function (value) {
      pending = value;
      waiting = true;
      stopTimer();
      timer = setTimeout(flush, delay);
    },
    flush: flush,
    hasPending: function () { return waiting; },
    /** 放弃挂起的值（例如切换配置项且明确不回写时）。 */
    cancel: function () {
      stopTimer();
      pending = null;
      waiting = false;
    },
  };
}

module.exports = { createCommitQueue: createCommitQueue, DEFAULT_DELAY: DEFAULT_DELAY };
