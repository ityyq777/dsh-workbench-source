// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-tags",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// wb-shared:stats-charts
var require_stats_charts = __commonJS({
  "wb-shared:stats-charts"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Astats-charts \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "stats-charts")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 stats-charts\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["stats-charts"];
  }
});

// packages/addons/tags/client/stats/charts.cjs
var require_charts = __commonJS({
  "packages/addons/tags/client/stats/charts.cjs"(exports2, module2) {
    "use strict";
    var lib = require_stats_charts();
    var EXTRA_STYLES = [
      ".@-ghost{appearance:none;border:1px solid var(--wb-border);background:var(--wb-card);color:var(--wb-muted);border-radius:8px;font-size:12px;padding:6px 10px;cursor:pointer}",
      ".@-ghost:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
      // wide：左 Top 榜 + 右统计两栏；mid/compact/narrow 的壳会把正文改成单列流。
      ".@-stats-columns{display:flex;gap:12px;align-items:flex-start}",
      ".@-top-column{flex:0 0 32%;min-width:0}.@-stats-main{flex:1;min-width:0}",
      ".@-top-scroll{max-height:min(64vh,720px);overflow-y:auto;overscroll-behavior:contain}",
      ".@-top-head,.@-top-row{display:grid;grid-template-columns:28px minmax(0,1fr) 44px;gap:6px;align-items:center;height:28px;box-sizing:border-box;font-size:12px;text-align:left}",
      ".@-top-head{position:sticky;top:0;z-index:1;background:var(--wb-card);color:var(--wb-muted);border-bottom:1px solid var(--wb-border)}",
      ".@-top-row{appearance:none;width:100%;padding:0;border:0;background:transparent;color:inherit;cursor:pointer;font-family:inherit}",
      ".@-top-row:hover{background:var(--wb-surface)}.@-top-row:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
      ".@-top-name{position:relative;min-width:0;height:24px;line-height:24px}.@-top-label{position:relative;display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".@-top-fill{position:absolute;left:0;top:3px;bottom:3px;border-radius:3px;background:color-mix(in srgb,var(--wb-accent) 14%,transparent)}",
      ".@-top-rank{color:var(--wb-muted);font-variant-numeric:tabular-nums}.@-top-count{text-align:right;font-variant-numeric:tabular-nums}",
      ".@-stats-main>.@-span-6:first-child{grid-column:span 12}",
      ".@-leg-note{font-style:normal;font-size:11px;color:var(--wb-muted);margin-left:2px}",
      // ghost 按钮在本页沿用原inline-block外观，避免基件的 inline-flex 改变基线对齐。
      ".@-ghost{display:inline-block}",
      // KPI 列数由壳传类名决定（wide/mid 4 列，compact/narrow 2 列），覆盖基件 ≤899 的兜底两列。
      ".@-kpis-4{grid-template-columns:repeat(4,minmax(0,1fr))}",
      ".@-kpis-2{grid-template-columns:repeat(2,minmax(0,1fr))}",
      // 单列流：mid/compact/narrow 的正文容器改为竖向排列（结构规则只写在壳根类名上）。
      ".wbg-stats-mid .wbg-stats-flow,.wbg-stats-compact .wbg-stats-flow,.wbg-stats-narrow .wbg-stats-flow{display:flex;flex-direction:column}",
      ".wbg-stats-mid .wbg-top-card,.wbg-stats-compact .wbg-top-card,.wbg-stats-narrow .wbg-top-card{min-width:0}",
      // ≤519：Top 榜卡内滚收紧到 min(48vh,420px)（69 §3.3）。
      ".wbg-stats-narrow .wbg-top-scroll{max-height:min(48vh,420px)}",
      // 像素细节（字号/内边距/名称折行）走容器查询，不含结构开关。
      ":where([data-wb-lt600]) .wbg-stats .wbg-scard{padding:12px}",
      ":where([data-wb-lt600]) .wbg-stats .wbg-ctitle{font-size:12.5px}",
      ":where([data-wb-lt600]) .wbg-stats .wbg-table th,:where([data-wb-lt600]) .wbg-stats .wbg-table td{padding-left:6px;padding-right:6px}",
      ":where([data-wb-lt600]) .wbg-stats .wbg-date{width:104px}",
      ":where([data-wb-lt600]) .wbg-stats .wbg-c-name{white-space:normal;overflow-wrap:anywhere;word-break:break-word}"
    ];
    module2.exports = {
      colors: lib.colors,
      makeCharts: function(prefix) {
        return lib.makeCharts(prefix, { styles: EXTRA_STYLES, showNote: true });
      }
    };
  }
});

// packages/addons/tags/client/stats/bus.cjs
var require_bus = __commonJS({
  "packages/addons/tags/client/stats/bus.cjs"(exports2, module2) {
    "use strict";
    function create(initial) {
      var state = initial;
      var listeners = [];
      return {
        get: function() {
          return state;
        },
        set: function(patch) {
          var next = typeof patch === "function" ? patch(state) : Object.assign({}, state, patch);
          if (next === state) return state;
          state = next;
          listeners.slice().forEach(function(fn) {
            try {
              fn(state);
            } catch (e) {
              console.error("[tags-stats-store] \u8BA2\u9605\u8005\u629B\u9519", e);
            }
          });
          return state;
        },
        subscribe: function(fn) {
          if (typeof fn !== "function") return function() {
          };
          listeners.push(fn);
          return function() {
            var i = listeners.indexOf(fn);
            if (i >= 0) listeners.splice(i, 1);
          };
        }
      };
    }
    function useSnapshot(React2, bus) {
      var pair = React2.useState(0);
      var bump = pair[1];
      React2.useEffect(function() {
        return bus.subscribe(function() {
          bump(function(n) {
            return n + 1;
          });
        });
      }, [bus]);
      return bus.get();
    }
    module2.exports = { create, useSnapshot };
  }
});

// wb-shared:config-client
var require_config_client = __commonJS({
  "wb-shared:config-client"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Aconfig-client \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "config-client")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 config-client\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["config-client"];
  }
});

// packages/addons/tags/client/stats/store.cjs
var require_store = __commonJS({
  "packages/addons/tags/client/stats/store.cjs"(exports2, module2) {
    "use strict";
    var busLib = require_bus();
    var configClient = require_config_client();
    var RANGES = ["7d", "30d", "90d", "365d", "all"];
    var CFG_FALLBACK = { "stats.range": "30d", "stats.top": 10, "stats.showKpi": true };
    var EVENTS = ["tags-changed", "tasks-changed", "sites-changed", "storage-changed"];
    function seed() {
      return {
        ready: false,
        cfg: CFG_FALLBACK,
        range: "30d",
        rangePinned: false,
        custom: null,
        data: null,
        error: "",
        loading: true
      };
    }
    var bus = busLib.create(seed());
    var runtime = { api: null, seq: 0, cfgLoading: false, off: null, timer: null, pending: false, visBound: false };
    function get() {
      return bus.get();
    }
    function subscribe(fn) {
      return bus.subscribe(fn);
    }
    function rangeOf(cfg) {
      var value = cfg && cfg["stats.range"];
      return RANGES.indexOf(value) >= 0 ? value : "30d";
    }
    function topOf(cfg) {
      var n = Math.floor(Number(cfg && cfg["stats.top"]));
      if (!(n >= 5)) n = 10;
      if (n > 100) n = 100;
      return n;
    }
    function loadConfig() {
      var api = runtime.api;
      if (!api || runtime.cfgLoading) return;
      runtime.cfgLoading = true;
      configClient.readConfig(api, "tags", CFG_FALLBACK, 0).then(function(values) {
        runtime.cfgLoading = false;
        var cfg = values || CFG_FALLBACK;
        var patch = { ready: true, cfg };
        if (!get().rangePinned) patch.range = rangeOf(cfg);
        bus.set(patch);
        load(false);
      }, function() {
        runtime.cfgLoading = false;
        bus.set({ ready: true, cfg: CFG_FALLBACK });
        load(false);
      });
    }
    function load(silent) {
      var api = runtime.api;
      if (!api || typeof api.call !== "function") return Promise.resolve();
      var state = get();
      var custom = state.custom || {};
      var from = custom.from || "";
      var to = custom.to || "";
      var complete = !!(from && to && from <= to);
      if ((from || to) && !complete) return Promise.resolve();
      var id = ++runtime.seq;
      if (!silent) bus.set({ loading: true });
      var args = { top: topOf(state.cfg), topTagsLimit: 100 };
      if (complete) {
        args.from = from;
        args.to = to;
      } else {
        args.range = state.range;
      }
      return Promise.resolve(api.call("tags.statsReport", args)).then(function(r) {
        return r && r.result !== void 0 ? r.result : r;
      }).then(function(data) {
        if (id === runtime.seq) bus.set({ data, error: "", loading: false });
      }).catch(function(e) {
        if (id === runtime.seq) bus.set({ error: String(e && e.message || e || "load failed"), loading: false });
      });
    }
    function schedule() {
      if (runtime.timer) clearTimeout(runtime.timer);
      runtime.timer = setTimeout(function() {
        runtime.timer = null;
        load(true);
      }, 800);
    }
    function bind(api) {
      if (typeof api.subscribe === "function") {
        runtime.off = api.subscribe(function(payload) {
          var event = payload && payload.event;
          if (EVENTS.indexOf(event) < 0) return;
          if (typeof document !== "undefined" && document.visibilityState && document.visibilityState !== "visible") {
            runtime.pending = true;
            return;
          }
          schedule();
        });
      }
      if (typeof document !== "undefined" && !runtime.visBound) {
        runtime.visBound = true;
        document.addEventListener("visibilitychange", function() {
          if (document.visibilityState === "visible" && runtime.pending) {
            runtime.pending = false;
            schedule();
          }
        });
      }
    }
    function unbind() {
      if (typeof runtime.off === "function") runtime.off();
      runtime.off = null;
      if (runtime.timer) clearTimeout(runtime.timer);
      runtime.timer = null;
    }
    function ensure(api) {
      if (!api || typeof api.call !== "function") return;
      if (runtime.api !== api) {
        runtime.api = api;
        unbind();
        bus.set({ data: null, error: "", loading: true });
        bind(api);
        loadConfig();
        return;
      }
      if (!get().ready) {
        loadConfig();
        return;
      }
      if (!get().data && !get().loading && !get().error) load(false);
    }
    function refresh() {
      return load(false);
    }
    function setRange(key) {
      bus.set({ range: RANGES.indexOf(key) >= 0 ? key : "30d", rangePinned: true, custom: null });
      return load(false);
    }
    function setCustom(next) {
      var from = next && next.from || "";
      var to = next && next.to || "";
      bus.set({ custom: { from, to } });
      if (!from && !to || from && to && from <= to) return load(false);
      return Promise.resolve();
    }
    function clearCustom() {
      bus.set({ custom: null });
      return load(false);
    }
    function reset() {
      unbind();
      runtime.api = null;
      runtime.seq = 0;
      runtime.cfgLoading = false;
      runtime.pending = false;
      bus.set(seed());
    }
    function useSnapshot(React2) {
      return busLib.useSnapshot(React2, bus);
    }
    module2.exports = {
      RANGES,
      CFG_FALLBACK,
      bus,
      get,
      subscribe,
      ensure,
      load,
      refresh,
      setRange,
      setCustom,
      clearCustom,
      reset,
      topOf,
      rangeOf,
      useSnapshot
    };
  }
});

