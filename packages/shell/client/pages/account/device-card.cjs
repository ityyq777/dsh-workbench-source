// 「当前设备」信息卡与同账号设备列表：本机信息不联网也能看，云端列表拿不到就降级提示。
// 设备 ID 默认脱敏显示，只有点「复制」才把全文放进剪贴板。
var Clip = require("../../../../addons/lib/clipboard.cjs");

/** 库文件体积：界面只用来判断「是不是这个库」，不需要精确到字节。 */
function bytesText(size) {
  var n = Number(size) || 0;
  if (n < 1024) return n + " B";
  if (n < 1024 * 1024) return (n / 1024).toFixed(1) + " KB";
  if (n < 1024 * 1024 * 1024) return (n / 1024 / 1024).toFixed(1) + " MB";
  return (n / 1024 / 1024 / 1024).toFixed(2) + " GB";
}

/** 「3 分钟前」：最近同步时间只对相对时间有判断价值。 */
function agoText(t, value) {
  var ts = Number(value) || 0;
  if (!ts) return t("device_never");
  var diff = Math.max(0, Date.now() - ts);
  var minute = 60000, hour = 3600000, day = 86400000;
  if (diff < minute) return t("time_ago_just");
  if (diff < hour) return t("time_ago_min").replace("{n}", String(Math.floor(diff / minute)));
  if (diff < day) return t("time_ago_hour").replace("{n}", String(Math.floor(diff / hour)));
  return t("time_ago_day").replace("{n}", String(Math.floor(diff / day)));
}

var MODE_KEYS = { none: "cloud_mode_none", private: "cloud_mode_private", shared: "cloud_mode_shared" };

