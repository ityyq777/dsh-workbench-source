// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-calendar",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar.mjs
var calendar_exports = {};
__export(calendar_exports, {
  __iconData: () => __iconData,
  default: () => Calendar
});
var __iconData, Calendar;
var init_calendar = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "calendar",
      size: 24,
      node: [
        ["path", { d: "M8 2v3", key: "1ioesn" }],
        ["path", { d: "M16 2v3", key: "otl347" }],
        ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }],
        ["path", { d: "M3 9h18", key: "1pudct" }]
      ]
    };
    __iconData.node;
    Calendar = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-plus.mjs
var calendar_plus_exports = {};
__export(calendar_plus_exports, {
  __iconData: () => __iconData2,
  default: () => CalendarPlus
});
var __iconData2, CalendarPlus;
var init_calendar_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-plus.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "calendar-plus",
      size: 24,
      node: [
        ["path", { d: "M16 18h6", key: "987eiv" }],
        ["path", { d: "M16 2v3", key: "otl347" }],
        ["path", { d: "M19 15v6", key: "10aioa" }],
        ["path", { d: "M21 11.5V5a2 2 0 00-2-2H5a2 2 0 00-2 2v14a2 2 0 002 2h8.3", key: "jgwkxf" }],
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M8 2v3", key: "1ioesn" }]
      ]
    };
    __iconData2.node;
    CalendarPlus = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs
var calendar_days_exports = {};
__export(calendar_days_exports, {
  __iconData: () => __iconData3,
  default: () => CalendarDays
});
var __iconData3, CalendarDays;
var init_calendar_days = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "calendar-days",
      size: 24,
      node: [
        ["path", { d: "M8 2v3", key: "1ioesn" }],
        ["path", { d: "M16 2v3", key: "otl347" }],
        ["rect", { x: "3", y: "3", width: "18", height: "18", rx: "2", key: "h1oib" }],
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M8 13h.01", key: "1sbv64" }],
        ["path", { d: "M12 13h.01", key: "y0uutt" }],
        ["path", { d: "M16 13h.01", key: "wip0gl" }],
        ["path", { d: "M8 17h.01", key: "p3bg7i" }],
        ["path", { d: "M12 17h.01", key: "p32p05" }],
        ["path", { d: "M16 17h.01", key: "ql8jdd" }]
      ]
    };
    __iconData3.node;
    CalendarDays = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData4,
  default: () => Database
});
var __iconData4, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData4.node;
    Database = createLucideIcon(__iconData4);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
var sliders_horizontal_exports = {};
__export(sliders_horizontal_exports, {
  __iconData: () => __iconData6,
  default: () => SlidersHorizontal
});
var __iconData6, SlidersHorizontal;
var init_sliders_horizontal = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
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
    __iconData6.node;
    SlidersHorizontal = createLucideIcon(__iconData6);
  }
});

// packages/addons/calendar/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/calendar/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbca", {
      "calendar": (init_calendar(), __toCommonJS(calendar_exports)).default,
      "calendar-plus": (init_calendar_plus(), __toCommonJS(calendar_plus_exports)).default,
      "calendar-days": (init_calendar_days(), __toCommonJS(calendar_days_exports)).default,
      "database": (init_database(), __toCommonJS(database_exports)).default,
      "list": (init_list(), __toCommonJS(list_exports)).default,
      "sliders-horizontal": (init_sliders_horizontal(), __toCommonJS(sliders_horizontal_exports)).default
    });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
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

// packages/addons/calendar/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/calendar/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_base_styles()("wbca").concat([
      ".wbca-page{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;height:100%;box-sizing:border-box}",
      ".wbca-input{border:1px solid var(--wb-border);border-radius:7px;padding:6px 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:120px}",
      ".wbca-input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbca-actions{display:flex;gap:8px;justify-content:flex-end;margin-top:8px}",
      ".wbca-list{display:flex;flex-direction:column;gap:2px}",
      ".wbca-list-row{display:flex;align-items:center;gap:10px;padding:8px;border-bottom:1px solid var(--wb-border);border-radius:8px;transition:background .14s ease}",
      // 行悬停用 accent 混色：深色主题下不会出现浅灰块；整行键盘可达时也给出同样的底。
      ".wbca-list-row:hover,.wbca-list-row:focus-within{background:color-mix(in oklab,var(--wb-accent) 7%,transparent)}",
      ".wbca-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
      ".wbca-time{font-variant-numeric:tabular-nums;font-size:12px;color:var(--wb-muted);min-width:44px}",
      ".wbca-dot{width:9px;height:9px;border-radius:50%;background:var(--wb-ok);flex:none}",
      ".wbca-big{font-size:22px;font-weight:700}",
      ".wbca-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:10px}",
      ".wbca-group h3{font-size:12px;color:var(--wb-muted);margin:10px 0 2px}",
      ".wbca-icon-btn{border:0;background:transparent;color:var(--wb-muted);font-size:16px;line-height:1;cursor:pointer;padding:2px 6px;border-radius:6px}",
      // 删除类图标按钮：底色与前景都从 danger token 派生，浅色主题下不再是一块粉红。
      ".wbca-icon-btn:hover{background:color-mix(in oklab,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}",
      ".wbca-icon-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbca-ul{margin:6px 0 0;padding-left:18px;font-size:12px;line-height:1.7}"
    ], require_number_field().styles);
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

