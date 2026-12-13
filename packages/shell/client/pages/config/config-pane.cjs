"use strict";
/**
 * 配置页的单面板：面包屑 + 当前分组的条目，没有左侧树。
 *
 * 配置声明里分组可以再套分组（`DomainConfigGroupDecl.parent`），分组与配置项在
 * `nodes` 数组里的先后就是页面顺序：分组渲染成一张卡片，点进去是本层面板；
 * 配置项渲染成一行。层级只由面包屑与本层的分组卡片表达，所以宽窄三档是同一份实现。
 *
 * 两个调用点：host-config-domains.cjs（业务域配置）与 host-pages.cjs（宿主自身偏好），
 * 窄档整屏面板复用 domainPane，因此三档共用同一份实现。
 *
 * `header` 由调用方给（方案栏、本机生效提示一类），`nodeViews` 让个别节点换成自定义内容
 * （宿主「云端」节点塞 CloudSettings 卡），其余条目一律交给共享表单出行与卡片。
 */
var React = require("react");
var h = React.createElement;
var ConfigForm = require("./config-form.cjs");
var Tree = require("./config-tree.cjs");

var DEFAULT_COPY = {
  groups: "配置",
  crumbLabel: "配置层级",
  metaFormat: "{n} 项",
  empty: "该分组没有配置项。",
};

/**
 * 全部配置项的渲染 props：调用方只给「值 / 覆盖项 / 保存回调」这类数据，
 * 行结构、控件选择、锁定原因仍由 config-form.cjs 负责。
 */
function rowPropsOf(props) {
  return {
    React: React,
    // 全量项：先按 condition 过滤再建树；ConfigRows 内部也读同一份 items。
    items: Array.isArray(props.items) ? props.items : [],
    values: props.values || {},
    overrides: props.overrides || {},
    busy: Boolean(props.busy),
    disabled: props.disabled === true,
    disabledIds: props.disabledIds,
    lang: props.lang,
    t: props.t,
    context: props.context || null,
    modules: props.modules,
    tables: props.tables,
    actionOptions: props.actionOptions,
    resetLabel: props.resetLabel,
    onSave: props.onSave,
    onReset: props.onReset,
  };
}

/** 有状态的外壳：这一屏停在哪一级，只在这里记。 */
function ConfigGroupedPane(props) {
  // 调用方按手头的文案键拼 copy，缺的键可能是 undefined；不能让 undefined 盖掉默认文案。
  var copy = Object.assign({}, DEFAULT_COPY);
  Object.keys(props.copy || {}).forEach(function (key) {
    var value = props.copy[key];
    if (value !== undefined && value !== null && value !== "") copy[key] = value;
  });
  var rowProps = rowPropsOf(props);
  // 先按 condition 摘掉当前不可见的项：「N 项」与面板内容必须是同一口径，
  // 否则会出现「3 项」点进去是空页。ConfigRow 内部不再过滤，这里就是唯一一次。
  var visible = ConfigForm.visibleItems(rowProps);
  var tree = Tree.buildTree(props.groups, visible, {
    lang: props.lang,
    looseTitle: props.looseTitle,
    keepEmpty: props.keepEmpty,
    keepKeys: props.keepKeys,
  });
  var selS = React.useState(props.initialKey || "");
  var sel = selS[0];
  var setSel = selS[1];

  var node = Tree.findNode(tree, sel);
  var active = node ? sel : "";
  var crumbs = node ? Tree.pathOf(tree, active) : [];
  var custom = node && props.nodeViews && props.nodeViews[node.key]
    ? props.nodeViews[node.key]()
    : null;
  function renderRow(item) {
    return ConfigForm.ConfigRow(Object.assign({}, rowProps, { item: item }));
  }
  var body = tree.roots.length
    ? h(Tree.ConfigNodePane, {
      roots: tree.roots,
      node: node,
      crumbs: crumbs,
      custom: custom,
      renderRow: renderRow,
      copy: copy,
      onSelect: setSel,
    })
    : h("div", { className: "wb-msg" }, props.emptyText || copy.empty);
  return h("div", { className: "wbh-domain-pane-body wbh-cfg-pane" },
    props.header || null,
    body);
}

module.exports = {
  ConfigGroupedPane: ConfigGroupedPane,
  DEFAULT_COPY: DEFAULT_COPY,
};
