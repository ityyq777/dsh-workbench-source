// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-vault",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield.mjs
var shield_exports = {};
__export(shield_exports, {
  __iconData: () => __iconData,
  default: () => Shield
});
var __iconData, Shield;
var init_shield = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "shield",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
            key: "oel41y"
          }
        ]
      ]
    };
    __iconData.node;
    Shield = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-check.mjs
var shield_check_exports = {};
__export(shield_check_exports, {
  __iconData: () => __iconData2,
  default: () => ShieldCheck
});
var __iconData2, ShieldCheck;
var init_shield_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-check.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "shield-check",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
            key: "oel41y"
          }
        ],
        ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
      ]
    };
    __iconData2.node;
    ShieldCheck = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-off.mjs
var shield_off_exports = {};
__export(shield_off_exports, {
  __iconData: () => __iconData3,
  default: () => ShieldOff
});
var __iconData3, ShieldOff;
var init_shield_off = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-off.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "shield-off",
      size: 24,
      node: [
        ["path", { d: "m2 2 20 20", key: "1ooewy" }],
        [
          "path",
          {
            d: "M5 5a1 1 0 0 0-1 1v7c0 5 3.5 7.5 7.67 8.94a1 1 0 0 0 .67.01c2.35-.82 4.48-1.97 5.9-3.71",
            key: "1jlk70"
          }
        ],
        [
          "path",
          {
            d: "M9.309 3.652A12.252 12.252 0 0 0 11.24 2.28a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1v7a9.784 9.784 0 0 1-.08 1.264",
            key: "18rp1v"
          }
        ]
      ]
    };
    __iconData3.node;
    ShieldOff = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-plus.mjs
var shield_plus_exports = {};
__export(shield_plus_exports, {
  __iconData: () => __iconData4,
  default: () => ShieldPlus
});
var __iconData4, ShieldPlus;
var init_shield_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-plus.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "shield-plus",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
            key: "oel41y"
          }
        ],
        ["path", { d: "M9 12h6", key: "1c52cq" }],
        ["path", { d: "M12 9v6", key: "199k2o" }]
      ]
    };
    __iconData4.node;
    ShieldPlus = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs
var __iconData5, ShieldExclamationPoint;
var init_shield_exclamation_point = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-exclamation-point.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "shield-exclamation-point",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
            key: "oel41y"
          }
        ],
        ["path", { d: "M12 8v4", key: "1got3b" }],
        ["path", { d: "M12 16h.01", key: "1drbdi" }]
      ],
      aliases: ["shield-alert"]
    };
    __iconData5.node;
    ShieldExclamationPoint = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-alert.mjs
var shield_alert_exports = {};
__export(shield_alert_exports, {
  default: () => ShieldExclamationPoint
});
var init_shield_alert = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/shield-alert.mjs"() {
    init_shield_exclamation_point();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs
var lock_exports = {};
__export(lock_exports, {
  __iconData: () => __iconData6,
  default: () => Lock
});
var __iconData6, Lock;
var init_lock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "lock",
      size: 24,
      node: [
        ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
        ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
      ]
    };
    __iconData6.node;
    Lock = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock-open.mjs
var lock_open_exports = {};
__export(lock_open_exports, {
  __iconData: () => __iconData7,
  default: () => LockOpen
});
var __iconData7, LockOpen;
var init_lock_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock-open.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "lock-open",
      size: 24,
      node: [
        ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
        ["path", { d: "M7 11V7a5 5 0 0 1 9.9-1", key: "1mm8w8" }]
      ],
      aliases: ["unlock"]
    };
    __iconData7.node;
    LockOpen = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock-keyhole.mjs
var lock_keyhole_exports = {};
__export(lock_keyhole_exports, {
  __iconData: () => __iconData8,
  default: () => LockKeyhole
});
var __iconData8, LockKeyhole;
var init_lock_keyhole = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock-keyhole.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "lock-keyhole",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "16", r: "1", key: "1au0dj" }],
        ["rect", { x: "3", y: "10", width: "18", height: "12", rx: "2", key: "6s8ecr" }],
        ["path", { d: "M7 10V7a5 5 0 0 1 10 0v3", key: "1pqi11" }]
      ]
    };
    __iconData8.node;
    LockKeyhole = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-round.mjs
var key_round_exports = {};
__export(key_round_exports, {
  __iconData: () => __iconData9,
  default: () => KeyRound
});
var __iconData9, KeyRound;
var init_key_round = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-round.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "key-round",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z",
            key: "1s6t7t"
          }
        ],
        ["circle", { cx: "16.5", cy: "7.5", r: ".5", fill: "currentColor", key: "w0ekpg" }]
      ]
    };
    __iconData9.node;
    KeyRound = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-square.mjs
var key_square_exports = {};
__export(key_square_exports, {
  __iconData: () => __iconData10,
  default: () => KeySquare
});
var __iconData10, KeySquare;
var init_key_square = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/key-square.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "key-square",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.4 2.7a2.5 2.5 0 0 1 3.4 0l5.5 5.5a2.5 2.5 0 0 1 0 3.4l-3.7 3.7a2.5 2.5 0 0 1-3.4 0L8.7 9.8a2.5 2.5 0 0 1 0-3.4z",
            key: "165ttr"
          }
        ],
        ["path", { d: "m14 7 3 3", key: "1r5n42" }],
        [
          "path",
          {
            d: "m9.4 10.6-6.814 6.814A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814",
            key: "1ubxi2"
          }
        ]
      ]
    };
    __iconData10.node;
    KeySquare = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/book-key.mjs
var book_key_exports = {};
__export(book_key_exports, {
  __iconData: () => __iconData11,
  default: () => BookKey
});
var __iconData11, BookKey;
var init_book_key = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/book-key.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "book-key",
      size: 24,
      node: [
        ["path", { d: "M13 2H6.5A2.5 2.5 0 0 0 4 4.5v15", key: "4azifu" }],
        ["path", { d: "M17 2v6", key: "qgmh37" }],
        ["path", { d: "M17 4h2", key: "13vrzo" }],
        ["path", { d: "M20 15.2V21a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20", key: "192hzx" }],
        ["circle", { cx: "17", cy: "10", r: "2", key: "y0i25j" }]
      ]
    };
    __iconData11.node;
    BookKey = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/hash.mjs
var hash_exports = {};
__export(hash_exports, {
  __iconData: () => __iconData12,
  default: () => Hash
});
var __iconData12, Hash;
var init_hash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/hash.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "hash",
      size: 24,
      node: [
        ["line", { x1: "4", x2: "20", y1: "9", y2: "9", key: "4lhtct" }],
        ["line", { x1: "4", x2: "20", y1: "15", y2: "15", key: "vyu0kd" }],
        ["line", { x1: "10", x2: "8", y1: "3", y2: "21", key: "1ggp8o" }],
        ["line", { x1: "16", x2: "14", y1: "3", y2: "21", key: "weycgp" }]
      ]
    };
    __iconData12.node;
    Hash = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/user-round.mjs
var user_round_exports = {};
__export(user_round_exports, {
  __iconData: () => __iconData13,
  default: () => UserRound
});
var __iconData13, UserRound;
var init_user_round = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/user-round.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "user-round",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "8", r: "5", key: "1hypcn" }],
        ["path", { d: "M20 21a8 8 0 0 0-16 0", key: "rfgkzh" }]
      ],
      aliases: ["user-2"]
    };
    __iconData13.node;
    UserRound = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/smartphone.mjs
var smartphone_exports = {};
__export(smartphone_exports, {
  __iconData: () => __iconData14,
  default: () => Smartphone
});
var __iconData14, Smartphone;
var init_smartphone = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/smartphone.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "smartphone",
      size: 24,
      node: [
        ["rect", { width: "14", height: "20", x: "5", y: "2", rx: "2", ry: "2", key: "1yt0o3" }],
        ["path", { d: "M12 18h.01", key: "mhygvu" }]
      ]
    };
    __iconData14.node;
    Smartphone = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/id-card.mjs
var id_card_exports = {};
__export(id_card_exports, {
  __iconData: () => __iconData15,
  default: () => IdCard
});
var __iconData15, IdCard;
var init_id_card = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/id-card.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
      name: "id-card",
      size: 24,
      node: [
        ["path", { d: "M13 19a4 4 0 00-8 0", key: "cugzd5" }],
        ["path", { d: "M16 10h2", key: "8sgtl7" }],
        ["path", { d: "M16 14h2", key: "epxaof" }],
        ["circle", { cx: "9", cy: "12", r: "3", key: "u3jwor" }],
        ["rect", { x: "2", y: "5", width: "20", height: "14", rx: "2", key: "qneu4z" }]
      ]
    };
    __iconData15.node;
    IdCard = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ticket.mjs
var ticket_exports = {};
__export(ticket_exports, {
  __iconData: () => __iconData16,
  default: () => Ticket
});
var __iconData16, Ticket;
var init_ticket = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ticket.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "ticket",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2Z",
            key: "qn84l0"
          }
        ],
        ["path", { d: "M13 5v2", key: "dyzc3o" }],
        ["path", { d: "M13 17v2", key: "1ont0d" }],
        ["path", { d: "M13 11v2", key: "1wjjxi" }]
      ]
    };
    __iconData16.node;
    Ticket = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData17,
  default: () => Tag
});
var __iconData17, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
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
    __iconData17.node;
    Tag = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/text-align-start.mjs
var __iconData18, TextAlignStart;
var init_text_align_start = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/text-align-start.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "text-align-start",
      size: 24,
      node: [
        ["path", { d: "M21 5H3", key: "1fi0y6" }],
        ["path", { d: "M15 12H3", key: "6jk70r" }],
        ["path", { d: "M17 19H3", key: "z6ezky" }]
      ],
      aliases: ["text", "align-left"]
    };
    __iconData18.node;
    TextAlignStart = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/align-left.mjs
var align_left_exports = {};
__export(align_left_exports, {
  default: () => TextAlignStart
});
var init_align_left = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/align-left.mjs"() {
    init_text_align_start();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData19,
  default: () => Database
});
var __iconData19, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData19.node;
    Database = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs
var folder_exports = {};
__export(folder_exports, {
  __iconData: () => __iconData20,
  default: () => Folder
});
var __iconData20, Folder;
var init_folder = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "folder",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z",
            key: "1kt360"
          }
        ]
      ]
    };
    __iconData20.node;
    Folder = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs
var folder_tree_exports = {};
__export(folder_tree_exports, {
  __iconData: () => __iconData21,
  default: () => FolderTree
});
var __iconData21, FolderTree;
var init_folder_tree = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-tree.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "folder-tree",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M20 10a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-2.5a1 1 0 0 1-.8-.4l-.9-1.2A1 1 0 0 0 15 3h-2a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
            key: "hod4my"
          }
        ],
        [
          "path",
          {
            d: "M20 21a1 1 0 0 0 1-1v-3a1 1 0 0 0-1-1h-2.9a1 1 0 0 1-.88-.55l-.42-.85a1 1 0 0 0-.92-.6H13a1 1 0 0 0-1 1v5a1 1 0 0 0 1 1Z",
            key: "w4yl2u"
          }
        ],
        ["path", { d: "M3 5a2 2 0 0 0 2 2h3", key: "f2jnh7" }],
        ["path", { d: "M3 3v13a2 2 0 0 0 2 2h3", key: "k8epm1" }]
      ]
    };
    __iconData21.node;
    FolderTree = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs
var layers_exports = {};
__export(layers_exports, {
  __iconData: () => __iconData22,
  default: () => Layers
});
var __iconData22, Layers;
var init_layers = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
      name: "layers",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z",
            key: "zw3jo"
          }
        ],
        [
          "path",
          {
            d: "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12",
            key: "1wduqc"
          }
        ],
        [
          "path",
          {
            d: "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17",
            key: "kqbvx6"
          }
        ]
      ],
      aliases: ["layers-3"]
    };
    __iconData22.node;
    Layers = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData23,
  default: () => List
});
var __iconData23, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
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
    __iconData23.node;
    List = createLucideIcon(__iconData23);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/link-2.mjs
var link_2_exports = {};
__export(link_2_exports, {
  __iconData: () => __iconData24,
  default: () => Link2
});
var __iconData24, Link2;
var init_link_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/link-2.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "link-2",
      size: 24,
      node: [
        ["path", { d: "M9 17H7A5 5 0 0 1 7 7h2", key: "8i5ue5" }],
        ["path", { d: "M15 7h2a5 5 0 1 1 0 10h-2", key: "1b9ql8" }],
        ["line", { x1: "8", x2: "16", y1: "12", y2: "12", key: "1jonct" }]
      ]
    };
    __iconData24.node;
    Link2 = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs
var eye_exports = {};
__export(eye_exports, {
  __iconData: () => __iconData25,
  default: () => Eye
});
var __iconData25, Eye;
var init_eye = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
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
    __iconData25.node;
    Eye = createLucideIcon(__iconData25);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData26,
  default: () => Pencil
});
var __iconData26, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData26 = {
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
    __iconData26.node;
    Pencil = createLucideIcon(__iconData26);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData27,
  default: () => Plus
});
var __iconData27, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData27 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData27.node;
    Plus = createLucideIcon(__iconData27);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData28,
  default: () => RefreshCw
});
var __iconData28, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData28 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData28.node;
    RefreshCw = createLucideIcon(__iconData28);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData29, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData29 = {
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
    __iconData29.node;
    Trash = createLucideIcon(__iconData29);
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
  __iconData: () => __iconData30,
  default: () => X
});
var __iconData30, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData30 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData30.node;
    X = createLucideIcon(__iconData30);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData31,
  default: () => Search
});
var __iconData31, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData31 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData31.node;
    Search = createLucideIcon(__iconData31);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs
var sliders_horizontal_exports = {};
__export(sliders_horizontal_exports, {
  __iconData: () => __iconData32,
  default: () => SlidersHorizontal
});
var __iconData32, SlidersHorizontal;
var init_sliders_horizontal = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-horizontal.mjs"() {
    init_createLucideIcon();
    __iconData32 = {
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
    __iconData32.node;
    SlidersHorizontal = createLucideIcon(__iconData32);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/info.mjs
var info_exports = {};
__export(info_exports, {
  __iconData: () => __iconData33,
  default: () => Info
});
var __iconData33, Info;
var init_info = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/info.mjs"() {
    init_createLucideIcon();
    __iconData33 = {
      name: "info",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 16v-4", key: "1dtifu" }],
        ["path", { d: "M12 8h.01", key: "e9boi3" }]
      ]
    };
    __iconData33.node;
    Info = createLucideIcon(__iconData33);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-check.mjs
var circle_check_exports = {};
__export(circle_check_exports, {
  __iconData: () => __iconData34,
  default: () => CircleCheck
});
var __iconData34, CircleCheck;
var init_circle_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-check.mjs"() {
    init_createLucideIcon();
    __iconData34 = {
      name: "circle-check",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
      ],
      aliases: ["check-circle-2"]
    };
    __iconData34.node;
    CircleCheck = createLucideIcon(__iconData34);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
var __iconData35, TriangleExclamationPoint;
var init_triangle_exclamation_point = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs"() {
    init_createLucideIcon();
    __iconData35 = {
      name: "triangle-exclamation-point",
      size: 24,
      node: [
        [
          "path",
          {
            d: "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3",
            key: "wmoenq"
          }
        ],
        ["path", { d: "M12 9v4", key: "juzpu7" }],
        ["path", { d: "M12 17h.01", key: "p32p05" }]
      ],
      aliases: ["alert-triangle", "triangle-alert"]
    };
    __iconData35.node;
    TriangleExclamationPoint = createLucideIcon(__iconData35);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs
var triangle_alert_exports = {};
__export(triangle_alert_exports, {
  default: () => TriangleExclamationPoint
});
var init_triangle_alert = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-alert.mjs"() {
    init_triangle_exclamation_point();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs
var __iconData36, CircleExclamationPoint;
var init_circle_exclamation_point = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-exclamation-point.mjs"() {
    init_createLucideIcon();
    __iconData36 = {
      name: "circle-exclamation-point",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["line", { x1: "12", x2: "12", y1: "8", y2: "12", key: "1pkeuh" }],
        ["line", { x1: "12", x2: "12.01", y1: "16", y2: "16", key: "4dfq90" }]
      ],
      aliases: ["alert-circle", "circle-alert"]
    };
    __iconData36.node;
    CircleExclamationPoint = createLucideIcon(__iconData36);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-alert.mjs
var circle_alert_exports = {};
__export(circle_alert_exports, {
  default: () => CircleExclamationPoint
});
var init_circle_alert = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/circle-alert.mjs"() {
    init_circle_exclamation_point();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs
var __iconData37, RotateCcwClock;
var init_rotate_ccw_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw-clock.mjs"() {
    init_createLucideIcon();
    __iconData37 = {
      name: "rotate-ccw-clock",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }],
        ["path", { d: "M12 7v5l4 2", key: "1fdv2h" }]
      ],
      aliases: ["history"]
    };
    __iconData37.node;
    RotateCcwClock = createLucideIcon(__iconData37);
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

// packages/addons/vault/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/vault/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var SIZES = { inline: 14, card: 16, section: 20, empty: 28 };
    function sizeOf(props) {
      var size = props.size;
      if (typeof size === "number") return size;
      return SIZES[size] || SIZES.inline;
    }
    var set = icons.create(
      "wbv",
      {
        // 状态与保险箱
        "shield": (init_shield(), __toCommonJS(shield_exports)).default,
        "shield-check": (init_shield_check(), __toCommonJS(shield_check_exports)).default,
        "shield-off": (init_shield_off(), __toCommonJS(shield_off_exports)).default,
        "shield-plus": (init_shield_plus(), __toCommonJS(shield_plus_exports)).default,
        "shield-alert": (init_shield_alert(), __toCommonJS(shield_alert_exports)).default,
        "lock": (init_lock(), __toCommonJS(lock_exports)).default,
        "lock-open": (init_lock_open(), __toCommonJS(lock_open_exports)).default,
        "lock-keyhole": (init_lock_keyhole(), __toCommonJS(lock_keyhole_exports)).default,
        "key-round": (init_key_round(), __toCommonJS(key_round_exports)).default,
        "key-square": (init_key_square(), __toCommonJS(key_square_exports)).default,
        "book-key": (init_book_key(), __toCommonJS(book_key_exports)).default,
        "hash": (init_hash(), __toCommonJS(hash_exports)).default,
        // 凭据类型（kinds.cjs 的八类一图）
        "user-round": (init_user_round(), __toCommonJS(user_round_exports)).default,
        "smartphone": (init_smartphone(), __toCommonJS(smartphone_exports)).default,
        "id-card": (init_id_card(), __toCommonJS(id_card_exports)).default,
        "ticket": (init_ticket(), __toCommonJS(ticket_exports)).default,
        "tag": (init_tag(), __toCommonJS(tag_exports)).default,
        "align-left": (init_align_left(), __toCommonJS(align_left_exports)).default,
        // 容器与集合
        "database": (init_database(), __toCommonJS(database_exports)).default,
        "folder": (init_folder(), __toCommonJS(folder_exports)).default,
        "folder-tree": (init_folder_tree(), __toCommonJS(folder_tree_exports)).default,
        "layers": (init_layers(), __toCommonJS(layers_exports)).default,
        "list": (init_list(), __toCommonJS(list_exports)).default,
        "link-2": (init_link_2(), __toCommonJS(link_2_exports)).default,
        // 操作
        "eye": (init_eye(), __toCommonJS(eye_exports)).default,
        "pencil": (init_pencil(), __toCommonJS(pencil_exports)).default,
        "plus": (init_plus(), __toCommonJS(plus_exports)).default,
        "refresh-cw": (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
        "trash-2": (init_trash_2(), __toCommonJS(trash_2_exports)).default,
        "x": (init_x(), __toCommonJS(x_exports)).default,
        "search": (init_search(), __toCommonJS(search_exports)).default,
        "sliders-horizontal": (init_sliders_horizontal(), __toCommonJS(sliders_horizontal_exports)).default,
        // 瞬时状态与提示条四态
        "info": (init_info(), __toCommonJS(info_exports)).default,
        "circle-check": (init_circle_check(), __toCommonJS(circle_check_exports)).default,
        "triangle-alert": (init_triangle_alert(), __toCommonJS(triangle_alert_exports)).default,
        "circle-alert": (init_circle_alert(), __toCommonJS(circle_alert_exports)).default,
        "history": (init_history(), __toCommonJS(history_exports)).default
      },
      { fallback: "shield", sizeOf, classNameAppend: true }
    );
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label, SIZES };
  }
});

