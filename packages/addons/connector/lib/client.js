// 由 scripts/build/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-connector",
  factory: function (require) {
    var module = { exports: {} };
    var exports = module.exports;
"use strict";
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

// wb-shared:density-layout
var require_density_layout = __commonJS({
  "wb-shared:density-layout"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：density-layout 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "density-layout")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 density-layout，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["density-layout"];
  }
});

// packages/addons/lib/icon-label.cjs
var require_icon_label = __commonJS({
  "packages/addons/lib/icon-label.cjs"(exports2, module2) {
    "use strict";
    var VISUALLY_HIDDEN = "position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap";
    module2.exports = function iconLabel(h, Icon2, text, options) {
      var opts = options || {};
      var cls = "wb-icon-label" + (opts.short ? " wb-icon-label-short" : "") + (Icon2 ? "" : " wb-icon-label-fallback");
      return h(
        "span",
        { className: cls, title: typeof text === "string" ? text : void 0 },
        Icon2 ? h(Icon2, { size: 14, strokeWidth: 2, "aria-hidden": true, focusable: false }) : null,
        h("span", { className: "wb-icon-label-text" }, text)
      );
    };
    module2.exports.styles = ".wb-icon-label{display:inline-flex;align-items:center;gap:5px;max-width:100%;vertical-align:middle;text-align:start}.wb-icon-label>svg{flex:none}.wb-icon-label>span{min-width:0;overflow-wrap:anywhere}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{" + VISUALLY_HIDDEN + "}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}";
  }
});

// packages/addons/lib/icons.cjs
var require_icons = __commonJS({
  "packages/addons/lib/icons.cjs"(exports2, module2) {
    "use strict";
    var h = require("react").createElement;
    function create(prefix, glyphs, options) {
      var opts = options || {};
      var ICONS = Object.assign({}, glyphs);
      function Icon2(props) {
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
        return h(C, attrs);
      }
      var set = { ICONS, Icon: Icon2 };
      set.label = function(name, text, options2) {
        return require_icon_label()(h, function NamedIcon(props) {
          return h(Icon2, Object.assign({ name }, props));
        }, text, options2);
      };
      if (opts.tabIcon) {
        set.tabIcon = function(name) {
          return function TabIcon() {
            return h(Icon2, { name, size: 14 });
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/activity.mjs
var activity_exports = {};
__export(activity_exports, {
  __iconData: () => __iconData,
  default: () => Activity
});
var __iconData, Activity;
var init_activity = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/activity.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "activity",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2",
            key: "169zse"
          }
        ]
      ]
    };
    __iconData.node;
    Activity = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData2,
  default: () => Database
});
var __iconData2, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData2.node;
    Database = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs
var __iconData3, RotateCcwClock;
var init_rotate_ccw_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "rotate-ccw-clock",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
        ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
      ],
      aliases: ["history"]
    };
    __iconData3.node;
    RotateCcwClock = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/history.mjs
var history_exports = {};
__export(history_exports, {
  default: () => RotateCcwClock
});
var init_history = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/history.mjs"() {
    init_rotate_ccw_clock();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/inbox.mjs
var inbox_exports = {};
__export(inbox_exports, {
  __iconData: () => __iconData4,
  default: () => Inbox
});
var __iconData4, Inbox;
var init_inbox = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/inbox.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "inbox",
      size: 24,
      node: [
        ["polyline", { points: "22 12 16 12 14 15 10 15 8 12 2 12", key: "o97t9d" }],
        [
          "path",
          {
            d: "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z",
            key: "oot6mr"
          }
        ]
      ]
    };
    __iconData4.node;
    Inbox = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData5,
  default: () => List
});
var __iconData5, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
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
    __iconData5.node;
    List = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rss.mjs
var rss_exports = {};
__export(rss_exports, {
  __iconData: () => __iconData6,
  default: () => Rss
});
var __iconData6, Rss;
var init_rss = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rss.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "rss",
      size: 24,
      node: [
        ["path", { d: "M4 11a9 9 0 0 1 9 9", key: "pv89mb" }],
        ["path", { d: "M4 4a16 16 0 0 1 16 16", key: "k0647b" }],
        ["circle", { cx: "5", cy: "19", r: "1", key: "bfqh0e" }]
      ]
    };
    __iconData6.node;
    Rss = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
var sliders_horizontal_exports = {};
__export(sliders_horizontal_exports, {
  __iconData: () => __iconData7,
  default: () => SlidersHorizontal
});
var __iconData7, SlidersHorizontal;
var init_sliders_horizontal = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "sliders-horizontal",
      size: 24,
      node: [
        ["path", { d: "M10 5H3", key: "1qgfaw" }],
        ["path", { d: "M12 19H3", key: "yhmn1j" }],
        ["path", { d: "M14 3v4", key: "1sua03" }],
        ["path", { d: "M16 17v4", key: "1q0r14" }],
        ["path", { d: "M21 12h-9", key: "1o4lsq" }],
        ["path", { d: "M21 19h-5", key: "1rlt1p" }],
        ["path", { d: "M21 5h-7", key: "1oszz2" }],
        ["path", { d: "M8 10v4", key: "tgpxqk" }],
        ["path", { d: "M8 12H3", key: "a7s4jb" }]
      ]
    };
    __iconData7.node;
    SlidersHorizontal = createLucideIcon(__iconData7);
  }
});

// packages/addons/connector/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/connector/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbc", {
      "activity": (init_activity(), __toCommonJS(activity_exports)).default,
      "database": (init_database(), __toCommonJS(database_exports)).default,
      "history": (init_history(), __toCommonJS(history_exports)).default,
      "inbox": (init_inbox(), __toCommonJS(inbox_exports)).default,
      "list": (init_list(), __toCommonJS(list_exports)).default,
      "rss": (init_rss(), __toCommonJS(rss_exports)).default,
      "sliders-horizontal": (init_sliders_horizontal(), __toCommonJS(sliders_horizontal_exports)).default
    });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
  }
});

// wb-shared:number-field
var require_number_field = __commonJS({
  "wb-shared:number-field"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：number-field 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "number-field")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 number-field，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["number-field"];
  }
});

// wb-shared:dropdown-select
var require_dropdown_select = __commonJS({
  "wb-shared:dropdown-select"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：dropdown-select 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "dropdown-select")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 dropdown-select，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["dropdown-select"];
  }
});

// wb-shared:card-list
var require_card_list = __commonJS({
  "wb-shared:card-list"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：card-list 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "card-list")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 card-list，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["card-list"];
  }
});

// packages/addons/lib/skeleton.cjs
var require_skeleton = __commonJS({
  "packages/addons/lib/skeleton.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    module2.exports = function createSkeleton(options) {
      var opts = options || {};
      var prefix = opts.prefix;
      var text = opts.text || function(lang) {
        return lang === "en" ? "Loading…" : "读取中…";
      };
      return function Skeleton(props) {
        var label = props.label || text(props.lang);
        return h(
          "div",
          { className: prefix + "-root " + prefix + "-grid " + prefix + "-skeleton", role: "status", "aria-label": label, "aria-busy": true },
          h("span", { className: prefix + "-sr" }, label),
          [0, 1, 2].map(function(i) {
            return h(
              "div",
              { key: i, className: prefix + "-card " + prefix + "-skeleton-card", "aria-hidden": true },
              h("div", { className: prefix + "-sk" }),
              h("div", { className: prefix + "-sk" }),
              h("div", { className: prefix + "-sk" })
            );
          })
        );
      };
    };
  }
});

// packages/addons/lib/state-panel.cjs
var require_state_panel = __commonJS({
  "packages/addons/lib/state-panel.cjs"(exports2, module2) {
    "use strict";
    var createSkeleton = require_skeleton();
    var STYLES = [
      ".wbstate{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;min-height:0;padding:32px 20px;text-align:center;color:var(--wb-muted)}",
      ".wbstate-title{font-size:14px;font-weight:600;color:var(--wb-text);line-height:1.4}",
      ".wbstate-desc{max-width:280px;font-size:12.5px;line-height:1.55;overflow-wrap:anywhere}",
      ".wbstate-acts{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:6px}",
      // 动作：视觉 36、命中 40（§7），主操作用强调色填充。
      ".wbstate-act{min-height:40px;padding:0 16px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer}",
      ".wbstate-act:hover,.wbstate-act:focus-visible{border-color:var(--wb-border);outline:0;box-shadow:inset 0 0 0 2px var(--wb-accent)}",
      '.wbstate-act[data-primary="1"]{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-card)}',
      // 错误态：标题用危险色，说明保持弱化，避免整屏通红。
      ".wbstate[data-kind=error] .wbstate-title{color:var(--wb-danger)}",
      // 离线/锁定：标题带一个状态点，和顶栏状态点的语义对齐。
      ".wbstate[data-kind=offline] .wbstate-title,.wbstate[data-kind=locked] .wbstate-title{display:inline-flex;align-items:center;gap:6px}",
      ".wbstate-dot{width:8px;height:8px;border-radius:50%;background:var(--wb-warn)}",
      ".wbstate[data-kind=locked] .wbstate-dot{background:var(--wb-muted)}",
      // 列表内空态：虚线卡片 + 更轻的字重，和周围卡片同宽，不把整屏顶成一大块空白。
      ".wbstate-inline{padding:18px 14px;gap:4px;border:1px dashed var(--wb-line);border-radius:10px;background:color-mix(in oklab,var(--wb-card) 55%,transparent)}",
      ".wbstate-inline .wbstate-title{font-size:12.5px;font-weight:500;color:var(--wb-muted)}",
      ".wbstate-inline .wbstate-desc{max-width:none;font-size:12px}",
      ".wbstate-inline .wbstate-acts{margin-top:2px}",
      // 图标由调用方给节点（lucide 各插件自己 require），共享件只负责尺寸与颜色。
      ".wbstate-icon{display:inline-flex;align-items:center;justify-content:center;color:var(--wb-muted);margin-bottom:2px}"
    ].join("\n");
    var TEXT = {
      empty: { title: { zh: "还没有内容", en: "Nothing here" }, desc: { zh: "", en: "" }, action: { zh: "新建", en: "Create" } },
      error: { title: { zh: "加载失败", en: "Couldn't load" }, desc: { zh: "网络似乎不太稳定，稍后再试。", en: "The network looks unstable. Try again." }, action: { zh: "重试", en: "Retry" } },
      offline: { title: { zh: "当前离线", en: "Offline" }, desc: { zh: "恢复网络后会自动继续。", en: "It will resume when you're back online." }, action: { zh: "重试", en: "Retry" } },
      locked: { title: { zh: "内容已锁定", en: "Locked" }, desc: { zh: "解锁后才能查看。", en: "Unlock to view." }, action: { zh: "解锁", en: "Unlock" } },
      skeleton: { title: { zh: "读取中", en: "Loading" }, desc: { zh: "", en: "" }, action: { zh: "", en: "" } }
    };
    var KINDS = { empty: true, error: true, offline: true, locked: true, skeleton: true };
    var SKELETONS = {};
    function skeletonFor(prefix) {
      var name = prefix || "wbsp";
      if (!SKELETONS[name]) {
        SKELETONS[name] = createSkeleton({
          prefix: name,
          text: function(lang) {
            return lang === "en" ? "Loading…" : "读取中…";
          }
        });
      }
      return SKELETONS[name];
    }
    function StatePanel(props) {
      var h = props.h;
      var kind = KINDS[props.kind] ? props.kind : "empty";
      var lang = props.lang === "en" ? "en" : "zh";
      var inline = props.inline === true || props.inline === "1";
      var baseClass = "wbstate" + (inline ? " wbstate-inline" : "") + (props.className ? " " + props.className : "");
      var pack = TEXT[kind];
      var title = props.title !== void 0 && props.title !== null ? props.title : pack.title[lang];
      var description = props.description !== void 0 && props.description !== null ? props.description : pack.desc[lang];
      if (kind === "skeleton") {
        var Skeleton = skeletonFor(props.prefix);
        return h("div", {
          className: baseClass,
          "data-kind": "skeleton",
          "data-inline": inline ? "1" : "0",
          role: "status",
          "aria-busy": true,
          "aria-label": props.label || title
        }, h(Skeleton, { lang, label: props.label || title }));
      }
      var actions = [];
      var given = Array.isArray(props.actions) ? props.actions : props.actions ? [props.actions] : [];
      given = given.filter(Boolean);
      if (given.length) {
        actions = given;
      } else if (kind === "error" || kind === "offline") {
        var retry = props.onRetry || props.onAction;
        if (typeof retry === "function") {
          actions.push(h("button", {
            key: "retry",
            type: "button",
            className: "wbstate-act",
            "data-primary": "1",
            onClick: retry
          }, props.retryLabel || pack.action[lang]));
        }
      } else {
        if (props.action) actions.push(props.action);
        else if (typeof props.onAction === "function") {
          actions.push(h("button", {
            key: "act",
            type: "button",
            className: "wbstate-act",
            "data-primary": "1",
            onClick: props.onAction
          }, props.actionLabel || pack.action[lang]));
        }
      }
      return h("div", {
        className: baseClass,
        "data-kind": kind,
        "data-inline": inline ? "1" : "0",
        role: kind === "error" ? "alert" : "status"
      }, [
        props.icon ? h("div", { className: "wbstate-icon", key: "icon", "aria-hidden": "true" }, props.icon) : null,
        h(
          "div",
          { className: "wbstate-title", key: "title" },
          kind === "offline" || kind === "locked" ? [h("span", { className: "wbstate-dot", key: "dot", "aria-hidden": "true" }), title] : title
        ),
        description ? h("div", { className: "wbstate-desc", key: "desc" }, description) : null,
        actions.length ? h("div", { className: "wbstate-acts", key: "acts" }, actions) : null,
        props.children || null
      ]);
    }
    module2.exports = {
      styles: STYLES,
      KINDS,
      TEXT,
      skeletonFor,
      StatePanel
    };
  }
});

// wb-shared:panel-host
var require_panel_host = __commonJS({
  "wb-shared:panel-host"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：panel-host 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "panel-host")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 panel-host，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["panel-host"];
  }
});

// wb-shared:sticky-bar
var require_sticky_bar = __commonJS({
  "wb-shared:sticky-bar"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：sticky-bar 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "sticky-bar")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 sticky-bar，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["sticky-bar"];
  }
});

// wb-shared:overlay
var require_overlay = __commonJS({
  "wb-shared:overlay"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：overlay 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "overlay")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 overlay，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["overlay"];
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var chevron_right_exports = {};
__export(chevron_right_exports, {
  __iconData: () => __iconData8,
  default: () => ChevronRight
});
var __iconData8, ChevronRight;
var init_chevron_right = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "chevron-right",
      size: 24,
      node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
    };
    __iconData8.node;
    ChevronRight = createLucideIcon(__iconData8);
  }
});

// packages/addons/lib/disclosure-styles.cjs
var require_disclosure_styles = __commonJS({
  "packages/addons/lib/disclosure-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wb-disc{min-width:0;border:0;padding:0;margin:0}",
      // 原生 details/summary 保留键盘与无障碍语义，这里只接管观感：去掉默认三角并铺满整行。
      // 只保留纵向负外边距：横向 -8px/-2px 会让折叠头比父容器宽 10px，父级一旦声明
      // overflow:auto（统计页、面板正文这类滚动容器），就凭空多出一条横向滚动条。
      ".wb-disc>summary{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:12.5px;font-weight:600;line-height:1.6;color:inherit;user-select:none;list-style:none;padding:2px 8px 2px 2px;margin:-2px 0;border-radius:7px;box-sizing:border-box;max-width:100%}",
      ".wb-disc>summary::-webkit-details-marker{display:none}",
      '.wb-disc>summary::marker{content:""}',
      ".wb-disc>summary:hover{background:color-mix(in oklab,currentColor 6%,transparent)}",
      ".wb-disc>summary:focus-visible{outline:2px solid var(--wb-accent,var(--dsw-alias-brand-primary,Highlight));outline-offset:2px}",
      ".wb-disc-chev{flex:0 0 auto;width:14px;height:14px;transition:transform 160ms ease}",
      ".wb-disc[open]>summary .wb-disc-chev{transform:rotate(90deg)}",
      ".wb-disc-title{min-width:0;overflow-wrap:anywhere}",
      ".wb-disc-meta{font-weight:400;font-size:12px;color:var(--wb-muted,var(--dsw-alias-label-tertiary,GrayText))}",
      // 说明较长时改成两行：标题独占一行，口径说明落在标题下方并与标题左对齐。
      // 只在调用方显式传 stacked 时生效，别的折叠面板仍是一行紧凑头。
      '.wb-disc-stacked>summary{display:grid;grid-template-columns:14px minmax(0,1fr);grid-template-areas:"chev title" ". meta";column-gap:6px;row-gap:2px;align-items:center}',
      ".wb-disc-stacked .wb-disc-chev{grid-area:chev}",
      ".wb-disc-stacked .wb-disc-title{grid-area:title}",
      ".wb-disc-stacked .wb-disc-meta{grid-area:meta;line-height:1.5;overflow-wrap:anywhere}",
      ".wb-disc-body{margin-top:8px;min-width:0;animation:wb-disc-in 160ms ease}",
      "@keyframes wb-disc-in{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:none}}",
      "@media(prefers-reduced-motion:reduce){.wb-disc-chev{transition:none}.wb-disc-body{animation:none}}"
    ].join("\n");
  }
});

// packages/addons/lib/disclosure.cjs
var require_disclosure = __commonJS({
  "packages/addons/lib/disclosure.cjs"(exports2, module2) {
    "use strict";
    var ChevronRight2 = (init_chevron_right(), __toCommonJS(chevron_right_exports)).default;
    function createDisclosure(React) {
      var h = React.createElement;
      function Disclosure(props) {
        var cls = "wb-disc" + (props.stacked ? " wb-disc-stacked" : "") + (props.className ? " " + props.className : "");
        var attrs = Object.assign({ className: cls }, props.attrs || {});
        if (props.open !== void 0) attrs.open = !!props.open;
        else if (props.defaultOpen !== void 0) attrs.open = !!props.defaultOpen;
        if (props.onToggle) attrs.onToggle = props.onToggle;
        return h(
          "details",
          attrs,
          h(
            "summary",
            null,
            h(ChevronRight2, { className: "wb-disc-chev", "aria-hidden": true, focusable: false }),
            h("span", { className: "wb-disc-title" }, props.title),
            props.meta != null && props.meta !== "" ? h("span", { className: "wb-disc-meta" }, props.meta) : null
          ),
          h("div", { className: "wb-disc-body" }, props.children)
        );
      }
      return { Disclosure, css: require_disclosure_styles() };
    }
    module2.exports = { createDisclosure, css: require_disclosure_styles() };
  }
});

