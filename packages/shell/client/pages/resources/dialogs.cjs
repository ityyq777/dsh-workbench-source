"use strict";
// 资源页的表单弹层：导入、新建目录、改名、移动、回收站、库设置。
// 全部走宿主 action；浮层外壳与控件来自共享组件，不再用 window.prompt 或原生 select。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");
var fmt = require("./format.cjs");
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
  var sourceState = React.useState("");
  var source = sourceState[0];
  var setSource = sourceState[1];
  var modeState = React.useState("copy");
  var mode = modeState[0];
  var setMode = modeState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var resultState = React.useState(null);
  var result = resultState[0];
  var setResult = resultState[1];

  function submit() {
    if (!source.trim()) {
      setError("请填写要纳管的绝对路径");
      return;
    }
    setBusy(true);
    setError(null);
    api
      .call("resources.import", {
        sourcePath: source.trim(),
        mode: mode,
        targetDirId: props.targetDirId || "0",
        createDirs: true,
      })
      .then(function (r) {
        setResult(r);
        if (props.onDone) props.onDone(r);
      })
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  if (result) {
    var count = result.moved || result.copied || 0;
    return h(
      D.Modal,
      {
        title: "导入结果",
        onClose: props.onClose,
        footer: h("button", { type: "button", className: "wb-btn", onClick: props.onClose }, "知道了"),
      },
      result.state === "done" ? "导入完成。" : "导入结束，但有失败项。",
      h("p", { className: "wbrs-quiet" }, "新入库 " + String(count) + " 项，失败 " + String(result.failed || 0) + " 项。"),
      result.error ? h("p", { className: "wb-err" }, result.error) : null,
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
        h("button", { type: "button", className: "wb-btn", onClick: submit, disabled: busy }, busy ? "导入中…" : "开始导入"),
      ),
    },
    h(
      D.Field,
      { label: "源路径", hint: "本机绝对路径，可以是文件或目录；目录会按原层级放进来" },
      h(D.TextInput, { value: source, onChange: setSource, placeholder: "/Users/me/Downloads/photo.jpg", onEnter: submit }),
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
        h("button", { type: "button", className: "wb-btn danger", onClick: submit, disabled: busy }, busy ? "处理中…" : props.confirmText || "确定"),
      ),
    },
    h("p", { className: "wbrs-quiet" }, props.message),
    error ? h("p", { className: "wb-err" }, error) : null,
  );
}

function TrashDialog(props) {
  var api = props.api;
  var batchesState = React.useState(null);
  var batches = batchesState[0];
  var setBatches = batchesState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];
  var busyState = React.useState(false);
  var busy = busyState[0];
  var setBusy = busyState[1];

  function load() {
    return api
      .call("resources.trash", {})
      .then(function (r) {
        setBatches(r.batches || []);
      })
      .catch(function (e) {
        setError(errorText(e));
      });
  }

  React.useEffect(function () {
    load();
  }, []);

  function act(action, batch) {
    setBusy(true);
    setError(null);
    api
      .call(action, { ids: [batch], recursive: true })
      .then(function () {
        return load();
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
    { title: "回收站", wide: true, onClose: props.onClose },
    error ? h("p", { className: "wb-err" }, error) : null,
    !batches ? h("p", { className: "wbrs-quiet" }, "读取中…") : null,
    batches && batches.length === 0
      ? h("div", { className: "wbrs-empty", style: { padding: "24px 12px" } }, h("strong", null, "回收站是空的"), h("p", null, "删除的资源会先停在这里，确认后再彻底清掉。"))
      : null,
    (batches || []).map(function (b) {
      return h(
        "div",
        { key: b.batch, className: "wbrs-trash" },
        h("div", { className: "wbrs-trash-main" }, h("strong", null, b.name), h("span", null, b.path + " · " + String(b.count) + " 项 · " + fmt.bytes(b.bytes))),
        h(
          "span",
          { className: "wbrs-inline" },
          h("button", { type: "button", className: "wb-btn ghost", disabled: busy, onClick: function () { act("resources.restore", b.batch); } }, "恢复"),
          h("button", { type: "button", className: "wb-btn danger", disabled: busy, onClick: function () { act("resources.purge", b.batch); } }, "彻底删除"),
        ),
      );
    }),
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
  TrashDialog: TrashDialog,
  SettingsDialog: SettingsDialog,
};