// packages/addons/lib/stepper.cjs
var require_stepper = __commonJS({
  "packages/addons/lib/stepper.cjs"(exports2, module2) {
    "use strict";
    function stepState(index, current, maxVisited) {
      if (index === current) return "current";
      if (index < current) return "done";
      if (index <= maxVisited) return "visited";
      return "todo";
    }
    function Steps(props) {
      var h = props.h;
      var steps = props.steps || [];
      var current = props.current || 0;
      var maxVisited = props.maxVisited === void 0 ? current : props.maxVisited;
      var invalid = props.invalid || {};
      var disabled = !!props.disabled;
      var label = props.label || "\u6B65\u9AA4";
      return h(
        "nav",
        { className: "wbctl-steps" + (props.className ? " " + props.className : ""), "aria-label": label },
        h(
          "ol",
          { className: "wbctl-step-list" },
          steps.map(function(step, index) {
            var state = stepState(index, current, maxVisited);
            var canJump = !disabled && typeof props.onJump === "function" && state !== "current" && state !== "todo";
            var isInvalid = !!invalid[index] || !!invalid[step.key];
            return h(
              "li",
              { key: step.key || index, className: "wbctl-step-item" },
              h(
                "button",
                {
                  type: "button",
                  className: "wbctl-step",
                  "data-state": state,
                  "data-invalid": isInvalid ? "true" : null,
                  "aria-current": state === "current" ? "step" : void 0,
                  "aria-label": index + 1 + " \xB7 " + step.label + (state === "done" ? "\uFF08\u5DF2\u5B8C\u6210\uFF09" : ""),
                  disabled: disabled || state === "todo",
                  title: step.hint || "",
                  onClick: function() {
                    if (canJump) props.onJump(index);
                  }
                },
                h("span", { className: "wbctl-step-index", "aria-hidden": "true" }, state === "done" ? "\u2713" : String(index + 1)),
                h("span", { className: "wbctl-step-label" }, step.label),
                step.hint ? h("span", { className: "wbctl-step-hint" }, step.hint) : null,
                step.optional ? h("span", { className: "wbctl-step-opt" }, "\u53EF\u9009") : null
              )
            );
          })
        )
      );
    }
    var STYLES = [
      ".wbctl-steps{display:block;min-width:0}",
      ".wbctl-step-list{display:flex;align-items:stretch;gap:6px;list-style:none;margin:0 0 14px;padding:0;min-width:0}",
      ".wbctl-step-item{display:flex;flex:1 1 0;min-width:0}",
      ".wbctl-step{display:flex;align-items:center;gap:7px;flex:1 1 auto;min-width:0;padding:7px 9px;border:1px solid var(--wb-line,var(--wb-border));border-radius:10px;background:transparent;color:var(--wb-muted,inherit);font:inherit;font-size:12px;line-height:1.35;text-align:left;cursor:default;transition:background .14s ease,border-color .14s ease,color .14s ease}",
      ".wbctl-step[data-state=done],.wbctl-step[data-state=visited]{color:inherit;cursor:pointer}",
      ".wbctl-step[data-state=done]{border-color:color-mix(in oklab,var(--wb-ok,var(--wb-accent)) 36%,var(--wb-border))}",
      ".wbctl-step[data-state=current]{border-color:color-mix(in oklab,var(--wb-accent) 58%,var(--wb-border));background:color-mix(in oklab,var(--wb-accent) 8%,transparent);color:inherit;font-weight:600}",
      ".wbctl-step[data-state=visited]:hover,.wbctl-step[data-state=done]:hover{background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbctl-step[data-invalid=true]{border-color:var(--wb-danger)}",
      ".wbctl-step:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbctl-step:disabled{cursor:default;opacity:.72}",
      ".wbctl-step-index{display:inline-flex;align-items:center;justify-content:center;flex:none;width:20px;height:20px;border-radius:50%;font-size:11px;font-variant-numeric:tabular-nums;background:color-mix(in oklab,currentColor 15%,transparent)}",
      ".wbctl-step[data-state=current] .wbctl-step-index{background:var(--wb-accent);color:var(--wb-on-accent)}",
      ".wbctl-step[data-state=done] .wbctl-step-index{background:color-mix(in oklab,var(--wb-ok,var(--wb-accent)) 20%,transparent);color:var(--wb-ok,var(--wb-accent))}",
      // 标题优先可读：label 不收缩、不省略，宽度不够时让 hint 先让位（截断或整体隐藏），
      // 不再出现「关联凭…」这种把步骤标题截掉的结果。
      ".wbctl-step-label{flex:0 0 auto;min-width:0;white-space:nowrap}",
      ".wbctl-step-hint{flex:1 1 0;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px;font-weight:400;opacity:.62}",
      ".wbctl-step-opt{flex:none;font-size:10px;font-weight:400;opacity:.55}",
      // 窄屏先藏提示，标题仍占满整行；再窄就把标题折行，宁可变高也不截字。
      ":where([data-wb-lt760]) .wbctl-step-list{flex-wrap:wrap}:where([data-wb-lt760]) .wbctl-step{padding:6px 7px;font-size:11.5px}:where([data-wb-lt760]) .wbctl-step-hint, :where([data-wb-lt760]) .wbctl-step-opt{display:none}:where([data-wb-lt760]) .wbctl-step-index{width:18px;height:18px;font-size:10px}",
      ":where([data-wb-lt520]) .wbctl-step-list{gap:4px}:where([data-wb-lt520]) .wbctl-step-label{white-space:normal;overflow-wrap:anywhere}:where([data-wb-lt520]) .wbctl-step{gap:5px}",
      "@media (prefers-reduced-motion:reduce){.wbctl-step{transition:none}}"
    ];
    module2.exports = { Steps, stepState, styles: STYLES };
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
      var React = opts.React || defaultReact;
      var h = React.createElement;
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
        var R = props.React || React;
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

// packages/addons/lib/staged-dialog.cjs
var require_staged_dialog = __commonJS({
  "packages/addons/lib/staged-dialog.cjs"(exports2, module2) {
    "use strict";
    var defaultReact = require("react");
    var overlayFactory = require_overlay();
    var stepper = require_stepper();
    function validateStep(step) {
      if (!step || typeof step.validate !== "function") return "";
      var message = step.validate();
      return message ? String(message) : "";
    }
    function firstFailing(steps) {
      var list = steps || [];
      for (var i = 0; i < list.length; i += 1) {
        var message = validateStep(list[i]);
        if (message) return { index: i, key: list[i] && list[i].key, message };
      }
      return null;
    }
    var ENTER_OWN_SELECTOR = [
      "[data-role=checklist]",
      "[data-role=datepicker]",
      "[role=combobox]",
      "[role=listbox]",
      "[role=menu]",
      "[aria-haspopup]",
      ".wbctl-step"
    ].join(",");
    var INPUT_TYPES_OWN_ENTER = [
      "checkbox",
      "radio",
      "file",
      "range",
      "color",
      "button",
      "submit",
      "reset",
      "search"
    ];
    function isEnterTarget(target) {
      if (!target || typeof target.tagName !== "string") return false;
      if (target.isContentEditable) return false;
      if (target.tagName.toUpperCase() !== "INPUT") return false;
      var type = String(target.type || "text").toLowerCase();
      if (INPUT_TYPES_OWN_ENTER.indexOf(type) >= 0) return false;
      if (target.disabled || target.readOnly) return false;
      if (typeof target.closest === "function" && target.closest(ENTER_OWN_SELECTOR)) return false;
      return true;
    }
    var STEP_FIELD_SELECTOR = [
      "input:not([type=hidden]):not([disabled]):not([readonly])",
      "textarea:not([disabled]):not([readonly])",
      "select:not([disabled])",
      "[contenteditable=true]"
    ].join(",");
    function createStagedDialog(options) {
      var opts = options || {};
      var React = opts.React || defaultReact;
      var h = React.createElement;
      var dialogClass = ((opts.dialogClass || "") + " wbctl-dialog").trim();
      var maskClass = ((opts.maskClass || "") + " wbctl-mask").trim();
      var Overlay = overlayFactory(
        Object.assign({}, opts, {
          React,
          dialogClass,
          maskClass,
          // 首焦点由外壳送进对话框，字段由 focusStep 负责，避免打开瞬间落进第一个输入框。
          autoFocusDialog: opts.autoFocusDialog !== false
        })
      );
      function StagedDialog(props) {
        var R = props.React || React;
        var steps = props.steps || [];
        var count = steps.length;
        var busy = !!props.submitting || !!props.busy;
        var indexState = R.useState(props.initialStep || 0);
        var rawIndex = indexState[0];
        var setIndex = indexState[1];
        var index = count === 0 ? 0 : Math.min(Math.max(rawIndex, 0), count - 1);
        var visitedState = R.useState(props.initialStep || 0);
        var maxVisited = count === 0 ? 0 : Math.min(Math.max(visitedState[0], index), count - 1);
        var setMaxVisited = visitedState[1];
        var errorState = R.useState("");
        var stepError = errorState[0];
        var setStepError = errorState[1];
        var invalidState = R.useState({});
        var invalid = invalidState[0];
        var setInvalid = invalidState[1];
        var bodyRef = R.useRef(null);
        var mounted = R.useRef(true);
        function runValidate(step) {
          return validateStep(step);
        }
        function markInvalid(i, bad) {
          setInvalid(function(prev) {
            var next2 = Object.assign({}, prev);
            if (bad) next2[i] = true;
            else delete next2[i];
            return next2;
          });
        }
        function focusBody() {
          var el = bodyRef.current;
          if (el && typeof el.focus === "function") el.focus();
        }
        function focusFirstField() {
          var el = bodyRef.current;
          if (!el || typeof el.querySelector !== "function") {
            focusBody();
            return;
          }
          var field = el.querySelector(STEP_FIELD_SELECTOR);
          if (field && typeof field.focus === "function") field.focus();
          else focusBody();
        }
        var firstStep = R.useRef(true);
        R.useEffect(
          function() {
            if (!mounted.current) return;
            if (firstStep.current) {
              firstStep.current = false;
              focusBody();
              return;
            }
            focusFirstField();
          },
          [index]
        );
        R.useEffect(function() {
          mounted.current = true;
          return function() {
            mounted.current = false;
          };
        }, []);
        function goTo(i) {
          if (busy || i < 0 || i >= count) return;
          setIndex(i);
          if (i > maxVisited) setMaxVisited(i);
          setStepError("");
        }
        function fail(i, message) {
          markInvalid(i, true);
          goTo(i);
          setStepError(message);
          focusBody();
        }
        function next() {
          if (busy) return;
          var message = runValidate(steps[index]);
          if (message) {
            fail(index, message);
            return;
          }
          markInvalid(index, false);
          goTo(Math.min(index + 1, count - 1));
        }
        function back() {
          if (busy || index === 0) return;
          goTo(index - 1);
        }
        function jump(i) {
          if (busy || i > maxVisited) return;
          goTo(i);
        }
        function submit() {
          if (busy) return;
          var bad = firstFailing(steps);
          if (bad) {
            fail(bad.index, bad.message);
            return;
          }
          for (var i = 0; i < count; i++) markInvalid(i, false);
          setStepError("");
          if (typeof props.onSubmit === "function") props.onSubmit();
        }
        function cancel() {
          if (busy) return;
          if (typeof props.onClose === "function") props.onClose();
        }
        var current = steps[index];
        var isLast = index >= count - 1;
        var saveText = props.submitText || "\u4FDD\u5B58";
        var shownError = stepError || props.error || "";
        return h(
          Overlay,
          props,
          count > 1 ? h(stepper.Steps, {
            h,
            steps: steps.map(function(step) {
              return { key: step.key, label: step.label, hint: step.hint, optional: step.optional };
            }),
            current: index,
            maxVisited,
            onJump: jump,
            invalid,
            disabled: busy,
            label: props.stepsLabel || "\u521B\u5EFA\u6B65\u9AA4"
          }) : null,
          h(
            "div",
            {
              className: "wbctl-dialog-body" + (props.bodyClassName ? " " + props.bodyClassName : ""),
              ref: bodyRef,
              tabIndex: -1,
              // Enter 在当前步的单个输入框里等于「下一步 / 保存」：连续回车能一路走完表单。
              onKeyDown: function(e) {
                if (e.key !== "Enter") return;
                if (e.isComposing || e.keyCode === 229) return;
                if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
                if (busy || !isEnterTarget(e.target)) return;
                e.preventDefault();
                if (isLast) submit();
                else next();
              }
            },
            current ? current.render(h, props) : null
          ),
          props.footerExtra || null,
          shownError ? h("div", { className: "wbctl-dialog-err", role: "alert" }, shownError) : null,
          h(
            "div",
            { className: "wbctl-dialog-foot" },
            count > 1 ? h("span", { className: "wbctl-dialog-progress" }, index + 1 + " / " + count) : null,
            props.footerNote ? h("span", { className: "wbctl-dialog-note" }, props.footerNote) : null,
            h("span", { className: "wbctl-dialog-spacer" }),
            index > 0 ? h(
              "button",
              { type: "button", className: "wbctl-btn", onClick: back, disabled: busy },
              props.backText || "\u4E0A\u4E00\u6B65"
            ) : null,
            h("button", { type: "button", className: "wbctl-btn", onClick: cancel, disabled: busy }, props.cancelText || "\u53D6\u6D88"),
            h(
              "button",
              {
                type: "button",
                className: "wbctl-btn wbctl-btn-p",
                onClick: isLast ? submit : next,
                // submitDisabled 只作用于末步的保存：插件据此把「结构性不合法」（JSON 语法、无可选 action）
                // 提前反映成禁用态，避免用户点到保存才被弹回第一步。
                disabled: busy || isLast && !!props.submitDisabled
              },
              busy ? saveText + "\u4E2D\u2026" : isLast ? saveText : props.nextText || "\u4E0B\u4E00\u6B65"
            )
          )
        );
      }
      StagedDialog.displayName = opts.displayName || "StagedDialog";
      return StagedDialog;
    }
    var STYLES = [
      // 遮罩：比各插件原来的 45% 更深，并模糊背后内容——自定义主题把底色写成半透明时，
      // 背后的表格文字也不会透出来（用双类名压过插件自己的 .xxx-modal 单类规则，不依赖拼接顺序）。
      ".wbctl-mask.wbctl-mask{background:color-mix(in oklab,var(--wb-muted,var(--wb-border,currentColor)) 58%,transparent);backdrop-filter:blur(4px)}",
      // 弹窗底板：先铺主题的页面底色（一般是实色），再把可能带透明的卡片色叠上去，
      // 最后模糊背后内容；任何主题下弹窗本体都可读，不再依赖各插件自己写背景。
      ".wbctl-dialog.wbctl-dialog{background-color:var(--dsw-alias-bg-layer-1,var(--dsw-alias-bg-layer-2,var(--wb-card,transparent)));background-image:linear-gradient(var(--wb-card,transparent),var(--wb-card,transparent));backdrop-filter:blur(12px) saturate(1.04)}",
      // 宽表单：内容多时给足横向空间，窄屏留 16px 边距后铺满。
      ".wbctl-dialog{width:min(880px,calc(100vw - 32px));max-height:min(92vh,760px);display:flex;flex-direction:column;overflow:hidden}",
      ".wbctl-dialog-body{flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain;padding:2px 2px 10px;outline:none}",
      ".wbctl-dialog-body:focus-visible{outline:none}",
      ".wbctl-dialog-foot{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:10px;margin-top:10px;border-top:1px solid var(--wb-line,var(--wb-border))}",
      ".wbctl-dialog-progress{font-size:11.5px;color:var(--wb-muted,#666);font-variant-numeric:tabular-nums}",
      ".wbctl-dialog-note{font-size:11.5px;color:var(--wb-muted,#666);min-width:0}",
      ".wbctl-dialog-spacer{flex:1 1 auto}",
      ".wbctl-dialog-err{margin-top:8px;padding:7px 10px;border-radius:8px;border:1px solid color-mix(in oklab,var(--wb-danger,#d33) 45%,transparent);background:color-mix(in oklab,var(--wb-danger,#d33) 8%,transparent);color:var(--wb-danger,#d33);font-size:12px}",
      ".wbctl-btn{padding:6px 14px;border:1px solid var(--wb-border,#d0d5dd);border-radius:8px;background:var(--wb-card,#fff);color:inherit;font:inherit;font-size:12.5px;cursor:pointer}",
      ".wbctl-btn:hover:not(:disabled){background:color-mix(in oklab,currentColor 7%,transparent)}",
      ".wbctl-btn:focus-visible{outline:2px solid var(--wb-accent,#2563eb);outline-offset:2px}",
      ".wbctl-btn:disabled{opacity:.55;cursor:default}",
      ".wbctl-btn.wbctl-btn-p{background:var(--wb-accent,#2563eb);border-color:transparent;color:var(--wb-on-accent,#fff)}",
      ".wbctl-btn.wbctl-btn-p:hover:not(:disabled){background:color-mix(in oklab,var(--wb-accent,#2563eb) 88%,transparent)}",
      // 确认步：键值对清单，各插件共用，避免再各写一套只读摘要。
      ".wbctl-review{display:flex;flex-direction:column;border:1px solid var(--wb-line,var(--wb-border));border-radius:10px;overflow:hidden}",
      ".wbctl-review-row{display:grid;grid-template-columns:96px minmax(0,1fr);gap:10px;padding:8px 12px;font-size:12.5px;background:var(--wb-surface,transparent)}",
      ".wbctl-review-row+.wbctl-review-row{border-top:1px solid var(--wb-line,var(--wb-border))}",
      ".wbctl-review-k{color:var(--wb-muted,inherit);font-size:11.5px;line-height:1.6}",
      ".wbctl-review-v{min-width:0;word-break:break-word;line-height:1.6}",
      ".wbctl-note{margin:10px 0 0;font-size:11.5px;color:var(--wb-muted,inherit)}",
      // 两列字段布局：内容多的弹窗不再单列拉长，窄屏回落单列。
      ".wbctl-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px 14px}",
      ".wbctl-form>.full{grid-column:1/-1}",
      ":where([data-wb-lt760]) .wbctl-dialog{width:calc(100vw - 16px);max-height:94vh}:where([data-wb-lt760]) .wbctl-form{grid-template-columns:1fr}:where([data-wb-lt760]) .wbctl-form>.full{grid-column:auto}",
      "@media (prefers-reduced-motion:reduce){.wbctl-btn{transition:none}}"
    ];
    module2.exports = {
      createStagedDialog,
      validateStep,
      firstFailing,
      isEnterTarget,
      enterOwnSelector: ENTER_OWN_SELECTOR,
      stepFieldSelector: STEP_FIELD_SELECTOR,
      styles: STYLES
    };
  }
});

// packages/addons/lib/vault-lock.cjs
var require_vault_lock = __commonJS({
  "packages/addons/lib/vault-lock.cjs"(exports2, module2) {
    "use strict";
    var POLL_MS = 4e3;
    function create(options) {
      var cfg = options || {};
      var prefix = String(cfg.prefix || "wb");
      var wrapClass = String(cfg.wrapClass || prefix);
      var lock = {
        POLL_MS: Number(cfg.pollMs) > 0 ? Number(cfg.pollMs) : POLL_MS,
        prefix,
        use,
        Panel,
        styles
      };
      function use(opts) {
        var React = opts.React;
        var api = opts.api;
        var C = opts.C;
        var every = Number(opts.pollMs) > 0 ? Number(opts.pollMs) : Number(lock.POLL_MS) || POLL_MS;
        var action = opts.action || "vault.status";
        var st = React.useState({ ready: false, locked: true, initialized: false, error: "" });
        var tick = React.useState(0);
        function read() {
          return C.call(api, action).then(function(data) {
            st[1](function(old) {
              var next = {
                ready: true,
                locked: !(data && data.locked === false),
                initialized: !!(data && data.initialized),
                error: ""
              };
              if (old.ready === next.ready && old.locked === next.locked && old.initialized === next.initialized && !old.error) return old;
              return next;
            });
          }).catch(function(e) {
            st[1](function(old) {
              return Object.assign({}, old, { ready: true, locked: true, error: C.errText(e) });
            });
          });
        }
        React.useEffect(function() {
          var alive = true;
          function poll() {
            if (alive) read();
          }
          poll();
          var timer = setInterval(poll, every);
          if (timer && typeof timer.unref === "function") timer.unref();
          return function() {
            alive = false;
            clearInterval(timer);
          };
        }, [tick[0]]);
        return {
          ready: st[0].ready,
          locked: st[0].locked,
          initialized: st[0].initialized,
          error: st[0].error,
          refresh: function() {
            tick[1](tick[0] + 1);
          }
        };
      }
      function Panel(props) {
        var h = props.h;
        var C = props.C;
        var lang = props.lang === "en" ? "en" : "zh";
        var Icon2 = props.Icon || cfg.Icon || null;
        function pick(custom, fallback) {
          var v = custom !== void 0 ? custom : fallback;
          if (v && typeof v === "object") return v[lang] || v.zh || v.en || "";
          return v || "";
        }
        return h(
          "div",
          { className: props.wrapClass || wrapClass },
          h(
            "div",
            { className: prefix + "-lock-card", role: "status", "aria-live": "polite" },
            Icon2 ? h(Icon2, { size: 22, strokeWidth: 2, "aria-hidden": "true", className: prefix + "-lock-ico" }) : null,
            h("div", { className: prefix + "-lock-title" }, pick(props.title, cfg.title)),
            h("div", { className: prefix + "-muted" }, pick(props.hint, cfg.hint)),
            props.error ? h(C.Notice, { h, kind: "error", text: props.error }) : null
          )
        );
      }
      function styles() {
        return [
          "." + prefix + "-lock-card{max-width:560px;margin:28px auto;padding:26px 24px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);display:flex;flex-direction:column;gap:8px;align-items:flex-start}",
          "." + prefix + "-lock-ico{color:var(--wb-muted)}",
          "." + prefix + "-lock-title{font-size:15px;font-weight:600}"
        ];
      }
      return lock;
    }
    module2.exports = { create, POLL_MS };
  }
});

// packages/addons/lib/filter-checklist-styles.cjs
var require_filter_checklist_styles = __commonJS({
  "packages/addons/lib/filter-checklist-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wbck{display:flex;flex-direction:column;min-width:0}",
      ".wbck-search{padding:0 0 6px}",
      ".wbck-input{width:100%;box-sizing:border-box;font:inherit;font-size:12.5px;padding:6px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit}",
      ".wbck-input:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-input:disabled{opacity:.6;cursor:not-allowed}",
      ".wbck-head{display:flex;align-items:center;gap:6px;font-size:11.5px;color:var(--wb-muted);padding:2px 4px 7px}",
      ".wbck-grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbck-sel{flex:none;color:var(--wb-accent)}",
      ".wbck-clear{appearance:none;flex:none;border:0;background:transparent;color:inherit;border-radius:4px;margin:0;padding:3px 5px;font:inherit;font-size:11.5px;line-height:1;cursor:pointer;opacity:.75}",
      ".wbck-clear:hover:enabled{opacity:1;background:color-mix(in srgb, currentColor 8%, transparent)}",
      ".wbck-clear:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-clear:disabled{opacity:.4;cursor:not-allowed}",
      // 「全选」与「清空」同一外形：两者都是头部的小号文字按钮，只靠位置区分。
      ".wbck-all{appearance:none;flex:none;border:0;background:transparent;color:inherit;border-radius:4px;margin:0;padding:3px 5px;font:inherit;font-size:11.5px;line-height:1;cursor:pointer;opacity:.75}",
      ".wbck-all:hover:enabled{opacity:1;background:color-mix(in srgb, currentColor 8%, transparent)}",
      ".wbck-all:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbck-all:disabled{opacity:.4;cursor:not-allowed}",
      ".wbck-list{max-height:220px;overflow:auto;overscroll-behavior:contain;border:1px solid var(--wb-border);border-radius:10px;padding:2px}",
      ".wbck-opt{display:flex;align-items:center;gap:7px;padding:6px;border-radius:6px;font-size:12.5px;cursor:pointer}",
      ".wbck-opt:hover{background:color-mix(in srgb, currentColor 7%, transparent)}",
      ".wbck-opt.is-on{background:color-mix(in srgb, var(--wb-accent) 10%, transparent)}",
      ".wbck-opt input{margin:0;flex:none;accent-color:var(--wb-accent)}",
      // 单选变体用 button 渲染（role="radio"），这里把浏览器默认按钮样式清掉，视觉与多选行一致。
      '.wbck-opt[role="radio"]{appearance:none;width:100%;box-sizing:border-box;border:0;background:transparent;color:inherit;font:inherit;text-align:left}',
      '.wbck-opt[role="radio"]:disabled{opacity:.55;cursor:not-allowed}',
      '.wbck-opt[role="radio"]:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}',
      ".wbck-dot{flex:none;width:8px;height:8px;border-radius:50%;box-shadow:inset 0 0 0 1px color-mix(in srgb, currentColor 18%, transparent)}",
      ".wbck-nm{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbck-meta{margin-left:auto;flex:none;font-size:11.5px;color:var(--wb-muted)}",
      ".wbck-note{font-size:12px;color:var(--wb-muted);padding:8px 6px}",
      ".wbck-more{font-size:11px;color:var(--wb-muted);text-align:center;padding:6px 0 2px;opacity:.8}",
      ":where([data-wb-lt760]) .wbck-list{max-height:200px}"
    ];
  }
});

// packages/addons/lib/list-pager.cjs
var require_list_pager = __commonJS({
  "packages/addons/lib/list-pager.cjs"(exports2, module2) {
    "use strict";
    function pageCount(total, pageSize) {
      var size = Math.max(1, Number(pageSize) || 1);
      var rest = Math.max(0, Number(total) || 0);
      return Math.max(1, Math.ceil(rest / size));
    }
    function clampPage(page, total, pageSize) {
      var pages = pageCount(total, pageSize);
      var n = Number(page) || 1;
      if (n < 1) return 1;
      if (n > pages) return pages;
      return n;
    }
    function pageSlice(list, page, pageSize) {
      var rows = list || [];
      var size = Math.max(1, Number(pageSize) || 1);
      var p = clampPage(page, rows.length, size);
      return rows.slice((p - 1) * size, p * size);
    }
    function ListPager(props) {
      var h = props.h;
      var prefix = props.prefix || "wbp";
      var total = Math.max(0, Number(props.total) || 0);
      var size = Math.max(1, Number(props.pageSize) || 10);
      var page = clampPage(props.page, total, size);
      var pages = pageCount(total, size);
      var from = total ? (page - 1) * size + 1 : 0;
      var to = Math.min(total, page * size);
      var label = props.label || "\u5217\u8868";
      var info = "\u7B2C " + page + "/" + pages + " \u9875" + (total ? " \xB7 " + from + "\u2013" + to + " / " + total : "");
      function go(next) {
        var p = clampPage(next, total, size);
        if (p !== page && props.onChange) props.onChange(p);
      }
      return h(
        "div",
        { className: prefix + "-pager" + (props.className ? " " + props.className : "") },
        h("button", {
          type: "button",
          className: prefix + "-pager-btn",
          disabled: page <= 1,
          "aria-label": "\u4E0A\u4E00\u9875",
          onClick: function() {
            go(page - 1);
          }
        }, props.prevText || "\u2039 \u4E0A\u4E00\u9875"),
        h("span", { className: prefix + "-pager-info", "aria-live": "polite", "aria-label": label + "\u5206\u9875" }, info),
        h("button", {
          type: "button",
          className: prefix + "-pager-btn",
          disabled: page >= pages,
          "aria-label": "\u4E0B\u4E00\u9875",
          onClick: function() {
            go(page + 1);
          }
        }, props.nextText || "\u4E0B\u4E00\u9875 \u203A")
      );
    }
    module2.exports = ListPager;
    module2.exports.pageCount = pageCount;
    module2.exports.clampPage = clampPage;
    module2.exports.pageSlice = pageSlice;
    module2.exports.styles = ".wbp-pager{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px;padding-top:8px;border-top:1px solid var(--wb-line)}.wbp-pager-btn{appearance:none;border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;font:inherit;font-size:12px;line-height:1.4;padding:4px 10px;border-radius:8px;cursor:pointer;white-space:nowrap}.wbp-pager-btn:hover:not(:disabled){border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 6%,var(--wb-surface))}.wbp-pager-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}.wbp-pager-btn:disabled{opacity:.45;cursor:not-allowed}.wbp-pager-info{font-size:11.5px;color:var(--wb-muted);white-space:nowrap}";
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

// packages/addons/vault/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/vault/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      /* ---------- 根容器与文字 ---------- */
      // 间距刻度：页面/卡片/行三级，视图只引用变量，避免每处各写 14px、10px、6px 这类魔法数。
      ".wbv{display:flex;flex-direction:column;gap:var(--wbv-gap-page,14px);min-height:100%;padding:2px;font-size:13px;line-height:1.5;color:inherit;--wbv-gap-page:14px;--wbv-gap-card:10px;--wbv-gap-row:6px}",
      ".wbv h2,.wbv h3{margin:0}",
      ".wbv-muted{color:var(--wb-muted)}",
      ".wbv-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbv-inline{display:inline-flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wbv-grow{flex:1 1 auto;min-width:0}",
      ".wbv-stack{display:flex;flex-direction:column;gap:10px;min-width:0}",
      /* ---------- 页头 ---------- */
      ".wbv-head{display:flex;align-items:flex-start;justify-content:space-between;gap:12px;flex-wrap:wrap}",
      ".wbv-head-main{display:flex;flex-direction:column;gap:3px;min-width:0}",
      ".wbv-title-row{display:flex;align-items:center;gap:8px;flex-wrap:wrap;min-width:0}",
      ".wbv-title{display:flex;align-items:center;gap:8px;margin:0;font-size:17px;font-weight:650;line-height:1.25}",
      /* 页头计数：只在标题行里做小号说明，不再往回长一个和 tab 重复的大标题。 */
      ".wbv-count{font-size:11.5px;font-weight:500;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbv-sub{margin:0;font-size:12px;color:var(--wb-muted);max-width:76ch}",
      ".wbv-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      /* ---------- 工具条 ---------- */
      ".wbv-toolbar{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbv-toolbar>.wbv-search{flex:0 1 260px;width:260px;max-width:100%}",
      ".wbv-toolbar>.wbv-select{flex:0 0 auto;width:auto;min-width:120px}",
      ".wbv-toolbar-tail{flex:1 1 auto}",
      // 类型筛选下拉（共享 search-picker）：外形对齐同排的搜索框/下拉，浮层只用主题 token。
      ".wbv-filter{position:relative;display:inline-flex;flex:none;min-width:0}",
      ".wbv-filter-btn{display:inline-flex;align-items:center;gap:6px;box-sizing:border-box;min-height:30px;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12.5px;cursor:pointer;white-space:nowrap}",
      ".wbv-filter-btn:hover:enabled{border-color:color-mix(in srgb,var(--wb-accent) 52%,var(--wb-border))}",
      ".wbv-filter-btn.on{border-color:color-mix(in srgb,var(--wb-accent) 62%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 9%,var(--wb-surface))}",
      ".wbv-filter-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbv-filter-menu{position:absolute;z-index:60;top:calc(100% + 6px);left:0;width:236px;max-height:320px;overflow:auto;padding:8px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);box-shadow:0 14px 34px color-mix(in srgb,var(--wb-muted) 32%,transparent)}",
      /* ---------- 按钮 ---------- */
      ".wbv-btn{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:30px;padding:0 11px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);color:inherit;font:inherit;font-size:12.5px;white-space:nowrap;cursor:pointer;transition:background 140ms ease,border-color 140ms ease,color 140ms ease}",
      ".wbv-btn:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 8%,var(--wb-card));border-color:color-mix(in srgb,var(--wb-accent) 52%,var(--wb-border))}",
      ".wbv-btn:active:enabled{background:color-mix(in srgb,var(--wb-accent) 14%,var(--wb-card))}",
      ".wbv-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbv-btn:disabled{opacity:.45;cursor:not-allowed}",
      ".wbv-btn.wbv-slot-icon{width:28px;min-height:26px;padding:0;flex:none}",
      ".wbv-btn.wbv-slot-icon svg{flex:none}",
      ".wbv-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted);font-weight:600}",
      ".wbv-btn.primary:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 86%,var(--wb-muted));border-color:transparent}",
      ".wbv-btn.primary:active:enabled{background:color-mix(in srgb,var(--wb-accent) 78%,var(--wb-muted))}",
      ".wbv-btn.danger{color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 42%,var(--wb-border))}",
      ".wbv-btn.danger:hover:enabled{background:color-mix(in srgb,var(--wb-danger) 10%,var(--wb-card));border-color:color-mix(in srgb,var(--wb-danger) 60%,var(--wb-border))}",
      ".wbv-btn.ghost{min-height:26px;padding:0 6px;background:transparent;border-color:transparent;color:var(--wb-muted)}",
      ".wbv-btn.ghost:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 10%,transparent);border-color:transparent;color:var(--wb-accent)}",
      ".wbv-btn.wbv-delete{color:var(--wb-danger)}",
      ".wbv-btn.ghost.wbv-delete:hover:enabled{background:color-mix(in srgb,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}",
      ".wbv-icon-btn{display:inline-flex;align-items:center;justify-content:center;width:28px;height:28px;padding:0;border:1px solid transparent;border-radius:8px;background:transparent;color:var(--wb-muted);cursor:pointer;flex:none}",
      ".wbv-icon-btn:hover:enabled{background:color-mix(in srgb,var(--wb-accent) 10%,transparent);color:var(--wb-accent)}",
      ".wbv-icon-btn:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbv-icon-btn:disabled{opacity:.45;cursor:not-allowed}",
      /* ---------- 表单 ---------- */
      ".wbv-field{display:flex;flex-direction:column;gap:5px;min-width:0}",
      ".wbv-row>.wbv-field{flex:1 1 200px}",
      ".wbv-label{font-size:11.5px;font-weight:600;color:var(--wb-muted)}",
      ".wbv-hint{font-size:11px;color:var(--wb-muted);line-height:1.45}",
      ".wbv-input,.wbv-select,.wbv-textarea{box-sizing:border-box;width:100%;min-height:30px;padding:5px 9px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;font:inherit;font-size:12.5px}",
      ".wbv-input::placeholder,.wbv-textarea::placeholder{color:var(--wb-muted);opacity:.8}",
      ".wbv-input:focus-visible,.wbv-select:focus-visible,.wbv-textarea:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px;border-color:transparent}",
      ".wbv-input:disabled,.wbv-select:disabled,.wbv-textarea:disabled{opacity:.6;cursor:not-allowed}",
      ".wbv-textarea{min-height:76px;resize:vertical}",
      ".wbv input[type=checkbox],.wbv input[type=radio]{accent-color:var(--wb-accent);width:15px;height:15px;margin:0;flex:none;cursor:pointer}",
      // 锁定页的次级入口：纯文字链接，不能用「图标 + 长文案」的按钮标签（文字会被视觉隐藏）。
      ".wbv-btn.wbv-forgot{align-self:flex-start;padding:2px 0;border:0;background:transparent;color:var(--wb-muted);font-size:12px;text-decoration:underline;text-underline-offset:2px}",
      ".wbv-btn.wbv-forgot:hover{color:var(--wb-accent)}",
      /* 类型多选（kinds.cjs）用；站点「凭据集组」弹窗已改用共享 filter-checklist，不再走这两条 */
      ".wbv-check-list{display:flex;flex-wrap:wrap;gap:6px 14px;margin:2px 0}",
      ".wbv-check{display:inline-flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;min-height:24px}",
      ".wbv-check-text{display:inline-flex;align-items:center;gap:5px}",
      ".wbv-check svg{color:var(--wb-muted)}",
      ".wbv-check:has(input:disabled){opacity:.6;cursor:not-allowed}",
      /* 凭据集弹窗：颜色预览（第三步「新建凭据」已移除，类型网格样式一并删掉） */
      ".wbv-choice{display:flex;align-items:flex-start;gap:9px;padding:9px 10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);cursor:pointer}",
      ".wbv-choice:hover{border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border))}",
      ".wbv-choice:has(input:checked){border-color:var(--wb-accent);background:color-mix(in srgb,var(--wb-accent) 8%,var(--wb-surface))}",
      /* 重建引导：说明清单与入口只作次级提示，不能抢解锁按钮的视觉重心 */
      ".wbv-reset-hint{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 0;font-size:12px}",
      ".wbv-guide{margin:0;padding-left:18px;font-size:12px;line-height:1.7;color:var(--wb-muted)}",
      ".wbv-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px}",
      ".wbv-form-actions{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;margin-top:12px}",
      ".wbv-choice-text{display:flex;flex-direction:column;gap:2px;min-width:0}",
      ".wbv-choice-title{font-size:12.5px;font-weight:600}",
      ".wbv-choice-desc{font-size:11.5px;color:var(--wb-muted);line-height:1.45}",
      /* ---------- 提示 ---------- */
      ".wbv-notice{display:flex;align-items:flex-start;gap:7px;border:1px solid color-mix(in srgb,var(--wb-accent) 35%,var(--wb-border));border-radius:9px;padding:8px 11px;font-size:12px;line-height:1.5;background:color-mix(in srgb,var(--wb-accent) 7%,transparent);color:inherit}",
      ".wbv-notice>svg{flex:none;margin-top:1px}",
      ".wbv-notice-text{min-width:0}",
      ".wbv-notice.error{border-color:color-mix(in srgb,var(--wb-danger) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-danger) 9%,transparent);color:var(--wb-danger)}",
      ".wbv-notice.ok{border-color:color-mix(in srgb,var(--wb-ok) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-ok) 9%,transparent);color:var(--wb-ok)}",
      ".wbv-notice.warn{border-color:color-mix(in srgb,var(--wb-warn) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-warn) 9%,transparent);color:var(--wb-warn)}",
      /* ---------- 卡片与指标 ---------- */
      ".wbv-card{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);padding:14px;min-width:0}",
      ".wbv-card-head{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-bottom:10px}",
      ".wbv-card-title{display:flex;align-items:center;gap:6px;font-size:13.5px;font-weight:650;margin:0}",
      ".wbv-card-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      /* 卡片内的次级分区标题（如「挂靠凭据集组」）：比卡片标题小一档，带语义图标。 */
      ".wbv-section-title{display:flex;align-items:center;gap:8px;font-size:13.5px;font-weight:600;margin:14px 0 7px}",
      ".wbv-section-title>svg{flex:none;color:var(--wb-accent)}",
      ".wbv-stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}",
      ".wbv-stat{display:flex;flex-direction:column;gap:3px;padding:12px 14px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface);min-width:0}",
      ".wbv-stat-label{display:flex;align-items:center;gap:6px;font-size:11px;font-weight:600;color:var(--wb-muted)}",
      ".wbv-stat-value{font-size:22px;font-weight:650;line-height:1.15;font-variant-numeric:tabular-nums}",
      ".wbv-stat-hint{font-size:11px;color:var(--wb-muted);line-height:1.4}",
      /* ---------- 表格 ---------- */
      ".wbv-table-wrap{max-width:100%;overflow:auto;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
      ".wbv-table-wrap:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbv-table{width:100%;border-collapse:collapse;font-size:12.5px}",
      ".wbv-table th{position:sticky;top:0;z-index:1;padding:9px 12px;text-align:left;white-space:nowrap;font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--wb-muted);background:var(--wb-surface);border-bottom:1px solid var(--wb-line)}",
      ".wbv-table td{padding:10px 12px;text-align:left;vertical-align:middle;border-bottom:1px solid var(--wb-line)}",
      ".wbv-table tbody tr:last-child td{border-bottom:none}",
      ".wbv-table tbody tr:hover{background:color-mix(in srgb,var(--wb-accent) 5%,transparent)}",
      ".wbv-table .wbv-right{text-align:right}",
      ".wbv-table td.wbv-table-empty{padding:26px 12px;text-align:center;color:var(--wb-muted)}",
      ".wbv-table code{font-size:11px;color:var(--wb-muted)}",
      ".wbv-table .wbv-actions{display:flex;align-items:center;gap:2px;justify-content:flex-end;flex-wrap:wrap}",
      ".wbv-table .wbv-cell-main{font-weight:600}",
      ".wbv-table .wbv-note-cell{max-width:220px;overflow-wrap:anywhere}",
      ".wbv-note-row{display:flex;align-items:center;gap:8px;margin-bottom:6px}",
      ".wbv-note-name{flex:none;max-width:38%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:13px;color:var(--wb-muted)}",
      ".wbv-note-row .wbv-input{flex:1;min-width:0}",
      ".wbv-table .wbv-cell-sub{font-size:11px;color:var(--wb-muted)}",
      /* ---------- 空态 ---------- */
      ".wbv-empty{padding:26px 16px;text-align:center;color:var(--wb-muted);font-size:12.5px;border:1px dashed var(--wb-border);border-radius:12px}",
      ".wbv-empty-card{display:flex;flex-direction:column;align-items:center;gap:8px;padding:28px 16px;text-align:center;border:1px dashed var(--wb-border);border-radius:12px;background:var(--wb-card)}",
      ".wbv-empty-icon{display:inline-flex;color:var(--wb-muted)}",
      ".wbv-empty-icon svg{display:block}",
      ".wbv-empty-title{font-size:14px;font-weight:600}",
      ".wbv-empty-actions{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:2px}",
      /* ---------- 弹层 ---------- */
      // 遮罩比之前更深并模糊背后内容：半透明主题下，背后凭据列表的文字不应可辨认。
      // 分阶段弹窗另有共享层 .wbctl-mask 兜底（见 lib/staged-dialog.cjs），这里让普通确认弹窗同一观感。
      ".wbv-modal{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;padding:18px;background:color-mix(in srgb,var(--wb-muted) 55%,transparent);backdrop-filter:blur(4px)}",
      ".wbv-modal-box{display:flex;flex-direction:column;gap:12px;width:min(540px,100%);max-height:88vh;padding:16px;border:1px solid var(--wb-border);border-radius:14px;background:var(--wb-card);box-shadow:0 18px 50px color-mix(in srgb,var(--wb-muted) 32%,transparent);outline:none}",
      ".wbv-modal-box:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbv-modal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}",
      ".wbv-modal-title{display:flex;align-items:center;gap:6px;margin:0;font-size:15px;font-weight:650;line-height:1.3}",
      ".wbv-modal-sub{margin:0;font-size:12px;color:var(--wb-muted);line-height:1.5}",
      ".wbv-modal-body{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto}",
      ".wbv-modal-foot{display:flex;align-items:center;justify-content:flex-end;gap:8px;flex-wrap:wrap;padding-top:2px}",
      ".wbv-modal-foot .wbv-grow{flex:1 1 auto}",
      /* ---------- 分栏、列表、标签 ---------- */
      ".wbv-split{display:grid;grid-template-columns:minmax(240px,.9fr) minmax(0,1.6fr);gap:12px;align-items:start}",
      ".wbv-list{display:flex;flex-direction:column;gap:6px;min-width:0;align-self:start;position:sticky;top:12px}",
      ".wbv-list>.wbv-search{flex:none;width:100%}",
      ".wbv-list-body{display:flex;flex-direction:column;gap:6px;min-height:0;overflow:auto;padding-right:4px;flex:1 1 auto}",
      ".wbv-list>.wbp-pager{flex:none;margin-top:auto}",
      ".wbv-item{display:flex;flex-direction:column;gap:3px;padding:9px 10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);cursor:pointer;text-align:left;color:inherit;font:inherit}",
      ".wbv-item:hover{border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border));background:color-mix(in srgb,var(--wb-accent) 5%,var(--wb-card))}",
      ".wbv-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbv-item.on{border-color:var(--wb-accent);box-shadow:inset 3px 0 0 var(--wb-accent)}",
      ".wbv-item:disabled{opacity:.55;cursor:not-allowed}",
      ".wbv-item-top{display:flex;align-items:center;gap:8px;min-width:0}",
      ".wbv-item-icon{flex:none;color:var(--wb-muted)}",
      ".wbv-item.on .wbv-item-icon{color:var(--wb-accent)}",
      ".wbv-item-title{font-weight:600;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbv-item-sub{font-size:11px;color:var(--wb-muted);line-height:1.4}",
      ".wbv-dot{display:inline-block;width:8px;height:8px;border-radius:50%;flex:none;background:var(--wb-accent)}",
      ".wbv-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wbv-chip{display:inline-flex;align-items:center;gap:5px;padding:2px 8px;border:1px solid var(--wb-border);border-radius:999px;background:var(--wb-surface);font-size:11px;line-height:1.6;max-width:100%}",
      ".wbv-chip>span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbv-pill{display:inline-flex;align-items:center;gap:4px;padding:1px 8px;border-radius:999px;font-size:11px;line-height:1.7;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:inherit;white-space:nowrap}",
      ".wbv-pill>svg{flex:none}",
      ".wbv-pill-text{min-width:0}",
      ".wbv-pill.ok{background:color-mix(in srgb,var(--wb-ok) 16%,transparent);color:var(--wb-ok)}",
      ".wbv-pill.warn{background:color-mix(in srgb,var(--wb-warn) 18%,transparent);color:var(--wb-warn)}",
      ".wbv-pill.bad{background:color-mix(in srgb,var(--wb-danger) 16%,transparent);color:var(--wb-danger)}",
      /* 凭据类型一色一类：八种类型各取一个色相，全部由主题 token 混出（不写死颜色）。
         文字色与 currentColor 混合，浅色/深色主题下都能保持对比度。
         注意：宿主对 .wbv-pill 还有一条通用规则（`.wb-root .wbv-pill{background:currentColor 5%;color:inherit}`，
         packages/shell/client/styles.cjs），它与这里的类选择器同特异度且后注入，会把类型底色和文字全部盖掉，
         只剩 inset 色环——这就是「颜色区分不明显」的根因。所以类型色规则一律挂在 `.wb-root` 下（0,3,0），
         稳压宿主的通用 pill 外观。 */
      ".wb-root .wbv-pill.k-password{--wb-kind:var(--wb-accent)}",
      ".wb-root .wbv-pill.k-account{--wb-kind:var(--dsw-alias-state-business-primary,color-mix(in srgb,var(--wb-accent) 45%,var(--wb-ok)))}",
      ".wb-root .wbv-pill.k-token{--wb-kind:var(--wb-ok)}",
      ".wb-root .wbv-pill.k-app_password{--wb-kind:color-mix(in srgb,var(--wb-ok) 55%,var(--wb-warn))}",
      ".wb-root .wbv-pill.k-phone{--wb-kind:var(--wb-warn)}",
      ".wb-root .wbv-pill.k-id_card{--wb-kind:var(--wb-danger)}",
      ".wb-root .wbv-pill.k-text{--wb-kind:color-mix(in srgb,var(--wb-accent) 55%,var(--wb-muted))}",
      ".wb-root .wbv-pill.k-other{--wb-kind:var(--wb-muted)}",
      ".wb-root .wbv-pill[class*=' k-']{background:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 18%,transparent);border-color:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 34%,var(--wb-border));color:color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 82%,currentColor);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--wb-kind,var(--wb-muted)) 22%,transparent)}",
      /* ---------- 明文与代码块 ---------- */
      // 文本类型可存整段多行内容：保留换行并允许滚动，复制口径不变（文案仍取纯文本）。
      ".wbv-secret{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:12.5px;white-space:pre-wrap;word-break:break-word;padding:10px 12px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);max-height:280px;overflow:auto}",
      ".wbv-code{font-family:ui-monospace,Menlo,Consolas,monospace;font-size:11px;white-space:pre-wrap;word-break:break-word;padding:10px;border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);max-height:320px;overflow:auto}",
      ".wbv-scroll{max-height:220px;overflow:auto;padding:8px;border:1px solid var(--wb-border);border-radius:9px}",
      /* ---------- 窄屏 ---------- */
      ":where([data-wb-lt900]) .wbv-split{grid-template-columns:1fr}:where([data-wb-lt900]) .wbv-list{position:static;max-height:none}:where([data-wb-lt900]) .wbv-list-body{overflow:visible}:where([data-wb-lt900]) .wbv-head{flex-direction:column;align-items:stretch}:where([data-wb-lt900]) .wbv-head-actions{justify-content:flex-start}:where([data-wb-lt900]) .wbv-toolbar>.wbv-search{flex:1 1 100%;width:100%}",
      /* 窄屏：凭据表只保留主列与操作列，类型、最近使用下放到详情；所属凭据集改在操作按钮的弹窗里看。 */
      ":where([data-wb-lt600]) .wbv-c-kind, :where([data-wb-lt600]) .wbv-c-used{display:none}:where([data-wb-lt600]) .wbv-table th, :where([data-wb-lt600]) .wbv-table td{padding:8px 9px}:where([data-wb-lt600]) .wbv-table td{overflow-wrap:anywhere}:where([data-wb-lt600]) .wbv-table .wbv-actions{flex-wrap:nowrap;gap:0}:where([data-wb-lt600]) .wbv-table .wbv-actions .wbv-btn{padding-left:6px;padding-right:6px;white-space:nowrap;font-size:12px}:where([data-wb-lt600]) /* \u540D\u79F0\u5217\u53EF\u4EE5\u6362\u884C\uFF0C\u4F46\u4E0D\u8981\u56E0\u4E3A\u64CD\u4F5C\u5217\u53D8\u5BBD\u88AB\u6324\u6210\u7AD6\u6392 */.wbv-cell-main{overflow-wrap:anywhere;min-width:88px}:where([data-wb-lt600]) .wbv-toolbar>.wbv-search{flex:1 1 100%;width:100%}:where([data-wb-lt600]) .wbv-form-grid{grid-template-columns:minmax(0,1fr)}:where([data-wb-lt600]) .wbv-stats{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}"
    ].concat(require_stepper().styles, require_staged_dialog().styles).concat(require_vault_lock().create({ prefix: "wbv" }).styles()).concat(require_filter_checklist_styles(), require_list_pager().styles).concat(require_client_base_styles().secretFieldStyles, require_icon_label().styles, require_switch().styles);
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

// packages/addons/vault/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/vault/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbv");
  }
});

