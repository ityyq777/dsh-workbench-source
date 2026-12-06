// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-devtools",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/braces.mjs
var braces_exports = {};
__export(braces_exports, {
  __iconData: () => __iconData,
  default: () => Braces
});
var __iconData, Braces;
var init_braces = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/braces.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "braces",
      size: 24,
      node: [
        [
          "path",
          { d: "M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1", key: "ezmyqa" }
        ],
        [
          "path",
          {
            d: "M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1",
            key: "e1hn23"
          }
        ]
      ],
      aliases: ["curly-braces"]
    };
    __iconData.node;
    Braces = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/binary.mjs
var binary_exports = {};
__export(binary_exports, {
  __iconData: () => __iconData2,
  default: () => Binary
});
var __iconData2, Binary;
var init_binary = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/binary.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "binary",
      size: 24,
      node: [
        ["rect", { x: "14", y: "14", width: "4", height: "6", rx: "2", key: "p02svl" }],
        ["rect", { x: "6", y: "4", width: "4", height: "6", rx: "2", key: "xm4xkj" }],
        ["path", { d: "M6 20h4", key: "1i6q5t" }],
        ["path", { d: "M14 10h4", key: "ru81e7" }],
        ["path", { d: "M6 14h2v6", key: "16z9wg" }],
        ["path", { d: "M14 4h2v6", key: "1idq9u" }]
      ]
    };
    __iconData2.node;
    Binary = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
var clock_exports = {};
__export(clock_exports, {
  __iconData: () => __iconData3,
  default: () => Clock
});
var __iconData3, Clock;
var init_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
      name: "clock",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }]
      ]
    };
    __iconData3.node;
    Clock = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eraser.mjs
var eraser_exports = {};
__export(eraser_exports, {
  __iconData: () => __iconData4,
  default: () => Eraser
});
var __iconData4, Eraser;
var init_eraser = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eraser.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "eraser",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21 21H8a2 2 0 0 1-1.42-.587l-3.994-3.999a2 2 0 0 1 0-2.828l10-10a2 2 0 0 1 2.829 0l5.999 6a2 2 0 0 1 0 2.828L12.834 21",
            key: "g5wo59"
          }
        ],
        ["path", { d: "m5.082 11.09 8.828 8.828", key: "1wx5vj" }]
      ]
    };
    __iconData4.node;
    Eraser = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/copy.mjs
var copy_exports = {};
__export(copy_exports, {
  __iconData: () => __iconData5,
  default: () => Copy
});
var __iconData5, Copy;
var init_copy = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/copy.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "copy",
      size: 24,
      node: [
        ["rect", { width: "14", height: "14", x: "8", y: "8", rx: "2", ry: "2", key: "17jyea" }],
        ["path", { d: "M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2", key: "zix9uf" }]
      ]
    };
    __iconData5.node;
    Copy = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs
var check_exports = {};
__export(check_exports, {
  __iconData: () => __iconData6,
  default: () => Check
});
var __iconData6, Check;
var init_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "check",
      size: 24,
      node: [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]
    };
    __iconData6.node;
    Check = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs
var download_exports = {};
__export(download_exports, {
  __iconData: () => __iconData7,
  default: () => Download
});
var __iconData7, Download;
var init_download = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
      name: "download",
      size: 24,
      node: [
        ["path", { d: "M12 15V3", key: "m9g1x1" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
        ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
      ]
    };
    __iconData7.node;
    Download = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/upload.mjs
var upload_exports = {};
__export(upload_exports, {
  __iconData: () => __iconData8,
  default: () => Upload
});
var __iconData8, Upload;
var init_upload = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/upload.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "upload",
      size: 24,
      node: [
        ["path", { d: "M12 3v12", key: "1x0j5s" }],
        ["path", { d: "m17 8-5-5-5 5", key: "7q97r8" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }]
      ]
    };
    __iconData8.node;
    Upload = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/minimize-2.mjs
var minimize_2_exports = {};
__export(minimize_2_exports, {
  __iconData: () => __iconData9,
  default: () => Minimize2
});
var __iconData9, Minimize2;
var init_minimize_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/minimize-2.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "minimize-2",
      size: 24,
      node: [
        ["path", { d: "m14 10 7-7", key: "oa77jy" }],
        ["path", { d: "M20 10h-6V4", key: "mjg0md" }],
        ["path", { d: "m3 21 7-7", key: "tjx5ai" }],
        ["path", { d: "M4 14h6v6", key: "rmj7iw" }]
      ]
    };
    __iconData9.node;
    Minimize2 = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/text-quote.mjs
var text_quote_exports = {};
__export(text_quote_exports, {
  __iconData: () => __iconData10,
  default: () => TextQuote
});
var __iconData10, TextQuote;
var init_text_quote = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/text-quote.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "text-quote",
      size: 24,
      node: [
        ["path", { d: "M17 5H3", key: "1cn7zz" }],
        ["path", { d: "M21 12H8", key: "scolzb" }],
        ["path", { d: "M21 19H8", key: "13qgcb" }],
        ["path", { d: "M3 12v7", key: "1ri8j3" }]
      ]
    };
    __iconData10.node;
    TextQuote = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/quote.mjs
var quote_exports = {};
__export(quote_exports, {
  __iconData: () => __iconData11,
  default: () => Quote
});
var __iconData11, Quote;
var init_quote = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/quote.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "quote",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M16 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
            key: "rib7q0"
          }
        ],
        [
          "path",
          {
            d: "M5 3a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2 1 1 0 0 1 1 1v1a2 2 0 0 1-2 2 1 1 0 0 0-1 1v2a1 1 0 0 0 1 1 6 6 0 0 0 6-6V5a2 2 0 0 0-2-2z",
            key: "1ymkrd"
          }
        ]
      ]
    };
    __iconData11.node;
    Quote = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs
var layers_exports = {};
__export(layers_exports, {
  __iconData: () => __iconData12,
  default: () => Layers
});
var __iconData12, Layers;
var init_layers = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/layers.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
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
    __iconData12.node;
    Layers = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/undo-2.mjs
var undo_2_exports = {};
__export(undo_2_exports, {
  __iconData: () => __iconData13,
  default: () => Undo2
});
var __iconData13, Undo2;
var init_undo_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/undo-2.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "undo-2",
      size: 24,
      node: [
        ["path", { d: "M9 14 4 9l5-5", key: "102s5s" }],
        ["path", { d: "M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11", key: "f3b9sd" }]
      ]
    };
    __iconData13.node;
    Undo2 = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/redo-2.mjs
var redo_2_exports = {};
__export(redo_2_exports, {
  __iconData: () => __iconData14,
  default: () => Redo2
});
var __iconData14, Redo2;
var init_redo_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/redo-2.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "redo-2",
      size: 24,
      node: [
        ["path", { d: "m15 14 5-5-5-5", key: "12vg1m" }],
        ["path", { d: "M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13", key: "6uklza" }]
      ]
    };
    __iconData14.node;
    Redo2 = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData15,
  default: () => Search
});
var __iconData15, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData15.node;
    Search = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var rotate_ccw_exports = {};
__export(rotate_ccw_exports, {
  __iconData: () => __iconData16,
  default: () => RotateCcw
});
var __iconData16, RotateCcw;
var init_rotate_ccw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "rotate-ccw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
      ]
    };
    __iconData16.node;
    RotateCcw = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData17, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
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
    __iconData17.node;
    Trash = createLucideIcon(__iconData17);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs
var __iconData18, TriangleExclamationPoint;
var init_triangle_exclamation_point = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/triangle-exclamation-point.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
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
    __iconData18.node;
    TriangleExclamationPoint = createLucideIcon(__iconData18);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/info.mjs
var info_exports = {};
__export(info_exports, {
  __iconData: () => __iconData19,
  default: () => Info
});
var __iconData19, Info;
var init_info = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/info.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "info",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 16v-4", key: "1dtifu" }],
        ["path", { d: "M12 8h.01", key: "e9boi3" }]
      ]
    };
    __iconData19.node;
    Info = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-indent-increase.mjs
var __iconData20, ListIndentIncrease;
var init_list_indent_increase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list-indent-increase.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "list-indent-increase",
      size: 24,
      node: [
        ["path", { d: "M21 5H11", key: "us1j55" }],
        ["path", { d: "M21 12H11", key: "wd7e0v" }],
        ["path", { d: "M21 19H11", key: "saa85w" }],
        ["path", { d: "m3 8 4 4-4 4", key: "1a3j6y" }]
      ],
      aliases: ["indent", "indent-increase"]
    };
    __iconData20.node;
    ListIndentIncrease = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/indent-increase.mjs
var indent_increase_exports = {};
__export(indent_increase_exports, {
  default: () => ListIndentIncrease
});
var init_indent_increase = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/indent-increase.mjs"() {
    init_list_indent_increase();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/wand-sparkles.mjs
var wand_sparkles_exports = {};
__export(wand_sparkles_exports, {
  __iconData: () => __iconData21,
  default: () => WandSparkles
});
var __iconData21, WandSparkles;
var init_wand_sparkles = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/wand-sparkles.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "wand-sparkles",
      size: 24,
      node: [
        [
          "path",
          {
            d: "m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72",
            key: "ul74o6"
          }
        ],
        ["path", { d: "m14 7 3 3", key: "1r5n42" }],
        ["path", { d: "M5 6v4", key: "ilb8ba" }],
        ["path", { d: "M19 14v4", key: "blhpug" }],
        ["path", { d: "M10 2v2", key: "7u0qdc" }],
        ["path", { d: "M7 8H3", key: "zfb6yr" }],
        ["path", { d: "M21 16h-4", key: "1cnmox" }],
        ["path", { d: "M11 3H9", key: "1obp7u" }]
      ],
      aliases: ["wand-2"]
    };
    __iconData21.node;
    WandSparkles = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-right-left.mjs
var arrow_right_left_exports = {};
__export(arrow_right_left_exports, {
  __iconData: () => __iconData22,
  default: () => ArrowRightLeft
});
var __iconData22, ArrowRightLeft;
var init_arrow_right_left = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-right-left.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
      name: "arrow-right-left",
      size: 24,
      node: [
        ["path", { d: "m16 3 4 4-4 4", key: "1x1c3m" }],
        ["path", { d: "M20 7H4", key: "zbl0bi" }],
        ["path", { d: "m8 21-4-4 4-4", key: "h9nckh" }],
        ["path", { d: "M4 17h16", key: "g4d7ey" }]
      ]
    };
    __iconData22.node;
    ArrowRightLeft = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-braces.mjs
var __iconData23, FileBraces;
var init_file_braces = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-braces.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
      name: "file-braces",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
            key: "1oefj6"
          }
        ],
        ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
        [
          "path",
          { d: "M10 12a1 1 0 0 0-1 1v1a1 1 0 0 1-1 1 1 1 0 0 1 1 1v1a1 1 0 0 0 1 1", key: "1oajmo" }
        ],
        [
          "path",
          { d: "M14 18a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1 1 1 0 0 1-1-1v-1a1 1 0 0 0-1-1", key: "mpwhp6" }
        ]
      ],
      aliases: ["file-json"]
    };
    __iconData23.node;
    FileBraces = createLucideIcon(__iconData23);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-json.mjs
var file_json_exports = {};
__export(file_json_exports, {
  default: () => FileBraces
});
var init_file_json = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-json.mjs"() {
    init_file_braces();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-down.mjs
var file_down_exports = {};
__export(file_down_exports, {
  __iconData: () => __iconData24,
  default: () => FileDown
});
var __iconData24, FileDown;
var init_file_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/file-down.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "file-down",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z",
            key: "1oefj6"
          }
        ],
        ["path", { d: "M14 2v5a1 1 0 0 0 1 1h5", key: "wfsgrz" }],
        ["path", { d: "M12 18v-6", key: "17g6i2" }],
        ["path", { d: "m9 15 3 3 3-3", key: "1npd3o" }]
      ]
    };
    __iconData24.node;
    FileDown = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code.mjs
var code_exports = {};
__export(code_exports, {
  __iconData: () => __iconData25,
  default: () => Code
});
var __iconData25, Code;
var init_code = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
      name: "code",
      size: 24,
      node: [
        ["path", { d: "m16 18 6-6-6-6", key: "eg8j8" }],
        ["path", { d: "m8 6-6 6 6 6", key: "ppft3o" }]
      ]
    };
    __iconData25.node;
    Code = createLucideIcon(__iconData25);
  }
});

// packages/addons/devtools/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/devtools/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create(
      "wbdt",
      {
        braces: (init_braces(), __toCommonJS(braces_exports)).default,
        binary: (init_binary(), __toCommonJS(binary_exports)).default,
        clock: (init_clock(), __toCommonJS(clock_exports)).default,
        eraser: (init_eraser(), __toCommonJS(eraser_exports)).default,
        copy: (init_copy(), __toCommonJS(copy_exports)).default,
        check: (init_check(), __toCommonJS(check_exports)).default,
        download: (init_download(), __toCommonJS(download_exports)).default,
        upload: (init_upload(), __toCommonJS(upload_exports)).default,
        "minimize-2": (init_minimize_2(), __toCommonJS(minimize_2_exports)).default,
        "text-quote": (init_text_quote(), __toCommonJS(text_quote_exports)).default,
        quote: (init_quote(), __toCommonJS(quote_exports)).default,
        layers: (init_layers(), __toCommonJS(layers_exports)).default,
        "undo-2": (init_undo_2(), __toCommonJS(undo_2_exports)).default,
        "redo-2": (init_redo_2(), __toCommonJS(redo_2_exports)).default,
        search: (init_search(), __toCommonJS(search_exports)).default,
        "rotate-ccw": (init_rotate_ccw(), __toCommonJS(rotate_ccw_exports)).default,
        trash: (init_trash_2(), __toCommonJS(trash_2_exports)).default,
        alert: (init_triangle_alert(), __toCommonJS(triangle_alert_exports)).default,
        info: (init_info(), __toCommonJS(info_exports)).default,
        indent: (init_indent_increase(), __toCommonJS(indent_increase_exports)).default,
        wand: (init_wand_sparkles(), __toCommonJS(wand_sparkles_exports)).default,
        "arrow-right-left": (init_arrow_right_left(), __toCommonJS(arrow_right_left_exports)).default,
        file: (init_file_json(), __toCommonJS(file_json_exports)).default,
        "file-down": (init_file_down(), __toCommonJS(file_down_exports)).default,
        code: (init_code(), __toCommonJS(code_exports)).default
      },
      { fallback: "braces", classNameAppend: true, tabIcon: true }
    );
    module2.exports = set;
  }
});

// packages/addons/lib/client-base-styles.cjs
var require_client_base_styles = __commonJS({
  "packages/addons/lib/client-base-styles.cjs"(exports2, module2) {
    "use strict";
    var SECRET_FIELD = [
      ".wb-secret-field{position:relative;display:flex;align-items:center;min-width:0}",
      ".wb-secret-field input{flex:1 1 auto;min-width:0;padding-right:34px}",
      ".wb-eye{position:absolute;right:4px;display:inline-flex;align-items:center;justify-content:center;background:transparent;border:0;border-radius:6px;padding:4px;color:var(--wb-muted);cursor:pointer}",
      ".wb-eye:hover:not(:disabled){color:var(--wb-accent);background:color-mix(in srgb, var(--wb-accent) 12%, transparent)}",
      ".wb-eye:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wb-eye:disabled{opacity:.45;cursor:not-allowed}"
    ];
    module2.exports = function baseStyles(prefix) {
      var p = String(prefix || "wb");
      var s = "." + p;
      return SECRET_FIELD.concat([
        s + "-wrap{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;height:100%;box-sizing:border-box}",
        s + "-head{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}",
        s + "-title{font-size:16px;font-weight:650;margin:0}",
        s + "-sub{font-size:12px;color:var(--wb-muted);margin:2px 0 0}",
        s + "-row{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
        s + "-card{border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
        s + "-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
        s + "-kpi{font-size:22px;font-weight:700;line-height:1.2}" + s + "-kpi-label{font-size:12px;color:var(--wb-muted)}",
        s + "-table{width:100%;border-collapse:collapse;font-size:12px}" + s + "-table th," + s + "-table td{padding:7px 8px;border-bottom:1px solid var(--wb-border);text-align:left;vertical-align:top}",
        s + "-table th{font-weight:600;color:var(--wb-muted);white-space:nowrap}",
        s + "-btn{border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:7px;padding:5px 10px;font-size:12px;cursor:pointer}",
        s + "-btn:hover:not(:disabled){border-color:var(--wb-accent)}" + s + "-btn:disabled{opacity:.5;cursor:default}",
        s + "-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
        s + "-btn.danger{color:var(--wb-danger);border-color:color-mix(in oklab,var(--wb-danger) 35%,transparent)}",
        s + "-field{display:flex;flex-direction:column;gap:4px;font-size:12px}" + s + "-label{font-weight:600}",
        s + "-field input," + s + "-field select," + s + "-field textarea{border:1px solid var(--wb-border);border-radius:7px;padding:6px 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:0}",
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
        "@media(max-width:760px){" + s + "-wrap{padding:0 0 8px;gap:10px}" + s + "-card{padding:12px;border-radius:10px}" + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}" + s + "-form{grid-template-columns:minmax(0,1fr)}" + s + "-title{font-size:15px}" + s + "-btn." + s + "-icon-text ." + s + "-btn-label{display:none}" + s + "-btn." + s + "-icon-text{padding-left:8px;padding-right:8px}" + s + "-table-wrap{overflow-x:auto;max-width:100%}" + s + "-table{width:max-content;min-width:100%}}button .wb-icon-label:not(.wb-icon-label-fallback) .wb-icon-label-text{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}button .wb-icon-label.wb-icon-label-short .wb-icon-label-text{position:static;width:auto;height:auto;margin:0;overflow:visible;clip-path:none;white-space:normal}@media(max-width:420px){" + s + "-wrap{padding:0 0 6px}" + s + "-card{padding:10px}" + s + "-grid{grid-template-columns:repeat(auto-fit,minmax(120px,1fr))}}"
      ]);
    };
    module2.exports.secretFieldStyles = SECRET_FIELD;
  }
});

