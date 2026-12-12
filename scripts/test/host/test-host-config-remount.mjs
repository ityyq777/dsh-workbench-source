/**
 * 宿主配置页「打字几秒后整块重挂载」的回归测试（不启动 DSH）。
 *
 * 事故：`hostConfigPane` 在渲染函数里调 `createDisclosure(...)`，每帧产出一个新的
 * ��件类型。React 认不出是同一个组件，就把整块 `<details>` 连同里面的行、输入框一起
 * 卸载重建。手机上表现为「打字几秒后页面像刷新、软键盘收起、刚打的字没了」——
 * 焦点和本地草稿都挂在被销毁的 DOM 上。同类写法还有数据页的备份页签与 Action 权限页。
 *
 * 这里不比对源码字串，而是真跑渲染：同一个 React 实例下把页面渲染两次（第二次数值、
 * busy 都变，模拟保存回包后的重渲染），逐个节点收集组件类型，断言两次**同一位置**的
 * 组件类型是同一个函数对象。类型身份一致，React 才会复用 DOM 而不是重挂载。
 */
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const HostPages = require("../../../packages/shell/client/host/host-pages.cjs");
const DataPages = require("../../../packages/shell/client/pages/data/data-pages.cjs");
const SystemPages = require("../../../packages/shell/client/chrome/system-pages.cjs");

// 共享控件渲染时会往 document.head 挂样式，Node 里给个最小实现。
globalThis.document = globalThis.document || {
  getElementById: () => null,
  querySelector: () => null,
  createElement: () => ({ setAttribute() {}, appendChild() {}, textContent: "", style: {} }),
  head: { appendChild() {} },
  body: { appendChild() {} },
};

const fakeJsx = {
  jsx: (type, props, key) => ({ type, props: props || {}, key }),
  jsxs: (type, props, key) => ({ type, props: props || {}, key }),
  Fragment: "Fragment",
};

// 一个 React 垫片实例：真实场景里 deps 每帧新建，React 实例始终是同一个。
function reactStub() {
  return {
    createElement: (type, props, ...children) => ({ type, props: props || {}, children }),
    useState: (initial) => [typeof initial === "function" ? initial() : initial, () => {}],
    useEffect: () => {},
    useLayoutEffect: () => {},
    useMemo: (fn) => fn(),
    useCallback: (fn) => fn,
    useRef: (v) => ({ current: v }),
    Fragment: "Fragment",
    Children: { toArray: (x) => (Array.isArray(x) ? x : x == null ? [] : [x]) },
  };
}

function walk(node, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    for (const item of node) walk(item, visit);
    return;
  }
  visit(node);
  const props = node.props;
  if (props && props.children !== undefined) walk(props.children, visit);
  if (node.children !== undefined) walk(node.children, visit);
}

/** 按文档顺序收集元素类型里的组件（函数）身份，用来判断会不会重挂载。 */
function componentTypes(tree) {
  const out = [];
  walk(tree, (node) => {
    if (typeof node.type === "function") out.push(node.type);
  });
  return out;
}

function makeDeps(React, values) {
  const deps = {
    jsx: fakeJsx,
    React,
    lang: "zh",
    t: (key) => key,
    api: { post: async () => ({ ok: true, result: {} }) },
    addons: [],
    head: (title) => fakeJsx.jsx("div", { className: "wb-page-head" }, title),
  };
  return { deps, values };
}

function makeConfigView(values, extra) {
  const state = {
    ready: true,
    error: null,
    items: [
      { key: "host.url", uiType: "input", name: "Server URL", group: "宿主" },
      { key: "host.port", uiType: "number", name: "端口", group: "宿主", min: 1, max: 65535 },
      { key: "host.on", uiType: "switch", name: "开关", group: "宿主" },
      { key: "host.cloud", uiType: "input", name: "云端地址", group: "云端" },
    ],
    values: Object.assign({ "host.url": "", "host.port": 65263, "host.on": true, "host.cloud": "" }, values || {}),
    overrides: {},
    schemes: [],
    scheme: null,
    actionOptions: [],
  };
  return Object.assign({
    state,
    busy: false,
    toast: "",
    onSave: () => {},
    onReset: () => {},
    onScheme: () => {},
  }, extra || {});
}

/* ---------- 1. 宿主配置面板：保存后的重渲染不能换组件类型 ---------- */
const React = reactStub();
const first = makeDeps(React, null);
const paneA = HostPages.hostConfigPane(first.deps, makeConfigView({ "host.url": "DSH WebZZZ" }));
const typesA = componentTypes(paneA);
// 面板本体已换成层级导航组件（内部自己渲染树与内容区），这里守的是「类型在两次渲染间不变」。
assert.ok(typesA.length >= 1, "配置面板应渲染出元素树，实际 " + typesA.length + " 个");

// 第二个 deps 对象、数值变化、busy 变化：等价于一次「保存成功回包后」的重渲染。
const second = makeDeps(React, null);
const paneB = HostPages.hostConfigPane(
  second.deps,
  makeConfigView({ "host.url": "DSH WebZZZ!", "host.port": 65264 }, { busy: true }),
);
const typesB = componentTypes(paneB);

assert.equal(typesB.length, typesA.length, "两次渲染的组件数量应一致，否则树形结构发生了变化");
for (let i = 0; i < typesA.length; i += 1) {
  assert.equal(
    typesB[i],
    typesA[i],
    "第 " + (i + 1) + " 个组件在两次渲染间换了身份（" +
      (typesA[i].name || "匿名组件") + "），React 会整块重挂载，手机端输入框随之丢焦点",
  );
}

/* ---------- 2. 数据页的备份页签：切页签/重渲染不能重建组件类型 ---------- */
const dataDepsA = makeDeps(React, null).deps;
const dataTypesA = componentTypes(DataPages.dataPages(dataDepsA));
const dataDepsB = makeDeps(React, null).deps;
const dataTypesB = componentTypes(DataPages.dataPages(dataDepsB));
assert.ok(dataTypesA.length > 0, "数据页应渲染出组件");
assert.equal(dataTypesB.length, dataTypesA.length, "数据页两次渲染的组件数量应一致");
for (let i = 0; i < dataTypesA.length; i += 1) {
  assert.equal(dataTypesB[i], dataTypesA[i], "数据页第 " + (i + 1) + " 个组件在两次渲染间换了身份");
}

/* ---------- 3. Action 权限页：同上 ---------- */
const sysTypesA = componentTypes(SystemPages.actionsPage(makeDeps(React, null).deps));
const sysTypesB = componentTypes(SystemPages.actionsPage(makeDeps(React, null).deps));
assert.ok(sysTypesA.length > 0, "Action 权限页应渲染出组件");
assert.equal(sysTypesB.length, sysTypesA.length, "Action 权限页两次渲染的组件数量应一致");
for (let i = 0; i < sysTypesA.length; i += 1) {
  assert.equal(sysTypesB[i], sysTypesA[i], "Action 权限页第 " + (i + 1) + " 个组件在两次渲染间换了身份");
}

console.log("test-host-config-remount: ok");
