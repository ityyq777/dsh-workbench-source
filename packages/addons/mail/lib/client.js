// 由 scripts/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-mail",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData,
  default: () => Database
});
var __iconData, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData.node;
    Database = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs
var download_exports = {};
__export(download_exports, {
  __iconData: () => __iconData2,
  default: () => Download
});
var __iconData2, Download;
var init_download = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "download",
      size: 24,
      node: [
        ["path", { d: "M12 15V3", key: "m9g1x1" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
        ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
      ]
    };
    __iconData2.node;
    Download = createLucideIcon(__iconData2);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs
var folder_exports = {};
__export(folder_exports, {
  __iconData: () => __iconData3,
  default: () => Folder
});
var __iconData3, Folder;
var init_folder = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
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
    __iconData3.node;
    Folder = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-input.mjs
var folder_input_exports = {};
__export(folder_input_exports, {
  __iconData: () => __iconData4,
  default: () => FolderInput
});
var __iconData4, FolderInput;
var init_folder_input = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/folder-input.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "folder-input",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M2 9V5a2 2 0 0 1 2-2h3.9a2 2 0 0 1 1.69.9l.81 1.2a2 2 0 0 0 1.67.9H20a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-1",
            key: "fm4g5t"
          }
        ],
        ["path", { d: "M2 13h10", key: "pgb2dq" }],
        ["path", { d: "m9 16 3-3-3-3", key: "6m91ic" }]
      ]
    };
    __iconData4.node;
    FolderInput = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/forward.mjs
var forward_exports = {};
__export(forward_exports, {
  __iconData: () => __iconData5,
  default: () => Forward
});
var __iconData5, Forward;
var init_forward = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/forward.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "forward",
      size: 24,
      node: [
        ["path", { d: "m15 17 5-5-5-5", key: "nf172w" }],
        ["path", { d: "M4 18v-2a4 4 0 0 1 4-4h12", key: "jmiej9" }]
      ]
    };
    __iconData5.node;
    Forward = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/inbox.mjs
var inbox_exports = {};
__export(inbox_exports, {
  __iconData: () => __iconData6,
  default: () => Inbox
});
var __iconData6, Inbox;
var init_inbox = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/inbox.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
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
    __iconData6.node;
    Inbox = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData7,
  default: () => List
});
var __iconData7, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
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
    __iconData7.node;
    List = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs
var lock_exports = {};
__export(lock_exports, {
  __iconData: () => __iconData8,
  default: () => Lock
});
var __iconData8, Lock;
var init_lock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/lock.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
      name: "lock",
      size: 24,
      node: [
        ["rect", { width: "18", height: "11", x: "3", y: "11", rx: "2", ry: "2", key: "1w4ew1" }],
        ["path", { d: "M7 11V7a5 5 0 0 1 10 0v4", key: "fwvmzm" }]
      ]
    };
    __iconData8.node;
    Lock = createLucideIcon(__iconData8);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/mail.mjs
var mail_exports = {};
__export(mail_exports, {
  __iconData: () => __iconData9,
  default: () => Mail
});
var __iconData9, Mail;
var init_mail = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/mail.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "mail",
      size: 24,
      node: [
        ["path", { d: "m22 7-8.991 5.727a2 2 0 0 1-2.009 0L2 7", key: "132q7q" }],
        ["rect", { x: "2", y: "4", width: "20", height: "16", rx: "2", key: "izxlao" }]
      ]
    };
    __iconData9.node;
    Mail = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/mail-open.mjs
var mail_open_exports = {};
__export(mail_open_exports, {
  __iconData: () => __iconData10,
  default: () => MailOpen
});
var __iconData10, MailOpen;
var init_mail_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/mail-open.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "mail-open",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M21.2 8.4c.5.38.8.97.8 1.6v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V10a2 2 0 0 1 .8-1.6l8-6a2 2 0 0 1 2.4 0l8 6Z",
            key: "1jhwl8"
          }
        ],
        ["path", { d: "m22 10-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 10", key: "1qfld7" }]
      ]
    };
    __iconData10.node;
    MailOpen = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/paperclip.mjs
var paperclip_exports = {};
__export(paperclip_exports, {
  __iconData: () => __iconData11,
  default: () => Paperclip
});
var __iconData11, Paperclip;
var init_paperclip = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/paperclip.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "paperclip",
      size: 24,
      node: [
        [
          "path",
          {
            d: "m16 6-8.414 8.586a2 2 0 0 0 2.829 2.829l8.414-8.586a4 4 0 1 0-5.657-5.657l-8.379 8.551a6 6 0 1 0 8.485 8.485l8.379-8.551",
            key: "1miecu"
          }
        ]
      ]
    };
    __iconData11.node;
    Paperclip = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData12,
  default: () => RefreshCw
});
var __iconData12, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData12.node;
    RefreshCw = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/reply.mjs
var reply_exports = {};
__export(reply_exports, {
  __iconData: () => __iconData13,
  default: () => Reply
});
var __iconData13, Reply;
var init_reply = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/reply.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
      name: "reply",
      size: 24,
      node: [
        ["path", { d: "M20 18v-2a4 4 0 0 0-4-4H4", key: "5vmcpk" }],
        ["path", { d: "m9 17-5-5 5-5", key: "nvlc11" }]
      ]
    };
    __iconData13.node;
    Reply = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/reply-all.mjs
var reply_all_exports = {};
__export(reply_all_exports, {
  __iconData: () => __iconData14,
  default: () => ReplyAll
});
var __iconData14, ReplyAll;
var init_reply_all = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/reply-all.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
      name: "reply-all",
      size: 24,
      node: [
        ["path", { d: "m12 17-5-5 5-5", key: "1s3y5u" }],
        ["path", { d: "M22 18v-2a4 4 0 0 0-4-4H7", key: "1fcyog" }],
        ["path", { d: "m7 17-5-5 5-5", key: "1ed8i2" }]
      ]
    };
    __iconData14.node;
    ReplyAll = createLucideIcon(__iconData14);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check.mjs
var square_check_exports = {};
__export(square_check_exports, {
  __iconData: () => __iconData16,
  default: () => SquareCheck
});
var __iconData16, SquareCheck;
var init_square_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
      name: "square-check",
      size: 24,
      node: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
        ["path", { d: "m16 9-5.5 5.5L8 12", key: "xofnsj" }]
      ],
      aliases: ["check-square-2"]
    };
    __iconData16.node;
    SquareCheck = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/server.mjs
var server_exports = {};
__export(server_exports, {
  __iconData: () => __iconData17,
  default: () => Server
});
var __iconData17, Server;
var init_server = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/server.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
      name: "server",
      size: 24,
      node: [
        ["rect", { width: "20", height: "8", x: "2", y: "2", rx: "2", ry: "2", key: "ngkwjq" }],
        ["rect", { width: "20", height: "8", x: "2", y: "14", rx: "2", ry: "2", key: "iecqi9" }],
        ["line", { x1: "6", x2: "6.01", y1: "6", y2: "6", key: "16zg32" }],
        ["line", { x1: "6", x2: "6.01", y1: "18", y2: "18", key: "nzw8ys" }]
      ]
    };
    __iconData17.node;
    Server = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-left.mjs
var arrow_left_exports = {};
__export(arrow_left_exports, {
  __iconData: () => __iconData18,
  default: () => ArrowLeft
});
var __iconData18, ArrowLeft;
var init_arrow_left = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-left.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "arrow-left",
      size: 24,
      node: [
        ["path", { d: "m12 19-7-7 7-7", key: "1l729n" }],
        ["path", { d: "M19 12H5", key: "x3x0zl" }]
      ]
    };
    __iconData18.node;
    ArrowLeft = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check-check.mjs
var check_check_exports = {};
__export(check_check_exports, {
  __iconData: () => __iconData19,
  default: () => CheckCheck
});
var __iconData19, CheckCheck;
var init_check_check = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/check-check.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
      name: "check-check",
      size: 24,
      node: [
        ["path", { d: "M18 6 7 17l-5-5", key: "116fxf" }],
        ["path", { d: "m22 10-7.5 7.5L13 16", key: "ke71qq" }]
      ]
    };
    __iconData19.node;
    CheckCheck = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-vertical.mjs
var __iconData20, SlidersVertical;
var init_sliders_vertical = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders-vertical.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
      name: "sliders-vertical",
      size: 24,
      node: [
        ["path", { d: "M10 8h4", key: "1sr2af" }],
        ["path", { d: "M12 21v-9", key: "17s77i" }],
        ["path", { d: "M12 8V3", key: "13r4qs" }],
        ["path", { d: "M17 16h4", key: "h1uq16" }],
        ["path", { d: "M19 12V3", key: "o1uvq1" }],
        ["path", { d: "M19 21v-5", key: "qua636" }],
        ["path", { d: "M3 14h4", key: "bcjad9" }],
        ["path", { d: "M5 10V3", key: "cb8scm" }],
        ["path", { d: "M5 21v-7", key: "1w1uti" }]
      ],
      aliases: ["sliders"]
    };
    __iconData20.node;
    SlidersVertical = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders.mjs
var sliders_exports = {};
__export(sliders_exports, {
  default: () => SlidersVertical
});
var init_sliders = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/sliders.mjs"() {
    init_sliders_vertical();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/send.mjs
var send_exports = {};
__export(send_exports, {
  __iconData: () => __iconData21,
  default: () => Send
});
var __iconData21, Send;
var init_send = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/send.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
      name: "send",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",
            key: "1ffxy3"
          }
        ],
        ["path", { d: "m21.854 2.147-10.94 10.939", key: "12cjpa" }]
      ]
    };
    __iconData21.node;
    Send = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData22, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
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
    __iconData22.node;
    Trash = createLucideIcon(__iconData22);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/users.mjs
var users_exports = {};
__export(users_exports, {
  __iconData: () => __iconData23,
  default: () => Users
});
var __iconData23, Users;
var init_users = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/users.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
      name: "users",
      size: 24,
      node: [
        ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
        ["path", { d: "M16 3.128a4 4 0 0 1 0 7.744", key: "16gr8j" }],
        ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
        ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }]
      ]
    };
    __iconData23.node;
    Users = createLucideIcon(__iconData23);
  }
});

// packages/addons/mail/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/mail/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbml", {
      "database": (init_database(), __toCommonJS(database_exports)).default,
      "download": (init_download(), __toCommonJS(download_exports)).default,
      "folder": (init_folder(), __toCommonJS(folder_exports)).default,
      "folder-input": (init_folder_input(), __toCommonJS(folder_input_exports)).default,
      "forward": (init_forward(), __toCommonJS(forward_exports)).default,
      "inbox": (init_inbox(), __toCommonJS(inbox_exports)).default,
      "list": (init_list(), __toCommonJS(list_exports)).default,
      "lock": (init_lock(), __toCommonJS(lock_exports)).default,
      "mail": (init_mail(), __toCommonJS(mail_exports)).default,
      "mail-open": (init_mail_open(), __toCommonJS(mail_open_exports)).default,
      "paperclip": (init_paperclip(), __toCommonJS(paperclip_exports)).default,
      "refresh-cw": (init_refresh_cw(), __toCommonJS(refresh_cw_exports)).default,
      "reply": (init_reply(), __toCommonJS(reply_exports)).default,
      "reply-all": (init_reply_all(), __toCommonJS(reply_all_exports)).default,
      "search": (init_search(), __toCommonJS(search_exports)).default,
      "square-check": (init_square_check(), __toCommonJS(square_check_exports)).default,
      "server": (init_server(), __toCommonJS(server_exports)).default,
      "arrow-left": (init_arrow_left(), __toCommonJS(arrow_left_exports)).default,
      "check-check": (init_check_check(), __toCommonJS(check_check_exports)).default,
      "sliders": (init_sliders(), __toCommonJS(sliders_exports)).default,
      "send": (init_send(), __toCommonJS(send_exports)).default,
      "trash-2": (init_trash_2(), __toCommonJS(trash_2_exports)).default,
      "users": (init_users(), __toCommonJS(users_exports)).default
    });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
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

// packages/addons/lib/disclosure-styles.cjs
var require_disclosure_styles = __commonJS({
  "packages/addons/lib/disclosure-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = [
      ".wb-disc{min-width:0;border:0;padding:0;margin:0}",
      // 原生 details/summary 保留键盘与无障碍语义，这里只接管观感：去掉默认三角并铺满整行。
      ".wb-disc>summary{display:flex;align-items:center;gap:6px;cursor:pointer;font-size:12.5px;font-weight:600;line-height:1.6;color:inherit;user-select:none;list-style:none;padding:2px 8px 2px 2px;margin:-2px -8px -2px -2px;border-radius:7px}",
      ".wb-disc>summary::-webkit-details-marker{display:none}",
      '.wb-disc>summary::marker{content:""}',
      ".wb-disc>summary:hover{background:color-mix(in oklab,currentColor 6%,transparent)}",
      ".wb-disc>summary:focus-visible{outline:2px solid var(--wb-accent,var(--dsw-alias-brand-primary,Highlight));outline-offset:2px}",
      ".wb-disc-chev{flex:0 0 auto;width:14px;height:14px;transition:transform 160ms ease}",
      ".wb-disc[open]>summary .wb-disc-chev{transform:rotate(90deg)}",
      ".wb-disc-title{min-width:0;overflow-wrap:anywhere}",
      ".wb-disc-meta{font-weight:400;font-size:12px;color:var(--wb-muted,var(--dsw-alias-label-tertiary,GrayText))}",
      ".wb-disc-body{margin-top:8px;min-width:0;animation:wb-disc-in 160ms ease}",
      "@keyframes wb-disc-in{from{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:none}}",
      "@media(prefers-reduced-motion:reduce){.wb-disc-chev{transition:none}.wb-disc-body{animation:none}}"
    ].join("\n");
  }
});

// packages/addons/lib/gestures.cjs
var require_gestures = __commonJS({
  "packages/addons/lib/gestures.cjs"(exports2, module2) {
    "use strict";
    var LONG_PRESS_MS = 500;
    var LONG_PRESS_TOLERANCE = 10;
    var PULL_THRESHOLD = 60;
    var PULL_MAX = 120;
    var PULL_RESISTANCE = 0.55;
    var SWIPE_BACK_DISTANCE = 80;
    var SWIPE_BACK_VELOCITY = 0.5;
    var SWIPE_BACK_EDGE = 48;
    function longPressDecision(input) {
      var elapsed = Number(input && input.elapsed) || 0;
      var moved = Number(input && input.moved) || 0;
      var ms = Number(input && input.ms) > 0 ? Number(input.ms) : LONG_PRESS_MS;
      var tolerance = Number(input && input.tolerance) > 0 ? Number(input.tolerance) : LONG_PRESS_TOLERANCE;
      return elapsed >= ms && moved <= tolerance;
    }
    function pullDecision(input) {
      var dy = Number(input && input.dy) || 0;
      var atTop = !(input && input.atTop === false);
      var threshold = Number(input && input.threshold) > 0 ? Number(input.threshold) : PULL_THRESHOLD;
      var max = Number(input && input.max) > 0 ? Number(input.max) : PULL_MAX;
      if (!atTop || dy <= 0) return { distance: 0, trigger: false };
      var distance = Math.min(max, Math.round(dy * PULL_RESISTANCE));
      return { distance, trigger: dy >= threshold };
    }
    function swipeBackDecision(input) {
      var dx = Number(input && input.dx) || 0;
      var dy = Number(input && input.dy) || 0;
      var velocity = Number(input && input.velocity) || 0;
      var distance = Number(input && input.distance) > 0 ? Number(input.distance) : SWIPE_BACK_DISTANCE;
      var minVelocity = Number(input && input.velocityThreshold) > 0 ? Number(input.velocityThreshold) : SWIPE_BACK_VELOCITY;
      if (dx <= 0) return false;
      if (Math.abs(dy) > dx) return false;
      return dx >= distance || velocity >= minVelocity;
    }
    function followOffset(dx, width) {
      var limit = Math.max(80, (Number(width) || 360) / 3);
      return Math.max(0, Math.min(limit, Math.round(Number(dx) || 0)));
    }
    function useLongPress(React, options) {
      var opts = options || {};
      var ref = React.useRef ? React.useRef(null) : { current: null };
      var firedRef = React.useRef ? React.useRef(false) : { current: false };
      var state = React.useState(false);
      var pressing = state[0], setPressing = state[1];
      function clear() {
        var st = ref.current;
        if (st && st.timer) {
          clearTimeout(st.timer);
          st.timer = null;
        }
        ref.current = null;
        if (pressing) setPressing(false);
      }
      React.useEffect(function() {
        return clear;
      }, []);
      function onPointerDown(event) {
        if (opts.disabled) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        firedRef.current = false;
        var timer = setTimeout(function() {
          var st = ref.current;
          if (!st) return;
          firedRef.current = true;
          setPressing(true);
          st.timer = null;
          if (typeof opts.onLongPress === "function") opts.onLongPress({ clientX: st.x, clientY: st.y, target: st.target });
        }, Number(opts.ms) > 0 ? Number(opts.ms) : LONG_PRESS_MS);
        ref.current = { x: event.clientX, y: event.clientY, target: event.currentTarget, timer };
      }
      function onPointerMove(event) {
        var st = ref.current;
        if (!st) return;
        var moved = Math.abs(event.clientX - st.x) + Math.abs(event.clientY - st.y);
        var tolerance = Number(opts.tolerance) > 0 ? Number(opts.tolerance) : LONG_PRESS_TOLERANCE;
        if (moved <= tolerance) return;
        if (st.timer) clearTimeout(st.timer);
        ref.current = null;
      }
      function onPointerUp() {
        clear();
      }
      function onPointerCancel() {
        clear();
      }
      return {
        pressing,
        /** 取一次「刚刚发生过长按」并复位：用于在 onClick 里吞掉长按之后紧跟的点击。 */
        consume: function() {
          var fired = firedRef.current;
          firedRef.current = false;
          return fired;
        },
        handlers: {
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel,
          onPointerLeave: onPointerUp
        }
      };
    }
    function usePullToRefresh(React, options) {
      var opts = options || {};
      var startRef = React.useRef ? React.useRef(null) : { current: null };
      var pullState = React.useState(0);
      var pull = pullState[0], setPull = pullState[1];
      var refreshState = React.useState(false);
      var refreshing = refreshState[0], setRefreshing = refreshState[1];
      function containerOf(event) {
        return opts.containerRef && opts.containerRef.current || event.currentTarget;
      }
      function onPointerDown(event) {
        if (opts.disabled || refreshing) return;
        var node = containerOf(event);
        var atTop = !node || node.scrollTop <= 0;
        startRef.current = { y: event.clientY, x: event.clientX, atTop };
      }
      function onPointerMove(event) {
        var st = startRef.current;
        if (!st) return;
        var dy = event.clientY - st.y;
        var dx = event.clientX - st.x;
        if (Math.abs(dx) > Math.abs(dy)) {
          startRef.current = null;
          setPull(0);
          return;
        }
        var verdict = pullDecision({ dy, atTop: st.atTop, threshold: opts.threshold, max: opts.max });
        setPull(verdict.distance);
        st.trigger = verdict.trigger;
      }
      function onPointerUp() {
        var st = startRef.current;
        startRef.current = null;
        if (!st || !st.trigger) {
          setPull(0);
          return;
        }
        setRefreshing(true);
        setPull(Number(opts.threshold) > 0 ? Number(opts.threshold) : PULL_THRESHOLD);
        var result = null;
        try {
          result = typeof opts.onRefresh === "function" ? opts.onRefresh() : null;
        } catch (error) {
          if (typeof console !== "undefined") console.error("[gestures] \u4E0B\u62C9\u5237\u65B0\u56DE\u8C03\u629B\u9519", error);
        }
        var done = function() {
          setRefreshing(false);
          setPull(0);
        };
        if (result && typeof result.then === "function") result.then(done, done);
        else done();
      }
      return {
        pull,
        refreshing,
        handlers: {
          onPointerDown,
          onPointerMove,
          onPointerUp,
          onPointerCancel: onPointerUp
        }
      };
    }
    function useEdgeSwipeBack(React, options) {
      var opts = options || {};
      var enabled = opts.enabled !== false;
      var startRef = React.useRef ? React.useRef(null) : { current: null };
      var offsetState = React.useState(0);
      var offset = offsetState[0], setOffset = offsetState[1];
      function onPointerDown(event) {
        if (!enabled) return;
        if (event.pointerType === "mouse" && event.button !== 0) return;
        if (opts.ignoreSelector && event.target && typeof event.target.closest === "function") {
          if (event.target.closest(opts.ignoreSelector)) return;
        }
        var rect = event.currentTarget && typeof event.currentTarget.getBoundingClientRect === "function" ? event.currentTarget.getBoundingClientRect() : { left: 0, width: 360 };
        var edge = Number(opts.edge) > 0 ? Number(opts.edge) : SWIPE_BACK_EDGE;
        if (event.clientX - rect.left > edge) return;
        startRef.current = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
      }
      function onPointerMove(event) {
        var st = startRef.current;
        if (!st) return;
        var now = Date.now();
        var dt = now - st.lastAt;
        if (dt > 0) st.velocity = (event.clientX - st.lastX) / dt;
        st.lastX = event.clientX;
        st.lastAt = now;
        var dx = event.clientX - st.x;
        if (dx <= 0) {
          setOffset(0);
          return;
        }
        setOffset(followOffset(dx, st.width));
      }
      function onPointerUp(event) {
        var st = startRef.current;
        startRef.current = null;
        if (!st) return;
        var dx = event && typeof event.clientX === "number" ? event.clientX - st.x : 0;
        var dy = event && typeof event.clientY === "number" ? event.clientY - st.y : 0;
        var verdict = swipeBackDecision({ dx, dy, velocity: st.velocity, distance: opts.distance, velocityThreshold: opts.velocityThreshold });
        setOffset(0);
        if (verdict && typeof opts.onBack === "function") opts.onBack();
      }
      return {
        offset,
        handlers: enabled ? { onPointerDown, onPointerMove, onPointerUp, onPointerCancel: function() {
          startRef.current = null;
          setOffset(0);
        } } : {}
      };
    }
    module2.exports = {
      LONG_PRESS_MS,
      LONG_PRESS_TOLERANCE,
      PULL_THRESHOLD,
      PULL_MAX,
      SWIPE_BACK_DISTANCE,
      SWIPE_BACK_EDGE,
      longPressDecision,
      pullDecision,
      swipeBackDecision,
      followOffset,
      useLongPress,
      usePullToRefresh,
      useEdgeSwipeBack
    };
  }
});

