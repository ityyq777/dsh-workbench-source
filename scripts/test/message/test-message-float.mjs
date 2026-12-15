/**
 * 全局消息悬浮入口回归测试（不启动 DSH）：
 * 角标计数（初始拉取、created 去重 +1、read 覆写）、弹跳合并、配置开关与换边、
 * 点击跳转与旧宿主降级、样式契约（层级/主题 token/reduced-motion/窄屏）、
 * 自由拖拽与归一化坐标持久化、边缘空闲半隐藏、收起态来消息临时展开、
 * 恢复默认位置、半隐藏态单击只展开不跳转。
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { createReact } from "../../shared/react-shim.mjs";

const require = createRequire(import.meta.url);

/** 极简 DOM：够浮层用（createElement / 属性 / 子节点 / 查询）。 */
function createDom() {
  const nodes = [];
  function el(tag) {
    const node = {
      tagName: tag,
      children: [],
      attrs: {},
      style: {
        setProperty(name, value) {
          this[name] = value;
        },
        removeProperty(name) {
          delete this[name];
        },
      },
      textContent: "",
      parentNode: null,
      listeners: {},
      appendChild(child) {
        child.parentNode = node;
        node.children.push(child);
        return child;
      },
      removeChild(child) {
        const i = node.children.indexOf(child);
        if (i >= 0) node.children.splice(i, 1);
        child.parentNode = null;
      },
      setAttribute(name, value) {
        node.attrs[name] = String(value);
      },
      getAttribute(name) {
        return name in node.attrs ? node.attrs[name] : null;
      },
      removeAttribute(name) {
        delete node.attrs[name];
      },
      addEventListener(type, fn) {
        (node.listeners[type] = node.listeners[type] || []).push(fn);
      },
      dispatch(type, event) {
        (node.listeners[type] || []).forEach((fn) => fn(event || {}));
      },
    };
    nodes.push(node);
    return node;
  }
  const head = el("head");
  const body = el("body");
  const byId = new Map();
  const doc = {
    head,
    body,
    documentElement: { getAttribute: () => "zh-CN" },
    visibilityState: "visible",
    createElement: el,
    createElementNS: (_ns, tag) => el(tag),
    getElementById: (id) => byId.get(id) || null,
    querySelector: () => null,
    appendChild(child) {
      body.appendChild(child);
      return child;
    },
  };
  doc.head.appendChild = function (child) {
    if (child.id) byId.set(child.id, child);
    child.parentNode = doc.head;
    doc.head.children.push(child);
    return child;
  };
  return { doc, body, head, all: nodes };
}

