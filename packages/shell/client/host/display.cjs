// 设备能力描述符：宿主把「可用区域」量成一个事实对象，下发给视图与插件。
//
// 为什么量容器而不是视口：宿主可以把视图放进分屏、侧栏、iframe 预览里，屏幕宽度
// 早就不是视图实际能用的宽度。量容器盒、把结果写进 CSS 变量与 data 属性，插件与
// 共享件才有可靠的判定依据（见 docs/specs/61-多端布局与交互适配方案.md §5.1）。
//
// 这里只产事实，不做裁决：选哪个形态由 view-outlet 调 display-variants.resolveVariant，
// 规则写在插件自己的视图声明里。宿主不认识「手机」「平板」这类业务含义。
var React = require("react");
var variants = require("../../../addons/lib/display-variants.cjs");
var keyboard = require("./keyboard.cjs");

// 最近一次实测结果。__WB_HOST__.display() 与总览页的解析模拟器读它。
var latest = null;

// 媒体查询只建一次，句柄常驻；监听器按订阅者挂。
var QUERIES = null;
function queries() {
  if (QUERIES) return QUERIES;
  var create = function (text) {
    try {
      return typeof window.matchMedia === "function" ? window.matchMedia(text) : null;
    } catch (e) {
      return null; // 老环境不支持就当作不命中，不能让整页崩掉
    }
  };
  QUERIES = {
    coarse: create("(pointer: coarse)"),
    none: create("(pointer: none)"),
    hover: create("(hover: hover)"),
  };
  return QUERIES;
}

/** 平台标识取宿主已经写在 <html> 上的 data-platform，缺失时按 UA 粗判。 */
function platformOf() {
  try {
    var marked = document.documentElement && document.documentElement.dataset && document.documentElement.dataset.platform;
    if (marked) return marked;
  } catch (e) {
    /* 忽略：没有 document 时走下面的兜底 */
  }
  var ua = "";
  try {
    ua = String((navigator && navigator.userAgent) || "");
  } catch (e) {
    return "web";
  }
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua)) return "ios";
  if (/Macintosh/i.test(ua)) return "darwin";
  if (/Windows/i.test(ua)) return "win32";
  if (/Linux/i.test(ua)) return "linux";
  return "web";
}

var safeProbe = null;
/**
 * 安全区由浏览器通过 env() 给，只能用探针元素量出来。
 * 探针固定挂 body、不可见、不吃事件；量完常驻复用，避免每次重扫样式。
 */
function readSafeArea() {
  var zero = { top: 0, right: 0, bottom: 0, left: 0 };
  try {
    if (!safeProbe) {
      safeProbe = document.createElement("div");
      safeProbe.setAttribute("aria-hidden", "true");
      safeProbe.style.cssText =
        "position:fixed;top:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;" +
        "padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)";
      document.body.appendChild(safeProbe);
    }
    var style = window.getComputedStyle(safeProbe);
    var pick = function (name) { return Math.round(parseFloat(style[name]) || 0); };
    return { top: pick("paddingTop"), right: pick("paddingRight"), bottom: pick("paddingBottom"), left: pick("paddingLeft") };
  } catch (e) {
    return zero;
  }
}

/** 采集一遍环境事实（指针、悬停、平台、安全区）。 */
function envFacts() {
  var q = queries();
  var pointer = q.coarse && q.coarse.matches ? "coarse" : q.none && q.none.matches ? "none" : "fine";
  return {
    pointer: pointer,
    hover: Boolean(q.hover && q.hover.matches),
    platform: platformOf(),
    safe: readSafeArea(),
  };
}

/** 量一个元素的可用区域（内容盒），读不到时退化为 0。 */
function boxOf(element) {
  if (!element) {
    var doc = document.documentElement;
    return { width: doc ? doc.clientWidth : 0, height: doc ? doc.clientHeight : 0 };
  }
  if (typeof element.getBoundingClientRect === "function") {
    var rect = element.getBoundingClientRect();
    if (rect.width || rect.height) return { width: rect.width, height: rect.height };
  }
  return { width: element.clientWidth || 0, height: element.clientHeight || 0 };
}

/**
 * 把尺寸与安全区写成 CSS 变量。四边安全区都要下发：只写上下两边的旧实现让
 * 横屏刘海机（左右有缺口）拿不到 `--wb-safe-left/right`，插件的兜底值只能猜。
 * 没有安全区的设备由 readSafeArea 量成 0，这里写 0px，插件的 var(...,0px) 一致。
 */