// packages/addons/lib/panel-host.cjs
var require_panel_host = __commonJS({
  "packages/addons/lib/panel-host.cjs"(exports2, module2) {
    "use strict";
    var gestures = require_gestures();
    var PANEL_CLOSE_DISTANCE = 96;
    var PANEL_CLOSE_VELOCITY = 0.5;
    var STYLES = [
      // 基础层必须自己撑满视图并成为纵向 flex 容器：宿主用 display:contents 包了一层，
      // 若这里不给约束，子视图的 flex:1 + min-height:0 就失效，长列表会把整页撑高，
      // 固定底条被推到内容末尾（窄屏表现为「底部按钮要滚到底才看得到」）。
      ".wbpanel-base{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
      // 整屏面板打开时基础层「藏起来但不撤掉布局」：用 hidden/display:none 会让视图根节点的
      // 高度塌成 0，面板再按祖先盒定位就只剩一条缝。visibility 保留布局与高度，同时挡住交互。
      ".wbpanel-base[data-veiled=true]{visibility:hidden;pointer-events:none}",
      // 面板层要盖住「宿主视图」而不是「整个窗口」：工作台可能被 DSH 嵌在侧栏或分屏里，
      // 用 fixed inset:0 会横跨整个窗口，窄屏一侧露着别的内容。位置由 JS 按宿主视图盒量出，
      // 这里的默认值只用于没量到盒子时的兜底。
      ".wbpanel{position:fixed;left:0;top:0;width:100%;height:100%;z-index:900;display:flex}",
      ".wbpanel[data-kind=bottom]{align-items:flex-end}",
      ".wbpanel[data-kind=right]{align-items:stretch;justify-content:flex-end}",
      ".wbpanel[data-kind=full]{align-items:stretch}",
      ".wbpanel[data-kind=dialog]{align-items:center;justify-content:center;padding:16px}",
      ".wbpanel-mask{position:absolute;inset:0;background:color-mix(in oklab,var(--wb-text,currentColor) 42%,transparent);border:0;padding:0;margin:0;cursor:default}",
      ".wbpanel-body{position:relative;display:flex;flex-direction:column;min-height:0;background:var(--wb-card);color:var(--wb-text);box-shadow:0 -8px 28px color-mix(in oklab,var(--wb-text,currentColor) 18%,transparent)}",
      // 底部 sheet 默认占 62%：既露出后面列表的位置感，又够放下搜索与几层树。
      // 高度百分比相对「面板层」而不是视口，因为面板层本身已经是宿主视图盒。
      ".wbpanel[data-kind=bottom] .wbpanel-body{width:100%;height:var(--wbpanel-h,62%);max-height:92%;border-radius:14px 14px 0 0;padding-bottom:var(--wb-safe-bottom,0px);transition:height .16s ease-out}",
      ".wbpanel[data-kind=bottom][data-resizing] .wbpanel-body{transition:none}",
      // 拖拽把手：36×4 的横条，命中区放大到 22px 高，手指才好抓。
      ".wbpanel-grab{flex:none;display:flex;align-items:center;justify-content:center;height:22px;cursor:grab;touch-action:none;background:transparent;border:0;padding:0}",
      '.wbpanel-grab::before{content:"";width:36px;height:4px;border-radius:2px;background:var(--wb-line)}',
      ".wbpanel-grab:active{cursor:grabbing}",
      "@media (prefers-reduced-motion: reduce){.wbpanel[data-kind=bottom] .wbpanel-body{transition:none}}",
      ".wbpanel[data-kind=right] .wbpanel-body{width:min(420px,92vw);height:100%;border-left:1px solid var(--wb-line)}",
      ".wbpanel[data-kind=full] .wbpanel-body{width:100%;height:100%}",
      ".wbpanel[data-kind=dialog] .wbpanel-body{width:min(520px,100%);max-height:86dvh;border-radius:12px;border:1px solid var(--wb-line)}",
      ".wbpanel-head{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid var(--wb-line);flex:none}",
      ".wbpanel-title{flex:1;min-width:0;font-size:14px;font-weight:600;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbpanel-close{flex:none;width:32px;height:32px;border-radius:8px;border:0;background:transparent;color:var(--wb-muted);cursor:pointer;font:inherit;font-size:18px;line-height:1}",
      ".wbpanel-close:hover,.wbpanel-close:focus-visible{background:var(--wb-surface);color:var(--wb-text);outline:0}",
      // 内容区做成 flex 列：面板里的内容想「占满剩余高度、自己决定谁滚」时可以直接 flex:1，
      // 否则子元素量到的高度只有内容高，底部的固定行会浮在半空（目录树就踩过这个坑）。
      ".wbpanel-content{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;display:flex;flex-direction:column}",
      // 不在这里给子元素写 flex:none：那会比插件自己的 .wbtc-sheet{flex:1} 选择器更具体，
      // 把「占满剩余高度」的意图按死（目录树就是这么第一次没撑开的）。
      // 底条不属于滚动区：放进 content 里会跟着内容一起滚走（「显示 N 条结果」必须一直在手边）。
      ".wbpanel-foot{flex:none;border-top:1px solid var(--wb-line);background:var(--wb-card);padding-bottom:var(--wb-safe-bottom,0px)}",
      // 右滑返回：跟手位移直接写在 transform 上（不走 React 状态），松手后按过渡回位。
      ".wbpanel-body{transition:transform .16s ease-out}",
      ".wbpanel-body[data-swiping=1]{transition:none}",
      "@media (prefers-reduced-motion: no-preference){.wbpanel-body{animation:wbpanel-in .16s ease-out}@keyframes wbpanel-in{from{transform:translateY(8px);opacity:.6}to{transform:none;opacity:1}}}"
    ].join("\n");
    function createStore(initial) {
      var panels = Array.isArray(initial) ? initial.slice() : [];
      var listeners = [];
      var seq = 0;
      function snapshot() {
        return panels;
      }
      function emit() {
        var list = listeners.slice();
        for (var i = 0; i < list.length; i += 1) {
          try {
            list[i](panels);
          } catch (error) {
            if (typeof console !== "undefined") console.error("[panel-stack] \u8BA2\u9605\u8005\u629B\u9519", error);
          }
        }
      }
      var store = {
        /** 当前栈（自底向上）。 */
        get list() {
          return panels;
        },
        depth: function() {
          return panels.length;
        },
        top: function() {
          return panels.length ? panels[panels.length - 1] : null;
        },
        subscribe: function(fn) {
          listeners.push(fn);
          return function() {
            var index = listeners.indexOf(fn);
            if (index >= 0) listeners.splice(index, 1);
          };
        },
        /** 压入一层。缺 id 时自动生成，便于调用方临时开一个匿名面板。 */
        push: function(panel) {
          if (!panel) return null;
          var item = panel;
          if (!item.id) {
            seq += 1;
            item = Object.assign({}, panel, { id: "panel-" + seq });
          }
          panels = panels.concat([item]);
          emit();
          return item;
        },
        /**
         * 关掉栈顶（或指定 id 的那层）。返回被关掉的面板，栈空时返回 null。
         * 幂等：重复关闭同一个 id 不会再触发一次关闭回调。
         */
        pop: function(id) {
          if (!panels.length) return null;
          var index = panels.length - 1;
          if (id !== void 0 && id !== null) {
            for (var i = panels.length - 1; i >= 0; i -= 1) {
              if (panels[i] && panels[i].id === id) {
                index = i;
                break;
              }
            }
            if (!panels[index] || panels[index].id !== id) return null;
          }
          var removed = panels[index];
          if (removed && typeof removed.onClose === "function") {
            try {
              removed.onClose();
            } catch (error) {
              if (typeof console !== "undefined") console.error("[panel-stack] onClose \u629B\u9519", error);
            }
          }
          panels = panels.slice(0, index).concat(panels.slice(index + 1));
          emit();
          return removed;
        },
        /** 关掉全部面板（例如切视图/切插件时统一收口）。 */
        closeAll: function() {
          while (panels.length) store.pop();
        },
        /** 用新面板替换栈顶（同一层内容变化时避免「关一个再开一个」的闪动）。 */
        replace: function(panel) {
          if (!panels.length) return store.push(panel);
          var item = panel && panel.id ? panel : Object.assign({}, panel, { id: panels[panels.length - 1].id });
          panels = panels.slice(0, panels.length - 1).concat([item]);
          emit();
          return item;
        },
        /** 找到指定 id 的面板（详情屏判断「是不是我」时用）。 */
        find: function(id) {
          for (var i = panels.length - 1; i >= 0; i -= 1) {
            if (panels[i] && panels[i].id === id) return panels[i];
          }
          return null;
        }
      };
      return store;
    }
    function usePanels(React, store) {
      if (!React || typeof store.subscribe !== "function") return { list: store && store.list ? store.list : [], depth: 0 };
      var list = typeof React.useSyncExternalStore === "function" ? React.useSyncExternalStore(store.subscribe, function() {
        return store.list;
      }) : (function() {
        var state = React.useState(store.list);
        React.useEffect(function() {
          return store.subscribe(function(next) {
            state[1](next);
          });
        }, [store]);
        return state[0];
      })();
      return { list: list || [], depth: (list || []).length };
    }
    function PanelHost(props) {
      var h = props.h;
      var React = props.React;
      var store = props.store;
      var state = usePanels(React, store);
      var list = state.list || [];
      var doc = typeof document !== "undefined" ? document : null;
      var lastFocus = React.useRef ? React.useRef(null) : { current: null };
      var locked = React.useRef ? React.useRef(false) : { current: false };
      var baseRef = React.useRef ? React.useRef(null) : { current: null };
      var boxState = React.useState(null);
      var box = boxState[0], setBox = boxState[1];
      React.useEffect(function() {
        if (!doc || typeof window === "undefined") return void 0;
        function containingBlock(el) {
          var node = el && el.parentElement;
          while (node && node !== doc.documentElement) {
            var cs = window.getComputedStyle(node);
            var will = cs.willChange || "";
            if (cs.transform !== "none" || cs.perspective !== "none" || cs.filter !== "none" || cs.backdropFilter && cs.backdropFilter !== "none" || will.indexOf("transform") >= 0 || will.indexOf("filter") >= 0 || cs.contain && cs.contain !== "none" || cs.containerType && cs.containerType !== "normal") {
              return node;
            }
            node = node.parentElement;
          }
          return null;
        }
        function measure() {
          var base = baseRef.current;
          if (!base) return;
          var frame = base.closest ? base.closest(".wb-immersive") : null;
          var rect = frame ? frame.getBoundingClientRect() : null;
          if (!rect || rect.width < 1 || rect.height < 1) {
            rect = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight };
          }
          var block = containingBlock(base);
          var origin = block ? block.getBoundingClientRect() : { left: 0, top: 0 };
          setBox({
            left: Math.round(rect.left - origin.left),
            top: Math.round(rect.top - origin.top),
            width: Math.round(rect.width),
            height: Math.round(rect.height)
          });
        }
        measure();
        window.addEventListener("resize", measure);
        window.addEventListener("orientationchange", measure);
        return function() {
          window.removeEventListener("resize", measure);
          window.removeEventListener("orientationchange", measure);
        };
      }, [doc]);
      React.useEffect(function() {
        if (!list.length || !doc) return void 0;
        function onKey(event) {
          if (event.key !== "Escape") return;
          var top = store.top();
          if (!top) return;
          if (top.dismissible === false) return;
          event.stopPropagation();
          store.pop();
        }
        doc.addEventListener("keydown", onKey, true);
        return function() {
          doc.removeEventListener("keydown", onKey, true);
        };
      }, [list.length, store]);
      React.useEffect(function() {
        if (!list.length || !doc) return void 0;
        var top = store.top();
        if (!top) return void 0;
        function surfaceOf() {
          return doc.querySelector('[data-panel-id="' + String(top.id).replace(/["\\]/g, "\\$&") + '"] .wbpanel-body');
        }
        function items() {
          var surface = surfaceOf();
          if (!surface) return [];
          var list2 = surface.querySelectorAll('button:not([disabled]),[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])');
          return Array.prototype.slice.call(list2).filter(function(el) {
            return el.offsetParent !== null;
          });
        }
        var timer = setTimeout(function() {
          var surface = surfaceOf();
          if (!surface) return;
          if (doc.activeElement && surface.contains(doc.activeElement)) return;
          var wanted = surface.querySelector("[data-autofocus]");
          var first = wanted || items()[0];
          if (first && first.focus) {
            first.focus();
            return;
          }
          if (surface.focus) {
            surface.setAttribute("tabindex", "-1");
            surface.focus();
          }
        }, 0);
        function onTab(event) {
          if (event.key !== "Tab") return;
          var surface = surfaceOf();
          if (!surface) return;
          var focusables = items();
          if (!focusables.length) return;
          var first = focusables[0];
          var last = focusables[focusables.length - 1];
          if (!surface.contains(doc.activeElement)) {
            event.preventDefault();
            first.focus();
            return;
          }
          if (event.shiftKey && doc.activeElement === first) {
            event.preventDefault();
            last.focus();
            return;
          }
          if (!event.shiftKey && doc.activeElement === last) {
            event.preventDefault();
            first.focus();
          }
        }
        doc.addEventListener("keydown", onTab, true);
        return function() {
          clearTimeout(timer);
          doc.removeEventListener("keydown", onTab, true);
        };
      }, [list.length, store]);
      React.useEffect(function() {
        if (!doc || !doc.body) return void 0;
        if (list.length && !locked.current) {
          locked.current = true;
          lastFocus.current = doc.activeElement || null;
          doc.body.setAttribute("data-wb-panel-lock", "1");
          var prev = doc.body.style.overflow;
          doc.body.style.overflow = "hidden";
          return function() {
            doc.body.style.overflow = prev;
            doc.body.removeAttribute("data-wb-panel-lock");
            locked.current = false;
            var back = lastFocus.current;
            if (back && typeof back.focus === "function") {
              try {
                back.focus();
              } catch (error) {
              }
            }
            lastFocus.current = null;
          };
        }
        return void 0;
      }, [list.length]);
      var dragHeights = React.useRef ? React.useRef({}) : { current: {} };
      function grabProps(panel) {
        return {
          className: "wbpanel-grab",
          role: "separator",
          "aria-label": "\u62D6\u52A8\u8C03\u6574\u9AD8\u5EA6",
          onPointerDown: function(event) {
            var surface = event.currentTarget.parentElement;
            var layer = surface && surface.parentElement;
            if (!surface || !layer) return;
            var box2 = layer.getBoundingClientRect();
            if (box2.height < 1) return;
            var saved = dragHeights.current[panel.id];
            var startH = saved ? saved : box2.height * 0.62;
            var startY = event.clientY;
            if (event.currentTarget.setPointerCapture) {
              try {
                event.currentTarget.setPointerCapture(event.pointerId);
              } catch (error) {
              }
            }
            layer.setAttribute("data-resizing", "1");
            var drag = { dy: 0, velocity: 0, lastY: startY, lastAt: Date.now() };
            function move(moveEvent) {
              var now = Date.now();
              var dt = now - drag.lastAt;
              if (dt > 0) drag.velocity = (moveEvent.clientY - drag.lastY) / dt;
              drag.dy = moveEvent.clientY - startY;
              drag.lastY = moveEvent.clientY;
              drag.lastAt = now;
              var next = startH + (startY - moveEvent.clientY);
              next = Math.max(box2.height * 0.3, Math.min(box2.height * 0.92, next));
              surface.style.setProperty("--wbpanel-h", Math.round(next / box2.height * 100) + "%");
            }
            function end() {
              layer.removeAttribute("data-resizing");
              window.removeEventListener("pointermove", move);
              window.removeEventListener("pointerup", end);
              window.removeEventListener("pointercancel", end);
              var closed = drag.dy > PANEL_CLOSE_DISTANCE || drag.velocity > PANEL_CLOSE_VELOCITY;
              if (closed && panel.dismissible !== false) {
                store.pop(panel.id);
                return;
              }
              dragHeights.current[panel.id] = surface.style.getPropertyValue("--wbpanel-h") || void 0;
            }
            window.addEventListener("pointermove", move);
            window.addEventListener("pointerup", end);
            window.addEventListener("pointercancel", end);
            event.preventDefault();
          }
        };
      }
      function swipeBackProps(panel) {
        if (panel.kind !== "full" && panel.kind !== "right") return {};
        if (panel.dismissible === false) return {};
        var start = null;
        return {
          onPointerDown: function(event) {
            if (event.pointerType === "mouse" && event.button !== 0) return;
            var body = event.currentTarget;
            var rect = body.getBoundingClientRect();
            if (event.clientX - rect.left > gestures.SWIPE_BACK_EDGE) return;
            start = { x: event.clientX, y: event.clientY, lastX: event.clientX, lastAt: Date.now(), width: rect.width, velocity: 0 };
            body.setAttribute("data-swiping", "1");
            if (body.setPointerCapture) {
              try {
                body.setPointerCapture(event.pointerId);
              } catch (error) {
              }
            }
          },
          onPointerMove: function(event) {
            if (!start) return;
            var now = Date.now();
            var dt = now - start.lastAt;
            if (dt > 0) start.velocity = (event.clientX - start.lastX) / dt;
            start.lastX = event.clientX;
            start.lastAt = now;
            var dx = event.clientX - start.x;
            event.currentTarget.style.transform = dx > 0 ? "translateX(" + gestures.followOffset(dx, start.width) + "px)" : "none";
          },
          onPointerUp: function(event) {
            if (!start) return;
            var body = event.currentTarget;
            var dx = event.clientX - start.x;
            var dy = event.clientY - start.y;
            var velocity = start.velocity;
            start = null;
            body.removeAttribute("data-swiping");
            body.style.transform = "none";
            if (gestures.swipeBackDecision({ dx, dy, velocity })) store.pop(panel.id);
          },
          onPointerCancel: function(event) {
            start = null;
            event.currentTarget.removeAttribute("data-swiping");
            event.currentTarget.style.transform = "none";
          }
        };
      }
      function renderPanel(panel) {
        var kind = panel.kind || "bottom";
        var dismissible = panel.dismissible !== false;
        var place = box ? { left: box.left + "px", top: box.top + "px", width: box.width + "px", height: box.height + "px" } : null;
        var savedH = dragHeights.current[panel.id];
        if (place && kind === "bottom" && savedH) place["--wbpanel-h"] = savedH;
        return h("div", { className: "wbpanel", "data-kind": kind, "data-panel-id": panel.id, key: panel.id, style: place || void 0 }, [
          dismissible && panel.mask !== false ? h("button", { type: "button", className: "wbpanel-mask", key: "mask", "aria-label": panel.maskLabel || "\u5173\u95ED", onClick: function() {
            store.pop(panel.id);
          } }) : h("div", { className: "wbpanel-mask", key: "mask", "aria-hidden": "true" }),
          h("section", Object.assign({
            className: "wbpanel-body",
            key: "body",
            // 有遮罩的面板都是模态的：role 必须是 dialog、aria-modal 必须是 true，否则读屏软件
            // 会把焦点跳到被遮住的列表上（§9 的无障碍判据）。
            role: dismissible && panel.mask !== false ? "dialog" : "region",
            "aria-modal": dismissible && panel.mask !== false ? "true" : void 0,
            "aria-label": typeof panel.title === "string" ? panel.title : void 0
          }, swipeBackProps(panel)), [
            kind === "bottom" ? h("div", { key: "grab", ...grabProps(panel) }) : null,
            panel.title || dismissible ? h("div", { className: "wbpanel-head", key: "head" }, [
              h("div", { className: "wbpanel-title", key: "title" }, panel.title || ""),
              panel.headExtra || null,
              dismissible ? h("button", { type: "button", className: "wbpanel-close", key: "close", "aria-label": "\u5173\u95ED", onClick: function() {
                store.pop(panel.id);
              } }, "\xD7") : null
            ]) : null,
            h("div", { className: "wbpanel-content", key: "content" }, typeof panel.render === "function" ? panel.render({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.children || null),
            panel.footer ? h("div", { className: "wbpanel-foot", key: "foot" }, typeof panel.footer === "function" ? panel.footer({ close: function() {
              store.pop(panel.id);
            }, store, panel }) : panel.footer) : null
          ])
        ]);
      }
      return h("div", { className: "wbpanel-host", style: { display: "contents" } }, [
        h("div", {
          className: "wbpanel-base",
          key: "base",
          ref: baseRef,
          "data-veiled": list.some(function(panel) {
            return panel.kind === "full" || panel.hideBase;
          }) ? "true" : void 0,
          "aria-hidden": list.some(function(panel) {
            return panel.kind === "full" || panel.hideBase;
          }) ? "true" : void 0
        }, props.children)
      ].concat(list.map(renderPanel)));
    }
    module2.exports = {
      styles: STYLES,
      createStore,
      usePanels,
      PanelHost
    };
  }
});

// packages/addons/mail/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/mail/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    var SW = require_switch();
    var NF = require_number_field();
    module2.exports = require_client_base_styles()("wbml").concat(require_vault_lock().create({ prefix: "wbml" }).styles()).concat([
      ".wbml-page{display:flex;flex-direction:column;gap:12px;padding:16px;overflow:auto;height:100%;box-sizing:border-box}",
      ".wbml-input{border:1px solid var(--wb-border);border-radius:7px;padding:6px 8px;font:inherit;background:var(--wb-surface);color:inherit;min-width:120px}",
      ".wbml-addr{display:flex;align-items:stretch;min-width:0}",
      ".wbml-addr .wbml-input{border-top-right-radius:0;border-bottom-right-radius:0;min-width:0;flex:1}",
      ".wbml-addr-at{display:flex;align-items:center;padding:0 4px;color:var(--wb-muted);border:1px solid var(--wb-border);border-left:0;border-right:0;background:var(--wb-surface)}",
      ".wbml-addr-dom{border-top-left-radius:0;border-bottom-left-radius:0;border-left:0;min-width:96px}",
      ".wbml-addr>span.wbml-addr-dom{display:flex;align-items:center;padding:0 8px;border:1px solid var(--wb-border);border-top-right-radius:7px;border-bottom-right-radius:7px;background:var(--wb-surface);color:var(--wb-muted)}",
      ".wbml-actions{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap;margin-top:8px}",
      ".wbml-btn:disabled{opacity:1;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:var(--wb-muted);border:1px solid var(--wb-border);cursor:not-allowed}",
      "/* \u4E09\u680F\u5DE5\u4F5C\u533A\uFF1A\u8D26\u6237\u680F 300px + \u5217\u8868\u81EA\u9002\u5E94 (+ \u9605\u8BFB\u680F 360\u2013520px) */",
      ".wbml-page.is-split{height:100%;overflow:hidden;min-height:0}",
      ".wbml-layout{display:grid;grid-template-columns:300px minmax(0,1fr);gap:12px;flex:1;min-height:0;align-items:stretch}",
      ".wbml-layout.has-detail{grid-template-columns:300px minmax(0,1fr) minmax(360px,520px)}",
      ".wbml-rail{display:flex;flex-direction:column;gap:10px;min-height:0;overflow:auto}",
      ".wbml-rail-card{display:flex;flex-direction:column;gap:10px}",
      ".wbml-rail-title{font-size:12px;font-weight:600;color:var(--wb-muted)}",
      ".wbml-rail-stats{display:flex;gap:16px;font-size:12px;color:var(--wb-muted)}",
      ".wbml-rail-stats b{font-size:15px;font-weight:650;color:inherit;margin-right:2px}",
      ".wbml-rail-tip{font-size:12px;line-height:1.6;color:var(--wb-muted);padding:0 2px}",
      ".wbml-pane{display:flex;flex-direction:column;min-width:0;min-height:0;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);overflow:hidden}",
      // 列表头：标题/计数一行，刷新与批量操作靠右同一行；窄屏整体换行，不再整行独占一个工具条。
      ".wbml-pane-head{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px 10px;padding:10px 12px;border-bottom:1px solid var(--wb-border);background:var(--wb-surface)}",
      ".wbml-pane-title{display:flex;align-items:center;gap:8px;min-width:0;flex-wrap:wrap}",
      ".wbml-pane-tools{display:flex;align-items:center;justify-content:flex-end;gap:6px;margin-left:auto;flex-wrap:wrap}",
      ".wbml-sr-only{position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}",
      ".wbml-pane-head strong{font-size:13px}",
      ".wbml-state-box{display:flex;flex-direction:column;min-height:0;overflow:auto}",
      ".wbml-state{padding:32px 16px;text-align:center;font-size:13px;color:var(--wb-muted)}",
      ".wbml-state-error{color:var(--wb-danger)}",
      ".wbml-list{display:flex;flex-direction:column;overflow:auto;min-height:0}",
      '.wbml-list-row{position:relative;display:grid;grid-template-columns:18px minmax(0,1fr) auto;grid-template-areas:"st who time" "st line line";gap:1px 10px;padding:8px 12px;align-items:center;border:0;border-bottom:1px solid var(--wb-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:56px;box-sizing:border-box}',
      ".wbml-list-row:hover{background:var(--wb-surface)}",
      ".wbml-list-row.on{background:color-mix(in srgb,var(--wb-accent) 12%,transparent)}",
      ".wbml-st{grid-area:st;justify-self:center;align-self:center;display:inline-flex;color:var(--wb-accent)}",
      ".wbml-st svg{display:block}",
      ".wbml-list-row.unread .wbml-sender,.wbml-list-row.unread .wbml-subject{font-weight:650;color:inherit}",
      ".wbml-list-row.read .wbml-st{color:var(--wb-muted);opacity:.7}",
      ".wbml-list-row.read .wbml-sender,.wbml-list-row.read .wbml-subject{font-weight:400;color:color-mix(in srgb,currentColor 72%,transparent)}",
      ".wbml-who{grid-area:who;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbml-line{grid-area:line;display:flex;align-items:baseline;gap:8px;min-width:0}",
      ".wbml-subject{font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:0 1 auto;min-width:0}",
      ".wbml-snippet{font-size:12px;color:var(--wb-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1 1 0;min-width:0}",
      ".wbml-time{grid-area:time;font-size:11px;color:var(--wb-muted);white-space:nowrap}",
      ".wbml-listpane{min-height:0;container:mail-list / inline-size}",
      ".wbml-date-group{flex:none;margin:0;padding:6px 12px;font-size:11px;font-weight:650;color:var(--wb-muted);background:var(--wb-card);border-bottom:1px solid var(--wb-line)}",
      ".wbml-list-row{--wbml-date-width:8rem;flex:none;align-items:center;grid-template-columns:18px minmax(0,1fr) 18px var(--wbml-date-width);grid-template-areas:'st who attachment time' 'st line line line'}",
      ".wbml-attachment-name{display:none;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wbml-attachment svg{flex:none}",
      ".wbml-who{display:flex;align-items:center;gap:5px;min-width:0}.wbml-sender,.wbml-source{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;min-width:0}.wbml-source{max-width:45%;font-size:11px;font-weight:400;color:var(--wb-muted)}",
      ".wbml-attachment{grid-area:attachment;justify-self:center;display:inline-flex;color:var(--wb-muted)}.wbml-time{text-align:right;font-variant-numeric:tabular-nums;font-weight:400}",
      "@container mail-list (min-width:620px){.wbml-list-row{min-height:42px;grid-template-columns:18px clamp(132px,20%,240px) minmax(0,1fr) clamp(72px,16%,180px) var(--wbml-date-width);grid-template-areas:'st who line attachment time'}.wbml-attachment{justify-self:start;max-width:100%;min-width:0;align-items:center;gap:4px}.wbml-attachment-name{display:block;font-size:11px}}",
      ".wbml-detailpane{min-height:0}",
      ".wbml-detail-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;padding:10px 12px;border-bottom:1px solid var(--wb-border);background:var(--wb-surface)}",
      ".wbml-detail-head{flex-direction:column}.wbml-reader-nav{display:flex;gap:6px;flex-wrap:wrap}.wbml-detail-meta{overflow-wrap:anywhere}",
      ":where([data-wb-lt900]) .wbml-layout.has-detail>.wbml-listpane, :where([data-wb-lt900]) .wbml-layout.has-detail>.wbml-rail{display:none}",
      ".wbml-detail-title{display:flex;flex-direction:column;gap:4px;min-width:0}",
      ".wbml-detail-title strong{font-size:14px;line-height:1.45;overflow-wrap:anywhere}",
      ".wbml-muted{font-size:12px;color:var(--wb-muted);overflow-wrap:anywhere}",
      ".wbml-detail-meta{display:flex;flex-wrap:wrap;gap:14px;padding:8px 12px;border-bottom:1px solid var(--wb-line);font-size:12px;color:var(--wb-muted)}",
      ".wbml-body{flex:1;overflow:auto;min-height:0;white-space:pre-wrap;font:inherit;font-size:13px;line-height:1.7;margin:0;padding:12px}",
      /* 正文按需下载：加载/失败/附件与重拉入口 */
      ".wbml-detail-body{flex:1;display:flex;flex-direction:column;min-height:0;overflow:hidden}",
      ".wbml-body-wrap{flex:1;display:flex;flex-direction:column;gap:8px;min-height:0;overflow:auto;padding:12px}",
      ".wbml-body-wrap .wbml-body{flex:0 1 auto;overflow:visible;padding:0}",
      ".wbml-body-fail{display:flex;flex-direction:column;gap:8px;padding:8px 0}",
      ".wbml-body-fail-text{margin:0;font-size:13px;line-height:1.6;color:var(--wb-danger)}",
      ".wbml-body-note{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted)}",
      ".wbml-body-tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
      ".wbml-attach{display:flex;flex-direction:column;gap:4px;border:1px dashed var(--wb-border);border-radius:8px;padding:8px 10px}",
      ".wbml-attach-title{font-size:12px;color:var(--wb-muted)}",
      ".wbml-attach-list{display:flex;flex-wrap:wrap;gap:6px}",
      ".wbml-attach-item{font-size:12px;line-height:1.5;padding:2px 8px;border-radius:999px;background:var(--wb-surface);border:1px solid var(--wb-border);color:inherit;overflow-wrap:anywhere}",
      ":where([data-wb-lt1180]) .wbml-layout.has-detail{grid-template-columns:256px minmax(0,1fr) minmax(320px,420px)}",
      ":where([data-wb-lt900]) .wbml-page.is-split{height:auto;overflow:visible}:where([data-wb-lt900]) .wbml-layout, :where([data-wb-lt900]) .wbml-layout.has-detail{display:flex;flex-direction:column;gap:12px;align-items:stretch;flex:0 0 auto}:where([data-wb-lt900]) .wbml-rail{flex-direction:row;align-items:stretch;overflow:visible;flex:0 0 auto}:where([data-wb-lt900]) .wbml-rail-card{flex:1;flex-direction:row;flex-wrap:wrap;align-items:center;gap:8px}:where([data-wb-lt900]) .wbml-rail-card .wbml-rail-title{flex-basis:100%}:where([data-wb-lt900]) .wbml-rail-tip{display:none}:where([data-wb-lt900]) .wbml-rail-stats{flex:1 0 auto}:where([data-wb-lt900]) .wbml-pane{flex:0 0 auto;max-height:none}:where([data-wb-lt900]) .wbml-listpane{max-height:62vh}:where([data-wb-lt900]) .wbml-detailpane{max-height:70vh}",
      ".wbml-icon-btn{border:0;background:transparent;color:var(--wb-muted);font-size:16px;cursor:pointer;padding:2px 6px}",
      /* 插槽贡献：渲染在任务详情里，不能假设外层有 .wbml-tools 的间距 */
      ".wbml-slot-back{display:inline-flex;align-items:center;gap:5px;white-space:nowrap}",
      ".wbml-sync-status{margin:0 0 12px;padding:8px 10px;border:1px solid var(--wb-line);border-radius:8px;background:var(--wb-surface);color:var(--wb-muted);font-size:12px}",
      ".wbml-paging,.wbml-tools,.wbml-search{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbml-paging,.wbml-tools{padding:8px 12px;color:var(--wb-muted);border-top:1px solid var(--wb-line)}",
      ".wbml-search .wbml-field{flex:1;min-width:0}.wbml-input{max-width:100%;box-sizing:border-box}",
      ".wbml-detail-content{min-height:0;overflow:auto}.wbml-tools>.wbml-input{flex:1;min-width:100px}",
      ".wbml-rail input[type=checkbox]{accent-color:var(--wb-accent)}",
      ".wbml-page.is-split :is(button,input,select):focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
      ".wbml-list-row:hover:not(.on){background:color-mix(in srgb,var(--wb-accent) 7%,var(--wb-surface))}",
      ".wbml-bulk{flex:none;display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 12px;color:inherit;background:var(--wb-card);border-bottom:1px solid var(--wb-line);font-size:12px}",
      ".wbml-bulk-report{flex-basis:100%;display:flex;align-items:center;flex-wrap:wrap;gap:8px;overflow-wrap:anywhere}.wbml-bulk-report details{max-width:100%;max-height:8rem;overflow:auto}",
      ".wbml-bulk-row{display:grid;flex:none;grid-template-columns:30px minmax(0,1fr);align-items:stretch}.wbml-bulk-row>input{justify-self:center;align-self:center;accent-color:var(--wb-accent)}",
      ".wbml-bulk-row:has(>input:checked){background:color-mix(in srgb,var(--wb-accent) 9%,var(--wb-card))}",
      /* 服务商选择器 */
      ".wbml-chips{display:flex;flex-wrap:wrap;gap:6px}",
      ".wbml-chip{border:1px solid var(--wb-border);background:var(--wb-surface);color:inherit;border-radius:999px;padding:4px 12px;font-size:12px;cursor:pointer}",
      ".wbml-chip:hover{border-color:var(--wb-accent)}",
      ".wbml-chip:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbml-chip.on{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-on-accent)}",
      /* 账户表单 */
      ".wbml-acct-form{display:flex;flex-direction:column;gap:10px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface);padding:12px}",
      ".wbml-acct-head{display:flex;align-items:center;justify-content:space-between;gap:8px}",
      ".wbml-acct-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px}",
      ".wbml-acct-foot{display:flex;gap:8px;justify-content:flex-end;flex-wrap:wrap}",
      ".wbml-hint-line{margin:0;font-size:11px;line-height:1.6;color:var(--wb-muted)}",
      /* 保险箱门禁 */
      ".wbml-gate-wrap{display:flex;flex-direction:column;gap:8px}",
      ".wbml-gate{border:1px solid var(--wb-warn);border-radius:9px;padding:10px;display:flex;flex-direction:column;gap:8px;background:color-mix(in srgb, var(--wb-warn) 8%, transparent)}",
      ".wbml-gate-title{font-size:13px;font-weight:650}",
      ".wbml-gate-text{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted)}",
      ".wbml-gate-row{max-width:320px}",
      ".wbml-gate > .wbml-btn{align-self:flex-start;padding:0 14px}",
      /* 账户卡片 */
      ".wbml-cards{display:flex;flex-direction:column;gap:8px}",
      ".wbml-cards .wbml-card{display:flex;align-items:flex-start;gap:12px;flex-wrap:wrap}",
      ".wbml-card-main{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1}",
      ".wbml-card-title{font-size:13px;font-weight:650}",
      ".wbml-card-sub{font-size:12px}",
      ".wbml-card-meta{font-size:11px;color:var(--wb-muted)}",
      ".wbml-card-actions{display:flex;gap:6px;flex-wrap:wrap}",
      ".wbml-card-result{display:flex;align-items:center;gap:6px;flex:1 0 100%;font-size:12px;line-height:1.6}",
      ".wbml-acct-form > .wbml-btn{align-self:flex-start}",
      /* 基础 pill / danger 按钮用固定浅色，深色主题下自己按主题 token 重算一次 */
      ".wbml-card-result .wbml-pill.ok{background:color-mix(in srgb,var(--wb-ok) 16%,transparent);color:var(--wb-ok)}",
      ".wbml-card-result .wbml-pill.error{background:color-mix(in srgb,var(--wb-danger) 16%,transparent);color:var(--wb-danger)}",
      ".wbml-card-actions .wbml-btn.danger{color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 45%,transparent)}",
      /* 凭据选择器：触发器 + 下拉面板（面板里的列表复用共享 .wbck* 样式） */
      ".wbml-picker{position:relative;display:flex;flex-direction:column;gap:6px}",
      ".wbml-picker-trigger{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;font:inherit;font-size:13px;padding:7px 10px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface);color:inherit;cursor:pointer;text-align:left}",
      ".wbml-picker-trigger:hover:enabled{border-color:var(--wb-accent)}",
      ".wbml-picker-trigger:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbml-picker-trigger.is-set{font-weight:560}",
      ".wbml-picker-trigger.is-missing{border-color:var(--wb-warn)}",
      ".wbml-picker-trigger:disabled{opacity:.6;cursor:not-allowed}",
      ".wbml-picker-label{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbml-picker-caret{flex:none;font-size:11px;color:var(--wb-muted)}",
      ".wbml-picker-panel{margin-top:2px;padding:8px;max-height:320px;overflow:auto;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card)}",
      ".wbml-picker-foot{font-size:11px;color:var(--wb-muted);text-align:right;padding:4px 2px 0}",
      ".wbml-picker-empty{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12px;color:var(--wb-muted);padding:6px 2px 0}",
      ".wbml-picker-warn{margin:0;font-size:12px;color:var(--wb-warn)}",
      ".wbml-picker-note{margin:0;font-size:12px;line-height:1.6;color:var(--wb-muted);border:1px dashed var(--wb-border);border-radius:8px;padding:8px 10px}",
      // 配置页：分组卡片 + 行内控件，颜色全部取自主题 token。
      ".wbml-config{display:grid;gap:14px}",
      ".wbml-cfg-group{border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);padding:4px 14px}",
      ".wbml-cfg-group h3{margin:10px 0 2px;font-size:12px;font-weight:650;letter-spacing:.02em;color:var(--wb-muted);text-transform:none}",
      ".wbml-cfg-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px 16px;align-items:center;padding:11px 0;border-top:1px solid var(--wb-line)}",
      ".wbml-cfg-group h3+.wbml-cfg-row{border-top:0}",
      ".wbml-cfg-main{display:grid;gap:3px;min-width:0}",
      ".wbml-cfg-label{display:flex;align-items:center;gap:6px;font-size:13px}",
      ".wbml-cfg-badge{font-size:10px;padding:1px 6px;border-radius:999px;border:1px solid var(--wb-line);color:var(--wb-accent)}",
      ".wbml-cfg-hint{font-size:11px;line-height:1.55;color:var(--wb-muted)}",
      ".wbml-cfg-ctl{display:flex;align-items:center;justify-content:flex-end;gap:8px}",
      ".wbml-toast{position:sticky;bottom:8px;justify-self:start;font-size:12px;padding:6px 12px;border-radius:999px;border:1px solid var(--wb-line);background:var(--wb-card);box-shadow:0 6px 18px rgba(0,0,0,.08)}",
      ":where([data-wb-lt760]) .wbml-cfg-row{grid-template-columns:1fr}:where([data-wb-lt760]) .wbml-cfg-ctl{justify-content:flex-start}:where([data-wb-lt760]) .wbml-cfg-group{padding:4px 10px}",
      // 窄屏：同步按钮与搜索各自成行，提示文字单独一行，避免按钮被挤成半截。
      ":where([data-wb-lt600]) .wbml-body-tools{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:stretch}:where([data-wb-lt600]) .wbml-body-tools>.wbml-muted{grid-column:1/-1;font-size:12px;line-height:1.5}:where([data-wb-lt600]) .wbml-body-tools>.wbml-btn{width:100%;justify-content:center}:where([data-wb-lt600]) .wbml-search{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:end}:where([data-wb-lt600]) .wbml-search .wbml-field{grid-column:1/-1;min-width:0}:where([data-wb-lt600]) .wbml-search .wbml-input{width:100%}:where([data-wb-lt600]) .wbml-search>.wbml-btn{width:100%;justify-content:center}",
      // 窄档（屏 + 面板栈）：一屏只放一件事，列表与详情靠返回键切换。
      // 这些类只在 messages.cjs 的窄档分支出现，宽档像素不变。
      ".wbmlc-screen{display:flex;flex-direction:column;flex:1;min-height:0;overflow:hidden}",
      ".wbmlc-bar{display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid var(--wb-line);flex:none;background:var(--wb-surface)}",
      ".wbmlc-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:14px}",
      ".wbmlc-chip{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:var(--wb-btn-toolbar,32px);padding:0 10px;border:1px solid var(--wb-line);border-radius:999px;background:var(--wb-card);color:var(--wb-text);font:inherit;font-size:13px;cursor:pointer}",
      ".wbmlc-chip.is-on{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--wb-accent-text,#fff)}",
      ".wbmlc-icon{flex:none;display:inline-flex;align-items:center;justify-content:center;width:var(--wb-btn-icon,32px);height:var(--wb-btn-icon,32px);border:0;border-radius:8px;background:transparent;color:var(--wb-text);cursor:pointer}",
      ".wbmlc-icon:hover,.wbmlc-icon:focus-visible{background:var(--wb-surface)}",
      ".wbmlc-search{flex:1;min-width:0}",
      ".wbmlc-search .wbml-input{width:100%;min-height:var(--wb-field-h,32px)}",
      ".wbmlc-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain}",
      ".wbmlc-sheet{padding:10px 12px calc(12px + var(--wb-safe-bottom,0px))}",
      // 左栏在 sheet 里不再占固定宽度，也不再自带边框。
      ".wbmlc-sheet .wbml-rail{display:block;width:auto;flex:none;border:0;padding:0;background:transparent}"
    ]).concat(SW.styles).concat(NF.styles).concat(require_icon_label().styles).concat(require_disclosure_styles()).concat(require_panel_host().styles).join("\n");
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

// packages/addons/mail/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/mail/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    module2.exports = require_client_common()("wbml");
  }
});

