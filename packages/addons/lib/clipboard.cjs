/**
 * 复制文本到剪贴板：优先 navigator.clipboard，非安全上下文或权限被拒时退回 textarea + execCommand。
 * 返回 Promise<boolean>，失败不抛异常——调用方只管显示「已复制 / 复制失败」。
 */
function copyText(text) {
  var value = String(text == null ? "" : text);
  if (!value) return Promise.resolve(false);
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(value).then(function () { return true; }, function () { return fallback(value); });
  }
  return Promise.resolve(fallback(value));
}

function fallback(value) {
  try {
    if (typeof document === "undefined" || !document.body) return false;
    var area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "readonly");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    var ok = document.execCommand("copy");
    document.body.removeChild(area);
    return Boolean(ok);
  } catch (e) {
    return false;
  }
}

module.exports = { copyText: copyText };
