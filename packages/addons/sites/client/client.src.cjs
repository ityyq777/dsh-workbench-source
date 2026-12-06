// dsh-workbench-sites 浏览器侧源码。构建：node scripts/build-addon-clients.mjs → lib/client.js
var React = require("react");
var h = React.createElement;
var TagFilter = require("./ui/tagfilter.cjs");
var IT = require("../../lib/icon-toggle.cjs");
var SP = require("../../lib/split-panel.cjs");
var createOverlay = require("../../lib/overlay.cjs");
var staged = require("../../lib/staged-dialog.cjs");

(function () {
  var host = window.__WB_HOST__;
  if (!host) {
    console.error("[wb-addon-sites] 缺少 window.__WB_HOST__，无法注册站点视图");
    module.exports = { name: "dsh-workbench-sites", inject: [], apply: function () {} };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var statsView = require("./views/stats.cjs");
  // 配置统一从宿主配置中心读取，不再有插件自带的配置视图。
  var configClient = require("../../lib/config-client.cjs");

  // 图标定义收在 ui/icons.cjs：标签页图标与客户端共用同一份映射。
  var icons = require("./ui/icons.cjs"), Icon = icons.Icon, tabIcon = icons.tabIcon;

  var useState = React.useState;
  var useEffect = React.useEffect;
  var useRef = React.useRef;
  var useMemo = React.useMemo;

  var COPY = require("./ui/copy.cjs");

  function text(lang, key, vars) {
    var dict = COPY[lang] || COPY.zh;
    var value = dict[key] !== undefined ? dict[key] : COPY.zh[key] || key;
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        value = value.split("{" + k + "}").join(String(vars[k]));
      });
    }
    return value;
  }

  // 站点依赖标签子插件：以宿主已安装/启用列表为准；旧宿主没有列表时返回 true，交给后端 capabilities 判断。
  function hostHasAddon(id) {
    var list = host.addons;
    if (!Array.isArray(list)) return true;
    return list.some(function (a) { return a && a.id === id && a.enabled !== false; });
  }

  var cssText = require("./ui/styles.cjs");

  function injectCss() {
    var id = "wb-addon-sites-css";
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement("style");
      el.id = id;
      document.head.appendChild(el);
    }
    if (el.textContent !== cssText) el.textContent = cssText;
  }

  function errText(e) {
    if (!e) return "未知错误";
    return String(e.message || e);
  }

  function callApi(api, name, args) {
    return api.call(name, args || {}).then(function (r) {
      if (!r || r.ok !== true) throw new Error((r && r.error) || "请求失败");
      return r.result;
    });
  }

  function pathLabel(path) {
    return (path || []).map(function (p) { return p.name; }).join(" / ");
  }

  function flattenTree(nodes, depth, out) {
    out = out || [];
    (nodes || []).forEach(function (node) {
      out.push({ node: node, depth: depth || 0 });
      if (node.children && node.children.length) flattenTree(node.children, (depth || 0) + 1, out);
    });
    return out;
  }

  // 对话框外壳（遮罩点击关闭、Esc、Tab 焦点循环、关闭后焦点归位）来自 lib/overlay.cjs。
  var Modal = createOverlay({
    tag: "div",
    maskClass: "wbs-mask",
    dialogClass: "wbs-modal",
    dialogClassOf: function (props) {
      return props.small ? " small" : "";
    },
  });

  // 站点表单外壳：宽表单 + 步骤条都走共享实现（lib/staged-dialog.cjs、lib/stepper.cjs），
  // 这里只声明三步的字段与校验，不再自己画步骤点。
  var SiteFormDialog = staged.createStagedDialog({
    React: React,
    tag: "div",
    displayName: "SiteFormDialog",
    maskClass: "wbs-mask",
    dialogClass: "wbs-modal",
    header: function (p) {
      return h("div", { className: "wbs-modal-title" },
        h(Icon, { name: p.mode === "edit" ? "edit" : "plus", size: 15 }),
        p.title,
        h("button", { type: "button", className: "wbs-mini wbs-modal-x", title: p.cancelLabel, disabled: !!p.submitting, onClick: p.onClose }, h(Icon, { name: "x", size: 15 })),
      );
    },
    closeOnEscape: function (p) { return !p.submitting; },
    closeOnMask: function (p) { return !p.submitting; },
  });

  function SiteFormModal(props) {
    var api = props.api;
    var lang = props.lang || "zh";
    var mode = props.mode;
    var site = props.site;
    var current = props.current || { id: "0", path: [] };
    var tagOn = !!props.tagOn;
    var [name, setName] = useState(site ? site.siteName : "");
    var [desc, setDesc] = useState(site ? site.description : "");
    var [links, setLinks] = useState(function () {
      if (site && site.siteLinks && site.siteLinks.length) {
        return site.siteLinks.map(function (l) {
          return { description: l.description || "", link: l.link || "" };
        });
      }
      return [{ description: "", link: "" }];
    });
    var [defaultIdx, setDefaultIdx] = useState(function () {
      if (site && site.siteLinks) {
        var idx = site.siteLinks.findIndex(function (l) { return l.isDefault; });
        if (idx >= 0) return idx;
      }
      return 0;
    });
    var [dirTree, setDirTree] = useState([]);
    var [dirIds, setDirIds] = useState(function () {
      if (site && site.dirs && site.dirs.length) return site.dirs.map(function (d) { return d.id; });
      return current.id !== "0" ? [current.id] : [];
    });
    var [tags, setTags] = useState(site && site.tags ? site.tags.slice() : []);
    var [tagQuery, setTagQuery] = useState("");
    var [tagResults, setTagResults] = useState([]);
    var [error, setError] = useState("");
    var [saving, setSaving] = useState(false);

    useEffect(function () {
      callApi(api, "siteNodes.tree").then(function (rows) { setDirTree(rows || []); }).catch(function (e) {
        setError(errText(e));
      });
    }, []);

    useEffect(function () {
      if (!tagOn) {
        setTagResults([]);
        return;
      }
      var alive = true;
      var timer = setTimeout(function () {
        callApi(api, "siteTags.search", { text: tagQuery, pageSize: 50 }).then(function (r) {
          if (alive) setTagResults(r.records || []);
        }).catch(function () {
          if (alive) setTagResults([]);
        });
      }, 220);
      return function () { alive = false; clearTimeout(timer); };
    }, [tagQuery, tagOn]);

    var flatDirs = useMemo(function () { return flattenTree(dirTree, 0); }, [dirTree]);

    function toggleDir(id) {
      setDirIds(function (prev) {
        if (prev.indexOf(id) >= 0) return prev.filter(function (x) { return x !== id; });
        return prev.concat([id]);
      });
    }

    function toggleTag(tag) {
      setTags(function (prev) {
        if (prev.some(function (x) { return x.id === tag.id; })) {
          return prev.filter(function (x) { return x.id !== tag.id; });
        }
        return prev.concat([tag]);
      });
    }

    function updateLink(index, key, value) {
      setLinks(function (prev) {
        return prev.map(function (l, i) { return i === index ? Object.assign({}, l, { [key]: value }) : l; });
      });
    }

    function addLink() {
      setLinks(function (prev) { return prev.concat([{ description: "", link: "" }]); });
    }

    function removeLink(index) {
      setLinks(function (prev) {
        var next = prev.filter(function (_, i) { return i !== index; });
        return next.length ? next : [{ description: "", link: "" }];
      });
      if (defaultIdx === index) setDefaultIdx(0);
      else if (defaultIdx > index) setDefaultIdx(defaultIdx - 1);
    }

    function save() {
      if (!String(name).trim()) { setError(text(lang, "requiredName")); return; }
      if (!dirIds.length) { setError(text(lang, "requiredDirs")); return; }
      setSaving(true);
      setError("");
      var siteLinks = links.filter(function (l) {
        return String(l.link || "").trim() || String(l.description || "").trim();
      }).map(function (l, i) {
        return { description: String(l.description || "").trim(), link: String(l.link || "").trim(), isDefault: i === defaultIdx };
      });
      var payload = {
        siteName: String(name).trim(),
        description: String(desc || "").trim(),
        siteLinks: siteLinks,
        dirIds: dirIds,
      };
      if (tagOn) payload.tagIds = tags.map(function (t) { return t.id; });
      var p;
      if (mode === "edit" && site) {
        p = callApi(api, "sites.update", Object.assign({ id: site.id }, payload));
      } else {
        p = callApi(api, "sites.create", payload);
      }
      p.then(function () {
        setSaving(false);
        props.onSaved();
      }).catch(function (e) {
        setSaving(false);
        setError(errText(e));
      });
    }

    var title = mode === "edit" ? text(lang, "editTitle") : text(lang, "createTitle");

    var steps = [
      {
        key: "basic", label: text(lang, "step1"), render: function (hh) {
          return hh("div", { className: "wbctl-form" },
            hh("div", { className: "wbs-field" },
              hh("label", { className: "wbs-label" }, text(lang, "siteName")),
              hh("input", {
                className: "wbs-input",
                value: name,
                placeholder: text(lang, "siteNamePh"),
                onChange: function (e) { setName(e.target.value); },
              })),
            hh("div", { className: "wbs-field" },
              hh("label", { className: "wbs-label" }, text(lang, "desc")),
              hh("textarea", {
                className: "wbs-textarea",
                // 与左侧单行输入框放在同一行，行数收成 2 行，避免右列比左列高出半截。
                rows: 2,
                value: desc,
                placeholder: text(lang, "descPh"),
                onChange: function (e) { setDesc(e.target.value); },
              })),
            hh("div", { className: "wbs-field full" },
              hh("label", { className: "wbs-label" }, text(lang, "linkList")),
              links.map(function (l, i) {
                return hh("div", { className: "wbs-linkrow", key: i },
                  hh("input", {
                    className: "wbs-input",
                    value: l.description,
                    placeholder: text(lang, "linkDesc"),
                    onChange: function (e) { updateLink(i, "description", e.target.value); },
                  }),
                  hh("input", {
                    className: "wbs-input",
                    value: l.link,
                    placeholder: text(lang, "linkUrl"),
                    onChange: function (e) { updateLink(i, "link", e.target.value); },
                  }),
                  hh("label", { className: "wbs-radio", title: text(lang, "setDefault") },
                    hh("input", {
                      type: "radio",
                      name: "wbs-default-link",
                      checked: defaultIdx === i,
                      onChange: function () { setDefaultIdx(i); },
                    }),
                    text(lang, "default"),
                  ),
                  hh("button", { type: "button", className: "wbs-mini", title: text(lang, "removeLink"), onClick: function () { removeLink(i); } }, hh(Icon, { name: "x", size: 13 })),
                );
              }),
              hh("button", { type: "button", className: "wbs-btn sm", onClick: addLink }, hh(Icon, { name: "plus", size: 13 }), text(lang, "addLink")),
            ));
        },
        validate: function () { return String(name).trim() ? "" : text(lang, "requiredName"); },
      },
      {
        key: "dirs", label: text(lang, "step2"), render: function (hh) {
          return hh("div", { className: "wbs-field" },
            hh("div", { className: "wbs-label" }, text(lang, "chooseDirs")),
            !flatDirs.length ? hh("div", { className: "wbs-note" }, text(lang, "noDirs")) : hh("div", { className: "wbs-dirlist" },
              flatDirs.map(function (item) {
                var id = String(item.node.id);
                return hh("label", {
                  key: id,
                  className: "wbs-dircheck",
                  style: { paddingLeft: 6 + item.depth * 16 },
                },
                  hh("input", {
                    type: "checkbox",
                    checked: dirIds.indexOf(id) >= 0,
                    onChange: function () { toggleDir(id); },
                  }),
                  hh("span", null, item.node.name),
                );
              }),
            ),
            hh("div", { className: "wbs-note", style: { marginTop: 8 } }, "站点可同时挂在多个目录下；列表只显示直接挂在该目录的站点，不含子目录。"),
          );
        },
        validate: function () { return dirIds.length ? "" : text(lang, "requiredDirs"); },
      },
      tagOn ? {
        key: "tags", label: text(lang, "step3"), optional: true, render: function (hh) {
          return hh("div", { className: "wbs-field" },
            hh("div", { className: "wbs-label" }, text(lang, "chooseTags")),
            tags.length ? hh("div", { className: "wbs-chips" }, tags.map(function (t) {
              return hh("span", { className: "wbs-chip", key: t.id }, t.name,
                hh("button", { type: "button", onClick: function () { toggleTag(t); }, title: "移除" }, hh(Icon, { name: "x", size: 12 })));
            })) : hh("div", { className: "wbs-note" }, "暂未选择标签"),
            hh("div", { className: "wbs-tagsearch", style: { marginTop: 10 } },
              hh("input", {
                className: "wbs-input",
                value: tagQuery,
                placeholder: text(lang, "tagSearch"),
                onChange: function (e) { setTagQuery(e.target.value); },
              }),
            ),
            hh("div", { className: "wbs-tagresults" }, tagResults.length ? tagResults.map(function (t) {
              var on = tags.some(function (x) { return x.id === t.id; });
              return hh("button", {
                key: t.id,
                type: "button",
                className: "wbs-tagresult" + (on ? " on" : ""),
                onClick: function () { toggleTag(t); },
              },
                hh(Icon, { name: on ? "check" : "plus", size: 12 }),
                hh("span", null, t.name),
              );
            }) : hh("div", { className: "wbs-note", style: { padding: 6 } }, text(lang, "noTags"))),
            hh("div", { className: "wbs-note", style: { marginTop: 8 } }, "标签由标签子插件提供，可多选。"),
          );
        },
      } : null,
    ].filter(Boolean);

    return h(SiteFormDialog, {
      title: title,
      mode: mode,
      cancelLabel: text(lang, "cancel"),
      steps: steps,
      submitting: saving,
      error: error,
      onClose: props.onClose,
      onSubmit: save,
      submitText: text(lang, "save"),
      cancelText: text(lang, "cancel"),
      nextText: text(lang, "nextStep"),
      backText: text(lang, "back"),
      stepsLabel: text(lang, "createTitle"),
    });
  }

  function DirModal(props) {
    var api = props.api;
    var lang = props.lang || "zh";
    var dlg = props.dlg;
    var [name, setName] = useState(dlg.name || "");
    var [error, setError] = useState("");
    var [saving, setSaving] = useState(false);
    var isDelete = dlg.mode === "delete";
    var title = isDelete ? text(lang, "removeDirTitle") : dlg.mode === "rename" ? text(lang, "renameTitle") : text(lang, "addDir");

    function submit() {
      if (!isDelete && !String(name).trim()) {
        setError(text(lang, "requiredName"));
        return;
      }
      setSaving(true);
      setError("");
      var p;
      if (isDelete) p = callApi(api, "siteNodes.delete", { id: dlg.id });
      else if (dlg.mode === "rename") p = callApi(api, "siteNodes.rename", { id: dlg.id, name: String(name).trim() });
      else p = callApi(api, "siteNodes.create", { parentId: dlg.parentId || "0", name: String(name).trim() });
      p.then(function () {
        setSaving(false);
        props.onDone();
      }).catch(function (e) {
        setSaving(false);
        setError(errText(e));
      });
    }

    return h(Modal, { small: true, "aria-label": title, onClose: saving ? null : props.onClose },
      h("div", { className: "wbs-modal-title" },
        h(Icon, { name: isDelete ? "trash" : dlg.mode === "rename" ? "edit" : "folder-plus", size: 15 }),
        title,
        h("button", { type: "button", className: "wbs-mini wbs-modal-x", title: text(lang, "cancel"), onClick: props.onClose }, h(Icon, { name: "x", size: 15 })),
      ),
      isDelete
        ? h("div", { className: "wbs-modal-sub" }, text(lang, "removeDirText", { name: dlg.name || "" }))
        : h("div", null,
          h("label", { className: "wbs-label" }, text(lang, "dirName")),
          h("input", {
            className: "wbs-input",
            value: name,
            autoFocus: true,
            placeholder: "未命名",
            onChange: function (e) { setName(e.target.value); },
            onKeyDown: function (e) { if (e.key === "Enter") submit(); },
          }),
        ),
      h("div", { className: "wbs-formfoot" },
        h("div", { className: "wbs-formerr" }, error || ""),
        h("button", { className: "wbs-btn", disabled: saving, onClick: props.onClose }, text(lang, "cancel")),
        h("button", { className: "wbs-btn primary" + (isDelete ? " danger" : ""), disabled: saving, onClick: submit },
          h(Icon, { name: isDelete ? "trash" : dlg.mode === "rename" ? "check" : "plus", size: 13 }),
          saving ? "…" : isDelete ? text(lang, "confirm") : dlg.mode === "rename" ? text(lang, "save") : text(lang, "create")),
      ),
    );
  }

  function DeleteSiteModal(props) {
    var api = props.api;
    var lang = props.lang || "zh";
    var site = props.site;
    var [saving, setSaving] = useState(false);
    var [error, setError] = useState("");

    function submit() {
      setSaving(true);
      setError("");
      callApi(api, "sites.delete", { id: site.id }).then(function () {
        setSaving(false);
        props.onDone();
      }).catch(function (e) {
        setSaving(false);
        setError(errText(e));
      });
    }

    return h(Modal, { small: true, "aria-label": text(lang, "deleteTitle"), onClose: saving ? null : props.onClose },
      h("div", { className: "wbs-modal-title" },
        h(Icon, { name: "trash", size: 15 }),
        text(lang, "deleteTitle"),
        h("button", { type: "button", className: "wbs-mini wbs-modal-x", title: text(lang, "cancel"), onClick: props.onClose }, h(Icon, { name: "x", size: 15 })),
      ),
      h("div", { className: "wbs-modal-sub" }, text(lang, "deleteText", { name: site.siteName })),
      error ? h("div", { className: "wbs-error" }, error) : null,
      h("div", { className: "wbs-formfoot" },
        h("div", { className: "wbs-grow" }),
        h("button", { className: "wbs-btn", disabled: saving, onClick: props.onClose }, text(lang, "cancel")),
        h("button", { className: "wbs-btn danger", disabled: saving, onClick: submit }, h(Icon, { name: "trash", size: 13 }), saving ? "…" : text(lang, "confirm")),
      ),
    );
  }

  var CFG_FALLBACK = {
    "list.pageSize": 16, "list.sortColumn": "update_time", "list.sortOrder": "desc",
    "ui.confirmDelete": true, "ui.toastDuration": 2600,
    "stats.range": "30d", "stats.top": 10, "stats.showKpi": true,
    "stats.sections": ["links", "fresh", "nodes", "trend", "topTags", "stale", "dup", "orphan", "emptyNodes"],
  };

  function SitesView(props) {
    var lang = props.lang === "en" ? "en" : "zh";
    var cfg = configClient.useConfig(props.api, "sites", CFG_FALLBACK);
    if (!cfg.ready) {
      return h("div", { style: { padding: "48px", textAlign: "center", fontSize: "12.5px", opacity: .6 } }, lang === "en" ? "Loading…" : "载入中…");
    }
    return h(SitesViewBody, Object.assign({}, props, { cfg: cfg.values }));
  }

  function SitesViewBody(props) {
    var api = props.api;
    var lang = props.lang || "zh";
    var cfg = props.cfg || {};
    var cfgSize = Math.floor(Number(cfg["list.pageSize"]));
    if (!(cfgSize > 0)) cfgSize = 16;
    var cfgSortCol = ["update_time", "create_time", "site_name"].indexOf(cfg["list.sortColumn"]) >= 0 ? cfg["list.sortColumn"] : "update_time";
    var cfgSortOrder = cfg["list.sortOrder"] === "asc" ? "asc" : "desc";
    var cfgConfirm = cfg["ui.confirmDelete"] !== false;
    var cfgToast = Math.floor(Number(cfg["ui.toastDuration"]));
    if (!(cfgToast >= 800)) cfgToast = 2600;
    var [kids, setKids] = useState({});
    var kidsRef = useRef({});
    var [expanded, setExpanded] = useState({});
    var [moveMode, setMoveMode] = useState(false);
    var [rootOver, setRootOver] = useState(false);
    var [treeWidth, setTreeWidth] = useState(236);
    var [treeCollapsed, setTreeCollapsed] = useState(false);
    var [current, setCurrent] = useState({ id: "0", path: [] });
    var [sites, setSites] = useState([]);
    var [total, setTotal] = useState(0);
    var [page, setPage] = useState(1);
    var [pageSize, setPageSize] = useState(cfgSize);
    var [textQuery, setTextQuery] = useState("");
    var [searchInput, setSearchInput] = useState("");
    var [tagFilter, setTagFilter] = useState([]);
    var [tagReload, setTagReload] = useState(0);
    var [tagOn, setTagOn] = useState(false);
    var tagOnRef = useRef(false);
    var [sortCol, setSortCol] = useState(cfgSortCol);
    var [sortOrder, setSortOrder] = useState(cfgSortOrder);
    var [loading, setLoading] = useState(false);
    var [error, setError] = useState("");
    var [tick, setTick] = useState(0);
    var [expandedRow, setExpandedRow] = useState(null);
    var [selected, setSelected] = useState({});
    var [editing, setEditing] = useState(null);
    var [dirDlg, setDirDlg] = useState(null);
    var [deleting, setDeleting] = useState(null);
    var [toast, setToast] = useState(null);
    var dragRef = useRef("");
    var crumbsRef = useRef(null);

    var tagKey = tagFilter.slice().sort().join(",");

    function showToast(msg, kind) {
      setToast({ msg: msg, kind: kind || "" });
    }

    useEffect(function () {
      if (!toast) return;
      var timer = setTimeout(function () { setToast(null); }, cfgToast);
      return function () { clearTimeout(timer); };
    }, [toast, cfgToast]);

    useEffect(function () {
      var box = crumbsRef.current;
      if (box) box.scrollLeft = box.scrollWidth;
    }, [current.id, (current.path || []).length]);

    function refreshTree() {
      return callApi(api, "siteNodes.children", { id: 0 }).then(function (root) {
        var map = { "0": root || [] };
        var ids = Object.keys(kidsRef.current).filter(function (id) { return id !== "0"; });
        return Promise.all(ids.map(function (id) {
          return callApi(api, "siteNodes.children", { id: id }).then(function (rows) {
            map[id] = rows || [];
          }).catch(function () {});
        })).then(function () {
          kidsRef.current = map;
          setKids(map);
        });
      }).catch(function (e) {
        showToast(text(lang, "loadFail", { msg: errText(e) }), "err");
      });
    }

    function loadChildren(id) {
      return callApi(api, "siteNodes.children", { id: id }).then(function (rows) {
        var map = Object.assign({}, kidsRef.current);
        map[id] = rows || [];
        kidsRef.current = map;
        setKids(map);
      });
    }

    useEffect(function () {
      refreshTree();
      callApi(api, "sites.capabilities").then(function (r) {
        var on = !!(r && r.tags) && hostHasAddon("wb-addon-tags");
        tagOnRef.current = on;
        setTagOn(on);
        if (!on) setTagFilter([]);
      }).catch(function () {
        tagOnRef.current = false;
        setTagOn(false);
      });
    }, []);

    useEffect(function () {
      var off = api.subscribe(function (msg) {
        if (!msg) return;
        if (msg.event === "sites-changed") setTick(function (x) { return x + 1; });
        if (msg.event === "tags-changed") setTagReload(function (x) { return x + 1; });
        if (msg.event === "site-nodes-changed") {
          setTick(function (x) { return x + 1; });
          refreshTree();
        }
      });
      return function () { if (typeof off === "function") off(); };
    }, []);

    useEffect(function () {
      var alive = true;
      setLoading(true);
      setError("");
      callApi(api, "sites.list", {
        nodeId: current.id,
        text: textQuery,
        tagIds: tagFilter,
        pageNumber: page,
        pageSize: pageSize,
        sortColumn: sortCol,
        sortOrder: sortOrder,
      }).then(function (r) {
        if (!alive) return;
        setSites(r.records || []);
        setTotal(Number(r.total || 0));
      }).catch(function (e) {
        if (!alive) return;
        setSites([]);
        setTotal(0);
        setError(text(lang, "loadFail", { msg: errText(e) }));
      }).finally(function () {
        if (alive) setLoading(false);
      });
      return function () { alive = false; };
    }, [current.id, textQuery, tagKey, page, pageSize, sortCol, sortOrder, tick]);

    useEffect(function () {
      if (current.id === "0") return;
      var alive = true;
      callApi(api, "siteNodes.path", { id: current.id }).then(function (rows) {
        if (!alive) return;
        if (!rows || !rows.length) {
          setCurrent({ id: "0", path: [] });
          return;
        }
        setCurrent({ id: current.id, path: rows });
      }).catch(function () {});
      return function () { alive = false; };
    }, [current.id, tick]);

    function selectDir(id) {
      if (id === "0") {
        setCurrent({ id: "0", path: [] });
        setPage(1);
        return;
      }
      callApi(api, "siteNodes.path", { id: id }).then(function (rows) {
        if (!rows || !rows.length) return;
        setCurrent({ id: id, path: rows });
        setPage(1);
      }).catch(function (e) {
        showToast(text(lang, "opFail", { msg: errText(e) }), "err");
      });
    }

    function toggleNode(node) {
      var open = !!expanded[node.id];
      if (!open && !Object.prototype.hasOwnProperty.call(kidsRef.current, node.id)) {
        loadChildren(node.id).catch(function (e) { showToast(errText(e), "err"); });
      }
      setExpanded(function (prev) {
        var next = Object.assign({}, prev);
        if (open) delete next[node.id];
        else next[node.id] = true;
        return next;
      });
    }

    function applyMove(sourceId, targetId, moveType) {
      callApi(api, "siteNodes.move", { sourceId: sourceId, targetId: targetId, moveType: moveType }).then(function () {
        showToast(text(lang, "moved"));
        refreshTree();
        setTick(function (x) { return x + 1; });
      }).catch(function (e) {
        showToast(text(lang, "opFail", { msg: errText(e) }), "err");
      });
    }

    function onDropNode(e, target) {
      e.preventDefault();
      e.stopPropagation();
      if (!moveMode) return;
      var sourceId = dragRef.current;
      dragRef.current = "";
      if (!sourceId || sourceId === String(target.id)) return;
      // 与源系统一致：拖到折叠目录上成为其子目录，拖到展开目录上排到它后面。
      applyMove(sourceId, target.id, expanded[target.id] ? 2 : 0);
    }

    function onDropRoot(e) {
      e.preventDefault();
      e.stopPropagation();
      setRootOver(false);
      if (!moveMode) return;
      var sourceId = dragRef.current;
      dragRef.current = "";
      if (!sourceId) return;
      // 移回根级不改后端语义：以最后一个根级目录为参照，moveType=2 落在它的同级。
      var roots = (kids["0"] || []).filter(function (n) { return String(n.id) !== String(sourceId); });
      var last = roots[roots.length - 1];
      if (!last) {
        showToast(text(lang, "rootDropEmpty"), "err");
        return;
      }
      applyMove(sourceId, last.id, 2);
    }

    function renderNode(node, depth) {
      var open = !!expanded[node.id];
      var list = kids[node.id] || [];
      return h("div", { key: node.id },
        h("div", {
          className: "wbs-node" + (current.id === String(node.id) ? " active" : ""),
          style: { paddingLeft: 4 + depth * 14 },
          draggable: moveMode,
          onDragStart: function (e) { if (!moveMode) return; dragRef.current = String(node.id); e.dataTransfer.effectAllowed = "move"; },
          onDragOver: function (e) { e.preventDefault(); },
          onDrop: function (e) { onDropNode(e, node); },
        },
          h("span", { className: "wbs-caret" + (open ? " open" : ""), onClick: function (e) { e.stopPropagation(); toggleNode(node); } }, h(Icon, { name: "chevron-right", size: 13 })),
          h("span", { className: "wbs-node-ico" }, h(Icon, { name: open ? "folder-open" : "folder", size: 13 })),
          h("span", { className: "wbs-node-name", onClick: function () { selectDir(String(node.id)); }, title: node.name }, node.name),
          h("span", { className: "wbs-node-actions" },
            h("button", { className: "wbs-mini", title: text(lang, "addChild"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "create", parentId: String(node.id), name: "" }); } }, h(Icon, { name: "plus", size: 13 })),
            h("button", { className: "wbs-mini", title: text(lang, "rename"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "rename", id: String(node.id), name: node.name }); } }, h(Icon, { name: "edit", size: 13 })),
            h("button", { className: "wbs-mini", title: text(lang, "remove"), onClick: function (e) { e.stopPropagation(); setDirDlg({ mode: "delete", id: String(node.id), name: node.name }); } }, h(Icon, { name: "trash", size: 13 })),
          ),
        ),
        open ? list.map(function (child) { return renderNode(child, depth + 1); }) : null,
      );
    }

    function openCreate() { setEditing({ mode: "create", site: null }); }
    function openEdit(site) { setEditing({ mode: "edit", site: site }); }

    function onSaved() {
      setEditing(null);
      showToast(text(lang, "saved"));
      setTick(function (x) { return x + 1; });
    }

    function onDirDone() {
      var dlg = dirDlg;
      setDirDlg(null);
      setTick(function (x) { return x + 1; });
      refreshTree();
      if (dlg && dlg.mode === "create") {
        var parentId = String(dlg.parentId || "0");
        setExpanded(function (prev) {
          var next = Object.assign({}, prev);
          next[parentId] = true;
          return next;
        });
        loadChildren(parentId).catch(function () {});
      }
      if (dlg && dlg.mode === "delete" && current.path.some(function (p) { return String(p.id) === String(dlg.id); })) {
        setCurrent({ id: "0", path: [] });
      }
    }

    function onSiteDeleted() {
      setDeleting(null);
      showToast(text(lang, "deleted"));
      setTick(function (x) { return x + 1; });
      refreshTree();
    }

    function toggleSelected(id) {
      setSelected(function (prev) {
        var next = Object.assign({}, prev);
        if (next[id]) delete next[id];
        else next[id] = true;
        return next;
      });
    }

    var selectedIds = Object.keys(selected).filter(function (id) { return selected[id]; });
    var allSelected = sites.length > 0 && sites.every(function (s) { return selected[s.id]; });

    function toggleAll() {
      if (allSelected) {
        setSelected(function (prev) {
          var next = Object.assign({}, prev);
          sites.forEach(function (s) { delete next[s.id]; });
          return next;
        });
        return;
      }
      setSelected(function (prev) {
        var next = Object.assign({}, prev);
        sites.forEach(function (s) { next[s.id] = true; });
        return next;
      });
    }

    function removeSite(site) {
      callApi(api, "sites.delete", { id: site.id }).then(function () {
        onSiteDeleted();
      }).catch(function (e) {
        showToast(text(lang, "opFail", { msg: errText(e) }), "err");
      });
    }

    function deleteSelected() {
      if (!selectedIds.length) return;
      if (cfgConfirm && !window.confirm(text(lang, "bulkConfirm", { n: selectedIds.length }))) return;
      var chain = Promise.resolve();
      selectedIds.forEach(function (id) {
        chain = chain.then(function () { return callApi(api, "sites.delete", { id: id }); });
      });
      chain.then(function () {
        setSelected({});
        setTick(function (x) { return x + 1; });
        refreshTree();
        showToast(text(lang, "deleted"));
      }).catch(function (e) {
        showToast(text(lang, "opFail", { msg: errText(e) }), "err");
      });
    }

    function sortBy(col) {
      if (sortCol === col) setSortOrder(function (o) { return o === "asc" ? "desc" : "asc"; });
      else { setSortCol(col); setSortOrder("desc"); }
      setPage(1);
    }

    function sortIcon(col) {
      var on = sortCol === col;
      var name = !on ? "arrow-up-down" : sortOrder === "asc" ? "arrow-up" : "arrow-down";
      return h(Icon, { name: name, size: 12, className: "wbs-sort-ico" });
    }

    var pages = Math.max(1, Math.ceil(total / pageSize));
    var tagsVisible = tagOn && hostHasAddon("wb-addon-tags");
    var colCount = tagsVisible ? 6 : 5;

    var treePane = h("aside", { className: "wbs-tree" },
          h("div", { className: "wbs-tree-top" },
            h("span", { className: "wbs-tree-title" }, h(Icon, { name: "folder-tree", size: 13 }), text(lang, "directory")),
            h("span", { className: "wbs-grow" }),
            h(IT.IconToggle, {
              h: h, on: moveMode, icon: h(Icon, { name: "move", size: 14 }),
              label: text(lang, "moveMode"), title: text(lang, "moveModeTip"),
              onClick: function (next) { setMoveMode(next); dragRef.current = ""; },
            }),
            h("button", { className: "wbs-mini", title: text(lang, "addDir"), onClick: function () { setDirDlg({ mode: "create", parentId: "0", name: "" }); } }, h(Icon, { name: "folder-plus", size: 13 })),
            h("button", { className: "wbs-mini", title: text(lang, "refresh"), onClick: refreshTree }, h(Icon, { name: "refresh", size: 13 })),
            h("button", { className: "wbs-mini", title: text(lang, "collapseTree"), onClick: function () { setTreeCollapsed(true); } }, h(Icon, { name: "chevron-left", size: 13 })),
          ),
          h("div", { className: "wbs-tree-scroll" },
          (kids["0"] || []).map(function (node) { return renderNode(node, 1); }),
          moveMode
            ? h("div", {
                className: "wbs-rootdrop" + (rootOver ? " over" : ""),
                onDragOver: function (e) { e.preventDefault(); setRootOver(true); },
                onDragLeave: function () { setRootOver(false); },
                onDrop: onDropRoot,
              }, text(lang, "rootDrop"))
            : null,
          ),
        );

    var mainPane = h("section", { className: "wbs-main" },
          h("div", { className: "wbs-topbar" },
          h("div", {
            className: "wbs-crumbs",
            ref: crumbsRef,
            onWheel: function (e) { var box = e.currentTarget; if (box.scrollWidth > box.clientWidth) { box.scrollLeft += e.deltaY; e.stopPropagation(); } },
          },
            h("button", {
              className: "wbs-crumb home" + (current.id === "0" ? " cur" : ""),
              title: text(lang, "all"),
              "aria-label": text(lang, "all"),
              onClick: function () { selectDir("0"); },
            }, h(Icon, { name: "house", size: 13 })),
            (current.path || []).map(function (p, i) {
              var last = i === current.path.length - 1;
              return h(React.Fragment, { key: String(p.id) },
                h("span", { className: "wbs-sep", "aria-hidden": "true" }, h(Icon, { name: "chevron-right", size: 11 })),
                h("button", {
                  className: "wbs-crumb" + (last ? " cur" : ""),
                  title: p.name,
                  onClick: function () { setCurrent({ id: String(p.id), path: current.path.slice(0, i + 1) }); setPage(1); },
                }, h(Icon, { name: last ? "folder-open" : "folder", size: 12 }), h("span", null, p.name)),
              );
            }),
          ),
          h("div", { className: "wbs-topactions" },
            treeCollapsed ? h("button", { className: "wbs-btn sm", title: text(lang, "showTree"), onClick: function () { setTreeCollapsed(false); } }, h(Icon, { name: "chevron-right", size: 13 }), text(lang, "directory")) : null,
            h("div", { className: "wbs-search" },
              h("input", {
                value: searchInput,
                placeholder: text(lang, "search"),
                onChange: function (e) { setSearchInput(e.target.value); },
                onKeyDown: function (e) {
                  if (e.key === "Enter") { setTextQuery(searchInput.trim()); setPage(1); }
                },
              }),
              h("button", { title: "搜索", onClick: function () { setTextQuery(searchInput.trim()); setPage(1); } }, h(Icon, { name: "search", size: 14 })),
              searchInput ? h("button", { title: "清空", onClick: function () { setSearchInput(""); setTextQuery(""); setPage(1); } }, h(Icon, { name: "x", size: 14 })) : null,
            ),
            h(TagFilter, {
              api: api, text: function (k) { return text(lang, k); }, Icon: Icon, visible: tagsVisible,
              ids: tagFilter, reloadKey: tagReload,
              onChange: function (next) { setTagFilter(next); setPage(1); },
            }),
            h("div", { className: "wbs-grow" }),
            selectedIds.length ? h("button", { className: "wbs-btn danger", onClick: deleteSelected }, h(Icon, { name: "trash", size: 13 }), text(lang, "deleteSelected") + " (" + selectedIds.length + ")") : null,
            h("button", { className: "wbs-btn primary", onClick: openCreate }, h(Icon, { name: "plus", size: 14 }), text(lang, "newSite")),
          ),
        ),
          error ? h("div", { className: "wbs-error" }, error) : null,
          h("div", { className: "wbs-tablewrap" },
            h("table", { className: "wbs-table" },
              h("colgroup", null,
                h("col", { style: { width: 34 } }),
                h("col", null),
                tagsVisible ? h("col", { style: { width: 200 } }) : null,
                h("col", { style: { width: 96 } }),
                h("col", { style: { width: 96 } }),
                h("col", { style: { width: 252 } }),
              ),
              h("thead", null,
                h("tr", null,
                  h("th", null, h("input", { type: "checkbox", checked: allSelected, onChange: toggleAll, "aria-label": "全选" })),
                  h("th", null, text(lang, "siteCol")),
                  tagsVisible ? h("th", { className: "wbs-c-tags" }, text(lang, "tagCol")) : null,
                  h("th", { className: "wbs-th-sort wbs-c-create" + (sortCol === "create_time" ? " on" : ""), onClick: function () { sortBy("create_time"); } }, h("span", { className: "wbs-th-label" }, text(lang, "createTime"), sortIcon("create_time"))),
                  h("th", { className: "wbs-th-sort wbs-c-update" + (sortCol === "update_time" ? " on" : ""), onClick: function () { sortBy("update_time"); } }, h("span", { className: "wbs-th-label" }, text(lang, "updateTime"), sortIcon("update_time"))),
                  h("th", null, text(lang, "actions")),
                ),
              ),
              h("tbody", null,
                loading ? h("tr", null, h("td", { colSpan: colCount }, h("div", { className: "wbs-loading" }, text(lang, "loading")))) : null,
                !loading && !sites.length ? h("tr", null, h("td", { colSpan: colCount },
                  h("div", { className: "wbs-empty" },
                    h("span", { className: "wbs-empty-ico" }, h(Icon, { name: "folder-open", size: 24 })),
                    h("b", null, text(lang, "empty")),
                    h("span", null, text(lang, "emptyHint")),
                  ),
                )) : null,
                !loading ? sites.map(function (s) {
                  var row = h("tr", { key: s.id },
                    h("td", null, h("input", { type: "checkbox", checked: !!selected[s.id], onChange: function () { toggleSelected(s.id); }, "aria-label": "选择" })),
                    h("td", null,
                      s.defaultLink
                        ? h("a", { className: "wbs-site-name", href: s.defaultLink, target: "_blank", rel: "noreferrer noopener", title: s.defaultLink }, s.siteName)
                        : h("div", { className: "wbs-site-name", title: s.siteName }, s.siteName),
                      s.description ? h("div", { className: "wbs-site-desc", title: s.description }, s.description) : null,
                      null,
                    ),
                    tagsVisible ? h("td", { className: "wbs-c-tags" }, s.tags && s.tags.length ? h("div", {
                      className: "wbs-tagstrip",
                      onWheel: function (e) { if (e.currentTarget.scrollWidth > e.currentTarget.clientWidth) { e.currentTarget.scrollLeft += e.deltaY; e.stopPropagation(); } },
                    }, s.tags.map(function (t) {
                      return h("span", { className: "wbs-chip", key: t.id, title: t.name }, t.name);
                    })) : h("span", { className: "wbs-muted" }, "—")) : null,
                    h("td", { className: "wbs-muted wbs-c-create" }, s.createTime || "—"),
                    h("td", { className: "wbs-muted wbs-c-update" }, s.updateTime || "—"),
                    h("td", null,
                      h("div", { className: "wbs-actions" },
                        h("button", { className: "wbs-btn sm", title: text(lang, "links") + " · " + String(s.siteLinks ? s.siteLinks.length : 0), "aria-label": text(lang, "links"), onClick: function () { setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "links" ? null : { id: s.id, type: "links" }); } }, h(Icon, { name: "link", size: 12 })),
                        h("button", { className: "wbs-btn sm", title: text(lang, "dirs") + " · " + String(s.dirs ? s.dirs.length : 0), "aria-label": text(lang, "dirs"), onClick: function () { setExpandedRow(expandedRow && expandedRow.id === s.id && expandedRow.type === "dirs" ? null : { id: s.id, type: "dirs" }); } }, h(Icon, { name: "folder", size: 12 })),
                        h(host.Slot, {
                          slot: "item.actions",
                          item: { kind: "site", id: s.id, title: s.siteName },
                          lang: lang,
                          ownerId: "wb-addon-sites",
                        }),
                        h("button", { className: "wbs-btn sm icononly", title: text(lang, "edit"), onClick: function () { openEdit(s); } }, h(Icon, { name: "edit", size: 13 })),
                        h("button", { className: "wbs-btn sm danger icononly", title: text(lang, "del"), onClick: function () { if (cfgConfirm) setDeleting(s); else removeSite(s); } }, h(Icon, { name: "trash", size: 13 })),
                      ),
                    ),
                  );
                  if (!expandedRow || expandedRow.id !== s.id) return row;
                  var detail = expandedRow.type === "links"
                    ? (s.siteLinks && s.siteLinks.length ? h("table", { className: "wbs-subtable" },
                      h("thead", null, h("tr", null, h("th", null, "描述"), h("th", null, "网址"))),
                      h("tbody", null, s.siteLinks.map(function (l, i) {
                        return h("tr", { key: i },
                          h("td", null, l.isDefault ? h("span", { className: "wbs-def", title: text(lang, "default") }, h(Icon, { name: "star", size: 11 })) : null, l.description || "—"),
                          h("td", null, l.link ? h("a", { href: l.link, target: "_blank", rel: "noreferrer noopener" }, l.link) : "—"),
                        );
                      })),
                    ) : h("div", { className: "wbs-muted" }, text(lang, "noLink")))
                    : (s.dirs && s.dirs.length ? h("div", { className: "wbs-dirpath" }, s.dirs.map(function (d) {
                      return h("div", { key: d.id }, h(Icon, { name: "folder", size: 12 }), (d.path || []).map(function (p) { return p.name; }).join(" / "));
                    })) : h("div", { className: "wbs-muted" }, "未关联目录"));
                  return h(React.Fragment, { key: s.id + ":detail" },
                    row,
                    h("tr", { className: "wbs-expand" }, h("td", { colSpan: colCount }, detail)),
                  );
                }) : null,
              ),
            ),
          ),
          h("div", { className: "wbs-pager" },
            h("span", null, "共 " + total + " 条"),
            h("button", { className: "wbs-btn sm icononly", title: text(lang, "prev"), "aria-label": text(lang, "prev"), disabled: page <= 1, onClick: function () { setPage(Math.max(1, page - 1)); } }, h(Icon, { name: "chevron-left", size: 14 })),
            h("span", { className: "wbs-pager-pos" }, page + " / " + pages),
            h("button", { className: "wbs-btn sm icononly", title: text(lang, "next"), "aria-label": text(lang, "next"), disabled: page >= pages, onClick: function () { setPage(Math.min(pages, page + 1)); } }, h(Icon, { name: "chevron-right", size: 14 })),
            h("select", {
              value: pageSize,
              onChange: function (e) { setPageSize(Number(e.target.value)); setPage(1); },
            }, [16, 30, 50].map(function (n) { return h("option", { key: n, value: n }, n + " / 页"); })),
          ),
        );

    return h("div", { className: "wbs-root wb-fill" },
      h("div", { className: "wbs-body" },
        h(SP.SplitPanel, {
          h: h,
          width: treeWidth,
          minWidth: 200,
          maxWidth: 520,
          collapsed: treeCollapsed,
          onWidth: setTreeWidth,
          label: text(lang, "splitTip"),
          left: treePane,
          right: mainPane,
        }),
      ),

      editing ? h(SiteFormModal, {
        api: api,
        lang: lang,
        mode: editing.mode,
        site: editing.site,
        current: current,
        tagOn: tagsVisible,
        onClose: function () { setEditing(null); },
        onSaved: onSaved,
      }) : null,
      dirDlg ? h(DirModal, {
        api: api,
        lang: lang,
        dlg: dirDlg,
        onClose: function () { setDirDlg(null); },
        onDone: onDirDone,
      }) : null,
      deleting ? h(DeleteSiteModal, {
        api: api,
        lang: lang,
        site: deleting,
        onClose: function () { setDeleting(null); },
        onDone: onSiteDeleted,
      }) : null,
      toast ? h("div", { className: "wbs-toast" + (toast.kind === "err" ? " err" : "") }, toast.msg) : null,
    );
  }

  injectCss();

  host.registerAddon({
    id: "wb-addon-sites",
    version: __ADDON_VERSION__,
    icon: icons.ICONS["globe"],
    views: [
      { id: "stats", icon: tabIcon("chart"), title: { zh: "统计", en: "Stats" }, component: statsView.SitesStatsView },
      { id: "sites", icon: tabIcon("globe"), title: { zh: "记录", en: "Records" }, component: SitesView },
    ],
  });

  module.exports = { name: "dsh-workbench-sites", inject: [], apply: function () {} };
})();
