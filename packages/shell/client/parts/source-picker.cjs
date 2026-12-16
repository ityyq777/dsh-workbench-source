"use strict";
/**
 * 导入来源的选择：直接拉起系统自带的文件/目录对话框，替用户把绝对路径取回来。
 *
 * 桌面端（DSH Desktop）页面源是 dsh-app://app，preload 暴露两个桥：
 * - `__DSH_HOST_PATHS__.pathFor(file)`：把 <input type="file"> 选中的 File 换成本机绝对路径；
 * - `__DSH_DIRECTORY_PICKER__.pick()`：系统目录对话框，只回一个路径，不枚举目录内容。
 * 普通浏览器（http 页面）两个桥都没有：那时拿不到本机路径，只能退回手填绝对路径，
 * 所以调用方用 hasHostPaths() 决定文案与默认展开哪一个入口。
 */
var React = require("react");
var h = React.createElement;
var Disclosure = require("../../../addons/lib/disclosure.cjs").createDisclosure(React).Disclosure;

var NO_BRIDGE_TIP = "当前窗口拿不到本机路径（不是在桌面端打开的），只能直接填写绝对路径；目录会按原层级放进来。";

/** 桌面端 preload 的路径桥：没有它就拿不到 File 对应的宿主路径。 */
function hostPathBridge() {
  var bridge = typeof window === "undefined" ? null : window.__DSH_HOST_PATHS__;
  return bridge && typeof bridge.pathFor === "function" ? bridge : null;
}

/** 系统目录对话框：只回一个路径，不枚举目录内容。 */
function directoryBridge() {
  var bridge = typeof window === "undefined" ? null : window.__DSH_DIRECTORY_PICKER__;
  return bridge && typeof bridge.pick === "function" ? bridge : null;
}

/** 能不能把选中的东西换成本机绝对路径。 */
function hasHostPaths() {
  return hostPathBridge() !== null;
}

/** 有没有真正的「选目录」入口（不是 webkitdirectory 那种枚举退路）。 */
function canPickDirectory() {
  return directoryBridge() !== null;
}

/** 单个 File 的宿主路径；桥没给就返回空串。 */
function hostPathOf(file) {
  var bridge = hostPathBridge();
  if (bridge === null) return "";
  try {
    return String(bridge.pathFor(file) || "");
  } catch (e) {
    return "";
  }
}

/** 取父目录：POSIX 与 Windows 分隔符都认。 */
function parentOf(pathText) {
  var text = String(pathText || "");
  var cut = Math.max(text.lastIndexOf("/"), text.lastIndexOf("\\"));
  return cut > 0 ? text.slice(0, cut) : "";
}

function errorText(e, fallback) {
  return (e && e.message) || fallback;
}

/** 追加来源：按选择顺序去重，kind 只认 file / dir。 */
function mergeSources(current, incoming) {
  var seen = {};
  var next = [];
  (current || []).forEach(function (item) {
    if (!item || !item.path || seen[item.path]) return;
    seen[item.path] = true;
    next.push({ path: item.path, kind: item.kind === "dir" ? "dir" : "file" });
  });
  (incoming || []).forEach(function (item) {
    if (!item || !item.path || seen[item.path]) return;
    seen[item.path] = true;
    next.push({ path: item.path, kind: item.kind === "dir" ? "dir" : "file" });
  });
  return next;
}

/** 只弹系统目录对话框并返回路径；浏览器里没有桥，直接 resolve(null)。 */
function pickDirectoryPath() {
  var bridge = directoryBridge();
  if (bridge === null) return Promise.resolve(null);
  return Promise.resolve(bridge.pick()).then(function (path) {
    return String(path || "").trim() || null;
  });
}

/**
 * 来源选择控件。
 *
 * @param props.sources   已选来源 [{ path, kind }]（受控）
 * @param props.onChange  收到新数组
 * @param props.disabled  忙时禁用按钮与移除
 * @param props.manual    手填路径的输入节点（桌面端折起来放，浏览器里直接展示）
 */
