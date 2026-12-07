// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-storage",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// wb-shared:description
var require_description = __commonJS({
  "wb-shared:description"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Adescription \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "description")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 description\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["description"];
  }
});

// wb-shared:visual-tokens
var require_visual_tokens = __commonJS({
  "wb-shared:visual-tokens"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Avisual-tokens \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "visual-tokens")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 visual-tokens\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["visual-tokens"];
  }
});

// wb-shared:stepper
var require_stepper = __commonJS({
  "wb-shared:stepper"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Astepper \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "stepper")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 stepper\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["stepper"];
  }
});

// wb-shared:staged-dialog
var require_staged_dialog = __commonJS({
  "wb-shared:staged-dialog"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Astaged-dialog \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "staged-dialog")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 staged-dialog\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["staged-dialog"];
  }
});

// wb-shared:filter-checklist-styles
var require_filter_checklist_styles = __commonJS({
  "wb-shared:filter-checklist-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Afilter-checklist-styles \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "filter-checklist-styles")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 filter-checklist-styles\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["filter-checklist-styles"];
  }
});

// packages/addons/storage/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/storage/client/ui/styles.cjs"(exports2, module2) {
    module2.exports = require_description().css + require_visual_tokens() + `
.wbi-root{--wbi-hit-bg:color-mix(in oklab,var(--wb-hit-bg-base,var(--dsw-alias-brand-primary)) 18%,transparent);--wbi-hit-fg:inherit;--line:var(--wb-line,var(--dsw-alias-border-l2));--surface:var(--wb-surface,var(--dsw-alias-bg-layer-1));--muted:var(--dsw-alias-label-secondary);--accent:var(--dsw-alias-brand-primary);font-size:13px;color:inherit;min-width:0;flex:1;min-height:0;overflow:auto;container-type:inline-size;container-name:storage}
.wbi-root *{box-sizing:border-box}.wbi-root h2{font-size:18px;margin:0}.wbi-root h3{font-size:15px;margin:0}.wbi-row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}.wbi-grow{flex:1;min-width:0}.wbi-muted{color:var(--muted);font-size:12px}mark.wbi-hit{background:var(--wbi-hit-bg);color:var(--wbi-hit-fg);border-radius:3px;padding:0 2px;box-decoration-break:clone;-webkit-box-decoration-break:clone}.wbi-root input,.wbi-root textarea,.wbi-root select{background:var(--surface);color:inherit;border:1px solid var(--line);border-radius:8px;padding:8px 10px;font:inherit;max-width:100%}.wbi-root textarea{resize:vertical;min-height:80px}.wbi-root :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wbi-btn,.wbi-image,.wbi-root .wb-desc-toggle{border:none;background:var(--wb-btn-bg);color:inherit;min-height:var(--wb-btn-size-sm);min-width:var(--wb-btn-size-sm);border-radius:8px;padding:7px 12px;cursor:pointer;font:inherit}
.wbi-btn:enabled:hover,.wbi-image:enabled:hover,.wbi-root .wb-desc-toggle:enabled:hover{background:var(--wb-btn-hover-bg)}
.wbi-btn:enabled:active,.wbi-image:enabled:active,.wbi-root .wb-desc-toggle:enabled:active{background:var(--wb-btn-active-bg)}
.wbi-btn:disabled{opacity:.45;cursor:default}
.wbi-btn.wbi-primary{background:var(--wb-btn-primary-bg);color:var(--dsw-alias-label-primary-inverted)}
.wbi-btn.wbi-primary:enabled:hover{background:color-mix(in oklab,var(--wb-btn-primary-bg) 92%,black)}
.wbi-btn.wbi-primary:enabled:active{background:color-mix(in oklab,var(--wb-btn-primary-bg) 84%,black)}
.wbi-btn.wbi-danger:enabled:hover{color:var(--wb-btn-danger-fg)}
.wbi-btn:focus-visible,.wbi-image:focus-visible,.wbi-root .wb-desc-toggle:focus-visible{outline:var(--wb-btn-focus);outline-offset:var(--wb-btn-focus-offset)}
.wbi-toolbar{margin:18px 0;display:flex;gap:10px;align-items:center;flex-wrap:wrap}.wbi-toolbar input[type=search]{min-width:220px;flex:1}.wbi-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(260px,100%),1fr));gap:14px}.wbi-card{padding:14px;border:1px solid var(--line);border-radius:10px;background:var(--surface);min-width:0;height:100%;display:flex;flex-direction:column;gap:8px;transition:transform .14s ease,border-color .14s ease}.wbi-card h3{font-size:14px;font-weight:650;line-height:1.4;overflow-wrap:anywhere;min-width:0;flex:1}.wbi-stock{display:inline-flex;align-items:center;gap:5px;font-size:18px;font-weight:650;overflow-wrap:anywhere;max-width:100%;font-variant-numeric:tabular-nums}.wbi-card p{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}.wbi-tags{display:flex;gap:6px;flex-wrap:wrap}.wbi-chip{display:inline-flex;align-items:center;gap:5px;padding:4px 8px;border-radius:20px;font-size:12px}.wbi-images{display:flex;gap:8px;flex-wrap:wrap;align-items:center;min-width:0}.wbi-image{border-radius:8px;overflow:hidden;padding:0;background:transparent;flex-shrink:0;cursor:pointer}.wbi-image img{display:block;width:80px;aspect-ratio:4/3;height:auto;object-fit:cover}.wbi-empty{padding:50px 20px;text-align:center;color:var(--muted);border:1px dashed var(--line);border-radius:12px}.wbi-error{padding:12px;margin:10px 0;border:1px solid #ef4444;border-radius:8px;color:var(--dsw-alias-state-error-primary)}.wbi-pager{margin:20px 0;display:flex;gap:10px;align-items:center;justify-content:flex-end;flex-wrap:wrap}
.wbi-mask{position:fixed;inset:0;background:rgba(0,0,0,.47);z-index:10000;display:flex;align-items:center;justify-content:center;padding:20px}.wbi-modal{background:var(--surface);color:inherit;border-radius:14px;padding:22px;width:640px;max-width:100%;max-height:90vh;overflow:auto;box-shadow:0 20px 70px rgba(0,0,0,.27)}.wbi-form{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:20px}.wbi-field{display:flex;flex-direction:column;gap:6px;min-width:0}.wbi-wide{grid-column:1/-1}.wbi-formfoot{display:flex;justify-content:flex-end;gap:8px;margin-top:20px}.wbi-tagoptions{display:flex;gap:8px;flex-wrap:wrap;max-height:160px;overflow:auto;margin-top:8px}.wbi-tagoptions label{display:flex;gap:5px;align-items:center}.wbi-preview{display:block;max-width:100%;max-height:65vh;margin:16px auto;object-fit:contain}.wbi-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:14px;margin:18px 0}.wbi-kpis strong{display:block;font-size:28px;margin-top:8px}.wbi-bar{height:7px;border-radius:4px;background:var(--accent);margin:8px 0 12px}.wbi-notice{padding:10px 0;color:var(--muted)}
:where([data-wb-lt600]) .wbi-form{grid-template-columns:1fr}:where([data-wb-lt600]) .wbi-wide{grid-column:auto}:where([data-wb-lt600]) .wbi-mask{padding:8px}:where([data-wb-lt600]) .wbi-modal{padding:16px}:where([data-wb-lt600]) .wbi-toolbar input[type=search]{min-width:0;width:100%}

.wbi-cardhead{display:flex;align-items:baseline;gap:8px;min-width:0;flex-wrap:wrap}.wbi-metazone{display:flex;flex-direction:column;gap:3px;min-width:0;overflow-wrap:anywhere}.wbi-meta{display:flex;gap:2px 10px;flex-wrap:wrap;font-size:11.5px;color:var(--muted);font-variant-numeric:tabular-nums}
.wbi-actions{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:4px;margin-top:auto;padding-top:6px;min-width:0}.wbi-btn-sm{padding:3px 9px;font-size:12px;min-height:var(--wb-btn-size-sm);min-width:var(--wb-btn-size-sm)}.wbi-chip{min-height:32px;max-width:100%;overflow-wrap:anywhere;text-align:left}.wbi-stock small{font-weight:400}.wbi-more{font-variant-numeric:tabular-nums}
.wbi-card:hover,.wbi-card:focus-within{border-color:color-mix(in oklab,var(--accent) 40%,var(--line))}.wbi-card:hover{transform:translateY(-2px)}.wbi-card:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.wbi-selectable{cursor:pointer;position:relative;padding-top:42px}.wbi-root input.wbi-check{position:absolute;left:14px;top:14px;margin:0;padding:0;accent-color:var(--accent)}.wbi-card.wbi-selected{border-color:var(--accent);background:color-mix(in srgb,var(--accent) 9%,var(--surface))}.wbi-selbar{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:900;display:flex;gap:8px;align-items:center;background:var(--surface);border:1px solid var(--line);box-shadow:0 10px 34px rgba(0,0,0,.27);border-radius:12px;padding:8px 11px;max-width:94vw;flex-wrap:wrap}.wbi-bulk-actions{display:flex;gap:8px}.wbi-root:has(.wbi-selbar){padding-bottom:84px}
@container storage (min-width:1280px){.wbi-grid{grid-template-columns:repeat(5,minmax(0,1fr))}}
@media(prefers-reduced-motion:reduce){.wbi-card{transition:none}.wbi-card:hover{transform:none}}
.wbi-root{--line:var(--wb-border)}.wbi-svg{display:inline-block;vertical-align:middle;flex:none}.wbi-root h2,.wbi-root h3,.wbi-inline{display:inline-flex;align-items:center;gap:var(--wb-space-sm)}.wbi-metazone .wbi-inline{margin-right:10px}
.wbi-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border-radius:var(--wb-radius-sm);transition:background var(--wb-motion),color var(--wb-motion)}.wbi-card{border-radius:var(--wb-radius-card);padding:var(--wb-space-md);gap:var(--wb-space-sm)}.wbi-grid{gap:var(--wb-space-md)}.wbi-icon-only{width:32px;height:32px;min-width:32px;padding:0}.wbi-btn.wbi-icon-text .wbi-btn-label{display:none}.wbi-btn.wbi-icon-text{padding-left:8px;padding-right:8px}.wbi-empty .wbi-svg{display:block;margin:0 auto 14px}.wbi-image{position:relative;min-width:80px;min-height:60px}.wbi-image>.wbi-svg{position:absolute;inset:0;margin:auto}.wbi-image img{position:relative}
.wbi-sr{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0}.wbi-skeleton{margin:18px 0}.wbi-sk{height:16px;border-radius:var(--wb-radius-sm);background:color-mix(in oklab,currentColor 9%,transparent);animation:wbi-pulse 1.4s ease-in-out infinite}.wbi-sk:nth-child(2){height:48px}.wbi-sk:last-child{width:60%}@keyframes wbi-pulse{50%{opacity:.45}}
.wbi-cfg-group{border-radius:var(--wb-radius-card)!important}.wbi-cfg{gap:var(--wb-space-md)!important}.wbi-cfg-head h2{display:flex;gap:var(--wb-space-sm);align-items:center}
/* \u7A84\u5C4F KPI \u4E00\u884C\u4E09\u5F20\uFF0C\u907F\u514D 2+1 \u7684\u53C2\u5DEE\u6392\u5E03\u3002 */
@container storage (max-width:480px){.wbi-kpis{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}.wbi-kpis .wbi-card{padding:10px 10px 12px;min-width:0}.wbi-kpis strong{font-size:22px;margin-top:4px}}
@container storage (max-width:480px){.wbi-toolbar{gap:8px}.wbi-toolbar input[type=search]{flex-basis:100%;min-width:0}.wbi-toolbar select{flex:1;min-width:0}.wbi-root>.wbi-row>.wbi-icon-text .wbi-btn-label,.wbi-toolbar>.wbi-icon-text .wbi-btn-label,.wbi-cfg-head>.wbi-icon-text .wbi-btn-label{display:none}.wbi-root>.wbi-row>.wbi-icon-text,.wbi-toolbar>.wbi-icon-text,.wbi-cfg-head>.wbi-icon-text{width:32px;height:32px;padding:0}}
.wbi-tagfilter{position:relative;display:flex;align-items:center;gap:5px;min-width:0}.wbi-tagfilter .wbi-btn.wbi-tagon{border:1px solid var(--accent);color:var(--accent);background:color-mix(in oklab,var(--accent) 12%,transparent)}.wbi-tagmenu{position:absolute;z-index:60;top:calc(100% + 6px);left:0;width:260px;max-width:min(260px,calc(100vw - 40px));max-height:320px;overflow:auto;padding:8px;border-radius:10px;border:1px solid var(--line);background:var(--surface);box-shadow:0 10px 34px rgba(0,0,0,.27)}.wbi-tagmenu-head{display:flex;align-items:center;gap:6px;font-size:11px;color:var(--muted);padding:2px 4px 7px}.wbi-tagsearch{padding:0 0 6px}.wbi-tagsearch input{width:100%;box-sizing:border-box;font-size:12.5px;padding:6px 9px}.wbi-tagsel{border-bottom:1px dashed var(--line);margin-bottom:6px;padding-bottom:5px}.wbi-tagsel-list{display:flex;flex-wrap:wrap;gap:4px;padding:0 2px 2px}.wbi-tagselitem{display:inline-flex;align-items:center;gap:4px;max-width:100%;border:1px solid color-mix(in oklab,var(--accent) 40%,transparent);background:color-mix(in oklab,var(--accent) 10%,transparent);color:var(--accent);border-radius:999px;padding:2px 7px;font-size:11.5px;cursor:pointer;font-family:inherit}.wbi-tagselitem .wbi-tagnm{max-width:150px}.wbi-tagnm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}.wbi-tagx{opacity:.7;font-size:12px;line-height:1}.wbi-taglist{max-height:236px;overflow:auto;overscroll-behavior:contain}.wbi-tagopt{display:flex;align-items:center;gap:7px;padding:6px;border-radius:6px;cursor:pointer;font-size:12.5px}.wbi-tagopt:hover{background:color-mix(in oklab,currentColor 7%,transparent)}.wbi-tagopt input{margin:0;accent-color:var(--accent)}.wbi-tagmore{font-size:11px;opacity:.5;text-align:center;padding:6px 0 2px}.wbi-note{color:var(--muted);font-size:12px;padding:6px 4px}.wbi-mini{appearance:none;border:0;background:transparent;color:inherit;border-radius:4px;cursor:pointer;font-size:11.5px;line-height:1;padding:3px 5px;font-family:inherit;opacity:.7}.wbi-mini:hover{opacity:1}@container storage (max-width:480px){.wbi-toolbar{position:relative}.wbi-tagfilter{position:static}.wbi-tagmenu{left:8px;right:8px;width:auto;max-width:none;top:calc(100% + 6px)}}
@media(prefers-reduced-motion:reduce){.wbi-root *,.wbi-root *::after{transition:none!important;animation:none!important}.wbi-card:hover{transform:none}}
` + require_stepper().styles.join("\n") + require_staged_dialog().styles.join("\n") + require_filter_checklist_styles().join("\n");
  }
});

