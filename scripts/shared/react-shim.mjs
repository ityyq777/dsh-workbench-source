/** 迷你 React 垫片：所有渲染型测试与预览脚本共用这一份。
 *
 * 只实现视图真正用到的能力（createElement / hooks / Component / 一次性展开式渲染），
 * 不追求与真实 React 完全一致——断言关心的是渲染出的结构，不是调度细节。
 * 改这里要跑 `pnpm test`，渲染型用例（tasks/sites/tags/vault/mail 等）都会跟着变。
 */

// Deterministic element renderer with hook/effect cleanup and explicit event handlers.
export function createReact() {
  const rt = {
    hooks: [],
    idx: 0,
    dirty: false,
    effects: [],
    pending: [],
    Component: null,
    props: null,
    tree: null,
  };

  function slot(init) {
    const i = rt.idx++;
    if (!(i in rt.hooks)) rt.hooks[i] = init;
    return i;
  }

  function schedule() {
    rt.dirty = true;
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
      const i = slot({ v: typeof initial === "function" ? initial() : initial });
      const set = (next) => {
        const cur = rt.hooks[i].v;
        const val = typeof next === "function" ? next(cur) : next;
        if (val === cur) return;
        rt.hooks[i].v = val;
        schedule();
      };
      return [rt.hooks[i].v, set];
    },
    useRef(initial) {
      const i = slot({ v: { current: initial } });
      return rt.hooks[i].v;
    },
    useMemo(fn) {
      const i = slot({ v: fn() });
      return rt.hooks[i].v;
    },
    useCallback(fn) {
      const i = slot({ v: fn });
      return rt.hooks[i].v;
    },
    // store 订阅改走 useSyncExternalStore：桩里直接取快照，订阅本身不驱动重渲染。
    useSyncExternalStore(_sub, get) {
      return get();
    },
    useEffect(fn, deps) {
      const i = rt.idx++;
      const prev = rt.hooks[i];
      const changed =
        !prev ||
        !deps ||
        !prev.deps ||
        deps.length !== prev.deps.length ||
        deps.some((d, k) => d !== prev.deps[k]);
      rt.effects.push({ i, fn, deps: deps || null, run: changed });
    },
  };

  // 布局副作用与普通副作用在桩里等价：视图出口要用它恢复滚动位置、写 CSS 上下文。
  React.useLayoutEffect = React.useEffect;

  // 错误边界（packages/shell/client/slot-outlet.cjs）用 react.Component 派生子类，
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

  // 迷你 React 只渲染一棵元素树；视图现在包了一层 useConfig 外壳，
  // 这里把函数组件就地展开（hook 槽位按调用顺序稳定即可）。
  function expand(node) {
    if (Array.isArray(node)) return node.map(expand);
    if (node === null || node === undefined || typeof node !== "object") return node;
    if (typeof node.type === "function") {
      return expand(node.type(Object.assign({}, node.props)));
    }
    const children = (node.children || []).map(expand);
    if (children.length === (node.children || []).length && children.every((c, i) => c === node.children[i])) return node;
    return Object.assign({}, node, { children });
  }

  rt.mount = (Component, props) => {
    rt.Component = Component;
    rt.props = props;
    let guard = 0;
    do {
      rt.dirty = false;
      rt.idx = 0;
      rt.effects = [];
      rt.tree = expand(Component(props));
      // 先把 effect 挂起来，再统一执行变更过的
      const runNow = rt.effects.filter((e) => e.run);
      for (const e of runNow) {
        const prev = rt.hooks[e.i];
        if (prev && typeof prev.cleanup === "function") prev.cleanup();
        rt.hooks[e.i] = { deps: e.deps, cleanup: e.fn() };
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
