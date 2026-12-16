"use strict";
/**
 * 插槽贡献：凭据选择器（secret.picker）。
 *
 * 归属关系：凭据、凭据集、解锁状态都只归保险箱；需要凭据的插件（邮件账户表单）只放落点并声明
 * 「给我一个凭据」，不再自己拼 vault.status / vault.unlock / vault.setGet / vault.secretList。
 * 解锁/初始化也在这里完成，避免「装了但没解锁」「没装插件」两套门禁语义并存。
 *
 * 契约（由落点传入）：
 *  - setId / onSetChange(id, set)：可选；传了 setType 就只列该类型的凭据集，选中集合后再列集合内凭据；
 *  - value / onChange(id, secret)：已选凭据 id 与选择回调；
 *  - setType：凭据集类型（如邮件账户用 "account"）；不传则直接在全库凭据里选；
 *  - disabled：只禁用选择本身，不影响解锁与初始化。
 */
var C = require("./common.cjs");
var Lock = require("./lock.cjs");
var Kinds = require("./kinds.cjs");
var SecretField = require("../../../lib/secret-field.cjs");
var FilterChecklist = require("../../../lib/filter-checklist.cjs");
var dictOf = require("../../../lib/client/i18n.cjs").dictOf;

var PAGE = 20;

function t(lang, zh, en) {
  return lang === "en" ? en : zh;
}

function kindText(lang, kind) {
  var map = dictOf({ zh: Kinds.KIND_LABEL, en: Kinds.KIND_LABEL_EN }, lang);
  return map[kind] || kind || t(lang, "凭据", "Credential");
}

/** 初始化表单：口令至少 12 位，两次输入一致；成功后就地刷新守卫。 */
function SetupForm(props) {
  var h = props.h;
  var React = props.React;
  var C = props.C;
  var api = props.api;
  var lang = props.lang;
  var busyS = React.useState(false);
  var passS = React.useState("");
  var pass2S = React.useState("");
  var showS = React.useState({ pass: false, pass2: false });
  var errS = React.useState("");

  function submit(e) {
    if (e && typeof e.preventDefault === "function") e.preventDefault();
    if (busyS[0]) return;
    var p = passS[0];
    if (p.length < 12) return errS[1](t(lang, "主口令至少 12 个字符", "The master password needs at least 12 characters"));
    if (p !== pass2S[0]) return errS[1](t(lang, "两次输入的主口令不一致", "The two passwords do not match"));
    busyS[1](true);
    errS[1]("");
    C.call(api, "vault.setup", { passphrase: p }).then(function () {
      busyS[1](false);
      passS[1]("");
      pass2S[1]("");
      if (props.onDone) props.onDone();
    }).catch(function (error) {
      busyS[1](false);
      errS[1](C.errText(error));
    });
  }

  function secretInput(value, show, onChange, onToggle, autoComplete) {
    return h(SecretField, {
      h: h,
      value: value,
      show: show,
      autoComplete: autoComplete,
      onChange: onChange,
      onToggle: onToggle,
    });
  }

  return h("div", { className: "wbv-gate" },
    h("div", { className: "wbv-gate-title" }, t(lang, "先初始化保险箱", "Set up the vault")),
    h("p", { className: "wbv-gate-hint" },
      t(lang, "还没设置主口令。所有凭据都由它解锁，请在所有设备上使用同一个。",
        "No master password yet. It unlocks every credential — use the same one on all devices.")),
    h(C.Notice, { h: h, kind: "error", text: errS[0] }),
    h("form", { className: "wbv-gate-form", onSubmit: submit },
      h(C.Field, { h: h, label: t(lang, "主口令（至少 12 位）", "Master password (12+ chars)") },
        secretInput(passS[0], showS[0].pass, function (v) { passS[1](v); },
          function () { showS[1](Object.assign({}, showS[0], { pass: !showS[0].pass })); }, "new-password")),
      h(C.Field, { h: h, label: t(lang, "再输一次", "Repeat password") },
        secretInput(pass2S[0], showS[0].pass2, function (v) { pass2S[1](v); },
          function () { showS[1](Object.assign({}, showS[0], { pass2: !showS[0].pass2 })); }, "new-password")),
      h("div", { className: "wbv-gate-foot" },
        h(C.Btn, { h: h, kind: "primary", type: "submit" },
          busyS[0] ? t(lang, "初始化中…", "Setting up…") : t(lang, "初始化", "Set up")))));
}