// packages/addons/calendar/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/calendar/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbca");
  }
});

// packages/addons/calendar/client/views/events.cjs
var require_events = __commonJS({
  "packages/addons/calendar/client/views/events.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    module2.exports = function Events(props) {
      var h = props.h, React = props.React, api = props.api, lang = props.lang;
      var C = require_common();
      var icons = require_icons2();
      var now = Date.now();
      var load = C.useLoad(React, api, "calendar.eventsBetween", { from: now - 864e5, to: now + 14 * 864e5, limit: 200 }, []);
      var st = React.useState({ open: false, title: "", start: "", duration: 60, location: "", attendees: "" });
      var form = st[0], setForm = st[1];
      var msg = React.useState(null);
      var durationCheck = NF.validateNumber(form.duration, { min: 5, max: 1440, integer: true, lang });
      function set(k, v) {
        setForm(Object.assign({}, form, { [k]: v }));
      }
      function openForm() {
        var d = new Date(Date.now() + 864e5);
        d.setHours(10, 0, 0, 0);
        var local = new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
        setForm({ open: true, title: "", start: local, duration: 60, location: "", attendees: "" });
      }
      function submit() {
        if (!form.title.trim()) {
          msg[1]({ kind: "error", text: "\u6807\u9898\u4E0D\u80FD\u4E3A\u7A7A" });
          return;
        }
        var startAt = new Date(form.start).getTime();
        if (!Number.isFinite(startAt)) {
          msg[1]({ kind: "error", text: "\u5F00\u59CB\u65F6\u95F4\u4E0D\u5408\u6CD5" });
          return;
        }
        if (!durationCheck.ok) {
          msg[1]({ kind: "error", text: durationCheck.error });
          return;
        }
        var attendees = form.attendees.split(/[,，;；\n]/).map(function(s) {
          return s.trim();
        }).filter(Boolean).map(function(email) {
          return { email };
        });
        C.call(api, "calendar.eventCreate", { title: form.title.trim(), startAt, endAt: startAt + durationCheck.value * 6e4, location: form.location, attendees }).then(function() {
          msg[1]({ kind: "ok", text: "\u5DF2\u521B\u5EFA" });
          setForm(Object.assign({}, form, { open: false }));
          load.refresh();
        }).catch(function(e) {
          msg[1]({ kind: "error", text: C.errText(e) });
        });
      }
      function remove(id) {
        C.call(api, "calendar.eventDelete", { id }).then(function() {
          load.refresh();
        }).catch(function(e) {
          msg[1]({ kind: "error", text: C.errText(e) });
        });
      }
      var items = load.data && load.data.items || [];
      var groups = {};
      items.forEach(function(ev) {
        var k = new Date(ev.startAt).toLocaleDateString(lang === "en" ? "en-US" : "zh-CN", { month: "short", day: "numeric", weekday: "short" });
        (groups[k] = groups[k] || []).push(ev);
      });
      return h(
        "div",
        { className: "wbca-page" },
        h("div", { className: "wbca-head" }, h("div", null, h("h2", null, "\u65E5\u7A0B"), h("p", { className: "wbca-sub" }, "\u8FD1 14 \u5929\uFF1B\u63D0\u9192\u901A\u8FC7\u6D88\u606F\u63D2\u4EF6\u53D1\u9001")), h(C.Btn, { h, kind: "primary", onClick: openForm }, icons.label("calendar-plus", "\u65B0\u5EFA", { short: true }))),
        h(C.Notice, { h, text: msg[0] && msg[0].text, kind: msg[0] && msg[0].kind }),
        form.open ? h(
          "div",
          { className: "wbca-card" },
          h(C.Field, { h, label: "\u6807\u9898" }, h("input", { className: "wbca-input", value: form.title, onChange: function(e) {
            set("title", e.target.value);
          } })),
          h(
            "div",
            { className: "wbca-row" },
            h(C.Field, { h, label: "\u5F00\u59CB" }, h("input", { className: "wbca-input", type: "datetime-local", value: form.start, onChange: function(e) {
              set("start", e.target.value);
            } })),
            h(C.Field, { h, label: "\u65F6\u957F\uFF08\u5206\u949F\uFF09" }, h(NF.NumberField, {
              h,
              lang,
              value: form.duration,
              min: 5,
              max: 1440,
              integer: true,
              ariaLabel: "\u65F6\u957F\uFF08\u5206\u949F\uFF09",
              onDraft: function(next) {
                set("duration", next);
              },
              onCommit: function(next) {
                set("duration", String(next));
              }
            }))
          ),
          h(C.Field, { h, label: "\u5730\u70B9" }, h("input", { className: "wbca-input", value: form.location, onChange: function(e) {
            set("location", e.target.value);
          } })),
          h(C.Field, { h, label: "\u53C2\u4E0E\u4EBA", hint: "\u90AE\u7BB1\uFF0C\u7528\u9017\u53F7\u5206\u9694" }, h("input", { className: "wbca-input", value: form.attendees, onChange: function(e) {
            set("attendees", e.target.value);
          } })),
          h("div", { className: "wbca-actions" }, h(C.Btn, { h, kind: "primary", onClick: submit, disabled: !durationCheck.ok }, "\u4FDD\u5B58"), h(C.Btn, { h, onClick: function() {
            set("open", false);
          } }, "\u53D6\u6D88"))
        ) : null,
        load.loading ? h(C.Empty, { h, text: "\u52A0\u8F7D\u4E2D\u2026" }) : load.error ? h(C.Notice, { h, kind: "error", text: load.error }) : items.length === 0 ? h(C.Empty, { h, text: "\u8FD9\u6BB5\u65F6\u95F4\u6CA1\u6709\u5B89\u6392" }) : Object.keys(groups).map(function(day) {
          return h("section", { key: day, className: "wbca-group" }, h("h3", null, day), groups[day].map(function(ev) {
            return h("div", { key: ev.id, className: "wbca-list-row" }, h("div", { className: "wbca-time" }, new Date(ev.startAt).toLocaleTimeString(lang === "en" ? "en-US" : "zh-CN", { hour: "2-digit", minute: "2-digit", hour12: false })), h("div", { className: "wbca-main" }, h("strong", null, ev.title), h("span", { className: "wbca-muted" }, [ev.location, ev.attendees ? ev.attendees.length + " \u4EBA" : ""].filter(Boolean).join(" \xB7 "))), h("button", { type: "button", className: "wbca-icon-btn", title: "\u5220\u9664", onClick: function() {
              remove(ev.id);
            } }, "\xD7"));
          }));
        })
      );
    };
  }
});

