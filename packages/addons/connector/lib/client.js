// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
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

// packages/addons/lib/number-field.cjs
var require_number_field = __commonJS({
  "packages/addons/lib/number-field.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var NUM = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)$/;
    var TEXT = {
      zh: {
        required: "\u8BF7\u586B\u5199\u6570\u5B57",
        invalid: "\u8BF7\u8F93\u5165\u6570\u5B57",
        integer: "\u9700\u8981\u662F\u6574\u6570",
        min: "\u4E0D\u80FD\u5C0F\u4E8E {min}",
        max: "\u4E0D\u80FD\u5927\u4E8E {max}",
        range: "\u9700\u8981\u5728 {min}\u2013{max} \u4E4B\u95F4",
        step: "\u9700\u8981\u662F {step} \u7684\u500D\u6570",
        unit: "\u5355\u4F4D"
      },
      en: {
        required: "Please enter a number",
        invalid: "Please enter a number",
        integer: "Must be a whole number",
        min: "Must be at least {min}",
        max: "Must be at most {max}",
        range: "Must be between {min} and {max}",
        step: "Must be a multiple of {step}",
        unit: "unit"
      }
    };
    function messages(lang) {
      return lang === "en" ? TEXT.en : TEXT.zh;
    }
    function fill(text, vars) {
      return String(text).replace(/\{(\w+)\}/g, function(m, key) {
        return vars && vars[key] !== void 0 ? String(vars[key]) : m;
      });
    }
    function validateNumber(raw, opts) {
      var o = opts || {};
      var M = messages(o.lang);
      var text = raw === null || raw === void 0 ? "" : String(raw).trim();
      if (text === "") {
        return o.allowEmpty ? { ok: true, value: null, error: "" } : { ok: false, value: null, error: M.required };
      }
      if (!NUM.test(text)) return { ok: false, value: null, error: M.invalid };
      var n = Number(text);
      if (!isFinite(n)) return { ok: false, value: null, error: M.invalid };
      if (o.integer && Math.round(n) !== n) return { ok: false, value: null, error: M.integer };
      var hasMin = o.min !== void 0 && o.min !== null && o.min !== "";
      var hasMax = o.max !== void 0 && o.max !== null && o.max !== "";
      if (hasMin && hasMax && n >= o.min && n <= o.max) {
      } else if (hasMin && hasMax) {
        return { ok: false, value: null, error: fill(M.range, { min: o.min, max: o.max }) };
      } else if (hasMin && n < o.min) {
        return { ok: false, value: null, error: fill(M.min, { min: o.min }) };
      } else if (hasMax && n > o.max) {
        return { ok: false, value: null, error: fill(M.max, { max: o.max }) };
      }
      if (o.step && Number(o.step) > 0) {
        var q = n / Number(o.step);
        if (Math.abs(q - Math.round(q)) > 1e-9) {
          return { ok: false, value: null, error: fill(M.step, { step: o.step }) };
        }
      }
      return { ok: true, value: n, error: "" };
    }
    function rangeHint(opts, lang) {
      var o = opts || {};
      var M = messages(lang);
      var en = lang === "en";
      var hasMin = o.min !== void 0 && o.min !== null && o.min !== "";
      var hasMax = o.max !== void 0 && o.max !== null && o.max !== "";
      var parts = [];
      if (hasMin && hasMax) parts.push(String(o.min) + "\u2013" + String(o.max));
      else if (hasMin) parts.push((en ? "\u2265 " : "\u2265 ") + String(o.min));
      else if (hasMax) parts.push((en ? "\u2264 " : "\u2264 ") + String(o.max));
      if (o.integer) parts.push(en ? "whole numbers" : "\u6574\u6570");
      else if (o.step && Number(o.step) > 0) parts.push((en ? "step " : "\u6B65\u957F ") + String(o.step));
      return parts.join(en ? ", " : "\uFF0C");
    }
    function NumberField(props) {
      var h = props.h || React.createElement;
      var lang = props.lang;
      var M = messages(lang);
      var text = props.value === null || props.value === void 0 ? "" : String(props.value);
      var draftS = React.useState(text);
      var draft = draftS[0];
      var setDraft = draftS[1];
      var focusS = React.useState(false);
      var focused = focusS[0];
      var setFocused = focusS[1];
      var errS = React.useState("");
      var err = errS[0];
      var setErr = errS[1];
      var lastRef = React.useRef(text);
      var skipBlurRef = React.useRef(false);
      React.useEffect(
        function() {
          if (focused) return;
          if (lastRef.current === text) return;
          lastRef.current = text;
          setDraft(text);
          setErr("");
        },
        [text, focused]
      );
      function commit(raw) {
        var r = validateNumber(raw, props);
        if (!r.ok) {
          setErr(r.error);
          if (typeof props.onValidChange === "function") props.onValidChange(false, r.error);
          return false;
        }
        setErr("");
        if (typeof props.onValidChange === "function") props.onValidChange(true, "");
        var cur = props.value === null || props.value === void 0 ? null : Number(props.value);
        if (r.value !== cur) {
          lastRef.current = r.value === null ? "" : String(r.value);
          if (typeof props.onCommit === "function") props.onCommit(r.value);
        }
        return true;
      }
      var hint = props.hint !== void 0 ? props.hint : rangeHint(props, lang);
      var shown = props.hint === false ? "" : hint;
      return h(
        "span",
        { className: "wbctl-num" + (props.wide ? " is-wide" : "") + (props.className ? " " + props.className : "") },
        h(
          "span",
          { className: "wbctl-num-box" },
          h("input", {
            className: "wbctl-num-input" + (err ? " is-invalid" : ""),
            type: "text",
            inputMode: props.integer || Number(props.step) === 1 ? "numeric" : "decimal",
            value: draft,
            disabled: !!props.disabled,
            placeholder: props.placeholder,
            title: props.title,
            "aria-label": props.ariaLabel,
            "aria-invalid": err ? "true" : void 0,
            onFocus: function() {
              setFocused(true);
            },
            onChange: function(e) {
              setDraft(e.target.value);
              if (err) setErr("");
              if (typeof props.onDraft === "function") props.onDraft(e.target.value);
            },
            onBlur: function() {
              setFocused(false);
              if (skipBlurRef.current) {
                skipBlurRef.current = false;
                return;
              }
              commit(draft);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") {
                e.preventDefault();
                if (e.target && e.target.blur) e.target.blur();
              } else if (e.key === "Escape") {
                e.preventDefault();
                skipBlurRef.current = true;
                setDraft(text);
                setErr("");
                if (e.target && e.target.blur) e.target.blur();
              }
            }
          }),
          props.unit ? h("span", { className: "wbctl-num-unit" }, props.unit) : null
        ),
        err ? h("span", { className: "wbctl-num-err", role: "alert" }, err) : shown ? h("span", { className: "wbctl-num-hint" }, shown) : null
      );
    }
    var NUMBER_STYLES = [
      ".wbctl-num{display:inline-flex;flex-direction:column;gap:3px;min-width:0;max-width:100%}",
      ".wbctl-num.is-wide{display:flex;width:100%}",
      ".wbctl-num-box{display:inline-flex;align-items:center;gap:6px;min-width:0}",
      ".wbctl-num-input{box-sizing:border-box;width:96px;min-width:0;padding:6px 9px;border:1px solid var(--wb-line,rgba(127,127,127,.35));border-radius:6px;background:var(--wb-surface,var(--wb-card,transparent));color:inherit;font:inherit;font-size:13px;font-variant-numeric:tabular-nums;transition:border-color .14s ease,outline-color .14s ease}",
      ".wbctl-num-input:hover:not(:disabled){border-color:var(--wb-border,var(--wb-line))}",
      ".wbctl-num-input:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px;border-color:var(--wb-accent)}",
      ".wbctl-num-input.is-invalid{border-color:var(--wb-danger)}",
      ".wbctl-num-input.is-invalid:focus-visible{outline-color:color-mix(in oklab,var(--wb-danger) 55%,transparent)}",
      ".wbctl-num-input:disabled{opacity:.5;cursor:not-allowed}",
      ".wbctl-num-unit{color:var(--wb-muted,inherit);font-size:12px;white-space:nowrap}",
      ".wbctl-num-hint{color:var(--wb-muted,inherit);font-size:11px;line-height:1.4}",
      ".wbctl-num-err{color:var(--wb-danger);font-size:11px;line-height:1.4}",
      "@media (prefers-reduced-motion:reduce){.wbctl-num-input{transition:none}}"
    ];
    module2.exports = {
      NumberField,
      validateNumber,
      rangeHint,
      messages,
      styles: NUMBER_STYLES
    };
  }
});

