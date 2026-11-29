"use strict";
/**
 * 宿主配置页里的「业务域配置」区块：按各域在宿主登记的配置声明渲染表单。
 *
 * 插件不再各自维护配置页，也不各自建 <domain>_config_scheme 表：声明（分组、控件、
 * 取值范围、默认值）在 registerDomain 时交给宿主，这里只按声明渲染；读写都走
 * wb.configCenter* 一组 action，方案条沿用共享的 config-scheme-bar。
 *
 * 控件全部复用 packages/addons/lib 下的共享件：switch / number-field / SchemeBar / Btn，
 * 不自建开关与数字输入。
 */
var React = require("react");
var h = React.createElement;
var createCommon = require("../../addons/lib/client-common.cjs");
var SW = require("../../addons/lib/switch.cjs");
var NF = require("../../addons/lib/number-field.cjs");
var schemes = require("../../addons/lib/config-scheme-bar.cjs");

var common = createCommon("wbh");

var COPY = {
  zh: {
    section: "插件配置",
    sectionDesc: "由宿主统一托管：方案随云端同步与备份，当前启用哪个方案只存本机。",
    empty: "当前没有插件把配置交给宿主托管。",
    loading: "读取配置中…",
    save: "保存",
    saved: "已保存",
    localOnly: "该域配置只在本机生效，不参与云端同步。",
    groupDefault: "通用",
    noItems: "该域没有可配置项。",
  },
  en: {
    section: "Add-on config",
    sectionDesc: "Host-managed: schemes sync and travel with backups; which scheme this device uses stays local.",
    empty: "No add-on has handed its config to the host yet.",
    loading: "Loading config…",
    save: "Save",
    saved: "Saved",
    localOnly: "This domain's config stays on this device.",
    groupDefault: "General",
    noItems: "This domain has nothing to configure.",
  },
};

/**
 * 把宿主 action 的 { ok, result } 外壳解包成业务数据。
 * 页面直接读 result 里的 domains/declared/values；漏解包会拿到外壳并在渲染期抛错。
 */
function unwrapReply(reply, action) {
  if (reply && reply.ok === false) throw new Error(reply.error || action || "请求失败");
  return reply && reply.result !== undefined ? reply.result : reply;
}

function copyOf(lang) {
  return lang === "en" ? COPY.en : COPY.zh;
}

function shortName(domain) {
  return String(domain || "").replace(/^wb-addon-/, "");
}

/** 每个配置项按 uiType 选控件；值类型只用于比较与提交，不参与控件选择。 */
function itemControl(props) {
  var item = props.item;
  var value = props.values[item.key];
  var save = props.onSave;
  var busy = props.busy;
  var t = props.t;
  if (item.uiType === "switch") {
    return h(SW.Switch, { h: h, checked: value === true, disabled: busy, label: item.name, onChange: function (next) { save(item.key, !!next); } });
  }
  if (item.uiType === "slider") {
    return h(NF.NumberField, {
      h: h, lang: props.lang, integer: true, value: value, min: item.min, max: item.max,
      step: item.step || 1, disabled: busy, label: item.name, onCommit: function (next) { save(item.key, next); },
    });
  }
  if (item.uiType === "select") {
    return h("select", {
      className: "wb-input", value: value === undefined ? "" : String(value), disabled: busy, "aria-label": item.name,
      onChange: function (e) { save(item.key, e.target.value); },
    }, (item.options || []).map(function (option) {
      return h("option", { key: String(option.value), value: String(option.value) }, option.label || String(option.value));
    }));
  }
  if (item.uiType === "multiselect") {
    // 多选清单按仓库约定用原生 checkbox，不做自定义多选组件。
    var picked = Array.isArray(value) ? value : [];
    return h("div", { className: "wbh-config-checks", role: "group", "aria-label": item.name },
      (item.options || []).map(function (option) {
        var on = picked.indexOf(option.value) >= 0;
        return h("label", { key: String(option.value), className: "wbh-config-check" },
          h("input", {
            type: "checkbox", checked: on, disabled: busy,
            onChange: function () {
              save(item.key, on ? picked.filter(function (v) { return v !== option.value; }) : picked.concat([option.value]));
            },
          }),
          h("span", null, option.label || String(option.value)));
      }));
  }
  if (item.uiType === "textarea") {
    return h("textarea", {
      className: "wb-input wbh-config-textarea", value: value === undefined ? "" : String(value), disabled: busy,
      "aria-label": item.name, maxLength: item.maxLength || undefined,
      onChange: function (e) { save(item.key, e.target.value); },
    });
  }
  return h("input", {
    className: "wb-input", type: "text", value: value === undefined ? "" : String(value), disabled: busy,
    "aria-label": item.name, maxLength: item.maxLength || undefined,
    onChange: function (e) { save(item.key, e.target.value); },
  });
}