// packages/addons/lib/section-fold.cjs
var require_section_fold = __commonJS({
  "packages/addons/lib/section-fold.cjs"(exports2, module2) {
    "use strict";
    var disclosure = require_disclosure();
    var KEY_PREFIX = "wb-fold:";
    var FOLD_STYLES = [
      // 折叠头右侧那一簇：摘要（可选）+ 计数徽标。flex 是为了让摘要在窄屏上省略而不是换行。
      ".wbfold-meta{display:flex;align-items:center;gap:6px;min-width:0}",
      // 收起态的摘要：只说「里面大概有什么」，超宽截断，字号与计数一致（12px 口径）。
      ".wbfold-hint{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--wb-muted)}",
      // 计数徽标：折叠头右侧的小胶囊，比裸文字更像「数量」而不是「备注」。
      ".wbfold-count{flex:none;min-width:18px;padding:0 5px;border-radius:999px;border:1px solid var(--wb-line);background:var(--wb-surface);color:var(--wb-muted);font-size:11px;line-height:1.6;text-align:center;font-variant-numeric:tabular-nums}",
      // 折叠区分段之间的呼吸位：不做分割线，靠间距分层（分割线会和卡片边框打架）。
      ".wbfold{min-width:0}",
      ".wbfold+.wbfold{margin-top:2px}"
    ].join("\n");
    function foldKey(id, scope) {
      var tail = String(id === void 0 || id === null ? "section" : id);
      return KEY_PREFIX + (scope ? String(scope) + ":" : "") + tail;
    }
    function readFold(key, storage) {
      try {
        var box = storage || (typeof localStorage !== "undefined" ? localStorage : null);
        if (!box || !key) return null;
        var raw = box.getItem(key);
        if (raw === null || raw === void 0) return null;
        if (raw === "1" || raw === "true") return true;
        if (raw === "0" || raw === "false") return false;
        return null;
      } catch (error) {
        return null;
      }
    }
    function writeFold(key, open, storage) {
      try {
        var box = storage || (typeof localStorage !== "undefined" ? localStorage : null);
        if (!box || !key) return false;
        box.setItem(key, open ? "1" : "0");
        return true;
      } catch (error) {
        return false;
      }
    }
    function defaultOpenFor(input) {
      var opts = input || {};
      if (typeof opts.defaultOpen === "boolean") return opts.defaultOpen;
      var strategy = opts.strategy || "first";
      if (strategy === "always" || strategy === "all") return true;
      if (strategy === "never" || strategy === "none") return false;
      return Number(opts.index) === 0;
    }
    function createSectionFold(React) {
      var h = React.createElement;
      var D = disclosure.createDisclosure(React);
      function SectionFold(props) {
        var key = props.storageKey ? foldKey(props.id, props.storageKey) : null;
        var stored = key ? readFold(key) : null;
        var open = stored === null ? defaultOpenFor({ defaultOpen: props.defaultOpen, strategy: props.strategy, index: props.index }) : stored;
        var meta;
        if (props.count === void 0 || props.count === null) meta = props.meta;
        else {
          meta = h("span", { className: "wbfold-meta" }, [
            props.hint ? h("span", { className: "wbfold-hint", key: "hint", title: typeof props.hint === "string" ? props.hint : void 0 }, props.hint) : null,
            h("span", { className: "wbfold-count", key: "count", "aria-label": (props.countLabel || "条数") + " " + props.count }, String(props.count))
          ]);
        }
        return h(D.Disclosure, {
          className: ("wbfold " + (props.className || "")).trim(),
          title: props.title,
          meta,
          attrs: { "data-wb-fold": String(props.id || "") },
          // 受控时直接把 open 交出去；否则用 defaultOpen 保留原生开合行为。
          open: props.open,
          defaultOpen: props.open === void 0 ? open : void 0,
          onToggle: function(event) {
            var next = !!(event && event.currentTarget && event.currentTarget.open);
            if (key && props.open === void 0) writeFold(key, next);
            if (typeof props.onToggle === "function") props.onToggle(next, props.id);
          }
        }, props.children);
      }
      return { SectionFold, css: disclosure.css.concat(FOLD_STYLES) };
    }
    module2.exports = {
      KEY_PREFIX,
      foldKey,
      readFold,
      writeFold,
      defaultOpenFor,
      createSectionFold,
      css: require_disclosure_styles().concat(FOLD_STYLES)
    };
  }
});

// wb-shared:stats-charts
var require_stats_charts = __commonJS({
  "wb-shared:stats-charts"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：stats-charts 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "stats-charts")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 stats-charts，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["stats-charts"];
  }
});

// wb-shared:client-base-styles
var require_client_base_styles = __commonJS({
  "wb-shared:client-base-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：client-base-styles 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "client-base-styles")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 client-base-styles，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["client-base-styles"];
  }
});

// packages/addons/connector/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/connector/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    var DS = require_dropdown_select();
    var CL = require_card_list();
    var SP = require_state_panel();
    var PH = require_panel_host();
    var SB = require_sticky_bar();
    var OV = require_overlay();
    var SF = require_section_fold();
    var CH = require_stats_charts();
    var DANGER_BG = "color-mix(in srgb, var(--wb-danger) 10%, transparent)";
    var NARROW = [
      // 顶栏：标题 + 右侧动作，一层；换行只在 420 以下出现。
      ".wbc-narrow-bar{display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".wbc-narrow-heading{display:flex;flex-direction:column;gap:2px;min-width:0}",
      ".wbc-narrow-title{font-size:16px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbc-narrow-sub{font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbc-narrow-actions{display:flex;gap:8px;flex:none}",
      ".wbc-narrow-notice{display:flex;align-items:center;gap:8px}",
      ".wbc-narrow-notice-text{flex:1;min-width:0;font-size:13px}",
      ".wbc-narrow-notice-x{flex:none}",
      ".wbc-narrow-gap{height:4px}",
      ".wbc-narrow-page{padding:12px 12px 16px;gap:10px}",
      // shell 开成容器查询上下文：两列网格在窄容器里折回单列。
      ".wbc-shell{container-type:inline-size}",
      // 来源：窄档单列卡 / 紧凑档两列卡 / 中档左右分栏。
      ".wbc-sources-narrow .wbc-src-list,.wbc-src-list{display:flex;flex-direction:column;gap:10px;min-width:0}",
      ".wbc-src-summary{font-size:12px;color:var(--wb-muted)}",
      ".wbc-src-summary strong{color:var(--wb-danger)}",
      ".wbc-src-card{min-width:0}",
      // 失败卡：左侧 danger 竖线，一眼看出「哪个失败了」；排序已保证它排第一。
      '.wbc-src-card[data-status="error"]{box-shadow:inset 3px 0 0 var(--wb-danger)}',
      '.wbc-src-card[data-status="error"] .wbcard-dot{background:var(--wb-danger)}',
      '.wbc-src-card[data-status="never"] .wbcard-dot{background:var(--wb-warn)}',
      '.wbc-src-card[data-status="paused"] .wbcard-dot{background:var(--wb-muted)}',
      ".wbc-src-error{display:flex;align-items:center;gap:8px;margin-top:6px;padding:7px 9px;border-radius:8px;background:" + DANGER_BG + ";color:var(--wb-danger);font-size:12px;cursor:pointer;text-align:left}",
      ".wbc-src-error-text{flex:1;min-width:0;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".wbc-src-error.is-open .wbc-src-error-text{-webkit-line-clamp:unset}",
      ".wbc-src-error-hint{flex:none;opacity:.75}",
      ".wbc-src-run{flex:none}",
      ".wbc-src-run.danger{color:var(--wb-danger)}",
      ".wbc-src-more{flex:none}",
      // 中档：左紧凑行列表 + 右选中详情。
      ".wbc-src-split{display:grid;grid-template-columns:minmax(0,5fr) minmax(0,4fr);gap:12px;align-items:start}",
      ".wbc-src-rows{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbc-src-row{display:flex;align-items:center;gap:8px;min-height:40px;padding:8px 10px;border-radius:10px;border:1px solid var(--wb-line);background:var(--wb-card);cursor:pointer;text-align:left;color:inherit;font:inherit;width:100%}",
      '.wbc-src-row[data-active="true"]{border-color:var(--wb-accent)}',
      ".wbc-src-dot{width:8px;height:8px;border-radius:50%;flex:none;background:var(--wb-muted)}",
      '.wbc-src-row[data-status="error"] .wbc-src-dot,.wbc-src-detail[data-status="error"] .wbc-src-dot{background:var(--wb-danger)}',
      '.wbc-src-row[data-status="ok"] .wbc-src-dot,.wbc-src-detail[data-status="ok"] .wbc-src-dot{background:var(--wb-ok)}',
      '.wbc-src-row[data-status="never"] .wbc-src-dot,.wbc-src-detail[data-status="never"] .wbc-src-dot{background:var(--wb-warn)}',
      ".wbc-src-row-name{flex:1;min-width:0;font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      '.wbc-src-row[data-status="error"] .wbc-src-row-name{color:var(--wb-danger)}',
      ".wbc-src-row-state{flex:none;font-size:12px}",
      '.wbc-src-row[data-status="error"] .wbc-src-row-state{color:var(--wb-danger)}',
      '.wbc-src-row[data-status="paused"] .wbc-src-row-state{color:var(--wb-muted)}',
      ".wbc-src-row-time,.wbc-src-row-fail{flex:none;font-size:11px;color:var(--wb-muted)}",
      ".wbc-src-row-fail{color:var(--wb-danger)}",
      ".wbc-row-run{flex:none}",
      ".wbc-src-detail{border:1px solid var(--wb-line);border-radius:12px;padding:12px;background:var(--wb-card);min-width:0}",
      ".wbc-src-detail-empty{color:var(--wb-muted);font-size:13px}",
      ".wbc-src-detail-head{display:flex;align-items:center;gap:8px;margin-bottom:8px}",
      ".wbc-src-detail-name{font-size:15px;font-weight:700;flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbc-src-detail-state{flex:none;font-size:12px}",
      ".wbc-src-detail-error{margin-bottom:8px;padding:8px 10px;border-radius:8px;background:" + DANGER_BG + ";color:var(--wb-danger);font-size:12px;white-space:pre-wrap}",
      ".wbc-src-detail-acts{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
      // 紧凑档：两列来源卡，容器 < 640 折回单列。
      ".wbc-src-grid{display:grid;gap:10px;grid-template-columns:1fr}",
      ".wbc-src-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}",
      // 运行：时间线（窄/紧凑按日分组），中档左时间线右详情。
      ".wbc-timeline{display:flex;flex-direction:column;min-width:0}",
      ".wbc-run{border-bottom:1px solid var(--wb-line)}",
      ".wbc-run:last-child{border-bottom:0}",
      ".wbc-run-line{display:flex;align-items:center;gap:8px;width:100%;min-height:40px;padding:9px 6px;background:transparent;border:0;cursor:pointer;text-align:left;color:inherit;font:inherit}",
      ".wbc-run-time{flex:none;min-width:56px;font-size:11px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
      ".wbc-run-dot{width:9px;height:9px;border-radius:50%;flex:none;background:var(--wb-muted)}",
      '.wbc-run-dot[data-tone="danger"]{background:var(--wb-danger)}',
      '.wbc-run-dot[data-tone="warn"]{background:var(--wb-warn)}',
      '.wbc-run-dot[data-tone="ok"]{background:var(--wb-ok)}',
      ".wbc-run-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px}",
      ".wbc-run-title{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      '.wbc-run[data-status="error"] .wbc-run-title{color:var(--wb-danger)}',
      ".wbc-run-meta{font-size:11px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbc-run-chevron{flex:none;color:var(--wb-muted);font-size:12px}",
      ".wbc-run-detail{padding:2px 6px 10px}",
      ".wbc-run-detail-meta{font-size:11px;color:var(--wb-muted)}",
      ".wbc-run-error{margin-top:4px;padding:7px 9px;border-radius:8px;background:" + DANGER_BG + ";color:var(--wb-danger);font-size:12px;white-space:pre-wrap;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}",
      ".wbc-run-detail-actions{display:flex;gap:8px;margin-top:8px}",
      ".wbc-day{margin-bottom:8px}",
      ".wbc-day-head{display:flex;align-items:center;justify-content:space-between;padding:2px 0}",
      ".wbc-day-head strong{font-size:12px;color:var(--wb-muted);font-weight:600}",
      ".wbc-day-count{font-size:11px;color:var(--wb-muted)}",
      ".wbc-runs-split{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,4fr);gap:12px;align-items:start}",
      ".wbc-runs-detail{border:1px solid var(--wb-line);border-radius:12px;padding:12px;background:var(--wb-card);min-width:0}",
      ".wbc-runs-detail-empty{color:var(--wb-muted);font-size:13px}",
      ".wbc-runs-detail-head{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px}",
      // 内容：窄档单列卡流、紧凑两列、中档左行右详情。
      ".wbc-items-list{display:grid;gap:10px;grid-template-columns:1fr;min-width:0}",
      ".wbc-items-grid-2{grid-template-columns:repeat(2,minmax(0,1fr))}",
      ".wbc-item-sum{font-size:12px;color:var(--wb-muted);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".wbc-items-split{display:grid;grid-template-columns:minmax(0,6fr) minmax(0,4fr);gap:12px;align-items:start}",
      ".wbc-item-rows{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbc-item-row{display:flex;flex-direction:column;gap:2px;min-height:44px;padding:9px 10px;border-radius:10px;border:1px solid var(--wb-line);background:var(--wb-card);cursor:pointer;text-align:left;color:inherit;font:inherit;width:100%}",
      ".wbc-item-row-title{font-size:13px;font-weight:600;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}",
      ".wbc-item-row-meta{font-size:11px;color:var(--wb-muted)}",
      ".wbc-item-detail{border:1px solid var(--wb-line);border-radius:12px;padding:12px;background:var(--wb-card);min-width:0}",
      ".wbc-item-detail-empty{color:var(--wb-muted);font-size:13px}",
      // 统计：KPI 两列 + 趋势单列 + 最近一次运行。
      ".wbc-kpi-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
      ".wbc-last-run{padding:10px 12px}",
      // 设置：分组折叠清单 + 危险操作。
      ".wbc-cfg-row{display:flex;gap:8px;padding:6px 0;border-bottom:1px dashed var(--wb-line);font-size:13px;min-width:0}",
      ".wbc-cfg-row:last-child{border-bottom:0}",
      ".wbc-cfg-label{flex:none;min-width:64px;color:var(--wb-muted);font-size:12px}",
      ".wbc-cfg-value{flex:1;min-width:0;font-size:12px;line-height:1.6}",
      ".wbc-cfg-code{margin:6px 0;font-size:11px;padding:8px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-surface);overflow-x:auto;white-space:pre-wrap;color:inherit}",
      ".wbc-cfg-danger-row{display:flex;align-items:center;gap:8px;min-height:40px;padding:8px 0;border-bottom:1px dashed var(--wb-line)}",
      ".wbc-cfg-danger-row:last-child{border-bottom:0}",
      ".wbc-cfg-danger-name{flex:1;min-width:0;font-size:13px;font-weight:600}",
      ".wbc-cfg-danger-desc{flex:none;font-size:11px;color:var(--wb-muted)}",
      // 底面板正文（面板框体由 panel-host 样式负责，这里只排内容）。
      ".wbc-sheet{display:flex;flex-direction:column;gap:8px;padding:12px 14px 16px;min-width:0}",
      ".wbc-sheet p{margin:0;font-size:13px;line-height:1.6}",
      ".wbc-sheet-title{font-size:14px;font-weight:700}",
      ".wbc-sheet-group{display:flex;flex-direction:column;gap:6px}",
      ".wbc-sheet-meta{display:flex;align-items:center;gap:8px;font-size:12px;color:var(--wb-muted)}",
      ".wbc-sheet-dot{width:8px;height:8px;border-radius:50%;background:var(--wb-muted)}",
      ".wbc-sheet-acts{display:flex;gap:8px;flex-wrap:wrap}",
      ".wbc-sheet-act{flex:1;min-width:44%}",
      ".wbc-sheet-search{display:flex;flex-direction:column;gap:8px}",
      ".wbc-sheet-search input{padding:8px 10px;border-radius:8px;border:1px solid var(--wb-line);background:var(--wb-card);color:inherit;font:inherit}",
      ".wbc-opts{display:flex;flex-direction:column}",
      ".wbc-opt{display:flex;align-items:center;gap:8px;min-height:44px;padding:10px 6px;background:transparent;border:0;border-bottom:1px solid var(--wb-line);cursor:pointer;text-align:left;color:inherit;font:inherit}",
      ".wbc-opt:last-child{border-bottom:0}",
      '.wbc-opt[data-on="1"]{color:var(--wb-accent)}',
      ".wbc-opt-label{flex:1;min-width:0;font-size:13px}",
      ".wbc-opt-hint{flex:none;font-size:11px;color:var(--wb-muted)}",
      ".wbc-opt-check{flex:none;min-width:14px}",
      // 整屏详情（面板宿主 full）。
      ".wbc-detail{display:flex;flex-direction:column;gap:10px;padding:14px 16px;max-width:none}",
      ".wbc-detail-head{display:flex;align-items:center;gap:8px}",
      ".wbc-detail-head strong{font-size:15px}",
      ".wbc-detail-meta{font-size:12px;color:var(--wb-muted)}",
      ".wbc-detail-list{display:flex;flex-direction:column;margin:0}",
      ".wbc-detail-row{display:flex;gap:8px;justify-content:space-between;padding:6px 0;border-bottom:1px dashed var(--wb-line);font-size:12px}",
      ".wbc-detail-row:last-child{border-bottom:0}",
      ".wbc-detail-row dt{color:var(--wb-muted)}",
      ".wbc-detail-row dd{margin:0;text-align:right;min-width:0}",
      ".wbc-detail-error{margin:0;padding:9px 10px;border-radius:8px;background:" + DANGER_BG + ";color:var(--wb-danger);font-size:12px;white-space:pre-wrap;overflow-x:auto}",
      ".wbc-detail-title{margin:0;font-size:16px;line-height:1.4}",
      ".wbc-detail-sum{margin:0;font-size:13px;color:var(--wb-muted);line-height:1.6}",
      ".wbc-detail-body{font-size:13px;line-height:1.6;min-width:0}",
      // 删除确认浮层（overlay 外壳负责遮罩与居中，这里排内容）。
      ".wbcov-mask{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;padding:20px;background:color-mix(in srgb, var(--wb-surface) 62%, transparent)}",
      ".wbcov-dialog{width:min(92vw,420px);max-height:80vh;overflow:auto;border-radius:12px;border:1px solid var(--wb-line);background:var(--wb-card);padding:14px;display:flex;flex-direction:column;gap:10px;box-shadow:0 12px 32px color-mix(in srgb, var(--wb-surface) 55%, transparent)}",
      ".wbcov-head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
      ".wbcov-head strong{font-size:15px;min-width:0}",
      ".wbcov-body{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbcov-foot{display:flex;gap:8px;justify-content:flex-end}"
    ];
    var PIXEL_NARROW = [
      '[data-wb-lt*="420"] .wbc-narrow-title{font-size:15px}',
      '[data-wb-lt*="420"] .wbc-run-time{min-width:50px}',
      '[data-wb-lt*="420"] .wbc-cfg-label{min-width:56px}'
    ];
    module2.exports = require_client_base_styles()("wbc").concat(NF.styles, DS.styles, CL.styles, SP.styles, PH.styles, SB.styles, OV.sheetStyles, SF.css, CH.css).concat(NARROW, PIXEL_NARROW);
  }
});