// packages/addons/tags/client/stats/spec.cjs
var require_spec = __commonJS({
  "packages/addons/tags/client/stats/spec.cjs"(exports2, module2) {
    "use strict";
    var SPEC = {
      wide: {
        key: "wide",
        shellClass: "wbg-stats-wide",
        layout: "two",
        kpiClass: "wbg-kpis wbg-kpis-4",
        histHeight: 0,
        trendHeight: 0,
        donutLegendBottom: false,
        staleCols: ["name", "count", "lastUsedAt"],
        recentCols: ["name", "count", "lastUsedAt"]
      },
      mid: {
        key: "mid",
        shellClass: "wbg-stats-mid",
        layout: "flow",
        kpiClass: "wbg-kpis wbg-kpis-4",
        histHeight: 0,
        trendHeight: 0,
        donutLegendBottom: false,
        staleCols: ["name", "count", "lastUsedAt"],
        recentCols: ["name", "count", "lastUsedAt"]
      },
      compact: {
        key: "compact",
        shellClass: "wbg-stats-compact",
        layout: "flow",
        kpiClass: "wbg-kpis wbg-kpis-2",
        histHeight: 120,
        trendHeight: 180,
        donutLegendBottom: true,
        // ≤759 只留「名称 + 至多 2 个数值列」；近期新增按 69 §3.4 留名称 + 使用数。
        staleCols: ["name", "count"],
        recentCols: ["name", "count"]
      },
      narrow: {
        key: "narrow",
        shellClass: "wbg-stats-narrow",
        layout: "flow",
        kpiClass: "wbg-kpis wbg-kpis-2",
        histHeight: 120,
        trendHeight: 140,
        donutLegendBottom: true,
        // ≤519：沉睡标签按 69 §4.3 线框留「标签名 + 闲置天数」，近期新增留「标签名 + 使用数」。
        staleCols: ["name", "idleDays"],
        recentCols: ["name", "count"]
      }
    };
    module2.exports = { SPEC };
  }
});

// packages/addons/tags/client/stats/top-tags.cjs
var require_top_tags = __commonJS({
  "packages/addons/tags/client/stats/top-tags.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    function TopTags(props) {
      var rows = props.rows || [];
      var en = props.lang === "en";
      var activePair = React2.useState(0);
      var active = Math.min(activePair[0], Math.max(0, rows.length - 1));
      var setActive = activePair[1];
      var max = rows.reduce(function(n, row) {
        return Math.max(n, Number(row.count) || 0);
      }, 0);
      function move(event, index) {
        var next = index;
        if (event.key === "ArrowDown") next = Math.min(rows.length - 1, index + 1);
        else if (event.key === "ArrowUp") next = Math.max(0, index - 1);
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = rows.length - 1;
        else return;
        event.preventDefault();
        setActive(next);
        var buttons = event.currentTarget.parentElement.querySelectorAll("button");
        if (buttons[next]) buttons[next].focus();
      }
      return h2(
        "section",
        { className: "wbg-scard wbg-top-card", "aria-label": en ? "Top 100 tags" : "Top 100 \u6807\u7B7E" },
        h2(
          "div",
          { className: "wbg-chead" },
          h2("span", { className: "wbg-ctitle" }, en ? "Top 100 tags" : "Top 100 \u6807\u7B7E"),
          h2("span", { className: "wbg-cnote" }, en ? props.total + " tags total" : "\u5171 " + props.total + " \u4E2A\u6807\u7B7E")
        ),
        h2(
          "div",
          { className: "wbg-top-scroll" },
          h2(
            "div",
            { className: "wbg-top-head", "aria-hidden": true },
            h2("span", null, "#"),
            h2("span", null, en ? "Tag" : "\u6807\u7B7E"),
            h2("span", null, en ? "Uses" : "\u6B21\u6570")
          ),
          h2("div", { className: "wbg-top-rows" }, rows.map(function(row, index) {
            return h2(
              "button",
              {
                key: row.id,
                type: "button",
                className: "wbg-top-row",
                tabIndex: index === active ? 0 : -1,
                "aria-label": en ? "Rank " + (index + 1) + ", " + row.name + ", " + row.count + " uses" : "\u7B2C" + (index + 1) + "\u540D\uFF0C" + row.name + "\uFF0C" + row.count + "\u6B21",
                onFocus: function() {
                  setActive(index);
                },
                onKeyDown: function(event) {
                  move(event, index);
                },
                onClick: function() {
                  if (props.onSelect) props.onSelect(row);
                }
              },
              h2("span", { className: "wbg-top-rank" }, index + 1),
              h2(
                "span",
                { className: "wbg-top-name", title: row.name },
                h2("span", { className: "wbg-top-fill", "aria-hidden": true, style: { width: (max > 0 ? Math.max(0, Number(row.count) / max) * (rows.length === 1 ? 50 : 90) : 0) + "%" } }),
                h2("span", { className: "wbg-top-label" }, row.name)
              ),
              h2("span", { className: "wbg-top-count" }, row.count)
            );
          }))
        )
      );
    }
    module2.exports = { TopTags };
  }
});