// packages/addons/lib/icon-label.cjs
var require_icon_label = __commonJS({
  "packages/addons/lib/icon-label.cjs"(exports2, module2) {
    "use strict";
    var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    module2.exports = function iconLabel(h2, Icon3, text, options) {
      var opts = options || {};
      var cls = "wb-icon-label" + (opts.short ? " wb-icon-label-short" : "") + (Icon3 ? "" : " wb-icon-label-fallback");
      return h2(
        "span",
        { className: cls, title: typeof text === "string" ? text : void 0 },
        Icon3 ? h2(Icon3, { size: 14, strokeWidth: 2, "aria-hidden": true, focusable: false }) : null,
        h2("span", { className: "wb-icon-label-text" }, text)
      );
    };
    module2.exports.styles = ".wb-icon-label{display:inline-flex;align-items:center;gap:5px;max-width:100%;vertical-align:middle;text-align:start}.wb-icon-label>svg{flex:none}.wb-icon-label>span{min-width:0;overflow-wrap:anywhere}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{" + VISUALLY_HIDDEN + "}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}";
  }
});

// packages/addons/lib/icons.cjs
var require_icons = __commonJS({
  "packages/addons/lib/icons.cjs"(exports2, module2) {
    "use strict";
    var h2 = require("react").createElement;
    function create(prefix, glyphs, options) {
      var opts = options || {};
      var ICONS = Object.assign({}, glyphs);
      function Icon3(props) {
        var C = ICONS[props.name] || (opts.fallback ? ICONS[opts.fallback] : null);
        if (!C) return null;
        var size = typeof opts.sizeOf === "function" ? opts.sizeOf(props) : props.size || 14;
        var cls = prefix + "-svg" + (opts.classNameAppend && props.className ? " " + props.className : "");
        var attrs = {
          size,
          strokeWidth: props.strokeWidth || 2,
          "aria-hidden": "true",
          className: cls
        };
        if (opts.focusable) attrs.focusable = false;
        return h2(C, attrs);
      }
      var set = { ICONS, Icon: Icon3 };
      set.label = function(name, text, options2) {
        return require_icon_label()(h2, function NamedIcon(props) {
          return h2(Icon3, Object.assign({ name }, props));
        }, text, options2);
      };
      if (opts.tabIcon) {
        set.tabIcon = function(name) {
          return function TabIcon() {
            return h2(Icon3, { name, size: 14 });
          };
        };
      }
      return set;
    }
    module2.exports = { create };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs
var toKebabCase;
var init_toKebabCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toKebabCase.mjs"() {
    toKebabCase = (string) => string?.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs
function toLucideIconData(iconName, iconNode, aliases = []) {
  if (iconNode == null) {
    throw new Error("[lucide]: iconNode is required when icon name is used");
  }
  return {
    name: toKebabCase(iconName),
    size: 24,
    node: iconNode,
    ...aliases.length > 0 ? { aliases } : {}
  };
}
var init_toLucideIconData = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toLucideIconData.mjs"() {
    init_toKebabCase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs
var toCamelCase;
var init_toCamelCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toCamelCase.mjs"() {
    toCamelCase = (string) => {
      let out = "";
      let upperNext = false;
      for (const ch of string) {
        if (ch === "-" || ch === "_" || ch <= " ") {
          upperNext = out.length > 0;
          continue;
        }
        if (out.length === 0) {
          out += ch.toLowerCase();
        } else {
          out += upperNext ? ch.toUpperCase() : ch;
        }
        upperNext = false;
      }
      return out;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs
var toPascalCase;
var init_toPascalCase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/toPascalCase.mjs"() {
    init_toCamelCase();
    toPascalCase = (string) => {
      const camelCase = toCamelCase(string);
      return camelCase.charAt(0).toUpperCase() + camelCase.slice(1);
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs
var mergeClasses;
var init_mergeClasses = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/mergeClasses.mjs"() {
    mergeClasses = (...classes) => classes.filter((className, index, array) => {
      return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
    }).join(" ").trim();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs
var defaultAttributes;
var init_defaultAttributes = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/defaultAttributes.mjs"() {
    defaultAttributes = {
      xmlns: "http://www.w3.org/2000/svg",
      width: 24,
      height: 24,
      viewBox: "0 0 24 24",
      fill: "none",
      stroke: "currentColor",
      "stroke-width": 2,
      "stroke-linecap": "round",
      "stroke-linejoin": "round"
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs
function isDefined(value) {
  return value !== null && value !== void 0;
}
function buildLucideIconNode(icon, params = {}) {
  const attributeNames = params.attributeNames ?? {};
  const getAttributeName = (attributeName) => attributeNames[attributeName] ?? attributeName;
  const viewBoxWidth = icon.size ?? icon.width ?? defaultAttributes["width"];
  const viewBoxHeight = icon.size ?? icon.height ?? defaultAttributes["height"];
  const aliasClassNames = icon.aliases?.filter((alias) => typeof alias === "string" && alias.trim() !== "").map((alias) => `lucide-${alias}`) ?? [];
  const iconClassNames = [...icon.name ? [`lucide-${icon.name}`] : [], ...aliasClassNames];
  const classNamesFromClassName = params.className?.split(" ").filter(Boolean) ?? [];
  const className = params.includeDefaultClasses === false ? mergeClasses(...classNamesFromClassName) : mergeClasses("lucide", ...iconClassNames, ...classNamesFromClassName);
  const calculatedStrokeWidth = params.absoluteStrokeWidth ? Number(params.strokeWidth ?? defaultAttributes["stroke-width"]) * Number(icon.size ?? icon.width ?? defaultAttributes["width"]) / Number(params.size ?? params.width ?? defaultAttributes["width"]) : params.strokeWidth ?? defaultAttributes["stroke-width"];
  const attributes = {
    ...Object.entries(defaultAttributes).reduce((attrs, [attrName, value]) => {
      attrs[getAttributeName(attrName)] = value;
      return attrs;
    }, {}),
    ..."color" in params && params.color && {
      [getAttributeName("stroke")]: params.color
    },
    ..."size" in params && isDefined(params.size) && {
      [getAttributeName("width")]: params.size,
      [getAttributeName("height")]: params.size
    },
    ..."width" in params && isDefined(params.width) && {
      [getAttributeName("width")]: params.width
    },
    ..."height" in params && isDefined(params.height) && {
      [getAttributeName("height")]: params.height
    },
    [getAttributeName("stroke-width")]: calculatedStrokeWidth,
    ...className && {
      [getAttributeName("class")]: className
    },
    [getAttributeName("viewBox")]: `0 0 ${viewBoxWidth} ${viewBoxHeight}`,
    ...params.hasA11yProp === false ? {
      [getAttributeName("aria-hidden")]: "true"
    } : {},
    ..."attributes" in params && params.attributes
  };
  return [
    "svg",
    attributes,
    icon.node.map((child) => {
      const [name, attrs, children] = child;
      const nextAttrs = params.nonScalingStroke ? { [getAttributeName("vector-effect")]: "non-scaling-stroke", ...attrs } : attrs;
      return children ? [name, nextAttrs, children] : [name, nextAttrs];
    })
  ];
}
var init_buildLucideIconNode = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconNode.mjs"() {
    init_defaultAttributes();
    init_mergeClasses();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs
function buildLucideIconForReact(icon, params = {}) {
  return buildLucideIconNode(icon, {
    ...params,
    attributeNames: {
      ...params.attributeNames,
      class: "className",
      "stroke-width": "strokeWidth",
      "stroke-linecap": "strokeLinecap",
      "stroke-linejoin": "strokeLinejoin",
      "vector-effect": "vectorEffect"
    }
  });
}
var init_buildLucideIconForReact = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/build/buildLucideIconForReact.mjs"() {
    init_buildLucideIconNode();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs
var hasA11yProp;
var init_hasA11yProp = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/shared/src/utils/hasA11yProp.mjs"() {
    hasA11yProp = (props) => {
      for (const prop in props) {
        if (prop.startsWith("aria-") || prop === "role" || prop === "title") {
          return true;
        }
      }
      return false;
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs
var import_react, LucideContext, useLucideContext;
var init_context = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/context.mjs"() {
    "use strict";
    "use client";
    import_react = require("react");
    LucideContext = (0, import_react.createContext)({});
    useLucideContext = () => (0, import_react.useContext)(LucideContext);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs
var import_react2, Icon;
var init_Icon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/Icon.mjs"() {
    "use strict";
    "use client";
    import_react2 = require("react");
    init_mergeClasses();
    init_buildLucideIconForReact();
    init_hasA11yProp();
    init_context();
    Icon = (0, import_react2.forwardRef)(
      ({
        color,
        size,
        width,
        height,
        strokeWidth,
        absoluteStrokeWidth,
        nonScalingStroke,
        className = "",
        children,
        iconNode = [],
        icon = {
          node: iconNode,
          aliases: [],
          size: 24
        },
        ...rest
      }, ref) => {
        const {
          size: contextSize = 24,
          strokeWidth: contextStrokeWidth = 2,
          absoluteStrokeWidth: contextAbsoluteStrokeWidth = false,
          nonScalingStroke: contextNonScalingStroke = false,
          color: contextColor = "currentColor",
          className: contextClass = ""
        } = useLucideContext() ?? {};
        const hasAccessibleProp = Boolean(children) || hasA11yProp(rest);
        const [name, svgAttributes, builtIconNode = []] = buildLucideIconForReact(icon, {
          color: color ?? contextColor,
          width: width ?? size ?? contextSize,
          height: height ?? size ?? contextSize,
          strokeWidth: strokeWidth ?? contextStrokeWidth,
          absoluteStrokeWidth: absoluteStrokeWidth ?? contextAbsoluteStrokeWidth,
          nonScalingStroke: nonScalingStroke ?? contextNonScalingStroke,
          className: mergeClasses(contextClass, className),
          hasA11yProp: hasAccessibleProp,
          attributes: rest
        });
        return (0, import_react2.createElement)(
          name,
          {
            ref,
            ...svgAttributes
          },
          [
            ...builtIconNode.map(([tag, attrs]) => (0, import_react2.createElement)(tag, attrs)),
            ...Array.isArray(children) ? children : [children]
          ]
        );
      }
    );
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs
function createLucideIcon(iconDataOrName, iconNode = [], aliases = []) {
  const iconData = typeof iconDataOrName === "string" ? toLucideIconData(iconDataOrName, iconNode, aliases) : iconDataOrName;
  const Component = (0, import_react3.forwardRef)(
    ({ className, ...props }, ref) => (0, import_react3.createElement)(Icon, {
      ref,
      icon: iconData,
      className,
      ...props
    })
  );
  if (iconData.name) {
    Component.displayName = toPascalCase(iconData.name);
  }
  return Component;
}
var import_react3;
var init_createLucideIcon = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/createLucideIcon.mjs"() {
    import_react3 = require("react");
    init_toLucideIconData();
    init_toPascalCase();
    init_Icon();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/box.mjs
var box_exports = {};
__export(box_exports, {
  __iconData: () => __iconData,
  default: () => Box
});
var __iconData, Box;
var init_box = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/box.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "box",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z",
            key: "hh9hay"
          }
        ],
        ["path", { d: "m3.3 7 8.7 5 8.7-5", key: "g66t2b" }],
        ["path", { d: "M12 22V12", key: "d0xqtd" }]
      ]
    };
    __iconData.node;
    Box = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData2,
  default: () => Plus
});
var __iconData2, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData2.node;
    Plus = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData3,
  default: () => Search
});
var __iconData3, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData3.node;
    Search = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData4,
  default: () => RefreshCw
});
var __iconData4, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData4.node;
    RefreshCw = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData5,
  default: () => Pencil
});
var __iconData5, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "pencil",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z",
            key: "1a8usu"
          }
        ],
        ["path", { d: "m15 5 4 4", key: "1mk7zo" }]
      ]
    };
    __iconData5.node;
    Pencil = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData6, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "trash",
      size: 24,
      node: [
        ["path", { d: "M10 11v6", key: "nco0om" }],
        ["path", { d: "M14 11v6", key: "outv1u" }],
        ["path", { d: "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6", key: "miytrc" }],
        ["path", { d: "M3 6h18", key: "d0wm0j" }],
        ["path", { d: "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2", key: "e791ji" }]
      ],
      aliases: ["trash-2"]
    };
    __iconData6.node;
    Trash = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs
var trash_2_exports = {};
__export(trash_2_exports, {
  default: () => Trash
});
var init_trash_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash-2.mjs"() {
    init_trash();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs
var arrow_up_down_exports = {};
__export(arrow_up_down_exports, {
  __iconData: () => __iconData7,
  default: () => ArrowUpDown
});
var __iconData7, ArrowUpDown;
var init_arrow_up_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "arrow-up-down",
      size: 24,
      node: [
        ["path", { d: "m21 16-4 4-4-4", key: "f6ql7i" }],
        ["path", { d: "M17 20V4", key: "1ejh1v" }],
        ["path", { d: "m3 8 4-4 4 4", key: "11wl7u" }],
        ["path", { d: "M7 4v16", key: "1glfcx" }]
      ]
    };
    __iconData7.node;
    ArrowUpDown = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/image.mjs
var image_exports = {};
__export(image_exports, {
  __iconData: () => __iconData8,
  default: () => Image
});
var __iconData8, Image;
var init_image = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/image.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "image",
      size: 24,
      node: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
        ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
        ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
      ]
    };
    __iconData8.node;
    Image = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
var clock_exports = {};
__export(clock_exports, {
  __iconData: () => __iconData9,
  default: () => Clock
});
var __iconData9, Clock;
var init_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "clock",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }]
      ]
    };
    __iconData9.node;
    Clock = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData10,
  default: () => Tag
});
var __iconData10, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "tag",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z",
            key: "vktsd0"
          }
        ],
        ["circle", { cx: "7.5", cy: "7.5", r: ".5", fill: "currentColor", key: "kqv944" }]
      ]
    };
    __iconData10.node;
    Tag = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package.mjs
var package_exports = {};
__export(package_exports, {
  __iconData: () => __iconData11,
  default: () => Package
});
var __iconData11, Package;
var init_package = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "package",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",
            key: "1a0edw"
          }
        ],
        ["path", { d: "M12 22V12", key: "d0xqtd" }],
        ["polyline", { points: "3.29 7 12 12 20.71 7", key: "ousv84" }],
        ["path", { d: "m7.5 4.27 9 5.15", key: "1c824w" }]
      ]
    };
    __iconData11.node;
    Package = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData12,
  default: () => ChartColumn
});
var __iconData12, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "chart-column",
      size: 24,
      node: [
        ["path", { d: "M3 3v16a2 2 0 0 0 2 2h16", key: "c24i48" }],
        ["path", { d: "M18 17V9", key: "2bz60n" }],
        ["path", { d: "M13 17V5", key: "1frdt8" }],
        ["path", { d: "M8 17v-3", key: "17ska0" }]
      ],
      aliases: ["bar-chart-3"]
    };
    __iconData12.node;
    ChartColumn = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData13,
  default: () => List
});
var __iconData13, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "list",
      size: 24,
      node: [
        ["path", { d: "M3 5h.01", key: "18ugdj" }],
        ["path", { d: "M3 12h.01", key: "nlz23k" }],
        ["path", { d: "M3 19h.01", key: "noohij" }],
        ["path", { d: "M8 5h13", key: "1pao27" }],
        ["path", { d: "M8 12h13", key: "1za7za" }],
        ["path", { d: "M8 19h13", key: "m83p4d" }]
      ]
    };
    __iconData13.node;
    List = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
var settings_exports = {};
__export(settings_exports, {
  __iconData: () => __iconData14,
  default: () => Settings
});
var __iconData14, Settings;
var init_settings = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "settings",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915",
            key: "1i5ecw"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
      ]
    };
    __iconData14.node;
    Settings = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData15,
  default: () => Database
});
var __iconData15, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData15.node;
    Database = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
var code_xml_exports = {};
__export(code_xml_exports, {
  __iconData: () => __iconData16,
  default: () => CodeXml
});
var __iconData16, CodeXml;
var init_code_xml = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "code-xml",
      size: 24,
      node: [
        ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
        ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
      ],
      aliases: ["code-2"]
    };
    __iconData16.node;
    CodeXml = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs
var download_exports = {};
__export(download_exports, {
  __iconData: () => __iconData17,
  default: () => Download
});
var __iconData17, Download;
var init_download = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
      name: "download",
      size: 24,
      node: [
        ["path", { d: "M12 15V3", key: "m9g1x1" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
        ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
      ]
    };
    __iconData17.node;
    Download = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package-open.mjs
var package_open_exports = {};
__export(package_open_exports, {
  __iconData: () => __iconData18,
  default: () => PackageOpen
});
var __iconData18, PackageOpen;
var init_package_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package-open.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "package-open",
      size: 24,
      node: [
        ["path", { d: "M12 22v-9", key: "x3hkom" }],
        [
          "path",
          {
            d: "M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z",
            key: "2ntwy6"
          }
        ],
        [
          "path",
          {
            d: "M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13",
            key: "1pmm1c"
          }
        ],
        [
          "path",
          {
            d: "M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z",
            key: "12ttoo"
          }
        ]
      ]
    };
    __iconData18.node;
    PackageOpen = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/factory.mjs
var factory_exports = {};
__export(factory_exports, {
  __iconData: () => __iconData19,
  default: () => Factory
});
var __iconData19, Factory;
var init_factory = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/factory.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "factory",
      size: 24,
      node: [
        ["path", { d: "M12 16h.01", key: "1drbdi" }],
        ["path", { d: "M16 16h.01", key: "1f9h7w" }],
        [
          "path",
          {
            d: "M3 19a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.5a.5.5 0 0 0-.769-.422l-4.462 2.844A.5.5 0 0 1 15 10.5v-2a.5.5 0 0 0-.769-.422L9.77 10.922A.5.5 0 0 1 9 10.5V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2z",
            key: "1iv0i2"
          }
        ],
        ["path", { d: "M8 16h.01", key: "18s6g9" }]
      ]
    };
    __iconData19.node;
    Factory = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ruler.mjs