// packages/addons/lib/view-props.cjs
var require_view_props = __commonJS({
  "packages/addons/lib/view-props.cjs"(exports2, module2) {
    "use strict";
    var LANG_FALLBACK = "zh";
    function normalizeLang(lang) {
      return lang === "en" ? "en" : LANG_FALLBACK;
    }
    module2.exports = function createWithProps(h, React, Slot) {
      if (typeof h !== "function") throw new TypeError("view-props: h 必须是函数，注册壳应传各自的 h");
      return function withProps(Inner, title) {
        if (typeof Inner !== "function") throw new TypeError("view-props: Inner 必须是组件函数");
        function Wrapped(props) {
          var p = props || {};
          var next = Object.assign({}, p, {
            h,
            React,
            title,
            lang: normalizeLang(p.lang)
          });
          if (typeof Slot === "function") next.Slot = Slot;
          return h(Inner, next);
        }
        Wrapped.displayName = "wbViewProps(" + (Inner.displayName || Inner.name || "View") + ")";
        return Wrapped;
      };
    };
    module2.exports.normalizeLang = normalizeLang;
  }
});

// wb-shared:client-common
var require_client_common = __commonJS({
  "wb-shared:client-common"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：client-common 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "client-common")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 client-common，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["client-common"];
  }
});

// packages/addons/connector/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/connector/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbc");
  }
});

// packages/addons/connector/client/shared/session.cjs
var require_session = __commonJS({
  "packages/addons/connector/client/shared/session.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var PS = require_panel_host();
    var sessions = /* @__PURE__ */ new WeakMap();
    function queryKey(action, args) {
      return action + "|" + JSON.stringify(args || {});
    }
    function createSession() {
      return {
        queries: /* @__PURE__ */ Object.create(null),
        view: /* @__PURE__ */ Object.create(null),
        panels: /* @__PURE__ */ Object.create(null),
        running: /* @__PURE__ */ Object.create(null),
        runningAll: false,
        notice: null,
        listeners: []
      };
    }
    function sessionOf(api) {
      var s = api ? sessions.get(api) : null;
      if (!s) {
        s = createSession();
        if (api) sessions.set(api, s);
      }
      return s;
    }
    function notify(api) {
      var s = sessionOf(api);
      s.listeners.slice().forEach(function(fn) {
        try {
          fn();
        } catch (e) {
        }
      });
    }
    function load(api, action, args, force) {
      var s = sessionOf(api);
      var key = queryKey(action, args);
      var old = s.queries[key];
      if (old && !force && (old.status === "loading" || old.status === "ok")) return old;
      var q = { action, args: args || {}, key, status: "loading", data: old ? old.data : null, error: "" };
      s.queries[key] = q;
      notify(api);
      var p;
      try {
        p = C.call(api, action, args);
      } catch (e) {
        p = Promise.reject(e);
      }
      Promise.resolve(p).then(
        function(data) {
          q.status = "ok";
          q.data = data;
          q.error = "";
          notify(api);
        },
        function(e) {
          q.status = "error";
          q.error = C.errText(e);
          notify(api);
        }
      );
      return q;
    }
    function refreshActions(api, actions) {
      var s = sessionOf(api);
      Object.keys(s.queries).forEach(function(key) {
        var q = s.queries[key];
        if (actions.indexOf(q.action) >= 0) load(api, q.action, q.args, true);
      });
    }
    function setNotice(api, notice) {
      sessionOf(api).notice = notice;
      notify(api);
    }
    function useSession(React, api) {
      var s = sessionOf(api);
      var tick = React.useState(0);
      React.useEffect(function() {
        function bump() {
          tick[1](function(n) {
            return n + 1;
          });
        }
        s.listeners.push(bump);
        return function() {
          var i = s.listeners.indexOf(bump);
          if (i >= 0) s.listeners.splice(i, 1);
        };
      }, [api]);
      return s;
    }
    function useQuery(React, api, action, args) {
      useSession(React, api);
      var key = queryKey(action, args);
      React.useEffect(
        function() {
          load(api, action, args);
        },
        [key]
      );
      var q = sessionOf(api).queries[key];
      return {
        key,
        loading: !q || q.status === "loading",
        data: q ? q.data : null,
        error: q ? q.error : "",
        hasData: !!(q && q.data),
        refresh: function() {
          load(api, action, args, true);
        }
      };
    }
    function useViewState(React, api, view, defaults) {
      useSession(React, api);
      var s = sessionOf(api);
      if (!s.view[view]) s.view[view] = Object.assign({}, defaults);
      var state = s.view[view];
      function patch(next) {
        Object.keys(next).forEach(function(k) {
          state[k] = next[k];
        });
        notify(api);
      }
      return [state, patch];
    }
    function panelsOf(api, view) {
      var s = sessionOf(api);
      if (!s.panels[view]) s.panels[view] = PS.createStore();
      return s.panels[view];
    }
    function runSource(api, src) {
      var s = sessionOf(api);
      s.running[src.id] = true;
      notify(api);
      return C.call(api, "connector.sourceRun", { id: src.id, force: false }).then(
        function(r) {
          delete s.running[src.id];
          refreshActions(api, ["connector.sourceList", "connector.runList", "connector.stats"]);
          notify(api);
          return r;
        },
        function(e) {
          delete s.running[src.id];
          setNotice(api, { tone: "error", text: "重跑失败：" + C.errText(e) });
          throw e;
        }
      );
    }
    function runAll(api, sources) {
      var s = sessionOf(api);
      var targets = (sources || []).filter(function(x) {
        return x.enabled !== false;
      });
      if (!targets.length) return Promise.resolve([]);
      s.runningAll = true;
      targets.forEach(function(x) {
        s.running[x.id] = true;
      });
      notify(api);
      var jobs = targets.map(function(src) {
        return C.call(api, "connector.sourceRun", { id: src.id, force: false }).catch(function(e) {
          setNotice(api, { tone: "error", text: "「" + src.name + "」重跑失败：" + C.errText(e) });
          return null;
        });
      });
      return Promise.all(jobs).then(function(out) {
        s.runningAll = false;
        targets.forEach(function(x) {
          delete s.running[x.id];
        });
        refreshActions(api, ["connector.sourceList", "connector.runList", "connector.stats"]);
        notify(api);
        return out;
      });
    }
    function updateSource(api, id, patch) {
      return C.call(api, "connector.sourceUpdate", Object.assign({ id }, patch)).then(function(r) {
        refreshActions(api, ["connector.sourceList", "connector.stats"]);
        notify(api);
        return r;
      });
    }
    function deleteSource(api, src) {
      return C.call(api, "connector.sourceDelete", { id: src.id }).then(function(r) {
        refreshActions(api, ["connector.sourceList", "connector.stats"]);
        notify(api);
        return r;
      });
    }
    function saveSource(api, form) {
      var payload = {
        name: String(form.name || "").trim(),
        driver: form.driver,
        config: form.config || {},
        scheduleSec: form.driver === "webhook" ? 0 : Number(form.scheduleSec) || 0,
        sink: form.sink,
        enabled: !!form.enabled,
        secretId: form.secretId || ""
      };
      var p = form.id ? C.call(api, "connector.sourceUpdate", Object.assign({ id: form.id }, payload)) : C.call(api, "connector.sourceCreate", payload);
      return p.then(function(r) {
        refreshActions(api, ["connector.sourceList", "connector.stats"]);
        notify(api);
        return r;
      });
    }
    module2.exports = {
      queryKey,
      sessionOf,
      notify,
      load,
      refreshActions,
      setNotice,
      useSession,
      useQuery,
      useViewState,
      panelsOf,
      runSource,
      runAll,
      updateSource,
      deleteSource,
      saveSource
    };
  }
});

// packages/addons/connector/client/shared/parts.cjs
var require_parts = __commonJS({
  "packages/addons/connector/client/shared/parts.cjs"(exports2, module2) {
    "use strict";
    var R = require("react");
    var CL = require_card_list();
    var SP = require_state_panel();
    var Overlay = require_overlay();
    var h0 = R.createElement;
    var ConfirmBase = Overlay({ React: R, maskClass: "wbcov-mask", dialogClass: "wbcov-dialog" });
    function pad2(n) {
      return n < 10 ? "0" + n : "" + n;
    }
    function dateOf(ts) {
      return ts ? new Date(ts) : null;
    }
    function shortTime(ts, lang) {
      var d = dateOf(ts);
      if (!d || isNaN(d.getTime())) return "—";
      var now = /* @__PURE__ */ new Date();
      var hm = pad2(d.getHours()) + ":" + pad2(d.getMinutes());
      if (d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate()) return hm;
      return lang === "en" ? d.getMonth() + 1 + "/" + d.getDate() + " " + hm : d.getMonth() + 1 + "月" + d.getDate() + "日 " + hm;
    }
    function dayKey(ts) {
      var d = dateOf(ts);
      if (!d || isNaN(d.getTime())) return "unknown";
      return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
    }
    function dayLabel(ts, lang) {
      var d = dateOf(ts);
      if (!d || isNaN(d.getTime())) return "未知时间";
      var now = /* @__PURE__ */ new Date();
      var start = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
      var that = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
      var diff = Math.round((start - that) / 864e5);
      if (diff === 0) return "今天";
      if (diff === 1) return "昨天";
      return lang === "en" ? d.getMonth() + 1 + "/" + d.getDate() : d.getMonth() + 1 + "月" + d.getDate() + "日";
    }
    function duration(run) {
      if (!run || !run.startedAt) return "";
      var end = run.finishedAt || 0;
      if (!end) return "";
      var ms = end - run.startedAt;
      if (ms < 0) return "";
      if (ms < 1e3) return ms + "ms";
      if (ms < 6e4) return (ms / 1e3).toFixed(1) + "s";
      return Math.round(ms / 6e4) + "min";
    }
    function triggerLabel(t) {
      if (t === "schedule") return "定时";
      if (t === "manual") return "手动";
      if (t === "webhook") return "推送";
      return t || "—";
    }
    function runTone(status) {
      if (status === "error") return "danger";
      if (status === "running") return "warn";
      return "ok";
    }
    function runStatusLabel(status) {
      if (status === "error") return "失败";
      if (status === "running") return "进行中";
      if (status === "ok") return "成功";
      return status || "—";
    }
    function statusOf(src) {
      var st = src && src.state || {};
      if (src && src.enabled === false) return { key: "paused", tone: "muted", label: "已暂停" };
      if (st.lastStatus === "error") return { key: "error", tone: "danger", label: "失败" };
      if (st.lastStatus === "ok" || st.lastRunAt) return { key: "ok", tone: "ok", label: "正常" };
      return { key: "never", tone: "warn", label: "未运行" };
    }
    var RANK = { error: 0, never: 1, ok: 2, paused: 3 };
    function sortSources(list) {
      return (list || []).slice().sort(function(a, b) {
        var ra = RANK[statusOf(a).key];
        var rb = RANK[statusOf(b).key];
        if (ra !== rb) return ra - rb;
        var ta = a.state && a.state.lastRunAt || 0;
        var tb = b.state && b.state.lastRunAt || 0;
        return tb - ta;
      });
    }
    function summarize(sources) {
      var list = sources || [];
      var failed = list.filter(function(x) {
        return statusOf(x).key === "error";
      }).length;
      var paused = list.filter(function(x) {
        return statusOf(x).key === "paused";
      }).length;
      return { total: list.length, failed, paused, ok: list.length - failed - paused };
    }
    function sourceNameOf(sources, id) {
      var hit = (sources || []).filter(function(x) {
        return x.id === id;
      })[0];
      return hit ? hit.name : String(id || "").slice(0, 8);
    }
    function filterSources(sources, filter) {
      var list = sources || [];
      if (filter && filter.status && filter.status !== "all") {
        list = list.filter(function(x) {
          return statusOf(x).key === filter.status;
        });
      }
      return list;
    }
    function runsSorted(runs) {
      return (runs || []).slice().sort(function(a, b) {
        return (b.startedAt || 0) - (a.startedAt || 0);
      });
    }
    function lastRunOf(runs, sourceId) {
      var list = runsSorted(runs);
      for (var i = 0; i < list.length; i++) if (list[i].sourceId === sourceId) return list[i];
      return null;
    }
    function groupRunsByDay(runs, lang) {
      var groups = [];
      var byKey = {};
      runsSorted(runs).forEach(function(r) {
        var key = dayKey(r.startedAt);
        if (!byKey[key]) {
          byKey[key] = { key, label: dayLabel(r.startedAt, lang), items: [] };
          groups.push(byKey[key]);
        }
        byKey[key].items.push(r);
      });
      return groups;
    }
    function sourceLastAdd(src, run) {
      if (!run) return "";
      var n = Number(run.inserted) || 0;
      if (run.status === "error") return "上次运行失败";
      return "上次新增 " + n + " 条";
    }
    function itemTone(item) {
      return item && item.url ? "accent" : "neutral";
    }
    function itemBadge(item) {
      return { text: item && item.url ? "可打开" : "仅摘要", tone: itemTone(item) };
    }
    function withinDays(ts, days) {
      if (!days || days === "all") return true;
      if (!ts) return false;
      return Date.now() - ts <= days * 864e5;
    }
    function TopBar(props) {
      var h = props.h;
      return h("div", { className: "wbc-narrow-bar" }, [
        h("div", { key: "t", className: "wbc-narrow-heading" }, [
          h("strong", { key: "s", className: "wbc-narrow-title" }, props.title),
          props.sub ? h("span", { key: "u", className: "wbc-narrow-sub" }, props.sub) : null
        ]),
        h("div", { key: "a", className: "wbc-narrow-actions" }, props.actions || [])
      ]);
    }
    function NoticeBar(props) {
      var h = props.h, C = props.C;
      var n = props.notice;
      if (!n || !n.text) return null;
      return h("div", { className: "wbc-narrow-notice wbc-notice " + (n.tone === "ok" ? "ok" : "error") }, [
        h("span", { key: "t", className: "wbc-narrow-notice-text" }, n.text),
        h(C.Btn, { key: "x", h, className: "wbc-narrow-notice-x", "aria-label": "关闭提示", onClick: props.onDismiss }, "关闭")
      ]);
    }
    function SourceCard(props) {
      var h = props.h, C = props.C, src = props.src;
      var st = props.status || statusOf(src);
      var state = src.state || {};
      var running = !!props.running;
      var open = !!props.expanded;
      var meta = ["上次 " + shortTime(state.lastRunAt, props.lang), props.lastRun ? sourceLastAdd(src, props.lastRun) : "还没有运行记录", state.failCount ? "连续失败 " + state.failCount + " 次" : ""].concat(props.extraMeta || []);
      var actions = [
        h(C.Btn, {
          key: "run",
          h,
          className: "wbc-src-run" + (st.key === "error" ? " danger" : ""),
          disabled: running,
          onClick: function(e) {
            e.stopPropagation();
            props.onRun(src);
          }
        }, running ? "运行中…" : "重跑"),
        h(C.Btn, {
          key: "more",
          h,
          className: "wbc-src-more",
          "aria-label": "更多操作",
          onClick: function(e) {
            e.stopPropagation();
            props.onMore(src);
          }
        }, "⋯")
      ];
      var body = null;
      if (st.key === "error" && state.lastError) {
        body = h("div", {
          className: "wbc-src-error" + (open ? " is-open" : ""),
          onClick: function(e) {
            e.stopPropagation();
            props.onToggle(src.id);
          }
        }, [
          h("span", { key: "t", className: "wbc-src-error-text" }, state.lastError),
          h("span", { key: "h", className: "wbc-src-error-hint" }, open ? "收起" : "展开")
        ]);
      }
      return h("div", { className: "wbc-src-card", "data-status": st.key }, h(CL.Card, {
        h,
        title: src.name,
        dot: st.tone,
        badges: [{ text: st.label, tone: st.tone }, { text: src.driver || "—", tone: "neutral" }],
        meta,
        body,
        actions,
        density: props.density || "D2",
        className: "wbc-src-card-inner"
      }));
    }
    function RunItem(props) {
      var h = props.h, C = props.C, run = props.run, open = !!props.open;
      var tone = runTone(run.status);
      var dur = duration(run);
      var meta = [
        triggerLabel(run.trigger),
        "抓取 " + (Number(run.fetched) || 0),
        "新增 " + (Number(run.inserted) || 0),
        "更新 " + (Number(run.updated) || 0),
        "跳过 " + (Number(run.skipped) || 0),
        dur ? "耗时 " + dur : ""
      ];
      var detail = null;
      if (open) {
        detail = h("div", { className: "wbc-run-detail" }, [
          h("div", { key: "m", className: "wbc-run-detail-meta" }, meta.join(" · ")),
          run.error ? h("div", { key: "e", className: "wbc-run-error" }, run.error) : null,
          h(
            "div",
            { key: "a", className: "wbc-run-detail-actions" },
            run.error && run.error.length > 120 && props.onOpenDetail ? h(C.Btn, { h, className: "wbc-run-full", onClick: function(e) {
              e.stopPropagation();
              props.onOpenDetail(run);
            } }, "全文") : null,
            run.status === "error" && props.onRerun ? h(C.Btn, { h, kind: "danger", onClick: function(e) {
              e.stopPropagation();
              props.onRerun(run);
            } }, "重跑这条来源") : null
          )
        ]);
      }
      return h("div", { className: "wbc-run", "data-status": run.status || "ok" }, [
        h("button", {
          key: "line",
          type: "button",
          className: "wbc-run-line",
          "aria-expanded": open ? "true" : "false",
          onClick: function() {
            props.onToggle(run.id);
          }
        }, [
          h("span", { key: "t", className: "wbc-run-time" }, shortTime(run.startedAt, props.lang)),
          h("span", { key: "d", className: "wbc-run-dot", "data-tone": tone, "aria-hidden": "true" }),
          h("span", { key: "m", className: "wbc-run-main" }, [
            h("span", { key: "s", className: "wbc-run-title" }, (props.sourceName ? props.sourceName + " · " : "") + runStatusLabel(run.status)),
            h("span", { key: "x", className: "wbc-run-meta" }, [
              "新增 " + (Number(run.inserted) || 0),
              "抓取 " + (Number(run.fetched) || 0),
              dur ? "耗时 " + dur : ""
            ].filter(Boolean).join(" · "))
          ]),
          h("span", { key: "c", className: "wbc-run-chevron", "aria-hidden": "true" }, open ? "⌃" : "⌄")
        ]),
        detail
      ]);
    }
    function ItemCard(props) {
      var h = props.h;
      var item = props.item;
      return h(CL.Card, {
        h,
        title: item.title || "（无标题）",
        meta: [item.sourceName || "未知来源", shortTime(item.publishedAt || item.fetchedAt, props.lang)],
        badges: [itemBadge(item)],
        body: item.summary ? h("div", { className: "wbc-item-sum" }, item.summary) : null,
        density: props.density || "D2",
        className: "wbc-item-card",
        onClick: function() {
          props.onOpen(item);
        }
      });
    }
    function EmptyState(props) {
      return props.h(SP.StatePanel, {
        h: props.h,
        React: props.React,
        kind: "empty",
        prefix: "wbc",
        lang: props.lang,
        title: props.title,
        description: props.description,
        actionLabel: props.actionLabel,
        onAction: props.onAction,
        className: props.className
      });
    }
    function ErrorState(props) {
      return props.h(SP.StatePanel, {
        h: props.h,
        React: props.React,
        kind: "error",
        prefix: "wbc",
        lang: props.lang,
        title: props.title || "加载失败",
        description: props.description || props.error,
        retryLabel: props.retryLabel || "重试",
        onRetry: props.onRetry,
        className: props.className
      });
    }
    function LoadingState(props) {
      return props.h(SP.StatePanel, {
        h: props.h,
        React: props.React,
        kind: "skeleton",
        prefix: "wbc",
        lang: props.lang,
        className: props.className
      });
    }
    function ConfirmDialog(props) {
      var h = props.h, C = props.C;
      return h(ConfirmBase, {
        React: props.React,
        title: props.title,
        onClose: props.busy ? function() {
        } : props.onCancel,
        closeOnMask: !props.busy,
        closeOnEscape: !props.busy
      }, [
        h("div", { key: "head", className: "wbcov-head" }, [
          h("strong", { key: "t" }, props.title),
          h(C.Btn, { key: "x", h, "aria-label": "关闭", onClick: props.onCancel }, "关闭")
        ]),
        h("div", { key: "body", className: "wbcov-body" }, props.children),
        h("div", { key: "foot", className: "wbcov-foot" }, [
          h(C.Btn, { key: "c", h, onClick: props.onCancel, disabled: props.busy }, "取消"),
          h(C.Btn, { key: "d", h, kind: "danger", onClick: props.onConfirm, disabled: props.busy }, props.busy ? "处理中…" : props.confirmLabel || "确认删除")
        ])
      ]);
    }
    module2.exports = {
      shortTime,
      dayKey,
      dayLabel,
      duration,
      triggerLabel,
      runTone,
      runStatusLabel,
      statusOf,
      sortSources,
      summarize,
      sourceNameOf,
      filterSources,
      runsSorted,
      lastRunOf,
      groupRunsByDay,
      withinDays,
      itemTone,
      itemBadge,
      TopBar,
      NoticeBar,
      SourceCard,
      RunItem,
      ItemCard,
      EmptyState,
      ErrorState,
      LoadingState,
      ConfirmDialog
    };
  }
});