// packages/addons/tags/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/tags/client/views/stats.cjs"(exports2, module2) {
    var React2 = require("react");
    var h2 = React2.createElement;
    var charts = require_charts();
    var statsStore = require_store();
    var SPEC = require_spec().SPEC;
    var TopTags = require_top_tags().TopTags;
    var COPY = {
      zh: {
        range7: "\u8FD1 7 \u5929",
        range30: "\u8FD1 30 \u5929",
        range90: "\u8FD1 90 \u5929",
        range365: "\u8FD1 1 \u5E74",
        rangeAll: "\u5168\u90E8",
        refresh: "\u5237\u65B0",
        asOf: "\u622A\u81F3",
        retry: "\u91CD\u8BD5",
        loadFail: "\u7EDF\u8BA1\u670D\u52A1\u672A\u5C31\u7EEA\uFF0C\u8BF7\u5347\u7EA7\u63D2\u4EF6\u540E\u91CD\u8BD5",
        rangeFrom: "\u8D77\u59CB\u65E5\u671F",
        rangeTo: "\u7EC8\u6B62\u65E5\u671F",
        rangeClear: "\u6E05\u9664\u81EA\u5B9A\u4E49\u8303\u56F4",
        rangeCustom: "\u81EA\u5B9A\u4E49\u65E5\u671F\u8303\u56F4",
        rangeIncomplete: "\u8BF7\u9009\u62E9\u5B8C\u6574\u7684\u8D77\u59CB\u4E0E\u7EC8\u6B62\u65E5\u671F",
        rangeInvalid: "\u8D77\u59CB\u65E5\u671F\u4E0D\u80FD\u665A\u4E8E\u7EC8\u6B62\u65E5\u671F",
        tags: "\u6807\u7B7E\u603B\u6570",
        used: "\u5DF2\u4F7F\u7528",
        mappings: "\u5173\u8054\u603B\u6570",
        items: "\u8986\u76D6\u5BF9\u8C61",
        avgPerItem: "\u5E73\u5747\u6BCF\u5BF9\u8C61",
        newTags: "\u8303\u56F4\u5185\u65B0\u589E\u6807\u7B7E",
        newMappings: "\u8303\u56F4\u5185\u65B0\u589E\u5173\u8054",
        times: "\u6761",
        current: "\u5F53\u524D",
        inRange: "\u8303\u56F4\u5185",
        ofTotal: "\u5360\u603B\u91CF",
        usage: "\u4F7F\u7528\u6B21\u6570\u5206\u5E03",
        usageNote: "\u6309\u6807\u7B7E\u7684\u5173\u8054\u6761\u6570\u5206\u6876",
        bin0: "0 \u6B21",
        bin1: "1\u20132 \u6B21",
        bin2: "3\u20135 \u6B21",
        bin3: "6\u201310 \u6B21",
        bin4: ">10 \u6B21",
        types: "\u5173\u8054\u5BF9\u8C61\u7C7B\u578B",
        typesNote: "\u6761\u6570=\u5173\u8054\u6761\u6570\uFF0C\u5BF9\u8C61=\u53BB\u91CD\u5BF9\u8C61\uFF1B\u7269\u54C1\u5373\u50A8\u7269\u6A21\u5757\u4E2D\u7684\u7269\u4EF6",
        trend: "\u65B0\u589E\u6807\u7B7E / \u5173\u8054\u8D8B\u52BF",
        trendNote: "\u5305\u542B\u540E\u6765\u89E3\u9664\u7684\u5173\u8054\uFF08\u5386\u53F2\u65B0\u589E\uFF09",
        newTagSeries: "\u65B0\u589E\u6807\u7B7E",
        newMapSeries: "\u65B0\u589E\u5173\u8054",
        stale: "\u6C89\u7761\u6807\u7B7E",
        staleNote: "\u4ECE\u672A\u4F7F\u7528\u6216 90 \u5929\u672A\u4F7F\u7528",
        recent: "\u6700\u8FD1\u4F7F\u7528",
        recentNote: "\u6309\u6700\u8FD1\u4F7F\u7528\u65F6\u95F4\u964D\u5E8F",
        colName: "\u6807\u7B7E",
        colCount: "\u4F7F\u7528\u6B21\u6570",
        colLast: "\u6700\u8FD1\u4F7F\u7528",
        colShare: "\u5360\u6BD4",
        colIdle: "\u95F2\u7F6E",
        idleUnit: "\u5929",
        never: "\u4ECE\u672A\u4F7F\u7528",
        noStale: "\u6CA1\u6709\u6C89\u7761\u6807\u7B7E",
        noRecent: "\u8FD8\u6CA1\u6709\u4F7F\u7528\u8BB0\u5F55",
        noData: "\u8FD8\u6CA1\u6709\u6807\u7B7E\u3002\u5728\u300C\u6807\u7B7E\u300D\u9875\u521B\u5EFA\u540E\uFF0C\u8FD9\u91CC\u4F1A\u81EA\u52A8\u6C47\u603B",
        typeSite: "\u7AD9\u70B9",
        typeTask: "\u4EFB\u52A1",
        typeStorage: "\u7269\u54C1",
        typeOther: "\u5176\u4ED6"
      },
      en: {
        range7: "7 days",
        range30: "30 days",
        range90: "90 days",
        range365: "1 year",
        rangeAll: "All",
        refresh: "Refresh",
        asOf: "As of",
        retry: "Retry",
        loadFail: "Stats service not ready. Upgrade the plugin and retry.",
        rangeFrom: "Start date",
        rangeTo: "End date",
        rangeClear: "Clear custom range",
        rangeCustom: "Custom date range",
        rangeIncomplete: "Pick both start and end dates",
        rangeInvalid: "Start date must not be after end date",
        tags: "Tags",
        used: "Used",
        mappings: "Mappings",
        items: "Objects",
        avgPerItem: "Avg per object",
        newTags: "New tags",
        newMappings: "New mappings",
        times: "",
        current: "Current",
        inRange: "In range",
        ofTotal: "of total",
        usage: "Usage distribution",
        usageNote: "Tags bucketed by mapping count",
        bin0: "0",
        bin1: "1\u20132",
        bin2: "3\u20135",
        bin3: "6\u201310",
        bin4: ">10",
        types: "Object types",
        typesNote: "Links vs distinct objects; Items are storage-module records",
        trend: "New tags / mappings",
        trendNote: "Includes mappings later removed",
        newTagSeries: "Tags",
        newMapSeries: "Mappings",
        stale: "Stale tags",
        staleNote: "Never used or unused for 90 days",
        recent: "Recently used",
        recentNote: "Most recent first",
        colName: "Tag",
        colCount: "Uses",
        colLast: "Last used",
        colShare: "Share",
        colIdle: "Idle",
        idleUnit: "d",
        never: "Never",
        noStale: "No stale tags",
        noRecent: "No usage yet",
        noData: "No tags yet. Create one on the Tags page and the summary appears here.",
        typeSite: "Sites",
        typeTask: "Tasks",
        typeStorage: "Items",
        typeOther: "Other"
      }
    };
    var DAY = 864e5;
    function TagsStatsBody(props) {
      var lang = props.lang === "en" ? "en" : "zh";
      var t = COPY[lang];
      var api = props.api;
      var opts = props.shellOpts || SPEC.wide;
      var ch = React2.useMemo(function() {
        return charts.makeCharts("wbg");
      }, []);
      var snap = statsStore.useSnapshot(React2);
      React2.useEffect(function() {
        statsStore.ensure(api);
      }, [api]);
      var cfg = snap.cfg || {};
      var cfgSections = Array.isArray(cfg["stats.sections"]) ? cfg["stats.sections"] : null;
      function sectionOn(key) {
        return !cfgSections || cfgSections.indexOf(key) >= 0;
      }
      var data = snap.data;
      var err = snap.error;
      var loading = snap.loading;
      var custom = snap.custom || {};
      var customFrom = custom.from || "";
      var customTo = custom.to || "";
      var customOk = !!(customFrom && customTo && customFrom <= customTo);
      var customHint = "";
      if (!customOk && (customFrom || customTo)) {
        customHint = customFrom && customTo ? t.rangeInvalid : t.rangeIncomplete;
      }
      var todayDay = React2.useMemo(function() {
        var d = /* @__PURE__ */ new Date();
        function p(n) {
          return String(n).padStart(2, "0");
        }
        return d.getFullYear() + "-" + p(d.getMonth() + 1) + "-" + p(d.getDate());
      }, []);
      var options = statsStore.RANGES.map(function(key) {
        return { key, label: t["range" + (key === "all" ? "All" : key.replace("d", ""))] };
      });
      function listColumn(key) {
        if (key === "count") return { key: "count", label: t.colCount, num: true };
        if (key === "lastUsedAt") {
          return {
            key: "lastUsedAt",
            label: t.colLast,
            render: function(row) {
              return row.lastUsedAt ? ch.dateText(row.lastUsedAt) : t.never;
            }
          };
        }
        if (key === "idleDays") {
          return {
            key: "idleDays",
            label: t.colIdle,
            num: true,
            render: function(row) {
              if (!row.lastUsedAt) return t.never;
              var days = Math.floor((Date.now() - Number(row.lastUsedAt)) / DAY);
              return (days > 0 ? days : 0) + " " + t.idleUnit;
            }
          };
        }
        return { key: "name", label: t.colName, className: "wbg-c-name" };
      }
      function columnsOf(keys) {
        return (keys || ["name"]).map(listColumn);
      }
      var nodes = {};
      if (!data && loading) nodes.sk = h2(ch.Skeleton, { key: "sk" });
      if (!data && !loading && err) nodes.err = h2(ch.Card, { key: "err", span: 12 }, h2(ch.Empty, { text: t.loadFail }));
      if (data && data.totals) {
        var totals = data.totals;
        var rates = data.rates || {};
        var b = data.breakdowns || {};
        var usageLabel = { "0": t.bin0, "1-2": t.bin1, "3-5": t.bin2, "6-10": t.bin3, "10+": t.bin4 };
        var usageData = (b.usage || []).map(function(row) {
          return Object.assign({}, row, { label: usageLabel[row.key] || row.label });
        });
        var typeName = { site: t.typeSite, task: t.typeTask, storage: t.typeStorage, other: t.typeOther };
        var types = b.itemTypes || [];
        var donutData = types.map(function(x, i) {
          var items = Number(x.items) || 0;
          return {
            key: x.key,
            label: typeName[x.key] || x.label,
            count: x.mappings,
            note: lang === "en" ? items + " objects" : items + " \u5BF9\u8C61",
            color: ch.colors[i]
          };
        });
        var donutAria = types.map(function(x) {
          var items = Number(x.items) || 0;
          return lang === "en" ? (typeName[x.key] || x.label) + " " + x.mappings + " links, " + items + " objects" : (typeName[x.key] || x.label) + " " + x.mappings + " \u6761\u5173\u8054\uFF0C" + items + " \u4E2A\u5BF9\u8C61";
        }).join(lang === "en" ? "; " : "\uFF1B");
        nodes.kpi = h2(
          "div",
          { key: "kpi", className: opts.kpiClass || "wbg-kpis" },
          h2(ch.Kpi, { label: t.tags, value: totals.tags, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.used, value: totals.used, hint: ch.pct(rates.usedRatio) + " " + t.ofTotal, tone: "ok", lang }),
          h2(ch.Kpi, { label: t.mappings, value: totals.mappings, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.items, value: totals.items, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.avgPerItem, value: totals.avgPerItem, unit: t.times, hint: t.current, lang }),
          h2(ch.Kpi, { label: t.newTags, value: totals.newTags, hint: t.inRange, lang }),
          h2(ch.Kpi, { label: t.newMappings, value: totals.newMappings, hint: t.inRange, lang }),
          h2(ch.Kpi, { label: t.stale, value: data.lists && data.lists.stale ? data.lists.stale.length : 0, hint: t.current, lang })
        );
        if (totals.tags === 0) {
          nodes.empty = h2(ch.Card, { key: "empty", span: 12 }, h2(ch.Empty, { text: t.noData }));
        } else {
          nodes.usage = h2(
            ch.Card,
            { key: "usage", span: 6, title: t.usage, note: t.usageNote },
            h2(ch.Histogram, { data: usageData, lang, color: ch.colors[0], height: opts.histHeight || void 0 })
          );
          nodes.top = h2(TopTags, {
            key: "top",
            rows: (data.rankings && data.rankings.topTags || []).slice(0, 100),
            total: totals.tags,
            lang,
            onSelect: function(row) {
              if (props.onNavigate) props.onNavigate("tags", { text: row.name });
            }
          });
          nodes.types = h2(
            ch.Card,
            { key: "types", span: 4, title: t.types, note: t.typesNote },
            h2(ch.Donut, {
              data: donutData,
              total: totals.mappings,
              lang,
              centerLabel: t.mappings,
              aria: donutAria,
              legendBottom: !!opts.donutLegendBottom
            })
          );
          nodes.trend = h2(
            ch.Card,
            { key: "trend", span: 8, title: t.trend, note: t.trendNote },
            h2(ch.Trend, {
              data: data.trend || [],
              lang,
              height: opts.trendHeight || void 0,
              series: [
                { key: "tags", label: t.newTagSeries, color: ch.colors[0] },
                { key: "mappings", label: t.newMapSeries, color: ch.colors[1] }
              ]
            })
          );
          nodes.stale = h2(
            ch.Card,
            { key: "stale", span: 6, title: t.stale, note: t.staleNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.stale || [],
              lang,
              empty: t.noStale,
              columns: columnsOf(opts.staleCols)
            })
          );
          nodes.recent = h2(
            ch.Card,
            { key: "recent", span: 6, title: t.recent, note: t.recentNote },
            h2(ch.DataTable, {
              rows: data.lists && data.lists.recent || [],
              lang,
              empty: t.noRecent,
              columns: columnsOf(opts.recentCols)
            })
          );
        }
        nodes.warn = h2(ch.Warnings, { key: "warn", items: data.warnings || [] });
      }
      function visible(key) {
        var node = nodes[key];
        if (!node) return null;
        if (key === "kpi") return cfg["stats.showKpi"] !== false ? node : null;
        if (key === "sk" || key === "err" || key === "empty" || key === "warn") return node;
        return sectionOn(key) ? node : null;
      }
      var rootClass = "wbg-stats" + (opts.shellClass ? " " + opts.shellClass : "");
      var head = h2(ch.RangeSwitch, {
        options,
        value: customFrom || customTo ? null : snap.range,
        onChange: function(key) {
          statsStore.setRange(key);
        },
        custom: { from: customFrom, to: customTo },
        onCustomChange: function(next) {
          statsStore.setCustom(next);
        },
        onCustomClear: function() {
          statsStore.clearCustom();
        },
        customHint,
        today: todayDay,
        fromLabel: t.rangeFrom,
        toLabel: t.rangeTo,
        clearLabel: t.rangeClear,
        customAria: t.rangeCustom,
        onRefresh: function() {
          statsStore.refresh();
        },
        loading,
        generatedAt: data && data.generatedAt,
        refreshLabel: t.refresh,
        timeLabel: t.asOf
      });
      var errBar = err && data ? h2(ch.ErrorBar, { message: err, onRetry: function() {
        statsStore.refresh();
      }, retryLabel: t.retry }) : null;
      if (opts.layout === "two") {
        var main = ["sk", "err", "empty", "usage", "types", "trend", "stale", "recent", "warn"].map(visible).filter(Boolean);
        return h2(
          "div",
          { className: rootClass, "data-wb-layout": opts.key },
          head,
          errBar,
          h2("div", { className: "wbg-sgrid" }, visible("kpi")),
          h2(
            "div",
            { className: "wbg-stats-columns" },
            visible("top") ? h2("div", { className: "wbg-top-column" }, visible("top")) : null,
            h2("div", { className: "wbg-sgrid wbg-stats-main" }, main)
          )
        );
      }
      var flow = ["kpi", "sk", "err", "empty", "top", "usage", "types", "trend", "stale", "recent", "warn"].map(visible).filter(Boolean);
      return h2(
        "div",
        { className: rootClass, "data-wb-layout": opts.key },
        head,
        errBar,
        h2("div", { className: "wbg-sgrid wbg-stats-flow" }, flow)
      );
    }
    function TagsStatsView(props) {
      return TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.wide }));
    }
    module2.exports = { TagsStatsView, TagsStatsBody };
  }
});

