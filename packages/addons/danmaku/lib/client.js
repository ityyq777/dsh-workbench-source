// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-danmaku",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down.mjs
var arrow_down_exports = {};
__export(arrow_down_exports, {
  __iconData: () => __iconData,
  default: () => ArrowDown
});
var __iconData, ArrowDown;
var init_arrow_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-down.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "arrow-down",
      size: 24,
      node: [
        ["path", { d: "M12 5v14", key: "s699le" }],
        ["path", { d: "m19 12-7 7-7-7", key: "1idqje" }]
      ]
    };
    __iconData.node;
    ArrowDown = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs
var arrow_up_exports = {};
__export(arrow_up_exports, {
  __iconData: () => __iconData2,
  default: () => ArrowUp
});
var __iconData2, ArrowUp;
var init_arrow_up = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "arrow-up",
      size: 24,
      node: [
        ["path", { d: "m5 12 7-7 7 7", key: "hav0vg" }],
        ["path", { d: "M12 19V5", key: "x0mq9r" }]
      ]
    };
    __iconData2.node;
    ArrowUp = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var check_exports = {};
__export(check_exports, {
  __iconData: () => __iconData3,
  default: () => Check
});
var __iconData3, Check;
var init_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "check",
      size: 24,
      node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
    };
    __iconData3.node;
    Check = createLucideIcon(__iconData3);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs
var eye_exports = {};
__export(eye_exports, {
  __iconData: () => __iconData5,
  default: () => Eye
});
var __iconData5, Eye;
var init_eye = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "eye",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0",
            key: "1nclc0"
          }
        ],
        ["circle", { cx: "12", cy: "12", r: "3", key: "1v7zrd" }]
      ]
    };
    __iconData5.node;
    Eye = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData6,
  default: () => List
});
var __iconData6, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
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
    __iconData6.node;
    List = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/megaphone.mjs
var megaphone_exports = {};
__export(megaphone_exports, {
  __iconData: () => __iconData7,
  default: () => Megaphone
});
var __iconData7, Megaphone;
var init_megaphone = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/megaphone.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "megaphone",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
            key: "q8bfy3"
          }
        ],
        ["path", { d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14", key: "1853fq" }],
        ["path", { d: "M8 6v8", key: "15ugcq" }]
      ]
    };
    __iconData7.node;
    Megaphone = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/monitor.mjs
var monitor_exports = {};
__export(monitor_exports, {
  __iconData: () => __iconData8,
  default: () => Monitor
});
var __iconData8, Monitor;
var init_monitor = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/monitor.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "monitor",
      size: 24,
      node: [
        ["rect", { width: "20", height: "14", x: "2", y: "3", rx: "2", key: "48i651" }],
        ["line", { x1: "8", x2: "16", y1: "21", y2: "21", key: "1svkeh" }],
        ["line", { x1: "12", x2: "12", y1: "17", y2: "21", key: "vw1qmm" }]
      ]
    };
    __iconData8.node;
    Monitor = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData9,
  default: () => Pencil
});
var __iconData9, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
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
    __iconData9.node;
    Pencil = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/play.mjs
var play_exports = {};
__export(play_exports, {
  __iconData: () => __iconData10,
  default: () => Play
});
var __iconData10, Play;
var init_play = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/play.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "play",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z",
            key: "10ikf1"
          }
        ]
      ]
    };
    __iconData10.node;
    Play = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData11,
  default: () => Plus
});
var __iconData11, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData11.node;
    Plus = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/power.mjs
var power_exports = {};
__export(power_exports, {
  __iconData: () => __iconData12,
  default: () => Power
});
var __iconData12, Power;
var init_power = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/power.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "power",
      size: 24,
      node: [
        ["path", { d: "M12 2v10", key: "mnfbl" }],
        ["path", { d: "M18.4 6.6a9 9 0 1 1-12.77.04", key: "obofu9" }]
      ]
    };
    __iconData12.node;
    Power = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData13,
  default: () => RefreshCw
});
var __iconData13, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData13.node;
    RefreshCw = createLucideIcon(__iconData13);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData15, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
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
    __iconData15.node;
    Trash = createLucideIcon(__iconData15);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs
var x_exports = {};
__export(x_exports, {
  __iconData: () => __iconData16,
  default: () => X
});
var __iconData16, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData16.node;
    X = createLucideIcon(__iconData16);
  }
});