// packages/addons/connector/client/stats/charts.cjs
var require_charts = __commonJS({
  "packages/addons/connector/client/stats/charts.cjs"(exports2, module2) {
    "use strict";
    var lib = require_stats_charts();
    var G = require_icons2().ICONS;
    module2.exports = {
      colors: lib.colors,
      makeCharts: function(prefix) {
        return lib.makeCharts(prefix, { icons: G });
      }
    };
  }
});

// packages/addons/connector/client/views/stats/narrow.cjs
var require_narrow = __commonJS({
  "packages/addons/connector/client/views/stats/narrow.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PS = require_panel_host();
    var charts = require_charts();
    module2.exports = function StatsNarrow(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var st = S.useQuery(React, api, "connector.stats", {});
      var runQ = S.useQuery(React, api, "connector.runList", { pageSize: 100 });
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var srcList = srcQ.data && srcQ.data.items || [];
      var ps = S.panelsOf(api, "stats");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var ch = React.useMemo(function() {
        return charts.makeCharts("wbc");
      }, []);
      var d = st.data || {};
      var runs = P.runsSorted(runQ.data && runQ.data.items || []).slice().reverse();
      var now = Date.now();
      var trend = [];
      for (var i = 6; i >= 0; i--) {
        var t = now - i * 864e5;
        var dt = new Date(t);
        var key = dt.getFullYear() + "-" + (dt.getMonth() + 1) + "-" + dt.getDate();
        var sum = 0;
        runs.forEach(function(r) {
          var rt = new Date(r.startedAt);
          if (rt.getFullYear() + "-" + (rt.getMonth() + 1) + "-" + rt.getDate() === key) sum += Number(r.inserted) || 0;
        });
        trend.push({ key, label: dt.getMonth() + 1 + "/" + dt.getDate(), inserted: sum });
      }
      var trendTotal = trend.reduce(function(n, x) {
        return n + x.inserted;
      }, 0);
      function openMeta() {
        ps.push({
          id: "stats-meta",
          kind: "bottom",
          title: "统计口径",
          height: "62%",
          render: function() {
            return h("div", { className: "wbc-sheet" }, [
              h("p", { key: "a" }, "来源数只算未删除的来源；启用中只算开启的来源。"),
              h("p", { key: "b" }, "已抓取内容只算本机保留的条目，来源删除后条目仍会保留。"),
              h("p", { key: "c" }, "错误来源按每个来源最近一次运行是否失败计数，暂停的来源不计入错误。"),
              h("p", { key: "d" }, "趋势按每次运行实际新增条数累加，最多看最近 7 天。")
            ]);
          }
        });
      }
      var kpis = h("div", { className: "wbc-kpi-grid" }, [
        h(ch.Kpi, { key: "s", label: "来源", value: Number(d.sources) || 0, icon: "list", lang }),
        h(ch.Kpi, { key: "e", label: "错误来源", value: Number(d.errorSources) || 0, tone: Number(d.errorSources) ? "danger" : "", icon: "database", lang, hint: Number(d.errorSources) ? "需要处理" : "全部正常" }),
        h(ch.Kpi, { key: "i", label: "已抓取内容", value: Number(d.items) || 0, icon: "inbox", lang }),
        h(ch.Kpi, { key: "a", label: "启用中", value: Number(d.enabled) || 0, icon: "activity", lang })
      ]);
      var body;
      if (st.error && !st.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: st.error, onRetry: st.refresh });
      } else if (st.loading && !st.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else {
        body = h("div", null, [
          kpis,
          h(ch.Card, {
            key: "trend",
            title: "最近 7 天新增",
            note: trendTotal ? "共 " + trendTotal + " 条" : "还没有新增"
          }, h(ch.Trend, {
            h,
            React,
            data: trend,
            series: [{ key: "inserted", label: "新增内容" }],
            lang,
            height: 168,
            emptyText: "最近 7 天还没有运行"
          })),
          d.lastRun ? h("div", { key: "last", className: "wbc-card wbc-last-run" }, [
            h("strong", { key: "t" }, "最近一次运行"),
            h("p", { key: "m", className: "wbc-sub" }, [
              P.shortTime(d.lastRun.startedAt, lang),
              " · ",
              d.lastRun.status === "error" ? "失败" : d.lastRun.status === "skipped" ? "跳过" : "成功",
              " · ",
              P.sourceNameOf(srcList, d.lastRun.sourceId) || "来源 " + (d.lastRun.sourceId || "")
            ])
          ]) : null
        ]);
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "统计",
          sub: d.sources ? d.sources + " 个来源" : "",
          actions: [
            h(C.Btn, { key: "m", h, onClick: openMeta }, "口径"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新统计", onClick: st.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        st.error && st.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: st.error }) : null,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-stats-narrow" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// packages/addons/connector/client/shared/panels.cjs
var require_panels = __commonJS({
  "packages/addons/connector/client/shared/panels.cjs"(exports2, module2) {
    "use strict";
    function OptionSheet(props) {
      var h = props.h;
      var value = props.value || {};
      return h("div", { className: "wbc-sheet" }, (props.groups || []).map(function(g) {
        return h("div", { key: g.key, className: "wbc-sheet-group" }, [
          h("div", { key: "t", className: "wbc-sheet-title" }, g.title),
          h("div", { key: "o", className: "wbc-opts" }, (g.options || []).map(function(op) {
            var on = value[g.key] === op.key;
            return h("button", {
              key: op.key,
              type: "button",
              className: "wbc-opt",
              "data-on": on ? "1" : "0",
              onClick: function() {
                props.onPick(g.key, op.key);
              }
            }, [
              h("span", { key: "l", className: "wbc-opt-label" }, op.label),
              op.hint ? h("span", { key: "h", className: "wbc-opt-hint" }, op.hint) : null,
              h("span", { key: "c", className: "wbc-opt-check", "aria-hidden": "true" }, on ? "✓" : "")
            ]);
          }))
        ]);
      }));
    }
    function SearchSheet(props) {
      var h = props.h, C = props.C;
      var q = props.React.useState(props.value || "");
      return h("div", { className: "wbc-sheet" }, [
        h("label", { key: "l", className: "wbc-sheet-search" }, [
          h("span", { key: "s", className: "wbc-sheet-title" }, props.label || "搜索"),
          h("input", {
            key: "i",
            type: "search",
            value: q[0],
            autoFocus: true,
            placeholder: props.placeholder || "输入关键词",
            onChange: function(e) {
              q[1](e.target.value);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") props.onSubmit(q[0]);
            }
          })
        ]),
        h("div", { key: "a", className: "wbc-sheet-acts" }, [
          h(C.Btn, { key: "c", h, onClick: function() {
            q[1]("");
            props.onClear();
          } }, "清除"),
          h(C.Btn, { key: "s", h, kind: "primary", onClick: function() {
            props.onSubmit(q[0]);
          } }, "搜索")
        ])
      ]);
    }
    function SourceActions(props) {
      var h = props.h, C = props.C, src = props.src;
      var paused = src.enabled === false;
      function act(key, label, onClick, danger) {
        return h(C.Btn, { key, h, kind: danger ? "danger" : void 0, className: "wbc-sheet-act", onClick }, label);
      }
      return h("div", { className: "wbc-sheet" }, [
        h("div", { key: "m", className: "wbc-sheet-meta" }, [
          (src.driver || "—") + " · " + (src.scheduleSec ? "每 " + src.scheduleSec + " 秒" : "仅手动/推送"),
          h("span", { key: "d", className: "wbc-sheet-dot" }),
          "上次 " + (props.lastRunText || "—")
        ]),
        h("div", { key: "a", className: "wbc-sheet-acts" }, [
          act("edit", "编辑来源", props.onEdit),
          act("runs", "查看运行记录", props.onRuns),
          act("pause", paused ? "启用来源" : "暂停来源", props.onPause),
          act("del", "删除来源", props.onDelete, true)
        ])
      ]);
    }
    function RunDetail(props) {
      var h = props.h, P = props.parts;
      var run = props.run;
      return h("div", { className: "wbc-detail" }, [
        h("div", { key: "h", className: "wbc-detail-head" }, [
          h("span", { key: "s", className: "wbc-run-dot", "data-tone": P.runTone(run.status), "aria-hidden": "true" }),
          h("strong", { key: "t" }, P.runStatusLabel(run.status)),
          h("span", { key: "m", className: "wbc-detail-meta" }, props.sourceName || "")
        ]),
        h("dl", { key: "d", className: "wbc-detail-list" }, [
          h("div", { key: "start", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "开始"), h("dd", { key: "v" }, P.shortTime(run.startedAt, props.lang))]),
          h("div", { key: "fin", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "完成"), h("dd", { key: "v" }, run.finishedAt ? P.shortTime(run.finishedAt, props.lang) : "—")]),
          h("div", { key: "dur", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "耗时"), h("dd", { key: "v" }, P.duration(run) || "—")]),
          h("div", { key: "tr", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "触发"), h("dd", { key: "v" }, P.triggerLabel(run.trigger))]),
          h("div", { key: "cnt", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "抓取/新增/更新/跳过"), h("dd", { key: "v" }, [run.fetched || 0, run.inserted || 0, run.updated || 0, run.skipped || 0].join(" / "))])
        ]),
        run.error ? h("pre", { key: "e", className: "wbc-detail-error" }, run.error) : null
      ]);
    }
    function ItemDetail(props) {
      var h = props.h, P = props.parts;
      var item = props.item;
      return h("div", { className: "wbc-detail" }, [
        h("h3", { key: "t", className: "wbc-detail-title" }, item.title || "（无标题）"),
        h("div", { key: "m", className: "wbc-detail-meta" }, [
          item.sourceName || "未知来源",
          " · ",
          P.shortTime(item.publishedAt || item.fetchedAt, props.lang)
        ]),
        item.url ? h("a", { key: "u", className: "wbc-link wbc-detail-link", href: item.url, target: "_blank", rel: "noreferrer" }, "打开原文") : null,
        item.summary ? h("p", { key: "s", className: "wbc-detail-sum" }, item.summary) : null,
        h("div", { key: "c", className: "wbc-detail-body" }, item.content || item.summary || "这条内容没有正文，只有摘要。")
      ]);
    }
    module2.exports = {
      OptionSheet,
      SearchSheet,
      SourceActions,
      RunDetail,
      ItemDetail
    };
  }
});