// packages/addons/tags/client/views/stats/wide.cjs
var require_wide = __commonJS({
  "packages/addons/tags/client/views/stats/wide.cjs"(exports2, module2) {
    "use strict";
    var statsView = require_stats();
    var SPEC = require_spec().SPEC;
    function TagsStatsWide(props) {
      return statsView.TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.wide }));
    }
    module2.exports = TagsStatsWide;
  }
});

// packages/addons/tags/client/views/stats/mid.cjs
var require_mid = __commonJS({
  "packages/addons/tags/client/views/stats/mid.cjs"(exports2, module2) {
    "use strict";
    var statsView = require_stats();
    var SPEC = require_spec().SPEC;
    function TagsStatsMid(props) {
      return statsView.TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.mid }));
    }
    module2.exports = TagsStatsMid;
  }
});

// packages/addons/tags/client/views/stats/compact.cjs
var require_compact = __commonJS({
  "packages/addons/tags/client/views/stats/compact.cjs"(exports2, module2) {
    "use strict";
    var statsView = require_stats();
    var SPEC = require_spec().SPEC;
    function TagsStatsCompact(props) {
      return statsView.TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.compact }));
    }
    module2.exports = TagsStatsCompact;
  }
});

// packages/addons/tags/client/views/stats/narrow.cjs
var require_narrow = __commonJS({
  "packages/addons/tags/client/views/stats/narrow.cjs"(exports2, module2) {
    "use strict";
    var statsView = require_stats();
    var SPEC = require_spec().SPEC;
    function TagsStatsNarrow(props) {
      return statsView.TagsStatsBody(Object.assign({}, props, { shellOpts: SPEC.narrow }));
    }
    module2.exports = TagsStatsNarrow;
  }
});

// packages/addons/lib/icon-label.cjs
var require_icon_label = __commonJS({
  "packages/addons/lib/icon-label.cjs"(exports2, module2) {
    "use strict";
    var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    module2.exports = function iconLabel(h2, Icon2, text, options) {
      var opts = options || {};
      var cls = "wb-icon-label" + (opts.short ? " wb-icon-label-short" : "") + (Icon2 ? "" : " wb-icon-label-fallback");
      return h2(
        "span",
        { className: cls, title: typeof text === "string" ? text : void 0 },
        Icon2 ? h2(Icon2, { size: 14, strokeWidth: 2, "aria-hidden": true, focusable: false }) : null,
        h2("span", { className: "wb-icon-label-text" }, text)
      );
    };
    module2.exports.styles = ".wb-icon-label{display:inline-flex;align-items:center;gap:5px;max-width:100%;vertical-align:middle;text-align:start}.wb-icon-label>svg{flex:none}.wb-icon-label>span{min-width:0;overflow-wrap:anywhere}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{" + VISUALLY_HIDDEN + "}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}";
  }
});

