"use strict";
// 资源页的表单弹层：导入、新建目录、改名、移动、库设置。
// 全部走宿主 action；浮层外壳与控件来自共享组件，不再用 window.prompt 或原生 select。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");
var Picker = require("../../parts/source-picker.cjs");
var ConfigPane = require("../config/config-pane.cjs");
var LOCALE = require("../../locale/locale.cjs");

// 库设置里出现的配置分组：由宿主声明的 view === "store" 决定，
// 弹层不再维护分组白名单，也不会和宿主配置页出现两套口径。

function translator(lang) {
  var dict = LOCALE[lang] || LOCALE.zh || {};
  return function (key) {
    return dict[key] || key;
  };
}

function errorText(e) {
  return (e && e.message) || "操作失败";
}

function ImportDialog(props) {
  var api = props.api;
  var pickerState = React.useState([]);
  var sources = pickerState[0];
  var setSources = pickerState[1];
  var typedState = React.useState("");
  var typed = typedState[0];
  var setTyped = typedState[1];
  var modeState = React.useState("copy");
  var mode = modeState[0];
  var setMode = modeState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var progressState = React.useState(null);
  var progress = progressState[0];
  var setProgress = progressState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var resultState = React.useState(null);
  var result = resultState[0];
  var setResult = resultState[1];
  var desktop = Picker.hasHostPaths();

  // 一次可以挑多个来源：按顺序逐个调 resources.import，再把计数合起来交给结果页。
  // 单个来源失败不影响后面的，失败原因按路径记在结果里。
  function submit() {
    var list = sources.slice();
    var manual = typed.trim();
    if (manual) list.push({ path: manual, kind: "file" });
    if (!list.length) {
      setError(desktop ? "请先选择要导入的文件或目录" : "请填写要纳管的绝对路径");
      return;
    }
    setBusy(true);
    setError(null);
    setProgress({ at: 0, total: list.length });
    // 内核不回 moved/copied，只给单文件的 resourceId 与目录的 files/failed，按这两种形状计「新入库」。
    var summary = { state: "done", ok: 0, skipped: 0, failed: 0, errors: [] };
    var step = Promise.resolve();
    list.forEach(function (item, index) {
      step = step.then(function () {
        return api
          .call("resources.import", {
            sourcePath: item.path,
            mode: mode,
            targetDirId: props.targetDirId || "0",
            createDirs: true,
          })
          .then(function (r) {
            summary.failed += Number((r && r.failed) || 0);
            if (r && r.state === "skip") summary.skipped += 1;
            else if (r && typeof r.files === "number")
              summary.ok += Math.max(0, r.files - Number(r.failed || 0));
            else if (r && r.resourceId) summary.ok += 1;
            // 目录导入可能部分失败：内核把原因放在 error 里，逐条带给结果页。
            if (r && r.error) summary.errors.push({ path: item.path, message: String(r.error) });
          })
          .catch(function (e) {
            summary.failed += 1;
            summary.errors.push({ path: item.path, message: errorText(e) });
          })
          .then(function () {
            setProgress({ at: index + 1, total: list.length });
          });
      });
    });
    step.then(function () {
      if (summary.failed > 0) summary.state = "partial";
      setProgress(null);
      setResult(summary);
      if (props.onDone) props.onDone(summary);
      setBusy(false);
    });
  }

  if (result) {
    var tally = "新入库 " + String(result.ok || 0) + " 项";
    if (result.skipped) tally += "，跳过 " + String(result.skipped) + " 项";
    tally += "，失败 " + String(result.failed || 0) + " 项。";
    return h(
      D.Modal,
      {
        title: "导入结果",
        onClose: props.onClose,
        footer: h("button", { type: "button", className: "wb-btn", onClick: props.onClose }, "知道了"),
      },
      result.state === "done" ? "导入完成。" : "导入结束，但有失败项。",
      h("p", { className: "wbrs-quiet" }, tally),
      result.errors && result.errors.length
        ? h(
            "ul",
            { className: "wbrs-src-list" },
            result.errors.map(function (item, index) {
              return h(
                "li",
                { key: item.path + ":" + index, className: "wbrs-src-item" },
                h("code", { className: "wbrs-src-path", title: item.path }, item.path),
                h("span", { className: "wb-err" }, item.message),
              );
            }),
          )
        : null,
    );
  }

  return h(
    D.Modal,
    {
      title: "导入资源",
      busy: busy,
      onClose: props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose, disabled: busy }, "取消"),
        h(
          "button",
          { type: "button", className: "wb-btn", onClick: submit, disabled: busy },
          busy ? (progress && progress.total > 1 ? "导入中 " + progress.at + "/" + progress.total + "…" : "导入中…") : "开始导入",
        ),
      ),
    },
    h(
      D.Field,
      {
        label: "要导入的文件或目录",
        // 浏览器窗口里选择器自己会说明「拿不到本机路径」，这里不再重复一句灰字。
        hint: desktop ? "点按钮会拉起系统自带的文件对话框；文件与目录可以分几次加，目录按原层级放进来。" : null,
      },
      h(Picker.SourcePicker, {
        sources: sources,
        disabled: busy,
        onChange: setSources,
        manual: h(D.TextInput, { value: typed, onChange: setTyped, placeholder: "/Users/me/Downloads/photo.jpg", onEnter: submit }),
      }),
    ),
    h(
      D.Field,
      { label: "纳管方式", hint: "迁移会删除源文件；复制保留源文件" },
      h(D.SelectInput, {
        value: mode,
        onChange: setMode,
        options: [
          { value: "copy", label: "复制（保留源）" },
          { value: "move", label: "迁移（源消失）" },
        ],
      }),
    ),
    h("p", { className: "wbrs-quiet" }, "放入：" + (props.targetLabel || "库根")),
    error ? h("p", { className: "wb-err" }, error) : null,
  );
}

