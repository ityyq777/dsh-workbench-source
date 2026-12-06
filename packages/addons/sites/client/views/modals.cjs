// 站点客户端的三类弹窗：新建/编辑站点（分步表单）、目录编辑、删除确认。
// 共享外壳与文案助手统一来自 client/shared/kit.cjs，避免和主文件各存一份。
var React = require("react");
var h = React.createElement;
var useState = React.useState;
var useEffect = React.useEffect;
var useMemo = React.useMemo;
var kit = require("../shared/kit.cjs");
var Icon = kit.Icon;
var text = kit.text;
var errText = kit.errText;
var callApi = kit.callApi;
var flattenTree = kit.flattenTree;
var Modal = kit.Modal;
var SiteFormDialog = kit.SiteFormDialog;
var TagFilter = require("../ui/tagfilter.cjs");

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


module.exports = { SiteFormModal: SiteFormModal, DirModal: DirModal, DeleteSiteModal: DeleteSiteModal };
