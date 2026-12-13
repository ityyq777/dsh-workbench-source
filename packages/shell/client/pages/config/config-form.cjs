"use strict";
// 分组/条目标题可能声明成本地化对象，渲染前统一归一。
var pickTitle = require("../../parts/title-text.cjs").pickTitle;
/**
 * 声明驱动的配置表单：只看配置声明就能画出表单。
 *
 * - 控件选择只看 `uiType`（兼容宿主的 `type` 旧字段，见 UI_ALIAS）；
 * - 是否显示只看 `condition`（交给 config-condition.cjs，宿主偏好页与插件配置区块共用一套语义）；
 * - 行结构、禁用态、锁定原因、恢复默认链接也只在这里写一次。
 *
 * 三处调用点：host-pages.cjs（宿主偏好）、host-config-domains.cjs（插件配置）、
 * cloud-settings.cjs（云端同步策略）。页面里不再出现 `uiType ===` / `type ===` 的控件分支。
 *
 * 不依赖任何业务域：控件全部复用 packages/addons/lib 下的共享件（switch / number-field）。
 */
var React = require("react");
var h = React.createElement;
var Condition = require("./config-condition.cjs");
var SW = require("../../../../addons/lib/switch.cjs");
var NF = require("../../../../addons/lib/number-field.cjs");
var DS = require("../../../../addons/lib/dropdown-select.cjs");
var Draft = require("./config-draft.cjs");
// 「说明」用共享折叠面板（原生 <details>），不在表单里另写展开状态。
var Disclosure = require("../../../../addons/lib/disclosure.cjs").createDisclosure(React).Disclosure;

/** 宿主偏好用 `type` 描述值类型，插件声明用 `uiType`；这里把旧字段映射成控件类型。 */
var UI_ALIAS = {
  boolean: "switch",
  number: "slider",
  string: "input",
  "string[]": "multiselect",
};

function keyOf(item) {
  return String(item.key != null ? item.key : item.id);
}

function uiTypeOf(item) {
  return item.uiType || UI_ALIAS[item.type] || item.type || "input";
}

function labelOf(item) {
  return item.label || item.name || keyOf(item);
}

function descriptionOf(item) {
  return item.description || "";
}

function word(t, key, lang, zh, en) {
  if (typeof t === "function") {
    var got = t(key);
    if (got && got !== key) return got;
  }
  return lang === "en" ? en : zh;
}

function colonOf(lang) {
  return lang === "en" ? ": " : "：";
}

/**
 * 一项的说明：原样返回声明里的 description。
 *
 * 说明由声明方逐项写成完整多行文字（讲清是什么、什么时候会改、改成不同取值会怎样），
 * 表单这边不再用拼接的办法补范围与候选值——那只会把声明方该讲的话摊薄成模板。
 * 文本里的换行由 `.wbh-config-desc` 的 `white-space:pre-line` 原样呈现。
 */
function explainOf(item) {
  return descriptionOf(item);
}

/** 选项既允许 `{ value, label }`，也允许带 `labelKey`（文案归声明方，表单只负责取词）。 */
function optionLabel(option, t) {
  if (option === null || option === undefined) return "";
  if (typeof option !== "object") return String(option);
  if (option.labelKey) return t ? t(option.labelKey) : String(option.labelKey);
  if (option.label !== undefined) return String(option.label);
  return String(option.value);
}

function optionValue(option) {
  return option !== null && typeof option === "object" ? option.value : option;
}

function optionsOf(item) {
  return Array.isArray(item.options) ? item.options : [];
}

/**
 * 文本/多行文本控件：本地草稿 + 停手后提交。
 *
 * 不能让按键直接落库：每次写库父级都会把整份表单置 busy 并按服务端快照回写值，移动端
 * 聚焦中的输入框一旦被 disable 就收不到后续输入（软键盘随即收起），等于打几个字就被踢出来。
 * 这里先改本地草稿，停手 400ms 或失焦时提交一次；落库期间不锁输入，服务端值在没有未提交
 * 草稿时才覆盖草稿——「输入中的值」和「已保存的值」各归各的。
 */
