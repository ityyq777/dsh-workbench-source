"use strict";
/**
 * 插件页窄档的展示件：单列卡片、详情抽屉、筛选整屏。
 *
 * 为什么卡片里只有「详情」一个动作：窄屏一卡多按钮必然挤成两行；升级/重试/复制这类
 * 需要选择版本、看原因的动作全部收进底部详情面板，动作不丢，卡面只留「一卡一条主路径」。
 *
 * 启停开关只读：宿主没有 host.addons.enable/disable，开关必须 disabled 并把原因写在旁边，
 * 不能先翻本地状态再假装成功（见 docs/specs/narrow/host-pages.md 的实现风险 R2）。
 */
var CL = require("../../addons/lib/card-list.cjs");
var SW = require("../../addons/lib/switch.cjs");
var DS = require("../../addons/lib/dropdown-select.cjs");
var pickTitle = require("./title-text.cjs").pickTitle;
var M = require("./addons-model.cjs");

/** 卡面状态点：tone 只取 ok/warn/error/muted，颜色由主题 token 给。 */
function dotOf(row, live, t) {
  var status = M.statusOf(row, live || {}, t);
  if (status.tone) return { tone: status.tone };
  if (row.update && row.update.package) return { tone: "muted" };
  return { tone: "ok" };
}

/** 来源一行文案：有问题先说问题，其次 npm 包名，最后才是「本地安装」。 */
function sourceText(row, t) {
  if (row.problem) return t("plugins_problem") + "：" + row.problem;
  if (row.update && row.update.package) return "npm · " + row.update.package;
  if (row.local) return t("plugins_local");
  return t("plugins_no_source");
}

/**
 * 单卡渲染器：deps 只需 {h, React, t, lang, model}，返回 renderItem 用的函数。
 * 一卡只放「名称+版本徽标 / 来源 / 状态 / 详情」四块，不塞表格字段。
 */
function cardRenderer(deps) {
  var h = deps.h;
  var t = deps.t;
  var model = deps.model;
  return function renderCard(row) {
    var live = model.rows[row.id] || {};
    var status = M.statusOf(row, live, t);
    var failed = M.isFailed(row);
    var checked = Boolean(row.installed) && !failed;
    // 状态行 + 只读开关：开关禁用原因写在 aria/title 里，同时卡片正文给一行提示。
    var body = h("div", { className: "wbh-addon-body", key: "body" }, [
      h("div", { className: "wbh-addon-state", key: "state" }, [
        h("span", {
          key: "text",
          className: "wbh-addon-status" + (status.tone ? " wbh-tone-" + status.tone : ""),
          title: status.detail,
          "data-addon-status": row.id,
        }, status.text || "—"),
        h(SW.Switch, {
          key: "sw",
          h: h,
          checked: checked,
          disabled: true,
          showState: false,
          label: t("addons_switch_label"),
          title: t("addons_switch_pending"),
          ariaLabel: t("addons_switch_label"),
        }),
      ]),
      failed && (row.error || (row.migration && row.migration.error))
        ? h("div", { className: "wbh-addon-error", key: "err", role: "alert" }, row.error || row.migration.error)
        : null,
      h("div", { className: "wbh-addon-note", key: "note" }, t("addons_switch_pending")),
    ]);
    return h(CL.Card, {
      h: h,
      density: deps.density || "D1",
      title: pickTitle(row.title, deps.lang) || row.id,
      meta: [row.id + " · " + sourceText(row, t)],
      badges: [{ key: "v", label: "v" + (row.version || "—") }],
      dot: dotOf(row, live, t),
      body: body,
      // Card 把 actions 直接当 React 子节点渲染，这里必须给真元素；给 {key,label,onClick}
      // 描述对象会触发 React #31（整页白屏）。
      actions: [h("button", {
        key: "detail", type: "button", className: "wbcard-btn",
        onClick: function (event) { if (event && event.stopPropagation) event.stopPropagation(); deps.openDetail(row); },
      }, t("addons_detail"))],
      onClick: function () { deps.openDetail(row); },
    });
  };
}