// packages/addons/vault/client/ui/notice.cjs
var require_notice = __commonJS({
  "packages/addons/vault/client/ui/notice.cjs"(exports2, module2) {
    "use strict";
    var Icons = require_icons2();
    var GLYPHS2 = Icons.ICONS;
    var NOTICE_GLYPH = {
      info: "info",
      ok: "circle-check",
      warn: "triangle-alert",
      error: "circle-alert"
    };
    function Notice(props) {
      var h = props.h;
      var text = props.text || props.children;
      if (!text) return null;
      var kind = NOTICE_GLYPH[props.kind] ? props.kind : "info";
      var Glyph = GLYPHS2[NOTICE_GLYPH[kind]];
      return h(
        "div",
        { className: "wbv-notice " + kind, role: kind === "error" ? "alert" : "status" },
        h(Glyph, { size: Icons.SIZES.inline, "aria-hidden": true, focusable: false }),
        h("span", { className: "wbv-notice-text" }, text)
      );
    }
    module2.exports = { Notice, NOTICE_GLYPH };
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

// packages/addons/vault/client/ui/page.cjs
var require_page = __commonJS({
  "packages/addons/vault/client/ui/page.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var Icons = require_icons2();
    function PageHead(props) {
      var h = props.h;
      var hasTitleRow = !!(props.title || props.count || props.pill);
      var main = hasTitleRow || props.sub ? h(
        "div",
        { className: "wbv-head-main" },
        hasTitleRow ? h(
          "div",
          { className: "wbv-title-row" },
          props.title ? h("h2", { className: "wbv-title" }, props.title) : null,
          props.count ? h("span", { className: "wbv-count" }, props.count) : null,
          props.pill || null
        ) : null,
        props.sub ? h("p", { className: "wbv-sub" }, props.sub) : null
      ) : null;
      var actions = props.actions ? h("div", { className: "wbv-head-actions" }, props.actions) : null;
      if (!main && !actions) return null;
      return h("div", { className: "wbv-head" }, main, actions);
    }
    function Toolbar(props) {
      var h = props.h;
      return h("div", { className: "wbv-toolbar" }, props.children);
    }
    function Card(props) {
      var h = props.h;
      var Icon2 = props.icon;
      return h(
        "section",
        { className: "wbv-card" + (props.className ? " " + props.className : "") },
        props.title || props.actions ? h(
          "div",
          { className: "wbv-card-head" },
          props.title ? h(
            "h3",
            { className: "wbv-card-title" },
            Icon2 ? [h(Icon2, { size: Icons.SIZES.card, "aria-hidden": true, focusable: false }), props.title] : props.title
          ) : h("span", null),
          props.actions ? h("div", { className: "wbv-card-actions" }, props.actions) : null
        ) : null,
        props.children
      );
    }
    function Stat(props) {
      var h = props.h;
      var Icon2 = props.icon;
      return h(
        "div",
        { className: "wbv-stat" },
        h(
          "div",
          { className: "wbv-stat-label" },
          Icon2 ? [h(Icon2, { size: Icons.SIZES.inline, "aria-hidden": true, focusable: false }), props.label] : props.label
        ),
        h("div", { className: "wbv-stat-value" }, props.value),
        props.hint ? h("div", { className: "wbv-stat-hint" }, props.hint) : null
      );
    }
    function EmptyState(props) {
      var h = props.h;
      var Icon2 = props.icon;
      return h(
        "div",
        { className: "wbv-empty-card" },
        Icon2 ? h("span", { className: "wbv-empty-icon" }, h(Icon2, { size: Icons.SIZES.empty, strokeWidth: 1.6, "aria-hidden": true, focusable: false })) : null,
        props.title ? h("div", { className: "wbv-empty-title" }, props.title) : null,
        props.hint ? h("div", { className: "wbv-muted" }, props.hint) : null,
        props.children ? h("div", { className: "wbv-empty-actions" }, props.children) : null
      );
    }
    function DataTable(props) {
      var h = props.h;
      var cols = props.columns || [];
      var rows = props.rows || [];
      return h(
        "div",
        { className: "wbv-table-wrap", role: "region", "aria-label": props.label || "\u6570\u636E\u8868", tabIndex: 0 },
        h(
          "table",
          { className: "wbv-table" },
          h(
            "thead",
            null,
            h(
              "tr",
              null,
              cols.map(function(c) {
                return h(
                  "th",
                  {
                    key: c.key,
                    scope: "col",
                    className: [c.align === "right" ? "wbv-right" : "", c.className || ""].filter(Boolean).join(" ") || void 0,
                    style: c.width ? { width: c.width } : null
                  },
                  c.label
                );
              })
            )
          ),
          h(
            "tbody",
            null,
            rows.length ? rows.map(function(row, i) {
              return props.renderRow(row, i);
            }) : h("tr", null, h("td", { className: "wbv-table-empty", colSpan: cols.length || 1 }, props.empty || "\u6682\u65E0\u6570\u636E"))
          )
        )
      );
    }
    function control(tag) {
      return function Control(props) {
        var h = props.h;
        var rest = {};
        for (var k in props) {
          if (k !== "h" && k !== "className") rest[k] = props[k];
        }
        rest.className = ("wbv-" + tag + " " + (props.className || "")).trim();
        return h(tag, rest);
      };
    }
    module2.exports = {
      PageHead,
      Toolbar,
      Card,
      Stat,
      EmptyState,
      DataTable,
      Input: control("input"),
      // 下拉一律走共享控件；这里保留「h 由调用方传入」的既有签名，只把弹层换成主题内绘制。
      Select: function VaultSelect(props) {
        var h = props.h;
        var rest = {};
        for (var k in props) if (k !== "h" && k !== "className") rest[k] = props[k];
        rest.className = "wbdd-trigger wbv-select" + (props.className ? " " + props.className : "");
        return h(DS.Select, rest);
      },
      Textarea: control("textarea")
    };
  }
});

// packages/addons/vault/client/ui/dialog.cjs
var require_dialog = __commonJS({
  "packages/addons/vault/client/ui/dialog.cjs"(exports2, module2) {
    "use strict";
    var createOverlay = require_overlay();
    var stagedFactory = require_staged_dialog();
    var Icons = require_icons2();
    var GLYPHS2 = Icons.ICONS;
    var Dialog = createOverlay({
      tag: "div",
      maskClass: "wbv-modal",
      dialogClass: "wbv-modal-box",
      ariaLabelledByOf: function(props) {
        return props.titleId || null;
      },
      header: function(props) {
        var h = props.h;
        if (!props.title && !props.onClose) return null;
        var Close = GLYPHS2["x"];
        return h(
          "div",
          { className: "wbv-modal-head" },
          props.title ? h(
            "h3",
            { className: "wbv-modal-title", id: props.titleId },
            // 标题文字保持为唯一子节点（有图标时放进数组），读屏与文本断言都能拿到标题原文。
            props.icon && GLYPHS2[props.icon] ? [
              h(GLYPHS2[props.icon], { size: Icons.SIZES.card, "aria-hidden": true, focusable: false }),
              h("span", { className: "wbv-modal-title-text" }, props.title)
            ] : props.title
          ) : h("span", null),
          props.onClose ? h(
            "button",
            {
              type: "button",
              className: "wbv-icon-btn",
              "aria-label": props.closeLabel || "\u5173\u95ED",
              title: props.closeLabel || "\u5173\u95ED",
              disabled: props.busy,
              onClick: props.onClose
            },
            Close ? h(Close, { size: Icons.SIZES.inline, strokeWidth: 2, "aria-hidden": true, focusable: false }) : "\xD7"
          ) : null
        );
      }
    });
    function ConfirmDialog(props) {
      var h = props.h;
      return h(
        Dialog,
        {
          h,
          React: props.React,
          title: props.title || "\u8BF7\u786E\u8BA4",
          titleId: props.titleId || "wbv-confirm-title",
          icon: props.icon || (props.primary ? "" : "triangle-alert"),
          onClose: props.busy ? null : props.onCancel,
          closeOnEscape: !props.busy,
          closeOnMask: !props.busy,
          busy: props.busy
        },
        props.message ? h("p", { className: "wbv-modal-sub" }, props.message) : null,
        props.children ? h("div", { className: "wbv-modal-body" }, props.children) : null,
        h(
          "div",
          { className: "wbv-modal-foot" },
          h("button", { type: "button", className: "wbv-btn", disabled: props.busy, onClick: props.onCancel }, props.cancelText || "\u53D6\u6D88"),
          h(
            "button",
            {
              type: "button",
              className: "wbv-btn " + (props.primary ? "primary" : "danger"),
              disabled: props.busy,
              onClick: props.onConfirm
            },
            props.busy ? props.busyText || "\u5904\u7406\u4E2D\u2026" : props.confirmText || "\u786E\u8BA4"
          )
        )
      );
    }
    var FormDialog = stagedFactory.createStagedDialog({
      tag: "div",
      maskClass: "wbv-modal",
      dialogClass: "wbv-modal-box",
      displayName: "VaultFormDialog",
      ariaLabelledByOf: function(props) {
        return props.titleId || null;
      },
      header: function(props) {
        var h = props.h;
        if (!props.title && !props.onClose) return null;
        var Close = GLYPHS2["x"];
        return h(
          "div",
          { className: "wbv-modal-head" },
          props.title ? h(
            "h3",
            { className: "wbv-modal-title", id: props.titleId },
            // 标题文字保持为唯一子节点（有图标时放进数组），读屏与文本断言都能拿到标题原文。
            props.icon && GLYPHS2[props.icon] ? [
              h(GLYPHS2[props.icon], { size: Icons.SIZES.card, "aria-hidden": true, focusable: false }),
              h("span", { className: "wbv-modal-title-text" }, props.title)
            ] : props.title
          ) : h("span", null),
          props.onClose ? h(
            "button",
            {
              type: "button",
              className: "wbv-icon-btn",
              "aria-label": props.closeLabel || "\u5173\u95ED",
              title: props.closeLabel || "\u5173\u95ED",
              disabled: !!props.submitting,
              onClick: props.onClose
            },
            Close ? h(Close, { size: Icons.SIZES.inline, strokeWidth: 2, "aria-hidden": true, focusable: false }) : "\xD7"
          ) : null
        );
      },
      closeOnEscape: function(props) {
        return !props.submitting;
      },
      closeOnMask: function(props) {
        return !props.submitting;
      }
    });
    module2.exports = { Dialog, ConfirmDialog, FormDialog };
  }
});

// packages/addons/lib/filter-checklist.cjs
var require_filter_checklist = __commonJS({
  "packages/addons/lib/filter-checklist.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var NEAR = 24;
    function nearBottom(el, threshold) {
      if (!el) return false;
      var gap = Number(threshold);
      if (!isFinite(gap) || gap < 0) gap = NEAR;
      return el.scrollTop + el.clientHeight >= el.scrollHeight - gap;
    }
    function FilterChecklist(props) {
      var items = props.items || [];
      var selected = props.selected || [];
      var disabled = props.disabled === true;
      var loading = props.loading === true;
      var hasMore = props.hasMore === true;
      var query = props.query || "";
      var total = typeof props.total === "number" ? props.total : items.length;
      var title = props.title || "\u5168\u90E8";
      var selectedText = props.selectedText || "\u5DF2\u9009";
      var clearText = props.clearText || "\u6E05\u7A7A";
      var searchPlaceholder = props.searchPlaceholder || "\u641C\u7D22";
      var emptyText = props.emptyText || "\u6682\u65E0\u6570\u636E";
      var noMatchText = props.noMatchText || "\u6CA1\u6709\u5339\u914D\u9879";
      var loadingText = props.loadingText || "\u52A0\u8F7D\u4E2D\u2026";
      var noMoreText = typeof props.noMoreText === "string" ? props.noMoreText : "\u6CA1\u6709\u66F4\u591A";
      var onToggle = props.onToggle || function() {
      };
      var onQuery = props.onQuery || function() {
      };
      var onLoadMore = props.onLoadMore;
      var onClear = props.onClear || function() {
      };
      var onSelectAll = typeof props.onSelectAll === "function" ? props.onSelectAll : null;
      var selectAllText = props.selectAllText || "\u5168\u9009";
      var single = props.mode === "single";
      var disabledIds = Array.isArray(props.disabledIds) ? props.disabledIds.map(String) : [];
      var hideClear = props.hideClear === true;
      var selectedSuffix = props.selectedSuffix || "";
      var rowDisabled = function(id) {
        return disabled || disabledIds.indexOf(String(id)) >= 0;
      };
      var onPick = typeof props.onPick === "function" ? props.onPick : onToggle;
      function toggle(id) {
        if (disabled) return;
        onToggle(id);
      }
      function scroll(e) {
        if (disabled || loading || !hasMore || !onLoadMore) return;
        if (nearBottom(e.currentTarget)) onLoadMore();
      }
      var head = h(
        "div",
        { className: "wbck-head" },
        h("span", { className: "wbck-grow" }, title + (total ? " \xB7 " + total : "")),
        !single && selected.length ? h("span", { className: "wbck-sel" }, selectedText + " " + selected.length + selectedSuffix) : null,
        !single && onSelectAll ? h("button", {
          type: "button",
          className: "wbck-all",
          title: selectAllText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onSelectAll();
          }
        }, selectAllText) : null,
        !single && !hideClear && (selected.length || query) ? h("button", {
          type: "button",
          className: "wbck-clear",
          title: clearText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onClear();
          }
        }, clearText) : null
      );
      var body;
      if (!items.length) {
        body = h("div", { className: "wbck-note", role: "status" }, loading ? loadingText : query ? noMatchText : emptyText);
      } else {
        body = items.map(function(x) {
          var on = selected.indexOf(String(x.id)) >= 0;
          if (single) {
            return h(
              "button",
              {
                key: x.id,
                type: "button",
                role: "radio",
                "aria-checked": on ? "true" : "false",
                className: "wbck-opt" + (on ? " is-on" : ""),
                disabled,
                onClick: function() {
                  if (disabled) return;
                  onPick(x.id);
                }
              },
              h("span", { className: "wbck-nm", title: x.name }, x.name),
              x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null
            );
          }
          return h(
            "label",
            { key: x.id, className: "wbck-opt" + (on ? " is-on" : "") },
            h("input", {
              type: "checkbox",
              checked: on,
              disabled: rowDisabled(x.id),
              onChange: function() {
                toggle(x.id);
              }
            }),
            x.dot ? h("span", {
              className: "wbck-dot",
              style: { background: x.dot },
              "aria-hidden": "true"
            }) : null,
            h("span", { className: "wbck-nm", title: x.name }, x.name),
            x.meta ? h("span", { className: "wbck-meta" }, x.meta) : null
          );
        });
        var more = loading ? loadingText : hasMore ? "" : noMoreText;
        if (more) body = body.concat([h("div", { key: "__more", className: "wbck-more", role: "status" }, more)]);
      }
      return h(
        "div",
        { className: "wbck", "data-role": "checklist" },
        h(
          "div",
          { className: "wbck-search" },
          h("input", {
            type: "search",
            autoFocus: props.autoFocus !== false,
            className: "wbck-input",
            placeholder: searchPlaceholder,
            "aria-label": searchPlaceholder,
            value: query,
            disabled,
            onChange: function(e) {
              onQuery(e.target.value);
            }
          })
        ),
        props.beforeHead || null,
        head,
        h("div", {
          className: "wbck-list",
          onScroll: scroll,
          role: single ? "radiogroup" : void 0,
          "aria-label": single ? props.groupLabel || searchPlaceholder : void 0,
          "aria-busy": loading ? "true" : "false"
        }, body)
      );
    }
    module2.exports = FilterChecklist;
    module2.exports.nearBottom = nearBottom;
  }
});

// packages/addons/vault/client/views/slot-bind-site-groups.cjs
var require_slot_bind_site_groups = __commonJS({
  "packages/addons/vault/client/views/slot-bind-site-groups.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var N = require_notice();
    var IconsSizes = require_icons2().SIZES;
    var Page = require_page();
    var Dialog = require_dialog().Dialog;
    var FilterChecklist = require_filter_checklist();
    var GLYPHS2 = require_icons2().ICONS;
    var KIND = "site";
    module2.exports = function createSlotBindSiteGroups(deps) {
      var React = deps.React;
      var h = deps.h;
      var injectCss = typeof deps.injectCss === "function" ? deps.injectCss : function() {
      };
      var Key = GLYPHS2["key-round"];
      return function SlotBindSiteGroups(props) {
        React.useEffect(function() {
          injectCss();
        }, []);
        var api = props.api;
        var item = props.item || null;
        var en = props.lang === "en";
        var openS = React.useState(false);
        var stateS = React.useState({ loading: false, groups: [], bound: {}, error: "" });
        var busyS = React.useState("");
        var queryS = React.useState("");
        if (!item || item.kind !== KIND || !item.id) return null;
        function load() {
          stateS[1](function(old) {
            return Object.assign({}, old, { loading: true, error: "" });
          });
          Promise.all([
            C.call(api, "vault.groupList"),
            C.call(api, "vault.bindingsOf", { subjectType: KIND, subjectId: item.id })
          ]).then(function(r) {
            var bound = {};
            (r[1] && r[1].items || []).forEach(function(b) {
              bound[String(b.groupId)] = true;
            });
            stateS[1]({ loading: false, groups: r[0] && r[0].items || [], bound, error: "" });
          }).catch(function(e) {
            stateS[1]({ loading: false, groups: [], bound: {}, error: C.errText(e) });
          });
        }
        function openDialog() {
          queryS[1]("");
          openS[1](true);
          load();
        }
        function toggle(group) {
          var id = String(group.id);
          var on = !!stateS[0].bound[id];
          busyS[1](id);
          var action = on ? C.call(api, "vault.unbind", { subjectType: KIND, subjectId: item.id, groupId: id }) : C.call(api, "vault.bind", { subjectType: KIND, subjectId: item.id, groupId: id });
          action.then(function() {
            stateS[1](function(old) {
              var bound = Object.assign({}, old.bound);
              if (on) delete bound[id];
              else bound[id] = true;
              return Object.assign({}, old, { bound, error: "" });
            });
          }).catch(function(e) {
            stateS[1](function(old) {
              return Object.assign({}, old, { error: C.errText(e) });
            });
          }).then(function() {
            busyS[1]("");
          });
        }
        var state = stateS[0];
        var title = String(item.title || item.id);
        var q = String(queryS[0] || "").trim().toLowerCase();
        var selectedIds = Object.keys(state.bound);
        var items = state.groups.filter(function(group) {
          return !q || String(group.name || "").toLowerCase().indexOf(q) >= 0;
        }).map(function(group) {
          return {
            id: String(group.id),
            name: String(group.name || group.id),
            meta: (group.secretCount || 0) + (en ? " secrets" : " \u6761\u51ED\u636E"),
            // 只有凭据集组确实带了自定义颜色才画点；默认 accent 不画，否则一片同色点纯噪声。
            dot: group.color ? String(group.color) : ""
          };
        });
        var body;
        if (state.loading) {
          body = h(C.Empty, { h, text: en ? "Loading\u2026" : "\u8BFB\u53D6\u4E2D\u2026" });
        } else if (!state.groups.length) {
          body = h(Page.EmptyState, {
            h,
            title: en ? "No credential groups yet" : "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6\u7EC4",
            hint: en ? "Create one in the vault's Groups page, then come back to link this site." : "\u5148\u5230\u4FDD\u9669\u7BB1\u300C\u51ED\u636E\u96C6\u7EC4\u300D\u65B0\u5EFA\u51ED\u636E\u96C6\u7EC4\uFF0C\u518D\u56DE\u8FD9\u91CC\u5173\u8054\u672C\u7AD9\u70B9\u3002"
          });
        } else {
          body = h(FilterChecklist, {
            items,
            selected: selectedIds,
            title: en ? "All groups" : "\u5168\u90E8\u51ED\u636E\u96C6\u7EC4",
            total: state.groups.length,
            selectedText: en ? "Selected" : "\u5DF2\u9009",
            selectedSuffix: en ? " groups" : " \u4E2A\u51ED\u636E\u96C6\u7EC4",
            hideClear: true,
            disabledIds: busyS[0] ? [busyS[0]] : [],
            query: queryS[0],
            onQuery: function(next) {
              queryS[1](next);
            },
            onToggle: function(id) {
              var group = state.groups.filter(function(g) {
                return String(g.id) === String(id);
              })[0];
              if (group) toggle(group);
            },
            searchPlaceholder: en ? "Search group name" : "\u641C\u7D22\u51ED\u636E\u96C6\u7EC4\u540D",
            emptyText: en ? "No groups" : "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6\u7EC4",
            noMatchText: en ? "No matching groups" : "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E\u96C6\u7EC4",
            noMoreText: "",
            autoFocus: true
          });
        }
        return h(
          React.Fragment,
          null,
          h(
            C.Btn,
            {
              h,
              title: en ? "Credential groups" : "\u51ED\u636E\u96C6\u7EC4",
              "aria-label": en ? "Credential groups" : "\u51ED\u636E\u96C6\u7EC4",
              className: "wbv-slot-icon",
              onClick: openDialog
            },
            Key ? h(Key, { size: IconsSizes.inline, strokeWidth: 2, "aria-hidden": "true" }) : null
          ),
          openS[0] ? h(
            Dialog,
            {
              h,
              React,
              title: (en ? "Credential groups \xB7 " : "\u51ED\u636E\u96C6\u7EC4 \xB7 ") + title,
              titleId: "wbv-site-groups-title",
              onClose: function() {
                openS[1](false);
              }
            },
            h(
              "div",
              { className: "wbv-modal-body" },
              h(
                "p",
                { className: "wbv-modal-sub" },
                en ? "Checked means linked; unchecking removes the link. Only vault_binding changes, credentials stay untouched." : "\u52FE\u9009\u5373\u5173\u8054\u5230\u8BE5\u51ED\u636E\u96C6\u7EC4\uFF0C\u53D6\u6D88\u52FE\u9009\u5373\u89E3\u9664\uFF1B\u53EA\u6539\u5173\u8054\uFF0C\u4E0D\u52A8\u51ED\u636E\u4E0E\u51ED\u636E\u96C6\u3002"
              ),
              h(N.Notice, { h, kind: "error", text: state.error }),
              body
            ),
            h(
              "div",
              { className: "wbv-modal-foot" },
              h(
                "span",
                { className: "wbv-muted wbv-grow" },
                en ? "Mapping is owned by the vault." : "\u5173\u8054\u7531\u4FDD\u9669\u7BB1\u7EF4\u62A4\uFF0C\u7AD9\u70B9\u8FD9\u91CC\u53EA\u662F\u5165\u53E3\u3002"
              ),
              h(C.Btn, { h, onClick: function() {
                openS[1](false);
              } }, en ? "Close" : "\u5173\u95ED")
            )
          ) : null
        );
      };
    };
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs
var eye_off_exports = {};
__export(eye_off_exports, {
  __iconData: () => __iconData38,
  default: () => EyeOff
});
var __iconData38, EyeOff;
var init_eye_off = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs"() {
    init_createLucideIcon();
    __iconData38 = {
      name: "eye-off",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
            key: "ct8e1f"
          }
        ],
        ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
        [
          "path",
          {
            d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
            key: "13bj9a"
          }
        ],
        ["path", { d: "m2 2 20 20", key: "1ooewy" }]
      ]
    };
    __iconData38.node;
    EyeOff = createLucideIcon(__iconData38);
  }
});

