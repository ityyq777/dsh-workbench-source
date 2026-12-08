"use strict";
var ML = require("../ui/icons.cjs");
var GLYPHS = ML.ICONS;

var C = require("../ui/common.cjs");
var Attachments = require("../ui/attachments.cjs");
var ReplyTools = require("../ui/reply-tools.cjs");
var MailHtml = require("../ui/mail-html.cjs");
var prefsApi = require("./prefs.cjs");
var iconLabel = require("../../../lib/icon-label.cjs");
// 「只看未读」布尔筛选用共享开关控件。
var SW = require("../../../lib/switch.cjs");
var Folder = GLYPHS["folder"];
var InboxIcon = GLYPHS["inbox"];
var Refresh = GLYPHS["refresh-cw"];
var Download = GLYPHS["download"];
var Search = GLYPHS["search"];
var messageRows = require("./message-rows.cjs");
var Reader = require("./reader-context.cjs");
var detailTools = require("./detail-tools.cjs");
// 共享客户端查询层：loading / error / 卸载 abort / mail.synced 事件失效统一由它处理。
var Query = require("../../../lib/client/query.cjs");
var detailPane = require("./detail-pane.cjs");
// 窄档的屏与面板栈由共享件提供（后进先出、遮罩、焦点归还、滚动锁都在里面）。
var PS = require("../../../lib/panel-host.cjs");
// 窄档判据走共享层，邮件不再自己写阈值。
var DV = require("../../../lib/display-variants.cjs");
// 左栏与窄档共用的筛选器只有一份实现。
var Rail = require("./mail-rail.cjs");
var Mail = GLYPHS["mail"];
var MailOpen = GLYPHS["mail-open"];
var Move = GLYPHS["folder-input"];
var Trash = GLYPHS["trash-2"];

// 位置快照只记 id 与数字：窄档一屏一件事，用户切到写信再回来时不该丢筛选与选中。
// 放 sessionStorage 而不是本地库：关掉标签页就没了，换设备更不会带上任何邮件线索。
var POSITION_KEY = "wbml.pos";
function positionStorage() {
  if (typeof window === "undefined") return null;
  try {
    return window.sessionStorage || null; // 隐私模式下连取这个属性都可能抛
  } catch (e) {
    return null;
  }
}
function readPosition() {
  var store = positionStorage();
  if (!store) return null;
  try {
    var value = JSON.parse(store.getItem(POSITION_KEY) || "null");
    if (!value || typeof value !== "object") return null;
    if (!value.at || Date.now() - Number(value.at) > 3600 * 1000) return null; // 超过一小时就当没记
    return value;
  } catch (e) {
    return null;
  }
}
function writePosition(value) {
  var store = positionStorage();
  if (!store) return;
  try {
    store.setItem(POSITION_KEY, JSON.stringify(Object.assign({}, value, { at: Date.now() })));
  } catch (e) {
    // 写不进去不影响收发，静默跳过。
  }
}