// packages/addons/lib/density-tokens.cjs
var require_density_tokens = __commonJS({
  "packages/addons/lib/density-tokens.cjs"(exports2, module2) {
    "use strict";
    var CSS = [
      // 基础尺寸：全仓唯一允许出现控件高度像素的地方。
      ":root{--wb-ctl-h-xs:22px;--wb-ctl-h-sm:26px;--wb-ctl-h-md:32px;--wb-ctl-h-lg:40px;--wb-ctl-h-xl:46px;--wb-ctl-px-xs:6px;--wb-ctl-px-sm:10px;--wb-ctl-px-md:14px;--wb-ctl-px-lg:18px;--wb-ctl-font-sm:11px;--wb-ctl-font-md:12px;--wb-ctl-font-lg:13px}",
      // 缺省密度 = comfortable：没有 [data-wb-density] 时（独立预览页、老宿主）也有一组合法映射。
      ':root,[data-wb-density="comfortable"]{--wb-btn-primary:var(--wb-ctl-h-lg);--wb-btn-toolbar:var(--wb-ctl-h-md);--wb-btn-row:var(--wb-ctl-h-sm);--wb-btn-icon:var(--wb-ctl-h-md);--wb-field-h:var(--wb-ctl-h-md);--wb-gap-block:14px;--wb-font-body:var(--wb-ctl-font-md)}',
      // 桌面大屏：更紧的间距，控件高度下降一档。
      '[data-wb-density="compact"]{--wb-btn-primary:var(--wb-ctl-h-md);--wb-btn-toolbar:var(--wb-ctl-h-sm);--wb-btn-row:var(--wb-ctl-h-xs);--wb-btn-icon:var(--wb-ctl-h-sm);--wb-field-h:var(--wb-ctl-h-sm);--wb-gap-block:10px;--wb-font-body:var(--wb-ctl-font-md)}',
      // 显式声明的宽松档：只放大尺寸与间距，不引入第三套结构。
      '[data-wb-density="spacious"]{--wb-btn-primary:var(--wb-ctl-h-xl);--wb-btn-toolbar:var(--wb-ctl-h-lg);--wb-btn-row:var(--wb-ctl-h-md);--wb-btn-icon:var(--wb-ctl-h-lg);--wb-field-h:var(--wb-ctl-h-lg);--wb-gap-block:18px;--wb-font-body:var(--wb-ctl-font-lg)}',
      // 触控底线：粗指针设备上把按钮撑到 32px，宽档（fine pointer）像素不变。
      '[data-wb-pointer="coarse"] :is(button,[role="button"],input[type="button"],input[type="submit"],select){min-height:var(--wb-ctl-h-md);min-width:var(--wb-ctl-h-sm)}',
      // 触控端表单控件同样不能低于 32px，否则点按会漏。
      '[data-wb-pointer="coarse"] :is(input:not([type="checkbox"]):not([type="radio"]),textarea,select){min-height:var(--wb-ctl-h-md)}'
    ].join("\n");
    module2.exports = CSS;
  }
});

// packages/addons/lib/client-base-styles.cjs
var require_client_base_styles = __commonJS({
  "packages/addons/lib/client-base-styles.cjs"(exports2, module2) {
    "use strict";
    var DENSITY = require_density_tokens();
    var SECRET_FIELD = [
      ".wb-secret-field{position:relative;display:flex;align-items:center;min-width:0}",
      ".wb-secret-field input{flex:1 1 auto;min-width:0;padding-right:34px}",
      // 多行（textarea）：眼睛仍然贴右侧居中，右侧留出 34px 让每一行都不压到按钮；高度可纵向拖。
      ".wb-secret-field textarea{flex:1 1 auto;min-width:0;padding-right:34px;resize:vertical;min-height:76px;line-height:1.5;white-space:pre-wrap}",
      ".wb-eye{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:0;border-radius:6px;padding:4px;color:var(--wb-muted);cursor:pointer}",
      ".wb-eye:hover:not(:disabled){color:var(--wb-accent);background:color-mix(in srgb, var(--wb-accent) 12%, transparent)}",
      ".wb-eye:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wb-eye:disabled{opacity:.45;cursor:not-allowed}"
    ];
    module2.exports = function baseStyles(prefix) {
      var p = String(prefix || "wb");
      var s = "." + p;
      return [DENSITY].concat(SECRET_FIELD, STATE_STYLES(p), [
        // 视图根容器：填满 wb-view-host 的剩余高度，自己可以有滚动能力（页面里没有内部滚动槽时它就是唯一滚动层）。
        // 不再写 height:100%：父级是 flex 列时 flex:1 才能正确解析，写死 100% 在 auto 高度父级里会被忽略。
        s + "-wrap{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;flex:1;min-height:0;box-sizing:border-box}",
        s + "-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}",
        s + "-title{font-size:16px;font-weight:650;margin:0}",
        s + "-sub{font-size:12px;color:var(--wb-muted);margin:2px 0 0}",
        s + "-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
        s + "-card{border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
        s + "-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
        s + "-kpi{font-size:22px;font-weight:700;line-height:1.2}" + s + "-kpi-label{font-size:12px;color:var(--wb-muted)}",
        s + "-table{width:100%;border-collapse:collapse;font-size:12px}" + s + "-table th," + s + "-table td{padding:7px 8px;border-bottom:1px solid var(--wb-border);text-align:left;vertical-align:top}",
        s + "-table th{font-weight:600;color:var(--wb-muted);white-space:nowrap}",
        // 按钮尺寸只引用语义 token：具体多大由密度层决定，插件不再各写一遍 padding。
        s + "-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:7px;min-height:var(--wb-btn-toolbar,26px);padding:0 var(--wb-ctl-px-sm,10px);font-size:var(--wb-ctl-font-md,12px);line-height:1.1;cursor:pointer}",
        s + "-btn:hover:not(:disabled){border-color:var(--wb-accent)}" + s + "-btn:disabled{opacity:.5;cursor:default}",
        s + "-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
        s + "-btn.danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 35%,transparent)}",
        s + "-field{display:flex;flex-direction:column;gap:4px;font-size:12px}" + s + "-label{font-weight:600}",
        s + "-field input," + s + "-field select," + s + "-field textarea{border:1px solid var(--wb-border);border-radius:7px;min-height:var(--wb-field-h,26px);padding:0 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:0}",
        s + "-hint{color:var(--wb-muted);font-size:11px}" + s + "-notice{padding:8px 10px;border-radius:8px;font-size:12px;background:color-mix(in oklab,var(--wb-accent) 9%,transparent);color:var(--dsw-alias-label-primary,inherit)}",
        s + "-notice.error{background:color-mix(in oklab,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}" + s + "-notice.ok{background:color-mix(in oklab,var(--wb-ok) 10%,transparent);color:var(--wb-ok)}",
        s + "-empty{padding:18px;text-align:center;color:var(--wb-muted);font-size:12px;border:1px dashed var(--wb-border);border-radius:8px}",
        s + "-pill{display:inline-block;padding:1px 7px;border-radius:999px;font-size:11px;background:color-mix(in oklab,currentColor 7%,transparent);color:inherit}",
        s + "-pill.ok{background:color-mix(in oklab,var(--wb-ok) 12%,transparent);color:var(--wb-ok)}" + s + "-pill.error{background:color-mix(in oklab,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}" + s + "-pill.warn{background:color-mix(in oklab,var(--wb-warn) 14%,transparent);color:var(--wb-warn)}",
        s + "-json{margin:0;padding:8px;background:color-mix(in oklab,currentColor 4%,transparent);border-radius:8px;font-size:11px;max-height:240px;overflow:auto}",
        s + "-muted{color:var(--wb-muted)}" + s + "-link{color:var(--wb-accent);cursor:pointer;text-decoration:none}",
        s + "-form{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}",
        // 窄屏：页面容器不再自带左右内边距（宿主的 .wb-immersive-main 已经给过），
        // 卡片与栅格收紧，把宽度尽量留给内容——窄屏下两侧留白比桌面更影响可读性。
        // 窄档不加整段媒体查询：宿主编译出的 data-wb-lt* 属性就是「可用宽度 < N」的布尔事实，
        // 这样阈值只出现在宿主一处，插件与共享层都只表达「窄到什么程度」。
        ":where([data-wb-lt760]) " + s + "-wrap{padding:0 0 8px;gap:10px}:where([data-wb-lt760]) " + s + "-card{padding:12px;border-radius:10px}:where([data-wb-lt760]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}:where([data-wb-lt760]) " + s + "-form{grid-template-columns:minmax(0,1fr)}:where([data-wb-lt760]) " + s + "-title{font-size:15px}:where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text ." + s + "-btn-label{display:none}:where([data-wb-lt760]) " + s + "-btn." + s + "-icon-text{padding-left:8px;padding-right:8px}:where([data-wb-lt760]) " + s + "-table-wrap{overflow-x:auto;max-width:100%}:where([data-wb-lt760]) " + s + "-table{width:max-content;min-width:100%}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}:where([data-wb-lt420]) " + s + "-wrap{padding:0 0 6px}:where([data-wb-lt420]) " + s + "-card{padding:10px}:where([data-wb-lt420]) " + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}"
      ]);
    };
    module2.exports.secretFieldStyles = SECRET_FIELD;
    function STATE_STYLES(p) {
      var s = "." + p;
      return [
        s + "-table tbody tr{transition:background .14s ease}",
        s + "-table tbody tr:hover{background:color-mix(in oklab,var(--wb-accent) 6%,transparent)}",
        s + "-list-row:hover," + s + "-row-item:hover{background:color-mix(in oklab,var(--wb-accent) 7%,transparent)}",
        s + "-list-row:focus-visible," + s + "-row-item:focus-visible," + s + "-item:focus-visible," + s + "-btn:focus-visible," + s + "-icon-btn:focus-visible," + s + "-tab:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
        s + "-input:focus-visible," + s + "-select:focus-visible," + s + "-textarea:focus-visible," + s + "-field input:focus-visible," + s + "-field select:focus-visible," + s + "-field textarea:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 18%,transparent)}"
      ];
    }
  }
});