// packages/addons/calendar/client/views/calendars.cjs
var require_calendars = __commonJS({
  "packages/addons/calendar/client/views/calendars.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function Calendars(props) {
      var h = props.h, React = props.React, api = props.api;
      var C = require_common();
      var load = C.useLoad(React, api, "calendar.calendarList", {}, []);
      var name = React.useState("");
      var msg = React.useState(null);
      function add() {
        if (!name[0].trim()) return;
        C.call(api, "calendar.calendarCreate", { name: name[0].trim() }).then(function() {
          name[1]("");
          load.refresh();
        }).catch(function(e) {
          msg[1]({ kind: "error", text: C.errText(e) });
        });
      }
      function del(id) {
        C.call(api, "calendar.calendarDelete", { id }).then(function() {
          load.refresh();
        }).catch(function(e) {
          msg[1]({ kind: "error", text: C.errText(e) });
        });
      }
      var items = load.data && load.data.items || [];
      return h(
        "div",
        { className: "wbca-page" },
        h("div", { className: "wbca-head" }, h("div", null, h("h2", null, "\u65E5\u5386"), h("p", { className: "wbca-sub" }, "\u672C\u5730\u65E5\u5386\uFF1B\u4E8B\u4EF6\u9ED8\u8BA4\u5199\u5165\u7B2C\u4E00\u4E2A")), null),
        h("div", { className: "wbca-row" }, h("input", { className: "wbca-input", placeholder: "\u65B0\u65E5\u5386\u540D\u79F0", value: name[0], onChange: function(e) {
          name[1](e.target.value);
        }, onKeyDown: function(e) {
          if (e.key === "Enter") add();
        } }), h(C.Btn, { h, kind: "primary", onClick: add }, "\u6DFB\u52A0")),
        h(C.Notice, { h, text: msg[0] && msg[0].text, kind: msg[0] && msg[0].kind }),
        load.loading ? h(C.Empty, { h, text: "\u52A0\u8F7D\u4E2D\u2026" }) : load.error ? h(C.Notice, { h, kind: "error", text: load.error }) : items.length === 0 ? h(C.Empty, { h, text: "\u8FD8\u6CA1\u6709\u65E5\u5386" }) : h("div", { className: "wbca-list" }, items.map(function(c) {
          return h("div", { key: c.id, className: "wbca-list-row" }, h("span", { className: "wbca-dot", style: { background: c.color || "#11a89b" } }), h("div", { className: "wbca-main" }, h("strong", null, c.name), h("span", { className: "wbca-muted" }, c.tz)), h("button", { type: "button", className: "wbca-icon-btn", title: "\u5220\u9664", onClick: function() {
            del(c.id);
          } }, "\xD7"));
        }))
      );
    };
  }
});

