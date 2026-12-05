"use strict";
/**
 * 集合页：集合可复用（挂多个分组、装多条凭据）；
 * 集合不再区分类型，条目只按 id 区分；账号本身是一条 kind=account 的凭据；
 * 弹窗只做两件事：定义集合（名称/描述/颜色）与关联已有凭据；新建凭据回凭据页做。
 * 锁定态整页让位：集合名、描述与凭据名同样是业务信息，未解锁时不渲染列表/详情，
 * 也不向服务端发列表请求；解锁后自动重载。
 * 凭据选择用共享的 lib/search-picker.cjs（关键字搜索 + 多选），替换原来的原生下拉与一长条复选框。
 * 页面骨架与弹层外壳分别来自 ui/page.cjs、ui/dialog.cjs。
 */
var C = require("../ui/common.cjs");
var P = require("../ui/page.cjs");
var K = require("../ui/kinds.cjs");
var Lock = require("../ui/lock.cjs");
var Dialog = require("../ui/dialog.cjs").Dialog;
var ConfirmDialog = require("../ui/dialog.cjs").ConfirmDialog;
var FormDialog = require("../ui/dialog.cjs").FormDialog;
var GLYPHS = require("../ui/icons.cjs").ICONS;
var SearchPicker = require("../../../lib/search-picker.cjs");

var Layers = GLYPHS["layers"];

