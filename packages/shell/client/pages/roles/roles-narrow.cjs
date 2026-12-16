"use strict";
/**
 * 角色页窄档（≤519px）：顶栏 + 一屏一件事 + 壳内三屏栈（列表 / 详情 / 编辑）+ 贴底条。
 *
 * 形态差异只靠「是哪一档的壳」：这里不读任何视口宽度（window 的内联宽度属性、
 * display 上的宽度字段），更不写视口媒体查询。顶栏自己画，因此不调用 props.head（宿主的页头会多出一层标题）。
 *
 * 三屏栈为什么落在本地 state 而不是 panel-host：列表、详情、编辑是同一个工作台的三层，
 * 用户按返回时要逐层退、且退回列表要恢复滚动位置与筛选条件——这是「返回栈」语义，
 * 不是「弹一层处理完就走」。panel-host 只承载两类必须打断的任务：筛选（bottom）与删除确认（dialog）。
 */
var React = require("react");
var injectStyles = require("../../../../addons/lib/inject-styles.cjs");
var PM = require("../../../../addons/lib/panel-host.cjs");
var SB = require("../../../../addons/lib/sticky-bar.cjs");
var Editor = require("../../conversation/catalog-editor.cjs");
var Icon = require("../../conversation/icons.cjs").Icon;
var Ctrl = require("./roles-controller.cjs");
var Parts = require("./roles-parts.cjs");
var Styles = require("./roles-styles.cjs");

var STYLE_ID = "wb-host-roles-narrow-style";
injectStyles({ id: STYLE_ID, css: Styles.STYLES });

function actIcon(name, size) {
  return function () { return React.createElement(Icon, { name: name, size: size || 16 }); };
}

function note(h, tone, message, key) {
  return h("p", { key: key || "note", className: "wbrr-note", "data-tone": tone, role: "status" }, message);
}

