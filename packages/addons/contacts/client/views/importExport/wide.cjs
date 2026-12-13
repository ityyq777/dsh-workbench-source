"use strict";
/** 导入导出宽档：导入、导出并排两栏；只换布局，动作与文案与窄档一致。 */
var React = require("react");
var h = React.createElement;
var C = require("../../ui/common.cjs");
var state = require("./state.cjs");
var configClient = require("../../../../lib/config-client.cjs");

// 上限归工作台配置页：首帧用声明默认值兜底，读到方案后按真值显示。
var CFG_FALLBACK = { "contacts.importLimit": 500, "contacts.exportLimit": 200 };

module.exports = function ImportWide(props) {
  var store = state.storeFor(props.api);
  var st = store.state;
  store.useStore(React);
  var cfg = configClient.useConfig(props.api, "contacts", CFG_FALLBACK, React);
  var importMax = Number(cfg.values["contacts.importLimit"]) || 500;
  var exportMax = Number(cfg.values["contacts.exportLimit"]) || 200;
  return h("div", { className: "wbct-shell wbct-wide-shell", "data-variant": "wide" },
    h("div", { className: "wbct-bar" }, h("div", { className: "wbct-bartitle" }, "导入导出")),
    h("div", { className: "wbct-body wbct-wide-two" },
      h("section", { className: "wbct-section" },
        h("h3", null, "导入 vCard"),
        h("p", { className: "wbct-muted" }, "粘贴 vCard 3.0 文本；每张卡片需有 FN 与至少一个 EMAIL/TEL/URL。最多 " + importMax + " 条。"),
        h("textarea", { className: "wbct-input wbct-code", rows: 8, value: st.text, "aria-label": "vCard 文本", placeholder: "BEGIN:VCARD...", onChange: function (e) { store.setText(e.target.value); } }),
        h(C.Btn, { h: h, kind: "primary", onClick: function () { store.importText(); }, disabled: st.busy }, st.busy ? "导入中…" : "导入"),
        st.msg ? h("p", { className: "wbct-muted" }, st.msg) : null,
        st.error ? h(C.Notice, { h: h, kind: "error", text: st.error }) : null),
      h("section", { className: "wbct-section" },
        h("h3", null, "导出 vCard"),
        h(C.Btn, { h: h, onClick: function () { store.exportAll(); } }, "导出全部（最多 " + exportMax + " 条）"),
        h("textarea", { className: "wbct-input wbct-code", rows: 10, value: st.out, readOnly: true, "aria-label": "导出的 vCard" }))));
};
