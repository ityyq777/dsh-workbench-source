"use strict";
/**
 * 角色页窄档 / 紧凑档共用部件：顶栏、角色行、详情正文、筛选底面板、删除确认、六态。
 *
 * 只放「两档长得一样、或者差一个参数」的东西：两档的列表行、详情组合、贴底条动作
 * 仍各自写在 roles-narrow.cjs / roles-compact.cjs 里，形态差异不靠开关糊在一起。
 *
 * 面板里的内容一律用「最新状态 ref」取数：panel-host 的 render 是入栈时捕获的闭包，
 * 直接读 q 会拿到打开面板那一刻的快照，输入框里的字会停在第一次按键之前。
 */
var React = require("react");
var h = React.createElement;
var DS = require("../../../../addons/lib/drawer-sheet.cjs");
var DSS = require("../../../../addons/lib/dropdown-select.cjs");
var SP = require("../../../../addons/lib/state-panel.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var bodyCopy = require("../../../../addons/lib/body-copy.cjs");
var BodyMode = require("../../../../addons/lib/body-toggle.cjs")(React);
var Body = require("../../../../addons/lib/markdown.cjs").createBody(React);
var Editor = require("../../conversation/catalog-editor.cjs");
var Icon = require("../../conversation/icons.cjs").Icon;
var backIcon = require("lucide-react/icons/arrow-left").default;
var filterIcon = require("lucide-react/icons/filter").default;

var SOURCES = [
  ["", "全部来源", "All sources"],
  ["plugin", "插件角色", "Plugin roles"],
  ["user", "自定义角色", "Custom roles"],
];

/** 页面文案助手：中文写在调用点，英文只在 lang === "en" 时取第二段。 */
function tr(lang) {
  var en = lang === "en";
  return function (zh, enText) { return en ? enText : zh; };
}

function isCustom(role) {
  return !!role && role.source === "user";
}

function sourcePill(role, text) {
  return h("span", {
    className: "wbrr-pill",
    "data-source": isCustom(role) ? "user" : "plugin",
  }, isCustom(role) ? text("自定义", "Custom") : text("插件", "Plugin"));
}

function glyph(role) {
  return h("span", {
    className: "wbrr-glyph",
    "data-source": isCustom(role) ? "user" : "plugin",
    "aria-hidden": "true",
  }, h(Icon, { name: isCustom(role) ? "user" : "bot", size: 15 }));
}

/** 顶栏：返回 + 标题/副标题 + 右侧图标动作。两档共用，副标题由壳自己算。 */
function TopBar(props) {
  var text = props.tr;
  var actions = (props.actions || []).slice();
  if (props.onFilter) {
    actions.push(h("button", {
      key: "filter",
      type: "button",
      className: "wbrr-top-btn",
      "aria-label": text("筛选", "Filter"),
      title: text("筛选", "Filter"),
      "aria-haspopup": "dialog",
      onClick: props.onFilter,
    }, [
      h(filterIcon, { key: "i", size: 18, "aria-hidden": "true", focusable: "false" }),
      props.filterCount ? h("span", { key: "dot", className: "wbrr-dot", "aria-hidden": "true" }) : null,
    ]));
  }
  return h("header", { className: "wbrr-top" }, [
    props.onBack ? h("button", {
      key: "back",
      type: "button",
      className: "wbrr-top-btn",
      "aria-label": text("返回", "Back"),
      title: text("返回", "Back"),
      onClick: props.onBack,
    }, h(backIcon, { size: 18, "aria-hidden": "true", focusable: "false" })) : null,
    h("div", { key: "text", className: "wbrr-top-text" }, [
      h("div", { key: "title", className: "wbrr-top-title" }, props.title),
      props.sub ? h("div", { key: "sub", className: "wbrr-top-sub" }, props.sub) : null,
    ]),
    h("div", { key: "actions", className: "wbrr-top-actions" }, actions),
  ]);
}

/** 副标题：无筛选时「n 个角色」，有筛选时「n / 总」。 */
function countText(q, text) {
  var total = q.total || 0;
  if (q.filterCount) return String((q.filtered || []).length) + " / " + String(total);
  return String(total) + text(" 个角色", " roles");
}

/** 窄档角色行：图标 + 名称 + 元信息一行（来源 · 域 · id · 版本）。 */
function RoleRow(props) {
  var role = props.role;
  var text = props.tr;
  return h("button", {
    key: role.id,
    type: "button",
    role: "listitem",
    className: "wbrr-row",
    "aria-current": props.active ? "true" : undefined,
    onClick: props.onOpen,
  }, [
    glyph(role),
    h("span", { key: "body", className: "wbrr-row-main" }, [
      h("span", { key: "name", className: "wbrr-row-name" }, role.name || role.id),
      h("span", { key: "meta", className: "wbrr-row-meta" }, [
        sourcePill(role, text),
        role.domain ? h("span", { key: "dot", className: "wbrr-sep" }, "·") : null,
        role.domain ? h("span", { key: "dom", className: "wbrr-id", title: role.domain }, role.domain) : null,
        h("span", { key: "dot2", className: "wbrr-sep" }, "·"),
        h("code", { key: "id", className: "wbrr-id", title: role.id }, role.id),
        role.version ? h("span", { key: "ver", className: "wbrr-ver", title: "v" + role.version }, "v" + role.version) : null,
      ]),
    ]),
  ]);
}

/** 紧凑档角色行：名称与域、版本、来源同排一行。 */
function RoleRowInline(props) {
  var role = props.role;
  var text = props.tr;
  return h("button", {
    key: role.id,
    type: "button",
    role: "listitem",
    className: "wbrr-row wbrr-row-inline",
    "aria-current": props.active ? "true" : undefined,
    onClick: props.onOpen,
  }, [
    glyph(role),
    h("span", { key: "name", className: "wbrr-row-name" }, role.name || role.id),
    h("span", { key: "meta", className: "wbrr-row-meta" }, [
      role.domain ? h("span", { key: "dom", className: "wbrr-id", title: role.domain }, role.domain) : null,
      role.version ? h("span", { key: "ver", className: "wbrr-ver", title: "v" + role.version }, "v" + role.version) : null,
      sourcePill(role, text),
    ]),
  ]);
}

/** 详情正文：名称 / 徽标 / id / 版本 / 域 + 简介 + 角色指令（markdown ↔ 纯文本）。 */
function DetailBody(props) {
  var role = props.role;
  var text = props.tr;
  var modeState = React.useState("markdown");
  var mode = modeState[0], setMode = modeState[1];
  return h("div", { className: "wbrr-detail" }, [
    h("header", { key: "head", className: "wbrr-dhead" }, [
      h("div", { key: "name", className: "wbrr-dname" }, role.name || role.id),
      h("div", { key: "meta", className: "wbrr-dmeta" }, [
        sourcePill(role, text),
        h("code", { key: "id", className: "wbrr-id", title: role.id }, role.id),
        role.version ? h("span", { key: "ver", className: "wbrr-pill" }, "v" + role.version) : null,
        role.domain ? h("span", { key: "dom", className: "wbrr-pill" }, role.domain) : null,
      ]),
    ]),
    role.description ? h("p", { key: "desc", className: "wbrr-desc" }, role.description) : null,
    h("section", { key: "sec", className: "wbrr-section" }, [
      h("div", { key: "head", className: "wbrr-section-head" }, [
        h("span", { key: "label", className: "wbrr-section-label" }, text("角色指令", "Role instructions")),
        h(BodyMode, {
          key: "mode", mode: mode, onChange: setMode,
          label: text("角色指令", "Role instructions"),
          t: bodyCopy[props.lang === "en" ? "en" : "zh"], Icon: Icon,
        }),
      ]),
      role.instructions
        ? (mode === "text"
          ? h("div", { key: "plain", className: "wb-body-text wbrr-section-body" }, role.instructions)
          : h("div", { key: "rich", className: "wbrr-section-body" }, h(Body, { text: role.instructions, mode: mode })))
        : h("div", { key: "empty", className: "wbrr-empty-hint" },
          text("这个角色还没有写指令，编辑后就能读到它怎么做事。", "This role has no instructions yet.")),
    ]),
  ]);
}

/**
 * 六态里的可替换主体：骨架 / 错误 + 重试 / 无角色（给新建）/ 无匹配（给清空筛选）。
 * 有内容时返回 null，由壳自己渲染列表。
 */
function ListState(props) {
  var q = props.q;
  var text = props.tr;
  var common = { h: props.h, React: props.React, prefix: "wbrr" };
  if (q.error && !q.rows) {
    return h(SP.StatePanel, Object.assign({}, common, {
      kind: "error",
      title: text("读取失败", "Load failed"),
      description: String(q.error),
      onRetry: q.refresh,
    }));
  }
  if (q.loading) {
    return h(SP.StatePanel, Object.assign({}, common, { kind: "skeleton" }));
  }
  if (!q.total) {
    return h(SP.StatePanel, Object.assign({}, common, {
      kind: "empty",
      title: text("还没有角色", "No roles yet"),
      description: text("新建一个角色，写下它该怎么做事。", "Create a role and describe how it works."),
      onAction: props.onCreate,
      actionLabel: text("新建角色", "New role"),
    }));
  }
  if (!(q.filtered || []).length) {
    return h(SP.StatePanel, Object.assign({}, common, {
      kind: "empty",
      title: text("没有匹配的角色", "No matching roles"),
      description: text("换个关键字，或者清空筛选。", "Try another keyword or clear the filters."),
      onAction: props.onClear,
      actionLabel: text("清空筛选", "Clear filters"),
    }));
  }
  return null;
}

/** 筛选底面板：搜索 + 来源 + 域，改一项即时生效；底条 [清空][完成]。 */
function openFilter(props) {
  var store = props.store;
  var text = props.tr;
  function live() {
    return (props.live && props.live.current) || props.q;
  }
  store.push({
    id: "roles-filter",
    kind: "bottom",
    title: text("筛选角色", "Filter roles"),
    height: "large",
    render: function (panel) {
      var q = live();
      var fields = [
        h("label", { key: "q", className: "wbrr-field" }, [
          h("span", { key: "label", className: "wbrr-label" }, text("搜索名称、简介或指令", "Search name, description or instructions")),
          h("input", {
            key: "input",
            type: "search",
            name: "search",
            className: "wbrr-input",
            value: q.filter.q,
            placeholder: text("输入关键字", "Type a keyword"),
            "aria-label": text("搜索角色", "Search roles"),
            "data-autofocus": "1",
            onChange: function (event) {
              q.setFilter(Object.assign({}, q.filter, { q: event.target.value }));
            },
          }),
        ]),
        h("div", { key: "source", className: "wbrr-field" }, [
          h("span", { key: "label", className: "wbrr-label" }, text("来源", "Source")),
          h("div", { key: "seg", className: "wbrr-seg" }, SOURCES.map(function (item) {
            return h("button", {
              key: item[0] || "all",
              type: "button",
              className: "wbrr-seg-btn",
              "aria-pressed": q.filter.source === item[0] ? "true" : "false",
              onClick: function () {
                q.setFilter(Object.assign({}, q.filter, { source: item[0] }));
              },
            }, text(item[1], item[2]));
          })),
        ]),
      ];
      if ((q.domains || []).length) {
        // 下拉一律用共享 dropdown-select：原生 select 的弹层由系统绘制，深色下会闪白板，
        // 窄档还会跑出窗口（见 docs/AGENTS规范/UI/03-共享组件复用.md）。
        fields.push(h("div", { key: "domain", className: "wbrr-field" }, [
          h("span", { key: "label", className: "wbrr-label" }, text("域", "Domain")),
          h(DSS.Select, {
            key: "select",
            className: "wbrr-input",
            ariaLabel: text("按域筛选", "Filter by domain"),
            value: q.filter.domain,
            options: [{ value: "", label: text("全部域", "All domains") }].concat(
              q.domains.map(function (domain) { return { value: domain, label: domain }; }),
            ),
            onChange: function (event) {
              q.setFilter(Object.assign({}, q.filter, { domain: event.target.value }));
            },
          }),
        ]));
      }
      fields.push(h("p", { key: "hint", className: "wbrr-empty-hint" },
        text("改一项即时生效，关掉面板后筛选仍然保留。", "Every change applies instantly and stays after closing.")));
      return DS.Sheet(props.h, { className: "wbrr-sheet" }, fields);
    },
    footer: function (panel) {
      return h("div", { className: "wbrr-sheet-foot" }, [
        h("button", {
          key: "clear", type: "button", className: "wbrr-btn",
          onClick: function () { live().setFilter(live().clearFilter()); },
        }, text("清空", "Clear")),
        h("button", {
          key: "done", type: "button", className: "wbrr-btn", "data-primary": "1",
          onClick: function () { panel.close(); },
        }, text("完成", "Done")),
      ]);
    },
  });
}

/** 删除确认：危险动作走 dialog 面板二次确认，绝不直接执行。 */
function openDelete(props) {
  var role = props.role;
  var text = props.tr;
  var name = role.name || role.id;
  props.q.setPendingDelete(role.id);
  props.store.push({
    id: "roles-delete",
    kind: "dialog",
    title: text("删除角色", "Delete role"),
    render: function (panel) {
      return h("div", { className: "wbrr-dialog" }, [
        h("p", { key: "text", className: "wbrr-dialog-text" },
          text("删除后无法恢复，角色「" + name + "」的指令会一起删掉。",
            "This cannot be undone: the instructions of “" + name + "” are deleted too.")),
        h("div", { key: "acts", className: "wbrr-dialog-acts" }, [
          h("button", {
            key: "cancel", type: "button", className: "wbrr-btn",
            onClick: function () { props.q.setPendingDelete(""); panel.close(); },
          }, text("取消", "Cancel")),
          h("button", {
            key: "confirm", type: "button", className: "wbrr-btn", "data-tone": "danger",
            onClick: function () {
              panel.close();
              props.q.setPendingDelete("");
              if (typeof props.onDeleted === "function") props.onDeleted();
              props.q.mutate({ op: "delete", id: role.id });
            },
          }, text("确认删除", "Delete")),
        ]),
      ]);
    },
  });
}

/** 草稿三种起点：新建 / 编辑 / 复制为新角色。 */
function startCreate(q) {
  q.setPendingDelete("");
  q.setDraft(q.blankDraft());
}

function startEdit(q, role) {
  q.setPendingDelete("");
  q.setDraft(q.draftOf(role));
}

function startCopy(q, role, text) {
  var base = q.draftOf(role);
  q.setPendingDelete("");
  q.setDraft(Object.assign({}, base, {
    mode: "create",
    id: "",
    name: String(role.name || role.id) + text(" 副本", " copy"),
  }));
}

/** 编辑屏保存：先做一次全量复核，缺哪一步就就地提示，不让提交静默失败。 */
function commit(q, text, onBlocked) {
  var draft = q.draft;
  if (!draft) return;
  var blocked = Editor.firstFailing(draft);
  if (blocked >= 0) {
    if (typeof onBlocked === "function") {
      onBlocked(blocked === 0 ? text("请先填写角色名称。", "Name is required.") : text("请先填写角色指令。", "Instructions are required."));
    }
    return;
  }
  q.submit();
}

module.exports = {
  tr: tr,
  isCustom: isCustom,
  sourcePill: sourcePill,
  glyph: glyph,
  TopBar: TopBar,
  countText: countText,
  RoleRow: RoleRow,
  RoleRowInline: RoleRowInline,
  DetailBody: DetailBody,
  ListState: ListState,
  openFilter: openFilter,
  openDelete: openDelete,
  startCreate: startCreate,
  startEdit: startEdit,
  startCopy: startCopy,
  commit: commit,
  spacerStyle: SB.spacerStyle,
  firstFailing: Editor.firstFailing,
};