var ruler_exports = {};
__export(ruler_exports, {
  __iconData: () => __iconData20,
  default: () => Ruler
});
var __iconData20, Ruler;
var init_ruler = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ruler.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "ruler",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21.3 15.3a2.4 2.4 0 0 1 0 3.4l-2.6 2.6a2.4 2.4 0 0 1-3.4 0L2.7 8.7a2.41 2.41 0 0 1 0-3.4l2.6-2.6a2.41 2.41 0 0 1 3.4 0Z",
            key: "icamh8"
          }
        ],
        ["path", { d: "m14.5 12.5 2-2", key: "inckbg" }],
        ["path", { d: "m11.5 9.5 2-2", key: "fmmyf7" }],
        ["path", { d: "m8.5 6.5 2-2", key: "vc6u1g" }],
        ["path", { d: "m17.5 15.5 2-2", key: "wo5hmg" }]
      ]
    };
    __iconData20.node;
    Ruler = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs
var map_pin_exports = {};
__export(map_pin_exports, {
  __iconData: () => __iconData21,
  default: () => MapPin
});
var __iconData21, MapPin;
var init_map_pin = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "map-pin",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0",
            key: "1r0f0z"
          }
        ],
        ["circle", { cx: "12", cy: "10", r: "3", key: "ilqhr7" }]
      ]
    };
    __iconData21.node;
    MapPin = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs
var __iconData22, SquareCheckBig;
var init_square_check_big = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
      name: "square-check-big",
      size: 24,
      node: [
        [
          "path",
          { d: "M21 10.656V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12.344", key: "2acyp4" }
        ],
        ["path", { d: "m9 11 3 3L22 4", key: "1pflzl" }]
      ],
      aliases: ["check-square"]
    };
    __iconData22.node;
    SquareCheckBig = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check-square.mjs
var check_square_exports = {};
__export(check_square_exports, {
  default: () => SquareCheckBig
});
var init_check_square = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check-square.mjs"() {
    init_square_check_big();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var x_exports = {};
__export(x_exports, {
  __iconData: () => __iconData23,
  default: () => X
});
var __iconData23, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData23.node;
    X = createLucideIcon(__iconData23);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table.mjs
var table_exports = {};
__export(table_exports, {
  __iconData: () => __iconData24,
  default: () => Table
});
var __iconData24, Table;
var init_table = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "table",
      size: 24,
      node: [
        ["path", { d: "M12 3v18", key: "108xh3" }],
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M3 15h18", key: "5xshup" }]
      ]
    };
    __iconData24.node;
    Table = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var rotate_ccw_exports = {};
__export(rotate_ccw_exports, {
  __iconData: () => __iconData25,
  default: () => RotateCcw
});
var __iconData25, RotateCcw;
var init_rotate_ccw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
      name: "rotate-ccw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
      ]
    };
    __iconData25.node;
    RotateCcw = createLucideIcon(__iconData25);
  }
});

// packages/addons/storage/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/storage/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons2 = require_icons();
    function sizeOf(props) {
      if (props.name === "empty" && props.size === 48) return 48;
      return [11, 14, 16].indexOf(props.size) >= 0 ? props.size : 14;
    }
    var set = icons2.create("wbi", {
      box: (init_box(), __toCommonJS(box_exports)).default,
      plus: (init_plus(), __toCommonJS(plus_exports)).default,
      search: (init_search(), __toCommonJS(search_exports)).default,
      refresh: (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      pencil: (init_pencil(), __toCommonJS(pencil_exports)).default,
      trash: (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      sort: (init_arrow_up_down(), __toCommonJS(arrow_up_down_exports)).default,
      image: (init_image(), __toCommonJS(image_exports)).default,
      clock: (init_clock(), __toCommonJS(clock_exports)).default,
      tag: (init_tag(), __toCommonJS(tag_exports)).default,
      stock: (init_package(), __toCommonJS(package_exports)).default,
      chart: (init_chart_column(), __toCommonJS(chart_column_exports)).default,
      list: (init_list(), __toCommonJS(list_exports)).default,
      settings: (init_settings(), __toCommonJS(settings_exports)).default,
      database: (init_database(), __toCommonJS(database_exports)).default,
      "code-2": (init_code_xml(), __toCommonJS(code_xml_exports)).default,
      download: (init_download(), __toCommonJS(download_exports)).default,
      empty: (init_package_open(), __toCommonJS(package_open_exports)).default,
      brand: (init_factory(), __toCommonJS(factory_exports)).default,
      unit: (init_ruler(), __toCommonJS(ruler_exports)).default,
      location: (init_map_pin(), __toCommonJS(map_pin_exports)).default,
      check: (init_check_square(), __toCommonJS(check_square_exports)).default,
      close: (init_x(), __toCommonJS(x_exports)).default,
      table: (init_table(), __toCommonJS(table_exports)).default,
      reset: (init_rotate_ccw(), __toCommonJS(rotate_ccw_exports)).default
    }, { fallback: "box", focusable: true, sizeOf });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
  }
});

// wb-shared:button
var require_button = __commonJS({
  "wb-shared:button"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Abutton \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "button")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 button\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["button"];
  }
});

// wb-shared:skeleton
var require_skeleton = __commonJS({
  "wb-shared:skeleton"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Askeleton \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "skeleton")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 skeleton\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["skeleton"];
  }
});

// wb-shared:overlay
var require_overlay = __commonJS({
  "wb-shared:overlay"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Aoverlay \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "overlay")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 overlay\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["overlay"];
  }
});

// packages/addons/storage/client/ui/ui.cjs
var require_ui = __commonJS({
  "packages/addons/storage/client/ui/ui.cjs"(exports2, module2) {
    var React = require("react");
    var h2 = React.createElement;
    var Icon3 = require_icons2().Icon;
    function call(api, name, args) {
      return api.call(name, args || {}).then(function(r) {
        if (!r || r.ok !== true) throw new Error(r && r.error || "\u8BF7\u6C42\u5931\u8D25");
        return r.result;
      });
    }
    function tr(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    var createButton = require_button();
    var createSkeleton = require_skeleton();
    var createOverlay = require_overlay();
    var Button = createButton({ prefix: "wbi", Icon: Icon3 });
    var Skeleton = createSkeleton({
      prefix: "wbi",
      text: function(lang) {
        return tr(lang, "\u8BFB\u53D6\u4E2D\u2026", "Loading\u2026");
      }
    });
    function ErrorBox(props) {
      return props.error ? h2("div", { className: "wbi-error", role: "alert" }, String(props.error.message || props.error)) : null;
    }
    function safeImage(url) {
      try {
        var u = new URL(url);
        return /^(https?:)$/.test(u.protocol) && !u.username && !u.password ? u.href : "";
      } catch (_) {
        return "";
      }
    }
    var Modal = createOverlay({
      tag: "section",
      maskClass: "wbi-mask",
      dialogClass: "wbi-modal",
      ariaLabelOf: function(props) {
        return props.title;
      },
      header: function(props) {
        return h2(
          "header",
          { className: "wbi-row" },
          h2("h2", null, props.title),
          h2("span", { className: "wbi-grow" }),
          h2(Button, { icon: "close", iconOnly: true, onClick: props.onClose, disabled: !props.onClose, "aria-label": "\u5173\u95ED / Close" }, "\xD7")
        );
      }
    });
    module2.exports = { Icon: Icon3, Skeleton, h: h2, call, tr, Button, ErrorBox, Modal, safeImage };
  }
});

// packages/addons/storage/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/storage/client/views/stats.cjs"(exports2, module2) {
    var React = require("react");
    var ui = require_ui();
    var h2 = ui.h;
    var tr = ui.tr;
    function Stats(props) {
      var data = React.useState(null), error = React.useState(null), tick = React.useState(0), busy = React.useState(false), lang = props.lang;
      React.useEffect(
        function() {
          var active = true;
          busy[1](true);
          error[1](null);
          ui.call(props.api, "storage.stats").then(function(r) {
            if (active) data[1](r);
          }).catch(function(e) {
            if (active) error[1](e);
          }).finally(function() {
            if (active) busy[1](false);
          });
          return function() {
            active = false;
          };
        },
        [props.api, tick[0]]
      );
      var s = data[0];
      return h2(
        "div",
        { className: "wbi-root" },
        h2(
          "div",
          { className: "wbi-row" },
          h2("h2", null, h2(ui.Icon, { name: "chart", size: 16 }), tr(lang, "\u7EDF\u8BA1", "Statistics")),
          h2("span", { className: "wbi-grow" }),
          h2(
            ui.Button,
            {
              icon: "refresh",
              disabled: busy[0],
              onClick: function() {
                tick[1](tick[0] + 1);
              }
            },
            tr(lang, "\u5237\u65B0", "Refresh")
          )
        ),
        h2(ui.ErrorBox, { error: error[0] }),
        busy[0] ? h2(ui.Skeleton, { lang }) : null,
        s ? h2(
          React.Fragment,
          null,
          h2(
            "div",
            { className: "wbi-kpis" },
            [
              ["total", "\u7269\u54C1\u8BB0\u5F55", "Items"],
              ["tagged", "\u5DF2\u5173\u8054\u6807\u7B7E", "Tagged"],
              ["withImages", "\u9644\u6709\u56FE\u7247", "With images"]
            ].map(function(k) {
              return h2(
                "div",
                { className: "wbi-card", key: k[0] },
                h2("span", { className: "wbi-muted wbi-inline" }, h2(ui.Icon, { name: k[0] === "total" ? "stock" : k[0] === "tagged" ? "tag" : "image" }), tr(lang, k[1], k[2])),
                h2("strong", null, s[k[0]] === null ? "\u2014" : s[k[0]])
              );
            })
          ),
          h2(
            "p",
            { className: "wbi-notice" },
            tr(
              lang,
              "\u5E93\u5B58\u4EE5\u6587\u5B57\u8BB0\u5F55\uFF0C\u4E0D\u5BF9\u4E0D\u540C\u5355\u4F4D\u6216\u8303\u56F4\u6570\u91CF\u8FDB\u884C\u6C42\u548C\u3002",
              "Stock is stored as text; mixed units and ranges are not summed."
            )
          ),
          h2(
            "div",
            { className: "wbi-card" },
            h2("h3", null, h2(ui.Icon, { name: "clock" }), tr(lang, "\u6700\u8FD1\u66F4\u65B0", "Recently updated")),
            (s.recent || []).map(function(item) {
              return h2(
                "div",
                { key: item.id, className: "wbi-row" },
                h2("span", null, item.name),
                h2("span", { className: "wbi-grow" }),
                h2("span", { className: "wbi-muted" }, (item.stock || "\u2014") + " " + (item.unit || ""))
              );
            }),
            !s.total ? h2(
              "span",
              { className: "wbi-empty" },
              h2(ui.Icon, { name: "empty", size: 48 }),
              tr(lang, "\u8FD8\u6CA1\u6709\u7269\u54C1\uFF0C\u524D\u5F80\u8BB0\u5F55\u9875\u6DFB\u52A0", "No items yet. Add one in Records.")
            ) : null
          )
        ) : null
      );
    }
    module2.exports = { Stats };
  }
});

