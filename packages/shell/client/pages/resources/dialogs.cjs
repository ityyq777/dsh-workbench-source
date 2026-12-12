"use strict";
// 资源页的表单弹层：导入、新建目录、改名、移动、回收站、库设置。
// 全部走宿主 action；不再用 window.prompt 那种一按就消失的原生输入框。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");
var fmt = require("./format.cjs");

function errorText(e) {
  return (e && e.message) || "操作失败";
}

function ImportDialog(props) {
  var api = props.api;
  var [source, setSource] = React.useState("");
  var [mode, setMode] = React.useState("copy");
  var [busy, setBusy] = React.useState(false);
  var [error, setError] = React.useState(null);
  var [result, setResult] = React.useState(null);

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
    var moved = result.moved || result.copied || 0;
    return h(
      D.Modal,
      { title: "导入结果", onClose: props.onClose },
      h(
        "div",
        { className: "wbr-stack" },
        h("p", null, result.state === "done" ? "导入完成。" : "导入结束，但有失败项。"),
        h("p", { className: "wbr-quiet" }, "新入库 " + String(moved) + " 项，失败 " + String(result.failed || 0) + " 项。"),
        result.error ? h("p", { className: "wbr-note is-danger" }, result.error) : null,
      ),
      h(React.Fragment, null, h("button", { type: "button", className: "wbr-btn primary", onClick: props.onClose }, "知道了")),
    );
  }

  return h(
    D.Modal,
    {
      title: "导入资源",
      onClose: busy ? undefined : props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wbr-btn", onClick: props.onClose, disabled: busy }, "取消"),
        h("button", { type: "button", className: "wbr-btn primary", onClick: submit, disabled: busy }, busy ? "导入中…" : "开始导入"),
      ),
    },
    h(
      "div",
      { className: "wbr-stack" },
      h(
        D.Field,
        { label: "源路径", hint: "本机绝对路径，可以是文件或目录；目录会按原层级放进来" },
        h(D.TextInput, { value: source, onChange: setSource, placeholder: "/Users/me/Downloads/photo.jpg" }),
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
      h("p", { className: "wbr-quiet" }, "放入：" + (props.targetLabel || "库根")),
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
    ),
  );
}

function NameDialog(props) {
  var [value, setValue] = React.useState(props.initial || "");
  var [busy, setBusy] = React.useState(false);
  var [error, setError] = React.useState(null);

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
    { title: props.mode === "mkdir" ? "新建目录" : "重命名", onClose: busy ? undefined : props.onClose },
    h(
      "div",
      { className: "wbr-stack" },
      h(D.Field, { label: "名字" }, h(D.TextInput, { value: value, onChange: setValue, placeholder: "新名字" })),
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
    ),
    h(
      React.Fragment,
      null,
      h("button", { type: "button", className: "wbr-btn", onClick: props.onClose, disabled: busy }, "取消"),
      h("button", { type: "button", className: "wbr-btn primary", onClick: submit, disabled: busy }, busy ? "保存中…" : "保存"),
    ),
  );
}

function MoveDialog(props) {
  var [path, setPath] = React.useState("/");
  var [busy, setBusy] = React.useState(false);
  var [error, setError] = React.useState(null);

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
    { title: "移动到目录", onClose: busy ? undefined : props.onClose },
    h(
      "div",
      { className: "wbr-stack" },
      h(D.Field, { label: "目标目录", hint: "库内路径，例如 /照片/2026；留空或 / 表示根目录" }, h(D.TextInput, { value: path, onChange: setPath, placeholder: "/" })),
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
    ),
    h(
      React.Fragment,
      null,
      h("button", { type: "button", className: "wbr-btn", onClick: props.onClose, disabled: busy }, "取消"),
      h("button", { type: "button", className: "wbr-btn primary", onClick: submit, disabled: busy }, busy ? "移动中…" : "移动"),
    ),
  );
}

function ConfirmDialog(props) {
  var [busy, setBusy] = React.useState(false);
  var [error, setError] = React.useState(null);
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
    { title: props.title, onClose: busy ? undefined : props.onClose },
    h(
      "div",
      { className: "wbr-stack" },
      h("p", null, props.message),
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
    ),
    h(
      React.Fragment,
      null,
      h("button", { type: "button", className: "wbr-btn", onClick: props.onClose, disabled: busy }, "取消"),
      h("button", { type: "button", className: "wbr-btn is-danger", onClick: submit, disabled: busy }, busy ? "处理中…" : props.confirmText || "确定"),
    ),
  );
}

