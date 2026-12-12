"use strict";
// 资源预览：图片/音频/视频直接走内容出口，文本读前 64KB，其余给元数据与下载入口。
var React = require("react");
var h = React.createElement;
var D = require("./dialog.cjs");
var fmt = require("./format.cjs");

function kindOf(ext) {
  var e = String(ext || "").toLowerCase();
  if (["png", "jpg", "jpeg", "gif", "webp", "svg", "bmp", "avif"].indexOf(e) >= 0) return "image";
  if (["mp3", "wav", "m4a", "aac", "flac", "ogg"].indexOf(e) >= 0) return "audio";
  if (["mp4", "webm", "mov", "m4v"].indexOf(e) >= 0) return "video";
  if (["pdf"].indexOf(e) >= 0) return "pdf";
  if (["txt", "md", "json", "log", "csv", "yaml", "yml", "js", "ts", "css", "html", "xml"].indexOf(e) >= 0) return "text";
  return "other";
}

function PreviewDialog(props) {
  var item = props.item;
  var url = "/workbench/api/resources/content?id=" + encodeURIComponent(item.id);
  var kind = kindOf(item.ext);
  var textState = React.useState(null);
  var text = textState[0];
  var setText = textState[1];
  var errorState = React.useState(null);
  var error = errorState[0];
  var setError = errorState[1];

  React.useEffect(function () {
    if (kind !== "text" || item.blobState !== "local") return undefined;
    var alive = true;
    fetch(url, { headers: { Range: "bytes=0-65535" } })
      .then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.text();
      })
      .then(function (t) {
        if (alive) setText(t);
      })
      .catch(function (e) {
        if (alive) setError(e.message);
      });
    return function () {
      alive = false;
    };
  }, [kind, item.id, item.blobState]);

  var remote = item.blobState !== "local";
  var body;
  if (remote) {
    body = h("div", { className: "wbrs-blank" }, "这份字节还没同步到本机，先点下面的「同步到本机」。");
  } else if (kind === "image") {
    body = h("div", { className: "wbrs-preview" }, h("img", { src: url, alt: item.name }));
  } else if (kind === "audio") {
    body = h("div", { className: "wbrs-preview" }, h("audio", { controls: true, src: url }));
  } else if (kind === "video") {
    body = h("div", { className: "wbrs-preview" }, h("video", { controls: true, src: url }));
  } else if (kind === "pdf") {
    body = h("div", { className: "wbrs-preview" }, h("iframe", { src: url, title: item.name }));
  } else if (kind === "text") {
    body = error ? h("p", { className: "wb-err" }, error) : h("div", { className: "wbrs-preview" }, h("pre", { className: "wbrs-pre" }, text === null ? "读取中…" : text));
  } else {
    body = h("div", { className: "wbrs-blank" }, "这种格式没有内嵌预览，可以用「下载」保存到本机再打开。");
  }

  return h(
    D.Modal,
    {
      title: item.name,
      wide: true,
      onClose: props.onClose,
      footer: h(
        React.Fragment,
        null,
        remote
          ? h("button", { type: "button", className: "wb-btn", onClick: function () { if (props.onSync) props.onSync(item); } }, "同步到本机")
          : h("a", { className: "wb-btn ghost", href: url, download: item.name }, "下载"),
        h("button", { type: "button", className: "wb-btn ghost", onClick: props.onClose }, "关闭"),
      ),
    },
    h(
      "div",
      { className: "wbrs-meta-row" },
      h("span", { className: "wb-badge wbrs-badge" + (item.blobState === "local" ? " ok" : "") }, item.blobState === "local" ? "本机已有" : "仅元数据"),
      h("span", null, item.ext ? item.ext.toUpperCase() : "未知格式"),
      h("span", null, fmt.bytes(item.size)),
      h("span", { className: "wbrs-mono" }, "SHA " + String(item.sha256 || "").slice(0, 12) + "…"),
    ),
    body,
    h("p", { className: "wbrs-quiet" }, "存放位置：" + (item.parentPath || "/")),
  );
}

module.exports = { PreviewDialog: PreviewDialog };