/**
 * 单个可搜索下拉：只负责取数与展示，不知道取的是集合还是凭据。
 * 搜索、分页、空态全部复用共享 FilterChecklist。
 */
function PickerField(props) {
  var h = props.h;
  var React = props.React;
  var C = props.C;
  var lang = props.lang;
  var disabled = props.disabled === true;
  var scope = props.scope || "";
  var S = React.useState;
  var openS = S(false);
  var qS = S("");
  var rowsS = S([]);
  var pageS = S(1);
  var loadS = S(false);
  var errS = S("");
  var knownS = S({});
  var boxRef = React.useRef ? React.useRef(null) : { current: null };
  var open = openS[0];
  var rows = rowsS[0];
  var value = String(props.value || "");

  function remember(items) {
    knownS[1](function (prev) {
      var next = Object.assign({}, prev);
      items.forEach(function (item) { next[item.id] = item; });
      return next;
    });
  }

  function fetch(query) {
    return Promise.resolve(props.load(query)).then(function (items) {
      var list = (items || []).map(function (item) {
        return { id: item.id, name: item.name, kind: item.kind, meta: item.meta, secretCount: item.secretCount };
      });
      remember(list);
      return list;
    });
  }

  React.useEffect(function () {
    var alive = true;
    loadS[1](true);
    fetch("").then(function (items) {
      if (!alive) return;
      rowsS[1](items);
      pageS[1](1);
      loadS[1](false);
    }).catch(function (error) {
      if (!alive) return;
      loadS[1](false);
      errS[1](C.errText(error));
    });
    return function () { alive = false; };
  }, [scope]);

  React.useEffect(function () {
    if (!open) return;
    var alive = true;
    loadS[1](true);
    errS[1]("");
    var timer = setTimeout(function () {
      fetch(qS[0]).then(function (items) {
        if (!alive) return;
        rowsS[1](items);
        pageS[1](1);
        loadS[1](false);
      }).catch(function (error) {
        if (!alive) return;
        rowsS[1]([]);
        loadS[1](false);
        errS[1](C.errText(error));
      });
    }, 180);
    return function () {
      alive = false;
      clearTimeout(timer);
    };
  }, [open, qS[0], scope]);

  React.useEffect(function () {
    if (!open) return;
    function onDown(e) {
      var box = boxRef.current;
      if (box && !box.contains(e.target)) openS[1](false);
    }
    function onKey(e) {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        openS[1](false);
      }
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return function () {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  var picked = knownS[0][value] || null;
  var missing = !!value && !picked && !loadS[0];
  var label = !value
    ? props.placeholder
    : picked
      ? props.format(picked)
      : props.missingLabel(value);
  var shown = rows.slice(0, pageS[0] * PAGE);
  var hasMore = pageS[0] * PAGE < rows.length;

  function pick(id) {
    var item = knownS[0][id] || rows.filter(function (x) { return x.id === id; })[0] || null;
    openS[1](false);
    if (props.onPick) props.onPick(id, item);
  }

  return h("div", { className: "wbv-picker", ref: boxRef },
    h("button", {
      type: "button",
      className: "wbv-picker-trigger" + (value && !missing ? " is-set" : "") + (missing ? " is-missing" : ""),
      disabled: disabled,
      "aria-haspopup": "listbox",
      "aria-expanded": open ? "true" : "false",
      onClick: function () { openS[1](!open); },
    },
    h("span", { className: "wbv-picker-label" }, label),
    h("span", { className: "wbv-picker-caret", "aria-hidden": "true" }, "▾")),
    missing
      ? h("p", { className: "wbv-picker-warn" }, props.missingText)
      : null,
    open
      ? h("div", { className: "wbv-picker-panel", role: "group", "aria-label": props.title },
          h(FilterChecklist, {
            h: h,
            mode: "single",
            items: shown.map(function (item) {
              return { id: item.id, name: item.name, meta: props.meta(item) };
            }),
            selected: value ? [value] : [],
            onPick: pick,
            query: qS[0],
            onQuery: function (v) { qS[1](v); },
            title: props.title,
            total: rows.length,
            searchPlaceholder: props.searchPlaceholder,
            groupLabel: props.title,
            loading: loadS[0],
            hasMore: hasMore,
            onLoadMore: function () { pageS[1](pageS[0] + 1); },
            emptyText: props.emptyText,
            noMatchText: props.noMatchText,
            noMoreText: rows.length > PAGE ? t(lang, "没有更多", "No more") : "",
            loadingText: t(lang, "加载中…", "Loading…"),
            disabled: disabled,
          }),
          errS[0] ? h(C.Notice, { h: h, kind: "error", text: errS[0] }) : null,
          rows.length
            ? h("div", { className: "wbv-picker-foot" },
                t(lang, "已加载 " + shown.length + " / 共 " + rows.length,
                  "Loaded " + shown.length + " of " + rows.length))
            : null)
      : null);
}

module.exports = function createSlotSecretPicker(deps) {
  var React = deps.React;
  var h = deps.h;
  var injectCss = typeof deps.injectCss === "function" ? deps.injectCss : function () {};

  return function SlotSecretPicker(props) {
    React.useEffect(function () { injectCss(); }, []);

    var api = props.api;
    var lang = props.lang === "en" ? "en" : "zh";
    var disabled = props.disabled === true;
    var setType = String(props.setType || "");
    var setId = String(props.setId || "");
    var value = String(props.value || "");
    var st = Lock.use({ React: React, api: api, C: C });

    if (!st.ready) {
      return h("div", { className: "wbv-picker" },
        h("div", { className: "wbv-picker-note", role: "status" },
          t(lang, "正在检查保险箱状态…", "Checking the vault…")));
    }
    if (!st.initialized) {
      return h(SetupForm, {
        h: h, React: React, C: C, api: api, lang: lang,
        onDone: function () { st.refresh(); },
      });
    }
    if (st.locked) {
      return h("div", { className: "wbv-picker" },
        h(Lock.Gate, {
          h: h, React: React, api: api,
          title: t(lang, "保险箱已锁定", "Vault is locked"),
          hint: t(lang, "输入主口令解锁，解锁后就能在这里选凭据。", "Unlock with the master password to pick a credential here."),
          onUnlocked: function () { st.refresh(); },
        }),
        st.error ? h(C.Notice, { h: h, kind: "error", text: st.error }) : null);
    }

    var setField = null;
    if (setType) {
      setField = h(PickerField, {
        h: h, React: React, C: C, lang: lang,
        disabled: disabled,
        value: setId,
        placeholder: t(lang, "选择凭据集", "Choose a credential set"),
        title: t(lang, "凭据集", "Credential sets"),
        searchPlaceholder: t(lang, "搜索集合名", "Search set name"),
        emptyText: t(lang, "还没有这类凭据集", "No sets of this type yet"),
        noMatchText: t(lang, "没有匹配的集合", "No matching set"),
        missingText: t(lang, "原集合已失效，请重新选择", "The bound set is gone — pick another one"),
        missingLabel: function (id) { return t(lang, "集合 " + id.slice(0, 8), "Set " + id.slice(0, 8)); },
        format: function (item) {
          return item.name + (item.secretCount ? " · " + item.secretCount + t(lang, " 条凭据", " credentials") : "");
        },
        meta: function (item) {
          return t(lang, (item.secretCount || 0) + " 条凭据", (item.secretCount || 0) + " credentials");
        },
        load: function (query) {
          return C.call(api, "vault.setList", { type: setType, q: query || "" }).then(function (r) {
            return r && Array.isArray(r.items) ? r.items : [];
          });
        },
        onPick: function (id, item) {
          if (props.onSetChange) props.onSetChange(id, item);
        },
      });
    }

    var secretLoad = null;
    if (setType) {
      if (!setId) {
        secretLoad = h("div", { className: "wbv-picker-note", role: "status" },
          t(lang, "先选择凭据集，再从集合里挑一条凭据。", "Pick a credential set first, then choose a credential inside it."));
      } else {
        secretLoad = h(PickerField, {
          h: h, React: React, C: C, lang: lang,
          disabled: disabled,
          scope: setId,
          value: value,
          placeholder: t(lang, "选择集合里的凭据", "Choose a credential in this set"),
          title: t(lang, "凭据", "Credentials"),
          searchPlaceholder: t(lang, "搜索凭据名称或备注", "Search by name or note"),
          emptyText: t(lang, "这个集合里还没有凭据", "This set has no credentials yet"),
          noMatchText: t(lang, "没有匹配的凭据", "No matching credential"),
          missingText: t(lang, "原凭据已失效，请重新选择", "The bound credential is gone — pick another one"),
          missingLabel: function (id) { return t(lang, "凭据 " + id.slice(0, 8), "Credential " + id.slice(0, 8)); },
          format: function (item) { return item.name + " · " + kindText(lang, item.kind); },
          meta: function (item) {
            var meta = item && item.meta;
            var user = meta && (meta.username || meta.user || meta.login);
            var sub = typeof user === "string" ? user : "";
            return kindText(lang, item.kind) + (sub ? " · " + sub : "");
          },
          load: function (query) {
            return C.call(api, "vault.setGet", { id: setId }).then(function (r) {
              var set = r && r.secrets ? r : r && r.result && r.result.secrets ? r.result : r;
              var secrets = set && Array.isArray(set.secrets) ? set.secrets : [];
              var q = String(query || "").trim().toLowerCase();
              return secrets.filter(function (x) {
                if (!q) return true;
                return (String(x.name || "") + " " + String(x.kind || "")).toLowerCase().indexOf(q) >= 0;
              }).map(function (x) {
                return { id: x.id, name: x.name, kind: x.kind, meta: x.meta };
              });
            });
          },
          onPick: function (id, item) {
            if (props.onChange) props.onChange(id, item);
          },
        });
      }
    } else {
      secretLoad = h(PickerField, {
        h: h, React: React, C: C, lang: lang,
        disabled: disabled,
        value: value,
        placeholder: t(lang, "选择保险箱凭据", "Choose a vault credential"),
        title: t(lang, "凭据", "Vault credentials"),
        searchPlaceholder: t(lang, "搜索凭据名称或备注", "Search by name or note"),
        emptyText: t(lang, "还没有凭据", "No credentials yet"),
        noMatchText: t(lang, "没有匹配的凭据", "No matching credential"),
        missingText: t(lang, "原凭据已失效，请重新选择", "The bound credential is gone — pick another one"),
        missingLabel: function (id) { return t(lang, "凭据 " + id.slice(0, 8), "Credential " + id.slice(0, 8)); },
        format: function (item) { return item.name + " · " + kindText(lang, item.kind); },
        meta: function (item) { return kindText(lang, item.kind); },
        load: function (query) {
          return C.call(api, "vault.secretList", { q: query || "" }).then(function (r) {
            return r && Array.isArray(r.items) ? r.items : [];
          });
        },
        onPick: function (id, item) {
          if (props.onChange) props.onChange(id, item);
        },
      });
    }

    return h("div", { className: "wbv-picker-stack" },
      setType
        ? h("div", { className: "wbv-field" },
            h("span", { className: "wbv-label" }, props.setLabel || t(lang, "凭据集", "Credential set")),
            setField)
        : null,
      h("div", { className: "wbv-field" },
        h("span", { className: "wbv-label" }, props.secretLabel || t(lang, "凭据", "Credential")),
        secretLoad));
  };
};