module.exports = function SetsView(props) {
  var h = props.h;
  var api = props.api;
  var lang = props.lang || "zh";
  var React = props.React;

  var listS = React.useState({ loading: true, items: [], error: "" });
  var secretsS = React.useState([]);
  var groupsS = React.useState([]);
  var activeS = React.useState(null); // { set, loading }
  var detailS = React.useState({ setId: "", secrets: [], groups: [], error: "" });
  var qS = React.useState("");
  var msgS = React.useState("");
  var busyS = React.useState(false);
  var draftS = React.useState(null); // { id?, name, description, color, secretIds }
  var pickS = React.useState([]); // 待加入集合的凭据 id
  var delS = React.useState(null); // { set } 删除确认
  // 未解锁守卫：锁定期间三个列表接口都不发；在途响应按序号作废，避免迟到的明文回填。
  var guard = Lock.use({ api: api, C: C, React: React });
  var inflight = React.useState({ seq: 0 })[0];

  function load() {
    // 只在解锁态调用：锁定后不再请求集合/凭据/分组列表。
    var seq = (inflight.seq += 1);
    listS[1](function (old) { return Object.assign({}, old, { loading: true }); });
    Promise.all([
      C.call(api, "vault.setList", { q: qS[0] }),
      C.call(api, "vault.secretList", {}),
      C.call(api, "vault.groupList", {}),
    ]).then(function (r) {
      if (inflight.seq !== seq) return;
      listS[1]({ loading: false, items: (r[0] && r[0].items) || [], error: "" });
      secretsS[1]((r[1] && (r[1].items || r[1].secrets)) || []);
      groupsS[1]((r[2] && r[2].items) || []);
      if (activeS[0]) return open(activeS[0]).then(null, function () {});
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      listS[1]({ loading: false, items: [], error: C.errText(e) });
    });
  }

  // 锁定态整页让位：清空集合/详情/凭据/分组与全部临时状态，作废在途响应；
  // 解锁后自动重载。
  React.useEffect(function () {
    if (!guard.ready) return;
    inflight.seq += 1;
    if (guard.locked) {
      listS[1]({ loading: false, items: [], error: "" });
      secretsS[1]([]);
      groupsS[1]([]);
      activeS[1](null);
      detailS[1]({ setId: "", secrets: [], groups: [], error: "" });
      qS[1]("");
      draftS[1](null);
      pickS[1]([]);
      delS[1](null);
      msgS[1]("");
      return;
    }
    load();
  }, [guard.ready, guard.locked]);

  function secretName(id) {
    for (var i = 0; i < secretsS[0].length; i += 1) if (secretsS[0][i].id === id) return secretsS[0][i].name;
    return id;
  }

  function open(row) {
    activeS[1](row);
    detailS[1]({ setId: row.id, secrets: [], groups: [], error: "" });
    var seq = (inflight.seq += 1);
    return C.call(api, "vault.setGet", { id: row.id }).then(function (r) {
      if (inflight.seq !== seq) return;
      detailS[1]({ setId: row.id, secrets: (r && r.secrets) || [], groups: (r && r.groupIds) || [], error: "" });
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      detailS[1]({ setId: row.id, secrets: [], groups: [], error: C.errText(e) });
    });
  }

  function startCreate() {
    draftS[1]({ name: "", description: "", color: "", secretIds: [] });
    msgS[1]("");
  }

  function startEdit(set) {
    draftS[1]({
      id: set.id,
      name: set.name,
      description: set.description || "",
      color: set.color || "",
      secretIds: [],
    });
    msgS[1]("");
  }

  function saveDraft() {
    var d = draftS[0];
    if (!d || !String(d.name || "").trim()) return msgS[1]("集合名不能为空");
    busyS[1](true); msgS[1]("");
    // 弹窗只挂已有凭据：提交 { id } 数组；空数组不传 secrets，后端内联新建能力与 schema 保持不动。
    var secrets = [];
    (d.secretIds || []).forEach(function (id) { secrets.push({ id: id }); });
    var body = {
      name: String(d.name).trim(),
      description: d.description || "",
      color: d.color || "",
    };
    if (secrets.length) body.secrets = secrets;
    var req = d.id
      ? C.call(api, "vault.setUpdate", Object.assign({ id: d.id }, body))
      : C.call(api, "vault.setCreate", body);
    req.then(function () {
      busyS[1](false); draftS[1](null); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  function removeSet(set) {
    delS[1]({ set: set });
  }

  function confirmRemoveSet() {
    var d = delS[0];
    if (!d) return;
    busyS[1](true); msgS[1]("");
    C.call(api, "vault.setDelete", { id: d.set.id }).then(function () {
      busyS[1](false); delS[1](null); activeS[1](null); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  function detach(secretId) {
    busyS[1](true); msgS[1]("");
    C.call(api, "vault.setDetachSecret", { setId: activeS[0].id, secretId: secretId }).then(function () {
      busyS[1](false); open(activeS[0]); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  function attachPicked() {
    if (!pickS[0].length) return;
    busyS[1](true); msgS[1]("");
    var jobs = pickS[0].map(function (secretId) {
      return C.call(api, "vault.setAttachSecret", { setId: activeS[0].id, secretId: secretId });
    });
    Promise.all(jobs).then(function () {
      busyS[1](false); pickS[1]([]); open(activeS[0]); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  function toggleGroup(groupId, on) {
    busyS[1](true); msgS[1]("");
    var action = on ? "vault.groupAttachSet" : "vault.groupDetachSet";
    C.call(api, action, { groupId: groupId, setId: activeS[0].id }).then(function () {
      busyS[1](false); open(activeS[0]); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  var items = listS[0].items.filter(function (set) {
    var q = qS[0].trim();
    if (!q) return true;
    return (set.name || "").indexOf(q) >= 0
      || (set.description || "").indexOf(q) >= 0;
  });
  var detail = detailS[0];
  var inSet = {};
  detail.secrets.forEach(function (s) { inSet[s.id] = true; });
  var candidates = secretsS[0].filter(function (s) { return !inSet[s.id]; });

  if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));

  if (guard.locked) return h(Lock.Panel, { h: h, C: C, lang: lang, error: guard.error });

  var active = activeS[0];
  var secretColumns = [
    { key: "name", label: "名称" },
    { key: "kind", label: "类型" },
    { key: "updated", label: "更新时间" },
    { key: "ops", label: "操作", align: "right" },
  ];

  return h("div", { className: "wbv" },
    h(P.PageHead, {
      h: h,
      title: "集合",
      sub: "集合只装凭据：一个集合可挂多个分组、装多条凭据；账号本身是一条 kind=account 的凭据，删除集合只断关联，不删凭据。",
      actions: [
        h(C.Btn, { h: h, key: "refresh", onClick: load }, "刷新"),
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: startCreate }, "新建集合"),
      ],
    }),
    h(P.Toolbar, { h: h },
      h(P.Input, {
        h: h,
        className: "wbv-search",
        placeholder: "搜索集合名或描述",
        "aria-label": "搜索集合",
        value: qS[0],
        onChange: function (e) { qS[1](e.target.value); },
      }),
      h("span", { className: "wbv-toolbar-tail" }),
      h("span", { className: "wbv-muted" }, listS[0].loading ? "读取中…" : items.length + " 个集合")),
    h(C.Notice, { h: h, kind: "error", text: listS[0].error || msgS[0] }),

    h("div", { className: "wbv-split" },
      h("div", { className: "wbv-list" },
        listS[0].loading
          ? h(C.Empty, { h: h, text: "读取集合…" })
          : items.length === 0
            ? h(P.EmptyState, {
                h: h,
                icon: Layers,
                title: qS[0] ? "没有匹配的集合" : "还没有集合",
                hint: qS[0] ? "换个关键词试试。" : "新建一个后，可以把凭据和分组都挂进来。",
              }, h(C.Btn, { h: h, kind: "primary", onClick: startCreate }, "新建集合"))
            : items.map(function (set) {
                var on = active && active.id === set.id;
                return h("button", {
                  key: set.id,
                  type: "button",
                  className: "wbv-item" + (on ? " on" : ""),
                  onClick: function () { open(set); },
                },
                  h("div", { className: "wbv-item-top" },
                    h("span", { className: "wbv-dot", style: set.color ? { background: set.color } : null }),
                    h("span", { className: "wbv-item-title" }, set.name),
                    h("span", { className: "wbv-grow" }),
                    h("span", { className: "wbv-pill" }, (set.secretCount || 0) + " 条")),
                  h("div", { className: "wbv-item-sub" },
                    (set.description || "—")
                      + " · " + (set.groupIds || []).length + " 个分组"));
              })),

      h(P.Card, { h: h },
        !active
          ? h(C.Empty, { h: h, text: "左侧选一个集合，查看凭据与分组。" })
          : h(React.Fragment, null,
              h("div", { className: "wbv-card-head" },
                h("h3", { className: "wbv-card-title" }, active.name),
                h("div", { className: "wbv-card-actions" },
                  h(C.Btn, { h: h, onClick: function () { startEdit(active); } }, "编辑"),
                  h(C.Btn, { h: h, kind: "danger", onClick: function () { removeSet(active); } }, "删除集合"))),
              h("div", { className: "wbv-muted", style: { marginBottom: "10px" } },
                active.description || "未填写描述"),
              detail.error ? h(C.Notice, { h: h, kind: "error", text: detail.error }) : null,
              h("div", { className: "wbv-label" }, "集合内凭据"),
              detail.secrets.length === 0
                ? h("div", { className: "wbv-muted" }, "还没有凭据。")
                : h(P.DataTable, {
                    h: h,
                    label: "集合内凭据",
                    columns: secretColumns,
                    rows: detail.secrets,
                    renderRow: function (s) {
                      return h("tr", { key: s.id },
                        h("td", null, h("div", { className: "wbv-cell-main" }, s.name)),
                        h("td", null, h("span", { className: "wbv-pill" }, K.kindsText(K.kindsOf(s)))),
                        h("td", null, C.fmtTime(s.updatedAt, lang)),
                        h("td", null, h("div", { className: "wbv-actions" },
                          h(C.Btn, { h: h, kind: "ghost", onClick: function () { detach(s.id); } }, "移出"))));
                    },
                  }),
              h("div", { className: "wbv-card-title", style: { marginTop: "14px" } }, "加入凭据"),
              h("div", { className: "wbv-row" },
                    h(SearchPicker, {
                      h: h,
                      React: React,
                      mode: "multi",
                      label: "凭据",
                      title: "可加入的凭据",
                      items: candidates.map(function (s) {
                        return { id: s.id, name: s.name, meta: K.kindsText(K.kindsOf(s)) };
                      }),
                      selected: pickS[0],
                      onChange: function (ids) { pickS[1](ids); },
                      disabled: busyS[0],
                      classes: { root: "wbv-picker", btn: "wbv-picker-btn", btnOn: "on", menu: "wbv-picker-menu" },
                      texts: {
                        all: "选择要加入的凭据",
                        selected: "已选",
                        clear: "清空",
                        searchPlaceholder: "搜索凭据名或类型",
                        empty: "没有可加入的凭据",
                        noMatch: "没有匹配的凭据",
                      },
                      renderSelected: function (ctx) {
                        return ctx.ids.length
                          ? h("span", { className: "wbv-chips" }, ctx.ids.map(function (id) {
                              return h("span", { className: "wbv-chip", key: id },
                                h("span", null, secretName(id)),
                                h("button", { type: "button", className: "wbv-btn ghost", onClick: function () { ctx.toggle(id); } }, "×"));
                            }))
                          : null;
                      },
                    }),
                    h("span", { className: "wbv-grow" }),
                    h(C.Btn, { h: h, kind: "primary", disabled: !pickS[0].length || busyS[0], onClick: attachPicked }, "加入 " + (pickS[0].length || ""))),

              h("div", { className: "wbv-card-title", style: { marginTop: "14px" } }, "挂靠分组"),
              h("div", { className: "wbv-chips" },
                groupsS[0].length === 0 ? h("span", { className: "wbv-muted" }, "还没有分组。") :
                  groupsS[0].map(function (g) {
                    var on = detail.groups.indexOf(g.id) >= 0;
                    return h("label", { key: g.id, className: "wbv-chip", style: { cursor: "pointer" } },
                      h("input", { type: "checkbox", checked: on, disabled: busyS[0], onChange: function (e) { toggleGroup(g.id, e.target.checked); } }),
                      h("span", null, g.name));
                  }))))),

    draftS[0] ? h(FormDialog, {
      h: h,
      React: React,
      title: draftS[0].id ? "编辑集合" : "新建集合",
      titleId: "wbv-set-form-title",
      bodyClassName: "wbv-modal-body",
      steps: [
        {
          key: "basic",
          label: "基本信息",
          hint: "集合名与外观",
          render: function (hh) {
            return hh("div", { className: "wbctl-form" },
              hh(C.Field, { h: hh, label: "集合名", hint: "集合是凭据的归类容器，名称在集合页可见" },
                hh(P.Input, {
                  h: hh,
                  autoFocus: true,
                  value: draftS[0].name,
                  placeholder: "如 acc_1 / 工作邮箱",
                  onChange: function (e) { draftS[1](Object.assign({}, draftS[0], { name: e.target.value })); },
                })),
              hh(C.Field, { h: hh, label: "描述", hint: "可选，一句话说明用途" },
                hh(P.Input, {
                  h: hh,
                  value: draftS[0].description,
                  placeholder: "可选",
                  onChange: function (e) { draftS[1](Object.assign({}, draftS[0], { description: e.target.value })); },
                })),
              hh(C.Field, {
                h: hh,
                label: "颜色",
                hint: "留空使用主题强调色；建议填 --wb-accent 一类主题 token，也可填色值",
              },
                hh("div", { className: "wbv-colorrow" },
                  hh("span", {
                    className: "wbv-colorchip",
                    style: { background: String(draftS[0].color || "").trim() || "var(--wb-accent)" },
                    "aria-hidden": "true",
                  }),
                  hh("div", { className: "wbv-grow" },
                    hh(P.Input, {
                      h: hh,
                      value: draftS[0].color,
                      placeholder: "如 --wb-accent",
                      onChange: function (e) { draftS[1](Object.assign({}, draftS[0], { color: e.target.value })); },
                    })))));
          },
          validate: function () {
            return String(draftS[0].name || "").trim() ? "" : "集合名不能为空";
          },
        },
        {
          key: "secrets",
          label: "关联凭据",
          hint: "可跳过；保存集合时一并建立关联",
          optional: true,
          render: function (hh) {
            return hh("div", { className: "wbctl-form" },
              hh("div", { className: "full" },
                hh(C.Field, {
                  h: hh,
                  label: "凭据",
                  hint: "搜索后勾选要挂到这个集合上的凭据；空集合也能保存，稍后再挂",
                },
                  hh(SearchPicker, {
                    h: hh,
                    React: React,
                    mode: "multi",
                    label: "选择凭据",
                    title: "保险箱里的凭据",
                    items: secretsS[0].map(function (sec) {
                      return { id: sec.id, name: sec.name, meta: K.KIND_LABEL[sec.kind] || sec.kind };
                    }),
                    selected: draftS[0].secretIds,
                    onChange: function (ids) { draftS[1](Object.assign({}, draftS[0], { secretIds: ids })); },
                    disabled: busyS[0],
                    classes: { root: "wbv-picker", btn: "wbv-picker-btn", btnOn: "on", menu: "wbv-picker-menu" },
                    texts: {
                      all: "选择凭据",
                      selected: "已选",
                      clear: "清空",
                      searchPlaceholder: "搜索凭据名或类型",
                      empty: "保险箱还没有凭据",
                      noMatch: "没有匹配的凭据",
                    },
                    renderSelected: function (ctx) {
                      return ctx.ids.length
                        ? hh("span", { className: "wbv-chips" }, ctx.ids.map(function (id) {
                            var sec = ctx.nameOf(id) || { name: id };
                            return hh("span", { className: "wbv-chip", key: id },
                              hh("span", null, sec.name),
                              hh("button", { type: "button", className: "wbv-btn ghost", onClick: function () { ctx.toggle(id); } }, "×"));
                          }))
                        : null;
                    },
                  }))));
          },
          validate: function () { return ""; },
        },
      ],
      submitting: busyS[0],
      error: msgS[0],
      onClose: busyS[0] ? null : function () { draftS[1](null); },
      onSubmit: saveDraft,
      submitText: "保存",
      cancelText: "取消",
      nextText: "下一步",
      backText: "上一步",
    }) : null,

    delS[0] ? h(ConfirmDialog, {
      h: h,
      React: React,
      title: "删除集合「" + delS[0].set.name + "」？",
      message: "只解除与凭据、分组的关联，凭据本身保留。",
      confirmText: "确认删除",
      busyText: "删除中…",
      busy: busyS[0],
      onCancel: function () { if (!busyS[0]) delS[1](null); },
      onConfirm: confirmRemoveSet,
    }) : null);
};