// packages/addons/lib/icons.cjs
var require_icons = __commonJS({
  "packages/addons/lib/icons.cjs"(exports2, module2) {
    "use strict";
    var h2 = require("react").createElement;
    function create(prefix, glyphs, options) {
      var opts = options || {};
      var ICONS = Object.assign({}, glyphs);
      function Icon2(props) {
        var C = ICONS[props.name] || (opts.fallback ? ICONS[opts.fallback] : null);
        if (!C) return null;
        var size = typeof opts.sizeOf === "function" ? opts.sizeOf(props) : props.size || 14;
        var cls = prefix + "-svg" + (opts.classNameAppend && props.className ? " " + props.className : "");
        var attrs = {
          size,
          strokeWidth: props.strokeWidth || 2,
          "aria-hidden": "true",
          className: cls
        };
        if (opts.focusable) attrs.focusable = false;
        return h2(C, attrs);
      }
      var set = { ICONS, Icon: Icon2 };
      set.label = function(name, text, options2) {
        return require_icon_label()(h2, function NamedIcon(props) {
          return h2(Icon2, Object.assign({ name }, props));
        }, text, options2);
      };
      if (opts.tabIcon) {
        set.tabIcon = function(name) {
          return function TabIcon() {
            return h2(Icon2, { name, size: 14 });
          };
        };
      }
      return set;
    }
    module2.exports = { create };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase;
var init_toKebabCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs"() {
    toKebabCase = (string) => string?.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
  if (iconNode == null) {
    throw new Error("[lucide]: iconNode is required when icon name is used");
  }
  return {
    name: toKebabCase(iconName),
    size: 24,
    node: iconNode,
    ...aliases.length > 0 ? { aliases } : {}
  };
}
var init_toLucideIconData = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs"() {
    init_toKebabCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase;
var init_toCamelCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs"() {
    toCamelCase = (string) => {
      let out = "";
      let upperNext = false;
      for (const ch of string) {
        if (ch === "-" || ch === "_" || ch <= " ") {
          upperNext = out.length > 0;
          continue;
        }
        if (out.length === 0) {
          out += ch.toLowerCase();
        } else {
          out += upperNext ? ch.toUpperCase() : ch;
        }
        upperNext = false;
      }
      return out;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase;
var init_toPascalCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs"() {
    init_toCamelCase();
    toPascalCase = (string) => {
      const camelCase = toCamelCase(string);
      return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses;
var init_mergeClasses = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs"() {
    mergeClasses = (...classes) => classes.filter((className, index, array) => {
      return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
    }).join(" ").trim();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes;
var init_defaultAttributes = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs"() {
    defaultAttributes = {
      xmlns: "http://www.w3.org/2000/svg",
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
  return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
  const attributeNames = params.attributeNames ?? {};
  const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
  const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
  const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
  const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
  const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
  const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
  const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
  const calculatedStrokeWidth = params.absoluteStrokeWidth ? Number(params.strokeWidth ?? defaultAttributes["stroke-width"]) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]) : params.strokeWidth ?? defaultAttributes["stroke-width"];
  const attributes = {
    ...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
      attrs[getAttributeName(attrName)] = value;
      return attrs;
    }, {}),
    ..."color" in params && params.color && {
      [getAttributeName("stroke")]: params.color
    },
    ..."size" in params && isDefined(params.size) && {
      [getAttributeName("width")]: params.size,
      [getAttributeName("height")]: params.size
    },
    ..."width" in params && isDefined(params.width) && {
      [getAttributeName("width")]: params.width
    },
    ..."height" in params && isDefined(params.height) && {
      [getAttributeName("height")]: params.height
    },
    [getAttributeName("stroke-width")]: calculatedStrokeWidth,
    ...className && {
      [getAttributeName("class")]: className
    },
    [getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
    ...params.hasA11yProp === false ? {
      [getAttributeName("aria-hidden")]: "true"
    } : {},
    ..."attributes" in params && params.attributes
  };
  return [
    "svg",
    attributes,
    icon.node.map((child) => {
      const [name, attrs, children] = child;
      const nextAttrs = params.nonScalingStroke ? { [getAttributeName("vector-effect")]: "non-scaling-stroke", ...attrs } : attrs;
      return children ? [name, nextAttrs, children] : [name, nextAttrs];
    })
  ];
}
var init_buildLucideIconNode = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs"() {
    init_defaultAttributes();
    init_mergeClasses();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
  return buildLucideIconNode(icon, {
    ...params,
    attributeNames: {
      ...params.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
var init_buildLucideIconForReact = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs"() {
    init_buildLucideIconNode();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp;
var init_hasA11yProp = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs"() {
    hasA11yProp = (props) => {
      for (const prop in props) {
        if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
          return true;
        }
      }
      return false;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs
var import_react, LucideContext, useLucideContext;
var init_context = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs"() {
    "use strict";
    "use client";
    import_react = require("react");
    LucideContext = (0, import_react.createContext)({});
    useLucideContext = () => (0, import_react.useContext)(LucideContext);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs
var import_react2, Icon;
var init_Icon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs"() {
    "use strict";
    "use client";
    import_react2 = require("react");
    init_mergeClasses();
    init_buildLucideIconForReact();
    init_hasA11yProp();
    init_context();
    Icon = (0, import_react2.forwardRef)(
      ({
        color,
        size,
        width,
        height,
        strokeWidth,
        absoluteStrokeWidth,
        nonScalingStroke,
        className = "",
        children,
        iconNode = [],
        icon = {
          node: iconNode,
          aliases: [],
          size: 24
        },
        ...rest
      }, ref) => {
        const {
          size: contextSize = 24,
          strokeWidth: contextStrokeWidth = 2,
          absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
          nonScalingStroke: contextNonScalingStroke = false,
          color: contextColor = "currentColor",
          className: contextClass = ""
        } = useLucideContext() ?? {};
        const hasAccessibleProp = Boolean(children) || hasA11yProp(rest);
        const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
          color: color ?? contextColor,
          width: width ?? size ?? contextSize,
          height: height ?? size ?? contextSize,
          strokeWidth: strokeWidth ?? contextStrokeWidth,
          absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
          nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
          className: mergeClasses(contextClass, className),
          hasA11yProp: hasAccessibleProp,
          attributes: rest
        });
        return (0, import_react2.createElement)(
          name,
          {
            ref,
            ...svgAttributes
          },
          [
            ...builtIconNode.map(([tag, attrs]) => (0, import_react2.createElement)(tag, attrs)),
            ...Array.isArray(children) ? children : [children]
          ]
        );
      }
    );
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
  const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
  const Component = (0, import_react3.forwardRef)(
    ({ className, ...props }, ref) => (0, import_react3.createElement)(Icon, {
      ref,
      icon: iconData,
      className,
      ...props
    })
  );
  if (iconData.name) {
    Component.displayName = toPascalCase(iconData.name);
  }
  return Component;
}
var import_react3;
var init_createLucideIcon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs"() {
    import_react3 = require("react");
    init_toLucideIconData();
    init_toPascalCase();
    init_Icon();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData,
  default: () => Search
});
var __iconData, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData.node;
    Search = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var x_exports = {};
__export(x_exports, {
  __iconData: () => __iconData2,
  default: () => X
});
var __iconData2, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData2.node;
    X = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData3,
  default: () => Plus
});
var __iconData3, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData3.node;
    Plus = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData4, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "trash",
      size: 24,
      node: [
        ["path", { d: "M10 11v6", key: "nco0om" }],
        ["path", { d: "M14 11v6", key: "outv1u" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
        ["path", { d: "M3 6h18", key: "d0wm0j" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
      ],
      aliases: ["trash-2"]
    };
    __iconData4.node;
    Trash = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs
var trash_2_exports = {};
__export(trash_2_exports, {
  default: () => Trash
});
var init_trash_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs"() {
    init_trash();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData5,
  default: () => Pencil
});
var __iconData5, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "pencil",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
            key: "1a8usu"
          }
        ],
        ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
      ]
    };
    __iconData5.node;
    Pencil = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var check_exports = {};
__export(check_exports, {
  __iconData: () => __iconData6,
  default: () => Check
});
var __iconData6, Check;
var init_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "check",
      size: 24,
      node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
    };
    __iconData6.node;
    Check = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData7,
  default: () => RefreshCw
});
var __iconData7, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData7.node;
    RefreshCw = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData8,
  default: () => ChartColumn
});
var __iconData8, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "chart-column",
      size: 24,
      node: [
        ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
        ["path", { d: "M18 17V9", key: "2bz60n" }],
        ["path", { d: "M13 17V5", key: "1frdt8" }],
        ["path", { d: "M8 17v-3", key: "17ska0" }]
      ],
      aliases: ["bar-chart-3"]
    };
    __iconData8.node;
    ChartColumn = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
var settings_exports = {};
__export(settings_exports, {
  __iconData: () => __iconData9,
  default: () => Settings
});
var __iconData9, Settings;
var init_settings = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "settings",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
            key: "1i5ecw"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
      ]
    };
    __iconData9.node;
    Settings = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData10,
  default: () => Database
});
var __iconData10, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData10.node;
    Database = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tags.mjs
var tags_exports = {};
__export(tags_exports, {
  __iconData: () => __iconData11,
  default: () => Tags
});
var __iconData11, Tags;
var init_tags = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tags.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "tags",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M13.172 2a2 2 0 0 1 1.414.586l6.71 6.71a2.4 2.4 0 0 1 0 3.408l-4.592 4.592a2.4 2.4 0 0 1-3.408 0l-6.71-6.71A2 2 0 0 1 6 9.172V3a1 1 0 0 1 1-1z",
            key: "16rjxf"
          }
        ],
        [
          "path",
          { d: "M2 7v6.172a2 2 0 0 0 .586 1.414l6.71 6.71a2.4 2.4 0 0 0 3.191.193", key: "178nd4" }
        ],
        ["circle", { cx: "10.5", cy: "6.5", r: ".5", fill: "currentColor", key: "12ikhr" }]
      ]
    };
    __iconData11.node;
    Tags = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
var code_xml_exports = {};
__export(code_xml_exports, {
  __iconData: () => __iconData12,
  default: () => CodeXml
});
var __iconData12, CodeXml;
var init_code_xml = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "code-xml",
      size: 24,
      node: [
        ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
        ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
      ],
      aliases: ["code-2"]
    };
    __iconData12.node;
    CodeXml = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData13,
  default: () => Tag
});
var __iconData13, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "tag",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
            key: "vktsd0"
          }
        ],
        ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
      ]
    };
    __iconData13.node;
    Tag = createLucideIcon(__iconData13);
  }
});

// packages/addons/tags/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/tags/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbg", {
      search: (init_search(), __toCommonJS(search_exports)).default,
      x: (init_x(), __toCommonJS(x_exports)).default,
      plus: (init_plus(), __toCommonJS(plus_exports)).default,
      trash: (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      pencil: (init_pencil(), __toCommonJS(pencil_exports)).default,
      check: (init_check(), __toCommonJS(check_exports)).default,
      refresh: (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      chart: (init_chart_column(), __toCommonJS(chart_column_exports)).default,
      settings: (init_settings(), __toCommonJS(settings_exports)).default,
      database: (init_database(), __toCommonJS(database_exports)).default,
      tags: (init_tags(), __toCommonJS(tags_exports)).default,
      "code-2": (init_code_xml(), __toCommonJS(code_xml_exports)).default,
      tag: (init_tag(), __toCommonJS(tag_exports)).default
    }, { tabIcon: true });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label, tabIcon: set.tabIcon };
  }
});

// wb-shared:date-picker-styles
var require_date_picker_styles = __commonJS({
  "wb-shared:date-picker-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Adate-picker-styles \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "date-picker-styles")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 date-picker-styles\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["date-picker-styles"];
  }
});

// wb-shared:switch
var require_switch = __commonJS({
  "wb-shared:switch"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Aswitch \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "switch")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 switch\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["switch"];
  }
});

