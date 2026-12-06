"use strict";
/**
 * 凭据集组：左侧凭据集组（按名称过滤 + 分页，列表体独立滚动）、右侧看组内凭据集与凭据；
 * 明文只在操作列的小眼睛里出现。右栏不再重复罗列「挂载凭据集」胶囊，分段明细本身就是那份清单。
 *
 * 明文交给共享 Reveal 弹层：与凭据页、凭据集页同一份逻辑，切换凭据集组、刷新、锁定即关闭。
 */
var C = require("../ui/common.cjs");
var N = require("../ui/notice.cjs");
var P = require("../ui/page.cjs");
var K = require("../ui/kinds.cjs");
var FilterChecklist = require("../../../lib/filter-checklist.cjs");
var ListPager = require("../../../lib/list-pager.cjs");
var Dialog = require("../ui/dialog.cjs").Dialog;
var ConfirmDialog = require("../ui/dialog.cjs").ConfirmDialog;
var Lock = require("../ui/lock.cjs");
var Reveal = require("../ui/reveal.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
var GLYPHS = require("../ui/icons.cjs").ICONS;
var Icon = require("../ui/icons.cjs").Icon;

var Plus = GLYPHS["plus"];
var Refresh = GLYPHS["refresh-cw"];
var Eye = GLYPHS["eye"];
var Folder = GLYPHS["folder"];
var GROUP_PAGE_SIZE = 20;

/**
 * 左栏按名称过滤：只匹配凭据集组名称，忽略大小写与首尾空格；空关键词原样返回。
 * 纯函数，视图与测试共用同一份口径，避免测试里再抄一遍 includes 判断。
 */
function filterGroups(rows, keyword) {
  var q = String(keyword || "").trim().toLowerCase();
  var list = rows || [];
  if (!q) return list;
  return list.filter(function (row) {
    return String(row.name || "").toLowerCase().indexOf(q) >= 0;
  });
}

module.exports = function GroupsView(props) {
  var h = props.h;
  var api = props.api;
  var lang = props.lang || "zh";
  var React = props.React;

  var listS = React.useState({ loading: true, rows: [], error: "" });
  var msgS = React.useState("");
  var busyS = React.useState(false);
  // 凭据集组表单：新建与编辑共用同一份（mode: create|edit）。挂载凭据集只在表单里改，
  // 右栏详情保持只读预览——用户在详情里点一下 checkbox 就直接落库，是之前最容易误触的路径。
  var formS = React.useState(null); // { mode, id, name, description, setIds, error, busy }
  // 右侧详情：当前选中的凭据集组 + 组内每个凭据集的凭据；切组即重建，避免串数据。
  var activeS = React.useState(null);
  var detailS = React.useState({ id: null, rows: [], loading: false, error: "" });
  var groupPageS = React.useState(1);
  var qS = React.useState(""); // 左栏按名称过滤，纯客户端，不落库
  // 明文只在共享弹层里出现：与凭据页、凭据集页同一份 Reveal 逻辑。
  var reveal = Reveal({ api: api, C: C, React: React, h: h, onError: function (text) { msgS[1](text); } });
  var subjectsS = React.useState(null); // 模块关联对象的只读弹层
  var setsS = React.useState([]);
  var delS = React.useState(null); // { row, moveTo }
  var pickS = React.useState({ q: "", rows: [], page: 1, loading: false });
  // 未解锁守卫：锁定期间不发列表/关联查询，也不渲染列表与弹窗；在途响应按序号丢弃。
  var guard = Lock.use({ api: api, C: C, React: React });
  var inflight = React.useState({ seq: 0 })[0];

  function load() {
    if (guard.locked) {
      listS[1]({ loading: false, rows: [], error: "" });
      return;
    }
    reveal.close();
    var seq = (inflight.seq += 1);
    listS[1](function (old) { return Object.assign({}, old, { loading: true }); });
    Promise.all([
      C.call(api, "vault.groupList"),
      C.call(api, "vault.setList", {}).catch(function () { return { items: [] }; }),
    ]).then(function (r) {
      if (inflight.seq !== seq) return;
      listS[1]({ loading: false, rows: (r[0] && r[0].items) || [], error: "" });
      setsS[1]((r[1] && r[1].items) || []);
      // 选中的凭据集组被删/改名时，用最新列表里的那一份替换。
      var cur = activeS[0];
      if (cur) {
        var hit = ((r[0] && r[0].items) || []).filter(function (g) { return g.id === cur.id; })[0];
        activeS[1](hit || null);
        if (!hit) detailS[1]({ id: null, rows: [], loading: false, error: "" });
      }
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      listS[1]({ loading: false, rows: [], error: C.errText(e) });
    });
  }

  // 锁定时收起新建/删除/查看等全部弹窗并清空列表与明文；解锁后自动重载。
  React.useEffect(function () {
    if (!guard.ready) return;
    inflight.seq += 1;
    if (guard.locked) {
      listS[1]({ loading: false, rows: [], error: "" });
      setsS[1]([]);
      activeS[1](null);
      detailS[1]({ id: null, rows: [], loading: false, error: "" });
      formS[1](null);
      delS[1](null);
      subjectsS[1](null);
      reveal.close();
      pickS[1]({ q: "", rows: [], page: 1, loading: false });
      msgS[1]("");
      return;
    }
    load();
  }, [guard.ready, guard.locked]);

  function openCreate() {
    formS[1]({ mode: "create", id: "", name: "", description: "", setIds: [], error: "", busy: false });
  }
  function openEdit(row) {
    formS[1]({
      mode: "edit",
      id: row.id,
      name: row.name || "",
      description: row.description || "",
      setIds: setsOfGroup(row).map(function (set) { return set.id; }),
      error: "",
      busy: false,
    });
  }
  function closeForm() {
    if (formS[0] && formS[0].busy) return;
    formS[1](null);
  }
  function patchForm(patch) {
    formS[1](function (old) { return old ? Object.assign({}, old, patch) : old; });
  }
  function toggleFormSet(id) {
    var cur = (formS[0] && formS[0].setIds) || [];
    var next = cur.indexOf(id) >= 0 ? cur.filter(function (x) { return x !== id; }) : cur.concat([id]);
    patchForm({ setIds: next });
  }

  // 建组弹窗的凭据集清单：200ms 防抖走后端模糊搜索；接口不分页，本地每页 20 条切片。
  var PICK_PAGE = 20;
  var pickOpen = Boolean(formS[0]);
  var pickQ = pickS[0].q;
  React.useEffect(function () {
    if (!pickOpen) return undefined;
    var alive = true;
    var timer = setTimeout(function () {
      pickS[1](function (old) { return Object.assign({}, old, { loading: true }); });
      C.call(api, "vault.setList", pickQ ? { q: pickQ } : {}).then(function (r) {
        if (!alive) return;
        pickS[1]({ q: pickQ, rows: (r && r.items) || [], page: 1, loading: false });
      }).catch(function () {
        if (alive) pickS[1](function (old) { return Object.assign({}, old, { loading: false }); });
      });
    }, pickQ ? 200 : 0);
    return function () { alive = false; clearTimeout(timer); };
  }, [pickOpen, pickQ]);

  function pickQuery(v) {
    pickS[1](function (old) { return Object.assign({}, old, { q: v, loading: true }); });
  }
  function pickMore() {
    pickS[1](function (old) {
      return old.page * PICK_PAGE >= old.rows.length ? old : Object.assign({}, old, { page: old.page + 1 });
    });
  }
  function pickClear() {
    patchForm({ setIds: [] });
    pickS[1](function (old) { return Object.assign({}, old, { q: "", page: 1 }); });
  }

  // 挂/摘一批凭据集：逐条发（接口幂等），返回失败条数；部分失败只提示，不回滚凭据集组。
  function syncSets(groupId, setIds) {
    return Promise.all(setIds.map(function (setId) {
      return C.call(api, "vault.groupAttachSet", { groupId: groupId, setId: setId }).then(
        function () { return 0; },
        function () { return 1; },
      );
    })).then(function (results) {
      return results.reduce(function (sum, n) { return sum + n; }, 0);
    });
  }
  function unsyncSets(groupId, setIds) {
    return Promise.all(setIds.map(function (setId) {
      return C.call(api, "vault.groupDetachSet", { groupId: groupId, setId: setId }).then(
        function () { return 0; },
        function () { return 1; },
      );
    })).then(function (results) {
      return results.reduce(function (sum, n) { return sum + n; }, 0);
    });
  }

  function submitForm() {
    var f = formS[0];
    if (!f) return;
    if (!f.name.trim()) return patchForm({ error: "凭据集组名称不能为空" });
    var name = f.name.trim();
    var description = f.description.trim();
    patchForm({ busy: true, error: "" });

    if (f.mode === "create") {
      C.call(api, "vault.groupCreate", { name: name, description: description }).then(function (r) {
        return syncSets(r && r.id, f.setIds || []).then(function (failed) {
          formS[1](null);
          msgS[1](failed ? "凭据集组已创建，" + failed + " 个凭据集挂载失败，可再次编辑补挂" : "");
          load();
        });
      }).catch(function (e) { patchForm({ busy: false, error: C.errText(e) }); });
      return;
    }

    // 编辑：名称/描述没改就不发 groupUpdate；凭据集只对差异逐条挂/摘（幂等，重复提交安全）。
    var group = listS[0].rows.filter(function (g) { return g.id === f.id; })[0];
    if (!group) return patchForm({ busy: false, error: "这个凭据集组已不存在，请刷新后再试" });
    var attached = setsOfGroup(group).map(function (set) { return set.id; });
    var toAdd = (f.setIds || []).filter(function (id) { return attached.indexOf(id) < 0; });
    var toRemove = attached.filter(function (id) { return (f.setIds || []).indexOf(id) < 0; });
    var renamed = name !== String(group.name || "");
    var redescribed = description !== String(group.description || "");
    var update = renamed || redescribed
      ? C.call(api, "vault.groupUpdate", { id: f.id, name: name, description: description })
      : Promise.resolve(null);
    update.then(function () {
      return Promise.all([syncSets(f.id, toAdd), unsyncSets(f.id, toRemove)]);
    }).then(function (counts) {
      var failed = (counts[0] || 0) + (counts[1] || 0);
      formS[1](null);
      msgS[1](failed ? "凭据集组已保存，" + failed + " 个凭据集调整失败，可再次编辑补做" : "");
      load();
    }).catch(function (e) { patchForm({ busy: false, error: C.errText(e) }); });
  }

  // 桌面端 webview 不支持 window.prompt，删除凭据集组用应用内确认弹层（可选接收凭据集组）。
  function remove(row) { delS[1]({ row: row, moveTo: "" }); }
  function confirmRemove() {
    var d = delS[0];
    if (!d) return;
    busyS[1](true); msgS[1]("");
    C.call(api, "vault.groupDelete", { id: d.row.id, moveTo: d.moveTo || undefined }).then(function () {
      busyS[1](false); delS[1](null);
      if (activeS[0] && activeS[0].id === d.row.id) {
        activeS[1](null);
        detailS[1]({ id: null, rows: [], loading: false, error: "" });
        reveal.close();
      }
      load();
    }).catch(function (e) { busyS[1](false); msgS[1](C.errText(e)); });
  }

  function selectGroup(row) {
    if (guard.locked) return;
    if (activeS[0] && activeS[0].id === row.id) return;
    reveal.close();
    activeS[1](row);
  }

  function setsOfGroup(row) {
    return setsS[0].filter(function (set) { return (set.groupIds || []).indexOf(row.id) >= 0; });
  }

  // 右侧详情：选中凭据集组后按组内凭据集逐个取凭据（setGet 已带类型与关联备注）。
  var active = activeS[0];
  // 按名称排序：删掉胶囊行之后，排序职责从胶囊挪到分段明细本身。
  var activeSets = active
    ? setsOfGroup(active).slice().sort(function (a, b) { return String(a.name).localeCompare(String(b.name), "zh-Hans-CN"); })
    : [];
  var activeSetKey = activeSets.map(function (set) { return set.id; }).join(",");
  var activeId = active ? active.id : "";
  React.useEffect(function () {
    if (!activeId || guard.locked) {
      detailS[1]({ id: null, rows: [], loading: false, error: "" });
      return undefined;
    }
    var alive = true;
    detailS[1]({ id: activeId, rows: [], loading: true, error: "" });
    var jobs = activeSets.map(function (set) {
      return C.call(api, "vault.setGet", { id: set.id }).then(function (r) {
        return { id: set.id, name: set.name, secrets: (r && r.secrets) || [], error: "" };
      }).catch(function (e) {
        return { id: set.id, name: set.name, secrets: [], error: C.errText(e) };
      });
    });
    Promise.all(jobs).then(function (rows) {
      if (!alive) return;
      detailS[1]({ id: activeId, rows: rows, loading: false, error: "" });
    });
    return function () { alive = false; };
  }, [activeId, activeSetKey, guard.locked]);

  function showSubjects(row) {
    subjectsS[1]({ group: row, items: [], loading: true, error: "" });
    var seq = (inflight.seq += 1);
    C.call(api, "vault.subjectsOf", { groupId: row.id }).then(function (r) {
      if (inflight.seq !== seq) return;
      subjectsS[1]({ group: row, items: (r && r.items) || [], loading: false, error: "" });
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      subjectsS[1]({ group: row, items: [], loading: false, error: C.errText(e) });
    });
  }

  function renderSecretRow(sec) {
    return h("tr", { key: sec.id },
      h("td", null, h("div", { className: "wbv-cell-main" }, sec.name)),
      h("td", { title: K.kindsText(K.kindsOf(sec)) }, K.kindPills(h, K.kindsOf(sec))),
      h("td", { className: "wbv-note-cell" },
        sec.note ? sec.note : h("span", { className: "wbv-muted" }, "未填备注")),
      h("td", null, C.fmtTime(sec.updatedAt, lang)),
      h("td", { className: "wbv-ops" },
        h(C.Btn, {
          h: h,
          kind: "ghost",
          title: "查看 " + sec.name,
          "aria-label": "查看 " + sec.name,
          onClick: function () { reveal.show(sec); },
        }, iconLabel(h, Eye, "查看"))));
  }

  var secretColumns = [
    { key: "name", label: "名称" },
    { key: "kind", label: "类型" },
    { key: "note", label: "本凭据集备注" },
    { key: "updated", label: "更新时间" },
    { key: "ops", label: "操作", align: "right" },
  ];

  // 右栏主体：组内每个凭据集一段，段内是该凭据集的凭据（行内小眼睛看明文）。
  function renderGroupSets() {
    if (activeSets.length === 0) {
      return h("div", { className: "wbv-muted", style: { marginTop: "10px" } },
        "这个凭据集组还没挂凭据集。点右上角「编辑」把凭据集挂进来，组里就会带上它们的凭据。");
    }
    return h(React.Fragment, null, activeSets.map(function (set, i) {
      var hit = detailS[0].id === active.id
        ? (detailS[0].rows.filter(function (r) { return r.id === set.id; })[0] || null)
        : null;
      var body;
      if (!hit || detailS[0].loading) body = h("div", { className: "wbv-muted" }, "读取中…");
      else if (hit.error) body = h(N.Notice, { h: h, kind: "error", text: hit.error });
      else if (hit.secrets.length === 0) body = h("div", { className: "wbv-muted" }, "这个凭据集还没有凭据。");
      else body = h(P.DataTable, {
        h: h,
        label: set.name + " 的凭据",
        columns: secretColumns,
        rows: hit.secrets,
        renderRow: renderSecretRow,
      });
      return h("div", { key: set.id, className: "wbv-set-block" },
        h("div", { className: "wbv-label", style: { marginTop: i === 0 ? "14px" : "12px" } },
          set.name + " · " + ((set.secretCount || 0) + " 条")),
        body);
    }));
  }

  var allRows = listS[0].rows;
  var keyword = qS[0].trim();
  var rows = filterGroups(allRows, keyword);
  var groupPage = ListPager.clampPage(groupPageS[0], rows.length, GROUP_PAGE_SIZE);
  var pagedGroups = ListPager.pageSlice(rows, groupPage, GROUP_PAGE_SIZE);
  var groupPages = ListPager.pageCount(rows.length, GROUP_PAGE_SIZE);

  // 过滤条件一变就回到第 1 页：否则停在第 3 页又只剩 2 条，页码会被 clampPage 悄悄收敛。
  function setKeyword(v) {
    qS[1](v);
    groupPageS[1](1);
  }

  function renderItem(row) {
    var on = active && active.id === row.id;
    var sets = setsOfGroup(row);
    return h("button", {
      key: row.id,
      type: "button",
      className: "wbv-item" + (on ? " on" : ""),
      "aria-pressed": on ? "true" : "false",
      onClick: function () { selectGroup(row); },
    },
      h("div", { className: "wbv-item-top" },
        h(Icon, { name: "folder", size: "inline", className: "wbv-item-icon", "aria-hidden": true }),
        h("span", { className: "wbv-item-title" }, row.name),
        h("span", { className: "wbv-grow" }),
        h("span", { className: "wbv-pill" }, (row.secretCount || 0) + " 条")),
      h("div", { className: "wbv-item-sub" },
        (row.description || "—") + " · " + sets.length + " 个凭据集"));
  }

  if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (guard.locked) return h(Lock.Panel, { h: h, C: C, lang: lang, error: guard.error });

  return h("div", { className: "wbv" },
    h(P.PageHead, {
      h: h,
      count: listS[0].loading
        ? ""
        : keyword
          ? rows.length + " / " + allRows.length + " 个凭据集组"
          : rows.length + " 个凭据集组",
      actions: [
        h(C.Btn, { h: h, key: "refresh", onClick: load }, iconLabel(h, Refresh, "刷新", { short: true })),
        h(C.Btn, { h: h, key: "create", kind: "primary", onClick: openCreate }, iconLabel(h, Plus, "新建凭据集组", { short: true })),
      ],
    }),
    h(N.Notice, { h: h, kind: "error", text: listS[0].error || msgS[0] }),

    h("div", { className: "wbv-split" },
      h("div", { className: "wbv-list" },
        // 左栏自成一区：搜索框固定顶部、列表内部滚动、分页条固定底部，不再让页面底部空一片。
        h(P.Input, {
          h: h,
          className: "wbv-search",
          placeholder: "按名称过滤凭据集组",
          "aria-label": "按名称过滤凭据集组",
          value: qS[0],
          onChange: function (e) { setKeyword(e.target.value); },
        }),
        h("div", { className: "wbv-list-body" },
          listS[0].loading
            ? h(C.Empty, { h: h, text: "读取凭据集组…" })
            : allRows.length === 0
              ? h(P.EmptyState, {
                  h: h,
                  icon: Folder,
                  title: "还没有凭据集组",
                  hint: "建一个组，把凭据集挂进来，再把模块对象关联到组。",
                }, h(C.Btn, { h: h, kind: "primary", onClick: openCreate },
                  h(Icon, { name: "plus", size: "inline", "aria-hidden": true }), "新建凭据集组"))
              : rows.length === 0
                ? h(P.EmptyState, {
                    h: h,
                    icon: GLYPHS["search"],
                    title: "没有匹配的凭据集组",
                    hint: "换个关键词试试。",
                  }, h(C.Btn, { h: h, onClick: function () { setKeyword(""); } }, "清空过滤"))
                : pagedGroups.map(renderItem)),
        groupPages > 1
          ? h(ListPager, {
              h: h,
              page: groupPage,
              pageSize: GROUP_PAGE_SIZE,
              total: rows.length,
              label: "凭据集组",
              key: "group-pager",
              onChange: function (next) { groupPageS[1](next); },
            })
          : null),
      h(P.Card, {
        h: h,
        title: active ? active.name : null,
        icon: active ? Folder : null,
        actions: active
          ? [
              h(C.Btn, { h: h, key: "edit", onClick: function () { openEdit(active); } },
                h(Icon, { name: "pencil", size: "inline", "aria-hidden": true }), "编辑"),
              h(C.Btn, { h: h, key: "subjects", onClick: function () { showSubjects(active); } },
                h(Icon, { name: "link-2", size: "inline", "aria-hidden": true }), "关联对象"),
              h(C.Btn, { h: h, key: "del", kind: "danger", onClick: function () { remove(active); } },
                h(Icon, { name: "trash-2", size: "inline", "aria-hidden": true }), "删除凭据集组"),
            ]
          : null,
      },
        !active
          ? h(C.Empty, { h: h, text: "左侧选一个凭据集组，查看组内凭据集与凭据。" })
          : h(React.Fragment, null,
              h("div", { className: "wbv-muted", style: { marginBottom: "10px" } },
                active.description || "未填写描述"),

              // 挂载凭据集不再单独列一排胶囊：下面每段明细表的标题已经写着「集合名 · N 条」，
              // 同一份信息展示两遍只是噪音。改挂载仍统一走「编辑」。
              renderGroupSets()))),

    formS[0] ? h(Dialog, {
      h: h,
      React: React,
      title: formS[0].mode === "edit" ? "编辑凭据集组" : "新建凭据集组",
      titleId: "wbv-group-form-title",
      icon: formS[0].mode === "edit" ? "pencil" : "plus",
      busy: formS[0].busy,
      onClose: closeForm,
      closeOnEscape: !formS[0].busy,
      closeOnMask: !formS[0].busy,
      autoFocus: false,
    },
      h("div", { className: "wbv-modal-body" },
        h(C.Field, { h: h, label: "凭据集组名称" },
          h(P.Input, {
            h: h,
            value: formS[0].name,
            placeholder: "如 少数派 / 工作邮箱",
            disabled: formS[0].busy,
            autoFocus: true,
            onChange: function (e) { patchForm({ name: e.target.value }); },
          })),
        h(C.Field, { h: h, label: "描述" },
          h(P.Input, {
            h: h,
            value: formS[0].description,
            placeholder: "可选",
            disabled: formS[0].busy,
            onChange: function (e) { patchForm({ description: e.target.value }); },
          })),
        h(C.Field, { h: h, label: "凭据集（可多选）", hint: "勾选的凭据集会一并挂到这个凭据集组" },
          h(FilterChecklist, {
            items: pickS[0].rows.slice(0, pickS[0].page * PICK_PAGE).map(function (set) {
              return { id: set.id, name: set.name, meta: (set.secretCount || 0) + " 条" };
            }),
            selected: formS[0].setIds || [],
            onToggle: toggleFormSet,
            query: pickS[0].q,
            onQuery: pickQuery,
            title: "全部凭据集",
            total: pickS[0].rows.length,
            selectedText: "已选",
            clearText: "清空",
            onClear: pickClear,
            searchPlaceholder: "搜索凭据集名、账号或描述",
            loading: pickS[0].loading,
            hasMore: pickS[0].page * PICK_PAGE < pickS[0].rows.length,
            onLoadMore: pickMore,
            emptyText: "还没有凭据集，可先建组，再到「凭据集」页新建",
            noMatchText: "没有匹配的凭据集",
            noMoreText: pickS[0].rows.length > PICK_PAGE ? "没有更多" : "",
            loadingText: "加载中…",
            disabled: formS[0].busy,
            autoFocus: false,
          })),
        h(N.Notice, { h: h, kind: "error", text: formS[0].error })),
      h("div", { className: "wbv-modal-foot" },
        h("span", { className: "wbv-grow" }),
        h(C.Btn, { h: h, disabled: formS[0].busy, onClick: closeForm }, "取消"),
        h(C.Btn, { h: h, kind: "primary", disabled: formS[0].busy, onClick: submitForm },
          formS[0].busy
            ? (formS[0].mode === "edit" ? "保存中…" : "创建中…")
            : (formS[0].mode === "edit" ? "保存" : "创建")))) : null,

    delS[0] ? h(ConfirmDialog, {
      h: h,
      React: React,
      title: "删除凭据集组「" + delS[0].row.name + "」？",
      message: "只删除凭据集组与凭据集、关联对象的绑定，凭据与凭据集本身都保留。",
      confirmText: "确认删除",
      busyText: "删除中…",
      busy: busyS[0],
      onCancel: function () { if (!busyS[0]) delS[1](null); },
      onConfirm: confirmRemove,
    },
      h(C.Field, { h: h, label: "组内凭据集改挂到", hint: "留空表示从所有凭据集组移出（凭据集与凭据不删）" },
        h(P.Select, {
          h: h,
          value: delS[0].moveTo,
          disabled: busyS[0],
          onChange: function (e) { delS[1]({ row: delS[0].row, moveTo: e.target.value }); },
        },
          h("option", { value: "" }, "不转移（移出凭据集组）"),
          allRows.filter(function (g) { return g.id !== delS[0].row.id; }).map(function (g) {
            return h("option", { key: g.id, value: g.id }, g.name);
          })))) : null,

    subjectsS[0] ? h(Dialog, {
      h: h,
      React: React,
      title: "「" + subjectsS[0].group.name + "」的关联对象",
      titleId: "wbv-group-subjects-title",
      onClose: function () { subjectsS[1](null); },
    },
      h("div", { className: "wbv-modal-body" },
        subjectsS[0].loading ? h(C.Empty, { h: h, text: "读取中…" })
          : subjectsS[0].error ? h(N.Notice, { h: h, kind: "error", text: subjectsS[0].error })
          : subjectsS[0].items.length === 0 ? h(P.EmptyState, { h: h, title: "还没有模块关联到这个凭据集组", hint: "关联在业务方界面里设置（例如站点记录页的「凭据集组」）；这里只读。" })
          : h(P.DataTable, {
              h: h,
              label: "关联对象",
              columns: [{ key: "type", label: "类型" }, { key: "id", label: "对象 id" }, { key: "title", label: "标题" }],
              rows: subjectsS[0].items,
              renderRow: function (item, i) {
                return h("tr", { key: i },
                  h("td", null, h("span", { className: "wbv-pill" }, item.subjectType)),
                  h("td", null, h("span", { className: "wbv-code" }, item.subjectId)),
                  h("td", null, item.title || "—"));
              },
            })),
      h("div", { className: "wbv-modal-foot" },
        h("span", { className: "wbv-muted wbv-grow" }, "关联在业务方界面里设置（例如站点记录页的「凭据集组」）；这里只读。"),
        h(C.Btn, { h: h, onClick: function () { subjectsS[1](null); } }, "关闭"))) : null,

    reveal.view);
};

// 过滤口径单独导出，测试直接调它，不用再抄一份 includes 判断。
module.exports.filterGroups = filterGroups;