function NameDialog(props) {
  var valueState = React.useState(props.initial || "");
  var value = valueState[0];
  var setValue = valueState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];

  function submit() {
    var name = value.trim();
    if (!name) {
      setError("名字不能为空");
      return;
    }
    setBusy(true);
    setError(null);
    var args = props.mode === "mkdir" ? { parentId: props.parentId || "0", name: name } : { id: props.id, name: name };
    var action = props.mode === "mkdir" ? "resources.mkdir" : "resources.rename";
    props.api
      .call(action, args)
      .then(function (r) {
        if (props.onDone) props.onDone(r);
        props.onClose();
      })
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  return h(
    D.Modal,
    {
      title: props.mode === "mkdir" ? "新建目录" : "重命名",
      busy: busy,
      onClose: props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose, disabled: busy }, "取消"),
        h("button", { type: "button", className: "wb-btn", onClick: submit, disabled: busy }, busy ? "保存中…" : "保存"),
      ),
    },
    h(D.Field, { label: "名字" }, h(D.TextInput, { value: value, onChange: setValue, placeholder: "新名字", onEnter: submit })),
    error ? h("p", { className: "wb-err" }, error) : null,
  );
}

function MoveDialog(props) {
  var pathState = React.useState("/");
  var path = pathState[0];
  var setPath = pathState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];

  function submit() {
    setBusy(true);
    setError(null);
    var target = path.trim();
    props.api
      .call("resources.move", {
        ids: props.ids || [props.id],
        targetDirPath: target === "/" || target === "" ? "" : target,
      })
      .then(function (r) {
        if (props.onDone) props.onDone(r);
        props.onClose();
      })
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  return h(
    D.Modal,
    {
      title: "移动到目录",
      busy: busy,
      onClose: props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose, disabled: busy }, "取消"),
        h("button", { type: "button", className: "wb-btn", onClick: submit, disabled: busy }, busy ? "移动中…" : "移动"),
      ),
    },
    h(D.Field, { label: "目标目录", hint: "库内路径，例如 /照片/2026；留空或 / 表示根目录" }, h(D.TextInput, { value: path, onChange: setPath, placeholder: "/", onEnter: submit })),
    error ? h("p", { className: "wb-err" }, error) : null,
  );
}

function ConfirmDialog(props) {
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];

  function submit() {
    setBusy(true);
    setError(null);
    props.api
      .call(props.action, props.args || {})
      .then(function (r) {
        if (props.onDone) props.onDone(r);
        props.onClose();
      })
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  return h(
    D.Modal,
    {
      title: props.title,
      busy: busy,
      onClose: props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose, disabled: busy }, "取消"),
        h("button", { type: "button", className: "wb-btn" + (props.danger === false ? "" : " danger"), onClick: submit, disabled: busy }, busy ? "处理中…" : props.confirmText || "确定"),
      ),
    },
    h("p", { className: "wbrs-quiet" }, props.message),
    error ? h("p", { className: "wb-err" }, error) : null,
  );
}