// packages/addons/tags/client/client.src.cjs
var React = require("react");
var h = React.createElement;
(function() {
  "use strict";
  var host = window.__WB_HOST__;
  if (!host) {
    console.error("[wb-addon-tags] \u5BBF\u4E3B\u6865 window.__WB_HOST__ \u4E0D\u5B58\u5728\uFF0C\u89C6\u56FE\u672A\u6CE8\u518C");
    module.exports = { name: "dsh-workbench-tags", inject: [], apply: function() {
    } };
    return;
  }
  var React2 = require("react");
  var h2 = React2.createElement;
  var TagsStatsWide = require_wide();
  var TagsStatsMid = require_mid();
  var TagsStatsCompact = require_compact();
  var TagsStatsNarrow = require_narrow();
  var configClient = require_config_client();
  var icons = require_icons2(), ICONS = icons.ICONS, Icon2 = icons.Icon, tabIcon = icons.tabIcon;
  var COPY = {
    zh: {
      title: "\u6807\u7B7E",
      hint: "\u6807\u7B7E\u7528\u4E8E\u7ED9\u7AD9\u70B9\u7B49\u4E1A\u52A1\u5F52\u7C7B\uFF1B\u6240\u6709\u6570\u636E\u4FDD\u5B58\u5728\u672C\u5730\u3002",
      search: "\u641C\u7D22\u6807\u7B7E\u540D\u79F0",
      find: "\u641C\u7D22",
      clear: "\u6E05\u7A7A",
      create: "\u65B0\u5EFA\u6807\u7B7E",
      name: "\u6807\u7B7E\u540D\u79F0",
      namePlaceholder: "\u8F93\u5165\u6807\u7B7E\u540D\u79F0\uFF0C\u6700\u591A 64 \u5B57",
      createTime: "\u521B\u5EFA\u65F6\u95F4",
      ops: "\u64CD\u4F5C",
      empty: "\u8FD8\u6CA1\u6709\u6807\u7B7E\uFF0C\u5148\u521B\u5EFA\u4E00\u4E2A\u5427",
      noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E",
      loading: "\u52A0\u8F7D\u4E2D\u2026",
      error: "\u52A0\u8F7D\u5931\u8D25\uFF1A",
      retry: "\u91CD\u8BD5",
      save: "\u521B\u5EFA",
      cancel: "\u53D6\u6D88",
      del: "\u5220\u9664",
      confirmDel: "\u786E\u8BA4\u5220\u9664",
      confirmBatch: "\u786E\u8BA4\u5220\u9664\u9009\u4E2D",
      selected: "\u5DF2\u9009",
      selectAll: "\u5168\u9009",
      total: "\u5171",
      items: "\u4E2A\u6807\u7B7E",
      page: "\u7B2C",
      pageUnit: "\u9875",
      prev: "\u4E0A\u4E00\u9875",
      next: "\u4E0B\u4E00\u9875",
      created: "\u5DF2\u521B\u5EFA",
      deleted: "\u5DF2\u5220\u9664",
      needName: "\u6807\u7B7E\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A",
      tooLong: "\u6807\u7B7E\u540D\u79F0\u4E0D\u80FD\u8D85\u8FC7 64 \u4E2A\u5B57\u7B26",
      rename: "\u91CD\u547D\u540D",
      renameSave: "\u4FDD\u5B58",
      renameHint: "\u56DE\u8F66\u4FDD\u5B58\uFF0CEsc \u53D6\u6D88\uFF1B\u540D\u79F0\u4E0D\u80FD\u4E0E\u5176\u5B83\u6807\u7B7E\u91CD\u590D",
      renamed: "\u5DF2\u91CD\u547D\u540D",
      dupExisting: "\u6807\u7B7E\u5DF2\u5B58\u5728\uFF0C\u5DF2\u9009\u4E2D",
      refresh: "\u5237\u65B0",
      batchHint: "\u5220\u9664\u53EA\u79FB\u9664\u6807\u7B7E\uFF0C\u5173\u8054\u6570\u636E\u4FDD\u7559\u5728\u4E1A\u52A1\u8868\u4E2D"
    },
    en: {
      title: "Tags",
      hint: "Tags classify sites and other business data; everything stays local.",
      search: "Search tag name",
      find: "Search",
      clear: "Clear",
      create: "New tag",
      name: "Tag name",
      namePlaceholder: "Tag name, up to 64 characters",
      createTime: "Created",
      ops: "Actions",
      empty: "No tags yet. Create the first one.",
      noMatch: "No matching tags",
      loading: "Loading\u2026",
      error: "Failed to load: ",
      retry: "Retry",
      save: "Create",
      cancel: "Cancel",
      del: "Delete",
      confirmDel: "Confirm delete",
      confirmBatch: "Delete selected",
      selected: "Selected",
      selectAll: "Select all",
      total: "Total",
      items: "tags",
      page: "Page",
      pageUnit: "",
      prev: "Prev",
      next: "Next",
      created: "Created",
      deleted: "Deleted",
      needName: "Tag name is required",
      tooLong: "Tag name cannot exceed 64 characters",
      rename: "Rename",
      renameSave: "Save",
      renameHint: "Enter to save, Esc to cancel; the name must be unique",
      renamed: "Renamed",
      dupExisting: "Tag already exists; selected",
      refresh: "Refresh",
      batchHint: "Deleting a tag keeps business data in place"
    }
  };
  var PALETTE = ["#5B8FF9", "#5AD8A6", "#F6BD16", "#E8684A", "#6DC8EC", "#9270CA", "#FF9D4D", "#269A99"];
  var CSS = [
    ".wbg-root{--wbg-line:var(--dsw-alias-border-l2,color-mix(in oklab,currentColor 16%,transparent));--wbg-surface:var(--dsw-alias-bg-layer-1,color-mix(in oklab,currentColor 4%,transparent));--wbg-accent:var(--dsw-alias-brand-primary);display:flex;flex-direction:column;gap:12px;flex:1;min-height:0;overflow:auto;color:inherit;font-size:13px}",
    ".wbg-top{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}",
    ".wbg-top h2{margin:0;font-size:16px;font-weight:680;letter-spacing:.2px}",
    ".wbg-sub{font-size:12px;opacity:.58;line-height:1.6;margin-top:3px}",
    ".wbg-grow{flex:1;min-width:0}",
    ".wbg-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
    ".wbg-input{border:1px solid var(--wbg-line);background:transparent;color:inherit;border-radius:8px;padding:7px 10px;font-size:13px;outline:none;min-width:0}",
    ".wbg-input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
    ".wbg-input:focus-visible{border-color:var(--wbg-accent)}",
    ".wbg-search{width:240px;max-width:46vw}",
    ".wbg-btn .wb-icon-label-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}",
    ".wbg-btn .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}",
    ".wbg-btn{border:1px solid var(--wbg-line);background:var(--wbg-surface);color:inherit;border-radius:8px;padding:7px 11px;font-size:12.5px;cursor:pointer;white-space:nowrap;line-height:1.3;display:inline-flex;align-items:center;gap:5px}",
    ".wbg-svg{display:block;flex:none}",
    ".wbg-btn:hover{border-color:var(--wbg-accent)}",
    ".wbg-btn.primary{background:var(--wbg-accent);border-color:var(--wbg-accent);color:var(--dsw-alias-label-primary-inverted);font-weight:600}",
    ".wbg-btn.ghost{background:transparent}",
    ".wbg-btn.danger{color:var(--dsw-alias-state-error-primary);border-color:color-mix(in oklab,var(--dsw-alias-state-error-primary) 45%,transparent)}",
    ".wbg-btn:disabled{opacity:.5;cursor:not-allowed}",
    ".wbg-create{display:flex;align-items:center;gap:8px;flex-wrap:wrap;border:1px solid var(--wbg-line);border-radius:10px;padding:10px 12px;background:color-mix(in oklab,var(--wbg-accent) 5%,transparent)}",
    ".wbg-create .wbg-input{flex:1;min-width:200px}",
    ".wbg-formerr{font-size:12px;color:var(--dsw-alias-state-error-primary);flex-basis:100%}",
    ".wbg-listhead{display:flex;align-items:center;gap:8px;font-size:11.5px;opacity:.55;padding:0 4px}",
    ".wbg-listhead .wbg-hname{flex:1;min-width:0}",
    ".wbg-list{display:flex;flex-direction:column;gap:6px;min-height:0}",
    ".wbg-row{display:flex;align-items:center;gap:10px;border:1px solid var(--wbg-line);border-left:3px solid var(--tag-color);border-radius:10px;padding:10px 12px;background:color-mix(in oklab,var(--tag-color) 7%,transparent)}",
    ".wbg-row:hover{background:color-mix(in oklab,var(--tag-color) 11%,transparent)}",
    ".wbg-check{width:15px;height:15px;accent-color:var(--wbg-accent);flex:none;cursor:pointer}",
    ".wbg-chip{display:inline-flex;align-items:center;max-width:100%;border-radius:999px;padding:4px 10px;font-size:12.5px;font-weight:600;line-height:1.2;color:var(--tag-color);background:color-mix(in oklab,var(--tag-color) 18%,transparent);border:1px solid color-mix(in oklab,var(--tag-color) 35%,transparent);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".wbg-name{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".wbg-rename{width:100%;padding:4px 9px;font-size:12.5px;border-radius:999px}",
    ".wbg-time{font-size:12px;opacity:.55;white-space:nowrap;font-variant-numeric:tabular-nums}",
    ".wbg-ops{display:flex;align-items:center;gap:6px;flex:none}",
    ".wbg-empty,.wbg-loading{border:1px dashed var(--wbg-line);border-radius:10px;padding:38px 16px;text-align:center;font-size:12.5px;opacity:.6}",
    ".wbg-error{border:1px solid color-mix(in oklab,var(--dsw-alias-state-error-primary) 40%,transparent);border-radius:10px;padding:12px 14px;color:var(--dsw-alias-state-error-primary);font-size:12.5px;display:flex;gap:10px;align-items:center;flex-wrap:wrap}",
    ".wbg-pager{display:flex;align-items:center;gap:10px;flex-wrap:wrap;font-size:12px;opacity:.72;padding-top:2px}",
    ".wbg-pager .wbg-grow{flex:1}",
    ".wbg-batch{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:12px;border:1px solid color-mix(in oklab,var(--wbg-accent) 35%,transparent);background:color-mix(in oklab,var(--wbg-accent) 7%,transparent);border-radius:9px;padding:7px 10px}",
    ".wbg-hint{font-size:11.5px;opacity:.55;line-height:1.5}",
    ".wbg-toast{position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:820;background:var(--dsw-alias-toast-bg,rgba(20,20,20,.88));color:var(--dsw-alias-toast-label);border-radius:9px;padding:9px 14px;font-size:12.5px;box-shadow:0 8px 24px rgba(0,0,0,.18);pointer-events:none}",
    ":where([data-wb-lt760]) .wbg-search{width:100%;max-width:none}:where([data-wb-lt760]) .wbg-toolbar .wbg-grow{display:none}:where([data-wb-lt760]) .wbg-time{display:none}:where([data-wb-lt760]) .wbg-row{padding:9px 10px}:where([data-wb-lt760]) .wbg-ops .wbg-btn{padding:6px 8px}",
    require_date_picker_styles()("wbg"),
    require_switch().styles
  ].join("\n");
  function injectCss() {
    if (typeof document === "undefined") return;
    var old = document.getElementById("wb-addon-tags-css");
    if (old) {
      old.textContent = CSS;
      return;
    }
    var s = document.createElement("style");
    s.id = "wb-addon-tags-css";
    s.setAttribute("data-wb-addon", "wb-addon-tags");
    s.textContent = CSS;
    document.head.appendChild(s);
  }
  function colorFor(seed) {
    var s = String(seed || "");
    var n = 0;
    for (var i = 0; i < s.length; i++) n = n * 31 + s.charCodeAt(i) >>> 0;
    return PALETTE[n % PALETTE.length];
  }
  var CFG_FALLBACK = {
    "list.pageSize": 18,
    "form.maxNameLength": 64,
    "ui.confirmDelete": true,
    "ui.toastDuration": 2600,
    "stats.range": "30d",
    "stats.top": 10,
    "stats.showKpi": true,
    "stats.sections": ["usage", "top", "types", "trend", "stale", "recent"]
  };
  function TagsView(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "tags", CFG_FALLBACK);
    if (!cfg.ready) {
      return h2("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: 0.6 } }, lang === "en" ? "Loading\u2026" : "\u8F7D\u5165\u4E2D\u2026");
    }
    return h2(TagsViewBody, Object.assign({}, props, { cfg: cfg.values }));
  }
  function TagsViewBody(props) {
    var api = props.api;
    var lang = props.lang === "en" ? "en" : "zh";
    var t = COPY[lang];
    var rowsS = React2.useState([]);
    var rows = rowsS[0], setRows = rowsS[1];
    var totalS = React2.useState(0);
    var total = totalS[0], setTotal = totalS[1];
    var pagesS = React2.useState(0);
    var pages = pagesS[0], setPages = pagesS[1];
    var pageS = React2.useState(1);
    var page = pageS[0], setPage = pageS[1];
    var initialText = String(props.viewParams && props.viewParams.text || "");
    var textS = React2.useState(initialText);
    var text = textS[0], setText = textS[1];
    var queryS = React2.useState(initialText);
    var query = queryS[0], setQuery = queryS[1];
    var loadingS = React2.useState(true);
    var loading = loadingS[0], setLoading = loadingS[1];
    var errorS = React2.useState("");
    var error = errorS[0], setError = errorS[1];
    var toastS = React2.useState("");
    var toast = toastS[0], setToast = toastS[1];
    var creatingS = React2.useState(false);
    var creating = creatingS[0], setCreating = creatingS[1];
    var nameS = React2.useState("");
    var name = nameS[0], setName = nameS[1];
    var formErrorS = React2.useState("");
    var formError = formErrorS[0], setFormError = formErrorS[1];
    var savingS = React2.useState(false);
    var saving = savingS[0], setSaving = savingS[1];
    var selectedS = React2.useState([]);
    var selected = selectedS[0], setSelected = selectedS[1];
    var confirmS = React2.useState("");
    var confirmId = confirmS[0], setConfirmId = confirmS[1];
    var confirmAllS = React2.useState(false);
    var confirmAll = confirmAllS[0], setConfirmAll = confirmAllS[1];
    var busyS = React2.useState(false);
    var busy = busyS[0], setBusy = busyS[1];
    var editIdS = React2.useState("");
    var editId = editIdS[0], setEditId = editIdS[1];
    var editNameS = React2.useState("");
    var editName = editNameS[0], setEditName = editNameS[1];
    var editRef = React2.useRef(null);
    var editCancelRef = React2.useRef(false);
    var renameDoneRef = React2.useRef(false);
    var refreshRef = React2.useRef(null);
    var cfg = props.cfg || {};
    var cfgSize = Math.floor(Number(cfg["list.pageSize"]));
    if (!(cfgSize > 0)) cfgSize = 18;
    var pageSize = cfgSize;
    var cfgMaxName = Math.floor(Number(cfg["form.maxNameLength"]));
    if (!(cfgMaxName >= 8)) cfgMaxName = 64;
    var cfgConfirm = cfg["ui.confirmDelete"] !== false;
    var cfgToast = Math.floor(Number(cfg["ui.toastDuration"]));
    if (!(cfgToast >= 800)) cfgToast = 2600;
    function say(msg) {
      setToast(String(msg || ""));
    }
    React2.useEffect(function() {
      if (!editId || !editRef.current) return;
      editRef.current.focus();
      editRef.current.select();
    }, [editId]);
    function beginRename(row) {
      setConfirmId("");
      editCancelRef.current = false;
      renameDoneRef.current = false;
      setEditId(String(row.id));
      setEditName(String(row.name || ""));
    }
    function cancelRename() {
      editCancelRef.current = true;
      closeRename();
    }
    function saveRename() {
      if (editCancelRef.current) {
        editCancelRef.current = false;
        return;
      }
      if (renameDoneRef.current) return;
      var id = editId;
      if (!id) return;
      var value = String(editName || "").trim();
      if (!value) {
        say(t.needName);
        return;
      }
      if (value.length > cfgMaxName) {
        say(t.tooLong);
        return;
      }
      var cur = rows.filter(function(r) {
        return String(r.id) === String(id);
      })[0];
      if (cur && value === String(cur.name || "")) {
        closeRename();
        return;
      }
      renameDoneRef.current = true;
      closeRename();
      api.call("tags.update", { id, name: value }).then(function(r) {
        renameDoneRef.current = false;
        if (r && r.ok) {
          say(t.renamed + "\uFF1A" + value);
          if (refreshRef.current) refreshRef.current();
        } else {
          say(r && r.error || "rename failed");
        }
      }).catch(function(e) {
        renameDoneRef.current = false;
        say(String(e && e.message || e));
      });
    }
    function closeRename() {
      setEditId("");
      setEditName("");
    }
    React2.useEffect(function() {
      if (!toast) return;
      var id = setTimeout(function() {
        setToast("");
      }, cfgToast);
      return function() {
        clearTimeout(id);
      };
    }, [toast, cfgToast]);
    var refreshList = React2.useCallback(function() {
      setLoading(true);
      return api.call("tags.list", { pageNumber: page, pageSize, text: query }).then(function(r) {
        setLoading(false);
        if (r && r.ok) {
          var data = r.result || {};
          setRows(Array.isArray(data.records) ? data.records : []);
          setTotal(Number(data.total || 0));
          setPages(Number(data.pages || 0));
          setError("");
        } else {
          setError(r && r.error || "load failed");
        }
      }).catch(function(e) {
        setLoading(false);
        setError(String(e && e.message || e));
      });
    }, [api, page, query]);
    refreshRef.current = refreshList;
    React2.useEffect(function() {
      injectCss();
    }, []);
    React2.useEffect(function() {
      refreshList();
    }, [refreshList]);
    React2.useEffect(function() {
      var off = api.subscribe(function(p) {
        if (p && p.event === "tags-changed" && refreshRef.current) refreshRef.current();
      });
      return off;
    }, [api]);
    React2.useEffect(function() {
      setSelected([]);
      setConfirmId("");
      setConfirmAll(false);
    }, [rows]);
    function applySearch() {
      var next = String(text || "").trim();
      setPage(1);
      setQuery(next);
    }
    function clearSearch() {
      setText("");
      setQuery("");
      setPage(1);
    }
    function submitCreate(e) {
      if (e && e.preventDefault) e.preventDefault();
      var value = String(name || "").trim();
      if (!value) {
        setFormError(t.needName);
        return;
      }
      if (value.length > cfgMaxName) {
        setFormError(t.tooLong);
        return;
      }
      setSaving(true);
      setFormError("");
      api.call("tags.create", { name: value }).then(function(r) {
        setSaving(false);
        if (r && r.ok) {
          setCreating(false);
          setName("");
          setText("");
          setQuery("");
          setPage(1);
          var existed = r.result && r.result.existing;
          say((existed ? t.dupExisting : t.created) + "\uFF1A" + value);
          setTimeout(function() {
            if (refreshRef.current) refreshRef.current();
          }, 0);
        } else {
          var msg = r && r.error || "create failed";
          setFormError(msg);
        }
      }).catch(function(e2) {
        setSaving(false);
        setFormError(String(e2 && e2.message || e2));
      });
    }
    function toggle(id) {
      setSelected(function(prev) {
        var i = prev.indexOf(id);
        if (i >= 0) return prev.filter(function(x) {
          return x !== id;
        });
        return prev.concat([id]);
      });
    }
    function toggleAll() {
      if (rows.length && selected.length === rows.length) setSelected([]);
      else setSelected(rows.map(function(r) {
        return r.id;
      }));
    }
    function deleteOne(id) {
      setBusy(true);
      api.call("tags.delete", { id }).then(function(r) {
        setBusy(false);
        setConfirmId("");
        if (r && r.ok) {
          say(t.deleted);
          if (rows.length === 1 && page > 1) setPage(page - 1);
          else if (refreshRef.current) refreshRef.current();
        } else {
          say(r && r.error || "delete failed");
        }
      }).catch(function(e) {
        setBusy(false);
        setConfirmId("");
        say(String(e && e.message || e));
      });
    }
    function deleteSelected() {
      var ids = selected.slice();
      if (!ids.length) return;
      setBusy(true);
      var chain = Promise.resolve();
      var failed = 0;
      ids.forEach(function(id) {
        chain = chain.then(function() {
          return api.call("tags.delete", { id }).then(function(r) {
            if (!r || !r.ok) failed += 1;
          }).catch(function() {
            failed += 1;
          });
        });
      });
      chain.then(function() {
        setBusy(false);
        setConfirmAll(false);
        setSelected([]);
        say(failed ? "\u90E8\u5206\u5220\u9664\u5931\u8D25\uFF1A" + failed + " \u4E2A" : t.deleted + " " + ids.length + " \u4E2A");
        if (refreshRef.current) refreshRef.current();
      });
    }
    var allChecked = rows.length > 0 && selected.length === rows.length;
    return h2(
      "div",
      { className: "wbg-root" },
      h2(
        "div",
        { className: "wbg-top" },
        h2(
          "div",
          { className: "wbg-grow" },
          h2("h2", null, t.title),
          h2("div", { className: "wbg-sub" }, t.hint)
        ),
        h2(
          "div",
          { className: "wbg-toolbar" },
          h2("input", {
            className: "wbg-input wbg-search",
            value: text,
            placeholder: t.search,
            onChange: function(e) {
              setText(e.target.value);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") applySearch();
            }
          }),
          h2("button", { type: "button", className: "wbg-btn", title: t.find, "aria-label": t.find, onClick: applySearch }, h2(Icon2, { name: "search", size: 13 }), h2("span", { className: "wb-icon-label-text" }, t.find)),
          text || query ? h2("button", { type: "button", className: "wbg-btn ghost", title: t.clear, "aria-label": t.clear, onClick: clearSearch }, h2(Icon2, { name: "x", size: 13 }), t.clear) : null,
          h2("button", {
            type: "button",
            className: "wbg-btn ghost",
            title: t.refresh,
            "aria-label": t.refresh,
            disabled: loading,
            onClick: function() {
              if (refreshRef.current) refreshRef.current();
            }
          }, h2(Icon2, { name: "refresh", size: 13 }), h2("span", { className: "wb-icon-label-text" }, t.refresh)),
          h2("button", {
            type: "button",
            className: "wbg-btn primary",
            title: creating ? t.cancel : t.create,
            "aria-label": creating ? t.cancel : t.create,
            onClick: function() {
              setCreating(!creating);
              setFormError("");
            }
          }, h2(Icon2, { name: creating ? "x" : "plus", size: 13 }), h2("span", { className: "wb-icon-label-text" }, creating ? t.cancel : t.create))
        )
      ),
      creating ? h2(
        "form",
        { className: "wbg-create", onSubmit: submitCreate },
        h2("input", {
          className: "wbg-input",
          value: name,
          placeholder: t.namePlaceholder,
          autoFocus: true,
          maxLength: 64,
          onChange: function(e) {
            setName(e.target.value);
            setFormError("");
          }
        }),
        h2("button", { type: "submit", className: "wbg-btn primary", disabled: saving }, saving ? "\u2026" : t.save),
        h2("button", { type: "button", className: "wbg-btn ghost", onClick: function() {
          setCreating(false);
          setName("");
          setFormError("");
        } }, t.cancel),
        formError ? h2("div", { className: "wbg-formerr" }, formError) : null
      ) : null,
      selected.length ? h2(
        "div",
        { className: "wbg-batch" },
        h2("span", null, t.selected + " " + selected.length),
        confirmAll || !cfgConfirm ? h2("button", { type: "button", className: "wbg-btn danger", disabled: busy, onClick: deleteSelected }, busy ? "\u2026" : cfgConfirm ? t.confirmBatch : t.del) : h2("button", { type: "button", className: "wbg-btn danger", onClick: function() {
          setConfirmAll(true);
        } }, t.del),
        confirmAll ? h2("button", { type: "button", className: "wbg-btn ghost", onClick: function() {
          setConfirmAll(false);
        } }, t.cancel) : null,
        h2("span", { className: "wbg-hint" }, t.batchHint)
      ) : null,
      error ? h2(
        "div",
        { className: "wbg-error" },
        h2("span", null, t.error + error),
        h2("button", { type: "button", className: "wbg-btn", onClick: function() {
          if (refreshRef.current) refreshRef.current();
        } }, t.retry)
      ) : null,
      h2(
        "div",
        { className: "wbg-listhead" },
        h2("input", {
          type: "checkbox",
          className: "wbg-check",
          checked: allChecked,
          onChange: toggleAll,
          "aria-label": t.selectAll,
          disabled: !rows.length
        }),
        h2("span", { className: "wbg-hname" }, t.name),
        h2("span", { className: "wbg-time" }, t.createTime),
        h2("span", { style: { width: "56px", textAlign: "right" } }, t.ops)
      ),
      loading ? h2("div", { className: "wbg-loading" }, t.loading) : rows.length === 0 ? h2("div", { className: "wbg-empty" }, query ? t.noMatch : t.empty) : h2("div", { className: "wbg-list" }, rows.map(function(row) {
        var color = colorFor(row.id || row.name);
        var editing = String(editId) === String(row.id);
        return h2(
          "div",
          {
            key: row.id,
            className: "wbg-row",
            style: { "--tag-color": color }
          },
          h2("input", {
            type: "checkbox",
            className: "wbg-check",
            checked: selected.indexOf(row.id) >= 0,
            onChange: function() {
              toggle(row.id);
            },
            "aria-label": row.name
          }),
          editing ? h2(
            "div",
            { className: "wbg-name" },
            h2("input", {
              ref: editRef,
              type: "text",
              className: "wbg-input wbg-rename",
              value: editName,
              maxLength: cfgMaxName,
              "aria-label": t.name,
              title: t.renameHint,
              onChange: function(e) {
                setEditName(e.target.value);
              },
              onKeyDown: function(e) {
                if (e.key === "Enter") {
                  e.preventDefault();
                  saveRename();
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  cancelRename();
                }
              },
              onBlur: function() {
                saveRename();
              }
            })
          ) : h2(
            "div",
            { className: "wbg-name" },
            h2("span", {
              className: "wbg-chip",
              title: t.renameHint,
              style: { cursor: "text" },
              onDoubleClick: function() {
                beginRename(row);
              }
            }, row.name)
          ),
          h2("div", { className: "wbg-time" }, row.createTime || ""),
          h2(
            "div",
            { className: "wbg-ops" },
            editing ? [
              h2("button", { key: "ok", type: "button", className: "wbg-btn primary", onClick: saveRename }, h2(Icon2, { name: "check", size: 13 }), t.renameSave),
              h2("button", { key: "no", type: "button", className: "wbg-btn ghost", onClick: cancelRename }, t.cancel)
            ] : h2("button", { type: "button", className: "wbg-btn ghost", title: t.rename, "aria-label": t.rename, onClick: function() {
              beginRename(row);
            } }, h2(Icon2, { name: "pencil", size: 13 })),
            confirmId === row.id || !cfgConfirm ? h2("button", { type: "button", className: "wbg-btn danger", disabled: busy, onClick: function() {
              deleteOne(row.id);
            } }, busy ? "\u2026" : cfgConfirm ? t.confirmDel : t.del) : h2("button", { type: "button", className: "wbg-btn danger", onClick: function() {
              setConfirmId(row.id);
            } }, h2(Icon2, { name: "trash", size: 13 }), t.del),
            confirmId === row.id ? h2("button", { type: "button", className: "wbg-btn ghost", onClick: function() {
              setConfirmId("");
            } }, t.cancel) : null
          )
        );
      })),
      h2(
        "div",
        { className: "wbg-pager" },
        h2("span", null, t.total + " " + total + " " + t.items),
        h2("span", { className: "wbg-grow" }),
        h2("button", {
          type: "button",
          className: "wbg-btn",
          disabled: page <= 1 || loading,
          onClick: function() {
            setPage(page - 1);
          }
        }, t.prev),
        h2("span", null, t.page + " " + page + " / " + Math.max(pages, 1) + " " + t.pageUnit),
        h2("button", {
          type: "button",
          className: "wbg-btn",
          disabled: page >= pages || !pages || loading,
          onClick: function() {
            setPage(page + 1);
          }
        }, t.next)
      ),
      toast ? h2("div", { className: "wbg-toast" }, toast) : null
    );
  }
  host.registerAddon({
    id: "wb-addon-tags",
    version: "1.10.13",
    icon: ICONS.tag,
    views: [
      // 断点宽→窄书写，最窄一档放最后：同分后写者胜（见 UI 规范与 vault 0.9.4 事故）。
      {
        id: "stats",
        icon: tabIcon("chart"),
        title: { zh: "\u7EDF\u8BA1", en: "Stats" },
        component: TagsStatsWide,
        display: [
          { id: "mid", when: { maxWidth: 899 }, component: TagsStatsMid },
          { id: "compact", when: { maxWidth: 759 }, component: TagsStatsCompact },
          { id: "narrow", when: { maxWidth: 519 }, component: TagsStatsNarrow }
        ]
      },
      { id: "tags", icon: tabIcon("tags"), title: { zh: "\u8BB0\u5F55", en: "Records" }, component: TagsView }
    ]
  });
  module.exports = { name: "dsh-workbench-tags", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