module.exports = function Messages(props) {
  var h = props.h,
    React = props.React;
  var accounts = C.useLoad(React, props.api, "mail.accountList", {}, []);
  var restored = React.useRef(undefined);
  if (restored.current === undefined) restored.current = readPosition() || false;
  var snapshot = restored.current || null;
  var account = React.useState(snapshot && snapshot.accountId ? snapshot.accountId : "");
  return h(Inbox, Object.assign({}, props, { key: account[0], accountId: account, accounts: accounts, restore: snapshot }));
};
function Inbox(props) {
  var h = props.h,
    React = props.React,
    api = props.api,
    accountId = props.accountId;
  var accs = (props.accounts.data && props.accounts.data.items) || [];
  var prefs = prefsApi.usePrefs(React, api), pageSize = prefs.pageSize; // 配置只影响呈现策略
  var boxes = C.useLoad(React, api, "mail.mailboxList", { accountId: accountId[0] || undefined }, [accountId[0]]);
  var folders = (boxes.data && boxes.data.items) || [];
  var unified = React.useState(true), server = React.useState(null), searchRev = React.useRef(0);
  var folder = React.useState(accountId[0] ? "INBOX" : "");
  var search = React.useState(""),
    q = React.useState(""),
    unseen = React.useState(false);
  var page = React.useState([]),
    tokens = page[0];
  // 列表查询：参数化缓存键，翻页/搜索自然是不同键；重取时保留上一页数据，不闪空。
  var list = Query.useQuery(React, api, {
    action: "mail.messageList",
    args: {
      accountId: accountId[0] || undefined,
      mailbox: folder[0] || undefined,
      unifiedInbox: !accountId[0] && unified[0],
      q: q[0],
      unread: unseen[0],
      limit: pageSize,
      cursor: tokens.at(-1),
    },
    // 后台同步抓到新信只失效「当前账户 + 当前文件夹」这一条，不整页重取。
    invalidateOn: [{
      event: "mail.synced",
      match: function (data, args) {
        var evt = data || {};
        if (evt.accountId && args.accountId && evt.accountId !== args.accountId) return false;
        var box = String(args.mailbox || "INBOX").toUpperCase();
        if (!args.unifiedInbox && evt.mailbox && String(evt.mailbox).toUpperCase() !== box) return false;
        return true;
      },
    }],
  });
  var sel = React.useState(null),
    msg = React.useState(null),
    target = React.useState("");
  var bodyState = React.useState({}),
    busy = React.useState(false),
    remote = React.useState(null);
  var generation = React.useRef(0),
    selected = React.useRef(0),
    busyRef = React.useRef(false);
  React.useEffect(function () {
    return function () {
      generation.current++;
      selected.current++;
      searchRev.current++;
    };
  }, []);
  // 新信到达的刷新已交给查询层的 invalidateOn（见上方 mail.synced 规则），这里不再手写订阅。
  var pane = React.useRef(null), reading = React.useRef(null), returning = React.useRef(null);
  // 列表滚动位置：窄档的滚动容器是屏内 .wbmlc-body，宽档是 .wbml-list，两处都记进同一个 ref。
  var listScroll = React.useRef(0), listBody = React.useRef(null), scrollDone = React.useRef(false);
  function rememberScroll(e) { listScroll.current = e.target.scrollTop; }
  var attachmentUpdates = React.useRef(new Map());
  function back() {
    var saved = reading.current;
    close();
    returning.current = saved;
  }
  var expanded = React.useState(false);
  function close() {
    expanded[1](false);
    reading.current = null;
    returning.current = null;
    selected.current++;
    sel[1](null);
    target[1]("");
    bodyState[1]({});
  }
  function clearServer() { searchRev.current++; server[1](null); }
  function searchServer() {
    close();
    var rev = ++searchRev.current;
    server[1]({ loading: true });
    C.call(api, "mail.serverSearch", { accountId: accountId[0], mailbox: folder[0], q: search[0].trim(), unread: unseen[0] })
      .then(function (r) {
        if (rev !== searchRev.current) return;
        server[1]({ data: r });
        list.refresh();
      }).catch(function (e) {
        if (rev === searchRev.current) server[1]({ error: "服务器搜索失败：" + C.errText(e) });
      });
  }
  function reset() {
    clearServer();
    close();
    page[1]([]);
    msg[1](null);
  }
  function changeFolder(v) {
    generation.current++;
    busyRef.current = false;
    busy[1](false);
    remote[1](null);
    folder[1](v);
    reset();
  }
  function report(e) {
    msg[1]({ kind: "error", text: C.errText(e) });
  }
  function button(text, click, disabled, kind, Icon) {
    return h(C.Btn, { h: h, onClick: click, disabled: disabled, kind: kind }, Icon ? iconLabel(h, Icon, text) : text);
  }
  function isUnread(m) {
    return !/\\Seen/.test(String(m.flags || ""));
  }
  function sender(m) {
    return m.fromName || m.from || "未知发件人";
  }
  function senderDetail(m) {
    return m.from && m.fromName && m.from !== m.fromName ? m.fromName + " <" + m.from + ">" : sender(m);
  }
  var upgraded = React.useRef(new Set());
  function loadBody(m, force, rev) {
    bodyState[1]({ loading: true });
    C.call(api, "mail.messageBody", { id: m.id, force: !!force })
      .then(function (r) {
        if (rev !== selected.current) return;
        if (!r || r.ok === false) throw new Error((r && r.message) || "正文下载失败");
        if (Array.isArray(r.attachments)) attachmentUpdates.current.set(m.id, {
          hasAttachment: r.attachments.length > 0, attachmentName: r.attachments[0]?.filename || "",
        });
        bodyState[1]({ data: r });
        // 老缓存只有纯文本（htmlStale）：静默补拉一次富文本，失败时保留已显示的纯文本。
        if (!force && r && r.htmlStale && !upgraded.current.has(m.id)) {
          upgraded.current.add(m.id);
          loadBody(m, true, rev);
        }
      })
      .catch(function (e) {
        if (rev === selected.current) bodyState[1]({ error: C.errText(e) });
      });
  }
  function open(m, continuing) {
    if (bulk.locked()) return;
    if (!continuing || !reading.current) reading.current = Reader.capture(pane.current, items, m.id);
    returning.current = null;
    target[1]("");
    var rev = ++selected.current;
    sel[1](m);
    bodyState[1]({ loading: true });
    C.call(api, "mail.messageGet", { id: m.id })
      .then(function (d) {
        if (rev !== selected.current) return;
        sel[1](Object.assign({}, m, d));
        loadBody(d, false, rev);
        if (prefs["read.autoSeen"] !== false && isUnread(d) && d.uid > 0) mutate("mail.messageMarkRead", { id: d.id, read: true }, false, rev);
      })
      .catch(function (e) {
        if (rev === selected.current) bodyState[1]({ error: C.errText(e) });
      });
  }
  // 跨插件跳转（任务里的「原邮件」）：带 messageId 进来就直接打开那封信。
  // 不要求它在当前列表里——messageGet 按 id 取，跨账户、跨文件夹都能读到。
  var deepId = props.viewParams && props.viewParams.messageId ? String(props.viewParams.messageId) : "";
  var deepDone = React.useRef("");
  React.useEffect(function () {
    if (!deepId || deepDone.current === deepId) return;
    deepDone.current = deepId;
    var rev = ++selected.current;
    bodyState[1]({ loading: true });
    C.call(api, "mail.messageGet", { id: deepId })
      .then(function (d) {
        if (rev !== selected.current) return;
        sel[1](d);
        loadBody(d, false, rev);
      })
      .catch(function (e) {
        if (rev !== selected.current) bodyState[1]({ error: "打开来源邮件失败：" + C.errText(e) });
      });
  }, [deepId]);

  function mutate(action, args, leave, rev) {
    if (busyRef.current) return;
    var epoch = generation.current;
    busyRef.current = true;
    busy[1](true);
    C.call(api, action, args)
      .then(function () {
        if (epoch !== generation.current) return;
        list.refresh();
        if (rev !== selected.current) return;
        if (leave) back();
        else
          sel[1](function (m) {
            if (!m) return m;
            return Object.assign({}, m, {
              flags: (String(m.flags || "").replace(/\\Seen\b/gi, "") + (args.read ? " \\Seen" : "")).trim(),
            });
          });
      })
      .catch(function (e) {
        if (epoch === generation.current) report(e);
      })
      .finally(function () {
        if (epoch === generation.current) {
          busyRef.current = false;
          busy[1](false);
        }
      });
  }
  function sync(older, onlyFolders) {
    if (!accountId[0] || busyRef.current || (!onlyFolders && !canRemote)) return;
    var epoch = generation.current,
      args = { id: accountId[0] };
    if (!onlyFolders) {
      args.mailbox = folder[0];
      args.limit = pageSize;
      if (older) {
        if (!remote[0] || !remote[0].nextBeforeUid) return;
        args.beforeUid = remote[0].nextBeforeUid;
        args.uidValidity = remote[0].uidValidity;
      }
    }
    busyRef.current = true;
    busy[1](true);
    msg[1](null);
    C.call(api, onlyFolders ? "mail.mailboxSync" : "mail.sync", args)
      .then(function (r) {
        if (epoch !== generation.current) return;
        if (onlyFolders) {
          boxes.refresh();
          return;
        }
        remote[1](r);
        list.refresh();
        msg[1]({ kind: "ok", text: "抓取 " + r.fetched + " 封，新增 " + r.inserted + " 封" });
      })
      .catch(function (e) {
        if (epoch === generation.current) report(e);
      })
      .finally(function () {
        if (epoch === generation.current) {
          busyRef.current = false;
          busy[1](false);
        }
      });
  }
  function changePage(stack) {
    close();
    page[1](stack);
  }
  var current = sel[0],
    state = bodyState[0],
    data = state.data || {};
  var result = server[0] || list;
  // 批量移入废纸篓时先把整批行摘掉（乐观更新），失败的单封再放回来；行数据本身由 refresh 校正。
  var hiddenPair = React.useState({}), hidden = hiddenPair[0], setHidden = hiddenPair[1];
  var rawItems = (result.data && result.data.items) || [],
    items = rawItems.filter(function (m) { return !hidden[m.id]; }),
    canSync = !!accountId[0];
  (React.useLayoutEffect || React.useEffect)(function () {
    var ids = new Set(((result.data && result.data.items) || []).map(function (m) { return m.id; }));
    setHidden(function (prev) {
      var changed = false, next = {};
      Object.keys(prev).forEach(function (id) { if (ids.has(id)) next[id] = true; else changed = true; });
      return changed ? next : prev;
    });
  }, [result.data]);
  // 首次挂载把快照里的筛选还回去；只还一次，之后用户怎么改都不再让快照反向覆盖。
  // 分页游标是服务端不透明字符串，快照只存页数，所以页码不恢复——记在汇报里，不假装能还。
  var positionDone = React.useRef(false);
  React.useEffect(function () {
    if (positionDone.current) return;
    positionDone.current = true;
    var saved = props.restore;
    if (!saved) return;
    if (saved.folder) folder[1](saved.folder);
    if (saved.unified) unified[1](true);
    if (saved.q) {
      search[1](saved.q);
      q[1](saved.q);
    }
    if (saved.unseen) unseen[1](true);
  }, []);
  // 选中邮件要等列表真的回来再打开：直接打开会把「展开那封」变成一次远程 messageGet 空跑。
  var selectionDone = React.useRef(false);
  React.useEffect(function () {
    if (selectionDone.current) return;
    var saved = props.restore;
    if (!saved || !saved.selId) {
      selectionDone.current = true;
      return;
    }
    if (result.loading || !items.length) return;
    selectionDone.current = true;
    var hit = items.filter(function (m) { return m.id === saved.selId; })[0];
    if (hit) open(hit, false);
  }, [result.loading, items.length]);

  var bulkScope = require("./bulk.cjs").createBulkScope({ call: function (a, x) { return C.call(api, a, x); },
    accountId: accountId[0], folder: folder[0], unified: !accountId[0] && unified[0], q: q[0], unread: unseen[0], serverActive: !!server[0] });
  var bulk = require("./bulk.cjs").useBulk({ React, h, api, accounts: accs, items,
    scope: bulkScope.scope, filterArgs: bulkScope.filterArgs, fetchAll: bulkScope.fetchAll,
    canSelectAll: bulkScope.canSelectAll, selectAllReason: bulkScope.selectAllReason,
    blocked: !!(busy[0] || result.loading || result.error || current),
    onHide: function (ids) {
      setHidden(function (prev) {
        var next = Object.assign({}, prev);
        ids.forEach(function (id) { next[id] = true; });
        return next;
      });
    },
    onRestore: function (id) {
      setHidden(function (prev) {
        var next = Object.assign({}, prev);
        delete next[id];
        return next;
      });
    },
    refresh: (kind, ids) => {
      list.refresh();
      if (server[0]?.data) server[1](require("./bulk.cjs").updateSearch(server[0], kind, ids, unseen[0]));
    },
  });
  var order = reading.current?.order || [];
  var previous = current && Reader.neighbor(order, items, current.id, -1);
  var next = current && Reader.neighbor(order, items, current.id, 1);
  (React.useLayoutEffect || React.useEffect)(function () {
    if (current || !returning.current || result.loading) return;
    Reader.restore(pane.current, returning.current);
    if (!busy[0]) returning.current = null;
  }, [current, result.data, result.loading, busy[0]]);
  var localOnly = folders.some(function (f) {
    return f.name === folder[0] && f.localOnly;
  });
  var canRemote = canSync && !localOnly;
  var names = Array.from(
    new Set(
      ["INBOX"].concat(
        folders.map(function (f) {
          return f.name;
        }),
      ),
    ),
  );
  function bodyNode() {
    // HTML 邮件（含详情里缓存的富文本）优先按原信渲染，纯文本邮件仍走 <pre>。
    var picked = prefsApi.readBody(prefs, data, current), html = picked.html, files = picked.files, hasText = picked.hasText;
    if (state.loading && !html && !hasText) return h("div", { className: "wbml-state" }, "正文下载中…");
    if (state.error && !html && !hasText)
      return h(
        "div",
        { className: "wbml-body-fail" },
        "正文下载失败：" + state.error,
        // 失败多半是服务器声明的分段尺寸与真实字节不一致，重新同步会整段重抓并重新解析结构。
        button("重新同步", function () {
          loadBody(current, true, selected.current);
        }),
      );
    return h(
      "div",
      { className: "wbml-body-wrap" },
      html
        ? h(MailHtml, { h: h, React: React, api: api, html: html, attachments: data.attachments || current.attachments || [], title: current.subject, mailId: current.id, remoteDefault: prefs["images.remote"] !== false, mailTheme: prefs["display.mailTheme"] })
        : h("pre", { className: "wbml-body" }, data.body || current.body || "此邮件无文字正文"),
      h(Attachments, { h: h, React: React, api: api, localOnly: current.uid <= 0 || !current.uidValidity, items: files }),
      data.truncated || current.bodyTruncated
        ? h("p", { className: "wbml-body-note" }, "正文较长，已截断显示。")
        : null,
      current.uid > 0
        ? button("重新下载正文", function () {
            loadBody(current, true, ++selected.current);
          })
        : null,
    );
  }
  // 筛选、翻页、选中变化各写一次快照；滚动位置由列表自己的 onScroll 记进 ref，
  // 免得滚动每移动一像素就写一次 sessionStorage。
  React.useEffect(function () {
    if (scrollDone.current || !items.length || !listBody.current) return;
    scrollDone.current = true;
    var saved = Number(props.restore && props.restore.listScroll);
    if (saved > 0) listBody.current.scrollTop = saved;
  }, [items.length]);
  React.useEffect(function () {
    writePosition({
      accountId: accountId[0] || "",
      folder: folder[0] || "",
      unified: !!unified[0],
      q: q[0] || "",
      unseen: !!unseen[0],
      page: tokens.length,
      selId: current && current.id ? current.id : "",
      listScroll: listScroll.current,
    });
  }, [accountId[0], folder[0], unified[0], q[0], unseen[0], tokens.length, current && current.id]);

  // 窄档判据必须先于 body：窄档下分页条要从列表内部挪到屏底独立动作条，
  // 否则它会跟着列表一起滚走，翻页按钮永远停在最后一屏之外。
  var compact = isCompactMode(props.display);
  var pagingNode = !server[0]
    ? h(
        "div",
        { className: "wbml-paging" },
        button(
          "上一页",
          function () {
            changePage(tokens.slice(0, -1));
          },
          !tokens.length,
        ),
        h("span", null, "第 " + (tokens.length + 1) + " 页"),
        button(
          "下一页",
          function () {
            changePage(tokens.concat(list.data.nextCursor));
          },
          !list.data || !list.data.hasMore,
        ),
      )
    : null;
  var body = result.loading
    ? h("div", { className: "wbml-state" }, "加载中…")
    : result.error
      ? h(C.Notice, { h: h, kind: "error", text: result.error })
      : h(
          React.Fragment,
          null,
          !items.length
            ? h(C.Empty, {
                h: h,
                text: server[0] ? "服务器没有匹配的邮件" : !accs.length ? "还没有账户" : q[0] || unseen[0] ? "未找到符合条件的本地邮件" : "没有本地邮件",
              })
            : null,
          h(
            "div",
            { className: "wbml-list", onScroll: compact ? undefined : rememberScroll },
            messageRows(h, items, { current, wrapRow: bulk.wrapRow, showSource: !accountId[0], lang: props.lang,
              narrow: compact, attachmentUpdates: attachmentUpdates.current, open, sender, senderDetail, isUnread }),
          ),
          compact ? null : pagingNode,
        );
  // 窄档把「左栏 + 列表 + 详情」压成一串屏：一屏只放一件事，靠共享面板栈逐层返回。
  // 这里用组件内切换（L1）而不是声明两套变体（L0）：邮件视图的锁屏 gate、列表查询、
  // 已选中邮件与正文缓存都在本次渲染之上，换变体会重挂整棵树——横竖屏一转让用户丢位置。
  var panels = React.useRef(null);
  if (!panels.current) panels.current = PS.createStore();

  // extra 只在窄档抽屉里传：onApplied 让抽屉点完筛选就自己收起，
  // focusSearch 让搜索入口点开抽屉时直接把焦点放进输入框（不再常驻顶栏输入框）。
  function railNode(extra) {
    extra = extra || {};
    return Rail({
      h: h, C: C, ML: ML, iconLabel: iconLabel, SW: SW, button: button,
      accountId: accountId, accs: accs, canSync: canSync, unified: unified, reset: reset,
      folders: folders, folder: folder, changeFolder: changeFolder, names: names,
      busy: busy, sync: sync, canRemote: canRemote, remote: remote, localOnly: localOnly,
      search: search, q: q, unseen: unseen, clearServer: clearServer, close: close,
      searchServer: searchServer, server: server, Folder: Folder, Search: Search, Download: Download,
      onApplied: extra.onApplied, focusSearch: !!extra.focusSearch,
    });
  }

  // 抽屉入口：文件夹/未读/账号/排序/服务器搜索全在左栏这一份实现里，
  // 窄档把它整块推进面板栈，顶栏只留一个入口和两个图标。
  function openFolders(focusSearch) {
    panels.current.push({
      id: "mail-folders",
      kind: "bottom",
      title: "文件夹与筛选",
      render: function (ctx) {
        return h("div", { className: "wbmlc-sheet" }, railNode({
          onApplied: function () { if (ctx && ctx.close) ctx.close(); },
          focusSearch: focusSearch,
        }));
      },
    });
  }

  // 「⋯」抽屉：普通态放选择/刷新这类低频入口，选择态放批量动作与确认/失败报告。
  function openMenu() {
    panels.current.push({
      id: "mail-menu",
      kind: "bottom",
      title: bulk.selecting ? "批量操作" : "更多",
      render: function () { return menuNode(); },
    });
  }

  function menuNode() {
    var rows = [];
    if (bulk.toolbar) rows.push(h("div", { className: "wbmlc-menu-block", key: "bulk" }, bulk.toolbar));
    if (bulk.selecting) {
      // 批量工具条里已经带了「退出选择」，这里不再重复；确认条由 bulk.toolbar 提供。
      if (bulk.tools) rows.push(h("div", { className: "wbmlc-menu-list", key: "tools" }, bulk.tools));
    } else {
      rows.push(h("div", { className: "wbmlc-menu-list", key: "more" }, [
        h(C.Btn, {
          key: "pick", h: h,
          onClick: function () { panels.current.pop("mail-menu"); bulk.toggleSelect(); },
        }, iconLabel(h, GLYPHS["square-check"], "选择邮件")),
        h(C.Btn, {
          key: "refresh", h: h,
          onClick: function () { panels.current.pop("mail-menu"); reset(); list.refresh(); },
        }, iconLabel(h, Refresh, "刷新本地列表")),
      ]));
    }
    return h("div", { className: "wbmlc-sheet wbmlc-menu" }, rows);
  }

  var listSection =   h(
    "section",
    { className: "wbml-pane wbml-listpane", ref: pane, tabIndex: -1 },
    h(
      "div",
      { className: "wbml-pane-head" },
      h(
        "div",
        { className: "wbml-pane-title" },
        h("strong", null, iconLabel(h,
          server[0] ? Search : folder[0] && folder[0] !== "INBOX" ? Folder : folder[0] || unified[0] ? InboxIcon : Mail,
          server[0] ? "服务器搜索 · " + folder[0] : folder[0] || (unified[0] ? "统一收件箱" : "全部邮件"))),
        h(
          "span",
          { className: "wbml-muted" },
          result.error || result.loading ? null : (server[0] ? "显示 " : "本页 ") + items.length + " 封 · " + items.filter(isUnread).length + " 未读" + (server[0]?.data?.truncated ? " · 仅显示最近 50 封" : ""),
        ),
      ),
      // 窄档的批量入口与刷新都在屏顶栏，不在列表头重复一份。
      compact ? null : h(
        "div",
        { className: "wbml-pane-tools" },
        !current ? bulk.tools : null,
        button("刷新本地列表", function () {
          reset();
          list.refresh();
        }, undefined, undefined, Refresh),
      ),
    ),
    !current && !compact && bulk.toolbar,
    h("div", { className: "wbml-state-box" }, body),
  );

  var detailNode = current ? detailPane(h, {
        current, compact, accountLabel: Reader.accountLabel(accs, current), time: C.fmtTime(current.dateAt, props.lang),
        back, expanded: expanded[0], toggle: () => expanded[1](!expanded[0]),
        previous: previous && !busy[0] ? () => open(previous, true) : null,
        next: next && !busy[0] ? () => open(next, true) : null,
      },
        current.uid > 0
          ? detailTools({
              h, button, current, unread: isUnread(current), busy: busy[0],
              target: target[0], setTarget: function (v) { target[1](v); },
              folders: folders, mutate: mutate, selected: selected.current,
              lang: props.lang, senderDetail: senderDetail, Slot: props.Slot,
              Mail: Mail, MailOpen: MailOpen, Move: Move, Trash: Trash,
            })
          : null,
        h(
          "div",
          { className: "wbml-detail-content", key: current.id },
          bodyNode(),
          h(
            ReplyTools,
            Object.assign({}, props, {
              key: current.id,
              // 面板栈交给回复工具：窄档点「回复」要把写信当成一层整屏面板推上去。
              panels: compact ? panels.current : null,
              message: current,
              body: data.body || current.body || "",
              bodyReady: !!state.data,
               originalAttachments: data.attachments || current.attachments || [],
            }),
          ),
        ),
      ) : null;

  var notices = [
    h(C.Notice, { h: h, key: "e1", kind: "error", text: props.accounts.error || boxes.error }),
    h(C.Notice, { h: h, key: "e2", kind: msg[0] && msg[0].kind, text: msg[0] && msg[0].text }),
  ];

  // 窄档顶栏只有一行：左边是当前文件夹（点开就是「文件夹与筛选」抽屉），
  // 右边一个搜索图标和一个「⋯」。筛选、未读、账号、排序、服务器搜索全在抽屉里，
  // 顶栏不再常驻输入框、也不再折出第二行 chip 横滑带——主平面一次只做一件事。
  // 选择模式同样一行：×、已选计数、⋯（批量动作与确认/报告都在 ⋯ 抽屉里）。
  function compactBar() {
    if (bulk.selecting) {
      return h("div", { className: "wbmlc-bar is-selecting" }, [
        h("button", {
          key: "exit",
          className: "wbmlc-icon",
          "aria-label": "退出选择",
          onClick: bulk.toggleSelect,
        }, "×"),
        h("strong", { className: "wbmlc-title", key: "count" },
          "已选 " + bulk.count + " 封" + (bulk.offPage ? "（" + bulk.offPage + " 封在其他页）" : "")),
        h("button", {
          key: "more",
          className: "wbmlc-icon",
          "aria-label": "批量操作",
          onClick: openMenu,
        }, "⋯"),
      ]);
    }
    var folderLabel = server[0]
      ? "服务器搜索"
      : folder[0] || (unified[0] ? "统一收件箱" : "全部邮件");
    return h("div", { className: "wbmlc-bar" }, [
      h("button", {
        key: "folders",
        className: "wbmlc-folder",
        title: "文件夹与筛选",
        "aria-label": "文件夹与筛选",
        onClick: function () { openFolders(false); },
      }, iconLabel(h, folder[0] && folder[0] !== "INBOX" ? Folder : InboxIcon, folderLabel, { short: true })),
      h("button", {
        key: "search",
        className: "wbmlc-icon",
        "aria-label": "搜索邮件",
        title: "搜索邮件",
        onClick: function () { openFolders(true); },
      }, iconLabel(h, Search, "搜索", { short: true })),
      h("button", {
        key: "more",
        className: "wbmlc-icon",
        "aria-label": "更多操作",
        title: "更多",
        onClick: openMenu,
      }, "⋯"),
    ]);
  }

  if (!compact) {
    return h(
      "div",
      { className: "wbml-page is-split wb-fill", "data-wb-layout": "wide" },
      // 页内不再重复渲染「邮件」大标题：宿主顶栏已有视图名，这里只保留一个可访问名。
      h("h2", { className: "wbml-sr-only" }, "邮件"),
      notices,
      h(
        "div",
        { className: "wbml-layout" + (current ? " has-detail" : "") },
        railNode(),
        listSection,
        detailNode,
      ),
    );
  }

  // 窄档屏内动作条只留分页：批量确认与失败报告进了 ⋯ 抽屉，不再占屏底。
  // 都是屏的 flex:none 兄弟，不随内容滚走；不用 sticky 是因为列表内 sticky 会被面板层盖住。
  var listFoot = [pagingNode].filter(Boolean);
  var screen = current
    ? h("div", { className: "wbmlc-screen is-detail", key: "detail", "data-wb-layout": "compact" }, [
        h("div", { className: "wbmlc-bar", key: "bar" }, [
          h("button", {
            key: "back",
            className: "wbmlc-icon",
            "aria-label": "返回列表",
            onClick: back,
          }, iconLabel(h, GLYPHS["arrow-left"], "返回", { short: true })),
          h("strong", { className: "wbmlc-title", key: "t" }, current.subject || "无主题"),
        ]),
        h("div", { className: "wbmlc-body", key: "body" }, h("div", { className: "wbml-state-box" }, detailNode)),
        previous || next
          ? h("div", { className: "wbmlc-foot", key: "foot" }, [
              button("上一封", previous && !busy[0] ? function () { open(previous, true); } : null),
              button("下一封", next && !busy[0] ? function () { open(next, true); } : null),
            ])
          : null,
      ])
    : h("div", { className: "wbmlc-screen", key: "list", "data-wb-layout": "compact" }, [
        notices,
        compactBar(),
        h("div", { className: "wbmlc-body", key: "body", ref: listBody, onScroll: rememberScroll }, listSection),
        listFoot.length ? h("div", { className: "wbmlc-foot", key: "foot" }, listFoot) : null,
      ]);

  return h(PS.PanelHost, { h: h, React: React, store: panels.current }, screen);
}

/** 没有声明变体时的兜底判断：触控优先或容器窄就是窄档。导出给自检用。 */
// 窄档判据走共享层，邮件不再自己写阈值。
var isCompactMode = DV.isCompact;
module.exports.isCompactMode = isCompactMode;