function TrashDialog(props) {
  var api = props.api;
  var [batches, setBatches] = React.useState(null);
  var [error, setError] = React.useState(null);
  var [busy, setBusy] = React.useState(false);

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
    h(
      "div",
      { className: "wbr-stack" },
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
      !batches ? h("p", { className: "wbr-quiet" }, "读取中…") : null,
      batches && batches.length === 0 ? h("p", { className: "wbr-empty" }, "回收站是空的") : null,
      (batches || []).map(function (b) {
        return h(
          "div",
          { key: b.batch, className: "wbr-trash-row" },
          h("div", { className: "wbr-stack", style: { flex: "1 1 220px", gap: 2 } },
            h("strong", null, b.name),
            h("span", { className: "wbr-quiet" }, b.path + " · " + String(b.count) + " 项 · " + fmt.bytes(b.bytes)),
          ),
          h(
            "span",
            { className: "wbr-inline" },
            h("button", { type: "button", className: "wbr-btn", disabled: busy, onClick: function () { act("resources.restore", b.batch); } }, "恢复"),
            h("button", { type: "button", className: "wbr-btn is-danger", disabled: busy, onClick: function () { act("resources.purge", b.batch); } }, "彻底删除"),
          ),
        );
      }),
    ),
  );
}

function SettingsDialog(props) {
  var api = props.api;
  var [values, setValues] = React.useState(null);
  var [error, setError] = React.useState(null);
  var [busy, setBusy] = React.useState(false);

  React.useEffect(function () {
    api
      .call("wb.configCenterGet", { domain: "wb-shell-resources" })
      .then(function (r) {
        setValues(Object.assign({}, r.values || {}));
      })
      .catch(function (e) {
        setError(errorText(e));
      });
  }, []);

  function set(key, value) {
    setValues(function (v) {
      var next = Object.assign({}, v);
      next[key] = value;
      return next;
    });
  }

  function save() {
    setBusy(true);
    setError(null);
    api
      .call("wb.configCenterSet", { domain: "wb-shell-resources", values: values })
      .then(function () {
        if (props.onDone) props.onDone();
        props.onClose();
      })
      .catch(function (e) {
        setError(errorText(e));
      })
      .then(function () {
        setBusy(false);
      });
  }

  var v = values || {};
  return h(
    D.Modal,
    {
      title: "资源库设置",
      wide: true,
      onClose: busy ? undefined : props.onClose,
      footer: h(
        React.Fragment,
        null,
        h("button", { type: "button", className: "wbr-btn", onClick: props.onClose, disabled: busy }, "取消"),
        h("button", { type: "button", className: "wbr-btn primary", onClick: save, disabled: busy || !values }, busy ? "保存中…" : "保存"),
      ),
    },
    h(
      "div",
      { className: "wbr-stack" },
      error ? h("div", { className: "wbr-note is-danger" }, error) : null,
      !values ? h("p", { className: "wbr-quiet" }, "读取中…") : null,
      values
        ? h(
            "div",
            { className: "wbr-grid2" },
            h(D.Field, { label: "对象库根路径", hint: "本机绝对路径；换库前请先把旧库内容迁移好" }, h(D.TextInput, { value: v["store.rootPath"] || "", onChange: function (x) { set("store.rootPath", x); }, placeholder: "/Users/me/Resources" })),
            h(D.Field, { label: "分片大小 MB", hint: "5–64；默认 8" }, h(D.TextInput, { value: String(v["cloud.chunkMB"] || 8), onChange: function (x) { set("cloud.chunkMB", Number(x) || 8); } })),
            h(D.Field, { label: "并发传输数", hint: "1–4；默认 2" }, h(D.TextInput, { value: String(v["cloud.maxConcurrent"] || 2), onChange: function (x) { set("cloud.maxConcurrent", Number(x) || 2); } })),
            h("div", { className: "wbr-field" },
              h("span", { className: "wbr-field-label" }, "上传方式"),
              h(D.Toggle, { checked: v["cloud.uploadChunked"] !== false, onChange: function (x) { set("cloud.uploadChunked", x); }, label: "默认分片上传（关闭则整文件 PUT）" }),
            ),
            h("div", { className: "wbr-field" },
              h("span", { className: "wbr-field-label" }, "字节拉取"),
              h(D.Toggle, { checked: !!v["cloud.pullAllBytes"], onChange: function (x) { set("cloud.pullAllBytes", x); }, label: "同步时把云端有、本机没有的字节全部拉下来" }),
            ),
          )
        : null,
      h("p", { className: "wbr-quiet" }, "这些设置只作用于本机；元数据始终随账号对账。"),
    ),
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
