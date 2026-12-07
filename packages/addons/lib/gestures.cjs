"use strict";
/**
 * 触屏手势原语：长按、下拉刷新、边缘右滑返回。
 *
 * 这三个手势在窄屏上是「导航」而不是「点缀」——长按是列表的第二入口（多选/快捷菜单）、
 * 下拉是唯一的刷新动作、右滑是唯一的返回手势。放给每个插件各写一遍的结果是阈值不同、
 * 跟手程度不同、有的还忘了在滚动容器里判 scrollTop，用户会觉得「同一个 App 手感在变」。
 *
 * 所以这里只做两件事：
 * 1. 纯函数裁决（longPressDecision / pullDecision / swipeBackDecision）：可单测、无 DOM；
 * 2. 三个 hook：把指针事件接成上面三个裁决，跟手位移交给调用方渲染。
 *
 * 姿态约定：hook 需要传入 React（共享层不重复 require react，与 panel-host / sheet 一致），
 * 返回的 handlers 直接展开到目标元素上。**不要在长按里 preventDefault**：长按之后还要能点。
 */

// 长按：500ms 且位移不超过 10px。位移判定比时间判定更早生效——手指一滑动就取消，
// 否则列表滚到一半会误触菜单。
var LONG_PRESS_MS = 500;
var LONG_PRESS_TOLERANCE = 10;

// 下拉刷新：拖 60px 触发，最多显示 120px；阻尼 0.55 让「拉不动」有手感。
var PULL_THRESHOLD = 60;
var PULL_MAX = 120;
var PULL_RESISTANCE = 0.55;

// 右滑返回：位移 80px 或速度 0.5px/ms；起始点必须落在左边缘 48px 内才认，
// 否则会和面板内部的横向滚动条打架。
var SWIPE_BACK_DISTANCE = 80;
var SWIPE_BACK_VELOCITY = 0.5;
var SWIPE_BACK_EDGE = 48;

/** 长按裁决：按住够久且没怎么动才算长按。 */
function longPressDecision(input) {
  var elapsed = Number(input && input.elapsed) || 0;
  var moved = Number(input && input.moved) || 0;
  var ms = Number(input && input.ms) > 0 ? Number(input.ms) : LONG_PRESS_MS;
  var tolerance = Number(input && input.tolerance) > 0 ? Number(input.tolerance) : LONG_PRESS_TOLERANCE;
  return elapsed >= ms && moved <= tolerance;
}

/**
 * 下拉裁决：返回 { distance, trigger }。
 * distance 是换算阻尼后实际要显示的距离；trigger 表示松手就该刷新。
 * atTop=false（列表已经滚下去）时距离恒为 0——这一条是最常被漏掉的。
 */
function pullDecision(input) {
  var dy = Number(input && input.dy) || 0;
  var atTop = !(input && input.atTop === false);
  var threshold = Number(input && input.threshold) > 0 ? Number(input.threshold) : PULL_THRESHOLD;
  var max = Number(input && input.max) > 0 ? Number(input.max) : PULL_MAX;
  if (!atTop || dy <= 0) return { distance: 0, trigger: false };
  var distance = Math.min(max, Math.round(dy * PULL_RESISTANCE));
  // 阈值比的是「手指下拉了多少」，不是阻尼后的显示高度：显示高度被 0.55 折过，
  // 拿它跟 60 比就变成要拖 110px 才刷新，和「下拉 60px 触发」的说法对不上。
  return { distance: distance, trigger: dy >= threshold };
}

/** 右滑返回裁决：水平位移要远大于垂直位移，避免和纵向滚动抢。 */
function swipeBackDecision(input) {
  var dx = Number(input && input.dx) || 0;
  var dy = Number(input && input.dy) || 0;
  var velocity = Number(input && input.velocity) || 0;
  var distance = Number(input && input.distance) > 0 ? Number(input.distance) : SWIPE_BACK_DISTANCE;
  var minVelocity = Number(input && input.velocityThreshold) > 0 ? Number(input.velocityThreshold) : SWIPE_BACK_VELOCITY;
  if (dx <= 0) return false;
  if (Math.abs(dy) > dx) return false; // 竖着划到底就不算返回
  return dx >= distance || velocity >= minVelocity;
}