function applyVars(node, display, inset) {
  if (!node || !node.style || typeof node.style.setProperty !== "function") return;
  var visible = Math.max(0, Math.round(display.height - (inset || 0)));
  node.style.setProperty("--wb-vw", display.width + "px");
  node.style.setProperty("--wb-vh", visible + "px");
  node.style.setProperty("--wb-ar", String(display.aspect));
  node.style.setProperty("--wb-safe-top", (display.safe.top || 0) + "px");
  node.style.setProperty("--wb-safe-right", (display.safe.right || 0) + "px");
  node.style.setProperty("--wb-safe-bottom", (display.safe.bottom || 0) + "px");
  node.style.setProperty("--wb-safe-left", (display.safe.left || 0) + "px");
}

/**
 * 把事实写进 CSS 上下文：变量给尺寸、data 属性给能力判定。
 * 只写自己前缀的属性，不碰主题 token，避免和 DSH 主题变量打架。
 *
 * viewport.keyboard 只是给单测注入键盘高度的口子；真实调用一律读 keyboard 模块。
 */
function paint(element, display, viewport) {
  if (!display) return;
  var density = densityOf(display);
  var inset = viewport && typeof viewport.keyboard === "number" ? viewport.keyboard : keyboard.current();
  try {
    // element 可能还没挂上（宿主自己的页面、web 内嵌里没有 .wb-immersive-main），
    // 这时仍然要把尺寸变量、阶梯与密度写到 <html>，否则这些页面一条窄档规则都取不到。
    if (element) {
      applyVars(element, display, inset);
      writeFacts(element, display, density);
    }
    // 同一组事实也写到 <html>：弹层经由 Portal 挂到 body，顶栏也在测量区域之外，
    // 它们只有从根节点读到 data-wb-* 与 --wb-*，触控底线、密度映射与安全区才能一致生效。
    if (typeof document !== "undefined" && document.documentElement && document.documentElement !== element) {
      applyVars(document.documentElement, display, inset);
      writeFacts(document.documentElement, display, density);
    }
  } catch (e) {
    /* 写失败不影响渲染，只是插件拿不到 CSS 上下文 */
  }
}

// 宽度阶梯：宿主编译期就固定，插件只能用这些档位表达「窄到什么程度」。
// 之所以给布尔属性而不是一个区间名，是因为 CSS 没有数值比较——写成
// data-wb-lt600="1" 之后，原来 @media(max-width:600px) 的规则可以一比一搬过来，
// 阈值只在宿主这里出现一次，插件不再自己写视口断点。
var LT_BREAKS = [420, 480, 600, 640, 720, 760, 860, 900, 1024, 1100, 1180, 1440];

/** 把事实写成一个节点的 data 属性；只写自己前缀的键，不碰主题 token。 */
function writeFacts(element, display, density) {
  var data = element.dataset || (element.dataset = {});
  data.wbPointer = display.pointer;
  data.wbHover = display.hover ? "hover" : "none";
  data.wbOrient = display.orientation === "landscape" ? "landscape" : display.orientation === "square" ? "square" : "portrait";
  data.wbW = String(display.width);
  data.wbDensity = density;
  // 阶梯写「存在即窄」而不是 "1"/"0"：属性选择器可以省掉引号，
  // 插件里的 CSS 片段才不会因为外层 JS 引号类型不同而断掉。
  if (variants.isCompact(display)) data.wbCompact = "";
  else delete data.wbCompact;
  for (var i = 0; i < LT_BREAKS.length; i++) {
    var br = LT_BREAKS[i];
    if (display.width < br) data["wbLt" + br] = "";
    else delete data["wbLt" + br];
  }
}

/**
 * 订阅元素尺寸与环境变化，返回描述符。首次渲染就有值（同步量一次），
 * 避免先给 null 再换壳导致视图闪一次。
 */