// wb-shared:dropdown-select
var require_dropdown_select = __commonJS({
  "wb-shared:dropdown-select"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Adropdown-select \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "dropdown-select")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 dropdown-select\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["dropdown-select"];
  }
});

// packages/addons/storage/client/modals/editor.cjs
var require_editor = __commonJS({
  "packages/addons/storage/client/modals/editor.cjs"(exports2, module2) {
    var React = require("react");
    var ui = require_ui();
    var staged = require_staged_dialog();
    var h2 = ui.h;
    var tr = ui.tr;
    var StagedModal = staged.createStagedDialog({
      React,
      tag: "section",
      displayName: "StorageEditorDialog",
      maskClass: "wbi-mask",
      dialogClass: "wbi-modal",
      ariaLabelOf: function(props) {
        return props.title;
      },
      header: function(props) {
        return h2(
          "header",
          { className: "wbi-row" },
          h2("h2", null, props.title),
          h2("span", { className: "wbi-grow" }),
          h2(
            ui.Button,
            { icon: "close", iconOnly: true, onClick: props.onClose, disabled: !!props.submitting || !props.onClose, "aria-label": "\u5173\u95ED / Close" },
            "\xD7"
          )
        );
      },
      closeOnEscape: function(props) {
        return !props.submitting;
      },
      closeOnMask: function(props) {
        return !props.submitting;
      }
    });
    function Editor(props) {
      var item = props.item || {}, lang = props.lang;
      var state = React.useState(function() {
        return {
          name: item.name || "",
          brand: item.brand || "",
          unit: item.unit || "",
          stock: item.stock || "",
          location: item.location || "",
          remark: item.remark || "",
          images: (item.imgList || []).join("\n"),
          tagIds: (item.tagIds || (item.tags || []).map(function(t) {
            return t.id;
          })).slice()
        };
      });
      var form = state[0], setForm = state[1];
      var err = React.useState(null), busy = React.useState(false), query = React.useState(""), options = React.useState([]), page = React.useState(0), total = React.useState(0), hasMore = React.useState(false), loading = React.useState(false), names = React.useState(function() {
        var map = {};
        (item.tags || []).forEach(function(t) {
          map[String(t.id)] = t.name;
        });
        return map;
      });
      var selected = React.useState(item.tags || []);
      var seq = React.useRef(0);
      var load = React.useCallback(
        function(text, pageNumber, append) {
          var mine = ++seq.current;
          loading[1](true);
          return ui.call(props.api, "storageTags.search", { text: text || "", pageNumber, pageSize: 20 }).then(function(r) {
            if (mine !== seq.current) return;
            loading[1](false);
            var records = r && r.records || [];
            total[1](r && r.total || 0);
            page[1](r && r.current || pageNumber);
            hasMore[1]((r && r.current || pageNumber) < (r && r.pages || 0));
            options[1](function(prev) {
              var list = append ? prev.slice() : [];
              var seen = {};
              list.forEach(function(x) {
                seen[String(x.id)] = true;
              });
              records.forEach(function(x) {
                if (!seen[String(x.id)]) list.push(x);
              });
              return list;
            });
            names[1](function(prev) {
              var next = Object.assign({}, prev);
              records.forEach(function(x) {
                next[String(x.id)] = x.name;
              });
              return next;
            });
          }).catch(function(e) {
            if (mine !== seq.current) return;
            loading[1](false);
            err[1](e);
          });
        },
        [props.api]
      );
      React.useEffect(
        function() {
          if (!props.tagsEnabled) return void 0;
          var timer = setTimeout(
            function() {
              load(query[0], 1, false);
            },
            query[0] ? 200 : 0
          );
          return function() {
            clearTimeout(timer);
          };
        },
        [query[0], props.tagsEnabled, load]
      );
      React.useEffect(
        function() {
          if (!props.tagsEnabled) return void 0;
          var missing = form.tagIds.filter(function(id) {
            return !names[0][String(id)];
          });
          if (!missing.length) return void 0;
          var active = true;
          ui.call(props.api, "storageTags.byIds", { ids: missing }).then(function(r) {
            if (!active) return;
            var next = {};
            (r && r.records || []).forEach(function(x) {
              next[String(x.id)] = x.name;
            });
            if (!Object.keys(next).length) return;
            names[1](function(prev) {
              return Object.assign({}, prev, next);
            });
          }).catch(function() {
          });
          return function() {
            active = false;
          };
        },
        [props.api, props.tagsEnabled, form.tagIds.join(",")]
      );
      function update(k, v) {
        setForm(function(f) {
          return Object.assign({}, f, { [k]: v });
        });
      }
      function field(k, zh, en, wide, textarea) {
        return h2(
          "label",
          { className: "wbi-field" + (wide ? " wbi-wide" : "") },
          h2("span", null, tr(lang, zh, en)),
          h2(textarea ? "textarea" : "input", {
            name: k,
            value: form[k],
            required: k === "name",
            disabled: busy[0],
            onChange: function(e) {
              update(k, e.target.value);
            }
          })
        );
      }
      function save() {
        if (busy[0]) return;
        var images = form.images.split(/\r?\n/).map(function(s) {
          return s.trim();
        }).filter(Boolean);
        if (images.some(function(s) {
          return !ui.safeImage(s);
        })) {
          err[1](tr(lang, "\u56FE\u7247\u5730\u5740\u5FC5\u987B\u662F\u5B8C\u6574\u7684 HTTP(S) URL", "Images must use full HTTP(S) URLs"));
          return;
        }
        if (!form.name.trim()) {
          err[1](tr(lang, "\u8BF7\u586B\u5199\u7269\u54C1\u540D\u79F0", "Enter an item name"));
          return;
        }
        var args = {
          name: form.name.trim(),
          brand: form.brand,
          unit: form.unit,
          stock: form.stock,
          location: form.location,
          remark: form.remark,
          imgList: images
        };
        if (item.id) args.id = item.id;
        if (props.tagsEnabled) args.tagIds = form.tagIds;
        busy[1](true);
        err[1](null);
        ui.call(props.api, item.id ? "storage.update" : "storage.create", args).then(function() {
          props.onSaved();
        }).catch(err[1]).finally(function() {
          busy[1](false);
        });
      }
      var candidates = /* @__PURE__ */ new Map();
      selected[0].concat(options[0]).forEach(function(t) {
        candidates.set(t.id, t);
      });
      function onListScroll(e) {
        var el = e.currentTarget;
        if (!hasMore[0] || loading[0]) return;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 24) load(query[0], (page[0] || 1) + 1, true);
      }
      var tagsNote = loading[0] ? tr(lang, "\u52A0\u8F7D\u4E2D\u2026", "Loading\u2026") : !candidates.size ? query[0] ? tr(lang, "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E", "No matching tags") : tr(lang, "\u6682\u65E0\u6807\u7B7E\uFF0C\u53EF\u5728\u6807\u7B7E\u63D2\u4EF6\u4E2D\u521B\u5EFA", "No tags. Create them in the Tags plugin.") : hasMore[0] ? "" : tr(lang, "\u6CA1\u6709\u66F4\u591A", "No more");
      var steps = [
        {
          key: "basic",
          label: tr(lang, "\u57FA\u672C\u4FE1\u606F", "Basics"),
          render: function(hh) {
            return hh(
              "div",
              { className: "wbctl-form" },
              field("name", "\u540D\u79F0 *", "Name *", true),
              field("brand", "\u54C1\u724C", "Brand"),
              field("unit", "\u5355\u4F4D", "Unit"),
              field("stock", "\u5E93\u5B58\uFF08\u53EF\u586B\u5199 1~2 \u7B49\u6587\u5B57\uFF09", "Stock (text such as 1\u20132)", true)
            );
          },
          validate: function() {
            return form.name.trim() ? "" : tr(lang, "\u8BF7\u586B\u5199\u7269\u54C1\u540D\u79F0", "Enter an item name");
          }
        },
        {
          key: "place",
          label: tr(lang, "\u5B58\u653E\u4E0E\u56FE\u7247", "Place & images"),
          render: function(hh) {
            return hh(
              "div",
              { className: "wbctl-form" },
              field("location", "\u5B58\u653E\u4F4D\u7F6E", "Location", true),
              field("remark", "\u5907\u6CE8", "Notes", true, true),
              field("images", "\u56FE\u7247 URL\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09", "Image URLs (one per line)", true, true)
            );
          },
          validate: function() {
            var images = form.images.split(/\r?\n/).map(function(s) {
              return s.trim();
            }).filter(Boolean);
            return images.some(function(s) {
              return !ui.safeImage(s);
            }) ? tr(lang, "\u56FE\u7247\u5730\u5740\u5FC5\u987B\u662F\u5B8C\u6574\u7684 HTTP(S) URL", "Images must use full HTTP(S) URLs") : "";
          }
        }
      ];
      if (props.tagsEnabled) {
        steps.push({
          key: "tags",
          label: tr(lang, "\u6807\u7B7E", "Tags"),
          optional: true,
          render: function(hh) {
            return hh(
              "div",
              { className: "wbi-field wbi-wide" },
              hh("span", null, tr(lang, "\u6807\u7B7E", "Tags")),
              hh(
                React.Fragment,
                null,
                hh("input", {
                  type: "search",
                  placeholder: tr(lang, "\u641C\u7D22\u5DF2\u6709\u6807\u7B7E", "Search existing tags"),
                  "aria-label": tr(lang, "\u641C\u7D22\u5DF2\u6709\u6807\u7B7E", "Search existing tags"),
                  value: query[0],
                  disabled: busy[0],
                  onChange: function(e) {
                    query[1](e.target.value);
                  }
                }),
                hh(
                  "div",
                  { className: "wbi-tagoptions", onScroll: onListScroll },
                  Array.from(candidates.values()).map(function(t) {
                    return hh(
                      "label",
                      { key: t.id },
                      hh("input", {
                        type: "checkbox",
                        checked: form.tagIds.includes(t.id),
                        disabled: busy[0],
                        onChange: function(e) {
                          var checked = e.target.checked;
                          update(
                            "tagIds",
                            checked ? form.tagIds.concat(t.id) : form.tagIds.filter(function(id) {
                              return id !== t.id;
                            })
                          );
                          selected[1](function(tags) {
                            return checked ? tags.filter(function(x) {
                              return x.id !== t.id;
                            }).concat(t) : tags.filter(function(x) {
                              return x.id !== t.id;
                            });
                          });
                        }
                      }),
                      names[0][String(t.id)] || t.name
                    );
                  })
                ),
                hh("div", { className: "wbi-tagmore" }, tagsNote)
              )
            );
          }
        });
      }
      return h2(StagedModal, {
        title: item.id ? tr(lang, "\u7F16\u8F91\u7269\u54C1", "Edit item") : tr(lang, "\u65B0\u589E\u7269\u54C1", "New item"),
        // 打开时的起始步：正常从基本信息开始，测试可直达标签步。
        initialStep: props.initialStep,
        steps,
        submitting: busy[0],
        error: err[0] ? String(err[0].message || err[0]) : "",
        onClose: props.onClose,
        onSubmit: function() {
          save();
        },
        submitText: tr(lang, "\u4FDD\u5B58", "Save"),
        cancelText: tr(lang, "\u53D6\u6D88", "Cancel"),
        nextText: tr(lang, "\u4E0B\u4E00\u6B65", "Next"),
        backText: tr(lang, "\u4E0A\u4E00\u6B65", "Back")
      });
    }
    module2.exports = { Editor };
  }
});