/** 详情抽屉的正文：版本、来源、状态、重启要求、复制安装命令，动作与宽档表格一致。 */
function AddonDetail(props) {
  var h = props.h;
  var React = props.React;
  var t = props.t;
  var model = props.model;
  var row = props.row;
  var live = model.rows[row.id] || {};
  var status = M.statusOf(row, live, t);
  var busy = M.isBusy(live);
  var failed = M.isFailed(row);
  var copiedS = React.useState("");
  var copied = copiedS[0], setCopied = copiedS[1];
  var actions = [];
  if (failed) {
    actions.push(h("button", {
      key: "retry", type: "button", className: "wbh-btn primary", disabled: busy,
      onClick: function () { model.retryMigrationOne(row); },
    }, live.busy === "migrating" ? t("migration_retrying") : t("plugins_retry")));
    actions.push(h("button", {
      key: "export", type: "button", className: "wbh-btn", disabled: busy,
      onClick: function () { model.exportDomainOne(row); },
    }, live.busy === "exporting" ? t("migration_exporting") : t("migration_export")));
  }
  if (row.update && model.supported) {
    actions.push(h("button", {
      key: "check", type: "button", className: "wbh-btn", disabled: busy,
      onClick: function () { model.checkOne(row); },
    }, live.busy === "checking" ? t("plugins_checking") : t("plugins_check")));
    if (live.versions && live.versions.length && live.canSwitch !== false) {
      actions.push(h(DS.Select, {
        key: "vsel",
        className: "wbh-select",
        "aria-label": t("plugins_versions"),
        value: live.pick || live.versions[0],
        disabled: busy,
        onChange: function (e) { model.setRow(row.id, { pick: e.target.value }); },
        children: live.versions.map(function (version) {
          var current = version === row.installed;
          return h("option", { value: version, key: version }, current ? version + " · " + t("plugins_current") : version);
        }),
      }));
      actions.push(h("button", {
        key: "install", type: "button", className: "wbh-btn primary",
        disabled: busy || (live.pick || live.versions[0]) === row.installed,
        onClick: function () { model.installOne(row, live.pick || live.versions[0]); },
      }, live.busy === "installing" ? t("plugins_installing") : t("plugins_switch")));
    }
  }
  return h("div", { className: "wbh-detail" }, [
    h("div", { className: "wbh-kv", key: "kv" }, [
      h("div", { className: "wbh-kv-row", key: "id" }, [
        h("span", { className: "wbh-kv-name" }, "id"),
        h("span", { className: "wbh-kv-value wbh-mono" }, row.id),
      ]),
      h("div", { className: "wbh-kv-row", key: "ver" }, [
        h("span", { className: "wbh-kv-name" }, t("plugins_col_version")),
        h("span", { className: "wbh-kv-value wbh-mono" }, (row.version || "—") + " / " + (row.installed || t("plugins_not_installed"))),
      ]),
      h("div", { className: "wbh-kv-row", key: "src" }, [
        h("span", { className: "wbh-kv-name" }, t("plugins_col_source")),
        h("span", { className: "wbh-kv-value" }, sourceText(row, t)),
      ]),
      h("div", { className: "wbh-kv-row", key: "status" }, [
        h("span", { className: "wbh-kv-name" }, t("plugins_col_status")),
        h("span", {
          className: "wbh-kv-value" + (status.tone ? " wbh-tone-" + status.tone : ""),
          "data-addon-status": "detail",
        }, status.text || "—"),
      ]),
    ]),
    status.detail ? h("div", { className: "wbh-note", key: "detail", role: "alert" }, status.detail) : null,
    h("div", { className: "wbh-hint", key: "restart" }, t("addons_restart_hint")),
    row.command
      ? h("div", { className: "wbh-detail-cmd", key: "cmd" }, [
        h("code", { className: "wbh-mono", key: "code" }, row.command),
        h("button", {
          key: "copy", type: "button", className: "wbh-btn",
          onClick: function () {
            model.copyText(row.command).then(function () { setCopied(t("addons_copied")); })
              .catch(function () { setCopied(t("plugins_copy_failed")); });
          },
        }, copied || t("addons_copy_cmd")),
      ])
      : null,
    h("div", { className: "wbh-btn-row", key: "actions" }, actions),
    h("div", { className: "wbh-hint", key: "esc" }, t("addons_detail_close_hint")),
  ]);
}

/** 底部详情面板描述符：壳只负责 push，内容与动作都在这里。 */
function detailPanel(deps, row) {
  var h = deps.h;
  return {
    id: "addon-detail:" + row.id,
    kind: "bottom",
    height: "large",
    title: deps.t("addons_detail_title"),
    subtitle: pickTitle(row.title, deps.lang) || row.id,
    render: function (ctx) {
      return h(AddonDetail, {
        h: h, React: deps.React, t: deps.t, lang: deps.lang, model: deps.model,
        row: row, close: ctx && ctx.close,
      });
    },
  };
}