// packages/addons/connector/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/connector/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    module2.exports = require_client_base_styles()("wbc").concat(NF.styles).concat([
      /* 来源表单里数字项校验失败时的提示行，颜色取主题 token。 */
      ".wbc-form-err{margin:6px 0 0;color:var(--wb-danger)}"
    ]);
  }
});

// packages/addons/lib/inject-styles.cjs
var require_inject_styles = __commonJS({
  "packages/addons/lib/inject-styles.cjs"(exports2, module2) {
    "use strict";
    function toCss(value) {
      var v = typeof value === "function" ? value() : value;
      if (Array.isArray(v)) return v.filter(Boolean).join("\n");
      if (v === null || v === void 0) return "";
      return String(v);
    }
    module2.exports = function injectStyles(options) {
      var opts = options || {};
      var css = toCss(opts.css);
      if (typeof document === "undefined" || !document.head) return "";
      var id = opts.id;
      var old = id ? document.getElementById(id) : null;
      if (old) {
        if (old.textContent !== css) old.textContent = css;
        return css;
      }
      var style = document.createElement("style");
      if (id) style.id = id;
      if (opts.addon) style.setAttribute("data-wb-addon", opts.addon);
      style.textContent = css;
      document.head.appendChild(style);
      return css;
    };
    module2.exports.toCss = toCss;
  }
});

// packages/addons/lib/switch.cjs
var require_switch = __commonJS({
  "packages/addons/lib/switch.cjs"(exports2, module2) {
    "use strict";
    var SWITCH_STYLES = [
      ".wbctl-switch{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;min-height:24px;padding:2px;border:0;background:transparent;font:inherit;font-size:12px;color:var(--wb-muted);cursor:pointer;user-select:none;border-radius:999px}",
      ".wbctl-switch-track{position:relative;display:inline-flex;align-items:center;box-sizing:border-box;width:34px;height:20px;padding:2px;border-radius:999px;background:color-mix(in oklab,currentColor 22%,transparent);transition:background .16s ease;flex:none}",
      ".wbctl-switch-knob{display:block;width:16px;height:16px;border-radius:50%;background:var(--wb-card);box-shadow:0 1px 2px rgba(0,0,0,.25);transition:transform .16s ease}",
      ".wbctl-switch[aria-checked=true]{color:var(--wb-accent)}",
      ".wbctl-switch[aria-checked=true] .wbctl-switch-track{background:var(--wb-accent)}",
      ".wbctl-switch[aria-checked=true] .wbctl-switch-knob{transform:translateX(14px)}",
      ".wbctl-switch:hover:not(:disabled) .wbctl-switch-track{outline:1px solid var(--wb-accent)}",
      ".wbctl-switch:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbctl-switch:disabled{opacity:.45;cursor:not-allowed}",
      ".wbctl-switch-text{white-space:nowrap}",
      "@media (prefers-reduced-motion:reduce){.wbctl-switch-track,.wbctl-switch-knob{transition:none}}"
    ];
    function Switch(props) {
      var h = props.h;
      var on = props.checked === true || props.checked === "true";
      var disabled = !!props.disabled;
      var text = props.label;
      if (props.showState) text = on ? props.onText || "\u5F00" : props.offText || "\u5173";
      return h(
        "button",
        {
          type: "button",
          role: "switch",
          "aria-checked": on ? "true" : "false",
          className: "wbctl-switch" + (props.className ? " " + props.className : ""),
          disabled,
          title: props.title,
          "aria-label": text ? void 0 : props.ariaLabel,
          onClick: function(e) {
            e.preventDefault();
            if (disabled) return;
            if (typeof props.onChange === "function") props.onChange(!on);
          }
        },
        h(
          "span",
          { className: "wbctl-switch-track", "aria-hidden": "true" },
          h("span", { className: "wbctl-switch-knob" })
        ),
        text ? h("span", { className: "wbctl-switch-text" }, text) : null
      );
    }
    module2.exports = { Switch, styles: SWITCH_STYLES };
  }
});

// packages/addons/lib/icon-toggle.cjs
var require_icon_toggle = __commonJS({
  "packages/addons/lib/icon-toggle.cjs"(exports2, module2) {
    "use strict";
    var ICON_TOGGLE_STYLES = [
      ".wbctl-icon-toggle{display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;width:26px;height:26px;padding:0;border:1px solid transparent;border-radius:7px;background:transparent;color:var(--wb-muted);font:inherit;line-height:1;cursor:pointer;flex:none;opacity:.72;transition:background .12s ease,color .12s ease,border-color .12s ease,opacity .12s ease}",
      ".wbctl-icon-toggle:hover:not(:disabled){opacity:1;background:color-mix(in oklab,var(--wb-accent) 12%,transparent);color:var(--wb-accent)}",
      ".wbctl-icon-toggle[aria-pressed=true]{opacity:1;background:color-mix(in oklab,var(--wb-accent) 18%,transparent);border-color:color-mix(in oklab,var(--wb-accent) 46%,transparent);color:var(--wb-accent)}",
      ".wbctl-icon-toggle[aria-pressed=true]:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent) 24%,transparent)}",
      ".wbctl-icon-toggle:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbctl-icon-toggle:disabled{opacity:.4;cursor:not-allowed}",
      "@media (prefers-reduced-motion:reduce){.wbctl-icon-toggle{transition:none}}"
    ];
    function pickIcon(props) {
      if (props.icon) return props.icon;
      if (typeof props.Icon === "function" && props.name) {
        return props.h(props.Icon, { name: props.name, size: props.iconSize || 14 });
      }
      return null;
    }
    function IconToggle(props) {
      var h = props.h;
      var on = props.on === true || props.on === "true";
      var disabled = !!props.disabled;
      var label = props.label || props.title || "";
      return h(
        "button",
        {
          type: "button",
          role: "button",
          "aria-pressed": on ? "true" : "false",
          className: "wbctl-icon-toggle" + (props.className ? " " + props.className : ""),
          disabled,
          title: props.title || label || void 0,
          "aria-label": label || void 0,
          onClick: function(e) {
            e.preventDefault();
            if (disabled) return;
            if (typeof props.onClick === "function") props.onClick(!on);
          }
        },
        pickIcon(props)
      );
    }
    module2.exports = { IconToggle, styles: ICON_TOGGLE_STYLES };
  }
});

