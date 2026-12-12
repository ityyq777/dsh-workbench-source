// 云端类型设置卡：私人云端（服务端地址 + 访问密钥）与共享云端（账号登录）的入口。
// 保存后由宿主写入 cloud-config.json 并重建同步凭据，切换类型会清空本机同步游标。
var MODES = ["none", "private", "shared"];

module.exports = function CloudSettings(props) {
    var react = props.React, jsx = props.jsx;
    var t = props.t;
    var api = props.api;
    var st = react.useState(null); var cfg = st[0]; var setCfg = st[1];
    var st2 = react.useState(""); var draftMode = st2[0]; var setDraftMode = st2[1];
    var st3 = react.useState({ url: "", secret: "", deviceName: "" }); var form = st3[0]; var setForm = st3[1];
    var st4 = react.useState(false); var saving = st4[0]; var setSaving = st4[1];
    var st5 = react.useState(false); var testing = st5[0]; var setTesting = st5[1];
    var st6 = react.useState(""); var msg = st6[0]; var setMsg = st6[1];
    var st7 = react.useState(null); var probe = st7[0]; var setProbe = st7[1];
    var st8 = react.useState(null); var schedule = st8[0]; var setSchedule = st8[1];

    function load() {
      api.get("/cloud/config").then(function (r) {
        if (!r || !r.ok) throw new Error((r && r.error) || t("config_read_error"));
        setCfg(r);
        setDraftMode(r.mode || "none");
        setForm({
          url: (r.private && r.private.url) || "",
          secret: "",
          deviceName: (r.private && r.private.device_name) || "",
        });
      }).catch(function (e) { setMsg(String(e.message || e)); });
    }
    function loadStatus() {
      api.get("/sync/status").then(function (r) {
        if (r && r.ok) setSchedule(r.schedule || null);
      }).catch(function () { /* 状态读不到不影响改设置 */ });
    }
    react.useEffect(function () { load(); loadStatus(); }, []);

    // 策略行改完立刻回读调度状态：开/关循环、改间隔都要当场看到「下次同步」变化。
    function savePreference(id, value) {
      var pending = props.onPreferenceSave ? props.onPreferenceSave(id, value) : null;
      return Promise.resolve(pending).then(loadStatus, loadStatus);
    }

    function scheduleText() {
      if (!schedule) return "";
      var every = t("sync_every_minutes").replace("{n}", String(schedule.interval_minutes || 1));
      if (!schedule.enabled || !schedule.next_run_at) return t("sync_paused") + " · " + every;
      return t("sync_next") + " · " + new Date(schedule.next_run_at).toLocaleTimeString() + " · " + every;
    }

    function skipText() {
      if (!schedule || !schedule.skipped_reason) return "";
      var keys = {
        sync_busy: "sync_skip_busy",
        not_logged_in: "sync_skip_not_logged_in",
        loop_disabled: "sync_skip_loop_disabled",
        startup_no_creds: "sync_skip_startup_no_creds",
        startup_disabled: "sync_skip_startup_disabled",
      };
      var key = keys[schedule.skipped_reason];
      return key ? t(key) : "";
    }

    function save() {
      setSaving(true);
      setMsg("");
      var body = { mode: draftMode };
      if (draftMode === "private") {
        body.private = { url: form.url, secret: form.secret, deviceName: form.deviceName };
      }
      api.post("/cloud/config", body).then(function (r) {
        setSaving(false);
        if (!r || !r.ok) {
          setMsg((r && r.error) || t("cloud_save_failed"));
          return;
        }
        setCfg(r);
        setDraftMode(r.mode || draftMode);
        setForm({
          url: (r.private && r.private.url) || "",
          secret: "",
          deviceName: (r.private && r.private.device_name) || "",
        });
        setMsg(t("cloud_saved"));
        loadStatus();
      }).catch(function (e) { setSaving(false); setMsg(String(e.message || e)); });
    }

    // 探测设置卡里当前的草稿值（还没保存也能先测连通性）。
    function test() {
      setTesting(true);
      setProbe(null);
      setMsg("");
      var probeMode = draftMode || (cfg && cfg.mode) || "none";
      var body = { mode: probeMode };
      if (probeMode === "private") body.private = { url: form.url, secret: form.secret, deviceName: form.deviceName };
      api.post("/cloud/test", body).then(function (r) {
        setTesting(false);
        setProbe(r || { reachable: false });
      }).catch(function (e) { setTesting(false); setMsg(String(e.message || e)); });
    }

    var mode = draftMode || (cfg && cfg.mode) || "none";
    var hasSecret = Boolean(cfg && cfg.private && cfg.private.has_secret);
    var hintKey = "cloud_mode_" + mode + "_hint";

    var merged = Boolean(props.preferenceRows);
    // bare：只出内容、不出卡片外壳。宿主配置面板把云端和其他板块一起塞进折叠块，
    // 卡片头由折叠头承担，再套一层 .wb-card 会出现两层边框与重复标题。
    var bare = props.bare === true;
    var modeSaved = (cfg && cfg.mode) || "none";
    var dirty = Boolean(cfg) && mode !== modeSaved;
    // 策略行完全由声明驱动：仅本机时四项的 cloud.mode 条件都不满足，这里自然拿到空数组。
    var strategyRows = merged ? props.preferenceRows({ onSave: savePreference, context: { "cloud.mode": mode } }) : [];

    return jsx.jsxs("div", { className: bare ? "wbh-cloud-block" : "wb-card", children: [
      bare
        ? jsx.jsx("div", { className: "wb-hint wbh-cloud-hint", children: t("cloud_switch_hint") })
        : jsx.jsxs("div", { className: "wb-sec", children: [
            jsx.jsx("h3", { children: merged ? t("cloud_card_title") : t("cloud_settings") }),
            jsx.jsx("span", { className: "wb-hint", children: t("cloud_switch_hint") }),
          ] }),
      merged && !bare ? jsx.jsx("div", { className: "wbh-sub", children: t("cloud_settings") }) : null,
      jsx.jsx("div", { className: "wb-tabs", children: MODES.map(function (m) {
        return jsx.jsx("button", {
          disabled: !cfg || saving || testing,
          "aria-pressed": mode === m,
          className: "wb-tab" + (mode === m ? " on" : ""),
          onClick: function () { setDraftMode(m); setMsg(""); setProbe(null); },
          children: t("cloud_mode_" + m),
        }, m);
      }) }),
      jsx.jsx("div", { className: "wb-hint", style: { marginTop: 6 }, children: t(hintKey) }),
      mode === "private" ? jsx.jsxs("div", { className: "wb-form", style: { marginTop: 10 }, children: [
        jsx.jsx("input", {
          className: "wb-input",
          placeholder: t("cloud_url_ph"),
          value: form.url,
          onChange: function (e) { setForm(Object.assign({}, form, { url: e.target.value })); },
        }),
        jsx.jsx("input", {
          className: "wb-input",
          type: "password",
          placeholder: hasSecret ? t("cloud_secret_keep") : t("cloud_secret_ph"),
          value: form.secret,
          onChange: function (e) { setForm(Object.assign({}, form, { secret: e.target.value })); },
        }),
        jsx.jsx("input", {
          className: "wb-input",
          placeholder: t("cloud_device_label"),
          value: form.deviceName,
          onChange: function (e) { setForm(Object.assign({}, form, { deviceName: e.target.value })); },
        }),
      ] }) : null,
      mode === "shared" ? jsx.jsx("div", { className: "wb-hint", style: { marginTop: 8 }, children: t("cloud_shared_hint") }) : null,
      jsx.jsxs("div", { className: "wb-form", style: { marginTop: 10 }, children: [
        jsx.jsx("button", { className: "wb-btn", disabled: !cfg || saving || testing, onClick: save, children: saving ? t("cloud_saving") : t("cloud_save") }),
        jsx.jsx("button", { className: "wb-btn ghost", disabled: !cfg || saving || testing || mode === "none", onClick: test, children: testing ? t("cloud_testing") : t("cloud_test") }),
      ] }),
      msg ? jsx.jsx("div", { className: "wb-msg", style: { marginTop: 8 }, children: msg }) : null,
      probe ? jsx.jsxs("div", { className: "wb-hint", style: { marginTop: 8 }, children: [
        probe.reachable
          ? jsx.jsxs("div", { children: [
              t("cloud_ok"),
              probe.server_name ? " · " + t("cloud_server") + " " + probe.server_name : "",
              " · " + (probe.latency_ms != null ? probe.latency_ms + "ms" : ""),
            ] })
          : jsx.jsx("div", { children: t("cloud_test_fail") + (probe.error ? " · " + probe.error : "") }),
        probe.reachable
          ? jsx.jsx("div", { children: probe.unauthorized
              ? t("cloud_auth_bad")
              : probe.authorized
                ? t("cloud_auth_ok") + (probe.devices && probe.devices.length ? " · " + t("cloud_devices_count") + " " + probe.devices.length : "")
                : t("cloud_auth_bad") })
          : null,
      ] }) : null,
      merged ? jsx.jsxs("div", { children: [
        jsx.jsxs("div", { className: "wb-sec", style: { marginTop: 18 }, children: [
          jsx.jsx("h3", { children: t("cloud_sync_section") }),
          jsx.jsx("span", { className: "wb-hint", children: t("cloud_sync_section_hint") }),
        ] }),
        // 仅本机没有云端可同步：条件不满足时行数组为空，只留一句解释，避免一排灰控件。
        // 判定跟着「当前选中的类型」走，切到仅本机立刻收起。
        strategyRows.length ? jsx.jsxs("div", { children: [
          schedule ? jsx.jsx("div", { className: "wb-hint wbh-schedule-line", children: [scheduleText(), skipText() ? " · " + skipText() : ""].join("") }) : null,
          dirty ? jsx.jsx("div", { className: "wb-hint wbh-sync-locked", children: t("cloud_sync_dirty_hint") }) : null,
          strategyRows,
        ] }) : jsx.jsx("div", { className: "wb-hint wbh-sync-locked", children: t("cloud_sync_none_hint") }),
      ] }) : null,
    ] });
};