// packages/addons/danmaku/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/danmaku/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons2 = require_icons();
    var set = icons2.create("wbdm", {
      "arrow-down": (init_arrow_down(), __toCommonJS(arrow_down_exports)).default,
      "arrow-up": (init_arrow_up(), __toCommonJS(arrow_up_exports)).default,
      "check": (init_check(), __toCommonJS(check_exports)).default,
      "database": (init_database(), __toCommonJS(database_exports)).default,
      "eye": (init_eye(), __toCommonJS(eye_exports)).default,
      "list": (init_list(), __toCommonJS(list_exports)).default,
      "megaphone": (init_megaphone(), __toCommonJS(megaphone_exports)).default,
      "monitor": (init_monitor(), __toCommonJS(monitor_exports)).default,
      "pencil": (init_pencil(), __toCommonJS(pencil_exports)).default,
      "play": (init_play(), __toCommonJS(play_exports)).default,
      "plus": (init_plus(), __toCommonJS(plus_exports)).default,
      "power": (init_power(), __toCommonJS(power_exports)).default,
      "refresh-cw": (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      "settings": (init_settings(), __toCommonJS(settings_exports)).default,
      "trash-2": (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      "x": (init_x(), __toCommonJS(x_exports)).default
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

// packages/addons/lib/number-field.cjs
var require_number_field = __commonJS({
  "packages/addons/lib/number-field.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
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
      var h = props.h || React2.createElement;
      var lang = props.lang;
      var M = messages(lang);
      var text = props.value === null || props.value === void 0 ? "" : String(props.value);
      var draftS = React2.useState(text);
      var draft = draftS[0];
      var setDraft = draftS[1];
      var focusS = React2.useState(false);
      var focused = focusS[0];
      var setFocused = focusS[1];
      var errS = React2.useState("");
      var err = errS[0];
      var setErr = errS[1];
      var lastRef = React2.useRef(text);
      var skipBlurRef = React2.useRef(false);
      React2.useEffect(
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

// packages/addons/danmaku/client/styles.cjs
var require_styles = __commonJS({
  "packages/addons/danmaku/client/styles.cjs"(exports2, module2) {
    "use strict";
    var baseStyles = require_client_base_styles();
    var SW = require_switch();
    var NF = require_number_field();
    function pageStyles() {
      return [
        /* 页面骨架：hero 一行，下面是卡片 */
        ".wbdm-wrap{display:flex;flex-direction:column;gap:14px;padding:18px 20px 28px;height:100%;box-sizing:border-box;overflow:auto}",
        ".wbdm-hero{display:flex;align-items:flex-end;justify-content:space-between;gap:18px;flex-wrap:wrap}",
        ".wbdm-hero-main{min-width:0}",
        /* 右侧指标卡 */
        ".wbdm-kpis{display:flex;gap:8px;flex-wrap:wrap}",
        ".wbdm-kpi{min-width:82px;padding:8px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
        ".wbdm-kpi-v{font-size:19px;font-weight:700;line-height:1.15;letter-spacing:-.01em}",
        ".wbdm-kpi-l{margin-top:3px;font-size:11px;color:var(--wb-muted)}",
        /* 卡片 */
        ".wbdm-card{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);padding:14px 16px}",
        ".wbdm-card-h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-bottom:10px}",
        ".wbdm-card-t{font-size:13px;font-weight:650}",
        ".wbdm-card-s{font-size:11px;color:var(--wb-muted)}",
        /* 添加区 */
        ".wbdm-textarea{display:block;width:100%;box-sizing:border-box;min-height:62px;padding:10px 12px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);color:inherit;font:inherit;font-size:13px;line-height:1.55;resize:vertical}",
        ".wbdm-textarea::placeholder{color:var(--wb-muted)}",
        ".wbdm-textarea:focus-visible{outline:none;border-color:var(--wb-accent);box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
        ".wbdm-tones{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin-right:auto}",
        ".wbdm-tone{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border:1px solid var(--wb-border);border-radius:999px;background:transparent;color:var(--wb-muted);font-size:11px;line-height:1.6;cursor:pointer}",
        ".wbdm-tone:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
        ".wbdm-tone.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
        ".wbdm-dot{width:6px;height:6px;border-radius:50%;background:var(--wb-muted);flex:none}",
        ".wbdm-dot.accent{background:var(--wb-accent)}",
        ".wbdm-dot.success{background:var(--wb-ok)}",
        ".wbdm-dot.warn{background:var(--wb-warn)}",
        ".wbdm-dot.danger{background:var(--wb-danger)}",
        ".wbdm-counter{font-size:11px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
        /* 按钮 */
        ".wbdm-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:5px 12px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);color:inherit;font-size:12px;line-height:1.6;cursor:pointer}",
        ".wbdm-btn:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
        ".wbdm-btn.primary{border-color:var(--wb-accent);background:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
        ".wbdm-btn.primary:hover{opacity:.9;color:var(--dsw-alias-label-primary-inverted)}",
        ".wbdm-btn:disabled{opacity:.45;cursor:not-allowed}",
        ".wbdm-btn.primary:disabled{background:var(--wb-border);border-color:var(--wb-border);color:var(--wb-muted)}",
        ".wbdm-btn.ghost{border-color:transparent;background:transparent;color:var(--wb-muted)}",
        /* 清单 */
        ".wbdm-list{display:flex;flex-direction:column}",
        ".wbdm-item{display:flex;align-items:center;gap:10px;padding:10px 8px;border-top:1px solid var(--wb-line);min-width:0}",
        ".wbdm-item:first-child{border-top:0}",
        ".wbdm-item:hover{background:color-mix(in oklab,var(--wb-accent) 7%,transparent);border-radius:8px}",
        ".wbdm-order{flex:none;width:18px;text-align:right;font-size:11px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
        ".wbdm-body{flex:1 1 auto;min-width:0;font-size:13px;line-height:1.45;overflow-wrap:anywhere}",
        ".wbdm-item.off .wbdm-body{color:var(--wb-muted);text-decoration:line-through}",
        ".wbdm-tag{display:inline-flex;align-items:center;gap:4px;flex:none;padding:1px 8px;border:1px solid var(--wb-border);border-radius:999px;font-size:11px;color:var(--wb-muted)}",
        ".wbdm-item-edit{flex:1 1 auto;min-width:0;padding:4px 8px;border:1px solid var(--wb-accent);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:13px}",
        ".wbdm-item-edit:focus-visible{outline:none;box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
        ".wbdm-ops{display:flex;align-items:center;gap:2px;flex:none;opacity:.55;transition:opacity .15s}",
        ".wbdm-item:hover .wbdm-ops,.wbdm-ops:focus-within{opacity:1}",
        ".wbdm-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:26px;height:26px;border:0;border-radius:7px;background:transparent;color:var(--wb-muted);cursor:pointer}",
        ".wbdm-icon-btn:hover{background:color-mix(in oklab,currentColor 10%,transparent);color:var(--wb-accent)}",
        ".wbdm-icon-btn.danger:hover{color:var(--wb-danger)}",
        ".wbdm-icon-btn:disabled{opacity:.3;cursor:not-allowed}",
        /* 开关外观统一由 lib/switch.cjs 的 wbctl-* 规则提供，见文件末尾追加 */
        // 行内小开关（添加卡里的「卡片背景」）
        ".wbdm-inline-label{white-space:nowrap}",
        // 行内「卡片/纯文字」标签：点一下切换该条弹幕是否有底
        ".wbdm-cardtag{flex:none;padding:1px 8px;border:1px solid var(--wb-border);border-radius:999px;background:none;",
        "font:inherit;font-size:11px;color:var(--wb-muted);cursor:pointer;transition:color .12s,border-color .12s,background .12s}",
        ".wbdm-cardtag:hover{color:var(--wb-accent);border-color:var(--wb-accent)}",
        ".wbdm-cardtag.plain{color:var(--wb-muted);border-style:dashed}",
        /* 空态与提示 */
        ".wbdm-empty-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:26px 16px;border:1px dashed var(--wb-border);border-radius:10px;color:var(--wb-muted);font-size:12px;text-align:center}",
        ".wbdm-empty-icon{display:inline-flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;background:color-mix(in oklab,var(--wb-accent) 12%,transparent);color:var(--wb-accent)}",
        ".wbdm-notice{margin:0}",
        /* 配置页：分组卡 + 行式布局 */
        ".wbdm-crow{display:grid;grid-template-columns:minmax(150px,260px) minmax(0,1fr);align-items:center;gap:14px;padding:10px 0;border-top:1px solid var(--wb-line)}",
        ".wbdm-crow:first-child{border-top:0}",
        ".wbdm-clabel{font-size:12px;font-weight:550}",
        ".wbdm-chint{margin-top:2px;font-size:11px;color:var(--wb-muted);line-height:1.5}",
        ".wbdm-ctl{display:flex;align-items:center;gap:8px;min-width:0}",
        ".wbdm-input,.wbdm-select{box-sizing:border-box;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12px}",
        ".wbdm-input{width:100%;max-width:280px}",
        /* 数字项改用共享控件（wbctl-num*）后，这里只给它一个与其它控件一致的窄宽度。 */
        ".wbdm-crow .wbctl-num .wbctl-num-input{width:120px}",
        ".wbdm-select{min-width:140px;max-width:280px}",
        ".wbdm-input:focus-visible,.wbdm-select:focus-visible{outline:none;border-color:var(--wb-accent);box-shadow:0 0 0 3px color-mix(in oklab,var(--wb-accent) 20%,transparent)}",
        /* 桌面层状态 */
        ".wbdm-status{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:2px 0 12px}",
        ".wbdm-status-cell{padding:8px 10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface)}",
        ".wbdm-status-k{font-size:11px;color:var(--wb-muted)}",
        ".wbdm-status-v{margin-top:2px;font-size:12px;font-weight:550}",
        ".wbdm-status-actions{display:flex;gap:8px;flex-wrap:wrap}",
        /* 页面标题、指标卡数值（库页/配置页共用） */
        ".wbdm-page-title{font-size:17px;font-weight:680;letter-spacing:-.01em}",
        ".wbdm-page-sub{margin-top:3px;font-size:12px;color:var(--wb-muted)}",
        ".wbdm-kpi-v,.wbdm-kpi-n{font-size:19px;font-weight:700;line-height:1.15;letter-spacing:-.01em}",
        ".wbdm-kpi-n.ok{color:var(--wb-ok)}",
        ".wbdm-kpi-n.warn{color:var(--wb-warn)}",
        /* 颜色胶囊（详情面板复用添加区样式） */
        ".wbdm-tone-chip{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border:1px solid var(--wb-border);border-radius:999px;background:transparent;color:var(--wb-muted);font-size:11px;line-height:1.6;cursor:pointer}",
        ".wbdm-tone-chip:hover{border-color:var(--wb-accent);color:var(--wb-accent)}",
        ".wbdm-tone-chip.on{border-color:var(--wb-accent);color:var(--wb-accent);background:color-mix(in oklab,var(--wb-accent) 10%,transparent)}",
        /* 清单行：正文可点开详情 */
        "button.wbdm-body{padding:0;border:0;background:none;color:inherit;font:inherit;text-align:left;cursor:pointer}",
        "button.wbdm-body:hover{color:var(--wb-accent)}",
        "button.wbdm-body:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;border-radius:6px}",
        ".wbdm-meta{flex:none;font-size:10px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
        /* 详情面板 */
        ".wbdm-modal{position:fixed;inset:0;z-index:900;display:flex;align-items:center;justify-content:center;padding:24px;background:color-mix(in oklab,var(--dsw-alias-bg-base,#000) 52%,transparent)}",
        ".wbdm-modal-card{display:flex;flex-direction:column;width:min(620px,100%);max-height:min(86vh,820px);border:1px solid var(--wb-border);border-radius:14px;background:var(--wb-card);box-shadow:0 18px 60px color-mix(in oklab,currentColor 18%,transparent);overflow:hidden}",
        ".wbdm-modal-h{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;padding:16px 18px 12px;border-bottom:1px solid var(--wb-line)}",
        ".wbdm-modal-t{font-size:15px;font-weight:660}",
        ".wbdm-modal-s{margin-top:2px;font-size:11px;color:var(--wb-muted)}",
        ".wbdm-modal-body{padding:4px 18px 14px;overflow:auto}",
        ".wbdm-modal-foot{display:flex;justify-content:flex-end;gap:8px;padding:12px 18px;border-top:1px solid var(--wb-line);background:var(--wb-surface)}",
        ".wbdm-section{padding:12px 0 6px;border-top:1px solid var(--wb-line)}",
        ".wbdm-section:first-child{border-top:0}",
        ".wbdm-section-t{margin-bottom:6px;font-size:11px;font-weight:650;letter-spacing:.02em;color:var(--wb-muted)}",
        ".wbdm-card-action{margin-left:auto}",
        ".wbdm-crow-label{display:block;min-width:0}",
        ".wbdm-crow-t{display:block;font-size:12px;font-weight:550}",
        ".wbdm-crow-h{display:block;margin-top:2px;font-size:10px;color:var(--wb-muted);line-height:1.45}",
        /* 详情面板顶部的实时预览舞台 */
        ".wbdm-preview{position:relative;margin:12px 16px 0;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface);overflow:hidden}",
        ".wbdm-preview-stage{position:relative;height:132px;overflow:hidden}",
        ".wbdm-preview-hint{position:absolute;right:12px;bottom:8px;font-size:10px;letter-spacing:.02em;color:var(--wb-muted);pointer-events:none}",
        /* 深色：卡片底色更贴近主题表面 */
        "@media (prefers-color-scheme:dark){.wbdm-kpi,.wbdm-card,.wbdm-status-cell{background:var(--wb-surface)}}",
        /* 窄屏：配置行从「标签 + 控件」两列改成上下单列，输入框不再固定 280px 宽。 */
        ":where([data-wb-lt600]) .wbdm-crow{grid-template-columns:minmax(0,1fr);gap:8px;padding:10px 0}:where([data-wb-lt600]) .wbdm-ctl{flex-wrap:wrap}:where([data-wb-lt600]) .wbdm-input, :where([data-wb-lt600]) .wbdm-select{max-width:none;width:100%}:where([data-wb-lt600]) .wbdm-crow .wbctl-num .wbctl-num-input{width:100%}:where([data-wb-lt600]) .wbdm-preview{margin:10px 12px 0}:where([data-wb-lt600]) .wbdm-page-title{font-size:16px}:where([data-wb-lt600]) .wbdm-card-h{flex-direction:column;align-items:stretch;gap:6px}:where([data-wb-lt600]) .wbdm-card-t, :where([data-wb-lt600]) .wbdm-card-s{white-space:nowrap}:where([data-wb-lt600]) .wbdm-card-action{width:100%;white-space:nowrap;padding-left:10px;padding-right:10px}:where([data-wb-lt600]) .wbdm-kpis{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}:where([data-wb-lt600]) .wbdm-kpi{min-width:0;padding:7px 8px}:where([data-wb-lt600]) .wbdm-kpi-n{font-size:17px}:where([data-wb-lt600]) .wbdm-status{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}:where([data-wb-lt600]) .wbdm-status-cell{padding:7px 8px}:where([data-wb-lt600]) .wbdm-status-k{font-size:10px}"
      ];
    }
    module2.exports = function styles2() {
      return baseStyles("wbdm").concat(pageStyles(), SW.styles, NF.styles);
    };
    module2.exports.pageStyles = pageStyles;
  }
});

// packages/addons/danmaku/client/overlay/style.cjs
var require_style = __commonJS({
  "packages/addons/danmaku/client/overlay/style.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function overlayStyles() {
      return [
        ".wbdm-dm-root{position:fixed;inset:0;z-index:780;pointer-events:none;overflow:hidden;contain:layout paint;-webkit-app-region:no-drag}",
        ".wbdm-dm-root[data-layer=overlay]{position:absolute;inset:0;z-index:20}",
        ".wbdm-dm-field{position:absolute;inset:0;overflow:hidden}",
        ".wbdm-dm-chip{position:absolute;left:0;top:0;display:inline-flex;align-items:center;gap:7px;padding:4px 13px 4px 11px;border-radius:999px;",
        "border:1px solid var(--wbdm-border,rgba(0,0,0,.10));background:var(--wbdm-chip-bg,rgba(255,255,255,.82));",
        "color:var(--wbdm-fg);font-size:var(--wbdm-font-size,15px);font-weight:480;line-height:1.45;white-space:nowrap;letter-spacing:.012em;",
        "opacity:var(--wbdm-opacity,1);box-shadow:0 3px 12px var(--wbdm-shadow,rgba(0,0,0,.10)),0 1px 2px rgba(0,0,0,.06);",
        "backdrop-filter:blur(7px) saturate(1.15);-webkit-backdrop-filter:blur(7px) saturate(1.15);",
        "will-change:transform;backface-visibility:hidden;contain:layout style}",
        ".wbdm-dm-tone-normal{color:var(--wbdm-fg)}",
        ".wbdm-dm-tone-accent{color:var(--wbdm-accent);border-color:var(--wbdm-accent)}",
        ".wbdm-dm-tone-success{color:var(--wbdm-ok);border-color:var(--wbdm-ok)}",
        ".wbdm-dm-tone-warn{color:var(--wbdm-warn);border-color:var(--wbdm-warn)}",
        ".wbdm-dm-tone-danger{color:var(--wbdm-danger);border-color:var(--wbdm-danger)}",
        ".wbdm-dm-chip.wbdm-dm-plain{background:none;border-color:transparent;box-shadow:none;padding:2px 3px;",
        "backdrop-filter:none;-webkit-backdrop-filter:none;text-shadow:0 1px 3px var(--wbdm-shadow,rgba(0,0,0,.35))}",
        "@media (prefers-reduced-motion: reduce){.wbdm-dm-chip{transition:none}}"
      ];
    };
  }
});

// packages/addons/danmaku/client/overlay/chip-style.cjs
var require_chip_style = __commonJS({
  "packages/addons/danmaku/client/overlay/chip-style.cjs"(exports2, module2) {
    "use strict";
    var FAMILY = {
      rounded: '"SF Pro Rounded", "PingFang SC", "Hiragino Sans GB", system-ui, sans-serif',
      serif: 'Georgia, "Songti SC", "Noto Serif CJK SC", serif',
      mono: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    };
    var TEXT_LIMIT = 140;
    function num(value, fallback) {
      if (value === "" || value === null || value === void 0) return fallback;
      var n = Number(value);
      return isFinite(n) ? n : fallback;
    }
    function clamp(n, min, max) {
      return Math.min(max, Math.max(min, n));
    }
    function textOf(payload) {
      var prefix = payload && payload.prefix ? payload.prefix + " " : "";
      return prefix + String(payload && payload.body || "").slice(0, TEXT_LIMIT);
    }
    function styleOf(payload, config) {
      var base = config || {};
      var p = payload || {};
      return {
        text: textOf(p),
        plain: p.card === false,
        fontSize: clamp(num(p.fontSize, num(base.fontSize, 15)), 10, 48),
        fontWeight: clamp(num(p.weight, 0) || 480, 300, 800),
        fontFamily: FAMILY[p.family] || "",
        opacity: clamp(num(p.opacity, num(base.opacity, 1)), 0.15, 1),
        speed: clamp(num(p.speed, num(base.speed, 150)), 30, 800)
      };
    }
    function buildChip(doc, payload, config) {
      var style = styleOf(payload, config);
      var el = doc.createElement("span");
      el.className = "wbdm-dm-chip wbdm-dm-tone-" + (payload && payload.tone ? payload.tone : "normal") + (style.plain ? " wbdm-dm-plain" : "");
      el.style.fontSize = style.fontSize + "px";
      el.style.fontWeight = String(style.fontWeight);
      if (style.fontFamily) el.style.fontFamily = style.fontFamily;
      el.style.opacity = String(style.opacity);
      el.textContent = style.text;
      return { el, style };
    }
    module2.exports = {
      FAMILY,
      textOf,
      styleOf,
      buildChip
    };
  }
});

// packages/addons/danmaku/client/overlay/layer.cjs
var require_layer = __commonJS({
  "packages/addons/danmaku/client/overlay/layer.cjs"(exports2, module2) {
    "use strict";
    var chipStyle = require_chip_style();
    var ACTIVE_LIMIT = 160;
    var LATE_LIMIT = 2e3;
    function num(value, fallback) {
      var n = Number(value);
      return isFinite(n) ? n : fallback;
    }
    function clamp(n, min, max) {
      return Math.min(max, Math.max(min, n));
    }
    function createWebLayer(options) {
      var root = options.root;
      var doc = root.ownerDocument;
      var win = doc.defaultView || window;
      var field = doc.createElement("div");
      field.className = "wbdm-dm-field";
      root.appendChild(field);
      var config = { speed: 150, lanes: 7, band: "full", fontSize: 15, opacity: 1, motion: "auto", enabled: true };
      var timers = /* @__PURE__ */ new Set();
      var anims = /* @__PURE__ */ new Set();
      var paused = false;
      var reduced = false;
      var disposed = false;
      try {
        reduced = win.matchMedia("(prefers-reduced-motion: reduce)").matches;
      } catch (error) {
        reduced = false;
      }
      function metrics(bandOverride) {
        var vw = field.clientWidth || win.innerWidth || 1200;
        var vh = field.clientHeight || win.innerHeight || 800;
        var lanes = clamp(Math.round(num(config.lanes, 7)), 1, 12);
        var bandTop = 6;
        var bandBottom = vh * 0.92;
        var band = bandOverride || config.band;
        if (band === "upper") bandBottom = vh * 0.5;
        else if (band === "lower") {
          bandTop = vh * 0.45;
          bandBottom = vh * 0.92;
        }
        var available = Math.max(120, bandBottom - bandTop);
        return { vw, lanes, laneH: clamp(available / lanes, 24, 4e3), top: bandTop };
      }
      function removeChip(el, anim) {
        if (anim) {
          anims.delete(anim);
          try {
            anim.cancel();
          } catch (error) {
          }
        }
        if (el && el.parentNode) el.parentNode.removeChild(el);
      }
      function spawn(payload) {
        if (disposed || !config.enabled) return;
        if (!payload || !payload.body) return;
        if (anims.size >= ACTIVE_LIMIT) return;
        var m = metrics(payload.band);
        var made = chipStyle.buildChip(doc, payload, config);
        var el = made.el;
        field.appendChild(el);
        var width = el.offsetWidth || 120;
        var lane = Math.abs(Math.floor(num(payload.lane, 0))) % m.lanes;
        var height = el.offsetHeight || 30;
        el.style.top = Math.round(m.top + lane * m.laneH + Math.max(0, (m.laneH - height) / 2)) + "px";
        var still = reduced || config.motion === "off";
        var anim;
        if (still) {
          el.style.left = "6%";
          anim = el.animate(
            [
              { opacity: 0, transform: "translateY(6px)" },
              { opacity: made.style.opacity, transform: "translateY(0)", offset: 0.12 },
              { opacity: made.style.opacity, offset: 0.82 },
              { opacity: 0, transform: "translateY(-6px)" }
            ],
            { duration: 4200, easing: "ease-out", fill: "forwards" }
          );
        } else {
          var speed = made.style.speed;
          var startX = m.vw + 8;
          var endX = -(width + 8);
          var duration = Math.max(1200, (startX - endX) / speed * 1e3);
          anim = el.animate(
            [
              { transform: "translate3d(" + startX + "px,0,0)" },
              { transform: "translate3d(" + endX + "px,0,0)" }
            ],
            { duration, easing: "linear", fill: "forwards" }
          );
        }
        anims.add(anim);
        if (paused) anim.pause();
        anim.onfinish = function() {
          removeChip(el, anim);
        };
        anim.oncancel = function() {
          anims.delete(anim);
        };
      }
      function schedule(payload) {
        if (disposed) return;
        if (payload.preview) {
          spawn(payload);
          return;
        }
        var at = num(payload.at, 0);
        var delay = at > 0 ? at - Date.now() : 0;
        if (at > 0 && delay < -LATE_LIMIT) return;
        if (delay <= 0) {
          spawn(payload);
          return;
        }
        var timer = win.setTimeout(function() {
          timers.delete(timer);
          spawn(payload);
        }, delay);
        timers.add(timer);
      }
      function setPaused(next) {
        paused = Boolean(next);
        anims.forEach(function(anim) {
          try {
            if (paused) anim.pause();
            else anim.play();
          } catch (error) {
          }
        });
      }
      function setVar(name, value) {
        if (value === void 0 || value === null || value === "") return;
        root.style.setProperty(name, String(value));
      }
      function update(next) {
        var cfg = next || {};
        config = {
          speed: num(cfg.speed, config.speed),
          lanes: num(cfg.lanes, config.lanes),
          band: typeof cfg.band === "string" ? cfg.band : config.band,
          fontSize: num(cfg.fontSize, config.fontSize),
          opacity: num(cfg.opacity, config.opacity),
          motion: typeof cfg.motion === "string" ? cfg.motion : config.motion,
          enabled: cfg.enabled === void 0 ? config.enabled : Boolean(cfg.enabled)
        };
        setVar("--wbdm-font-size", clamp(config.fontSize, 11, 28) + "px");
        setVar("--wbdm-opacity", String(clamp(config.opacity, 0.2, 1)));
      }
      function applyTheme(theme) {
        if (!theme) return;
        setVar("--wbdm-fg", theme.fg);
        setVar("--wbdm-bg", theme.bg);
        setVar("--wbdm-border", theme.border);
        setVar("--wbdm-accent", theme.accent);
        setVar("--wbdm-ok", theme.ok);
        setVar("--wbdm-warn", theme.warn);
        setVar("--wbdm-danger", theme.danger);
        if (theme.bg) {
          setVar("--wbdm-chip-bg", "color-mix(in srgb, " + theme.bg + " 74%, transparent)");
        }
        if (theme.dark) setVar("--wbdm-shadow", "rgba(0,0,0,.45)");
        else setVar("--wbdm-shadow", "rgba(0,0,0,.12)");
      }
      function destroy() {
        disposed = true;
        timers.forEach(function(timer) {
          win.clearTimeout(timer);
        });
        timers.clear();
        anims.forEach(function(anim) {
          try {
            anim.cancel();
          } catch (error) {
          }
        });
        anims.clear();
        if (field.parentNode) field.parentNode.removeChild(field);
      }
      return {
        play: schedule,
        update,
        theme: applyTheme,
        pause: setPaused,
        destroy,
        get size() {
          return anims.size;
        }
      };
    }
    module2.exports = { createWebLayer };
  }
});

// packages/addons/lib/config-client.cjs
var require_config_client = __commonJS({
  "packages/addons/lib/config-client.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var BASE = "/workbench/api";
    var HOST_DOMAIN = "wb-shell";
    var DEFAULT_TTL = 3e4;
    var cache = /* @__PURE__ */ new Map();
    var inflight = /* @__PURE__ */ new Map();
    var listeners = /* @__PURE__ */ new Map();
    var events = null;
    var eventRefs = 0;
    function domainId(raw) {
      var id = String(raw == null ? "" : raw).trim();
      if (!id) return id;
      if (id.indexOf("wb-addon-") === 0 || id === "wb-shell" || id.indexOf("wb-shell") === 0) return id;
      return "wb-addon-" + id;
    }
    function mergeValues(fallback, values) {
      var out = {};
      var base = fallback && typeof fallback === "object" ? fallback : {};
      var key;
      for (key in base) {
        if (Object.prototype.hasOwnProperty.call(base, key)) out[key] = base[key];
      }
      if (values && typeof values === "object") {
        for (key in values) {
          if (Object.prototype.hasOwnProperty.call(values, key)) out[key] = values[key];
        }
      }
      return out;
    }
    function unwrap(reply) {
      if (reply && typeof reply === "object" && Object.prototype.hasOwnProperty.call(reply, "result")) return reply.result;
      return reply;
    }
    function fetchHost(action, args) {
      return fetch(BASE + "/domains/" + HOST_DOMAIN + "/actions/" + encodeURIComponent(action), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args || {})
      }).then(function(res) {
        return res.json().catch(function() {
          return { ok: false, error: "HTTP " + res.status };
        });
      });
    }
    function callHost(api, action, args) {
      if (api && typeof api.call === "function") {
        return Promise.resolve(api.call(action, args)).catch(function(error) {
          return { ok: false, error: String(error && error.message || error) };
        });
      }
      if (typeof fetch !== "function") return Promise.reject(new Error("\u5F53\u524D\u73AF\u5883\u6CA1\u6709 fetch\uFF0C\u8BFB\u4E0D\u5230\u5BBF\u4E3B\u914D\u7F6E\u4E2D\u5FC3"));
      return fetchHost(action, args);
    }
    function toSnapshot(body) {
      var reply = unwrap(body);
      if (!reply || typeof reply !== "object") throw new Error("\u5BBF\u4E3B\u914D\u7F6E\u4E2D\u5FC3\u6CA1\u6709\u8FD4\u56DE\u5FEB\u7167");
      if (reply.error) throw new Error(String(reply.error));
      var declared = reply.declared && typeof reply.declared === "object" ? reply.declared : {};
      return {
        values: reply.values && typeof reply.values === "object" ? reply.values : {},
        items: Array.isArray(declared.items) ? declared.items : [],
        groups: Array.isArray(declared.groups) ? declared.groups : [],
        overrides: reply.overrides && typeof reply.overrides === "object" ? reply.overrides : {},
        schemes: Array.isArray(reply.schemes) ? reply.schemes : [],
        activeSchemeId: reply.activeSchemeId || null
      };
    }
    function notify(domain, payload) {
      var set = listeners.get(domain);
      if (!set) return;
      set.forEach(function(fn) {
        try {
          fn(payload);
        } catch (error) {
        }
      });
    }
    function storeSnapshot(domain, snapshot) {
      cache.set(domain, { at: Date.now(), values: snapshot.values, snapshot });
    }
    function loadSnapshot(api, domain) {
      return callHost(api, "wb.configCenterGet", { domain }).then(toSnapshot);
    }
    function readConfig(api, domain, fallback, ttlMs) {
      domain = domainId(domain);
      var ttl = typeof ttlMs === "number" ? ttlMs : DEFAULT_TTL;
      var hit = cache.get(domain);
      if (hit && Date.now() - hit.at < ttl) return Promise.resolve(mergeValues(fallback, hit.values));
      if (inflight.has(domain)) {
        return inflight.get(domain).then(
          function(values) {
            return mergeValues(fallback, values);
          },
          function() {
            return mergeValues(fallback, hit ? hit.values : null);
          }
        );
      }
      var pending = loadSnapshot(api, domain).then(function(snapshot) {
        storeSnapshot(domain, snapshot);
        notify(domain, { reason: "read", values: snapshot.values });
        return snapshot.values;
      });
      inflight.set(domain, pending);
      var clear = function() {
        inflight.delete(domain);
      };
      pending.then(clear, clear);
      return pending.then(
        function(values) {
          return mergeValues(fallback, values);
        },
        function() {
          return mergeValues(fallback, hit ? hit.values : null);
        }
      );
    }
    function writeConfig(api, domain, values) {
      domain = domainId(domain);
      return callHost(api, "wb.configCenterSet", { domain, values: values || {} }).then(function(body) {
        var snapshot = toSnapshot(body);
        storeSnapshot(domain, snapshot);
        notify(domain, { reason: "set", values: snapshot.values });
        return snapshot.values;
      });
    }
    function invalidateConfig(domain) {
      domain = domainId(domain);
      cache.delete(domain);
    }
    function subscribeConfigChange(api, domain, cb) {
      domain = domainId(domain);
      if (typeof window === "undefined" || typeof window.EventSource !== "function") return function() {
      };
      var set = listeners.get(domain);
      if (!set) {
        set = /* @__PURE__ */ new Set();
        listeners.set(domain, set);
      }
      var handler = typeof cb === "function" ? cb : function() {
      };
      set.add(handler);
      if (!events) {
        events = new window.EventSource(BASE + "/events");
        events.addEventListener("domain-event", function(event) {
          var payload;
          try {
            payload = JSON.parse(event.data);
          } catch (error) {
            return;
          }
          if (!payload || payload.event !== "host.config-changed") return;
          var data = payload.data || {};
          var target = data.domain || payload.domainId;
          if (!target) return;
          invalidateConfig(target);
          notify(target, data);
        });
      }
      eventRefs += 1;
      var closed = false;
      return function() {
        if (closed) return;
        closed = true;
        set.delete(handler);
        if (!set.size) listeners.delete(domain);
        eventRefs -= 1;
        if (eventRefs <= 0 && events) {
          try {
            events.close();
          } catch (error) {
          }
          events = null;
          eventRefs = 0;
        }
      };
    }
    function useConfig(api, domain, fallback, ReactImpl) {
      var R = ReactImpl || React2;
      domain = domainId(domain);
      var initial = {
        ready: false,
        values: mergeValues(fallback, null),
        items: [],
        groups: [],
        overrides: {},
        schemes: [],
        activeSchemeId: null,
        error: ""
      };
      var state = R.useState(initial);
      var current = state[0];
      var set = state[1];
      R.useEffect(function() {
        var alive = true;
        loadSnapshot(api, domain).then(
          function(snapshot) {
            if (!alive) return;
            storeSnapshot(domain, snapshot);
            set({
              ready: true,
              values: mergeValues(fallback, snapshot.values),
              items: snapshot.items,
              groups: snapshot.groups,
              overrides: snapshot.overrides,
              schemes: snapshot.schemes,
              activeSchemeId: snapshot.activeSchemeId,
              error: ""
            });
          },
          function(error) {
            if (!alive) return;
            set(function(prev) {
              return {
                ready: true,
                values: prev.values,
                items: prev.items,
                groups: prev.groups,
                overrides: prev.overrides,
                schemes: prev.schemes,
                activeSchemeId: prev.activeSchemeId,
                error: String(error && error.message || error)
              };
            });
          }
        );
        return function() {
          alive = false;
        };
      }, [api, domain]);
      return current;
    }
    module2.exports = {
      domainId,
      useConfig,
      readConfig,
      writeConfig,
      invalidateConfig,
      subscribeConfigChange
    };
  }
});

// packages/addons/danmaku/client/overlay/mount.cjs
var require_mount = __commonJS({
  "packages/addons/danmaku/client/overlay/mount.cjs"(exports2, module2) {
    "use strict";
    var overlayStyle = require_style();
    var layerModule = require_layer();
    var configClient = require_config_client();
    var DOMAIN = "wb-addon-danmaku";
    var ACTION_PREFIX = "danmaku.";
    var STYLE_ID2 = "wbdm-dm-styles";
    var THEME_DEBOUNCE = 700;
    var DEFAULTS = {
      enabled: true,
      surface: "both",
      layer: "body",
      speed: 150,
      lanes: 7,
      band: "full",
      fontSize: 15,
      opacity: 0.92,
      motion: "auto",
      pauseOnInput: true
    };
    var THEME_VARS = {
      fg: ["--dsw-alias-label-primary"],
      bg: ["--dsw-alias-bg-layer-1", "--dsw-alias-bg-base", "--wb-card"],
      border: ["--dsw-alias-border-l2", "--dsw-alias-border-l3", "--wb-border"],
      accent: ["--dsw-alias-brand-primary", "--wb-accent"],
      ok: ["--dsw-alias-state-success-primary", "--wb-ok"],
      warn: ["--dsw-alias-state-warn-primary", "--wb-warn"],
      danger: ["--dsw-alias-state-error-primary", "--wb-danger"]
    };
    function injectStyles2() {
      if (document.getElementById(STYLE_ID2)) return;
      var style = document.createElement("style");
      style.id = STYLE_ID2;
      style.textContent = overlayStyle().join("");
      (document.head || document.documentElement).appendChild(style);
    }
    function call(action, args) {
      return fetch("/workbench/api/domains/" + DOMAIN + "/actions/" + encodeURIComponent(ACTION_PREFIX + action), {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(args || {})
      }).then(function(res) {
        return res.json().catch(function() {
          return { ok: false, error: "HTTP " + res.status };
        });
      });
    }
    function readTheme() {
      var probe = document.body || document.documentElement;
      var cs = window.getComputedStyle(probe);
      var out = {};
      Object.keys(THEME_VARS).forEach(function(key) {
        var names = THEME_VARS[key];
        for (var i = 0; i < names.length; i += 1) {
          var value = cs.getPropertyValue(names[i]).trim();
          if (value) {
            out[key] = value;
            return;
          }
        }
      });
      var bg = out.bg || "";
      var rgb = /rgba?\(([^)]+)\)/.exec(bg);
      if (rgb) {
        var parts = rgb[1].split(",").map(function(part) {
          return parseFloat(part);
        });
        if (parts.length >= 3) {
          var l = (0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2]) / 255;
          out.dark = l < 0.45;
        }
      }
      if (out.dark === void 0) {
        out.dark = document.documentElement.classList.contains("dark");
      }
      return out;
    }
    function mount() {
      if (window.__WB_DANMAKU_MOUNTED__) return window.__WB_DANMAKU_MOUNTED__;
      injectStyles2();
      var root = document.createElement("div");
      root.className = "wbdm-dm-root";
      root.setAttribute("data-danmaku-root", "1");
      root.setAttribute("aria-hidden", "true");
      document.body.appendChild(root);
      var layer = layerModule.createWebLayer({ root });
      var config = Object.assign({}, DEFAULTS);
      var surface = null;
      var sse = null;
      var retries = 0;
      var configLoaded = false;
      var themeTimer = null;
      var lastThemeKey = "";
      var typingTimer = null;
      var TYPING_IDLE_MS = 3e3;
      function place(nextLayer) {
        var target = document.body;
        var mode = "body";
        if (nextLayer === "overlay") {
          var host = document.querySelector("[data-shell-overlay]");
          if (host) {
            target = host;
            mode = "overlay";
          }
        }
        root.setAttribute("data-layer", mode);
        if (root.parentNode !== target) target.appendChild(root);
      }
      function apply(values) {
        if (!values) return;
        config = Object.assign(config, values);
        layer.update(config);
        surface = config.surface || "both";
        var visible = config.enabled !== false && surface !== "desktop" && surface !== "none";
        root.style.display = visible ? "" : "none";
        root.style.zIndex = config.layer === "overlay" ? "" : "780";
        if (visible) place(config.layer);
      }
      function refresh() {
        return configClient.readConfig(null, DOMAIN, DEFAULTS, 0).then(function(values) {
          if (values && typeof values === "object") {
            retries = 0;
            configLoaded = true;
            apply(values);
          }
        });
      }
      function syncTheme() {
        window.clearTimeout(themeTimer);
        themeTimer = window.setTimeout(function() {
          var theme = readTheme();
          var key = JSON.stringify(theme);
          if (key === lastThemeKey) return;
          lastThemeKey = key;
          layer.theme(theme);
          call("theme", { colors: theme }).catch(function() {
          });
        }, THEME_DEBOUNCE);
      }
      function editableFrom(target) {
        if (!target || !target.closest) return null;
        return target.closest('input, textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="plaintext-only"]');
      }
      function onTyping(event) {
        if (!configLoaded || !config.pauseOnInput) return;
        if (!editableFrom(event.target)) return;
        window.clearTimeout(typingTimer);
        layer.pause(true);
        typingTimer = window.setTimeout(function() {
          typingTimer = null;
          layer.pause(false);
        }, TYPING_IDLE_MS);
      }
      function onFocusOut(event) {
        if (!configLoaded || !config.pauseOnInput) return;
        if (!editableFrom(event.target)) return;
        window.clearTimeout(typingTimer);
        typingTimer = null;
        window.setTimeout(function() {
          layer.pause(false);
        }, 120);
      }
      function onVisible() {
        if (document.hidden) layer.pause(true);
        else {
          layer.pause(false);
          refresh();
        }
      }
      function connect() {
        if (sse) return;
        sse = new EventSource("/workbench/api/events");
        sse.addEventListener("domain-event", function(event) {
          var payload;
          try {
            payload = JSON.parse(event.data);
          } catch (error) {
            return;
          }
          if (!payload || payload.domainId !== DOMAIN) return;
          if (payload.event === "play") {
            layer.play(payload.data || {});
          } else if (payload.event === "changed") {
            refresh();
          }
        });
        sse.onopen = function() {
          if (!configLoaded) {
            retries = 0;
            refresh();
          }
        };
        sse.onerror = function() {
        };
      }
      document.addEventListener("input", onTyping, true);
      document.addEventListener("focusout", onFocusOut, true);
      document.addEventListener("visibilitychange", onVisible);
      try {
        var mq = window.matchMedia("(prefers-color-scheme: dark)");
        if (mq && mq.addEventListener) mq.addEventListener("change", syncTheme);
      } catch (error) {
      }
      var themeObserver = new MutationObserver(syncTheme);
      themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "style", "data-theme"] });
      function destroy() {
        if (sse) sse.close();
        themeObserver.disconnect();
        layer.destroy();
        if (root.parentNode) root.parentNode.removeChild(root);
        document.removeEventListener("input", onTyping, true);
        document.removeEventListener("focusout", onFocusOut, true);
        document.removeEventListener("visibilitychange", onVisible);
        window.__WB_DANMAKU_MOUNTED__ = null;
      }
      var api = { refresh, destroy, layer, root };
      window.__WB_DANMAKU_MOUNTED__ = api;
      syncTheme();
      refresh();
      connect();
      return api;
    }
    module2.exports = { mount, call, DOMAIN };
  }
});