// packages/addons/connector/client/views/sources.cjs
var require_sources = __commonJS({
  "packages/addons/connector/client/views/sources.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var React = require("react");
    var C = require_common();
    var NF = require_number_field();
    var SCHEDULE = { min: 0, max: 7 * 24 * 3600, integer: true };
    function defaults(driver) {
      var out = {};
      var fields = driver && driver.configFields || [];
      fields.forEach(function(f) {
        if (f.default !== void 0) out[f.name] = f.default;
        else if (f.type === "boolean") out[f.name] = false;
        else out[f.name] = "";
      });
      return out;
    }
    function SourceForm(props) {
      var h = props.h, C2 = props.C, f = props.form, d = props.driver;
      var drivers = props.drivers, secrets = props.secrets;
      var setField = props.setField, setConfig = props.setConfig, save = props.save;
      var errS = React.useState("");
      var badS = React.useState({});
      function driver(id) {
        return drivers.filter(function(x) {
          return x.id === id;
        })[0] || null;
      }
      function webhook() {
        return f.driver === "webhook";
      }
      function markBad(key) {
        return function(ok) {
          var bad = !ok;
          if (!!badS[0][key] === bad) return;
          var next = Object.assign({}, badS[0]);
          next[key] = bad;
          badS[1](next);
        };
      }
      function anyBad() {
        return Object.keys(badS[0]).some(function(k) {
          return badS[0][k];
        });
      }
      function submit() {
        if (props.busy || !f.name.trim()) return;
        if (anyBad()) {
          errS[1]("请先修正标红的数字");
          return;
        }
        var n = Number(webhook() ? 0 : f.scheduleSec);
        if (!webhook() && n !== 0 && n < 60) {
          errS[1]("抓取间隔至少 60 秒；0 表示只手动");
          return;
        }
        errS[1]("");
        save();
      }
      return h(
        "div",
        { className: "wbc-card" },
        h("div", { className: "wbc-head" }, h("strong", null, f.id ? "编辑来源" : "新建来源"), h(C2.Btn, { h, onClick: function() {
          props.onCancel();
        } }, "取消")),
        h(
          "div",
          { className: "wbc-form" },
          h(C2.Field, { h, label: "名称" }, h("input", { value: f.name, maxLength: 80, onChange: function(e) {
            setField("name", e.target.value);
          }, placeholder: "例如：少数派 RSS" })),
          h(C2.Field, { h, label: "类型" }, h(DS.Select, { value: f.driver, onChange: function(e) {
            var nd = driver(e.target.value);
            setField("driver", e.target.value);
            setField("config", defaults(nd));
            if (e.target.value === "webhook") setField("scheduleSec", 0);
          } }, drivers.map(function(x) {
            return h("option", { key: x.id, value: x.id }, x.title);
          }))),
          h(C2.Field, { h, label: "抓取间隔（秒）", hint: webhook() ? "Webhook 固定为推送，0" : "0 表示只手动；其余 60–604800 秒" }, h(NF.NumberField, {
            h,
            value: webhook() ? 0 : f.scheduleSec,
            min: SCHEDULE.min,
            max: SCHEDULE.max,
            integer: SCHEDULE.integer,
            disabled: webhook(),
            ariaLabel: "抓取间隔（秒）",
            hint: false,
            onCommit: function(next) {
              setField("scheduleSec", next === null ? 0 : next);
            },
            onDraft: markBad("scheduleSec"),
            onValidChange: markBad("scheduleSec")
          })),
          h(C2.Field, { h, label: "新内容投递" }, h(DS.Select, { value: f.sink, onChange: function(e) {
            setField("sink", e.target.value);
          } }, h("option", { value: "message" }, "消息域"), h("option", { value: "none" }, "只入库不投递"))),
          h(C2.Field, { h, label: "启用" }, h(DS.Select, { value: f.enabled ? "1" : "0", onChange: function(e) {
            setField("enabled", e.target.value === "1");
          } }, h("option", { value: "1" }, "启用"), h("option", { value: "0" }, "停用"))),
          h(C2.Field, { h, label: "凭据" }, h(DS.Select, { value: f.secretId || "", onChange: function(e) {
            setField("secretId", e.target.value);
          } }, h("option", { value: "" }, "不绑定"), secrets.map(function(x) {
            return h("option", { key: x.id, value: x.id }, x.name + " (" + x.kind + ")");
          })))
        ),
        d ? h("div", { className: "wbc-form", style: { marginTop: "10px" } }, (d.configFields || []).map(function(cf) {
          var val = f.config[cf.name] === void 0 ? "" : f.config[cf.name];
          if (cf.type === "select") return h(C2.Field, { h, key: cf.name, label: cf.label || cf.name, hint: cf.placeholder || "" }, h(DS.Select, { value: val || (cf.default || ""), onChange: function(e) {
            setConfig(cf.name, e.target.value);
          } }, (cf.options || []).map(function(op) {
            return h("option", { key: op, value: op }, op);
          })));
          if (cf.type === "boolean") return h(C2.Field, { h, key: cf.name, label: cf.label || cf.name }, h(DS.Select, { value: val ? "1" : "0", onChange: function(e) {
            setConfig(cf.name, e.target.value === "1", "boolean");
          } }, h("option", { value: "1" }, "是"), h("option", { value: "0" }, "否")));
          if (cf.type === "number") return h(C2.Field, { h, key: cf.name, label: cf.label || cf.name, hint: cf.placeholder || "" }, h(NF.NumberField, {
            h,
            value: val,
            min: cf.min,
            max: cf.max,
            integer: true,
            ariaLabel: cf.label || cf.name,
            hint: false,
            onCommit: function(next) {
              setConfig(cf.name, next === null ? "" : next, "number");
            },
            onDraft: markBad("cfg:" + cf.name),
            onValidChange: markBad("cfg:" + cf.name)
          }));
          return h(C2.Field, { h, key: cf.name, label: cf.label || cf.name, hint: cf.placeholder || "" }, h("input", { type: "text", value: val, onChange: function(e) {
            setConfig(cf.name, e.target.value, cf.type);
          } }));
        })) : null,
        errS[0] ? h("p", { className: "wbc-sub wbc-form-err" }, errS[0]) : null,
        h("div", { className: "wbc-row", style: { marginTop: "10px" } }, h(C2.Btn, { h, kind: "primary", onClick: submit, disabled: props.busy || !f.name.trim() || anyBad() }, props.busy ? "保存中…" : "保存"))
      );
    }
    module2.exports = function SourcesView(props) {
      var h = props.h, api = props.api, React2 = props.React, lang = props.lang || "zh";
      var s = C.useLoad(React2, api, "connector.sourceList", {}, []);
      var drvS = React2.useState([]), secS = React2.useState([]);
      var rows = s.data && s.data.items || [];
      var formS = React2.useState(null), busyS = React2.useState(false), msgS = React2.useState(""), bindS = React2.useState({});
      React2.useEffect(function() {
        C.call(api, "connector.driverList").then(function(r) {
          drvS[1](r && r.drivers || []);
        }).catch(function() {
        });
        C.call(api, "vault.secretList").then(function(r) {
          secS[1](r && r.items || []);
        }).catch(function() {
          secS[1]([]);
        });
      }, []);
      var drivers = drvS[0], secrets = secS[0];
      function driver(id) {
        return drivers.filter(function(d2) {
          return d2.id === id;
        })[0] || null;
      }
      function startCreate() {
        var d2 = drivers[0];
        formS[1]({ id: "", name: "", driver: d2 ? d2.id : "rss", config: defaults(d2), scheduleSec: 900, sink: "message", enabled: true, secretId: "" });
        msgS[1]("");
      }
      function startEdit(src) {
        formS[1]({ id: src.id, name: src.name, driver: src.driver, config: Object.assign({}, src.config), scheduleSec: src.scheduleSec, sink: src.sink, enabled: src.enabled, secretId: src.state && src.state.secretId || "" });
        msgS[1]("");
      }
      function setField(k, v) {
        formS[1](function(f2) {
          var n = Object.assign({}, f2);
          n[k] = v;
          return n;
        });
      }
      function setConfig(k, v, type) {
        var val = v;
        if (type === "number") val = v === "" ? "" : Number(v);
        if (type === "boolean") val = Boolean(v);
        formS[1](function(f2) {
          var n = Object.assign({}, f2);
          n.config = Object.assign({}, f2.config);
          n.config[k] = val;
          return n;
        });
      }
      function save() {
        var f2 = formS[0];
        if (!f2) return;
        busyS[1](true);
        msgS[1]("");
        var payload = { name: f2.name.trim(), driver: f2.driver, config: f2.config, scheduleSec: f2.driver === "webhook" ? 0 : Number(f2.scheduleSec) || 0, sink: f2.sink, enabled: f2.enabled, secretId: f2.secretId };
        var p = f2.id ? C.call(api, "connector.sourceUpdate", Object.assign({ id: f2.id }, payload)) : C.call(api, "connector.sourceCreate", payload);
        p.then(function() {
          busyS[1](false);
          formS[1](null);
          s.refresh();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function run(src) {
        busyS[1](true);
        msgS[1]("");
        C.call(api, "connector.sourceRun", { id: src.id }).then(function(r) {
          busyS[1](false);
          msgS[1]("运行完成：" + JSON.stringify(r));
          s.refresh();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function bind(src) {
        var secretId = bindS[0][src.id] !== void 0 ? bindS[0][src.id] : src.state && src.state.secretId || "";
        busyS[1](true);
        msgS[1]("");
        C.call(api, "connector.sourceBind", { id: src.id, secretId }).then(function() {
          busyS[1](false);
          s.refresh();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function toggle(src) {
        busyS[1](true);
        C.call(api, "connector.sourceDelivery", { id: src.id, enabled: !(src.state && src.state.deliveryEnabled) }).then(function() {
          busyS[1](false);
          s.refresh();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function del(src) {
        if (!window.confirm("删除来源「" + src.name + "」？本机条目会保留。")) return;
        busyS[1](true);
        C.call(api, "connector.sourceDelete", { id: src.id }).then(function() {
          busyS[1](false);
          s.refresh();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      var f = formS[0], d = f ? driver(f.driver) : null;
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "来源"), h("p", { className: "wbc-sub" }, "一个来源一条定义；RSS 定时抓取，Webhook 等待外部推送。")), h("div", { className: "wbc-row" }, h(C.Btn, { h, onClick: s.refresh }, "刷新"), h(C.Btn, { h, kind: "primary", onClick: startCreate, disabled: drivers.length === 0 }, "新建来源"))),
        msgS[0] ? h(C.Notice, { h, kind: msgS[0].indexOf("完成") >= 0 ? "ok" : "error", text: msgS[0] }) : null,
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        f ? h(SourceForm, { h, C, form: f, driver: d, drivers, secrets, setField, setConfig, save, busy: busyS[0], onCancel: function() {
          formS[1](null);
        } }) : null,
        s.loading ? h(C.Empty, { h, text: "加载中…" }) : rows.length === 0 ? h(C.Empty, { h, text: "还没有来源。" }) : rows.map(function(src) {
          var st = src.state || {};
          return h(
            "div",
            { key: src.id, className: "wbc-card" },
            h(
              "div",
              { className: "wbc-head" },
              h(
                "div",
                null,
                h("div", { className: "wbc-row" }, h("strong", null, src.name), h(C.Pill, { h }, src.driver), h(C.Pill, { h, kind: src.enabled ? "ok" : "warn" }, src.enabled ? "启用" : "停用"), st.lastStatus === "error" ? h(C.Pill, { h, kind: "error" }, "错误") : null),
                h("p", { className: "wbc-sub" }, (src.scheduleSec ? "每 " + src.scheduleSec + " 秒" : "仅手动/推送") + " · " + (src.sink === "message" ? "投递到消息" : "只入库") + (st.secretId ? " · 已绑定凭据" : " · 未绑定凭据"))
              ),
              h("div", { className: "wbc-row" }, h(C.Btn, { h, onClick: function() {
                run(src);
              }, disabled: busyS[0] }, "立即运行"), h(C.Btn, { h, onClick: function() {
                toggle(src);
              }, disabled: busyS[0] }, st.deliveryEnabled ? "关闭投递" : "开启投递"), h(C.Btn, { h, onClick: function() {
                startEdit(src);
              } }, "编辑"), h(C.Btn, { h, kind: "danger", onClick: function() {
                del(src);
              } }, "删除"))
            ),
            h(
              "div",
              { className: "wbc-grid", style: { marginTop: "8px" } },
              h("div", { className: "wbc-sub" }, "上次运行：", C.fmtTime(st.lastRunAt, lang)),
              h("div", { className: "wbc-sub" }, "下次：", st.nextRunAt ? C.fmtTime(st.nextRunAt, lang) : "—"),
              h("div", { className: "wbc-sub" }, "失败次数：", st.failCount || 0),
              st.lastError ? h("div", { className: "wbc-sub" }, "错误：", st.lastError) : null
            ),
            h("div", { className: "wbc-row", style: { marginTop: "8px" } }, h("span", { className: "wbc-sub" }, "凭据"), h(DS.Select, { value: bindS[0][src.id] !== void 0 ? bindS[0][src.id] : st.secretId || "", onChange: function(e) {
              var n = Object.assign({}, bindS[0]);
              n[src.id] = e.target.value;
              bindS[1](n);
            } }, h("option", { value: "" }, "不绑定"), secrets.map(function(x) {
              return h("option", { key: x.id, value: x.id }, x.name);
            })), h(C.Btn, { h, onClick: function() {
              bind(src);
            }, disabled: busyS[0] }, "保存绑定")),
            h(C.Json, { h, value: src.config })
          );
        })
      );
    };
    module2.exports.SourceForm = SourceForm;
  }
});

// packages/addons/connector/client/shared/source-editor.cjs
var require_source_editor = __commonJS({
  "packages/addons/connector/client/shared/source-editor.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var C = require_common();
    var S = require_session();
    var Legacy = require_sources();
    function defaults(driver) {
      var out = {};
      var fields = driver && driver.configFields || [];
      fields.forEach(function(f) {
        if (f.default !== void 0) out[f.name] = f.default;
        else if (f.type === "boolean") out[f.name] = false;
        else out[f.name] = "";
      });
      return out;
    }
    function initial(source, drivers) {
      if (source) {
        return {
          id: source.id,
          name: source.name,
          driver: source.driver,
          config: Object.assign({}, source.config),
          scheduleSec: source.scheduleSec,
          sink: source.sink,
          enabled: source.enabled,
          secretId: source.state && source.state.secretId || ""
        };
      }
      var d = drivers[0];
      return {
        id: "",
        name: "",
        driver: d ? d.id : "rss",
        config: defaults(d),
        scheduleSec: 900,
        sink: "message",
        enabled: true,
        secretId: ""
      };
    }
    function SourceEditor(props) {
      var h = props.h, api = props.api;
      var drv = S.useQuery(React, api, "connector.driverList", {});
      var sec = S.useQuery(React, api, "vault.secretList", {});
      var drivers = drv.data && drv.data.drivers || [];
      var secrets = sec.data && sec.data.items || [];
      var formS = React.useState(null);
      var busyS = React.useState(false);
      var errS = React.useState("");
      var form = formS[0];
      React.useEffect(function() {
        if (formS[0] === null && (drivers.length > 0 || !drv.loading)) formS[1](initial(props.source, drivers));
      }, [drivers.length, drv.loading]);
      function setField(k, v) {
        formS[1](function(f) {
          var n = Object.assign({}, f);
          n[k] = v;
          return n;
        });
      }
      function setConfig(k, v, type) {
        var val = v;
        if (type === "number") val = v === "" ? "" : Number(v);
        if (type === "boolean") val = Boolean(v);
        formS[1](function(f) {
          var n = Object.assign({}, f);
          n.config = Object.assign({}, f.config);
          n.config[k] = val;
          return n;
        });
      }
      function save() {
        var f = formS[0];
        if (!f || busyS[0]) return;
        if (!String(f.name || "").trim()) {
          errS[1]("请填写名称");
          return;
        }
        busyS[1](true);
        errS[1]("");
        S.saveSource(api, f).then(
          function() {
            busyS[1](false);
            if (props.onSaved) props.onSaved();
          },
          function(e) {
            busyS[1](false);
            errS[1](C.errText(e));
          }
        );
      }
      if (!form) return h("div", { className: "wbc-sheet" }, h(C.Empty, { h, text: "读取驱动配置…" }));
      var driver = drivers.filter(function(d) {
        return d.id === form.driver;
      })[0] || null;
      return h("div", { className: "wbc-sheet wbc-editor" }, [
        errS[0] ? h(C.Notice, { key: "e", h, kind: "error", text: errS[0] }) : null,
        h(Legacy.SourceForm, {
          key: "form",
          h,
          C,
          form,
          driver,
          drivers,
          secrets,
          setField,
          setConfig,
          save,
          busy: busyS[0],
          onCancel: props.onCancel
        })
      ]);
    }
    module2.exports = SourceEditor;
  }
});

// packages/addons/connector/client/shared/source-panels.cjs
var require_source_panels = __commonJS({
  "packages/addons/connector/client/shared/source-panels.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PN = require_panels();
    var SE = require_source_editor();
    var STATUS_OPTIONS = [
      { key: "all", label: "全部来源" },
      { key: "error", label: "失败" },
      { key: "never", label: "未运行" },
      { key: "ok", label: "正常" },
      { key: "paused", label: "已暂停" }
    ];
    function SourceRunsPanel(props) {
      var h = props.h, React = props.React, api = props.api;
      var q = S.useQuery(React, api, "connector.runList", { pageSize: 50 });
      if (q.loading && !q.hasData) return h(P.LoadingState, { h, React, lang: props.lang });
      if (q.error && !q.hasData) return h(P.ErrorState, { h, React, error: q.error, onRetry: q.refresh });
      var runs = P.runsSorted(q.data && q.data.items || []).filter(function(r) {
        return r.sourceId === props.sourceId;
      });
      if (!runs.length) {
        return h(P.EmptyState, {
          h,
          React,
          lang: props.lang,
          title: "这个来源还没有运行记录",
          description: "点「重跑」运行一次后，记录会出现在这里。"
        });
      }
      return h("div", { className: "wbc-timeline" }, runs.map(function(r) {
        return h(P.RunItem, { key: r.id, h, C, run: r, lang: props.lang, open: false, onToggle: function() {
        } });
      }));
    }
    function createSourcePanels(ctx) {
      var h = ctx.h, React = ctx.React, api = ctx.api, ps = ctx.ps, vs = ctx.vs, patch = ctx.patch;
      function openFilter() {
        ps.push({
          id: "filter",
          kind: "bottom",
          title: "筛选来源",
          subtitle: "按健康状态收窄",
          height: "half",
          render: function(c) {
            return h("div", { className: "wbc-sheet-wrap" }, [
              h(PN.OptionSheet, {
                key: "o",
                h,
                C,
                React,
                value: { status: vs.status },
                groups: [{ key: "status", title: "按状态", options: STATUS_OPTIONS }],
                onPick: function(g, key) {
                  patch({ status: key });
                  c.close();
                }
              }),
              h(
                "div",
                { key: "f", className: "wbc-sheet-foot" },
                h(C.Btn, { h, onClick: function() {
                  patch({ status: "all" });
                  c.close();
                } }, "清除筛选")
              )
            ]);
          }
        });
      }
      function openSearch() {
        ps.push({
          id: "search",
          kind: "full",
          title: "搜索来源",
          hideBase: true,
          height: "large",
          render: function(c) {
            return h(PN.SearchSheet, {
              h,
              C,
              React,
              value: vs.q,
              label: "来源名称",
              placeholder: "输入来源名称",
              onSubmit: function(v) {
                patch({ q: v });
                c.close();
              },
              onClear: function() {
                patch({ q: "" });
              }
            });
          }
        });
      }
      function openEdit(src) {
        ps.push({
          id: "edit:" + (src && src.id ? src.id : "new"),
          kind: "full",
          title: src && src.id ? "编辑来源" : "新建来源",
          hideBase: true,
          height: "large",
          render: function(c) {
            return h(SE, {
              h,
              React,
              api,
              source: src && src.id ? src : null,
              onSaved: function() {
                c.close();
                if (ctx.onEditSaved) ctx.onEditSaved();
              },
              onCancel: function() {
                c.close();
              }
            });
          }
        });
      }
      function openActions(src) {
        ps.push({
          id: "actions:" + src.id,
          kind: "bottom",
          title: src.name,
          subtitle: P.statusOf(src).label,
          height: "half",
          render: function(c) {
            return h(PN.SourceActions, {
              h,
              C,
              React,
              src,
              lastRunText: P.shortTime((src.state || {}).lastRunAt, ctx.lang),
              onEdit: function() {
                ps.closeAll();
                openEdit(src);
              },
              onRuns: function() {
                ps.replace({
                  id: "runs:" + src.id,
                  kind: "bottom",
                  title: "运行记录 · " + src.name,
                  height: "72%",
                  render: function() {
                    return h(SourceRunsPanel, { h, React, api, lang: ctx.lang, sourceId: src.id });
                  }
                });
              },
              onPause: function() {
                var next = src.enabled === false;
                S.updateSource(api, src.id, { enabled: next }).then(
                  function() {
                    c.close();
                    S.setNotice(api, { tone: "ok", text: (next ? "已启用「" : "已暂停「") + src.name + "」" });
                  },
                  function(e) {
                    S.setNotice(api, { tone: "error", text: C.errText(e) });
                  }
                );
              },
              onDelete: function() {
                ps.closeAll();
                if (ctx.confirmS) ctx.confirmS[1](src);
              }
            });
          }
        });
      }
      return { openFilter, openSearch, openEdit, openActions };
    }
    module2.exports = { createSourcePanels, SourceRunsPanel, STATUS_OPTIONS };
  }
});

// packages/addons/connector/client/views/sources/mid.cjs
var require_mid = __commonJS({
  "packages/addons/connector/client/views/sources/mid.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var SP = require_source_panels();
    var PS = require_panel_host();
    module2.exports = function SourcesMid(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var s = S.useSession(React, api);
      var pair = S.useViewState(React, api, "sources", { status: "all", q: "", selected: "", scroll: 0 });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.sourceList", { q: vs.q });
      var runQ = S.useQuery(React, api, "connector.runList", { pageSize: 50 });
      S.useQuery(React, api, "connector.driverList", {});
      S.useQuery(React, api, "vault.secretList", {});
      var ps = S.panelsOf(api, "sources");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var confirmS = React.useState(null);
      var delBusyS = React.useState(false);
      var listRef = React.useRef(null);
      React.useEffect(function() {
        if (listRef.current) listRef.current.scrollTop = vs.scroll || 0;
      }, []);
      var PANELS = SP.createSourcePanels({
        h,
        React,
        api,
        ps,
        vs,
        patch,
        lang,
        confirmS
      });
      var all = q.data && q.data.items || [];
      var rows = P.sortSources(all);
      var visible = P.filterSources(rows, { status: vs.status });
      var sum = P.summarize(rows);
      var latestRuns = runQ.data && runQ.data.items || [];
      var selected = visible.filter(function(x) {
        return x.id === vs.selected;
      })[0] || null;
      function runOne(src) {
        S.runSource(api, src).catch(function() {
        });
      }
      function doDelete() {
        var src = confirmS[0];
        if (!src) return;
        delBusyS[1](true);
        S.deleteSource(api, src).then(
          function() {
            delBusyS[1](false);
            confirmS[1](null);
            patch({ selected: "" });
            S.setNotice(api, { tone: "ok", text: "已删除「" + src.name + "」，本机条目保留" });
          },
          function(e) {
            delBusyS[1](false);
            S.setNotice(api, { tone: "error", text: C.errText(e) });
          }
        );
      }
      var list;
      if (q.error && !q.hasData) {
        list = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        list = h(P.LoadingState, { h, React, lang });
      } else if (!visible.length) {
        list = h(P.EmptyState, {
          h,
          React,
          lang,
          title: rows.length ? "没有符合筛选的来源" : "还没有来源",
          description: rows.length ? "换一个状态，或清除筛选看全部来源。" : "新建一个 RSS 或 Webhook 来源，运行一次后这里会显示健康状态。",
          actionLabel: rows.length ? "清除筛选" : "新建来源",
          onAction: rows.length ? function() {
            patch({ status: "all" });
          } : function() {
            PANELS.openEdit(null);
          }
        });
      } else {
        list = h("div", { className: "wbc-src-rows", ref: listRef, onScroll: function(e) {
          vs.scroll = e.currentTarget.scrollTop;
        } }, visible.map(function(src) {
          var st = P.statusOf(src);
          var state = src.state || {};
          var running = !!s.running[src.id];
          var on = selected && selected.id === src.id;
          return h("div", {
            key: src.id,
            className: "wbc-src-row",
            "data-status": st.key,
            "data-active": on ? "1" : "0",
            role: "button",
            tabIndex: 0,
            onClick: function() {
              patch({ selected: src.id });
            },
            onKeyDown: function(e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                patch({ selected: src.id });
              }
            }
          }, [
            h("span", { key: "d", className: "wbc-src-dot", "data-tone": st.tone, "aria-hidden": "true" }),
            h("span", { key: "n", className: "wbc-src-row-name" }, src.name),
            h("span", { key: "s", className: "wbc-src-row-state" }, st.label),
            h("span", { key: "t", className: "wbc-src-row-time" }, P.shortTime(state.lastRunAt, lang)),
            Number(state.failCount) > 0 ? h("span", { key: "f", className: "wbc-src-row-fail" }, state.failCount + " 次") : null,
            h(C.Btn, {
              key: "r",
              h,
              className: "wbc-row-run",
              disabled: running,
              onClick: function(e) {
                e.stopPropagation();
                runOne(src);
              }
            }, running ? "…" : "重跑")
          ]);
        }));
      }
      var detail;
      if (!selected) {
        detail = h("div", { className: "wbc-src-detail-empty" }, h(C.Empty, { h, text: "选中左侧来源查看详情" }));
      } else {
        var dstate = selected.state || {};
        var dst = P.statusOf(selected);
        var lastRun = P.lastRunOf(latestRuns, selected.id);
        detail = h("div", { className: "wbc-src-detail" }, [
          h("div", { key: "h", className: "wbc-src-detail-head" }, [
            h("span", { key: "d", className: "wbc-src-dot", "data-tone": dst.tone, "aria-hidden": "true" }),
            h("strong", { key: "n", className: "wbc-src-detail-name" }, selected.name),
            h("span", { key: "s", className: "wbc-src-detail-state" }, dst.label)
          ]),
          dstate.lastError ? h("pre", { key: "e", className: "wbc-src-detail-error" }, dstate.lastError) : null,
          h("dl", { key: "m", className: "wbc-detail-list" }, [
            h("div", { key: "drv", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "类型"), h("dd", { key: "v" }, selected.driver || "—")]),
            h("div", { key: "sch", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "调度"), h("dd", { key: "v" }, selected.scheduleSec ? "每 " + selected.scheduleSec + " 秒" : "仅手动/推送")]),
            h("div", { key: "sink", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "投递"), h("dd", { key: "v" }, selected.sink === "message" ? "投递到消息" : "只入库")]),
            h("div", { key: "sec", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "凭据"), h("dd", { key: "v" }, dstate.secretId ? "已绑定" : "未绑定")]),
            h("div", { key: "last", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "上次运行"), h("dd", { key: "v" }, P.shortTime(dstate.lastRunAt, lang) + (lastRun ? " · 新增 " + (lastRun.inserted || 0) + " 条" : ""))]),
            h("div", { key: "next", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "下次运行"), h("dd", { key: "v" }, dstate.nextRunAt ? P.shortTime(dstate.nextRunAt, lang) : "—")]),
            h("div", { key: "fail", className: "wbc-detail-row" }, [h("dt", { key: "k" }, "连续失败"), h("dd", { key: "v" }, (dstate.failCount || 0) + " 次")])
          ]),
          h("div", { key: "a", className: "wbc-src-detail-acts" }, [
            h(C.Btn, { key: "run", h, kind: "primary", disabled: !!s.running[selected.id], onClick: function() {
              runOne(selected);
            } }, s.running[selected.id] ? "运行中…" : "重跑"),
            h(C.Btn, { key: "edit", h, onClick: function() {
              PANELS.openEdit(selected);
            } }, "编辑"),
            h(C.Btn, { key: "runs", h, onClick: function() {
              PANELS.openActions(selected);
            } }, "运行记录"),
            h(C.Btn, { key: "del", h, kind: "danger", onClick: function() {
              confirmS[1](selected);
            } }, "删除")
          ]),
          h(C.Json, { key: "cfg", h, value: selected.config })
        ]);
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "来源",
          sub: sum.failed ? sum.failed + " 个失败" : "全部正常",
          actions: [
            h(C.Btn, { key: "s", h, "aria-label": "搜索来源", onClick: PANELS.openSearch }, "搜索"),
            h(C.Btn, { key: "f", h, className: vs.status !== "all" ? "is-on" : void 0, onClick: PANELS.openFilter }, vs.status !== "all" ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "n", h, kind: "primary", onClick: function() {
              PANELS.openEdit(null);
            } }, "新建来源"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新来源", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: s.notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        h("div", { key: "split", className: "wbc-src-split" }, [list, detail])
      ]);
      return h("div", { className: "wbc-shell wbc-sources-mid" }, [
        h(PS.PanelHost, { key: "panels", h, React, store: ps }, page),
        confirmS[0] ? h(P.ConfirmDialog, {
          key: "confirm",
          h,
          C,
          React,
          title: "删除来源",
          busy: delBusyS[0],
          confirmLabel: "删除来源",
          onCancel: function() {
            confirmS[1](null);
          },
          onConfirm: doDelete
        }, [
          h("p", { key: "p" }, "删除「" + confirmS[0].name + "」后不再抓取与调度；已抓到的内容与运行记录仍保留在本机。"),
          h("p", { key: "q", className: "wbc-muted" }, "这个动作不能撤销，需要时可以重新新建来源。")
        ]) : null
      ]);
    };
  }
});