// packages/addons/lib/secret-field.cjs
var require_secret_field = __commonJS({
  "packages/addons/lib/secret-field.cjs"(exports2, module2) {
    "use strict";
    var Eye2 = (init_eye(), __toCommonJS(eye_exports)).default;
    var EyeOff2 = (init_eye_off(), __toCommonJS(eye_off_exports)).default;
    function SecretField(props) {
      var h = props.h;
      var show = Boolean(props.show);
      var label = show ? props.hideLabel || "\u9690\u85CF\u660E\u6587" : props.showLabel || "\u663E\u793A\u660E\u6587";
      var Ico = show ? EyeOff2 : Eye2;
      function toggle(e) {
        e.preventDefault();
        e.stopPropagation();
        var box = e.currentTarget && e.currentTarget.parentNode;
        if (props.onToggle) props.onToggle();
        var input = box && box.querySelector ? box.querySelector("input, textarea") : null;
        if (!input || !input.focus) return;
        input.focus();
        var end = String(input.value == null ? "" : input.value).length;
        if (input.setSelectionRange) {
          try {
            input.setSelectionRange(end, end);
          } catch (err) {
          }
        }
      }
      var shared = {
        className: props.inputClassName || void 0,
        id: props.id || void 0,
        name: props.name || void 0,
        autoComplete: props.autoComplete || "new-password",
        autoFocus: props.autoFocus ? true : void 0,
        spellCheck: false,
        disabled: props.disabled ? true : void 0,
        readOnly: props.readOnly ? true : void 0,
        "aria-label": props.ariaLabel || void 0,
        value: props.value == null ? "" : props.value,
        placeholder: props.placeholder || void 0,
        onChange: function(e) {
          if (props.onChange) props.onChange(e.target.value);
        },
        onKeyDown: props.onKeyDown || void 0
      };
      var control = props.multiline ? h("textarea", Object.assign({ rows: props.rows || 6 }, shared)) : h("input", Object.assign({ type: show ? "text" : "password" }, shared));
      return h(
        "div",
        { className: "wb-secret-field" + (props.className ? " " + props.className : "") },
        control,
        h("button", {
          type: "button",
          className: "wb-eye",
          title: label,
          "aria-label": label,
          "aria-pressed": show ? "true" : "false",
          tabIndex: props.disabled ? -1 : void 0,
          onClick: toggle
        }, h(Ico, { size: 15, strokeWidth: 2, "aria-hidden": "true" }))
      );
    }
    module2.exports = SecretField;
  }
});

// packages/addons/vault/client/ui/reset-guide.cjs
var require_reset_guide = __commonJS({
  "packages/addons/vault/client/ui/reset-guide.cjs"(exports2, module2) {
    "use strict";
    var Dialog = require_dialog().Dialog;
    var N = require_notice();
    var SecretField = require_secret_field();
    var SW = require_switch();
    var PHRASE = "\u91CD\u7F6E\u4FDD\u9669\u7BB1";
    module2.exports = function ResetGuide(props) {
      var h = props.h;
      var C = props.C;
      var api = props.api;
      var React = props.React;
      var onDone = props.onDone || function() {
      };
      var openS = React.useState(false);
      var passS = React.useState("");
      var pass2S = React.useState("");
      var phraseS = React.useState("");
      var clearS = React.useState(true);
      var showS = React.useState(false);
      var show2S = React.useState(false);
      var busyS = React.useState(false);
      var msgS = React.useState("");
      var ready = !busyS[0] && phraseS[0].trim() === PHRASE && passS[0].length >= 12 && passS[0] === pass2S[0];
      function start() {
        passS[1]("");
        pass2S[1]("");
        phraseS[1]("");
        msgS[1]("");
        openS[1](true);
      }
      function close() {
        if (busyS[0]) return;
        openS[1](false);
      }
      function submit() {
        if (busyS[0]) return;
        if (phraseS[0].trim() !== PHRASE) return msgS[1]("\u8BF7\u624B\u8F93\u786E\u8BA4\u77ED\u8BED\u300C" + PHRASE + "\u300D");
        if (passS[0].length < 12) return msgS[1]("\u65B0\u53E3\u4EE4\u81F3\u5C11 12 \u4E2A\u5B57\u7B26");
        if (passS[0] !== pass2S[0]) return msgS[1]("\u4E24\u6B21\u8F93\u5165\u7684\u65B0\u53E3\u4EE4\u4E0D\u4E00\u81F4");
        busyS[1](true);
        msgS[1]("");
        C.call(api, "vault.reset", { confirm: PHRASE, passphrase: passS[0], keepSecrets: !clearS[0] }).then(function() {
          busyS[1](false);
          openS[1](false);
          passS[1]("");
          pass2S[1]("");
          phraseS[1]("");
          onDone();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      var hint = h(
        "p",
        { className: "wbv-muted wbv-reset-hint" },
        "\u5FD8\u8BB0\u4E3B\u53E3\u4EE4\u540E\uFF0C\u5DF2\u4FDD\u5B58\u7684\u51ED\u636E\u65E0\u6CD5\u518D\u89E3\u5BC6\u3002",
        // 入口写文字而不是「图标 + 长文案」：共享 iconLabel 在按钮里会把长文案视觉隐藏，
        // 只剩一个钥匙图标，用户根本不知道这里能重建。
        h(C.Btn, { h, kind: "ghost", className: "wbv-forgot", onClick: start, title: "\u5FD8\u8BB0\u4E3B\u53E3\u4EE4\uFF1F" }, "\u5FD8\u8BB0\u4E3B\u53E3\u4EE4\uFF1F")
      );
      var dialog = !openS[0] ? null : h(
        Dialog,
        {
          h,
          React,
          title: "\u91CD\u5EFA\u4FDD\u9669\u7BB1",
          titleId: "wbv-reset-title",
          icon: "shield-alert",
          busy: busyS[0],
          onClose: close
        },
        h(N.Notice, {
          h,
          kind: "warn",
          text: "\u8FD9\u4F1A\u66F4\u6362\u4E3B\u53E3\u4EE4\u5E76\u91CD\u5EFA\u672C\u673A\u4FDD\u9669\u7BB1\uFF1A\u6CA1\u6709\u5BFC\u51FA\u3001\u6CA1\u6709\u6062\u590D\u7801\uFF1B\u662F\u5426\u540C\u65F6\u6E05\u7A7A\u5DF2\u4FDD\u5B58\u7684\u51ED\u636E\u7531\u4F60\u4E0B\u9762\u7684\u52FE\u9009\u51B3\u5B9A\u3002"
        }),
        h(
          "ul",
          { className: "wbv-guide" },
          h("li", null, "\u65E7\u5BC6\u6587\u7528\u65E7\u4E3B\u53E3\u4EE4\u5305\u88F9\uFF0C\u5FD8\u8BB0\u53E3\u4EE4\u5C31\u518D\u4E5F\u89E3\u4E0D\u5F00\u2014\u2014\u91CD\u5EFA\u53EA\u662F\u7ED9\u4F60\u4E00\u6761\u91CD\u65B0\u5F00\u59CB\u7684\u8DEF\u3002"),
          h("li", null, "\u6E05\u7A7A\u53EA\u9488\u5BF9\u8FD9\u4E2A\u4FDD\u9669\u7BB1\u7684\u51ED\u636E\u3001\u51ED\u636E\u96C6\u4E0E\u51ED\u636E\u96C6\u7EC4\uFF0C\u5176\u5B83\u6A21\u5757\u7684\u6570\u636E\u4E0D\u53D7\u5F71\u54CD\u3002"),
          h("li", null, "\u91CD\u5EFA\u540E\u7ACB\u523B\u751F\u6548\uFF1A\u672C\u673A\u76F4\u63A5\u5C31\u662F\u5DF2\u89E3\u9501\u7684\u7A7A\u4FDD\u9669\u7BB1\uFF0C\u53EF\u4EE5\u9A6C\u4E0A\u5F55\u5165\u65B0\u51ED\u636E\u3002")
        ),
        h(
          "div",
          { className: "wbv-form-grid" },
          h(
            C.Field,
            { h, label: "\u65B0\u4E3B\u53E3\u4EE4\uFF08\u81F3\u5C11 12 \u4F4D\uFF09", hint: "\u7528\u4E8E\u6D3E\u751F\u65B0\u5BC6\u94A5\uFF0C\u8BF7\u81EA\u884C\u59A5\u5584\u4FDD\u5B58" },
            h(SecretField, {
              h,
              autoComplete: "new-password",
              ariaLabel: "\u65B0\u4E3B\u53E3\u4EE4",
              value: passS[0],
              show: showS[0],
              onChange: passS[1],
              onToggle: function() {
                showS[1](!showS[0]);
              }
            })
          ),
          h(
            C.Field,
            { h, label: "\u786E\u8BA4\u65B0\u4E3B\u53E3\u4EE4" },
            h(SecretField, {
              h,
              autoComplete: "new-password",
              ariaLabel: "\u786E\u8BA4\u65B0\u4E3B\u53E3\u4EE4",
              value: pass2S[0],
              show: show2S[0],
              onChange: pass2S[1],
              onToggle: function() {
                show2S[1](!show2S[0]);
              }
            })
          ),
          h(
            C.Field,
            {
              h,
              label: "\u65E7\u51ED\u636E\u600E\u4E48\u5904\u7406",
              hint: clearS[0] ? "\u91CD\u5EFA\u540E\u65E7\u51ED\u636E\u5168\u90E8\u6E05\u7A7A\uFF0C\u4E91\u7AEF\u4E5F\u4F1A\u8DDF\u7740\u5220\u6389\u3002\u82E5\u65B0\u53E3\u4EE4\u6B63\u597D\u8FD8\u80FD\u89E3\u5F00\u539F\u6709\u94A5\u5319\uFF0C\u5219\u7167\u5E38\u4FDD\u7559\u3001\u5185\u5BB9\u53EF\u8BFB\u3002" : "\u65E7\u51ED\u636E\u4E00\u884C\u4E0D\u52A8\uFF1B\u82E5\u65B0\u53E3\u4EE4\u80FD\u89E3\u5F00\u539F\u6709\u94A5\u5319\u5C31\u7167\u5E38\u663E\u793A\uFF0C\u89E3\u4E0D\u5F00\u5219\u6682\u65F6\u8BFB\u4E0D\u51FA\u660E\u6587\u3002"
            },
            h(SW.Switch, {
              h,
              checked: clearS[0],
              label: "\u540C\u65F6\u6E05\u7A7A\u91CD\u5EFA\u524D\u7684\u65E7\u51ED\u636E",
              ariaLabel: "\u540C\u65F6\u6E05\u7A7A\u91CD\u5EFA\u524D\u7684\u65E7\u51ED\u636E",
              onChange: function(next) {
                clearS[1](next);
              }
            })
          ),
          h(
            C.Field,
            { h, label: "\u786E\u8BA4\u77ED\u8BED", hint: "\u624B\u8F93\u300C" + PHRASE + "\u300D\u4EE5\u786E\u8BA4\u4F60\u7406\u89E3\u540E\u679C" },
            h("input", {
              className: "wbv-input",
              type: "text",
              autoComplete: "off",
              "aria-label": "\u786E\u8BA4\u77ED\u8BED",
              placeholder: PHRASE,
              value: phraseS[0],
              onChange: function(e) {
                phraseS[1](e.target.value);
              }
            })
          )
        ),
        h(N.Notice, { h, kind: "error", text: msgS[0] }),
        h(
          "div",
          { className: "wbv-modal-foot" },
          h("span", { className: "wbv-grow wbv-muted" }, "\u6309\u94AE\u8981\u7B49\u4E09\u4E2A\u8F93\u5165\u6846\u90FD\u586B\u5BF9\u624D\u4F1A\u53D8\u53EF\u7528\u3002"),
          h(C.Btn, { h, disabled: busyS[0], onClick: close }, "\u53D6\u6D88"),
          // 破坏性按钮直接写文字：共享 iconLabel 在按钮里会把长文案视觉隐藏，
          // 只剩一个图标的小方块，既看不出要做什么，也容易误点。
          h(
            C.Btn,
            { h, kind: "danger", disabled: !ready, onClick: submit },
            busyS[0] ? "\u91CD\u5EFA\u4E2D\u2026" : "\u91CD\u5EFA\u4FDD\u9669\u7BB1"
          )
        )
      );
      return h("div", { className: "wbv-reset" }, hint, dialog);
    };
  }
});

// packages/addons/lib/client/query.cjs
var require_query = __commonJS({
  "packages/addons/lib/client/query.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var DEFAULT_STALE_TIME = 0;
    var DEFAULT_THROTTLE = 80;
    var DEFAULT_MAX_ENTRIES = 200;
    function stableStringify(value) {
      var seen = [];
      function walk(node) {
        if (node === void 0) return "undefined";
        if (node === null) return "null";
        var type = typeof node;
        if (type === "function") return "[function]";
        if (type === "number" || type === "boolean") return String(node);
        if (type === "bigint") return node.toString() + "n";
        if (type === "string") return JSON.stringify(node);
        if (type !== "object") return JSON.stringify(String(node));
        if (seen.indexOf(node) >= 0) return "[circular]";
        seen.push(node);
        var out;
        if (Array.isArray(node)) {
          out = "[" + node.map(walk).join(",") + "]";
        } else {
          var keys = Object.keys(node).sort();
          out = "{" + keys.map(function(k) {
            return JSON.stringify(k) + ":" + walk(node[k]);
          }).join(",") + "}";
        }
        seen.pop();
        return out;
      }
      return walk(value);
    }
    function makeKey(domain, action, args) {
      return String(domain || "-") + "::" + String(action || "-") + "::" + stableStringify(args || {});
    }
    function unwrapResult(response, domain, action) {
      if (response && response.ok === false) {
        var message = response.error || response.message || "\u670D\u52A1\u7AEF\u62D2\u7EDD\u4E86\u8FD9\u6B21\u8C03\u7528";
        var err = new Error("\u57DF " + domain + " \u7684 action " + action + " \u8C03\u7528\u5931\u8D25\uFF1A" + message);
        err.payload = response;
        if (response.code !== void 0) err.code = response.code;
        throw err;
      }
      return response && response.result !== void 0 ? response.result : response;
    }
    function matchKeyPattern(pattern, key) {
      if (!pattern) return true;
      var parts = String(pattern).split("*");
      if (parts.length === 1) return key.indexOf(parts[0]) >= 0;
      var rest = key;
      for (var i = 0; i < parts.length; i += 1) {
        var part = parts[i];
        if (!part) continue;
        var at = rest.indexOf(part);
        if (at < 0) return false;
        rest = rest.slice(at + part.length);
      }
      return true;
    }
    function normalizeRules(spec, options) {
      var rules = [].concat(spec && spec.invalidateOn ? spec.invalidateOn : []).concat(options && options.invalidateOn ? options.invalidateOn : []);
      return rules.map(function(rule) {
        if (!rule) return null;
        if (typeof rule === "string") return { event: rule };
        if (!rule.event) return null;
        return rule;
      }).filter(Boolean);
    }
    function createQueryLayer(config) {
      var cfg = config || {};
      var now = cfg.now || function() {
        return Date.now();
      };
      var setTimer = cfg.setTimeout || function(fn, ms) {
        return setTimeout(fn, ms);
      };
      var clearTimer = cfg.clearTimeout || function(id) {
        clearTimeout(id);
      };
      var throttleMs = cfg.throttleMs === void 0 ? DEFAULT_THROTTLE : cfg.throttleMs;
      var staleTime = cfg.staleTime === void 0 ? DEFAULT_STALE_TIME : cfg.staleTime;
      var maxEntries = cfg.maxEntries || DEFAULT_MAX_ENTRIES;
      var entries = /* @__PURE__ */ new Map();
      var eventIndex = /* @__PURE__ */ new Map();
      var pending = /* @__PURE__ */ new Set();
      var timer = null;
      var bound = null;
      var lastConnected = null;
      var stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };
      function emit(entry) {
        entry.listeners.forEach(function(fn) {
          try {
            fn(entry.snap);
          } catch (e) {
            console.error(e);
          }
        });
      }
      function setState(entry, patch) {
        var next = {};
        for (var k in entry.snap) next[k] = entry.snap[k];
        for (var j in patch) next[j] = patch[j];
        entry.snap = next;
        emit(entry);
      }
      function abortEntry(entry, reason) {
        if (!entry.controller) return;
        try {
          entry.controller.abort(reason || "released");
          stats.aborted += 1;
        } catch (e) {
        }
        entry.controller = null;
        entry.inflight = null;
      }
      function start(entry, force) {
        if (entry.inflight) return entry.inflight;
        var controller = typeof AbortController === "function" ? new AbortController() : null;
        entry.controller = controller;
        var seq = entry.seq + 1;
        entry.seq = seq;
        stats.requests += 1;
        setState(entry, { fetching: true, status: entry.snap.data === void 0 || force === "cold" ? "loading" : entry.snap.status, error: "" });
        var callArgs = [entry.action, entry.args];
        if (controller) callArgs.push({ signal: controller.signal });
        var started;
        try {
          if (!entry.api) throw new Error("\u67E5\u8BE2\u5C42\u672A\u7ED1\u5B9A\u5BBF\u4E3B\u7684 api\uFF0C\u65E0\u6CD5\u8C03\u7528 action " + entry.action);
          started = Promise.resolve(entry.api.call.apply(entry.api, callArgs));
        } catch (e) {
          started = Promise.reject(e);
        }
        var promise = started.then(function(response) {
          return unwrapResult(response, entry.domain, entry.action);
        }).then(function(data) {
          if (entry.seq !== seq) return void 0;
          entry.inflight = null;
          entry.controller = null;
          entry.stale = false;
          setState(entry, { status: "success", data, error: "", fetching: false, updatedAt: now() });
          return data;
        }).catch(function(e) {
          if (entry.seq !== seq) return void 0;
          entry.inflight = null;
          entry.controller = null;
          if (e && (e.name === "AbortError" || controller && controller.signal.aborted)) {
            setState(entry, { fetching: false, status: entry.snap.data === void 0 ? "idle" : "success" });
            return void 0;
          }
          stats.errors += 1;
          setState(entry, { status: "error", error: readableError(e), fetching: false });
          throw e;
        });
        entry.inflight = promise;
        promise.catch(function() {
        });
        return promise;
      }
      function readableError(e) {
        if (!e) return "\u67E5\u8BE2\u5931\u8D25";
        if (typeof e === "string") return e;
        return e.message || e.error || String(e);
      }
      function ensureRules(entry, rules) {
        entry.rules = rules;
        rules.forEach(function(rule) {
          var idxKey = entry.domain + "::" + rule.event;
          var set = eventIndex.get(idxKey);
          if (!set) {
            set = /* @__PURE__ */ new Set();
            eventIndex.set(idxKey, set);
          }
          set.add(entry);
        });
      }
      function rulesMatch(entry, event, data) {
        return entry.rules.some(function(rule) {
          if (rule.event !== event) return false;
          if (typeof rule.match === "function") {
            try {
              return Boolean(rule.match(data, entry.args));
            } catch (e) {
              return false;
            }
          }
          if (rule.keys) {
            var patterns = Array.isArray(rule.keys) ? rule.keys : [rule.keys];
            return patterns.some(function(pattern) {
              return matchKeyPattern(pattern, entry.key);
            });
          }
          return true;
        });
      }
      function evictIfNeeded() {
        if (entries.size <= maxEntries) return;
        var idle = [];
        entries.forEach(function(entry) {
          if (entry.users === 0 && !entry.inflight) idle.push(entry);
        });
        idle.sort(function(a, b) {
          return (a.snap.updatedAt || 0) - (b.snap.updatedAt || 0);
        });
        for (var i = 0; i < idle.length && entries.size > maxEntries; i += 1) drop(idle[i]);
      }
      function drop(entry) {
        entries.delete(entry.key);
        entry.rules.forEach(function(rule) {
          var set = eventIndex.get(entry.domain + "::" + rule.event);
          if (set) {
            set.delete(entry);
            if (!set.size) eventIndex.delete(entry.domain + "::" + rule.event);
          }
        });
      }
      function observe(spec, options) {
        var opts = options || {};
        var domainDefault = spec.domain || bound && bound.api && bound.api.domainId || "-";
        var key = spec.key || makeKey(domainDefault, spec.action, spec.args);
        var entry = entries.get(key);
        if (!entry) {
          entry = {
            key,
            domain: domainDefault,
            action: spec.action,
            args: spec.args || {},
            api: bound && bound.api,
            users: 0,
            listeners: /* @__PURE__ */ new Set(),
            inflight: null,
            controller: null,
            seq: 0,
            stale: true,
            rules: [],
            snap: { status: "idle", data: void 0, error: "", fetching: false, updatedAt: 0 }
          };
          entries.set(key, entry);
          evictIfNeeded();
        } else {
          entry.args = spec.args || entry.args;
          entry.action = spec.action || entry.action;
          entry.domain = domainDefault;
        }
        if (spec.api) entry.api = spec.api;
        ensureRules(entry, normalizeRules(spec, opts));
        if (!entry.api && bound) entry.api = bound.api;
        return {
          key,
          layer: layerApi,
          get snap() {
            return entry.snap;
          },
          get rules() {
            return entry.rules;
          },
          subscribe: function(fn) {
            entry.listeners.add(fn);
            return function() {
              entry.listeners.delete(fn);
            };
          },
          /** 标记还有人在看；首帧立刻取数（有新鲜缓存则直接命中）。 */
          retain: function(force) {
            entry.users += 1;
            if (!entry.api && bound) entry.api = bound.api;
            if (force || entry.stale || entry.snap.status === "idle" || entry.snap.status === "error") return start(entry);
            var ttl = spec.staleTime === void 0 ? opts.staleTime === void 0 ? staleTime : opts.staleTime : spec.staleTime;
            if (ttl <= 0 || now() - (entry.snap.updatedAt || 0) >= ttl) return start(entry);
            return entry.inflight;
          },
          release: function() {
            entry.users = Math.max(0, entry.users - 1);
            stats.releases += 1;
            if (entry.users === 0) abortEntry(entry, "unmounted");
          },
          refetch: function() {
            return start(entry);
          },
          invalidate: function(hard) {
            entry.stale = true;
            if (hard && !entry.inflight) entry.snap = { status: "idle", data: entry.snap.data, error: "", fetching: false, updatedAt: 0 };
            if (entry.users > 0) return start(entry);
            return Promise.resolve();
          },
          abort: function() {
            abortEntry(entry, "manual");
          },
          peek: function() {
            return entry;
          }
        };
      }
      function markStale(key) {
        var entry = entries.get(key);
        if (!entry) return;
        entry.stale = true;
      }
      function handleEvent(payload) {
        if (!payload || !payload.event) return 0;
        var domain = payload.domainId || payload.domain;
        var idxKey = String(domain) + "::" + String(payload.event);
        var set = eventIndex.get(idxKey);
        if (!set || !set.size) return 0;
        var hits = 0;
        set.forEach(function(entry) {
          if (!entries.has(entry.key)) return;
          if (!rulesMatch(entry, payload.event, payload.data)) return;
          pending.add(entry.key);
          hits += 1;
        });
        if (hits) scheduleFlush();
        return hits;
      }
      function scheduleFlush() {
        if (timer) return;
        timer = setTimer(function() {
          timer = null;
          flush();
        }, throttleMs);
      }
      function flush() {
        if (timer) {
          clearTimer(timer);
          timer = null;
        }
        if (!pending.size) return [];
        var keys = Array.from(pending);
        pending.clear();
        stats.rounds += 1;
        keys.forEach(function(key) {
          var entry = entries.get(key);
          if (!entry) return;
          entry.stale = true;
          if (entry.users > 0) start(entry);
        });
        return keys;
      }
      function invalidate(match) {
        var keys = [];
        entries.forEach(function(entry) {
          if (!match || match(entry)) keys.push(entry.key);
        });
        keys.forEach(function(key) {
          pending.add(key);
          markStale(key);
        });
        if (keys.length) scheduleFlush();
        return keys;
      }
      function refetchAll() {
        entries.forEach(function(entry) {
          entry.stale = true;
          if (entry.users > 0) pending.add(entry.key);
        });
        if (pending.size) scheduleFlush();
        return pending.size;
      }
      function onConnected(ok) {
        var was = lastConnected;
        lastConnected = Boolean(ok);
        if (was === false && ok === true) refetchAll();
      }
      var layerApi = {
        observe,
        handleEvent,
        flush,
        invalidate,
        refetchAll,
        setConnected: onConnected,
        stats: function() {
          return { entries: entries.size, inflight: countInflight(), pending: pending.size, requests: stats.requests, rounds: stats.rounds, errors: stats.errors, aborted: stats.aborted };
        },
        keys: function() {
          return Array.from(entries.keys());
        },
        reset: function() {
          entries.forEach(function(entry) {
            abortEntry(entry, "reset");
          });
          entries.clear();
          eventIndex.clear();
          pending.clear();
          if (timer) {
            clearTimer(timer);
            timer = null;
          }
          stats = { requests: 0, rounds: 0, errors: 0, aborted: 0, releases: 0 };
        },
        /** 绑定宿主能力：domain-event 订阅 + 连接状态；重复调用幂等。 */
        bind: function(api) {
          if (!api) return layerApi;
          if (bound && bound.api === api) return layerApi;
          layerApi.unbind();
          var offEvent = typeof api.subscribe === "function" ? api.subscribe(function(payload) {
            handleEvent(payload);
          }) : function() {
          };
          var offConn = typeof api.onConnection === "function" ? api.onConnection(function(ok) {
            onConnected(ok);
          }) : function() {
          };
          if (typeof api.isConnected === "function") lastConnected = Boolean(api.isConnected());
          bound = { api, offEvent: offEvent || function() {
          }, offConn: offConn || function() {
          } };
          return layerApi;
        },
        unbind: function() {
          if (!bound) return;
          try {
            bound.offEvent();
          } catch (e) {
          }
          try {
            bound.offConn();
          } catch (e) {
          }
          bound = null;
        },
        isBound: function() {
          return Boolean(bound);
        }
      };
      function countInflight() {
        var n = 0;
        entries.forEach(function(entry) {
          if (entry.inflight) n += 1;
        });
        return n;
      }
      return layerApi;
    }
    var sharedLayer = null;
    function defaultLayer() {
      if (!sharedLayer) sharedLayer = createQueryLayer();
      return sharedLayer;
    }
    function layerFor(api) {
      var layer = defaultLayer();
      if (api) layer.bind(api);
      return layer;
    }
    function useQuery(ReactImpl, api, spec, options) {
      var React2 = ReactImpl || require("react");
      var opts = options || {};
      var layer = layerFor(api);
      var handle = layer.observe(Object.assign({}, spec, { api }), opts);
      var initial = React2.useState(handle.snap);
      var snap = initial[0];
      var setSnap = initial[1];
      var enabled = opts.enabled === void 0 ? true : Boolean(opts.enabled);
      React2.useEffect(function() {
        var off = handle.subscribe(function(next) {
          setSnap(next);
        });
        setSnap(handle.snap);
        if (enabled) handle.retain();
        return function() {
          off();
          if (enabled) handle.release();
        };
      }, [handle.key, enabled]);
      return {
        key: handle.key,
        status: snap.status,
        // 首帧（还没 retain）也算 loading：页面不会先闪一下空态再变加载中。
        loading: (snap.status === "loading" || snap.status === "idle") && snap.data === void 0,
        fetching: Boolean(snap.fetching),
        data: snap.data,
        error: snap.error || "",
        updatedAt: snap.updatedAt || 0,
        refetch: function() {
          return handle.refetch();
        },
        invalidate: function(hard) {
          return handle.invalidate(hard);
        }
      };
    }
    function useAction(ReactImpl, api, action, options) {
      var React2 = ReactImpl || require("react");
      var opts = options || {};
      var state = React2.useState({ loading: false, error: "", data: null });
      var st = state[0];
      var setSt = state[1];
      var seq = React2.useRef(0);
      var mounted = React2.useRef(true);
      var controller = React2.useRef(null);
      React2.useEffect(function() {
        mounted.current = true;
        return function() {
          mounted.current = false;
          var ctl = controller.current;
          if (ctl && typeof ctl.abort === "function") {
            try {
              ctl.abort("unmounted");
            } catch (e) {
            }
          }
        };
      }, []);
      function run(args) {
        var my = seq.current + 1;
        seq.current = my;
        var ctl = typeof AbortController === "function" ? new AbortController() : null;
        controller.current = ctl;
        setSt({ loading: true, error: "", data: st.data });
        var callArgs = [action, args || {}];
        if (ctl) callArgs.push({ signal: ctl.signal });
        return Promise.resolve().then(function() {
          return api.call.apply(api, callArgs);
        }).then(function(response) {
          return unwrapResult(response, opts.domain || api.domainId || "-", action);
        }).then(function(data) {
          if (seq.current === my && mounted.current) setSt({ loading: false, error: "", data });
          return data;
        }).catch(function(e) {
          if (e && (e.name === "AbortError" || ctl && ctl.signal.aborted)) return void 0;
          var message = e && e.message ? e.message : String(e);
          if (seq.current === my && mounted.current) setSt({ loading: false, error: message, data: st.data });
          throw e;
        });
      }
      return {
        run,
        reset: function() {
          setSt({ loading: false, error: "", data: null });
        },
        loading: st.loading,
        error: st.error,
        data: st.data
      };
    }
    module2.exports = {
      useQuery,
      useAction,
      createQueryLayer,
      defaultLayer,
      makeKey,
      stableStringify,
      unwrapResult,
      matchKeyPattern,
      DEFAULT_STALE_TIME,
      DEFAULT_THROTTLE
    };
  }
});

// packages/addons/vault/client/views/status.cjs
var require_status = __commonJS({
  "packages/addons/vault/client/views/status.cjs"(exports2, module2) {
    "use strict";
    var GLYPHS2 = require_icons2().ICONS;
    var C = require_common();
    var N = require_notice();
    var P = require_page();
    var iconLabel = require_icon_label();
    var SecretField = require_secret_field();
    var ResetGuide = require_reset_guide();
    var Query = require_query();
    var Lock2 = GLYPHS2["lock"];
    var Unlock = GLYPHS2["lock-open"];
    var ShieldPlus2 = GLYPHS2["shield-plus"];
    module2.exports = function StatusView(props) {
      var h = props.h;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React;
      var statusQ = Query.useQuery(React, api, { action: "vault.status", args: {} }, {});
      var status = statusQ.data;
      var error = statusQ.error;
      var busy = React.useState(false);
      var pass = React.useState("");
      var pass2 = React.useState("");
      var msg = React.useState("");
      var showMainS = React.useState(false);
      var showConfirmS = React.useState(false);
      var showUnlockS = React.useState(false);
      var setupBoxS = React.useRef(null);
      var refresh = function() {
        return statusQ.refetch();
      };
      function run(fn) {
        busy[1](true);
        msg[1]("");
        return fn().then(function() {
          pass[1]("");
          pass2[1]("");
          busy[1](false);
          refresh();
        }).catch(function(e) {
          msg[1](C.errText(e));
          busy[1](false);
        });
      }
      function enterPressed(e) {
        if (!e || e.key !== "Enter") return false;
        if (e.isComposing || e.keyCode === 229) return false;
        if (e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return false;
        return true;
      }
      function unlockNow() {
        if (busy[0]) return;
        if (!pass[0]) return msg[1]("\u8BF7\u8F93\u5165\u53E3\u4EE4");
        run(function() {
          return C.call(api, "vault.unlock", { passphrase: pass[0] });
        });
      }
      function setupNow() {
        if (busy[0]) return;
        if (pass[0].length < 12) return msg[1]("\u53E3\u4EE4\u81F3\u5C11 12 \u4E2A\u5B57\u7B26");
        if (pass[0] !== pass2[0]) return msg[1]("\u4E24\u6B21\u8F93\u5165\u4E0D\u4E00\u81F4");
        run(function() {
          return C.call(api, "vault.setup", { passphrase: pass[0] });
        });
      }
      function pageHead(title, sub, extra) {
        return h(P.PageHead, { h, title, sub, actions: extra });
      }
      if (statusQ.loading) {
        return h(
          "div",
          { className: "wbv" },
          pageHead(null, "\u6B63\u5728\u8BFB\u53D6\u4FDD\u9669\u7BB1\u72B6\u6001\u2026"),
          h(C.Empty, { h, text: "\u6B63\u5728\u8BFB\u53D6\u4FDD\u9669\u7BB1\u72B6\u6001\u2026" })
        );
      }
      if (error) {
        return h(
          "div",
          { className: "wbv" },
          pageHead(null, "\u8BFB\u53D6\u72B6\u6001\u5931\u8D25\uFF0C\u53EF\u4EE5\u91CD\u8BD5\uFF1B\u53E3\u4EE4\u4E0E\u51ED\u636E\u4E0D\u4F1A\u56E0\u6B64\u4E22\u5931\u3002", [
            h(C.Btn, { h, key: "retry", onClick: refresh }, iconLabel(h, GLYPHS2["refresh-cw"], "\u91CD\u8BD5", { short: true }))
          ]),
          h(N.Notice, { h, kind: "error", text: error })
        );
      }
      if (!status || !status.initialized) {
        return h(
          "div",
          { className: "wbv" },
          pageHead(null, "\u53E3\u4EE4\u53EA\u7528\u4E8E\u6D3E\u751F\u5BC6\u94A5\uFF0C\u4E0D\u4F1A\u843D\u5E93\uFF1B\u5FD8\u8BB0\u53E3\u4EE4\u65E0\u6CD5\u6062\u590D\u5DF2\u4FDD\u5B58\u7684\u51ED\u636E\u3002", [
            h(C.Pill, { h, kind: "warn", key: "state" }, "\u5C1A\u672A\u521D\u59CB\u5316")
          ]),
          h(N.Notice, { h, kind: "info", text: "\u4E3B\u53E3\u4EE4\u662F\u4FDD\u9669\u7BB1\u552F\u4E00\u7684\u94A5\u5319\uFF1A\u4E0D\u843D\u5E93\u3001\u4E0D\u4E0A\u4E91\uFF0C\u5FD8\u8BB0\u540E\u65E0\u6CD5\u6062\u590D\u5DF2\u4FDD\u5B58\u7684\u51ED\u636E\uFF1B\u521B\u5EFA\u540E\u8BF7\u5728\u6240\u6709\u8BBE\u5907\u4E0A\u4F7F\u7528\u540C\u4E00\u4E2A\u4E3B\u53E3\u4EE4\u3002" }),
          h(
            P.Card,
            { h, title: "\u521B\u5EFA\u4FDD\u9669\u7BB1", icon: ShieldPlus2 },
            h(
              "div",
              { className: "wbv-form-grid", ref: setupBoxS },
              h(
                C.Field,
                { h, label: "\u4E3B\u53E3\u4EE4\uFF08\u81F3\u5C11 12 \u4F4D\uFF09", hint: "\u7528\u4E8E\u6D3E\u751F\u5BC6\u94A5\uFF0C\u8BF7\u81EA\u884C\u59A5\u5584\u4FDD\u5B58" },
                h(SecretField, {
                  h,
                  autoComplete: "new-password",
                  ariaLabel: "\u4E3B\u53E3\u4EE4",
                  value: pass[0],
                  show: showMainS[0],
                  onChange: pass[1],
                  onToggle: function() {
                    showMainS[1](!showMainS[0]);
                  },
                  autoFocus: true,
                  onKeyDown: function(e) {
                    if (!enterPressed(e)) return;
                    e.preventDefault();
                    var box = setupBoxS.current;
                    var next = box && box.querySelector ? box.querySelector('input[aria-label="\u786E\u8BA4\u53E3\u4EE4"]') : null;
                    if (next && next.focus) next.focus();
                  }
                })
              ),
              h(
                C.Field,
                { h, label: "\u786E\u8BA4\u53E3\u4EE4" },
                h(SecretField, {
                  h,
                  autoComplete: "new-password",
                  ariaLabel: "\u786E\u8BA4\u53E3\u4EE4",
                  value: pass2[0],
                  show: showConfirmS[0],
                  onChange: pass2[1],
                  onToggle: function() {
                    showConfirmS[1](!showConfirmS[0]);
                  },
                  onKeyDown: function(e) {
                    if (!enterPressed(e)) return;
                    e.preventDefault();
                    setupNow();
                  }
                })
              )
            ),
            h(N.Notice, { h, kind: "error", text: msg[0] }),
            h(
              "div",
              { className: "wbv-form-actions" },
              h("span", { className: "wbv-grow" }),
              h(
                C.Btn,
                { h, kind: "primary", disabled: busy[0], onClick: setupNow },
                iconLabel(h, ShieldPlus2, busy[0] ? "\u521D\u59CB\u5316\u4E2D\u2026" : "\u521B\u5EFA\u4FDD\u9669\u7BB1", { short: true })
              )
            )
          )
        );
      }
      if (status.locked) {
        return h(
          "div",
          { className: "wbv" },
          pageHead(null, "\u8F93\u5165\u4E3B\u53E3\u4EE4\u89E3\u9501\u3002\u89E3\u9501\u72B6\u6001\u53EA\u4FDD\u5B58\u5728\u5F53\u524D\u8FDB\u7A0B\u5185\u5B58\uFF0C\u7A7A\u95F2\u8D85\u65F6\u4F1A\u81EA\u52A8\u9501\u5B9A\u3002", [
            h(C.Pill, { h, kind: "bad", key: "state" }, "\u5DF2\u9501\u5B9A")
          ]),
          h(
            P.Card,
            { h, title: "\u89E3\u9501", icon: Unlock },
            h(
              "div",
              { className: "wbv-form-grid" },
              h(
                C.Field,
                { h, label: "\u4E3B\u53E3\u4EE4" },
                h(SecretField, {
                  h,
                  autoComplete: "current-password",
                  ariaLabel: "\u4E3B\u53E3\u4EE4",
                  value: pass[0],
                  show: showUnlockS[0],
                  onChange: pass[1],
                  onToggle: function() {
                    showUnlockS[1](!showUnlockS[0]);
                  },
                  autoFocus: true,
                  onKeyDown: function(e) {
                    if (!enterPressed(e)) return;
                    e.preventDefault();
                    unlockNow();
                  }
                })
              )
            ),
            h(
              "div",
              { className: "wbv-form-actions" },
              h("span", { className: "wbv-grow wbv-muted" }, "\u8FDE\u7EED\u5931\u8D25 5 \u6B21\u4F1A\u9501\u5B9A 5 \u5206\u949F\uFF1B\u4E3B\u53E3\u4EE4\u4E0E\u5176\u5B83\u8BBE\u5907\u4E0D\u4E00\u81F4\u65F6\u540C\u6837\u62A5\u300C\u53E3\u4EE4\u9519\u8BEF\u300D\u3002"),
              h(
                C.Btn,
                { h, kind: "primary", disabled: busy[0], onClick: unlockNow },
                iconLabel(h, Unlock, busy[0] ? "\u89E3\u9501\u4E2D\u2026" : "\u89E3\u9501", { short: true })
              )
            )
          ),
          h(N.Notice, { h, kind: "error", text: msg[0] }),
          h(ResetGuide, { h, C, api, React, onDone: refresh })
        );
      }
      return h(
        "div",
        { className: "wbv" },
        pageHead(null, "\u660E\u6587\u53EA\u5728\u672C\u673A\u89E3\u9501\u540E\u53EF\u89C1\uFF1B\u4E0B\u65B9\u662F\u6982\u51B5\u4E0E\u5FEB\u6377\u64CD\u4F5C\u3002", [
          h(C.Pill, { h, kind: "ok", key: "state" }, iconLabel(h, Unlock, "\u5DF2\u89E3\u9501")),
          h(C.Btn, { h, key: "lock", onClick: function() {
            run(function() {
              return C.call(api, "vault.lock");
            });
          } }, iconLabel(h, Lock2, "\u7ACB\u5373\u9501\u5B9A", { short: true }))
        ]),
        h(
          "div",
          { className: "wbv-stats" },
          h(P.Stat, { h, icon: GLYPHS2["key-round"], label: "\u51ED\u636E\u6570\u91CF", value: status.secretCount || 0 }),
          h(P.Stat, { h, icon: GLYPHS2["folder"], label: "\u51ED\u636E\u96C6\u7EC4\u6570\u91CF", value: status.groupCount || 0 }),
          h(P.Stat, { h, icon: GLYPHS2["hash"], label: "\u4E3B\u53E3\u4EE4\u6307\u7EB9", value: status.passphraseHint || "\u2014", hint: "\u5404\u8BBE\u5907\u663E\u793A\u4E00\u81F4\u5373\u540C\u4E00\u4E2A\u4E3B\u53E3\u4EE4" }),
          h(P.Stat, { h, icon: GLYPHS2["history"], label: "\u4E0A\u6B21\u89E3\u9501", value: C.fmtTime(status.lastUnlockAt, lang) })
        ),
        h(N.Notice, { h, kind: "info", text: "\u4E3B\u53E3\u4EE4\u6307\u7EB9 " + (status.passphraseHint || "\u2014") + "\uFF1A\u7531\u4E3B\u53E3\u4EE4\u6D3E\u751F\uFF0C\u7528\u6765\u6838\u5BF9\u5404\u8BBE\u5907\u662F\u5426\u540C\u4E00\u4E2A\u53E3\u4EE4\uFF1Bagent \u53EA\u80FD\u770B\u5230\u540D\u79F0\u548C\u5907\u6CE8\uFF0C\u67E5\u770B\u660E\u6587\u5FC5\u987B\u7531\u4F60\u5728\u754C\u9762\u4E0A\u64CD\u4F5C\u3002" }),
        // 只有「保留了旧凭据、而且当前钥匙确实解不开」时才提示；能解开就照常显示，不要多嘴。
        status.legacy && status.legacy.unreadable === true ? h(N.Notice, {
          h,
          kind: "warn",
          text: "\u7559\u6709 " + (status.secretCount || 0) + " \u6761\u91CD\u5EFA\u524D\u7684\u51ED\u636E\uFF08\u65E7\u53E3\u4EE4\u6307\u7EB9 " + (status.legacy.passphraseHint || "\u2014") + "\uFF09\uFF0C\u5F53\u524D\u4E3B\u53E3\u4EE4\u89E3\u4E0D\u5F00\u5B83\u4EEC\uFF1B\u5B83\u4EEC\u7684\u660E\u6587\u8981\u7B49\u7528\u5F53\u65F6\u7684\u4E3B\u53E3\u4EE4\u91CD\u5EFA\u65F6\u624D\u8BFB\u5F97\u51FA\u6765\u3002"
        }) : null,
        h(N.Notice, { h, kind: "error", text: msg[0] })
      );
    };
  }
});

// packages/addons/vault/client/ui/ask-passphrase.cjs
var require_ask_passphrase = __commonJS({
  "packages/addons/vault/client/ui/ask-passphrase.cjs"(exports2, module2) {
    "use strict";
    var SecretField = require_secret_field();
    var Dialog = require_dialog().Dialog;
    var N = require_notice();
    module2.exports = function AskPassphraseModal(props) {
      var h = props.h;
      var C = props.C;
      return h(
        Dialog,
        {
          h,
          React: props.React,
          title: props.title || "\u8F93\u5165\u4E3B\u53E3\u4EE4",
          titleId: "wbv-ask-passphrase-title",
          icon: "lock-keyhole",
          onClose: props.busy ? null : props.onCancel,
          closeOnEscape: !props.busy,
          closeOnMask: !props.busy,
          busy: props.busy,
          // 首焦点交给输入框（下面 SecretField 的 autoFocus），不要落在对话框容器上。
          autoFocus: false
        },
        props.hint ? h("p", { className: "wbv-modal-sub" }, props.hint) : null,
        h(
          "div",
          { className: "wbv-modal-body" },
          h(
            C.Field,
            { h, label: props.label || "\u4E3B\u53E3\u4EE4" },
            h(SecretField, {
              h,
              autoFocus: true,
              autoComplete: "current-password",
              value: props.value,
              disabled: props.busy,
              show: props.show,
              ariaLabel: props.label || "\u4E3B\u53E3\u4EE4",
              onChange: props.onChange,
              onToggle: props.onToggle,
              onKeyDown: function(e) {
                if (e.key === "Enter" && props.value && !props.busy) props.onConfirm();
              }
            })
          ),
          props.error ? h(N.Notice, { h, kind: "error", text: props.error }) : null
        ),
        h(
          "div",
          { className: "wbv-modal-foot" },
          h(C.Btn, { h, disabled: props.busy, onClick: props.onCancel }, "\u53D6\u6D88"),
          h(C.Btn, { h, kind: "primary", disabled: props.busy || !props.value, onClick: props.onConfirm }, props.busy ? "\u5904\u7406\u4E2D\u2026" : "\u786E\u8BA4")
        )
      );
    };
  }
});

// packages/addons/vault/client/ui/lock.cjs
var require_lock = __commonJS({
  "packages/addons/vault/client/ui/lock.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_vault_lock().create({
      prefix: "wbv",
      Icon: require_icons2().ICONS.lock,
      title: { zh: "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A", en: "Vault is locked" },
      hint: {
        zh: "\u8BF7\u5148\u5728\u300C\u4FDD\u9669\u7BB1\u300D\u9875\u89E3\u9501\uFF1B\u89E3\u9501\u540E\u672C\u9875\u4F1A\u81EA\u52A8\u6062\u590D\u5217\u8868\u4E0E\u8BE6\u60C5\u3002",
        en: "Unlock it on the Vault page first; this page recovers automatically once unlocked."
      }
    });
  }
});