function domainCard(props) {
  var t = props.t;
  var data = props.data;
  if (!data) return h("div", { className: "wb-card" }, h("div", { className: "wb-msg" }, t.loading));
  if (data.error) return h("div", { className: "wb-card" }, h("div", { className: "wb-err" }, data.error));
  // 声明缺失说明宿主没把该域的 config 登记进来（或返回形状不对），给可读错误而不是整页抛异常。
  if (!data.declared) return h("div", { className: "wb-card" }, h("div", { className: "wb-err" }, t.noItems));
  var groups = (data.declared.groups || []).slice();
  var loose = (data.declared.items || []).filter(function (item) {
    return !groups.some(function (group) { return group.key === item.group; });
  });
  if (loose.length) groups.push({ key: "__loose", title: t.groupDefault, order: 999 });
  var byGroup = function (key) {
    return (data.declared.items || []).filter(function (item) {
      return key === "__loose" ? !groups.some(function (g) { return g.key === item.group; }) : item.group === key;
    });
  };
  return h("div", { className: "wb-card wbh-domain-card" },
    h("div", { className: "wb-card-head" },
      h("h3", null, shortName(data.domain)),
      h("span", { className: "wb-hint" }, data.domain)),
    h(schemes.SchemeBar, {
      prefix: "wbh", lang: props.lang, schemes: data.schemes, activeId: data.activeSchemeId, busy: props.busy,
      copy: {
        none: t.schemeNone || "不使用方案（声明默认值）", defaultHint: t.schemeDefaultHint || "",
        syncedHint: t.schemeSyncedHint || "", confirmDelete: t.schemeConfirmDelete || "",
        fromDefault: t.schemeFromDefault || "",
      },
      onCreate: function (name, from) { props.onScheme("Create", { name: name, from: from }); },
      onRename: function (id, name) { props.onScheme("Rename", { id: id, name: name }); },
      onDelete: function (id) { props.onScheme("Delete", { id: id }); },
      onActivate: function (id) { props.onScheme("Activate", { id: id }); },
    }),
    data.declared.localOnly ? h("div", { className: "wb-hint" }, t.localOnly) : null,
    groups.length === 0 ? h("div", { className: "wb-msg" }, t.noItems) : null,
    groups.map(function (group) {
      return h("div", { key: group.key, className: "wbh-config-group" },
        h("div", { className: "wbh-config-group-title" }, group.title || group.key),
        byGroup(group.key).map(function (item) {
          var overridden = data.overrides && data.overrides[item.key] !== undefined;
          return h("div", { key: item.key, className: "wbh-config-row" },
            h("div", { className: "wbh-config-text" },
              h("div", { className: "wbh-config-label" }, item.name),
              item.description ? h("div", { className: "wb-hint" }, item.description) : null),
            h("div", { className: "wbh-config-ctl" },
              itemControl({ item: item, values: data.values, busy: props.busy, lang: props.lang, t: t, onSave: function (key, value) { props.onSave(key, value); } }),
              overridden
                ? h("button", { type: "button", className: "wb-link", disabled: props.busy, onClick: function () { props.onReset(item.key); } }, t.resetDefault || "恢复默认")
                : null));
        }));
    }));
}