module.exports = function createDeviceCards(react, jsx) {
  /** 一行「标签 - 值」；值过长时换行显示，不在窄屏撑出横向滚动。 */
  function kv(label, value, tone) {
    return jsx.jsxs("div", { className: "wb-device-kv" + (tone ? " " + tone : ""), children: [
      jsx.jsx("span", { className: "wb-device-k", children: label }),
      jsx.jsx("span", { className: "wb-device-v", children: value }),
    ] });
  }

  /**
   * 可复制的值：显示的文本与复制的文本可以不同（设备 ID 显示脱敏、复制全文）。
   * 复制成功在本行显示「已复制」两秒，失败提示手动选中，不静默。
   */
  function copyValue(label, shown, full, props) {
    var t = props.t;
    var key = "c:" + label;
    var isCopied = props.copied === key;
    return jsx.jsxs("div", { className: "wb-device-kv wb-device-copy", children: [
      jsx.jsx("span", { className: "wb-device-k", children: label }),
      jsx.jsx("span", { className: "wb-device-v", children: [
        jsx.jsx("code", { className: "wb-device-code", children: shown }),
        jsx.jsx("button", {
          type: "button",
          className: "wb-btn ghost wb-device-copy-btn",
          onClick: function () { props.onCopy(key, full); },
          children: isCopied ? t("device_copied") : t("device_copy"),
          title: t("device_copy") + " " + label,
        }),
      ] }),
    ] });
  }

  function DeviceCard(props) {
    var t = props.t;
    var dev = props.device;
    var head = jsx.jsxs("div", { className: "wb-device-head", children: [
      jsx.jsx("b", { children: t("device_current") }),
      jsx.jsx("span", { className: "wb-hint", children: t("device_local_hint") }),
      jsx.jsx("button", { type: "button", className: "wb-btn ghost", onClick: props.onRefresh, children: t("device_refresh") }),
    ] });
    if (!dev) return jsx.jsxs("div", { className: "wb-card wb-device-card", children: [head, jsx.jsx("div", { className: "wb-msg", children: t("device_loading") })] });
    if (dev.ok === false) return jsx.jsxs("div", { className: "wb-card wb-device-card", children: [head, jsx.jsx("div", { className: "wb-err", children: String(dev.error || t("device_read_failed")) })] });
    var syncFailed = (dev.failed_tables || []).length > 0;
    // 行级部分失败：表都成功也可能有行没落库，单列一项，别让「结果：成功」把它盖住。
    var rowFailed = Number(dev.row_failures_total) || 0;
    var who = jsx.jsxs("div", { className: "wb-device-sec", children: [
      jsx.jsx("span", { className: "wb-device-sec-title", children: t("device_sec_local") }),
      jsx.jsxs("div", { className: "wb-device-grid", children: [
        kv(t("device_display_name"), dev.device_name || t("device_name")),
        copyValue(t("device_id"), dev.device_id_masked || "—", dev.device_id || "", props),
        kv(t("device_runtime"), [dev.platform, dev.arch, dev.node].filter(Boolean).join(" · ") || "—"),
        kv(t("device_host_version"), dev.shell_version || "—"),
        kv(t("device_dsh_version"), dev.dsh_version || "—"),
        kv(t("device_profile"), dev.profile || "—"),
        copyValue(t("device_data_dir"), dev.data_dir || "—", dev.data_dir || "", props),
        kv(t("device_db"), bytesText(dev.db_bytes) + " · " + (Number(dev.table_count) || 0) + " " + t("device_tables")),
      ] }),
    ] });
    var cloud = jsx.jsxs("div", { className: "wb-device-sec", children: [
      jsx.jsx("span", { className: "wb-device-sec-title", children: t("device_sec_cloud") }),
      jsx.jsxs("div", { className: "wb-device-grid", children: [
        kv(t("device_cloud_mode"), t(MODE_KEYS[dev.cloud_mode] || MODE_KEYS.none)),
        dev.cloud_url
          ? copyValue(t("device_cloud_url"), dev.cloud_url, dev.cloud_url, props)
          : kv(t("device_cloud_url"), "—"),
        kv(t("device_user"), dev.user_id || "—"),
        kv(t("device_protocol"), "v" + (Number(dev.protocol) || 0) + (dev.epoch ? " · " + dev.epoch : "")),
      ] }),
    ] });
    var sync = jsx.jsxs("div", { className: "wb-device-sec", children: [
      jsx.jsx("span", { className: "wb-device-sec-title", children: t("device_sec_sync") }),
      jsx.jsxs("div", { className: "wb-device-grid", children: [
        kv(t("device_last_sync"), agoText(t, dev.last_sync_at)),
        kv(t("device_last_result"), dev.last_sync_at ? (dev.last_sync_ok ? t("device_ok") : t("device_failed")) : "—", dev.last_sync_at && !dev.last_sync_ok ? "bad" : ""),
        kv(t("device_conflicts"), String(Number(dev.conflicts) || 0)),
        kv(t("device_dead_letters"), String(Number(dev.dead_letters) || 0)),
        kv(t("device_clock_offset"), (Number(dev.clock_offset) ? String(Math.round(Number(dev.clock_offset) / 1000)) + "s" : "0s")),
        syncFailed ? jsx.jsxs("div", { className: "wb-device-kv wb-device-failed", children: [
          jsx.jsx("span", { className: "wb-device-k", children: t("device_failed_tables") }),
          jsx.jsxs("span", { className: "wb-device-v", children: [
            (dev.failed_tables || []).map(function (name) {
              return jsx.jsx("button", { type: "button", className: "wb-device-failed-chip", onClick: props.onJumpConflicts, title: t("device_jump_conflicts"), children: name });
            }),
          ] }),
        ] }) : null,
        rowFailed ? jsx.jsxs("div", { className: "wb-device-kv", children: [
          jsx.jsx("span", { className: "wb-device-k", children: t("device_row_failures") }),
          jsx.jsx("span", { className: "wb-device-v", children: String(rowFailed) }),
        ] }) : null,
      ] }),
    ] });
    // 仅本机：云端身份与同步状态都属于云端，这一段不渲染，只留本机自己。
    if (props.localOnly) return jsx.jsxs("div", { className: "wb-card wb-device-card", children: [head, who] });
    return jsx.jsxs("div", { className: "wb-card wb-device-card", children: [head, who, cloud, sync] });
  }

  /** 同账号设备：字段按 /v1/me 的真实返回挑，缺什么显示「—」，不猜字段含义。 */
  function DeviceListCard(props) {
    var t = props.t;
    var list = Array.isArray(props.devices) ? props.devices : [];
    var head = jsx.jsxs("div", { className: "wb-device-head", children: [
      jsx.jsx("b", { children: t("device_list") }),
      jsx.jsx("span", { className: "wb-hint", children: props.offline ? t("device_list_offline") : t("device_list_count").replace("{n}", String(list.length)) }),
    ] });
    if (props.offline) return jsx.jsxs("div", { className: "wb-card wb-device-list", children: [head, jsx.jsx("div", { className: "wb-msg", children: t("device_list_offline_hint") })] });
    if (!list.length) return jsx.jsxs("div", { className: "wb-card wb-device-list", children: [head, jsx.jsx("div", { className: "wb-msg", children: t("device_list_empty") })] });
    return jsx.jsxs("div", { className: "wb-card wb-device-list", children: [head, jsx.jsx("ul", { className: "wb-device-items", children: list.map(function (d, index) {
      var id = String(d.device_id || d.deviceId || d.id || "");
      var current = Boolean(id) && id === props.currentId;
      var name = d.device_name || d.deviceName || d.name || t("device_name");
      var last = Number(d.last_sync_at || d.lastSyncAt || d.last_seen_at || d.lastSeenAt || 0);
      return jsx.jsxs("li", { className: "wb-device-item" + (current ? " wb-device-current" : ""), children: [
        jsx.jsx("span", { className: "wb-device-item-name", children: name }),
        current ? jsx.jsx("span", { className: "wb-device-badge", children: t("device_this_one") }) : null,
        jsx.jsx("code", { className: "wb-device-code", children: id ? String(d.device_id_masked || d.masked || "") || mask(id) : "—" }),
        jsx.jsx("span", { className: "wb-hint", children: t("device_last_sync") + " " + (last ? agoText(t, last) : "—") }),
      ] }, id || index);
    }) })] });
  }

  return { DeviceCard: DeviceCard, DeviceListCard: DeviceListCard, copyText: Clip.copyText };
};

/** 本地兜底脱敏：云端列表不保证带脱敏字段，规则与宿主一致（前 8 后 4）。 */
function mask(id) {
  var text = String(id || "");
  if (!text) return "";
  if (text.length <= 12) return text.slice(0, 4) + "…";
  return text.slice(0, 8) + "…" + text.slice(-4);
}