// packages/addons/danmaku/client/copy.cjs
var require_copy = __commonJS({
  "packages/addons/danmaku/client/copy.cjs"(exports2, module2) {
    "use strict";
    var ZH = {
      title: "\u5F39\u5E55",
      hint: "\u6574\u4E2A DSH \u7A97\u53E3 \xB7 \u684C\u9762\u900F\u660E\u5C42 \xB7 \u81EA\u5DF1\u7EF4\u62A4\u5F39\u5E55\u5E93",
      tabs: { library: "\u5F39\u5E55\u5E93", config: "\u914D\u7F6E", data: "\u6570\u636E", actions: "Action" },
      loading: "\u6B63\u5728\u8BFB\u53D6\u5F39\u5E55\u2026",
      loadFail: "\u5F39\u5E55\u8BFB\u53D6\u5931\u8D25",
      retry: "\u91CD\u8BD5",
      addPlaceholder: "\u5199\u4E00\u6761\u4F1A\u53CD\u590D\u98D8\u8FC7\u7684\u5F39\u5E55\uFF0C\u6700\u591A 100 \u5B57",
      add: "\u6DFB\u52A0\u5F39\u5E55",
      adding: "\u6DFB\u52A0\u4E2D\u2026",
      added: "\u5DF2\u6DFB\u52A0",
      duplicate: "\u8FD9\u6761\u5F39\u5E55\u5DF2\u7ECF\u5728\u5E93\u91CC\u4E86",
      empty: "\u5F39\u5E55\u5E93\u8FD8\u662F\u7A7A\u7684\u3002\u5148\u52A0\u4E00\u6761\uFF0C\u5B83\u4F1A\u6309\u914D\u7F6E\u7684\u8282\u594F\u5728\u6574\u4E2A\u7A97\u53E3\u91CC\u5FAA\u73AF\u98D8\u8FC7\u3002",
      enabled: "\u542F\u7528\u4E2D",
      pausedTag: "\u5DF2\u505C\u7528",
      enable: "\u542F\u7528",
      disable: "\u505C\u7528",
      preview: "\u9884\u89C8",
      previewing: "\u5DF2\u53D1\u51FA",
      previewTooOften: "\u9884\u89C8\u592A\u9891\u7E41\uFF0C\u8BF7\u7A0D\u540E\u518D\u8BD5",
      edit: "\u7F16\u8F91",
      save: "\u4FDD\u5B58",
      cancel: "\u53D6\u6D88",
      remove: "\u5220\u9664",
      confirmRemove: "\u5220\u9664\u540E\u4E0D\u518D\u53C2\u4E0E\u8F6E\u64AD\uFF08\u53EF\u91CD\u65B0\u6DFB\u52A0\u76F8\u540C\u5185\u5BB9\uFF09\uFF0C\u786E\u5B9A\u5220\u9664\uFF1F",
      removed: "\u5DF2\u5220\u9664",
      moveUp: "\u4E0A\u79FB",
      moveDown: "\u4E0B\u79FB",
      tone: "\u989C\u8272",
      tones: { normal: "\u5E38\u89C4", accent: "\u4E3B\u9898\u8272", success: "\u6210\u529F", warn: "\u63D0\u9192", danger: "\u8B66\u793A" },
      card: "\u5361\u7247\u80CC\u666F",
      createTitle: "\u65B0\u5EFA\u5F39\u5E55",
      createHint: "\u65B0\u5EFA\u4E00\u6761\u5F39\u5E55\uFF0C\u53EF\u9009\u914D\u7F6E\u5916\u89C2\uFF1B\u4FDD\u5B58\u540E\u7ACB\u5373\u8FDB\u5165\u8F6E\u64AD\u3002",
      createSave: "\u6DFB\u52A0",
      detailTitle: "\u5F39\u5E55\u8BE6\u60C5",
      detailHint: "\u8FD9\u6761\u5F39\u5E55\u81EA\u5DF1\u7684\u5916\u89C2\uFF0C\u6539\u5B8C\u53EA\u5F71\u54CD\u5B83\u4E00\u6761\u3002",
      previewStage: "\u5B9E\u65F6\u9884\u89C8 \xB7 \u6539\u53C2\u6570\u7ACB\u5373\u751F\u6548\uFF0C\u4E0D\u5199\u5E93\u4E0D\u53D1\u5C4F",
      previewPlaceholder: "\u8F93\u5165\u5185\u5BB9\uFF0C\u8FD9\u91CC\u4F1A\u5B9E\u65F6\u9884\u89C8",
      sectionContent: "\u5185\u5BB9",
      sectionLook: "\u5916\u89C2",
      sectionMotion: "\u52A8\u6548",
      sectionRotate: "\u8F6E\u64AD",
      followGlobal: "\u8DDF\u968F\u5168\u5C40",
      fontSize: "\u5B57\u53F7",
      speed: "\u901F\u5EA6",
      opacity: "\u4E0D\u900F\u660E\u5EA6",
      weight: "\u5B57\u91CD",
      family: "\u5B57\u4F53",
      band: "\u6CF3\u9053\u533A\u57DF",
      prefix: "\u524D\u7F00",
      chance: "\u51FA\u73B0\u6743\u91CD",
      chanceHint: "\u8D8A\u5927\u8D8A\u5E38\u51FA\u73B0",
      weights: { 400: "\u5E38\u89C4", 500: "\u4E2D\u7B49", 600: "\u534A\u7C97", 700: "\u7C97" },
      families: { "": "\u7CFB\u7EDF\u9ED8\u8BA4", rounded: "\u5706\u6DA6", serif: "\u886C\u7EBF", mono: "\u7B49\u5BBD" },
      bands: { "": "\u8DDF\u968F\u5168\u5C40", full: "\u6574\u5C4F", upper: "\u4E0A\u534A\u5C4F", lower: "\u4E0B\u534A\u5C4F" },
      saveDetail: "\u4FDD\u5B58",
      saving: "\u4FDD\u5B58\u4E2D\u2026",
      prefixHint: "\u53EF\u9009\uFF0C\u6BD4\u5982 emoji \u524D\u7F00",
      bandHint: "\u8FD9\u6761\u5F39\u5E55\u8D70\u6574\u5C4F\u8FD8\u662F\u534A\u5C4F",
      saveAndPreview: "\u4FDD\u5B58\u5E76\u9884\u89C8",
      unitPx: "px",
      unitSpeed: "px/s",
      deleteLine: "\u5220\u9664\u8FD9\u6761",
      cardOn: "\u5361\u7247",
      cardOff: "\u7EAF\u6587\u5B57",
      cardHint: "\u5E26\u80CC\u666F\u5361\u7247\uFF0C\u6216\u53EA\u4FDD\u7559\u6587\u5B57\uFF08\u9002\u5408\u538B\u5728\u56FE\u4E0A\u770B\uFF09",
      stats: "\u5171 {total} \u6761 \xB7 \u542F\u7528 {enabled} \u6761 \xB7 \u505C\u7528 {paused} \u6761",
      kpiTotal: "\u5168\u90E8",
      kpiEnabled: "\u542F\u7528",
      kpiPaused: "\u505C\u7528",
      charCount: "{n}/100",
      configTitle: "\u5F39\u5E55\u914D\u7F6E",
      configHint: "\u914D\u7F6E\u5B58\u5BBF\u4E3B meta \u8868\uFF0C\u968F\u5DE5\u4F5C\u53F0\u4E00\u8D77\u8D70\uFF1B\u4FEE\u6539\u5373\u751F\u6548\u3002",
      resetAll: "\u5168\u90E8\u6062\u590D\u9ED8\u8BA4",
      resetDone: "\u5DF2\u6062\u590D\u9ED8\u8BA4\u914D\u7F6E",
      saved: "\u5DF2\u4FDD\u5B58",
      saveFail: "\u4FDD\u5B58\u5931\u8D25",
      desktopTitle: "\u684C\u9762\u5F39\u5E55",
      desktopHint: "\u684C\u9762\u5C42\u662F\u4E00\u4E2A\u900F\u660E\u3001\u7F6E\u9876\u3001\u9F20\u6807\u7A7F\u900F\u7684\u72EC\u7ACB\u7A97\u53E3\uFF1B\u9996\u6B21\u4F7F\u7528\u4F1A\u590D\u7528 ~/.dsh/electron\uFF0C\u627E\u4E0D\u5230\u624D\u4E0B\u8F7D\u4E00\u6B21\u3002",
      desktopPhase: {
        stopped: "\u672A\u8FD0\u884C",
        resolving: "\u51C6\u5907\u8FD0\u884C\u65F6",
        installing: "\u4E0B\u8F7D\u8FD0\u884C\u65F6",
        starting: "\u542F\u52A8\u4E2D",
        running: "\u8FD0\u884C\u4E2D",
        retrying: "\u7B49\u5F85\u91CD\u8BD5",
        error: "\u51FA\u9519"
      },
      desktopDisplays: "\u8986\u76D6 {n} \u5757\u5C4F\u5E55",
      desktopRestart: "\u91CD\u542F\u684C\u9762\u5F39\u5E55",
      desktopStop: "\u672C\u6B21\u505C\u6B62",
      desktopResume: "\u6062\u590D\u684C\u9762\u5F39\u5E55",
      desktopSuppressed: "\u5DF2\u901A\u8FC7\u6258\u76D8\u505C\u6B62\uFF08\u70B9\u300C\u6062\u590D\u300D\u91CD\u65B0\u62C9\u8D77\uFF09",
      desktopProtocol: "\u534F\u8BAE v{n}",
      desktopTheme: "\u4E3B\u9898\u5DF2\u540C\u6B65",
      desktopThemeMissing: "\u4E3B\u9898\u5C1A\u672A\u540C\u6B65\uFF08\u6253\u5F00\u4E00\u6B21\u8BBE\u7F6E\u9875\u5373\u53EF\uFF09",
      dataTitle: "\u6570\u636E",
      actionsTitle: "Action",
      charLimit: "\u6700\u591A 100 \u5B57\uFF0C\u7A7A\u767D\u4F1A\u5408\u5E76",
      loadAgain: "\u5237\u65B0"
    };
    var EN = {
      title: "Danmaku",
      hint: "Whole DSH window \xB7 desktop overlay \xB7 your own library",
      tabs: { library: "Library", config: "Config", data: "Data", actions: "Actions" },
      loading: "Loading danmaku\u2026",
      loadFail: "Failed to load danmaku",
      retry: "Retry",
      addPlaceholder: "Write a line that keeps flying by (max 100 chars)",
      add: "Add",
      adding: "Adding\u2026",
      added: "Added",
      duplicate: "That line is already in the library",
      empty: "The library is empty. Add one line and it will loop across the whole window.",
      enabled: "On",
      pausedTag: "Paused",
      enable: "Enable",
      disable: "Disable",
      preview: "Preview",
      previewing: "Sent",
      previewTooOften: "Too many previews, try again shortly",
      edit: "Edit",
      save: "Save",
      cancel: "Cancel",
      remove: "Delete",
      confirmRemove: "Delete this line from rotation? You can add the same text again later.",
      removed: "Deleted",
      moveUp: "Up",
      moveDown: "Down",
      tone: "Tone",
      tones: { normal: "Normal", accent: "Accent", success: "Success", warn: "Warn", danger: "Danger" },
      card: "Card background",
      createTitle: "New danmaku",
      createHint: "Create a danmaku with its own look; it joins the rotation right away.",
      createSave: "Add",
      detailTitle: "Danmaku details",
      detailHint: "Per-line look and motion; only this line changes.",
      previewStage: "Live preview \xB7 updates as you tweak, nothing is saved or sent",
      previewPlaceholder: "Type something to preview it here",
      sectionContent: "Content",
      sectionLook: "Look",
      sectionMotion: "Motion",
      sectionRotate: "Rotation",
      followGlobal: "Follow global",
      fontSize: "Font size",
      speed: "Speed",
      opacity: "Opacity",
      weight: "Weight",
      family: "Typeface",
      band: "Lane area",
      prefix: "Prefix",
      chance: "Weight",
      chanceHint: "Higher shows more often",
      weights: { 400: "Regular", 500: "Medium", 600: "Semibold", 700: "Bold" },
      families: { "": "System", rounded: "Rounded", serif: "Serif", mono: "Mono" },
      bands: { "": "Follow global", full: "Full", upper: "Upper half", lower: "Lower half" },
      saveDetail: "Save",
      saving: "Saving\u2026",
      prefixHint: "Optional emoji or tag prefix",
      bandHint: "Lanes this line may use",
      saveAndPreview: "Save & preview",
      unitPx: "px",
      unitSpeed: "px/s",
      deleteLine: "Delete this line",
      cardOn: "Card",
      cardOff: "Text only",
      cardHint: "Show a background card, or keep the text only",
      stats: "{total} total \xB7 {enabled} on \xB7 {paused} off",
      kpiTotal: "Total",
      kpiEnabled: "Live",
      kpiPaused: "Paused",
      charCount: "{n}/100",
      configTitle: "Danmaku settings",
      configHint: "Stored in the host meta table; changes apply immediately.",
      resetAll: "Reset to defaults",
      resetDone: "Settings reset",
      saved: "Saved",
      saveFail: "Save failed",
      desktopTitle: "Desktop danmaku",
      desktopHint: "A transparent, always-on-top, click-through window. Reuses ~/.dsh/electron; downloads only when missing.",
      desktopPhase: {
        stopped: "Stopped",
        resolving: "Resolving runtime",
        installing: "Downloading runtime",
        starting: "Starting",
        running: "Running",
        retrying: "Retrying soon",
        error: "Error"
      },
      desktopDisplays: "Across {n} display(s)",
      desktopRestart: "Restart desktop layer",
      desktopStop: "Stop for this run",
      desktopResume: "Resume desktop layer",
      desktopSuppressed: "Stopped from the tray menu (click Resume to restart)",
      desktopProtocol: "protocol v{n}",
      desktopTheme: "Theme synced",
      desktopThemeMissing: "Theme not synced yet (open the config tab once)",
      dataTitle: "Data",
      actionsTitle: "Actions",
      charLimit: "Max 100 chars; whitespace is collapsed",
      loadAgain: "Refresh"
    };
    function fmt(text, vars) {
      return String(text).replace(/\{(\w+)\}/g, function(all, key) {
        return vars && vars[key] !== void 0 ? String(vars[key]) : all;
      });
    }
    function pick(lang) {
      return lang === "en" ? EN : ZH;
    }
    module2.exports = { zh: ZH, en: EN, pick, fmt };
  }
});

