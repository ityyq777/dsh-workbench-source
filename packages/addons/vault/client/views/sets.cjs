"use strict";
/**
 * 凭据集页：凭据集可复用（挂多个凭据集组、装多条凭据）；
 * 凭据集不再区分类型，条目只按 id 区分；账号本身是一条 kind=account 的凭据；
 * 详情页只读：加入/移出凭据只在「编辑」面板里做，外围不再提供写操作入口。
 * 弹窗只做两件事：定义凭据集（名称/描述）与关联已有凭据；新建凭据回凭据页做。
 * 锁定态整页让位：凭据集名、描述与凭据名同样是业务信息，未解锁时不渲染列表/详情，
 * 也不向服务端发列表请求；解锁后自动重载。
 * 凭据选择用共享的 lib/filter-checklist.cjs：搜索框与勾选清单直接铺在弹窗第二步里，
 * 不再套一层「点按钮才展开」的浮层（弹窗里浮层容易被裁切，也多一步）。
 * 页面骨架与弹层外壳分别来自 ui/page.cjs、ui/dialog.cjs。
 */
var C = require("../ui/common.cjs");
var N = require("../ui/notice.cjs");
var P = require("../ui/page.cjs");
var K = require("../ui/kinds.cjs");
var Lock = require("../ui/lock.cjs");
var Dialog = require("../ui/dialog.cjs").Dialog;
var ConfirmDialog = require("../ui/dialog.cjs").ConfirmDialog;
var FormDialog = require("../ui/dialog.cjs").FormDialog;
var GLYPHS = require("../ui/icons.cjs").ICONS;
var Icon = require("../ui/icons.cjs").Icon;
var FilterChecklist = require("../../../lib/filter-checklist.cjs");
var Reveal = require("../ui/reveal.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
var ListPager = require("../../../lib/list-pager.cjs");
var Panel = require("../ui/panel.cjs");

var Layers = GLYPHS["layers"];
var Eye = GLYPHS["eye"];
var Refresh = GLYPHS["refresh-cw"];
var Plus = GLYPHS["plus"];

// 左侧凭据集列表每页条数：22 个凭据集时一屏能扫完，继续变多也只翻一两次。
var SET_PAGE_SIZE = 10;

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
  // 面板栈里的抽屉是独立渲染帧，拿不到最新的 state 快照；详情同样以 ref 为准。
  var detailRef = React.useRef({ setId: "", secrets: [], groups: [], error: "" });
  function setDetail(v) {
    detailRef.current = v;
    detailS[1](v);
  }
  var qS = React.useState("");
  // 左栏页码从 1 开始；渲染前用 clampPage 收敛（删除当前页最后一条不会留空白页）。
  var pageS = React.useState(1);
  var msgS = React.useState("");
  var busyS = React.useState(false);
  var draftS = React.useState(null); // { id?, name, description, secretIds }
  var delS = React.useState(null); // { set } 删除确认
  var pickQS = React.useState(""); // 弹窗第二步的凭据搜索词（清单直接铺在表单里，不用触发器）
  // 未解锁守卫：锁定期间三个列表接口都不发；在途响应按序号作废，避免迟到的明文回填。
  var guard = Lock.use({ api: api, C: C, React: React });
  var inflight = React.useState({ seq: 0 })[0];
  // 明文查看复用凭据页那一份（弹层、复制、锁定后重新解锁都在 ui/reveal.cjs 里）。
  var reveal = Reveal({ api: api, C: C, React: React, h: h, onError: function (text) { msgS[1](text); } });
  // 窄档：列表是一屏，详情推进面板栈（返回由栈负责）；宽档仍是左右分栏。
  // 形态由宿主按 views[].display 的 compact 变体裁决，这里只读 variant，不量宽度。
  var compact = P.isCompactVariant(props.variant);
  var stage = Panel.useStage(React, h);
  // 面板的 render 闭包在 push 那一帧定型，详情数据要读最新值，所以用 ref 透进去。
  var activeRef = React.useRef(null);
  // 抽屉是面板栈里的独立渲染帧，闭包拿到的是压栈那一帧的 active 状态；
  // 统一用 ref 作权威值，删除/锁定/返回时一起清。
  function setActive(v) {
    activeS[1](v);
    activeRef.current = v;
  }

  function load() {
    // 只在解锁态调用：锁定后不再请求凭据集/凭据/凭据集组列表。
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

  // 锁定态整页让位：清空凭据集/详情/凭据/凭据集组与全部临时状态，作废在途响应；
  // 解锁后自动重载。
  React.useEffect(function () {
    if (!guard.ready) return;
    inflight.seq += 1;
    if (guard.locked) {
      listS[1]({ loading: false, items: [], error: "" });
      secretsS[1]([]);
      groupsS[1]([]);
      setActive(null);
      setDetail({ setId: "", secrets: [], groups: [], error: "" });
      qS[1]("");
      draftS[1](null);
      delS[1](null);
      // 锁定时把详情抽屉一并收掉：抽屉是 fixed 层，留着会盖住锁卡。
      stage.close("vault-set-detail");
      reveal.close();
      msgS[1]("");
      return;
    }
    load();
  }, [guard.ready, guard.locked]);

  /** 窄档：把详情推进共享面板栈（栈顶 full，返回键/关闭按钮都归栈管）。 */
  function openDetailPanel() {
    stage.open({
      id: "vault-set-detail",
      kind: "full",
      title: (activeRef.current && activeRef.current.name) || "凭据集详情",
      dismissible: true,
      maskLabel: "返回凭据集列表",
      render: function () { return renderDetailBody(true); },
      footer: function () { return renderDetailFoot(); },
    });
  }

  function open(row) {
    setActive(row);
    activeRef.current = row;
    if (compact) openDetailPanel();
    setDetail({ setId: row.id, secrets: [], groups: [], error: "" });
    var seq = (inflight.seq += 1);
    return C.call(api, "vault.setGet", { id: row.id }).then(function (r) {
      if (inflight.seq !== seq) return;
      setDetail({ setId: row.id, secrets: (r && r.secrets) || [], groups: (r && r.groupIds) || [], error: "" });
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      setDetail({ setId: row.id, secrets: [], groups: [], error: C.errText(e) });
    });
  }

  function startCreate() {
    draftS[1]({ name: "", description: "", secretIds: [], prevSecretIds: [], notes: {} });
    pickQS[1]("");
    msgS[1]("");
  }

  function startEdit(set) {
    // 已挂凭据回填到草稿：编辑面板既是唯一入口，就得先显示现状，否则「取消已选」无从操作。
    var current = detailRef.current.setId === set.id ? detailRef.current.secrets : [];
    var ids = current.map(function (s) { return s.id; });
    // 关联备注随草稿回填：这是「这条凭据在本凭据集下」的备注，不是凭据本体的 meta。
    var notes = {};
    current.forEach(function (s) { if (s.note) notes[s.id] = s.note; });
    draftS[1]({
      id: set.id,
      name: set.name,
      description: set.description || "",
      secretIds: ids,
      prevSecretIds: ids.slice(),
      notes: notes,
    });
    pickQS[1]("");
    msgS[1]("");
  }

  function saveDraft() {
    var d = draftS[0];
    if (!d || !String(d.name || "").trim()) return msgS[1]("凭据集名不能为空");
    busyS[1](true); msgS[1]("");
    // 弹窗只挂已有凭据：提交 { id } 数组；空数组不传 secrets，后端内联新建能力与 schema 保持不动。
    var secrets = [];
    var next = d.secretIds || [];
    var notes = d.notes || {};
    // 备注随关联一起提交：值为空串表示清空，后端只比较关联行上的那一份，不碰凭据本体。
    next.forEach(function (id) { secrets.push({ id: id, note: String(notes[id] || "") }); });
    var body = {
      name: String(d.name).trim(),
      description: d.description || "",
    };
    if (secrets.length) body.secrets = secrets;
    var req = d.id
      ? C.call(api, "vault.setUpdate", Object.assign({ id: d.id }, body))
      : C.call(api, "vault.setCreate", body);
    req.then(function () {
      // setUpdate 只负责「挂上」，被取消勾选的要在保存后逐个摘除：同一个写操作集中在这里，
      // 详情页不再提供「移出」按钮，能力本身（vault.setDetachSecret）保持不动。
      var removed = (d.prevSecretIds || []).filter(function (id) { return next.indexOf(id) < 0; });
      if (!d.id || !removed.length) return null;
      var jobs = removed.map(function (secretId) {
        return C.call(api, "vault.setDetachSecret", { setId: d.id, secretId: secretId });
      });
      return Promise.all(jobs).catch(function (e) {
        msgS[1]("凭据集已保存，但有凭据没能移出：" + C.errText(e));
      });
    }).then(function () {
      busyS[1](false); draftS[1](null);
      // 新建的凭据集排在最前（按更新时间倒序），保存后回到第 1 页让它可见；编辑保页。
      if (!d.id) pageS[1](1);
      load();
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
      busyS[1](false); delS[1](null); setActive(null); load();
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
  // 页码收敛：搜索词变化、删除凭据集后都靠这里兜底，状态里不额外存「是否越界」。
  var page = ListPager.clampPage(pageS[0], items.length, SET_PAGE_SIZE);
  var pagedItems = ListPager.pageSlice(items, page, SET_PAGE_SIZE);
  var detail = detailRef.current;

  if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));

  if (guard.locked) return h(Lock.Panel, { h: h, C: C, lang: lang, error: guard.error });

  var active = activeS[0];
  var secretColumns = [
    { key: "name", label: "名称" },
    { key: "kind", label: "类型" },
    { key: "note", label: "本凭据集备注" },
    { key: "updated", label: "更新时间" },
    { key: "ops", label: "操作", align: "right" },
  ];

  function renderItemList() {
    return pagedItems.map(function (set) {
                var on = active && active.id === set.id;
                return h("button", {
                  key: set.id,
                  type: "button",
                  className: "wbv-item" + (on ? " on" : ""),
                  onClick: function () { open(set); },
                },
                  h("div", { className: "wbv-item-top" },
                    h(Icon, { name: "layers", size: "inline", className: "wbv-item-icon", "aria-hidden": true }),
                    h("span", { className: "wbv-item-title" }, set.name),
                    h("span", { className: "wbv-grow" }),
                    h("span", { className: "wbv-pill" }, (set.secretCount || 0) + " 条")),
                  h("div", { className: "wbv-item-sub" },
                    (set.description || "—")
                      + " · " + (set.groupIds || []).length + " 个凭据集组"));
              })
              // 只有一页时不显示分页条：避免占地方又什么都点不了。
              .concat(ListPager.pageCount(items.length, SET_PAGE_SIZE) > 1
                ? [h(ListPager, {
                    h: h,
                    key: "__pager",
                    page: page,
                    pageSize: SET_PAGE_SIZE,
                    total: items.length,
                    label: "凭据集",
                    onChange: function (next) { pageS[1](next); },
                  })]
                : []);
  }

  /** 窄档列表：一行一个凭据集，整行可点进详情屏。 */
  function renderCards() {
    var cards = h("div", { className: "wbv-cards" }, pagedItems.map(function (set) {
      var on = active && active.id === set.id;
      return h("button", {
        key: set.id,
        type: "button",
        className: "wbv-card-btn" + (on ? " on" : ""),
        onClick: function () { open(set); },
      }, h(P.CardRow, {
        h: h,
        title: set.name,
        badges: h("span", { className: "wbv-pill" }, (set.secretCount || 0) + " 条"),
        note: set.description || "未填写描述",
        meta: (set.groupIds || []).length + " 个凭据集组",
      }));
    }));
    return ListPager.pageCount(items.length, SET_PAGE_SIZE) > 1
      ? [cards, h(ListPager, {
          h: h,
          key: "__pager",
          page: page,
          pageSize: SET_PAGE_SIZE,
          total: items.length,
          label: "凭据集",
          onChange: function (next) { pageS[1](next); },
        })]
      : [cards];
  }

  /**
   * 详情内容：宽档挂在右栏 Card 里，窄档挂在 full 面板里，两档共用这一份结构。
   * inPanel 时自己带上标题行与「编辑 / 删除」——面板只有关闭按钮，不能把操作藏进标题栏。
   */
  function renderDetailBody(inPanel) {
    var active = activeRef.current;
    var detail = detailRef.current;
    if (!active) return h(C.Empty, { h: h, text: "左侧选一个凭据集，查看凭据与凭据集组。" });
    return h(React.Fragment, null,
      h("div", { className: "wbv-muted", style: { marginBottom: "10px" } },
        active.description || "未填写描述"),
      detail.error ? h(N.Notice, { h: h, kind: "error", text: detail.error }) : null,
      h("div", { className: "wbv-section-title" },
        h(Icon, { name: "key-round", size: "section", "aria-hidden": true }), "凭据集内凭据"),
      detail.secrets.length === 0
        ? h("div", { className: "wbv-muted" }, "还没有凭据。点右上角「编辑」，在面板里勾选要挂入的凭据。")
        // 一条凭据一行：名称 + 类型 + 一行副信息，主入口只有「查看明文」，不再铺四列表格。
        : h("div", { className: "wbv-cards" }, detail.secrets.map(function (s) {
            return h(P.CardRow, {
              h: h,
              key: s.id,
              rowId: s.id,
              title: s.name,
              badges: K.kindPills(h, K.kindsOf(s)),
              note: s.note ? s.note : "未填备注",
              meta: C.fmtTime(s.updatedAt, lang),
              actions: [
                h(C.Btn, {
                  h: h,
                  key: "eye",
                  kind: "ghost",
                  disabled: reveal.busy,
                  title: "查看明文",
                  "aria-label": "查看明文",
                  onClick: function () { reveal.show(s); },
                }, iconLabel(h, Eye, "查看明文")),
              ],
            });
          })),
      h("div", { className: "wbv-section-title", style: { marginTop: "14px" } },
        h(Icon, { name: "folder-tree", size: "card", "aria-hidden": true }), "挂靠凭据集组"),
      h("div", { className: "wbv-chips" },
        groupsS[0].length === 0 ? h("span", { className: "wbv-muted" }, "还没有凭据集组。") :
          groupsS[0].map(function (g) {
            var on = detail.groups.indexOf(g.id) >= 0;
            return h("label", { key: g.id, className: "wbv-chip", style: { cursor: "pointer" } },
              h("input", { type: "checkbox", checked: on, disabled: busyS[0], onChange: function (e) { toggleGroup(g.id, e.target.checked); } }),
              h("span", null, g.name));
          })));
  }

  /** 抽屉 footer：一屏一件事，动作集中在底部。 */
  function renderDetailFoot() {
    var active = activeRef.current;
    if (!active) return null;
    return h("div", { className: "wbv-modal-foot" },
      h(C.Btn, { h: h, onClick: function () { startEdit(active); } },
        h(Icon, { name: "pencil", size: "inline", "aria-hidden": true }), "编辑"),
      h(C.Btn, { h: h, kind: "danger", onClick: function () { removeSet(active); } },
        h(Icon, { name: "trash-2", size: "inline", "aria-hidden": true }), "删除凭据集"));
  }

  var listPane = h("div", { className: "wbv-list" },
    listS[0].loading
      ? h(C.Empty, { h: h, text: "读取凭据集…" })
      : items.length === 0
        ? h(P.EmptyState, {
            h: h,
            icon: qS[0] ? GLYPHS["search"] : Layers,
            title: qS[0] ? "没有匹配的凭据集" : "还没有凭据集",
            hint: qS[0] ? "换个关键词试试。" : "新建一个后，可以把凭据和凭据集组都挂进来。",
          }, h(C.Btn, { h: h, kind: "primary", onClick: startCreate },
            h(Icon, { name: "plus", size: "inline", "aria-hidden": true }), "新建凭据集"))
        : (compact ? renderCards() : renderItemList()));

  var screen = h("div", { className: "wbv" },
    reveal.view,
    h(P.PageHead, {
      h: h,
      count: listS[0].loading ? "" : items.length + " 个凭据集",
      actions: [
        h(C.Btn, { h: h, key: "refresh", onClick: load },
          h(Icon, { name: "refresh-cw", size: "inline", "aria-hidden": true }), "刷新"),
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: startCreate },
          h(Icon, { name: "plus", size: "inline", "aria-hidden": true }), "新建凭据集"),
      ],
    }),
    h(P.Toolbar, { h: h },
      h(P.Input, {
        h: h,
        className: "wbv-search",
        placeholder: "搜索凭据集名或描述",
        "aria-label": "搜索凭据集",
        value: qS[0],
        onChange: function (e) { qS[1](e.target.value); pageS[1](1); },
      }),
      h("span", { className: "wbv-toolbar-tail" })),
    h(N.Notice, { h: h, kind: "error", text: listS[0].error || msgS[0] }),

    compact
      // 窄档：一屏列表；详情在共享面板栈的 full 层，列表保持在底下的 DOM 里，返回时位置不丢。
      ? h("div", { className: "wbv-body" }, listPane)
      : h("div", { className: "wbv-split" },
          listPane,
          h(P.Card, {
            h: h,
            title: active ? active.name : null,
            icon: active ? Layers : null,
            actions: active
              ? [
                  h(C.Btn, { h: h, key: "edit", onClick: function () { startEdit(active); } },
                    h(Icon, { name: "pencil", size: "inline", "aria-hidden": true }), "编辑"),
                  h(C.Btn, { h: h, key: "del", kind: "danger", onClick: function () { removeSet(active); } },
                    h(Icon, { name: "trash-2", size: "inline", "aria-hidden": true }), "删除凭据集"),
                ]
              : null,
          }, renderDetailBody(false))),

    draftS[0] ? h(FormDialog, {
      h: h,
      React: React,
      title: draftS[0].id ? "编辑凭据集" : "新建凭据集",
      titleId: "wbv-set-form-title",
      icon: draftS[0].id ? "pencil" : "plus",
      bodyClassName: "wbv-modal-body",
      steps: [
        {
          key: "basic",
          label: "基本信息",
          hint: "凭据集名与外观",
          render: function (hh) {
            return hh("div", { className: "wbctl-form" },
              hh(C.Field, { h: hh, label: "凭据集名", hint: "凭据集是凭据的归类容器，名称在凭据集页可见" },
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
                })));
          },
          validate: function () {
            return String(draftS[0].name || "").trim() ? "" : "凭据集名不能为空";
          },
        },
        {
          key: "secrets",
          label: "关联凭据",
          hint: "可跳过；保存凭据集时一并建立关联",
          optional: true,
          render: function (hh) {
            // 清单直接铺在表里：弹窗里再点一次按钮才展开既多一步，浮层还容易被裁切，这里省掉触发器。
            var q = pickQS[0].trim().toLowerCase();
            var rows = secretsS[0].filter(function (sec) {
              if (!q) return true;
              var kind = K.KIND_LABEL[sec.kind] || sec.kind || "";
              return (sec.name || "").toLowerCase().indexOf(q) >= 0 || kind.toLowerCase().indexOf(q) >= 0;
            });
            var notes = draftS[0].notes || {};
            var picked = (draftS[0].secretIds || []).map(function (id) {
              var hit = secretsS[0].filter(function (sec) { return sec.id === id; })[0];
              return { id: id, name: hit ? hit.name : id };
            });
            function setNote(id, value) {
              var next = Object.assign({}, notes);
              next[id] = value;
              draftS[1](Object.assign({}, draftS[0], { notes: next }));
            }
            function toggleSecret(id) {
              var ids = (draftS[0].secretIds || []).slice();
              var at = ids.indexOf(id);
              if (at >= 0) ids.splice(at, 1); else ids.push(id);
              draftS[1](Object.assign({}, draftS[0], { secretIds: ids }));
            }
            return hh("div", { className: "wbctl-form" },
              hh("div", { className: "full" },
                picked.length ? hh(C.Field, {
                  h: hh,
                  label: "本凭据集的备注",
                  hint: "可选：每行只作用于「这条凭据 + 这个凭据集」，不影响凭据本体的备注",
                }, picked.map(function (item) {
                  return hh("div", { key: item.id, className: "wbv-note-row" },
                    hh("span", { className: "wbv-note-name", title: item.name }, item.name),
                    hh(P.Input, {
                      h: hh,
                      value: notes[item.id] || "",
                      maxLength: 200,
                      placeholder: "如：工作邮箱 / 每月轮换",
                      "aria-label": item.name + " 的备注",
                      onChange: function (e) { setNote(item.id, e.target.value); },
                    }));
                })) : null,
              hh(C.Field, { h: hh, label: "凭据", hint: "上面直接搜、下面直接勾；空凭据集也能保存，稍后再挂" },
                  hh(FilterChecklist, {
                    items: rows.map(function (sec) {
                      return { id: sec.id, name: sec.name, meta: K.KIND_LABEL[sec.kind] || sec.kind };
                    }),
                    selected: draftS[0].secretIds || [],
                    onToggle: toggleSecret,
                    query: pickQS[0],
                    onQuery: function (v) { pickQS[1](v); },
                    title: "保险箱里的凭据",
                    total: secretsS[0].length,
                    selectedText: "已选",
                    clearText: "清空",
                    onClear: function () {
                      if (busyS[0]) return;
                      draftS[1](Object.assign({}, draftS[0], { secretIds: [] }));
                    },
                    searchPlaceholder: "搜索凭据名或类型",
                    emptyText: "保险箱还没有凭据，先去凭据页新建一条",
                    noMatchText: "没有匹配的凭据",
                    loadingText: "读取中…",
                    disabled: busyS[0],
                    autoFocus: false,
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
      title: "删除凭据集「" + delS[0].set.name + "」？",
      message: "只解除与凭据、凭据集组的关联，凭据本身保留。",
      confirmText: "确认删除",
      busyText: "删除中…",
      busy: busyS[0],
      onCancel: function () { if (!busyS[0]) delS[1](null); },
      onConfirm: confirmRemoveSet,
    }) : null);

  return stage.host(screen);
};