function ConfigTextControl(props) {
  var incoming = props.value === undefined || props.value === null ? "" : String(props.value);
  var state = React.useState({ draft: incoming, dirty: false });
  var draftState = state[0];
  var setDraftState = state[1];
  var queueRef = React.useRef(null);
  if (!queueRef.current) {
    queueRef.current = Draft.createCommitQueue({
      delay: props.delay,
      commit: function (next) { return props.onCommit(next); },
    });
  }
  var queue = queueRef.current;

  // 关掉面板/切走分组时把还没提交的字交出去，别让用户的输入跟着视图一起消失。
  React.useEffect(function () { return function () { queue.flush(); }; }, []);

  // 服务端值已经追平草稿就算干净，避免「响应先回来、状态后更新」时闪回旧值。
  var dirty = draftState.dirty && draftState.draft !== incoming;
  var display = dirty ? draftState.draft : incoming;
  var inputProps = {
    className: props.multiline ? "wb-input wbh-config-textarea" : "wb-input",
    value: display,
    disabled: Boolean(props.locked),
    "aria-label": props.label,
    maxLength: props.maxLength || undefined,
    onChange: function (event) {
      var next = event.target.value;
      setDraftState({ draft: next, dirty: true });
      queue.schedule(next);
    },
    onBlur: function () { queue.flush(); },
  };
  if (props.multiline) return h("textarea", inputProps);
  inputProps.type = "text";
  return h("input", inputProps);
}

/** 单个配置项 → 控件；除这里之外，任何页面都不该再按类型分支。 */
function itemControl(props) {
  var item = props.item;
  var ui = uiTypeOf(item);
  var value = props.value;
  // `disabled` 是「这一项当前不可改」（条件不满足、整组锁定）；`busy` 只是「正在落库」。
  // 文本控件只在真正锁定时禁用——落库期间禁用会让移动端键盘跟着收起来。
  var locked = Boolean(props.disabled);
  var busy = locked || Boolean(props.busy);
  var save = props.onCommit;
  var t = props.t;
  if (ui === "switch") {
    return h(SW.Switch, {
      h: h,
      checked: value === true,
      disabled: busy,
      label: labelOf(item),
      onChange: function (next) { save(!!next); },
    });
  }
  if (ui === "slider" || ui === "number") {
    // 范围改由「说明」按钮里的整段说明承载，控件下面不再单独挂一行提示。
    return h(NF.NumberField, {
      h: h,
      lang: props.lang,
      integer: item.integer !== false,
      value: value,
      min: item.min,
      max: item.max,
      step: item.step || 1,
      disabled: busy,
      label: labelOf(item),
      hint: false,
      onCommit: function (next) { save(next); },
    });
  }
  if (ui === "select") {
    return h(DS.Select, {
      className: "wb-input",
      value: value === undefined || value === null ? "" : String(value),
      disabled: busy,
      ariaLabel: labelOf(item),
      placeholder: "请选择",
      onChange: function (event) { save(event.target.value); },
    }, optionsOf(item).map(function (option) {
      var optionVal = optionValue(option);
      return h("option", { key: String(optionVal), value: String(optionVal) }, optionLabel(option, t));
    }));
  }
  if (ui === "actions") {
    // action 白名单：候选项由宿主 actionCatalog 下发（已过滤硬底线），这里只做多选与回写。
    // 留空表示「不额外限制」，所以没有全选/清空按钮；候选之外的历史值照原样保留并可单独移除。
    var picked = Array.isArray(value) ? value.map(String) : [];
    var options = Array.isArray(props.actionOptions) ? props.actionOptions : [];
    var known = {};
    options.forEach(function (row) { known[row.name] = true; });
    var extras = picked.filter(function (name) { return !known[name]; });
    function toggle(name) {
      if (busy) return;
      save(name && picked.indexOf(name) >= 0 ? picked.filter(function (n) { return n !== name; }) : picked.concat(name ? [name] : []));
    }
    var rows = options.map(function (row) {
      var on = picked.indexOf(row.name) >= 0;
      return h("label", { key: row.name, className: "wbh-config-check", title: row.description || row.name },
        h("input", {
          type: "checkbox",
          checked: on,
          disabled: busy,
          onChange: function () { toggle(row.name); },
        }),
        h("span", { className: "wbh-config-check-name" }, row.name),
        row.domain && row.domain !== "wb-shell" ? h("span", { className: "wbh-config-check-domain" }, row.domain) : null);
    });
    return h("div", { className: "wbh-config-actions", role: "group", "aria-label": labelOf(item) },
      options.length ? null : h("div", { className: "wb-hint" }, t ? t("config_actions_empty") : "无法读取 action 目录，仍可保留已选值。"),
      h("div", { className: "wbh-config-checks" }, rows),
      extras.length ? h("div", { className: "wbh-config-extras" },
        h("span", { className: "wb-hint" }, t ? t("config_actions_extra") : "目录外的值"),
        extras.map(function (name) {
          return h("button", {
            key: name, type: "button", className: "wb-btn", disabled: busy,
            title: t ? t("config_actions_remove") : "移除",
            onClick: function () { toggle(name); },
          }, name + " ×");
        })) : null);
  }
  if (ui === "multiselect") {
    // 多选清单按仓库约定用原生 checkbox，不另造多选组件。
    var picked = Array.isArray(value) ? value : [];
    return h("div", { className: "wbh-config-checks", role: "group", "aria-label": labelOf(item) },
      optionsOf(item).map(function (option) {
        var optionVal = optionValue(option);
        var on = picked.indexOf(optionVal) >= 0;
        return h("label", { key: String(optionVal), className: "wbh-config-check" },
          h("input", {
            type: "checkbox",
            checked: on,
            disabled: busy,
            onChange: function () {
              save(on ? picked.filter(function (each) { return each !== optionVal; }) : picked.concat([optionVal]));
            },
          }),
          h("span", null, optionLabel(option, t)));
      }));
  }
  if (ui === "textarea") {
    return h(ConfigTextControl, {
      value: value,
      locked: locked,
      label: labelOf(item),
      maxLength: item.maxLength,
      multiline: true,
      delay: props.textDelay,
      onCommit: save,
    });
  }
  if (ui === "modules") {
    return moduleControl(props);
  }
  if (ui === "tables") {
    return moduleControl(props, props.tables, "config_backup_tables", "config_backup_tables_all");
  }
  return h(ConfigTextControl, {
    value: value,
    locked: locked,
    label: labelOf(item),
    maxLength: item.maxLength,
    delay: props.textDelay,
    onCommit: save,
  });
}

