/**
 * 工作台主页面：按 route 裁决宿主内建页 / 插件视图 / 首页，并补全屏外壳。
 *
 * 渲染分支多、依赖来自「宿主桥」（注册表、插槽、共享钩子与 refs）或同目录的纯模块，
 * 所以做成工厂：桥接依赖由 client.src.cjs 在模块体里一次性注入，页面内部不碰
 * window.__WB_HOST__，单文件行数也因此降下来，审计与代码阅读都轻松。
 */
module.exports = function createWorkbenchPage(deps) {
  var react = deps.react;
  var jsx = deps.jsx;
  var h = deps.h;

  // ── 纯模块依赖：页内自取，不经过注入，避免与入口同名变量在产物里被改名 ──
  var HOST_ICONS = require("../../host/host-icons.cjs");
  var HomeCards = require("../home/home-cards.cjs");
  var HomeLayout = require("../home/home-layout.cjs");
  var PageSurface = require("../../../../addons/lib/page-surface.cjs");
  var DataPages = require("../data/data-pages.cjs");
  var AutomationPage = require("../automation/automation-page.cjs");
  var HostVariants = require("../../host/host-variants.cjs");
  var HostPages = require("../../host/host-pages.cjs");
  var SystemPages = require("../../chrome/system-pages.cjs");
  var homeCategory = require("../home/home-categories.cjs");
  var pickTitle = require("../../parts/title-text.cjs").pickTitle;
  var ViewTabs = require("../../chrome/view-tabs.cjs")(react, pickTitle);
  var ViewOutlet = require("../../chrome/view-outlet.cjs");
  var ViewMenu = require("../../chrome/view-menu.cjs").createViewMenu(react, pickTitle);
  var displayFacts = require("../../host/display.cjs");
  var keyboard = require("../../host/keyboard.cjs");
  var shellBox = require("../../chrome/shell-box.cjs");

  // ── 宿主桥依赖：注册表、插槽、共享钩子与 refs 由入口注入 ──
  var addonNav = deps.addonNav;
  var addonState = deps.addonState;
  var registry = deps.registry;
  var getLastAddonError = deps.getLastAddonError;
  var slotOutlet = deps.slotOutlet;
  var AddonErrorPanel = deps.AddonErrorPanel;
  var hostBoxRef = deps.hostBoxRef;
  var shellBoxRef = deps.shellBoxRef;
  var ensureCss = deps.ensureCss;
  var apiFor = deps.apiFor;
  var useApi = deps.useApi;
  var useAddonStore = deps.useAddonStore;
  var currentLang = deps.currentLang;
  var getStoreVersion = deps.getStoreVersion;
  var inventorySnapshot = deps.inventorySnapshot;
  var SearchPanel = deps.SearchPanel;
  var CloudStatusPill = deps.CloudStatusPill;

  function WorkbenchPage(props) {
    var t = props.t;
    // 外壳订阅描述符：宿主页（首页、视图总览……）不经过视图出口，形态由这里的裁决结果决定，
    // 所以描述符必须在进入工作台时就拿到并一路传下去；窄档阶梯属性（data-wb-lt*）也靠它写。
    var display = displayFacts.useDisplay(hostBoxRef);
    // 键盘弹起只改 CSS 变量 --wb-kb：顶栏与底部操作条不动，只有主区与它里面的滚动槽变矮。
    keyboard.useKeyboardAvoidance();
    // 顶栏宽度：宽 < 520 时视图页签收进「⋯」（见 view-menu.cjs 的说明）。
    var shellWidth = shellBox.useShellWidth(shellBoxRef);
    var store = useAddonStore();
    var rs = react.useState("home"); var route = rs[0]; var setRoute = rs[1];
    var navigation = react.useState({}); var viewParams = navigation[0];
    // 宿主配置（界面/事件队列等偏好）以 wb.configGet 为唯一真相；卡片密度旧 localStorage 值只迁移一次。
    var hostConfigState = react.useState(null);
    var hostConfig = hostConfigState[0], setHostConfig = hostConfigState[1];
    var cardMode = HomeCards.normalizeMode(hostConfig && hostConfig.values && hostConfig.values["ui.homeCardMode"]);
    var lang = currentLang();
    var api = useApi();
    var hostValues = (hostConfig && hostConfig.values) || {};
    // 宿主内建页的呈现方式（配置项 ui.pageShell）：follow = 挂在 DSH 主内容槽里，随主区滚动（历史形态）；
    // fullscreen = 套既有的 .wb-immersive 外壳盖满窗口，与子插件视图点击后的观感一致。
    // 首页是「跟随首页」的参照物，两种档位下都不套壳；设置页里内嵌的那份工作台也不套
    // （它本身就在一个面板里，再盖满窗口会把宿主设置页整片挡住）。
    var hostFullscreen = hostValues["ui.pageShell"] === "fullscreen" && !props.inline;
    // 首页的置顶与顺序落宿主配置（ui.homeCardPins / ui.homeCardOrder），不放 localStorage：
    // 换设备、重装插件后布局应当还在，localStorage 做不到。
    var homePins = HomeLayout.parseIds(hostValues["ui.homeCardPins"]);
    var homeOrder = HomeLayout.parseIds(hostValues["ui.homeCardOrder"]);
    // 首页底色：默认透明（透出皮肤壁纸），关掉后与其它内置页一样用主题底色铺满。
    // 首帧还没读到回执时按默认值走，别让首页先闪一帧不透明。
    var homeTransparent = hostValues["ui.homeTransparent"] !== false;
    react.useEffect(function () { ensureCss(); }, []);

    /** wb.configGet / wb.configSet 的回执外壳（{ ok, result }）在这里统一拆开。 */
    function configBodyOf(reply) {
      var body = reply && reply.result !== undefined ? reply.result : reply;
      return { values: (body && body.values) || {}, overrides: (body && body.overrides) || {} };
    }

    /** 保存一项或多项宿主配置：先本地生效，再落库；失败时下一次读取会回滚显示。 */
    function applyHostValues(values) {
      if (!values) return;
      setHostConfig({ values: Object.assign({}, hostValues, values), overrides: Object.assign({}, (hostConfig && hostConfig.overrides) || {}, values) });
    }
    function saveHostConfig(values) {
      applyHostValues(values);
      api.post("/domains/wb-shell/actions/wb.configSet", { values: values }).catch(function () {});
    }

    react.useEffect(function () {
      var active = true;
      api.post("/domains/wb-shell/actions/wb.configGet", {}).then(function (reply) {
        var cfg = configBodyOf(reply);
        if (!active) return;
        // 一次性迁移：旧 localStorage 值只在配置没有覆盖项时写成覆盖项，迁完打标记，之后旧键不再生效。
        var legacy = HomeCards.readStoredMode();
        if (legacy && HomeCards.needsMigration() && cfg.overrides["ui.homeCardMode"] === undefined) {
          saveHostConfig({ "ui.homeCardMode": legacy });
          cfg = { values: Object.assign({}, cfg.values, { "ui.homeCardMode": legacy }), overrides: Object.assign({}, cfg.overrides, { "ui.homeCardMode": legacy }) };
        }
        if (HomeCards.needsMigration()) HomeCards.markMigrated();
        setHostConfig(cfg);
      }).catch(function () { if (active) setHostConfig({ values: {}, overrides: {} }); });
      return function () { active = false; };
    }, []);

    var addons = (store.addons || []).filter(function (a) { return a && a.enabled; });
    var currentAddon = null;
    if (route.indexOf("addon:") === 0) {
      var parts = route.split(":");
      var wanted = parts[1] || "";
      addons.forEach(function (a) { if (a.id === wanted) currentAddon = a; });
    }
    var mod = currentAddon ? registry.get(currentAddon.id) : null;
    var clientViews = mod && Array.isArray(mod.views) ? mod.views : [];
    var manifestViews = currentAddon && Array.isArray(currentAddon.views) ? currentAddon.views : [];
    var viewList = clientViews.length ? clientViews : manifestViews;
    // 宿主统一配置中心接管后，插件自带的「配置」视图不再出现（宿主配置页统一渲染）。
    if (currentAddon && currentAddon.hostConfig && currentAddon.hostConfig.declared) {
      viewList = viewList.filter(function (v) { return v && v.id !== "config"; });
    }
    var wantedView = route.indexOf("addon:") === 0 ? (route.split(":")[2] || "") : "";
    var activeView = null;
    viewList.forEach(function (v) { if (v.id === wantedView) activeView = v; });
    if (!activeView && viewList.length) activeView = viewList[0];
    // 视图 props 的身份只在「真的该重新取数」时变：换插件、换语言、换视图参数。
    // 尺寸/朝向/键盘变化不在依赖里——旋转与拖动窗口只换壳，不重挂数据层。
    var viewAddonId = currentAddon ? currentAddon.id : "";
    var stableViewProps = react.useMemo(function () {
      if (!viewAddonId) return null;
      return { api: apiFor(viewAddonId), lang: lang, addonId: viewAddonId, t: t, viewParams: viewParams, onNavigate: navigateView };
    }, [viewAddonId, lang, t, viewParams, navigateView]);

    // 导航句柄用 useCallback 固定引用：旋转屏幕、键盘弹起、窗口拖动时宿主会重渲染，
    // 视图 props 若每次都换新对象，插件里以 props 为依赖的取数 effect 就会重发请求。
    var go = react.useCallback(function (next, params) {
      navigation[1](params || {});
      setRoute(next);
    }, []);
    // 视图内跳转：闭包每次渲染重建，但经 ref 读当前插件与视图表，引用始终不变。
    var navRef = react.useRef({ addonId: "", views: [] });
    var navigateView = react.useCallback(function (viewId, params) {
      var current = navRef.current;
      if (current.addonId && current.views.some(function (v) { return v.id === viewId; })) {
        navigation[1](params || {});
        setRoute("addon:" + current.addonId + ":" + viewId);
      }
    }, []);
    // 把当前插件与视图表交给稳定的跳转句柄（闭包每次重建，引用不变）。
    navRef.current = { addonId: currentAddon ? currentAddon.id : "", views: viewList };
    /**
     * 插件页底色：只认属主自己声明的 `ui.pageTransparent`。
     *
     * 宿主在这里替插件页读一次本域配置快照（与配置页同一个 wb.configCenterGet），true 时
     * 打开共享属性、false/未声明时关闭；离开插件页（回到首页或换插件）立刻还原，避免影响到
     * 不透明的宿主页。宿主不提供全局开关，插件没声明这一项就永远是不透明。
     */
    // 注册表里的 addon id 可能已带域前缀（`wb-addon-mail`），也可能只写短名（`mail`）：
    // 统一去掉前缀后按域规范拼回，避免拼成 `wb-addon-wb-addon-mail` 被后端判未知域。
    var surfaceAddonId = currentAddon ? String(currentAddon.id || "").replace(/^wb-addon-/, "") : "";
    react.useEffect(function () {
      PageSurface.apply(false);
      if (!surfaceAddonId) return undefined;
      var alive = true;
      api.call("wb.configCenterGet", { domain: "wb-addon-" + surfaceAddonId }).then(function (reply) {
        var body = reply && reply.result !== undefined ? reply.result : reply;
        var values = body && body.values ? body.values : {};
        if (alive) PageSurface.apply(values["ui.pageTransparent"] === true);
      }).catch(function () {
        // 配置中心不可用（插件未声明配置）时保持不透明，不能因为一次读失败把底色改掉。
        if (alive) PageSurface.apply(false);
      });
      return function () { alive = false; PageSurface.apply(false); };
    }, [surfaceAddonId, api]);
    /** 图标兜底顺序：宿主内建表 → 插件注册表 → 标题首字符（最后一级只是防空白）。 */
    function cardIcon(id, title) {
      var HostIcon = HOST_ICONS.hostIcon(id);
      if (HostIcon) return h(HostIcon, { size: 18, strokeWidth: 1.9, "aria-hidden": "true" });
      var m = registry.get(id) || registry.get("wb-addon-" + id);
      if (m && m.icon) return h(m.icon, { size: 18, strokeWidth: 1.9, "aria-hidden": "true" });
      return String(title || "?").slice(0, 1);
    }
    function openAddon(a, viewId, params) {
      var m = registry.get(a.id);
      var list = (m && m.views) || (a.views) || [];
      if (a.hostConfig && a.hostConfig.declared) list = list.filter(function (v) { return v && v.id !== "config"; });
      var hit = viewId ? list.filter(function (v) { return v && v.id === viewId; })[0] : null;
      var v = hit || list[0] || null;
      go("addon:" + a.id + ":" + (v && v.id ? v.id : ""), params);
    }
    react.useEffect(function () { // 登记页面内跳转钩子，并消费「切面板前暂存的目标」直达插件视图
      var off = addonNav.setHook(function (addonId, viewId, params) {
        var t = addons.filter(function (a) { return a && a.id === addonId; })[0];
        if (t) openAddon(t, viewId, params); // 命中插件就跳它，交给它自己兜第一视图
        return !!t;
      });
      var want = addons.length ? addonNav.takePending() : null; // 列表没到前先别取，否则会丢待办
      var hit = want ? addons.filter(function (a) { return a && a.id === want.addonId; })[0] : null;
      if (hit) openAddon(hit, want.viewId, want.params);
      return off;
    }, [addons]);
    // 页头一行说完：返回按钮、页面图标、标题同处一个 flex 行，副标题宽屏放行尾、
    // 容器 <900 时只留给读屏（sr-only），不再为「只有一颗返回按钮」单独占一行。
    function pageHead(title, desc, iconKey) {
      return jsx.jsx("div", { className: "wb-page-head", children:
        jsx.jsxs("div", { className: "wb-page-title", children: [
          jsx.jsx("button", { className: "wb-back", type: "button", "aria-label": t("back_home"), title: t("back_home"), onClick: function () { go("home"); }, children: [jsx.jsx("span", { className: "wb-back-icon", "aria-hidden": "true", children: "←" }),jsx.jsx("span", { className: "wb-back-label", children: t("back_home") }),] }),
          jsx.jsx("span", { className: "wb-home-icon", children: cardIcon(iconKey || route, title) }),
          jsx.jsx("h2", { children: title }),
          desc ? jsx.jsx("span", { className: "wb-page-desc", children: desc }) : null,
        ] }),
      });
    }

    /**
     * 宿主内建页的外壳：跟随档原样返回页面；全屏档套一层子插件同款的 .wb-immersive。
     *
     * 为什么不另起一条 .wb-immersive-bar：宿主页的每一个变体壳（宽档的 .wb-page-head、
     * 窄档的 .wbh-top）自己就带「返回首页 + 标题 + 本页操作」，再叠一条顶栏必然出现
     * 两个返回按钮、两份标题。这里只补外层框架（盖满窗口、页面占满剩余高度），
     * 退出路径交给页面自己的顶栏；.wb-immersive-main 去掉内边距，内边距仍由页面根节点给，
     * 否则窄档会在窗口两侧多留一条底色带（UI 红线 2）。
     */
    function hostShell(node) {
      if (!hostFullscreen) return node;
      return jsx.jsx("div", { className: "wb-root wb-immersive wb-host-shell", children:
        jsx.jsx("div", { className: "wb-immersive-main wb-host-shell-main", children: node }) });
    }

    if (route === "roles") {
      // 角色管理也交给宿主变体裁决：宽档两栏、窄/紧凑档屏间栈，档位只由变体表算。
      return hostShell(h(HostVariants.PageHost, {
        h: h, pageId: "roles", display: display,
        props: {
          h: h, jsx: jsx, React: react, api: api, lang: lang, t: t, head: pageHead,
          onBack: function () { go("home"); },
        },
      }));
    }
    // Action 权限与审计日志已合并成同一个「Action」页的两个页签：route==="audit" 保留为
    // 兼容入口（route 标识为 audit 的进入路径），落到同一页并默认选中「审计」页签。
    // 必须按组件挂载（ActionPagesView）：合并页工厂内部有 useState，直接调用会把 hook
    // 挂到 WorkbenchPage 上，切路由时 hook 数量变化抛 React #310（整页白屏）。
    if (route === "actions" || route === "audit") {
      return hostShell(jsx.jsx(require("../action/action-page.cjs").ActionPagesView, {
        jsx: jsx, React: react, h: h, api: api, t: t, lang: lang,
        display: display, head: pageHead,
        initialTab: route === "audit" ? "audit" : "list",
        onBack: function () { go("home"); },
        key: "action:" + route,
      }));
    }
    // 「数据」与「数据备份」已合并为同一个入口的两个页签；route==="backup" 保留为兼容入口
    // （旧书签、插件页的「先备份」），落到同一页并默认选中备份页签。
    // 必须按组件挂载（DataPagesView）：合并页工厂内部有 useState，直接调用会把 hook
    // 挂到 WorkbenchPage 上，切路由时 hook 数量变化抛 React #310（整页白屏）。
    if (route === "data" || route === "backup") {
      return hostShell(jsx.jsx(DataPages.DataPagesView, {
        jsx: jsx, React: react, api: api, lang: lang, t: t, head: pageHead, addons: addons, display: display,
        initialTab: route === "backup" || (viewParams && viewParams.tab) === "backup" ? "backup" : "data",
        // 窄档顶栏的 leading 槽：宿主页只有「回首页」这一条退出路径。
        onBack: function () { go("home"); },
      }));
    }
    if (route === "queue") {
      return hostShell(jsx.jsx(require("../queue/queue-host.cjs").QueueHost, {
        jsx: jsx, React: react, h: react.createElement, api: api, lang: lang, t: t, head: pageHead, display: display,
        onBack: function () { go("home"); },
        defaults: {
          pageSize: hostValues["ui.queuePageSize"],
          autoRefresh: hostValues["ui.queueAutoRefresh"],
          refreshSeconds: hostValues["ui.queueRefreshSeconds"],
          retentionDays: hostValues["ui.queueRetentionDays"],
        },
      }));
    }
    if (route === "resources") {
      // 资源页交给宿主变体裁决：容器只持有当前页签，三档壳自己画顶栏与贴底条。
      return hostShell(jsx.jsx(require("../resources-host.cjs").ResourcesHost, {
        h: h, jsx: jsx, React: react, api: api, lang: lang, t: t, display: display, head: pageHead,
        onBack: function () { go("home"); },
      }));
    }
    if (route === "automation") {
      // 自动化也交给宿主变体裁决：容器只出状态，三档壳自己画顶栏与页头。
      return hostShell(jsx.jsx(AutomationPage, {
        h: h, jsx: jsx, React: react, api: api, lang: lang, t: t, head: pageHead,
        display: display,
        onBack: function () { go("home"); },
      }));
    }
    if (route === "views") {
      // 总览页只读，不经过 hostApi：它读的是宿主内存里的注册表快照，不是业务 action。
      // 页面自己按屏宽裁决到窄/紧凑/平板/宽四个壳，外壳不再套一层 wb-inner，避免两套留白叠加。
      var InventoryPage = require("../views/inventory-page.cjs");
      return hostShell(jsx.jsx(InventoryPage, {
        jsx: jsx, React: react, h: h, t: t, lang: lang, display: display,
        head: pageHead, go: go,
        snapshot: inventorySnapshot, storeVersion: getStoreVersion(),
      }));
    }
    if (route === "config") {
      // 设置页同样交给宿主变体裁决：宽档仍是既有双栏，窄档走「折叠目录 → 整屏子页」。
      return hostShell(h(HostVariants.PageHost, {
        h: h, pageId: "config", display: display,
        props: {
          addons: addons, jsx: jsx, React: react, h: h, api: api, lang: lang, t: t, head: pageHead,
          go: go, openAddon: openAddon,
          // 配置页保存成功后把新值回灌宿主页状态：刚切换的呈现方式当场生效，不用刷新。
          onHostValues: applyHostValues,
        },
      }));
    }
    if (route === "theme") {
      // 主题页只读 token（getComputedStyle），不写任何配置；窄档预览也不落 localStorage。
      return hostShell(h(HostVariants.PageHost, {
        h: h, pageId: "theme", display: display,
        props: { jsx: jsx, React: react, h: h, api: api, lang: lang, t: t, head: pageHead, go: go },
      }));
    }
    if (route === "account") {
      // 页面自己按屏宽裁决到窄/紧凑/宽三档壳；状态与取数在 account-page.cjs 的容器里，
      // 换壳（旋转、改窗口）不会清掉登录表单与抽屉栈。PreferenceView 只补一份配置值。
      return hostShell(jsx.jsx(HostPages.PreferenceView, {
        React: react,
        component: require("../account/account-page.cjs").HostAccountPage,
        jsx: jsx, h: h, api: api, t: t, lang: lang,
        display: display,
        head: pageHead,
        openConfig: function () { go("config"); },
        onBack: function () { go("home"); },
        key: "account",
      }));
    }
    if (currentAddon) {
      var canRender = activeView && typeof activeView.component === "function";
      var addonTitle = pickTitle(currentAddon.title, lang) || pickTitle(activeView && activeView.title, lang) || currentAddon.id;
      // 顶栏形态（由壳层宽度决定，不写进 @media）：
      //   < 520（61 号的 narrow 档）页签收进「⋯」，顶栏只剩 返回 / 标题 / 主操作 / 「⋯」；
      //   520–759 页签还放得下，标题退让；≥ 760 标题与页签同一行。
      var narrowBar = shellWidth > 0 && shellWidth < shellBox.NARROW_BAR;
      var titleShown = narrowBar || shellWidth === 0 || shellWidth >= 760;
      var barClass = "wb-immersive-bar" + (narrowBar ? " wb-bar-narrow" : "");
      return jsx.jsxs("div", { className: "wb-root wb-immersive", ref: function (node) { shellBoxRef.current = node; }, children: [
        jsx.jsxs("div", { className: barClass, children: [
          jsx.jsxs("div", { className: "wb-immersive-left", children: [
            narrowBar ? null : jsx.jsx("span", { className: "wb-immersive-icon", children: cardIcon(currentAddon.id, addonTitle) }),
            jsx.jsx("button", { className: "wb-back", type: "button", "aria-label": t("back_home"), title: t("back_home"), onClick: function () { go("home"); }, children: [jsx.jsx("span", { className: "wb-back-icon", "aria-hidden": "true", children: "←" }),jsx.jsx("span", { className: "wb-back-label", children: t("back_home") }),] }),
            narrowBar ? null : jsx.jsx(ViewTabs, { views: viewList, activeView: activeView, addonId: currentAddon.id, lang: lang, go: go }),
          ] }),
          titleShown ? jsx.jsxs("div", { className: "wb-immersive-title", children: [
            jsx.jsx("span", { children: addonTitle }),
            // 版本徽标在窄档让位：顶栏四项预算是硬约束，版本号不是操作。
            narrowBar ? null : jsx.jsx("span", { className: "wb-badge", children: "v" + (currentAddon.version || "?") }),
          ] }) : null,
          // 顶栏主操作位：插件向 view.toolbar 插槽贡献的按钮渲染在这里，宿主不内建业务动作；
          // 没有贡献者时渲染 null，容器宽度为 0，不占顶栏预算。
          jsx.jsx("div", { className: "wb-bar-actions", children: jsx.jsx(slotOutlet.Slot, { slot: "view.toolbar", view: { addonId: currentAddon.id, viewId: activeView ? activeView.id : "" }, lang: lang, t: t, ownerId: currentAddon.id }) }),
          narrowBar ? jsx.jsx(ViewMenu, { views: viewList, activeView: activeView, addonId: currentAddon.id, lang: lang, t: t, go: go }) : null,
        ] }),
        jsx.jsxs("div", { className: "wb-immersive-main", ref: function (node) { hostBoxRef.current = node; }, children: [
          jsx.jsxs("div", { className: "wb-inner wb-wide wb-view", children: [
            currentAddon.error
              ? jsx.jsx(AddonErrorPanel, { api: api, addon: currentAddon, t: t })
              : canRender
                ? jsx.jsx(ViewOutlet, { view: activeView, hostRef: hostBoxRef, viewProps: stableViewProps || { api: apiFor(currentAddon.id), lang: lang, addonId: currentAddon.id, t: t, viewParams: viewParams, onNavigate: navigateView } }, currentAddon.id)
                : !viewList.length
                  ? jsx.jsx("div", { className: "wb-card", children: jsx.jsx("div", { className: "wb-msg", children: t("no_views") }) })
                  : jsx.jsx("div", { className: "wb-card", children: jsx.jsx("div", { className: "wb-page-loading", children: jsx.jsx("div", { className: "wb-msg", style: { padding: "4px 0" }, children: getLastAddonError() ? t("addon_unavailable") + " · " + getLastAddonError() : t("addon_loading") }) }) }),
          ] }),
        ] }),
      ] });
    }

    // 首页：宽档仍是 home-cards.cjs 的三态卡片区，窄/紧凑档换成单列卡流或双列折叠；
    // 这里只准备上下文与布局状态，具体结构由 host-variants.cjs 裁决选壳。
    return h(HostVariants.PageHost, {
      h: h,
      pageId: "home",
      display: display,
      props: {
        jsx: jsx, React: react, api: api, t: t, lang: lang, addons: addons, categories: addonState.categories,
        go: go, openAddon: openAddon, cardIcon: cardIcon, pickTitle: pickTitle, registry: registry,
        Search: SearchPanel, CloudPill: CloudStatusPill, homeSection: homeCategory.homeSection,
        manageCards: SystemPages.manageCards,
        mode: cardMode,
        pins: homePins,
        order: homeOrder,
        transparent: homeTransparent,
        onLayoutChange: function (layout) {
          saveHostConfig({
            "ui.homeCardOrder": layout.order,
            "ui.homeCardPins": layout.pins,
          });
        },
        onPick: function (next) { saveHostConfig({ "ui.homeCardMode": HomeCards.normalizeMode(next) }); },
      },
    });
  }

  return WorkbenchPage;
};
