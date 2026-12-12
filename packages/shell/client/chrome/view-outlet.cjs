// 视图出口：按设备能力描述符挑一个形态壳渲染，并让 opt-in 的视图在页签切换后保留
// 局部状态与滚动祖先位置。
//
// 形态裁决只发生在这里：插件声明 `views[].display` 变体集合，宿主在这里调
// resolveVariant 选壳并卸载/挂载；插件不监听尺寸、不写布局断点（见
// docs/specs/63-多端适配概念手册.md 的「解析器」与「屏/面板栈」卡片）。
// 数据层要放在壳之上，否则跨阈值换壳会重发请求——这是 tasks 拆 state 的原因。
var React = require("react"), h = React.createElement;
var variants = require("../../../addons/lib/display-variants.cjs");
var displayFacts = require("../host/display.cjs");

function Slot(props) {
  var root = React.useRef(null), scroll = React.useRef([]);
  // 换壳键：形态变体（default / wide / narrow / short…）一变就说明壳换了。
  // 旋转屏幕、拖动窗口跨过阈值都会换壳，但同一个视图不该因此回到顶部，
  // 所以换壳时也要把祖先链的滚动位置还原一次（节点还在，只是里面的组件换了）。
  var reshell = (props.resolved && props.resolved.id) || "default";
  React.useLayoutEffect(function () {
    if (!props.active) return;
    var positions = scroll.current.slice();
    function restore() { positions.forEach(function (p) { p.node.scrollTop = p.top; p.node.scrollLeft = p.left; }); }
    restore();
    var frame = typeof requestAnimationFrame === "function" ? requestAnimationFrame(restore) : null;
    function remember() {
      var positions = [], node = root.current;
      while (node) { positions.push({ node: node, top: node.scrollTop, left: node.scrollLeft }); node = node.parentElement; }
      scroll.current = positions;
    }
    document.addEventListener("scroll", remember, true);
    return function () { if (frame !== null) cancelAnimationFrame(frame); document.removeEventListener("scroll", remember, true); };
  }, [props.active, reshell]);
  var resolved = props.resolved || { id: "default", component: props.view.component };
  var component = typeof resolved.component === "function" ? resolved.component : props.view.component;
  // 密度：插件显式声明优先，否则由宿主按描述符推导；只影响控件尺寸，不改结构。
  var density = props.view.density || displayFacts.densityOf(props.display);
  var payload = Object.assign({}, props.viewProps, {
    active: props.active,
    display: props.display,
    density: density,
    variant: resolved.id,
  });
  return h("div", {
    ref: root,
    hidden: !props.active,
    // wb-view-host：只做「填满剩余高度、不滚动」的测量与定位层，
    // 滚动交给视图内部的叶子槽位（见 docs/specs/61 的 §5.1 页面范围链）。
    className: "wb-view-host",
    "data-view-id": props.view.id,
    // 总览页的验收断言读这个属性：模拟器算出的结果必须与它一致。
    "data-wb-variant": props.view.id + "." + resolved.id,
    "data-wb-density": density,
  }, h(component, payload));
}

module.exports = function ViewOutlet(props) {
  // 先量事实：优先量「视图出口自己的盒子」，拿不到才退到宿主可用区域，最后才是视口。
  // 只认宿主类名会让 web 内嵌（没有 .wb-immersive-main）退化成按窗口宽度判定。
  var boxRef = React.useRef(null);
  var display = displayFacts.useDisplay(boxRef, props.hostRef);
  var kept = React.useRef({});
  if (props.view.keepAlive) kept.current[props.view.id] = props;
  var entries = Object.keys(kept.current).map(function (id) { return kept.current[id]; });
  if (!props.view.keepAlive) entries.push(props);
  return h("div", { ref: boxRef, className: "wb-view-outlet" }, entries.map(function (entry) {
    var resolved = variants.resolveVariant(entry.view, display);
    return h(Slot, {
      key: entry.view.id,
      view: entry.view,
      viewProps: entry.viewProps,
      active: entry.view.id === props.view.id,
      resolved: resolved,
      display: display,
    });
  }));
};
