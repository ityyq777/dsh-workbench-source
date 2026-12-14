/**
 * 工作台顶部的全局搜索：⌘K 打开、220ms 防抖打 search.query、结果按域分组跳转。
 * 只依赖 react/jsx 与标题归一，宿主桥的注入放在外层入口。
 */
module.exports = function createSearchPanel(deps) {
  var react = deps.react;
  var jsx = deps.jsx;
  var pickTitle = deps.pickTitle;

function SearchPanel(props) {
  var api = props.api;
  var st = react.useState("");
  var rs = react.useState([]);
  var bs = react.useState(false);
  var es = react.useState("");
  var os = react.useState(false);
  var inputRef = react.useRef(null);
  var q = st[0];
  var results = rs[0];
  var loading = bs[0];
  var error = es[0];
  var open = os[0];
  var t = props.t;
  var lang = props.lang || "zh";

  react.useEffect(function () {
    function onKey(e) {
      if ((e.metaKey || e.ctrlKey) && String(e.key).toLowerCase() === "k") {
        e.preventDefault();
        os[1](true);
        setTimeout(function () { if (inputRef.current) inputRef.current.focus(); }, 0);
      }
      if (e.key === "Escape") os[1](false);
    }
    document.addEventListener("keydown", onKey);
    return function () { document.removeEventListener("keydown", onKey); };
  }, []);

  react.useEffect(function () {
    var text = String(q || "").trim();
    if (!text) { rs[1]([]); es[1](""); return; }
    var alive = true;
    bs[1](true); es[1]("");
    var timer = setTimeout(function () {
      api.post("/domains/wb-shell/actions/search.query", { q: text, limit: 20 })
        .then(function (j) {
          if (!alive) return;
          var data = (j && j.result) || j || {};
          rs[1](data.items || []);
          if (data.partial) es[1](t("search_partial") + ": " + (data.failed || []).join("、"));
        })
        .catch(function (e) { if (alive) es[1](String((e && e.message) || e)); })
        .then(function () { if (alive) bs[1](false); });
    }, 220);
    return function () { alive = false; clearTimeout(timer); };
  }, [q]);

  function pick(hit) {
    os[1](false);
    st[1]("");
    if (hit.url) {
      window.open(hit.url, "_blank", "noopener,noreferrer");
      return;
    }
    var addon = (props.addons || []).filter(function (a) { return a.id === hit.domainId; })[0];
    if (addon) props.go("addon:" + addon.id + ":" + (hit.view || ""));
  }

  return jsx.jsxs("div", { className: "wb-search-wrap", children: [
    jsx.jsxs("div", { className: "wb-search-bar", children: [
      jsx.jsx("span", { className: "wb-search-icon", children: "⌕" }),
      jsx.jsx("input", {
        ref: inputRef,
        className: "wb-search-input",
        value: q,
        placeholder: t("search_placeholder"),
        onFocus: function () { os[1](true); },
        onChange: function (e) { st[1](e.target.value); os[1](true); },
        onKeyDown: function (e) { if (e.key === "Enter" && results.length) pick(results[0]); },
      }),
      jsx.jsx("kbd", { className: "wb-search-kbd", children: "⌘K" }),
    ] }),
    open && String(q || "").trim()
      ? jsx.jsxs("div", { className: "wb-search-panel", children: [
        loading ? jsx.jsx("div", { className: "wb-search-empty", children: t("searching") }) : null,
        error ? jsx.jsx("div", { className: "wb-search-empty", children: error }) : null,
        !loading && !error && results.length === 0 ? jsx.jsx("div", { className: "wb-search-empty", children: t("search_none") }) : null,
        results.map(function (hit) {
          var addon = (props.addons || []).filter(function (a) { return a.id === hit.domainId; })[0];
          var title = addon ? (pickTitle(addon.title, lang) || addon.id) : hit.domainId;
          return jsx.jsxs("button", { type: "button", className: "wb-search-hit", onClick: function () { pick(hit); }, children: [
            jsx.jsx("span", { className: "wb-search-domain", children: title }),
            jsx.jsxs("span", { className: "wb-search-hit-main", children: [
              jsx.jsx("span", { className: "wb-search-hit-title", children: pickTitle(hit.title, lang) }),
              hit.snippet ? jsx.jsx("span", { className: "wb-search-hit-snippet", children: hit.snippet }) : null,
            ] }),
          ] }, hit.domainId + ":" + hit.id);
        }),
      ] })
      : null,
  ] });
}
  return SearchPanel;
};