// packages/addons/calendar/client/views/config.cjs
var require_config = __commonJS({
  "packages/addons/calendar/client/views/config.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function Config(props) {
      var h = props.h, React = props.React, api = props.api;
      var C = require_common();
      var s = C.useLoad(React, api, "calendar.stats", {}, []);
      return h(
        "div",
        { className: "wbca-page" },
        h("h2", null, "\u8BBE\u7F6E\u4E0E\u8BF4\u660E"),
        s.error ? h(C.Notice, { h, kind: "error", text: s.error }) : h(
          "div",
          { className: "wbca-cards" },
          h("div", { className: "wbca-card" }, h("div", { className: "wbca-muted" }, "\u65E5\u5386"), h("strong", { className: "wbca-big" }, s.data ? s.data.calendars : "\u2014")),
          h("div", { className: "wbca-card" }, h("div", { className: "wbca-muted" }, "\u4E8B\u4EF6"), h("strong", { className: "wbca-big" }, s.data ? s.data.events : "\u2014")),
          h("div", { className: "wbca-card" }, h("div", { className: "wbca-muted" }, "\u672A\u6765 7 \u5929"), h("strong", { className: "wbca-big" }, s.data ? s.data.next7d : "\u2014"))
        ),
        h(
          "div",
          { className: "wbca-card" },
          h("h3", null, "\u8FB9\u754C"),
          h(
            "ul",
            { className: "wbca-ul" },
            h("li", null, "\u53EA\u5728\u672C\u673A\u4FDD\u5B58\uFF0C\u4E0D\u53C2\u4E0E\u4E91\u540C\u6B65\uFF1B\u5907\u4EFD\u5305\u542B\u65E5\u5386\u4E0E\u4E8B\u4EF6\u3002"),
            h("li", null, "RRULE \u53EA\u5B58\u539F\u6587\uFF0C\u4E0D\u5C55\u5F00\u91CD\u590D\u4E8B\u4EF6\u3002"),
            h("li", null, "\u4E0D\u8FDE\u63A5 CalDAV\uFF1B\u9700\u8981\u8FDC\u7AEF\u65E5\u5386\u65F6\u901A\u8FC7\u8FDE\u63A5\u5668\u53E6\u884C\u6269\u5C55\u3002"),
            h("li", null, "\u63D0\u9192\u901A\u8FC7 message.send \u53D1\u9001\uFF0C\u4E0D\u505A\u7CFB\u7EDF\u7EA7\u901A\u77E5\u3002")
          )
        ),
        h("div", { className: "wbca-card" }, h("h3", null, "\u5F53\u524D\u6570\u636E"), h(C.Json, { h, value: s.data || {} }))
      );
    };
  }
});

// packages/addons/calendar/client/client.src.cjs
var GLYPHS = require_icons2().ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-calendar] \u5BBF\u4E3B\u524D\u7AEF\u672A\u5C31\u7EEA");
    module.exports = { name: "dsh-workbench-calendar", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS = require_styles();
  var ICONS = {
    calendar: GLYPHS["calendar-days"],
    grid: GLYPHS["calendar"],
    sliders: GLYPHS["sliders-horizontal"],
    list: GLYPHS["list"]
  };
  function Icon2(props) {
    var C = ICONS[props.name] || ICONS.calendar;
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
    injectStyles({ id: "wb-calendar-style", css: CSS, addon: "wb-addon-calendar" });
  }
  ensureStyles();
  host.registerAddon({
    id: "wb-addon-calendar",
    version: "0.1.26",
    icon: GLYPHS["calendar-days"],
    views: [
      { id: "events", icon: tabIcon("calendar"), title: { zh: "\u65E5\u7A0B", en: "Agenda" }, component: withProps(require_events(), "\u65E5\u7A0B") },
      { id: "calendars", icon: tabIcon("grid"), title: { zh: "\u65E5\u5386", en: "Calendars" }, component: withProps(require_calendars(), "\u65E5\u5386") },
      { id: "config", icon: tabIcon("sliders"), title: { zh: "\u8BBE\u7F6E", en: "Settings" }, component: withProps(require_config(), "\u8BBE\u7F6E") }
    ]
  });
  module.exports = { name: "dsh-workbench-calendar", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