/**
 * 多选清单：备份的勾选单位是表（`域.表名`），也兼容旧的模块清单。
 * `null` 表示「全部可备份项」，与 backup.tableIds / backup.moduleIds 的存储语义一致。
 */
function moduleControl(props, items, legendKey, allKey) {
  var t = props.t || function (key) { return key; };
  var selected = props.value;
  var all = !Array.isArray(selected);
  var modules = Array.isArray(items) ? items : Array.isArray(props.modules) ? props.modules : [];
  return h("fieldset", { className: "wbh-modules", disabled: Boolean(props.disabled) },
    h("legend", null, t(legendKey || "config_modules")),
    h("label", null,
      h("input", {
        type: "checkbox",
        checked: all,
        onChange: function (event) {
          props.onCommit(event.target.checked ? null : modules.map(function (entry) { return entry.id; }));
        },
      }),
      t(allKey || "config_dynamic_all")),
    modules.map(function (entry) {
      return h("label", { key: entry.id },
        h("input", {
          type: "checkbox",
          checked: all || selected.indexOf(entry.id) >= 0,
          disabled: all,
          onChange: function (event) {
            props.onCommit(event.target.checked ? selected.concat(entry.id) : selected.filter(function (id) { return id !== entry.id; }));
          },
        }),
        pickTitle(entry.title, props.lang) || entry.id);
    }));
}