function rolesNarrow(props) {
  var h = props.h || React.createElement;
  var R = props.React || React;
  var text = Parts.tr(props.lang);
  var q = Ctrl.useRoleCatalog(props.api);

  var screenState = R.useState("list");
  var screen = screenState[0], setScreen = screenState[1];
  // 编辑屏返回到哪一层：从详情进来回详情，从列表新建则回列表。
  var backState = R.useState("list");
  var editBack = backState[0], setEditBack = backState[1];
  var noticeState = R.useState("");
  var notice = noticeState[0], setNotice = noticeState[1];

  var mainRef = R.useRef(null);
  var scrollMemo = R.useRef(0);
  var storeRef = R.useRef(null);
  if (!storeRef.current) storeRef.current = PM.createStore();
  var store = props.panels || storeRef.current;
  // 面板的 render 是入栈时捕获的闭包，读 q 会停在打开面板那一刻；用 ref 取最新一份。
  var live = R.useRef(null);
  live.current = q;

  function remember() {
    var node = mainRef.current;
    scrollMemo.current = node && typeof node.scrollTop === "number" ? node.scrollTop : 0;
  }

  function goList() {
    remember();
    setScreen("list");
  }

  function openDetail(role) {
    q.setSelected(role.id);
    setNotice("");
    remember();
    setScreen("detail");
  }

  function openEdit(from) {
    setNotice("");
    setEditBack(from);
    remember();
    setScreen("edit");
  }

  function startCreate() {
    Parts.startCreate(q);
    openEdit("list");
  }

  function startEdit() {
    if (!q.current) return;
    Parts.startEdit(q, q.current);
    openEdit("detail");
  }

  function startCopy() {
    if (!q.current) return;
    Parts.startCopy(q, q.current, text);
    openEdit("detail");
  }

  function askDelete() {
    if (!q.current) return;
    Parts.openDelete({
      h: h, q: q, store: store, role: q.current, tr: text,
      onDeleted: goList,
    });
  }

  function save() {
    setNotice("");
    Parts.commit(q, text, function (message) { setNotice(message); });
  }

  function cancelEdit() {
    setNotice("");
    q.setDraft(null);
    remember();
    setScreen(editBack);
  }

  function openFilter() {
    Parts.openFilter({ h: h, store: store, q: q, live: live, tr: text });
  }

  function clearFilters() {
    q.setFilter(q.clearFilter());
  }

  // 屏间切换：回列表恢复上次的滚动位置，进详情与编辑从顶部开始读。
  R.useEffect(function () {
    var node = mainRef.current;
    if (!node) return;
    node.scrollTop = screen === "list" ? scrollMemo.current : 0;
  }, [screen]);

  // 选中的角色被删掉、或草稿已经提交完成：不在空屏上停留，退回上一屏。
  R.useEffect(function () {
    if (screen !== "list" && !q.current) setScreen("list");
    if (screen === "edit" && !q.draft) setScreen(editBack);
  }, [screen, q.current, q.draft, editBack]);

  var body;
  var bar;
  var title;
  var sub = "";

  if (screen === "detail" && q.current) {
    var role = q.current;
    var custom = Parts.isCustom(role);
    title = text("角色详情", "Role");
    sub = custom ? text("自定义角色", "Custom role") : text("插件角色", "Plugin role");
    body = h("div", { className: "wbrr-screen" }, [
      h(Parts.DetailBody, { key: "detail", role: role, tr: text, lang: props.lang }),
      q.error ? note(h, "danger", String(q.error)) : null,
      q.busy ? note(h, "ok", text("正在提交…", "Working…")) : null,
    ]);
    var detailActions = [];
    if (custom) {
      detailActions.push({
        key: "edit", label: text("编辑", "Edit"), primary: true,
        icon: actIcon("pencil"), onClick: startEdit,
      });
      detailActions.push({
        key: "copy", label: text("复制为新角色", "Duplicate"),
        icon: actIcon("copy"), onClick: startCopy,
      });
      detailActions.push({
        key: "delete", label: text("删除", "Delete"), tone: "danger",
        icon: actIcon("trash-2"), onClick: askDelete,
      });
    } else {
      detailActions.push({
        key: "copy", label: text("复制为新角色", "Duplicate"), primary: true,
        icon: actIcon("copy"), onClick: startCopy,
      });
    }
    bar = h(SB.StickyBar, {
      key: "bar", h: h, React: R, actions: detailActions,
      // 自定义角色的次级动作收进 ⋯：主平面只留一个主操作。
      maxVisible: 1,
    });
  } else if (screen === "edit" && q.draft) {
    title = q.draft.mode === "create" ? text("新建角色", "New role") : text("编辑角色", "Edit role");
    body = h("div", { className: "wbrr-screen wbrr-edit" }, [
      q.error ? note(h, "danger", String(q.error), "error") : null,
      notice ? note(h, "danger", notice, "hint") : null,
      q.busy ? note(h, "ok", text("正在保存…", "Saving…"), "busy") : null,
      h(Editor, {
        key: "editor",
        h: h,
        lang: props.lang,
        draft: q.draft,
        setDraft: q.setDraft,
        busy: q.busy,
        onSave: save,
        onCancel: cancelEdit,
      }),
    ]);
    bar = h(SB.StickyBar, {
      key: "bar", h: h, React: R, maxVisible: 2,
      actions: [
        {
          key: "save", label: q.busy ? text("保存中…", "Saving…") : text("保存", "Save"),
          primary: true, disabled: !!q.busy, icon: actIcon("check"), onClick: save,
        },
        { key: "cancel", label: text("取消", "Cancel"), icon: actIcon("x"), onClick: cancelEdit },
      ],
    });
  } else {
    title = text("角色", "Roles");
    sub = Parts.countText(q, text);
    var state = Parts.ListState({
      h: h, React: R, q: q, tr: text, onCreate: startCreate, onClear: clearFilters,
    });
    if (state) {
      body = state;
    } else {
      body = h("div", { className: "wbrr-list", role: "list" }, [
        q.error ? note(h, "danger", String(q.error), "error") : null,
      ].concat(q.filtered.map(function (role) {
        return h(Parts.RoleRow, {
          key: role.id,
          role: role,
          tr: text,
          active: q.selected === role.id,
          onOpen: function () { openDetail(role); },
        });
      })));
    }
    bar = h(SB.StickyBar, {
      key: "bar", h: h, React: R, maxVisible: 1,
      actions: [{
        key: "create", label: text("新建角色", "New role"), primary: true,
        icon: actIcon("plus"), onClick: startCreate,
      }],
    });
  }

  var back = screen === "list" ? props.onBack : (screen === "edit" ? cancelEdit : goList);

  return h("div", {
    className: "wb-root wbrr-page wbrr-narrow",
    "data-wb-variant": props.variant || "roles.narrow",
    "data-screen": screen,
    "aria-busy": q.busy ? "true" : undefined,
  }, [
    Parts.TopBar({
      key: "top", h: h, tr: text, title: title, sub: sub, onBack: back,
      // 筛选只属于列表：详情与编辑屏上盯着条件没有意义，也就不给入口。
      onFilter: screen === "list" ? openFilter : null,
      filterCount: q.filterCount,
    }),
    h("div", {
      key: "main", className: "wbrr-main", ref: mainRef,
      style: Parts.spacerStyle("14px"),
    }, body),
    bar,
    h(PM.PanelHost, { key: "panels", h: h, React: R, store: store }),
  ]);
}

module.exports = { rolesNarrow: rolesNarrow };