// packages/addons/lib/highlight.cjs
var require_highlight = __commonJS({
  "packages/addons/lib/highlight.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React) {
      var h2 = React.createElement;
      function sourceOf(keyword) {
        var pattern = keyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        return pattern.replace(/[a-zA-Z]/g, function(letter) {
          return "[" + letter.toLowerCase() + letter.toUpperCase() + "]";
        });
      }
      return function createHighlight(prefix) {
        var className = String(prefix || "wb") + "-hit";
        function hit(rawText, rawKeyword) {
          var text = rawText == null ? "" : String(rawText);
          var keyword = rawKeyword == null ? "" : String(rawKeyword);
          if (!keyword) return text;
          var matcher, match, end = 0, parts = [];
          try {
            matcher = new RegExp(sourceOf(keyword), "g");
          } catch (error) {
            return text;
          }
          while (match = matcher.exec(text)) {
            if (match.index > end) parts.push(text.slice(end, match.index));
            parts.push(h2("mark", { className, key: match.index }, match[0]));
            end = match.index + match[0].length;
            if (!match[0]) matcher.lastIndex += 1;
          }
          if (!parts.length) return text;
          if (end < text.length) parts.push(text.slice(end));
          return parts;
        }
        function Highlight(props) {
          return hit(props.text, props.keyword);
        }
        Highlight.hit = hit;
        return Highlight;
      };
    };
  }
});

// packages/addons/storage/client/ui/highlight.cjs
var require_highlight2 = __commonJS({
  "packages/addons/storage/client/ui/highlight.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(React) {
      return require_highlight()(React)("wbi");
    };
  }
});

// packages/addons/storage/client/item/card.cjs
var require_card = __commonJS({
  "packages/addons/storage/client/item/card.cjs"(exports2, module2) {
    var React = require("react");
    var ui = require_ui();
    var h2 = ui.h;
    var tr = ui.tr;
    var Description = require_description().Description;
    var Highlight = require_highlight2()(React);
    function StorageCard(props) {
      var item = props.item, lang = props.lang, gallery = React.useState(false);
      var keyword = String(props.keyword || "");
      var images = (item.imgList || []).filter(ui.safeImage), tags = item.tags || [];
      var shown = gallery[0] ? images : images.slice(0, 1);
      var hasStock = item.stock != null && item.stock !== "";
      var meta = [
        item.brand && tr(lang, "\u54C1\u724C\uFF1A", "Brand: ") + item.brand,
        item.unit && tr(lang, "\u5355\u4F4D\uFF1A", "Unit: ") + item.unit,
        item.location && tr(lang, "\u4F4D\u7F6E\uFF1A", "Location: ") + item.location
      ].filter(Boolean);
      return h2(
        "article",
        {
          className: "wbi-card" + (props.selectionMode ? " wbi-selectable" : "") + (props.checked ? " wbi-selected" : ""),
          onClickCapture: props.selectionMode ? function(e) {
            if (e.target.type === "checkbox") return;
            e.preventDefault();
            e.stopPropagation();
            if (!props.busy) props.onCheck(item.id, e.shiftKey);
          } : void 0
        },
        props.selectionMode ? h2("input", {
          type: "checkbox",
          className: "wbi-check",
          checked: !!props.checked,
          disabled: props.busy,
          "aria-label": tr(lang, "\u9009\u62E9 ", "Select ") + item.name,
          onClick: function(e) {
            e.stopPropagation();
            props.onCheck(item.id, e.shiftKey);
          },
          onChange: function() {
          }
        }) : null,
        h2(
          "div",
          { className: "wbi-cardhead" },
          h2("h3", null, h2(Highlight, { text: item.name, keyword })),
          h2(
            "span",
            { className: "wbi-stock" },
            h2(ui.Icon, { name: "stock", size: 16 }),
            h2("span", null, hasStock ? item.stock : "\u2014"),
            hasStock && item.unit ? h2("small", { className: "wbi-muted" }, item.unit) : null
          )
        ),
        tags.length ? h2("div", { className: "wbi-tags" }, tags.map(function(t) {
          return h2(ui.Button, {
            icon: "tag",
            key: t.id,
            className: "wbi-btn wbi-chip",
            disabled: !props.caps,
            title: tr(lang, "\u6309\u6B64\u6807\u7B7E\u7B5B\u9009", "Filter by this tag"),
            onClick: function() {
              props.onTag(t);
            }
          }, t.name);
        })) : null,
        meta.length || item.createTime || item.updateTime ? h2(
          "div",
          { className: "wbi-metazone" },
          meta.length ? h2(
            "div",
            { className: "wbi-muted" },
            item.brand ? h2("span", { className: "wbi-inline" }, h2(ui.Icon, { name: "brand", size: 11 }), tr(lang, "\u54C1\u724C\uFF1A", "Brand: "), h2(Highlight, { text: item.brand, keyword })) : null,
            // 单位不参与文字搜索，按原样展示，避免「亮了却搜不到」的错觉。
            item.unit ? h2("span", { className: "wbi-inline" }, h2(ui.Icon, { name: "unit", size: 11 }), tr(lang, "\u5355\u4F4D\uFF1A", "Unit: ") + item.unit) : null,
            item.location ? h2("span", { className: "wbi-inline" }, h2(ui.Icon, { name: "location", size: 11 }), tr(lang, "\u4F4D\u7F6E\uFF1A", "Location: "), h2(Highlight, { text: item.location, keyword })) : null
          ) : null,
          item.createTime || item.updateTime ? h2(
            "div",
            { className: "wbi-meta" },
            item.createTime ? h2("span", null, tr(lang, "\u521B\u5EFA ", "Created ") + props.date(item.createTime)) : null,
            item.updateTime ? h2("span", null, tr(lang, "\u66F4\u65B0 ", "Updated ") + props.date(item.updateTime)) : null
          ) : null
        ) : null,
        h2(Description, { text: item.remark, lang, bodyMode: props.bodyMode, Highlight, keyword }),
        images.length ? h2("div", { className: "wbi-images" }, shown.map(function(url, i) {
          return h2(
            "button",
            {
              key: i,
              type: "button",
              className: "wbi-image",
              "aria-label": tr(lang, "\u9884\u89C8\u56FE\u7247 ", "Preview image ") + (i + 1),
              title: tr(lang, "\u9884\u89C8\u56FE\u7247 ", "Preview image ") + (i + 1),
              onClick: function() {
                props.onPreview({ url, name: item.name });
              }
            },
            h2(ui.Icon, { name: "image" }),
            h2("img", { src: url, alt: item.name + " " + (i + 1), loading: "lazy", referrerPolicy: "no-referrer" })
          );
        }), images.length > 1 ? h2(ui.Button, {
          className: "wbi-btn wbi-btn-sm wbi-ghost wbi-more",
          "aria-expanded": gallery[0],
          "aria-label": tr(lang, "\u5C55\u5F00\u6216\u6536\u8D77\u7269\u54C1\u56FE\u7247", "Expand or collapse item images"),
          onClick: function() {
            gallery[1](!gallery[0]);
          }
        }, gallery[0] ? tr(lang, "\u6536\u8D77", "Collapse") : "+" + (images.length - 1)) : null) : null,
        !props.selectionMode ? h2(
          "div",
          { className: "wbi-actions" },
          h2(ui.Button, {
            icon: "pencil",
            iconOnly: true,
            "aria-label": tr(lang, "\u7F16\u8F91 ", "Edit ") + item.name,
            className: "wbi-btn wbi-btn-sm wbi-ghost",
            disabled: props.busy,
            onClick: function() {
              props.onEdit(item);
            }
          }, tr(lang, "\u7F16\u8F91", "Edit")),
          h2(ui.Button, {
            icon: "trash",
            iconOnly: true,
            "aria-label": tr(lang, "\u5220\u9664 ", "Delete ") + item.name,
            className: "wbi-btn wbi-btn-sm wbi-ghost wbi-danger",
            disabled: props.busy,
            onClick: function() {
              props.onDelete(item);
            }
          }, tr(lang, "\u5220\u9664", "Delete"))
        ) : null
      );
    }
    module2.exports = { StorageCard };
  }
});