/** 单行：左说明、右控件，已改过的项给「恢复默认」。禁用时整行淡化并显示锁定原因。 */
function ConfigRow(props) {
  var item = props.item;
  var key = keyOf(item);
  var t = props.t;
  var lang = props.lang;
  var overridden = Boolean(props.overrides && props.overrides[key] !== undefined);
  var reason = (props.disabledIds && props.disabledIds[key]) || "";
  // 落库期间（busy）不让整行淡化，也不解锁输入框的禁用；只有真锁定才变灰。
  var locked = Boolean(props.disabled || reason);
  var disabled = Boolean(props.busy || locked);
  // 说明默认收起：常量长文案常驻会把每行撑成两三行，而大多数时候用户只是在改一个数字。
  var explain = explainOf(item);
  var control = itemControl({
    item: item,
    value: props.values ? props.values[key] : undefined,
    disabled: locked,
    busy: Boolean(props.busy),
    lang: props.lang,
    t: t,
    modules: props.modules,
    // action 白名单的候选项由页面注入：不传时控件退化为「只显示已选值」。
    actionOptions: props.actionOptions,
    onCommit: function (next) { props.onSave(key, next); },
  });
  return h("div", { key: key, className: "wbh-config-row" + (locked ? " off" : "") },
    h("div", { className: "wbh-config-text" },
      h("div", { className: "wbh-config-label-row" },
        h("div", { className: "wbh-config-label" }, labelOf(item)),
        // 没有说明（也没有范围/可选值）的项不渲染按钮，不留空壳。
        explain
          ? h(Disclosure, {
            className: "wbh-config-note",
            title: word(t, "config_explain", lang, "说明", "Explain"),
            // 原生 <details> 自带开合、Tab 可达与展开语义；测试与嵌入方可用 explainOpen 指定初始态。
            defaultOpen: props.explainOpen === true,
          }, h("div", { className: "wbh-config-desc" }, explain))
          : null),
      reason ? h("div", { className: "wb-hint wbh-row-lock" }, reason) : null),
    h("div", { className: "wbh-config-ctl" },
      control,
      overridden
        ? h("button", {
          type: "button",
          className: "wb-link",
          disabled: disabled,
          onClick: function () { props.onReset(key); },
        }, props.resetLabel || (typeof t === "function" ? t("reset_default") : "恢复默认"))
        : null));
}

/** 条件不满足的项直接不渲染（不是禁用）：隐藏后已存值仍保留。 */
function visibleItems(props) {
  var values = props.values || {};
  return (props.items || []).filter(function (item) {
    return Condition.visible(item, values, props.context || null);
  });
}

/** 裸行数组：给「卡片里嵌一段策略」这类场景用，调用方自己决定卡片外壳。 */
function ConfigRows(props) {
  return visibleItems(props).map(function (item) {
    // 直接调用而不是再包一层组件：展开态交给原生 <details>，行里没有 hook，
    // 假 jsx 树与真渲染都少一层（宿主配置页与业务域页共用这一条渲染路径）。
    return ConfigRow(Object.assign({}, props, { item: item }));
  });
}

function groupOf(items) {
  var order = [];
  var map = {};
  items.forEach(function (item) {
    var key = item.group || "__loose";
    if (!map[key]) { map[key] = []; order.push(key); }
    map[key].push(item);
  });
  return order.map(function (key) { return { key: key, items: map[key] }; });
}

/**
 * 分组表单：先按 condition 过滤，再分组、丢掉空组，最后交给调用方的 `renderGroup` 出外壳。
 * `groups` 用来固定分组顺序与标题（插件配置由声明给出；宿主偏好按出现顺序）。
 */
function ConfigForm(props) {
  var declared = Array.isArray(props.groups) ? props.groups : [];
  var rank = {};
  var titles = {};
  declared.forEach(function (group, index) {
    rank[group.key] = index;
    titles[group.key] = pickTitle(group.title, props.lang) || pickTitle(group.label, props.lang) || group.key;
  });
  var entries = groupOf(visibleItems(props));
  entries.sort(function (a, b) {
    var ra = rank[a.key] === undefined ? 999 : rank[a.key];
    var rb = rank[b.key] === undefined ? 999 : rank[b.key];
    return ra - rb;
  });
  var renderGroup = props.renderGroup || function (group, rows) {
    return h("div", { key: group.key, className: "wb-card" },
      h("div", { className: "wb-card-head" }, h("h3", null, titles[group.key] || group.key)),
      rows);
  };
  return entries.map(function (group) {
    var title = titles[group.key] || (group.key === "__loose" ? (props.looseTitle || group.key) : group.key);
    var rows = group.items.map(function (item) {
      return ConfigRow(Object.assign({}, props, { item: item }));
    });
    return renderGroup({ key: group.key, title: title, items: group.items }, rows);
  });
}

module.exports = {
  ConfigForm: ConfigForm,
  ConfigRows: ConfigRows,
  ConfigRow: ConfigRow,
  // 层级导航要按 condition 过滤后的项算「N 项」与节点内容，两处口径必须同一份实现。
  visibleItems: visibleItems,
  itemControl: itemControl,
  uiTypeOf: uiTypeOf,
  keyOf: keyOf,
  labelOf: labelOf,
  optionLabel: optionLabel,
  optionValue: optionValue,
  // 说明文字是「描述 + 范围 + 可选值」的合并结果，单独导出便于钉住去重口径。
  explainOf: explainOf,
};