function SourcePicker(props) {
  var sources = props.sources || [];
  var disabled = !!props.disabled;
  var filesRef = React.useRef(null);
  var dirsRef = React.useRef(null);
  var noteState = React.useState(null);
  var note = noteState[0];
  var setNote = noteState[1];

  function add(list) {
    setNote(null);
    if (props.onChange) props.onChange(mergeSources(sources, list));
  }

  function remove(pathText) {
    setNote(null);
    if (!props.onChange) return;
    props.onChange(
      sources.filter(function (item) {
        return item.path !== pathText;
      }),
    );
  }

  function openInput(ref) {
    if (!ref.current) return;
    ref.current.value = "";
    ref.current.click();
  }

  function pickFiles() {
    setNote(null);
    openInput(filesRef);
  }

  function pickDirectory() {
    setNote(null);
    if (canPickDirectory()) {
      pickDirectoryPath()
        .then(function (pathText) {
          if (pathText) add([{ path: pathText, kind: "dir" }]);
        })
        .catch(function (e) {
          setNote(errorText(e, "打不开系统目录对话框"));
        });
      return;
    }
    // 没有目录桥时退到 webkitdirectory：它会枚举目录内容，空目录拿不到路径。
    openInput(dirsRef);
  }

  function onFilesChange(e) {
    var input = e.currentTarget || e.target;
    var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
    if (input) input.value = "";
    var picked = [];
    files.forEach(function (file) {
      var pathText = hostPathOf(file);
      if (pathText) picked.push({ path: pathText, kind: "file" });
    });
    if (!picked.length) {
      setNote("系统没有返回本机路径，换个方式再试，或在下面直接填路径。");
      return;
    }
    add(picked);
  }

  function onDirsChange(e) {
    var input = e.currentTarget || e.target;
    var files = input && input.files ? Array.prototype.slice.call(input.files) : [];
    if (input) input.value = "";
    if (!files.length) {
      setNote("这个目录里没有可读文件，系统就拿不到它的路径；请在下面直接填目录路径。");
      return;
    }
    var first = files[0];
    var pathText = hostPathOf(first);
    var rel = String((first && first.webkitRelativePath) || "");
    var dir = rel && pathText.length > rel.length ? pathText.slice(0, pathText.length - rel.length - 1) : parentOf(pathText);
    if (!dir) {
      setNote("系统没有返回本机路径，请在下面直接填目录路径。");
      return;
    }
    add([{ path: dir, kind: "dir" }]);
  }

  if (!hasHostPaths()) {
    return h("div", { className: "wbrs-src" }, h("p", { className: "wbrs-quiet" }, NO_BRIDGE_TIP), props.manual || null);
  }

  return h(
    "div",
    { className: "wbrs-src" },
    h(
      "div",
      { className: "wbrs-inline" },
      h("button", { type: "button", className: "wb-btn", disabled: disabled, onClick: pickFiles }, "选择文件…"),
      h("button", { type: "button", className: "wb-btn ghost", disabled: disabled, onClick: pickDirectory }, "选择目录…"),
    ),
    h("input", {
      ref: filesRef,
      className: "wbrs-src-input",
      type: "file",
      multiple: true,
      tabIndex: -1,
      "aria-hidden": "true",
      onChange: onFilesChange,
    }),
    canPickDirectory()
      ? null
      : h("input", {
          ref: dirsRef,
          className: "wbrs-src-input",
          type: "file",
          multiple: true,
          webkitdirectory: "",
          directory: "",
          tabIndex: -1,
          "aria-hidden": "true",
          onChange: onDirsChange,
        }),
    sources.length
      ? h(
          "ul",
          { className: "wbrs-src-list" },
          sources.map(function (item) {
            return h(
              "li",
              { key: item.path, className: "wbrs-src-item" },
              h("span", { className: "wbrs-src-kind" }, item.kind === "dir" ? "目录" : "文件"),
              h("code", { className: "wbrs-src-path", title: item.path }, item.path),
              h(
                "button",
                {
                  type: "button",
                  className: "wbrs-src-x",
                  disabled: disabled,
                  "aria-label": "移除",
                  onClick: function () {
                    remove(item.path);
                  },
                },
                "×",
              ),
            );
          }),
        )
      : h("p", { className: "wbrs-quiet" }, "还没选：点上面的按钮从系统文件管理器里挑，文件和目录可以分几次加。"),
    note ? h("p", { className: "wb-err" }, note) : null,
    props.manual ? h(Disclosure, { title: "直接填路径", meta: "可选" }, props.manual) : null,
  );
}

module.exports = {
  SourcePicker: SourcePicker,
  hasHostPaths: hasHostPaths,
  canPickDirectory: canPickDirectory,
  pickDirectoryPath: pickDirectoryPath,
};