// packages/addons/connector/client/views/sources/compact.cjs
var require_compact = __commonJS({
  "packages/addons/connector/client/views/sources/compact.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var SP = require_source_panels();
    var PS = require_panel_host();
    var SB = require_sticky_bar();
    module2.exports = function SourcesCompact(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var s = S.useSession(React, api);
      var pair = S.useViewState(React, api, "sources", { status: "all", q: "", expanded: "", scroll: 0 });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.sourceList", { q: vs.q });
      var runQ = S.useQuery(React, api, "connector.runList", { pageSize: 50 });
      S.useQuery(React, api, "connector.driverList", {});
      S.useQuery(React, api, "vault.secretList", {});
      var ps = S.panelsOf(api, "sources");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var pageRef = React.useRef(null);
      React.useEffect(function() {
        if (pageRef.current) pageRef.current.scrollTop = vs.scroll || 0;
      }, []);
      var confirmS = React.useState(null);
      var PANELS = SP.createSourcePanels({
        h,
        React,
        api,
        ps,
        vs,
        patch,
        lang,
        confirmS
      });
      var all = q.data && q.data.items || [];
      var rows = P.sortSources(all);
      var visible = P.filterSources(rows, { status: vs.status });
      var sum = P.summarize(rows);
      var latestRuns = runQ.data && runQ.data.items || [];
      function runOne(src) {
        S.runSource(api, src).catch(function() {
        });
      }
      var body;
      if (q.error && !q.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else if (!rows.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有来源",
          description: "新建一个 RSS 或 Webhook 来源，运行一次后这里会显示健康状态。",
          actionLabel: "新建来源",
          onAction: function() {
            PANELS.openEdit(null);
          }
        });
      } else if (!visible.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的来源",
          description: "换一个状态，或清除筛选看全部来源。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ status: "all" });
          }
        });
      } else {
        body = h("div", { className: "wbc-src-grid wbc-src-grid-2" }, visible.map(function(src) {
          var st = P.statusOf(src);
          var state = src.state || {};
          return h(P.SourceCard, {
            key: src.id,
            h,
            C,
            src,
            status: st,
            lang,
            lastRun: P.lastRunOf(latestRuns, src.id),
            running: !!s.running[src.id],
            expanded: vs.expanded === src.id,
            extraMeta: [
              state.nextRunAt ? "下次 " + P.shortTime(state.nextRunAt, lang) : "仅手动/推送",
              "连续失败 " + (state.failCount || 0) + " 次"
            ],
            onRun: runOne,
            onMore: PANELS.openActions,
            onToggle: function(id) {
              patch({ expanded: vs.expanded === id ? "" : id });
            },
            density: "D3"
          });
        }));
      }
      var summary = h("div", { className: "wbc-src-summary", "data-tone": sum.failed ? "danger" : "ok" }, [
        h("strong", { key: "t" }, sum.failed ? sum.failed + " 个来源失败" : "全部正常"),
        h("span", { key: "s" }, sum.total + " 个来源 · " + sum.ok + " 正常" + (sum.paused ? " · " + sum.paused + " 暂停" : ""))
      ]);
      var page = h("div", {
        className: "wbc-wrap wbc-narrow-page",
        ref: pageRef,
        onScroll: function(e) {
          vs.scroll = e.currentTarget.scrollTop;
        }
      }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "来源",
          sub: sum.ok + "/" + sum.total + " 正常",
          actions: [
            h(C.Btn, { key: "s", h, "aria-label": "搜索来源", onClick: PANELS.openSearch }, "搜索"),
            h(C.Btn, { key: "f", h, className: vs.status !== "all" ? "is-on" : void 0, onClick: PANELS.openFilter }, vs.status !== "all" ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新来源", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: s.notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        summary,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-sources-compact" }, [
        h(PS.PanelHost, { key: "panels", h, React, store: ps }, page),
        h(SB.StickyBar, {
          key: "bottom",
          h,
          React,
          flow: "fixed",
          actions: [
            { key: "create", label: "新建来源", onClick: function() {
              PANELS.openEdit(null);
            } },
            { key: "runall", label: s.runningAll ? "运行中…" : "运行全部", primary: true, onClick: function() {
              S.runAll(api, rows).catch(function() {
              });
            } }
          ]
        })
      ]);
    };
  }
});

// packages/addons/connector/client/views/sources/narrow.cjs
var require_narrow2 = __commonJS({
  "packages/addons/connector/client/views/sources/narrow.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var SP = require_source_panels();
    var PS = require_panel_host();
    var SB = require_sticky_bar();
    module2.exports = function SourcesNarrow(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var s = S.useSession(React, api);
      var pair = S.useViewState(React, api, "sources", { status: "all", q: "", expanded: "", scroll: 0 });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.sourceList", { q: vs.q });
      var runQ = S.useQuery(React, api, "connector.runList", { pageSize: 50 });
      S.useQuery(React, api, "connector.driverList", {});
      S.useQuery(React, api, "vault.secretList", {});
      var ps = S.panelsOf(api, "sources");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var confirmS = React.useState(null);
      var delBusyS = React.useState(false);
      var pageRef = React.useRef(null);
      React.useEffect(function() {
        if (pageRef.current) pageRef.current.scrollTop = vs.scroll || 0;
      }, []);
      var PANELS = SP.createSourcePanels({
        h,
        React,
        api,
        ps,
        vs,
        patch,
        lang,
        confirmS
      });
      var all = q.data && q.data.items || [];
      var rows = P.sortSources(all);
      var visible = P.filterSources(rows, { status: vs.status });
      var sum = P.summarize(rows);
      var latestRuns = runQ.data && runQ.data.items || [];
      function runOne(src) {
        S.runSource(api, src).catch(function() {
        });
      }
      function doDelete() {
        var src = confirmS[0];
        if (!src) return;
        delBusyS[1](true);
        S.deleteSource(api, src).then(
          function() {
            delBusyS[1](false);
            confirmS[1](null);
            S.setNotice(api, { tone: "ok", text: "已删除「" + src.name + "」，本机条目保留" });
          },
          function(e) {
            delBusyS[1](false);
            S.setNotice(api, { tone: "error", text: C.errText(e) });
          }
        );
      }
      var body;
      if (q.error && !q.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else if (!rows.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有来源",
          description: "新建一个 RSS 或 Webhook 来源，运行一次后这里会显示健康状态。",
          actionLabel: "新建来源",
          onAction: function() {
            PANELS.openEdit(null);
          }
        });
      } else if (!visible.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的来源",
          description: "换一个状态，或清除筛选看全部来源。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ status: "all" });
          }
        });
      } else {
        body = h("div", { className: "wbc-src-list" }, visible.map(function(src) {
          return h(P.SourceCard, {
            key: src.id,
            h,
            C,
            src,
            status: P.statusOf(src),
            lang,
            lastRun: P.lastRunOf(latestRuns, src.id),
            running: !!s.running[src.id],
            expanded: vs.expanded === src.id,
            onRun: runOne,
            onMore: PANELS.openActions,
            onToggle: function(id) {
              patch({ expanded: vs.expanded === id ? "" : id });
            },
            density: "D2"
          });
        }));
      }
      var summary = h("div", { className: "wbc-src-summary", "data-tone": sum.failed ? "danger" : "ok" }, [
        h("strong", { key: "t" }, sum.failed ? sum.failed + " 个来源失败" : "全部正常"),
        h("span", { key: "s" }, sum.total + " 个来源 · " + sum.ok + " 正常" + (sum.paused ? " · " + sum.paused + " 暂停" : ""))
      ]);
      var page = h("div", {
        className: "wbc-wrap wbc-narrow-page",
        ref: pageRef,
        onScroll: function(e) {
          vs.scroll = e.currentTarget.scrollTop;
        }
      }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "来源",
          sub: sum.ok + "/" + sum.total + " 正常",
          actions: [
            h(C.Btn, { key: "s", h, "aria-label": "搜索来源", onClick: PANELS.openSearch }, "搜索"),
            h(C.Btn, { key: "f", h, className: vs.status !== "all" ? "is-on" : void 0, onClick: PANELS.openFilter }, vs.status !== "all" ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新来源", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: s.notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        summary,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-sources-narrow" }, [
        h(PS.PanelHost, { key: "panels", h, React, store: ps }, page),
        h(SB.StickyBar, {
          key: "bottom",
          h,
          React,
          flow: "fixed",
          actions: [
            { key: "create", label: "新建来源", onClick: function() {
              PANELS.openEdit(null);
            } },
            { key: "runall", label: s.runningAll ? "运行中…" : "运行全部", primary: true, onClick: function() {
              S.runAll(api, rows).catch(function() {
              });
            } }
          ]
        }),
        confirmS[0] ? h(P.ConfirmDialog, {
          key: "confirm",
          h,
          C,
          React,
          title: "删除来源",
          busy: delBusyS[0],
          confirmLabel: "删除来源",
          onCancel: function() {
            confirmS[1](null);
          },
          onConfirm: doDelete
        }, [
          h("p", { key: "p" }, "删除「" + confirmS[0].name + "」后不再抓取与调度；已抓到的内容与运行记录仍保留在本机。"),
          h("p", { key: "q", className: "wbc-muted" }, "这个动作不能撤销，需要时可以重新新建来源。")
        ]) : null
      ]);
    };
  }
});

