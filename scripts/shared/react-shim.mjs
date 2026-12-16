/** 迷你 React 垫片：所有渲染型测试与预览脚本共用这一份。
 *
 * 只实现视图真正用到的能力（createElement / hooks / Component / 一次性展开式渲染），
 * 不追求与真实 React 完全一致——断言关心的是渲染出的结构，不是调度细节。
 * 改这里要跑 `pnpm test`，渲染型用例（tasks/sites/tags/vault/mail 等）都会跟着变。
 */

// Deterministic element renderer with hook/effect cleanup and explicit event handlers.
export function createReact() {
  const rt = {
    frames: [],
    frameIdx: 0,
    cur: null,
    dirty: false,
    effects: [],

    pending: [],
    Component: null,
    props: null,
    tree: null,
  };

  // 旧测试脚本（test-data-ui 等）按 rt.hooks 逐个跑 cleanup；新垫片把 effect 记录
  // 存在各帧的 fx 里，这里拍平兼容，读作「当前所有 effect 记录」。
  Object.defineProperty(rt, "hooks", {
    get() {
      const out = [];
      for (const f of rt.frames) {
        if (!f || !f.fx) continue;
        for (const k of Object.keys(f.fx)) out.push(f.fx[k]);
      }
      return out;
    },
  });

  // 每个函数组件实例一份 hook 槽：槽位按「组件调用顺序」定帧，兄弟组件之间不会互相覆盖。
  // 之前所有组件共用一个槽数组，devtools 工具单元里的 useCallback 会读到别的组件的 useState 值。
  function frameAt(n) {
    if (!rt.frames[n]) rt.frames[n] = { hooks: [], idx: 0 };
    return rt.frames[n];
  }
  // 测试里偶尔会在 mount 之外直接展开函数组件（如 sticky-bar.test 的 flat），
  // 此时没有当前帧，兜底用 0 号帧，避免读 null 抛错；mount 路径不受影响。
  function curFrame() {
    return rt.cur || frameAt(0);
  }
  function slot(init) {
    const f = curFrame();
    const i = f.idx++;
    if (!(i in f.hooks)) f.hooks[i] = init;
    return i;
  }

  function schedule() {
    rt.dirty = true;
  }

  function hookSet(f, i) {
    return (next) => {
      const cur = f.hooks[i].v;
      const val = typeof next === "function" ? next(cur) : next;
      if (val === cur) return;
      f.hooks[i].v = val;
      schedule();
    };
  }

  const React = {
    // 与 react 一致：没有位置参数时沿用 props.children。共享按钮这类组件只把子节点放
    // 在 props 里，若这里硬写成 []，测试里就只剩空壳按钮（文字和事件都在 children 里）。
    createElement: (type, props, ...children) => {
      const kids = children.length
        ? children
        : props && props.children !== undefined
          ? Array.isArray(props.children) ? props.children : [props.children]
          : [];
      return { type, props: { ...props, children: kids }, children: kids };
    },
    cloneElement: (node, props, ...children) => {
      const merged = { ...node.props, ...props };
      const kids = children.length
        ? children
        : merged.children !== undefined
          ? Array.isArray(merged.children) ? merged.children : [merged.children]
          : [];
      return { type: node.type, props: { ...merged, children: kids }, children: kids };
    },
    Fragment: "Fragment",
    forwardRef: (fn) => fn,
    createContext: (v) => ({ Provider: (p) => p, Consumer: () => null, _currentValue: v }),
    useContext: () => ({}),
    useId: () => "id",
    useState(initial) {
      const f = curFrame();
      const i = slot({ v: typeof initial === "function" ? initial() : initial });
      return [f.hooks[i].v, hookSet(f, i)];
    },
    useRef(initial) {
      // 条件分支改变组件调用序时帧号会平移，槽位可能被前一次渲染的 useState 占过
      // （存的是裸值而非 {current} 对象）；此时重新初始化，避免拿到别人的值当 ref。
      const f = curFrame();
      const i = f.idx++;
      const cur = f.hooks[i];
      if (!cur || typeof cur.v !== "object" || cur.v === null || !("current" in cur.v)) {
        f.hooks[i] = { v: { current: initial } };
      }
      return f.hooks[i].v;
    },
    useMemo(fn) {
      const i = slot({ v: fn() });
      return curFrame().hooks[i].v;
    },
    useCallback(fn) {
      const i = slot({ v: fn });
      return curFrame().hooks[i].v;
    },
    // store 订阅改走 useSyncExternalStore：桩里直接取快照，订阅本身不驱动重渲染。
    useSyncExternalStore(_sub, get) {
      return get();
    },
    useEffect(fn, deps) {
      const f = curFrame();
      const i = f.idx++;
      const prev = f.fx && f.fx[i];
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, k) => d !== prev.deps[k]);
      rt.effects.push({ frame: f, i, fn, deps: deps || null, run: changed });
    },
  };

  // 布局副作用与普通副作用在桩里等价：视图出口要用它恢复滚动位置、写 CSS 上下文。
  React.useLayoutEffect = React.useEffect;

  // 错误边界（packages/shell/client/chrome/slot-outlet.cjs）用 react.Component 派生子类，
  // 迷你 React 必须提供最小实现，否则插槽落点在测试里直接抛 TypeError。
  React.Component = class Component {
    constructor(props) {
      this.props = props || {};
      this.state = {};
      this.setState = (next) => {
        const patch = typeof next === "function" ? next(this.state) : next;
        this.state = Object.assign({}, this.state, patch);
      };
    }
  };

  // 帧按「组件在树里的位置」认领，不按展开序号认领。
  // 按序号会踩同一个坑：面板体这种「后来才挂上、位置又靠前」的组件会顶掉后面组件的帧号，
  // 于是读到别人留下的 hook 槽（弹窗里的 useState 拿到轻提示组件的初值，确认态怎么点都不出现）。
  const frameKeys = new Map();
  function frameFor(key) {
    let n = frameKeys.get(key);
    // 用例会直接清空 rt.frames 当「清 hook 表」用，此时旧索引失效，重新分配。
    if (n === undefined || !rt.frames[n]) {
      n = rt.frames.length;
      frameAt(n);
      frameKeys.set(key, n);
    }
    return frameAt(n);
  }
  function nameOf(type) {
    return String((type && (type.displayName || type.name)) || "anon");
  }

  // 迷你 React 只渲染一棵元素树；视图现在包了一层 useConfig 外壳，
  // 这里把函数组件就地展开。
  function expand(node, at) {
    const path = at || "root";
    if (Array.isArray(node)) return node.map((child, i) => expand(child, path + "/" + i));
    if (node === null || node === undefined || typeof node !== "object") return node;
    if (typeof node.type === "function") {
      const key = path + "<" + nameOf(node.type) + ">";
      const prev = rt.cur;
      rt.cur = frameFor(key);
      rt.cur.idx = 0;
      let out;
      try {
        out = node.type(Object.assign({}, node.props));
      } finally {
        rt.cur = prev;
      }
      return expand(out, key);
    }
    const children = (node.children || []).map((child, i) => expand(child, path + "/" + i));
    if (children.length === (node.children || []).length && children.every((c, i) => c === node.children[i])) return node;
    return Object.assign({}, node, { children });
  }

  rt.mount = (Component, props) => {
    rt.Component = Component;
    rt.props = props;
    let guard = 0;
    do {
      rt.dirty = false;
      rt.frameIdx = 0;
      rt.effects = [];
      const rootFrame = frameFor("root<" + nameOf(Component) + ">");
      rootFrame.idx = 0;
      rt.cur = rootFrame;
      let rootTree = null;
      try {
        rootTree = Component(props);
      } finally {
        rt.cur = null;
      }
      rt.tree = expand(rootTree);
      // 先把 effect 挂起来，再统一执行变更过的
      const runNow = rt.effects.filter((e) => e.run);
      for (const e of runNow) {
        e.frame.fx = e.frame.fx || {};
        const prev = e.frame.fx[e.i];
        if (prev && typeof prev.cleanup === "function") prev.cleanup();
        e.frame.fx[e.i] = { deps: e.deps, cleanup: e.fn() };
      }
      // effect 里常见的 setState 已经通过 schedule 置 dirty
    } while (rt.dirty && ++guard < 60);
    if (guard >= 60) throw new Error("render loop did not settle");
    return rt.tree;
  };
  rt.rerender = () => rt.mount(rt.Component, rt.props);
  rt.React = React;
  return rt;
}