/** 筛选整屏：搜索框 + 三个筛选 chip，命中数写在 chip 上。 */
function filtersPanel(deps) {
  var h = deps.h;
  var model = deps.model;
  var t = deps.t;
  function chip(key, label, count) {
    var on = model.filter === key;
    return h("button", {
      key: key, type: "button", role: "radio", "aria-checked": on ? "true" : "false",
      className: "wbh-chip-btn" + (on ? " on" : ""),
      onClick: function () { model.setFilter(key); },
    }, label + (count !== undefined ? " · " + count : ""));
  }
  return {
    id: "addons-filters",
    kind: "full",
    title: t("addons_filters"),
    render: function (ctx) {
      return h("div", { className: "wbh-filter-sheet" }, [
        h("div", { className: "wbh-filter-group", key: "q" }, [
          h("label", { className: "wbh-filter-head", key: "l", htmlFor: "wbh-addons-search" }, t("addons_search")),
          h("input", {
            key: "i", id: "wbh-addons-search", className: "wbh-input", type: "search",
            value: model.query, autoComplete: "off",
            onChange: function (e) { model.setQuery(e.target.value); },
          }),
        ]),
        h("div", { className: "wbh-filter-group", key: "f", role: "radiogroup", "aria-label": t("addons_filters") }, [
          chip("all", t("addons_filter_all"), model.counts.all),
          chip("updates", t("addons_filter_updates"), model.counts.updates),
          chip("problems", t("addons_filter_problems"), model.counts.problems),
        ]),
        h("div", { className: "wbh-filter-actions", key: "a" }, [
          h("button", { key: "clear", type: "button", className: "wbh-btn", onClick: function () { model.setQuery(""); model.setFilter("all"); } }, t("plugins_clear")),
          h("button", { key: "done", type: "button", className: "wbh-btn primary", onClick: function () { if (ctx && ctx.close) ctx.close(); } }, t("plugins_done")),
        ]),
      ]);
    },
  };
}

/** 顶部通知条：错误与「已复制命令」都走这里，不弹 alert。 */
function noticeBar(jsx, notice) {
  if (!notice || !notice.text) return null;
  var kind = notice.kind === "ok" ? "ok" : notice.kind === "warn" ? "warn" : notice.kind === "error" ? "error" : "info";
  return jsx.jsxs("div", { className: "wbh-note wbh-note-" + kind, role: "status", children: [
    jsx.jsx("span", { children: notice.text }),
    notice.command ? jsx.jsx("code", { className: "wbh-mono wbh-block", children: notice.command }) : null,
  ] });
}


/**
 * 三档窄壳共用的顶栏：标题 + 「筛选」+ 主操作「检查更新」。
 * 搜索与筛选合成一个整屏（filtersPanel），顶栏只留一个入口，避免窄屏顶栏堆三个图标按钮。
 */
function header(deps, model) {
  var h = deps.h;
  var t = deps.t;
  var Parts = require("./home-parts.cjs");
  return Parts.topBar(h, {
    title: t("tab_addons"),
    subtitle: model.supported ? null : undefined,
    // 窄档顶栏四槽的第一槽：宿主页没有关闭面板的 layout API，只能给「返回首页」。
    onBack: deps.onBack || null,
    backLabel: t("back_home"),
    actions: [
      { key: "filters", icon: "search", label: t("addons_filters"), onPress: function () { model.store.push(filtersPanel(deps)); } },
      {
        key: "check", icon: "check", label: t("plugins_check_all"), primary: true,
        onPress: function () { model.checkAll(); },
      },
    ],
  });
}

/** 顶部统计条（紧凑档与 pad 用）：总数、可升级数，与宽档表格上方的口径一致。 */
function statsBar(jsx, model, t) {
  return jsx.jsxs("div", { className: "wbh-addons-stats", children: [
    jsx.jsxs("span", { className: "wbh-addons-stat", children: [jsx.jsx("b", { children: String(model.counts.all) }), t("plugins_stat_total")] }),
    model.supported
      ? jsx.jsxs("span", { className: "wbh-addons-stat", children: [jsx.jsx("b", { children: String(model.counts.updates) }), t("plugins_stat_updatable")] })
      : null,
    jsx.jsx("span", { className: "wbh-grow" }),
    jsx.jsxs("span", { className: "wbh-hint", children: [model.filter === "all" ? t("addons_filter_all") : model.filter === "updates" ? t("addons_filter_updates") : t("addons_filter_problems"), model.query ? " · " + model.query : ""] }),
  ] });
}

/** 离线/不支持更新时的静态条：窄档一条就够，不做弹层。 */
function offlineBar(jsx, model, t) {
  if (model.supported) return null;
  return jsx.jsx("div", { className: "wbh-note", role: "status", children: t("addons_offline") });
}

module.exports = {
  header: header,
  statsBar: statsBar,
  offlineBar: offlineBar,
  cardRenderer: cardRenderer,
  detailPanel: detailPanel,
  filtersPanel: filtersPanel,
  noticeBar: noticeBar,
  AddonDetail: AddonDetail,
  sourceText: sourceText,
  dotOf: dotOf,
};