// wb-shared:tag-filter
var require_tag_filter = __commonJS({
  "wb-shared:tag-filter"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] \u5BBF\u4E3B\u6CA1\u6709\u63D0\u4F9B\u5171\u4EAB\u5C42 window.__WB_SHARED__\uFF1Atag-filter \u65E0\u6CD5\u52A0\u8F7D");
    if (t.version !== 2) {
      throw new Error("[wb-shared] \u5171\u4EAB\u8868\u7248\u672C\u4E0D\u5339\u914D\uFF1A\u63D2\u4EF6\u9700\u8981 v2\uFF0C\u5BBF\u4E3B\u662F v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "tag-filter")) {
      throw new Error("[wb-shared] \u5BBF\u4E3B\u5171\u4EAB\u8868\u7F3A\u5C11\u6A21\u5757 tag-filter\uFF0C\u8868\u7248\u672C " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["tag-filter"];
  }
});

// packages/addons/storage/client/ui/tagfilter.cjs
var require_tagfilter = __commonJS({
  "packages/addons/storage/client/ui/tagfilter.cjs"(exports2, module2) {
    var React = require("react");
    var h2 = React.createElement;
    var ui = require_ui();
    var createTagFilter = require_tag_filter();
    module2.exports = createTagFilter({
      action: "storageTags.search",
      stopPropagation: true,
      classes: { root: "wbi-tagfilter", btn: "wbi-btn", btnOn: "wbi-tagon", menu: "wbi-tagmenu" },
      menuRole: "menu",
      enabled: function(props) {
        return props.enabled !== false;
      },
      // 已选标签可能不在当前页甚至不在当前搜索词里，按 id 补名字。
      names: { action: "storageTags.byIds" },
      text: function(props) {
        var lang = props.lang;
        return {
          label: ui.tr(lang, "\u6807\u7B7E\u7B5B\u9009", "Tag filter"),
          selected: ui.tr(lang, "\u5DF2\u9009", "Selected"),
          all: ui.tr(lang, "\u5168\u90E8\u6807\u7B7E", "All tags"),
          clear: ui.tr(lang, "\u6E05\u7A7A", "Clear"),
          searchPlaceholder: ui.tr(lang, "\u641C\u7D22\u6807\u7B7E\u540D\u79F0", "Search tag names"),
          empty: ui.tr(lang, "\u6682\u65E0\u6807\u7B7E", "No tags yet"),
          noMatch: ui.tr(lang, "\u6CA1\u6709\u5339\u914D\u7684\u6807\u7B7E", "No matching tags"),
          loading: ui.tr(lang, "\u52A0\u8F7D\u4E2D\u2026", "Loading\u2026"),
          noMore: ui.tr(lang, "\u6CA1\u6709\u66F4\u591A", "No more"),
          remove: ui.tr(lang, "\u79FB\u9664", "Remove")
        };
      },
      icon: function(props, name, size) {
        return h2(ui.Icon, { name, size });
      },
      caret: "\u25BE",
      mapPage: function(out, pageNumber) {
        var pages = out.pages || 0;
        var current = out.current || pageNumber;
        return { rows: out.records || [], total: out.total || 0, page: current, hasMore: current < pages };
      },
      renderSelected: function(ctx) {
        if (!ctx.ids.length) return null;
        return h2(
          "div",
          { className: "wbi-tagsel" },
          h2(
            "div",
            { className: "wbi-tagmenu-head" },
            h2("span", null, ctx.text.selected + " " + ctx.ids.length)
          ),
          h2(
            "div",
            { className: "wbi-tagsel-list" },
            ctx.ids.map(function(id) {
              return h2(
                "button",
                {
                  key: id,
                  type: "button",
                  className: "wbi-tagselitem",
                  title: ctx.text.remove,
                  onClick: function() {
                    ctx.toggle(id);
                  }
                },
                h2("span", { className: "wbi-tagnm" }, ctx.names[String(id)] || "#" + id),
                h2("span", { className: "wbi-tagx" }, "\xD7")
              );
            })
          )
        );
      }
    });
  }
});

// packages/addons/storage/client/ui/selection.cjs
var require_selection = __commonJS({
  "packages/addons/storage/client/ui/selection.cjs"(exports2, module2) {
    var React = require("react");
    var ui = require_ui();
    var h2 = ui.h;
    var tr = ui.tr;
    function useSelection(scope, rows, blocked) {
      var mode = React.useState(false), state = React.useState({ scope, ids: [] }), anchor = React.useRef(null);
      var ids = state[0].scope === scope ? state[0].ids : [];
      function set(next) {
        state[1]({ scope, ids: next });
      }
      function exit() {
        mode[1](false);
        set([]);
        anchor.current = null;
      }
      React.useEffect(function() {
        set([]);
        anchor.current = null;
      }, [scope]);
      React.useEffect(function() {
        function key(e) {
          if (e.key === "Escape" && !e.defaultPrevented && !blocked) exit();
        }
        document.addEventListener("keydown", key);
        return function() {
          document.removeEventListener("keydown", key);
        };
      }, [scope, blocked]);
      return {
        mode: mode[0],
        ids,
        exit,
        enter: function() {
          set([]);
          anchor.current = null;
          mode[1](true);
        },
        all: function() {
          if (!blocked) set(rows.map(function(r) {
            return r.id;
          }));
        },
        toggle: function(id, shift) {
          if (blocked) return;
          var next = new Set(ids), add = !next.has(id), range = [id];
          if (shift && anchor.current && anchor.current.scope === scope) {
            var a = rows.findIndex(function(r) {
              return r.id === anchor.current.id;
            });
            var b = rows.findIndex(function(r) {
              return r.id === id;
            });
            if (a >= 0 && b >= 0) range = rows.slice(Math.min(a, b), Math.max(a, b) + 1).map(function(r) {
              return r.id;
            });
          }
          range.forEach(function(v) {
            if (add) next.add(v);
            else next.delete(v);
          });
          anchor.current = { scope, id };
          set(Array.from(next));
        }
      };
    }
    function SelectionBar(p) {
      return h2(
        "div",
        { className: "wbi-selbar", role: "toolbar", "aria-label": tr(p.lang, "\u6279\u91CF\u64CD\u4F5C", "Bulk actions") },
        h2("span", { role: "status" }, tr(p.lang, "\u5DF2\u9009 ", "Selected ") + p.selection.ids.length),
        h2(ui.Button, { className: "wbi-btn wbi-btn-sm", disabled: p.busy || p.loading, onClick: p.selection.all }, tr(p.lang, "\u5168\u9009\u672C\u9875", "Select page")),
        h2(ui.Button, { className: "wbi-btn wbi-btn-sm", disabled: p.busy, onClick: p.selection.exit }, tr(p.lang, "\u9000\u51FA", "Exit")),
        h2("div", { className: "wbi-bulk-actions" }, p.children)
      );
    }
    function DeleteConfirmation(p) {
      return h2(
        ui.Modal,
        { title: tr(p.lang, "\u6279\u91CF\u5220\u9664\u7269\u54C1", "Delete selected items"), onClose: p.busy ? null : p.onClose },
        h2(ui.ErrorBox, { error: p.error }),
        h2("p", null, tr(p.lang, "\u5C06\u8F6F\u5220\u9664\u4EE5\u4E0B\u7269\u54C1\u3002\u5171 ", "Soft-delete these items. Total: ") + p.items.length + tr(p.lang, " \u6761", " items")),
        h2("ul", null, p.items.slice(0, 10).map(function(item) {
          return h2("li", { key: item.id }, item.name);
        })),
        p.items.length > 10 ? h2("p", null, tr(p.lang, "\u4EC5\u5C55\u793A\u524D 10 \u6761", "Showing first 10 items")) : null,
        h2("p", { className: "wbi-muted" }, tr(p.lang, "\u6807\u7B7E\u53EF\u7528\u65F6\u540C\u65F6\u79FB\u9664\u5173\u8054\uFF0C\u4E0D\u53EF\u7528\u65F6\u4FDD\u7559\u3002", "Tag links are removed when tags are available, otherwise preserved.")),
        h2(
          "div",
          { className: "wbi-formfoot" },
          h2(ui.Button, { className: "wbi-btn wbi-btn-sm", disabled: p.busy, onClick: p.onClose }, tr(p.lang, "\u53D6\u6D88", "Cancel")),
          h2(ui.Button, { className: "wbi-btn wbi-btn-sm wbi-danger", disabled: p.busy, onClick: p.onConfirm }, p.busy ? tr(p.lang, "\u5220\u9664\u4E2D\u2026", "Deleting\u2026") : tr(p.lang, "\u786E\u8BA4\u5220\u9664", "Confirm delete"))
        )
      );
    }
    module2.exports = { useSelection, SelectionBar, DeleteConfirmation };
  }
});

// packages/addons/storage/client/views/records.cjs
var require_records = __commonJS({
  "packages/addons/storage/client/views/records.cjs"(exports2, module2) {
    var DS = require_dropdown_select();
    var React = require("react");
    var ui = require_ui();
    var Editor = require_editor().Editor;
    var h2 = ui.h;
    var tr = ui.tr;
    var StorageCard = require_card().StorageCard;
    var TagFilter = require_tagfilter();
    var selection = require_selection();
    function Records(props) {
      var api = props.api, lang = props.lang;
      var items = React.useState(null), error = React.useState(null), loading = React.useState(true), query = React.useState(""), text = React.useState(""), page = React.useState(1), size = React.useState(12), sort = React.useState("update_time"), order = React.useState("desc"), tick = React.useState(0), editing = React.useState(null), deleting = React.useState(null), preview = React.useState(null), busy = React.useState(false), caps = React.useState(false), ready = React.useState(false), confirmDelete = React.useState(true), tagIds = React.useState([]), bulk = React.useState(null), bulkError = React.useState(null), notice = React.useState(""), pending = React.useRef(false), bodyMode = React.useState("markdown");
      var scope = JSON.stringify([query[0], text[0], page[0], size[0], sort[0], order[0], tagIds[0].join(","), tick[0]]);
      var rows = items[0] && items[0].scope === scope ? items[0].records : [];
      var selected = selection.useSelection(scope, rows, busy[0] || !!bulk[0]);
      function deleteSelected() {
        if (pending.current || !bulk[0] || !bulk[0].length) return;
        pending.current = true;
        busy[1](true);
        bulkError[1](null);
        ui.call(api, "storage.bulkDelete", { ids: bulk[0].map(function(r) {
          return r.id;
        }) }).then(function(r) {
          bulk[1](null);
          selected.exit();
          notice[1](tr(lang, "\u5DF2\u5220\u9664 ", "Deleted ") + r.deleted + tr(lang, " \u6761\uFF0C\u8DF3\u8FC7 ", " items; skipped ") + r.skipped);
          refresh();
        }).catch(bulkError[1]).finally(function() {
          pending.current = false;
          busy[1](false);
        });
      }
      React.useEffect(
        function() {
          var active = true;
          Promise.all([ui.call(api, "wb.configCenterGet", { domain: "wb-addon-storage" }), ui.call(api, "storage.capabilities")]).then(function(r) {
            if (!active) return;
            var v = r[0].values || {};
            size[1](v["list.pageSize"] || 12);
            sort[1](v["list.sortColumn"] || "update_time");
            order[1](v["list.sortOrder"] || "desc");
            confirmDelete[1](v["ui.confirmDelete"] !== false);
            caps[1](!!r[1].tags);
            bodyMode[1](v["ui.bodyMode"] === "text" ? "text" : "markdown");
          }).catch(function(e) {
            if (active) error[1](e);
          }).finally(function() {
            if (active) ready[1](true);
          });
          return function() {
            active = false;
          };
        },
        [api]
      );
      React.useEffect(
        function() {
          var t = setTimeout(function() {
            text[1](query[0]);
            page[1](1);
          }, 250);
          return function() {
            clearTimeout(t);
          };
        },
        [query[0]]
      );
      React.useEffect(
        function() {
          if (!ready[0] || query[0] !== text[0]) return;
          var active = true;
          loading[1](true);
          error[1](null);
          var args = { text: text[0], pageNumber: page[0], pageSize: size[0], sortColumn: sort[0], sortOrder: order[0] };
          if (tagIds[0].length) args.tagIds = tagIds[0];
          ui.call(api, "storage.list", args).then(function(r) {
            if (!active) return;
            if (page[0] > Math.max(1, r.pages || 1)) {
              page[1](Math.max(1, r.pages || 1));
              return;
            }
            items[1](Object.assign({}, r, { scope }));
          }).catch(function(e) {
            if (active) error[1](e);
          }).finally(function() {
            if (active) loading[1](false);
          });
          return function() {
            active = false;
          };
        },
        [api, ready[0], scope]
      );
      function refresh() {
        tick[1](function(n) {
          return n + 1;
        });
      }
      function remove(item) {
        busy[1](true);
        ui.call(api, "storage.delete", { id: item.id }).then(function() {
          deleting[1](null);
          refresh();
        }).catch(error[1]).finally(function() {
          busy[1](false);
        });
      }
      function date(v) {
        return v ? String(v).replace("T", " ").slice(0, 19) : "\u2014";
      }
      var data = items[0], pages = Math.max(1, data && data.pages || 1);
      return h2(
        "div",
        { className: "wbi-root" },
        h2(
          "div",
          { className: "wbi-row" },
          h2("h2", null, h2(ui.Icon, { name: "box", size: 16 }), tr(lang, "\u50A8\u7269", "Storage")),
          h2("span", { className: "wbi-muted" }, tr(lang, "\u8BB0\u5F55\u7269\u54C1\u3001\u5E93\u5B58\u4E0E\u5B58\u653E\u5907\u6CE8", "Track items, stock and notes")),
          h2("span", { className: "wbi-grow" }),
          h2(ui.Button, {
            icon: "check",
            className: "wbi-btn wbi-btn-sm",
            disabled: busy[0] || !!bulk[0],
            onClick: selected.mode ? selected.exit : selected.enter
          }, selected.mode ? tr(lang, "\u53D6\u6D88\u9009\u62E9", "Cancel selection") : tr(lang, "\u9009\u62E9", "Select")),
          h2(
            ui.Button,
            {
              icon: "plus",
              className: "wbi-btn wbi-primary",
              disabled: selected.mode || busy[0],
              onClick: function() {
                editing[1]({});
              }
            },
            tr(lang, "\u65B0\u589E\u7269\u54C1", "New item")
          )
        ),
        h2(
          "div",
          { className: "wbi-toolbar" },
          h2("input", {
            type: "search",
            value: query[0],
            placeholder: tr(lang, "\u641C\u7D22\u540D\u79F0\u3001\u54C1\u724C\u3001\u4F4D\u7F6E\u6216\u5907\u6CE8", "Search name, brand, location or notes"),
            "aria-label": tr(lang, "\u641C\u7D22\u7269\u54C1", "Search inventory"),
            onChange: function(e) {
              query[1](e.target.value);
            }
          }),
          h2(
            DS.Select,
            {
              "aria-label": tr(lang, "\u6392\u5E8F\u5B57\u6BB5", "Sort field"),
              value: sort[0],
              onChange: function(e) {
                sort[1](e.target.value);
                page[1](1);
              }
            },
            [
              ["update_time", "\u6700\u8FD1\u66F4\u65B0", "Updated"],
              ["create_time", "\u521B\u5EFA\u65F6\u95F4", "Created"],
              ["name", "\u540D\u79F0", "Name"],
              ["brand", "\u54C1\u724C", "Brand"],
              ["stock", "\u5E93\u5B58\u6587\u672C", "Stock text"],
              ["location", "\u4F4D\u7F6E", "Location"]
            ].map(function(o) {
              return h2("option", { key: o[0], value: o[0] }, tr(lang, o[1], o[2]));
            })
          ),
          h2(
            ui.Button,
            {
              icon: "sort",
              onClick: function() {
                order[1](order[0] === "desc" ? "asc" : "desc");
                page[1](1);
              }
            },
            order[0] === "desc" ? tr(lang, "\u964D\u5E8F \u2193", "Descending \u2193") : tr(lang, "\u5347\u5E8F \u2191", "Ascending \u2191")
          ),
          h2(ui.Button, { icon: "refresh", onClick: refresh, disabled: loading[0] }, tr(lang, "\u5237\u65B0", "Refresh")),
          h2(TagFilter, {
            api,
            lang,
            enabled: caps[0],
            ids: tagIds[0],
            reloadKey: tick[0],
            onChange: function(next) {
              tagIds[1](next);
              page[1](1);
            }
          })
        ),
        selected.mode ? h2("p", { className: "wbi-muted" }, tr(
          lang,
          "\u4EC5\u9009\u62E9\u5F53\u524D\u9875\uFF1B\u641C\u7D22\u3001\u7B5B\u9009\u3001\u6392\u5E8F\u3001\u7FFB\u9875\u6216\u5237\u65B0\u4F1A\u6E05\u7A7A\u9009\u62E9\u3002Shift+\u70B9\u51FB\u8FDE\u9009\uFF0CEsc\u9000\u51FA\u3002",
          "Current page only. Search, filters, sorting, paging or refresh clear selection. Shift-click selects a range; Esc exits."
        )) : null,
        notice[0] ? h2("p", { role: "status" }, notice[0]) : null,
        h2(ui.ErrorBox, { error: error[0] }),
        loading[0] ? h2(ui.Skeleton, { lang }) : null,
        !loading[0] && !error[0] && data && !data.records.length ? h2(
          "div",
          { className: "wbi-empty" },
          h2(ui.Icon, { name: "empty", size: 48 }),
          text[0] || tagIds[0].length ? tr(lang, "\u6CA1\u6709\u5339\u914D\u7684\u7269\u54C1\uFF0C\u8BD5\u8BD5\u5176\u4ED6\u641C\u7D22\u6761\u4EF6", "No matching items. Try another filter.") : tr(lang, "\u8FD8\u6CA1\u6709\u7269\u54C1\uFF0C\u70B9\u51FB\u201C\u65B0\u589E\u7269\u54C1\u201D\u5F00\u59CB\u8BB0\u5F55", "No items yet. Add your first item.")
        ) : null,
        h2(
          "div",
          { className: "wbi-grid", "aria-busy": loading[0] },
          !loading[0] && !error[0] && data ? rows.map(function(item) {
            return h2(StorageCard, {
              key: item.id,
              item,
              lang,
              bodyMode: bodyMode[0],
              caps: caps[0],
              busy: busy[0] || !!bulk[0],
              date,
              keyword: String(text[0] || "").trim(),
              selectionMode: selected.mode,
              checked: selected.ids.includes(item.id),
              onCheck: selected.toggle,
              onTag: function(t) {
                tagIds[1]([String(t.id)]);
                page[1](1);
              },
              onPreview: preview[1],
              onEdit: editing[1],
              onDelete: function(v) {
                if (confirmDelete[0]) deleting[1](v);
                else remove(v);
              }
            });
          }) : null
        ),
        data ? h2(
          "div",
          { className: "wbi-pager" },
          h2(
            "span",
            { className: "wbi-muted" },
            data.total + tr(lang, " \u6761\u7269\u54C1 \xB7 ", " items \xB7 ") + page[0] + " / " + pages
          ),
          h2(
            ui.Button,
            {
              disabled: page[0] <= 1 || loading[0],
              onClick: function() {
                page[1](page[0] - 1);
              }
            },
            tr(lang, "\u4E0A\u4E00\u9875", "Previous")
          ),
          h2(
            ui.Button,
            {
              disabled: page[0] >= pages || loading[0],
              onClick: function() {
                page[1](page[0] + 1);
              }
            },
            tr(lang, "\u4E0B\u4E00\u9875", "Next")
          ),
          h2(
            DS.Select,
            {
              "aria-label": tr(lang, "\u6BCF\u9875\u6761\u6570", "Page size"),
              value: size[0],
              onChange: function(e) {
                size[1](Number(e.target.value));
                page[1](1);
              }
            },
            Array.from(/* @__PURE__ */ new Set([4, 12, 24, 50, size[0]])).sort(function(a, b) {
              return a - b;
            }).map(function(n) {
              return h2("option", { key: n, value: n }, n + tr(lang, " / \u9875", " / page"));
            })
          )
        ) : null,
        selected.mode ? h2(
          selection.SelectionBar,
          { selection: selected, lang, busy: busy[0] || !!bulk[0], loading: loading[0] },
          h2(ui.Button, {
            className: "wbi-btn wbi-btn-sm wbi-danger",
            disabled: !selected.ids.length || loading[0] || busy[0] || !!bulk[0],
            onClick: function() {
              bulkError[1](null);
              bulk[1](rows.filter(function(r) {
                return selected.ids.includes(r.id);
              }).map(function(r) {
                return { id: r.id, name: r.name };
              }));
            }
          }, tr(lang, "\u5220\u9664", "Delete"))
        ) : null,
        bulk[0] ? h2(selection.DeleteConfirmation, {
          items: bulk[0],
          lang,
          busy: busy[0],
          error: bulkError[0],
          onClose: function() {
            bulk[1](null);
          },
          onConfirm: deleteSelected
        }) : null,
        editing[0] ? h2(Editor, {
          api,
          lang,
          item: editing[0],
          tagsEnabled: caps[0],
          onClose: function() {
            editing[1](null);
          },
          onSaved: function() {
            editing[1](null);
            refresh();
          }
        }) : null,
        deleting[0] ? h2(
          ui.Modal,
          {
            title: tr(lang, "\u5220\u9664\u7269\u54C1", "Delete item"),
            onClose: busy[0] ? null : function() {
              deleting[1](null);
            }
          },
          h2(ui.ErrorBox, { error: error[0] }),
          h2(
            "p",
            null,
            tr(lang, "\u786E\u8BA4\u5220\u9664\u300C", "Delete \u201C") + deleting[0].name + tr(lang, "\u300D\uFF1F\u5C06\u8F6F\u5220\u9664\u8BB0\u5F55\u5E76\u79FB\u9664\u6807\u7B7E\u5173\u8054\u3002", "\u201D? This soft-deletes the record and removes tag links.")
          ),
          h2(
            "div",
            { className: "wbi-formfoot" },
            h2(
              ui.Button,
              {
                disabled: busy[0],
                onClick: function() {
                  deleting[1](null);
                }
              },
              tr(lang, "\u53D6\u6D88", "Cancel")
            ),
            h2(
              ui.Button,
              {
                disabled: busy[0],
                className: "wbi-btn wbi-danger",
                onClick: function() {
                  remove(deleting[0]);
                }
              },
              busy[0] ? tr(lang, "\u5220\u9664\u4E2D\u2026", "Deleting\u2026") : tr(lang, "\u786E\u8BA4\u5220\u9664", "Confirm delete")
            )
          )
        ) : null,
        preview[0] ? h2(
          ui.Modal,
          {
            title: preview[0].name,
            onClose: function() {
              preview[1](null);
            }
          },
          h2("img", {
            className: "wbi-preview",
            src: preview[0].url,
            alt: preview[0].name,
            referrerPolicy: "no-referrer"
          }),
          h2(
            "a",
            { href: preview[0].url, target: "_blank", rel: "noopener noreferrer" },
            tr(lang, "\u6253\u5F00\u539F\u56FE", "Open original")
          )
        ) : null
      );
    }
    module2.exports = { Records, StorageCard };
  }
});

// packages/addons/storage/client/client.src.cjs
var host = window.__WB_HOST__;
if (host) {
  let tabIcon2 = function(name) {
    return function StorageTabIcon() {
      return h(Icon2, { name, size: 14 });
    };
  };
  tabIcon = tabIcon2;
  styleId = "wb-addon-storage-style";
  if (!document.getElementById(styleId)) {
    style = document.createElement("style");
    style.id = styleId;
    style.textContent = require_styles();
    document.head.appendChild(style);
  }
  h = require("react").createElement, icons = require_icons2(), Icon2 = icons.Icon, GLYPHS = icons.ICONS;
  host.registerAddon({
    id: "wb-addon-storage",
    version: "1.7.11",
    icon: GLYPHS["stock"],
    views: [
      { id: "stats", icon: tabIcon2("chart"), title: { zh: "\u7EDF\u8BA1", en: "Statistics" }, component: require_stats().Stats },
      { id: "storage", icon: tabIcon2("list"), title: { zh: "\u8BB0\u5F55", en: "Records" }, component: require_records().Records }
    ]
  });
} else console.error("[wb-addon-storage] Missing workbench host");
var styleId;
var style;
var h;
var icons;
var Icon2;
var GLYPHS;
var tabIcon;
module.exports = { name: "dsh-workbench-storage", inject: [], apply: function() {
} };
    return module.exports;
  },
});
