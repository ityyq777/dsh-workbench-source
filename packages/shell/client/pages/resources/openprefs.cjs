"use strict";
/**
 * 「默认打开方式」页签：按文件后缀列出当前记住的系统默认应用，
 * 可逐项更换或清除；数据只来自本机偏好（resource_open_pref），不参与云同步。
 */
var React = require("react");
var h = React.createElement;
var OpenWith = require("./openwith.cjs");

function extLabel(ext) {
  return ext ? "." + ext : "无扩展名";
}

function OpenPrefsView(props) {
  var api = props.api;
  var prefsState = React.useState(null);
  var prefs = prefsState[0];
  var setPrefs = prefsState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var messageState = React.useState(null);
  var message = messageState[0];
  var setMessage = messageState[1];
  var busyExtState = React.useState("");
  var busyExt = busyExtState[0];
  var setBusyExt = busyExtState[1];
  var pickerState = React.useState(null);
  var picker = pickerState[0];
  var setPicker = pickerState[1];

  function load() {
    return api
      .call("resources.openOptions", {})
      .then(function (r) {
        setPrefs((r && r.prefs) || {});
        setError(null);
      })
      .catch(function (e) {
        setError((e && e.message) || "读取默认打开方式失败");
      });
  }

  React.useEffect(function () {
    load();
  }, []);

  function loadApps(ext) {
    setPicker(function (cur) {
      return cur && cur.ext === ext ? Object.assign({}, cur, { loading: true, error: "" }) : cur;
    });
    return api
      .call("resources.openOptions", { ext: ext })
      .then(function (r) {
        if (r && r.prefs) setPrefs(r.prefs);
        setPicker(function (cur) {
          if (!cur || cur.ext !== ext) return cur;
          return {
            ext: ext,
            loading: false,
            apps: (r && r.apps) || [],
            error: (r && r.error) || "",
            default: (r && r.default) || null,
          };
        });
      })
      .catch(function (e) {
        setPicker(function (cur) {
          if (!cur || cur.ext !== ext) return cur;
          return Object.assign({}, cur, { loading: false, error: (e && e.message) || "读取系统应用失败" });
        });
      });
  }

  function openPicker(ext) {
    setError(null);
    setMessage(null);
    var current = prefs && prefs[ext];
    setPicker({ ext: ext, loading: true, apps: [], error: "", default: current ? { id: current.id, name: current.name } : null });
    loadApps(ext);
  }

  function clearPref(ext) {
    if (busyExt) return Promise.resolve();
    setBusyExt(ext);
    setError(null);
    setMessage(null);
    return api
      .call("resources.setOpenPref", { ext: ext, appId: "" })
      .then(function () {
        setPrefs(function (old) {
          var next = Object.assign({}, old);
          delete next[ext];
          return next;
        });
        setMessage("已清除 " + extLabel(ext) + " 的默认打开应用");
      })
      .catch(function (e) {
        setError((e && e.message) || "清除默认打开应用失败");
      })
      .then(function () {
        setBusyExt("");
      });
  }

  function savePickerPref(appId) {
    var info = picker;
    if (!info) return Promise.resolve();
    var app =
      (info.apps || []).filter(function (a) {
        return a.id === appId;
      })[0] || {};
    setBusyExt(info.ext);
    setError(null);
    return api
      .call("resources.setOpenPref", { ext: info.ext, appId: appId, appName: app.name || "" })
      .then(function (r) {
        setPrefs(function (old) {
          var next = Object.assign({}, old);
          next[info.ext] = { id: r.appId, name: r.appName };
          return next;
        });
        setMessage("已将 " + extLabel(info.ext) + " 的默认打开应用设为：" + r.appName);
        setBusyExt("");
        return r;
      })
      .catch(function (e) {
        setBusyExt("");
        throw e;
      });
  }

  function clearPickerPref() {
    var info = picker;
    if (!info) return Promise.resolve();
    return api
      .call("resources.setOpenPref", { ext: info.ext, appId: "" })
      .then(function () {
        setPrefs(function (old) {
          var next = Object.assign({}, old);
          delete next[info.ext];
          return next;
        });
        setPicker(function (cur) {
          return cur && cur.ext === info.ext ? Object.assign({}, cur, { default: null }) : cur;
        });
        setMessage("已清除 " + extLabel(info.ext) + " 的默认打开应用");
      });
  }

  var exts = prefs
    ? Object.keys(prefs).sort(function (a, b) {
        return a.localeCompare(b);
      })
    : [];

  var head = h(
    "div",
    { className: "wbrs-prefs-head" },
    h("span", null, prefs === null ? "默认打开方式" : String(exts.length) + " 个后缀已设置默认应用"),
    h("span", { className: "wbrs-grow" }),
    h(
      "button",
      {
        type: "button",
        className: "wb-btn ghost",
        disabled: !!busyExt,
        onClick: function () {
          setMessage(null);
          load();
        },
      },
      "刷新",
    ),
  );

  var list;
  if (prefs === null) {
    list = h("p", { className: "wbrs-quiet" }, "读取中…");
  } else if (exts.length === 0) {
    list = h(
      "div",
      { className: "wbrs-empty" },
      h("strong", null, "还没有设置默认打开应用"),
      h("p", null, "在「资源」页双击文件或右键选择「打开方式…」，选定应用并勾选「以后都用这种方式打开」，这里就会列出每个后缀的默认应用。"),
    );
  } else {
    list = h(
      "div",
      { className: "wbrs-prefs-list", role: "list" },
      exts.map(function (ext) {
        var pref = prefs[ext] || {};
        var busy = busyExt === ext;
        return h(
          "div",
          { key: ext || "noext", className: "wbrs-pref-row", role: "listitem" },
          h("span", { className: "wbrs-pref-ext" }, h("code", { className: "wbrs-mono" }, extLabel(ext))),
          h(
            "span",
            { className: "wbrs-pref-main" },
            h("strong", null, pref.name || pref.id || "未知应用"),
            h("span", { className: "wbrs-mono" }, pref.id || ""),
          ),
          h(
            "span",
            { className: "wbrs-inline" },
            h(
              "button",
              {
                type: "button",
                className: "wb-btn ghost",
                disabled: busy,
                onClick: function () {
                  openPicker(ext);
                },
              },
              "更改",
            ),
            h(
              "button",
              {
                type: "button",
                className: "wb-btn ghost",
                disabled: busy,
                onClick: function () {
                  clearPref(ext);
                },
              },
              busy ? "清除中…" : "清除",
            ),
          ),
        );
      }),
    );
  }

  return h(
    "div",
    { className: "wbrs-prefs-page" },
    head,
    error
      ? h(
          "div",
          { className: "wbrs-inline" },
          h("span", { className: "wb-err" }, error),
          h(
            "button",
            {
              type: "button",
              className: "wb-btn ghost",
              onClick: function () {
                setError(null);
                load();
              },
            },
            "重试",
          ),
        )
      : null,
    list,
    message ? h("div", { className: "wb-toast", role: "status" }, message) : null,
    picker
      ? h(OpenWith.OpenWithDialog, {
          title: "更改默认打开方式 · " + extLabel(picker.ext),
          hint: "选择用于打开 " + extLabel(picker.ext) + " 文件的默认系统应用",
          item: { name: extLabel(picker.ext), ext: picker.ext },
          apps: picker.apps,
          loading: picker.loading,
          error: picker.error,
          currentDefault: picker.default,
          confirmLabel: "设为默认",
          hideRemember: true,
          onReload: function () {
            loadApps(picker.ext);
          },
          onOpen: savePickerPref,
          onClearDefault: clearPickerPref,
          onClose: function () {
            setPicker(null);
          },
        })
      : null,
  );
}

module.exports = { OpenPrefsView: OpenPrefsView };
