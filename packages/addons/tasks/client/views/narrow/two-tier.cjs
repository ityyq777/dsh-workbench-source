// 520–759：双层列表。第一层是分组（分段卡），第二层是带摘要的行。
//
// 这一档多出来的宽度不用来开第二栏——520 宽分两栏每栏不到 260，标题必换行、日期必省略，
// 比单栏更难读。宽度用在「一行里多说一句」：剩余天数、优先级、标签数、工作区数都在行内，
// 每个分组还能就地新建到该段（今天的 + 就是今天到期的任务）。
"use strict";

var G = require("../../../../lib/gestures.cjs");

module.exports = function createTwoTierFlow(deps) {
  var React = deps.React;
  var h = React.createElement;
  var Icon = deps.Icon;
  var SEC = require("./sections.cjs");
  var kit = require("./flow-kit.cjs")(deps);

  function TwoTierFlow(props) {
    var m = props.model;
    var lang = props.lang === "en" ? "en" : "zh";
    var flow = kit.useFlow(m, lang);
    var t = flow.t;
    var screen = flow.screenNode();
    var scrollRef = React.useRef ? React.useRef(null) : { current: null };

    G.useEdgeSwipeBack(React, {
      enabled: !!(flow.screen || flow.panels.depth),
      onBack: flow.back,
      ignoreSelector: "[data-no-swipe-back],.wbn-chips,.wbn-actions",
    });
    React.useEffect(function () {
      if (flow.screen) return;
      var el = scrollRef.current;
      if (el) el.scrollTop = flow.nav.scrollOf("flow");
    }, [flow.screen]);

    /** 分组卡：段头（名称/计数/该段新建） + 摘要行。 */
    function renderGroups() {
      var records = (m.data && m.data.records) || [];
      if (!records.length) return h("p", { className: "wbn-hint" }, t.noTask);
      return SEC.bucketize(records).map(function (group) {
        var open = flow.nav.isOpen(group.id);
        var seed = group.id === "today" ? SEC.todayISO() : group.id === "week" ? SEC.addDays(7) : "";
        return h(
          "section",
          { key: group.id, className: "wbn-card-group", "data-section": group.id },
          h(
            "div",
            { className: "wbn-group-head" },
            h(
              "button",
              {
                type: "button",
                className: "wbn-sec-head",
                "aria-expanded": open ? "true" : "false",
                "data-wb-action": "toggle-section-" + group.id,
                onClick: function () { flow.nav.toggleSection(group.id); },
              },
              h("span", { className: "wbn-sec-name" }, t[group.id]),
              h("span", { className: "wbn-sec-count" }, group.count),
              h(Icon, { name: open ? "up" : "down", size: 14 })
            ),
            h(
              "button",
              {
                type: "button",
                className: "wbn-icon",
                "aria-label": t.newTask + " · " + t[group.id],
                onClick: function () {
                  flow.openCompose("create");
                  if (seed) flow.nav.saveDraft({ targetDate: seed });
                },
              },
              h(Icon, { name: "plus", size: 15 })
            )
          ),
          open
            ? h(
                "div",
                { className: "wbn-group-body" },
                group.tasks.map(function (task) {
                  return h(flow.rows.CompactRow, {
                    key: String(task.id),
                    task: task,
                    lang: lang,
                    gap: SEC.dayGap(task.targetDate),
                    t: t,
                    // 520–759 与 ≤519 一致：行内不放勾选框，完成走长按菜单/详情页。
                    checkable: false,
                    selectionMode: m.selectionMode,
                    checked: m.selectedIds ? m.selectedIds.has(String(task.id)) : false,
                    onOpen: flow.openDetail,
                    onToggle: flow.toggle,
                    onCheck: function (target) { m.toggleSelect(target.id); },
                    onMenu: flow.openMenu,
                  });
                })
              )
            : null
        );
      });
    }

    var main = screen
      ? screen
      : h(
          "div",
          { className: "wbn-screen", "data-wb-screen": "flow" },
          flow.topbarNode(),
          h(
            "div",
            {
              className: "wbn-scroll",
              ref: scrollRef,
              onScroll: function (event) { flow.nav.saveScroll("flow", event.currentTarget.scrollTop); },
            },
            h("div", { className: "wbn-groups" }, renderGroups())
          ),
          flow.footerNode()
        );

    return flow.host(
      h("div", { className: "wbn-root wbn-two-tier", "data-wb-layout": "compact" }, main, flow.quickNode(), flow.overlaysNode())
    );
  }

  return TwoTierFlow;
};
