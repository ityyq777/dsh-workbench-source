// Same-origin preference shared across independently bundled addons; no tasks dependency.
var KEY = 'wb.bodyMode', EVENT = 'wb-body-mode';
// 用户在本源内显式切换过的记号：有它就不再被插件配置（宿主配置中心的 ui.bodyMode）
// 覆盖，没它才允许配置播种初始模式。
var CHOSEN = KEY + '.chosen';
function normalize(value) { return value === 'text' ? 'text' : 'markdown'; }
function get() { try { return normalize(window.localStorage.getItem(KEY)); } catch (_) { return 'markdown'; } }
function set(value) {
  value = normalize(value);
  if (typeof window !== 'undefined') {
    try { window.localStorage.setItem(KEY, value); window.localStorage.setItem(CHOSEN, '1'); } catch (_) {}
    window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
  }
  return value;
}
/** 插件配置播种：本地从未显式选择过时才写默认值；返回是否真的播种。 */
function seedIfUnset(value) {
  if (typeof window === 'undefined') return false;
  try {
    if (window.localStorage.getItem(CHOSEN)) return false;
    window.localStorage.setItem(KEY, normalize(value));
    return true;
  } catch (_) { return false; }
}
function useMode(React) {
  var state = React.useState(get());
  React.useEffect(function () {
    if (typeof window === 'undefined') return;
    function changed(e) { state[1](e.type === EVENT ? normalize(e.detail) : get()); }
    window.addEventListener(EVENT, changed); window.addEventListener('storage', changed);
    state[1](get());
    return function () { window.removeEventListener(EVENT, changed); window.removeEventListener('storage', changed); };
  }, []);
  return state[0];
}
module.exports = { get: get, set: set, seedIfUnset: seedIfUnset, useMode: useMode };
