"use strict";
/**
 * 新插件的客户端公共件工厂。
 *
 * 六个插件原本各自复制了一份 Btn/Field/Notice/Empty/Pill/Json/useLoad，
 * 唯一差异是 CSS 前缀（wbv/wbc/wba/wbct/wbca/wbm）。这里只保留一份实现，
 * 由各插件传入自己的前缀；样式仍由各插件 client/ui/styles.cjs 提供。
 */
module.exports = function createCommon(prefix) {
  var p = String(prefix || "wb");

  // 信封解码与错误文案只有一份实现（lib/client/envelope.cjs）：本文件保留同名引用，
  // 插件侧的 common.unwrap / common.errText 调用点不用改，行为也与直接 require 一致。
  var envelope = require("./client/envelope.cjs");
  var unwrap = envelope.unwrap;
  var errText = envelope.errText;
  var call = envelope.call;

  // 按钮只有一份实现：这里不再拼类名，直接转调 lib/button.cjs 的工厂。
  // Btn 的历史签名（props.h + kind + className + disabled + onClick + title + aria-label + children）
  // 原样保留，所以两百多个调用点不用改；图标与尺寸档跟着共享件一起补齐。
  var createButton = require("./button.cjs");
  var SharedButton = createButton({ prefix: p });

  function fmtTime(ts, lang) {
    if (!ts) return "—";
    try {
      return new Date(ts).toLocaleString(lang === "en" ? "en-US" : "zh-CN", { hour12: false });
    } catch (e) {
      return String(ts);
    }
  }

  /*
   * ⚠️ 子节点必须走 props.children，不能用 h(type, props, child, ...) 的位置参数：
   * 调用方传进来的 h 可能是 react/jsx-runtime 的 jsx（自动 JSX 运行时），它的第三个参数是 key，
   * 位置参数会被当成 key 丢掉，按钮就渲染成空壳（宿主插件页踩过一次，按钮看得见但没文字没反应）。
   * 这条约束现在由 lib/button.cjs 统一遵守，Btn 只负责把 h 传下去。
   *
   * 额外能力：icon / iconOnly / size 与 lib/button.cjs 一致；图标组件按插件保留，
   * 调用方要图标时自己把 Icon 传给 props.Icon。
   */
  function Btn(props) {
    return SharedButton(Object.assign({}, props, { h: props.h || require("react").createElement }));
  }

  function Field(props) {
    var h = props.h;
    return h("label", {
      className: p + "-field",
      children: [
        h("span", { key: "label", className: p + "-label", children: props.label }),
        props.children,
        props.hint ? h("span", { key: "hint", className: p + "-hint", children: props.hint }) : null,
      ],
    });
  }

  function Notice(props) {
    var h = props.h;
    if (!props.text) return null;
    return h("div", { className: p + "-notice " + (props.kind || "info"), children: props.text });
  }

  function Empty(props) {
    var h = props.h;
    return h("div", { className: p + "-empty", children: props.text || "暂无数据" });
  }

  function Pill(props) {
    var h = props.h;
    return h("span", { className: p + "-pill " + (props.kind || ""), children: props.children });
  }

  function Json(props) {
    var h = props.h;
    var text;
    try {
      text = JSON.stringify(props.value, null, 2);
    } catch (e) {
      text = String(props.value);
    }
    return h("pre", { className: p + "-json", children: text });
  }

  function useLoad(React, api, action, args, deps) {
    var s = React.useState({ loading: true, data: null, error: "" });
    var tick = React.useState(0);
    var refresh = function () {
      tick[1](tick[0] + 1);
    };
    React.useEffect(
      function () {
        var alive = true;
        s[1]({ loading: true, data: null, error: "" });
        call(api, action, args)
          .then(function (data) {
            if (alive) s[1]({ loading: false, data: data, error: "" });
          })
          .catch(function (e) {
            if (alive) s[1]({ loading: false, data: null, error: errText(e) });
          });
        return function () {
          alive = false;
        };
      },
      (deps || []).concat([tick[0]]),
    );
    return { loading: s[0].loading, data: s[0].data, error: s[0].error, refresh: refresh };
  }

  return {
    unwrap: unwrap,
    call: call,
    errText: errText,
    fmtTime: fmtTime,
    Switch: require("./switch.cjs").Switch,
    switchStyles: require("./switch.cjs").styles,
    IconToggle: require("./icon-toggle.cjs").IconToggle,
    iconToggleStyles: require("./icon-toggle.cjs").styles,
    NumberField: require("./number-field.cjs").NumberField,
    numberFieldStyles: require("./number-field.cjs").styles,
    validateNumber: require("./number-field.cjs").validateNumber,
    Btn: Btn,
    Field: Field,
    Notice: Notice,
    Empty: Empty,
    Pill: Pill,
    Json: Json,
    useLoad: useLoad,
  };
};