// packages/addons/vault/client/ui/reveal.cjs
var require_reveal = __commonJS({
  "packages/addons/vault/client/ui/reveal.cjs"(exports2, module2) {
    "use strict";
    var Dialog = require_dialog().Dialog;
    var AskPassphrase = require_ask_passphrase();
    function isLockedText(text) {
      return /保险箱已锁定|请先解锁/.test(String(text || ""));
    }
    module2.exports = function useReveal(ctx) {
      var React = ctx.React;
      var h = ctx.h;
      var api = ctx.api;
      var C = ctx.C;
      var onError = ctx.onError || function() {
      };
      var revealS = React.useState(null);
      var unlockS = React.useState(null);
      var pendingS = React.useState(null);
      var noteS = React.useState("");
      var busyS = React.useState(false);
      function show(row, retried) {
        if (!row) return;
        busyS[1](true);
        noteS[1]("");
        C.call(api, "vault.secretReveal", { id: row.id }).then(function(r) {
          busyS[1](false);
          revealS[1]({ name: row.name, secret: r && r.secret || "" });
        }).catch(function(e) {
          busyS[1](false);
          var text = C.errText(e);
          if (isLockedText(text) && !retried) {
            pendingS[1]({ id: row.id, name: row.name, retried: true });
            unlockS[1]({ value: "", busy: false, error: "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u8F93\u5165\u4E3B\u53E3\u4EE4\u540E\u4F1A\u81EA\u52A8\u7EE7\u7EED\u67E5\u770B\u3002", show: false });
            return;
          }
          onError(text);
        });
      }
      function cancelUnlock() {
        if (unlockS[0] && unlockS[0].busy) return;
        unlockS[1](null);
        pendingS[1](null);
      }
      function confirmUnlock() {
        var u = unlockS[0];
        if (!u || !u.value) return;
        unlockS[1](Object.assign({}, u, { busy: true, error: "" }));
        C.call(api, "vault.unlock", { passphrase: u.value }).then(function() {
          var p = pendingS[0];
          unlockS[1](null);
          pendingS[1](null);
          if (p) show(p, true);
        }).catch(function(e) {
          unlockS[1](Object.assign({}, u, { busy: false, error: C.errText(e) }));
        });
      }
      function copyRevealed() {
        if (!revealS[0]) return;
        var clip = typeof navigator !== "undefined" ? navigator.clipboard : null;
        if (!clip) {
          noteS[1]("\u5F53\u524D\u73AF\u5883\u6CA1\u6709\u526A\u8D34\u677F\u6743\u9650\uFF0C\u8BF7\u624B\u52A8\u9009\u4E2D\u590D\u5236\u3002");
          return;
        }
        clip.writeText(revealS[0].secret).then(function() {
          noteS[1]("\u5DF2\u590D\u5236");
        }, function() {
          noteS[1]("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u624B\u52A8\u9009\u4E2D\u590D\u5236\u3002");
        });
      }
      function closeReveal() {
        revealS[1](null);
        noteS[1]("");
      }
      var view = h(
        React.Fragment,
        null,
        unlockS[0] ? h(AskPassphrase, {
          h,
          React,
          C,
          title: "\u89E3\u9501\u4FDD\u9669\u7BB1",
          hint: "\u89E3\u9501\u72B6\u6001\u53EA\u4FDD\u5B58\u5728\u5F53\u524D\u8FDB\u7A0B\u5185\u5B58\uFF0C\u7A7A\u95F2\u8D85\u65F6\u4F1A\u81EA\u52A8\u9501\u5B9A\u3002",
          label: "\u4E3B\u53E3\u4EE4",
          value: unlockS[0].value,
          busy: unlockS[0].busy,
          error: unlockS[0].error,
          show: unlockS[0].show,
          onChange: function(v) {
            unlockS[1](Object.assign({}, unlockS[0], { value: v }));
          },
          onToggle: function() {
            unlockS[1](Object.assign({}, unlockS[0], { show: !unlockS[0].show }));
          },
          onCancel: cancelUnlock,
          onConfirm: confirmUnlock
        }) : null,
        revealS[0] ? h(
          Dialog,
          {
            h,
            React,
            title: "\u51ED\u636E\u660E\u6587 \xB7 " + revealS[0].name,
            titleId: "wbv-reveal-title",
            onClose: closeReveal
          },
          h(
            "div",
            { className: "wbv-modal-body" },
            h("div", { className: "wbv-secret" }, revealS[0].secret),
            h("p", { className: "wbv-modal-sub" }, noteS[0] || "\u660E\u6587\u4E0D\u4F1A\u5199\u5165\u65E5\u5FD7\uFF1B\u590D\u5236\u540E\u8BF7\u5C3D\u5FEB\u7528\u5230\u76EE\u6807\u5904\u3002")
          ),
          h(
            "div",
            { className: "wbv-modal-foot" },
            h(C.Btn, { h, onClick: copyRevealed }, "\u590D\u5236"),
            h("span", { className: "wbv-grow" }),
            h(C.Btn, { h, onClick: closeReveal }, "\u5173\u95ED")
          )
        ) : null
      );
      return { show, close: closeReveal, busy: busyS[0], view };
    };
  }
});

// packages/addons/vault/client/ui/kinds.cjs
var require_kinds = __commonJS({
  "packages/addons/vault/client/ui/kinds.cjs"(exports2, module2) {
    "use strict";
    var Icons = require_icons2();
    var KIND_LABEL = {
      password: "\u5BC6\u7801",
      account: "\u8D26\u53F7",
      phone: "\u624B\u673A\u53F7",
      id_card: "\u8EAB\u4EFD\u8BC1\u53F7",
      token: "Token | Key",
      app_password: "\u6388\u6743\u7801",
      text: "\u6587\u672C",
      other: "\u5176\u5B83"
    };
    var KIND_ICON = {
      password: "key-round",
      account: "user-round",
      phone: "smartphone",
      id_card: "id-card",
      token: "ticket",
      app_password: "book-key",
      text: "align-left",
      other: "tag"
    };
    var CREATABLE_KINDS = ["password", "account", "phone", "id_card", "token", "app_password", "text", "other"];
    var KIND_ALIAS = { api_key: "token" };
    function normalizeKind(kind) {
      var value = String(kind == null ? "" : kind);
      return KIND_ALIAS[value] || value;
    }
    function kindsOf(row) {
      var list = [];
      if (row && Array.isArray(row.kinds) && row.kinds.length) list = row.kinds.slice();
      else if (row && row.kind) list = [row.kind];
      var seen = [];
      list.forEach(function(kind) {
        var value = normalizeKind(kind);
        if (value && seen.indexOf(value) < 0) seen.push(value);
      });
      return seen;
    }
    function kindEntries(list) {
      var arr = Array.isArray(list) ? list : list ? [list] : [];
      var seen = {};
      var out = [];
      arr.forEach(function(kind) {
        var id = normalizeKind(kind);
        if (!id || seen[id]) return;
        seen[id] = true;
        out.push({ id, label: KIND_LABEL[id] || id });
      });
      if (!out.length) return [{ id: "other", label: KIND_LABEL.other }];
      return out;
    }
    function kindLabels(list) {
      return kindEntries(list).map(function(entry) {
        return entry.label;
      });
    }
    function kindsText(list) {
      return kindLabels(list).join(" / ");
    }
    function kindPills(hh, kinds) {
      return hh("div", { className: "wbv-chips" }, kindEntries(kinds).map(function(entry) {
        return hh(
          "span",
          { key: entry.id, className: "wbv-pill k-" + entry.id, title: entry.label },
          hh(Icons.Icon, { name: KIND_ICON[entry.id] || KIND_ICON.other, size: "inline", "aria-hidden": true }),
          hh("span", { className: "wbv-pill-text" }, entry.label)
        );
      }));
    }
    function matchesKinds(row, picked) {
      var want = picked || [];
      if (!want.length) return false;
      var kinds = kindsOf(row);
      if (!kinds.length) return want.indexOf("other") >= 0;
      return kinds.some(function(kind) {
        return want.indexOf(kind) >= 0;
      });
    }
    function toggleKind(list, kind) {
      var arr = (list || []).slice();
      var at = arr.indexOf(kind);
      if (at >= 0) arr.splice(at, 1);
      else arr.push(kind);
      return arr;
    }
    function kindChecks(hh, selected, onToggle, label) {
      var picked = selected || [];
      return hh("div", { className: "wbv-check-list", role: "group", "aria-label": label || "\u51ED\u636E\u7C7B\u578B\uFF08\u53EF\u591A\u9009\uFF09" }, CREATABLE_KINDS.map(function(kind) {
        return hh(
          "label",
          { key: kind, className: "wbv-check" },
          hh("input", {
            type: "checkbox",
            checked: picked.indexOf(kind) >= 0,
            onChange: function() {
              onToggle(kind);
            }
          }),
          hh(
            "span",
            { className: "wbv-check-text" },
            hh(Icons.Icon, { name: KIND_ICON[kind] || KIND_ICON.other, size: "inline", "aria-hidden": true }),
            hh("span", null, KIND_LABEL[kind] || kind)
          )
        );
      }));
    }
    module2.exports = {
      KIND_LABEL,
      KIND_ICON,
      CREATABLE_KINDS,
      KIND_ALIAS,
      kindsOf,
      kindEntries,
      kindLabels,
      kindsText,
      kindPills,
      matchesKinds,
      toggleKind,
      kindChecks
    };
  }
});