// packages/addons/lib/dropdown-select.cjs
var require_dropdown_select = __commonJS({
  "packages/addons/lib/dropdown-select.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var h = React2.createElement;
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
    var STYLE_ID2 = "wb-dropdown-select-css";
    function ensureStyles() {
      if (typeof document === "undefined" || !document.head) return;
      var css = STYLES.join("\n");
      var el = document.getElementById(STYLE_ID2);
      if (el) {
        if (el.textContent !== css) el.textContent = css;
        return;
      }
      el = document.createElement("style");
      el.id = STYLE_ID2;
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
      var idRef = React2.useRef(null);
      if (!idRef.current) idRef.current = "wbdd-" + ++UID;
      var openState = React2.useState(false);
      var open = openState[0];
      var setOpen = openState[1];
      var activeState = React2.useState(-1);
      var active = activeState[0];
      var setActive = activeState[1];
      var rectState = React2.useState(null);
      var rect = rectState[0];
      var setRect = rectState[1];
      var triggerRef = React2.useRef(null);
      var menuRef = React2.useRef(null);
      var typeaheadRef = React2.useRef({ text: "", at: 0 });
      function firstEnabled(from, step) {
        for (var n = 0; n < options.length; n++) {
          var probe = from + step * n;
          if (probe < 0 || probe >= options.length) break;
          if (!options[probe].disabled) return probe;
        }
        for (var m = 0; m < options.length; m++) if (!options[m].disabled) return m;
        return -1;
      }
      var place = React2.useCallback(function() {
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
      React2.useEffect(function() {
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

// packages/addons/lib/overlay.cjs
var require_overlay = __commonJS({
  "packages/addons/lib/overlay.cjs"(exports2, module2) {
    "use strict";
    var defaultReact = require("react");
    var FOCUSABLE = "button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled),a[href]";
    var SHEET_STYLES = [
      ".wbov-mask.is-sheet.is-sheet{display:block;padding:0;background:var(--wb-card,#141414)}",
      ".wbov-sheet.wbov-sheet{position:static;inset:auto;width:auto;max-width:none;height:100%;max-height:none;border-radius:0;box-shadow:none;display:flex;flex-direction:column;overflow:hidden;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}",
      ".wbov-sheet.wbov-sheet>*{max-width:100%}"
    ].join("\n");
    module2.exports = function createOverlay(options) {
      var opts = options || {};
      var React2 = opts.React || defaultReact;
      var h = React2.createElement;
      var tag = opts.tag || "section";
      var maskClass = opts.maskClass;
      var dialogClass = opts.dialogClass;
      var dialogClassOf = opts.dialogClassOf || function() {
        return "";
      };
      var ariaLabelOf = opts.ariaLabelOf || function(props) {
        return props["aria-label"] || props.title;
      };
      var ariaLabelledByOf = opts.ariaLabelledByOf || function() {
        return null;
      };
      var header = opts.header || null;
      var closeOnEscape = opts.closeOnEscape || function() {
        return true;
      };
      var closeOnMask = opts.closeOnMask || function() {
        return true;
      };
      var extraKeyDown = opts.onKeyDown || null;
      var autoFocusDialog = opts.autoFocusDialog !== false;
      var focusableSelector = opts.focusableSelector || FOCUSABLE;
      function Modal(props) {
        var R = props.React || React2;
        var ref = R.useRef(null);
        R.useEffect(function() {
          var previous = typeof document !== "undefined" ? document.activeElement : null;
          var focusIt = props.autoFocus !== void 0 ? props.autoFocus : autoFocusDialog;
          if (focusIt && ref.current) ref.current.focus();
          return function() {
            if (previous && previous.isConnected) previous.focus();
          };
        }, []);
        function onKeyDown(e) {
          if (extraKeyDown && extraKeyDown(e, props, ref)) return;
          if (e.key === "Escape") {
            if (!(props.closeOnEscape !== void 0 ? props.closeOnEscape : closeOnEscape(props))) return;
            e.preventDefault();
            e.stopPropagation();
            if (props.onClose) props.onClose();
            return;
          }
          if (e.key !== "Tab" || !ref.current) return;
          var els = ref.current.querySelectorAll(focusableSelector);
          if (!els.length) {
            e.preventDefault();
            return;
          }
          var first = els[0];
          var last = els[els.length - 1];
          if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current)) {
            e.preventDefault();
            last.focus();
          }
          if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
        var labelledBy = ariaLabelledByOf(props);
        var sheet = props.sheet === true;
        return h(
          "div",
          {
            className: maskClass + (sheet ? " is-sheet" : ""),
            onMouseDown: function(e) {
              var allowed = props.closeOnMask !== void 0 ? props.closeOnMask : closeOnMask(props);
              if (e.target === e.currentTarget && props.onClose && allowed) props.onClose();
            }
          },
          h(
            tag,
            {
              className: dialogClass + dialogClassOf(props) + (sheet ? " wbov-sheet" : ""),
              role: "dialog",
              "aria-modal": true,
              "aria-label": labelledBy ? null : ariaLabelOf(props),
              "aria-labelledby": labelledBy || null,
              ref,
              tabIndex: -1,
              onKeyDown
            },
            header ? header(props) : null,
            props.children
          )
        );
      }
      return Modal;
    };
    module2.exports.sheetStyles = SHEET_STYLES;
  }
});

// packages/addons/danmaku/client/views/detail.cjs
var require_detail = __commonJS({
  "packages/addons/danmaku/client/views/detail.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var GLYPHS2 = require_icons2().ICONS;
    var React2 = require("react");
    var h = React2.createElement;
    var chipStyle = require_chip_style();
    var createOverlay = require_overlay();
    var SW = require_switch();
    var NF = require_number_field();
    var REDUCED = false;
    try {
      REDUCED = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (error) {
      REDUCED = false;
    }
    var TONES = ["normal", "accent", "success", "warn", "danger"];
    var ICONS = {
      x: GLYPHS2["x"],
      eye: GLYPHS2["eye"]
    };
    function glyph(Icon2, size) {
      return h(Icon2, { size: size || 14, strokeWidth: 1.8, "aria-hidden": "true" });
    }
    function numberOrText(value) {
      return value === null || value === void 0 ? "" : String(value);
    }
    function PreviewStage(props) {
      var stageRef = React2.useRef(null);
      var detail = props.detail;
      var hint = props.hint;
      var placeholder = props.placeholder || "";
      React2.useEffect(
        function() {
          var stage = stageRef.current;
          if (!stage) return void 0;
          stage.innerHTML = "";
          var made = chipStyle.buildChip(
            stage.ownerDocument,
            {
              body: detail.body || placeholder,
              tone: detail.tone,
              card: detail.card,
              prefix: detail.prefix,
              fontSize: detail.fontSize,
              speed: detail.speed,
              opacity: detail.opacity,
              weight: detail.fontWeight,
              family: detail.fontFamily
            },
            { fontSize: 15, opacity: 0.92, speed: 150 }
          );
          var chip = made.el;
          chip.style.position = "absolute";
          chip.style.left = "0";
          chip.style.top = "50%";
          chip.style.willChange = "transform";
          stage.appendChild(chip);
          var stageW = stage.clientWidth || 520;
          var chipW = chip.offsetWidth || 120;
          if (REDUCED) {
            chip.style.transform = "translate3d(" + Math.round((stageW - chipW) / 2) + "px,-50%,0)";
            return void 0;
          }
          var speed = made.style.speed;
          var anim = chip.animate(
            [
              { transform: "translate3d(" + stageW + "px,-50%,0)" },
              { transform: "translate3d(" + -(chipW + 10) + "px,-50%,0)" }
            ],
            { duration: Math.max(1400, (stageW + chipW) / speed * 1e3), easing: "linear", iterations: Infinity }
          );
          return function() {
            anim.cancel();
          };
        },
        [
          placeholder,
          detail.body,
          detail.tone,
          detail.card,
          detail.prefix,
          detail.fontSize,
          detail.speed,
          detail.opacity,
          detail.fontWeight,
          detail.fontFamily
        ]
      );
      return h(
        "div",
        { className: "wbdm-preview" },
        h("div", { className: "wbdm-preview-stage", ref: stageRef }),
        h("div", { className: "wbdm-preview-hint" }, hint)
      );
    }
    var DetailOverlay = createOverlay({
      maskClass: "wbdm-modal",
      dialogClass: "wbdm-modal-card",
      ariaLabelOf: function(props) {
        return props["aria-label"];
      }
    });
    module2.exports = function renderDetail(props) {
      var C = props.C;
      var detail = props.detail;
      var patch = props.patch;
      var busy = props.busy;
      var mode = props.mode === "create" ? "create" : "edit";
      var title = mode === "create" ? C.createTitle : C.detailTitle;
      var subtitle = mode === "create" ? C.createHint : C.detailHint;
      var saveLabel = mode === "create" ? C.createSave : C.saveDetail;
      function set(key, value) {
        var next = {};
        next[key] = value;
        patch(next);
      }
      function toneChip(name) {
        return h(
          "button",
          {
            key: name,
            type: "button",
            className: "wbdm-tone-chip" + (detail.tone === name ? " on" : ""),
            onClick: function() {
              set("tone", name);
            }
          },
          h("span", { className: "wbdm-dot " + name }),
          C.tones[name]
        );
      }
      function numField(key, label, hint, step, min, max) {
        var showHint = min + "\u2013" + max + (step === 1 ? "\uFF0C\u6574\u6570" : "\uFF0C\u6B65\u957F " + step);
        return h(
          "label",
          { className: "wbdm-crow" },
          h(
            "span",
            { className: "wbdm-crow-label" },
            h("span", { className: "wbdm-crow-t" }, label),
            h("span", { className: "wbdm-crow-h" }, hint)
          ),
          h(NF.NumberField, {
            h,
            value: numberOrText(detail[key]),
            min,
            max,
            integer: Math.round(step) === step,
            allowEmpty: true,
            ariaLabel: label,
            placeholder: C.followGlobal,
            hint: showHint,
            onCommit: function(next) {
              set(key, next === null ? "" : String(next));
            }
          })
        );
      }
      function selectField(key, label, options, hint) {
        return h(
          "label",
          { className: "wbdm-crow" },
          h(
            "span",
            { className: "wbdm-crow-label" },
            h("span", { className: "wbdm-crow-t" }, label),
            hint ? h("span", { className: "wbdm-crow-h" }, hint) : null
          ),
          h(
            DS.Select,
            {
              className: "wbdm-select",
              value: detail[key],
              onChange: function(e) {
                set(key, e.target.value);
              }
            },
            options.map(function(option) {
              return h("option", { key: option.value, value: option.value }, option.label);
            })
          )
        );
      }
      function switchField(key, label) {
        return h(
          "div",
          { className: "wbdm-crow" },
          h("span", { className: "wbdm-crow-label" }, h("span", { className: "wbdm-crow-t" }, label)),
          // 共享开关自带 role="switch"/aria-checked；左侧已有文案，这里不再重复显示状态。
          h(SW.Switch, {
            h,
            checked: Boolean(detail[key]),
            ariaLabel: label,
            onChange: function(next) {
              set(key, next);
            }
          })
        );
      }
      var weights = [{ value: "", label: C.followGlobal }];
      [400, 500, 600, 700].forEach(function(value) {
        weights.push({ value: String(value), label: C.weights[value] });
      });
      var families = Object.keys(C.families).map(function(value) {
        return { value, label: C.families[value] };
      });
      var bands = ["", "full", "upper", "lower"].map(function(value) {
        return { value, label: C.bands[value] };
      });
      var chances = [1, 2, 3, 4, 5].map(function(n) {
        return { value: String(n), label: "\xD7" + n };
      });
      return h(
        DetailOverlay,
        { "aria-label": title, onClose: props.cancel },
        h(
          "div",
          { className: "wbdm-modal-h" },
          h(
            "div",
            null,
            h("div", { className: "wbdm-modal-t" }, title),
            h("div", { className: "wbdm-modal-s" }, subtitle)
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-icon-btn",
              title: C.cancel,
              "aria-label": C.cancel,
              onClick: props.cancel
            },
            glyph(ICONS.x, 15)
          )
        ),
        h(PreviewStage, { detail, hint: C.previewStage, placeholder: C.previewPlaceholder }),
        h(
          "div",
          { className: "wbdm-modal-body" },
          h(
            "section",
            { className: "wbdm-section" },
            h("div", { className: "wbdm-section-t" }, C.sectionContent),
            h("textarea", {
              className: "wbdm-textarea",
              value: detail.body,
              maxLength: 100,
              rows: 2,
              onChange: function(e) {
                set("body", e.target.value);
              }
            }),
            h("div", { className: "wbdm-counter" }, String(detail.body.length) + "/100")
          ),
          h(
            "section",
            { className: "wbdm-section" },
            h("div", { className: "wbdm-section-t" }, C.sectionLook),
            h(
              "div",
              { className: "wbdm-crow" },
              h("span", { className: "wbdm-crow-label" }, h("span", { className: "wbdm-crow-t" }, C.tone)),
              h("div", { className: "wbdm-tones" }, TONES.map(toneChip))
            ),
            h(
              "div",
              { className: "wbdm-crow" },
              h(
                "span",
                { className: "wbdm-crow-label" },
                h("span", { className: "wbdm-crow-t" }, C.card),
                h("span", { className: "wbdm-crow-h" }, C.cardHint)
              ),
              h(SW.Switch, {
                h,
                checked: Boolean(detail.card),
                ariaLabel: C.card,
                onChange: function(next) {
                  set("card", next);
                }
              })
            ),
            numField("fontSize", C.fontSize, C.unitPx + " \xB7 " + C.followGlobal, 1, 10, 48),
            selectField("fontWeight", C.weight, weights),
            selectField("fontFamily", C.family, families),
            numField("opacity", C.opacity, C.followGlobal, 0.02, 0.15, 1)
          ),
          h(
            "section",
            { className: "wbdm-section" },
            h("div", { className: "wbdm-section-t" }, C.sectionMotion),
            numField("speed", C.speed, C.unitSpeed + " \xB7 " + C.followGlobal, 10, 30, 800),
            selectField("band", C.band, bands, C.bandHint)
          ),
          h(
            "section",
            { className: "wbdm-section" },
            h("div", { className: "wbdm-section-t" }, C.sectionRotate),
            h(
              "label",
              { className: "wbdm-crow" },
              h(
                "span",
                { className: "wbdm-crow-label" },
                h("span", { className: "wbdm-crow-t" }, C.prefix),
                h("span", { className: "wbdm-crow-h" }, C.prefixHint)
              ),
              h("input", {
                className: "wbdm-input",
                type: "text",
                value: detail.prefix,
                maxLength: 8,
                placeholder: "\u2728",
                onChange: function(e) {
                  set("prefix", e.target.value);
                }
              })
            ),
            selectField("chance", C.chance, chances, C.chanceHint),
            switchField("enabled", C.enable)
          )
        ),
        h(
          "div",
          { className: "wbdm-modal-foot" },
          h(
            "button",
            {
              type: "button",
              className: "wbdm-btn ghost",
              onClick: props.cancel
            },
            C.cancel
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-btn",
              disabled: Boolean(busy),
              onClick: function() {
                props.save(true);
              }
            },
            glyph(ICONS.eye),
            C.saveAndPreview
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-btn primary",
              disabled: Boolean(busy) || !detail.body.trim(),
              onClick: function() {
                props.save(false);
              }
            },
            busy ? C.saving : saveLabel
          )
        )
      );
    };
  }
});

// packages/addons/danmaku/client/views/library.cjs
var require_library = __commonJS({
  "packages/addons/danmaku/client/views/library.cjs"(exports2, module2) {
    "use strict";
    var GLYPHS2 = require_icons2().ICONS;
    var React2 = require("react");
    var h = React2.createElement;
    var copy = require_copy();
    var SW = require_switch();
    var ICONS = {
      up: GLYPHS2["arrow-up"],
      down: GLYPHS2["arrow-down"],
      eye: GLYPHS2["eye"],
      trash: GLYPHS2["trash-2"],
      check: GLYPHS2["check"],
      x: GLYPHS2["x"],
      plus: GLYPHS2["plus"],
      pencil: GLYPHS2["pencil"],
      megaphone: GLYPHS2["megaphone"]
    };
    function glyph(Icon2, size) {
      return h(Icon2, { size: size || 14, strokeWidth: 1.8, "aria-hidden": "true" });
    }
    function unwrap(r) {
      return r && r.result !== void 0 ? r.result : r;
    }
    function errText(e, fallback) {
      return String(e && e.message || e || fallback);
    }
    function payloadOf(r) {
      if (!r) throw new Error("empty response");
      if (r.ok === false) throw new Error(r.error || "request failed");
      return unwrap(r);
    }
    function numberOrNull(raw) {
      if (raw === "" || raw === null || raw === void 0) return null;
      var n = Number(raw);
      return isFinite(n) ? n : null;
    }
    function detailOf(item) {
      return {
        id: item.id,
        body: item.body,
        tone: item.tone || "normal",
        card: item.card !== false,
        enabled: item.enabled !== false,
        fontSize: item.fontSize === null || item.fontSize === void 0 ? "" : String(item.fontSize),
        speed: item.speed === null || item.speed === void 0 ? "" : String(item.speed),
        opacity: item.opacity === null || item.opacity === void 0 ? "" : String(item.opacity),
        fontWeight: item.fontWeight === null || item.fontWeight === void 0 ? "" : String(item.fontWeight),
        fontFamily: item.fontFamily || "",
        band: item.band || "",
        prefix: item.prefix || "",
        chance: String(item.chance || 1)
      };
    }
    function LibraryView(props) {
      var api = props.api;
      var lang = props.lang;
      var C = copy.pick(lang);
      var listS = React2.useState({ loading: true, error: "", items: [], total: 0, paused: 0 });
      var list = listS[0];
      var setList = listS[1];
      var createS = React2.useState(null);
      var creating = createS[0];
      var setCreating = createS[1];
      var busyS = React2.useState("");
      var busy = busyS[0];
      var setBusy = busyS[1];
      var detailS = React2.useState(null);
      var detail = detailS[0];
      var setDetail = detailS[1];
      var sayS = React2.useState("");
      var say = sayS[0];
      var setSay = sayS[1];
      var aliveRef = React2.useRef(true);
      function notify(text) {
        setSay(text);
        window.setTimeout(function() {
          if (aliveRef.current) setSay("");
        }, 2400);
      }
      var refresh = React2.useCallback(function() {
        return api.call("danmaku.list", {}).then(payloadOf).then(function(body) {
          if (!aliveRef.current) return;
          setList({
            loading: false,
            error: "",
            items: body && body.items || [],
            total: body && body.total || 0,
            paused: body && body.paused || 0
          });
        }).catch(function(e) {
          if (!aliveRef.current) return;
          setList(function(prev) {
            return Object.assign({}, prev, { loading: false, error: errText(e, C.loadFail) });
          });
        });
      }, [api]);
      React2.useEffect(function() {
        aliveRef.current = true;
        refresh();
        var off = null;
        if (api && typeof api.subscribe === "function") {
          off = api.subscribe(function(message) {
            if (message && message.domainId === "wb-addon-danmaku") refresh();
          });
        }
        return function() {
          aliveRef.current = false;
          if (typeof off === "function") off();
        };
      }, [refresh]);
      function act(name, args, after) {
        setBusy(name);
        return api.call("danmaku." + name, args || {}).then(payloadOf).then(function(body) {
          if (typeof after === "function") after(body);
          return refresh();
        }).catch(function(e) {
          notify(errText(e, C.loadFail));
        }).then(function() {
          if (aliveRef.current) setBusy("");
        });
      }
      function toggle(item) {
        act("update", { id: item.id, enabled: !item.enabled });
      }
      function toggleCard(item) {
        act("update", { id: item.id, card: !item.card });
      }
      function preview(item) {
        act("preview", { id: item.id });
      }
      function remove(item) {
        if (!window.confirm(C.confirmRemove)) return;
        act("remove", { id: item.id }, function() {
          notify(C.removed);
        });
      }
      function move(index, delta) {
        var items = list.items.slice();
        var target = index + delta;
        if (target < 0 || target >= items.length) return;
        var moved = items.splice(index, 1)[0];
        items.splice(target, 0, moved);
        setList(Object.assign({}, list, { items }));
        act("reorder", {
          ids: items.map(function(item) {
            return item.id;
          })
        });
      }
      function defaultDraft() {
        return {
          id: "",
          body: "",
          tone: "normal",
          card: false,
          enabled: true,
          fontSize: "",
          speed: "",
          opacity: "",
          fontWeight: "",
          fontFamily: "",
          band: "",
          prefix: "",
          chance: "1"
        };
      }
      function openCreate() {
        setCreating(defaultDraft());
      }
      function patchCreating(patch) {
        setCreating(function(prev) {
          return Object.assign({}, prev, patch);
        });
      }
      function createArgs() {
        var d = creating;
        return {
          body: d.body.trim(),
          tone: d.tone,
          card: Boolean(d.card),
          enabled: Boolean(d.enabled),
          fontSize: numberOrNull(d.fontSize),
          speed: numberOrNull(d.speed),
          opacity: numberOrNull(d.opacity),
          fontWeight: numberOrNull(d.fontWeight),
          fontFamily: d.fontFamily,
          band: d.band,
          prefix: d.prefix,
          chance: numberOrNull(d.chance) || 1
        };
      }
      function submitCreate(thenPreview) {
        if (!creating || !creating.body.trim()) return;
        act("create", createArgs(), function(result) {
          setCreating(null);
          notify(C.added);
          if (thenPreview && result && result.item && result.item.id) {
            act("preview", { id: result.item.id });
          }
        });
      }
      function openDetail(item) {
        setDetail(detailOf(item));
      }
      function patchDetail(patch) {
        setDetail(function(prev) {
          return Object.assign({}, prev, patch);
        });
      }
      function detailArgs() {
        return {
          id: detail.id,
          body: detail.body.trim(),
          tone: detail.tone,
          card: Boolean(detail.card),
          enabled: Boolean(detail.enabled),
          fontSize: numberOrNull(detail.fontSize),
          speed: numberOrNull(detail.speed),
          opacity: numberOrNull(detail.opacity),
          fontWeight: numberOrNull(detail.fontWeight),
          fontFamily: detail.fontFamily,
          band: detail.band,
          prefix: detail.prefix,
          chance: numberOrNull(detail.chance) || 1
        };
      }
      function saveDetail(thenPreview) {
        if (!detail || !detail.body.trim()) return;
        act("update", detailArgs(), function() {
          var id = detail.id;
          setDetail(null);
          notify(C.saved);
          if (thenPreview) act("preview", { id });
        });
      }
      var empty = h(
        "div",
        { className: "wbdm-empty-card" },
        h("span", { className: "wbdm-empty-icon" }, glyph(ICONS.megaphone, 17)),
        h("div", null, C.empty),
        h("div", null, C.addPlaceholder)
      );
      var rows = list.items.map(function(item, index) {
        var ops = [
          h(
            "button",
            {
              key: "up",
              type: "button",
              className: "wbdm-icon-btn",
              title: C.moveUp,
              "aria-label": C.moveUp,
              disabled: index === 0,
              onClick: function() {
                move(index, -1);
              }
            },
            glyph(ICONS.up)
          ),
          h(
            "button",
            {
              key: "down",
              type: "button",
              className: "wbdm-icon-btn",
              title: C.moveDown,
              "aria-label": C.moveDown,
              disabled: index === list.items.length - 1,
              onClick: function() {
                move(index, 1);
              }
            },
            glyph(ICONS.down)
          ),
          h(
            "button",
            {
              key: "eye",
              type: "button",
              className: "wbdm-icon-btn",
              title: C.preview,
              "aria-label": C.preview,
              onClick: function() {
                preview(item);
              }
            },
            glyph(ICONS.eye)
          ),
          h(
            "button",
            {
              key: "edit",
              type: "button",
              className: "wbdm-icon-btn",
              title: C.detailTitle,
              "aria-label": C.detailTitle,
              onClick: function() {
                openDetail(item);
              }
            },
            glyph(ICONS.pencil)
          ),
          h(
            "button",
            {
              key: "del",
              type: "button",
              className: "wbdm-icon-btn danger",
              title: C.remove,
              "aria-label": C.remove,
              onClick: function() {
                remove(item);
              }
            },
            glyph(ICONS.trash)
          )
        ];
        var meta = [];
        if (item.fontSize) meta.push(item.fontSize + C.unitPx);
        if (item.speed) meta.push(item.speed + C.unitSpeed);
        if (item.chance > 1) meta.push("\xD7" + item.chance);
        return h(
          "div",
          { key: item.id, className: "wbdm-item" + (item.enabled ? "" : " off") },
          h("span", { className: "wbdm-order" }, String(index + 1)),
          h(SW.Switch, {
            h,
            checked: Boolean(item.enabled),
            title: item.enabled ? C.disable : C.enable,
            // 开关的可访问名称用「启用」这个设置名；title 只作为点击后的动作提示。
            ariaLabel: C.enable,
            onChange: function() {
              toggle(item);
            }
          }),
          h(
            "span",
            { className: "wbdm-tag" },
            h("span", { className: "wbdm-dot " + (item.tone || "normal") }),
            C.tones[item.tone] || item.tone
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-cardtag" + (item.card === false ? " plain" : ""),
              title: item.card === false ? C.cardOn : C.cardOff,
              onClick: function() {
                toggleCard(item);
              }
            },
            item.card === false ? C.cardOff : C.cardOn
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-body",
              title: C.detailTitle,
              onClick: function() {
                openDetail(item);
              }
            },
            item.prefix ? item.prefix + " " : "",
            item.body
          ),
          h("span", { className: "wbdm-meta" }, meta.join(" \xB7 ")),
          h("div", { className: "wbdm-ops" }, ops)
        );
      });
      var enabledCount = list.total - list.paused;
      var listCard = h(
        "div",
        { className: "wbdm-card" },
        h(
          "div",
          { className: "wbdm-card-h" },
          h("span", { className: "wbdm-card-t" }, C.tabs.library),
          h(
            "span",
            { className: "wbdm-card-s" },
            copy.fmt(C.stats, { total: list.total, enabled: enabledCount, paused: list.paused })
          ),
          h(
            "button",
            {
              type: "button",
              className: "wbdm-btn primary wbdm-card-action",
              disabled: Boolean(busy),
              onClick: openCreate
            },
            glyph(ICONS.plus, 13),
            C.add
          )
        ),
        list.loading ? h("div", { className: "wbdm-empty" }, C.loading) : list.error ? h(
          "div",
          { className: "wbdm-notice error" },
          list.error,
          " ",
          h(
            "button",
            {
              type: "button",
              className: "wbdm-link",
              onClick: function() {
                refresh();
              }
            },
            C.retry
          )
        ) : list.items.length ? h("div", { className: "wbdm-list" }, rows) : empty
      );
      var hero = h(
        "div",
        { className: "wbdm-hero" },
        h(
          "div",
          { className: "wbdm-hero-text" },
          h("div", { className: "wbdm-page-title" }, C.title),
          h("div", { className: "wbdm-page-sub" }, C.hint)
        ),
        h(
          "div",
          { className: "wbdm-kpis" },
          kpi(C.kpiTotal, list.total, ""),
          kpi(C.kpiEnabled, enabledCount, "ok"),
          kpi(C.kpiPaused, list.paused, list.paused ? "warn" : "")
        )
      );
      function kpi(label, value, toneName) {
        return h(
          "div",
          { key: label, className: "wbdm-kpi" },
          h("span", { className: "wbdm-kpi-n" + (toneName ? " " + toneName : "") }, String(value)),
          h("span", { className: "wbdm-kpi-l" }, label)
        );
      }
      var sheet = detail ? {
        mode: "edit",
        draft: detail,
        patch: patchDetail,
        save: saveDetail,
        close: function() {
          setDetail(null);
        }
      } : creating ? {
        mode: "create",
        draft: creating,
        patch: patchCreating,
        save: submitCreate,
        close: function() {
          setCreating(null);
        }
      } : null;
      var modal = sheet ? require_detail()({
        C,
        lang,
        mode: sheet.mode,
        detail: sheet.draft,
        patch: sheet.patch,
        save: sheet.save,
        cancel: sheet.close,
        busy
      }) : null;
      return h(
        "div",
        { className: "wbdm-wrap" },
        hero,
        say ? h("div", { className: "wbdm-notice ok" }, say) : null,
        listCard,
        modal
      );
    }
    module2.exports = LibraryView;
  }
});

// packages/addons/danmaku/client/client.src.cjs
var GLYPHS = require_icons2().ICONS;
var React = require("react");
var styles = require_styles();
var overlay = require_mount();
var STYLE_ID = "wbdm-styles";
function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;
  var style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = styles().join("\n");
  (document.head || document.documentElement).appendChild(style);
}
injectStyles();
if (document.body) overlay.mount();
else document.addEventListener("DOMContentLoaded", function() {
  overlay.mount();
});
var ADDON_ID = "wb-addon-danmaku";
function hasAddon(host) {
  try {
    var list = host.addons || [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i] && list[i].id === ADDON_ID) return true;
    }
  } catch (error) {
    return false;
  }
  return false;
}
var icons = {
  megaphone: GLYPHS["megaphone"],
  list: GLYPHS["list"],
  settings: GLYPHS["settings"],
  play: GLYPHS["play"]
};
function makeTab(React2) {
  return function tab(name) {
    var Icon2 = icons[name];
    return function TabIcon(props) {
      return React2.createElement(Icon2, props);
    };
  };
}
function definition() {
  var tab = makeTab(React);
  return {
    id: ADDON_ID,
    version: "0.4.13",
    icon: tab("megaphone"),
    views: [
      {
        id: "library",
        icon: tab("list"),
        title: { zh: "\u5F39\u5E55\u5E93", en: "Library" },
        component: require_library()
      }
    ]
  };
}
var tries = 0;
function boot() {
  var host = window.__WB_HOST__;
  if (!host || typeof host.registerAddon !== "function") {
    if (tries < 120) {
      tries += 1;
      window.setTimeout(boot, 150);
    }
    return;
  }
  if (hasAddon(host)) return;
  host.registerAddon(definition());
  [300, 900, 1800, 3600].forEach(function(delay) {
    window.setTimeout(function() {
      var h = window.__WB_HOST__;
      if (h && typeof h.registerAddon === "function" && !hasAddon(h)) h.registerAddon(definition());
    }, delay);
  });
}
boot();
module.exports = { name: "dsh-workbench-danmaku", inject: [], apply: function() {
} };
    return module.exports;
  },
});