// packages/addons/devtools/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/devtools/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    var baseStyles = require_client_base_styles();
    var PREFIX = "wbdt";
    var MONO = "ui-monospace, SFMono-Regular, Menlo, monospace";
    module2.exports = baseStyles(PREFIX).concat([
      // ---- 壳层：左侧工具导航 + 右侧单元区（占满宿主给的高度，内部各自滚动）----
      ".wbdt-root{display:flex;height:100%;min-height:0;width:100%;box-sizing:border-box;background:transparent}",
      ".wbdt-root *{box-sizing:border-box}",
      ".wbdt-rail{display:flex;flex-direction:column;width:236px;flex:0 0 236px;min-height:0;border-right:1px solid var(--wb-border);background:var(--wb-surface)}",
      ".wbdt-rail-head{padding:14px 14px 8px}",
      ".wbdt-rail-title{font-size:14px;font-weight:650;margin:0}",
      ".wbdt-rail-sub{font-size:11px;color:var(--wb-muted);margin-top:3px;line-height:1.5}",
      ".wbdt-rail-search{padding:0 12px 8px}",
      ".wbdt-rail-search input{width:100%;border:1px solid var(--wb-border);border-radius:8px;padding:6px 9px;font-size:12px;background:var(--wb-card);color:inherit;outline:none}",
      ".wbdt-rail-search input:focus-visible{border-color:var(--wb-accent)}",
      ".wbdt-rail-list{flex:1;min-height:0;overflow:auto;padding:0 8px 12px}",
      ".wbdt-rail-group{font-size:11px;color:var(--wb-muted);padding:8px 6px 4px;letter-spacing:.03em}",
      ".wbdt-rail-item{display:flex;gap:9px;align-items:flex-start;width:100%;padding:7px 8px;border-radius:8px;border:1px solid transparent;background:transparent;color:inherit;cursor:pointer;text-align:left;font:inherit}",
      ".wbdt-rail-item:hover{background:color-mix(in oklab,var(--wb-accent) 8%,transparent)}",
      ".wbdt-rail-item.is-on{background:color-mix(in oklab,var(--wb-accent) 12%,transparent);border-color:color-mix(in oklab,var(--wb-accent) 30%,transparent)}",
      ".wbdt-rail-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbdt-rail-glyph{color:var(--wb-muted);display:inline-flex;margin-top:1px}",
      ".wbdt-rail-item.is-on .wbdt-rail-glyph{color:var(--wb-accent)}",
      ".wbdt-rail-name{font-size:12px;font-weight:600;line-height:1.3}",
      ".wbdt-rail-desc{font-size:11px;color:var(--wb-muted);line-height:1.4;margin-top:1px}",
      ".wbdt-rail-empty{padding:14px 8px;font-size:12px;color:var(--wb-muted)}",
      ".wbdt-main{display:flex;flex-direction:column;flex:1;min-width:0;min-height:0}",
      ".wbdt-unit > *{flex:1 1 auto;min-height:0}",
      ".wbdt-main-head{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;padding:10px 16px;border-bottom:1px solid var(--wb-line)}",
      ".wbdt-main-title{font-size:14px;font-weight:650;margin:0}",
      ".wbdt-main-desc{font-size:11px;color:var(--wb-muted)}",
      ".wbdt-units{position:relative;flex:1;min-height:0}",
      ".wbdt-unit{position:absolute;inset:0;display:flex;flex-direction:column;min-height:0;padding:10px 14px 14px;gap:8px}",
      ".wbdt-unit[hidden]{display:none}",
      ".wbdt-unit-pending{align-items:center;justify-content:center;color:var(--wb-muted);font-size:12px}",
      // ---- 通用小件 ----
      ".wbdt-btn-text{white-space:nowrap}",
      ".wbdt-toolbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wbdt-toolbar-grow{flex:1 1 auto;min-width:0}",
      ".wbdt-toolbar-sep{width:1px;height:18px;background:var(--wb-line);margin:0 2px}",
      ".wbdt-seg-group{display:inline-flex;border:1px solid var(--wb-border);border-radius:8px;overflow:hidden;background:var(--wb-card)}",
      ".wbdt-seg{border:0;border-right:1px solid var(--wb-line);background:transparent;color:inherit;font-size:12px;padding:4px 10px;cursor:pointer}",
      ".wbdt-seg:last-child{border-right:0}",
      ".wbdt-seg.is-on{background:color-mix(in oklab,var(--wb-accent) 14%,transparent);color:var(--wb-accent);font-weight:600}",
      ".wbdt-seg:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
      ".wbdt-inline-field{display:inline-flex;align-items:center;gap:6px;font-size:12px;color:var(--wb-muted)}",
      ".wbdt-select{border:1px solid var(--wb-border);border-radius:7px;background:var(--wb-card);color:inherit;font-size:12px;padding:3px 6px;outline:none}",
      ".wbdt-select:focus-visible{border-color:var(--wb-accent)}",
      ".wbdt-json-unit{display:flex;flex-direction:column;gap:8px;flex:1 1 auto;min-height:0}",
      ".wbdt-json-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-size:11px;color:var(--wb-muted);min-height:18px}",
      ".wbdt-status-hint{margin-left:auto}",
      ".wbdt-status-copied{color:var(--wb-ok)}",
      ".wbdt-repair-pill{border:1px solid color-mix(in oklab,var(--wb-warn) 40%,transparent);background:color-mix(in oklab,var(--wb-warn) 12%,transparent);color:var(--wb-warn);border-radius:999px;padding:1px 9px;font-size:11px;cursor:pointer}",
      ".wbdt-errorbar{display:flex;align-items:center;gap:8px;padding:6px 10px;border-radius:8px;font-size:12px;background:color-mix(in oklab,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}",
      ".wbdt-errorbar-text{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbdt-errorbar-pos{color:var(--wb-muted);white-space:nowrap}",
      ".wbdt-repair-panel{border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);padding:8px 10px;font-size:12px;max-height:190px;overflow:auto}",
      ".wbdt-repair-head{font-weight:600;margin-bottom:4px}",
      ".wbdt-repair-panel ul{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:3px}",
      ".wbdt-repair-pos{font-family:" + MONO + ";color:var(--wb-muted);margin-right:8px}",
      ".wbdt-repair-more{color:var(--wb-muted);margin-top:4px}",
      // ---- 双栏 ----
      ".wbdt-panes{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}",
      ".wbdt-pane{display:flex;flex-direction:column;min-width:0;min-height:0;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);overflow:hidden}",
      ".wbdt-pane-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-bottom:1px solid var(--wb-line);font-size:12px}",
      ".wbdt-pane-title{font-weight:600}",
      ".wbdt-pane-tip{font-size:11px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbdt-pane-actions{display:inline-flex;gap:6px}",
      ".wbdt-pane .wbdt-editor{flex:1;min-height:0;border-radius:0}",
      // ---- 编辑器：textarea 输入、pre 高亮，两层度量完全一致 ----
      ".wbdt-editor{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);border-radius:8px;overflow:hidden}",
      ".wbdt-gutter{flex:0 0 auto;width:46px;overflow:hidden;border-right:1px solid var(--wb-line);background:var(--wb-surface)}",
      ".wbdt-gutter-inner{margin:0;padding:10px 6px 10px 0;text-align:right;font-family:" + MONO + ";font-size:12px;line-height:20px;color:var(--wb-muted);will-change:transform;user-select:none}",
      ".wbdt-code{position:relative;flex:1;min-width:0;min-height:120px}",
      ".wbdt-pre{position:absolute;inset:0;margin:0;padding:10px 14px;overflow:hidden;pointer-events:none;white-space:pre;font-family:" + MONO + ";font-size:12px;line-height:20px;color:var(--wb-text, inherit)}",
      ".wbdt-pre-inner{white-space:pre;min-width:max-content;will-change:transform}",
      ".wbdt-input{position:absolute;inset:0;width:100%;height:100%;margin:0;padding:10px 14px;border:0;outline:none;resize:none;background:transparent;color:transparent;caret-color:var(--wb-accent);font-family:" + MONO + ";font-size:12px;line-height:20px;white-space:pre;overflow:auto;tab-size:2}",
      ".wbdt-input::placeholder{color:var(--wb-muted)}",
      ".wbdt-input::selection{background:color-mix(in oklab,var(--wb-accent) 30%,transparent);color:transparent}",
      ".wbdt-editor.is-composing .wbdt-pre{visibility:hidden}",
      ".wbdt-editor.is-composing .wbdt-input{color:inherit;background:var(--wb-card)}",
      ".wbdt-editor-foot{display:flex;gap:12px;align-items:center;padding:3px 10px;border-top:1px solid var(--wb-line);background:var(--wb-surface);font-size:11px;color:var(--wb-muted)}",
      ".wbdt-editor-warn{color:var(--wb-warn)}",
      ".wbdt-editor.is-readonly .wbdt-input{caret-color:transparent}",
      // 语法着色：键名用强调色、字符串用成功色、数字用警示色、字面量用危险色
      ".wbdt-tk-key{color:var(--wb-accent)}",
      ".wbdt-tk-string{color:var(--wb-ok)}",
      ".wbdt-tk-number{color:var(--wb-warn)}",
      ".wbdt-tk-literal{color:var(--wb-danger)}",
      ".wbdt-tk-comment{color:var(--wb-muted);font-style:italic}",
      ".wbdt-tk-punct{color:var(--wb-muted)}",
      // ---- 编码转换 ----
      ".wbdt-enc{display:flex;flex-direction:column;gap:8px;min-height:0}",
      ".wbdt-enc-grid{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px}",
      ".wbdt-enc-panel{display:flex;flex-direction:column;min-height:0;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);overflow:hidden}",
      ".wbdt-enc-head{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:6px 10px;border-bottom:1px solid var(--wb-line);font-size:12px;font-weight:600}",
      ".wbdt-textarea{flex:1;min-height:120px;width:100%;resize:none;border:0;outline:none;background:var(--wb-card);color:inherit;padding:10px 14px;font-family:" + MONO + ";font-size:12px;line-height:20px;white-space:pre;overflow:auto}",
      ".wbdt-textarea::placeholder{color:var(--wb-muted)}",
      // ---- 时间戳 ----
      ".wbdt-ts{display:flex;flex-direction:column;gap:12px;min-height:0;overflow:auto}",
      ".wbdt-ts-cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:8px}",
      ".wbdt-ts-card{border:1px solid var(--wb-border);border-radius:9px;background:var(--wb-surface);padding:8px 10px;display:flex;flex-direction:column;gap:4px;min-width:0}",
      ".wbdt-ts-label{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11px;color:var(--wb-muted)}",
      ".wbdt-ts-value{font-family:" + MONO + ";font-size:13px;user-select:text;word-break:break-all}",
      ".wbdt-ts-input{width:100%;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-card);color:inherit;padding:7px 10px;font-family:" + MONO + ";font-size:13px;outline:none}",
      ".wbdt-ts-input:focus-visible{border-color:var(--wb-accent)}",
      // ---- 窄屏：侧栏收成顶部一条，双栏回落单列 ----
      "@media(max-width:860px){.wbdt-root{flex-direction:column}.wbdt-rail{width:100%;flex:0 0 auto;max-height:190px;border-right:0;border-bottom:1px solid var(--wb-border)}.wbdt-rail-head{padding:10px 12px 6px}.wbdt-rail-sub{display:none}.wbdt-panes{grid-template-columns:minmax(0,1fr)}.wbdt-enc-grid{grid-template-columns:minmax(0,1fr)}.wbdt-unit{padding:8px 10px 10px}}",
      "@media(max-width:640px){.wbdt-btn-text{display:none}.wbdt-btn{padding:5px 8px}.wbdt-editor-foot{font-size:10px}.wbdt-toolbar-sep{display:none}}"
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
    module2.exports = function injectStyles2(options) {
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

// packages/addons/devtools/client/ui/i18n.cjs
var require_i18n = __commonJS({
  "packages/addons/devtools/client/ui/i18n.cjs"(exports2, module2) {
    "use strict";
    var ZH = {
      addonTitle: "\u5F00\u53D1\u8005\u5DE5\u5177",
      addonSub: "\u672C\u5730\u7EAF\u524D\u7AEF\u5C0F\u5DE5\u5177\uFF0C\u4E0D\u4E0A\u4F20\u3001\u4E0D\u4FDD\u5B58\u3001\u65E0\u5386\u53F2",
      search: "\u641C\u7D22\u5DE5\u5177",
      noMatch: "\u6CA1\u6709\u5339\u914D\u7684\u5DE5\u5177",
      groupJson: "\u6570\u636E\u683C\u5F0F",
      groupEnc: "\u7F16\u7801\u8F6C\u6362",
      groupTime: "\u65F6\u95F4",
      placeholderUnit: "\u8BE5\u5DE5\u5177\u8FD8\u5728\u5F00\u53D1\u4E2D",
      copy: "\u590D\u5236",
      copied: "\u5DF2\u590D\u5236",
      copyFail: "\u590D\u5236\u5931\u8D25",
      clear: "\u6E05\u7A7A",
      clearConfirm: "\u518D\u70B9\u4E00\u6B21\u6E05\u7A7A",
      paste: "\u7C98\u8D34",
      reset: "\u8FD8\u539F\u793A\u4F8B",
      format: "\u683C\u5F0F\u5316",
      minify: "\u538B\u7F29",
      stringify: "\u8F6C\u4E49",
      unescape: "\u53CD\u8F6C\u4E49",
      deepParse: "\u9012\u5F52\u89E3\u6790",
      undo: "\u64A4\u9500",
      redo: "\u91CD\u505A",
      indent: "\u7F29\u8FDB",
      strict: "\u4E25\u683C",
      jsonc: "JSONC",
      lenient: "\u5BBD\u5BB9",
      modeStrict: "\u4E25\u683C\uFF1A\u53EA\u63A5\u53D7\u6807\u51C6 JSON",
      modeJsonc: "JSONC\uFF1A\u5141\u8BB8\u6CE8\u91CA\u4E0E\u5C3E\u9017\u53F7",
      modeLenient: "\u5BBD\u5BB9\uFF1A\u81EA\u52A8\u4FEE\u5C3E\u9017\u53F7/\u65E0\u5F15\u53F7\u952E/\u5355\u5F15\u53F7/\u6CE8\u91CA",
      jsonInput: "JSON \u8F93\u5165",
      jsonOutput: "\u683C\u5F0F\u5316\u7ED3\u679C",
      jsonPlaceholder: "\u7C98\u8D34 JSON\uFF0C\u6216\u8F93\u5165 { \u540E\u7ACB\u5373\u56DE\u8F66\uFF0C\u8FD9\u91CC\u4F1A\u5B9E\u65F6\u683C\u5F0F\u5316\u2026",
      jsonOk: "\u89E3\u6790\u901A\u8FC7",
      jsonError: "\u89E3\u6790\u5931\u8D25",
      jsonEmpty: "\u5DE6\u4FA7\u8F93\u5165\u6216\u5BFC\u5165\u6587\u4EF6\u540E\u5F00\u59CB\u6821\u9A8C",
      jsonRepairs: "\u5DF2\u81EA\u52A8\u4FEE\u590D",
      jsonRepairList: "\u4FEE\u590D\u660E\u7EC6",
      jsonPlain: "\u5185\u5BB9\u4E0D\u662F JSON\uFF0C\u6309\u7EAF\u6587\u672C\u663E\u793A",
      jsonLarge: "\u5185\u5BB9\u8F83\u5927\uFF0C\u5EFA\u8BAE\u5173\u95ED\u8BED\u6CD5\u9AD8\u4EAE\u6216\u76F4\u63A5\u683C\u5F0F\u5316",
      deepDone: "\u9012\u5F52\u89E3\u6790\u5B8C\u6210",
      deepCount: "\u89E3\u6790\u51FA %s \u5904\u5185\u5D4C JSON",
      deepNone: "\u6CA1\u6709\u53D1\u73B0\u53EF\u89E3\u6790\u7684\u5185\u5D4C JSON \u5B57\u7B26\u4E32",
      unescapeFail: "\u5DE6\u4FA7\u5185\u5BB9\u4E0D\u662F\u8F6C\u4E49\u540E\u7684\u5B57\u7B26\u4E32",
      importFile: "\u5BFC\u5165",
      exportFile: "\u5BFC\u51FA",
      importTooBig: "\u6587\u4EF6\u8D85\u8FC7 20MB\uFF0C\u5DF2\u53D6\u6D88\u5BFC\u5165",
      importFail: "\u6587\u4EF6\u8BFB\u53D6\u5931\u8D25",
      exportName: "\u5BFC\u51FA\u6587\u4EF6\u540D",
      exportDone: "\u5DF2\u5BFC\u51FA",
      unitJson: "JSON \u683C\u5F0F\u5316",
      unitJsonDesc: "\u6821\u9A8C\u3001\u4FEE\u590D\u3001\u538B\u7F29\u4E0E\u9012\u5F52\u89E3\u6790\uFF0C\u5B9E\u65F6\u8F93\u51FA",
      unitEnc: "\u7F16\u7801\u8F6C\u6362",
      unitEncDesc: "URL\u3001Base64\u3001Hex \u4E0E HTML \u5B9E\u4F53\u7684\u7F16\u89E3\u7801",
      unitTs: "\u65F6\u95F4\u6233\u6362\u7B97",
      unitTsDesc: "Unix \u65F6\u95F4\u6233\u4E0E\u672C\u5730\u65F6\u95F4\u3001UTC\u3001ISO \u4E92\u8F6C",
      encInput: "\u539F\u6587",
      encOutput: "\u8F6C\u6362\u7ED3\u679C",
      encEncode: "\u7F16\u7801",
      encDecode: "\u89E3\u7801",
      encUrl: "URL \u7F16\u7801",
      encBase64: "Base64",
      encBase64Url: "Base64URL",
      encHex: "Hex",
      encHtml: "HTML \u5B9E\u4F53",
      encPlaceholder: "\u5728\u8FD9\u91CC\u8F93\u5165\u8981\u8F6C\u6362\u7684\u6587\u672C\u2026",
      encBad: "\u8F93\u5165\u65E0\u6CD5\u6309\u8BE5\u89C4\u5219\u89E3\u7801\uFF0C\u8BF7\u68C0\u67E5\u5B57\u7B26",
      encEmpty: "\u8F93\u5165\u540E\u8FD9\u91CC\u663E\u793A\u8F6C\u6362\u7ED3\u679C",
      tsInput: "\u65F6\u95F4\u6233\u6216\u65E5\u671F",
      tsPlaceholder: "1700000000000 \u6216 2024-01-01 08:00:00",
      tsNow: "\u5F53\u524D\u65F6\u95F4",
      tsLocal: "\u672C\u5730\u65F6\u95F4",
      tsUtc: "UTC",
      tsIso: "ISO 8601",
      tsSeconds: "\u79D2\u7EA7\u65F6\u95F4\u6233",
      tsMillis: "\u6BEB\u79D2\u65F6\u95F4\u6233",
      tsRelative: "\u76F8\u5BF9\u73B0\u5728",
      tsBad: "\u65E0\u6CD5\u8BC6\u522B\u4E3A\u65F6\u95F4\u6233\u6216\u65E5\u671F",
      tsJustNow: "\u521A\u521A",
      tsAgo: "\u524D",
      tsLater: "\u540E",
      tsDay: "\u5929",
      tsHour: "\u5C0F\u65F6",
      tsMinute: "\u5206\u949F",
      tsSecond: "\u79D2",
      tsExport: "\u5BFC\u51FA",
      jsoncTip: "JSONC \u5141\u8BB8 // \u4E0E /* */ \u6CE8\u91CA\u3001\u5C3E\u9017\u53F7",
      sizeHint: "%s \u5B57\u7B26 \xB7 %s \u884C",
      readError: "\u8BFB\u53D6\u5931\u8D25",
      jumpTo: "\u5B9A\u4F4D\u5230\u51FA\u9519\u5904",
      importDone: "\u5DF2\u5BFC\u5165 %s",
      pasteFail: "\u65E0\u6CD5\u8BFB\u53D6\u526A\u8D34\u677F\uFF0C\u8BF7\u624B\u52A8\u7C98\u8D34",
      unescapeDone: "\u5DF2\u53CD\u8F6C\u4E49",
      unitXml: "XML \u683C\u5F0F\u5316",
      unitXmlDesc: "\u7F29\u8FDB\u91CD\u6392\u6216\u538B\u7F29 XML\uFF0C\u62A5\u9519\u5B9A\u4F4D\u5230\u884C\u5217",
      unitConvert: "\u683C\u5F0F\u4E92\u8F6C",
      unitConvertDesc: "YAML \u21C4 JSON\u3001XML \u21C4 JSON \u53CC\u5411\u8F6C\u6362",
      xmlMode: "XML \u5904\u7406\u65B9\u5F0F",
      xmlFormat: "\u683C\u5F0F\u5316",
      xmlMinify: "\u538B\u7F29",
      xmlInput: "XML \u539F\u6587",
      xmlOutput: "\u5904\u7406\u7ED3\u679C",
      xmlBad: "XML \u89E3\u6790\u5931\u8D25\uFF1A",
      xmlEmpty: "\u8F93\u5165\u540E\u8FD9\u91CC\u663E\u793A\u7ED3\u679C",
      xmlPlaceholder: '<root>\n  <item id="1">text</item>\n</root>',
      indentSpaces: "\u4E2A\u7A7A\u683C",
      indentTab: "Tab",
      errAt: "\u7B2C %s \u884C\uFF0C\u7B2C %s \u5217",
      convYamlInput: "YAML \u539F\u6587",
      convJsonInput: "JSON \u539F\u6587",
      convXmlInput: "XML \u539F\u6587",
      convOutput: "\u8F6C\u6362\u7ED3\u679C",
      convBad: "\u8F6C\u6362\u5931\u8D25\uFF1A",
      convEmpty: "\u8F93\u5165\u540E\u8FD9\u91CC\u663E\u793A\u7ED3\u679C",
      convSwap: "\u7ED3\u679C\u8F6C\u56DE\u5DE6\u4FA7",
      convYamlPlaceholder: "name: demo\nlist:\n  - a\n  - b",
      convJsonPlaceholder: '{\n  "name": "demo"\n}',
      convXmlPlaceholder: "<root><name>demo</name></root>"
    };
    var EN = {
      addonTitle: "Dev Tools",
      addonSub: "Local-only utilities. Nothing is uploaded, stored, or shared.",
      search: "Search tools",
      noMatch: "No matching tool",
      groupJson: "Data formats",
      groupEnc: "Encoding",
      groupTime: "Time",
      placeholderUnit: "This tool is not ready yet",
      copy: "Copy",
      copied: "Copied",
      copyFail: "Copy failed",
      clear: "Clear",
      clearConfirm: "Click again to clear",
      paste: "Paste",
      reset: "Reset sample",
      format: "Format",
      minify: "Minify",
      stringify: "Stringify",
      unescape: "Unescape",
      deepParse: "Deep parse",
      undo: "Undo",
      redo: "Redo",
      indent: "Indent",
      strict: "Strict",
      jsonc: "JSONC",
      lenient: "Lenient",
      modeStrict: "Strict: standard JSON only",
      modeJsonc: "JSONC: comments and trailing commas allowed",
      modeLenient: "Lenient: repairs trailing commas, bare keys, quotes, comments",
      jsonInput: "JSON input",
      jsonOutput: "Formatted output",
      jsonPlaceholder: "Paste JSON here, or type { and Enter \u2014 the output formats live.",
      jsonOk: "Valid",
      jsonError: "Parse error",
      jsonEmpty: "Type or import a file to validate",
      jsonRepairs: "Auto-fixed",
      jsonRepairList: "Fixes",
      jsonPlain: "Not JSON \u2014 shown as plain text",
      jsonLarge: "Large input: consider turning highlighting off or formatting directly",
      deepDone: "Deep parse finished",
      deepCount: "Parsed %s embedded JSON values",
      deepNone: "No embedded JSON string found",
      unescapeFail: "The input is not an escaped string literal",
      importFile: "Import",
      exportFile: "Export",
      importTooBig: "File exceeds 20MB, import cancelled",
      importFail: "Could not read the file",
      exportName: "Export file name",
      exportDone: "Exported",
      unitJson: "JSON formatter",
      unitJsonDesc: "Validate, repair, minify and deep-parse with live output",
      unitEnc: "Encoding",
      unitEncDesc: "URL, Base64, Hex and HTML entity codecs",
      unitTs: "Timestamps",
      unitTsDesc: "Unix timestamps to local time, UTC and ISO",
      encInput: "Plain text",
      encOutput: "Result",
      encEncode: "Encode",
      encDecode: "Decode",
      encUrl: "URL",
      encBase64: "Base64",
      encBase64Url: "Base64URL",
      encHex: "Hex",
      encHtml: "HTML entities",
      encPlaceholder: "Type text to convert\u2026",
      encBad: "Input cannot be decoded with this rule",
      encEmpty: "The result appears here",
      tsInput: "Timestamp or date",
      tsPlaceholder: "1700000000000 or 2024-01-01 08:00:00",
      tsNow: "Now",
      tsLocal: "Local time",
      tsUtc: "UTC",
      tsIso: "ISO 8601",
      tsSeconds: "Seconds",
      tsMillis: "Milliseconds",
      tsRelative: "Relative",
      tsBad: "Not a recognisable timestamp or date",
      tsJustNow: "just now",
      tsAgo: "ago",
      tsLater: "later",
      tsDay: "d",
      tsHour: "h",
      tsMinute: "m",
      tsSecond: "s",
      tsExport: "Export",
      jsoncTip: "JSONC allows // and /* */ comments and trailing commas",
      sizeHint: "%s chars \xB7 %s lines",
      readError: "Read failed",
      jumpTo: "Jump to error",
      importDone: "Imported %s",
      pasteFail: "Clipboard unavailable \u2014 paste manually",
      unescapeDone: "Unescaped",
      unitXml: "XML formatter",
      unitXmlDesc: "Re-indent or minify XML, with line and column errors",
      unitConvert: "Format convert",
      unitConvertDesc: "YAML \u21C4 JSON and XML \u21C4 JSON, both ways",
      xmlMode: "XML mode",
      xmlFormat: "Format",
      xmlMinify: "Minify",
      xmlInput: "XML input",
      xmlOutput: "Result",
      xmlBad: "XML error: ",
      xmlEmpty: "The result appears here",
      xmlPlaceholder: '<root>\n  <item id="1">text</item>\n</root>',
      indentSpaces: " spaces",
      indentTab: "Tab",
      errAt: "line %s, column %s",
      convYamlInput: "YAML input",
      convJsonInput: "JSON input",
      convXmlInput: "XML input",
      convOutput: "Result",
      convBad: "Conversion failed: ",
      convEmpty: "The result appears here",
      convSwap: "Move result to input",
      convYamlPlaceholder: "name: demo\nlist:\n  - a\n  - b",
      convJsonPlaceholder: '{\n  "name": "demo"\n}',
      convXmlPlaceholder: "<root><name>demo</name></root>"
    };
    function pick(lang) {
      return lang === "en" ? EN : ZH;
    }
    module2.exports = { pick, ZH, EN };
  }
});

// packages/addons/devtools/client/units/json/syntax.cjs
var require_syntax = __commonJS({
  "packages/addons/devtools/client/units/json/syntax.cjs"(exports2, module2) {
    "use strict";
    var LIMITS = {
      depth: 128,
      // 语法树最大嵌套层数
      nodes: 2e5,
      // 最多接受多少个节点，防卡死
      highlight: 2e5,
      // 高亮扫描上限（字符）
      deepBytes: 2e5,
      // 单个内嵌字符串做递归解析的长度上限
      deepDepth: 12
      // 递归解析最多深入多少层
    };
    var NUMBER_STRICT = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?$/;
    var NUMBER_STRICT_PREFIX = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/;
    var NUMBER_LOOSE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?/;
    function ParseError(message, offset) {
      this.name = "ParseError";
      this.message = message;
      this.offset = offset;
    }
    ParseError.prototype = Object.create(Error.prototype);
    function isSpace(ch) {
      return ch === " " || ch === "\n" || ch === "	" || ch === "\r" || ch === "\v" || ch === "\f" || ch === "\xA0" || ch === "\uFEFF";
    }
    function lineOf(text, offset) {
      var before = text.slice(0, offset);
      var line = before.split("\n").length;
      var lastBreak = before.lastIndexOf("\n");
      var column = offset - lastBreak;
      return { line, column };
    }
    module2.exports = {
      LIMITS,
      NUMBER_STRICT,
      NUMBER_STRICT_PREFIX,
      NUMBER_LOOSE,
      ParseError,
      isSpace,
      lineOf
    };
  }
});

// packages/addons/devtools/client/units/json/parser.cjs
var require_parser = __commonJS({
  "packages/addons/devtools/client/units/json/parser.cjs"(exports2, module2) {
    "use strict";
    var syntax = require_syntax();
    var LIMITS = syntax.LIMITS;
    var NUMBER_STRICT = syntax.NUMBER_STRICT;
    var NUMBER_STRICT_PREFIX = syntax.NUMBER_STRICT_PREFIX;
    var NUMBER_LOOSE = syntax.NUMBER_LOOSE;
    var ParseError = syntax.ParseError;
    var isSpace = syntax.isSpace;
    var lineOf = syntax.lineOf;
    function Parser(text, mode) {
      this.t = text;
      this.i = 0;
      this.len = text.length;
      this.mode = mode === "strict" ? "strict" : mode === "jsonc" ? "jsonc" : "lenient";
      this.lenient = this.mode === "lenient";
      this.jsonc = this.mode === "jsonc";
      this.allowComments = this.lenient || this.jsonc;
      this.allowTrailing = this.lenient || this.jsonc;
      this.nodes = 0;
      this.repairs = [];
      this.stats = { bytes: text.length, maxDepth: 0 };
    }
    Parser.prototype.error = function(message) {
      throw new ParseError(message, this.i);
    };
    Parser.prototype.repair = function(kind, start, end, message) {
      if (this.jsonc && (kind === "comment" || kind === "trailing-comma")) return;
      this.repairs.push({ kind, start, end, message });
    };
    Parser.prototype.skipSpace = function() {
      var t = this.t;
      for (; ; ) {
        while (this.i < this.len && isSpace(t[this.i])) this.i += 1;
        if (!this.allowComments || t[this.i] !== "/") return;
        if (t[this.i + 1] === "/") {
          var start = this.i;
          while (this.i < this.len && t[this.i] !== "\n") this.i += 1;
          this.repair("comment", start, this.i, "\u5FFD\u7565\u4E86\u884C\u6CE8\u91CA");
          continue;
        }
        if (t[this.i + 1] === "*") {
          var blockStart = this.i;
          var close = t.indexOf("*/", this.i + 2);
          if (close < 0) this.error("\u5757\u6CE8\u91CA\u6CA1\u6709\u95ED\u5408");
          this.i = close + 2;
          this.repair("comment", blockStart, this.i, "\u5FFD\u7565\u4E86\u5757\u6CE8\u91CA");
          continue;
        }
        return;
      }
    };
    Parser.prototype.count = function(depth) {
      this.nodes += 1;
      if (this.nodes > LIMITS.nodes) this.error("\u8282\u70B9\u6570\u91CF\u8D85\u8FC7\u4E0A\u9650\uFF08" + LIMITS.nodes + "\uFF09");
      if (depth > this.stats.maxDepth) this.stats.maxDepth = depth;
      if (depth > LIMITS.depth) this.error("JSON \u5D4C\u5957\u8D85\u8FC7 " + LIMITS.depth + " \u5C42");
    };
    Parser.prototype.parseValue = function(depth) {
      this.skipSpace();
      if (this.i >= this.len) this.error("\u5185\u5BB9\u610F\u5916\u7ED3\u675F");
      this.count(depth);
      var ch = this.t[this.i];
      if (ch === "{") return this.parseObject(depth);
      if (ch === "[") return this.parseArray(depth);
      if (ch === '"') return this.parseString('"');
      if (ch === "'") {
        if (!this.lenient) this.error("JSON \u5B57\u7B26\u4E32\u5FC5\u987B\u4F7F\u7528\u53CC\u5F15\u53F7");
        var singleStart = this.i;
        var single = this.parseString("'");
        this.repair("single-quote", singleStart, this.i, "\u5355\u5F15\u53F7\u5B57\u7B26\u4E32\u6539\u4E3A\u53CC\u5F15\u53F7");
        return single;
      }
      if (ch === "-" || ch === "+" || ch >= "0" && ch <= "9" || ch === ".") return this.parseNumber();
      if (ch === "t" || ch === "f" || ch === "n") {
        var word = this.readWord();
        if (word.text === "true") return { type: "bool", value: true, start: word.start, end: word.end };
        if (word.text === "false") return { type: "bool", value: false, start: word.start, end: word.end };
        if (word.text === "null") return { type: "null", value: null, start: word.start, end: word.end };
        if (this.lenient) {
          this.repair("bare-word", word.start, word.end, "\u672A\u52A0\u5F15\u53F7\u7684\u6587\u672C\u6309\u5B57\u7B26\u4E32\u5904\u7406");
          return { type: "string", value: word.text, raw: word.text, start: word.start, end: word.end };
        }
        this.error("\u65E0\u6CD5\u8BC6\u522B\u7684\u5B57\u9762\u91CF\u300C" + word.text + "\u300D");
      }
      if (this.lenient) {
        var ident = this.readWord();
        if (ident.text === "NaN" || ident.text === "Infinity" || ident.text === "undefined") {
          this.repair("nan", ident.start, ident.end, "\u300C" + ident.text + "\u300D\u4E0D\u662F\u5408\u6CD5 JSON\uFF0C\u5DF2\u6309 null \u5904\u7406");
          return { type: "null", value: null, start: ident.start, end: ident.end };
        }
        this.repair("bare-word", ident.start, ident.end, "\u672A\u52A0\u5F15\u53F7\u7684\u6587\u672C\u6309\u5B57\u7B26\u4E32\u5904\u7406");
        return { type: "string", value: ident.text, raw: ident.text, start: ident.start, end: ident.end };
      }
      this.error("\u610F\u5916\u5B57\u7B26\u300C" + ch + "\u300D");
    };
    Parser.prototype.readWord = function() {
      var start = this.i;
      while (this.i < this.len && /[A-Za-z0-9_$]/.test(this.t[this.i])) this.i += 1;
      var text = this.t.slice(start, this.i);
      if (!text) this.error("\u610F\u5916\u5B57\u7B26\u300C" + this.t[start] + "\u300D");
      return { text, start, end: this.i };
    };
    Parser.prototype.parseNumber = function() {
      var start = this.i;
      var rest = this.t.slice(start);
      var strict = NUMBER_STRICT_PREFIX.exec(rest);
      var loose = strict ? strict : NUMBER_LOOSE.exec(rest);
      if (!loose) this.error("\u6570\u5B57\u683C\u5F0F\u4E0D\u6B63\u786E");
      this.i = start + loose[0].length;
      var raw = loose[0];
      if (!strict) this.repair("number-format", start, this.i, "\u6570\u5B57\u300C" + raw + "\u300D\u4E0D\u662F\u6807\u51C6 JSON \u5199\u6CD5\uFF0C\u5DF2\u89C4\u8303\u5316");
      var value = Number(raw.replace(/^\+/, ""));
      return { type: "number", value, raw, start, end: this.i };
    };
    Parser.prototype.parseString = function(quote) {
      var start = this.i;
      this.i += 1;
      var out = "";
      var t = this.t;
      while (this.i < this.len) {
        var ch = t[this.i];
        if (ch === quote) {
          this.i += 1;
          return { type: "string", value: out, raw: t.slice(start, this.i), start, end: this.i };
        }
        if (ch === "\\") {
          var esc = t[this.i + 1];
          if (esc === void 0) this.error("\u5B57\u7B26\u4E32\u672A\u95ED\u5408");
          if (esc === "u") {
            var hex = t.slice(this.i + 2, this.i + 6);
            if (!/^[0-9a-fA-F]{4}$/.test(hex)) this.error("\\u \u8F6C\u4E49\u9700\u8981 4 \u4F4D\u5341\u516D\u8FDB\u5236");
            out += String.fromCharCode(parseInt(hex, 16));
            this.i += 6;
            continue;
          }
          var map = { '"': '"', "\\": "\\", "/": "/", b: "\b", f: "\f", n: "\n", r: "\r", t: "	", "'": "'" };
          if (Object.prototype.hasOwnProperty.call(map, esc)) {
            out += map[esc];
            this.i += 2;
            continue;
          }
          if (this.lenient) {
            out += esc;
            this.repair("escape", this.i, this.i + 2, "\u672A\u77E5\u8F6C\u4E49\u300C\\" + esc + "\u300D\u5DF2\u6309\u5B57\u9762\u5904\u7406");
            this.i += 2;
            continue;
          }
          this.error("\u975E\u6CD5\u8F6C\u4E49\u300C\\" + esc + "\u300D");
        }
        if (ch === "\n") this.error("\u5B57\u7B26\u4E32\u91CC\u51FA\u73B0\u672A\u8F6C\u4E49\u7684\u6362\u884C");
        out += ch;
        this.i += 1;
      }
      this.i = start;
      this.error("\u5B57\u7B26\u4E32\u672A\u95ED\u5408");
    };
    Parser.prototype.parseObject = function(depth) {
      var start = this.i;
      this.i += 1;
      var entries = [];
      var seen = /* @__PURE__ */ Object.create(null);
      this.skipSpace();
      if (this.t[this.i] === "}") {
        this.i += 1;
        return { type: "object", entries, start, end: this.i };
      }
      for (; ; ) {
        this.skipSpace();
        if (this.i >= this.len) this.error("\u5BF9\u8C61\u6CA1\u6709\u95ED\u5408");
        var keyStart = this.i;
        var key;
        var keyRaw;
        var ch = this.t[this.i];
        if (ch === '"') {
          var keyNode = this.parseString('"');
          key = keyNode.value;
          keyRaw = keyNode.raw;
        } else if (ch === "'") {
          if (!this.lenient) this.error("\u952E\u540D\u5FC5\u987B\u4F7F\u7528\u53CC\u5F15\u53F7");
          var singleKey = this.parseString("'");
          key = singleKey.value;
          keyRaw = singleKey.raw;
          this.repair("single-quote", keyStart, singleKey.end, "\u5355\u5F15\u53F7\u952E\u540D\u6539\u4E3A\u53CC\u5F15\u53F7");
        } else if (this.lenient && /[A-Za-z_$]/.test(ch || "")) {
          var word = this.readWord();
          key = word.text;
          keyRaw = word.text;
          this.repair("unquoted-key", word.start, word.end, "\u952E\u540D\u300C" + key + "\u300D\u8865\u4E0A\u4E86\u5F15\u53F7");
        } else {
          this.error("\u5BF9\u8C61\u6210\u5458\u7684\u952E\u540D\u5FC5\u987B\u662F\u5B57\u7B26\u4E32");
        }
        this.skipSpace();
        if (this.t[this.i] !== ":") this.error("\u5BF9\u8C61\u6210\u5458\u7F3A\u5C11\u5192\u53F7");
        this.i += 1;
        var value = this.parseValue(depth + 1);
        if (seen[key] !== void 0) {
          this.repair("duplicate-key", keyStart, value.end, "\u91CD\u590D\u952E\u300C" + key + "\u300D\u540E\u8005\u751F\u6548");
          entries[seen[key]].value = value;
        } else {
          seen[key] = entries.length;
          entries.push({ key, keyRaw, value, keyStart });
        }
        this.skipSpace();
        ch = this.t[this.i];
        if (ch === ",") {
          var commaAt = this.i;
          this.i += 1;
          this.skipSpace();
          if (this.t[this.i] === "}") {
            if (!this.allowTrailing) this.error("\u5BF9\u8C61\u672B\u5C3E\u4E0D\u5141\u8BB8\u51FA\u73B0\u9017\u53F7");
            this.repair("trailing-comma", commaAt, this.i, "\u53BB\u6389\u4E86\u5BF9\u8C61\u672B\u5C3E\u7684\u9017\u53F7");
            this.i += 1;
            return { type: "object", entries, start, end: this.i };
          }
          continue;
        }
        if (ch === "}") {
          this.i += 1;
          return { type: "object", entries, start, end: this.i };
        }
        this.error("\u5BF9\u8C61\u6210\u5458\u4E4B\u95F4\u7F3A\u5C11\u9017\u53F7");
      }
    };
    Parser.prototype.parseArray = function(depth) {
      var start = this.i;
      this.i += 1;
      var items = [];
      this.skipSpace();
      if (this.t[this.i] === "]") {
        this.i += 1;
        return { type: "array", items, start, end: this.i };
      }
      for (; ; ) {
        items.push(this.parseValue(depth + 1));
        this.skipSpace();
        var ch = this.t[this.i];
        if (ch === ",") {
          var commaAt = this.i;
          this.i += 1;
          this.skipSpace();
          if (this.t[this.i] === "]") {
            if (!this.allowTrailing) this.error("\u6570\u7EC4\u672B\u5C3E\u4E0D\u5141\u8BB8\u51FA\u73B0\u9017\u53F7");
            this.repair("trailing-comma", commaAt, this.i, "\u53BB\u6389\u4E86\u6570\u7EC4\u672B\u5C3E\u7684\u9017\u53F7");
            this.i += 1;
            return { type: "array", items, start, end: this.i };
          }
          continue;
        }
        if (ch === "]") {
          this.i += 1;
          return { type: "array", items, start, end: this.i };
        }
        this.error("\u6570\u7EC4\u5143\u7D20\u4E4B\u95F4\u7F3A\u5C11\u9017\u53F7");
      }
    };
    module2.exports = { Parser };
  }
});

// packages/addons/devtools/client/units/json/engine.cjs
var require_engine = __commonJS({
  "packages/addons/devtools/client/units/json/engine.cjs"(exports2, module2) {
    "use strict";
    var syntax = require_syntax();
    var LIMITS = syntax.LIMITS;
    var NUMBER_STRICT = syntax.NUMBER_STRICT;
    var ParseError = syntax.ParseError;
    var lineOf = syntax.lineOf;
    var Parser = require_parser().Parser;
    function toValue(node) {
      switch (node.type) {
        case "object": {
          var obj = {};
          for (var i = 0; i < node.entries.length; i += 1) {
            var entry = node.entries[i];
            Object.defineProperty(obj, entry.key, {
              value: toValue(entry.value),
              writable: true,
              enumerable: true,
              configurable: true
            });
          }
          return obj;
        }
        case "array":
          return node.items.map(toValue);
        case "number":
          return node.value;
        default:
          return node.value;
      }
    }
    function quoteString(node) {
      if (node.raw === null) return String(node.value);
      if (node.raw && node.raw[0] === '"') {
        try {
          if (JSON.parse(node.raw) === node.value) return node.raw;
        } catch (error) {
        }
      }
      return JSON.stringify(node.value);
    }
    function numberText(node) {
      if (typeof node.value === "number" && isFinite(node.value)) {
        return NUMBER_STRICT.test(node.raw) ? node.raw : String(node.value);
      }
      return "null";
    }
    function serialize(node, indent, level) {
      var pad = "";
      var childPad = "";
      if (indent) {
        pad = new Array(level + 1).join(indent);
        childPad = new Array(level + 2).join(indent);
      }
      if (node.type === "object") {
        if (!node.entries.length) return "{}";
        var parts = node.entries.map(function(entry) {
          var keyRaw = entry.keyRaw && entry.keyRaw[0] === '"' ? entry.keyRaw : JSON.stringify(entry.key);
          var key = keyRaw;
          try {
            if (keyRaw[0] !== '"' || JSON.parse(keyRaw) !== entry.key) key = JSON.stringify(entry.key);
          } catch (error) {
            key = JSON.stringify(entry.key);
          }
          return key + ":" + (indent ? " " : "") + serialize(entry.value, indent, level + 1);
        });
        if (!indent) return "{" + parts.join(",") + "}";
        return "{\n" + childPad + parts.join(",\n" + childPad) + "\n" + pad + "}";
      }
      if (node.type === "array") {
        if (!node.items.length) return "[]";
        var items = node.items.map(function(item) {
          return serialize(item, indent, level + 1);
        });
        if (!indent) return "[" + items.join(",") + "]";
        return "[\n" + childPad + items.join(",\n" + childPad) + "\n" + pad + "]";
      }
      if (node.type === "string") return quoteString(node);
      if (node.type === "number") return numberText(node);
      if (node.type === "bool") return node.value ? "true" : "false";
      return "null";
    }
    function indentText(indent) {
      if (indent === "	" || indent === "tab") return "	";
      var n = Number(indent);
      if (!isFinite(n) || n < 0) n = 2;
      n = Math.max(0, Math.min(8, Math.round(n)));
      return new Array(n + 1).join(" ");
    }
    function parse(text, options) {
      var source = typeof text === "string" ? text : String(text == null ? "" : text);
      var mode = options && options.mode || "lenient";
      if (!source.trim()) {
        return { ok: false, empty: true, value: void 0, root: null, repairs: [], error: null, stats: { bytes: 0 } };
      }
      var parser = new Parser(source, mode);
      try {
        var root = parser.parseValue(1);
        parser.skipSpace();
        if (parser.i < parser.len) {
          var trailingFrom = parser.i;
          if (!parser.lenient) parser.error("\u6839\u8282\u70B9\u4E4B\u540E\u8FD8\u6709\u591A\u4F59\u5185\u5BB9");
          parser.skipSpace();
          if (parser.t[parser.i] === ",") {
            parser.i += 1;
            parser.skipSpace();
          }
          var rest = parser.t.slice(parser.i);
          var looksLikeMore = /^[{\["']/.test(rest) || /^-?\d/.test(rest) || /^(?:true|false|null)\b/.test(rest) || /^[A-Za-z_$][\w$]*\s*:/.test(rest);
          if (!looksLikeMore) {
            return StringResult(source, parser.repairs, parser.stats);
          }
          var items = [root];
          while (parser.i < parser.len) {
            parser.skipSpace();
            if (parser.t[parser.i] === ",") {
              parser.i += 1;
              parser.skipSpace();
            }
            if (parser.i >= parser.len) break;
            var keyPrefix = /^[A-Za-z_$][\w$]*\s*:/.exec(parser.t.slice(parser.i));
            if (keyPrefix) {
              parser.i += keyPrefix[0].length;
              parser.skipSpace();
            }
            items.push(parser.parseValue(1));
            parser.skipSpace();
          }
          parser.repair("multi-value", 0, source.length, "\u9876\u5C42\u6709\u591A\u4E2A\u503C\uFF0C\u5DF2\u5408\u5E76\u4E3A\u6570\u7EC4");
          root = { type: "array", items, start: 0, end: source.length, implicit: true };
        }
        return {
          ok: true,
          value: toValue(root),
          root,
          repairs: parser.repairs,
          error: null,
          stats: parser.stats
        };
      } catch (error) {
        if (!(error instanceof ParseError)) throw error;
        var at = typeof error.offset === "number" ? error.offset : 0;
        var place = lineOf(source, at);
        return {
          ok: false,
          value: void 0,
          root: null,
          repairs: parser.repairs,
          error: { message: error.message, offset: at, line: place.line, column: place.column },
          stats: parser.stats
        };
      }
    }
    function StringResult(source, repairs, stats) {
      return {
        ok: true,
        value: source,
        root: { type: "string", value: source, raw: null, start: 0, end: source.length },
        repairs: repairs.concat([{ kind: "plain-text", start: 0, end: source.length, message: "\u5185\u5BB9\u4E0D\u662F JSON\uFF0C\u5DF2\u6309\u7EAF\u6587\u672C\u5904\u7406" }]),
        error: null,
        stats
      };
    }
    function formatText(text, options) {
      var parsed = parse(text, options);
      if (!parsed.ok) return parsed;
      var indent = indentText(options && options.indent);
      return {
        ok: true,
        value: parsed.value,
        text: serialize(parsed.root, indent, 0),
        repairs: parsed.repairs,
        error: null,
        stats: parsed.stats
      };
    }
    function minifyText(text, options) {
      var parsed = parse(text, options);
      if (!parsed.ok) return parsed;
      return {
        ok: true,
        value: parsed.value,
        text: serialize(parsed.root, "", 0),
        repairs: parsed.repairs,
        error: null,
        stats: parsed.stats
      };
    }
    function stringifyText(text, options) {
      var parsed = parse(text, options);
      if (!parsed.ok) return parsed;
      return {
        ok: true,
        text: JSON.stringify(serialize(parsed.root, "", 0)),
        repairs: parsed.repairs,
        error: null,
        stats: parsed.stats
      };
    }
    function unescapeText(text) {
      var source = String(text == null ? "" : text).trim();
      if (!source) return { ok: false, error: { message: "\u5185\u5BB9\u4E3A\u7A7A" } };
      if (source[0] !== '"' || source[source.length - 1] !== '"') {
        return { ok: false, error: { message: "\u5F53\u524D\u5185\u5BB9\u4E0D\u662F\u5B57\u7B26\u4E32\u5B57\u9762\u91CF\uFF08\u9700\u8981\u4EE5\u53CC\u5F15\u53F7\u5305\u88F9\uFF09" } };
      }
      try {
        var value = JSON.parse(source);
        if (typeof value !== "string") return { ok: false, error: { message: "\u89E3\u51FA\u6765\u7684\u4E0D\u662F\u5B57\u7B26\u4E32" } };
        return { ok: true, text: value };
      } catch (error) {
        return { ok: false, error: { message: "\u8F6C\u4E49\u5199\u6CD5\u4E0D\u5408\u6CD5\uFF1A" + (error && error.message ? error.message : "\u65E0\u6CD5\u89E3\u6790") } };
      }
    }
    function deepParseValue(value, maxDepth) {
      var state = { count: 0, depth: 0 };
      var limit = typeof maxDepth === "number" && maxDepth > 0 ? maxDepth : LIMITS.deepDepth;
      function walk(node, depth) {
        if (depth > limit) return node;
        if (typeof node === "string") {
          var trimmed = node.trim();
          if (trimmed.length > 1 && (trimmed[0] === "{" || trimmed[0] === "[") && trimmed.length <= LIMITS.deepBytes) {
            var inner = parse(trimmed, { mode: "lenient" });
            if (inner.ok && inner.root && (inner.root.type === "object" || inner.root.type === "array")) {
              state.count += 1;
              if (depth + 1 > state.depth) state.depth = depth + 1;
              return walk(inner.value, depth + 1);
            }
          }
          return node;
        }
        if (Array.isArray(node)) {
          return node.map(function(item) {
            return walk(item, depth);
          });
        }
        if (node && typeof node === "object") {
          var out = {};
          Object.keys(node).forEach(function(key) {
            Object.defineProperty(out, key, { value: walk(node[key], depth), writable: true, enumerable: true, configurable: true });
          });
          return out;
        }
        return node;
      }
      var result = walk(value, 0);
      return { value: result, count: state.count, depth: state.depth };
    }
    function deepParseText(text, options) {
      var parsed = parse(text, options);
      if (!parsed.ok) return parsed;
      var deep = deepParseValue(parsed.value, LIMITS.deepDepth);
      var root = toAst(deep.value, 0);
      var indent = indentText(options && options.indent);
      return {
        ok: true,
        value: deep.value,
        text: serialize(root, indent, 0),
        count: deep.count,
        depth: deep.depth,
        repairs: parsed.repairs,
        error: null,
        stats: parsed.stats
      };
    }
    function toAst(value, depth) {
      if (depth > LIMITS.depth) throw new Error("\u9012\u5F52\u89E3\u6790\u7ED3\u679C\u8FC7\u6DF1");
      if (Array.isArray(value)) {
        return { type: "array", items: value.map(function(item) {
          return toAst(item, depth + 1);
        }) };
      }
      if (value && typeof value === "object") {
        return {
          type: "object",
          entries: Object.keys(value).map(function(key) {
            return { key, keyRaw: JSON.stringify(key), value: toAst(value[key], depth + 1) };
          })
        };
      }
      if (typeof value === "string") return { type: "string", value, raw: JSON.stringify(value) };
      if (typeof value === "number") return { type: "number", value, raw: String(value) };
      if (typeof value === "boolean") return { type: "bool", value };
      return { type: "null", value: null };
    }
    function tokenize(text) {
      var t = typeof text === "string" ? text : String(text == null ? "" : text);
      if (t.length > LIMITS.highlight) return [{ start: 0, end: t.length, type: "plain" }];
      var out = [];
      var i = 0;
      var n = t.length;
      function push(start2, end2, type) {
        if (end2 > start2) out.push({ start: start2, end: end2, type });
      }
      function afterSpaces(pos) {
        var j = pos;
        while (j < n && /\s/.test(t[j])) j += 1;
        return j;
      }
      while (i < n) {
        var ch = t[i];
        if (/\s/.test(ch)) {
          i += 1;
          continue;
        }
        if (ch === "/" && t[i + 1] === "/") {
          var lineStart = i;
          while (i < n && t[i] !== "\n") i += 1;
          push(lineStart, i, "comment");
          continue;
        }
        if (ch === "/" && t[i + 1] === "*") {
          var close = t.indexOf("*/", i + 2);
          var end = close < 0 ? n : close + 2;
          push(i, end, "comment");
          i = end;
          continue;
        }
        if (ch === '"' || ch === "'") {
          var start = i;
          i += 1;
          while (i < n) {
            if (t[i] === "\\") {
              i += 2;
              continue;
            }
            if (t[i] === ch) {
              i += 1;
              break;
            }
            if (t[i] === "\n") break;
            i += 1;
          }
          var isKey = t[afterSpaces(i)] === ":";
          push(start, i, isKey ? "key" : "string");
          continue;
        }
        if (ch >= "0" && ch <= "9" || ch === "-" || ch === "+") {
          var numStart = i;
          i += 1;
          while (i < n && /[0-9eE+\-.]/.test(t[i])) i += 1;
          push(numStart, i, "number");
          continue;
        }
        if (/[A-Za-z_$]/.test(ch)) {
          var wordStart = i;
          while (i < n && /[A-Za-z0-9_$]/.test(t[i])) i += 1;
          var word = t.slice(wordStart, i);
          var nextIsColon = t[afterSpaces(i)] === ":";
          if (nextIsColon) push(wordStart, i, "key");
          else if (/^(true|false|null|NaN|Infinity|undefined)$/.test(word)) push(wordStart, i, "literal");
          else push(wordStart, i, "key");
          continue;
        }
        push(i, i + 1, "punct");
        i += 1;
      }
      return out;
    }
    module2.exports = {
      LIMITS,
      tokenize,
      parse,
      toValue,
      serialize,
      formatText,
      minifyText,
      stringifyText,
      unescapeText,
      deepParseValue,
      deepParseText,
      toAst,
      indentText
    };
  }
});

// packages/addons/devtools/client/units/json/io.cjs
var require_io = __commonJS({
  "packages/addons/devtools/client/units/json/io.cjs"(exports2, module2) {
    "use strict";
    var MAX_IMPORT_BYTES = 20 * 1024 * 1024;
    var ACCEPT = [
      ".json",
      ".jsonc",
      ".json5",
      ".jsonl",
      ".ndjson",
      ".txt",
      ".log",
      ".csv",
      ".xml",
      ".yaml",
      ".yml"
    ].join(",");
    function readTextFile(file, limitBytes) {
      var limit = typeof limitBytes === "number" ? limitBytes : MAX_IMPORT_BYTES;
      return new Promise(function(resolve, reject) {
        if (!file) {
          reject(new Error("no-file"));
          return;
        }
        if (typeof file.size === "number" && file.size > limit) {
          reject(new Error("too-big"));
          return;
        }
        var reader = new FileReader();
        reader.onload = function() {
          resolve(String(reader.result == null ? "" : reader.result));
        };
        reader.onerror = function() {
          reject(new Error("read-failed"));
        };
        reader.readAsText(file);
      });
    }
    function downloadText(fileName, text, mime) {
      var name = String(fileName || "data.json");
      var blob = new Blob([String(text == null ? "" : text)], { type: mime || "application/json;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = name;
      anchor.style.display = "none";
      (document.body || document.documentElement).appendChild(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(function() {
        URL.revokeObjectURL(url);
      }, 1e3);
    }
    module2.exports = {
      MAX_IMPORT_BYTES,
      ACCEPT,
      readTextFile,
      downloadText
    };
  }
});

// packages/addons/devtools/client/units/json/editor.cjs
var require_editor = __commonJS({
  "packages/addons/devtools/client/units/json/editor.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var h = React2.createElement;
    var engine = require_engine();
    var LINE_HEIGHT = 20;
    function countLines(text) {
      if (!text) return 1;
      var n = 1;
      for (var i = 0; i < text.length; i += 1) if (text.charCodeAt(i) === 10) n += 1;
      return n;
    }
    function caretLineColumn(text, offset) {
      var before = text.slice(0, Math.max(0, Math.min(offset, text.length)));
      var line = before.split("\n").length;
      var column = before.length - before.lastIndexOf("\n");
      return { line, column };
    }
    function segments(text, tokens) {
      var out = [];
      var at = 0;
      for (var i = 0; i < tokens.length; i += 1) {
        var token = tokens[i];
        if (token.start > at) out.push({ text: text.slice(at, token.start), type: "" });
        out.push({ text: text.slice(token.start, token.end), type: token.type });
        at = token.end;
      }
      if (at < text.length) out.push({ text: text.slice(at), type: "" });
      return out;
    }
    var Editor = React2.forwardRef(function Editor2(props, ref) {
      var value = typeof props.value === "string" ? props.value : "";
      var readOnly = !!props.readOnly;
      var ariaLabel = props.ariaLabel || "JSON \u7F16\u8F91\u5668";
      var placeholder = props.placeholder || "";
      var indentUnit = props.indentUnit || "  ";
      var large = value.length > 2e5;
      var areaRef = React2.useRef(null);
      var preRef = React2.useRef(null);
      var gutterRef = React2.useRef(null);
      var composingRef = React2.useRef(false);
      var [composing, setComposing] = React2.useState(false);
      var [caret, setCaret] = React2.useState({ line: 1, column: 1 });
      var tokens = React2.useMemo(function() {
        return large ? [{ start: 0, end: value.length, type: "plain" }] : engine.tokenize(value);
      }, [value, large]);
      var lines = React2.useMemo(function() {
        var n = countLines(value);
        var out = new Array(n);
        for (var i2 = 1; i2 <= n; i2 += 1) out[i2 - 1] = String(i2);
        return out.join("\n");
      }, [value]);
      React2.useEffect(function() {
        var area = areaRef.current;
        if (!area) return;
        if (area.value !== value) area.value = value;
      }, [value]);
      function syncScroll() {
        var area = areaRef.current;
        if (!area) return;
        var shift = "translate(" + -area.scrollLeft + "px," + -area.scrollTop + "px)";
        if (preRef.current) preRef.current.style.transform = shift;
        if (gutterRef.current) gutterRef.current.style.transform = "translateY(" + -area.scrollTop + "px)";
      }
      React2.useEffect(function() {
        syncScroll();
      }, [value]);
      function notifyChange() {
        var area = areaRef.current;
        if (area && typeof props.onChange === "function") props.onChange(area.value);
      }
      function reportCaret() {
        var area = areaRef.current;
        if (!area) return;
        setCaret(caretLineColumn(area.value, area.selectionStart));
      }
      function insertText(text) {
        var area = areaRef.current;
        if (!area || readOnly) return;
        var start = area.selectionStart;
        var end = area.selectionEnd;
        area.setRangeText(text, start, end, "end");
        notifyChange();
        reportCaret();
      }
      function onKeyDown(event) {
        if (readOnly) return;
        if (event.key === "Tab") {
          event.preventDefault();
          var area = areaRef.current;
          if (!area) return;
          if (!event.shiftKey) {
            insertText(indentUnit);
            return;
          }
          var start = area.selectionStart;
          var lineStart = area.value.lastIndexOf("\n", start - 1) + 1;
          var before = area.value.slice(lineStart, start);
          var removable = 0;
          while (removable < indentUnit.length && before.charAt(before.length - 1 - removable) === " ") removable += 1;
          if (removable > 0) {
            area.setRangeText("", start - removable, start, "end");
            notifyChange();
            reportCaret();
          }
          return;
        }
        if (event.key === "Escape") {
          areaRef.current && areaRef.current.blur();
        }
      }
      function onCompositionStart() {
        composingRef.current = true;
        setComposing(true);
      }
      function onCompositionEnd() {
        composingRef.current = false;
        setComposing(false);
        notifyChange();
        reportCaret();
      }
      React2.useImperativeHandle(ref, function() {
        return {
          focus: function() {
            if (areaRef.current) areaRef.current.focus();
          },
          getValue: function() {
            return areaRef.current ? areaRef.current.value : "";
          },
          setValue: function(next) {
            if (areaRef.current) {
              areaRef.current.value = next;
              notifyChange();
            }
          },
          selectRange: function(start, end) {
            var area = areaRef.current;
            if (!area) return;
            area.focus();
            var safeStart = Math.max(0, Math.min(area.value.length, start || 0));
            var safeEnd = Math.max(safeStart, Math.min(area.value.length, typeof end === "number" ? end : safeStart));
            area.setSelectionRange(safeStart, safeEnd);
            var place = caretLineColumn(area.value, safeStart);
            var target = (place.line - 3) * LINE_HEIGHT;
            area.scrollTop = Math.max(0, target);
            syncScroll();
            reportCaret();
          },
          revealOffset: function(offset) {
            this.selectRange(offset, offset);
          }
        };
      });
      var body = segments(value, tokens);
      var children = [];
      for (var i = 0; i < body.length; i += 1) {
        var piece = body[i];
        children.push(
          piece.type ? h("span", { key: i, className: "wbdt-tk wbdt-tk-" + piece.type }, piece.text) : h(React2.Fragment, { key: i }, piece.text)
        );
      }
      return h(
        "div",
        {
          className: "wbdt-editor" + (readOnly ? " is-readonly" : "") + (composing ? " is-composing" : ""),
          style: props.style
        },
        h(
          "div",
          { className: "wbdt-gutter", "aria-hidden": "true" },
          h("pre", { className: "wbdt-gutter-inner", ref: gutterRef }, lines)
        ),
        h(
          "div",
          { className: "wbdt-code" },
          h(
            "pre",
            { className: "wbdt-pre", "aria-hidden": "true" },
            h("div", { className: "wbdt-pre-inner", ref: preRef }, children, "\n")
          ),
          h("textarea", {
            ref: areaRef,
            className: "wbdt-input",
            defaultValue: value,
            spellCheck: false,
            autoCapitalize: "off",
            autoCorrect: "off",
            autoComplete: "off",
            wrap: "off",
            readOnly,
            placeholder,
            "aria-label": ariaLabel,
            onInput: function() {
              notifyChange();
              syncScroll();
            },
            onScroll: syncScroll,
            onKeyDown,
            onKeyUp: reportCaret,
            onClick: reportCaret,
            onCompositionStart,
            onCompositionEnd
          })
        ),
        props.showStatus === false ? null : h(
          "div",
          { className: "wbdt-editor-foot" },
          h("span", null, "Ln " + caret.line + " : Col " + caret.column),
          h("span", null, value.length + " \u5B57\u7B26 \xB7 " + (value ? countLines(value) : 1) + " \u884C"),
          large ? h("span", { className: "wbdt-editor-warn" }, "\u5DF2\u8D85\u8FC7 20 \u4E07\u5B57\u7B26\uFF0C\u8BED\u6CD5\u9AD8\u4EAE\u5173\u95ED") : null
        )
      );
    });
    module2.exports = Editor;
    module2.exports.countLines = countLines;
    module2.exports.caretLineColumn = caretLineColumn;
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
      ".wbctl-num-input:focus{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px;border-color:var(--wb-accent)}",
      ".wbctl-num-input.is-invalid{border-color:var(--wb-danger)}",
      ".wbctl-num-input.is-invalid:focus{outline-color:color-mix(in oklab,var(--wb-danger) 55%,transparent)}",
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
      function useLoad(React2, api, action, args, deps) {
        var s = React2.useState({ loading: true, data: null, error: "" });
        var tick = React2.useState(0);
        var refresh = function() {
          tick[1](tick[0] + 1);
        };
        React2.useEffect(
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

// packages/addons/devtools/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/devtools/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbdt");
  }
});

// packages/addons/lib/clipboard.cjs
var require_clipboard = __commonJS({
  "packages/addons/lib/clipboard.cjs"(exports2, module2) {
    function copyText(text) {
      var value = String(text == null ? "" : text);
      if (!value) return Promise.resolve(false);
      if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value).then(function() {
          return true;
        }, function() {
          return fallback(value);
        });
      }
      return Promise.resolve(fallback(value));
    }
    function fallback(value) {
      try {
        if (typeof document === "undefined" || !document.body) return false;
        var area = document.createElement("textarea");
        area.value = value;
        area.setAttribute("readonly", "readonly");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        var ok = document.execCommand("copy");
        document.body.removeChild(area);
        return Boolean(ok);
      } catch (e) {
        return false;
      }
    }
    module2.exports = { copyText };
  }
});

// packages/addons/devtools/client/units/json/index.cjs
var require_json = __commonJS({
  "packages/addons/devtools/client/units/json/index.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var engine = require_engine();
    var io = require_io();
    var Editor = require_editor();
    var C = require_common();
    var i18n = require_i18n();
    var ui2 = require_icons2();
    var copyText = require_clipboard().copyText;
    function offsetToLine(text, offset) {
      var before = text.slice(0, Math.max(0, offset || 0));
      var line = before.split("\n").length;
      var column = before.length - before.lastIndexOf("\n");
      return { line, column };
    }
    function toolButton(h, C2, Icon2, name, label, onClick, options) {
      var opts = options || {};
      return h(
        C2.Btn,
        {
          key: opts.key || name,
          h,
          kind: opts.kind || "",
          title: opts.title || label,
          "aria-label": opts.title || label,
          onClick,
          disabled: opts.disabled
        },
        [
          h(Icon2, { key: "icon", name, size: 14 }),
          h("span", { key: "text", className: "wbdt-btn-text" }, label)
        ]
      );
    }
    module2.exports = function JsonUnit(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var Icon2 = ui2.Icon;
      var textState = React2.useState("");
      var text = textState[0], setText = textState[1];
      var modeState = React2.useState("lenient");
      var mode = modeState[0], setMode = modeState[1];
      var indentState = React2.useState(2);
      var indent = indentState[0], setIndent = indentState[1];
      var deferredState = React2.useState("");
      var deferred = deferredState[0], setDeferred = deferredState[1];
      var noticeState = React2.useState(null);
      var notice = noticeState[0], setNotice = noticeState[1];
      var repairOpenState = React2.useState(false);
      var repairOpen = repairOpenState[0], setRepairOpen = repairOpenState[1];
      var copyState = React2.useState("");
      var copied = copyState[0], setCopied = copyState[1];
      var undoRef = React2.useRef([]);
      var redoRef = React2.useRef([]);
      var [historyTick, setHistoryTick] = React2.useState(0);
      var fileRef = React2.useRef(null);
      var editorRef = React2.useRef(null);
      var clearArmedRef = React2.useRef(false);
      React2.useEffect(
        function() {
          var delay = text.length > 2e5 ? 400 : 120;
          var timer = setTimeout(function() {
            setDeferred(text);
          }, delay);
          return function() {
            clearTimeout(timer);
          };
        },
        [text]
      );
      var parsed = React2.useMemo(
        function() {
          return engine.formatText(deferred, { mode, indent });
        },
        [deferred, mode, indent]
      );
      var repairs = parsed.repairs || [];
      var outputText = parsed.ok ? parsed.text : "";
      function pushUndo(previous) {
        undoRef.current.push(previous);
        if (undoRef.current.length > 100) undoRef.current.shift();
        redoRef.current = [];
        setHistoryTick(historyTick + 1);
      }
      function applyText(next, message) {
        pushUndo(text);
        setText(next);
        setDeferred(next);
        if (message) setNotice(message);
      }
      function undo() {
        if (!undoRef.current.length) return;
        var previous = undoRef.current.pop();
        redoRef.current.push(text);
        setText(previous);
        setDeferred(previous);
        setNotice({ kind: "info", text: T.undo });
        setHistoryTick(historyTick + 1);
      }
      function redo() {
        if (!redoRef.current.length) return;
        var next = redoRef.current.pop();
        undoRef.current.push(text);
        setText(next);
        setDeferred(next);
        setNotice({ kind: "info", text: T.redo });
        setHistoryTick(historyTick + 1);
      }
      function transform(kind) {
        if (!text.trim()) return;
        var result;
        if (kind === "format") result = engine.formatText(text, { mode, indent });
        else if (kind === "minify") result = engine.minifyText(text, { mode });
        else if (kind === "stringify") result = engine.stringifyText(text, { mode });
        else if (kind === "unescape") result = engine.unescapeText(text);
        else result = engine.deepParseText(text, { mode, indent });
        if (!result.ok) {
          setNotice({ kind: "error", text: result.error && result.error.message || T.jsonError });
          return;
        }
        if (kind === "unescape") {
          applyText(result.text, { kind: "ok", text: T.unescapeDone });
          return;
        }
        if (kind === "deep") {
          if (!result.count) {
            setNotice({ kind: "info", text: T.deepNone });
            return;
          }
          applyText(result.text, { kind: "ok", text: T.deepDone + " \xB7 " + T.deepCount.replace("%s", String(result.count)) });
          return;
        }
        var labels = { format: T.format, minify: T.minify, stringify: T.stringify };
        applyText(result.text, { kind: "ok", text: labels[kind] || "" });
      }
      function copyOutput() {
        if (!outputText) return;
        copyText(outputText).then(function(ok) {
          setCopied(ok ? T.copied : T.copyFail);
          setTimeout(function() {
            setCopied("");
          }, 1600);
        });
      }
      function pasteFromClipboard() {
        if (!navigator.clipboard || !navigator.clipboard.readText) {
          setNotice({ kind: "error", text: T.pasteFail });
          return;
        }
        navigator.clipboard.readText().then(
          function(value) {
            if (value) {
              applyText(value);
            }
          },
          function() {
            setNotice({ kind: "error", text: T.pasteFail });
          }
        );
      }
      function clearInput() {
        if (!text) return;
        if (!clearArmedRef.current) {
          clearArmedRef.current = true;
          setNotice({ kind: "info", text: T.clearConfirm });
          setTimeout(function() {
            clearArmedRef.current = false;
          }, 2400);
          return;
        }
        clearArmedRef.current = false;
        applyText("");
        setNotice(null);
      }
      function onPickFile(event) {
        var file = event.target.files && event.target.files[0];
        event.target.value = "";
        if (!file) return;
        io.readTextFile(file, io.MAX_IMPORT_BYTES).then(
          function(content) {
            applyText(content, { kind: "ok", text: T.importDone.replace("%s", file.name) });
          },
          function(error2) {
            setNotice({ kind: "error", text: error2 && error2.message === "too-big" ? T.importTooBig : T.importFail });
          }
        );
      }
      function exportOutput() {
        var body = outputText || text;
        if (!body) return;
        var stamp = (/* @__PURE__ */ new Date()).toISOString().replace(/[-:]/g, "").slice(0, 15);
        io.downloadText("devtools-" + stamp + ".json", body);
        setNotice({ kind: "ok", text: T.exportDone });
      }
      var modeButtons = [
        { id: "strict", label: T.strict, title: T.modeStrict },
        { id: "jsonc", label: T.jsonc, title: T.modeJsonc },
        { id: "lenient", label: T.lenient, title: T.modeLenient }
      ].map(function(item) {
        return h(
          "button",
          {
            key: item.id,
            type: "button",
            className: "wbdt-seg" + (mode === item.id ? " is-on" : ""),
            title: item.title,
            "aria-pressed": mode === item.id,
            onClick: function() {
              setMode(item.id);
            }
          },
          item.label
        );
      });
      var statusPill = parsed.empty ? null : parsed.ok ? h(C.Pill, { h, kind: "ok" }, T.jsonOk) : h(C.Pill, { h, kind: "error" }, T.jsonError);
      var repairPill = repairs.length > 0 ? h(
        "button",
        {
          type: "button",
          className: "wbdt-repair-pill",
          onClick: function() {
            setRepairOpen(!repairOpen);
          },
          title: T.jsonRepairList
        },
        T.jsonRepairs + " " + repairs.length
      ) : null;
      var error = parsed.ok ? null : parsed.error;
      var errorBar = error ? h(
        "div",
        { className: "wbdt-errorbar", role: "status" },
        h(Icon2, { name: "alert", size: 14 }),
        h("span", { className: "wbdt-errorbar-text" }, T.jsonError + "\uFF1A" + error.message),
        h("span", { className: "wbdt-errorbar-pos" }, "\u7B2C " + error.line + " \u884C \u7B2C " + error.column + " \u5217"),
        h(
          C.Btn,
          {
            h,
            kind: "ghost",
            onClick: function() {
              if (editorRef.current) editorRef.current.selectRange(error.offset, error.offset + 1);
            }
          },
          T.jumpTo
        )
      ) : null;
      var repairPanel = repairOpen && repairs.length ? h(
        "div",
        { className: "wbdt-repair-panel" },
        h("div", { className: "wbdt-repair-head" }, T.jsonRepairList),
        h(
          "ul",
          null,
          repairs.slice(0, 30).map(function(item, index) {
            var place = offsetToLine(deferred, item.start);
            return h(
              "li",
              { key: index },
              h("span", { className: "wbdt-repair-pos" }, place.line + ":" + place.column),
              h("span", null, item.message)
            );
          })
        ),
        repairs.length > 30 ? h("div", { className: "wbdt-repair-more" }, "\u2026 +" + (repairs.length - 30)) : null
      ) : null;
      var sizeHint = T.sizeHint.replace("%s", String((deferred || "").length)).replace("%s", String((deferred || "").split("\n").length));
      return h(
        "div",
        { className: "wbdt-json-unit" },
        h(
          "div",
          { className: "wbdt-toolbar" },
          h("div", { className: "wbdt-seg-group", role: "group", "aria-label": T.jsonInput }, modeButtons),
          h(
            "label",
            { className: "wbdt-inline-field" },
            h("span", null, T.indent),
            h(
              "select",
              {
                value: String(indent),
                className: "wbdt-select",
                onChange: function(event) {
                  var raw = event.target.value;
                  setIndent(raw === "tab" ? "	" : Number(raw));
                }
              },
              [1, 2, 3, 4].map(function(n) {
                return h("option", { key: n, value: String(n) }, String(n) + " \u7A7A\u683C");
              }),
              h("option", { key: "tab", value: "tab" }, "Tab")
            )
          ),
          h("div", { className: "wbdt-toolbar-sep" }),
          toolButton(h, C, Icon2, "rotate-ccw", T.format, function() {
            transform("format");
          }),
          toolButton(h, C, Icon2, "minimize-2", T.minify, function() {
            transform("minify");
          }),
          toolButton(h, C, Icon2, "text-quote", T.stringify, function() {
            transform("stringify");
          }),
          toolButton(h, C, Icon2, "quote", T.unescape, function() {
            transform("unescape");
          }),
          toolButton(h, C, Icon2, "layers", T.deepParse, function() {
            transform("deep");
          }),
          h("div", { className: "wbdt-toolbar-sep" }),
          toolButton(
            h,
            C,
            Icon2,
            "undo-2",
            T.undo,
            undo,
            { key: "undo", disabled: !undoRef.current.length }
          ),
          toolButton(
            h,
            C,
            Icon2,
            "redo-2",
            T.redo,
            redo,
            { key: "redo", disabled: !redoRef.current.length }
          ),
          h("div", { className: "wbdt-toolbar-grow" }),
          toolButton(h, C, Icon2, "eraser", T.clear, clearInput, { key: "clear", kind: "ghost", disabled: !text }),
          toolButton(h, C, Icon2, "copy", T.paste, pasteFromClipboard, { key: "paste", kind: "ghost", title: T.paste }),
          toolButton(
            h,
            C,
            Icon2,
            "upload",
            T.importFile,
            function() {
              if (fileRef.current) fileRef.current.click();
            },
            { key: "import", kind: "ghost" }
          ),
          toolButton(
            h,
            C,
            Icon2,
            "download",
            T.exportFile,
            exportOutput,
            { key: "export", kind: "ghost", disabled: !outputText && !text }
          ),
          h("input", {
            key: "file",
            ref: fileRef,
            type: "file",
            accept: io.ACCEPT,
            style: { display: "none" },
            onChange: onPickFile
          })
        ),
        errorBar,
        notice ? h(C.Notice, {
          h,
          kind: notice.kind === "error" ? "error" : notice.kind,
          text: notice.text
        }) : null,
        h(
          "div",
          { className: "wbdt-json-status" },
          statusPill,
          repairPill,
          h("span", { className: "wbdt-status-hint" }, sizeHint),
          copied ? h("span", { className: "wbdt-status-copied" }, copied) : null
        ),
        repairPanel,
        h(
          "div",
          { className: "wbdt-panes" },
          h(
            "section",
            { className: "wbdt-pane" },
            h(
              "header",
              { className: "wbdt-pane-head" },
              h("span", { className: "wbdt-pane-title" }, T.jsonInput),
              h("span", { className: "wbdt-pane-tip" }, mode === "jsonc" ? T.jsoncTip : "")
            ),
            h(Editor, {
              ref: editorRef,
              value: text,
              onChange: setText,
              ariaLabel: T.jsonInput,
              placeholder: T.jsonPlaceholder,
              indentUnit: typeof indent === "number" ? new Array(indent + 1).join(" ") : "	",
              style: { height: "100%" }
            })
          ),
          h(
            "section",
            { className: "wbdt-pane" },
            h(
              "header",
              { className: "wbdt-pane-head" },
              h("span", { className: "wbdt-pane-title" }, T.jsonOutput),
              h(
                "span",
                { className: "wbdt-pane-actions" },
                h(
                  C.Btn,
                  { h, kind: "ghost", onClick: copyOutput, disabled: !outputText, title: T.copy },
                  T.copy
                )
              )
            ),
            h(Editor, {
              value: outputText,
              readOnly: true,
              ariaLabel: T.jsonOutput,
              placeholder: parsed.empty ? T.jsonEmpty : "",
              showStatus: false,
              style: { height: "100%" }
            })
          )
        )
      );
    };
  }
});

// packages/addons/devtools/client/units/xml/xml.cjs
var require_xml = __commonJS({
  "packages/addons/devtools/client/units/xml/xml.cjs"(exports2, module2) {
    "use strict";
    var NAME_RE = /^[A-Za-z_:][-A-Za-z0-9_:.]*/;
    var NAME_FULL_RE = /^[A-Za-z_:][-A-Za-z0-9_:.]*$/;
    var NAMED_ENTITIES = { lt: "<", gt: ">", amp: "&", quot: '"', apos: "'" };
    function lineColumn(text, offset) {
      var before = text.slice(0, offset);
      var last = before.lastIndexOf("\n");
      return { line: before.split("\n").length, column: offset - last };
    }
    function XmlError(message, offset) {
      this.name = "XmlError";
      this.message = message;
      this.offset = offset;
    }
    XmlError.prototype = Object.create(Error.prototype);
    function decodeEntities(raw) {
      if (raw.indexOf("&") < 0) return raw;
      return raw.replace(/&(#x?[0-9a-fA-F]+|[A-Za-z][A-Za-z0-9]*);/g, function(whole, body) {
        if (NAMED_ENTITIES[body]) return NAMED_ENTITIES[body];
        if (body[0] === "#") {
          var code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
          if (isFinite(code) && code >= 0 && code <= 1114111) return String.fromCodePoint(code);
        }
        return whole;
      });
    }
    function escapeText(value) {
      return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function escapeAttr(value) {
      return escapeText(value).replace(/"/g, "&quot;");
    }
    function parse(text) {
      var src = String(text == null ? "" : text).replace(/^\uFEFF/, "");
      var len = src.length;
      var i = 0;
      function place(offset) {
        return lineColumn(src, offset);
      }
      function fail(message, offset) {
        throw new XmlError(message, offset);
      }
      function skipSpace() {
        while (i < len && (src[i] === " " || src[i] === "\n" || src[i] === "	" || src[i] === "\r")) i += 1;
      }
      function readText() {
        var start = i;
        while (i < len && src[i] !== "<") i += 1;
        return { type: "text", value: decodeEntities(src.slice(start, i)), start, end: i };
      }
      function readComment() {
        var start = i;
        var end = src.indexOf("-->", i + 4);
        if (end < 0) fail("\u6CE8\u91CA\u6CA1\u6709\u95ED\u5408\uFF08\u7F3A\u5C11 -->\uFF09", start);
        var node = { type: "comment", value: src.slice(i + 4, end), start, end: end + 3 };
        i = end + 3;
        return node;
      }
      function readCdata() {
        var start = i;
        var end = src.indexOf("]]>", i + 9);
        if (end < 0) fail("CDATA \u6CA1\u6709\u95ED\u5408\uFF08\u7F3A\u5C11 ]]>\uFF09", start);
        var node = { type: "cdata", value: src.slice(i + 9, end), start, end: end + 3 };
        i = end + 3;
        return node;
      }
      function readProcessing() {
        var start = i;
        var end = src.indexOf("?>", i + 2);
        if (end < 0) fail("\u5904\u7406\u6307\u4EE4\u6CA1\u6709\u95ED\u5408\uFF08\u7F3A\u5C11 ?>\uFF09", start);
        var body = src.slice(i + 2, end);
        var node = { type: "pi", value: body, start, end: end + 2 };
        i = end + 2;
        return node;
      }
      function readDoctype() {
        var start = i;
        var depth = 0;
        while (i < len) {
          if (src[i] === "[") depth += 1;
          else if (src[i] === "]") depth -= 1;
          else if (src[i] === ">" && depth <= 0) {
            i += 1;
            return { type: "doctype", value: src.slice(start + 9, i - 1).trim(), start, end: i };
          }
          i += 1;
        }
        fail("DOCTYPE \u6CA1\u6709\u95ED\u5408", start);
      }
      function readName() {
        var match = NAME_RE.exec(src.slice(i));
        if (!match) fail("\u8FD9\u91CC\u9700\u8981\u6807\u7B7E\u540D", i);
        i += match[0].length;
        return match[0];
      }
      function readAttrValue() {
        var quote = src[i];
        if (quote !== '"' && quote !== "'") fail("\u5C5E\u6027\u503C\u5FC5\u987B\u7528\u5F15\u53F7\u5305\u8D77\u6765", i);
        var start = i + 1;
        var end = src.indexOf(quote, start);
        if (end < 0) fail("\u5C5E\u6027\u503C\u6CA1\u6709\u95ED\u5408", i);
        var raw = src.slice(start, end);
        i = end + 1;
        return decodeEntities(raw);
      }
      function readElement() {
        var start = i;
        i += 1;
        var name = readName();
        var attrs = [];
        var seen = {};
        while (i < len) {
          skipSpace();
          if (src[i] === "/" && src[i + 1] === ">") {
            i += 2;
            return { type: "element", name, attrs, children: [], selfClosed: true, start, end: i };
          }
          if (src[i] === ">") {
            i += 1;
            break;
          }
          var attrName = readName();
          if (Object.prototype.hasOwnProperty.call(seen, attrName)) fail("\u5C5E\u6027\u91CD\u590D\uFF1A" + attrName, i);
          seen[attrName] = true;
          skipSpace();
          if (src[i] !== "=") fail("\u5C5E\u6027 " + attrName + " \u7F3A\u5C11 =", i);
          i += 1;
          skipSpace();
          attrs.push({ name: attrName, value: readAttrValue() });
        }
        var children = [];
        while (i < len) {
          if (src[i] !== "<") {
            children.push(readText());
            continue;
          }
          if (src.startsWith("</", i)) {
            var closeStart = i;
            i += 2;
            var closeName = readName();
            skipSpace();
            if (src[i] !== ">") fail("\u7ED3\u675F\u6807\u7B7E\u6CA1\u6709\u95ED\u5408", i);
            i += 1;
            if (closeName !== name) fail("\u7ED3\u675F\u6807\u7B7E </" + closeName + "> \u4E0E\u5F00\u59CB\u6807\u7B7E <" + name + "> \u4E0D\u5339\u914D", closeStart);
            return { type: "element", name, attrs, children, selfClosed: false, start, end: i };
          }
          if (src.startsWith("<!--", i)) {
            children.push(readComment());
            continue;
          }
          if (src.startsWith("<![CDATA[", i)) {
            children.push(readCdata());
            continue;
          }
          if (src.startsWith("<?", i)) {
            children.push(readProcessing());
            continue;
          }
          if (src.startsWith("<!", i)) {
            children.push(readDoctype());
            continue;
          }
          children.push(readElement());
        }
        fail("\u5143\u7D20 <" + name + "> \u6CA1\u6709\u95ED\u5408", start);
      }
      var doc = { prolog: "", nodes: [] };
      try {
        if (src.startsWith("<?xml", 0)) doc.prolog = readProcessing().value;
        while (i < len) {
          if (src[i] !== "<") {
            var text = readText();
            if (text.value.trim()) fail("\u6839\u5143\u7D20\u4E4B\u5916\u4E0D\u80FD\u6709\u6587\u672C", text.start);
            continue;
          }
          if (src.startsWith("<!--", i)) {
            doc.nodes.push(readComment());
            continue;
          }
          if (src.startsWith("<?", i)) {
            doc.nodes.push(readProcessing());
            continue;
          }
          if (src.startsWith("<!DOCTYPE", i)) {
            doc.nodes.push(readDoctype());
            continue;
          }
          if (src.startsWith("</", i)) fail("\u591A\u4F59\u7684\u7ED3\u675F\u6807\u7B7E", i);
          doc.nodes.push(readElement());
        }
        var roots = doc.nodes.filter(function(node) {
          return node.type === "element";
        });
        if (!roots.length) fail("\u6CA1\u6709\u627E\u5230\u6839\u5143\u7D20", 0);
        return { ok: true, doc, root: roots[0] };
      } catch (error) {
        if (!(error instanceof XmlError)) throw error;
        var at = typeof error.offset === "number" ? error.offset : 0;
        var pos = place(at);
        return { ok: false, error: { message: error.message, offset: at, line: pos.line, column: pos.column } };
      }
    }
    function isTextOnly(node) {
      if (!node.children.length) return false;
      return node.children.every(function(child) {
        return child.type === "text";
      });
    }
    function textOf(node) {
      return node.children.map(function(child) {
        return child.type === "text" ? child.value : "";
      }).join("");
    }
    function openTag(node, indentText) {
      var tag = "<" + node.name;
      node.attrs.forEach(function(attr) {
        tag += " " + attr.name + '="' + escapeAttr(attr.value) + '"';
      });
      return tag;
    }
    function render(nodes, indentUnit, level, minify, out) {
      nodes.forEach(function(node) {
        if (node.type === "comment") {
          if (!minify) out.push(indentUnit.repeat(level) + "<!--" + node.value + "-->");
          else out.push("<!--" + node.value + "-->");
          return;
        }
        if (node.type === "cdata") {
          if (!minify) out.push(indentUnit.repeat(level) + "<![CDATA[" + node.value + "]]>");
          else out.push("<![CDATA[" + node.value + "]]>");
          return;
        }
        if (node.type === "pi") {
          if (!minify) out.push(indentUnit.repeat(level) + "<?" + node.value + "?>");
          else out.push("<?" + node.value + "?>");
          return;
        }
        if (node.type === "doctype") {
          if (!minify) out.push(indentUnit.repeat(level) + "<!DOCTYPE " + node.value + ">");
          else out.push("<!DOCTYPE " + node.value + ">");
          return;
        }
        if (node.type === "text") {
          var text = node.value;
          if (minify) {
            if (text.trim()) out.push(text);
          } else if (text.trim()) out.push(indentUnit.repeat(level) + text.trim());
          return;
        }
        var open = openTag(node);
        if (node.selfClosed || !node.children.length) {
          out.push((minify ? "" : indentUnit.repeat(level)) + open + (node.selfClosed ? "/>" : "></" + node.name + ">"));
          return;
        }
        if (isTextOnly(node)) {
          out.push((minify ? "" : indentUnit.repeat(level)) + open + ">" + escapeText(textOf(node)) + "</" + node.name + ">");
          return;
        }
        out.push((minify ? "" : indentUnit.repeat(level)) + open + ">");
        if (!minify) {
          render(node.children, indentUnit, level + 1, minify, out);
          out.push(indentUnit.repeat(level) + "</" + node.name + ">");
        } else {
          render(node.children, indentUnit, level + 1, minify, out);
          out.push("</" + node.name + ">");
        }
      });
    }
    function format(text, options) {
      var parsed = parse(text);
      if (!parsed.ok) return parsed;
      var opts = options || {};
      var indentUnit = opts.indent === "	" ? "	" : " ".repeat(Math.max(1, Math.min(8, Number(opts.indent) || 2)));
      var minify = Boolean(opts.minify);
      var out = [];
      if (parsed.doc.prolog) out.push("<?" + parsed.doc.prolog + "?>");
      parsed.doc.nodes.forEach(function(node) {
        if (node.type === "element") render([node], indentUnit, 0, minify, out);
        else if (node.type === "comment" || node.type === "doctype") render([node], indentUnit, 0, minify, out);
      });
      return { ok: true, text: out.join(minify ? "" : "\n") };
    }
    function elementToValue(node) {
      var attrs = node.attrs || [];
      var children = (node.children || []).filter(function(child) {
        return child.type === "element" || child.type === "text" && child.value.trim();
      });
      if (!attrs.length && !children.length) return null;
      if (!attrs.length && children.length === 1 && children[0].type === "text") return children[0].value.trim();
      var obj = {};
      attrs.forEach(function(attr) {
        if (Object.prototype.hasOwnProperty.call(obj, "@" + attr.name)) return;
        obj["@" + attr.name] = attr.value;
      });
      var text = node.children.filter(function(child) {
        return child.type === "text";
      }).map(function(child) {
        return child.value;
      }).join("").trim();
      if (text && !children.some(function(child) {
        return child.type === "element";
      })) obj["#text"] = text;
      children.forEach(function(child) {
        if (child.type !== "element") return;
        var value = elementToValue(child);
        if (Object.prototype.hasOwnProperty.call(obj, child.name)) {
          if (!Array.isArray(obj[child.name])) obj[child.name] = [obj[child.name]];
          obj[child.name].push(value);
        } else {
          obj[child.name] = value;
        }
      });
      if (text && children.some(function(child) {
        return child.type === "element";
      })) obj["#text"] = text;
      return obj;
    }
    function xmlToJson(text, options) {
      var parsed = parse(text);
      if (!parsed.ok) return parsed;
      var roots = parsed.doc.nodes.filter(function(node) {
        return node.type === "element";
      });
      if (roots.length !== 1) {
        return { ok: false, error: { message: "\u9700\u8981\u4E14\u53EA\u80FD\u6709\u4E00\u4E2A\u6839\u5143\u7D20\uFF0C\u5F53\u524D\u6709 " + roots.length + " \u4E2A", offset: 0, line: 1, column: 1 } };
      }
      var value = {};
      value[roots[0].name] = elementToValue(roots[0]);
      var indent = Math.max(1, Math.min(8, Number(options && options.indent) || 2));
      return { ok: true, value: JSON.stringify(value, null, indent) };
    }
    function scalarText(value) {
      if (value === null || value === void 0) return "";
      if (typeof value === "object") return "";
      return String(value);
    }
    function buildElement(name, value, indentUnit, level, out) {
      var pad = indentUnit.repeat(level);
      if (Array.isArray(value)) {
        value.forEach(function(item) {
          buildElement(name, item, indentUnit, level, out);
        });
        return;
      }
      if (value === null || value === void 0) {
        out.push(pad + "<" + name + "/>");
        return;
      }
      if (typeof value !== "object") {
        out.push(pad + "<" + name + ">" + escapeText(scalarText(value)) + "</" + name + ">");
        return;
      }
      var attrs = "";
      var inner = [];
      Object.keys(value).forEach(function(key) {
        if (key === "#text") {
          inner.push({ text: scalarText(value[key]) });
        } else if (key[0] === "@") {
          attrs += " " + key.slice(1) + '="' + escapeAttr(scalarText(value[key])) + '"';
        } else if (!NAME_FULL_RE.test(key)) {
          throw new Error("\u5B50\u6807\u7B7E\u540D\u4E0D\u5408\u6CD5\uFF1A" + key);
        } else {
          inner.push({ name: key, value: value[key] });
        }
      });
      if (!inner.length) {
        out.push(pad + "<" + name + attrs + "/>");
        return;
      }
      var onlyText = inner.length === 1 && inner[0].text !== void 0;
      if (onlyText) {
        out.push(pad + "<" + name + attrs + ">" + escapeText(inner[0].text) + "</" + name + ">");
        return;
      }
      out.push(pad + "<" + name + attrs + ">");
      inner.forEach(function(item) {
        if (item.text !== void 0) {
          if (item.text) out.push(pad + indentUnit + escapeText(item.text));
        } else {
          buildElement(item.name, item.value, indentUnit, level + 1, out);
        }
      });
      out.push(pad + "</" + name + ">");
    }
    function jsonToXml(value, options) {
      var indentUnit = (options && options.indent) === "	" ? "	" : " ".repeat(Math.max(1, Math.min(8, Number(options && options.indent) || 2)));
      var keys = value && typeof value === "object" && !Array.isArray(value) ? Object.keys(value) : [];
      if (keys.length !== 1 || keys[0][0] === "@" || keys[0] === "#text") {
        return { ok: false, error: { message: 'JSON \u9876\u5C42\u9700\u8981\u4E00\u4E2A\u6839\u5143\u7D20\u540D\uFF0C\u4F8B\u5982 {"root": {...}}', offset: 0, line: 1, column: 1 } };
      }
      try {
        var out = [];
        buildElement(keys[0], value[keys[0]], indentUnit, 0, out);
        return { ok: true, value: out.join("\n") };
      } catch (error) {
        return { ok: false, error: { message: error.message, offset: 0, line: 1, column: 1 } };
      }
    }
    module2.exports = {
      parse,
      format,
      xmlToJson,
      jsonToXml,
      elementToValue,
      decodeEntities,
      escapeText,
      escapeAttr,
      lineColumn
    };
  }
});

// packages/addons/devtools/client/units/xml/index.cjs
var require_xml2 = __commonJS({
  "packages/addons/devtools/client/units/xml/index.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var xml = require_xml();
    var C = require_common();
    var i18n = require_i18n();
    var ui2 = require_icons2();
    var copyText = require_clipboard().copyText;
    var INDENTS = ["2", "4", "tab"];
    module2.exports = function XmlUnit(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var Icon2 = ui2.Icon;
      var [text, setText] = React2.useState("");
      var [mode, setMode] = React2.useState("format");
      var [indent, setIndent] = React2.useState("2");
      var [copied, setCopied] = React2.useState("");
      var result = React2.useMemo(
        function() {
          if (!text.trim()) return { ok: true, text: "" };
          return xml.format(text, {
            indent: indent === "tab" ? "	" : Number(indent),
            minify: mode === "minify"
          });
        },
        [text, mode, indent]
      );
      var output = result.ok ? result.text : "";
      var errorText = result.ok ? "" : result.error.message + (result.error.line ? "\uFF08" + T.errAt.replace("%s", result.error.line).replace("%s", result.error.column) + "\uFF09" : "");
      function copyResult() {
        if (!output) return;
        copyText(output).then(function(ok) {
          setCopied(ok ? T.copied : T.copyFail);
          setTimeout(function() {
            setCopied("");
          }, 1600);
        });
      }
      return h(
        "div",
        { className: "wbdt-xml" },
        h(
          "div",
          { className: "wbdt-toolbar" },
          h(
            "div",
            { className: "wbdt-seg-group", role: "group", "aria-label": T.xmlMode },
            [
              { id: "format", label: T.xmlFormat },
              { id: "minify", label: T.xmlMinify }
            ].map(function(item) {
              return h(
                "button",
                {
                  key: item.id,
                  type: "button",
                  className: "wbdt-seg" + (mode === item.id ? " is-on" : ""),
                  "aria-pressed": mode === item.id,
                  onClick: function() {
                    setMode(item.id);
                  }
                },
                item.label
              );
            })
          ),
          h(
            "label",
            { className: "wbdt-inline-field", title: T.indent },
            h("span", null, T.indent),
            h(
              "select",
              {
                className: "wbdt-select",
                value: indent,
                "aria-label": T.indent,
                onChange: function(event) {
                  setIndent(event.target.value);
                }
              },
              INDENTS.map(function(value) {
                return h(
                  "option",
                  { key: value, value },
                  value === "tab" ? T.indentTab : value + T.indentSpaces
                );
              })
            )
          ),
          h("div", { className: "wbdt-toolbar-grow" }),
          h(
            C.Btn,
            {
              h,
              kind: "ghost",
              onClick: function() {
                setText("");
              },
              disabled: !text,
              title: T.clear
            },
            h(Icon2, { name: "eraser", size: 13 }),
            T.clear
          ),
          copied ? h("span", { className: "wbdt-status-copied" }, copied) : null
        ),
        result.ok ? null : h(C.Notice, { h, kind: "error", text: T.xmlBad + errorText }),
        h(
          "div",
          { className: "wbdt-enc-grid" },
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h("header", { className: "wbdt-enc-head" }, h("span", null, T.xmlInput)),
            h("textarea", {
              className: "wbdt-textarea",
              value: text,
              placeholder: T.xmlPlaceholder,
              spellCheck: false,
              "aria-label": T.xmlInput,
              onChange: function(event) {
                setText(event.target.value);
              }
            })
          ),
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h(
              "header",
              { className: "wbdt-enc-head" },
              h("span", null, T.xmlOutput),
              h(
                C.Btn,
                { h, kind: "ghost", onClick: copyResult, disabled: !output, title: T.copy },
                h(Icon2, { name: "copy", size: 13 }),
                T.copy
              )
            ),
            h("textarea", {
              className: "wbdt-textarea",
              value: output,
              readOnly: true,
              placeholder: T.xmlEmpty,
              spellCheck: false,
              "aria-label": T.xmlOutput
            })
          )
        )
      );
    };
  }
});

// packages/addons/devtools/client/units/convert/yaml.cjs
var require_yaml = __commonJS({
  "packages/addons/devtools/client/units/convert/yaml.cjs"(exports2, module2) {
    "use strict";
    var NULL_WORDS = ["null", "Null", "NULL", "~"];
    var TRUE_WORDS = ["true", "True", "TRUE"];
    var FALSE_WORDS = ["false", "False", "FALSE"];
    var NUMBER_RE = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;
    var UNSAFE_KEY_RE = /^[\d\-?:,[\]{}#&*!|>'"%@`\s]/;
    var PLAIN_SAFE_RE = /^[A-Za-z_][\w\-./ ]*$/;
    function YamlError(message, lineNo, column) {
      this.name = "YamlError";
      this.message = message;
      this.line = lineNo;
      this.column = column || 1;
    }
    YamlError.prototype = Object.create(Error.prototype);
    function fail(message, lineNo, column) {
      throw new YamlError(message, lineNo, column);
    }
    function stripComment(text) {
      var quote = null;
      for (var i = 0; i < text.length; i += 1) {
        var ch = text[i];
        if (quote) {
          if (quote === '"' && ch === "\\") i += 1;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === "#" && (i === 0 || text[i - 1] === " " || text[i - 1] === "	")) {
          return text.slice(0, i).replace(/\s+$/, "");
        }
      }
      return text.replace(/\s+$/, "");
    }
    function findColon(text) {
      var quote = null;
      var depth = 0;
      for (var i = 0; i < text.length; i += 1) {
        var ch = text[i];
        if (quote) {
          if (quote === '"' && ch === "\\") i += 1;
          else if (ch === quote) quote = null;
          continue;
        }
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === "[" || ch === "{") depth += 1;
        else if (ch === "]" || ch === "}") depth -= 1;
        else if (ch === ":" && depth === 0 && (i === text.length - 1 || text[i + 1] === " ")) return i;
      }
      return -1;
    }
    function unquoteDouble(raw) {
      var inner = raw.slice(1, -1);
      if (inner.indexOf("\\") < 0) return inner;
      try {
        return JSON.parse('"' + inner + '"');
      } catch (error) {
        return inner.replace(/\\(["\\/])/g, "$1").replace(/\\n/g, "\n").replace(/\\t/g, "	");
      }
    }
    function unquoteSingle(raw) {
      return raw.slice(1, -1).replace(/''/g, "'");
    }
    function parseScalar(raw) {
      var text = raw.trim();
      if (text === "") return null;
      if (text[0] === '"' && text[text.length - 1] === '"' && text.length >= 2) return unquoteDouble(text);
      if (text[0] === "'" && text[text.length - 1] === "'" && text.length >= 2) return unquoteSingle(text);
      if (NULL_WORDS.indexOf(text) >= 0) return null;
      if (TRUE_WORDS.indexOf(text) >= 0) return true;
      if (FALSE_WORDS.indexOf(text) >= 0) return false;
      if (NUMBER_RE.test(text)) return Number(text);
      if (text[0] === "&" || text[0] === "*") fail("\u4E0D\u652F\u6301\u951A\u70B9\u4E0E\u522B\u540D\uFF08" + text[0] + "\uFF09", 0, 1);
      if (text[0] === "!") fail("\u4E0D\u652F\u6301\u81EA\u5B9A\u4E49\u6807\u7B7E\uFF08!\uFF09", 0, 1);
      return text;
    }
    function parseFlow(text, lineNo) {
      var pos = 0;
      function skip() {
        while (pos < text.length && (text[pos] === " " || text[pos] === "	")) pos += 1;
      }
      function readValue() {
        skip();
        var ch = text[pos];
        if (ch === "[" || ch === "{") return readCollection();
        if (ch === '"' || ch === "'") {
          var quote = ch;
          var start = pos;
          pos += 1;
          while (pos < text.length) {
            if (text[pos] === "\\" && quote === '"') pos += 2;
            else if (text[pos] === quote) {
              if (quote === "'" && text[pos + 1] === "'") pos += 2;
              else break;
            } else pos += 1;
          }
          if (pos >= text.length) fail("\u5F15\u53F7\u6CA1\u6709\u95ED\u5408", lineNo, start + 1);
          pos += 1;
          return parseScalar(text.slice(start, pos));
        }
        var from = pos;
        while (pos < text.length && text[pos] !== "," && text[pos] !== "]" && text[pos] !== "}") pos += 1;
        return parseScalar(text.slice(from, pos));
      }
      function readCollection() {
        var isSeq = text[pos] === "[";
        var close = isSeq ? "]" : "}";
        pos += 1;
        var result = isSeq ? [] : {};
        skip();
        if (text[pos] === close) {
          pos += 1;
          return result;
        }
        while (pos < text.length) {
          skip();
          if (isSeq) {
            result.push(readValue());
          } else {
            var keyStart = pos;
            if (text[pos] === '"' || text[pos] === "'") {
              readValue();
              var keyRaw = text.slice(keyStart, pos);
              var key = String(parseScalar(keyRaw));
              skip();
              if (text[pos] === ":") pos += 1;
              result[key] = readValue();
            } else {
              while (pos < text.length && text[pos] !== ":" && text[pos] !== "}" && text[pos] !== ",") pos += 1;
              var plainKey = String(parseScalar(text.slice(keyStart, pos)));
              if (text[pos] === ":") pos += 1;
              result[plainKey] = readValue();
            }
          }
          skip();
          if (text[pos] === ",") {
            pos += 1;
            continue;
          }
          if (text[pos] === close) {
            pos += 1;
            return result;
          }
          fail("\u6D41\u5F0F\u5199\u6CD5\u7F3A\u5C11 , \u6216 " + close, lineNo, pos + 1);
        }
        fail("\u6D41\u5F0F\u5199\u6CD5\u6CA1\u6709\u95ED\u5408", lineNo, pos + 1);
      }
      var value = readValue();
      skip();
      if (pos < text.length) fail("\u6D41\u5F0F\u5199\u6CD5\u540E\u9762\u8FD8\u6709\u591A\u4F59\u5185\u5BB9", lineNo, pos + 1);
      return value;
    }
    function parse(text) {
      var source = String(text == null ? "" : text).replace(/\r\n?/g, "\n").replace(/^\uFEFF/, "");
      var lines = [];
      source.split("\n").forEach(function(raw, index) {
        var no = index + 1;
        var stripped = stripComment(raw);
        if (!stripped.trim()) {
          lines.push({ no, blank: true, indent: 0, text: "" });
          return;
        }
        var body = stripped.replace(/^\t+/, function(tabs) {
          return " ".repeat(tabs.length);
        });
        var indent = body.match(/^ */)[0].length;
        lines.push({ no, indent, text: body.slice(indent) });
      });
      while (lines.length && (lines[0].blank || lines[0].text === "---")) lines.shift();
      var end = lines.findIndex(function(line) {
        return line.text === "...";
      });
      if (end >= 0) lines = lines.slice(0, end);
      while (lines.length && lines[lines.length - 1].blank) lines.pop();
      if (!lines.length) return { ok: true, value: null };
      function blockScalar(startIndex, header, parentIndent, lineNo) {
        var chomp = header.indexOf("-") >= 0 ? "strip" : header.indexOf("+") >= 0 ? "keep" : "";
        var folded = header[0] === ">";
        var collected = [];
        var j = startIndex;
        while (j < lines.length && (lines[j].blank || lines[j].indent > parentIndent)) {
          collected.push(lines[j]);
          j += 1;
        }
        var indents = collected.filter(function(line) {
          return !line.blank;
        }).map(function(line) {
          return line.indent;
        });
        var base = indents.length ? Math.min.apply(null, indents) : parentIndent + 2;
        var body = collected.map(function(line) {
          return line.blank ? "" : line.text.slice(Math.max(0, line.indent - base));
        });
        var value;
        if (folded) {
          var paragraphs = [];
          var current = [];
          body.forEach(function(lineText) {
            if (lineText === "") {
              if (current.length) {
                paragraphs.push(current.join(" "));
                current = [];
              }
            } else {
              current.push(lineText);
            }
          });
          if (current.length) paragraphs.push(current.join(" "));
          value = paragraphs.join("\n");
        } else {
          value = body.join("\n");
        }
        if (chomp === "keep") value += "\n";
        else if (chomp === "") value = value.replace(/\n+$/, "") + (value ? "\n" : "");
        return { value, index: j, lineNo };
      }
      function parseNode(index, indent) {
        while (index < lines.length && lines[index].blank) index += 1;
        var line = lines[index];
        if (!line) return { value: null, index };
        var text2 = line.text;
        if (text2 === "-" || text2.startsWith("- ")) return parseSequence(index, indent);
        if (findColon(text2) >= 0) return parseMapping(index, indent);
        if (text2[0] === "[" || text2[0] === "{") return { value: parseFlow(text2, line.no), index: index + 1 };
        if (text2[0] === "|" || text2[0] === ">") {
          var block = blockScalar(index + 1, text2, indent, line.no);
          return { value: block.value, index: block.index };
        }
        return { value: parseScalar(text2), index: index + 1 };
      }
      function parseMapping(index, indent) {
        var obj = {};
        var i = index;
        while (i < lines.length) {
          var line = lines[i];
          if (line.blank) {
            i += 1;
            continue;
          }
          if (line.indent < indent) break;
          if (line.indent > indent) fail("\u7F29\u8FDB\u4E0D\u4E00\u81F4\uFF08\u591A\u51FA " + (line.indent - indent) + " \u4E2A\u7A7A\u683C\uFF09", line.no, line.indent + 1);
          if (line.text === "-" || line.text.startsWith("- ")) break;
          var colon = findColon(line.text);
          if (colon < 0) fail("\u8FD9\u91CC\u9700\u8981\u300C\u952E: \u503C\u300D", line.no, 1);
          var rawKey = line.text.slice(0, colon).trim();
          if (!rawKey) fail("\u952E\u4E0D\u80FD\u4E3A\u7A7A", line.no, 1);
          var key = unquoteKey(rawKey);
          var rest = line.text.slice(colon + 1).trim();
          if (rest === "") {
            var next = i + 1;
            while (next < lines.length && lines[next].blank) next += 1;
            if (next < lines.length && lines[next].indent > indent) {
              var child = parseNode(next, lines[next].indent);
              obj[key] = child.value;
              i = child.index;
            } else {
              obj[key] = null;
              i = next;
            }
            continue;
          }
          if (rest[0] === "|" || rest[0] === ">") {
            var block = blockScalar(i + 1, rest, line.indent, line.no);
            obj[key] = block.value;
            i = block.index;
            continue;
          }
          if (rest[0] === "[" || rest[0] === "{") {
            obj[key] = parseFlow(rest, line.no);
            i += 1;
            continue;
          }
          obj[key] = parseScalar(rest);
          i += 1;
        }
        return { value: obj, index: i };
      }
      function parseSequence(index, indent) {
        var list = [];
        var i = index;
        while (i < lines.length) {
          var line = lines[i];
          if (line.blank) {
            i += 1;
            continue;
          }
          if (line.indent < indent) break;
          if (line.indent > indent) fail("\u7F29\u8FDB\u4E0D\u4E00\u81F4\uFF08\u591A\u51FA " + (line.indent - indent) + " \u4E2A\u7A7A\u683C\uFF09", line.no, line.indent + 1);
          if (line.text !== "-" && !line.text.startsWith("- ")) break;
          var rest = line.text === "-" ? "" : line.text.slice(2).trim();
          if (rest === "") {
            var next = i + 1;
            while (next < lines.length && lines[next].blank) next += 1;
            if (next < lines.length && lines[next].indent > indent) {
              var child = parseNode(next, lines[next].indent);
              list.push(child.value);
              i = child.index;
            } else {
              list.push(null);
              i = next;
            }
            continue;
          }
          var virtualIndent = indent + 2;
          lines[i] = { no: line.no, indent: virtualIndent, text: rest };
          if (rest[0] === "|" || rest[0] === ">") {
            var block = blockScalar(i + 1, rest, line.indent, line.no);
            list.push(block.value);
            i = block.index;
            continue;
          }
          if (rest[0] === "[" || rest[0] === "{") {
            list.push(parseFlow(rest, line.no));
            i += 1;
            continue;
          }
          if (findColon(rest) >= 0 || rest === "-" || rest.startsWith("- ")) {
            var item = parseNode(i, virtualIndent);
            list.push(item.value);
            i = item.index;
            continue;
          }
          list.push(parseScalar(rest));
          i += 1;
        }
        return { value: list, index: i };
      }
      function unquoteKey(raw) {
        if (raw[0] === '"' && raw[raw.length - 1] === '"' && raw.length >= 2) return unquoteDouble(raw);
        if (raw[0] === "'" && raw[raw.length - 1] === "'" && raw.length >= 2) return unquoteSingle(raw);
        return raw;
      }
      try {
        var result = parseNode(0, 0);
        var restIndex = result.index;
        while (restIndex < lines.length && lines[restIndex].blank) restIndex += 1;
        if (restIndex < lines.length) {
          fail("\u7B2C " + lines[restIndex].no + " \u884C\u7684\u7F29\u8FDB\u6216\u5185\u5BB9\u65E0\u6CD5\u89E3\u6790", lines[restIndex].no, 1);
        }
        return { ok: true, value: result.value };
      } catch (error) {
        if (!(error instanceof YamlError)) throw error;
        return { ok: false, error: { message: error.message, line: error.line, column: error.column } };
      }
    }
    function scalarToYaml(value) {
      if (value === null || value === void 0) return "null";
      if (typeof value === "boolean") return value ? "true" : "false";
      if (typeof value === "number") return Number.isFinite(value) ? String(value) : "null";
      var text = String(value);
      if (!text) return '""';
      var needsQuote = UNSAFE_KEY_RE.test(text) || /[:#\n\t"',[\]{}&*!|>%@`]/.test(text) || /\s$/.test(text) || NULL_WORDS.indexOf(text) >= 0 || TRUE_WORDS.indexOf(text) >= 0 || FALSE_WORDS.indexOf(text) >= 0 || NUMBER_RE.test(text) || /^(?:-|\?|:)$/.test(text);
      return needsQuote ? JSON.stringify(text) : text;
    }
    function keyToYaml(key) {
      var text = String(key);
      if (!text) return '""';
      var needsQuote = !PLAIN_SAFE_RE.test(text) || /^(?:true|false|null|~)$/i.test(text) || NUMBER_RE.test(text) || UNSAFE_KEY_RE.test(text);
      return needsQuote ? JSON.stringify(text) : text;
    }
    function stringify(value) {
      var out = [];
      function emit(val, indent) {
        var pad = " ".repeat(indent);
        if (Array.isArray(val)) {
          if (!val.length) {
            out.push(pad + "[]");
            return;
          }
          val.forEach(function(item) {
            if (item !== null && typeof item === "object") {
              var nested = [];
              var saved = out;
              out = nested;
              emit(item, indent + 2);
              out = saved;
              var first = nested[0] !== void 0 ? nested[0].slice(indent + 2) : "";
              out.push(pad + "- " + first);
              nested.slice(1).forEach(function(line) {
                out.push(line);
              });
            } else {
              out.push(pad + "- " + scalarToYaml(item));
            }
          });
          return;
        }
        if (val !== null && typeof val === "object") {
          var keys = Object.keys(val);
          if (!keys.length) {
            out.push(pad + "{}");
            return;
          }
          keys.forEach(function(key) {
            var child = val[key];
            if (child !== null && typeof child === "object") {
              out.push(pad + keyToYaml(key) + ":");
              emit(child, indent + 2);
            } else {
              out.push(pad + keyToYaml(key) + ": " + scalarToYaml(child));
            }
          });
          return;
        }
        out.push(pad + scalarToYaml(val));
      }
      emit(value, 0);
      return out.join("\n") + "\n";
    }
    module2.exports = {
      parse,
      stringify,
      parseScalar,
      stripComment,
      findColon
    };
  }
});

// packages/addons/devtools/client/units/convert/index.cjs
var require_convert = __commonJS({
  "packages/addons/devtools/client/units/convert/index.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var yaml = require_yaml();
    var xml = require_xml();
    var C = require_common();
    var i18n = require_i18n();
    var ui2 = require_icons2();
    var copyText = require_clipboard().copyText;
    var DIRECTIONS = ["yaml2json", "json2yaml", "xml2json", "json2xml"];
    var INVERSE = {
      yaml2json: "json2yaml",
      json2yaml: "yaml2json",
      xml2json: "json2xml",
      json2xml: "xml2json"
    };
    function jsonParse(text) {
      try {
        return { ok: true, value: JSON.parse(text) };
      } catch (error) {
        return { ok: false, error: { message: error.message } };
      }
    }
    function convert(direction, text) {
      var parsed;
      if (direction === "yaml2json") {
        parsed = yaml.parse(text);
        if (!parsed.ok) return parsed;
        return { ok: true, value: JSON.stringify(parsed.value, null, 2) };
      }
      if (direction === "json2yaml") {
        parsed = jsonParse(text);
        if (!parsed.ok) return parsed;
        return { ok: true, value: yaml.stringify(parsed.value) };
      }
      if (direction === "xml2json") {
        return xml.xmlToJson(text, { indent: 2 });
      }
      parsed = jsonParse(text);
      if (!parsed.ok) return parsed;
      return xml.jsonToXml(parsed.value, { indent: 2 });
    }
    module2.exports = function ConvertUnit(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var Icon2 = ui2.Icon;
      var [direction, setDirection] = React2.useState("yaml2json");
      var [text, setText] = React2.useState("");
      var [copied, setCopied] = React2.useState("");
      var labels = {
        yaml2json: "YAML \u2192 JSON",
        json2yaml: "JSON \u2192 YAML",
        xml2json: "XML \u2192 JSON",
        json2xml: "JSON \u2192 XML"
      };
      var placeholder = {
        yaml2json: T.convYamlPlaceholder,
        json2yaml: T.convJsonPlaceholder,
        xml2json: T.convXmlPlaceholder,
        json2xml: T.convJsonPlaceholder
      };
      var inputLabel = {
        yaml2json: T.convYamlInput,
        json2yaml: T.convJsonInput,
        xml2json: T.convXmlInput,
        json2xml: T.convJsonInput
      };
      var result = React2.useMemo(
        function() {
          if (!text.trim()) return { ok: true, value: "" };
          return convert(direction, text);
        },
        [direction, text]
      );
      var output = result.ok ? result.value : "";
      var errorText = result.ok ? "" : result.error.message + (result.error.line ? "\uFF08" + T.errAt.replace("%s", result.error.line).replace("%s", result.error.column) + "\uFF09" : "");
      function copyResult() {
        if (!output) return;
        copyText(output).then(function(ok) {
          setCopied(ok ? T.copied : T.copyFail);
          setTimeout(function() {
            setCopied("");
          }, 1600);
        });
      }
      function swapResult() {
        if (!output) return;
        setText(output);
        setDirection(INVERSE[direction]);
      }
      return h(
        "div",
        { className: "wbdt-conv" },
        h(
          "div",
          { className: "wbdt-toolbar" },
          h(
            "div",
            { className: "wbdt-seg-group", role: "group", "aria-label": T.unitConvert },
            DIRECTIONS.map(function(id) {
              return h(
                "button",
                {
                  key: id,
                  type: "button",
                  className: "wbdt-seg" + (direction === id ? " is-on" : ""),
                  "aria-pressed": direction === id,
                  onClick: function() {
                    setDirection(id);
                  }
                },
                labels[id]
              );
            })
          ),
          h("div", { className: "wbdt-toolbar-grow" }),
          h(
            C.Btn,
            { h, kind: "ghost", onClick: swapResult, disabled: !output, title: T.convSwap },
            h(Icon2, { name: "arrow-right-left", size: 13 }),
            T.convSwap
          ),
          h(
            C.Btn,
            {
              h,
              kind: "ghost",
              onClick: function() {
                setText("");
              },
              disabled: !text,
              title: T.clear
            },
            h(Icon2, { name: "eraser", size: 13 }),
            T.clear
          ),
          copied ? h("span", { className: "wbdt-status-copied" }, copied) : null
        ),
        result.ok ? null : h(C.Notice, { h, kind: "error", text: T.convBad + errorText }),
        h(
          "div",
          { className: "wbdt-enc-grid" },
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h("header", { className: "wbdt-enc-head" }, h("span", null, inputLabel[direction])),
            h("textarea", {
              className: "wbdt-textarea",
              value: text,
              placeholder: placeholder[direction],
              spellCheck: false,
              "aria-label": inputLabel[direction],
              onChange: function(event) {
                setText(event.target.value);
              }
            })
          ),
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h(
              "header",
              { className: "wbdt-enc-head" },
              h("span", null, T.convOutput),
              h(
                C.Btn,
                { h, kind: "ghost", onClick: copyResult, disabled: !output, title: T.copy },
                h(Icon2, { name: "copy", size: 13 }),
                T.copy
              )
            ),
            h("textarea", {
              className: "wbdt-textarea",
              value: output,
              readOnly: true,
              placeholder: T.convEmpty,
              spellCheck: false,
              "aria-label": T.convOutput
            })
          )
        )
      );
    };
  }
});

// packages/addons/devtools/client/units/encoding/codec.cjs
var require_codec = __commonJS({
  "packages/addons/devtools/client/units/encoding/codec.cjs"(exports2, module2) {
    "use strict";
    function toBytes(text) {
      return new TextEncoder().encode(String(text));
    }
    function fromBytes(bytes) {
      return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    }
    function bytesToBinary(bytes) {
      var out = "";
      var chunk = 32768;
      for (var i = 0; i < bytes.length; i += chunk) {
        out += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
      }
      return out;
    }
    function binaryToBytes(binary) {
      var out = new Uint8Array(binary.length);
      for (var i = 0; i < binary.length; i += 1) out[i] = binary.charCodeAt(i) & 255;
      return out;
    }
    function base64Encode(text, urlSafe) {
      var encoded = btoa(bytesToBinary(toBytes(text)));
      if (!urlSafe) return encoded;
      return encoded.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }
    function base64Decode(text, urlSafe) {
      var value = String(text).replace(/\s+/g, "");
      if (urlSafe) value = value.replace(/-/g, "+").replace(/_/g, "/");
      if (!/^[A-Za-z0-9+/]*={0,2}$/.test(value)) throw new Error("bad-base64");
      var padded = value;
      while (padded.length % 4 !== 0) padded += "=";
      return fromBytes(binaryToBytes(atob(padded)));
    }
    function hexEncode(text) {
      var bytes = toBytes(text);
      var out = "";
      for (var i = 0; i < bytes.length; i += 1) out += (bytes[i] < 16 ? "0" : "") + bytes[i].toString(16);
      return out;
    }
    function hexDecode(text) {
      var value = String(text).replace(/[\s:]/g, "").replace(/^0x/i, "");
      if (value.length % 2 !== 0) throw new Error("bad-hex-length");
      if (!/^[0-9a-fA-F]*$/.test(value)) throw new Error("bad-hex");
      var bytes = new Uint8Array(value.length / 2);
      for (var i = 0; i < bytes.length; i += 1) bytes[i] = parseInt(value.slice(i * 2, i * 2 + 2), 16);
      return fromBytes(bytes);
    }
    function urlEncode(text) {
      return encodeURIComponent(String(text));
    }
    function urlDecode(text) {
      return decodeURIComponent(String(text));
    }
    var HTML_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    var HTML_NAMED = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: "\xA0" };
    function htmlEncode(text) {
      return String(text).replace(/[&<>"']/g, function(ch) {
        return HTML_MAP[ch];
      });
    }
    function htmlDecode(text) {
      return String(text).replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, function(all, body) {
        if (body.charAt(0) === "#") {
          var isHex = body.charAt(1) === "x" || body.charAt(1) === "X";
          var code = parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
          if (!isFinite(code) || code < 0 || code > 1114111) return all;
          return String.fromCodePoint(code);
        }
        var named = HTML_NAMED[body];
        return named === void 0 ? all : named;
      });
    }
    function convert(codec, direction, text) {
      var input = String(text == null ? "" : text);
      var decode = direction === "decode";
      try {
        if (codec === "url") return { ok: true, text: decode ? urlDecode(input) : urlEncode(input) };
        if (codec === "base64") return { ok: true, text: decode ? base64Decode(input, false) : base64Encode(input, false) };
        if (codec === "base64url") return { ok: true, text: decode ? base64Decode(input, true) : base64Encode(input, true) };
        if (codec === "hex") return { ok: true, text: decode ? hexDecode(input) : hexEncode(input) };
        if (codec === "html") return { ok: true, text: decode ? htmlDecode(input) : htmlEncode(input) };
        return { ok: false, error: "unknown-codec" };
      } catch (error) {
        return { ok: false, error: error && error.message || "decode-failed" };
      }
    }
    module2.exports = {
      toBytes,
      fromBytes,
      base64Encode,
      base64Decode,
      hexEncode,
      hexDecode,
      urlEncode,
      urlDecode,
      htmlEncode,
      htmlDecode,
      convert
    };
  }
});

// packages/addons/devtools/client/units/encoding/index.cjs
var require_encoding = __commonJS({
  "packages/addons/devtools/client/units/encoding/index.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var codec = require_codec();
    var C = require_common();
    var i18n = require_i18n();
    var ui2 = require_icons2();
    var copyText = require_clipboard().copyText;
    var CODECS = ["url", "base64", "base64url", "hex", "html"];
    module2.exports = function EncodingUnit(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var Icon2 = ui2.Icon;
      var [codecId, setCodecId] = React2.useState("url");
      var [direction, setDirection] = React2.useState("encode");
      var [text, setText] = React2.useState("");
      var [copied, setCopied] = React2.useState("");
      var labelOf = {
        url: T.encUrl,
        base64: T.encBase64,
        base64url: T.encBase64Url,
        hex: T.encHex,
        html: T.encHtml
      };
      var result = React2.useMemo(
        function() {
          if (!text) return { ok: true, text: "" };
          return codec.convert(codecId, direction, text);
        },
        [codecId, direction, text]
      );
      var output = result.ok ? result.text : "";
      function copyResult() {
        if (!output) return;
        copyText(output).then(function(ok) {
          setCopied(ok ? T.copied : T.copyFail);
          setTimeout(function() {
            setCopied("");
          }, 1600);
        });
      }
      return h(
        "div",
        { className: "wbdt-enc" },
        h(
          "div",
          { className: "wbdt-toolbar" },
          h(
            "div",
            { className: "wbdt-seg-group", role: "group", "aria-label": T.unitEnc },
            CODECS.map(function(id) {
              return h(
                "button",
                {
                  key: id,
                  type: "button",
                  className: "wbdt-seg" + (codecId === id ? " is-on" : ""),
                  "aria-pressed": codecId === id,
                  onClick: function() {
                    setCodecId(id);
                  }
                },
                labelOf[id]
              );
            })
          ),
          h(
            "div",
            { className: "wbdt-seg-group", role: "group", "aria-label": T.encEncode },
            [
              { id: "encode", label: T.encEncode },
              { id: "decode", label: T.encDecode }
            ].map(function(item) {
              return h(
                "button",
                {
                  key: item.id,
                  type: "button",
                  className: "wbdt-seg" + (direction === item.id ? " is-on" : ""),
                  "aria-pressed": direction === item.id,
                  onClick: function() {
                    setDirection(item.id);
                  }
                },
                item.label
              );
            })
          ),
          h("div", { className: "wbdt-toolbar-grow" }),
          h(C.Btn, { h, kind: "ghost", onClick: function() {
            setText("");
          }, disabled: !text, title: T.clear }, T.clear),
          copied ? h("span", { className: "wbdt-status-copied" }, copied) : null
        ),
        result.ok ? null : h(C.Notice, { h, kind: "error", text: T.encBad + (result.error ? "\uFF08" + result.error + "\uFF09" : "") }),
        h(
          "div",
          { className: "wbdt-enc-grid" },
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h("header", { className: "wbdt-enc-head" }, h("span", null, T.encInput)),
            h("textarea", {
              className: "wbdt-textarea",
              value: text,
              placeholder: T.encPlaceholder,
              spellCheck: false,
              "aria-label": T.encInput,
              onChange: function(event) {
                setText(event.target.value);
              }
            })
          ),
          h(
            "section",
            { className: "wbdt-enc-panel" },
            h(
              "header",
              { className: "wbdt-enc-head" },
              h("span", null, T.encOutput),
              h(
                C.Btn,
                { h, kind: "ghost", onClick: copyResult, disabled: !output, title: T.copy },
                h(Icon2, { name: "copy", size: 13 }),
                T.copy
              )
            ),
            h("textarea", {
              className: "wbdt-textarea",
              value: output,
              readOnly: true,
              placeholder: T.encEmpty,
              spellCheck: false,
              "aria-label": T.encOutput
            })
          )
        )
      );
    };
  }
});

// packages/addons/devtools/client/units/timestamp/ts.cjs
var require_ts = __commonJS({
  "packages/addons/devtools/client/units/timestamp/ts.cjs"(exports2, module2) {
    "use strict";
    function pad(n, width) {
      var text = String(Math.abs(n));
      while (text.length < (width || 2)) text = "0" + text;
      return (n < 0 ? "-" : "") + text;
    }
    function parts(date) {
      return {
        y: date.getFullYear(),
        m: date.getMonth() + 1,
        d: date.getDate(),
        hh: date.getHours(),
        mm: date.getMinutes(),
        ss: date.getSeconds()
      };
    }
    function formatLocal(ms) {
      var p = parts(new Date(ms));
      return p.y + "-" + pad(p.m) + "-" + pad(p.d) + " " + pad(p.hh) + ":" + pad(p.mm) + ":" + pad(p.ss);
    }
    function formatUtc(ms) {
      var d = new Date(ms);
      return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate()) + " " + pad(d.getUTCHours()) + ":" + pad(d.getUTCMinutes()) + ":" + pad(d.getUTCSeconds()) + " UTC";
    }
    function toIso(ms) {
      try {
        return new Date(ms).toISOString();
      } catch (error) {
        return "";
      }
    }
    function parse(text) {
      var raw = String(text == null ? "" : text).trim();
      if (!raw) return { ok: false, empty: true, error: "empty" };
      if (/^[+-]?\d+(?:\.\d+)?$/.test(raw)) {
        var num = Number(raw);
        if (!isFinite(num)) return { ok: false, error: "bad-number" };
        var magnitude = Math.abs(num);
        var isSeconds = magnitude < 1e11;
        var ms = Math.round(isSeconds ? num * 1e3 : num);
        if (!isFinite(new Date(ms).getTime())) return { ok: false, error: "out-of-range" };
        return { ok: true, ms, unit: isSeconds ? "s" : "ms" };
      }
      var local = /^(\d{4})-(\d{1,2})-(\d{1,2})(?:[ T](\d{1,2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?)?$/.exec(raw);
      if (local) {
        var date = new Date(
          Number(local[1]),
          Number(local[2]) - 1,
          Number(local[3]),
          Number(local[4] || 0),
          Number(local[5] || 0),
          Number(local[6] || 0),
          Number((local[7] || "0").padEnd(3, "0"))
        );
        if (isNaN(date.getTime())) return { ok: false, error: "bad-date" };
        if (date.getFullYear() !== Number(local[1]) || date.getMonth() !== Number(local[2]) - 1 || date.getDate() !== Number(local[3]) || date.getHours() !== Number(local[4] || 0) || date.getMinutes() !== Number(local[5] || 0) || date.getSeconds() !== Number(local[6] || 0)) {
          return { ok: false, error: "bad-date" };
        }
        return { ok: true, ms: date.getTime(), unit: "date" };
      }
      var parsed = new Date(raw);
      if (isNaN(parsed.getTime())) return { ok: false, error: "bad-date" };
      return { ok: true, ms: parsed.getTime(), unit: "date" };
    }
    function relative(ms, nowMs) {
      var diff = ms - (typeof nowMs === "number" ? nowMs : Date.now());
      var dir = diff < 0 ? "past" : "future";
      var abs = Math.abs(diff);
      if (abs < 1e3) return { n: 0, unit: "second", dir: "now" };
      if (abs < 60 * 1e3) return { n: Math.round(abs / 1e3), unit: "second", dir };
      if (abs < 60 * 60 * 1e3) return { n: Math.round(abs / 6e4), unit: "minute", dir };
      if (abs < 24 * 60 * 60 * 1e3) return { n: Math.round(abs / 36e5), unit: "hour", dir };
      return { n: Math.round(abs / 864e5), unit: "day", dir };
    }
    module2.exports = {
      pad,
      formatLocal,
      formatUtc,
      toIso,
      parse,
      relative
    };
  }
});

// packages/addons/devtools/client/units/timestamp/index.cjs
var require_timestamp = __commonJS({
  "packages/addons/devtools/client/units/timestamp/index.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var ts = require_ts();
    var C = require_common();
    var i18n = require_i18n();
    var copyText = require_clipboard().copyText;
    var RELATIVE_UNIT = { second: "tsSecond", minute: "tsMinute", hour: "tsHour", day: "tsDay" };
    module2.exports = function TimestampUnit(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var [text, setText] = React2.useState("");
      var [copied, setCopied] = React2.useState("");
      var [tick, setTick] = React2.useState(0);
      React2.useEffect(
        function() {
          var timer = setInterval(function() {
            setTick(function(value) {
              return value + 1;
            });
          }, 1e3);
          return function() {
            clearInterval(timer);
          };
        },
        []
      );
      var parsed = React2.useMemo(
        function() {
          return ts.parse(text);
        },
        [text]
      );
      var nowMs = Date.now();
      var now = parsed.ok ? parsed.ms : 0;
      var relative = parsed.ok ? ts.relative(now, nowMs) : null;
      var relativeText = "";
      if (relative) {
        if (relative.dir === "now") relativeText = T.tsJustNow;
        else {
          var unit = T[RELATIVE_UNIT[relative.unit]];
          relativeText = lang === "en" ? relative.n + " " + unit + " " + (relative.dir === "past" ? T.tsAgo : T.tsLater) : relative.n + " " + unit + (relative.dir === "past" ? T.tsAgo : T.tsLater);
        }
      }
      var cards = parsed.ok ? [
        { key: "local", label: T.tsLocal, value: ts.formatLocal(parsed.ms) },
        { key: "utc", label: T.tsUtc, value: ts.formatUtc(parsed.ms) },
        { key: "iso", label: T.tsIso, value: ts.toIso(parsed.ms) },
        { key: "s", label: T.tsSeconds, value: String(Math.floor(parsed.ms / 1e3)) },
        { key: "ms", label: T.tsMillis, value: String(parsed.ms) },
        { key: "rel", label: T.tsRelative, value: relativeText }
      ] : [];
      function copy(value) {
        copyText(value).then(function(ok) {
          setCopied(ok ? T.copied : T.copyFail);
          setTimeout(function() {
            setCopied("");
          }, 1600);
        });
      }
      return h(
        "div",
        { className: "wbdt-ts" },
        h(
          "div",
          { className: "wbdt-toolbar" },
          h(C.Btn, {
            h,
            onClick: function() {
              setText(String(Date.now()));
            }
          }, T.tsNow),
          h(C.Btn, {
            h,
            kind: "ghost",
            onClick: function() {
              setText("");
            },
            disabled: !text
          }, T.clear),
          copied ? h("span", { className: "wbdt-status-copied" }, copied) : null
        ),
        h("input", {
          className: "wbdt-ts-input",
          value: text,
          placeholder: T.tsPlaceholder,
          spellCheck: false,
          "aria-label": T.tsInput,
          onChange: function(event) {
            setText(event.target.value);
          }
        }),
        parsed.ok && parsed.unit === "s" ? h(C.Pill, { h, kind: "warn" }, T.tsSeconds) : null,
        !parsed.ok && !parsed.empty ? h(C.Notice, { h, kind: "error", text: T.tsBad }) : null,
        cards.length ? h(
          "div",
          { className: "wbdt-ts-cards" },
          cards.map(function(card) {
            return h(
              "div",
              { key: card.key, className: "wbdt-ts-card" },
              h(
                "div",
                { className: "wbdt-ts-label" },
                h("span", null, card.label),
                h(
                  C.Btn,
                  {
                    h,
                    kind: "ghost",
                    onClick: function() {
                      copy(card.value);
                    },
                    title: T.copy
                  },
                  T.copy
                )
              ),
              h("div", { className: "wbdt-ts-value" }, card.value)
            );
          })
        ) : null
      );
    };
  }
});

// packages/addons/devtools/client/units/registry.cjs
var require_registry = __commonJS({
  "packages/addons/devtools/client/units/registry.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      {
        id: "json",
        group: "json",
        titleKey: "unitJson",
        descKey: "unitJsonDesc",
        icon: "braces",
        component: require_json()
      },
      {
        id: "xml",
        group: "json",
        titleKey: "unitXml",
        descKey: "unitXmlDesc",
        icon: "code",
        component: require_xml2()
      },
      {
        id: "convert",
        group: "json",
        titleKey: "unitConvert",
        descKey: "unitConvertDesc",
        icon: "arrow-right-left",
        component: require_convert()
      },
      {
        id: "encoding",
        group: "enc",
        titleKey: "unitEnc",
        descKey: "unitEncDesc",
        icon: "binary",
        component: require_encoding()
      },
      {
        id: "timestamp",
        group: "time",
        titleKey: "unitTs",
        descKey: "unitTsDesc",
        icon: "clock",
        component: require_timestamp()
      }
    ];
  }
});

