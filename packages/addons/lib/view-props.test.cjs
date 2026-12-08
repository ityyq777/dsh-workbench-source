"use strict";
/**
 * view-props 共享助手的行为断言。
 *
 * 这条测试盯的是「宿主下发的形态字段必须原样到达视图」——它是窄档逻辑生效的前提：
 * 一旦注册壳又退回白名单过滤，`display` 会在半路消失，视图里的 isCompact 恒为 false，
 * 而宽屏下界面看起来完全正常，回归只能在真机窄屏上暴露。
 */
var test = require("node:test");
var assert = require("node:assert");

var createWithProps = require("./view-props.cjs");

/** 最小的 h：只记录收到的 props，供断言取值。 */
function makeH() {
  var calls = [];
  function h(Inner, props) {
    calls.push({ Inner: Inner, props: props });
    return { type: Inner, props: props };
  }
  h.calls = calls;
  return h;
}

function Inner() {
  return null;
}

test("宿主下发的形态字段原样透传", function () {
  var h = makeH();
  var withProps = createWithProps(h, { fake: "react" });
  var View = withProps(Inner, "记录");
  var display = { width: 390, height: 844, orientation: "portrait" };
  View({ api: { a: 1 }, display: display, density: "compact", variant: "narrow", active: true, viewParams: { id: 1 } });
  var props = h.calls[0].props;
  assert.deepEqual(props.display, display);
  assert.equal(props.density, "compact");
  assert.equal(props.variant, "narrow");
  assert.equal(props.active, true);
  assert.deepEqual(props.viewParams, { id: 1 });
});

test("未来新增的形态字段也不需要改注册壳", function () {
  var h = makeH();
  var withProps = createWithProps(h, {});
  withProps(Inner, "记录")({ display: { width: 800 }, stylus: true, foldState: "half" });
  var props = h.calls[0].props;
  assert.equal(props.stylus, true);
  assert.equal(props.foldState, "half");
});

test("壳负责的上下文被覆盖，语言归一为 en/zh", function () {
  var h = makeH();
  var React = { fake: "react" };
  var Slot = function Slot() {
    return null;
  };
  var withProps = createWithProps(h, React, Slot);
  withProps(Inner, "统计")({ lang: "en", title: "不该生效", h: "不该生效" });
  var props = h.calls[0].props;
  assert.equal(props.lang, "en");
  assert.equal(props.title, "统计");
  assert.equal(props.h, h);
  assert.equal(props.React, React);
  assert.equal(props.Slot, Slot);
  withProps(Inner, "统计")({ lang: "fr" });
  assert.equal(h.calls[1].props.lang, "zh");
  withProps(Inner, "统计")({});
  assert.equal(h.calls[2].props.lang, "zh");
});

test("没传 Slot 时不凭空注入", function () {
  var h = makeH();
  createWithProps(h, {})(Inner, "凭据")({});
  assert.equal("Slot" in h.calls[0].props, false);
});

test("入参非法时抛出明确错误，而不是静默产出坏壳", function () {
  assert.throws(function () {
    createWithProps(null, {});
  }, /h 必须是函数/);
  assert.throws(function () {
    createWithProps(makeH(), {})(null, "记录");
  }, /Inner 必须是组件函数/);
});
