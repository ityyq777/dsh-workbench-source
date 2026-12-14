"use strict";
/**
 * Mermaid 导出：把渲染出的 SVG 序列化成可下载的文件，并转成 PNG。
 * 这里只处理字符串和浏览器 Blob，不依赖 mermaid 本体，方便单独测试 viewBox 解析。
 */

function parseViewBox(svg) {
  var match = /viewBox\s*=\s*["']([^"']+)["']/i.exec(String(svg || ""));
  if (!match) return null;
  var nums = match[1]
    .trim()
    .split(/[\s,]+/)
    .map(function (item) {
      return Number(item);
    });
  if (nums.length !== 4 || nums.some(function (item) { return !isFinite(item); })) return null;
  if (!(nums[2] > 0) || !(nums[3] > 0)) return null;
  return { x: nums[0], y: nums[1], width: nums[2], height: nums[3] };
}

/** 去掉根节点自带的 width/height/style，按导出尺寸重写，避免 max-width 把图缩回原大小。 */
function prepareSvg(svgText, width, height) {
  var text = String(svgText || "");
  var w = Math.max(1, Math.round(Number(width) || 0));
  var h = Math.max(1, Math.round(Number(height) || 0));
  return text.replace(/<svg\b([^>]*)>/i, function (all, attrs) {
    var next = String(attrs || "")
      .replace(/\s(width|height|style)\s*=\s*("[^"]*"|'[^']*')/gi, "")
      .replace(/\s+xmlns(:xlink)?\s*=\s*("[^"]*"|'[^']*')/gi, "");
    return (
      "<svg" +
      next +
      ' xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="' +
      w +
      '" height="' +
      h +
      '">'
    );
  });
}

function stamp(date) {
  var d = date || new Date();
  function pad(value) {
    return String(value).padStart(2, "0");
  }
  return (
    d.getFullYear() +
    pad(d.getMonth() + 1) +
    pad(d.getDate()) +
    "-" +
    pad(d.getHours()) +
    pad(d.getMinutes()) +
    pad(d.getSeconds())
  );
}

function fileName(ext, date) {
  return "mermaid-" + stamp(date) + "." + ext;
}

function downloadBlob(name, blob) {
  if (typeof document === "undefined") return false;
  var url = URL.createObjectURL(blob);
  var link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(function () {
    URL.revokeObjectURL(url);
  }, 1000);
  return true;
}

function downloadText(name, mime, text) {
  return downloadBlob(name, new Blob([String(text || "")], { type: mime + ";charset=utf-8" }));
}

/**
 * @param {string} svgText 已按导出尺寸处理过的 SVG
 * @param {number} width 逻辑宽
 * @param {number} height 逻辑高
 * @param {{scale?: number, background?: string|null}} [options]
 * @returns {Promise<Blob>}
 */
function svgToPng(svgText, width, height, options) {
  var opts = options || {};
  var scale = Math.min(4, Math.max(1, Number(opts.scale) || 2));
  return new Promise(function (resolve, reject) {
    var source = new Blob([String(svgText || "")], { type: "image/svg+xml;charset=utf-8" });
    var url = URL.createObjectURL(source);
    var image = new Image();
    image.onload = function () {
      try {
        var canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(width * scale));
        canvas.height = Math.max(1, Math.round(height * scale));
        var ctx = canvas.getContext("2d");
        if (opts.background) {
          ctx.fillStyle = opts.background;
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob(function (blob) {
          if (blob) resolve(blob);
          else reject(new Error("toBlob failed"));
        }, "image/png");
      } catch (error) {
        URL.revokeObjectURL(url);
        reject(error);
      }
    };
    image.onerror = function () {
      URL.revokeObjectURL(url);
      reject(new Error("SVG image load failed"));
    };
    image.src = url;
  });
}

module.exports = {
  parseViewBox: parseViewBox,
  prepareSvg: prepareSvg,
  fileName: fileName,
  downloadBlob: downloadBlob,
  downloadText: downloadText,
  svgToPng: svgToPng,
};