// packages/addons/devtools/client/views/tools.cjs
var require_tools = __commonJS({
  "packages/addons/devtools/client/views/tools.cjs"(exports2, module2) {
    "use strict";
    var React2 = require("react");
    var i18n = require_i18n();
    var ui2 = require_icons2();
    var units = require_registry();
    var GROUPS = [
      { id: "json", labelKey: "groupJson" },
      { id: "enc", labelKey: "groupEnc" },
      { id: "time", labelKey: "groupTime" }
    ];
    function findUnit(id) {
      for (var i = 0; i < units.length; i += 1) if (units[i].id === id) return units[i];
      return null;
    }
    module2.exports = function Tools(props) {
      var h = props.h || React2.createElement;
      var lang = props.lang === "en" ? "en" : "zh";
      var T = i18n.pick(lang);
      var Icon2 = ui2.Icon;
      var requested = props.viewParams && props.viewParams.unit ? String(props.viewParams.unit) : "";
      var initial = findUnit(requested) ? requested : units[0].id;
      var activeState = React2.useState(initial);
      var active = activeState[0], setActive = activeState[1];
      var queryState = React2.useState("");
      var query = queryState[0], setQuery = queryState[1];
      var visitedState = React2.useState(function() {
        var map = {};
        map[initial] = true;
        return map;
      });
      var visited = visitedState[0], setVisited = visitedState[1];
      var activeUnit = findUnit(active) || units[0];
      function select(id) {
        if (!findUnit(id)) return;
        setActive(id);
        setVisited(function(previous) {
          if (previous[id]) return previous;
          var next = Object.assign({}, previous);
          next[id] = true;
          return next;
        });
      }
      React2.useEffect(
        function() {
          if (requested && findUnit(requested) && requested !== active) select(requested);
        },
        [requested]
      );
      var keyword = query.trim().toLowerCase();
      var filtered = units.filter(function(unit) {
        if (!keyword) return true;
        var title = T[unit.titleKey].toLowerCase();
        var desc = T[unit.descKey].toLowerCase();
        return title.indexOf(keyword) >= 0 || desc.indexOf(keyword) >= 0 || unit.id.indexOf(keyword) >= 0;
      });
      var railGroups = GROUPS.map(function(group) {
        var items = filtered.filter(function(unit) {
          return unit.group === group.id;
        });
        if (!items.length) return null;
        return h(
          "div",
          { key: group.id, className: "wbdt-rail-group-wrap" },
          h("div", { className: "wbdt-rail-group" }, T[group.labelKey]),
          items.map(function(unit) {
            var on = unit.id === active;
            return h(
              "button",
              {
                key: unit.id,
                type: "button",
                className: "wbdt-rail-item" + (on ? " is-on" : ""),
                "aria-current": on ? "true" : void 0,
                title: T[unit.descKey],
                onClick: function() {
                  select(unit.id);
                }
              },
              h("span", { className: "wbdt-rail-glyph" }, h(Icon2, { name: unit.icon, size: 15 })),
              h(
                "span",
                { className: "wbdt-rail-body" },
                h("span", { className: "wbdt-rail-name" }, T[unit.titleKey]),
                h("span", { className: "wbdt-rail-desc" }, T[unit.descKey])
              )
            );
          })
        );
      });
      var panels = units.map(function(unit) {
        if (!visited[unit.id] && unit.id !== active) return null;
        var Unit = unit.component;
        return h(
          "div",
          {
            key: unit.id,
            className: "wbdt-unit",
            hidden: unit.id !== active,
            "aria-label": T[unit.titleKey]
          },
          h(Unit, { h, React: React2, lang, active: unit.id === active })
        );
      });
      return h(
        "div",
        { className: "wbdt-root wb-fill" },
        h(
          "aside",
          { className: "wbdt-rail" },
          h(
            "div",
            { className: "wbdt-rail-head" },
            h("h2", { className: "wbdt-rail-title" }, T.addonTitle),
            h("p", { className: "wbdt-rail-sub" }, T.addonSub)
          ),
          h(
            "div",
            { className: "wbdt-rail-search" },
            h("input", {
              type: "search",
              value: query,
              placeholder: T.search,
              "aria-label": T.search,
              onChange: function(event) {
                setQuery(event.target.value);
              }
            })
          ),
          h("div", { className: "wbdt-rail-list" }, filtered.length ? railGroups : h("div", { className: "wbdt-rail-empty" }, T.noMatch))
        ),
        h(
          "main",
          { className: "wbdt-main" },
          h(
            "header",
            { className: "wbdt-main-head" },
            h("h1", { className: "wbdt-main-title" }, T[activeUnit.titleKey]),
            h("span", { className: "wbdt-main-desc" }, T[activeUnit.descKey])
          ),
          h("div", { className: "wbdt-units" }, panels)
        )
      );
    };
  }
});

