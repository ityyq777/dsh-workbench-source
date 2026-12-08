"use strict";
/**
 * 凭据库：全局列表 + 搜索/类型筛选 + 所属凭据集（只读）；明文只在 reveal 弹层里出现。
 *
 * 凭据弹窗只管凭据本身（名称、类型、明文、备注）：凭据集归属统一在「凭据集」页完成，
 * 弹窗里不再出现凭据集勾选，保存也不会去读写凭据集挂载。
 *
 * 页面结构走 ui/page.cjs（页头 / 工具条 / 表格 / 空态），弹层走 ui/dialog.cjs
 * （共享 overlay 的键盘契约），删除改成应用内二次确认——桌面端 webview 没有可用的
 * window.confirm。
 */
var GLYPHS = require("../ui/icons.cjs").ICONS;
var C = require("../ui/common.cjs");
var N = require("../ui/notice.cjs");
var P = require("../ui/page.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
var Lock = require("../ui/lock.cjs");
var Panel = require("../ui/panel.cjs");
var Reveal = require("../ui/reveal.cjs");
var renderSecretForm = require("./secrets-form.cjs").renderSecretForm;
var D = require("./secrets-dialogs.cjs");

var Refresh = GLYPHS["refresh-cw"];
var Unlock = GLYPHS["lock-open"];
var Plus = GLYPHS["plus"];
var Eye = GLYPHS["eye"];
var Pencil = GLYPHS["pencil"];
var Trash = GLYPHS["trash-2"];
var KeyIcon = GLYPHS["key-round"];
var Folders = GLYPHS["folder"];
var SearchIcon = GLYPHS["search"];

var K = require("../ui/kinds.cjs");
var KIND_LABEL = K.KIND_LABEL;
// 类型筛选的候选是静态八项；SearchPicker 传 items 时走本地过滤，不需要任何 action。
var KIND_ITEMS = K.CREATABLE_KINDS.map(function (kind) {
  return { id: kind, name: KIND_LABEL[kind] || kind };
});
var SearchPicker = require("../../../lib/search-picker.cjs");

module.exports = function SecretsView(props) {
  var h = props.h;
  var api = props.api;
  var lang = props.lang || "zh";
  var React = props.React;

  var listS = React.useState({ loading: true, rows: [], error: "" });
  var qS = React.useState("");
  // 类型筛选默认全选：与「不筛选」等价，用户取消勾选后才真正收窄。
  var kindsS = React.useState(K.CREATABLE_KINDS.slice());
  var statusS = React.useState(null);
  var setsS = React.useState([]);
  var formS = React.useState(emptyForm());
  var editingS = React.useState(false);
  var showSecretS = React.useState(false);
  var busyS = React.useState(false);
  var msgS = React.useState("");
  var unlockS = React.useState(null); // { value, busy, error } 解锁弹层
  var fillS = React.useState(false); // 编辑时正在回填当前明文
  var fillPendingS = React.useState(null); // { row, retried } 锁定后要回填的那一条
  var delS = React.useState(null); // { row } 删除确认弹层
  // 所属凭据集弹窗：列表不再铺胶囊，改成操作列一枚按钮点开只读清单。
  var setsOfS = React.useState(null); // { row }
  // 未解锁守卫：锁定期间不请求列表；在途请求用序号作废，返回时若已锁定/已重载就丢弃。
  var guard = Lock.use({ api: api, C: C, React: React });
  var inflight = React.useState({ seq: 0 })[0];
  // 窄档判定与面板栈：窄档的明文、详情、锁层都走共享面板栈（宿主同一套焦点与返回键契约）。
  // 形态由宿主按 views[].display 的 compact 变体裁决，这里只读 variant，不量宽度。
  var compact = P.isCompactVariant(props.variant);
  var stage = Panel.useStage(React, h);
  // 详情抽屉的 render 闭包在 push 那一帧定型，行数据要读最新的这份引用。
  var activeRowRef = React.useRef(null);
  // 明文弹层与解锁重试都在共享模块里：凭据集详情页用的是同一份。
  var reveal = Reveal({
    api: api,
    C: C,
    React: React,
    h: h,
    stage: stage,
    narrow: compact,
    onError: function (text) { msgS[1](text); },
    onNotice: function (text) { msgS[1](text); },
    // 取明文时才撞上锁定：交给锁层（它固定在栈顶，任何弹层都盖不过去）。
    onLocked: function () { guard.refresh(); },
  });

  var rows = listS[0].rows;

  function load() {
    if (guard.locked) {
      listS[1]({ loading: false, rows: [], error: "" });
      return;
    }
    var seq = (inflight.seq += 1);
    listS[1](function (old) { return Object.assign({}, old, { loading: true }); });
    Promise.all([
      // 类型不走服务端 kind 参数：列表本来就全量返回（不分页），在渲染前按多选结果过滤，
      // 勾选/取消就立即生效，不会出现「请求带的是上一次筛选值」的晚一拍问题。
      // 将来若给凭据列表加分页，必须把这段过滤搬回服务端（listSecrets 的 kinds 数组）。
      C.call(api, "vault.secretList", { q: qS[0] }),
      C.call(api, "vault.status").catch(function () { return null; }),
      C.call(api, "vault.setList", {}).catch(function () { return { items: [] }; }),
    ]).then(function (r) {
      if (inflight.seq !== seq) return; // 已被锁定或重新加载，旧响应不许回填
      listS[1]({ loading: false, rows: (r[0] && (r[0].items || r[0].secrets)) || [], error: "" });
      statusS[1](r[1]);
      setsS[1]((r[2] && r[2].items) || []);
    }).catch(function (e) {
      if (inflight.seq !== seq) return;
      listS[1]({ loading: false, rows: [], error: C.errText(e) });
    });
  }

  /**
   * 窄档的搜索与类型筛选收进底部抽屉：主平面只留「一行标题 + 一个主操作」。
   * 抽屉里的输入与多选直接写同一份状态，点「应用」只负责重新取数并收起，不另存草稿，
   * 免得出现「抽屉关了筛选却没生效」的两套真值。
   */
  function openFilters() {
    stage.open({
      id: "vault-secret-filter",
      kind: "bottom",
      title: "搜索与筛选",
      dismissible: true,
      maskLabel: "关闭搜索与筛选",
      render: function () {
        return h("div", { className: "wbv-filter-sheet" },
          h(P.Input, {
            h: h,
            className: "wbv-search",
            placeholder: "搜索名称、备注或凭据集",
            "aria-label": "搜索凭据",
            "data-autofocus": "",
            value: qS[0],
            onChange: function (e) { qS[1](e.target.value); },
            onKeyDown: function (e) { if (e.key === "Enter") { load(); stage.close("vault-secret-filter"); } },
          }),
          h("div", { className: "wbv-filter-sheet-row" },
            h(SearchPicker, {
              h: h,
              React: React,
              mode: "multi",
              selectAll: true,
              label: "类型",
              title: "凭据类型",
              items: KIND_ITEMS,
              selected: pickedKinds,
              autoFocus: false,
              classes: { root: "wbv-filter", btn: "wbv-filter-btn", btnOn: "on", menu: "wbv-filter-menu" },
              texts: {
                all: "凭据类型",
                selected: "已选",
                clear: "清空",
                selectAll: "全选",
                searchPlaceholder: "搜索类型",
                empty: "没有可选类型",
                noMatch: "没有匹配的类型",
                noMore: "共 " + K.CREATABLE_KINDS.length + " 种类型",
              },
              onChange: function (next) { kindsS[1](next); },
            })));
      },
      footer: function () {
        return h("div", { className: "wbv-sheet-foot" },
          h(C.Btn, { h: h, onClick: load }, iconLabel(h, Refresh, "刷新", { short: true })),
          h(C.Btn, { h: h, onClick: function () { qS[1](""); load(); } }, "清空搜索"),
          h(C.Btn, {
            h: h,
            kind: "primary",
            onClick: function () { load(); stage.close("vault-secret-filter"); },
          }, "应用"));
      },
    });
  }

  // 锁定 -> 清空所有可能残留明文的展示面（列表、明文弹层、解锁弹层、编辑表单、删除确认）；
  // 解锁 -> 自动重载，用户不用手动点刷新。
  React.useEffect(function () {
    if (!guard.ready) return;
    inflight.seq += 1;
    if (guard.locked) {
      listS[1]({ loading: false, rows: [], error: "" });
      reveal.close();
      unlockS[1](null);
      delS[1](null);
      setsOfS[1](null);
      formS[1](emptyForm());
      editingS[1](false);
      showSecretS[1](false);
      fillPendingS[1](null);
      formS[1](emptyForm());
      msgS[1]("");
      return;
    }
    load();
  }, [guard.ready, guard.locked]);

  // 锁定态在窄档压一层不可关闭的全屏锁层：面板栈顶、Esc/遮罩/右滑都关不掉。
  // 宽档仍内联在视图里（overlay 在面板之上，不会被盖住）。
  React.useEffect(function () {
    if (!guard.ready) return;
    if (guard.locked && compact) {
      if (!stage.has("vault-gate")) {
        stage.open({
          id: "vault-gate",
          kind: "full",
          title: "保险箱已锁定",
          dismissible: false,
          mask: false,
          render: function () {
            return h(Lock.Gate, {
              h: h,
              React: React,
              C: C,
              api: api,
              error: guard.error,
              onUnlocked: function () { guard.refresh(); load(); },
            });
          },
        });
      }
    } else {
      stage.close("vault-gate");
    }
  }, [guard.ready, guard.locked, compact]);

  function startCreate() {
    formS[1](emptyForm());
    showSecretS[1](false);
    editingS[1](true);
    msgS[1]("");
  }

  function startEdit(row) {
    showSecretS[1](false);
    var meta = {};
    try { meta = JSON.parse(row.meta || "{}"); } catch (e) { meta = {}; }
    formS[1]({
      id: row.id,
      name: row.name,
      kinds: K.kindsOf(row),
      secret: "",
      note: noteOf(meta),
      multiline: meta.multiline === true,
    });
    editingS[1](true);
    msgS[1]("");
    fillSecret(row, false);
  }

  /**
   * 编辑时回填当前明文：面板不再玩「留空不轮换」，所以打开就得看到原值。
   * 取不到（会话超时被锁）时拉主口令框，解锁后重试一次；用户取消就关掉面板，
   * 不留下一个永远填不上明文的保存按钮。
   */
  function fillSecret(row, retried) {
    fillS[1](true);
    C.call(api, "vault.secretReveal", { id: row.id }).then(function (r) {
      fillS[1](false);
      // 只回填还没被改过的那一版，避免迟到的响应盖掉用户已经输入的明文。
      formS[1](function (old) {
        if (!old || old.id !== row.id || old.secret) return old;
        var filled = (r && r.secret) || "";
        // 老数据没有 meta.multiline：内容里已经带换行时按多行回填，否则保存会把换行压掉。
        var multi = old.multiline || /[\r\n]/.test(filled);
        return Object.assign({}, old, { secret: filled, multiline: multi });
      });
    }).catch(function (e) {
      fillS[1](false);
      var text = C.errText(e);
      if (isLockedText(text) && !retried) {
        fillPendingS[1]({ row: row, retried: true });
        askUnlock("保险箱已锁定，输入主口令后会自动回填当前明文。");
        return;
      }
      msgS[1]("没能读到当前明文：" + text);
    });
  }

  function closeForm() {
    editingS[1](false);
    showSecretS[1](false);
    fillPendingS[1](null);
    formS[1](emptyForm()); // 明文只活在这个面板里：关闭即清空
  }

  /** 服务端拒绝（锁定）时的原文，用来识别「要不要顺手弹解锁框」。 */
  function isLockedText(text) {
    return /保险箱已锁定|请先解锁/.test(String(text || ""));
  }

  function askUnlock(hint) {
    unlockS[1]({ value: "", busy: false, error: hint || "" });
  }

  function confirmUnlock() {
    var u = unlockS[0];
    if (!u || !u.value) return;
    unlockS[1](Object.assign({}, u, { busy: true, error: "" }));
    C.call(api, "vault.unlock", { passphrase: u.value }).then(function () {
      var p = fillPendingS[0];
      unlockS[1](null);
      msgS[1]("");
      fillPendingS[1](null);
      if (p) fillSecret(p.row, true);
      else if (editingS[0]) save(true);
      else load();
    }).catch(function (e) {
      unlockS[1](Object.assign({}, u, { busy: false, error: C.errText(e) }));
    });
  }

  /**
   * 保存凭据。
   *
   * 三条硬约定（都来自「保存后列表不新增」这个线上问题）：
   * 1. 锁定态必须当场说清楚，并给出解锁入口，不能点了保存什么都不发生；
   * 2. 写入成功后**无条件** load()，凭据集挂载失败只提示、不回滚、不跳过刷新；
   * 3. 失败时保留弹窗和用户输入，错误原文留在弹窗内。
   */
  function save(alreadyUnlocked) {
    var f = formS[0];
    if (!f.name.trim()) return msgS[1]("名称不能为空");
    if (!f.secret) return msgS[1]("请填写明文");
    if (!alreadyUnlocked && statusS[0] && statusS[0].locked) {
      msgS[1]("保险箱已锁定，请先解锁再保存");
      askUnlock("保险箱已锁定，输入主口令后会自动继续保存。");
      return;
    }
    busyS[1](true); msgS[1]("");
    var meta = {};
    var note = (f.note || "").trim();
    if (note) meta.note = note;
    // 多行只是内容格式标记，只有「文本」类型才写，避免其它类型被误标
    if (f.multiline && (f.kinds || []).indexOf("text") >= 0) meta.multiline = true;
    // create 的 payload 里不能出现 id 键：schema 是 additionalProperties:false，多带一个键就会被拒。
    var payload = {
      name: f.name.trim(),
      kinds: f.kinds,
      meta: meta,
    };
    payload.secret = f.secret; // 编辑也带明文：面板里就是当前值，保存即覆盖（重新加密写入）
    if (f.id) payload.id = f.id;
    var p = f.id
      ? C.call(api, "vault.secretUpdate", payload)
      : C.call(api, "vault.secretCreate", payload);
    p.then(function () {
      busyS[1](false); editingS[1](false); showSecretS[1](false); formS[1](emptyForm()); load();
    }).catch(function (e) {
      busyS[1](false);
      var text = C.errText(e);
      msgS[1](text);
      // 失败也要刷新：锁定状态和服务端对齐后，顶部才会出现解锁入口。
      load();
      if (isLockedText(text)) askUnlock("保险箱已锁定，输入主口令后会自动继续保存。");
    });
  }

  function remove(row) {
    delS[1]({ row: row });
  }

  function confirmRemove() {
    var d = delS[0];
    if (!d) return;
    busyS[1](true); msgS[1]("");
    C.call(api, "vault.secretDelete", { id: d.row.id }).then(function () {
      busyS[1](false); delS[1](null); load();
    }).catch(function (e) {
      busyS[1](false);
      msgS[1](C.errText(e));
    });
  }

  /** 所属凭据集弹窗：只读展示，不在这里增删（归属修改统一走凭据集页）。 */
  function openSets(row) {
    msgS[1]("");
    setsOfS[1]({ row: row });
  }

  function revealRow(row) {
    // 0.7.0 起只有主口令一种解锁因子：已解锁即可直接查看明文，不再二次验证。
    msgS[1]("");
    reveal.show(row);
  }

  // 凭据集索引：弹窗按名称排序列出凭据集名与条数（条数来自 setList 的 secretCount）。
  var setIndex = {};
  setsS[0].forEach(function (s) { setIndex[s.id] = { name: s.name, count: Number(s.secretCount || 0) }; });

  if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  if (guard.locked) {
    var gate = h("div", { className: "wbv wbv-gate-base" },
      h(Lock.Gate, {
        h: h,
        React: React,
        C: C,
        api: api,
        error: guard.error,
        onUnlocked: function () { guard.refresh(); load(); },
      }));
    return compact ? stage.host(gate) : gate;
  }

  var locked = statusS[0] && statusS[0].locked;
  var pickedKinds = kindsS[0] || [];
  var allKindsPicked = pickedKinds.length >= K.CREATABLE_KINDS.length;
  // 多值凭据按「任一命中」：与后端 kind 筛选（EXISTS ... kind = ?）的口径一致。
  var visibleRows = pickedKinds.length
    ? rows.filter(function (row) { return K.matchesKinds(row, pickedKinds); })
    : [];
  var filtered = Boolean(qS[0] || !allKindsPicked);
  var columns = [
    { key: "name", label: "名称" },
    { key: "kind", label: "类型", className: "wbv-c-kind" },
    { key: "note", label: "备注" },
    { key: "used", label: "最近使用", className: "wbv-c-used" },
    { key: "ops", label: "操作", align: "right" },
  ];

  function renderRow(row) {
    var meta = {};
    try { meta = JSON.parse(row.meta || "{}"); } catch (e) { meta = {}; }
    var sets = row.setIds || [];
    return h("tr", { key: row.id },
      h("td", null, h("div", { className: "wbv-cell-main" }, row.name), h("div", { className: "wbv-cell-sub" }, row.id)),
      h("td", { className: "wbv-c-kind", title: K.kindsText(K.kindsOf(row)) }, K.kindPills(h, K.kindsOf(row))),
      h("td", null, noteOf(meta) || "—"),
      h("td", { className: "wbv-c-used" }, C.fmtTime(row.lastUsedAt, lang)),
      h("td", null, h("div", { className: "wbv-actions" },
        h(C.Btn, { h: h, kind: "ghost", onClick: function () { revealRow(row); } }, iconLabel(h, Eye, "查看")),
        h(C.Btn, { h: h, kind: "ghost", onClick: function () { startEdit(row); } }, iconLabel(h, Pencil, "编辑")),
        // 凭据集信息改到操作列：一条凭据可能挂十几个凭据集，铺在列表里会把行高撑成好几行。
        h(C.Btn, {
          h: h,
          kind: "ghost",
          title: "查看所属凭据集",
          "aria-label": "查看所属凭据集",
          onClick: function () { openSets(row); },
        }, iconLabel(h, Folders, "所属凭据集")),
        h(C.Btn, { h: h, kind: "ghost wbv-delete", onClick: function () { remove(row); } }, iconLabel(h, Trash, "删除")))));
  }


  /**
   * 窄档：一行一条凭据，点整行进入详情抽屉（full），动作条放抽屉 footer。
   * 行内不再并排四个图标——那正是「主平面挤满多个入口」的老毛病。
   */
  function openRow(row) {
    activeRowRef.current = row;
    stage.open({
      id: "vault-secret-detail",
      kind: "full",
      title: "凭据详情",
      dismissible: true,
      maskLabel: "返回凭据列表",
      render: function () { return renderRowDetail(); },
      footer: function () { return renderRowFoot(); },
    });
  }

  function renderRowDetail() {
    var row = activeRowRef.current;
    if (!row) return null;
    var meta = {};
    try { meta = JSON.parse(row.meta || "{}"); } catch (e) { meta = {}; }
    return h(React.Fragment, null,
      h("div", { className: "wbv-detail-title" }, row.name),
      h("div", { className: "wbv-detail-meta" }, K.kindPills(h, K.kindsOf(row))),
      h("div", { className: "wbv-field" },
        h("span", { className: "wbv-field-label" }, "备注"),
        h("div", { className: "wbv-field-value" }, noteOf(meta) || "未填写")),
      h("div", { className: "wbv-field" },
        h("span", { className: "wbv-field-label" }, "最近使用"),
        h("div", { className: "wbv-field-value" },
          row.lastUsedAt ? C.fmtTime(row.lastUsedAt, lang) : "从未使用")),
      h("div", { className: "wbv-muted" },
        "明文不在这里铺开：点下方「查看明文」在独立抽屉里看，30 秒后自动隐藏。"));
  }

  function renderRowFoot() {
    var row = activeRowRef.current;
    if (!row) return null;
    return h("div", { className: "wbv-modal-foot" },
      h(C.Btn, { h: h, kind: "primary", onClick: function () { revealRow(row); } }, iconLabel(h, Eye, "查看明文")),
      h(C.Btn, { h: h, onClick: function () { startEdit(row); } }, iconLabel(h, Pencil, "编辑")),
      h(C.Btn, { h: h, onClick: function () { openSets(row); } }, iconLabel(h, Folders, "所属凭据集")),
      h(C.Btn, { h: h, kind: "danger", onClick: function () { remove(row); } }, iconLabel(h, Trash, "删除")));
  }

  /** 窄档卡片行：名称 + 一行副信息，点整行进详情抽屉。 */
  function renderCards(rowsToShow) {
    return h("div", { className: "wbv-cards" }, rowsToShow.map(function (row) {
      return h("button", {
        key: row.id,
        type: "button",
        className: "wbv-card-btn",
        onClick: function () { openRow(row); },
      }, h(P.CardRow, {
        h: h,
        rowId: row.id,
        title: row.name,
        badges: K.kindPills(h, K.kindsOf(row)),
        meta: "最近使用 " + (row.lastUsedAt ? C.fmtTime(row.lastUsedAt, lang) : "从未使用"),
      }));
    }));
  }

  return stage.host(h("div", { className: "wbv" },
    reveal.view,
    h(P.PageHead, {
      h: h,
      count: listS[0].loading ? "" : visibleRows.length + " 条凭据",
      // 窄档页头只留「一个入口 + 一个主操作」：搜索与类型筛选进底部抽屉，
      // 刷新也一并收进去——主平面上不许再出现第二行工具条。
      actions: compact
        ? [
            h(C.Btn, { h: h, key: "filter", onClick: openFilters }, iconLabel(h, SearchIcon, "搜索与筛选")),
            locked ? h(C.Btn, { h: h, key: "unlock", kind: "primary", onClick: function () { askUnlock(""); } }, iconLabel(h, Unlock, "解锁", { short: true })) : null,
            h(C.Btn, { h: h, key: "create", kind: "primary", onClick: startCreate }, iconLabel(h, Plus, "新增凭据", { short: true })),
          ]
        : [
            h(C.Btn, { h: h, key: "refresh", onClick: load }, iconLabel(h, Refresh, "刷新", { short: true })),
            locked ? h(C.Btn, { h: h, key: "unlock", kind: "primary", onClick: function () { askUnlock(""); } }, iconLabel(h, Unlock, "解锁", { short: true })) : null,
            h(C.Btn, { h: h, key: "create", kind: "primary", onClick: startCreate }, iconLabel(h, Plus, "新增凭据", { short: true })),
          ],
    }),
    compact
      ? null
      : h(P.Toolbar, { h: h },
        h(P.Input, {
          h: h,
          className: "wbv-search",
          placeholder: "搜索名称、备注或凭据集",
          "aria-label": "搜索凭据",
          value: qS[0],
          onChange: function (e) { qS[1](e.target.value); },
          onKeyDown: function (e) { if (e.key === "Enter") load(); },
        }),
        h(SearchPicker, {
          h: h,
          React: React,
          mode: "multi",
          selectAll: true,
          label: "类型",
          title: "凭据类型",
          items: KIND_ITEMS,
          selected: pickedKinds,
          autoFocus: false,
          classes: { root: "wbv-filter", btn: "wbv-filter-btn", btnOn: "on", menu: "wbv-filter-menu" },
          texts: {
            all: "凭据类型",
            selected: "已选",
            clear: "清空",
            selectAll: "全选",
            searchPlaceholder: "搜索类型",
            empty: "没有可选类型",
            noMatch: "没有匹配的类型",
            noMore: "共 " + K.CREATABLE_KINDS.length + " 种类型",
          },
          onChange: function (next) { kindsS[1](next); },
        }),
        h("span", { className: "wbv-toolbar-tail" })),

    locked
      ? h(N.Notice, { h: h, kind: "error", text: "保险箱已锁定：新增、编辑和查看明文都需要先用主口令解锁。点右上角「解锁」，或直接保存时按提示解锁。" })
      : null,
    h(N.Notice, { h: h, kind: "error", text: listS[0].error || msgS[0] }),

    listS[0].loading
      ? h(C.Empty, { h: h, text: "读取中…" })
      : !pickedKinds.length
        ? h(P.EmptyState, {
            h: h,
            icon: GLYPHS["tag"],
            title: "未选择类型",
            hint: "类型筛选里至少要勾选一种类型；点「全选」可以恢复显示全部凭据。",
          })
        : visibleRows.length === 0
          ? h(P.EmptyState, {
              h: h,
              icon: filtered ? GLYPHS["search"] : KeyIcon,
              title: filtered ? "没有匹配的凭据" : "还没有凭据",
              hint: filtered
                ? "换个关键词或类型试试。"
                : "新增一条后，把它加入凭据集；站点账号会自动用账号 id 作为凭据集名，并把登录名写进账号。",
            },
              filtered ? null : h(C.Btn, { h: h, kind: "primary", onClick: startCreate }, iconLabel(h, Plus, "新增凭据", { short: true })))
          : compact
            ? renderCards(visibleRows)
            : h(P.DataTable, { h: h, label: "凭据列表", columns: columns, rows: visibleRows, renderRow: renderRow }),

    editingS[0] ? renderSecretForm({
      h: h,
      React: React,
      formS: formS,
      showSecretS: showSecretS,
      fillS: fillS,
      busyS: busyS,
      msgS: msgS,
      save: save,
      closeForm: closeForm,
    }) : null,

    D.renderUnlock({
      h: h,
      React: React,
      unlockS: unlockS,
      fillPendingS: fillPendingS,
      closeForm: closeForm,
      confirmUnlock: confirmUnlock,
      msgS: msgS,
    }),

    D.renderSetsOf({ h: h, React: React, setsOfS: setsOfS, setIndex: setIndex }),

    D.renderDelete({ h: h, React: React, delS: delS, busyS: busyS, confirmRemove: confirmRemove })));
};

/** 备注：新数据统一用 meta.note；旧数据回退「用户名 · URL」。 */
function noteOf(meta) {
  if (!meta) return "";
  if (meta.note) return String(meta.note);
  return [meta.username, meta.url].filter(Boolean).join(" · ");
}

function emptyForm() {
  return { id: "", name: "", kinds: ["password"], secret: "", note: "", multiline: false };
}

module.exports.noteOf = noteOf;