/** 配置页里的业务域区块：先列域，再按需读取每个域的声明与当前值。 */
function DomainsConfig(props) {
  var t = copyOf(props.lang);
  // api.post 返回的是 { ok, result } 外壳，与 host-pages.cjs 的 configAction 保持同一解包口径；
  // 不解包会把外壳当数据，读到 undefined.declared 直接抛错，整块配置区不渲染。
  var call = function (action, args) {
    return props.call(action, args).then(function (reply) { return unwrapReply(reply, action); });
  };
  var listS = React.useState(null);
  var list = listS[0], setList = listS[1];
  var dataS = React.useState({});
  var data = dataS[0], setData = dataS[1];
  var busyS = React.useState(false);
  var busy = busyS[0], setBusy = busyS[1];
  var toastS = React.useState("");
  var toast = toastS[0], setToast = toastS[1];

  function loadDomain(domain) {
    return call("wb.configCenterGet", { domain: domain }).then(function (snapshot) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = snapshot;
        return next;
      });
      return snapshot;
    }).catch(function (error) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = { domain: domain, error: common.errText(error) };
        return next;
      });
    });
  }

  React.useEffect(function () {
    var active = true;
    call("wb.configCenterDomains", {}).then(function (body) {
      if (!active) return;
      var domains = (body && body.domains) || [];
      setList(domains);
      domains.forEach(function (item) { loadDomain(item.domain); });
    }).catch(function (error) {
      if (active) setList([]);
      setToast(common.errText(error));
    });
    return function () { active = false; };
  }, []);

  function mutate(domain, action, args, done) {
    setBusy(true);
    return call(action, Object.assign({ domain: domain }, args)).then(function (snapshot) {
      setData(function (prev) {
        var next = Object.assign({}, prev);
        next[domain] = snapshot;
        return next;
      });
      if (done) done(snapshot);
      setToast(t.saved);
    }).catch(function (error) {
      setToast(common.errText(error));
    }).finally(function () { setBusy(false); });
  }

  if (list === null) return h("div", { className: "wb-msg" }, t.loading);
  if (!list.length) return h("div", { className: "wb-msg" }, t.empty);

  var schemeCopy = {
    schemeNone: props.schemeCopy && props.schemeCopy.none,
    schemeDefaultHint: props.schemeCopy && props.schemeCopy.defaultHint,
    schemeSyncedHint: props.schemeCopy && props.schemeCopy.syncedHint,
    schemeConfirmDelete: props.schemeCopy && props.schemeCopy.confirmDelete,
    schemeFromDefault: props.schemeCopy && props.schemeCopy.fromDefault,
    resetDefault: props.resetDefault,
  };

  return h("div", { className: "wbh-domains-config" },
    h("div", { className: "wb-card-head" },
      h("h3", null, t.section),
      h("span", { className: "wb-hint" }, t.sectionDesc)),
    list.map(function (item) {
      return h(domainCard, Object.assign({ key: item.domain, t: t, lang: props.lang, busy: busy, data: data[item.domain] }, schemeCopy, {
        onSave: function (key, value) {
          var values = {};
          values[key] = value;
          return mutate(item.domain, "wb.configCenterSet", { values: values });
        },
        onReset: function (key) { return mutate(item.domain, "wb.configCenterReset", { keys: [key] }); },
        onScheme: function (verb, args) {
          return mutate(item.domain, "wb.configCenterScheme" + verb, args, function (snapshot) {
            // 方案动作会改「当前方案」，清掉缓存强制重读一次声明与值。
            loadDomain(snapshot.domain || item.domain);
          });
        },
      }));
    }),
    toast ? h("div", { className: "wb-toast" }, toast) : null);
}

module.exports = { DomainsConfig: DomainsConfig, COPY: COPY, itemControl: itemControl, unwrapReply: unwrapReply };