// packages/addons/devtools/client/client.src.cjs
var React = require("react");
var ui = require_icons2();
var styles = require_styles();
var injectStyles = require_inject_styles();
injectStyles({ id: "wbdt-styles", css: styles, addon: "wb-addon-devtools" });
var ADDON_ID = "wb-addon-devtools";
function withHost(Inner) {
  return function Wrapped(props) {
    return React.createElement(Inner, {
      api: props.api,
      lang: props.lang === "en" ? "en" : "zh",
      t: props.t,
      viewParams: props.viewParams,
      onNavigate: props.onNavigate,
      h: React.createElement,
      React
    });
  };
}
function definition() {
  return {
    id: ADDON_ID,
    version: "0.1.2",
    icon: ui.ICONS["braces"],
    views: [
      {
        id: "tools",
        icon: ui.tabIcon("braces"),
        title: { zh: "\u5F00\u53D1\u8005\u5DE5\u5177", en: "Dev Tools" },
        component: withHost(require_tools()),
        keepAlive: true
      }
    ]
  };
}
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
      var current = window.__WB_HOST__;
      if (current && typeof current.registerAddon === "function" && !hasAddon(current)) {
        current.registerAddon(definition());
      }
    }, delay);
  });
}
boot();
module.exports = { name: "dsh-workbench-devtools", inject: [], apply: function() {
} };
    return module.exports;
  },
});