// packages/addons/connector/client/views/items/mid.cjs
var require_mid2 = __commonJS({
  "packages/addons/connector/client/views/items/mid.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PL = require_panels();
    var PS = require_panel_host();
    module2.exports = function ItemsMid(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var pair = S.useViewState(React, api, "items", { source: "", status: "", days: "0", q: "", selected: "" });
      var vs = pair[0], patch = pair[1];
      var args = { q: vs.q, pageSize: 100 };
      if (vs.source) args.sourceId = vs.source;
      var q = S.useQuery(React, api, "connector.itemList", args);
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var ps = S.panelsOf(api, "items");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var sources = srcQ.data && srcQ.data.items || [];
      var all = q.data && q.data.items || [];
      var rows = all.filter(function(it) {
        if (vs.status && P.itemTone(it) !== vs.status) return false;
        if (vs.days && !P.withinDays(it.publishedAt || it.fetchedAt, Number(vs.days))) return false;
        return true;
      });
      var filtered = !!(vs.source || vs.status || vs.days !== "0");
      var current = rows.filter(function(x) {
        return x.id === vs.selected;
      })[0] || rows[0] || null;
      function openFilter() {
        var srcOpts = [{ key: "", label: "全部来源", hint: "不按来源筛选" }].concat(sources.map(function(s) {
          return { key: s.id, label: s.name, hint: s.driver || "" };
        }));
        ps.push({
          id: "items-filter",
          kind: "bottom",
          title: "筛选内容",
          height: "72%",
          render: function(ctx) {
            return h(PL.OptionSheet, {
              h,
              C,
              React,
              value: { source: vs.source, status: vs.status, days: vs.days },
              groups: [
                { key: "source", title: "来源", options: srcOpts },
                {
                  key: "status",
                  title: "可打开",
                  options: [
                    { key: "", label: "全部", hint: "" },
                    { key: "link", label: "有原文链接", hint: "点开能跳原文" },
                    { key: "text", label: "只有摘要", hint: "没有原文链接" }
                  ]
                },
                {
                  key: "days",
                  title: "时间",
                  options: [
                    { key: "7", label: "最近 7 天", hint: "" },
                    { key: "30", label: "最近 30 天", hint: "" },
                    { key: "0", label: "全部时间", hint: "" }
                  ]
                }
              ],
              onPick: function(group, key) {
                var next = {};
                next[group] = key;
                patch(next);
                if (group === "source") ctx.close();
              }
            });
          }
        });
      }
      var list;
      if (q.error && !q.hasData) {
        list = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        list = h(P.LoadingState, { h, React, lang });
      } else if (!all.length) {
        list = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有内容",
          description: "先去来源页运行一次抓取，抓到的新内容会出现在这里。"
        });
      } else if (!rows.length) {
        list = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的内容",
          description: "换一个来源、可打开状态或时间范围，或清除筛选看全部。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ source: "", status: "", days: "0" });
          }
        });
      } else {
        list = h("div", { className: "wbc-item-rows" }, rows.map(function(it) {
          var on = current && current.id === it.id;
          return h("div", {
            key: it.id,
            className: "wbc-item-row",
            "data-active": on ? "1" : "0",
            role: "button",
            tabIndex: 0,
            onClick: function() {
              patch({ selected: it.id });
            },
            onKeyDown: function(e) {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                patch({ selected: it.id });
              }
            }
          }, [
            h("strong", { key: "t", className: "wbc-item-row-title" }, it.title || "（无标题）"),
            h("span", { key: "m", className: "wbc-item-row-meta" }, (it.sourceName || "未知来源") + " · " + P.shortTime(it.publishedAt || it.fetchedAt, lang)),
            h(C.Pill, { key: "b", h, kind: P.itemTone(it) === "link" ? "ok" : "warn" }, P.itemBadge(it))
          ]);
        }));
      }
      var detail;
      if (!current) {
        detail = h("div", { className: "wbc-item-detail-empty" }, h(C.Empty, { h, text: "选中左侧内容查看详情" }));
      } else {
        detail = h("div", { className: "wbc-item-detail" }, h(PL.ItemDetail, {
          key: "d",
          h,
          parts: P,
          item: current,
          lang
        }));
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "内容",
          sub: all.length + " 条" + (filtered ? "（已筛选）" : ""),
          actions: [
            h(C.Btn, { key: "f", h, className: filtered ? "is-on" : void 0, onClick: openFilter }, filtered ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新内容", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        h("div", { key: "split", className: "wbc-items-split" }, [list, detail])
      ]);
      return h("div", { className: "wbc-shell wbc-items-mid" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// packages/addons/connector/client/views/items/frame.cjs
var require_frame = __commonJS({
  "packages/addons/connector/client/views/items/frame.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PL = require_panels();
    var PS = require_panel_host();
    var DAY_OPTS = [
      { key: "7", label: "最近 7 天", hint: "" },
      { key: "30", label: "最近 30 天", hint: "" },
      { key: "0", label: "全部时间", hint: "" }
    ];
    module2.exports = function ItemsFrame(props, layout) {
      var two = layout === "two";
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var pair = S.useViewState(React, api, "items", { source: "", status: "", days: "0", q: "" });
      var vs = pair[0], patch = pair[1];
      var args = { q: vs.q, pageSize: 100 };
      if (vs.source) args.sourceId = vs.source;
      var q = S.useQuery(React, api, "connector.itemList", args);
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var ps = S.panelsOf(api, "items");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var sources = srcQ.data && srcQ.data.items || [];
      var all = q.data && q.data.items || [];
      var rows = all.filter(function(it) {
        if (vs.status && P.itemTone(it) !== vs.status) return false;
        if (vs.days && !P.withinDays(it.publishedAt || it.fetchedAt, Number(vs.days))) return false;
        return true;
      });
      var filtered = !!(vs.source || vs.status || vs.days !== "0");
      function openItem(it) {
        ps.push({
          id: "item-detail",
          kind: "full",
          title: it.title || "内容详情",
          subtitle: it.sourceName || "",
          hideBase: true,
          render: function(ctx) {
            return h(PL.ItemDetail, { h, parts: P, item: it, lang, close: ctx.close });
          }
        });
      }
      function openFilter() {
        var srcOpts = [{ key: "", label: "全部来源", hint: "不按来源筛选" }].concat(sources.map(function(s) {
          return { key: s.id, label: s.name, hint: s.driver || "" };
        }));
        ps.push({
          id: "items-filter",
          kind: "bottom",
          title: "筛选内容",
          height: "72%",
          render: function(ctx) {
            return h(PL.OptionSheet, {
              h,
              C,
              React,
              value: { source: vs.source, status: vs.status, days: vs.days },
              groups: [
                { key: "source", title: "来源", options: srcOpts },
                {
                  key: "status",
                  title: "可打开",
                  options: [
                    { key: "", label: "全部", hint: "" },
                    { key: "link", label: "有原文链接", hint: "点开能跳原文" },
                    { key: "text", label: "只有摘要", hint: "没有原文链接" }
                  ]
                },
                { key: "days", title: "时间", options: DAY_OPTS }
              ],
              onPick: function(group, key) {
                var next = {};
                next[group] = key;
                patch(next);
                if (group === "source") ctx.close();
              }
            });
          }
        });
      }
      var body;
      if (q.error && !q.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else if (!rows.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的内容",
          description: "换一个来源、可打开状态或时间范围，或清除筛选看全部。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ source: "", status: "", days: "0" });
          }
        });
      } else if (!all.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有内容",
          description: "先去来源页运行一次抓取，抓到的新内容会出现在这里。"
        });
      } else {
        body = h("div", { className: two ? "wbc-items-list wbc-items-grid-2" : "wbc-items-list" }, rows.map(function(it) {
          return h(P.ItemCard, { key: it.id, h, C, item: it, lang, onOpen: openItem });
        }));
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "内容",
          sub: all.length + " 条" + (filtered ? "（已筛选）" : ""),
          actions: [
            h(C.Btn, { key: "s", h, "aria-label": "搜索内容", onClick: function() {
              ps.push({
                id: "items-search",
                kind: "full",
                title: "搜索内容",
                hideBase: true,
                render: function(ctx) {
                  return h(PL.SearchSheet, {
                    h,
                    C,
                    React,
                    value: vs.q,
                    label: "标题或摘要关键词",
                    placeholder: "输入关键词",
                    onSubmit: function(v) {
                      patch({ q: v });
                      ctx.close();
                    },
                    onClear: function() {
                      patch({ q: "" });
                    }
                  });
                }
              });
            } }, "搜索"),
            h(C.Btn, { key: "f", h, className: filtered ? "is-on" : void 0, onClick: openFilter }, filtered ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新内容", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: two ? "wbc-shell wbc-items-compact" : "wbc-shell wbc-items-narrow" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// packages/addons/connector/client/views/items/compact.cjs
var require_compact2 = __commonJS({
  "packages/addons/connector/client/views/items/compact.cjs"(exports2, module2) {
    "use strict";
    var frame = require_frame();
    module2.exports = function ItemsCompact(props) {
      return frame(props, "two");
    };
  }
});

// packages/addons/connector/client/views/items/narrow.cjs
var require_narrow3 = __commonJS({
  "packages/addons/connector/client/views/items/narrow.cjs"(exports2, module2) {
    "use strict";
    var frame = require_frame();
    module2.exports = function ItemsNarrow(props) {
      return frame(props, "single");
    };
  }
});

// packages/addons/connector/client/views/runs/mid.cjs
var require_mid3 = __commonJS({
  "packages/addons/connector/client/views/runs/mid.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PL = require_panels();
    var PS = require_panel_host();
    module2.exports = function RunsMid(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var pair = S.useViewState(React, api, "runs", { status: "", source: "", open: "", detail: "" });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.runList", { pageSize: 100 });
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var ps = S.panelsOf(api, "runs");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var sources = srcQ.data && srcQ.data.items || [];
      var all = P.runsSorted(q.data && q.data.items || []);
      var rows = all.filter(function(r) {
        if (vs.status && P.runTone(r.status) !== vs.status) return false;
        if (vs.source && r.sourceId !== vs.source) return false;
        return true;
      });
      var groups = P.groupRunsByDay(rows, lang);
      var filtered = !!(vs.status || vs.source);
      var current = rows.filter(function(r) {
        return r.id === vs.detail;
      })[0] || rows[0] || null;
      var currentName = current ? P.sourceNameOf(sources, current.sourceId) : "";
      function openFilter() {
        var srcOpts = [{ key: "", label: "全部来源", hint: "不按来源筛选" }].concat(sources.map(function(s) {
          return { key: s.id, label: s.name, hint: s.driver || "" };
        }));
        ps.push({
          id: "runs-filter",
          kind: "bottom",
          title: "筛选",
          height: "62%",
          render: function(ctx) {
            return h(PL.OptionSheet, {
              h,
              C,
              React,
              value: { status: vs.status, source: vs.source },
              groups: [
                {
                  key: "status",
                  title: "运行状态",
                  options: [
                    { key: "", label: "全部状态", hint: "不按状态筛选" },
                    { key: "ok", label: "成功", hint: "只留成功运行" },
                    { key: "danger", label: "失败", hint: "只留失败运行" }
                  ]
                },
                { key: "source", title: "来源", options: srcOpts }
              ],
              onPick: function(group, key) {
                var next = {};
                next[group] = key;
                patch(next);
                if (group === "status") ctx.close();
              }
            });
          }
        });
      }
      function rerun(run) {
        var src = sources.filter(function(x) {
          return x.id === run.sourceId;
        })[0];
        if (!src) {
          S.setNotice(api, { tone: "error", text: "来源已删除，无法重跑" });
          return;
        }
        S.runSource(api, src).then(
          function() {
            S.setNotice(api, { tone: "ok", text: "已重跑「" + src.name + "」" });
          },
          function(e) {
            S.setNotice(api, { tone: "error", text: C.errText(e) });
          }
        );
      }
      var list;
      if (q.error && !q.hasData) {
        list = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        list = h(P.LoadingState, { h, React, lang });
      } else if (!all.length) {
        list = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有运行记录",
          description: "在来源页点一次「运行全部」或「重跑」，这里会按时间倒序记录每次抓取。"
        });
      } else if (!rows.length) {
        list = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的运行",
          description: "换一个状态或来源，或清除筛选看全部记录。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ status: "", source: "" });
          }
        });
      } else {
        list = h("div", { className: "wbc-timeline" }, groups.map(function(g) {
          return h("section", { key: g.key, className: "wbc-day" }, [
            h("h3", { key: "h", className: "wbc-day-head" }, [g.label, h("span", { key: "c", className: "wbc-day-count" }, g.items.length + " 次")]),
            g.items.map(function(run) {
              var on = current && current.id === run.id;
              return h("div", { key: run.id, className: "wbc-run-wrap", "data-active": on ? "1" : "0" }, h(P.RunItem, {
                h,
                C,
                run,
                lang,
                open: false,
                sourceName: P.sourceNameOf(sources, run.sourceId),
                onToggle: function(id) {
                  patch({ detail: id });
                },
                onRerun: rerun
              }));
            })
          ]);
        }));
      }
      var detail;
      if (!current) {
        detail = h("div", { className: "wbc-runs-detail-empty" }, h(C.Empty, { h, text: "选中左侧一条记录查看详情" }));
      } else {
        detail = h("div", { className: "wbc-runs-detail" }, [
          h("div", { key: "h", className: "wbc-runs-detail-head" }, [
            h("span", { key: "d", className: "wbc-run-dot", "data-tone": P.runTone(current.status), "aria-hidden": "true" }),
            h("strong", { key: "t" }, P.runStatusLabel(current.status)),
            h("span", { key: "s", className: "wbc-muted" }, currentName)
          ]),
          h(PL.RunDetail, { key: "b", h, parts: P, run: current, sourceName: currentName, lang }),
          current.status === "error" ? h(C.Btn, { key: "r", h, kind: "danger", onClick: function() {
            rerun(current);
          } }, "重跑这条来源") : null
        ]);
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "运行记录",
          sub: all.length + " 次" + (filtered ? "（已筛选）" : ""),
          actions: [
            h(C.Btn, { key: "f", h, className: filtered ? "is-on" : void 0, onClick: openFilter }, filtered ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新运行记录", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        h("div", { key: "split", className: "wbc-runs-split" }, [list, detail])
      ]);
      return h("div", { className: "wbc-shell wbc-runs-mid" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// packages/addons/connector/client/views/runs/compact.cjs
var require_compact3 = __commonJS({
  "packages/addons/connector/client/views/runs/compact.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PL = require_panels();
    var PS = require_panel_host();
    module2.exports = function RunsCompact(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var pair = S.useViewState(React, api, "runs", { status: "", source: "", open: "", detail: "" });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.runList", { pageSize: 100 });
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var ps = S.panelsOf(api, "runs");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var sources = srcQ.data && srcQ.data.items || [];
      var all = P.runsSorted(q.data && q.data.items || []);
      var rows = all.filter(function(r) {
        if (vs.status && P.runTone(r.status) !== vs.status) return false;
        if (vs.source && r.sourceId !== vs.source) return false;
        return true;
      });
      var groups = P.groupRunsByDay(rows, lang);
      var filtered = !!(vs.status || vs.source);
      function openRunDetail(run) {
        var name = P.sourceNameOf(sources, run.sourceId);
        ps.push({
          id: "run-detail",
          kind: "full",
          title: "运行详情",
          subtitle: name + " · " + P.shortTime(run.startedAt, lang),
          hideBase: true,
          render: function(ctx) {
            return h(PL.RunDetail, { h, parts: P, run, sourceName: name, lang, close: ctx.close });
          }
        });
      }
      function openFilter() {
        var srcOpts = [{ key: "", label: "全部来源", hint: "不按来源筛选" }].concat(sources.map(function(s) {
          return { key: s.id, label: s.name, hint: s.driver || "" };
        }));
        ps.push({
          id: "runs-filter",
          kind: "bottom",
          title: "筛选",
          height: "62%",
          render: function(ctx) {
            return h(PL.OptionSheet, {
              h,
              C,
              React,
              value: { status: vs.status, source: vs.source },
              groups: [
                {
                  key: "status",
                  title: "运行状态",
                  options: [
                    { key: "", label: "全部状态", hint: "不按状态筛选" },
                    { key: "ok", label: "成功", hint: "只留成功运行" },
                    { key: "danger", label: "失败", hint: "只留失败运行" }
                  ]
                },
                { key: "source", title: "来源", options: srcOpts }
              ],
              onPick: function(group, key) {
                var next = {};
                next[group] = key;
                patch(next);
                if (group === "status") ctx.close();
              }
            });
          }
        });
      }
      function rerun(run) {
        var src = sources.filter(function(x) {
          return x.id === run.sourceId;
        })[0];
        if (!src) {
          S.setNotice(api, { tone: "error", text: "来源已删除，无法重跑" });
          return;
        }
        S.runSource(api, src).then(
          function() {
            S.setNotice(api, { tone: "ok", text: "已重跑「" + src.name + "」" });
          },
          function(e) {
            S.setNotice(api, { tone: "error", text: C.errText(e) });
          }
        );
      }
      var body;
      if (q.error && !q.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else if (!all.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有运行记录",
          description: "在来源页点一次「运行全部」或「重跑」，这里会按时间倒序记录每次抓取。"
        });
      } else if (!rows.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的运行",
          description: "换一个状态或来源，或清除筛选看全部记录。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ status: "", source: "" });
          }
        });
      } else {
        body = h("div", { className: "wbc-timeline wbc-timeline-wide" }, groups.map(function(g) {
          return h("section", { key: g.key, className: "wbc-day" }, [
            h("h3", { key: "h", className: "wbc-day-head" }, [g.label, h("span", { key: "c", className: "wbc-day-count" }, g.items.length + " 次")]),
            g.items.map(function(run) {
              return h(P.RunItem, {
                key: run.id,
                h,
                C,
                run,
                lang,
                open: vs.open === run.id,
                sourceName: P.sourceNameOf(sources, run.sourceId),
                onToggle: function(id) {
                  patch({ open: vs.open === id ? "" : id });
                },
                onRerun: rerun,
                onOpenDetail: openRunDetail
              });
            })
          ]);
        }));
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "运行记录",
          sub: all.length + " 次" + (filtered ? "（已筛选）" : ""),
          actions: [
            h(C.Btn, { key: "f", h, className: filtered ? "is-on" : void 0, onClick: openFilter }, filtered ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新运行记录", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-runs-compact" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// packages/addons/connector/client/views/runs/narrow.cjs
var require_narrow4 = __commonJS({
  "packages/addons/connector/client/views/runs/narrow.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PL = require_panels();
    var PS = require_panel_host();
    module2.exports = function RunsNarrow(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var pair = S.useViewState(React, api, "runs", { status: "", source: "", open: "", detail: "" });
      var vs = pair[0], patch = pair[1];
      var q = S.useQuery(React, api, "connector.runList", { pageSize: 100 });
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var ps = S.panelsOf(api, "runs");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var sources = srcQ.data && srcQ.data.items || [];
      var all = P.runsSorted(q.data && q.data.items || []);
      var rows = all.filter(function(r) {
        if (vs.status && P.runTone(r.status) !== vs.status) return false;
        if (vs.source && r.sourceId !== vs.source) return false;
        return true;
      });
      var filtered = !!(vs.status || vs.source);
      function openRunDetail(run) {
        var name = P.sourceNameOf(sources, run.sourceId);
        ps.push({
          id: "run-detail",
          kind: "full",
          title: "运行详情",
          subtitle: name + " · " + P.shortTime(run.startedAt, lang),
          hideBase: true,
          render: function(ctx) {
            return h(PL.RunDetail, { h, parts: P, run, sourceName: name, lang, close: ctx.close });
          }
        });
      }
      function openFilter() {
        var opts = [
          { key: "", label: "全部状态", hint: "不按状态筛选" },
          { key: "ok", label: "成功", hint: "只留成功运行" },
          { key: "danger", label: "失败", hint: "只留失败运行" }
        ];
        var srcOpts = [{ key: "", label: "全部来源", hint: "不按来源筛选" }].concat(sources.map(function(s) {
          return { key: s.id, label: s.name, hint: s.driver || "" };
        }));
        ps.push({
          id: "runs-filter",
          kind: "bottom",
          title: "筛选",
          height: "62%",
          render: function(ctx) {
            return h(PL.OptionSheet, {
              h,
              C,
              React,
              value: { status: vs.status, source: vs.source },
              groups: [
                { key: "status", title: "运行状态", options: opts },
                { key: "source", title: "来源", options: srcOpts }
              ],
              onPick: function(group, key) {
                var next = {};
                next[group] = key;
                patch(next);
                if (group === "status") ctx.close();
              }
            });
          }
        });
      }
      function rerun(run) {
        var src = sources.filter(function(x) {
          return x.id === run.sourceId;
        })[0];
        if (!src) {
          S.setNotice(api, { tone: "error", text: "来源已删除，无法重跑" });
          return;
        }
        S.runSource(api, src).then(
          function() {
            S.setNotice(api, { tone: "ok", text: "已重跑「" + src.name + "」" });
          },
          function(e) {
            S.setNotice(api, { tone: "error", text: C.errText(e) });
          }
        );
      }
      var body;
      if (q.error && !q.hasData) {
        body = h(P.ErrorState, { h, React, lang, error: q.error, onRetry: q.refresh });
      } else if (q.loading && !q.hasData) {
        body = h(P.LoadingState, { h, React, lang });
      } else if (!all.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "还没有运行记录",
          description: "在来源页点一次「运行全部」或「重跑」，这里会按时间倒序记录每次抓取。"
        });
      } else if (!rows.length) {
        body = h(P.EmptyState, {
          h,
          React,
          lang,
          title: "没有符合筛选的运行",
          description: "换一个状态或来源，或清除筛选看全部记录。",
          actionLabel: "清除筛选",
          onAction: function() {
            patch({ status: "", source: "" });
          }
        });
      } else {
        body = h("div", { className: "wbc-timeline" }, rows.map(function(run) {
          return h(P.RunItem, {
            key: run.id,
            h,
            C,
            run,
            lang,
            open: vs.open === run.id,
            sourceName: P.sourceNameOf(sources, run.sourceId),
            onToggle: function(id) {
              patch({ open: vs.open === id ? "" : id });
            },
            onRerun: rerun,
            onOpenDetail: openRunDetail
          });
        }));
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "运行记录",
          sub: all.length + " 次" + (filtered ? "（已筛选）" : ""),
          actions: [
            h(C.Btn, { key: "f", h, className: filtered ? "is-on" : void 0, onClick: openFilter }, filtered ? "筛选 · 已筛选" : "筛选"),
            h(C.Btn, { key: "r", h, "aria-label": "刷新运行记录", onClick: q.refresh }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        q.error && q.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: q.error }) : null,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-runs-narrow" }, h(PS.PanelHost, { h, React, store: ps }, page));
    };
  }
});

// wb-shared:config-client
var require_config_client = __commonJS({
  "wb-shared:config-client"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：config-client 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "config-client")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 config-client，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["config-client"];
  }
});

// packages/addons/connector/client/views/config/narrow.cjs
var require_narrow5 = __commonJS({
  "packages/addons/connector/client/views/config/narrow.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var S = require_session();
    var P = require_parts();
    var PS = require_panel_host();
    var SF = require_section_fold();
    var configClient = require_config_client();
    module2.exports = function ConfigNarrow(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang || "zh";
      var st = S.useQuery(React, api, "connector.status", {}, []);
      var vaultQ = S.useQuery(React, api, "vault.status", {}, []);
      var srcQ = S.useQuery(React, api, "connector.sourceList", {});
      var cfg = configClient.useConfig(api, "connector", { "connector.maxBackoffHours": 6 });
      var ps = S.panelsOf(api, "config");
      var tick = React.useState(0);
      React.useEffect(function() {
        return ps.subscribe(function() {
          tick[1](function(n) {
            return n + 1;
          });
        });
      }, [ps]);
      var Folds = React.useMemo(function() {
        return SF.createSectionFold(React);
      }, [React]);
      var Fold = Folds.SectionFold;
      var confirmS = React.useState(null);
      var busyS = React.useState(false);
      var d = st.data || {}, vault = vaultQ.data || {};
      var sources = srcQ.data && srcQ.data.items || [];
      function doDelete() {
        var src = confirmS[0];
        if (!src) return;
        busyS[1](true);
        S.deleteSource(api, src).then(function() {
          S.setNotice(api, { kind: "ok", text: "已删除来源「" + (src.name || src.id) + "」" });
        }).catch(function(e) {
          S.setNotice(api, { kind: "error", text: "删除失败：" + String(e && e.message || e) });
        }).then(function() {
          busyS[1](false);
          confirmS[1](null);
          srcQ.refresh();
        });
      }
      var confirm = confirmS[0] ? h(P.ConfirmDialog, {
        h,
        React,
        C,
        title: "删除来源「" + (confirmS[0].name || confirmS[0].id) + "」",
        confirmLabel: "确认删除",
        busy: busyS[0],
        onCancel: function() {
          if (!busyS[0]) confirmS[1](null);
        },
        onConfirm: doDelete
      }, [
        h("p", { key: "a", className: "wbc-sub" }, "删除后：该来源停止同步，推送入口随之失效；此操作不可撤销（软删除）。"),
        h("p", { key: "b", className: "wbc-sub" }, "本机已抓取的内容条目会保留；来源绑定的凭据仍留在保险箱，不会一起删除。")
      ]) : null;
      var loading = st.loading && !st.hasData || srcQ.loading && !srcQ.hasData;
      var error = st.error && !st.hasData || srcQ.error && !srcQ.hasData;
      var vaultText = vault.initialized ? !vault.locked ? "已解锁，可绑定凭据" : "已锁定：主口令未输入" : "未初始化";
      function row(key, label, value) {
        return h("div", { key, className: "wbc-cfg-row" }, [
          h("span", { key: "l", className: "wbc-cfg-label" }, label),
          h("span", { key: "v", className: "wbc-cfg-value" }, value)
        ]);
      }
      var body;
      if (error) {
        body = h(P.ErrorState, { h, React, lang, error, onRetry: function() {
          st.refresh();
          srcQ.refresh();
        } });
      } else if (loading) {
        body = h(P.LoadingState, { h, React, lang });
      } else {
        body = h("div", null, [
          h(Fold, {
            key: "sched",
            id: "schedule",
            title: "调度",
            strategy: "first",
            index: 0,
            storageKey: "connector-config",
            count: Number(d.due) || 0,
            countLabel: "到期来源"
          }, [
            row("due", "当前到期", (Number(d.due) || 0) + " 个来源待运行"),
            row("tick", "检查频率", "宿主每 15 秒检查一次，单次最多运行 3 个到期来源"),
            row("gap", "来源间隔", "每个来源间隔最少 60 秒，最长 7 天；0 表示只手动或推送"),
            row("back", "失败退避", "按 60/120/240…秒指数退避，上限 " + cfg.values["connector.maxBackoffHours"] + " 小时；连续失败写 last_error"),
            row("where", "配置入口", "入库条数上限、退避上限与 Webhook 体积上限已迁移到工作台配置页")
          ]),
          h(Fold, {
            key: "vault",
            id: "vault",
            title: "凭据边界",
            strategy: "first",
            index: 1,
            storageKey: "connector-config",
            count: null
          }, [
            row("state", "保险箱", vaultText),
            row("store", "存放", "token 只存在 vault；连接器通过 plugin 租约在内存里取用，列表与数据页都不回显明文"),
            row("go", "入口", "到「保险箱」视图创建/解锁凭据；锁定时本页凭据分区提示，不整屏阻断")
          ]),
          h(Fold, {
            key: "hook",
            id: "webhook",
            title: "Webhook 入口",
            strategy: "first",
            index: 2,
            storageKey: "connector-config"
          }, [
            h("pre", { key: "code", className: "wbc-cfg-code" }, 'POST /workbench/hooks/connector/inbound?source=<sourceId>\nHeader: x-webhook-token: <token>\nBody: {"id":"可选","title":"…","body":"…","url":"…"}'),
            row("scope", "边界", "默认只允许本机回环；公网请用反向代理转到 127.0.0.1，不要直接暴露端口")
          ]),
          h(Fold, {
            key: "drivers",
            id: "drivers",
            title: "驱动",
            strategy: "first",
            index: 3,
            storageKey: "connector-config",
            count: (st.data && st.data.drivers || []).length
          }, (st.data && st.data.drivers || []).map(function(x, i) {
            return h("div", { key: x || i, className: "wbc-cfg-value" }, "· " + x);
          })),
          h(Fold, {
            key: "danger",
            id: "danger",
            title: "危险操作",
            strategy: "first",
            index: 4,
            storageKey: "connector-config",
            count: sources.length,
            countLabel: "个来源",
            className: "wbc-cfg-danger"
          }, sources.length ? sources.map(function(src) {
            return h("div", { key: src.id, className: "wbc-cfg-danger-row" }, [
              h("span", { key: "n", className: "wbc-cfg-danger-name" }, src.name || src.id),
              h("span", { key: "d", className: "wbc-cfg-danger-desc" }, "停止同步，不可撤销"),
              h(C.Btn, { key: "x", h, kind: "danger", "aria-label": "删除来源 " + (src.name || src.id), onClick: function() {
                confirmS[1](src);
              } }, "删除")
            ]);
          }) : [h("p", { key: "none", className: "wbc-sub" }, "还没有来源，没有可删除的对象。")])
        ]);
      }
      var page = h("div", { className: "wbc-wrap wbc-narrow-page" }, [
        h(P.TopBar, {
          key: "bar",
          h,
          title: "设置",
          sub: "调度、投递与凭据边界",
          actions: [
            h(C.Btn, { key: "r", h, "aria-label": "刷新设置", onClick: function() {
              st.refresh();
              vaultQ.refresh();
              srcQ.refresh();
            } }, "刷新")
          ]
        }),
        h(P.NoticeBar, { key: "notice", h, C, notice: S.sessionOf(api).notice, onDismiss: function() {
          S.setNotice(api, null);
        } }),
        st.error && st.hasData ? h(C.Notice, { key: "err", h, kind: "error", text: st.error }) : null,
        body,
        h("div", { key: "gap", className: "wbc-narrow-gap" })
      ]);
      return h("div", { className: "wbc-shell wbc-config-narrow" }, [
        h(PS.PanelHost, { h, React, store: ps }, page),
        confirm
      ]);
    };
  }
});

// packages/addons/connector/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/connector/client/views/stats.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    module2.exports = function StatsView(props) {
      var h = props.h, api = props.api, React = props.React, lang = props.lang || "zh";
      var s = C.useLoad(React, api, "connector.stats", {}, []);
      var d = s.data || {};
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "连接器概览"), h("p", { className: "wbc-sub" }, "RSS 与 Webhook 内容接入；来源定义可同步，凭据和本机状态不出机器。")), h(C.Btn, { h, onClick: s.refresh }, "刷新")),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        h(
          "div",
          { className: "wbc-grid" },
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.sources || 0), h("div", { className: "wbc-kpi-label" }, "来源")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.enabled || 0), h("div", { className: "wbc-kpi-label" }, "启用中")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.items || 0), h("div", { className: "wbc-kpi-label" }, "已抓取内容")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.errorSources || 0), h("div", { className: "wbc-kpi-label" }, "错误来源"))
        ),
        h(
          "div",
          { className: "wbc-card" },
          h("div", { className: "wbc-row" }, h("strong", null, "最近一次运行"), d.lastRun ? h(C.Pill, { h, kind: d.lastRun.status === "ok" ? "ok" : "error" }, d.lastRun.status) : h("span", { className: "wbc-muted" }, "还没有运行记录")),
          d.lastRun ? h("p", { className: "wbc-sub" }, C.fmtTime(d.lastRun.startedAt, lang)) : null
        ),
        h("div", { className: "wbc-card" }, h("strong", null, "开始使用"), h("ol", { className: "wbc-sub" }, h("li", null, "先到「凭据」建立并解锁保险箱（Webhook token 需要）。"), h("li", null, "在「来源」新建 RSS 或 Webhook 来源。"), h("li", null, "按需开启投递，新内容会进入消息域。")))
      );
    };
  }
});