/** 手感反馈：跟手位移最多到容器宽度的三分之一，再拉就像整屏被拖走。 */
function followOffset(dx, width) {
  var limit = Math.max(80, (Number(width) || 360) / 3);
  return Math.max(0, Math.min(limit, Math.round(Number(dx) || 0)));
}

/**
 * 长按：返回可直接展开的指针事件。`fired()` 用于在 onClick 里吞掉长按后紧跟的那次点击
 * （手机上长按抬手会照常触发 click，不吞掉就会「长按弹菜单，菜单刚开又点进了详情」）。
 */
function useLongPress(React, options) {
  var opts = options || {};
  var ref = React.useRef ? React.useRef(null) : { current: null };
  var firedRef = React.useRef ? React.useRef(false) : { current: false };
  var state = React.useState(false);
  var pressing = state[0], setPressing = state[1];

  function clear() {
    var st = ref.current;
    if (st && st.timer) {
      clearTimeout(st.timer);
      st.timer = null;
    }
    ref.current = null;
    if (pressing) setPressing(false);
  }

  React.useEffect(function () { return clear; }, []);

  function onPointerDown(event) {
    if (opts.disabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    firedRef.current = false;
    var timer = setTimeout(function () {
      var st = ref.current;
      if (!st) return;
      firedRef.current = true;
      setPressing(true);
      st.timer = null;
      if (typeof opts.onLongPress === "function") opts.onLongPress({ clientX: st.x, clientY: st.y, target: st.target });
    }, Number(opts.ms) > 0 ? Number(opts.ms) : LONG_PRESS_MS);
    ref.current = { x: event.clientX, y: event.clientY, target: event.currentTarget, timer: timer };
  }

  function onPointerMove(event) {
    var st = ref.current;
    if (!st) return;
    var moved = Math.abs(event.clientX - st.x) + Math.abs(event.clientY - st.y);
    var tolerance = Number(opts.tolerance) > 0 ? Number(opts.tolerance) : LONG_PRESS_TOLERANCE;
    if (moved <= tolerance) return;
    // 超过容差就当作滚动/拖动，取消长按（不在裁决里判时间：这里只判位移）。
    if (st.timer) clearTimeout(st.timer);
    ref.current = null;
  }

  function onPointerUp() { clear(); }
  function onPointerCancel() { clear(); }

  return {
    pressing: pressing,
    /** 取一次「刚刚发生过长按」并复位：用于在 onClick 里吞掉长按之后紧跟的点击。 */
    consume: function () {
      var fired = firedRef.current;
      firedRef.current = false;
      return fired;
    },
    handlers: {
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerCancel,
      onPointerLeave: onPointerUp,
    },
  };
}

/**
 * 下拉刷新：只有滚动容器在顶部时起手；返回的 pull 是已换算阻尼的距离。
 * `handlers` 挂在滚动容器上；`onRefresh` 返回 Promise 时刷新期间保持指示条。
 */
function usePullToRefresh(React, options) {
  var opts = options || {};
  var startRef = React.useRef ? React.useRef(null) : { current: null };
  var pullState = React.useState(0);
  var pull = pullState[0], setPull = pullState[1];
  var refreshState = React.useState(false);
  var refreshing = refreshState[0], setRefreshing = refreshState[1];

  function containerOf(event) {
    return (opts.containerRef && opts.containerRef.current) || event.currentTarget;
  }

  function onPointerDown(event) {
    if (opts.disabled || refreshing) return;
    var node = containerOf(event);
    var atTop = !node || node.scrollTop <= 0;
    startRef.current = { y: event.clientY, x: event.clientX, atTop: atTop };
  }

  function onPointerMove(event) {
    var st = startRef.current;
    if (!st) return;
    var dy = event.clientY - st.y;
    var dx = event.clientX - st.x;
    if (Math.abs(dx) > Math.abs(dy)) { startRef.current = null; setPull(0); return; }
    var verdict = pullDecision({ dy: dy, atTop: st.atTop, threshold: opts.threshold, max: opts.max });
    setPull(verdict.distance);
    st.trigger = verdict.trigger;
  }

  function onPointerUp() {
    var st = startRef.current;
    startRef.current = null;
    if (!st || !st.trigger) { setPull(0); return; }
    setRefreshing(true);
    setPull(Number(opts.threshold) > 0 ? Number(opts.threshold) : PULL_THRESHOLD);
    var result = null;
    try { result = typeof opts.onRefresh === "function" ? opts.onRefresh() : null; } catch (error) {
      if (typeof console !== "undefined") console.error("[gestures] 下拉刷新回调抛错", error);
    }
    var done = function () { setRefreshing(false); setPull(0); };
    if (result && typeof result.then === "function") result.then(done, done);
    else done();
  }

  return {
    pull: pull,
    refreshing: refreshing,
    handlers: {
      onPointerDown: onPointerDown,
      onPointerMove: onPointerMove,
      onPointerUp: onPointerUp,
      onPointerCancel: onPointerUp,
    },
  };
}

/**
 * 边缘右滑返回：从左边 48px 内起手，跟手位移写进 offset（调用方渲染 transform），
 * 松手超过 80px 或速度够快就调 onBack。`enabled=false` 时完全不挂手势。
 */
function useEdgeSwipeBack(React, options) {
  var opts = options || {};
  var enabled = opts.enabled !== false;
  var startRef = React.useRef ? React.useRef(null) : { current: null };
  var offsetState = React.useState(0);
  var offset = offsetState[0], setOffset = offsetState[1];

  /**
   * 起手点落在「自己的横向滚动区」里就不接管：面板里有标签条、时间线这类可以左右滑的
   * 元素，边缘右滑会跟它们抢方向。调用方用 `ignoreSelector` 声明这些区域的 CSS 选择器，
   * 命中就完全不动（连跟手位移都不给），横滑照旧。
   */
  function onPointerDown(event) {
    if (!enabled) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if (opts.ignoreSelector && event.target && typeof event.target.closest === "function") {
      if (event.target.closest(opts.ignoreSelector)) return;
    }
    var rect = event.currentTarget && typeof event.currentTarget.getBoundingClientRect === "function"
      ? event.currentTarget.getBoundingClientRect()
      : { left: 0, width: 360 };
    var edge = Number(opts.edge) > 0 ? Number(opts.edge) : SWIPE_BACK_EDGE;
    if (event.clientX - rect.left > edge) return;
    startRef.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
  }

  function onPointerMove(event) {
    var st = startRef.current;
    if (!st) return;
    var now = Date.now();
    var dt = now - st.lastAt;
    if (dt > 0) st.velocity = (event.clientX - st.lastX) / dt;
    st.lastX = event.clientX;
    st.lastAt = now;
    var dx = event.clientX - st.x;
    if (dx <= 0) { setOffset(0); return; }
    setOffset(followOffset(dx, st.width));
  }

  function onPointerUp(event) {
    var st = startRef.current;
    startRef.current = null;
    if (!st) return;
    var dx = event && typeof event.clientX === "number" ? event.clientX - st.x : 0;
    var dy = event && typeof event.clientY === "number" ? event.clientY - st.y : 0;
    var verdict = swipeBackDecision({ dx: dx, dy: dy, velocity: st.velocity, distance: opts.distance, velocityThreshold: opts.velocityThreshold });
    setOffset(0);
    if (verdict && typeof opts.onBack === "function") opts.onBack();
  }

  return {
    offset: offset,
    handlers: enabled
      ? { onPointerDown: onPointerDown, onPointerMove: onPointerMove, onPointerUp: onPointerUp, onPointerCancel: function () { startRef.current = null; setOffset(0); } }
      : {},
  };
}

module.exports = {
  LONG_PRESS_MS: LONG_PRESS_MS,
  LONG_PRESS_TOLERANCE: LONG_PRESS_TOLERANCE,
  PULL_THRESHOLD: PULL_THRESHOLD,
  PULL_MAX: PULL_MAX,
  SWIPE_BACK_DISTANCE: SWIPE_BACK_DISTANCE,
  SWIPE_BACK_EDGE: SWIPE_BACK_EDGE,
  longPressDecision: longPressDecision,
  pullDecision: pullDecision,
  swipeBackDecision: swipeBackDecision,
  followOffset: followOffset,
  useLongPress: useLongPress,
  usePullToRefresh: usePullToRefresh,
  useEdgeSwipeBack: useEdgeSwipeBack,
};