// packages/addons/lib/search-picker.cjs
var require_search_picker = __commonJS({
  "packages/addons/lib/search-picker.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h = React.createElement;
    var FilterChecklist = require_filter_checklist();
    var DEFAULT_TEXTS = {
      all: "\u5168\u90E8",
      selected: "\u5DF2\u9009",
      clear: "\u6E05\u7A7A",
      searchPlaceholder: "\u641C\u7D22",
      empty: "\u6682\u65E0\u6570\u636E",
      noMatch: "\u6CA1\u6709\u5339\u914D\u9879",
      loading: "\u52A0\u8F7D\u4E2D\u2026",
      noMore: "\u6CA1\u6709\u66F4\u591A",
      selectAll: "\u5168\u9009"
    };
    function asText(x) {
      return String(x == null ? "" : x).toLowerCase();
    }
    function filterLocal(items, query) {
      var q = String(query || "").trim();
      if (!q) return items;
      var needle = asText(q);
      return items.filter(function(x) {
        return asText(x.name).indexOf(needle) >= 0 || asText(x.meta).indexOf(needle) >= 0;
      });
    }
    function useRemoteSource(conf) {
      var RT = conf.React || React;
      var open = conf.open;
      var query = conf.query;
      var fetchPage = conf.fetchPage;
      var pageSize = conf.pageSize;
      var debounce = conf.debounce;
      var dedupe = conf.dedupe;
      var mapPage = conf.mapPage;
      var reloadKey = conf.reloadKey;
      var rowsS = RT.useState([]);
      var totalS = RT.useState(0);
      var pageS = RT.useState(0);
      var moreS = RT.useState(false);
      var loadS = RT.useState(false);
      var seq = RT.useRef ? RT.useRef(0) : { current: 0 };
      function load(q, pageNumber, append) {
        var mine = ++seq.current;
        loadS[1](true);
        return Promise.resolve(fetchPage(q, pageNumber)).then(function(raw) {
          if (mine !== seq.current) return;
          loadS[1](false);
          var next = mapPage ? mapPage(raw, pageNumber) : raw || {};
          var list = next.rows || [];
          rowsS[1](function(prev) {
            if (!append) return list;
            var joined = dedupe === false ? prev.concat(list) : prev.concat(list);
            if (dedupe === false) return joined;
            var seen = {};
            return joined.filter(function(x) {
              var key = String(x.id);
              if (seen[key]) return false;
              seen[key] = true;
              return true;
            });
          });
          totalS[1](typeof next.total === "number" ? next.total : list.length);
          pageS[1](next.page || pageNumber);
          moreS[1](!!next.hasMore);
        }).catch(function() {
          if (mine === seq.current) loadS[1](false);
        });
      }
      RT.useEffect(
        function() {
          if (!open) return void 0;
          var timer = setTimeout(
            function() {
              load(query, 1, false);
            },
            query ? debounce : 0
          );
          return function() {
            clearTimeout(timer);
          };
        },
        [open, query, reloadKey]
      );
      return {
        rows: rowsS[0],
        total: totalS[0],
        page: pageS[0],
        hasMore: moreS[0],
        loading: loadS[0],
        loadQuery: load,
        reset: function() {
          seq.current += 1;
          rowsS[1]([]);
          totalS[1](0);
          pageS[1](0);
          moreS[1](false);
          loadS[1](false);
        }
      };
    }
    function SearchPicker(props) {
      var RT = props.React || React;
      var texts = Object.assign({}, DEFAULT_TEXTS, props.texts || {});
      var classes = props.classes || {};
      var mode = props.mode === "single" ? "single" : "multi";
      var disabled = props.disabled === true;
      var selected = (props.selected || []).map(String);
      var items = props.items || null;
      var fetchPage = props.fetchPage || null;
      var pageSize = props.pageSize || 20;
      var debounce = props.debounce === void 0 ? 200 : props.debounce;
      var allItems = items || [];
      var openS = RT.useState(false);
      var open = openS[0];
      var queryS = RT.useState("");
      var query = queryS[0];
      var boxRef = RT.useRef ? RT.useRef(null) : { current: null };
      var remote = fetchPage ? useRemoteSource({
        React: RT,
        open,
        query,
        fetchPage,
        pageSize,
        debounce,
        dedupe: props.dedupe,
        mapPage: props.mapPage,
        reloadKey: props.reloadKey
      }) : null;
      var rows = remote ? remote.rows : filterLocal(allItems, query);
      var loading = remote ? remote.loading : false;
      var total = remote ? remote.total : rows.length;
      var hasMore = remote ? remote.hasMore : false;
      RT.useEffect(function() {
        if (!open || typeof document === "undefined") return void 0;
        function onDown(e) {
          var box = boxRef.current;
          if (box && !box.contains(e.target)) openS[1](false);
        }
        function onKey(e) {
          if (e.key === "Escape") openS[1](false);
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return function() {
          document.removeEventListener("mousedown", onDown);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      function commit(next) {
        if (props.onChange) props.onChange(next);
      }
      function toggle(id) {
        if (disabled) return;
        var key = String(id);
        if (mode === "single") {
          openS[1](false);
          if (props.onPick) props.onPick(key, rowOf(key));
          commit([key]);
          return;
        }
        var next = selected.slice();
        var i = next.indexOf(key);
        if (i >= 0) next.splice(i, 1);
        else next.push(key);
        commit(next);
      }
      function rowOf(id) {
        var hit = rows.filter(function(x) {
          return String(x.id) === String(id);
        })[0];
        if (hit) return hit;
        return (allItems || []).filter(function(x) {
          return String(x.id) === String(id);
        })[0] || null;
      }
      var label = props.label || texts.all;
      var caret = props.caret === void 0 ? "\u25BE" : props.caret;
      var count = selected.length;
      var chips = props.renderSelected ? props.renderSelected({ ids: selected, toggle, nameOf: props.nameOf || rowOf, texts }) : null;
      return h(
        "div",
        { className: classes.root, ref: boxRef },
        h(
          "button",
          {
            type: "button",
            className: classes.btn + (count ? " " + (classes.btnOn || "is-on") : ""),
            "aria-haspopup": "dialog",
            "aria-expanded": open ? "true" : "false",
            disabled,
            onClick: function(e) {
              if (props.stopPropagation) e.stopPropagation();
              openS[1](!open);
            }
          },
          props.icon ? props.icon : null,
          label + (count ? " \xB7 " + count : ""),
          typeof caret === "function" ? caret : caret
        ),
        chips,
        open ? h(
          "div",
          {
            className: classes.menu,
            role: props.menuRole,
            style: props.menuStyle,
            onClick: props.stopPropagation ? function(e) {
              e.stopPropagation();
            } : void 0
          },
          h(FilterChecklist, {
            mode,
            items: rows,
            selected,
            onToggle: toggle,
            onPick: toggle,
            query,
            onQuery: queryS[1],
            title: props.title || label,
            total,
            selectedText: texts.selected,
            clearText: texts.clear,
            onClear: function() {
              commit([]);
              queryS[1]("");
            },
            onSelectAll: props.selectAll ? function() {
              var pool = remote ? rows : allItems;
              commit(pool.map(function(x) {
                return String(x.id);
              }));
            } : null,
            selectAllText: texts.selectAll,
            searchPlaceholder: texts.searchPlaceholder,
            loading,
            hasMore,
            onLoadMore: remote ? function() {
              remote.loadQuery(query, (remote.page || 1) + 1, true);
            } : void 0,
            emptyText: texts.empty,
            noMatchText: texts.noMatch,
            loadingText: texts.loading,
            noMoreText: texts.noMore,
            groupLabel: props.title || label,
            autoFocus: props.autoFocus,
            beforeHead: props.beforeHead || null
          }),
          props.footer || null
        ) : null
      );
    }
    module2.exports = SearchPicker;
    module2.exports.filterLocal = filterLocal;
    module2.exports.DEFAULT_TEXTS = DEFAULT_TEXTS;
  }
});

// packages/addons/vault/client/views/secrets.cjs
var require_secrets = __commonJS({
  "packages/addons/vault/client/views/secrets.cjs"(exports2, module2) {
    "use strict";
    var GLYPHS2 = require_icons2().ICONS;
    var C = require_common();
    var N = require_notice();
    var P = require_page();
    var AskPassphrase = require_ask_passphrase();
    var ConfirmDialog = require_dialog().ConfirmDialog;
    var Dialog = require_dialog().Dialog;
    var FormDialog = require_dialog().FormDialog;
    var iconLabel = require_icon_label();
    var SecretField = require_secret_field();
    var Switch = require_switch().Switch;
    var Lock2 = require_lock();
    var Reveal = require_reveal();
    var Refresh = GLYPHS2["refresh-cw"];
    var Unlock = GLYPHS2["lock-open"];
    var Plus2 = GLYPHS2["plus"];
    var Eye2 = GLYPHS2["eye"];
    var Pencil2 = GLYPHS2["pencil"];
    var Trash2 = GLYPHS2["trash-2"];
    var KeyIcon = GLYPHS2["key-round"];
    var Folders = GLYPHS2["folder"];
    var K = require_kinds();
    var KIND_LABEL = K.KIND_LABEL;
    var KIND_ITEMS = K.CREATABLE_KINDS.map(function(kind) {
      return { id: kind, name: KIND_LABEL[kind] || kind };
    });
    var SearchPicker = require_search_picker();
    module2.exports = function SecretsView(props) {
      var h = props.h;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React;
      var listS = React.useState({ loading: true, rows: [], error: "" });
      var qS = React.useState("");
      var kindsS = React.useState(K.CREATABLE_KINDS.slice());
      var statusS = React.useState(null);
      var setsS = React.useState([]);
      var formS = React.useState(emptyForm());
      var editingS = React.useState(false);
      var showSecretS = React.useState(false);
      var busyS = React.useState(false);
      var msgS = React.useState("");
      var unlockS = React.useState(null);
      var fillS = React.useState(false);
      var fillPendingS = React.useState(null);
      var delS = React.useState(null);
      var setsOfS = React.useState(null);
      var guard = Lock2.use({ api, C, React });
      var inflight = React.useState({ seq: 0 })[0];
      var reveal = Reveal({ api, C, React, h, onError: function(text) {
        msgS[1](text);
      } });
      var rows = listS[0].rows;
      function load() {
        if (guard.locked) {
          listS[1]({ loading: false, rows: [], error: "" });
          return;
        }
        var seq = inflight.seq += 1;
        listS[1](function(old) {
          return Object.assign({}, old, { loading: true });
        });
        Promise.all([
          // 类型不走服务端 kind 参数：列表本来就全量返回（不分页），在渲染前按多选结果过滤，
          // 勾选/取消就立即生效，不会出现「请求带的是上一次筛选值」的晚一拍问题。
          // 将来若给凭据列表加分页，必须把这段过滤搬回服务端（listSecrets 的 kinds 数组）。
          C.call(api, "vault.secretList", { q: qS[0] }),
          C.call(api, "vault.status").catch(function() {
            return null;
          }),
          C.call(api, "vault.setList", {}).catch(function() {
            return { items: [] };
          })
        ]).then(function(r) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, rows: r[0] && (r[0].items || r[0].secrets) || [], error: "" });
          statusS[1](r[1]);
          setsS[1](r[2] && r[2].items || []);
        }).catch(function(e) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, rows: [], error: C.errText(e) });
        });
      }
      React.useEffect(function() {
        if (!guard.ready) return;
        inflight.seq += 1;
        if (guard.locked) {
          listS[1]({ loading: false, rows: [], error: "" });
          reveal.close();
          unlockS[1](null);
          delS[1](null);
          setsOfS[1](null);
          formS[1](emptyForm());
          editingS[1](false);
          showSecretS[1](false);
          fillPendingS[1](null);
          formS[1](emptyForm());
          msgS[1]("");
          return;
        }
        load();
      }, [guard.ready, guard.locked]);
      function startCreate() {
        formS[1](emptyForm());
        showSecretS[1](false);
        editingS[1](true);
        msgS[1]("");
      }
      function startEdit(row) {
        showSecretS[1](false);
        var meta = {};
        try {
          meta = JSON.parse(row.meta || "{}");
        } catch (e) {
          meta = {};
        }
        formS[1]({
          id: row.id,
          name: row.name,
          kinds: K.kindsOf(row),
          secret: "",
          note: noteOf(meta),
          multiline: meta.multiline === true
        });
        editingS[1](true);
        msgS[1]("");
        fillSecret(row, false);
      }
      function fillSecret(row, retried) {
        fillS[1](true);
        C.call(api, "vault.secretReveal", { id: row.id }).then(function(r) {
          fillS[1](false);
          formS[1](function(old) {
            if (!old || old.id !== row.id || old.secret) return old;
            var filled = r && r.secret || "";
            var multi = old.multiline || /[\r\n]/.test(filled);
            return Object.assign({}, old, { secret: filled, multiline: multi });
          });
        }).catch(function(e) {
          fillS[1](false);
          var text = C.errText(e);
          if (isLockedText(text) && !retried) {
            fillPendingS[1]({ row, retried: true });
            askUnlock("\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u8F93\u5165\u4E3B\u53E3\u4EE4\u540E\u4F1A\u81EA\u52A8\u56DE\u586B\u5F53\u524D\u660E\u6587\u3002");
            return;
          }
          msgS[1]("\u6CA1\u80FD\u8BFB\u5230\u5F53\u524D\u660E\u6587\uFF1A" + text);
        });
      }
      function closeForm() {
        editingS[1](false);
        showSecretS[1](false);
        fillPendingS[1](null);
        formS[1](emptyForm());
      }
      function isLockedText(text) {
        return /保险箱已锁定|请先解锁/.test(String(text || ""));
      }
      function askUnlock(hint) {
        unlockS[1]({ value: "", busy: false, error: hint || "" });
      }
      function confirmUnlock() {
        var u = unlockS[0];
        if (!u || !u.value) return;
        unlockS[1](Object.assign({}, u, { busy: true, error: "" }));
        C.call(api, "vault.unlock", { passphrase: u.value }).then(function() {
          var p = fillPendingS[0];
          unlockS[1](null);
          msgS[1]("");
          fillPendingS[1](null);
          if (p) fillSecret(p.row, true);
          else if (editingS[0]) save(true);
          else load();
        }).catch(function(e) {
          unlockS[1](Object.assign({}, u, { busy: false, error: C.errText(e) }));
        });
      }
      function save(alreadyUnlocked) {
        var f = formS[0];
        if (!f.name.trim()) return msgS[1]("\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A");
        if (!f.secret) return msgS[1]("\u8BF7\u586B\u5199\u660E\u6587");
        if (!alreadyUnlocked && statusS[0] && statusS[0].locked) {
          msgS[1]("\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u8BF7\u5148\u89E3\u9501\u518D\u4FDD\u5B58");
          askUnlock("\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u8F93\u5165\u4E3B\u53E3\u4EE4\u540E\u4F1A\u81EA\u52A8\u7EE7\u7EED\u4FDD\u5B58\u3002");
          return;
        }
        busyS[1](true);
        msgS[1]("");
        var meta = {};
        var note = (f.note || "").trim();
        if (note) meta.note = note;
        if (f.multiline && (f.kinds || []).indexOf("text") >= 0) meta.multiline = true;
        var payload = {
          name: f.name.trim(),
          kinds: f.kinds,
          meta
        };
        payload.secret = f.secret;
        if (f.id) payload.id = f.id;
        var p = f.id ? C.call(api, "vault.secretUpdate", payload) : C.call(api, "vault.secretCreate", payload);
        p.then(function() {
          busyS[1](false);
          editingS[1](false);
          showSecretS[1](false);
          formS[1](emptyForm());
          load();
        }).catch(function(e) {
          busyS[1](false);
          var text = C.errText(e);
          msgS[1](text);
          load();
          if (isLockedText(text)) askUnlock("\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u8F93\u5165\u4E3B\u53E3\u4EE4\u540E\u4F1A\u81EA\u52A8\u7EE7\u7EED\u4FDD\u5B58\u3002");
        });
      }
      function remove(row) {
        delS[1]({ row });
      }
      function confirmRemove() {
        var d = delS[0];
        if (!d) return;
        busyS[1](true);
        msgS[1]("");
        C.call(api, "vault.secretDelete", { id: d.row.id }).then(function() {
          busyS[1](false);
          delS[1](null);
          load();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function openSets(row) {
        msgS[1]("");
        setsOfS[1]({ row });
      }
      function renderSetsDialog() {
        var d = setsOfS[0];
        if (!d) return null;
        var items = (d.row.setIds || []).map(function(id) {
          return { id, name: setIndex[id] && setIndex[id].name || id, count: setIndex[id] ? setIndex[id].count : 0 };
        }).sort(function(a, b) {
          return String(a.name).localeCompare(String(b.name), "zh-Hans-CN");
        });
        return h(
          Dialog,
          {
            h,
            React,
            title: "\u6240\u5C5E\u51ED\u636E\u96C6",
            titleId: "wbv-sets-of-title",
            onClose: function() {
              setsOfS[1](null);
            },
            closeLabel: "\u5173\u95ED"
          },
          h("p", { className: "wbv-modal-sub" }, "\u300C" + d.row.name + "\u300D\u5171 " + items.length + " \u4E2A\u51ED\u636E\u96C6\uFF1B\u51ED\u636E\u96C6\u5F52\u5C5E\u5728\u300C\u51ED\u636E\u96C6\u300D\u9875\u4FEE\u6539\u3002"),
          items.length ? h(
            "div",
            { className: "wbv-chips wbv-sets-of" },
            items.map(function(item) {
              return h(
                "span",
                { key: item.id, className: "wbv-chip", title: item.name + " \xB7 " + item.count + " \u6761" },
                h("span", null, item.name),
                h("span", { className: "wbv-muted" }, item.count + " \u6761")
              );
            })
          ) : h(C.Empty, { h, text: "\u672A\u52A0\u5165\u4EFB\u4F55\u51ED\u636E\u96C6" }),
          h(
            "div",
            { className: "wbv-modal-foot" },
            h(C.Btn, { h, onClick: function() {
              setsOfS[1](null);
            } }, "\u5173\u95ED")
          )
        );
      }
      function revealRow(row) {
        msgS[1]("");
        reveal.show(row);
      }
      var setIndex = {};
      setsS[0].forEach(function(s) {
        setIndex[s.id] = { name: s.name, count: Number(s.secretCount || 0) };
      });
      if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h, text: "\u6B63\u5728\u8BFB\u53D6\u4FDD\u9669\u7BB1\u72B6\u6001\u2026" }));
      if (guard.locked) return h(Lock2.Panel, { h, C, lang, error: guard.error });
      var locked = statusS[0] && statusS[0].locked;
      var pickedKinds = kindsS[0] || [];
      var allKindsPicked = pickedKinds.length >= K.CREATABLE_KINDS.length;
      var visibleRows = pickedKinds.length ? rows.filter(function(row) {
        return K.matchesKinds(row, pickedKinds);
      }) : [];
      var filtered = Boolean(qS[0] || !allKindsPicked);
      var columns = [
        { key: "name", label: "\u540D\u79F0" },
        { key: "kind", label: "\u7C7B\u578B", className: "wbv-c-kind" },
        { key: "note", label: "\u5907\u6CE8" },
        { key: "used", label: "\u6700\u8FD1\u4F7F\u7528", className: "wbv-c-used" },
        { key: "ops", label: "\u64CD\u4F5C", align: "right" }
      ];
      function renderRow(row) {
        var meta = {};
        try {
          meta = JSON.parse(row.meta || "{}");
        } catch (e) {
          meta = {};
        }
        var sets = row.setIds || [];
        return h(
          "tr",
          { key: row.id },
          h("td", null, h("div", { className: "wbv-cell-main" }, row.name), h("div", { className: "wbv-cell-sub" }, row.id)),
          h("td", { className: "wbv-c-kind", title: K.kindsText(K.kindsOf(row)) }, K.kindPills(h, K.kindsOf(row))),
          h("td", null, noteOf(meta) || "\u2014"),
          h("td", { className: "wbv-c-used" }, C.fmtTime(row.lastUsedAt, lang)),
          h("td", null, h(
            "div",
            { className: "wbv-actions" },
            h(C.Btn, { h, kind: "ghost", onClick: function() {
              revealRow(row);
            } }, iconLabel(h, Eye2, "\u67E5\u770B")),
            h(C.Btn, { h, kind: "ghost", onClick: function() {
              startEdit(row);
            } }, iconLabel(h, Pencil2, "\u7F16\u8F91")),
            // 凭据集信息改到操作列：一条凭据可能挂十几个凭据集，铺在列表里会把行高撑成好几行。
            h(C.Btn, {
              h,
              kind: "ghost",
              title: "\u67E5\u770B\u6240\u5C5E\u51ED\u636E\u96C6",
              "aria-label": "\u67E5\u770B\u6240\u5C5E\u51ED\u636E\u96C6",
              onClick: function() {
                openSets(row);
              }
            }, iconLabel(h, Folders, "\u6240\u5C5E\u51ED\u636E\u96C6")),
            h(C.Btn, { h, kind: "ghost wbv-delete", onClick: function() {
              remove(row);
            } }, iconLabel(h, Trash2, "\u5220\u9664"))
          ))
        );
      }
      return h(
        "div",
        { className: "wbv" },
        reveal.view,
        h(P.PageHead, {
          h,
          count: listS[0].loading ? "" : visibleRows.length + " \u6761\u51ED\u636E",
          actions: [
            h(C.Btn, { h, key: "refresh", onClick: load }, iconLabel(h, Refresh, "\u5237\u65B0", { short: true })),
            locked ? h(C.Btn, { h, key: "unlock", kind: "primary", onClick: function() {
              askUnlock("");
            } }, iconLabel(h, Unlock, "\u89E3\u9501", { short: true })) : null,
            h(C.Btn, { h, key: "create", kind: "primary", onClick: startCreate }, iconLabel(h, Plus2, "\u65B0\u589E\u51ED\u636E", { short: true }))
          ]
        }),
        h(
          P.Toolbar,
          { h },
          h(P.Input, {
            h,
            className: "wbv-search",
            placeholder: "\u641C\u7D22\u540D\u79F0\u3001\u5907\u6CE8\u6216\u51ED\u636E\u96C6",
            "aria-label": "\u641C\u7D22\u51ED\u636E",
            value: qS[0],
            onChange: function(e) {
              qS[1](e.target.value);
            },
            onKeyDown: function(e) {
              if (e.key === "Enter") load();
            }
          }),
          h(SearchPicker, {
            h,
            React,
            mode: "multi",
            selectAll: true,
            label: "\u7C7B\u578B",
            title: "\u51ED\u636E\u7C7B\u578B",
            items: KIND_ITEMS,
            selected: pickedKinds,
            autoFocus: false,
            classes: { root: "wbv-filter", btn: "wbv-filter-btn", btnOn: "on", menu: "wbv-filter-menu" },
            texts: {
              all: "\u51ED\u636E\u7C7B\u578B",
              selected: "\u5DF2\u9009",
              clear: "\u6E05\u7A7A",
              selectAll: "\u5168\u9009",
              searchPlaceholder: "\u641C\u7D22\u7C7B\u578B",
              empty: "\u6CA1\u6709\u53EF\u9009\u7C7B\u578B",
              noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u7C7B\u578B",
              noMore: "\u5171 " + K.CREATABLE_KINDS.length + " \u79CD\u7C7B\u578B"
            },
            onChange: function(next) {
              kindsS[1](next);
            }
          }),
          h("span", { className: "wbv-toolbar-tail" })
        ),
        locked ? h(N.Notice, { h, kind: "error", text: "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF1A\u65B0\u589E\u3001\u7F16\u8F91\u548C\u67E5\u770B\u660E\u6587\u90FD\u9700\u8981\u5148\u7528\u4E3B\u53E3\u4EE4\u89E3\u9501\u3002\u70B9\u53F3\u4E0A\u89D2\u300C\u89E3\u9501\u300D\uFF0C\u6216\u76F4\u63A5\u4FDD\u5B58\u65F6\u6309\u63D0\u793A\u89E3\u9501\u3002" }) : null,
        h(N.Notice, { h, kind: "error", text: listS[0].error || msgS[0] }),
        listS[0].loading ? h(C.Empty, { h, text: "\u8BFB\u53D6\u4E2D\u2026" }) : !pickedKinds.length ? h(P.EmptyState, {
          h,
          icon: GLYPHS2["tag"],
          title: "\u672A\u9009\u62E9\u7C7B\u578B",
          hint: "\u7C7B\u578B\u7B5B\u9009\u91CC\u81F3\u5C11\u8981\u52FE\u9009\u4E00\u79CD\u7C7B\u578B\uFF1B\u70B9\u300C\u5168\u9009\u300D\u53EF\u4EE5\u6062\u590D\u663E\u793A\u5168\u90E8\u51ED\u636E\u3002"
        }) : visibleRows.length === 0 ? h(
          P.EmptyState,
          {
            h,
            icon: filtered ? GLYPHS2["search"] : KeyIcon,
            title: filtered ? "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E" : "\u8FD8\u6CA1\u6709\u51ED\u636E",
            hint: filtered ? "\u6362\u4E2A\u5173\u952E\u8BCD\u6216\u7C7B\u578B\u8BD5\u8BD5\u3002" : "\u65B0\u589E\u4E00\u6761\u540E\uFF0C\u628A\u5B83\u52A0\u5165\u51ED\u636E\u96C6\uFF1B\u7AD9\u70B9\u8D26\u53F7\u4F1A\u81EA\u52A8\u7528\u8D26\u53F7 id \u4F5C\u4E3A\u51ED\u636E\u96C6\u540D\uFF0C\u5E76\u628A\u767B\u5F55\u540D\u5199\u8FDB\u8D26\u53F7\u3002"
          },
          filtered ? null : h(C.Btn, { h, kind: "primary", onClick: startCreate }, iconLabel(h, Plus2, "\u65B0\u589E\u51ED\u636E", { short: true }))
        ) : h(P.DataTable, { h, label: "\u51ED\u636E\u5217\u8868", columns, rows: visibleRows, renderRow }),
        editingS[0] ? h(FormDialog, {
          h,
          React,
          title: formS[0].id ? "\u7F16\u8F91\u51ED\u636E" : "\u65B0\u589E\u51ED\u636E",
          titleId: "wbv-secret-form-title",
          icon: formS[0].id ? "pencil" : "plus",
          bodyClassName: "wbv-modal-body",
          steps: [
            {
              key: "basic",
              label: "\u57FA\u672C\u4FE1\u606F",
              hint: "\u540D\u79F0\u4E0E\u7C7B\u578B",
              render: function(hh) {
                return hh(
                  "div",
                  { className: "wbctl-form" },
                  hh(
                    C.Field,
                    { h: hh, label: "\u540D\u79F0" },
                    hh(P.Input, {
                      h: hh,
                      value: formS[0].name,
                      placeholder: "\u5982 \u5DE5\u4F5C\u90AE\u7BB1 / GitHub",
                      onChange: function(e) {
                        formS[1](Object.assign({}, formS[0], { name: e.target.value }));
                      }
                    })
                  ),
                  hh(
                    C.Field,
                    { h: hh, label: "\u7C7B\u578B\uFF08\u53EF\u591A\u9009\uFF09", hint: "\u81F3\u5C11\u4E00\u4E2A\uFF1B\u540C\u4E00\u6761\u51ED\u636E\u53EF\u540C\u65F6\u662F\u8D26\u53F7\u4E0E\u5BC6\u7801" },
                    K.kindChecks(hh, formS[0].kinds, function(kind) {
                      var next = K.toggleKind(formS[0].kinds, kind);
                      formS[1](Object.assign({}, formS[0], {
                        kinds: next,
                        multiline: next.indexOf("text") >= 0
                      }));
                    })
                  )
                );
              },
              validate: function() {
                if (!formS[0].name.trim()) return "\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A";
                return (formS[0].kinds || []).length ? "" : "\u7C7B\u578B\u81F3\u5C11\u8981\u9009\u4E00\u4E2A";
              }
            },
            {
              key: "secret",
              label: "\u660E\u6587\u4E0E\u5907\u6CE8",
              hint: "\u5FC5\u586B",
              render: function(hh) {
                return hh(
                  "div",
                  { className: "wbctl-form" },
                  (formS[0].kinds || []).indexOf("text") >= 0 ? hh(
                    "div",
                    { className: "full" },
                    hh(
                      C.Field,
                      { h: hh, label: "\u5185\u5BB9\u683C\u5F0F", hint: "\u591A\u884C\u4F1A\u539F\u6837\u4FDD\u5B58\u6362\u884C\u4E0E\u7A7A\u884C\uFF0C\u9002\u5408\u5907\u7528\u7801\u3001\u8BF4\u660E\u3001\u8DEF\u7531\u4FE1\u606F" },
                      hh(Switch, {
                        h: hh,
                        checked: formS[0].multiline === true,
                        label: formS[0].multiline ? "\u591A\u884C" : "\u5355\u884C",
                        onChange: function() {
                          formS[1](Object.assign({}, formS[0], { multiline: formS[0].multiline !== true }));
                        }
                      })
                    )
                  ) : null,
                  hh(
                    "div",
                    { className: "full" },
                    hh(
                      C.Field,
                      {
                        h: hh,
                        label: "\u660E\u6587",
                        hint: formS[0].id ? "\u5DF2\u56DE\u586B\u5F53\u524D\u660E\u6587\uFF08\u9ED8\u8BA4\u906E\u853D\uFF0C\u70B9\u53F3\u4FA7\u773C\u775B\u67E5\u770B\uFF09\uFF1B\u4FDD\u5B58\u540E\u8986\u76D6\u539F\u503C" : "\u660E\u6587\u53EA\u5728\u672C\u673A\u52A0\u5BC6\u4FDD\u5B58\uFF0C\u4E0D\u4F1A\u8FDB\u65E5\u5FD7"
                      },
                      hh(SecretField, {
                        h: hh,
                        show: showSecretS[0],
                        value: formS[0].secret,
                        multiline: formS[0].multiline === true,
                        placeholder: formS[0].id ? fillS[0] ? "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u660E\u6587\u2026" : "\u5F53\u524D\u660E\u6587" : formS[0].multiline ? "\u6574\u6BB5\u6587\u672C\uFF0C\u53EF\u6362\u884C" : "\u5BC6\u7801 / \u624B\u673A\u53F7 / \u8BC1\u4EF6\u53F7 / token",
                        onChange: function(v) {
                          formS[1](Object.assign({}, formS[0], { secret: v }));
                        },
                        onToggle: function() {
                          showSecretS[1](!showSecretS[0]);
                        }
                      })
                    )
                  ),
                  hh(
                    "div",
                    { className: "full" },
                    hh(
                      C.Field,
                      { h: hh, label: "\u5907\u6CE8", hint: "\u975E\u654F\u611F\u4FE1\u606F\uFF08\u7528\u6237\u540D\u3001URL\u3001\u8FC7\u671F\u63D0\u9192\uFF09" },
                      hh(P.Input, {
                        h: hh,
                        value: formS[0].note || "",
                        placeholder: "\u4F8B\u5982\uFF1A\u7528\u6237\u540D\u3001URL\u3001\u8FC7\u671F\u63D0\u9192",
                        onChange: function(e) {
                          formS[1](Object.assign({}, formS[0], { note: e.target.value }));
                        }
                      })
                    )
                  )
                );
              },
              validate: function() {
                if (fillS[0]) return "\u6B63\u5728\u8BFB\u53D6\u5F53\u524D\u660E\u6587\uFF0C\u8BF7\u7A0D\u5019";
                return formS[0].secret ? "" : "\u8BF7\u586B\u5199\u660E\u6587";
              }
            }
          ],
          submitting: busyS[0] || fillS[0],
          error: msgS[0],
          onClose: busyS[0] ? null : closeForm,
          onSubmit: function() {
            save(false);
          },
          submitText: "\u4FDD\u5B58",
          cancelText: "\u53D6\u6D88",
          nextText: "\u4E0B\u4E00\u6B65",
          backText: "\u4E0A\u4E00\u6B65"
        }) : null,
        unlockS[0] ? h(AskPassphrase, {
          h,
          React,
          C,
          title: "\u89E3\u9501\u4FDD\u9669\u7BB1",
          hint: "\u89E3\u9501\u72B6\u6001\u53EA\u4FDD\u5B58\u5728\u5F53\u524D\u8FDB\u7A0B\u5185\u5B58\uFF0C\u7A7A\u95F2\u8D85\u65F6\u4F1A\u81EA\u52A8\u9501\u5B9A\u3002",
          label: "\u4E3B\u53E3\u4EE4",
          value: unlockS[0].value,
          busy: unlockS[0].busy,
          error: unlockS[0].error,
          show: unlockS[0].show,
          onChange: function(v) {
            unlockS[1](Object.assign({}, unlockS[0], { value: v }));
          },
          onToggle: function() {
            unlockS[1](Object.assign({}, unlockS[0], { show: !unlockS[0].show }));
          },
          onCancel: function() {
            if (unlockS[0].busy) return;
            unlockS[1](null);
            if (fillPendingS[0]) {
              fillPendingS[1](null);
              closeForm();
              msgS[1]("\u5DF2\u5173\u95ED\u7F16\u8F91\uFF1A\u67E5\u770B\u5F53\u524D\u660E\u6587\u9700\u8981\u5148\u89E3\u9501\u3002");
            }
          },
          onConfirm: confirmUnlock
        }) : null,
        renderSetsDialog(),
        delS[0] ? h(ConfirmDialog, {
          h,
          React,
          title: "\u5220\u9664\u51ED\u636E\u300C" + delS[0].row.name + "\u300D\uFF1F",
          message: "\u7ED1\u5B9A\u5B83\u7684\u8FDE\u63A5\u5668\u4F1A\u5931\u6548\uFF1B\u5220\u9664\u540E\u660E\u6587\u65E0\u6CD5\u6062\u590D\u3002",
          confirmText: "\u786E\u8BA4\u5220\u9664",
          busyText: "\u5220\u9664\u4E2D\u2026",
          busy: busyS[0],
          onCancel: function() {
            if (!busyS[0]) delS[1](null);
          },
          onConfirm: confirmRemove
        }) : null
      );
    };
    function noteOf(meta) {
      if (!meta) return "";
      if (meta.note) return String(meta.note);
      return [meta.username, meta.url].filter(Boolean).join(" \xB7 ");
    }
    function emptyForm() {
      return { id: "", name: "", kinds: ["password"], secret: "", note: "", multiline: false };
    }
    module2.exports.noteOf = noteOf;
  }
});