const style = require("../../../packages/addons/message/client/float/style.cjs");
const buttons = require("../../../packages/addons/message/client/float/button.cjs");
const mountModule = require("../../../packages/addons/message/client/float/mount.cjs");
const configClient = require("../../../packages/addons/lib/config-client.cjs");
// 共享配置模块按域做了进程内 TTL 缓存；每个用例换了 fetch 替身，先作废缓存再挂载。
const createMount = (options) => { configClient.invalidateConfig("wb-addon-message"); return mountModule.createMount(options); };
const geo = require("../../../packages/addons/message/client/float/geometry.cjs");

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 1. 样式契约：层级夹在弹幕与弹窗之间、只用 token、窄屏与 reduced-motion 有兜底。
{
  const css = style().join("");
  assert.ok(css.includes("z-index:860"), "浮层层级应为 860（高于弹幕 780、低于弹窗 900）");
  assert.ok(css.includes("pointer-events:none"), "容器不能挡住页面点击");
  assert.ok(css.includes("pointer-events:auto"), "按钮自身要可点");
  // 宿主浮层容器对直接子元素有 `.overlayLayer>*{pointer-events:auto}`，与容器规则同权重；
  // 容器一旦铺满全屏（inset:0）就可能在注入顺序变化时接管整页点击，只剩按钮可点。
  assert.ok(
    !/\.wbm-float-root\{[^}]*inset:0/.test(css),
    "浮层容器不能铺满全屏，否则会吞掉页面其它位置的点击",
  );
  assert.ok(/\.wbm-float-root\{[^}]*height:0/.test(css), "浮层容器应缩成零高度定位带");
  assert.ok(css.includes("-webkit-app-region:no-drag"), "桌面端不能声明可拖拽区域");
  assert.ok(css.includes("var(--dsw-alias-button-floating-fill"), "底色优先取应用外壳的浮层 token");
  assert.ok(css.includes("var(--dsw-alias-label-primary"), "图标颜色必须取文字 token，不能继承任意主题色");
  assert.ok(css.includes("var(--dsw-alias-border-l2"), "描边取外壳边框 token");
  assert.ok(css.includes("var(--dsw-alias-state-error-primary"), "角标取外壳错误色 token");
  assert.ok(css.includes("var(--wb-card") && css.includes("var(--wb-border"), "--wb-* 只作为拿不到外壳 token 时的兜底");
  // 颜色只允许出现在 var(--token, 兜底) 的兜底位置，不允许裸写色值。
  const bare = css.replace(/var\([^)]*\)/g, "VAR");
  const hex = (bare.match(/#[0-9a-f]{3,8}\b/gi) || []).map((x) => x.toLowerCase());
  assert.deepEqual(hex, [], "除 var() 兜底外不允许写死颜色，实际：" + hex.join(" "));
  assert.ok(css.includes("border-radius:50%"), "按钮是圆形，不能退化成圆角方块");
  assert.ok(css.includes(":where([data-wb-lt640])"), "窄屏要缩尺寸（走宿主阶梯属性，不写视口断点）");
  assert.ok(/prefers-reduced-motion: reduce[\s\S]*animation:none/.test(css), "reduced-motion 下不做位移");
}

// 2. 按钮：角标文本、99+ 封顶、可访问名、弹跳合并。
{
  const { doc } = createDom();
  let activated = 0;
  const btn = buttons.createButton({ doc, lang: "zh", onActivate: () => activated++ });
  assert.equal(btn.el.getAttribute("aria-label"), "消息，无未读");
  btn.setCount(3);
  assert.equal(btn.el.getAttribute("data-unread"), "1");
  assert.equal(btn.el.children[1].textContent, "3", "角标应显示未读数");
  assert.equal(btn.el.getAttribute("aria-label"), "消息，3 条未读");
  btn.setCount(130);
  assert.equal(btn.el.children[1].textContent, "99+", "超过 99 显示 99+");
  btn.setCount(0);
  assert.equal(btn.el.getAttribute("data-unread"), null, "清零后不带未读标记");
  assert.equal(btn.el.children[1].textContent, "0");

  btn.pulse();
  assert.equal(btn.el.getAttribute("data-pulse"), "1", "新消息应触发一次弹跳");
  btn.el.removeAttribute("data-pulse");
  btn.setPosition("bottom-left");
  assert.equal(btn.el.getAttribute("data-pos"), "bottom-left", "支持镜像到左下角");
  btn.el.dispatch("click", { preventDefault() {} });
  assert.equal(activated, 1, "点击应触发回调");
}

// 3. 弹跳合并：600ms 内连来三条只播一次动画。
{
  const { doc } = createDom();
  const btn = buttons.createButton({ doc, lang: "zh" });
  let writes = 0;
  const raw = btn.el.setAttribute.bind(btn.el);
  btn.el.setAttribute = (name, value) => {
    if (name === "data-pulse") writes++;
    raw(name, value);
  };
  btn.pulse();
  btn.pulse();
  btn.pulse();
  assert.equal(writes, 1, "动画进行中的消息不应重启动画");
  assert.equal(buttons.PULSE_MS, 600);
}

// 4. 挂载与数据流：初始拉取、created 去重 +1、read 覆写、点击直达收件箱。
async function main() {
  const { doc, body, head } = createDom();
  const calls = [];
  const created = [];
  const fakeFetch = (url, init) => {
    const action = url.split("/actions/")[1];
    calls.push({ action, body: JSON.parse(init.body) });
    const table = {
      "wb.configCenterGet": { values: { "float.enabled": true, "float.position": "bottom-right" } },
      "message.unreadCount": { unread: 2 },
    };
    return Promise.resolve({ json: () => Promise.resolve({ ok: true, result: table[action] || {} }) });
  };
  const host = {
    navigateAddon: (id, view) => {
      created.push([id, view]);
      return true;
    },
  };
  const notifier = {
    subscribe: (fn) => {
      notifier.handler = fn;
      return () => {
        notifier.handler = null;
      };
    },
  };
  const mount = createMount({ doc, win: { addEventListener: () => {}, removeEventListener: () => {} }, fetchImpl: fakeFetch, host, notifier });
  mount.mount();
  // 挂载链是「配置 → 计数 → 渲染」三段微任务，等够 tick 才算落地。
  const flush = async () => {
    for (let i = 0; i < 40; i++) await Promise.resolve();
    await new Promise((resolve) => setImmediate(resolve));
  };
  await flush();

  assert.ok(doc.getElementById("wb-message-float-style"), "样式应注入一次");
  // 内联兜底：宿主浮层规则可能把直接子元素改成 pointer-events:auto。
  assert.equal(body.children[0].style.pointerEvents, "none", "浮层容器内联不吃页面点击");
  assert.equal(body.children[0].children[0].style.pointerEvents, "auto", "按钮内联收点击");
  assert.equal(calls[0].action, "wb.configCenterGet");
  assert.equal(calls[1].action, "message.unreadCount");
  assert.equal(mount.readState().count, 2, "初始未读数来自 message.unreadCount");
  assert.equal(body.children.length, 1, "无宿主浮层容器时挂到 body");

  // created：按 id 去重 +1
  notifier.handler("message.created", { message: { id: "m1" } });
  assert.equal(mount.readState().count, 3);
  notifier.handler("message.created", { message: { id: "m1" } });
  assert.equal(mount.readState().count, 3, "同一 id 重复推送不再加");
  notifier.handler("message.created", { message: { id: "m2" } });
  assert.equal(mount.readState().count, 4);

  // read：以服务端 unread 覆写
  notifier.handler("message.read", { unread: 0, updated: 4 });
  assert.equal(mount.readState().count, 0, "标记已读后角标清零");

  // 点击直达收件箱
  body.children[0].children[0].dispatch("click", { preventDefault() {} });
  assert.deepEqual(created, [["wb-addon-message", "inbox"]], "点击应直达消息收件箱");

  // 配置：关闭立即隐藏、换边立即生效
  notifier.handler("config", { values: { "float.enabled": false, "float.position": "bottom-left" } });
  const btnEl = body.children[0].children[0];
  assert.equal(btnEl.style.display, "none", "关闭配置后按钮立即隐藏");
  assert.equal(btnEl.getAttribute("data-pos"), "bottom-left", "位置配置立即生效");
  notifier.handler("config", { values: { "float.enabled": true } });
  assert.equal(btnEl.style.display, "", "重新开启后按钮恢复显示");

  // 5. 旧宿主降级：没有 navigateAddon 时给可读提示，不抛错
  const { doc: doc2, body: body2 } = createDom();
  const infos = [];
  const originalInfo = console.info;
  console.info = (msg) => infos.push(String(msg));
  try {
    const legacy = createMount({
      doc: doc2,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: () => Promise.resolve({ json: () => Promise.resolve({ ok: true, result: {} }) }),
      host: {},
      notifier: { subscribe: () => () => {} },
    });
    legacy.mount();
    await flush();
    body2.children[0].children[0].dispatch("click", { preventDefault() {} });
  } finally {
    console.info = originalInfo;
  }
  assert.equal(infos.length, 1, "旧宿主点击时给一条提示");
  assert.ok(infos[0].includes("消息"), "提示应指向消息入口");

  // 6. 未读数拉取失败：不显示角标（未知不等于 0），按钮仍可用
  const { doc: doc3, body: body3 } = createDom();
  const failing = createMount({
    doc: doc3,
    win: { addEventListener: () => {}, removeEventListener: () => {} },
    fetchImpl: () => Promise.reject(new Error("offline")),
    host: {},
    notifier: { subscribe: () => () => {} },
  });
  failing.mount();
  await flush();
  assert.equal(failing.readState().count, 0);
  assert.equal(body3.children[0].children[0].getAttribute("data-unread"), null, "拉取失败不应伪造未读");

  // 7. 底部输入区避让：找到输入框就把按钮抬到它上方，高度夹在 48–140px
  {
    const { doc: doc4, body: body4 } = createDom();
    const composer = doc4.createElement("div");
    composer.getBoundingClientRect = () => ({ height: 96, top: 600, bottom: 696 });
    doc4.querySelector = (sel) => (String(sel).indexOf("composer") >= 0 || String(sel).indexOf("contenteditable") >= 0 ? composer : null);
    const lifted = createMount({
      doc: doc4,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: () => Promise.resolve({ json: () => Promise.resolve({ ok: true, result: { values: {}, unread: 0 } }) }),
      host: {},
      notifier: { subscribe: () => () => {} },
    });
    lifted.mount();
    await flush();
    const el = body4.children[0].children[0];
    assert.equal(el.getAttribute("data-lift"), "1", "有输入框时应抬起按钮");
    assert.equal(el.style["--wbm-float-lift"], "108px", "抬起高度 = 输入框高度 + 12");

    // 找不到输入框时不抬（贴右下角）
    const { doc: doc5, body: body5 } = createDom();
    const plain = createMount({
      doc: doc5,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: () => Promise.resolve({ json: () => Promise.resolve({ ok: true, result: { values: {}, unread: 0 } }) }),
      host: {},
      notifier: { subscribe: () => () => {} },
    });
    plain.mount();
    await flush();
    assert.equal(body5.children[0].children[0].getAttribute("data-lift"), null, "没有输入框时保持贴底");
  }

  // 8. 客户端入口接线：真跑一遍入口模块，按启动顺序记录调用，并验证浮层失败可降级。
  {
    const entry = new URL("../../../packages/addons/message/client/client.src.cjs", import.meta.url);
    const source = readFileSync(entry, "utf8");
    const React = createReact().React;

    function bootClient(options) {
      const events = [];
      const warnings = [];
      const host = {
        addons: [],
        registerAddon: () => {},
        Slot: () => null,
        on: () => () => {},
        emit: () => {},
      };
      const sandbox = {
        window: { __WB_HOST__: host },
        document: {},
        console: {
          error: () => {},
          warn: (...args) => warnings.push(args.join(" ")),
          log: () => {},
        },
        __ADDON_VERSION__: "0.0.0-test",
        __events: events,
        __options: options || {},
      };
      const loader = (() => {
        const names = ["./notify/notifier.cjs", "./float/mount.cjs", "./ui/icons.cjs", "./ui/copy.cjs", "./ui/styles.cjs", "./views/inbox.cjs", "./views/stats.cjs"];
        const cache = new Map();
        return function load(name) {
          if (cache.has(name)) return cache.get(name);
          let mod;
          if (name === "react") mod = React;
          else if (name === "./notify/notifier.cjs") {
            mod = { start: () => sandbox.__events.push("notifier") };
          } else if (name === "./float/mount.cjs") {
            mod = {
              createMount: () => {
                if (sandbox.__options.floatThrows) throw new Error("浮层挂了");
                sandbox.__events.push("mount");
                return { mount: () => {} };
              },
            };
          } else if (name === "./views/inbox.cjs" || name === "./views/stats.cjs") {
            mod = () => () => null;
          } else if (name === "./ui/styles.cjs") mod = "";
          else if (name === "../../lib/inject-styles.cjs") mod = () => {};
          // 密度断点来自共享阶梯模块（断点数字只写这一份），入口 require 它，测试里直接给真实模块。
          else if (name === "../../lib/density-layout.cjs") mod = require("../../../packages/addons/lib/density-layout.cjs");
          else if (name === "./ui/copy.cjs") mod = { t: (k) => k };
          // 文案取值桩：withCopy 只用到字典，本用例关心的是浮层启动顺序。
          else if (name === "./ui/copy-pick.cjs") mod = { pick: () => ({ unreadCount: "{n}", total: "{n}", pageInfo: "{page}" }) };
          else if (name === "./ui/icons.cjs") {
            mod = { ICONS: { "message-square": () => null }, Icon: () => null, tabIcon: () => () => null };
          } else if (name.startsWith("./views/")) mod = () => () => null; // 窄屏 v2 后视图拆成多档壳，入口只 require 组件，测试里统一打桩
          else throw new Error("未预期的模块：" + name);
          cache.set(name, mod);
          return mod;
        };
      })();

      sandbox.require = loader;
      sandbox.module = { exports: {} };
      const fn = new Function("window", "document", "console", "__ADDON_VERSION__", "require", "module", source);
      fn(sandbox.window, sandbox.document, sandbox.console, sandbox.__ADDON_VERSION__, loader, sandbox.module);
      return { events, warnings };
    }

    const okRun = bootClient();
    assert.deepEqual(okRun.events, ["notifier", "mount"], "浮层必须在提示音监听启动之后挂载");
    const badRun = bootClient({ floatThrows: true });
    assert.deepEqual(badRun.events, ["notifier"], "浮层抛错时提示音仍要启动");
    assert.ok(badRun.warnings.some((line) => line.includes("悬浮入口启动失败")), "浮层启动失败只告警，不能拖垮注册");
  }

  // 9. 几何：归一化坐标解析、边缘判定、半隐点位
  {
    assert.equal(geo.parsePos("0.25,0.75").rx, 0.25, "解析 rx");
    assert.equal(geo.parsePos(" 0.5 , 0 ").ry, 0, "允许空格与端点 0");
    assert.equal(geo.parsePos(""), null, "空串回退默认角");
    assert.equal(geo.parsePos("0.5"), null, "缺逗号视为非法");
    assert.equal(geo.parsePos("1.2,0.5"), null, "越界视为非法");
    assert.equal(geo.parsePos("a,b"), null, "非数字视为非法");
    assert.equal(geo.formatPos(0.12345, 0.98765), "0.1235,0.9877", "位置保留 4 位小数");
    assert.equal(geo.nearEdge(10, 46, 1280), true, "左侧 10px 算边缘");
    assert.equal(geo.nearEdge(600, 46, 1280), false, "中间不算边缘");
    assert.equal(geo.nearEdge(1240, 46, 1280), true, "右侧 6px 算边缘");
    assert.equal(geo.sideOf(10, 46, 1280), "left");
    assert.equal(geo.sideOf(1240, 46, 1280), "right");
    assert.deepEqual(geo.collapsedPoint("left", 46, 1280, 300), { x: -23, y: 300 });
    assert.deepEqual(geo.collapsedPoint("right", 46, 1280, 300), { x: 1257, y: 300 });
    assert.deepEqual(geo.clampPoint(-40, 900, 46, 1280, 800), { x: 0, y: 754 });
  }

  // 10. 自定义位置与拖拽：读配置落点、松手写回 float.customPos
  {
    const { doc, body } = createDom();
    const sets = [];
    const values = {
      "float.enabled": true,
      "float.position": "bottom-right",
      "float.customPos": "0.25,0.75",
      "float.idleSeconds": 0,
      "float.edgeSnap": true,
    };
    const mountCustom = createMount({
      doc,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: (url, init) => {
        const action = url.split("/actions/")[1];
        if (action === "wb.configCenterSet") sets.push(JSON.parse(init.body).values);
        const table = {
          "wb.configCenterGet": { values },
          "message.unreadCount": { unread: 0 },
          "wb.configCenterSet": { changed: ["float.customPos"], values },
        };
        return Promise.resolve({ json: () => Promise.resolve({ ok: true, result: table[action] || {} }) });
      },
      host: {},
      notifier: { subscribe: () => () => {} },
    });
    mountCustom.mount();
    await flush();
    const el = body.children[0].children[0];
    assert.equal(el.style.left, "297px", "0.25 的中心落在 297px");
    assert.equal(el.style.top, "577px", "0.75 的中心落在 577px");
    assert.equal(mountCustom.readState().custom, true, "自定义位置生效");

    // 位移小于 5px 仍算点击：不写配置、照常跳转
    const created = [];
    const clickMount = createMount({
      doc,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: (url, init) => {
        const action = url.split("/actions/")[1];
        if (action === "wb.configCenterSet") sets.push(JSON.parse(init.body).values);
        return Promise.resolve({
          json: () => Promise.resolve({ ok: true, result: action === "wb.configCenterGet" ? { values } : { unread: 0 } }),
        });
      },
      host: { navigateAddon: (id, view) => { created.push(view); return true; } },
      notifier: { subscribe: () => () => {} },
    });
    clickMount.mount();
    await flush();
    const el2 = body.children[body.children.length - 1].children[0];
    const before = sets.length;
    el2.dispatch("pointerdown", { clientX: 320, clientY: 600, pointerId: 1 });
    el2.dispatch("pointermove", { clientX: 323, clientY: 602, pointerId: 1 });
    el2.dispatch("pointerup", { clientX: 323, clientY: 602, pointerId: 1 });
    el2.dispatch("click", { preventDefault() {} });
    assert.equal(sets.length, before, "小于 5px 的位移不写位置配置");
    assert.deepEqual(created, ["inbox"], "小于 5px 仍视为点击并跳转");
    clickMount.destroy();

    // 真拖拽：松手写归一化中心，且点击被吃掉
    const created2 = [];
    const dragMount = createMount({
      doc,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: (url, init) => {
        const action = url.split("/actions/")[1];
        if (action === "wb.configCenterSet") sets.push(JSON.parse(init.body).values);
        return Promise.resolve({
          json: () => Promise.resolve({ ok: true, result: action === "wb.configCenterGet" ? { values } : { unread: 0 } }),
        });
      },
      host: { navigateAddon: () => { created2.push(1); return true; } },
      notifier: { subscribe: () => () => {} },
    });
    dragMount.mount();
    await flush();
    const el3 = body.children[body.children.length - 1].children[0];
    const beforeDrag = sets.length;
    el3.dispatch("pointerdown", { clientX: 320, clientY: 600, pointerId: 2 });
    el3.dispatch("pointermove", { clientX: 500, clientY: 400, pointerId: 2 });
    assert.equal(el3.getAttribute("data-dragging"), "1", "超过阈值进入拖拽态");
    el3.dispatch("pointerup", { clientX: 500, clientY: 400, pointerId: 2 });
    assert.equal(el3.getAttribute("data-dragging"), null, "松手退出拖拽态");
    assert.equal(sets.length, beforeDrag + 1, "松手只写一次位置配置");
    assert.deepEqual(sets[sets.length - 1], { "float.customPos": "0.3906,0.5000" }, "写入归一化中心");
    el3.dispatch("click", { preventDefault() {} });
    assert.deepEqual(created2, [], "拖拽后的 click 不应跳转");
    dragMount.destroy();
    mountCustom.destroy();
  }

  // 11. 边缘空闲半隐藏 + 收起态来消息临时展开 + 恢复默认位置
  {
    const { doc, body } = createDom();
    const values = {
      "float.enabled": true,
      "float.position": "bottom-right",
      "float.customPos": "0.02,0.5",
      "float.idleSeconds": 1,
      "float.edgeSnap": true,
    };
    let handler = null;
    const idleMount = createMount({
      doc,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: () => Promise.resolve({ json: () => Promise.resolve({ ok: true, result: { values, unread: 0 } }) }),
      host: {},
      notifier: { subscribe: (fn) => { handler = fn; return () => { handler = null; }; } },
    });
    idleMount.mount();
    await flush();
    const el = body.children[0].children[0];
    assert.equal(el.getAttribute("data-collapsed"), null, "刚挂载时完整显示");
    assert.equal(el.style.left, "3px", "0.02 的中心贴近左边缘");

    await sleep(1100);
    assert.equal(el.getAttribute("data-collapsed"), "1", "空闲 1s 后贴边半隐藏");
    assert.equal(el.style.left, "-23px", "半隐藏只留半个圆");
    assert.equal(idleMount.readState().side, "left", "就近贴左边缘");

    handler("message.created", { message: { id: "n1" } });
    assert.equal(el.getAttribute("data-collapsed"), null, "收起态来消息立即展开");
    assert.equal(el.style.left, "3px", "展开后回到自定义位置");

    // 连续消息只顺延：不重复展开、位置不变
    handler("message.created", { message: { id: "n2" } });
    assert.equal(el.getAttribute("data-collapsed"), null, "连续消息仍保持展开");
    assert.equal(el.style.left, "3px");

    handler("config", { values: { "float.customPos": "" } });
    assert.equal(idleMount.readState().custom, false, "恢复默认位置后不再用自定义坐标");
    assert.equal(el.style.left, "1214px", "回到右下角默认位置");
    idleMount.destroy();
  }

  // 12. 半隐藏态单击只展开、不跳转；展开后再点才进收件箱
  {
    const { doc, body } = createDom();
    const created = [];
    const values = {
      "float.enabled": true,
      "float.position": "bottom-right",
      "float.customPos": "0.99,0.5",
      "float.idleSeconds": 1,
      "float.edgeSnap": true,
    };
    const edgeMount = createMount({
      doc,
      win: { addEventListener: () => {}, removeEventListener: () => {} },
      fetchImpl: () => Promise.resolve({ json: () => Promise.resolve({ ok: true, result: { values, unread: 0 } }) }),
      host: { navigateAddon: () => { created.push(1); return true; } },
      notifier: { subscribe: () => () => {} },
    });
    edgeMount.mount();
    await flush();
    const el = body.children[0].children[0];
    await sleep(1100);
    assert.equal(el.getAttribute("data-collapsed"), "1", "右侧同样会半隐藏");
    el.dispatch("pointerdown", { clientX: 1260, clientY: 400, pointerId: 3 });
    el.dispatch("pointerup", { clientX: 1260, clientY: 400, pointerId: 3 });
    el.dispatch("click", { preventDefault() {} });
    assert.deepEqual(created, [], "半隐藏态第一次点击只展开");
    el.dispatch("click", { preventDefault() {} });
    assert.deepEqual(created, [1], "展开后再次点击才进收件箱");
    edgeMount.destroy();
  }

  console.log("MESSAGE FLOAT TEST PASS", JSON.stringify({ count: mount.readState().count, position: mount.readState().position, head: head.children.length }));
}

await main();