// packages/addons/lib/client-common.cjs
var require_client_common = __commonJS({
  "packages/addons/lib/client-common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function createCommon(prefix) {
      var p = String(prefix || "wb");
      function unwrap(r) {
        if (r && r.ok === false) {
          var error = new Error(r.error || r.message || "\u64CD\u4F5C\u5931\u8D25");
          if (r.code !== void 0) error.code = r.code;
          error.payload = r;
          throw error;
        }
        return r && r.result !== void 0 ? r.result : r;
      }
      function call(api, action, args) {
        return Promise.resolve(api.call(action, args || {})).then(unwrap);
      }
      function errText(e) {
        if (!e) return "\u64CD\u4F5C\u5931\u8D25";
        if (typeof e === "string") return e;
        return e.message || e.error || String(e);
      }
      function fmtTime(ts, lang) {
        if (!ts) return "\u2014";
        try {
          return new Date(ts).toLocaleString(lang === "en" ? "en-US" : "zh-CN", { hour12: false });
        } catch (e) {
          return String(ts);
        }
      }
      function Btn(props) {
        var h = props.h;
        return h("button", {
          type: props.type || "button",
          className: p + "-btn" + (props.kind ? " " + props.kind : "") + (props.className ? " " + props.className : ""),
          disabled: props.disabled,
          onClick: props.onClick,
          title: props.title,
          "aria-label": props["aria-label"],
          children: props.children
        });
      }
      function Field(props) {
        var h = props.h;
        return h("label", {
          className: p + "-field",
          children: [
            h("span", { key: "label", className: p + "-label", children: props.label }),
            props.children,
            props.hint ? h("span", { key: "hint", className: p + "-hint", children: props.hint }) : null
          ]
        });
      }
      function Notice(props) {
        var h = props.h;
        if (!props.text) return null;
        return h("div", { className: p + "-notice " + (props.kind || "info"), children: props.text });
      }
      function Empty(props) {
        var h = props.h;
        return h("div", { className: p + "-empty", children: props.text || "\u6682\u65E0\u6570\u636E" });
      }
      function Pill(props) {
        var h = props.h;
        return h("span", { className: p + "-pill " + (props.kind || ""), children: props.children });
      }
      function Json(props) {
        var h = props.h;
        var text;
        try {
          text = JSON.stringify(props.value, null, 2);
        } catch (e) {
          text = String(props.value);
        }
        return h("pre", { className: p + "-json", children: text });
      }
      function useLoad(React, api, action, args, deps) {
        var s = React.useState({ loading: true, data: null, error: "" });
        var tick = React.useState(0);
        var refresh = function() {
          tick[1](tick[0] + 1);
        };
        React.useEffect(
          function() {
            var alive = true;
            s[1]({ loading: true, data: null, error: "" });
            call(api, action, args).then(function(data) {
              if (alive) s[1]({ loading: false, data, error: "" });
            }).catch(function(e) {
              if (alive) s[1]({ loading: false, data: null, error: errText(e) });
            });
            return function() {
              alive = false;
            };
          },
          (deps || []).concat([tick[0]])
        );
        return { loading: s[0].loading, data: s[0].data, error: s[0].error, refresh };
      }
      return {
        unwrap,
        call,
        errText,
        fmtTime,
        Switch: require_switch().Switch,
        switchStyles: require_switch().styles,
        IconToggle: require_icon_toggle().IconToggle,
        iconToggleStyles: require_icon_toggle().styles,
        NumberField: require_number_field().NumberField,
        numberFieldStyles: require_number_field().styles,
        validateNumber: require_number_field().validateNumber,
        Btn,
        Field,
        Notice,
        Empty,
        Pill,
        Json,
        useLoad
      };
    };
  }
});

// packages/addons/connector/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/connector/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbc");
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
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "\u8FDE\u63A5\u5668\u6982\u89C8"), h("p", { className: "wbc-sub" }, "RSS \u4E0E Webhook \u5185\u5BB9\u63A5\u5165\uFF1B\u6765\u6E90\u5B9A\u4E49\u53EF\u540C\u6B65\uFF0C\u51ED\u636E\u548C\u672C\u673A\u72B6\u6001\u4E0D\u51FA\u673A\u5668\u3002")), h(C.Btn, { h, onClick: s.refresh }, "\u5237\u65B0")),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        h(
          "div",
          { className: "wbc-grid" },
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.sources || 0), h("div", { className: "wbc-kpi-label" }, "\u6765\u6E90")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.enabled || 0), h("div", { className: "wbc-kpi-label" }, "\u542F\u7528\u4E2D")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.items || 0), h("div", { className: "wbc-kpi-label" }, "\u5DF2\u6293\u53D6\u5185\u5BB9")),
          h("div", { className: "wbc-card" }, h("div", { className: "wbc-kpi" }, d.errorSources || 0), h("div", { className: "wbc-kpi-label" }, "\u9519\u8BEF\u6765\u6E90"))
        ),
        h(
          "div",
          { className: "wbc-card" },
          h("div", { className: "wbc-row" }, h("strong", null, "\u6700\u8FD1\u4E00\u6B21\u8FD0\u884C"), d.lastRun ? h(C.Pill, { h, kind: d.lastRun.status === "ok" ? "ok" : "error" }, d.lastRun.status) : h("span", { className: "wbc-muted" }, "\u8FD8\u6CA1\u6709\u8FD0\u884C\u8BB0\u5F55")),
          d.lastRun ? h("p", { className: "wbc-sub" }, C.fmtTime(d.lastRun.startedAt, lang)) : null
        ),
        h("div", { className: "wbc-card" }, h("strong", null, "\u5F00\u59CB\u4F7F\u7528"), h("ol", { className: "wbc-sub" }, h("li", null, "\u5148\u5230\u300C\u51ED\u636E\u300D\u5EFA\u7ACB\u5E76\u89E3\u9501\u4FDD\u9669\u7BB1\uFF08Webhook token \u9700\u8981\uFF09\u3002"), h("li", null, "\u5728\u300C\u6765\u6E90\u300D\u65B0\u5EFA RSS \u6216 Webhook \u6765\u6E90\u3002"), h("li", null, "\u6309\u9700\u5F00\u542F\u6295\u9012\uFF0C\u65B0\u5185\u5BB9\u4F1A\u8FDB\u5165\u6D88\u606F\u57DF\u3002")))
      );
    };
  }
});