// packages/addons/connector/client/views/items.cjs
var require_items = __commonJS({
  "packages/addons/connector/client/views/items.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var C = require_common();
    module2.exports = function ItemsView(props) {
      var h = props.h, api = props.api, React = props.React, lang = props.lang || "zh";
      var qS = React.useState(""), srcS = React.useState(""), selS = React.useState(null);
      var s = C.useLoad(React, api, "connector.itemList", { q: qS[0], sourceId: srcS[0], pageSize: 100 }, [qS[0], srcS[0]]);
      var srcs = C.useLoad(React, api, "connector.sourceList", {}, []);
      var list = s.data && s.data.items || [];
      var sources = srcs.data && srcs.data.items || [];
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "内容"), h("p", { className: "wbc-sub" }, "按 external_id 去重；点标题看摘要与原始字段。")), h(C.Btn, { h, onClick: s.refresh }, "刷新")),
        h(
          "div",
          { className: "wbc-row" },
          h(C.Field, { h, label: "搜索" }, h("input", { value: qS[0], onChange: function(e) {
            qS[1](e.target.value);
          }, placeholder: "标题 / 摘要 / 作者" })),
          h(C.Field, { h, label: "来源" }, h(DS.Select, { value: srcS[0], onChange: function(e) {
            srcS[1](e.target.value);
          } }, h("option", { value: "" }, "全部来源"), sources.map(function(x) {
            return h("option", { key: x.id, value: x.id }, x.name);
          })))
        ),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        s.loading ? h(C.Empty, { h, text: "加载中…" }) : list.length === 0 ? h(C.Empty, { h, text: "还没有内容；新建来源后等一次抓取，或用 Webhook 推送。" }) : h(
          "div",
          { className: "wbc-card" },
          h("table", { className: "wbc-table" }, h("thead", null, h("tr", null, h("th", null, "标题"), h("th", null, "来源"), h("th", null, "发布"), h("th", null, "抓取"))), h("tbody", null, list.map(function(it) {
            return h("tr", { key: it.id }, h("td", null, h("a", { className: "wbc-link", href: it.url || "#", target: "_blank", rel: "noreferrer", onClick: function(e) {
              if (!it.url) {
                e.preventDefault();
                selS[1](it);
              }
            } }, it.title || "(无标题)")), h("td", null, it.sourceName || it.source_id), h("td", null, C.fmtTime(it.publishedAt, lang)), h("td", null, C.fmtTime(it.fetchedAt, lang)));
          })))
        ),
        selS[0] ? h("div", { className: "wbc-card" }, h("div", { className: "wbc-head" }, h("strong", null, selS[0].title), h(C.Btn, { h, onClick: function() {
          selS[1](null);
        } }, "关闭")), h("p", { className: "wbc-sub" }, selS[0].summary || ""), h(C.Json, { h, value: selS[0] })) : null
      );
    };
  }
});

// packages/addons/connector/client/views/runs.cjs
var require_runs = __commonJS({
  "packages/addons/connector/client/views/runs.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    module2.exports = function RunsView(props) {
      var h = props.h, api = props.api, React = props.React, lang = props.lang || "zh";
      var s = C.useLoad(React, api, "connector.runList", { pageSize: 50 }, []);
      var rows = s.data && s.data.items || [];
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "运行记录"), h("p", { className: "wbc-sub" }, "每次抓取/推送的计数与错误；失败会指数退避。")), h(C.Btn, { h, onClick: s.refresh }, "刷新")),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        s.loading ? h(C.Empty, { h, text: "加载中…" }) : rows.length === 0 ? h(C.Empty, { h, text: "还没有运行记录。" }) : h(
          "div",
          { className: "wbc-card" },
          h("table", { className: "wbc-table" }, h("thead", null, h("tr", null, h("th", null, "开始"), h("th", null, "来源"), h("th", null, "触发"), h("th", null, "状态"), h("th", null, "抓取/新增/更新/跳过"), h("th", null, "错误"))), h("tbody", null, rows.map(function(r) {
            return h("tr", { key: r.id }, h("td", null, C.fmtTime(r.startedAt, lang)), h("td", null, r.sourceName || r.source_id), h("td", null, r.trigger), h("td", null, h(C.Pill, { h, kind: r.status === "ok" ? "ok" : "error" }, r.status)), h("td", null, [r.fetched, r.inserted, r.updated, r.skipped].join(" / ")), h("td", { className: "wbc-muted" }, r.error || "—"));
          })))
        )
      );
    };
  }
});

// packages/addons/connector/client/views/config.cjs
var require_config = __commonJS({
  "packages/addons/connector/client/views/config.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var configClient = require_config_client();
    module2.exports = function ConfigView(props) {
      var h = props.h, api = props.api, React = props.React;
      var st = C.useLoad(React, api, "connector.status", {}, []);
      var v = C.useLoad(React, api, "vault.status", {}, []);
      var cfg = configClient.useConfig(api, "connector", { "connector.maxBackoffHours": 6 });
      var d = st.data || {}, vault = v.data || {};
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "设置与说明"), h("p", { className: "wbc-sub" }, "连接器的调度、投递与凭据边界。")), h(C.Btn, { h, onClick: function() {
          st.refresh();
          v.refresh();
        } }, "刷新")),
        st.error ? h(C.Notice, { h, kind: "error", text: st.error }) : null,
        h("div", { className: "wbc-card" }, h("strong", null, "调度"), h("ul", { className: "wbc-sub" }, h("li", null, "宿主每 15 秒检查一次，单次最多运行 3 个到期来源。"), h("li", null, "每个来源间隔最少 60 秒，最长 7 天；0 表示只手动或推送。"), h("li", null, "失败按 60/120/240…秒指数退避，上限 " + cfg.values["connector.maxBackoffHours"] + " 小时；连续失败会写 last_error。"), h("li", null, "当前到期：", String(d.due || 0), " 个。"), h("li", null, "入库条数上限、退避上限与 Webhook 体积上限已迁移到工作台配置页；本页只读展示当前生效值。"))),
        h("div", { className: "wbc-card" }, h("strong", null, "凭据边界"), h("p", { className: "wbc-sub" }, "token 只存在 vault；连接器通过 plugin 租约在内存里取用，列表与数据页都不会回显明文。"), h("div", { className: "wbc-row" }, h("span", null, "保险箱："), h(C.Pill, { h, kind: vault.unlocked ? "ok" : "warn" }, vault.unlocked ? "已解锁" : "已锁定"), h("span", { className: "wbc-muted" }, vault.initialized ? vault.locked ? "主口令未输入" : "已用主口令解锁" : "未初始化"), h("span", { className: "wbc-muted" }, "到「保险箱」视图创建/解锁凭据"))),
        h("div", { className: "wbc-card" }, h("strong", null, "Webhook 入口"), h("p", { className: "wbc-sub" }, "默认只允许本机回环；公网请用反向代理转到 127.0.0.1，不要直接暴露端口。"), h("pre", { className: "wbc-json" }, 'POST /workbench/hooks/connector/inbound?source=<sourceId>\nHeader: x-webhook-token: <token>\nBody: {"id":"可选","title":"…","body":"…","url":"…"}')),
        h("div", { className: "wbc-card" }, h("strong", null, "Driver"), (st.data && st.data.drivers || []).map(function(x) {
          return h("div", { key: x, className: "wbc-sub" }, "· " + x);
        }))
      );
    };
  }
});

// wb-shared:inject-styles
var require_inject_styles = __commonJS({
  "wb-shared:inject-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：inject-styles 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "inject-styles")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 inject-styles，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["inject-styles"];
  }
});

// packages/addons/connector/client/client.src.cjs
var L = require_density_layout();
var GLYPHS = require_icons2().ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-connector] 宿主前端未就绪");
    module.exports = { name: "dsh-workbench-connector", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS = require_styles();
  var withProps = require_view_props()(h, React);
  var StatsNarrow = require_narrow();
  var SourcesMid = require_mid();
  var SourcesCompact = require_compact();
  var SourcesNarrow = require_narrow2();
  var ItemsMid = require_mid2();
  var ItemsCompact = require_compact2();
  var ItemsNarrow = require_narrow3();
  var RunsMid = require_mid3();
  var RunsCompact = require_compact3();
  var RunsNarrow = require_narrow4();
  var ConfigNarrow = require_narrow5();
  var StatsWide = withProps(require_stats(), "概览");
  var StatsNarrowView = withProps(StatsNarrow, "概览");
  var SourcesWide = withProps(require_sources(), "来源");
  var SourcesMidView = withProps(SourcesMid, "来源");
  var SourcesCompactView = withProps(SourcesCompact, "来源");
  var SourcesNarrowView = withProps(SourcesNarrow, "来源");
  var ItemsWide = withProps(require_items(), "内容");
  var ItemsMidView = withProps(ItemsMid, "内容");
  var ItemsCompactView = withProps(ItemsCompact, "内容");
  var ItemsNarrowView = withProps(ItemsNarrow, "内容");
  var RunsWide = withProps(require_runs(), "运行记录");
  var RunsMidView = withProps(RunsMid, "运行记录");
  var RunsCompactView = withProps(RunsCompact, "运行记录");
  var RunsNarrowView = withProps(RunsNarrow, "运行记录");
  var ConfigWide = withProps(require_config(), "设置");
  var ConfigNarrowView = withProps(ConfigNarrow, "设置");
  var ICONS = {
    activity: GLYPHS["activity"],
    rss: GLYPHS["rss"],
    inbox: GLYPHS["inbox"],
    history: GLYPHS["history"],
    sliders: GLYPHS["sliders-horizontal"],
    list: GLYPHS["list"]
  };
  function Icon2(props) {
    var C = ICONS[props.name] || ICONS.rss;
    return h(C, { size: props.size || 14, strokeWidth: 2, "aria-hidden": "true", className: "wbg-svg" });
  }
  function tabIcon(name) {
    return function() {
      return h(Icon2, { name, size: 14 });
    };
  }
  var injectStyles = require_inject_styles();
  function ensureStyles() {
    injectStyles({ id: "wb-connector-style", css: CSS, addon: "wb-addon-connector" });
  }
  ensureStyles();
  host.registerAddon({
    id: "wb-addon-connector",
    version: "0.5.0",
    icon: GLYPHS["rss"],
    views: [
      {
        id: "stats",
        icon: tabIcon("activity"),
        title: { zh: "概览", en: "Overview" },
        component: StatsWide,
        // 窄中合并档：≤759 都用同一套 KPI 两列 + 趋势单列，再窄没有结构差异可做。
        display: [{ id: "narrow", when: L.when("compact"), component: StatsNarrowView }]
      },
      {
        id: "sources",
        icon: tabIcon("rss"),
        title: { zh: "来源", en: "Sources" },
        component: SourcesWide,
        display: [
          { id: "mid", when: L.when("pad"), component: SourcesMidView },
          { id: "compact", when: L.when("compact"), component: SourcesCompactView },
          { id: "narrow", when: L.when("narrow"), component: SourcesNarrowView }
        ]
      },
      {
        id: "items",
        icon: tabIcon("inbox"),
        title: { zh: "内容", en: "Items" },
        component: ItemsWide,
        display: [
          { id: "mid", when: L.when("pad"), component: ItemsMidView },
          { id: "compact", when: L.when("compact"), component: ItemsCompactView },
          { id: "narrow", when: L.when("narrow"), component: ItemsNarrowView }
        ]
      },
      {
        id: "runs",
        icon: tabIcon("history"),
        title: { zh: "运行记录", en: "Runs" },
        component: RunsWide,
        display: [
          { id: "mid", when: L.when("pad"), component: RunsMidView },
          { id: "compact", when: L.when("compact"), component: RunsCompactView },
          { id: "narrow", when: L.when("narrow"), component: RunsNarrowView }
        ]
      },
      {
        id: "config",
        icon: tabIcon("sliders"),
        title: { zh: "设置", en: "Settings" },
        component: ConfigWide,
        display: [{ id: "narrow", when: L.when("pad"), component: ConfigNarrowView }]
      }
    ]
  });
  module.exports = { name: "dsh-workbench-connector", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