function SettingsDialog(props) {
  var api = props.api;
  var t = translator(props.lang);
  var configState = React.useState(null);
  var config = configState[0];
  var setConfig = configState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var savingState = React.useState(false);
  var saving = savingState[0];
  var setSaving = savingState[1];
  var rootState = React.useState(null);
  var root = rootState[0];
  var setRoot = rootState[1];
  var changingState = React.useState(false);
  var changing = changingState[0];
  var setChanging = changingState[1];
  var newPathState = React.useState("");
  var newPath = newPathState[0];
  var setNewPath = newPathState[1];
  var movingState = React.useState(null);
  var moving = movingState[0];
  var setMoving = movingState[1];

  // 配置项的声明与值都来自宿主：groups/items 给层级，values/overrides 给当前值与「已改」标记。
  function loadConfig() {
    return api.call("wb.configGet", {}).then(function (r) {
      setConfig(r || null);
    });
  }

  React.useEffect(function () {
    loadConfig().catch(function (e) {
      setError(errorText(e));
    });
    api
      .call("resources.storeStatus", {})
      .then(function (r) {
        setRoot({ path: r.rootPath, auto: !!r.auto, state: r.state });
      })
      .catch(function (e) {
        setError(errorText(e));
      });
    var off = null;
    if (typeof api.on === "function") {
      off = api.on("resources.op", function (ev) {
        if (ev && ev.op === "relocate" && ev.state === "running") setMoving({ done: ev.done || 0, total: ev.total || 0 });
      });
    }
    return function () {
      if (typeof off === "function") off();
    };
  }, []);

  function startRelocate() {
    var target = String(newPath || "").trim();
    if (!target) return;
    setError(null);
    setBusy(true);
    setMoving({ done: 0, total: 0 });
    api
      .call("resources.storeRelocate", { targetPath: target })
      .then(function (r) {
        setRoot({ path: r.target, auto: false, state: "ready" });
        setMoving(null);
        setChanging(false);
        setNewPath("");
        if (props.onDone) props.onDone();
      })
      .catch(function (e) {
        setMoving(null);
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  // 逐项即时保存：与宿主配置页同一个口径（只提交这一项，其余值不动）。
  function saveValue(id, value) {
    var patch = {};
    patch[id] = value;
    setSaving(true);
    setError(null);
    return api
      .call("wb.configSet", { values: patch })
      .then(loadConfig)
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setSaving(false);
      });
  }

  function resetValue(id) {
    setSaving(true);
    setError(null);
    return api
      .call("wb.configReset", { ids: [id] })
      .then(loadConfig)
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setSaving(false);
      });
  }

  var groups = (config && Array.isArray(config.groups) ? config.groups : [])
    .filter(function (group) {
      return group.view === "store";
    })
    .map(function (group) {
      return { key: group.id, title: group.label };
    });
  var storeKeys = groups.map(function (group) { return group.key; });
  var items = (config && Array.isArray(config.items) ? config.items : []).filter(function (item) {
    return storeKeys.indexOf(item.group) >= 0;
  });
  var pane = config
    ? h(ConfigPane.ConfigGroupedPane, {
      groups: groups,
      items: items,
      values: config.values || {},
      overrides: config.overrides || {},
      busy: saving,
      disabled: busy,
      lang: props.lang,
      t: t,
      looseTitle: "其他",
      onSave: saveValue,
      onReset: resetValue,
      copy: {
        groups: "库配置",
        crumbLabel: "配置层级",
        metaFormat: "{n} 项",
        empty: "该分组没有配置项。",
      },
    })
    : h("p", { className: "wbrs-quiet" }, "读取中…");

  return h(
    D.Modal,
    {
      title: "资源库设置",
      wide: true,
      busy: busy || saving,
      onClose: props.onClose,
      footer: h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose, disabled: busy }, "关闭"),
    },
    error ? h("p", { className: "wb-err" }, error) : null,
    h(
      D.Field,
      { label: "对象库根路径", hint: "程序默认放在 ~/.dsh/workbench/resources，一般不用改。更改会把本机对象迁移过去，旧目录保留、可自行删除。" },
      h(
        "div",
        { className: "wbrs-path" },
        h("code", null, root ? root.path : "读取中…"),
        root && root.auto ? h("span", { className: "wbrs-badge" }, "自动") : null,
        h("span", { className: "wbrs-grow" }),
        changing
          ? null
          : h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: function () { setChanging(true); setNewPath(root ? root.path : ""); } }, "更改位置…"),
      ),
      changing
        ? h(
            "div",
            { className: "wbrs-stack" },
            h(D.TextInput, { value: newPath, onChange: setNewPath, placeholder: "/Volumes/NAS/resources" }),
            h(
              "div",
              { className: "wbrs-inline" },
              Picker.canPickDirectory()
                ? h(
                    "button",
                    {
                      type: "button",
                      className: "wb-btn ghost",
                      disabled: busy,
                      onClick: function () {
                        Picker.pickDirectoryPath()
                          .then(function (pathText) {
                            if (pathText) setNewPath(pathText);
                          })
                          .catch(function (e) {
                            setError(errorText(e));
                          });
                      },
                    },
                    "选择目录…",
                  )
                : null,
              h("span", { className: "wbrs-grow" }),
              h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: function () { setChanging(false); setNewPath(""); setError(null); } }, "取消更改"),
              h("button", { type: "button", className: "wb-btn", disabled: busy || !String(newPath || "").trim(), onClick: startRelocate }, busy ? "迁移中…" : "迁移到新位置"),
            ),
            moving
              ? h("p", { className: "wbrs-quiet" }, "已复制 " + moving.done + " / " + (moving.total || moving.done) + " 个对象…")
              : h("p", { className: "wbrs-quiet" }, "迁移成功后才切换配置；中断后可重跑，已复制且大小一致的会跳过。"),
          )
        : null,
    ),
    pane,
    h("p", { className: "wbrs-quiet" }, "容量与传输设置改完立即保存；这些设置只作用于本机，元数据始终随账号对账。"),
  );
}

module.exports = {
  ImportDialog: ImportDialog,
  NameDialog: NameDialog,
  MoveDialog: MoveDialog,
  ConfirmDialog: ConfirmDialog,
  SettingsDialog: SettingsDialog,
};
