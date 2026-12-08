"use strict";
/**
 * 保险箱首页：初始化 / 解锁 / 状态概览 / 快速锁定。
 *
 * 0.7.0 起只有主口令一种解锁因子：初始化、解锁、状态三个分支都围绕同一份主口令说明，
 * 不再有模式切换弹层。
 *
 * 键盘契约：口令框里按 Enter 等于点主按钮（解锁 / 创建保险箱），输入法组合期与在途请求
 * 都不提交；初始化第一步的 Enter 只把焦点送到确认框。小眼睛是 button，Enter 交给原生点击。
 */
var GLYPHS = require("../ui/icons.cjs").ICONS;
var C = require("../ui/common.cjs");
var N = require("../ui/notice.cjs");
var P = require("../ui/page.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
var SecretField = require("../../../lib/secret-field.cjs");
var ResetGuide = require("../ui/reset-guide.cjs");
// 共享客户端查询层：loading / error / 卸载 abort / 事件失效统一由它处理。
var Query = require("../../../lib/client/query.cjs");
// 窄档长文案折叠：同一段说明在宽档是一行 Notice，窄档会占掉半屏，改成可展开的折叠块。
var createDisclosure = require("../../../lib/disclosure.cjs").createDisclosure;

var Lock = GLYPHS["lock"];
var Unlock = GLYPHS["lock-open"];
var ShieldPlus = GLYPHS["shield-plus"];

module.exports = function StatusView(props) {
  var h = props.h;
  var api = props.api;
  var lang = props.lang || "zh";
  var React = props.React;

  // 状态查询：首帧即 loading，重取时保留上一份数据（不会闪回空态），卸载自动 abort。
  var statusQ = Query.useQuery(React, api, { action: "vault.status", args: {} }, {});
  var status = statusQ.data;
  var error = statusQ.error;
  var busy = React.useState(false);
  var pass = React.useState("");
  var pass2 = React.useState("");
  var msg = React.useState("");
  var showMainS = React.useState(false);
  var showConfirmS = React.useState(false);
  var showUnlockS = React.useState(false);
  var setupBoxS = React.useRef(null); // 初始化分支两个口令框的容器，用来把焦点从主口令送到确认框
  // 动作成功后重取一次状态（服务端没有 vault.* 的 domain 事件，这里显式失效）。
  var refresh = function () { return statusQ.refetch(); };

  function run(fn) {
    busy[1](true);
    msg[1]("");
    return fn().then(function () {
      pass[1]("");
      pass2[1]("");
      busy[1](false);
      refresh();
    }).catch(function (e) {
      msg[1](C.errText(e));
      busy[1](false);
    });
  }

  // Enter 只在输入框本身生效：输入法组合期（isComposing / keyCode 229）与带修饰键的都不算，
  // 避免中文选词回车、Cmd+Enter 一类误提交。
  function enterPressed(e) {
    if (!e || e.key !== "Enter") return false;
    if (e.isComposing || e.keyCode === 229) return false;
    if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return false;
    return true;
  }

  // 回车与按钮共用这一条路径：同样的空值校验、busy 护栏与错误提示，不另写提交逻辑。
  function unlockNow() {
    if (busy[0]) return;
    if (!pass[0]) return msg[1]("请输入口令");
    run(function () { return C.call(api, "vault.unlock", { passphrase: pass[0] }); });
  }

  function setupNow() {
    if (busy[0]) return;
    if (pass[0].length < 12) return msg[1]("口令至少 12 个字符");
    if (pass[0] !== pass2[0]) return msg[1]("两次输入不一致");
    run(function () { return C.call(api, "vault.setup", { passphrase: pass[0] }); });
  }

  function pageHead(title, sub, extra) {
    return h(P.PageHead, { h: h, title: title, sub: sub, actions: extra });
  }

  if (statusQ.loading) {
    return h("div", { className: "wbv" },
      pageHead(null, "正在读取保险箱状态…"),
      h(C.Empty, { h: h, text: "正在读取保险箱状态…" }));
  }

  if (error) {
    return h("div", { className: "wbv" },
      pageHead(null, "读取状态失败，可以重试；口令与凭据不会因此丢失。", [
        h(C.Btn, { h: h, key: "retry", onClick: refresh }, iconLabel(h, GLYPHS["refresh-cw"], "重试", { short: true })),
      ]),
      h(N.Notice, { h: h, kind: "error", text: error }),
      );
  }

  if (!status || !status.initialized) {
    return h("div", { className: "wbv" },
      pageHead(null, "口令只用于派生密钥，不会落库；忘记口令无法恢复已保存的凭据。", [
        h(C.Pill, { h: h, kind: "warn", key: "state" }, "尚未初始化"),
      ]),
      h(N.Notice, { h: h, kind: "info", text: "主口令是保险箱唯一的钥匙：不落库、不上云，忘记后无法恢复已保存的凭据；创建后请在所有设备上使用同一个主口令。" }),
      h(P.Card, { h: h, title: "创建保险箱", icon: ShieldPlus },
        h("div", { className: "wbv-form-grid", ref: setupBoxS },
          h(C.Field, { h: h, label: "主口令（至少 12 位）", hint: "用于派生密钥，请自行妥善保存" },
            h(SecretField, {
              h: h,
              autoComplete: "new-password",
              ariaLabel: "主口令",
              value: pass[0],
              show: showMainS[0],
              onChange: pass[1],
              onToggle: function () { showMainS[1](!showMainS[0]); },
              autoFocus: true,
              onKeyDown: function (e) {
                if (!enterPressed(e)) return;
                e.preventDefault();
                // 第一步的 Enter 只负责跳到确认框，真正创建仍由第二步的 Enter / 按钮触发。
                var box = setupBoxS.current;
                var next = box && box.querySelector ? box.querySelector('input[aria-label="确认口令"]') : null;
                if (next && next.focus) next.focus();
              },
            })),
          h(C.Field, { h: h, label: "确认口令" },
            h(SecretField, {
              h: h,
              autoComplete: "new-password",
              ariaLabel: "确认口令",
              value: pass2[0],
              show: showConfirmS[0],
              onChange: pass2[1],
              onToggle: function () { showConfirmS[1](!showConfirmS[0]); },
              onKeyDown: function (e) {
                if (!enterPressed(e)) return;
                e.preventDefault();
                setupNow();
              },
            })),
        ),
        h(N.Notice, { h: h, kind: "error", text: msg[0] }),
        h("div", { className: "wbv-form-actions" },
          h("span", { className: "wbv-grow" }),
          h(C.Btn, { h: h, kind: "primary", disabled: busy[0], onClick: setupNow },
            iconLabel(h, ShieldPlus, busy[0] ? "初始化中…" : "创建保险箱", { short: true })))),
      );
  }

  if (status.locked) {
    return h("div", { className: "wbv" },
      pageHead(null, "输入主口令解锁。解锁状态只保存在当前进程内存，空闲超时会自动锁定。", [
        h(C.Pill, { h: h, kind: "bad", key: "state" }, "已锁定"),
      ]),
      h(P.Card, { h: h, title: "解锁", icon: Unlock },
        h("div", { className: "wbv-form-grid" },
          h(C.Field, { h: h, label: "主口令" },
            h(SecretField, {
              h: h,
              autoComplete: "current-password",
              ariaLabel: "主口令",
              value: pass[0],
              show: showUnlockS[0],
              onChange: pass[1],
              onToggle: function () { showUnlockS[1](!showUnlockS[0]); },
              autoFocus: true,
              onKeyDown: function (e) {
                if (!enterPressed(e)) return;
                e.preventDefault();
                unlockNow();
              },
            }))),
        h("div", { className: "wbv-form-actions" },
          h("span", { className: "wbv-grow wbv-muted" }, "连续失败 5 次会锁定 5 分钟；主口令与其它设备不一致时同样报「口令错误」。"),
          h(C.Btn, { h: h, kind: "primary", disabled: busy[0], onClick: unlockNow },
            iconLabel(h, Unlock, busy[0] ? "解锁中…" : "解锁", { short: true })))),
      h(N.Notice, { h: h, kind: "error", text: msg[0] }),
      h(ResetGuide, { h: h, C: C, api: api, React: React, onDone: refresh }),
      );
  }

  // 测试桩里的假 React 没有 createElement（只有 useState 等），用视图自己的 h 兜一层。
  var D = createDisclosure(React && React.createElement ? React : { createElement: h });
  // 形态由宿主按 views[].display 的 compact 变体裁决，这里只读 variant，不量宽度。
  var compact = P.isCompactVariant(props.variant);

  return h("div", { className: "wbv" },
    pageHead(null, "明文只在本机解锁后可见；下方是概况与快捷操作。", [
      h(C.Pill, { h: h, kind: "ok", key: "state" }, iconLabel(h, Unlock, "已解锁")),
      h(C.Btn, { h: h, key: "lock", onClick: function () { run(function () { return C.call(api, "vault.lock"); }); } }, iconLabel(h, Lock, "立即锁定", { short: true })),
    ]),
    h("div", { className: "wbv-stats" },
      h(P.Stat, { h: h, icon: GLYPHS["key-round"], label: "凭据数量", value: status.secretCount || 0 }),
      h(P.Stat, { h: h, icon: GLYPHS["folder"], label: "凭据集组数量", value: status.groupCount || 0 }),
      h(P.Stat, { h: h, icon: GLYPHS["hash"], label: "主口令指纹", value: status.passphraseHint || "—", hint: "各设备显示一致即同一个主口令" }),
      h(P.Stat, { h: h, icon: GLYPHS["history"], label: "上次解锁", value: C.fmtTime(status.lastUnlockAt, lang) })),
    // 宽档一行够用；窄档折起来，别让说明文字吃掉半屏。
    compact
      ? h(D.Disclosure, { title: "主口令指纹说明", meta: status.passphraseHint || "" },
          h("div", { className: "wbv-muted" },
            "由主口令派生，用来核对各设备是否同一个口令；agent 只能看到名称和备注，查看明文必须由你在界面上操作。"))
      : h(N.Notice, { h: h, kind: "info", text: "主口令指纹 " + (status.passphraseHint || "—") + "：由主口令派生，用来核对各设备是否同一个口令；agent 只能看到名称和备注，查看明文必须由你在界面上操作。" }),
    // 只有「保留了旧凭据、而且当前钥匙确实解不开」时才提示；能解开就照常显示，不要多嘴。
    status.legacy && status.legacy.unreadable === true
      ? h(N.Notice, {
          h: h,
          kind: "warn",
          text:
            "留有 " + (status.secretCount || 0) + " 条重建前的凭据（旧口令指纹 " +
            (status.legacy.passphraseHint || "—") + "），当前主口令解不开它们；它们的明文要等用当时的主口令重建时才读得出来。",
        })
      : null,
    h(N.Notice, { h: h, kind: "error", text: msg[0] }),
  );
};