// packages/addons/lib/dropdown-select.cjs
var require_dropdown_select = __commonJS({
  "packages/addons/lib/dropdown-select.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var UID = 0;
    var MENU_MAX_HEIGHT = 280;
    var OPTION_HEIGHT = 29;
    var STYLES = [
      ".wbdd{display:contents}",
      ".wbdd-trigger{box-sizing:border-box;min-height:28px;padding:4px 22px 4px 8px;border:1px solid var(--wb-border);border-radius:6px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;line-height:1.4;text-align:left;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbdd-trigger:disabled{opacity:.5;cursor:not-allowed}",
      ".wbdd-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbdd-trigger--empty{color:var(--wb-muted)}",
      ".wbdd-trigger--open{border-color:color-mix(in srgb,var(--wb-accent) 60%,var(--wb-border))}",
      ".wbdd-chev{position:absolute;right:9px;top:50%;width:6px;height:6px;margin-top:-5px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);opacity:.6;transition:transform .15s ease,margin .15s ease;pointer-events:none}",
      ".wbdd-trigger[aria-expanded=true] .wbdd-chev{margin-top:-2px;transform:rotate(-135deg)}",
      ".wbdd-menu{position:fixed;z-index:60;box-sizing:border-box;padding:4px;overflow-y:auto;overscroll-behavior:contain;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);box-shadow:0 12px 32px color-mix(in srgb,var(--wb-line) 30%,transparent)}",
      ".wbdd-opt{padding:6px 8px;border-radius:5px;font-size:12px;line-height:1.4;color:inherit;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbdd-opt--active{background:color-mix(in srgb,var(--wb-accent) 14%,transparent)}",
      ".wbdd-opt--selected{font-weight:600;color:var(--wb-accent)}",
      ".wbdd-opt--disabled{opacity:.45;cursor:not-allowed}",
      ".wbdd-empty{padding:8px;color:var(--wb-muted);font-size:12px;text-align:center}",
      "@media (prefers-reduced-motion:reduce){.wbdd-chev{transition:none}}"
    ];
    var STYLE_ID = "wb-dropdown-select-css";
    function ensureStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var css = STYLES.join("\n");
      var el = document.getElementById(STYLE_ID);
      if (el) {
        if (el.textContent !== css) el.textContent = css;
        return;
      }
      el = document.createElement("style");
      el.id = STYLE_ID;
      el.textContent = css;
      document.head.appendChild(el);
    }
    function textOf(node) {
      if (node == null || node === false || node === true) return "";
      if (Array.isArray(node)) return node.map(textOf).join("");
      if (typeof node === "string" || typeof node === "number") return String(node);
      if (node.props) return textOf(node.props.children);
      return "";
    }
    function collectOptions(children, out) {
      var list = Array.isArray(children) ? children : [children];
      for (var i = 0; i < list.length; i++) {
        var node = list[i];
        if (node == null || node === false) continue;
        if (Array.isArray(node)) {
          collectOptions(node, out);
          continue;
        }
        if (typeof node === "string" || typeof node === "number") {
          out.push({ value: String(node), label: String(node), disabled: false });
          continue;
        }
        if (node.props && (node.type === "option" || node.type === "optgroup")) {
          if (node.type === "optgroup") {
            collectOptions(node.props.children, out);
            continue;
          }
          var raw = node.props.value === void 0 ? textOf(node.props.children) : node.props.value;
          out.push({
            value: String(raw == null ? "" : raw),
            label: node.props.label == null ? textOf(node.props.children) : String(node.props.label),
            disabled: node.props.disabled === true || node.props.disabled === "true"
          });
        }
      }
      return out;
    }
    function normalize(options) {
      return (Array.isArray(options) ? options : []).map(function(option) {
        if (option == null) return { value: "", label: "", disabled: false };
        if (typeof option !== "object") return { value: String(option), label: String(option), disabled: false };
        return {
          value: String(option.value == null ? "" : option.value),
          label: String(option.label == null ? option.value : option.label),
          disabled: !!option.disabled
        };
      });
    }
    function Select(props) {
      ensureStyles();
      var options = props.options !== void 0 ? normalize(props.options) : collectOptions(props.children, []);
      var disabled = !!props.disabled;
      var value = props.value == null ? "" : String(props.value);
      var selectedIndex = -1;
      for (var i = 0; i < options.length; i++) if (options[i].value === value) selectedIndex = i;
      var selectedLabel = selectedIndex >= 0 ? options[selectedIndex].label : "";
      var placeholder = props.placeholder == null ? "\u8BF7\u9009\u62E9" : String(props.placeholder);
      var idRef = React.useRef(null);
      if (!idRef.current) idRef.current = "wbdd-" + ++UID;
      var openState = React.useState(false);
      var open = openState[0];
      var setOpen = openState[1];
      var activeState = React.useState(-1);
      var active = activeState[0];
      var setActive = activeState[1];
      var rectState = React.useState(null);
      var rect = rectState[0];
      var setRect = rectState[1];
      var triggerRef = React.useRef(null);
      var menuRef = React.useRef(null);
      var typeaheadRef = React.useRef({ text: "", at: 0 });
      function firstEnabled(from, step) {
        for (var n = 0; n < options.length; n++) {
          var probe = from + step * n;
          if (probe < 0 || probe >= options.length) break;
          if (!options[probe].disabled) return probe;
        }
        for (var m = 0; m < options.length; m++) if (!options[m].disabled) return m;
        return -1;
      }
      var place = React.useCallback(function() {
        if (typeof window === "undefined") return;
        var el = triggerRef.current;
        if (!el || !el.getBoundingClientRect) return;
        var box = el.getBoundingClientRect();
        var width = Math.max(box.width, props.menuMinWidth || 140);
        var height = Math.min(options.length * OPTION_HEIGHT + 10, MENU_MAX_HEIGHT);
        var gap = 4;
        var below = (window.innerHeight || 0) - box.bottom - gap - 8;
        var above = box.top - gap - 8;
        var up = below < Math.min(height, 120) && above > below;
        var top = up ? Math.max(8, box.top - gap - height) : Math.min(box.bottom + gap, (window.innerHeight || 0) - height - 8);
        var left = Math.min(Math.max(8, box.left), Math.max(8, (window.innerWidth || 0) - width - 8));
        setRect({ top, left, width, maxHeight: height });
      }, [options.length, props.menuMinWidth]);
      function openMenu(startIndex) {
        if (disabled) return;
        setActive(startIndex >= 0 ? startIndex : firstEnabled(0, 1));
        setOpen(true);
      }
      function closeMenu(restoreFocus) {
        setOpen(false);
        if (restoreFocus && triggerRef.current && triggerRef.current.focus) triggerRef.current.focus();
      }
      function choose(index) {
        var option = options[index];
        if (!option || option.disabled) return;
        closeMenu(true);
        if (typeof props.onChange !== "function") return;
        props.onChange({ target: { value: option.value } }, option);
      }
      React.useEffect(function() {
        if (!open) {
          setRect(null);
          return void 0;
        }
        place();
        if (typeof window === "undefined" || typeof document === "undefined") return void 0;
        function onMove() {
          if (!triggerRef.current || trimConnected(triggerRef.current) === false) closeMenu(false);
          else place();
        }
        function onDown(event) {
          var el = triggerRef.current;
          var menu = menuRef.current;
          var target = event.target;
          if (el && el.contains && el.contains(target)) return;
          if (menu && menu.contains && menu.contains(target)) return;
          closeMenu(false);
        }
        window.addEventListener("resize", onMove);
        window.addEventListener("scroll", onMove, true);
        document.addEventListener("mousedown", onDown);
        return function() {
          window.removeEventListener("resize", onMove);
          window.removeEventListener("scroll", onMove, true);
          document.removeEventListener("mousedown", onDown);
        };
      }, [open, place]);
      function trimConnected(el) {
        return el && el.isConnected === false ? false : true;
      }
      function onKeyDown(event) {
        var key2 = event.key;
        if (disabled) return;
        if (!open) {
          if (key2 === "ArrowDown" || key2 === "ArrowUp" || key2 === "Enter" || key2 === " ") {
            event.preventDefault();
            openMenu(key2 === "ArrowUp" ? options.length - 1 : selectedIndex);
            return;
          }
          return;
        }
        if (key2 === "Escape") {
          event.preventDefault();
          closeMenu(true);
          return;
        }
        if (key2 === "Tab") {
          closeMenu(false);
          return;
        }
        if (key2 === "Enter" || key2 === " ") {
          event.preventDefault();
          choose(active);
          return;
        }
        if (key2 === "ArrowDown" || key2 === "ArrowUp") {
          event.preventDefault();
          var step = key2 === "ArrowDown" ? 1 : -1;
          var from = active < 0 ? step > 0 ? -1 : options.length : active;
          for (var n = from + step; n >= 0 && n < options.length; n += step) {
            if (!options[n].disabled) {
              setActive(n);
              break;
            }
          }
          return;
        }
        if (key2 === "Home" || key2 === "End") {
          event.preventDefault();
          setActive(firstEnabled(key2 === "Home" ? 0 : options.length - 1, key2 === "Home" ? 1 : -1));
          return;
        }
        if (key2.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          var now = Date.now();
          var buf = typeaheadRef.current;
          buf.text = now - buf.at > 600 ? key2.toLowerCase() : buf.text + key2.toLowerCase();
          buf.at = now;
          for (var k = 0; k < options.length; k++) {
            var probe2 = (active + 1 + k) % options.length;
            if (!options[probe2].disabled && options[probe2].label.toLowerCase().indexOf(buf.text) === 0) {
              setActive(probe2);
              break;
            }
          }
        }
      }
      var className = "wbdd-trigger" + (props.className ? " " + props.className : "") + (selectedLabel ? "" : " wbdd-trigger--empty") + (open ? " wbdd-trigger--open" : "");
      var triggerStyle = Object.assign({ position: "relative" }, props.style || {});
      var passthrough = {};
      for (var key in props) {
        if (key.indexOf("data-") === 0 || key.indexOf("aria-") === 0) passthrough[key] = props[key];
      }
      var menuStyle = rect ? { top: rect.top + "px", left: rect.left + "px", width: rect.width + "px", maxHeight: rect.maxHeight + "px" } : { top: 0, left: -9999, width: 0, maxHeight: MENU_MAX_HEIGHT };
      return h(
        "span",
        { className: "wbdd" },
        h(
          "button",
          Object.assign({
            ref: triggerRef,
            type: "button",
            className,
            style: triggerStyle,
            id: props.id,
            name: props.name,
            disabled,
            title: props.title || selectedLabel || placeholder,
            "aria-label": props.ariaLabel || props.label || void 0,
            "aria-haspopup": "listbox",
            // 当前值也挂在触发器上：调用方/测试要按「哪个下拉当前选中 x」定位时不用摸内部状态。
            "data-value": value,
            "aria-expanded": open ? "true" : "false",
            "aria-controls": open ? idRef.current + "-list" : void 0,
            "aria-activedescendant": open && active >= 0 ? idRef.current + "-" + active : void 0,
            onClick: function() {
              if (open) closeMenu(true);
              else openMenu(selectedIndex);
            },
            onKeyDown
          }, passthrough),
          selectedLabel || placeholder,
          h("span", { className: "wbdd-chev", "aria-hidden": "true" })
        ),
        open ? h(
          "div",
          {
            ref: menuRef,
            className: "wbdd-menu",
            role: "listbox",
            id: idRef.current + "-list",
            "aria-label": props.ariaLabel || props.label || void 0,
            style: menuStyle
          },
          options.length === 0 ? h("div", { className: "wbdd-empty" }, props.emptyText || "\u6CA1\u6709\u53EF\u9009\u9879") : options.map(function(option, index) {
            return h(
              "div",
              {
                key: idRef.current + "-" + index,
                id: idRef.current + "-" + index,
                role: "option",
                "data-value": option.value,
                "aria-selected": option.value === value ? "true" : "false",
                "aria-disabled": option.disabled ? "true" : void 0,
                className: "wbdd-opt" + (index === active ? " wbdd-opt--active" : "") + (option.value === value ? " wbdd-opt--selected" : "") + (option.disabled ? " wbdd-opt--disabled" : ""),
                onMouseDown: function(event) {
                  event.preventDefault();
                },
                onMouseEnter: function() {
                  setActive(index);
                },
                onClick: function() {
                  choose(index);
                }
              },
              option.label
            );
          })
        ) : null
      );
    }
    module2.exports = { Select, styles: STYLES, ensureStyles, normalize, collectOptions };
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
          errS[1]("\u8BF7\u5148\u4FEE\u6B63\u6807\u7EA2\u7684\u6570\u5B57");
          return;
        }
        var n = Number(webhook() ? 0 : f.scheduleSec);
        if (!webhook() && n !== 0 && n < 60) {
          errS[1]("\u6293\u53D6\u95F4\u9694\u81F3\u5C11 60 \u79D2\uFF1B0 \u8868\u793A\u53EA\u624B\u52A8");
          return;
        }
        errS[1]("");
        save();
      }
      return h(
        "div",
        { className: "wbc-card" },
        h("div", { className: "wbc-head" }, h("strong", null, f.id ? "\u7F16\u8F91\u6765\u6E90" : "\u65B0\u5EFA\u6765\u6E90"), h(C2.Btn, { h, onClick: function() {
          props.onCancel();
        } }, "\u53D6\u6D88")),
        h(
          "div",
          { className: "wbc-form" },
          h(C2.Field, { h, label: "\u540D\u79F0" }, h("input", { value: f.name, maxLength: 80, onChange: function(e) {
            setField("name", e.target.value);
          }, placeholder: "\u4F8B\u5982\uFF1A\u5C11\u6570\u6D3E RSS" })),
          h(C2.Field, { h, label: "\u7C7B\u578B" }, h(DS.Select, { value: f.driver, onChange: function(e) {
            var nd = driver(e.target.value);
            setField("driver", e.target.value);
            setField("config", defaults(nd));
            if (e.target.value === "webhook") setField("scheduleSec", 0);
          } }, drivers.map(function(x) {
            return h("option", { key: x.id, value: x.id }, x.title);
          }))),
          h(C2.Field, { h, label: "\u6293\u53D6\u95F4\u9694\uFF08\u79D2\uFF09", hint: webhook() ? "Webhook \u56FA\u5B9A\u4E3A\u63A8\u9001\uFF0C0" : "0 \u8868\u793A\u53EA\u624B\u52A8\uFF1B\u5176\u4F59 60\u2013604800 \u79D2" }, h(NF.NumberField, {
            h,
            value: webhook() ? 0 : f.scheduleSec,
            min: SCHEDULE.min,
            max: SCHEDULE.max,
            integer: SCHEDULE.integer,
            disabled: webhook(),
            ariaLabel: "\u6293\u53D6\u95F4\u9694\uFF08\u79D2\uFF09",
            hint: false,
            onCommit: function(next) {
              setField("scheduleSec", next === null ? 0 : next);
            },
            onDraft: markBad("scheduleSec"),
            onValidChange: markBad("scheduleSec")
          })),
          h(C2.Field, { h, label: "\u65B0\u5185\u5BB9\u6295\u9012" }, h(DS.Select, { value: f.sink, onChange: function(e) {
            setField("sink", e.target.value);
          } }, h("option", { value: "message" }, "\u6D88\u606F\u57DF"), h("option", { value: "none" }, "\u53EA\u5165\u5E93\u4E0D\u6295\u9012"))),
          h(C2.Field, { h, label: "\u542F\u7528" }, h(DS.Select, { value: f.enabled ? "1" : "0", onChange: function(e) {
            setField("enabled", e.target.value === "1");
          } }, h("option", { value: "1" }, "\u542F\u7528"), h("option", { value: "0" }, "\u505C\u7528"))),
          h(C2.Field, { h, label: "\u51ED\u636E" }, h(DS.Select, { value: f.secretId || "", onChange: function(e) {
            setField("secretId", e.target.value);
          } }, h("option", { value: "" }, "\u4E0D\u7ED1\u5B9A"), secrets.map(function(x) {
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
          } }, h("option", { value: "1" }, "\u662F"), h("option", { value: "0" }, "\u5426")));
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
        h("div", { className: "wbc-row", style: { marginTop: "10px" } }, h(C2.Btn, { h, kind: "primary", onClick: submit, disabled: props.busy || !f.name.trim() || anyBad() }, props.busy ? "\u4FDD\u5B58\u4E2D\u2026" : "\u4FDD\u5B58"))
      );
    }
    module2.exports = function SourcesView(props) {
      var h = props.h, api = props.api, React2 = props.React, lang = props.lang || "zh";
      var s = C.useLoad(React2, api, "connector.sourceList", {}, []);
      var drvS = React2.useState([]), secS = React2.useState([]);
      var rows = s.data && s.data.sources || [];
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
          msgS[1]("\u8FD0\u884C\u5B8C\u6210\uFF1A" + JSON.stringify(r));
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
        if (!window.confirm("\u5220\u9664\u6765\u6E90\u300C" + src.name + "\u300D\uFF1F\u672C\u673A\u6761\u76EE\u4F1A\u4FDD\u7559\u3002")) return;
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
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "\u6765\u6E90"), h("p", { className: "wbc-sub" }, "\u4E00\u4E2A\u6765\u6E90\u4E00\u6761\u5B9A\u4E49\uFF1BRSS \u5B9A\u65F6\u6293\u53D6\uFF0CWebhook \u7B49\u5F85\u5916\u90E8\u63A8\u9001\u3002")), h("div", { className: "wbc-row" }, h(C.Btn, { h, onClick: s.refresh }, "\u5237\u65B0"), h(C.Btn, { h, kind: "primary", onClick: startCreate, disabled: drivers.length === 0 }, "\u65B0\u5EFA\u6765\u6E90"))),
        msgS[0] ? h(C.Notice, { h, kind: msgS[0].indexOf("\u5B8C\u6210") >= 0 ? "ok" : "error", text: msgS[0] }) : null,
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        f ? h(SourceForm, { h, C, form: f, driver: d, drivers, secrets, setField, setConfig, save, busy: busyS[0], onCancel: function() {
          formS[1](null);
        } }) : null,
        s.loading ? h(C.Empty, { h, text: "\u52A0\u8F7D\u4E2D\u2026" }) : rows.length === 0 ? h(C.Empty, { h, text: "\u8FD8\u6CA1\u6709\u6765\u6E90\u3002" }) : rows.map(function(src) {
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
                h("div", { className: "wbc-row" }, h("strong", null, src.name), h(C.Pill, { h }, src.driver), h(C.Pill, { h, kind: src.enabled ? "ok" : "warn" }, src.enabled ? "\u542F\u7528" : "\u505C\u7528"), st.lastStatus === "error" ? h(C.Pill, { h, kind: "error" }, "\u9519\u8BEF") : null),
                h("p", { className: "wbc-sub" }, (src.scheduleSec ? "\u6BCF " + src.scheduleSec + " \u79D2" : "\u4EC5\u624B\u52A8/\u63A8\u9001") + " \xB7 " + (src.sink === "message" ? "\u6295\u9012\u5230\u6D88\u606F" : "\u53EA\u5165\u5E93") + (st.secretId ? " \xB7 \u5DF2\u7ED1\u5B9A\u51ED\u636E" : " \xB7 \u672A\u7ED1\u5B9A\u51ED\u636E"))
              ),
              h("div", { className: "wbc-row" }, h(C.Btn, { h, onClick: function() {
                run(src);
              }, disabled: busyS[0] }, "\u7ACB\u5373\u8FD0\u884C"), h(C.Btn, { h, onClick: function() {
                toggle(src);
              }, disabled: busyS[0] }, st.deliveryEnabled ? "\u5173\u95ED\u6295\u9012" : "\u5F00\u542F\u6295\u9012"), h(C.Btn, { h, onClick: function() {
                startEdit(src);
              } }, "\u7F16\u8F91"), h(C.Btn, { h, kind: "danger", onClick: function() {
                del(src);
              } }, "\u5220\u9664"))
            ),
            h(
              "div",
              { className: "wbc-grid", style: { marginTop: "8px" } },
              h("div", { className: "wbc-sub" }, "\u4E0A\u6B21\u8FD0\u884C\uFF1A", C.fmtTime(st.lastRunAt, lang)),
              h("div", { className: "wbc-sub" }, "\u4E0B\u6B21\uFF1A", st.nextRunAt ? C.fmtTime(st.nextRunAt, lang) : "\u2014"),
              h("div", { className: "wbc-sub" }, "\u5931\u8D25\u6B21\u6570\uFF1A", st.failCount || 0),
              st.lastError ? h("div", { className: "wbc-sub" }, "\u9519\u8BEF\uFF1A", st.lastError) : null
            ),
            h("div", { className: "wbc-row", style: { marginTop: "8px" } }, h("span", { className: "wbc-sub" }, "\u51ED\u636E"), h(DS.Select, { value: bindS[0][src.id] !== void 0 ? bindS[0][src.id] : st.secretId || "", onChange: function(e) {
              var n = Object.assign({}, bindS[0]);
              n[src.id] = e.target.value;
              bindS[1](n);
            } }, h("option", { value: "" }, "\u4E0D\u7ED1\u5B9A"), secrets.map(function(x) {
              return h("option", { key: x.id, value: x.id }, x.name);
            })), h(C.Btn, { h, onClick: function() {
              bind(src);
            }, disabled: busyS[0] }, "\u4FDD\u5B58\u7ED1\u5B9A")),
            h(C.Json, { h, value: src.config })
          );
        })
      );
    };
    module2.exports.SourceForm = SourceForm;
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
      var s = C.useLoad(React, api, "connector.itemList", { q: qS[0], sourceId: srcS[0], limit: 100 }, [qS[0], srcS[0]]);
      var srcs = C.useLoad(React, api, "connector.sourceList", {}, []);
      var list = s.data && s.data.items || [];
      var sources = srcs.data && srcs.data.sources || [];
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "\u5185\u5BB9"), h("p", { className: "wbc-sub" }, "\u6309 external_id \u53BB\u91CD\uFF1B\u70B9\u6807\u9898\u770B\u6458\u8981\u4E0E\u539F\u59CB\u5B57\u6BB5\u3002")), h(C.Btn, { h, onClick: s.refresh }, "\u5237\u65B0")),
        h(
          "div",
          { className: "wbc-row" },
          h(C.Field, { h, label: "\u641C\u7D22" }, h("input", { value: qS[0], onChange: function(e) {
            qS[1](e.target.value);
          }, placeholder: "\u6807\u9898 / \u6458\u8981 / \u4F5C\u8005" })),
          h(C.Field, { h, label: "\u6765\u6E90" }, h(DS.Select, { value: srcS[0], onChange: function(e) {
            srcS[1](e.target.value);
          } }, h("option", { value: "" }, "\u5168\u90E8\u6765\u6E90"), sources.map(function(x) {
            return h("option", { key: x.id, value: x.id }, x.name);
          })))
        ),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        s.loading ? h(C.Empty, { h, text: "\u52A0\u8F7D\u4E2D\u2026" }) : list.length === 0 ? h(C.Empty, { h, text: "\u8FD8\u6CA1\u6709\u5185\u5BB9\uFF1B\u65B0\u5EFA\u6765\u6E90\u540E\u7B49\u4E00\u6B21\u6293\u53D6\uFF0C\u6216\u7528 Webhook \u63A8\u9001\u3002" }) : h(
          "div",
          { className: "wbc-card" },
          h("table", { className: "wbc-table" }, h("thead", null, h("tr", null, h("th", null, "\u6807\u9898"), h("th", null, "\u6765\u6E90"), h("th", null, "\u53D1\u5E03"), h("th", null, "\u6293\u53D6"))), h("tbody", null, list.map(function(it) {
            return h("tr", { key: it.id }, h("td", null, h("a", { className: "wbc-link", href: it.url || "#", target: "_blank", rel: "noreferrer", onClick: function(e) {
              if (!it.url) {
                e.preventDefault();
                selS[1](it);
              }
            } }, it.title || "(\u65E0\u6807\u9898)")), h("td", null, it.sourceName || it.source_id), h("td", null, C.fmtTime(it.publishedAt, lang)), h("td", null, C.fmtTime(it.fetchedAt, lang)));
          })))
        ),
        selS[0] ? h("div", { className: "wbc-card" }, h("div", { className: "wbc-head" }, h("strong", null, selS[0].title), h(C.Btn, { h, onClick: function() {
          selS[1](null);
        } }, "\u5173\u95ED")), h("p", { className: "wbc-sub" }, selS[0].summary || ""), h(C.Json, { h, value: selS[0] })) : null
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
      var s = C.useLoad(React, api, "connector.runList", { limit: 50 }, []);
      var rows = s.data && s.data.runs || [];
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "\u8FD0\u884C\u8BB0\u5F55"), h("p", { className: "wbc-sub" }, "\u6BCF\u6B21\u6293\u53D6/\u63A8\u9001\u7684\u8BA1\u6570\u4E0E\u9519\u8BEF\uFF1B\u5931\u8D25\u4F1A\u6307\u6570\u9000\u907F\u3002")), h(C.Btn, { h, onClick: s.refresh }, "\u5237\u65B0")),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : null,
        s.loading ? h(C.Empty, { h, text: "\u52A0\u8F7D\u4E2D\u2026" }) : rows.length === 0 ? h(C.Empty, { h, text: "\u8FD8\u6CA1\u6709\u8FD0\u884C\u8BB0\u5F55\u3002" }) : h(
          "div",
          { className: "wbc-card" },
          h("table", { className: "wbc-table" }, h("thead", null, h("tr", null, h("th", null, "\u5F00\u59CB"), h("th", null, "\u6765\u6E90"), h("th", null, "\u89E6\u53D1"), h("th", null, "\u72B6\u6001"), h("th", null, "\u6293\u53D6/\u65B0\u589E/\u66F4\u65B0/\u8DF3\u8FC7"), h("th", null, "\u9519\u8BEF"))), h("tbody", null, rows.map(function(r) {
            return h("tr", { key: r.id }, h("td", null, C.fmtTime(r.startedAt, lang)), h("td", null, r.sourceName || r.source_id), h("td", null, r.trigger), h("td", null, h(C.Pill, { h, kind: r.status === "ok" ? "ok" : "error" }, r.status)), h("td", null, [r.fetched, r.inserted, r.updated, r.skipped].join(" / ")), h("td", { className: "wbc-muted" }, r.error || "\u2014"));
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
    module2.exports = function ConfigView(props) {
      var h = props.h, api = props.api, React = props.React;
      var st = C.useLoad(React, api, "connector.status", {}, []);
      var v = C.useLoad(React, api, "vault.status", {}, []);
      var d = st.data || {}, vault = v.data || {};
      return h(
        "div",
        { className: "wbc-wrap" },
        h("div", { className: "wbc-head" }, h("div", null, h("h2", { className: "wbc-title" }, "\u8BBE\u7F6E\u4E0E\u8BF4\u660E"), h("p", { className: "wbc-sub" }, "\u8FDE\u63A5\u5668\u7684\u8C03\u5EA6\u3001\u6295\u9012\u4E0E\u51ED\u636E\u8FB9\u754C\u3002")), h(C.Btn, { h, onClick: function() {
          st.refresh();
          v.refresh();
        } }, "\u5237\u65B0")),
        st.error ? h(C.Notice, { h, kind: "error", text: st.error }) : null,
        h("div", { className: "wbc-card" }, h("strong", null, "\u8C03\u5EA6"), h("ul", { className: "wbc-sub" }, h("li", null, "\u5BBF\u4E3B\u6BCF 15 \u79D2\u68C0\u67E5\u4E00\u6B21\uFF0C\u5355\u6B21\u6700\u591A\u8FD0\u884C 3 \u4E2A\u5230\u671F\u6765\u6E90\u3002"), h("li", null, "\u6BCF\u4E2A\u6765\u6E90\u95F4\u9694\u6700\u5C11 60 \u79D2\uFF0C\u6700\u957F 7 \u5929\uFF1B0 \u8868\u793A\u53EA\u624B\u52A8\u6216\u63A8\u9001\u3002"), h("li", null, "\u5931\u8D25\u6309 60/120/240\u2026\u79D2\u6307\u6570\u9000\u907F\uFF0C\u4E0A\u9650\u7EA6 1 \u5C0F\u65F6\uFF1B\u8FDE\u7EED\u5931\u8D25\u4F1A\u5199 last_error\u3002"), h("li", null, "\u5F53\u524D\u5230\u671F\uFF1A", String(d.due || 0), " \u4E2A\u3002"))),
        h("div", { className: "wbc-card" }, h("strong", null, "\u51ED\u636E\u8FB9\u754C"), h("p", { className: "wbc-sub" }, "token \u53EA\u5B58\u5728 vault\uFF1B\u8FDE\u63A5\u5668\u901A\u8FC7 plugin \u79DF\u7EA6\u5728\u5185\u5B58\u91CC\u53D6\u7528\uFF0C\u5217\u8868\u4E0E\u6570\u636E\u9875\u90FD\u4E0D\u4F1A\u56DE\u663E\u660E\u6587\u3002"), h("div", { className: "wbc-row" }, h("span", null, "\u4FDD\u9669\u7BB1\uFF1A"), h(C.Pill, { h, kind: vault.unlocked ? "ok" : "warn" }, vault.unlocked ? "\u5DF2\u89E3\u9501" : "\u5DF2\u9501\u5B9A"), h("span", { className: "wbc-muted" }, vault.initialized ? vault.locked ? "\u4E3B\u53E3\u4EE4\u672A\u8F93\u5165" : "\u5DF2\u7528\u4E3B\u53E3\u4EE4\u89E3\u9501" : "\u672A\u521D\u59CB\u5316"), h("span", { className: "wbc-muted" }, "\u5230\u300C\u4FDD\u9669\u7BB1\u300D\u89C6\u56FE\u521B\u5EFA/\u89E3\u9501\u51ED\u636E"))),
        h("div", { className: "wbc-card" }, h("strong", null, "Webhook \u5165\u53E3"), h("p", { className: "wbc-sub" }, "\u9ED8\u8BA4\u53EA\u5141\u8BB8\u672C\u673A\u56DE\u73AF\uFF1B\u516C\u7F51\u8BF7\u7528\u53CD\u5411\u4EE3\u7406\u8F6C\u5230 127.0.0.1\uFF0C\u4E0D\u8981\u76F4\u63A5\u66B4\u9732\u7AEF\u53E3\u3002"), h("pre", { className: "wbc-json" }, 'POST /workbench/hooks/connector/inbound?source=<sourceId>\nHeader: x-webhook-token: <token>\nBody: {"id":"\u53EF\u9009","title":"\u2026","body":"\u2026","url":"\u2026"}')),
        h("div", { className: "wbc-card" }, h("strong", null, "Driver"), (st.data && st.data.drivers || []).map(function(x) {
          return h("div", { key: x, className: "wbc-sub" }, "\xB7 " + x);
        }))
      );
    };
  }
});

// packages/addons/connector/client/client.src.cjs
var GLYPHS = require_icons2().ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-connector] \u5BBF\u4E3B\u524D\u7AEF\u672A\u5C31\u7EEA");
    module.exports = { name: "dsh-workbench-connector", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS = require_styles();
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
  function withProps(Inner, title) {
    return function Wrapped(props) {
      return h(Inner, { api: props.api, lang: props.lang === "en" ? "en" : "zh", h, React, title });
    };
  }
  var injectStyles = require_inject_styles();
  function ensureStyles() {
    injectStyles({ id: "wb-connector-style", css: CSS, addon: "wb-addon-connector" });
  }
  ensureStyles();
  host.registerAddon({
    id: "wb-addon-connector",
    version: "0.1.25",
    icon: GLYPHS["rss"],
    views: [
      { id: "stats", icon: tabIcon("activity"), title: { zh: "\u6982\u89C8", en: "Overview" }, component: withProps(require_stats(), "\u6982\u89C8") },
      { id: "sources", icon: tabIcon("rss"), title: { zh: "\u6765\u6E90", en: "Sources" }, component: withProps(require_sources(), "\u6765\u6E90") },
      { id: "items", icon: tabIcon("inbox"), title: { zh: "\u5185\u5BB9", en: "Items" }, component: withProps(require_items(), "\u5185\u5BB9") },
      { id: "runs", icon: tabIcon("history"), title: { zh: "\u8FD0\u884C\u8BB0\u5F55", en: "Runs" }, component: withProps(require_runs(), "\u8FD0\u884C\u8BB0\u5F55") },
      { id: "config", icon: tabIcon("sliders"), title: { zh: "\u8BBE\u7F6E", en: "Settings" }, component: withProps(require_config(), "\u8BBE\u7F6E") }
    ]
  });
  module.exports = { name: "dsh-workbench-connector", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