// packages/addons/mail/client/ui/lock-gate.cjs
var require_lock_gate = __commonJS({
  "packages/addons/mail/client/ui/lock-gate.cjs"(exports2, module2) {
    "use strict";
    var Lock2 = require_vault_lock().create({
      prefix: "wbml",
      wrapClass: "wbml-page",
      Icon: require_icons2().ICONS.lock,
      title: { zh: "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\uFF0C\u90AE\u4EF6\u6682\u4E0D\u53EF\u67E5\u770B", en: "The vault is locked" },
      hint: {
        zh: "\u9501\u5B9A\u671F\u95F4\u4E0D\u663E\u793A\u53D1\u4EF6\u4EBA\u3001\u4E3B\u9898\u3001\u6B63\u6587\u4E0E\u9644\u4EF6\u3002\u8BF7\u5148\u5728\u300C\u4FDD\u9669\u7BB1\u300D\u9875\u89E3\u9501\uFF1B\u89E3\u9501\u540E\u672C\u9875\u4F1A\u81EA\u52A8\u6062\u590D\u3002",
        en: "Sender, subject, body and attachments stay hidden while the vault is locked. Unlock it on the Vault page and this page recovers automatically."
      }
    });
    function gate(Inner, h, React, C) {
      return function Guarded(props) {
        var guard = Lock2.use({ React, api: props.api, C });
        if (guard.locked) return h(Lock2.Panel, { h, C, lang: props.lang, error: guard.error });
        return h(Inner, props);
      };
    }
    module2.exports = { lock: Lock2, gate };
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

// packages/addons/mail/client/views/slot-back-to-message.cjs
var require_slot_back_to_message = __commonJS({
  "packages/addons/mail/client/views/slot-back-to-message.cjs"(exports2, module2) {
    "use strict";
    module2.exports = function(deps) {
      var React = deps.React;
      var h = deps.h || React.createElement;
      var C = deps.C;
      var Icon2 = deps.Icon;
      var REF = /wb-mail:([A-Za-z0-9_.:-]+)/;
      return function MailBackToMessage(props) {
        var item = props.item;
        if (!item || item.kind !== "task") return null;
        var m = REF.exec(String(item.description || ""));
        if (!m) return null;
        var messageId = m[1];
        var en = props.lang === "en";
        return h(
          C.Btn,
          {
            h,
            kind: "ghost",
            onClick: function(e) {
              if (e && e.stopPropagation) e.stopPropagation();
              props.onNavigate("messages", { messageId });
            }
          },
          h(
            "span",
            { className: "wbml-slot-back", title: en ? "Back to the message this task came from" : "\u56DE\u5230\u521B\u5EFA\u8FD9\u6761\u4EFB\u52A1\u7684\u90AE\u4EF6" },
            h(Icon2, { name: "mail" }),
            en ? "Original mail" : "\u539F\u90AE\u4EF6"
          )
        );
      };
    };
  }
});

// packages/addons/mail/client/ui/attachments.cjs
var require_attachments = __commonJS({
  "packages/addons/mail/client/ui/attachments.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    function size(n) {
      return n >= 1048576 ? (n / 1048576).toFixed(1) + " MiB" : n >= 1024 ? Math.ceil(n / 1024) + " KiB" : n + " B";
    }
    function save(file) {
      var binary = atob(file.base64), bytes = Uint8Array.from(binary, function(c) {
        return c.charCodeAt(0);
      });
      if (bytes.length !== file.size) throw new Error("\u9644\u4EF6\u4F20\u8F93\u4E0D\u5B8C\u6574\uFF0C\u8BF7\u91CD\u8BD5");
      var url = URL.createObjectURL(new Blob([bytes], { type: "application/octet-stream" }));
      var a = document.createElement("a");
      try {
        a.href = url;
        a.download = String(file.filename || "\u9644\u4EF6").split(/[\\/]/).pop().replace(/[\u0000-\u001f\u007f<>:"|?*\u202a-\u202e\u2066-\u2069]/g, "_").replace(/^[. ]+|[. ]+$/g, "") || "\u9644\u4EF6";
        document.body.appendChild(a);
        a.click();
      } finally {
        a.remove();
        setTimeout(function() {
          URL.revokeObjectURL(url);
        }, 3e4);
      }
    }
    module2.exports = function Attachments(props) {
      var h = props.h, items = props.items || [];
      var busy = props.React.useState(""), error = props.React.useState("");
      if (!items.length) return null;
      async function download(item) {
        busy[1](item.id);
        error[1]("");
        try {
          save(await C.call(props.api, "mail.attachmentDownload", { id: item.id }));
        } catch (e) {
          error[1](C.errText(e));
        } finally {
          busy[1]("");
        }
      }
      return h(
        "div",
        { className: "wbml-attach" },
        h("strong", { className: "wbml-attach-title" }, "\u9644\u4EF6\uFF08" + items.length + "\uFF09"),
        h("div", { className: "wbml-attach-list" }, items.map(function(item) {
          return h(
            "div",
            { className: "wbml-row", key: item.id },
            h("span", { title: item.mime }, item.filename + " \xB7 " + (item.section ? "\u4F20\u8F93 " : "") + size(item.size)),
            h(C.Btn, { h, disabled: !!busy[0] || props.localOnly || !item.section, onClick: function() {
              download(item);
            } }, props.localOnly ? "\u4EC5\u9644\u4EF6\u4FE1\u606F" : !item.section ? "\u8BF7\u91CD\u65B0\u4E0B\u8F7D\u6B63\u6587" : busy[0] === item.id ? "\u4E0B\u8F7D\u4E2D\u2026" : "\u4FDD\u5B58\u9644\u4EF6")
          );
        })),
        h(C.Notice, { h, kind: "error", text: error[0] })
      );
    };
  }
});

// packages/addons/mail/client/ui/compose-model.cjs
var require_compose_model = __commonJS({
  "packages/addons/mail/client/ui/compose-model.cjs"(exports2, module2) {
    "use strict";
    var labels = { new: "\u5199\u4FE1", reply: "\u56DE\u590D", replyAll: "\u5168\u90E8\u56DE\u590D", forward: "\u8F6C\u53D1" };
    function addresses(value, strict) {
      const out = [];
      let token = "", quoted = false, angle = false, escaped = false;
      function add() {
        const s = token.trim();
        token = "";
        if (!s) return;
        const hit = /<([^<>]+)>$/.exec(s);
        const addr = (hit ? hit[1] : s).trim();
        if (!/^[^\s<>,;@\x00-\x1f]+@[^\s<>,;@\x00-\x1f]+$/.test(addr)) {
          if (strict) throw new Error("\u90AE\u7BB1\u5730\u5740\u683C\u5F0F\u65E0\u6548\uFF1A" + s);
          return;
        }
        out.push(addr);
      }
      for (const c of String(value || "")) {
        if (!quoted && !angle && /[,，;；\n]/.test(c)) {
          add();
          continue;
        }
        token += c;
        if (escaped) {
          escaped = false;
          continue;
        }
        if (quoted && c === "\\") escaped = true;
        else if (c === '"') quoted = !quoted;
        else if (!quoted && c === "<") angle = true;
        else if (!quoted && c === ">") angle = false;
      }
      add();
      return out;
    }
    function unique(list, seen) {
      return list.filter((a) => {
        const key = a.toLowerCase();
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }
    function initial(mode, m, body, accounts) {
      if (!m) return { key: "new", mode: "new", originId: "", accountId: "", to: "", cc: "", subject: "", text: "" };
      const self = new Set(accounts.map((a) => a.email.toLowerCase()));
      const seen = new Set(self);
      const senders = addresses(m.from);
      const fromSelf = senders.length && senders.every((a) => self.has(a.toLowerCase()));
      const forward = mode === "forward";
      const replyTo = addresses(m.replyTo);
      const primary = fromSelf ? addresses(m.to) : replyTo.length ? replyTo : senders;
      const to = forward ? [] : unique(mode === "replyAll" ? primary.concat(addresses(m.to)) : primary, seen);
      const cc = mode === "replyAll" ? unique(addresses(m.cc), seen) : [];
      const prefix = forward ? "Fwd:" : "Re:";
      const subject = m.subject || "";
      return {
        key: mode + ":" + m.id,
        accountId: m.accountId,
        originId: m.id,
        mode,
        to: to.join(", "),
        cc: cc.join(", "),
        subject: (forward ? /^(fwd?|转发):/i : /^(re|回复):/i).test(subject) ? subject : prefix + " " + subject,
        text: forward ? "\n\n---------- \u8F6C\u53D1\u90AE\u4EF6 ----------\n\u53D1\u4EF6\u4EBA\uFF1A" + m.from + "\n\u6536\u4EF6\u4EBA\uFF1A" + m.to + "\n\u4E3B\u9898\uFF1A" + subject + "\n\n" + body : ""
      };
    }
    module2.exports = { labels, addresses, unique, initial };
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

// packages/addons/mail/client/ui/send-attachments.cjs
var require_send_attachments = __commonJS({
  "packages/addons/mail/client/ui/send-attachments.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var maxBytes = 8 * 1024 * 1024;
    function fits(local, selected) {
      return local.length + selected.length <= 10 && local.concat(selected).reduce((n, file) => n + (Number(file.size) || 0), 0) <= maxBytes;
    }
    function readFile(file) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = reader.onabort = () => reject(new Error("\u65E0\u6CD5\u8BFB\u53D6\u9644\u4EF6\uFF1A" + file.name));
        reader.onload = () => {
          const result = String(reader.result || "");
          const marker = result.indexOf(",");
          if (marker < 0) return reject(new Error("\u65E0\u6CD5\u8BFB\u53D6\u9644\u4EF6\uFF1A" + file.name));
          resolve({ filename: file.name, mime: file.type, secretBase64: result.slice(marker + 1) });
        };
        reader.readAsDataURL(file);
      });
    }
    function useAttachments(R, api, value, original) {
      const [files, setFiles] = R.useState([]), [ids, setIds] = R.useState([]), [error, setError] = R.useState("");
      const origin = value?.mode === "forward" ? value.originId : "";
      const [remote, setRemote] = R.useState({});
      R.useEffect(() => {
        if (!origin || original) return;
        let active = true;
        C.call(api, "mail.messageGet", { id: origin }).then((data) => {
          if (active) setRemote({ data });
        }, (e) => {
          if (active) setRemote({ error: C.errText(e) });
        });
        return () => {
          active = false;
        };
      }, [origin, original, api]);
      const available = origin ? (original || remote.data?.attachments || []).filter((f) => f.section) : [];
      const chosen = available.filter((f) => ids.includes(f.id));
      const limit = "\u9644\u4EF6\u5408\u8BA1\u6700\u591A 10 \u4E2A\u30018 MiB";
      return {
        async read() {
          if (chosen.length !== ids.length) throw new Error("\u9009\u4E2D\u7684\u539F\u9644\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9");
          if (!fits(files, chosen)) throw new Error(limit);
          return { uploads: await Promise.all(files.map(readFile)), originalAttachmentIds: ids };
        },
        render(h, busy) {
          return h(
            "section",
            null,
            h(C.Field, { h, label: "\u6DFB\u52A0\u672C\u673A\u9644\u4EF6", hint: limit }, h("input", { type: "file", multiple: true, disabled: busy, onChange: (e) => {
              const next = files.concat(Array.from(e.target.files || []));
              e.target.value = "";
              if (fits(next, chosen)) {
                setFiles(next);
                setError("");
              } else setError(limit);
            } })),
            files.map((file, i) => h("div", { key: i, className: "wbml-actions" }, h("span", null, file.name), h(C.Btn, { h, disabled: busy, "aria-label": "\u79FB\u9664 " + file.name, onClick: () => {
              setFiles(files.filter((_, j) => j !== i));
              setError("");
            } }, "\u79FB\u9664"))),
            origin && available.length ? h("fieldset", { disabled: busy }, h("legend", null, "\u968F\u4FE1\u8F6C\u53D1\u7684\u539F\u9644\u4EF6"), available.map((f) => h("div", { key: f.id }, h("label", null, h("input", { type: "checkbox", checked: ids.includes(f.id), onChange: (e) => {
              if (!e.target.checked) {
                setIds(ids.filter((id) => id !== f.id));
                setError("");
              } else if (fits(files, chosen.concat(f))) {
                setIds(ids.concat(f.id));
                setError("");
              } else setError(limit);
            } }), " " + f.filename)))) : null,
            h(C.Notice, { h, kind: "error", text: error || (origin && remote.error ? "\u65E0\u6CD5\u8BFB\u53D6\u539F\u4FE1\u9644\u4EF6\uFF1A" + remote.error : "") })
          );
        }
      };
    }
    module2.exports = useAttachments;
  }
});

// packages/addons/mail/client/ui/delivery-log.cjs
var require_delivery_log = __commonJS({
  "packages/addons/mail/client/ui/delivery-log.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var labels = { sending: "\u6B63\u5728\u53D1\u9001", accepted: "\u670D\u52A1\u5668\u5DF2\u63A5\u6536\uFF0C\u5C1A\u672A\u7559\u6863", archived: "\u5DF2\u53D1\u9001\u5E76\u7559\u6863", rejected: "\u670D\u52A1\u5668\u660E\u786E\u62D2\u6536", not_sent: "\u672A\u63D0\u4EA4\u5230\u670D\u52A1\u5668", unknown: "\u6295\u9012\u7ED3\u679C\u672A\u77E5\uFF0C\u8BF7\u6838\u5BF9\u90AE\u7BB1\uFF0C\u52FF\u91CD\u53D1" };
    function DeliveryLog({ h, React: R, api, refreshKey }) {
      const rows = C.useLoad(R, api, "mail.deliveryList", {}, [refreshKey]);
      const [busy, setBusy] = R.useState(""), [error, setError] = R.useState("");
      async function archive(id) {
        setBusy(id);
        setError("");
        try {
          await C.call(api, "mail.deliveryArchive", { id });
          rows.refresh();
        } catch (e) {
          setError(C.errText(e));
        } finally {
          setBusy("");
        }
      }
      return h(
        "details",
        { className: "wbml-card" },
        h("summary", null, "\u6295\u9012\u8BB0\u5F55"),
        h(C.Notice, { h, kind: "error", text: error || rows.error }),
        rows.loading ? h("p", { role: "status" }, "\u8BFB\u53D6\u4E2D\u2026") : rows.data?.items.length === 0 ? h("p", null, "\u6CA1\u6709\u5F85\u5904\u7406\u7684\u6295\u9012\u8BB0\u5F55") : null,
        (rows.data?.items || []).map((r) => h(
          "div",
          { key: r.id, className: "wbml-actions" },
          h("span", null, (r.subject || "(\u65E0\u4E3B\u9898)") + " \xB7 " + (labels[r.status] || r.status)),
          h("small", null, r.messageId),
          r.status === "accepted" ? h(C.Btn, { h, disabled: !!busy, onClick: () => archive(r.id) }, "\u8865\u8BB0\u672C\u5730\u5DF2\u53D1\u9001") : null
        ))
      );
    }
    module2.exports = { DeliveryLog, labels };
  }
});

// packages/addons/mail/client/views/compose.cjs
var require_compose = __commonJS({
  "packages/addons/mail/client/views/compose.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var C = require_common();
    var M = require_compose_model();
    var useAttachments = require_send_attachments();
    var { DeliveryLog, labels } = require_delivery_log();
    var writes = /* @__PURE__ */ new Map();
    function queued(key, operation) {
      const prev = writes.get(key) || Promise.resolve();
      const next = prev.catch(() => {
      }).then(operation);
      writes.set(key, next);
      next.finally(() => {
        if (writes.get(key) === next) writes.delete(key);
      }).catch(() => {
      });
      return next;
    }
    function Editor(p) {
      const { h, React: R, api, draftKey: key, accounts } = p;
      const [value, setValue] = R.useState(null), [notice, setNotice] = R.useState("");
      const [busy, setBusy] = R.useState(false), [status, setStatus] = R.useState("");
      const attachments = useAttachments(R, api, value, p.originalAttachments);
      const latest = R.useRef(null), pending = R.useRef(null), timer = R.useRef(null), revision = R.useRef(0), locked = R.useRef(false), alive = R.useRef(false);
      function flush() {
        clearTimeout(timer.current);
        const draft = pending.current;
        if (!draft) return writes.get(key) || Promise.resolve();
        pending.current = null;
        const rev = revision.current;
        return queued(key, () => C.call(api, "mail.draftSave", draft)).then(() => {
          if (alive.current && revision.current === rev) setStatus("\u8349\u7A3F\u5DF2\u4FDD\u5B58");
        }, (e) => {
          if (revision.current === rev) {
            pending.current = draft;
            if (alive.current) setStatus("\u8349\u7A3F\u672A\u4FDD\u5B58\uFF1A" + C.errText(e));
          }
          throw e;
        });
      }
      R.useEffect(() => {
        let current = true;
        alive.current = true;
        (writes.get(key) || Promise.resolve()).catch(() => {
        }).then(() => C.call(api, "mail.draftGet", { key })).then((r) => {
          if (!current) return;
          latest.current = r.draft || p.initial;
          setValue(latest.current);
          if (!latest.current) setNotice("\u8349\u7A3F\u5DF2\u4E0D\u5B58\u5728");
        }).catch((e) => {
          if (current) setNotice("\u8349\u7A3F\u8BFB\u53D6\u5931\u8D25\uFF1A" + C.errText(e));
        });
        const onHide = () => {
          flush().catch(() => {
          });
        };
        if (typeof window !== "undefined") window.addEventListener("pagehide", onHide);
        return () => {
          current = false;
          alive.current = false;
          if (typeof window !== "undefined") window.removeEventListener("pagehide", onHide);
          onHide();
        };
      }, [key]);
      function change(field2, v) {
        if (locked.current) return;
        const next = Object.assign({}, latest.current, { [field2]: v });
        latest.current = next;
        pending.current = next;
        revision.current++;
        setValue(next);
        setStatus("\u6B63\u5728\u4FDD\u5B58\u8349\u7A3F\u2026");
        clearTimeout(timer.current);
        timer.current = setTimeout(() => flush().catch(() => {
        }), 350);
      }
      async function send() {
        if (locked.current) return;
        let terminal = false;
        locked.current = true;
        setBusy(true);
        setNotice("");
        try {
          const d = latest.current;
          const seen = /* @__PURE__ */ new Set();
          const to = M.unique(M.addresses(d.to, true), seen), cc = M.unique(M.addresses(d.cc, true), seen);
          if (!d.accountId || !to.length) throw new Error("\u8BF7\u9009\u62E9\u8D26\u6237\u5E76\u586B\u5199\u6536\u4EF6\u4EBA");
          await flush();
          const files = await attachments.read();
          let r;
          try {
            r = await C.call(api, "mail.composeSend", { accountId: d.accountId, to, cc, subject: d.subject, text: d.text, mode: d.mode, originId: d.originId, ...files });
          } catch (e) {
            throw new Error(C.errText(e) + "\uFF1B\u672A\u53D6\u5F97\u6295\u9012\u7ED3\u679C\u65F6\u8BF7\u5148\u6838\u5BF9\u6295\u9012\u8BB0\u5F55");
          }
          p.onDelivery?.();
          if (!r.sent && r.status !== "unknown") throw new Error((labels[r.status] || "\u53D1\u9001\u5931\u8D25") + "\uFF1A" + (r.reason || ""));
          terminal = true;
          await queued(key, () => C.call(api, "mail.draftDelete", { key }));
          p.onSent(labels[r.status]);
        } catch (e) {
          if (alive.current) setNotice((terminal ? "\u672C\u6B21\u6295\u9012\u8BF7\u52FF\u91CD\u53D1\uFF0C\u4F46\u672A\u80FD\u6E05\u7406\u8349\u7A3F\uFF1A" : "") + C.errText(e));
        } finally {
          if (!terminal) {
            locked.current = false;
            if (alive.current) setBusy(false);
          }
        }
      }
      const field = (name, label, area) => h(C.Field, { h, label }, h(area ? "textarea" : "input", { className: "wbml-input", value: value[name], rows: area ? 8 : void 0, disabled: busy, onChange: (e) => change(name, e.target.value) }));
      if (!value) return h("p", { role: "status" }, notice || "\u6B63\u5728\u8BFB\u53D6\u8349\u7A3F\u2026");
      return h(
        "div",
        { className: "wbml-card" },
        h("strong", null, M.labels[value.mode]),
        h(C.Field, { h, label: "\u53D1\u4EF6\u8D26\u6237" }, h(DS.Select, { className: "wbml-input", value: value.accountId, disabled: busy || value.mode !== "new", onChange: (e) => change("accountId", e.target.value) }, h("option", { value: "" }, "\u8BF7\u9009\u62E9"), accounts.map((a) => h("option", { key: a.id, value: a.id }, a.name + " <" + a.email + ">")))),
        field("to", "\u6536\u4EF6\u4EBA"),
        field("cc", "\u6284\u9001"),
        field("subject", "\u4E3B\u9898"),
        field("text", "\u6B63\u6587", true),
        attachments.render(h, busy),
        h(C.Notice, { h, kind: "error", text: notice }),
        h(
          "div",
          { className: "wbml-actions" },
          h(C.Btn, { h, kind: "primary", disabled: busy, onClick: send }, busy ? "\u5904\u7406\u4E2D\u2026" : "\u53D1\u9001"),
          h(C.Btn, { h, disabled: busy || !pending.current, onClick: () => flush().catch(() => {
          }) }, "\u4FDD\u5B58\u8349\u7A3F"),
          h("span", { role: "status" }, status)
        )
      );
    }
    function Compose(p) {
      const { h, React: R, api } = p;
      const accounts = C.useLoad(R, api, "mail.accountList", {}, []), drafts = C.useLoad(R, api, "mail.draftList", {}, []);
      const [deliveryRev, refreshDelivery] = R.useState(0);
      const [key, setKey] = R.useState("new"), [reset, setReset] = R.useState(0), [message, setMessage] = R.useState("");
      return h(
        "div",
        { className: "wbml-page" },
        h("h2", null, "\u5199\u4FE1"),
        h(C.Notice, { h, kind: "ok", text: message }),
        h(DeliveryLog, { h, React: R, api, refreshKey: deliveryRev }),
        h(C.Notice, { h, kind: "error", text: accounts.error || drafts.error }),
        h(C.Field, { h, label: "\u672C\u5730\u8349\u7A3F" }, h(DS.Select, { className: "wbml-input", value: key, onChange: (e) => {
          setKey(e.target.value);
          setMessage("");
        } }, h("option", { value: "new" }, "\u65B0\u90AE\u4EF6\u8349\u7A3F"), (drafts.data && drafts.data.items || []).filter((d) => d.key !== "new").map((d) => h("option", { key: d.key, value: d.key }, M.labels[d.mode] + " \xB7 " + (d.subject || "(\u65E0\u4E3B\u9898)"))))),
        h(Editor, Object.assign({}, p, { key: key + ":" + reset, draftKey: key, initial: key === "new" ? M.initial() : null, accounts: accounts.data && accounts.data.items || [], onDelivery: () => refreshDelivery((n) => n + 1), onSent: (outcome) => {
          setMessage(outcome);
          setKey("new");
          setReset((n) => n + 1);
          drafts.refresh();
        } }))
      );
    }
    module2.exports = Compose;
    module2.exports.Editor = Editor;
  }
});

// packages/addons/mail/client/ui/reply-tools.cjs
var require_reply_tools = __commonJS({
  "packages/addons/mail/client/ui/reply-tools.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var M = require_compose_model();
    var Editor = require_compose().Editor;
    var iconLabel = require_icon_label();
    var GLYPHS2 = require_icons2().ICONS;
    var icons = { reply: GLYPHS2.reply, replyAll: GLYPHS2["reply-all"], forward: GLYPHS2.forward };
    module2.exports = function ReplyTools(p) {
      const { React: R, h, api, message: m } = p;
      const accounts = C.useLoad(R, api, "mail.accountList", {}, []);
      const [mode, setMode] = R.useState(""), [sent, setSent] = R.useState("");
      const rows = accounts.data && accounts.data.items || [];
      const owner = rows.some((a) => a.id === m.accountId);
      const initial = mode && M.initial(mode, m, p.body || "", rows);
      return h(
        "section",
        null,
        h("div", { className: "wbml-actions" }, Object.keys(icons).map((v) => h(C.Btn, { key: v, h, disabled: !owner || v === "forward" && !p.bodyReady, onClick: () => {
          setSent("");
          setMode(v);
        } }, iconLabel(h, icons[v], M.labels[v]))), mode ? h(C.Btn, { h, onClick: () => setMode("") }, "\u6536\u8D77\u8349\u7A3F") : null),
        h(C.Notice, { h, kind: "error", text: accounts.error }),
        h(C.Notice, { h, kind: "ok", text: sent }),
        initial ? h(Editor, Object.assign({}, p, { key: initial.key, draftKey: initial.key, initial, accounts: rows, onSent: (outcome) => {
          setMode("");
          setSent(outcome);
        } })) : null
      );
    };
  }
});

// packages/addons/mail/client/ui/mail-html.cjs
var require_mail_html = __commonJS({
  "packages/addons/mail/client/ui/mail-html.cjs"(exports2, module2) {
    "use strict";
    var C = require_common();
    var SKIP_CONTENT = ["script", "iframe", "object", "applet", "svg", "math", "template", "noscript", "canvas", "audio", "video", "form", "select", "textarea", "button"];
    var SKIP_VOID = ["input", "embed", "keygen"];
    var VOID_DROP = ["link", "meta", "base", "frame", "frameset", "area", "source", "track", "col", "colgroup"];
    var VOID_KEEP = ["br", "hr", "img", "wbr"];
    var PLACEHOLDER = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";
    var MAX_INLINE_BYTES = 8 * 1024 * 1024;
    var TOKEN = /<!--[\s\S]*?-->|<![^>]*>|<\?[^>]*\?>|<\/?([a-zA-Z][a-zA-Z0-9]*)((?:[^>"']|"[^"]*"|'[^']*')*?)\/?>/g;
    var ATTR = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*("([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g;
    function attrValue(m) {
      return m[3] != null ? m[3] : m[4] != null ? m[4] : m[5] != null ? m[5] : "";
    }
    function isHttp(url) {
      return /^\s*(?:https?|\/\/)/i.test(url);
    }
    function safeUrl(url, kind) {
      var v = String(url || "").replace(/[\u0000-\u001f\u007f]/g, "").trim();
      if (!v) return "";
      if (/^javascript:/i.test(v) || /^data:/i.test(v) && !/^data:image\//i.test(v) && kind !== "href") return "";
      if (/^(?:https?:|mailto:)/i.test(v)) return v;
      if (/^cid:/i.test(v)) return v;
      if (/^data:image\//i.test(v)) return v;
      if (/^\.{0,2}\//.test(v) || /^#/.test(v)) return "";
      return "";
    }
    function cssSafe(css, allowRemote) {
      var out = String(css || "").replace(/expression\s*\(/gi, "").replace(/behavior\s*:/gi, "").replace(/url\s*\(\s*['"]?\s*(?:javascript|vbscript|data:text\/html)[^)]*\)/gi, "none");
      if (!allowRemote) out = out.replace(/url\s*\(\s*['"]?(?:https?:)?\/\/[^)]*\)/gi, "none");
      return out;
    }
    function matchBrace(css, open) {
      var depth = 0, quote = "", i;
      for (i = open; i < css.length; i += 1) {
        var ch = css[i];
        if (quote) {
          if (ch === "\\") i += 1;
          else if (ch === quote) quote = "";
          continue;
        }
        if (ch === "/" && css[i + 1] === "*") {
          var end = css.indexOf("*/", i + 2);
          i = end < 0 ? css.length : end + 1;
          continue;
        }
        if (ch === '"' || ch === "'") {
          quote = ch;
          continue;
        }
        if (ch === "{") depth += 1;
        else if (ch === "}") {
          depth -= 1;
          if (!depth) return i;
        }
      }
      return -1;
    }
    function rewriteScheme(css, scheme) {
      var out = "", rest = String(css || ""), re = /@media\s*([^{]*prefers-color-scheme[^{]*)\{/gi, m;
      re.lastIndex = 0;
      while (m = re.exec(rest)) {
        var open = re.lastIndex - 1, close = matchBrace(rest, open);
        if (close < 0) break;
        var query = m[1].toLowerCase(), body = rest.slice(open + 1, close);
        var wants = query.indexOf("dark") >= 0 && query.indexOf("light") < 0 ? "dark" : query.indexOf("light") >= 0 && query.indexOf("dark") < 0 ? "light" : "";
        var keep = wants ? wants === scheme : true;
        out += rest.slice(0, m.index) + (keep ? rewriteScheme(body, scheme) : "");
        rest = rest.slice(close + 1);
        re.lastIndex = 0;
      }
      return out + rest;
    }
    function cleanStyleBlocks(html, allowRemote, scheme) {
      return String(html).replace(/(<style\b[^>]*>)([\s\S]*?)(<\/style>)/gi, function(all, open, body, close) {
        var css = body.replace(/@import[^;]*;?/gi, "");
        if (scheme) css = rewriteScheme(css, scheme);
        return open + cssSafe(css, allowRemote) + close;
      });
    }
    function sanitize(html, opts) {
      var allowRemote = !!(opts && opts.allowRemote);
      var src = cleanStyleBlocks(String(html == null ? "" : html), allowRemote, opts && opts.scheme);
      var out = [], remoteCount = 0, cidIds = [], last = 0, m, skipUntil = null;
      TOKEN.lastIndex = 0;
      while (m = TOKEN.exec(src)) {
        if (!skipUntil) out.push(src.slice(last, m.index));
        last = m.index + m[0].length;
        if (m[0].slice(0, 4) === "<!--" || m[0].slice(0, 2) === "<!") continue;
        var name = String(m[1] || "").toLowerCase(), closing = m[0].charAt(1) === "/", attrs = m[2] || "";
        if (!name) continue;
        if (skipUntil) {
          if (closing && name === skipUntil) skipUntil = null;
          continue;
        }
        if (!closing && SKIP_VOID.indexOf(name) >= 0) continue;
        if (!closing && SKIP_CONTENT.indexOf(name) >= 0) {
          skipUntil = /\/>$/.test(m[0]) ? null : name;
          continue;
        }
        if (VOID_DROP.indexOf(name) >= 0) continue;
        if (closing) {
          out.push("</" + name + ">");
          continue;
        }
        var keep = [];
        ATTR.lastIndex = 0;
        var a;
        while (a = ATTR.exec(attrs)) {
          var attr = a[1].toLowerCase(), value = attrValue(a);
          if (!attr || attr.slice(0, 2) === "on") continue;
          if (attr === "srcset") continue;
          if (attr === "style") {
            value = cssSafe(value, allowRemote);
            if (value) keep.push('style="' + escapeAttr(value) + '"');
            continue;
          }
          if (attr === "href") {
            value = safeUrl(value, "href");
            if (!value) continue;
            keep.push('href="' + escapeAttr(value) + '"');
            continue;
          }
          if (attr === "src") {
            if (/^cid:/i.test(value)) {
              var cid = value.slice(4).replace(/^<|>$/g, "").toLowerCase();
              if (cid && cidIds.indexOf(cid) < 0) cidIds.push(cid);
              keep.push('src="cid:' + escapeAttr(cid) + '"');
              continue;
            }
            value = safeUrl(value, "src");
            if (!value) continue;
            if (isHttp(value)) {
              remoteCount++;
              if (!allowRemote) value = PLACEHOLDER;
            }
            keep.push('src="' + escapeAttr(value) + '"');
            continue;
          }
          if (attr === "background" || attr === "poster" || attr === "data") continue;
          if (attr === "class" || attr === "id" || attr === "width" || attr === "height" || attr === "alt" || attr === "title" || attr === "colspan" || attr === "rowspan" || attr === "align" || attr === "valign" || attr === "dir" || attr === "lang" || attr === "border" || attr === "cellpadding" || attr === "cellspacing" || attr === "bgcolor") {
            keep.push(attr + '="' + escapeAttr(value) + '"');
          }
        }
        var tagName = name === "a" ? 'a target="_blank" rel="noopener noreferrer nofollow"' : name;
        var tail = VOID_KEEP.indexOf(name) >= 0 ? " />" : ">";
        out.push("<" + tagName + (keep.length ? " " + keep.join(" ") : "") + tail);
      }
      out.push(src.slice(last));
      return { html: out.join(""), remoteCount, cidIds };
    }
    function escapeAttr(v) {
      return String(v).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function replaceCid(html, cidMap) {
      return String(html || "").replace(/(src\s*=\s*["'])cid:([^"']*)(["'])/gi, function(all, open, cid, close) {
        var key = String(cid).toLowerCase(), url = cidMap && cidMap[key];
        return open + (url || PLACEHOLDER) + close;
      });
    }
    function parseColor(value) {
      var v = String(value || "").trim().toLowerCase();
      var m = /^#([0-9a-f]{3})$/.exec(v);
      if (m) return [0, 1, 2].map(function(i) {
        return parseInt(m[1][i] + m[1][i], 16);
      });
      m = /^#([0-9a-f]{6})$/.exec(v);
      if (m) return [0, 1, 2].map(function(i) {
        return parseInt(m[1].slice(i * 2, i * 2 + 2), 16);
      });
      m = /^rgba?\(([^)]*)\)$/.exec(v);
      if (m) {
        var parts = m[1].split(/[,\s/]+/).filter(Boolean).map(Number);
        if (parts.length >= 3 && parts.every(function(n) {
          return isFinite(n);
        })) return parts.slice(0, 3).map(function(n) {
          return Math.max(0, Math.min(255, Math.round(n)));
        });
      }
      return null;
    }
    function luminance(rgb) {
      if (!rgb) return 0.5;
      var channel = function(n) {
        var c = n / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * channel(rgb[0]) + 0.7152 * channel(rgb[1]) + 0.0722 * channel(rgb[2]);
    }
    function luminanceOf(color) {
      return luminance(parseColor(color));
    }
    var PAPER = { light: { paper: "white", ink: "#1f2328" }, dark: { paper: "#16181d", ink: "#e6e8ec" } };
    function inkFor(color) {
      return luminanceOf(color) < 0.5 ? PAPER.dark.ink : PAPER.light.ink;
    }
    function detectPaper(html, theme) {
      var source = String(html == null ? "" : html), re = /<(html|body|table|div)\b([^>]*)>/gi, m;
      while (m = re.exec(source)) {
        var attrs = m[2] || "";
        var raw = (/bgcolor\s*=\s*["']?([^"'\s>]+)/i.exec(attrs) || []).pop() || (/background-color\s*:\s*([^;"'}]+)/i.exec(attrs) || []).pop() || (/(?:^|[;"'\s])background\s*:\s*([^;"'}]+)/i.exec(attrs) || []).pop();
        var rgb = raw ? parseColor(raw) : null;
        if (!rgb) continue;
        var l = luminance(rgb);
        if (l >= 0.55) return { kind: "light", paper: PAPER.light.paper, ink: PAPER.light.ink };
        if (l <= 0.28) return { kind: "dark", paper: PAPER.dark.paper, ink: PAPER.dark.ink };
      }
      return { kind: "unknown", paper: theme && theme.paper || PAPER.light.paper, ink: theme && theme.ink || PAPER.light.ink };
    }
    function themeVars() {
      if (typeof document === "undefined" || !document.documentElement) return {};
      var cs = typeof getComputedStyle === "function" ? getComputedStyle(document.documentElement) : null;
      var root = document.querySelector ? document.querySelector(".wb-root") : null;
      var rs = root && typeof getComputedStyle === "function" ? getComputedStyle(root) : null;
      var pick = function(name, fallback) {
        var v = cs && cs.getPropertyValue(name) || rs && rs.getPropertyValue(name) || "";
        return String(v).trim() || fallback;
      };
      return {
        paper: pick("--wb-surface", "white"),
        line: pick("--wb-line", "#e5e7eb"),
        link: pick("--wb-accent", "#0a66c2"),
        ink: rs && String(rs.color || "").trim() || cs && String(cs.color || "").trim() || "#1f2328"
      };
    }
    function buildDoc(html, opts) {
      var allowRemote = !!(opts && opts.allowRemote), theme = opts && opts.theme || {};
      var csp = "default-src 'none'; img-src data:" + (allowRemote ? " https: http:" : "") + "; style-src 'unsafe-inline'; font-src data:; media-src 'none'; object-src 'none'; frame-src 'none'; base-uri 'none'; form-action 'none'";
      var source = String(html || "");
      var scheme = opts && opts.scheme || (luminanceOf(theme.paper) < 0.5 ? "dark" : "light");
      var mode = (opts && opts.mode) === "app" ? "app" : "original";
      var detected = detectPaper(source, theme);
      var follow = mode === "app" || detected.kind === "unknown";
      var paper = follow ? theme.paper || PAPER.light.paper : detected.paper;
      var ink = follow ? inkFor(paper) : detected.ink;
      var link = theme.link || "#0a66c2", line = follow ? theme.line || "#e5e7eb" : "rgba(0,0,0,.12)";
      var tone = luminanceOf(paper) < 0.5 ? "dark" : "light";
      return '<!doctype html><html class="wbml-' + scheme + '"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="' + csp + '"><style>html{color-scheme:' + tone + '}html,body{margin:0;padding:0}body{padding:2px;font:13px/1.65 -apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Hiragino Sans GB","Microsoft YaHei",sans-serif;color:' + ink + ";background:" + paper + ";overflow-x:hidden;word-break:break-word;overflow-wrap:anywhere}img{max-width:100%;height:auto}a{color:" + link + "}table{max-width:100%;border-collapse:collapse}td,th{vertical-align:top}pre{white-space:pre-wrap;overflow-wrap:anywhere}blockquote{margin:0 0 0 12px;padding-left:10px;border-left:2px solid " + line + ";color:inherit}</style></head><body>" + source + "</body></html>";
    }
    var modeByMail = {};
    function initialMode(props) {
      var key = String(props.mailId || "");
      if (modeByMail[key]) return modeByMail[key];
      return props.mailTheme === "app" ? "app" : "original";
    }
    module2.exports = function MailHtml(props) {
      var h = props.h, React = props.React, api = props.api;
      var allowDefault = props.remoteDefault !== false;
      var expanded = React.useState(allowDefault);
      var images = React.useState({});
      var frame = React.useRef(null);
      var theme = React.useMemo(themeVars, []);
      var scheme = luminanceOf(theme.paper) < 0.5 ? "dark" : "light";
      var mode = React.useState(function() {
        return initialMode(props);
      });
      var meta = React.useMemo(function() {
        return sanitize(props.html, { allowRemote: expanded[0], scheme });
      }, [props.html, expanded[0], scheme]);
      var byCid = React.useMemo(function() {
        var map = {};
        (props.attachments || []).forEach(function(a) {
          if (a && a.contentId) map[String(a.contentId).toLowerCase()] = a;
          else if (a && a.content_id) map[String(a.content_id).toLowerCase()] = a;
        });
        return map;
      }, [props.attachments]);
      var hasRemote = React.useMemo(function() {
        return sanitize(props.html, { allowRemote: true, scheme }).remoteCount;
      }, [props.html, scheme]);
      React.useEffect(function() {
        if (!api) return;
        var alive = true, want = [];
        meta.cidIds.forEach(function(cid) {
          var item = byCid[cid];
          if (!item || images[0][cid] || want.some(function(w) {
            return w.cid === cid;
          })) return;
          if (item.size > MAX_INLINE_BYTES) return;
          want.push({ cid, item });
        });
        if (!want.length) return;
        want.forEach(function(w) {
          C.call(api, "mail.attachmentDownload", { id: w.item.id }).then(function(file) {
            if (!alive || !file || !file.base64) return;
            var url = "data:" + String(file.mime || w.item.mime || "image/png") + ";base64," + file.base64;
            images[1](function(prev) {
              var next = Object.assign({}, prev);
              next[w.cid] = url;
              return next;
            });
          }).catch(function() {
          });
        });
        return function() {
          alive = false;
        };
      }, [meta.cidIds, byCid, api]);
      var doc = React.useMemo(function() {
        return buildDoc(replaceCid(meta.html, images[0]), { allowRemote: expanded[0], theme, scheme, mode: mode[0] });
      }, [meta.html, images[0], expanded[0], theme, scheme, mode[0]]);
      function toggleMode() {
        var next = mode[0] === "app" ? "original" : "app";
        modeByMail[String(props.mailId || "")] = next;
        mode[1](next);
      }
      function measure() {
        var f = frame.current;
        if (!f) return;
        try {
          var d = f.contentDocument;
          if (!d) return;
          var height = Math.max(d.documentElement ? d.documentElement.scrollHeight : 0, d.body ? d.body.scrollHeight : 0);
          f.style.height = Math.max(height + 2, 72) + "px";
        } catch (e) {
        }
      }
      React.useEffect(measure, [doc]);
      return h(
        "div",
        { className: "wbml-htmwrap" },
        h(
          "div",
          { className: "wbml-htmlbar" },
          h("span", { className: "wbml-muted" }, expanded[0] ? hasRemote ? "\u5DF2\u52A0\u8F7D\u8FDC\u7A0B\u56FE\u7247\uFF0C\u5185\u5BB9\u7531\u53D1\u4EF6\u65B9\u670D\u52A1\u5668\u63D0\u4F9B\u3002" : "\u5DF2\u6309\u539F\u4FE1\u6392\u7248\u663E\u793A\uFF0C\u56FE\u7247\u6765\u81EA\u672C\u5730\u9644\u4EF6\u3002" : "\u6B64\u90AE\u4EF6\u542B " + hasRemote + " \u4E2A\u8FDC\u7A0B\u56FE\u7247\uFF0C\u5DF2\u6309\u8BBE\u7F6E\u62E6\u622A\u3002"),
          h(C.Btn, { h, onClick: toggleMode }, mode[0] === "app" ? "\u6309\u539F\u4FE1\u914D\u8272" : "\u8DDF\u968F\u754C\u9762\u4E3B\u9898"),
          hasRemote ? h(C.Btn, { h, onClick: function() {
            expanded[1](!expanded[0]);
          } }, expanded[0] ? "\u672C\u6B21\u4E0D\u52A0\u8F7D" : "\u663E\u793A\u56FE\u7247") : null
        ),
        // 纸面与界面主题不同色时，外面这层 --wb-card 内边距把白块/暗块与边框隔开，避免贴边。
        h(
          "div",
          { className: "wbml-htmlpad" },
          h("iframe", {
            ref: frame,
            className: "wbml-htmlframe",
            title: props.title || "\u90AE\u4EF6\u6B63\u6587",
            sandbox: "allow-same-origin allow-popups allow-popups-to-escape-sandbox",
            referrerPolicy: "no-referrer",
            srcDoc: doc,
            onLoad: measure
          })
        )
      );
    };
    module2.exports.sanitize = sanitize;
    module2.exports.detectPaper = detectPaper;
    module2.exports.rewriteScheme = rewriteScheme;
    module2.exports.buildDoc = buildDoc;
    module2.exports.replaceCid = replaceCid;
    module2.exports.PLACEHOLDER = PLACEHOLDER;
  }
});

// packages/addons/lib/config-client.cjs
var require_config_client = __commonJS({
  "packages/addons/lib/config-client.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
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
      var R = ReactImpl || React;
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

// packages/addons/mail/client/views/prefs.cjs
var require_prefs = __commonJS({
  "packages/addons/mail/client/views/prefs.cjs"(exports2, module2) {
    "use strict";
    var configClient = require_config_client();
    var PREFS = { "images.remote": true, "display.html": true, "read.autoSeen": true, "list.pageSize": 20, "display.mailTheme": "original" };
    function clampPageSize(value) {
      var n = Math.round(Number(value));
      if (!Number.isFinite(n)) n = PREFS["list.pageSize"];
      return Math.min(Math.max(n, 10), 50);
    }
    function usePrefs(React, api) {
      var cfg = configClient.useConfig(api, "wb-addon-mail", PREFS, React);
      var prefs = Object.assign({}, PREFS, cfg.values || {});
      prefs.pageSize = clampPageSize(prefs["list.pageSize"]);
      return prefs;
    }
    function readBody(prefs, data, current) {
      var html = prefs["display.html"] === false ? "" : data.html || current.html || "";
      var all = data.attachments || current.attachments || [];
      return { html, files: all.filter(function(a) {
        return !a.inline;
      }), hasText: !!(data.body || current.body) };
    }
    module2.exports = { PREFS, clampPageSize, usePrefs, readBody };
  }
});

// packages/addons/mail/client/views/message-rows.cjs
var require_message_rows = __commonJS({
  "packages/addons/mail/client/views/message-rows.cjs"(exports2, module2) {
    "use strict";
    var GLYPHS2 = require_icons2().ICONS;
    var Paperclip2 = GLYPHS2["paperclip"];
    var MailNew = GLYPHS2["mail"];
    var MailSeen = GLYPHS2["mail-open"];
    module2.exports = function messageRows(h, items, options) {
      const { current, showSource, lang, attachmentUpdates, open, sender, senderDetail, isUnread } = options;
      const locale = lang === "en" ? "en-GB" : "zh-CN";
      const dayFormat = new Intl.DateTimeFormat(locale, { year: "numeric", month: "short", day: "numeric" });
      const timeFormat = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
      const today = options.now ?? /* @__PURE__ */ new Date(), yesterday = new Date(today);
      yesterday.setDate(today.getDate() - 1);
      const todayKey = dayFormat.format(today), yesterdayKey = dayFormat.format(yesterday);
      const rows = [];
      let lastDay;
      for (const m of items) {
        const date = new Date(m.dateAt);
        const valid = !!m.dateAt && Number.isFinite(date.getTime());
        const day = valid ? dayFormat.format(date) : "\u672A\u77E5\u65E5\u671F";
        const isToday = day === todayKey, isYesterday = day === yesterdayKey;
        const yesterdayLabel = lang === "en" ? "Yesterday" : "\u6628\u5929";
        if (day !== lastDay) {
          const label = isToday ? lang === "en" ? "Today" : "\u4ECA\u5929" : isYesterday ? yesterdayLabel : day;
          rows.push(h("h3", { key: "day:" + m.id, className: "wbml-date-group", title: day }, label));
          lastDay = day;
        }
        let shortDate = "\u2014";
        if (isToday || isYesterday) shortDate = (isYesterday ? yesterdayLabel + " " : "") + timeFormat.format(date);
        else if (valid) {
          const prefix = date.getFullYear() === today.getFullYear() ? "" : date.getFullYear() + "/";
          shortDate = prefix + (date.getMonth() + 1) + "/" + date.getDate();
        }
        const active = current?.id === m.id;
        const unread = isUnread(m);
        const statusText = unread ? lang === "en" ? "Unread" : "\u672A\u8BFB" : lang === "en" ? "Read" : "\u5DF2\u8BFB";
        const { hasAttachment, attachmentName } = attachmentUpdates.get(m.id) ?? m;
        const row = h(
          "button",
          {
            type: "button",
            key: m.id,
            "data-mail-id": m.id,
            "aria-current": active || void 0,
            title: senderDetail(m) + " \xB7 " + (m.subject || "(\u65E0\u4E3B\u9898)"),
            className: "wbml-list-row" + (active ? " on" : "") + (unread ? " unread" : " read"),
            onClick: () => open(m)
          },
          h(
            "span",
            { className: "wbml-st", role: "img", "aria-label": statusText, title: statusText },
            h(unread ? MailNew : MailSeen, { size: 14, "aria-hidden": true })
          ),
          h("span", { className: "wbml-who" }, h("span", { className: "wbml-sender", title: senderDetail(m) }, sender(m)), showSource && m.accountName ? h("span", { className: "wbml-source", title: m.accountName }, m.accountName) : null),
          h("span", { className: "wbml-line" }, h("span", { className: "wbml-subject" }, m.subject || "(\u65E0\u4E3B\u9898)"), h("span", { className: "wbml-snippet" }, m.preview)),
          hasAttachment === true ? h(
            "span",
            { className: "wbml-attachment", title: attachmentName || "\u6709\u9644\u4EF6", role: "img", "aria-label": attachmentName ? "\u9644\u4EF6\uFF1A" + attachmentName : "\u6709\u9644\u4EF6" },
            h(Paperclip2, { size: 14, "aria-hidden": true }),
            attachmentName ? h("span", { className: "wbml-attachment-name" }, attachmentName) : null
          ) : null,
          h("time", { className: "wbml-time", title: valid ? date.toLocaleString(locale) : day, dateTime: valid ? date.toISOString() : void 0 }, shortDate)
        );
        rows.push(options.wrapRow ? options.wrapRow(m, row) : row);
      }
      return rows;
    };
  }
});

// packages/addons/mail/client/views/reader-context.cjs
var require_reader_context = __commonJS({
  "packages/addons/mail/client/views/reader-context.cjs"(exports2, module2) {
    "use strict";
    function neighbor(order, live, id, step) {
      const start = order.indexOf(id);
      if (start < 0) return null;
      const byId = new Map(live.map((m) => [m.id, m]));
      for (let i = start + step; i >= 0 && i < order.length; i += step) {
        if (byId.has(order[i])) return byId.get(order[i]);
      }
      return null;
    }
    function capture(pane, items, id) {
      const box = pane?.querySelector(".wbml-state-box"), list = pane?.querySelector(".wbml-list");
      const host = pane?.closest(".wb-immersive-main");
      return { order: items.map((m) => m.id), id, box: box?.scrollTop || 0, list: list?.scrollTop || 0, host: host?.scrollTop || 0 };
    }
    function restore(pane, saved) {
      if (!pane) return;
      const row = Array.from(pane.querySelectorAll("[data-mail-id]")).find((el) => el.dataset.mailId === String(saved.id));
      (row || pane).focus({ preventScroll: true });
      for (const [node, top] of [[pane.querySelector(".wbml-state-box"), saved.box], [pane.querySelector(".wbml-list"), saved.list], [pane.closest(".wb-immersive-main"), saved.host]]) {
        if (node) node.scrollTop = top;
      }
    }
    function accountLabel(accounts, m) {
      const a = accounts.find((it) => it.id === m.accountId);
      if (!a) return m.accountName || "\u672A\u77E5\u8D26\u6237";
      return a.name && a.email && a.name !== a.email ? a.name + " <" + a.email + ">" : a.email || a.name || "\u672A\u77E5\u8D26\u6237";
    }
    module2.exports = { neighbor, capture, restore, accountLabel };
  }
});

// packages/addons/mail/client/views/detail-tools.cjs
var require_detail_tools = __commonJS({
  "packages/addons/mail/client/views/detail-tools.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    module2.exports = function detailTools(o) {
      var h = o.h;
      var button = o.button;
      var current = o.current;
      var unread = o.unread;
      return h(
        "div",
        { className: "wbml-tools" },
        button(
          unread ? "\u6807\u4E3A\u5DF2\u8BFB" : "\u6807\u4E3A\u672A\u8BFB",
          function() {
            o.mutate("mail.messageMarkRead", { id: current.id, read: unread }, false, o.selected);
          },
          o.busy,
          void 0,
          unread ? o.MailOpen : o.Mail
        ),
        h(
          DS.Select,
          {
            "aria-label": "\u76EE\u6807\u6587\u4EF6\u5939",
            className: "wbml-input",
            value: o.target,
            onChange: function(e) {
              o.setTarget(e.target.value);
            }
          },
          h("option", { value: "" }, "\u9009\u62E9\u76EE\u6807\u6587\u4EF6\u5939"),
          o.folders.filter(function(f) {
            return !f.localOnly && f.account_id === current.accountId && f.name !== current.mailbox;
          }).map(function(f) {
            return h("option", { key: f.id, value: f.name }, f.name);
          })
        ),
        button(
          "\u79FB\u52A8",
          function() {
            o.mutate("mail.messageMove", { id: current.id, mailbox: o.target }, true, o.selected);
          },
          o.busy || !o.target,
          void 0,
          o.Move
        ),
        button(
          "\u79FB\u5165\u5E9F\u7EB8\u7BD3",
          function() {
            o.mutate("mail.messageDelete", { id: current.id }, true, o.selected);
          },
          o.busy,
          void 0,
          o.Trash
        ),
        // 跨插件插槽：别的插件（目前是任务）把按钮挂到邮件详情动作条上。
        // 没装贡献方时落点自己渲染 null，不占位。
        h(o.Slot, {
          slot: "item.actions",
          ownerId: "wb-addon-mail",
          lang: o.lang,
          item: {
            kind: "mail.message",
            id: String(current.id),
            title: String(current.subject || ""),
            subtitle: o.senderDetail(current)
          }
        })
      );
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs
var chevron_right_exports = {};
__export(chevron_right_exports, {
  __iconData: () => __iconData24,
  default: () => ChevronRight
});
var __iconData24, ChevronRight;
var init_chevron_right = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chevron-right.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "chevron-right",
      size: 24,
      node: [["path", { d: "m9 18 6-6-6-6", key: "mthhwq" }]]
    };
    __iconData24.node;
    ChevronRight = createLucideIcon(__iconData24);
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
        var attrs = Object.assign({ className: ("wb-disc " + (props.className || "")).trim() }, props.attrs || {});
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

// packages/addons/mail/client/ui/reader-styles.cjs
var require_reader_styles = __commonJS({
  "packages/addons/mail/client/ui/reader-styles.cjs"(exports2, module2) {
    "use strict";
    module2.exports = `
.wbml-htmwrap{display:grid;gap:8px;margin:10px 0}
.wbml-htmlbar{display:flex;align-items:center;flex-wrap:wrap;gap:8px;font-size:12px}
.wbml-htmlbar .wbml-muted{flex:1 1 220px;min-width:0}
.wbml-htmlpad{padding:12px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card)}
.wbml-htmlframe{display:block;width:100%;min-height:120px;border:0;border-radius:8px;background:var(--wb-card)}
:where([data-wb-lt760]) .wbml-htmlpad{padding:8px;border-radius:8px}:where([data-wb-lt760]) .wbml-htmlframe{border-radius:6px}
.wbml-read-bar{display:flex;flex:none;align-items:center;flex-wrap:wrap;gap:6px;padding:8px 12px;border-bottom:1px solid var(--wb-line)}
.wbml-read-bar .wbml-reader-nav{margin-inline-start:auto}
.wbml-read-scroll{min-height:0;overflow:auto;overscroll-behavior:contain}
.wbml-read-header{padding:14px;display:grid;gap:6px;overflow-wrap:anywhere;font-size:13px}
.wbml-read-header h3{font-size:1.2rem;line-height:1.45;margin:0 0 4px}
.wbml-read-sender{display:flex;align-items:baseline;flex-wrap:wrap;gap:6px}
.wbml-read-sender span,.wbml-read-stamp{color:var(--wb-muted)}
.wbml-read-header summary{cursor:pointer;color:var(--wb-accent);width:fit-content}
.wbml-read-header summary:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}
.wbml-read-header details>div{padding-block:3px}
:where(html:not([data-wb-lt900])) .wbml-layout.has-detail:has(>.wbml-detailpane.is-expanded){grid-template-columns:clamp(200px,21%,300px) minmax(0,1fr)}.wbml-layout:has(>.wbml-detailpane.is-expanded)>.wbml-listpane{display:none}}
:where([data-wb-lt900]) .wbml-read-bar .wbml-expand{display:none}:where([data-wb-lt900]) .wbml-layout.has-detail>.wbml-detailpane{max-height:none}:where([data-wb-lt900]) .wbml-read-scroll{overflow:visible}:where([data-wb-lt900]) .wbml-read-bar{position:sticky;top:0;z-index:1;background:var(--wb-surface)}
`;
  }
});

// packages/addons/mail/client/views/detail-pane.cjs
var require_detail_pane = __commonJS({
  "packages/addons/mail/client/views/detail-pane.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var C = require_common();
    var Disclosure = require_disclosure().createDisclosure(React).Disclosure;
    var styles = require_reader_styles();
    module2.exports = function detailPane(h, options, tools, content) {
      const { current, back, toggle, previous, next, expanded, accountLabel, time } = options;
      const subject = current.subject || "(\u65E0\u4E3B\u9898)";
      const sender = current.fromName || current.from || "\u672A\u77E5\u53D1\u4EF6\u4EBA";
      const action = (label, onClick) => h(C.Btn, { h, onClick, disabled: !onClick }, label);
      return h(
        "section",
        { className: "wbml-pane wbml-detailpane" + (expanded ? " is-expanded" : ""), "aria-label": "\u90AE\u4EF6\u8BE6\u60C5" },
        h("style", null, styles),
        h(
          "nav",
          { className: "wbml-read-bar", "aria-label": "\u9605\u8BFB\u5BFC\u822A" },
          action("\u8FD4\u56DE\u5217\u8868", back),
          h("button", { className: "wbml-btn wbml-expand", type: "button", onClick: toggle, "aria-pressed": expanded }, expanded ? "\u6536\u8D77\u9605\u8BFB" : "\u5C55\u5F00\u9605\u8BFB"),
          h("div", { className: "wbml-reader-nav" }, action("\u4E0A\u4E00\u5C01", previous), action("\u4E0B\u4E00\u5C01", next))
        ),
        h(
          "div",
          { className: "wbml-read-scroll", key: current.id },
          h(
            "header",
            { className: "wbml-read-header" },
            h("h3", null, subject),
            h(
              "div",
              { className: "wbml-read-sender" },
              h("strong", null, sender),
              current.from && current.from !== sender ? h("span", null, "<" + current.from + ">") : null
            ),
            h("div", null, "\u6536\u4EF6\u8D26\u6237\uFF1A" + accountLabel),
            h("div", { className: "wbml-read-stamp" }, time, current.mailbox ? " \xB7 " + current.mailbox : ""),
            current.to && !current.cc && current.to.length <= 64 && !/[,;\n]/.test(current.to.replace(/"(?:\\.|[^"\\])*"/g, "")) ? h("div", null, "\u6536\u4EF6\u4EBA\uFF1A" + current.to) : current.to || current.cc ? h(
              Disclosure,
              { title: current.cc ? "\u6536\u4EF6\u4EBA\u548C\u6284\u9001" : "\u6536\u4EF6\u4EBA" },
              current.to ? h("div", null, "\u6536\u4EF6\u4EBA\uFF1A" + current.to) : null,
              current.cc ? h("div", null, "\u6284\u9001\uFF1A" + current.cc) : null
            ) : null
          ),
          tools,
          content
        )
      );
    };
  }
});

// packages/addons/lib/display-variants.cjs
var require_display_variants = __commonJS({
  "packages/addons/lib/display-variants.cjs"(exports2, module2) {
    "use strict";
    var LEAF_KEYS = [
      "minWidth",
      "maxWidth",
      "minHeight",
      "maxHeight",
      "minAspect",
      "maxAspect",
      "orientation",
      "pointer",
      "hover",
      "platform"
    ];
    var NUMERIC_KEYS = { minWidth: 1, maxWidth: 1, minHeight: 1, maxHeight: 1, minAspect: 1, maxAspect: 1 };
    var warned = /* @__PURE__ */ Object.create(null);
    function warnOnce(label, message) {
      if (warned[label]) return;
      warned[label] = true;
      try {
        if (typeof console !== "undefined" && console && typeof console.warn === "function") console.warn("[display] " + message);
      } catch (e) {
      }
    }
    function isPlainObject(value) {
      return value !== null && typeof value === "object" && !Array.isArray(value);
    }
    function matchLeaf(key, expected, display) {
      if (NUMERIC_KEYS[key]) {
        if (typeof expected !== "number" || !isFinite(expected)) {
          warnOnce("num:" + key, key + " \u5FC5\u987B\u662F\u6709\u9650\u6570\u5B57\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        var actual;
        if (key === "minAspect" || key === "maxAspect") actual = display.aspect;
        else if (key === "minHeight" || key === "maxHeight") actual = display.height;
        else actual = display.width;
        if (typeof actual !== "number" || !isFinite(actual)) return null;
        if (key.indexOf("min") === 0) return actual >= expected;
        return actual <= expected;
      }
      if (key === "hover") {
        if (typeof expected !== "boolean") {
          warnOnce("hover", "hover \u53EA\u80FD\u662F\u5E03\u5C14\u503C\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        return display.hover === expected;
      }
      if (key === "platform") {
        if (Array.isArray(expected)) return expected.indexOf(display.platform) >= 0;
        if (typeof expected === "string") return display.platform === expected;
        warnOnce("platform", "platform \u53EA\u80FD\u662F\u5B57\u7B26\u4E32\u6216\u5B57\u7B26\u4E32\u6570\u7EC4\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
        return null;
      }
      if (typeof expected === "string") return display[key] === expected;
      warnOnce(key, key + " \u53EA\u80FD\u662F\u5B57\u7B26\u4E32\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
      return null;
    }
    function specificityOnPath(when, display) {
      if (when === void 0 || when === null) return 0;
      if (!isPlainObject(when)) {
        warnOnce("shape", "when \u5FC5\u987B\u662F\u5BF9\u8C61");
        return null;
      }
      var keys = Object.keys(when);
      var total = 0;
      for (var i = 0; i < keys.length; i++) {
        var key = keys[i];
        if (key === "all" || key === "any") continue;
        if (LEAF_KEYS.indexOf(key) < 0) {
          warnOnce("key:" + key, "\u672A\u77E5\u8C13\u8BCD\u952E " + key + "\uFF0C\u5DF2\u5FFD\u7565\u8BE5\u53D8\u4F53");
          return null;
        }
        var hit = matchLeaf(key, when[key], display || {});
        if (hit === null) return null;
        if (!hit) return null;
        total += 1;
      }
      if ("all" in when) {
        if (!Array.isArray(when.all)) {
          warnOnce("all", "all \u5FC5\u987B\u662F\u6570\u7EC4");
          return null;
        }
        for (var a = 0; a < when.all.length; a++) {
          var sub = specificityOnPath(when.all[a], display);
          if (sub === null) return null;
          total += sub;
        }
      }
      if ("any" in when) {
        if (!Array.isArray(when.any)) {
          warnOnce("any", "any \u5FC5\u987B\u662F\u6570\u7EC4");
          return null;
        }
        var best = -1;
        for (var b = 0; b < when.any.length; b++) {
          var branch = specificityOnPath(when.any[b], display);
          if (branch !== null && branch > best) best = branch;
        }
        if (best < 0) return null;
        total += best;
      }
      return total;
    }
    function matchWhen(when, display) {
      return specificityOnPath(when, display) !== null;
    }
    function specificityOf(when, display) {
      var score = specificityOnPath(when, display);
      return score === null ? -1 : score;
    }
    function resolveVariant(view, display) {
      var source = view || {};
      var component = source.component;
      var variants = Array.isArray(source.display) ? source.display : null;
      if (!variants || !variants.length) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-variants" };
      }
      if (!display) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-display" };
      }
      var best = null;
      for (var i = 0; i < variants.length; i++) {
        var variant = variants[i];
        if (!isPlainObject(variant)) {
          warnOnce("variant:" + i, "\u53D8\u4F53\u5FC5\u987B\u662F\u5BF9\u8C61\uFF0C\u5DF2\u8DF3\u8FC7\u7B2C " + i + " \u6761");
          continue;
        }
        if (!variant.id) {
          warnOnce("variant-id:" + i, "\u53D8\u4F53\u7F3A\u5C11 id\uFF0C\u5DF2\u8DF3\u8FC7\u7B2C " + i + " \u6761");
          continue;
        }
        if (typeof variant.component !== "function") {
          warnOnce("variant-comp:" + i, "\u53D8\u4F53 " + variant.id + " \u6CA1\u6709 component\uFF0C\u5DF2\u8DF3\u8FC7");
          continue;
        }
        var score = specificityOnPath(variant.when, display);
        if (score === null) continue;
        if (!best || score >= best.specificity) best = { variant, specificity: score, index: i };
      }
      if (!best) {
        return { id: "default", component, variant: null, specificity: 0, index: -1, unsupported: false, reason: "no-match" };
      }
      return {
        id: best.variant.id,
        component: best.variant.component,
        variant: best.variant,
        specificity: best.specificity,
        index: best.index,
        unsupported: Boolean(best.variant.unsupported),
        reason: "matched"
      };
    }
    function whenText(when) {
      if (when === void 0 || when === null) return "\u515C\u5E95\uFF08\u65E0\u6761\u4EF6\uFF09";
      if (!isPlainObject(when)) return "\u975E\u6CD5\u8C13\u8BCD";
      var parts = [];
      var label = {
        minWidth: "\u5BBD\u5EA6 \u2265",
        maxWidth: "\u5BBD\u5EA6 \u2264",
        minHeight: "\u9AD8\u5EA6 \u2265",
        maxHeight: "\u9AD8\u5EA6 \u2264",
        minAspect: "\u5BBD\u9AD8\u6BD4 \u2265",
        maxAspect: "\u5BBD\u9AD8\u6BD4 \u2264",
        orientation: "\u65B9\u5411 =",
        pointer: "\u6307\u9488 =",
        hover: "\u53EF\u60AC\u505C =",
        platform: "\u5E73\u53F0 ="
      };
      Object.keys(when).forEach(function(key) {
        if (key === "all" || key === "any") return;
        var value = when[key];
        if (Array.isArray(value)) parts.push(label[key] + " " + value.join("/"));
        else parts.push((label[key] || key) + " " + String(value));
      });
      if (Array.isArray(when.all) && when.all.length) parts.push("\u5168\u90E8\u6EE1\u8DB3\uFF08" + when.all.map(whenText).join("\uFF1B") + "\uFF09");
      if (Array.isArray(when.any) && when.any.length) parts.push("\u4EFB\u4E00\u6EE1\u8DB3\uFF08" + when.any.map(whenText).join("\uFF1B") + "\uFF09");
      return parts.length ? parts.join(" \u4E14 ") : "\u515C\u5E95\uFF08\u65E0\u6761\u4EF6\uFF09";
    }
    function displayCacheKey(display) {
      if (!display) return "";
      var w = Math.round(Number(display.width) || 0);
      var h = Math.round(Number(display.height) || 0);
      return w + "x" + h + "|" + (display.pointer || "-") + "|" + (display.hover === true ? "hover" : "nohover") + "|" + (display.platform || "-");
    }
    function hasVariants(view) {
      return Boolean(view && Array.isArray(view.display) && view.display.some(function(v) {
        return v && typeof v.component === "function";
      }));
    }
    function describeFromBox(box, env) {
      var width = Math.max(0, Math.round(Number(box && box.width || 0)));
      var height = Math.max(0, Math.round(Number(box && box.height || 0)));
      var e = env || {};
      var aspect = height > 0 ? Math.round(width / height * 100) / 100 : 0;
      var orientation = width > height ? "landscape" : width < height ? "portrait" : "square";
      return {
        width,
        height,
        aspect,
        orientation,
        pointer: e.pointer === "coarse" ? "coarse" : e.pointer === "none" ? "none" : "fine",
        hover: e.hover === true,
        platform: typeof e.platform === "string" && e.platform ? e.platform : "web",
        safe: e.safe && typeof e.safe === "object" ? e.safe : { top: 0, right: 0, bottom: 0, left: 0 }
      };
    }
    function isCompact(display) {
      if (!display) return false;
      return display.pointer === "coarse" || Number(display.width) < 760;
    }
    module2.exports = {
      isCompact,
      LEAF_KEYS,
      matchWhen,
      specificityOf,
      resolveVariant,
      whenText,
      displayCacheKey,
      hasVariants,
      describeFromBox
    };
  }
});

// packages/addons/mail/client/views/folder-shortcuts.cjs
var require_folder_shortcuts = __commonJS({
  "packages/addons/mail/client/views/folder-shortcuts.cjs"(exports2, module2) {
    "use strict";
    var roleLabels = { inbox: "\u6536\u4EF6\u7BB1", drafts: "\u8349\u7A3F\u7BB1", sent: "\u5DF2\u53D1\u9001", trash: "\u5E9F\u7EB8\u7BD3" };
    module2.exports = function FolderShortcuts({ h, folders, accountId, selected, onChange }) {
      const entries = [];
      for (const role of Object.keys(roleLabels)) {
        const boxes = folders.filter((box) => box.account_id === accountId && box.name && (box.role === role || role === "sent" && box.localOnly && box.name === "Sent"));
        for (const box of boxes) {
          let label = roleLabels[role];
          if (boxes.length > 1) label += " \xB7 " + box.name;
          if (box.localOnly) label += "\uFF08\u4EC5\u672C\u5730\uFF09";
          const active = box.name === selected;
          entries.push(h("button", {
            type: "button",
            key: box.name,
            title: box.name,
            className: "wbml-btn" + (active ? " primary" : ""),
            "aria-current": active ? "page" : void 0,
            onClick: () => {
              if (!active) onChange(box.name);
            }
          }, label));
        }
      }
      return entries.length ? h("nav", { className: "wbml-body-tools", "aria-label": "\u5E38\u7528\u6587\u4EF6\u5939" }, entries) : null;
    };
  }
});

// packages/addons/mail/client/views/mail-rail.cjs
var require_mail_rail = __commonJS({
  "packages/addons/mail/client/views/mail-rail.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    module2.exports = function MailRail(c) {
      var h = c.h;
      var C = c.C;
      var ML = c.ML;
      var iconLabel = c.iconLabel;
      var SW = c.SW;
      var button = c.button;
      var accountId = c.accountId;
      var accs = c.accs;
      var canSync = c.canSync;
      var unified = c.unified;
      var reset = c.reset;
      var folders = c.folders;
      var folder = c.folder;
      var changeFolder = c.changeFolder;
      var names = c.names;
      var busy = c.busy;
      var sync = c.sync;
      var canRemote = c.canRemote;
      var remote = c.remote;
      var localOnly = c.localOnly;
      var search = c.search;
      var q = c.q;
      var unseen = c.unseen;
      var clearServer = c.clearServer;
      var close = c.close;
      var searchServer = c.searchServer;
      var server = c.server;
      var Folder2 = c.Folder;
      var Download2 = c.Download;
      var Search2 = c.Search;
      return h(
        "aside",
        { className: "wbml-rail" },
        h(
          "div",
          { className: "wbml-rail-card" },
          h(
            C.Field,
            { h, label: "\u6536\u4EF6\u8D26\u6237" },
            h(
              DS.Select,
              {
                className: "wbml-input",
                value: accountId[0],
                onChange: function(e) {
                  accountId[1](e.target.value);
                }
              },
              h("option", { value: "" }, "\u5168\u90E8\u8D26\u6237"),
              accs.map(function(a) {
                return h("option", { key: a.id, value: a.id }, a.name);
              })
            )
          ),
          !canSync && h(C.Field, { h, label: "\u90AE\u4EF6\u8303\u56F4" }, h(DS.Select, {
            className: "wbml-input",
            value: unified[0] ? "inbox" : "all",
            onChange: function(e) {
              unified[1](e.target.value === "inbox");
              reset();
            }
          }, h("option", { value: "inbox" }, "\u7EDF\u4E00\u6536\u4EF6\u7BB1"), h("option", { value: "all" }, "\u5168\u90E8\u90AE\u4EF6"))),
          canSync && h(require_folder_shortcuts(), {
            h,
            folders,
            accountId: accountId[0],
            selected: folder[0],
            onChange: changeFolder
          }),
          canSync && h(
            C.Field,
            { h, label: iconLabel(h, Folder2, "\u6587\u4EF6\u5939") },
            h(
              DS.Select,
              {
                className: "wbml-input",
                value: folder[0],
                disabled: !canSync,
                onChange: function(e) {
                  changeFolder(e.target.value);
                }
              },
              !canSync ? h("option", { value: "" }, "\u5168\u90E8\u6587\u4EF6\u5939") : null,
              names.map(function(n) {
                return h("option", { key: n, value: n }, n);
              })
            )
          ),
          h(
            "div",
            { className: "wbml-body-tools" },
            button(
              "\u66F4\u65B0\u6587\u4EF6\u5939",
              function() {
                sync(false, true);
              },
              !canSync || busy[0],
              void 0,
              Folder2
            ),
            button(
              "\u540C\u6B65\u6700\u65B0\u90AE\u4EF6",
              function() {
                sync(false, false);
              },
              !canRemote || busy[0],
              "primary",
              Download2
            )
          ),
          canRemote && remote[0] ? button(
            remote[0].nextBeforeUid ? "\u4ECE\u670D\u52A1\u5668\u52A0\u8F7D\u66F4\u65E9\u90AE\u4EF6" : "\u5DF2\u5230\u670D\u52A1\u5668\u6700\u65E9\u90AE\u4EF6",
            function() {
              sync(true, false);
            },
            !remote[0].nextBeforeUid || busy[0]
          ) : null,
          localOnly ? h("small", { className: "wbml-muted" }, "\u6B64\u6587\u4EF6\u5939\u4EC5\u4FDD\u7559\u672C\u5730\u526F\u672C") : !canSync ? h("small", { className: "wbml-muted" }, "\u9009\u62E9\u5177\u4F53\u8D26\u6237\u540E\u53EF\u540C\u6B65") : null,
          h(
            "form",
            {
              className: "wbml-search",
              onSubmit: function(e) {
                e.preventDefault();
                q[1](search[0].trim());
                reset();
              }
            },
            h(
              C.Field,
              { h, label: "\u641C\u7D22\u672C\u5730\u526F\u672C", hint: "\u4EC5\u5339\u914D\u5DF2\u4E0B\u8F7D\u4FE1\u5934\u7684\u4E3B\u9898\u548C\u53D1\u4EF6\u5730\u5740" },
              h("input", {
                className: "wbml-input",
                type: "search",
                value: search[0],
                onChange: function(e) {
                  clearServer();
                  close();
                  search[1](e.target.value);
                }
              })
            ),
            h(C.Btn, { h, type: "submit" }, iconLabel(h, Search2, "\u641C\u7D22", { short: true })),
            h(C.Btn, { h, title: "\u5728\u670D\u52A1\u5668\u641C\u7D22", "aria-label": "\u5728\u670D\u52A1\u5668\u641C\u7D22", disabled: !canRemote || !folder[0] || !search[0].trim() || !!server[0]?.loading, onClick: searchServer }, ML.label("server", "\u5728\u670D\u52A1\u5668\u641C\u7D22")),
            server[0] && h(C.Btn, { h, title: "\u8FD4\u56DE\u672C\u5730\u5217\u8868", "aria-label": "\u8FD4\u56DE\u672C\u5730\u5217\u8868", onClick: function() {
              clearServer();
              close();
            } }, ML.label("arrow-left", "\u8FD4\u56DE", { short: true }))
          ),
          h(SW.Switch, {
            h,
            checked: unseen[0],
            label: "\u672A\u8BFB",
            onChange: function(next) {
              unseen[1](next);
              reset();
            }
          })
        )
      );
    };
  }
});

// packages/addons/mail/client/views/bulk.cjs
var require_bulk = __commonJS({
  "packages/addons/mail/client/views/bulk.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var C = require_common();
    var Disclosure = require_disclosure().createDisclosure(React).Disclosure;
    var icons = require_icons2();
    var labels = { trash: "\u79FB\u5165\u5E9F\u7EB8\u7BD3", read: "\u6807\u4E3A\u5DF2\u8BFB" };
    var SELECT_ALL_CAP = 2e3;
    var remote = (m) => Boolean(m?.id && m.accountId && m.mailbox && m.uid > 0 && m.uidValidity > 0);
    var unread = (m) => !/\\Seen\b/i.test(String(m.flags || ""));
    var snap = (m) => Object.freeze({
      id: m.id,
      accountId: m.accountId,
      accountName: m.accountName || m.accountId,
      subject: m.subject || "(\u65E0\u4E3B\u9898)",
      mailbox: m.mailbox,
      uid: m.uid,
      uidValidity: m.uidValidity,
      flags: String(m.flags || "")
    });
    function snapshot(items, kind, checked) {
      const result = /* @__PURE__ */ new Map();
      for (const m of items) {
        if (!remote(m) || (kind === "trash" ? !checked.has(m.id) : !unread(m))) continue;
        result.set(m.id, snap(m));
      }
      return [...result.values()];
    }
    async function executeBatch(api, kind, targets, active, hooks = {}) {
      const done = [], failed = [];
      let finished = 0;
      for (const item of targets) {
        if (!active()) break;
        try {
          const m = await C.call(api, "mail.messageGet", { id: item.id });
          if (!active()) break;
          if (!remote(m) || ["id", "accountId", "mailbox", "uid", "uidValidity"].some((k) => m[k] !== item[k])) {
            throw new Error("\u90AE\u4EF6\u4F4D\u7F6E\u6216\u8FDC\u7AEF\u8EAB\u4EFD\u5DF2\u53D8\u5316\uFF0C\u8BF7\u5237\u65B0\u5217\u8868");
          }
          if (kind === "read" && unread(m)) {
            const ack = await C.call(api, "mail.messageMarkRead", { id: item.id, read: true });
            if (ack?.updated !== 1) throw new Error("\u672A\u6536\u5230\u5DF2\u8BFB\u56DE\u6267");
          } else if (kind === "trash") {
            const ack = await C.call(api, "mail.messageDelete", { id: item.id });
            if (ack?.trashed !== true) throw new Error("\u672A\u6536\u5230\u79FB\u5165\u5E9F\u7EB8\u7BD3\u56DE\u6267");
          }
          done.push(item.id);
        } catch (error) {
          failed.push({ item, error: C.errText(error) });
          if (kind === "trash" && hooks.restore) hooks.restore(item.id);
        }
        finished += 1;
        if (hooks.progress) hooks.progress(finished, targets.length);
      }
      return { done, failed };
    }
    function accountCounts(targets, accounts) {
      const counts = /* @__PURE__ */ new Map();
      for (const m of targets) {
        const name = accounts.find((a) => a.id === m.accountId)?.email || m.accountName;
        const entry = counts.get(m.accountId) || { name, count: 0 };
        counts.set(m.accountId, { name, count: entry.count + 1 });
      }
      return [...counts.values()].map(({ name, count }) => `${name} ${count} \u5C01`).join("\u3001");
    }
    function createBulkScope(opts) {
      const filterArgs = {
        accountId: opts.accountId || void 0,
        mailbox: opts.folder || void 0,
        unifiedInbox: !!opts.unified,
        q: opts.q,
        unread: opts.unread
      };
      const serverActive = !!opts.serverActive;
      return {
        filterArgs,
        scope: JSON.stringify([opts.accountId || "", opts.folder || "", !!opts.unified, opts.q || "", !!opts.unread, serverActive ? 1 : 0]),
        fetchAll: serverActive || typeof opts.call !== "function" ? null : (cursor) => opts.call("mail.messageList", Object.assign({}, filterArgs, { limit: 200, cursor })),
        canSelectAll: !serverActive,
        selectAllReason: "\u670D\u52A1\u5668\u641C\u7D22\u7ED3\u679C\u53EF\u80FD\u88AB\u622A\u65AD\uFF0C\u8BF7\u5148\u6E05\u9664\u670D\u52A1\u5668\u641C\u7D22\u518D\u7528\u672C\u5730\u7B5B\u9009\u5168\u9009"
      };
    }
    function useBulk(opts) {
      const { React: React2, h, api, items, scope, accounts, blocked, refresh } = opts;
      const filterArgs = opts.filterArgs || null;
      const fetchAll = typeof opts.fetchAll === "function" ? opts.fetchAll : null;
      const canFetchAll = opts.canSelectAll !== false;
      const fetchAllReason = opts.selectAllReason || "\u5F53\u524D\u7B5B\u9009\u4E0D\u652F\u6301\u4E00\u6B21\u9009\u5168";
      const [, setRev] = React2.useState(0);
      const ref = React2.useRef(null), mounted = React2.useRef(true);
      React2.useEffect(() => {
        mounted.current = true;
        return () => {
          mounted.current = false;
        };
      }, []);
      if (!ref.current || ref.current.scope !== scope) {
        const stale = ref.current && ref.current.checked.size > 0;
        const notice = stale ? "\u7B5B\u9009\u6761\u4EF6\u5DF2\u53D8\u5316\uFF0C\u5DF2\u6E05\u7A7A\u4E4B\u524D\u7684\u52FE\u9009" : "";
        ref.current = { scope, checked: /* @__PURE__ */ new Map(), selecting: false, notice };
      }
      const state = ref.current;
      const active = () => mounted.current && ref.current === state;
      const redraw = () => setRev((v) => v + 1);
      const available = items.filter(remote);
      const selected = [...state.checked.values()].filter(remote);
      const pageIds = new Set(available.map((m) => m.id));
      const offPage = selected.filter((m) => !pageIds.has(m.id)).length;
      const pageAll = available.length > 0 && available.every((m) => state.checked.has(m.id));
      const button = (text, onClick, disabled) => h(C.Btn, { h, onClick, disabled }, text);
      function prepare(kind, targets) {
        if (blocked || state.running || ref.current !== state) return;
        const picked = (targets || []).filter(Boolean);
        if (!picked.length) return;
        state.plan = { kind, targets: picked, done: 0 };
        redraw();
      }
      function toggle(m, on) {
        if (on) state.checked.set(m.id, snap(m));
        else state.checked.delete(m.id);
        redraw();
      }
      function togglePage() {
        if (pageAll) for (const id of pageIds) state.checked.delete(id);
        else for (const m of available) state.checked.set(m.id, snap(m));
        redraw();
      }
      async function selectAllFiltered() {
        if (!fetchAll || blocked || state.running || state.filling || ref.current !== state) return;
        state.filling = true;
        state.notice = "";
        redraw();
        let cursor = void 0, capped = false;
        try {
          for (; ; ) {
            const r = await fetchAll(cursor);
            if (!active()) return;
            for (const m of r && r.items || []) if (remote(m)) state.checked.set(m.id, snap(m));
            if (state.checked.size >= SELECT_ALL_CAP) {
              capped = true;
              break;
            }
            if (!r || !r.hasMore || !r.nextCursor) break;
            cursor = r.nextCursor;
          }
          state.notice = capped ? `\u5DF2\u9009\u4E2D\u524D ${SELECT_ALL_CAP} \u5C01\uFF08\u547D\u4E2D\u66F4\u591A\uFF0C\u8BF7\u7F29\u5C0F\u7B5B\u9009\u8303\u56F4\uFF09` : "";
        } catch (error) {
          if (active()) state.notice = "\u9009\u4E2D\u5168\u90E8\u5931\u8D25\uFF1A" + C.errText(error);
        } finally {
          if (active()) {
            state.filling = false;
            redraw();
          }
        }
      }
      async function run() {
        const plan2 = state.plan;
        if (!plan2 || blocked || state.running || ref.current !== state) return;
        state.running = true;
        state.progress = { done: 0, total: plan2.targets.length };
        redraw();
        if (plan2.kind === "trash" && opts.onHide) opts.onHide(plan2.targets.map((item) => item.id));
        const result = await executeBatch(api, plan2.kind, plan2.targets, active, {
          restore: (id) => {
            if (opts.onRestore) opts.onRestore(id);
          },
          progress: (done, total) => {
            if (!active() || state.plan !== plan2) return;
            state.progress = { done, total };
            redraw();
          }
        });
        if (!active()) return;
        state.running = false;
        state.progress = null;
        state.checked.clear();
        state.selecting = false;
        state.plan = null;
        state.report = { kind: plan2.kind, done: plan2.done + result.done.length, failed: result.failed };
        if (result.done.length) refresh(plan2.kind, result.done);
        redraw();
      }
      const plan = state.plan, report = state.report;
      const confirm = plan ? [
        h("strong", { key: "ask" }, `\u786E\u8BA4\u5C06 ${plan.targets.length} \u5C01\u90AE\u4EF6${labels[plan.kind]}\uFF1F`),
        h("span", { key: "who" }, accountCounts(plan.targets, accounts)),
        h(
          C.Btn,
          { key: "go", h, onClick: run, disabled: blocked || state.running },
          state.running ? state.progress ? `\u6B63\u5728\u5904\u7406 ${state.progress.done}/${state.progress.total}\u2026` : "\u6B63\u5728\u5904\u7406\u2026" : "\u786E\u8BA4" + labels[plan.kind]
        ),
        h(C.Btn, { key: "cancel", h, onClick: () => {
          state.plan = null;
          redraw();
        }, disabled: state.running }, "\u53D6\u6D88")
      ] : null;
      const summary = state.selecting && selected.length > 0 ? h("span", { key: "sum", className: "wbml-muted" }, `\u5DF2\u9009 ${selected.length} \u5C01` + (offPage ? `\uFF08\u5176\u4E2D ${offPage} \u5C01\u5728\u5176\u4ED6\u9875\uFF09` : "")) : null;
      const noticeNode = state.notice ? h("span", { key: "notice", className: "wbml-muted", role: "status" }, state.notice) : null;
      const checkedUnread = selected.filter(unread).length;
      const readTargets = state.selecting ? selected.filter(unread) : snapshot(items, "read", state.checked);
      const tools = plan ? null : [
        h(
          C.Btn,
          { key: "pick", h, disabled: blocked || !available.length, onClick: () => {
            state.selecting = !state.selecting;
            state.checked.clear();
            state.notice = "";
            redraw();
          } },
          icons.label("square-check", state.selecting ? "\u9000\u51FA\u9009\u62E9" : "\u9009\u62E9\u90AE\u4EF6")
        ),
        state.selecting && button(pageAll ? "\u6E05\u9664\u9009\u62E9" : "\u672C\u9875\u5168\u9009", togglePage, blocked || !available.length),
        state.selecting && fetchAll && h(
          C.Btn,
          { key: "all", h, disabled: blocked || !canFetchAll || state.filling, onClick: selectAllFiltered },
          state.filling ? "\u6B63\u5728\u9009\u4E2D\u2026" : "\u9009\u4E2D\u5168\u90E8\u7B5B\u9009\u7ED3\u679C"
        ),
        state.selecting && !canFetchAll ? h("span", { key: "nofetch", className: "wbml-muted" }, fetchAllReason) : null,
        state.selecting && summary,
        noticeNode,
        state.selecting && h(
          C.Btn,
          { key: "trash", h, disabled: blocked || !selected.length, onClick: () => prepare("trash", selected) },
          icons.label("trash-2", `\u79FB\u5165\u5E9F\u7EB8\u7BD3\uFF08${selected.length}\uFF09`)
        ),
        h(
          C.Btn,
          { key: "read", h, disabled: blocked || !readTargets.length, onClick: () => prepare("read", readTargets) },
          icons.label("check-check", state.selecting ? `\u6807\u4E3A\u5DF2\u8BFB\uFF08${checkedUnread}\uFF09` : "\u5168\u90E8\u6807\u4E3A\u5DF2\u8BFB")
        ),
        state.selecting && items.length > available.length ? h("span", { key: "hint", className: "wbml-muted" }, "\u672C\u5730\u526F\u672C\u6216\u8FDC\u7AEF\u8EAB\u4EFD\u672A\u786E\u8BA4\u7684\u90AE\u4EF6\u4E0D\u53EF\u9009\u62E9") : null
      ];
      const reportNode = report ? h(
        "div",
        { className: "wbml-bulk-report", role: "status" },
        `${labels[report.kind]}\uFF1A\u6210\u529F ${report.done} \u5C01\uFF0C\u5931\u8D25 ${report.failed.length} \u5C01`,
        report.failed.length > 0 && h(
          Disclosure,
          { title: "\u67E5\u770B\u5931\u8D25\u539F\u56E0" },
          report.failed.map(({ item, error }) => h("div", { key: item.id }, `${item.accountName} \xB7 ${item.subject}\uFF1A${error}`))
        ),
        report.failed.length > 0 && button("\u4EC5\u91CD\u8BD5\u5931\u8D25\u9879", () => {
          state.plan = { kind: report.kind, targets: report.failed.map((f) => f.item), done: report.done };
          redraw();
        }, blocked),
        button("\u6536\u8D77\u7ED3\u679C", () => {
          state.report = null;
          redraw();
        })
      ) : null;
      const toolbar = confirm || reportNode ? h("div", { className: "wbml-bulk" }, ...confirm || [], reportNode) : null;
      function wrapRow(m, row) {
        if (!state.selecting) return row;
        return h(
          "div",
          { className: "wbml-bulk-row", key: m.id },
          h("input", {
            type: "checkbox",
            "aria-label": "\u9009\u62E9\u90AE\u4EF6\uFF1A" + (m.subject || "(\u65E0\u4E3B\u9898)"),
            checked: state.checked.has(m.id),
            disabled: blocked || !remote(m) || !!plan,
            onChange: (e) => toggle(m, e.target.checked)
          }),
          row
        );
      }
      return { wrapRow, locked: () => !!state.plan, tools, toolbar };
    }
    function updateSearch(server, kind, ids, unreadOnly) {
      const done = new Set(ids);
      const items = server.data.items.flatMap((m) => {
        if (!done.has(m.id)) return [m];
        if (kind === "trash" || unreadOnly) return [];
        return [{ ...m, flags: unread(m) ? `${m.flags || ""} \\Seen`.trim() : m.flags }];
      });
      return { ...server, data: { ...server.data, items } };
    }
    module2.exports = { snapshot, executeBatch, useBulk, updateSearch, createBulkScope, SELECT_ALL_CAP };
  }
});

// packages/addons/mail/client/views/messages.cjs
var require_messages = __commonJS({
  "packages/addons/mail/client/views/messages.cjs"(exports2, module2) {
    "use strict";
    var ML = require_icons2();
    var GLYPHS2 = ML.ICONS;
    var C = require_common();
    var Attachments = require_attachments();
    var ReplyTools = require_reply_tools();
    var MailHtml = require_mail_html();
    var prefsApi = require_prefs();
    var iconLabel = require_icon_label();
    var SW = require_switch();
    var Folder2 = GLYPHS2["folder"];
    var InboxIcon = GLYPHS2["inbox"];
    var Refresh = GLYPHS2["refresh-cw"];
    var Download2 = GLYPHS2["download"];
    var Search2 = GLYPHS2["search"];
    var messageRows = require_message_rows();
    var Reader = require_reader_context();
    var detailTools = require_detail_tools();
    var Query = require_query();
    var detailPane = require_detail_pane();
    var PS = require_panel_host();
    var DV = require_display_variants();
    var Rail = require_mail_rail();
    var Mail2 = GLYPHS2["mail"];
    var MailOpen2 = GLYPHS2["mail-open"];
    var Move = GLYPHS2["folder-input"];
    var Trash2 = GLYPHS2["trash-2"];
    module2.exports = function Messages(props) {
      var h = props.h, React = props.React;
      var accounts = C.useLoad(React, props.api, "mail.accountList", {}, []);
      var account = React.useState("");
      return h(Inbox2, Object.assign({}, props, { key: account[0], accountId: account, accounts }));
    };
    function Inbox2(props) {
      var h = props.h, React = props.React, api = props.api, accountId = props.accountId;
      var accs = props.accounts.data && props.accounts.data.items || [];
      var prefs = prefsApi.usePrefs(React, api), pageSize = prefs.pageSize;
      var boxes = C.useLoad(React, api, "mail.mailboxList", { accountId: accountId[0] || void 0 }, [accountId[0]]);
      var folders = boxes.data && boxes.data.items || [];
      var unified = React.useState(true), server = React.useState(null), searchRev = React.useRef(0);
      var folder = React.useState(accountId[0] ? "INBOX" : "");
      var search = React.useState(""), q = React.useState(""), unseen = React.useState(false);
      var page = React.useState([]), tokens = page[0];
      var list = Query.useQuery(React, api, {
        action: "mail.messageList",
        args: {
          accountId: accountId[0] || void 0,
          mailbox: folder[0] || void 0,
          unifiedInbox: !accountId[0] && unified[0],
          q: q[0],
          unread: unseen[0],
          limit: pageSize,
          cursor: tokens.at(-1)
        },
        // 后台同步抓到新信只失效「当前账户 + 当前文件夹」这一条，不整页重取。
        invalidateOn: [{
          event: "mail.synced",
          match: function(data2, args) {
            var evt = data2 || {};
            if (evt.accountId && args.accountId && evt.accountId !== args.accountId) return false;
            var box = String(args.mailbox || "INBOX").toUpperCase();
            if (!args.unifiedInbox && evt.mailbox && String(evt.mailbox).toUpperCase() !== box) return false;
            return true;
          }
        }]
      });
      var sel = React.useState(null), msg = React.useState(null), target = React.useState("");
      var bodyState = React.useState({}), busy = React.useState(false), remote = React.useState(null);
      var generation = React.useRef(0), selected = React.useRef(0), busyRef = React.useRef(false);
      React.useEffect(function() {
        return function() {
          generation.current++;
          selected.current++;
          searchRev.current++;
        };
      }, []);
      var pane = React.useRef(null), reading = React.useRef(null), returning = React.useRef(null);
      var attachmentUpdates = React.useRef(/* @__PURE__ */ new Map());
      function back() {
        var saved = reading.current;
        close();
        returning.current = saved;
      }
      var expanded = React.useState(false);
      function close() {
        expanded[1](false);
        reading.current = null;
        returning.current = null;
        selected.current++;
        sel[1](null);
        target[1]("");
        bodyState[1]({});
      }
      function clearServer() {
        searchRev.current++;
        server[1](null);
      }
      function searchServer() {
        close();
        var rev = ++searchRev.current;
        server[1]({ loading: true });
        C.call(api, "mail.serverSearch", { accountId: accountId[0], mailbox: folder[0], q: search[0].trim(), unread: unseen[0] }).then(function(r) {
          if (rev !== searchRev.current) return;
          server[1]({ data: r });
          list.refresh();
        }).catch(function(e) {
          if (rev === searchRev.current) server[1]({ error: "\u670D\u52A1\u5668\u641C\u7D22\u5931\u8D25\uFF1A" + C.errText(e) });
        });
      }
      function reset() {
        clearServer();
        close();
        page[1]([]);
        msg[1](null);
      }
      function changeFolder(v) {
        generation.current++;
        busyRef.current = false;
        busy[1](false);
        remote[1](null);
        folder[1](v);
        reset();
      }
      function report(e) {
        msg[1]({ kind: "error", text: C.errText(e) });
      }
      function button(text, click, disabled, kind, Icon2) {
        return h(C.Btn, { h, onClick: click, disabled, kind }, Icon2 ? iconLabel(h, Icon2, text) : text);
      }
      function isUnread(m) {
        return !/\\Seen/.test(String(m.flags || ""));
      }
      function sender(m) {
        return m.fromName || m.from || "\u672A\u77E5\u53D1\u4EF6\u4EBA";
      }
      function senderDetail(m) {
        return m.from && m.fromName && m.from !== m.fromName ? m.fromName + " <" + m.from + ">" : sender(m);
      }
      var upgraded = React.useRef(/* @__PURE__ */ new Set());
      function loadBody(m, force, rev) {
        bodyState[1]({ loading: true });
        C.call(api, "mail.messageBody", { id: m.id, force: !!force }).then(function(r) {
          if (rev !== selected.current) return;
          if (!r || r.ok === false) throw new Error(r && r.message || "\u6B63\u6587\u4E0B\u8F7D\u5931\u8D25");
          if (Array.isArray(r.attachments)) attachmentUpdates.current.set(m.id, {
            hasAttachment: r.attachments.length > 0,
            attachmentName: r.attachments[0]?.filename || ""
          });
          bodyState[1]({ data: r });
          if (!force && r && r.htmlStale && !upgraded.current.has(m.id)) {
            upgraded.current.add(m.id);
            loadBody(m, true, rev);
          }
        }).catch(function(e) {
          if (rev === selected.current) bodyState[1]({ error: C.errText(e) });
        });
      }
      function open(m, continuing) {
        if (bulk.locked()) return;
        if (!continuing || !reading.current) reading.current = Reader.capture(pane.current, items, m.id);
        returning.current = null;
        target[1]("");
        var rev = ++selected.current;
        sel[1](m);
        bodyState[1]({ loading: true });
        C.call(api, "mail.messageGet", { id: m.id }).then(function(d) {
          if (rev !== selected.current) return;
          sel[1](Object.assign({}, m, d));
          loadBody(d, false, rev);
          if (prefs["read.autoSeen"] !== false && isUnread(d) && d.uid > 0) mutate("mail.messageMarkRead", { id: d.id, read: true }, false, rev);
        }).catch(function(e) {
          if (rev === selected.current) bodyState[1]({ error: C.errText(e) });
        });
      }
      var deepId = props.viewParams && props.viewParams.messageId ? String(props.viewParams.messageId) : "";
      var deepDone = React.useRef("");
      React.useEffect(function() {
        if (!deepId || deepDone.current === deepId) return;
        deepDone.current = deepId;
        var rev = ++selected.current;
        bodyState[1]({ loading: true });
        C.call(api, "mail.messageGet", { id: deepId }).then(function(d) {
          if (rev !== selected.current) return;
          sel[1](d);
          loadBody(d, false, rev);
        }).catch(function(e) {
          if (rev !== selected.current) bodyState[1]({ error: "\u6253\u5F00\u6765\u6E90\u90AE\u4EF6\u5931\u8D25\uFF1A" + C.errText(e) });
        });
      }, [deepId]);
      function mutate(action, args, leave, rev) {
        if (busyRef.current) return;
        var epoch = generation.current;
        busyRef.current = true;
        busy[1](true);
        C.call(api, action, args).then(function() {
          if (epoch !== generation.current) return;
          list.refresh();
          if (rev !== selected.current) return;
          if (leave) back();
          else
            sel[1](function(m) {
              if (!m) return m;
              return Object.assign({}, m, {
                flags: (String(m.flags || "").replace(/\\Seen\b/gi, "") + (args.read ? " \\Seen" : "")).trim()
              });
            });
        }).catch(function(e) {
          if (epoch === generation.current) report(e);
        }).finally(function() {
          if (epoch === generation.current) {
            busyRef.current = false;
            busy[1](false);
          }
        });
      }
      function sync(older, onlyFolders) {
        if (!accountId[0] || busyRef.current || !onlyFolders && !canRemote) return;
        var epoch = generation.current, args = { id: accountId[0] };
        if (!onlyFolders) {
          args.mailbox = folder[0];
          args.limit = pageSize;
          if (older) {
            if (!remote[0] || !remote[0].nextBeforeUid) return;
            args.beforeUid = remote[0].nextBeforeUid;
            args.uidValidity = remote[0].uidValidity;
          }
        }
        busyRef.current = true;
        busy[1](true);
        msg[1](null);
        C.call(api, onlyFolders ? "mail.mailboxSync" : "mail.sync", args).then(function(r) {
          if (epoch !== generation.current) return;
          if (onlyFolders) {
            boxes.refresh();
            return;
          }
          remote[1](r);
          list.refresh();
          msg[1]({ kind: "ok", text: "\u6293\u53D6 " + r.fetched + " \u5C01\uFF0C\u65B0\u589E " + r.inserted + " \u5C01" });
        }).catch(function(e) {
          if (epoch === generation.current) report(e);
        }).finally(function() {
          if (epoch === generation.current) {
            busyRef.current = false;
            busy[1](false);
          }
        });
      }
      function changePage(stack) {
        close();
        page[1](stack);
      }
      var current = sel[0], state = bodyState[0], data = state.data || {};
      var result = server[0] || list;
      var hiddenPair = React.useState({}), hidden = hiddenPair[0], setHidden = hiddenPair[1];
      var rawItems = result.data && result.data.items || [], items = rawItems.filter(function(m) {
        return !hidden[m.id];
      }), canSync = !!accountId[0];
      (React.useLayoutEffect || React.useEffect)(function() {
        var ids = new Set((result.data && result.data.items || []).map(function(m) {
          return m.id;
        }));
        setHidden(function(prev) {
          var changed = false, next2 = {};
          Object.keys(prev).forEach(function(id) {
            if (ids.has(id)) next2[id] = true;
            else changed = true;
          });
          return changed ? next2 : prev;
        });
      }, [result.data]);
      var bulkScope = require_bulk().createBulkScope({
        call: function(a, x) {
          return C.call(api, a, x);
        },
        accountId: accountId[0],
        folder: folder[0],
        unified: !accountId[0] && unified[0],
        q: q[0],
        unread: unseen[0],
        serverActive: !!server[0]
      });
      var bulk = require_bulk().useBulk({
        React,
        h,
        api,
        accounts: accs,
        items,
        scope: bulkScope.scope,
        filterArgs: bulkScope.filterArgs,
        fetchAll: bulkScope.fetchAll,
        canSelectAll: bulkScope.canSelectAll,
        selectAllReason: bulkScope.selectAllReason,
        blocked: !!(busy[0] || result.loading || result.error || current),
        onHide: function(ids) {
          setHidden(function(prev) {
            var next2 = Object.assign({}, prev);
            ids.forEach(function(id) {
              next2[id] = true;
            });
            return next2;
          });
        },
        onRestore: function(id) {
          setHidden(function(prev) {
            var next2 = Object.assign({}, prev);
            delete next2[id];
            return next2;
          });
        },
        refresh: (kind, ids) => {
          list.refresh();
          if (server[0]?.data) server[1](require_bulk().updateSearch(server[0], kind, ids, unseen[0]));
        }
      });
      var order = reading.current?.order || [];
      var previous = current && Reader.neighbor(order, items, current.id, -1);
      var next = current && Reader.neighbor(order, items, current.id, 1);
      (React.useLayoutEffect || React.useEffect)(function() {
        if (current || !returning.current || result.loading) return;
        Reader.restore(pane.current, returning.current);
        if (!busy[0]) returning.current = null;
      }, [current, result.data, result.loading, busy[0]]);
      var localOnly = folders.some(function(f) {
        return f.name === folder[0] && f.localOnly;
      });
      var canRemote = canSync && !localOnly;
      var names = Array.from(
        new Set(
          ["INBOX"].concat(
            folders.map(function(f) {
              return f.name;
            })
          )
        )
      );
      function bodyNode() {
        var picked = prefsApi.readBody(prefs, data, current), html = picked.html, files = picked.files, hasText = picked.hasText;
        if (state.loading && !html && !hasText) return h("div", { className: "wbml-state" }, "\u6B63\u6587\u4E0B\u8F7D\u4E2D\u2026");
        if (state.error && !html && !hasText)
          return h(
            "div",
            { className: "wbml-body-fail" },
            "\u6B63\u6587\u4E0B\u8F7D\u5931\u8D25\uFF1A" + state.error,
            // 失败多半是服务器声明的分段尺寸与真实字节不一致，重新同步会整段重抓并重新解析结构。
            button("\u91CD\u65B0\u540C\u6B65", function() {
              loadBody(current, true, selected.current);
            })
          );
        return h(
          "div",
          { className: "wbml-body-wrap" },
          html ? h(MailHtml, { h, React, api, html, attachments: data.attachments || current.attachments || [], title: current.subject, mailId: current.id, remoteDefault: prefs["images.remote"] !== false, mailTheme: prefs["display.mailTheme"] }) : h("pre", { className: "wbml-body" }, data.body || current.body || "\u6B64\u90AE\u4EF6\u65E0\u6587\u5B57\u6B63\u6587"),
          h(Attachments, { h, React, api, localOnly: current.uid <= 0 || !current.uidValidity, items: files }),
          data.truncated || current.bodyTruncated ? h("p", { className: "wbml-body-note" }, "\u6B63\u6587\u8F83\u957F\uFF0C\u5DF2\u622A\u65AD\u663E\u793A\u3002") : null,
          current.uid > 0 ? button("\u91CD\u65B0\u4E0B\u8F7D\u6B63\u6587", function() {
            loadBody(current, true, ++selected.current);
          }) : null
        );
      }
      var body = result.loading ? h("div", { className: "wbml-state" }, "\u52A0\u8F7D\u4E2D\u2026") : result.error ? h(C.Notice, { h, kind: "error", text: result.error }) : h(
        React.Fragment,
        null,
        !items.length ? h(C.Empty, {
          h,
          text: server[0] ? "\u670D\u52A1\u5668\u6CA1\u6709\u5339\u914D\u7684\u90AE\u4EF6" : !accs.length ? "\u8FD8\u6CA1\u6709\u8D26\u6237" : q[0] || unseen[0] ? "\u672A\u627E\u5230\u7B26\u5408\u6761\u4EF6\u7684\u672C\u5730\u90AE\u4EF6" : "\u6CA1\u6709\u672C\u5730\u90AE\u4EF6"
        }) : null,
        h(
          "div",
          { className: "wbml-list" },
          messageRows(h, items, {
            current,
            wrapRow: bulk.wrapRow,
            showSource: !accountId[0],
            lang: props.lang,
            attachmentUpdates: attachmentUpdates.current,
            open,
            sender,
            senderDetail,
            isUnread
          })
        ),
        !server[0] && h(
          "div",
          { className: "wbml-paging" },
          button(
            "\u4E0A\u4E00\u9875",
            function() {
              changePage(tokens.slice(0, -1));
            },
            !tokens.length
          ),
          h("span", null, "\u7B2C " + (tokens.length + 1) + " \u9875"),
          button(
            "\u4E0B\u4E00\u9875",
            function() {
              changePage(tokens.concat(list.data.nextCursor));
            },
            !list.data || !list.data.hasMore
          )
        )
      );
      var compact = isCompactMode(props.display);
      var panels = React.useRef(null);
      if (!panels.current) panels.current = PS.createStore();
      function railNode() {
        return Rail({
          h,
          C,
          ML,
          iconLabel,
          SW,
          button,
          accountId,
          accs,
          canSync,
          unified,
          reset,
          folders,
          folder,
          changeFolder,
          names,
          busy,
          sync,
          canRemote,
          remote,
          localOnly,
          search,
          q,
          unseen,
          clearServer,
          close,
          searchServer,
          server,
          Folder: Folder2,
          Search: Search2,
          Download: Download2
        });
      }
      var listSection = h(
        "section",
        { className: "wbml-pane wbml-listpane", ref: pane, tabIndex: -1 },
        h(
          "div",
          { className: "wbml-pane-head" },
          h(
            "div",
            { className: "wbml-pane-title" },
            h("strong", null, iconLabel(
              h,
              server[0] ? Search2 : folder[0] && folder[0] !== "INBOX" ? Folder2 : folder[0] || unified[0] ? InboxIcon : Mail2,
              server[0] ? "\u670D\u52A1\u5668\u641C\u7D22 \xB7 " + folder[0] : folder[0] || (unified[0] ? "\u7EDF\u4E00\u6536\u4EF6\u7BB1" : "\u5168\u90E8\u90AE\u4EF6")
            )),
            h(
              "span",
              { className: "wbml-muted" },
              result.error || result.loading ? null : (server[0] ? "\u663E\u793A " : "\u672C\u9875 ") + items.length + " \u5C01 \xB7 " + items.filter(isUnread).length + " \u672A\u8BFB" + (server[0]?.data?.truncated ? " \xB7 \u4EC5\u663E\u793A\u6700\u8FD1 50 \u5C01" : "")
            )
          ),
          h(
            "div",
            { className: "wbml-pane-tools" },
            !current ? bulk.tools : null,
            button("\u5237\u65B0\u672C\u5730\u5217\u8868", function() {
              reset();
              list.refresh();
            }, void 0, void 0, Refresh)
          )
        ),
        !current && bulk.toolbar,
        h("div", { className: "wbml-state-box" }, body)
      );
      var detailNode = current ? detailPane(
        h,
        {
          current,
          accountLabel: Reader.accountLabel(accs, current),
          time: C.fmtTime(current.dateAt, props.lang),
          back,
          expanded: expanded[0],
          toggle: () => expanded[1](!expanded[0]),
          previous: previous && !busy[0] ? () => open(previous, true) : null,
          next: next && !busy[0] ? () => open(next, true) : null
        },
        current.uid > 0 ? detailTools({
          h,
          button,
          current,
          unread: isUnread(current),
          busy: busy[0],
          target: target[0],
          setTarget: function(v) {
            target[1](v);
          },
          folders,
          mutate,
          selected: selected.current,
          lang: props.lang,
          senderDetail,
          Slot: props.Slot,
          Mail: Mail2,
          MailOpen: MailOpen2,
          Move,
          Trash: Trash2
        }) : null,
        h(
          "div",
          { className: "wbml-detail-content", key: current.id },
          bodyNode(),
          h(
            ReplyTools,
            Object.assign({}, props, {
              key: current.id,
              message: current,
              body: data.body || current.body || "",
              bodyReady: !!state.data,
              originalAttachments: data.attachments || current.attachments || []
            })
          )
        )
      ) : null;
      var notices = [
        h(C.Notice, { h, key: "e1", kind: "error", text: props.accounts.error || boxes.error }),
        h(C.Notice, { h, key: "e2", kind: msg[0] && msg[0].kind, text: msg[0] && msg[0].text })
      ];
      function compactBar() {
        return h("div", { className: "wbmlc-bar" }, [
          h("button", {
            key: "folders",
            className: "wbmlc-chip",
            onClick: function() {
              panels.current.push({
                id: "mail-folders",
                kind: "bottom",
                title: "\u6587\u4EF6\u5939\u4E0E\u7B5B\u9009",
                render: function() {
                  return h("div", { className: "wbmlc-sheet" }, railNode());
                }
              });
            }
          }, iconLabel(h, folder[0] && folder[0] !== "INBOX" ? Folder2 : InboxIcon, server[0] ? "\u670D\u52A1\u5668\u641C\u7D22" : folder[0] || "\u7EDF\u4E00\u6536\u4EF6\u7BB1", { short: true })),
          h("form", {
            key: "search",
            className: "wbmlc-search",
            onSubmit: function(e) {
              e.preventDefault();
              q[1](search[0].trim());
              reset();
            }
          }, h("input", {
            className: "wbml-input",
            type: "search",
            placeholder: "\u641C\u7D22\u90AE\u4EF6",
            value: search[0],
            onChange: function(e) {
              clearServer();
              close();
              search[1](e.target.value);
            }
          })),
          h("button", {
            key: "unread",
            className: "wbmlc-chip" + (unseen[0] ? " is-on" : ""),
            "aria-pressed": unseen[0] ? "true" : "false",
            onClick: function() {
              unseen[1](!unseen[0]);
              reset();
            }
          }, "\u672A\u8BFB"),
          h("button", {
            key: "refresh",
            className: "wbmlc-icon",
            "aria-label": "\u5237\u65B0\u672C\u5730\u5217\u8868",
            onClick: function() {
              reset();
              list.refresh();
            }
          }, iconLabel(h, Refresh, "\u5237\u65B0", { short: true }))
        ]);
      }
      if (!compact) {
        return h(
          "div",
          { className: "wbml-page is-split wb-fill", "data-wb-layout": "wide" },
          // 页内不再重复渲染「邮件」大标题：宿主顶栏已有视图名，这里只保留一个可访问名。
          h("h2", { className: "wbml-sr-only" }, "\u90AE\u4EF6"),
          notices,
          h(
            "div",
            { className: "wbml-layout" + (current ? " has-detail" : "") },
            railNode(),
            listSection,
            detailNode
          )
        );
      }
      var screen = current ? h("div", { className: "wbmlc-screen", key: "detail", "data-wb-layout": "compact" }, [
        h("div", { className: "wbmlc-bar", key: "bar" }, [
          h("button", {
            key: "back",
            className: "wbmlc-icon",
            "aria-label": "\u8FD4\u56DE\u5217\u8868",
            onClick: back
          }, iconLabel(h, GLYPHS2["arrow-left"], "\u8FD4\u56DE", { short: true })),
          h("strong", { className: "wbmlc-title", key: "t" }, current.subject || "\u65E0\u4E3B\u9898")
        ]),
        h("div", { className: "wbmlc-body", key: "body" }, h("div", { className: "wbml-state-box" }, detailNode))
      ]) : h("div", { className: "wbmlc-screen", key: "list", "data-wb-layout": "compact" }, [notices, compactBar(), listSection]);
      return h(PS.PanelHost, { h, React, store: panels.current }, screen);
    }
    var isCompactMode = DV.isCompact;
    module2.exports.isCompactMode = isCompactMode;
  }
});

// packages/addons/mail/client/ui/provider-util.cjs
var require_provider_util = __commonJS({
  "packages/addons/mail/client/ui/provider-util.cjs"(exports2, module2) {
    "use strict";
    function domainOf(email) {
      var raw = String(email || "").trim().toLowerCase();
      var at = raw.lastIndexOf("@");
      if (at < 0) return "";
      return raw.slice(at + 1).replace(/\.+$/, "");
    }
    function localOf(email) {
      var raw = String(email || "").trim();
      var at = raw.lastIndexOf("@");
      return at < 0 ? raw : raw.slice(0, at);
    }
    function list(table) {
      return table && table.providers || [];
    }
    function providerById(table, id) {
      var arr = list(table);
      for (var i = 0; i < arr.length; i += 1) if (arr[i].id === id) return arr[i];
      return null;
    }
    function detect(table, email) {
      var domain = domainOf(email);
      if (!domain) return null;
      var best = null;
      var arr = list(table);
      for (var i = 0; i < arr.length; i += 1) {
        var domains = arr[i].domains || [];
        for (var j = 0; j < domains.length; j += 1) {
          var d = domains[j];
          if (domain !== d && domain.slice(-(d.length + 1)) !== "." + d) continue;
          if (!best || d.length > best.domain.length) best = { id: arr[i].id, domain: d };
        }
      }
      return best;
    }
    function hostOf(tpl, domain) {
      return String(tpl || "").replace("{domain}", domain);
    }
    function presetFor(table, id, email) {
      var p = providerById(table, id);
      if (!p) return null;
      var domain = domainOf(email) || p.domains && p.domains[0] || "";
      return {
        provider: p.id,
        imapHost: hostOf(p.imapHost, domain),
        imapPort: p.imapPort,
        imapTls: p.imapTls,
        smtpHost: hostOf(p.smtpHost, domain),
        smtpPort: p.smtpPort,
        smtpTls: p.smtpTls,
        username: p.usernameMode === "local" ? localOf(email) : String(email || "").trim()
      };
    }
    function labelOf(provider, lang) {
      if (!provider) return "";
      var l = provider.label || {};
      return lang === "en" ? l.en || l.zh || provider.id : l.zh || l.en || provider.id;
    }
    function hintOf(provider, lang) {
      if (!provider) return "";
      var h = provider.hint || {};
      return lang === "en" ? h.en || h.zh || "" : h.zh || h.en || "";
    }
    module2.exports = {
      domainOf,
      localOf,
      providerById,
      detect,
      presetFor,
      labelOf,
      hintOf
    };
  }
});

// packages/addons/mail/client/ui/vault-gate.cjs
var require_vault_gate = __commonJS({
  "packages/addons/mail/client/ui/vault-gate.cjs"(exports2, module2) {
    "use strict";
    function t(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    module2.exports = function VaultGate(props) {
      var h = props.h;
      var C = props.C;
      var lang = props.lang;
      var vault = props.vault || "loading";
      if (vault === "ready" || vault === "loading") return null;
      var SecretField = props.SecretField;
      var busy = !!props.busy;
      function secret(value, onChange, show, onToggle, id, autoComplete) {
        return h(SecretField, {
          h,
          value,
          onChange,
          show,
          onToggle,
          id,
          autoComplete,
          disabled: busy,
          showLabel: t(lang, "\u663E\u793A\u660E\u6587", "Show plain text"),
          hideLabel: t(lang, "\u9690\u85CF\u660E\u6587", "Hide plain text")
        });
      }
      var body;
      if (vault === "missing") {
        body = h(
          "div",
          { className: "wbml-gate" },
          h("div", { className: "wbml-gate-title" }, t(lang, "\u4FDD\u9669\u7BB1\u63D2\u4EF6\u672A\u5B89\u88C5", "Vault plugin is not installed")),
          h(
            "p",
            { className: "wbml-gate-text" },
            t(
              lang,
              "\u90AE\u4EF6\u6388\u6743\u7801\u53EA\u80FD\u4FDD\u5B58\u5728\u4FDD\u9669\u7BB1\u91CC\u3002\u5148\u5B89\u88C5\u5E76\u521D\u59CB\u5316\u300C\u51ED\u636E\u4FDD\u9669\u7BB1\u300D\u63D2\u4EF6\uFF0C\u518D\u56DE\u5230\u672C\u9875\u9009\u62E9\u51ED\u636E\u3002",
              "Mail credentials can only live in the vault. Install and initialise the Vault plugin, then come back and pick one."
            )
          ),
          h(
            "button",
            { type: "button", className: "wbml-btn", onClick: props.onRetry },
            t(lang, "\u91CD\u65B0\u68C0\u6D4B", "Check again")
          )
        );
      } else if (vault === "init") {
        body = h(
          "div",
          { className: "wbml-gate" },
          h("div", { className: "wbml-gate-title" }, t(lang, "\u4FDD\u9669\u7BB1\u8FD8\u6CA1\u6709\u4E3B\u53E3\u4EE4", "The vault has no master password yet")),
          h(
            "p",
            { className: "wbml-gate-text" },
            t(
              lang,
              "\u8BBE\u7F6E\u4E00\u4E2A\u4E3B\u53E3\u4EE4\uFF08\u81F3\u5C11 12 \u4F4D\uFF09\uFF0C\u7528\u4E8E\u52A0\u5BC6\u8FD9\u53F0\u673A\u5668\u4E0A\u7684\u6240\u6709\u51ED\u636E\u3002\u8BBE\u7F6E\u540E\u4E0D\u80FD\u627E\u56DE\uFF0C\u8BF7\u8BB0\u7262\u3002",
              "Set a master password (12+ characters) that encrypts every credential on this machine. It cannot be recovered, so keep it safe."
            )
          ),
          h("div", { className: "wbml-gate-row" }, secret(props.pass, props.onPass, props.showPass, props.onTogglePass, "wbml-vault-pass", "new-password")),
          h("div", { className: "wbml-gate-row" }, secret(props.pass2, props.onPass2, props.showPass2, props.onTogglePass2, "wbml-vault-pass2", "new-password")),
          h(
            "button",
            { type: "button", className: "wbml-btn primary", disabled: busy, onClick: props.onSubmit },
            busy ? t(lang, "\u5904\u7406\u4E2D\u2026", "Working\u2026") : t(lang, "\u521D\u59CB\u5316\u4FDD\u9669\u7BB1\u5E76\u7EE7\u7EED", "Initialize vault and continue")
          )
        );
      } else {
        body = h(
          "div",
          { className: "wbml-gate" },
          h("div", { className: "wbml-gate-title" }, t(lang, "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A", "The vault is locked")),
          h("p", { className: "wbml-gate-text" }, t(lang, "\u8F93\u5165\u4E3B\u53E3\u4EE4\u89E3\u9501\u540E\u5373\u53EF\u4FDD\u5B58\u8D26\u6237\u3002", "Unlock with your master password to save the account.")),
          h("div", { className: "wbml-gate-row" }, secret(props.pass, props.onPass, props.showPass, props.onTogglePass, "wbml-vault-pass", "current-password")),
          h(
            "button",
            { type: "button", className: "wbml-btn primary", disabled: busy, onClick: props.onSubmit },
            busy ? t(lang, "\u89E3\u9501\u4E2D\u2026", "Unlocking\u2026") : t(lang, "\u89E3\u9501\u5E76\u7EE7\u7EED", "Unlock and continue")
          )
        );
      }
      return h("div", { className: "wbml-gate-wrap" }, body, props.error ? h(C.Notice, { h, text: props.error, kind: "warn" }) : null);
    };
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

// packages/addons/mail/client/ui/set-picker.cjs
var require_set_picker = __commonJS({
  "packages/addons/mail/client/ui/set-picker.cjs"(exports2, module2) {
    "use strict";
    var FilterChecklist = require_filter_checklist();
    function t(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    module2.exports = function SetPicker(props) {
      var h = props.h;
      var C = props.C;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React || require("react");
      var vault = props.vault || "ready";
      var disabled = props.disabled === true;
      var S = React.useState;
      var openS = S(false);
      var qS = S("");
      var rowsS = S([]);
      var loadS = S(false);
      var errS = S("");
      var knownS = S({});
      var boxRef = React.useRef ? React.useRef(null) : { current: null };
      var open = openS[0];
      var rows = rowsS[0];
      var value = String(props.value || "");
      function call(query) {
        return C.call(api, "vault.setList", { type: "account", q: query || "" }).then(function(r) {
          var items = (r && Array.isArray(r.items) ? r.items : []).map(function(x) {
            return { id: x.id, name: x.name, secretCount: x.secretCount || 0 };
          });
          return items;
        });
      }
      function remember(items) {
        knownS[1](function(prev) {
          var next = Object.assign({}, prev);
          items.forEach(function(x) {
            next[x.id] = x;
          });
          return next;
        });
      }
      var canRead = vault !== "loading" && vault !== "missing";
      React.useEffect(function() {
        if (!canRead) return;
        var alive = true;
        loadS[1](true);
        call("").then(function(items) {
          if (!alive) return;
          rowsS[1](items);
          remember(items);
          loadS[1](false);
        }).catch(function(e) {
          if (!alive) return;
          loadS[1](false);
          errS[1](C.errText(e));
        });
        return function() {
          alive = false;
        };
      }, [vault, canRead]);
      React.useEffect(function() {
        if (!open) return;
        var alive = true;
        loadS[1](true);
        errS[1]("");
        var timer = setTimeout(function() {
          call(qS[0]).then(function(items) {
            if (!alive) return;
            rowsS[1](items);
            remember(items);
            loadS[1](false);
          }).catch(function(e) {
            if (!alive) return;
            rowsS[1]([]);
            loadS[1](false);
            errS[1](C.errText(e));
          });
        }, 180);
        return function() {
          alive = false;
          clearTimeout(timer);
        };
      }, [open, qS[0]]);
      React.useEffect(function() {
        if (!open) return;
        function onDown(e) {
          var box = boxRef.current;
          if (box && !box.contains(e.target)) openS[1](false);
        }
        function onKey(e) {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            openS[1](false);
          }
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return function() {
          document.removeEventListener("mousedown", onDown);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      var picked = knownS[0][value] || null;
      var missing = !!value && !picked && !loadS[0];
      var label = !value ? t(lang, "\u9009\u62E9\u96C6\u5408\uFF08\u542B\u8D26\u53F7\u51ED\u636E\uFF09", "Choose a set with an account") : picked ? picked.name + (picked.secretCount ? " \xB7 " + picked.secretCount + " \u6761\u51ED\u636E" : "") : t(lang, "\u96C6\u5408 " + value.slice(0, 8), "Set " + value.slice(0, 8));
      if (vault === "missing") {
        return h(
          "div",
          { className: "wbml-picker" },
          h(
            "div",
            { className: "wbml-picker-note", role: "status" },
            t(
              lang,
              "\u6CA1\u6709\u68C0\u6D4B\u5230\u51ED\u636E\u4FDD\u9669\u7BB1\uFF0C\u65E0\u6CD5\u9009\u62E9\u96C6\u5408\u3002\u5B89\u88C5\u5E76\u521D\u59CB\u5316\u4FDD\u9669\u7BB1\u540E\u5237\u65B0\u672C\u9875\u3002",
              "No vault plugin detected. Install and initialise the vault, then reload."
            )
          )
        );
      }
      if (vault === "loading") {
        return h(
          "div",
          { className: "wbml-picker" },
          h("div", { className: "wbml-picker-note", role: "status" }, t(lang, "\u6B63\u5728\u68C0\u67E5\u4FDD\u9669\u7BB1\u72B6\u6001\u2026", "Checking the vault\u2026"))
        );
      }
      function pick(id) {
        var item = knownS[0][id] || rows.filter(function(x) {
          return x.id === id;
        })[0] || null;
        openS[1](false);
        if (props.onChange) props.onChange(id, item);
      }
      function goVault() {
        openS[1](false);
        var host = typeof window !== "undefined" ? window.__WB_HOST__ : null;
        if (host && typeof host.navigateAddon === "function") host.navigateAddon("wb-addon-vault");
      }
      var emptyText = qS[0] ? t(lang, "\u6CA1\u6709\u5339\u914D\u7684\u8D26\u53F7\u96C6\u5408", "No matching account set") : t(lang, "\u8FD8\u6CA1\u6709\u8D26\u53F7\u96C6\u5408", "No account sets yet");
      return h(
        "div",
        { className: "wbml-picker", ref: boxRef },
        h(
          "button",
          {
            type: "button",
            className: "wbml-picker-trigger" + (value && !missing ? " is-set" : "") + (missing ? " is-missing" : ""),
            disabled,
            "aria-haspopup": "listbox",
            "aria-expanded": open ? "true" : "false",
            onClick: function() {
              openS[1](!open);
            }
          },
          h("span", { className: "wbml-picker-label" }, label),
          h("span", { className: "wbml-picker-caret", "aria-hidden": "true" }, "\u25BE")
        ),
        missing ? h(
          "p",
          { className: "wbml-picker-warn" },
          t(lang, "\u539F\u8D26\u53F7\u96C6\u5408\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9", "The bound account set is gone \u2014 pick another one")
        ) : null,
        open ? h(
          "div",
          { className: "wbml-picker-panel", role: "listbox", "aria-label": t(lang, "\u9009\u62E9\u96C6\u5408\uFF08\u542B\u8D26\u53F7\u51ED\u636E\uFF09", "Choose a set with an account") },
          h(FilterChecklist, {
            mode: "single",
            items: rows.map(function(x) {
              return { id: x.id, name: x.name, meta: t(lang, x.secretCount + " \u6761\u51ED\u636E", x.secretCount + " credentials") };
            }),
            selected: value ? [value] : [],
            onPick: pick,
            query: qS[0],
            onQuery: function(v) {
              qS[1](v);
            },
            title: t(lang, "\u51ED\u636E\u96C6\u5408", "Credential sets"),
            total: rows.length,
            searchPlaceholder: t(lang, "\u641C\u7D22\u96C6\u5408\u540D", "Search set name"),
            groupLabel: t(lang, "\u51ED\u636E\u96C6\u5408", "Credential sets"),
            loading: loadS[0],
            emptyText,
            noMatchText: t(lang, "\u6CA1\u6709\u5339\u914D\u7684\u96C6\u5408", "No matching set"),
            loadingText: t(lang, "\u52A0\u8F7D\u4E2D\u2026", "Loading\u2026"),
            disabled
          }),
          errS[0] ? h(C.Notice, { h, kind: "error", text: errS[0] }) : null,
          !rows.length && !loadS[0] ? h(
            "div",
            { className: "wbml-picker-empty" },
            h("span", null, t(lang, "\u8FD8\u6CA1\u6709\u96C6\u5408\uFF0C\u53BB\u4FDD\u9669\u7BB1\u65B0\u5EFA\u4E00\u4E2A\u5E76\u653E\u5165\u4E00\u6761\u300C\u8D26\u53F7\u300D\u7C7B\u578B\u7684\u51ED\u636E", "No sets yet \u2014 create one in the vault and add an account credential")),
            h(
              "button",
              { type: "button", className: "wbml-btn", onClick: goVault },
              t(lang, "\u53BB\u4FDD\u9669\u7BB1", "Open vault")
            )
          ) : null
        ) : null
      );
    };
  }
});

// packages/addons/mail/client/ui/secret-picker.cjs
var require_secret_picker = __commonJS({
  "packages/addons/mail/client/ui/secret-picker.cjs"(exports2, module2) {
    "use strict";
    var FilterChecklist = require_filter_checklist();
    var PAGE = 20;
    var KIND_LABEL = {
      password: "\u5BC6\u7801",
      phone: "\u624B\u673A\u53F7",
      id_card: "\u8EAB\u4EFD\u8BC1\u53F7",
      token: "Token | Key",
      app_password: "\u6388\u6743\u7801",
      text: "\u6587\u672C",
      other: "\u5176\u5B83"
    };
    var KIND_LABEL_EN = {
      password: "Password",
      phone: "Phone",
      id_card: "ID card",
      token: "Token | Key",
      app_password: "App password",
      text: "Text",
      other: "Other"
    };
    function t(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    function kindText(lang, kind) {
      var map = lang === "en" ? KIND_LABEL_EN : KIND_LABEL;
      return map[kind] || kind || t(lang, "\u51ED\u636E", "Credential");
    }
    function metaOf(item) {
      var m = item && item.meta;
      if (!m || typeof m !== "object") return "";
      var u = m.username || m.user || m.login || "";
      return typeof u === "string" ? u : "";
    }
    module2.exports = function SecretPicker(props) {
      var h = props.h;
      var C = props.C;
      var api = props.api;
      var lang = props.lang || "zh";
      var React = props.React || require("react");
      var vault = props.vault || "ready";
      var disabled = props.disabled === true;
      var accountSetId = String(props.accountSetId || "").trim();
      var S = React.useState;
      var openS = S(false);
      var qS = S("");
      var rowsS = S([]);
      var allS = S([]);
      var pageS = S(1);
      var loadS = S(false);
      var errS = S("");
      var knownS = S({});
      var boxRef = React.useRef ? React.useRef(null) : { current: null };
      var open = openS[0];
      var rows = rowsS[0];
      var all = allS[0];
      var value = String(props.value || "");
      function call(query) {
        if (accountSetId) {
          return C.call(api, "vault.setGet", { id: accountSetId }).then(function(r) {
            var set = r && r.result !== void 0 ? r.result : r;
            var secrets = set && Array.isArray(set.secrets) ? set.secrets : [];
            var q = String(query || "").trim().toLowerCase();
            return secrets.filter(function(x) {
              if (!q) return true;
              return (String(x.name || "") + " " + String(x.kind || "")).toLowerCase().indexOf(q) >= 0;
            }).map(function(x) {
              return { id: x.id, name: x.name, kind: x.kind, meta: x.meta };
            });
          });
        }
        return C.call(api, "vault.secretList", { q: query || "" }).then(function(r) {
          var items = (r && Array.isArray(r.items) ? r.items : []).map(function(x) {
            return { id: x.id, name: x.name, kind: x.kind, meta: x.meta };
          });
          return items;
        });
      }
      function remember(items) {
        knownS[1](function(prev) {
          var next = Object.assign({}, prev);
          items.forEach(function(x) {
            next[x.id] = x;
          });
          return next;
        });
      }
      React.useEffect(function() {
        if (vault !== "ready") return;
        var alive = true;
        loadS[1](true);
        call("").then(function(items) {
          if (!alive) return;
          allS[1](items);
          remember(items);
          loadS[1](false);
        }).catch(function(e) {
          if (!alive) return;
          loadS[1](false);
          errS[1](C.errText(e));
        });
        return function() {
          alive = false;
        };
      }, [vault, accountSetId]);
      React.useEffect(function() {
        if (!open) return;
        var alive = true;
        loadS[1](true);
        errS[1]("");
        var timer = setTimeout(function() {
          call(qS[0]).then(function(items) {
            if (!alive) return;
            rowsS[1](items);
            pageS[1](1);
            remember(items);
            loadS[1](false);
          }).catch(function(e) {
            if (!alive) return;
            rowsS[1]([]);
            loadS[1](false);
            errS[1](C.errText(e));
          });
        }, 180);
        return function() {
          alive = false;
          clearTimeout(timer);
        };
      }, [open, qS[0], accountSetId]);
      React.useEffect(function() {
        if (!open) return;
        function onDown(e) {
          var box = boxRef.current;
          if (box && !box.contains(e.target)) openS[1](false);
        }
        function onKey(e) {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            openS[1](false);
          }
        }
        document.addEventListener("mousedown", onDown);
        document.addEventListener("keydown", onKey);
        return function() {
          document.removeEventListener("mousedown", onDown);
          document.removeEventListener("keydown", onKey);
        };
      }, [open]);
      var known = knownS[0];
      var picked = known[value] || null;
      var missing = !!value && !picked && !loadS[0];
      var label = !value ? accountSetId ? t(lang, "\u9009\u62E9\u96C6\u5408\u91CC\u7684\u6388\u6743\u7801", "Choose a credential in this set") : t(lang, "\u9009\u62E9\u4FDD\u9669\u7BB1\u51ED\u636E", "Choose a vault credential") : picked ? picked.name + " \xB7 " + kindText(lang, picked.kind) : t(lang, "\u51ED\u636E " + value.slice(0, 8), "Credential " + value.slice(0, 8));
      if (vault === "missing") {
        return h(
          "div",
          { className: "wbml-picker" },
          h(
            "div",
            { className: "wbml-picker-note", role: "status" },
            t(
              lang,
              "\u6CA1\u6709\u68C0\u6D4B\u5230\u51ED\u636E\u4FDD\u9669\u7BB1\uFF0C\u65E0\u6CD5\u9009\u62E9\u51ED\u636E\u3002\u5B89\u88C5\u5E76\u521D\u59CB\u5316\u4FDD\u9669\u7BB1\u540E\u5237\u65B0\u672C\u9875\u3002",
              "No vault plugin detected. Install and initialise the vault, then reload."
            )
          )
        );
      }
      if (vault === "locked" || vault === "init" || vault === "loading") {
        return h(
          "div",
          { className: "wbml-picker" },
          h(
            "div",
            { className: "wbml-picker-note", role: "status" },
            vault === "loading" ? t(lang, "\u6B63\u5728\u68C0\u67E5\u4FDD\u9669\u7BB1\u72B6\u6001\u2026", "Checking the vault\u2026") : t(
              lang,
              "\u4FDD\u9669\u7BB1\u5DF2\u9501\u5B9A\u6216\u672A\u521D\u59CB\u5316\uFF0C\u5148\u5728\u90A3\u91CC\u5EFA\u597D\u51ED\u636E\uFF1B\u89E3\u9501\u540E\u5373\u53EF\u5728\u8FD9\u91CC\u9009\u62E9\u3002",
              "The vault is locked or uninitialised \u2014 create the credential there first, then unlock to pick it."
            )
          )
        );
      }
      var shown = rows.slice(0, pageS[0] * PAGE);
      var hasMore = pageS[0] * PAGE < rows.length;
      var noRows = !loadS[0] && !rows.length;
      function pick(id) {
        var item = known[id] || null;
        openS[1](false);
        if (props.onChange) props.onChange(id, item);
      }
      function goVault() {
        openS[1](false);
        var host = typeof window !== "undefined" ? window.__WB_HOST__ : null;
        if (host && typeof host.navigateAddon === "function") host.navigateAddon("wb-addon-vault");
      }
      return h(
        "div",
        { className: "wbml-picker", ref: boxRef },
        h(
          "button",
          {
            type: "button",
            className: "wbml-picker-trigger" + (value && !missing ? " is-set" : "") + (missing ? " is-missing" : ""),
            disabled,
            "aria-haspopup": "listbox",
            "aria-expanded": open ? "true" : "false",
            onClick: function() {
              openS[1](!open);
            }
          },
          h("span", { className: "wbml-picker-label" }, label),
          h("span", { className: "wbml-picker-caret", "aria-hidden": "true" }, "\u25BE")
        ),
        missing ? h(
          "p",
          { className: "wbml-picker-warn" },
          t(lang, "\u539F\u51ED\u636E\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u65B0\u9009\u62E9", "The bound credential is gone \u2014 pick another one")
        ) : null,
        open ? h(
          "div",
          { className: "wbml-picker-panel", role: "dialog", "aria-label": t(lang, "\u9009\u62E9\u51ED\u636E", "Choose a credential") },
          h(FilterChecklist, {
            mode: "single",
            items: shown.map(function(x) {
              var sub = metaOf(x);
              return { id: x.id, name: x.name, meta: kindText(lang, x.kind) + (sub ? " \xB7 " + sub : "") };
            }),
            selected: value ? [value] : [],
            onPick: pick,
            query: qS[0],
            onQuery: function(v) {
              qS[1](v);
            },
            title: t(lang, "\u4FDD\u9669\u7BB1\u51ED\u636E", "Vault credentials"),
            total: rows.length,
            searchPlaceholder: t(lang, "\u641C\u7D22\u51ED\u636E\u540D\u79F0\u6216\u5907\u6CE8", "Search by name or note"),
            groupLabel: t(lang, "\u4FDD\u9669\u7BB1\u51ED\u636E", "Vault credentials"),
            loading: loadS[0],
            hasMore,
            onLoadMore: function() {
              pageS[1](pageS[0] + 1);
            },
            emptyText: accountSetId ? t(lang, "\u8FD9\u4E2A\u8D26\u53F7\u96C6\u5408\u91CC\u8FD8\u6CA1\u6709\u51ED\u636E", "This account set has no credentials yet") : t(lang, "\u8FD8\u6CA1\u6709\u51ED\u636E", "No credentials yet"),
            noMatchText: t(lang, "\u6CA1\u6709\u5339\u914D\u7684\u51ED\u636E", "No matching credential"),
            noMoreText: rows.length > PAGE ? t(lang, "\u6CA1\u6709\u66F4\u591A", "No more") : "",
            loadingText: t(lang, "\u52A0\u8F7D\u4E2D\u2026", "Loading\u2026"),
            disabled
          }),
          errS[0] ? h(C.Notice, { h, kind: "error", text: errS[0] }) : null,
          rows.length ? h(
            "div",
            { className: "wbml-picker-foot" },
            t(
              lang,
              "\u5DF2\u52A0\u8F7D " + shown.length + " / \u5171 " + rows.length,
              "Loaded " + shown.length + " of " + rows.length
            )
          ) : null,
          noRows && !qS[0] && !accountSetId ? h(
            "div",
            { className: "wbml-picker-empty" },
            h("span", null, t(lang, "\u8FD8\u6CA1\u6709\u51ED\u636E\uFF0C\u53BB\u4FDD\u9669\u7BB1\u65B0\u5EFA", "No credentials yet \u2014 create one in the vault")),
            h(
              "button",
              { type: "button", className: "wbml-btn", onClick: goVault },
              t(lang, "\u53BB\u4FDD\u9669\u7BB1", "Open vault")
            )
          ) : null
        ) : null
      );
    };
    module2.exports.PAGE = PAGE;
    module2.exports.KIND_LABEL = KIND_LABEL;
  }
});

// packages/addons/mail/lib/domain/probe-error.js
var probe_error_exports = {};
__export(probe_error_exports, {
  ERROR_CLASSES: () => ERROR_CLASSES,
  ERROR_TEXT: () => ERROR_TEXT,
  classifyProbeError: () => classifyProbeError
});
function classifyProbeError(e) {
  const code = String(e && e.code || "");
  const msg = String(e && (e.message || e) || "");
  const s = code + " " + msg;
  if (/不支持\s*starttls/i.test(msg)) return "starttls";
  if (TLS_CODE.has(code) || /certificate|证书|self[- ]signed|wrong version number|ssl/i.test(s)) return "tls";
  if (DNS_CODE.has(code) || /getaddrinfo|enotfound|域名解析/i.test(s)) return "dns";
  if (REFUSED_CODE.has(code) || /econnrefused|连接被拒绝|connection refused/i.test(s)) return "refused";
  if (code === "ETIMEDOUT" || /超时|timed?\s?out/i.test(s)) return "timeout";
  if (AUTH_RE.test(s)) return "auth";
  if (code === "EFRAME" || /分段长度与服务器声明不符|尺寸与声明|分段不存在|邮件结构(?:已改变|不完整)|无法解析 IMAP 分段/.test(msg)) return "eframe";
  return "unknown";
}
var ERROR_CLASSES, AUTH_RE, TLS_CODE, REFUSED_CODE, DNS_CODE, ERROR_TEXT;
var init_probe_error = __esm({
  "packages/addons/mail/lib/domain/probe-error.js"() {
    ERROR_CLASSES = ["auth", "dns", "refused", "timeout", "tls", "starttls", "eframe", "unknown"];
    AUTH_RE = /authenticationfailed|invalid credentials|login failed|imap 登录失败|smtp (用户名|密码) 失败|\b535\b|\b5\.7\.8\b|\bauth(?:entication)? failed\b/i;
    TLS_CODE = /* @__PURE__ */ new Set([
      "ERR_TLS_CERT_ALTNAME_INVALID",
      "DEPTH_ZERO_SELF_SIGNED_CERT",
      "SELF_SIGNED_CERT_IN_CHAIN",
      "CERT_HAS_EXPIRED",
      "UNABLE_TO_VERIFY_LEAF_SIGNATURE",
      "ERR_SSL_WRONG_VERSION_NUMBER",
      "EPROTO",
      "ERR_SSL_WRONG_SSL_VERSION"
    ]);
    REFUSED_CODE = /* @__PURE__ */ new Set(["ECONNREFUSED", "ECONNRESET", "EHOSTUNREACH", "ENETUNREACH", "EADDRNOTAVAIL"]);
    DNS_CODE = /* @__PURE__ */ new Set(["ENOTFOUND", "EAI_AGAIN", "EAI_FAIL"]);
    ERROR_TEXT = {
      auth: {
        zh: "\u8D26\u53F7\u6216\u6388\u6743\u7801\u4E0D\u5BF9\u3002QQ/\u7F51\u6613/Gmail/iCloud \u9700\u8981\u300C\u6388\u6743\u7801\u300D\uFF0C\u4E0D\u662F\u7F51\u9875\u767B\u5F55\u5BC6\u7801\u3002",
        en: "Wrong account or password. QQ/NetEase/Gmail/iCloud need an app password, not your web login password."
      },
      dns: {
        zh: "\u670D\u52A1\u5668\u5730\u5740\u89E3\u6790\u5931\u8D25\uFF0C\u68C0\u67E5\u4E3B\u673A\u540D\u662F\u5426\u5199\u9519\uFF08\u4F8B\u5982 imap.qq.com\uFF09\u3002",
        en: "Host name could not be resolved; check the server address (for example imap.qq.com)."
      },
      refused: {
        zh: "\u7AEF\u53E3\u6CA1\u6709\u54CD\u5E94\uFF0C\u68C0\u67E5\u7AEF\u53E3\u53F7\u4E0E\u670D\u52A1\u5668\u662F\u5426\u7981\u7528\u4E86\u8BE5\u534F\u8BAE\u3002",
        en: "The port did not answer; check the port number and whether the server disables that protocol."
      },
      timeout: {
        zh: "\u8FDE\u63A5\u8D85\u65F6\uFF0C\u53EF\u80FD\u662F\u7F51\u7EDC\u6216\u9632\u706B\u5899\u62E6\u622A\u4E86 993/465/587 \u7AEF\u53E3\u3002",
        en: "Connection timed out; the network or firewall may block ports 993/465/587."
      },
      tls: {
        zh: "TLS \u63E1\u624B\u5931\u8D25\uFF0C\u68C0\u67E5\u7AEF\u53E3\u4E0E\u52A0\u5BC6\u65B9\u5F0F\u662F\u5426\u5339\u914D\uFF08993 \u7528 SSL/TLS\uFF0C587 \u7528 STARTTLS\uFF09\u3002",
        en: "TLS handshake failed; check that port and encryption match (993 uses SSL/TLS, 587 uses STARTTLS)."
      },
      starttls: {
        zh: "\u670D\u52A1\u5668\u4E0D\u652F\u6301 STARTTLS\uFF0C\u8BF7\u6539\u7528 993/465 \u7684\u9690\u5F0F TLS \u7AEF\u53E3\u3002",
        en: "The server does not support STARTTLS; use an implicit-TLS port such as 993 or 465."
      },
      eframe: {
        zh: "\u670D\u52A1\u5668\u8FD4\u56DE\u7684\u6B63\u6587\u5C3A\u5BF8\u4E0E\u5B83\u58F0\u660E\u7684\u7ED3\u6784\u4E0D\u4E00\u81F4\uFF0C\u8FD9\u5C01\u90AE\u4EF6\u9700\u8981\u91CD\u65B0\u540C\u6B65\u4E00\u6B21\u3002",
        en: "The server returned body bytes that do not match the declared structure; re-sync this mail."
      },
      unknown: {
        zh: "\u8FDE\u63A5\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u670D\u52A1\u5668\u5730\u5740\u3001\u7AEF\u53E3\u4E0E\u6388\u6743\u7801\u3002",
        en: "Connection failed; check the server address, port and app password."
      }
    };
  }
});

// packages/addons/mail/client/ui/provider-chips.cjs
var require_provider_chips = __commonJS({
  "packages/addons/mail/client/ui/provider-chips.cjs"(exports2, module2) {
    "use strict";
    var util = require_provider_util();
    module2.exports = function ProviderChips(props) {
      var h = props.h;
      var lang = props.lang;
      var arr = props.providers && props.providers.providers || [];
      return h(
        "div",
        { className: "wbml-chips", role: "radiogroup", "aria-label": lang === "en" ? "Mail provider" : "\u90AE\u7BB1\u670D\u52A1\u5546" },
        arr.map(function(p) {
          var on = p.id === props.value;
          return h(
            "button",
            {
              key: p.id,
              type: "button",
              role: "radio",
              "aria-checked": on ? "true" : "false",
              className: "wbml-chip" + (on ? " on" : ""),
              onClick: function() {
                props.onPick(p.id);
              }
            },
            util.labelOf(p, lang)
          );
        })
      );
    };
  }
});

// packages/addons/mail/client/ui/account-form.cjs
var require_account_form = __commonJS({
  "packages/addons/mail/client/ui/account-form.cjs"(exports2, module2) {
    "use strict";
    var util = require_provider_util();
    var VaultGate = require_vault_gate();
    var SetPicker = require_set_picker();
    var SecretPicker = require_secret_picker();
    var probe = (init_probe_error(), __toCommonJS(probe_error_exports));
    var SW = require_switch();
    var NF = require_number_field();
    var PORT = { min: 1, max: 65535, integer: true };
    function t(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    module2.exports = function AccountForm(props) {
      var h = props.h;
      var React = props.React;
      var C = props.C;
      var api = props.api;
      var lang = props.lang;
      var SecretField = props.SecretField;
      var providers = props.providers || { providers: [] };
      var editing = props.account || null;
      var S = React.useState;
      function domainsOf(id) {
        var p = util.providerById(providers, id);
        return p && p.domains || [];
      }
      function compose(local, domain) {
        var l = String(local || "").trim();
        return l ? l + "@" + domain : "";
      }
      function initial() {
        var base = util.presetFor(providers, "qq", "") || {
          provider: "qq",
          imapHost: "",
          imapPort: 993,
          imapTls: true,
          smtpHost: "",
          smtpPort: 465,
          smtpTls: true
        };
        base.email = "";
        base.name = "";
        base.accountSetId = "";
        base.secretId = "";
        base.advanced = false;
        var baseDoms = domainsOf("qq");
        base.domain = baseDoms.length ? baseDoms[0] : "";
        if (!editing) return base;
        var hitProvider = util.detect(providers, editing.email);
        return Object.assign(base, {
          provider: hitProvider ? hitProvider.id : "other",
          domain: util.domainOf(editing.email) || base.domain,
          email: editing.email || "",
          name: editing.name || "",
          accountSetId: editing.accountSetId || "",
          imapHost: editing.imapHost || "",
          imapPort: editing.imapPort || 993,
          imapTls: editing.imapTls !== false,
          smtpHost: editing.smtpHost || "",
          smtpPort: editing.smtpPort || 465,
          smtpTls: editing.smtpTls !== false,
          secretId: editing.secretId || "",
          advanced: true
        });
      }
      var fs = S(initial);
      var f = fs[0];
      var setF = fs[1];
      var touchedS = S(!!editing);
      var vaultS = S("loading");
      var passS = S("");
      var pass2S = S("");
      var showS = S({ pass: false, pass2: false });
      var vaultErrS = S("");
      var afterS = S("");
      var probeS = S(null);
      var busyS = S({ save: false, probe: false, vault: false });
      var errS = S("");
      var noticeS = S("");
      var portS = S({ imap: true, smtp: true });
      var vault = vaultS[0];
      var busy = busyS[0];
      function upd(patch) {
        setF(function(prev) {
          return Object.assign({}, prev, patch);
        });
      }
      function setBusy(key, on) {
        setBusyState(function(prev) {
          var next = Object.assign({}, prev);
          next[key] = on;
          return next;
        });
      }
      var setBusyState = busyS[1];
      function setProbe(value) {
        probeS[1](value);
      }
      function setErr(value) {
        errS[1](value);
      }
      function setNotice(value) {
        noticeS[1](value);
      }
      function setPortOk(key, ok) {
        var field2 = key === "imapPort" ? "imap" : "smtp";
        if (portS[0][field2] === ok) return;
        var next = Object.assign({}, portS[0]);
        next[field2] = ok;
        portS[1](next);
      }
      function portOk() {
        return portS[0].imap !== false && portS[0].smtp !== false;
      }
      function checkVault() {
        return C.call(api, "vault.status").then(function(r2) {
          var state = !r2 || !r2.initialized ? "init" : r2.locked ? "locked" : "ready";
          vaultS[1](state);
          return state;
        }).catch(function() {
          vaultS[1]("missing");
          return "missing";
        });
      }
      React.useEffect(function() {
        checkVault();
      }, []);
      function applyPreset(id, email) {
        var doms = domainsOf(id);
        var local = util.localOf(email);
        var dom = util.domainOf(email);
        if (id !== "other" && doms.length && doms.indexOf(dom) < 0) dom = doms[0];
        var next = id === "other" ? String(email || "") : compose(local, dom);
        var p = util.presetFor(providers, id, next);
        if (!p) return;
        upd({ provider: id, email: next, domain: id === "other" ? "" : dom, imapHost: p.imapHost, imapPort: p.imapPort, imapTls: p.imapTls, smtpHost: p.smtpHost, smtpPort: p.smtpPort, smtpTls: p.smtpTls, advanced: id === "other" });
        portS[1]({ imap: true, smtp: true });
      }
      function onPick(id) {
        touchedS[1](true);
        setProbe(null);
        applyPreset(id, f.email);
      }
      function onPickSet(id) {
        touchedS[1](true);
        setProbe(null);
        setErr("");
        upd({ accountSetId: id, secretId: "", secretName: "", email: "", provider: "other", advanced: true });
        C.call(api, "mail.accountSetPreview", { accountSetId: id }).then(function(r2) {
          var address = String(r2 && r2.email || "").trim();
          if (!address) return;
          var hit = util.detect(providers, address);
          var p = hit ? util.presetFor(providers, hit.id, address) : null;
          var patch = { email: address };
          if (p) {
            setProbe(null);
            patch.provider = hit.id;
            patch.imapHost = p.imapHost;
            patch.imapPort = p.imapPort;
            patch.imapTls = p.imapTls;
            patch.smtpHost = p.smtpHost;
            patch.smtpPort = p.smtpPort;
            patch.smtpTls = p.smtpTls;
            patch.advanced = false;
            portS[1]({ imap: true, smtp: true });
          } else {
            patch.provider = "other";
            patch.advanced = true;
          }
          upd(patch);
        }).catch(function(e) {
          setErr(C.errText(e));
        });
      }
      function validate() {
        if (!String(f.accountSetId || "").trim()) return t(lang, "\u8BF7\u5148\u9009\u62E9\u4FDD\u9669\u7BB1\u91CC\u7684\u96C6\u5408\uFF08\u91CC\u9762\u8981\u6709\u300C\u8D26\u53F7\u300D\u7C7B\u578B\u7684\u51ED\u636E\uFF09", "Pick a vault set that holds an account credential first");
        if (!/^\S+@\S+\.\S+$/.test(String(f.email || "").trim())) return t(lang, "\u6240\u9009\u96C6\u5408\u6CA1\u6709\u53EF\u7528\u7684\u90AE\u7BB1\u8D26\u53F7\uFF0C\u8BF7\u786E\u8BA4\u96C6\u5408\u91CC\u6709\u7C7B\u578B\u4E3A\u300C\u8D26\u53F7\u300D\u7684\u51ED\u636E\u4E14\u5185\u5BB9\u50CF\u90AE\u7BB1", "The selected set has no usable email account");
        if (!String(f.name || "").trim()) return t(lang, "\u8BF7\u586B\u5199\u8D26\u6237\u540D\u79F0", "Enter an account name");
        if (!String(f.imapHost || "").trim()) return t(lang, "\u8BF7\u586B\u5199 IMAP \u670D\u52A1\u5668", "Enter the IMAP server");
        if (!String(f.secretId || "").trim()) {
          return t(lang, "\u8BF7\u5148\u5728\u4FDD\u9669\u7BB1\u65B0\u5EFA\u5E76\u9009\u62E9\u51ED\u636E", "Create a credential in the vault and pick it here");
        }
        var ports = [f.imapPort, f.smtpPort];
        for (var i = 0; i < ports.length; i += 1) {
          var n = Number(ports[i]);
          if (!(n >= 1 && n <= 65535)) return t(lang, "\u7AEF\u53E3\u9700\u5728 1\u201365535 \u4E4B\u95F4", "Port must be between 1 and 65535");
        }
        return "";
      }
      function persist() {
        setErr("");
        setBusy("save", true);
        var payload = {
          name: String(f.name || "").trim(),
          email: String(f.email || "").trim(),
          accountSetId: String(f.accountSetId || "").trim(),
          imapHost: String(f.imapHost || "").trim(),
          imapPort: Number(f.imapPort),
          imapTls: !!f.imapTls,
          smtpHost: String(f.smtpHost || "").trim(),
          smtpPort: Number(f.smtpPort),
          smtpTls: !!f.smtpTls,
          username: String(f.email || "").trim(),
          secretId: String(f.secretId || "").trim()
        };
        var step = editing ? C.call(api, "mail.accountUpdate", Object.assign({ id: editing.id }, payload)) : C.call(api, "mail.accountCreate", payload);
        step.then(function() {
          setBusy("save", false);
          setNotice(t(lang, "\u5DF2\u4FDD\u5B58", "Saved"));
          if (props.onSaved) props.onSaved();
        }).catch(function(e) {
          setBusy("save", false);
          setErr(C.errText(e));
        });
      }
      function submit() {
        if (!portOk()) {
          setErr(t(lang, "\u7AEF\u53E3\u9700\u5728 1\u201365535 \u4E4B\u95F4", "Port must be between 1 and 65535"));
          return;
        }
        var msg = validate();
        if (msg) {
          setErr(msg);
          return;
        }
        setErr("");
        if (vault !== "ready") {
          afterS[1]("save");
          setNotice("");
          if (vault === "loading") checkVault();
          return;
        }
        persist();
      }
      function onVaultSubmit() {
        var p = passS[0];
        if (!p) {
          vaultErrS[1](t(lang, "\u8BF7\u8F93\u5165\u4E3B\u53E3\u4EE4", "Enter the master password"));
          return;
        }
        if (vault === "init" && p !== pass2S[0]) {
          vaultErrS[1](t(lang, "\u4E24\u6B21\u8F93\u5165\u7684\u4E3B\u53E3\u4EE4\u4E0D\u4E00\u81F4", "The two passwords do not match"));
          return;
        }
        vaultErrS[1]("");
        setBusy("vault", true);
        var call = vault === "init" ? C.call(api, "vault.setup", { passphrase: p, mode: "A" }) : C.call(api, "vault.unlock", { passphrase: p });
        call.then(function() {
          setBusy("vault", false);
          passS[1]("");
          pass2S[1]("");
          vaultS[1]("ready");
          if (afterS[0] === "save") {
            afterS[1]("");
            persist();
          }
        }).catch(function(e) {
          setBusy("vault", false);
          vaultErrS[1](C.errText(e));
        });
      }
      function runProbe() {
        if (!portOk()) {
          setErr(t(lang, "\u7AEF\u53E3\u9700\u5728 1\u201365535 \u4E4B\u95F4", "Port must be between 1 and 65535"));
          return;
        }
        var msg = validate();
        if (msg) {
          setErr(msg);
          return;
        }
        setErr("");
        setBusy("probe", true);
        C.call(api, "mail.accountProbe", {
          email: f.email,
          username: f.email,
          imapHost: f.imapHost,
          imapPort: Number(f.imapPort),
          imapTls: !!f.imapTls,
          smtpHost: f.smtpHost,
          smtpPort: Number(f.smtpPort),
          smtpTls: !!f.smtpTls,
          secretId: f.secretId
        }).then(function(r2) {
          setBusy("probe", false);
          setProbe(r2);
        }).catch(function(e) {
          setBusy("probe", false);
          setErr(C.errText(e));
        });
      }
      function field(label, input, hint) {
        return h(C.Field, { h, label, hint }, input);
      }
      function textInput(key, opts) {
        var o = opts || {};
        return h("input", {
          className: "wbml-input",
          type: o.type || "text",
          value: f[key],
          placeholder: o.placeholder || "",
          autoComplete: o.autoComplete || "off",
          onChange: function(e) {
            upd({ [key]: e.target.value });
          }
        });
      }
      function portField(key, label) {
        return h(NF.NumberField, {
          h,
          lang,
          value: f[key],
          min: PORT.min,
          max: PORT.max,
          integer: PORT.integer,
          wide: true,
          ariaLabel: label,
          hint: t(lang, "1\u201365535", "1\u201365535"),
          onCommit: function(next) {
            upd({ [key]: next });
          },
          // 键入过程中就判断草稿合法性，非法时立刻禁用保存/自检。
          onDraft: function(raw) {
            setPortOk(key, NF.validateNumber(raw, { min: PORT.min, max: PORT.max, integer: PORT.integer, lang }).ok);
          },
          onValidChange: function(ok) {
            setPortOk(key, ok);
          }
        });
      }
      function tlsRow(key, label) {
        return h(SW.Switch, {
          h,
          checked: !!f[key],
          label,
          onChange: function(next) {
            upd({ [key]: next });
          }
        });
      }
      var provider = util.providerById(providers, f.provider);
      var probeText = "";
      if (probeS[0]) {
        var r = probeS[0];
        if (r.ok) probeText = t(lang, "\u81EA\u68C0\u901A\u8FC7\uFF1AIMAP \u767B\u5F55\u6210\u529F" + (r.imap ? "\uFF0C\u5217\u51FA " + r.imap.mailboxes + " \u4E2A\u6587\u4EF6\u5939" : "") + (r.smtp ? "\uFF1BSMTP \u8BA4\u8BC1\u6210\u529F" : ""), "Check passed: IMAP login succeeded" + (r.smtp ? " and SMTP authenticated" : ""));
        else {
          var cls = r.errorClass || "unknown";
          var tx = probe.ERROR_TEXT[cls] || probe.ERROR_TEXT.unknown;
          probeText = (lang === "en" ? tx.en : tx.zh) + " " + t(lang, "\uFF08" + cls + "\uFF09", "(" + cls + ")");
        }
      }
      return h(
        "div",
        { className: "wbml-acct-form" },
        h(
          "div",
          { className: "wbml-acct-head" },
          h("strong", null, editing ? t(lang, "\u7F16\u8F91\u8D26\u6237", "Edit account") : t(lang, "\u65B0\u589E\u8D26\u6237", "New account")),
          h("button", { type: "button", className: "wbml-icon-btn", onClick: props.onCancel, title: t(lang, "\u5173\u95ED", "Close") }, "\xD7")
        ),
        h(require_provider_chips(), { h, lang, providers, value: f.provider, onPick }),
        !f.accountSetId && editing ? h("p", { className: "wbml-hint-line" }, t(lang, "\u8FD9\u4E2A\u8D26\u6237\u662F\u65E7\u7248\u8D26\u6237\uFF0C\u8FD8\u6CA1\u6709\u7ED1\u5B9A\u4FDD\u9669\u7BB1\u96C6\u5408\uFF1B\u4FDD\u5B58\u524D\u8BF7\u5148\u9009\u62E9\u4E00\u4E2A\u3002", "This legacy account has no account set yet \u2014 pick one before saving.")) : null,
        h(
          "div",
          { className: "wbml-acct-grid" },
          field(t(lang, "\u4FDD\u9669\u7BB1\u96C6\u5408", "Vault set"), h(SetPicker, {
            h,
            C,
            api,
            React,
            lang,
            vault,
            value: f.accountSetId,
            disabled: busy.save,
            onChange: onPickSet
          }), t(lang, "\u5148\u9009\u4E00\u4E2A\u96C6\u5408\uFF1B\u90AE\u7BB1\u5730\u5740\u7531\u96C6\u5408\u91CC\u7C7B\u578B\u4E3A\u300C\u8D26\u53F7\u300D\u7684\u51ED\u636E\u81EA\u52A8\u5E26\u51FA\u3002", "Pick an account set; the email address comes from its account.")),
          field(t(lang, "\u8D26\u6237\u540D\u79F0", "Account name"), textInput("name", { placeholder: t(lang, "\u4F8B\u5982 \u5DE5\u4F5C\u90AE\u7BB1", "e.g. Work mail") }))
        ),
        field(
          t(lang, "\u90AE\u7BB1\u8D26\u53F7\uFF08\u81EA\u52A8\u5E26\u51FA\uFF09", "Email account (auto)"),
          h("input", {
            className: "wbml-input",
            type: "text",
            value: f.email,
            readOnly: true,
            placeholder: t(lang, "\u9009\u62E9\u96C6\u5408\u540E\u81EA\u52A8\u586B\u5165", "Filled after picking a set")
          }),
          f.accountSetId ? t(lang, "\u5730\u5740\u6765\u81EA\u6240\u9009\u96C6\u5408\u91CC\u7C7B\u578B\u4E3A\u300C\u8D26\u53F7\u300D\u7684\u51ED\u636E\uFF0C\u8981\u6539\u8BF7\u53BB\u4FDD\u9669\u7BB1\u6539\u90A3\u6761\u51ED\u636E\u3002", "The address comes from the account credential in the selected set \u2014 edit that credential in the vault.") : null
        ),
        f.accountSetId ? field(
          t(lang, "\u6388\u6743\u7801\uFF08\u96C6\u5408\u5185\u51ED\u636E\uFF09", "App password (in this set)"),
          h(SecretPicker, {
            h,
            React,
            C,
            api,
            lang,
            vault,
            accountSetId: f.accountSetId,
            value: f.secretId,
            disabled: busy.save || !f.accountSetId,
            onChange: function(id, item) {
              upd({ secretId: id, secretName: item ? item.name : "" });
              setProbe(null);
            }
          }),
          t(
            lang,
            "\u53EA\u5217\u8FD9\u4E2A\u96C6\u5408\u91CC\u7684\u51ED\u636E\uFF1B\u5148\u628A\u6388\u6743\u7801\u653E\u8FDB\u8FD9\u4E2A\u96C6\u5408\u3002",
            "Only credentials in this set are listed here."
          )
        ) : field(
          t(lang, "\u6388\u6743\u7801\uFF08\u96C6\u5408\u5185\u51ED\u636E\uFF09", "App password (in this set)"),
          h("p", { className: "wbml-hint-line" }, t(lang, "\u8BF7\u5148\u9009\u62E9\u8D26\u53F7\u96C6\u5408\uFF0C\u518D\u4ECE\u96C6\u5408\u91CC\u9009\u6388\u6743\u7801\u3002", "Pick an account set first, then choose a credential."))
        ),
        provider && util.hintOf(provider, lang) ? h("p", { className: "wbml-hint-line" }, util.hintOf(provider, lang)) : null,
        !f.advanced && f.imapHost ? h("p", { className: "wbml-hint-line" }, "IMAP " + f.imapHost + ":" + f.imapPort + (f.imapTls ? " TLS" : "") + " \xB7 SMTP " + (f.smtpHost || "\u2014") + ":" + f.smtpPort + (f.smtpTls ? " TLS" : " STARTTLS")) : null,
        !f.advanced ? h("button", { type: "button", className: "wbml-btn", onClick: function() {
          upd({ advanced: true });
        } }, t(lang, "\u5176\u4ED6\u8BBE\u7F6E\uFF08\u4E3B\u673A / \u7AEF\u53E3\uFF09", "Advanced (hosts / ports)")) : h(
          "div",
          { className: "wbml-acct-grid" },
          field(t(lang, "IMAP \u670D\u52A1\u5668", "IMAP server"), textInput("imapHost")),
          field(t(lang, "IMAP \u7AEF\u53E3", "IMAP port"), portField("imapPort", t(lang, "IMAP \u7AEF\u53E3", "IMAP port"))),
          field("", tlsRow("imapTls", t(lang, "IMAP \u9690\u5F0F TLS", "IMAP implicit TLS"))),
          field(t(lang, "SMTP \u670D\u52A1\u5668", "SMTP server"), textInput("smtpHost")),
          field(t(lang, "SMTP \u7AEF\u53E3", "SMTP port"), portField("smtpPort", t(lang, "SMTP \u7AEF\u53E3", "SMTP port"))),
          field("", tlsRow("smtpTls", t(lang, "SMTP \u9690\u5F0F TLS\uFF08\u5173\u6389\u8D70 STARTTLS\uFF09", "SMTP implicit TLS (off = STARTTLS)")))
        ),
        h(VaultGate, {
          h,
          C,
          lang,
          SecretField,
          vault,
          pass: passS[0],
          pass2: pass2S[0],
          showPass: showS[0].pass,
          showPass2: showS[0].pass2,
          onPass: function(v) {
            passS[1](v);
          },
          onPass2: function(v) {
            pass2S[1](v);
          },
          onTogglePass: function() {
            showS[1](Object.assign({}, showS[0], { pass: !showS[0].pass }));
          },
          onTogglePass2: function() {
            showS[1](Object.assign({}, showS[0], { pass2: !showS[0].pass2 }));
          },
          onSubmit: onVaultSubmit,
          busy: busy.vault,
          error: vaultErrS[0],
          onRetry: function() {
            checkVault();
          }
        }),
        probeS[0] ? h(C.Notice, { h, text: probeText, kind: probeS[0].ok ? "ok" : "warn" }) : null,
        errS[0] ? h(C.Notice, { h, text: errS[0], kind: "warn" }) : null,
        noticeS[0] ? h(C.Notice, { h, text: noticeS[0], kind: "ok" }) : null,
        !f.accountSetId ? h("p", { className: "wbml-hint-line" }, t(lang, "\u8BF7\u5148\u9009\u62E9\u96C6\u5408\uFF0C\u672A\u9009\u65F6\u4E0D\u80FD\u4FDD\u5B58\u3002", "Pick an account set before saving.")) : !f.secretId ? h("p", { className: "wbml-hint-line" }, t(lang, "\u8BF7\u4ECE\u6240\u9009\u96C6\u5408\u91CC\u9009\u4E00\u6761\u6388\u6743\u7801\uFF0C\u672A\u9009\u65F6\u4E0D\u80FD\u4FDD\u5B58\u3002", "Pick a credential from the selected set before saving.")) : null,
        h(
          "div",
          { className: "wbml-acct-foot" },
          h(C.Btn, { h, onClick: runProbe, disabled: busy.probe || busy.save || !f.accountSetId || !f.secretId || !portOk() }, busy.probe ? t(lang, "\u81EA\u68C0\u4E2D\u2026", "Checking\u2026") : t(lang, "\u4FDD\u5B58\u524D\u81EA\u68C0", "Check connection")),
          h(C.Btn, { h, kind: "primary", onClick: submit, disabled: busy.save || !f.accountSetId || !f.secretId || !portOk() }, busy.save ? t(lang, "\u4FDD\u5B58\u4E2D\u2026", "Saving\u2026") : t(lang, "\u4FDD\u5B58", "Save")),
          h(C.Btn, { h, onClick: props.onCancel }, t(lang, "\u53D6\u6D88", "Cancel"))
        )
      );
    };
  }
});

// packages/addons/mail/client/ui/account-card.cjs
var require_account_card = __commonJS({
  "packages/addons/mail/client/ui/account-card.cjs"(exports2, module2) {
    "use strict";
    var probe = (init_probe_error(), __toCommonJS(probe_error_exports));
    function t(lang, zh, en) {
      return lang === "en" ? en : zh;
    }
    function resultText(res, lang) {
      if (!res) return "";
      if (res.ok) return t(lang, "\u8FDE\u63A5\u6B63\u5E38\uFF0C\u5DF2\u5217\u51FA\u6587\u4EF6\u5939", "Connected; folders listed");
      var cls = res.errorClass || "unknown";
      var text = probe.ERROR_TEXT[cls] || probe.ERROR_TEXT.unknown;
      return (lang === "en" ? text.en : text.zh) + (res.message ? "\uFF08" + res.message + "\uFF09" : "");
    }
    module2.exports = function AccountCard(props) {
      var h = props.h;
      var C = props.C;
      var lang = props.lang;
      var a = props.account || {};
      var res = props.test || null;
      var busy = !!props.busy;
      var last = a.lastMessageAt ? C.fmtTime(a.lastMessageAt, lang) : t(lang, "\u8FD8\u6CA1\u6709\u672C\u5730\u6765\u4FE1", "No local mail yet");
      return h(
        "div",
        { className: "wbml-card" },
        h(
          "div",
          { className: "wbml-card-main" },
          h("div", { className: "wbml-card-title" }, a.name || a.email),
          h("div", { className: "wbml-card-sub" }, a.email, a.username && a.username !== a.email ? " \xB7 " + a.username : ""),
          h(
            "div",
            { className: "wbml-card-meta" },
            a.accountSetName ? t(lang, "\u8D26\u53F7\u96C6\u5408\uFF1A", "Account set: ") + a.accountSetName : a.accountSetId ? t(lang, "\u8D26\u53F7\u96C6\u5408\u5DF2\u5931\u6548\uFF0C\u8BF7\u91CD\u9009", "The account set is gone \u2014 pick another one") : t(lang, "\u672A\u7ED1\u5B9A\u8D26\u53F7\u96C6\u5408", "No account set bound")
          ),
          h("div", { className: "wbml-card-meta" }, (a.imapHost || "\u2014") + ":" + a.imapPort + " \xB7 " + (a.smtpHost || "\u2014") + ":" + a.smtpPort),
          h("div", { className: "wbml-card-meta" }, t(lang, "\u6700\u8FD1\u6765\u4FE1\uFF1A", "Last mail: ") + last)
        ),
        h(
          "div",
          { className: "wbml-card-actions" },
          h(C.Btn, { h, onClick: props.onEdit, disabled: busy }, t(lang, "\u7F16\u8F91", "Edit")),
          h(C.Btn, { h, onClick: props.onTest, disabled: busy }, busy ? t(lang, "\u6D4B\u8BD5\u4E2D\u2026", "Testing\u2026") : t(lang, "\u6D4B\u8BD5", "Test")),
          h(C.Btn, { h, kind: "danger", onClick: props.onDelete, disabled: busy }, t(lang, "\u5220\u9664", "Delete"))
        ),
        res ? h(
          "div",
          { className: "wbml-card-result " + (res.ok ? "ok" : "fail"), role: "status" },
          h(C.Pill, { h, kind: res.ok ? "ok" : "error" }, res.ok ? t(lang, "\u901A\u8FC7", "OK") : t(lang, "\u5931\u8D25", "Failed")),
          h("span", null, resultText(res, lang))
        ) : null
      );
    };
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs
var eye_off_exports = {};
__export(eye_off_exports, {
  __iconData: () => __iconData26,
  default: () => EyeOff
});
var __iconData26, EyeOff;
var init_eye_off = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/eye-off.mjs"() {
    init_createLucideIcon();
    __iconData26 = {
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
    __iconData26.node;
    EyeOff = createLucideIcon(__iconData26);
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

// packages/addons/mail/client/views/accounts.cjs
var require_accounts = __commonJS({
  "packages/addons/mail/client/views/accounts.cjs"(exports2, module2) {
    "use strict";
    var AccountForm = require_account_form();
    var AccountCard = require_account_card();
    var SecretField = require_secret_field();
    var providerCache = null;
    module2.exports = function Accounts(props) {
      var h = props.h;
      var React = props.React;
      var api = props.api;
      var lang = props.lang || "zh";
      var C = require_common();
      var load = C.useLoad(React, api, "mail.accountList", {}, []);
      var tableS = React.useState(providerCache);
      var openS = React.useState(null);
      var testS = React.useState({});
      var busyS = React.useState("");
      var msgS = React.useState(null);
      var setNameS = React.useState({});
      React.useEffect(function() {
        C.call(api, "vault.setList", { type: "account", q: "" }).then(function(r) {
          var map = {};
          (r && r.items || []).forEach(function(x) {
            map[x.id] = x.name;
          });
          setNameS[1](map);
        }).catch(function() {
          setNameS[1]({});
        });
      }, []);
      React.useEffect(function() {
        if (tableS[0]) return;
        C.call(api, "mail.providerList", {}).then(function(r) {
          providerCache = r;
          tableS[1](r);
        }).catch(function(e) {
          msgS[1]({ kind: "warn", text: C.errText(e) });
        });
      }, []);
      function refresh() {
        load.refresh();
      }
      function close() {
        openS[1](null);
      }
      function test(a) {
        busyS[1](a.id);
        C.call(api, "mail.accountTest", { id: a.id }).then(function(r) {
          busyS[1]("");
          testS[1](Object.assign({}, testS[0], { [a.id]: r }));
        }).catch(function(e) {
          busyS[1]("");
          msgS[1]({ kind: "warn", text: C.errText(e) });
        });
      }
      function remove(a) {
        var text = lang === "en" ? "Delete account \u201C" + (a.name || a.email) + "\u201D? The vault credential is kept." : "\u5220\u9664\u8D26\u6237\u300C" + (a.name || a.email) + "\u300D\uFF1F\u4FDD\u9669\u7BB1\u91CC\u7684\u51ED\u636E\u4F1A\u4FDD\u7559\u3002";
        if (typeof window !== "undefined" && window.confirm && !window.confirm(text)) return;
        C.call(api, "mail.accountDelete", { id: a.id }).then(function() {
          refresh();
        }).catch(function(e) {
          msgS[1]({ kind: "warn", text: C.errText(e) });
        });
      }
      var items = load.data && load.data.items || [];
      var editing = openS[0];
      var providers = tableS[0] || { providers: [] };
      var loading = load.loading || !tableS[0];
      return h(
        "div",
        { className: "wbml-page" },
        h(
          "div",
          { className: "wbml-head" },
          h("div", null, h("h2", null, lang === "en" ? "Mail accounts" : "\u90AE\u7BB1\u8D26\u6237"), h("p", { className: "wbml-sub" }, lang === "en" ? "Pick a provider, then choose an app-password credential from the vault; this page only stores its id." : "\u5148\u9009\u4FDD\u9669\u7BB1\u91CC\u7684\u8D26\u53F7\u96C6\u5408\uFF0C\u8D26\u53F7\u81EA\u52A8\u5E26\u51FA\uFF0C\u518D\u4ECE\u96C6\u5408\u91CC\u6311\u4E00\u6761\u6388\u6743\u7801\uFF1B\u90AE\u4EF6\u9875\u53EA\u4FDD\u5B58\u51ED\u636E id\u3002")),
          h(C.Btn, { h, kind: "primary", onClick: function() {
            openS[1]({});
          } }, lang === "en" ? "Add account" : "\u6DFB\u52A0\u8D26\u6237")
        ),
        msgS[0] ? h(C.Notice, { h, text: msgS[0].text, kind: msgS[0].kind }) : null,
        editing ? h(AccountForm, {
          h,
          React,
          api,
          C,
          lang,
          SecretField,
          providers,
          account: editing.id ? editing : null,
          onCancel: close,
          onSaved: function() {
            close();
            refresh();
          }
        }) : null,
        loading ? h(C.Empty, { h, text: lang === "en" ? "Loading\u2026" : "\u52A0\u8F7D\u4E2D\u2026" }) : items.length === 0 ? h(C.Empty, { h, text: lang === "en" ? "No accounts yet" : "\u8FD8\u6CA1\u6709\u8D26\u6237\uFF0C\u70B9\u53F3\u4E0A\u89D2\u6DFB\u52A0\u3002" }) : h(
          "div",
          { className: "wbml-cards" },
          items.map(function(a) {
            return h(AccountCard, {
              key: a.id,
              h,
              C,
              lang,
              account: a,
              accountSetName: setNameS[0][a.accountSetId] || "",
              test: testS[0][a.id] || null,
              busy: busyS[0] === a.id,
              onEdit: function() {
                openS[1](a);
              },
              onTest: function() {
                test(a);
              },
              onDelete: function() {
                remove(a);
              }
            });
          })
        )
      );
    };
  }
});

// packages/addons/mail/client/client.src.cjs
var GLYPHS = require_icons2().ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    module.exports = { name: "dsh-workbench-mail", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS = require_styles();
  var I = { mail: GLYPHS["mail"], send: GLYPHS["send"], users: GLYPHS["users"], list: GLYPHS["list"], sliders: GLYPHS["sliders"] };
  function Icon2(p) {
    var C2 = I[p.name] || I.mail;
    return h(C2, { size: 14, strokeWidth: 2, className: "wbg-svg" });
  }
  function tab(n) {
    return function() {
      return h(Icon2, { name: n });
    };
  }
  function withProps(Inner, title) {
    return function(p) {
      return h(Inner, { api: p.api, lang: p.lang === "en" ? "en" : "zh", h, React, title, Slot: host.Slot, viewParams: p.viewParams });
    };
  }
  var C = require_common();
  var Gate = require_lock_gate();
  function gated(Inner, title) {
    return Gate.gate(withProps(Inner, title), h, React, C);
  }
  require_inject_styles()({ id: "wb-mail-style", css: CSS, addon: "wb-addon-mail" });
  var slotBackToMessage = require_slot_back_to_message()({ React, h, C, Icon: Icon2 });
  host.registerAddon({
    id: "wb-addon-mail",
    version: "0.12.16",
    icon: GLYPHS["mail"],
    slots: [{ slot: "item.actions", id: "mail.back-to-message", order: 100, component: slotBackToMessage }],
    views: [
      { id: "messages", icon: tab("mail"), title: { zh: "\u90AE\u4EF6", en: "Messages" }, component: gated(require_messages(), "\u90AE\u4EF6") },
      { id: "compose", icon: tab("send"), title: { zh: "\u5199\u4FE1", en: "Compose" }, component: gated(require_compose(), "\u5199\u4FE1") },
      { id: "accounts", icon: tab("users"), title: { zh: "\u8D26\u6237", en: "Accounts" }, component: gated(require_accounts(), "\u8D26\u6237") }
    ]
  });
  module.exports = { name: "dsh-workbench-mail", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