function useDisplay(elementRef, fallbackRef) {
  var initial = React.useState(function () {
    return variants.describeFromBox(
      boxOf(
        (elementRef && elementRef.current) ||
          (fallbackRef && fallbackRef.current) ||
          (typeof document !== "undefined" && document.querySelector ? document.querySelector(".wb-root") : null)
      ),
      envFacts()
    );
  });
  var display = initial[0], setDisplay = initial[1];
  React.useEffect(function () {
    // 元素在 effect 里现取，不在闭包里缓存：ref 有可能在挂载之后才被宿主填上
    // （StrictMode 的二次挂载、Suspense 恢复、父级条件渲染都会造成这种先后差），
    // 缓存住 null 就会一直按「整屏」在量，宿主下发的事实于是永远不变。
    var observed = null;
    var retry = null;
    var pending = null;
    var tries = 0;
    var MAX_TRIES = 120; // 约 2s；再拿不到就只按窗口量，不再空转
    // 依次退让：视图出口自己的盒子 → 宿主可用区域 → 视口。第一顺位永远是
    // 「这个视图真正拿到的宽度」，因为同一个宿主可以把视图放进分屏、侧栏或 web 内嵌面板。
    function current() {
      return (
        (elementRef && elementRef.current) ||
        (fallbackRef && fallbackRef.current) ||
        (typeof document !== "undefined" && document.querySelector ? document.querySelector(".wb-root") : null) ||
        null
      );
    }
    function remeasure() {
      var element = current();
      var box = boxOf(element);
      // 键盘把主区压矮时，把被压掉的高度加回来再裁决形态：否则输入法一弹起，
      // 宿主高度就变、cacheKey 就变、视图被判成矮窗变体重挂——正在填的表单会丢焦点。
      // 键盘高度只影响 CSS 变量（--wb-vh 与 --wb-kb），不影响换壳。
      box = padBox(box, keyboard.current());
      var next = variants.describeFromBox(box, envFacts());
      // 判定事实没变就只重绘 CSS 上下文（安全区、宽高微调都不该触发换壳）。
      var changed = !latest || variants.displayCacheKey(latest) !== variants.displayCacheKey(next);
      latest = next;
      paint(element, next);
      if (changed) setDisplay(next);
      if (element && element !== observed && observer) {
        observed = element;
        observer.observe(element);
      }
    }
    // 合并同一轮里的多次通知用 setTimeout，不用 requestAnimationFrame：
    // 页面进后台（document.hidden）时 rAF 会被冻结，`pending` 永远不复位，
    // 之后容器怎么变都不再重测——面板被切到后台再回来正是这种场景。
    function schedule() {
      if (pending !== null) return;
      pending = setTimeout(function () { pending = null; remeasure(); }, 16);
    }
    // 节点晚到：每帧重试一次，直到拿到节点或超时；拿到后由 ResizeObserver 接手。
    function retryUntilObserved() {
      if (observed || tries >= MAX_TRIES) { retry = null; return; }
      tries += 1;
      remeasure();
      retry = setTimeout(retryUntilObserved, 16);
    }
    remeasure();
    var observer = null;
    if (typeof ResizeObserver === "function") {
      observer = new ResizeObserver(schedule);
    }
    if (!observed) retry = setTimeout(retryUntilObserved, 16);
    var list = queries();
    var media = [list.coarse, list.none, list.hover].filter(Boolean);
    media.forEach(function (mq) {
      if (mq.addEventListener) mq.addEventListener("change", schedule);
      else if (mq.addListener) mq.addListener(schedule);
    });
    window.addEventListener("resize", schedule);
    window.addEventListener("orientationchange", schedule);
    return function () {
      if (observer) observer.disconnect();
      if (retry !== null) clearTimeout(retry);
      media.forEach(function (mq) {
        if (mq.removeEventListener) mq.removeEventListener("change", schedule);
        else if (mq.removeListener) mq.removeListener(schedule);
      });
      window.removeEventListener("resize", schedule);
      window.removeEventListener("orientationchange", schedule);
    };
  }, [elementRef]);
  return display;
}

/**
 * 把键盘压掉的高度加回测量盒：裁决用「没有键盘时的大小」。
 * 单独抽成纯函数，是为了让「键盘弹起不改描述符、不换壳」这件事能被单测直接钉住。
 */
function padBox(box, inset) {
  if (!box || !inset) return box;
  if (!box.height) return box;
  // 必须保留盒上其余判定字段：只换高度，描述符的其它部分一个字都不动。
  return Object.assign({}, box, { height: box.height + inset });
}

/** 最近一次实测的描述符；宿主桥 `display()` 与总览页的模拟器都读它。 */
function snapshot() {
  if (latest) return latest;
  return variants.describeFromBox(boxOf(null), envFacts());
}

/** 密度：只影响控件尺寸，不改结构。插件显式声明优先于这里的推导。 */
function densityOf(display) {
  var d = display || {};
  // 触控端一律 comfortable：手指需要更大的点按目标（§5.3），「窄」不等于「该变小」。
  if (d.pointer === "coarse") return "comfortable";
  // 桌面大窗口才收紧：既够宽也够高，减少滚动与视觉噪音。
  if (typeof d.width === "number" && d.width >= 1024 && typeof d.height === "number" && d.height >= 700) return "compact";
  return "comfortable";
}

module.exports = {
  LT_BREAKS: LT_BREAKS, useDisplay: useDisplay, snapshot: snapshot, densityOf: densityOf, envFacts: envFacts, boxOf: boxOf, padBox: padBox, paint: paint };
