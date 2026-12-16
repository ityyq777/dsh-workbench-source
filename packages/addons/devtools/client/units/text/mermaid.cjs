"use strict";
/**
 * Mermaid 图表：14 个模板 + 代码编辑器 + 实时预览 + 缩放与导出。
 *
 * mermaid 本体不在这里打包：主包只写 require.async，运行时由 DSH 从同目录的
 * client.mermaid.js chunk 取，既保持主包体积，也能完全离线渲染。
 */
var React = require("react");
var C = require("../../ui/common.cjs");
var i18n = require("../../ui/i18n.cjs");
var session = require("../../ui/session.cjs");
var templates = require("./mermaid-templates.cjs");
var exporter = require("./mermaid-export.cjs");
var copyText = require("../../../../lib/clipboard.cjs").copyText;
// 轻提示统一走共享 toast（本文件的 T 已被 i18n 文案占用）。
var TO = require("../../../../lib/toast.cjs");

var loadPromise = null;
var renderSeq = 0;
var initializedTheme = "";

function loadMermaid() {
  if (!loadPromise) {
    loadPromise = require
      .async("./client.mermaid.js")
      .then(function (mod) {
        var api = mod && (mod.mermaid || mod.default || mod);
        if (!api || typeof api.render !== "function") throw new Error("invalid mermaid chunk");
        return api;
      })
      .catch(function (error) {
        // 失败不缓存，下次改代码还能重试。
        loadPromise = null;
        throw error;
      });
  }
  return loadPromise;
}

function detectDark() {
  if (typeof document === "undefined") return false;
  var root = document.documentElement;
  if (root.getAttribute("data-theme") === "dark") return true;
  if (root.classList && root.classList.contains("dark")) return true;
  return !!document.querySelector('[data-theme="dark"], [data-dsh-theme="dark"]');
}

