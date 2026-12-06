// 站点客户端共享底座：React 句柄、共用文案/请求助手、对话框外壳。
// 拆出来是为了让 client.src.cjs、views/modals.cjs、views/sites-body.cjs 共用同一份实现，
// 不各自再包一层 overlay / staged-dialog。
var React = require("react");
var h = React.createElement;
var icons = require("../ui/icons.cjs");
var createOverlay = require("../../../lib/overlay.cjs");
var staged = require("../../../lib/staged-dialog.cjs");
var COPY = require("../ui/copy.cjs");

var Icon = icons.Icon;
var tabIcon = icons.tabIcon;

function text(lang, key, vars) {
  var dict = COPY[lang] || COPY.zh;
  var value = dict[key] !== undefined ? dict[key] : COPY.zh[key] || key;
  if (vars) {
    Object.keys(vars).forEach(function (k) {
      value = value.split("{" + k + "}").join(String(vars[k]));
    });
  }
  return value;
}

// 站点依赖标签子插件：以宿主已安装/启用列表为准；旧宿主没有列表时返回 true，交给后端 capabilities 判断。
function hostHasAddon(id) {
  var host = typeof window !== "undefined" ? window.__WB_HOST__ : null;
  var list = host && host.addons;
  if (!Array.isArray(list)) return true;
  return list.some(function (a) { return a && a.id === id && a.enabled !== false; });
}

// 宿主桥延迟读取：模块加载时 window.__WB_HOST__ 可能还没挂上（预览页、测试桩同理）。
function hostNow() {
  return typeof window !== "undefined" ? window.__WB_HOST__ || null : null;
}

// 插槽落点：宿主没提供 Slot 时渲染空，而不是让整页在 rows.map 里抛 ReferenceError。
function Slot(props) {
  var host = hostNow();
  if (!host || typeof host.Slot !== "function") return null;
  return h(host.Slot, props);
}

function errText(e) {
  if (!e) return "未知错误";
  return String(e.message || e);
}

function callApi(api, name, args) {
  return api.call(name, args || {}).then(function (r) {
    if (!r || r.ok !== true) throw new Error((r && r.error) || "请求失败");
    return r.result;
  });
}

function pathLabel(path) {
  return (path || []).map(function (p) { return p.name; }).join(" / ");
}

function flattenTree(nodes, depth, out) {
  out = out || [];
  (nodes || []).forEach(function (node) {
    out.push({ node: node, depth: depth || 0 });
    if (node.children && node.children.length) flattenTree(node.children, (depth || 0) + 1, out);
  });
  return out;
}

// 对话框外壳（遮罩点击关闭、Esc、Tab 焦点循环、关闭后焦点归位）来自 lib/overlay.cjs。
var Modal = createOverlay({
  tag: "div",
  maskClass: "wbs-mask",
  dialogClass: "wbs-modal",
  dialogClassOf: function (props) {
    return props.small ? " small" : "";
  },
});

// 站点表单外壳：宽表单 + 步骤条都走共享实现（lib/staged-dialog.cjs、lib/stepper.cjs），
// 这里只声明三步的字段与校验，不再自己画步骤点。
var SiteFormDialog = staged.createStagedDialog({
  React: React,
  tag: "div",
  displayName: "SiteFormDialog",
  maskClass: "wbs-mask",
  dialogClass: "wbs-modal",
  header: function (p) {
    return h("div", { className: "wbs-modal-title" },
      h(Icon, { name: p.mode === "edit" ? "edit" : "plus", size: 15 }),
      p.title,
      h("button", { type: "button", className: "wbs-mini wbs-modal-x", title: p.cancelLabel, disabled: !!p.submitting, onClick: p.onClose }, h(Icon, { name: "x", size: 15 })),
    );
  },
  closeOnEscape: function (p) { return !p.submitting; },
  closeOnMask: function (p) { return !p.submitting; },
});

module.exports = {
  React: React,
  h: h,
  Icon: Icon,
  tabIcon: tabIcon,
  icons: icons,
  COPY: COPY,
  text: text,
  hostNow: hostNow,
  Slot: Slot,
  hostHasAddon: hostHasAddon,
  errText: errText,
  callApi: callApi,
  pathLabel: pathLabel,
  flattenTree: flattenTree,
  Modal: Modal,
  SiteFormDialog: SiteFormDialog,
};
