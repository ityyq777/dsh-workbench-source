// 资源页公共格式化与图标选择：宽窄两档共用，不引入第三方依赖。
function bytes(n) {
  var v = Number(n) || 0;
  if (v < 1024) return v + " B";
  var units = ["KB", "MB", "GB", "TB"];
  var i = -1;
  do {
    v /= 1024;
    i += 1;
  } while (v >= 1024 && i < units.length - 1);
  return (v >= 10 ? v.toFixed(0) : v.toFixed(1)) + " " + units[i];
}

function iconOf(ext) {
  var e = String(ext || "").toLowerCase();
  if (/^(png|jpg|jpeg|gif|webp|bmp|svg|heic|avif)$/.test(e)) return "image";
  if (/^(mp3|wav|flac|aac|m4a|ogg|opus)$/.test(e)) return "audio";
  if (/^(mp4|mov|mkv|webm|avi)$/.test(e)) return "video";
  if (/^(zip|7z|rar|gz|tar|bz2|xz)$/.test(e)) return "archive";
  if (/^(md|txt|json|js|ts|cjs|mjs|py|java|sql|yml|yaml|toml|sh|css|html)$/.test(e)) return "file";
  return "file";
}

function time(ts) {
  if (!ts) return "";
  var d = new Date(Number(ts));
  if (Number.isNaN(d.getTime())) return "";
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
}

module.exports = { bytes: bytes, iconOf: iconOf, time: time };