module.exports = function MermaidUnit(props) {
  var h = props.h || React.createElement;
  var lang = props.lang === "en" ? "en" : "zh";
  var T = i18n.pick(lang);

  var [code, setCode] = session.useStored(React, "mermaid.code", templates.DEFAULT_CODE);
  var [activeId, setActiveId] = React.useState(templates.DEFAULT_ID);
  var [svg, setSvg] = React.useState("");
  var [box, setBox] = React.useState({ width: 0, height: 0 });
  var [zoom, setZoom] = React.useState(1);
  var [busy, setBusy] = React.useState(!code.trim() ? false : true);
  var [error, setError] = React.useState("");
  var [dark, setDark] = React.useState(detectDark);
  var [transparent, setTransparent] = React.useState(false);
  var [copied, setCopied] = React.useState("");
  var previewRef = React.useRef(null);

  React.useEffect(function () {
    function sync() {
      setDark(detectDark());
    }
    var observer = new MutationObserver(sync);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    if (document.body) observer.observe(document.body, { attributes: true, attributeFilter: ["data-theme", "class"] });
    var mq = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)");
    if (mq && mq.addEventListener) mq.addEventListener("change", sync);
    return function () {
      observer.disconnect();
      if (mq && mq.removeEventListener) mq.removeEventListener("change", sync);
    };
  }, []);

  React.useEffect(
    function () {
      if (!String(code || "").trim()) {
        setSvg("");
        setBusy(false);
        setError("");
        return undefined;
      }
      var cancelled = false;
      setBusy(true);
      setError("");
      var timer = setTimeout(function () {
        loadMermaid()
          .then(function (api) {
            if (cancelled) return null;
            var theme = dark ? "dark" : "default";
            if (initializedTheme !== theme) {
              var config = {
                startOnLoad: false,
                theme: theme,
                securityLevel: "strict",
                // PNG 走 canvas 时 foreignObject 里的 HTML 标签画不出来，统一用 <text>。
                flowchart: { htmlLabels: false, curve: "basis" },
                class: { htmlLabels: false },
              };
              var fontFamily = "";
              try {
                fontFamily = getComputedStyle(previewRef.current || document.body).fontFamily || "";
              } catch (ignore) {
                fontFamily = "";
              }
              if (fontFamily) {
                config.fontFamily = fontFamily;
                config.themeVariables = { fontFamily: fontFamily };
              }
              api.initialize(config);
              initializedTheme = theme;
            }
            renderSeq += 1;
            return api.render("wbdt-mmd-" + renderSeq, code).then(function (result) {
              if (cancelled) return;
              var text = (result && result.svg) || "";
              if (!text) throw new Error("empty SVG");
              var boxValue = exporter.parseViewBox(text);
              setSvg(text);
              setBox({
                width: boxValue ? Math.max(1, boxValue.width) : 800,
                height: boxValue ? Math.max(1, boxValue.height) : 600,
              });
              setBusy(false);
            });
          })
          .catch(function (cause) {
            if (cancelled) return;
            setBusy(false);
            setError(String((cause && cause.message) || cause));
          });
      }, 350);
      return function () {
        cancelled = true;
        clearTimeout(timer);
      };
    },
    [code, dark],
  );

  // 换图后按预览区宽度自动适配一次；用户再点 +/− 时不再覆盖。
  React.useEffect(
    function () {
      if (!svg || !box.width) return;
      var el = previewRef.current;
      if (!el) return;
      var avail = el.clientWidth - 24;
      if (avail <= 0) return;
      var ratio = Math.min(1, avail / box.width);
      setZoom(Math.max(0.2, Math.round(ratio * 20) / 20));
    },
    [svg, box.width],
  );

  function clampZoom(value) {
    return Math.min(4, Math.max(0.2, Math.round(value * 20) / 20));
  }

  function fitWidth() {
    var el = previewRef.current;
    if (!el || !box.width) return;
    setZoom(clampZoom((el.clientWidth - 24) / box.width));
  }

  function pickTemplate(template) {
    setCode(template.code);
    setActiveId(template.id);
    TO.clearToast();
  }

  function copyTextTo(type, text) {
    copyText(text).then(function (ok) {
      if (!ok) {
        TO.showToast(T.copyFail, "danger");
        return;
      }
      setCopied(type);
      setTimeout(function () {
        setCopied("");
      }, 1200);
    });
  }

  function svgForExport() {
    return exporter.prepareSvg(svg, box.width, box.height);
  }

  function exportSvg() {
    if (!svg) return;
    exporter.downloadText(exporter.fileName("svg"), "image/svg+xml", svgForExport());
  }

  function exportPng() {
    if (!svg) return;
    var background = null;
    if (!transparent && previewRef.current) {
      var color = getComputedStyle(previewRef.current).backgroundColor;
      if (color && color !== "rgba(0, 0, 0, 0)" && color !== "transparent") background = color;
    }
    exporter
      .svgToPng(svgForExport(), box.width, box.height, { scale: 2, background: background })
      .then(function (blob) {
        exporter.downloadBlob(exporter.fileName("png"), blob);
      })
      .catch(function (cause) {
        TO.showToast(T.mmdPngFail + ": " + String((cause && cause.message) || cause), "danger");
      });
  }

  function clearAll() {
    setCode("");
    setActiveId("");
    setSvg("");
    setError("");
    TO.clearToast();
  }

  var templateButtons = templates.templates.map(function (template) {
    return h(
      "button",
      {
        key: template.id,
        type: "button",
        className: "wbdt-mmd-template" + (activeId === template.id ? " is-on" : ""),
        onClick: function () {
          pickTemplate(template);
        },
      },
      template[lang],
    );
  });

  var preview;
  if (busy) {
    preview = h("div", { className: "wbdt-mmd-status" }, T.mmdRendering);
  } else if (error) {
    preview = h("pre", { className: "wbdt-mmd-error" }, T.mmdError + "：\n" + error);
  } else if (!svg) {
    preview = h("div", { className: "wbdt-mmd-status" }, T.mmdEmpty);
  } else {
    preview = h("div", {
      className: "wbdt-mmd-canvas",
      style: { width: Math.max(1, Math.round(box.width * zoom)) + "px", height: Math.max(1, Math.round(box.height * zoom)) + "px" },
      dangerouslySetInnerHTML: { __html: svg },
    });
  }

  return h(
    "div",
    { className: "wbdt-mmd" },
    h("div", { className: "wbdt-mmd-templates", role: "group", "aria-label": T.mmdTemplates }, templateButtons),
    h(TO.Toast, {}),
    h(
      "div",
      { className: "wbdt-mmd-grid" + (props.stacked ? " is-stacked" : "") },
      h(
        "section",
        { className: "wbdt-mmd-pane" },
        h(
          "div",
          { className: "wbdt-mmd-head" },
          h("span", { className: "wbdt-mmd-title" }, T.mmdCode),
          h(
            C.Btn,
            {
              h: h,
              kind: "ghost",
              disabled: !code,
              title: T.mmdCopyCode,
              onClick: function () {
                copyTextTo("code", code);
              },
            },
            copied === "code" ? T.copied : T.mmdCopyCode,
          ),
          h(
            C.Btn,
            {
              h: h,
              kind: "ghost",
              disabled: !code,
              title: T.clear,
              onClick: clearAll,
            },
            T.clear,
          ),
        ),
        h("div", { className: "wbdt-mmd-editor" }, h("textarea", {
          className: "wbdt-mmd-text",
          value: code,
          placeholder: T.mmdCodePlaceholder,
          spellCheck: false,
          onChange: function (event) {
            setCode(event.target.value);
            setActiveId("");
          },
        })),
      ),
      h(
        "section",
        { className: "wbdt-mmd-pane" },
        h(
          "div",
          { className: "wbdt-mmd-head" },
          h("span", { className: "wbdt-mmd-title" }, T.mmdPreview),
          h(
            "div",
            { className: "wbdt-mmd-zoom" },
            h(
              C.Btn,
              {
                h: h,
                kind: "ghost",
                disabled: !svg,
                title: T.mmdZoomOut,
                "aria-label": T.mmdZoomOut,
                onClick: function () {
                  setZoom(clampZoom(zoom - 0.25));
                },
              },
              "−",
            ),
            h(
              C.Btn,
              {
                h: h,
                kind: "ghost",
                disabled: !svg,
                title: T.mmdFit,
                onClick: fitWidth,
              },
              Math.round(zoom * 100) + "%",
            ),
            h(
              C.Btn,
              {
                h: h,
                kind: "ghost",
                disabled: !svg,
                title: T.mmdZoomIn,
                "aria-label": T.mmdZoomIn,
                onClick: function () {
                  setZoom(clampZoom(zoom + 0.25));
                },
              },
              "+",
            ),
          ),
          h(
            C.Btn,
            {
              h: h,
              kind: "ghost",
              disabled: !svg,
              title: T.mmdCopySvg,
              onClick: function () {
                copyTextTo("svg", svgForExport());
              },
            },
            copied === "svg" ? T.copied : T.mmdCopySvg,
          ),
          h(
            C.Btn,
            {
              h: h,
              kind: "ghost",
              disabled: !svg,
              title: T.mmdExportSvg,
              onClick: exportSvg,
            },
            T.mmdExportSvg,
          ),
          h(
            C.Btn,
            {
              h: h,
              kind: "ghost",
              disabled: !svg,
              title: T.mmdExportPng,
              onClick: exportPng,
            },
            T.mmdExportPng,
          ),
        ),
        h(
          "div",
          { ref: previewRef, className: "wbdt-mmd-preview" + (transparent ? " is-transparent" : "") },
          preview,
        ),
      ),
    ),
    h(
      "div",
      { className: "wbdt-mmd-foot" },
      h(C.Switch, {
        h: h,
        checked: transparent,
        label: T.mmdTransparent,
        onChange: function (next) {
          setTransparent(!!next);
        },
      }),
    ),
  );
};