// packages/addons/vault/client/views/sets.cjs
var require_sets = __commonJS({
  "packages/addons/vault/client/views/sets.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var N = require_notice();
    var P = require_page();
    var K = require_kinds();
    var Lock2 = require_lock();
    var Dialog = require_dialog().Dialog;
    var ConfirmDialog = require_dialog().ConfirmDialog;
    var FormDialog = require_dialog().FormDialog;
    var GLYPHS2 = require_icons2().ICONS;
    var Icon2 = require_icons2().Icon;
    var FilterChecklist = require_filter_checklist();
    var Reveal = require_reveal();
    var iconLabel = require_icon_label();
    var ListPager = require_list_pager();
    var Layers2 = GLYPHS2["layers"];
    var Eye2 = GLYPHS2["eye"];
    var Refresh = GLYPHS2["refresh-cw"];
    var Plus2 = GLYPHS2["plus"];
    var SET_PAGE_SIZE = 10;
    module2.exports = function SetsView(props) {
      var h = props.h;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React;
      var listS = React.useState({ loading: true, items: [], error: "" });
      var secretsS = React.useState([]);
      var groupsS = React.useState([]);
      var activeS = React.useState(null);
      var detailS = React.useState({ setId: "", secrets: [], groups: [], error: "" });
      var qS = React.useState("");
      var pageS = React.useState(1);
      var msgS = React.useState("");
      var busyS = React.useState(false);
      var draftS = React.useState(null);
      var delS = React.useState(null);
      var pickQS = React.useState("");
      var guard = Lock2.use({ api, C, React });
      var inflight = React.useState({ seq: 0 })[0];
      var reveal = Reveal({ api, C, React, h, onError: function(text) {
        msgS[1](text);
      } });
      function load() {
        var seq = inflight.seq += 1;
        listS[1](function(old) {
          return Object.assign({}, old, { loading: true });
        });
        Promise.all([
          C.call(api, "vault.setList", { q: qS[0] }),
          C.call(api, "vault.secretList", {}),
          C.call(api, "vault.groupList", {})
        ]).then(function(r) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, items: r[0] && r[0].items || [], error: "" });
          secretsS[1](r[1] && (r[1].items || r[1].secrets) || []);
          groupsS[1](r[2] && r[2].items || []);
          if (activeS[0]) return open(activeS[0]).then(null, function() {
          });
        }).catch(function(e) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, items: [], error: C.errText(e) });
        });
      }
      React.useEffect(function() {
        if (!guard.ready) return;
        inflight.seq += 1;
        if (guard.locked) {
          listS[1]({ loading: false, items: [], error: "" });
          secretsS[1]([]);
          groupsS[1]([]);
          activeS[1](null);
          detailS[1]({ setId: "", secrets: [], groups: [], error: "" });
          qS[1]("");
          draftS[1](null);
          delS[1](null);
          reveal.close();
          msgS[1]("");
          return;
        }
        load();
      }, [guard.ready, guard.locked]);
      function open(row) {
        activeS[1](row);
        detailS[1]({ setId: row.id, secrets: [], groups: [], error: "" });
        var seq = inflight.seq += 1;
        return C.call(api, "vault.setGet", { id: row.id }).then(function(r) {
          if (inflight.seq !== seq) return;
          detailS[1]({ setId: row.id, secrets: r && r.secrets || [], groups: r && r.groupIds || [], error: "" });
        }).catch(function(e) {
          if (inflight.seq !== seq) return;
          detailS[1]({ setId: row.id, secrets: [], groups: [], error: C.errText(e) });
        });
      }
      function startCreate() {
        draftS[1]({ name: "", description: "", secretIds: [], prevSecretIds: [], notes: {} });
        pickQS[1]("");
        msgS[1]("");
      }
      function startEdit(set) {
        var current = detailS[0].setId === set.id ? detailS[0].secrets : [];
        var ids = current.map(function(s) {
          return s.id;
        });
        var notes = {};
        current.forEach(function(s) {
          if (s.note) notes[s.id] = s.note;
        });
        draftS[1]({
          id: set.id,
          name: set.name,
          description: set.description || "",
          secretIds: ids,
          prevSecretIds: ids.slice(),
          notes
        });
        pickQS[1]("");
        msgS[1]("");
      }
      function saveDraft() {
        var d = draftS[0];
        if (!d || !String(d.name || "").trim()) return msgS[1]("\u51ED\u636E\u96C6\u540D\u4E0D\u80FD\u4E3A\u7A7A");
        busyS[1](true);
        msgS[1]("");
        var secrets = [];
        var next = d.secretIds || [];
        var notes = d.notes || {};
        next.forEach(function(id) {
          secrets.push({ id, note: String(notes[id] || "") });
        });
        var body = {
          name: String(d.name).trim(),
          description: d.description || ""
        };
        if (secrets.length) body.secrets = secrets;
        var req = d.id ? C.call(api, "vault.setUpdate", Object.assign({ id: d.id }, body)) : C.call(api, "vault.setCreate", body);
        req.then(function() {
          var removed = (d.prevSecretIds || []).filter(function(id) {
            return next.indexOf(id) < 0;
          });
          if (!d.id || !removed.length) return null;
          var jobs = removed.map(function(secretId) {
            return C.call(api, "vault.setDetachSecret", { setId: d.id, secretId });
          });
          return Promise.all(jobs).catch(function(e) {
            msgS[1]("\u51ED\u636E\u96C6\u5DF2\u4FDD\u5B58\uFF0C\u4F46\u6709\u51ED\u636E\u6CA1\u80FD\u79FB\u51FA\uFF1A" + C.errText(e));
          });
        }).then(function() {
          busyS[1](false);
          draftS[1](null);
          if (!d.id) pageS[1](1);
          load();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function removeSet(set) {
        delS[1]({ set });
      }
      function confirmRemoveSet() {
        var d = delS[0];
        if (!d) return;
        busyS[1](true);
        msgS[1]("");
        C.call(api, "vault.setDelete", { id: d.set.id }).then(function() {
          busyS[1](false);
          delS[1](null);
          activeS[1](null);
          load();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function toggleGroup(groupId, on) {
        busyS[1](true);
        msgS[1]("");
        var action = on ? "vault.groupAttachSet" : "vault.groupDetachSet";
        C.call(api, action, { groupId, setId: activeS[0].id }).then(function() {
          busyS[1](false);
          open(activeS[0]);
          load();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      var items = listS[0].items.filter(function(set) {
        var q = qS[0].trim();
        if (!q) return true;
        return (set.name || "").indexOf(q) >= 0 || (set.description || "").indexOf(q) >= 0;
      });
      var page = ListPager.clampPage(pageS[0], items.length, SET_PAGE_SIZE);
      var pagedItems = ListPager.pageSlice(items, page, SET_PAGE_SIZE);
      var detail = detailS[0];
      if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h, text: "\u6B63\u5728\u8BFB\u53D6\u4FDD\u9669\u7BB1\u72B6\u6001\u2026" }));
      if (guard.locked) return h(Lock2.Panel, { h, C, lang, error: guard.error });
      var active = activeS[0];
      var secretColumns = [
        { key: "name", label: "\u540D\u79F0" },
        { key: "kind", label: "\u7C7B\u578B" },
        { key: "note", label: "\u672C\u51ED\u636E\u96C6\u5907\u6CE8" },
        { key: "updated", label: "\u66F4\u65B0\u65F6\u95F4" },
        { key: "ops", label: "\u64CD\u4F5C", align: "right" }
      ];
      return h(
        "div",
        { className: "wbv" },
        reveal.view,
        h(P.PageHead, {
          h,
          count: listS[0].loading ? "" : items.length + " \u4E2A\u51ED\u636E\u96C6",
          actions: [
            h(
              C.Btn,
              { h, key: "refresh", onClick: load },
              h(Icon2, { name: "refresh-cw", size: "inline", "aria-hidden": true }),
              "\u5237\u65B0"
            ),
            h(
              C.Btn,
              { h, key: "create", kind: "primary", onClick: startCreate },
              h(Icon2, { name: "plus", size: "inline", "aria-hidden": true }),
              "\u65B0\u5EFA\u51ED\u636E\u96C6"
            )
          ]
        }),
        h(
          P.Toolbar,
          { h },
          h(P.Input, {
            h,
            className: "wbv-search",
            placeholder: "\u641C\u7D22\u51ED\u636E\u96C6\u540D\u6216\u63CF\u8FF0",
            "aria-label": "\u641C\u7D22\u51ED\u636E\u96C6",
            value: qS[0],
            onChange: function(e) {
              qS[1](e.target.value);
              pageS[1](1);
            }
          }),
          h("span", { className: "wbv-toolbar-tail" })
        ),
        h(N.Notice, { h, kind: "error", text: listS[0].error || msgS[0] }),
        h(
          "div",
          { className: "wbv-split" },
          h(
            "div",
            { className: "wbv-list" },
            listS[0].loading ? h(C.Empty, { h, text: "\u8BFB\u53D6\u51ED\u636E\u96C6\u2026" }) : items.length === 0 ? h(P.EmptyState, {
              h,
              icon: qS[0] ? GLYPHS2["search"] : Layers2,
              title: qS[0] ? "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E\u96C6" : "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6",
              hint: qS[0] ? "\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002" : "\u65B0\u5EFA\u4E00\u4E2A\u540E\uFF0C\u53EF\u4EE5\u628A\u51ED\u636E\u548C\u51ED\u636E\u96C6\u7EC4\u90FD\u6302\u8FDB\u6765\u3002"
            }, h(
              C.Btn,
              { h, kind: "primary", onClick: startCreate },
              h(Icon2, { name: "plus", size: "inline", "aria-hidden": true }),
              "\u65B0\u5EFA\u51ED\u636E\u96C6"
            )) : pagedItems.map(function(set) {
              var on = active && active.id === set.id;
              return h(
                "button",
                {
                  key: set.id,
                  type: "button",
                  className: "wbv-item" + (on ? " on" : ""),
                  onClick: function() {
                    open(set);
                  }
                },
                h(
                  "div",
                  { className: "wbv-item-top" },
                  h(Icon2, { name: "layers", size: "inline", className: "wbv-item-icon", "aria-hidden": true }),
                  h("span", { className: "wbv-item-title" }, set.name),
                  h("span", { className: "wbv-grow" }),
                  h("span", { className: "wbv-pill" }, (set.secretCount || 0) + " \u6761")
                ),
                h(
                  "div",
                  { className: "wbv-item-sub" },
                  (set.description || "\u2014") + " \xB7 " + (set.groupIds || []).length + " \u4E2A\u51ED\u636E\u96C6\u7EC4"
                )
              );
            }).concat(ListPager.pageCount(items.length, SET_PAGE_SIZE) > 1 ? [h(ListPager, {
              h,
              key: "__pager",
              page,
              pageSize: SET_PAGE_SIZE,
              total: items.length,
              label: "\u51ED\u636E\u96C6",
              onChange: function(next) {
                pageS[1](next);
              }
            })] : [])
          ),
          h(
            P.Card,
            {
              h,
              title: active ? active.name : null,
              icon: active ? Layers2 : null,
              actions: active ? [
                h(
                  C.Btn,
                  { h, key: "edit", onClick: function() {
                    startEdit(active);
                  } },
                  h(Icon2, { name: "pencil", size: "inline", "aria-hidden": true }),
                  "\u7F16\u8F91"
                ),
                h(
                  C.Btn,
                  { h, key: "del", kind: "danger", onClick: function() {
                    removeSet(active);
                  } },
                  h(Icon2, { name: "trash-2", size: "inline", "aria-hidden": true }),
                  "\u5220\u9664\u51ED\u636E\u96C6"
                )
              ] : null
            },
            !active ? h(C.Empty, { h, text: "\u5DE6\u4FA7\u9009\u4E00\u4E2A\u51ED\u636E\u96C6\uFF0C\u67E5\u770B\u51ED\u636E\u4E0E\u51ED\u636E\u96C6\u7EC4\u3002" }) : h(
              React.Fragment,
              null,
              h(
                "div",
                { className: "wbv-muted", style: { marginBottom: "10px" } },
                active.description || "\u672A\u586B\u5199\u63CF\u8FF0"
              ),
              detail.error ? h(N.Notice, { h, kind: "error", text: detail.error }) : null,
              h(
                "div",
                { className: "wbv-section-title" },
                h(Icon2, { name: "key-round", size: "section", "aria-hidden": true }),
                "\u51ED\u636E\u96C6\u5185\u51ED\u636E"
              ),
              detail.secrets.length === 0 ? h("div", { className: "wbv-muted" }, "\u8FD8\u6CA1\u6709\u51ED\u636E\u3002\u70B9\u53F3\u4E0A\u89D2\u300C\u7F16\u8F91\u300D\uFF0C\u5728\u9762\u677F\u91CC\u52FE\u9009\u8981\u6302\u5165\u7684\u51ED\u636E\u3002") : h(P.DataTable, {
                h,
                label: "\u51ED\u636E\u96C6\u5185\u51ED\u636E",
                columns: secretColumns,
                rows: detail.secrets,
                renderRow: function(s) {
                  return h(
                    "tr",
                    { key: s.id },
                    h("td", null, h("div", { className: "wbv-cell-main" }, s.name)),
                    h("td", { title: K.kindsText(K.kindsOf(s)) }, K.kindPills(h, K.kindsOf(s))),
                    h(
                      "td",
                      { className: "wbv-note-cell" },
                      s.note ? s.note : h("span", { className: "wbv-muted" }, "\u672A\u586B\u5907\u6CE8")
                    ),
                    h("td", null, C.fmtTime(s.updatedAt, lang)),
                    h("td", null, h(
                      "div",
                      { className: "wbv-actions" },
                      h(C.Btn, {
                        h,
                        kind: "ghost",
                        disabled: reveal.busy,
                        title: "\u67E5\u770B\u660E\u6587",
                        "aria-label": "\u67E5\u770B\u660E\u6587",
                        onClick: function() {
                          reveal.show(s);
                        }
                      }, iconLabel(h, Eye2, "\u67E5\u770B\u660E\u6587"))
                    ))
                  );
                }
              }),
              h(
                "div",
                { className: "wbv-section-title", style: { marginTop: "14px" } },
                h(Icon2, { name: "folder-tree", size: "card", "aria-hidden": true }),
                "\u6302\u9760\u51ED\u636E\u96C6\u7EC4"
              ),
              h(
                "div",
                { className: "wbv-chips" },
                groupsS[0].length === 0 ? h("span", { className: "wbv-muted" }, "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6\u7EC4\u3002") : groupsS[0].map(function(g) {
                  var on = detail.groups.indexOf(g.id) >= 0;
                  return h(
                    "label",
                    { key: g.id, className: "wbv-chip", style: { cursor: "pointer" } },
                    h("input", { type: "checkbox", checked: on, disabled: busyS[0], onChange: function(e) {
                      toggleGroup(g.id, e.target.checked);
                    } }),
                    h("span", null, g.name)
                  );
                })
              )
            )
          )
        ),
        draftS[0] ? h(FormDialog, {
          h,
          React,
          title: draftS[0].id ? "\u7F16\u8F91\u51ED\u636E\u96C6" : "\u65B0\u5EFA\u51ED\u636E\u96C6",
          titleId: "wbv-set-form-title",
          icon: draftS[0].id ? "pencil" : "plus",
          bodyClassName: "wbv-modal-body",
          steps: [
            {
              key: "basic",
              label: "\u57FA\u672C\u4FE1\u606F",
              hint: "\u51ED\u636E\u96C6\u540D\u4E0E\u5916\u89C2",
              render: function(hh) {
                return hh(
                  "div",
                  { className: "wbctl-form" },
                  hh(
                    C.Field,
                    { h: hh, label: "\u51ED\u636E\u96C6\u540D", hint: "\u51ED\u636E\u96C6\u662F\u51ED\u636E\u7684\u5F52\u7C7B\u5BB9\u5668\uFF0C\u540D\u79F0\u5728\u51ED\u636E\u96C6\u9875\u53EF\u89C1" },
                    hh(P.Input, {
                      h: hh,
                      autoFocus: true,
                      value: draftS[0].name,
                      placeholder: "\u5982 acc_1 / \u5DE5\u4F5C\u90AE\u7BB1",
                      onChange: function(e) {
                        draftS[1](Object.assign({}, draftS[0], { name: e.target.value }));
                      }
                    })
                  ),
                  hh(
                    C.Field,
                    { h: hh, label: "\u63CF\u8FF0", hint: "\u53EF\u9009\uFF0C\u4E00\u53E5\u8BDD\u8BF4\u660E\u7528\u9014" },
                    hh(P.Input, {
                      h: hh,
                      value: draftS[0].description,
                      placeholder: "\u53EF\u9009",
                      onChange: function(e) {
                        draftS[1](Object.assign({}, draftS[0], { description: e.target.value }));
                      }
                    })
                  )
                );
              },
              validate: function() {
                return String(draftS[0].name || "").trim() ? "" : "\u51ED\u636E\u96C6\u540D\u4E0D\u80FD\u4E3A\u7A7A";
              }
            },
            {
              key: "secrets",
              label: "\u5173\u8054\u51ED\u636E",
              hint: "\u53EF\u8DF3\u8FC7\uFF1B\u4FDD\u5B58\u51ED\u636E\u96C6\u65F6\u4E00\u5E76\u5EFA\u7ACB\u5173\u8054",
              optional: true,
              render: function(hh) {
                var q = pickQS[0].trim().toLowerCase();
                var rows = secretsS[0].filter(function(sec) {
                  if (!q) return true;
                  var kind = K.KIND_LABEL[sec.kind] || sec.kind || "";
                  return (sec.name || "").toLowerCase().indexOf(q) >= 0 || kind.toLowerCase().indexOf(q) >= 0;
                });
                var notes = draftS[0].notes || {};
                var picked = (draftS[0].secretIds || []).map(function(id) {
                  var hit = secretsS[0].filter(function(sec) {
                    return sec.id === id;
                  })[0];
                  return { id, name: hit ? hit.name : id };
                });
                function setNote(id, value) {
                  var next = Object.assign({}, notes);
                  next[id] = value;
                  draftS[1](Object.assign({}, draftS[0], { notes: next }));
                }
                function toggleSecret(id) {
                  var ids = (draftS[0].secretIds || []).slice();
                  var at = ids.indexOf(id);
                  if (at >= 0) ids.splice(at, 1);
                  else ids.push(id);
                  draftS[1](Object.assign({}, draftS[0], { secretIds: ids }));
                }
                return hh(
                  "div",
                  { className: "wbctl-form" },
                  hh(
                    "div",
                    { className: "full" },
                    picked.length ? hh(C.Field, {
                      h: hh,
                      label: "\u672C\u51ED\u636E\u96C6\u7684\u5907\u6CE8",
                      hint: "\u53EF\u9009\uFF1A\u6BCF\u884C\u53EA\u4F5C\u7528\u4E8E\u300C\u8FD9\u6761\u51ED\u636E + \u8FD9\u4E2A\u51ED\u636E\u96C6\u300D\uFF0C\u4E0D\u5F71\u54CD\u51ED\u636E\u672C\u4F53\u7684\u5907\u6CE8"
                    }, picked.map(function(item) {
                      return hh(
                        "div",
                        { key: item.id, className: "wbv-note-row" },
                        hh("span", { className: "wbv-note-name", title: item.name }, item.name),
                        hh(P.Input, {
                          h: hh,
                          value: notes[item.id] || "",
                          maxLength: 200,
                          placeholder: "\u5982\uFF1A\u5DE5\u4F5C\u90AE\u7BB1 / \u6BCF\u6708\u8F6E\u6362",
                          "aria-label": item.name + " \u7684\u5907\u6CE8",
                          onChange: function(e) {
                            setNote(item.id, e.target.value);
                          }
                        })
                      );
                    })) : null,
                    hh(
                      C.Field,
                      { h: hh, label: "\u51ED\u636E", hint: "\u4E0A\u9762\u76F4\u63A5\u641C\u3001\u4E0B\u9762\u76F4\u63A5\u52FE\uFF1B\u7A7A\u51ED\u636E\u96C6\u4E5F\u80FD\u4FDD\u5B58\uFF0C\u7A0D\u540E\u518D\u6302" },
                      hh(FilterChecklist, {
                        items: rows.map(function(sec) {
                          return { id: sec.id, name: sec.name, meta: K.KIND_LABEL[sec.kind] || sec.kind };
                        }),
                        selected: draftS[0].secretIds || [],
                        onToggle: toggleSecret,
                        query: pickQS[0],
                        onQuery: function(v) {
                          pickQS[1](v);
                        },
                        title: "\u4FDD\u9669\u7BB1\u91CC\u7684\u51ED\u636E",
                        total: secretsS[0].length,
                        selectedText: "\u5DF2\u9009",
                        clearText: "\u6E05\u7A7A",
                        onClear: function() {
                          if (busyS[0]) return;
                          draftS[1](Object.assign({}, draftS[0], { secretIds: [] }));
                        },
                        searchPlaceholder: "\u641C\u7D22\u51ED\u636E\u540D\u6216\u7C7B\u578B",
                        emptyText: "\u4FDD\u9669\u7BB1\u8FD8\u6CA1\u6709\u51ED\u636E\uFF0C\u5148\u53BB\u51ED\u636E\u9875\u65B0\u5EFA\u4E00\u6761",
                        noMatchText: "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E",
                        loadingText: "\u8BFB\u53D6\u4E2D\u2026",
                        disabled: busyS[0],
                        autoFocus: false
                      })
                    )
                  )
                );
              },
              validate: function() {
                return "";
              }
            }
          ],
          submitting: busyS[0],
          error: msgS[0],
          onClose: busyS[0] ? null : function() {
            draftS[1](null);
          },
          onSubmit: saveDraft,
          submitText: "\u4FDD\u5B58",
          cancelText: "\u53D6\u6D88",
          nextText: "\u4E0B\u4E00\u6B65",
          backText: "\u4E0A\u4E00\u6B65"
        }) : null,
        delS[0] ? h(ConfirmDialog, {
          h,
          React,
          title: "\u5220\u9664\u51ED\u636E\u96C6\u300C" + delS[0].set.name + "\u300D\uFF1F",
          message: "\u53EA\u89E3\u9664\u4E0E\u51ED\u636E\u3001\u51ED\u636E\u96C6\u7EC4\u7684\u5173\u8054\uFF0C\u51ED\u636E\u672C\u8EAB\u4FDD\u7559\u3002",
          confirmText: "\u786E\u8BA4\u5220\u9664",
          busyText: "\u5220\u9664\u4E2D\u2026",
          busy: busyS[0],
          onCancel: function() {
            if (!busyS[0]) delS[1](null);
          },
          onConfirm: confirmRemoveSet
        }) : null
      );
    };
  }
});

// packages/addons/vault/client/views/groups.cjs
var require_groups = __commonJS({
  "packages/addons/vault/client/views/groups.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var N = require_notice();
    var P = require_page();
    var K = require_kinds();
    var FilterChecklist = require_filter_checklist();
    var ListPager = require_list_pager();
    var Dialog = require_dialog().Dialog;
    var ConfirmDialog = require_dialog().ConfirmDialog;
    var Lock2 = require_lock();
    var Reveal = require_reveal();
    var iconLabel = require_icon_label();
    var GLYPHS2 = require_icons2().ICONS;
    var Icon2 = require_icons2().Icon;
    var Plus2 = GLYPHS2["plus"];
    var Refresh = GLYPHS2["refresh-cw"];
    var Eye2 = GLYPHS2["eye"];
    var Folder2 = GLYPHS2["folder"];
    var GROUP_PAGE_SIZE = 20;
    function filterGroups(rows, keyword) {
      var q = String(keyword || "").trim().toLowerCase();
      var list = rows || [];
      if (!q) return list;
      return list.filter(function(row) {
        return String(row.name || "").toLowerCase().indexOf(q) >= 0;
      });
    }
    module2.exports = function GroupsView(props) {
      var h = props.h;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React;
      var listS = React.useState({ loading: true, rows: [], error: "" });
      var msgS = React.useState("");
      var busyS = React.useState(false);
      var formS = React.useState(null);
      var activeS = React.useState(null);
      var detailS = React.useState({ id: null, rows: [], loading: false, error: "" });
      var groupPageS = React.useState(1);
      var qS = React.useState("");
      var reveal = Reveal({ api, C, React, h, onError: function(text) {
        msgS[1](text);
      } });
      var subjectsS = React.useState(null);
      var setsS = React.useState([]);
      var delS = React.useState(null);
      var pickS = React.useState({ q: "", rows: [], page: 1, loading: false });
      var guard = Lock2.use({ api, C, React });
      var inflight = React.useState({ seq: 0 })[0];
      function load() {
        if (guard.locked) {
          listS[1]({ loading: false, rows: [], error: "" });
          return;
        }
        reveal.close();
        var seq = inflight.seq += 1;
        listS[1](function(old) {
          return Object.assign({}, old, { loading: true });
        });
        Promise.all([
          C.call(api, "vault.groupList"),
          C.call(api, "vault.setList", {}).catch(function() {
            return { items: [] };
          })
        ]).then(function(r) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, rows: r[0] && r[0].items || [], error: "" });
          setsS[1](r[1] && r[1].items || []);
          var cur = activeS[0];
          if (cur) {
            var hit = (r[0] && r[0].items || []).filter(function(g) {
              return g.id === cur.id;
            })[0];
            activeS[1](hit || null);
            if (!hit) detailS[1]({ id: null, rows: [], loading: false, error: "" });
          }
        }).catch(function(e) {
          if (inflight.seq !== seq) return;
          listS[1]({ loading: false, rows: [], error: C.errText(e) });
        });
      }
      React.useEffect(function() {
        if (!guard.ready) return;
        inflight.seq += 1;
        if (guard.locked) {
          listS[1]({ loading: false, rows: [], error: "" });
          setsS[1]([]);
          activeS[1](null);
          detailS[1]({ id: null, rows: [], loading: false, error: "" });
          formS[1](null);
          delS[1](null);
          subjectsS[1](null);
          reveal.close();
          pickS[1]({ q: "", rows: [], page: 1, loading: false });
          msgS[1]("");
          return;
        }
        load();
      }, [guard.ready, guard.locked]);
      function openCreate() {
        formS[1]({ mode: "create", id: "", name: "", description: "", setIds: [], error: "", busy: false });
      }
      function openEdit(row) {
        formS[1]({
          mode: "edit",
          id: row.id,
          name: row.name || "",
          description: row.description || "",
          setIds: setsOfGroup(row).map(function(set) {
            return set.id;
          }),
          error: "",
          busy: false
        });
      }
      function closeForm() {
        if (formS[0] && formS[0].busy) return;
        formS[1](null);
      }
      function patchForm(patch) {
        formS[1](function(old) {
          return old ? Object.assign({}, old, patch) : old;
        });
      }
      function toggleFormSet(id) {
        var cur = formS[0] && formS[0].setIds || [];
        var next = cur.indexOf(id) >= 0 ? cur.filter(function(x) {
          return x !== id;
        }) : cur.concat([id]);
        patchForm({ setIds: next });
      }
      var PICK_PAGE = 20;
      var pickOpen = Boolean(formS[0]);
      var pickQ = pickS[0].q;
      React.useEffect(function() {
        if (!pickOpen) return void 0;
        var alive = true;
        var timer = setTimeout(function() {
          pickS[1](function(old) {
            return Object.assign({}, old, { loading: true });
          });
          C.call(api, "vault.setList", pickQ ? { q: pickQ } : {}).then(function(r) {
            if (!alive) return;
            pickS[1]({ q: pickQ, rows: r && r.items || [], page: 1, loading: false });
          }).catch(function() {
            if (alive) pickS[1](function(old) {
              return Object.assign({}, old, { loading: false });
            });
          });
        }, pickQ ? 200 : 0);
        return function() {
          alive = false;
          clearTimeout(timer);
        };
      }, [pickOpen, pickQ]);
      function pickQuery(v) {
        pickS[1](function(old) {
          return Object.assign({}, old, { q: v, loading: true });
        });
      }
      function pickMore() {
        pickS[1](function(old) {
          return old.page * PICK_PAGE >= old.rows.length ? old : Object.assign({}, old, { page: old.page + 1 });
        });
      }
      function pickClear() {
        patchForm({ setIds: [] });
        pickS[1](function(old) {
          return Object.assign({}, old, { q: "", page: 1 });
        });
      }
      function syncSets(groupId, setIds) {
        return Promise.all(setIds.map(function(setId) {
          return C.call(api, "vault.groupAttachSet", { groupId, setId }).then(
            function() {
              return 0;
            },
            function() {
              return 1;
            }
          );
        })).then(function(results) {
          return results.reduce(function(sum, n) {
            return sum + n;
          }, 0);
        });
      }
      function unsyncSets(groupId, setIds) {
        return Promise.all(setIds.map(function(setId) {
          return C.call(api, "vault.groupDetachSet", { groupId, setId }).then(
            function() {
              return 0;
            },
            function() {
              return 1;
            }
          );
        })).then(function(results) {
          return results.reduce(function(sum, n) {
            return sum + n;
          }, 0);
        });
      }
      function submitForm() {
        var f = formS[0];
        if (!f) return;
        if (!f.name.trim()) return patchForm({ error: "\u51ED\u636E\u96C6\u7EC4\u540D\u79F0\u4E0D\u80FD\u4E3A\u7A7A" });
        var name = f.name.trim();
        var description = f.description.trim();
        patchForm({ busy: true, error: "" });
        if (f.mode === "create") {
          C.call(api, "vault.groupCreate", { name, description }).then(function(r) {
            return syncSets(r && r.id, f.setIds || []).then(function(failed) {
              formS[1](null);
              msgS[1](failed ? "\u51ED\u636E\u96C6\u7EC4\u5DF2\u521B\u5EFA\uFF0C" + failed + " \u4E2A\u51ED\u636E\u96C6\u6302\u8F7D\u5931\u8D25\uFF0C\u53EF\u518D\u6B21\u7F16\u8F91\u8865\u6302" : "");
              load();
            });
          }).catch(function(e) {
            patchForm({ busy: false, error: C.errText(e) });
          });
          return;
        }
        var group = listS[0].rows.filter(function(g) {
          return g.id === f.id;
        })[0];
        if (!group) return patchForm({ busy: false, error: "\u8FD9\u4E2A\u51ED\u636E\u96C6\u7EC4\u5DF2\u4E0D\u5B58\u5728\uFF0C\u8BF7\u5237\u65B0\u540E\u518D\u8BD5" });
        var attached = setsOfGroup(group).map(function(set) {
          return set.id;
        });
        var toAdd = (f.setIds || []).filter(function(id) {
          return attached.indexOf(id) < 0;
        });
        var toRemove = attached.filter(function(id) {
          return (f.setIds || []).indexOf(id) < 0;
        });
        var renamed = name !== String(group.name || "");
        var redescribed = description !== String(group.description || "");
        var update = renamed || redescribed ? C.call(api, "vault.groupUpdate", { id: f.id, name, description }) : Promise.resolve(null);
        update.then(function() {
          return Promise.all([syncSets(f.id, toAdd), unsyncSets(f.id, toRemove)]);
        }).then(function(counts) {
          var failed = (counts[0] || 0) + (counts[1] || 0);
          formS[1](null);
          msgS[1](failed ? "\u51ED\u636E\u96C6\u7EC4\u5DF2\u4FDD\u5B58\uFF0C" + failed + " \u4E2A\u51ED\u636E\u96C6\u8C03\u6574\u5931\u8D25\uFF0C\u53EF\u518D\u6B21\u7F16\u8F91\u8865\u505A" : "");
          load();
        }).catch(function(e) {
          patchForm({ busy: false, error: C.errText(e) });
        });
      }
      function remove(row) {
        delS[1]({ row, moveTo: "" });
      }
      function confirmRemove() {
        var d = delS[0];
        if (!d) return;
        busyS[1](true);
        msgS[1]("");
        C.call(api, "vault.groupDelete", { id: d.row.id, moveTo: d.moveTo || void 0 }).then(function() {
          busyS[1](false);
          delS[1](null);
          if (activeS[0] && activeS[0].id === d.row.id) {
            activeS[1](null);
            detailS[1]({ id: null, rows: [], loading: false, error: "" });
            reveal.close();
          }
          load();
        }).catch(function(e) {
          busyS[1](false);
          msgS[1](C.errText(e));
        });
      }
      function selectGroup(row) {
        if (guard.locked) return;
        if (activeS[0] && activeS[0].id === row.id) return;
        reveal.close();
        activeS[1](row);
      }
      function setsOfGroup(row) {
        return setsS[0].filter(function(set) {
          return (set.groupIds || []).indexOf(row.id) >= 0;
        });
      }
      var active = activeS[0];
      var activeSets = active ? setsOfGroup(active).slice().sort(function(a, b) {
        return String(a.name).localeCompare(String(b.name), "zh-Hans-CN");
      }) : [];
      var activeSetKey = activeSets.map(function(set) {
        return set.id;
      }).join(",");
      var activeId = active ? active.id : "";
      React.useEffect(function() {
        if (!activeId || guard.locked) {
          detailS[1]({ id: null, rows: [], loading: false, error: "" });
          return void 0;
        }
        var alive = true;
        detailS[1]({ id: activeId, rows: [], loading: true, error: "" });
        var jobs = activeSets.map(function(set) {
          return C.call(api, "vault.setGet", { id: set.id }).then(function(r) {
            return { id: set.id, name: set.name, secrets: r && r.secrets || [], error: "" };
          }).catch(function(e) {
            return { id: set.id, name: set.name, secrets: [], error: C.errText(e) };
          });
        });
        Promise.all(jobs).then(function(rows2) {
          if (!alive) return;
          detailS[1]({ id: activeId, rows: rows2, loading: false, error: "" });
        });
        return function() {
          alive = false;
        };
      }, [activeId, activeSetKey, guard.locked]);
      function showSubjects(row) {
        subjectsS[1]({ group: row, items: [], loading: true, error: "" });
        var seq = inflight.seq += 1;
        C.call(api, "vault.subjectsOf", { groupId: row.id }).then(function(r) {
          if (inflight.seq !== seq) return;
          subjectsS[1]({ group: row, items: r && r.items || [], loading: false, error: "" });
        }).catch(function(e) {
          if (inflight.seq !== seq) return;
          subjectsS[1]({ group: row, items: [], loading: false, error: C.errText(e) });
        });
      }
      function renderSecretRow(sec) {
        return h(
          "tr",
          { key: sec.id },
          h("td", null, h("div", { className: "wbv-cell-main" }, sec.name)),
          h("td", { title: K.kindsText(K.kindsOf(sec)) }, K.kindPills(h, K.kindsOf(sec))),
          h(
            "td",
            { className: "wbv-note-cell" },
            sec.note ? sec.note : h("span", { className: "wbv-muted" }, "\u672A\u586B\u5907\u6CE8")
          ),
          h("td", null, C.fmtTime(sec.updatedAt, lang)),
          h(
            "td",
            { className: "wbv-ops" },
            h(C.Btn, {
              h,
              kind: "ghost",
              title: "\u67E5\u770B " + sec.name,
              "aria-label": "\u67E5\u770B " + sec.name,
              onClick: function() {
                reveal.show(sec);
              }
            }, iconLabel(h, Eye2, "\u67E5\u770B"))
          )
        );
      }
      var secretColumns = [
        { key: "name", label: "\u540D\u79F0" },
        { key: "kind", label: "\u7C7B\u578B" },
        { key: "note", label: "\u672C\u51ED\u636E\u96C6\u5907\u6CE8" },
        { key: "updated", label: "\u66F4\u65B0\u65F6\u95F4" },
        { key: "ops", label: "\u64CD\u4F5C", align: "right" }
      ];
      function renderGroupSets() {
        if (activeSets.length === 0) {
          return h(
            "div",
            { className: "wbv-muted", style: { marginTop: "10px" } },
            "\u8FD9\u4E2A\u51ED\u636E\u96C6\u7EC4\u8FD8\u6CA1\u6302\u51ED\u636E\u96C6\u3002\u70B9\u53F3\u4E0A\u89D2\u300C\u7F16\u8F91\u300D\u628A\u51ED\u636E\u96C6\u6302\u8FDB\u6765\uFF0C\u7EC4\u91CC\u5C31\u4F1A\u5E26\u4E0A\u5B83\u4EEC\u7684\u51ED\u636E\u3002"
          );
        }
        return h(React.Fragment, null, activeSets.map(function(set, i) {
          var hit = detailS[0].id === active.id ? detailS[0].rows.filter(function(r) {
            return r.id === set.id;
          })[0] || null : null;
          var body;
          if (!hit || detailS[0].loading) body = h("div", { className: "wbv-muted" }, "\u8BFB\u53D6\u4E2D\u2026");
          else if (hit.error) body = h(N.Notice, { h, kind: "error", text: hit.error });
          else if (hit.secrets.length === 0) body = h("div", { className: "wbv-muted" }, "\u8FD9\u4E2A\u51ED\u636E\u96C6\u8FD8\u6CA1\u6709\u51ED\u636E\u3002");
          else body = h(P.DataTable, {
            h,
            label: set.name + " \u7684\u51ED\u636E",
            columns: secretColumns,
            rows: hit.secrets,
            renderRow: renderSecretRow
          });
          return h(
            "div",
            { key: set.id, className: "wbv-set-block" },
            h(
              "div",
              { className: "wbv-label", style: { marginTop: i === 0 ? "14px" : "12px" } },
              set.name + " \xB7 " + ((set.secretCount || 0) + " \u6761")
            ),
            body
          );
        }));
      }
      var allRows = listS[0].rows;
      var keyword = qS[0].trim();
      var rows = filterGroups(allRows, keyword);
      var groupPage = ListPager.clampPage(groupPageS[0], rows.length, GROUP_PAGE_SIZE);
      var pagedGroups = ListPager.pageSlice(rows, groupPage, GROUP_PAGE_SIZE);
      var groupPages = ListPager.pageCount(rows.length, GROUP_PAGE_SIZE);
      function setKeyword(v) {
        qS[1](v);
        groupPageS[1](1);
      }
      function renderItem(row) {
        var on = active && active.id === row.id;
        var sets = setsOfGroup(row);
        return h(
          "button",
          {
            key: row.id,
            type: "button",
            className: "wbv-item" + (on ? " on" : ""),
            "aria-pressed": on ? "true" : "false",
            onClick: function() {
              selectGroup(row);
            }
          },
          h(
            "div",
            { className: "wbv-item-top" },
            h(Icon2, { name: "folder", size: "inline", className: "wbv-item-icon", "aria-hidden": true }),
            h("span", { className: "wbv-item-title" }, row.name),
            h("span", { className: "wbv-grow" }),
            h("span", { className: "wbv-pill" }, (row.secretCount || 0) + " \u6761")
          ),
          h(
            "div",
            { className: "wbv-item-sub" },
            (row.description || "\u2014") + " \xB7 " + sets.length + " \u4E2A\u51ED\u636E\u96C6"
          )
        );
      }
      if (!guard.ready) return h("div", { className: "wbv" }, h(C.Empty, { h, text: "\u6B63\u5728\u8BFB\u53D6\u4FDD\u9669\u7BB1\u72B6\u6001\u2026" }));
      if (guard.locked) return h(Lock2.Panel, { h, C, lang, error: guard.error });
      return h(
        "div",
        { className: "wbv" },
        h(P.PageHead, {
          h,
          count: listS[0].loading ? "" : keyword ? rows.length + " / " + allRows.length + " \u4E2A\u51ED\u636E\u96C6\u7EC4" : rows.length + " \u4E2A\u51ED\u636E\u96C6\u7EC4",
          actions: [
            h(C.Btn, { h, key: "refresh", onClick: load }, iconLabel(h, Refresh, "\u5237\u65B0", { short: true })),
            h(C.Btn, { h, key: "create", kind: "primary", onClick: openCreate }, iconLabel(h, Plus2, "\u65B0\u5EFA\u51ED\u636E\u96C6\u7EC4", { short: true }))
          ]
        }),
        h(N.Notice, { h, kind: "error", text: listS[0].error || msgS[0] }),
        h(
          "div",
          { className: "wbv-split" },
          h(
            "div",
            { className: "wbv-list" },
            // 左栏自成一区：搜索框固定顶部、列表内部滚动、分页条固定底部，不再让页面底部空一片。
            h(P.Input, {
              h,
              className: "wbv-search",
              placeholder: "\u6309\u540D\u79F0\u8FC7\u6EE4\u51ED\u636E\u96C6\u7EC4",
              "aria-label": "\u6309\u540D\u79F0\u8FC7\u6EE4\u51ED\u636E\u96C6\u7EC4",
              value: qS[0],
              onChange: function(e) {
                setKeyword(e.target.value);
              }
            }),
            h(
              "div",
              { className: "wbv-list-body" },
              listS[0].loading ? h(C.Empty, { h, text: "\u8BFB\u53D6\u51ED\u636E\u96C6\u7EC4\u2026" }) : allRows.length === 0 ? h(P.EmptyState, {
                h,
                icon: Folder2,
                title: "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6\u7EC4",
                hint: "\u5EFA\u4E00\u4E2A\u7EC4\uFF0C\u628A\u51ED\u636E\u96C6\u6302\u8FDB\u6765\uFF0C\u518D\u628A\u6A21\u5757\u5BF9\u8C61\u5173\u8054\u5230\u7EC4\u3002"
              }, h(
                C.Btn,
                { h, kind: "primary", onClick: openCreate },
                h(Icon2, { name: "plus", size: "inline", "aria-hidden": true }),
                "\u65B0\u5EFA\u51ED\u636E\u96C6\u7EC4"
              )) : rows.length === 0 ? h(P.EmptyState, {
                h,
                icon: GLYPHS2["search"],
                title: "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E\u96C6\u7EC4",
                hint: "\u6362\u4E2A\u5173\u952E\u8BCD\u8BD5\u8BD5\u3002"
              }, h(C.Btn, { h, onClick: function() {
                setKeyword("");
              } }, "\u6E05\u7A7A\u8FC7\u6EE4")) : pagedGroups.map(renderItem)
            ),
            groupPages > 1 ? h(ListPager, {
              h,
              page: groupPage,
              pageSize: GROUP_PAGE_SIZE,
              total: rows.length,
              label: "\u51ED\u636E\u96C6\u7EC4",
              key: "group-pager",
              onChange: function(next) {
                groupPageS[1](next);
              }
            }) : null
          ),
          h(
            P.Card,
            {
              h,
              title: active ? active.name : null,
              icon: active ? Folder2 : null,
              actions: active ? [
                h(
                  C.Btn,
                  { h, key: "edit", onClick: function() {
                    openEdit(active);
                  } },
                  h(Icon2, { name: "pencil", size: "inline", "aria-hidden": true }),
                  "\u7F16\u8F91"
                ),
                h(
                  C.Btn,
                  { h, key: "subjects", onClick: function() {
                    showSubjects(active);
                  } },
                  h(Icon2, { name: "link-2", size: "inline", "aria-hidden": true }),
                  "\u5173\u8054\u5BF9\u8C61"
                ),
                h(
                  C.Btn,
                  { h, key: "del", kind: "danger", onClick: function() {
                    remove(active);
                  } },
                  h(Icon2, { name: "trash-2", size: "inline", "aria-hidden": true }),
                  "\u5220\u9664\u51ED\u636E\u96C6\u7EC4"
                )
              ] : null
            },
            !active ? h(C.Empty, { h, text: "\u5DE6\u4FA7\u9009\u4E00\u4E2A\u51ED\u636E\u96C6\u7EC4\uFF0C\u67E5\u770B\u7EC4\u5185\u51ED\u636E\u96C6\u4E0E\u51ED\u636E\u3002" }) : h(
              React.Fragment,
              null,
              h(
                "div",
                { className: "wbv-muted", style: { marginBottom: "10px" } },
                active.description || "\u672A\u586B\u5199\u63CF\u8FF0"
              ),
              // 挂载凭据集不再单独列一排胶囊：下面每段明细表的标题已经写着「集合名 · N 条」，
              // 同一份信息展示两遍只是噪音。改挂载仍统一走「编辑」。
              renderGroupSets()
            )
          )
        ),
        formS[0] ? h(
          Dialog,
          {
            h,
            React,
            title: formS[0].mode === "edit" ? "\u7F16\u8F91\u51ED\u636E\u96C6\u7EC4" : "\u65B0\u5EFA\u51ED\u636E\u96C6\u7EC4",
            titleId: "wbv-group-form-title",
            icon: formS[0].mode === "edit" ? "pencil" : "plus",
            busy: formS[0].busy,
            onClose: closeForm,
            closeOnEscape: !formS[0].busy,
            closeOnMask: !formS[0].busy,
            autoFocus: false
          },
          h(
            "div",
            { className: "wbv-modal-body" },
            h(
              C.Field,
              { h, label: "\u51ED\u636E\u96C6\u7EC4\u540D\u79F0" },
              h(P.Input, {
                h,
                value: formS[0].name,
                placeholder: "\u5982 \u5C11\u6570\u6D3E / \u5DE5\u4F5C\u90AE\u7BB1",
                disabled: formS[0].busy,
                autoFocus: true,
                onChange: function(e) {
                  patchForm({ name: e.target.value });
                }
              })
            ),
            h(
              C.Field,
              { h, label: "\u63CF\u8FF0" },
              h(P.Input, {
                h,
                value: formS[0].description,
                placeholder: "\u53EF\u9009",
                disabled: formS[0].busy,
                onChange: function(e) {
                  patchForm({ description: e.target.value });
                }
              })
            ),
            h(
              C.Field,
              { h, label: "\u51ED\u636E\u96C6\uFF08\u53EF\u591A\u9009\uFF09", hint: "\u52FE\u9009\u7684\u51ED\u636E\u96C6\u4F1A\u4E00\u5E76\u6302\u5230\u8FD9\u4E2A\u51ED\u636E\u96C6\u7EC4" },
              h(FilterChecklist, {
                items: pickS[0].rows.slice(0, pickS[0].page * PICK_PAGE).map(function(set) {
                  return { id: set.id, name: set.name, meta: (set.secretCount || 0) + " \u6761" };
                }),
                selected: formS[0].setIds || [],
                onToggle: toggleFormSet,
                query: pickS[0].q,
                onQuery: pickQuery,
                title: "\u5168\u90E8\u51ED\u636E\u96C6",
                total: pickS[0].rows.length,
                selectedText: "\u5DF2\u9009",
                clearText: "\u6E05\u7A7A",
                onClear: pickClear,
                searchPlaceholder: "\u641C\u7D22\u51ED\u636E\u96C6\u540D\u3001\u8D26\u53F7\u6216\u63CF\u8FF0",
                loading: pickS[0].loading,
                hasMore: pickS[0].page * PICK_PAGE < pickS[0].rows.length,
                onLoadMore: pickMore,
                emptyText: "\u8FD8\u6CA1\u6709\u51ED\u636E\u96C6\uFF0C\u53EF\u5148\u5EFA\u7EC4\uFF0C\u518D\u5230\u300C\u51ED\u636E\u96C6\u300D\u9875\u65B0\u5EFA",
                noMatchText: "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E\u96C6",
                noMoreText: pickS[0].rows.length > PICK_PAGE ? "\u6CA1\u6709\u66F4\u591A" : "",
                loadingText: "\u52A0\u8F7D\u4E2D\u2026",
                disabled: formS[0].busy,
                autoFocus: false
              })
            ),
            h(N.Notice, { h, kind: "error", text: formS[0].error })
          ),
          h(
            "div",
            { className: "wbv-modal-foot" },
            h("span", { className: "wbv-grow" }),
            h(C.Btn, { h, disabled: formS[0].busy, onClick: closeForm }, "\u53D6\u6D88"),
            h(
              C.Btn,
              { h, kind: "primary", disabled: formS[0].busy, onClick: submitForm },
              formS[0].busy ? formS[0].mode === "edit" ? "\u4FDD\u5B58\u4E2D\u2026" : "\u521B\u5EFA\u4E2D\u2026" : formS[0].mode === "edit" ? "\u4FDD\u5B58" : "\u521B\u5EFA"
            )
          )
        ) : null,
        delS[0] ? h(
          ConfirmDialog,
          {
            h,
            React,
            title: "\u5220\u9664\u51ED\u636E\u96C6\u7EC4\u300C" + delS[0].row.name + "\u300D\uFF1F",
            message: "\u53EA\u5220\u9664\u51ED\u636E\u96C6\u7EC4\u4E0E\u51ED\u636E\u96C6\u3001\u5173\u8054\u5BF9\u8C61\u7684\u7ED1\u5B9A\uFF0C\u51ED\u636E\u4E0E\u51ED\u636E\u96C6\u672C\u8EAB\u90FD\u4FDD\u7559\u3002",
            confirmText: "\u786E\u8BA4\u5220\u9664",
            busyText: "\u5220\u9664\u4E2D\u2026",
            busy: busyS[0],
            onCancel: function() {
              if (!busyS[0]) delS[1](null);
            },
            onConfirm: confirmRemove
          },
          h(
            C.Field,
            { h, label: "\u7EC4\u5185\u51ED\u636E\u96C6\u6539\u6302\u5230", hint: "\u7559\u7A7A\u8868\u793A\u4ECE\u6240\u6709\u51ED\u636E\u96C6\u7EC4\u79FB\u51FA\uFF08\u51ED\u636E\u96C6\u4E0E\u51ED\u636E\u4E0D\u5220\uFF09" },
            h(
              P.Select,
              {
                h,
                value: delS[0].moveTo,
                disabled: busyS[0],
                onChange: function(e) {
                  delS[1]({ row: delS[0].row, moveTo: e.target.value });
                }
              },
              h("option", { value: "" }, "\u4E0D\u8F6C\u79FB\uFF08\u79FB\u51FA\u51ED\u636E\u96C6\u7EC4\uFF09"),
              allRows.filter(function(g) {
                return g.id !== delS[0].row.id;
              }).map(function(g) {
                return h("option", { key: g.id, value: g.id }, g.name);
              })
            )
          )
        ) : null,
        subjectsS[0] ? h(
          Dialog,
          {
            h,
            React,
            title: "\u300C" + subjectsS[0].group.name + "\u300D\u7684\u5173\u8054\u5BF9\u8C61",
            titleId: "wbv-group-subjects-title",
            onClose: function() {
              subjectsS[1](null);
            }
          },
          h(
            "div",
            { className: "wbv-modal-body" },
            subjectsS[0].loading ? h(C.Empty, { h, text: "\u8BFB\u53D6\u4E2D\u2026" }) : subjectsS[0].error ? h(N.Notice, { h, kind: "error", text: subjectsS[0].error }) : subjectsS[0].items.length === 0 ? h(P.EmptyState, { h, title: "\u8FD8\u6CA1\u6709\u6A21\u5757\u5173\u8054\u5230\u8FD9\u4E2A\u51ED\u636E\u96C6\u7EC4", hint: "\u5173\u8054\u5728\u4E1A\u52A1\u65B9\u754C\u9762\u91CC\u8BBE\u7F6E\uFF08\u4F8B\u5982\u7AD9\u70B9\u8BB0\u5F55\u9875\u7684\u300C\u51ED\u636E\u96C6\u7EC4\u300D\uFF09\uFF1B\u8FD9\u91CC\u53EA\u8BFB\u3002" }) : h(P.DataTable, {
              h,
              label: "\u5173\u8054\u5BF9\u8C61",
              columns: [{ key: "type", label: "\u7C7B\u578B" }, { key: "id", label: "\u5BF9\u8C61 id" }, { key: "title", label: "\u6807\u9898" }],
              rows: subjectsS[0].items,
              renderRow: function(item, i) {
                return h(
                  "tr",
                  { key: i },
                  h("td", null, h("span", { className: "wbv-pill" }, item.subjectType)),
                  h("td", null, h("span", { className: "wbv-code" }, item.subjectId)),
                  h("td", null, item.title || "\u2014")
                );
              }
            })
          ),
          h(
            "div",
            { className: "wbv-modal-foot" },
            h("span", { className: "wbv-muted wbv-grow" }, "\u5173\u8054\u5728\u4E1A\u52A1\u65B9\u754C\u9762\u91CC\u8BBE\u7F6E\uFF08\u4F8B\u5982\u7AD9\u70B9\u8BB0\u5F55\u9875\u7684\u300C\u51ED\u636E\u96C6\u7EC4\u300D\uFF09\uFF1B\u8FD9\u91CC\u53EA\u8BFB\u3002"),
            h(C.Btn, { h, onClick: function() {
              subjectsS[1](null);
            } }, "\u5173\u95ED")
          )
        ) : null,
        reveal.view
      );
    };
    module2.exports.filterGroups = filterGroups;
  }
});

// packages/addons/vault/client/views/config.cjs
var require_config = __commonJS({
  "packages/addons/vault/client/views/config.cjs"(exports2, module2) {
    "use strict";
    var GLYPHS2 = require_icons2().ICONS;
    var Icon2 = require_icons2().Icon;
    var C = require_common();
    var N = require_notice();
    var P = require_page();
    var SecretField = require_secret_field();
    module2.exports = function ConfigView(props) {
      var h = props.h;
      var api = props.api;
      var React = props.React;
      var st = React.useState(null);
      var oldPass = React.useState("");
      var newPass = React.useState("");
      var newPass2 = React.useState("");
      var msg = React.useState("");
      var busy = React.useState(false);
      var tick = React.useState(0);
      var show = React.useState({ old: false, next: false, again: false });
      React.useEffect(function() {
        C.call(api, "vault.status").then(function(s) {
          st[1](s);
        }).catch(function(e) {
          msg[1](C.errText(e));
        });
      }, [tick[0]]);
      function run(p) {
        busy[1](true);
        msg[1]("");
        p.then(function() {
          busy[1](false);
          tick[1](tick[0] + 1);
        }).catch(function(e) {
          busy[1](false);
          msg[1](C.errText(e));
        });
      }
      function changePass() {
        if (newPass[0].length < 12) return msg[1]("\u65B0\u53E3\u4EE4\u81F3\u5C11 12 \u4E2A\u5B57\u7B26");
        if (newPass[0] !== newPass2[0]) return msg[1]("\u4E24\u6B21\u8F93\u5165\u7684\u65B0\u53E3\u4EE4\u4E0D\u4E00\u81F4");
        run(C.call(api, "vault.changePassphrase", { oldPassphrase: oldPass[0], newPassphrase: newPass[0] }));
        oldPass[1]("");
        newPass[1]("");
        newPass2[1]("");
      }
      var status = st[0];
      var hint = status && status.passphraseHint ? status.passphraseHint : "\u5C1A\u672A\u751F\u6210";
      return h(
        "div",
        { className: "wbv" },
        h(P.PageHead, {
          h,
          sub: "\u4E3B\u53E3\u4EE4\u662F\u4F60\u81EA\u5DF1\u8BB0\u4F4F\u7684\u90A3\u4E32\u53E3\u4EE4\uFF1A\u4E0D\u843D\u5E93\u3001\u4E0D\u4E0A\u4E91\uFF0C\u6362\u8BBE\u5907\u4E5F\u8F93\u5165\u540C\u4E00\u4E2A\u3002",
          pill: status ? h("span", { className: "wbv-pill" + (status.locked ? " warn" : " ok") }, status.locked ? "\u5DF2\u9501\u5B9A" : "\u5DF2\u89E3\u9501") : null
        }),
        h(N.Notice, { h, kind: "error", text: msg[0] }),
        h(
          P.Card,
          { h, title: "\u4E3B\u53E3\u4EE4\u662F\u4EC0\u4E48", icon: GLYPHS2["lock-keyhole"] },
          h(
            "p",
            { className: "wbv-sub" },
            "\u4E3B\u53E3\u4EE4\u662F\u4F60\u81EA\u5DF1\u8BB0\u4F4F\u7684\u90A3\u4E32\u53E3\u4EE4\uFF0C\u7528\u6765\u6D3E\u751F\u5BC6\u94A5\u5305\u88F9\u4FDD\u9669\u7BB1\u7684 DEK\uFF08\u771F\u6B63\u52A0\u5BC6\u51ED\u636E\u7684\u5BC6\u94A5\uFF09\u3002\u53E3\u4EE4\u672C\u8EAB\u65E2\u4E0D\u843D\u5E93\u4E5F\u4E0D\u4E0A\u4E91\uFF0C\u4E91\u7AEF\u53EA\u6709 KDF \u53C2\u6570\u3001\u5305\u88F9\u540E\u7684 DEK \u4E0E\u5BC6\u6587\uFF0C\u6240\u4EE5\u5FD8\u8BB0\u53E3\u4EE4\u65E0\u6CD5\u627E\u56DE\u3002\u540C\u4E00\u4FDD\u9669\u7BB1\u5728\u6240\u6709\u8BBE\u5907\u4E0A\u5FC5\u987B\u4F7F\u7528\u540C\u4E00\u4E2A\u4E3B\u53E3\u4EE4\u2014\u2014\u6362\u8BBE\u5907\u3001\u91CD\u88C5\u3001\u6362\u673A\u90FD\u662F\u8F93\u5165\u5B83\uFF0C\u800C\u4E0D\u662F\u300C\u91CD\u65B0\u521D\u59CB\u5316\u300D\u3002\u5982\u679C\u67D0\u53F0\u8BBE\u5907\u663E\u793A\u300C\u53E3\u4EE4\u9519\u8BEF\u300D\uFF0C99% \u662F\u8FD9\u53F0\u8BBE\u5907\u4E0A\u8F93\u5165\u7684\u4E3B\u53E3\u4EE4\u4E0E\u6700\u65E9\u7684\u8BBE\u5907\u4E0D\u4E00\u81F4\u3002"
          ),
          h(
            "div",
            { className: "wbv-form-actions" },
            h(
              "span",
              { className: "wbv-muted wbv-grow" },
              "\u4E3B\u53E3\u4EE4\u6307\u7EB9\uFF1A" + hint + "\uFF08\u7531\u53E3\u4EE4\u6D3E\u751F\u7684\u5BC6\u94A5\u7B97\u51FA\uFF0C\u4E0D\u542B\u53E3\u4EE4\u672C\u8EAB\uFF1B\u5404\u8BBE\u5907\u663E\u793A\u4E00\u81F4\u5373\u8868\u793A\u662F\u540C\u4E00\u4E2A\u4E3B\u53E3\u4EE4\uFF09"
            ),
            h(
              C.Btn,
              { h, disabled: busy[0] || !status || status.locked, onClick: function() {
                tick[1](tick[0] + 1);
              } },
              h(Icon2, { name: "refresh-cw", size: "inline", "aria-hidden": true }),
              "\u5237\u65B0\u6307\u7EB9"
            )
          )
        ),
        h(
          P.Card,
          { h, title: "\u4FEE\u6539\u4E3B\u53E3\u4EE4", icon: GLYPHS2["key-round"] },
          h(
            "p",
            { className: "wbv-sub" },
            "\u53EA\u91CD\u5305 DEK \u5E76\u66F4\u65B0\u6307\u7EB9\uFF0C\u4E0D\u4F1A\u91CD\u65B0\u52A0\u5BC6\u5DF2\u6709\u51ED\u636E\uFF1B\u6539\u5B8C\u540E\u5176\u5B83\u8BBE\u5907\u4E0B\u6B21\u89E3\u9501\u65F6\u7528\u65B0\u53E3\u4EE4\uFF0C\u4ECD\u7528\u65E7\u53E3\u4EE4\u4F1A\u63D0\u793A\u300C\u4E3B\u53E3\u4EE4\u5DF2\u5728\u5176\u5B83\u8BBE\u5907\u4FEE\u6539\u300D\u3002"
          ),
          h(
            "div",
            { className: "wbv-form-grid" },
            h(
              C.Field,
              { h, label: "\u5F53\u524D\u53E3\u4EE4" },
              h(SecretField, {
                h,
                show: show[0].old,
                value: oldPass[0],
                autoComplete: "current-password",
                onChange: function(v) {
                  oldPass[1](v);
                },
                onToggle: function() {
                  show[1](Object.assign({}, show[0], { old: !show[0].old }));
                }
              })
            ),
            h(
              C.Field,
              { h, label: "\u65B0\u53E3\u4EE4\uFF08\u81F3\u5C11 12 \u4F4D\uFF09" },
              h(SecretField, {
                h,
                show: show[0].next,
                value: newPass[0],
                autoComplete: "new-password",
                onChange: function(v) {
                  newPass[1](v);
                },
                onToggle: function() {
                  show[1](Object.assign({}, show[0], { next: !show[0].next }));
                }
              })
            ),
            h(
              C.Field,
              { h, label: "\u518D\u8F93\u4E00\u6B21\u65B0\u53E3\u4EE4" },
              h(SecretField, {
                h,
                show: show[0].again,
                value: newPass2[0],
                autoComplete: "new-password",
                onChange: function(v) {
                  newPass2[1](v);
                },
                onToggle: function() {
                  show[1](Object.assign({}, show[0], { again: !show[0].again }));
                }
              })
            )
          ),
          h(
            "div",
            { className: "wbv-form-actions" },
            h("span", { className: "wbv-grow" }),
            h(
              C.Btn,
              { h, kind: "primary", disabled: busy[0], onClick: changePass },
              h(Icon2, { name: "key-round", size: "inline", "aria-hidden": true }),
              "\u4FEE\u6539\u53E3\u4EE4"
            )
          )
        )
      );
    };
  }
});

// packages/addons/vault/client/client.src.cjs
var ICONSET = require_icons2();
var GLYPHS = ICONSET.ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-vault] \u5BBF\u4E3B\u524D\u7AEF\u672A\u5C31\u7EEA\uFF0C\u65E0\u6CD5\u6CE8\u518C\u63D2\u4EF6\u754C\u9762");
    module.exports = { name: "dsh-workbench-vault", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS_ARR = require_styles();
  var CSS = Array.isArray(CSS_ARR) ? CSS_ARR.join("\n") : String(CSS_ARR || "");
  function tabIcon(name) {
    return function() {
      return h(ICONSET.Icon, { name, size: "inline" });
    };
  }
  function withProps(Inner, title) {
    return function Wrapped(props) {
      return h(Inner, {
        api: props.api,
        lang: props.lang === "en" ? "en" : "zh",
        h,
        React,
        title
      });
    };
  }
  var injectStyles = require_inject_styles();
  function ensureStyles() {
    injectStyles({ id: "wb-vault-style", css: CSS, addon: "wb-addon-vault" });
  }
  ensureStyles();
  var slotBindSiteGroups = require_slot_bind_site_groups()({
    React,
    h,
    injectCss: ensureStyles
  });
  host.registerAddon({
    id: "wb-addon-vault",
    version: "0.8.4",
    icon: GLYPHS["shield-check"],
    slots: [{ slot: "item.actions", id: "vault.bind-site-groups", order: 90, component: slotBindSiteGroups }],
    views: [
      { id: "status", icon: tabIcon("shield"), title: { zh: "\u4FDD\u9669\u7BB1", en: "Vault" }, component: withProps(require_status(), "\u4FDD\u9669\u7BB1") },
      { id: "secrets", icon: tabIcon("key-round"), title: { zh: "\u51ED\u636E", en: "Secrets" }, component: withProps(require_secrets(), "\u51ED\u636E") },
      { id: "sets", icon: tabIcon("layers"), title: { zh: "\u51ED\u636E\u96C6", en: "Sets" }, component: withProps(require_sets(), "\u51ED\u636E\u96C6") },
      { id: "groups", icon: tabIcon("folder"), title: { zh: "\u51ED\u636E\u96C6\u7EC4", en: "Groups" }, component: withProps(require_groups(), "\u51ED\u636E\u96C6\u7EC4") },
      { id: "config", icon: tabIcon("sliders-horizontal"), title: { zh: "\u8BBE\u7F6E", en: "Settings" }, component: withProps(require_config(), "\u8BBE\u7F6E") }
    ]
  });
  module.exports = { name: "dsh-workbench-vault", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
