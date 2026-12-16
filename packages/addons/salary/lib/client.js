// 由 scripts/build/build-addon-clients.mjs 生成；请修改对应 client/client.src.cjs 后重新构建。
window.__ModuleLoader__ = window.__ModuleLoader__ || { modules: {}, load: function (m) { this.modules[m.id] = m.factory; } };
window.__ModuleLoader__.load({
  id: "dsh-workbench-salary",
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData,
  default: () => ChartColumn
});
var __iconData, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData = {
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
    __iconData.node;
    ChartColumn = createLucideIcon(__iconData);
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData3,
  default: () => List
});
var __iconData3, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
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
    __iconData3.node;
    List = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/wallet.mjs
var wallet_exports = {};
__export(wallet_exports, {
  __iconData: () => __iconData4,
  default: () => Wallet
});
var __iconData4, Wallet;
var init_wallet = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/wallet.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "wallet",
      size: 24,
      node: [
        [
          "path",
          {
            d: "M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1",
            key: "18etb6"
          }
        ],
        ["path", { d: "M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4", key: "xoc0q4" }]
      ]
    };
    __iconData4.node;
    Wallet = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs
var calendar_days_exports = {};
__export(calendar_days_exports, {
  __iconData: () => __iconData5,
  default: () => CalendarDays
});
var __iconData5, CalendarDays;
var init_calendar_days = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/calendar-days.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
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
    __iconData5.node;
    CalendarDays = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData6,
  default: () => Plus
});
var __iconData6, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData6.node;
    Plus = createLucideIcon(__iconData6);
  }
});

// packages/addons/salary/client/ui/icons.cjs
var require_icons2 = __commonJS({
  "packages/addons/salary/client/ui/icons.cjs"(exports2, module2) {
    "use strict";
    var icons = require_icons();
    var set = icons.create("wbsal", {
      "chart-column": (init_chart_column(), __toCommonJS(chart_column_exports)).default,
      "database": (init_database(), __toCommonJS(database_exports)).default,
      "list": (init_list(), __toCommonJS(list_exports)).default,
      "wallet": (init_wallet(), __toCommonJS(wallet_exports)).default,
      "calendar-days": (init_calendar_days(), __toCommonJS(calendar_days_exports)).default,
      "plus": (init_plus(), __toCommonJS(plus_exports)).default
    });
    module2.exports = { ICONS: set.ICONS, Icon: set.Icon, label: set.label };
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

// wb-shared:date-picker-styles
var require_date_picker_styles = __commonJS({
  "wb-shared:date-picker-styles"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：date-picker-styles 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "date-picker-styles")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 date-picker-styles，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["date-picker-styles"];
  }
});

// wb-shared:stepper
var require_stepper = __commonJS({
  "wb-shared:stepper"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：stepper 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "stepper")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 stepper，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["stepper"];
  }
});

// wb-shared:staged-dialog
var require_staged_dialog = __commonJS({
  "wb-shared:staged-dialog"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：staged-dialog 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "staged-dialog")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 staged-dialog，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["staged-dialog"];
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

// wb-shared:sheet
var require_sheet = __commonJS({
  "wb-shared:sheet"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：sheet 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "sheet")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 sheet，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["sheet"];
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

// wb-shared:disclosure
var require_disclosure = __commonJS({
  "wb-shared:disclosure"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：disclosure 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "disclosure")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 disclosure，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["disclosure"];
  }
});

// wb-shared:scroll-strip
var require_scroll_strip = __commonJS({
  "wb-shared:scroll-strip"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：scroll-strip 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "scroll-strip")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 scroll-strip，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["scroll-strip"];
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

// packages/addons/salary/client/ui/v2-styles.cjs
var require_v2_styles = __commonJS({
  "packages/addons/salary/client/ui/v2-styles.cjs"(exports2, module2) {
    "use strict";
    var DISCLOSURE_CSS = require_disclosure().css;
    var STYLES = [
      /* 头区：一行顶栏 + 月份条与三数汇总（中/矮档） */
      ".wbsal-v2-head{display:flex;flex-direction:column;gap:10px;min-width:0}",
      ".wbsal-v2-top{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:44px;min-width:0}",
      ".wbsal-v2-top-main{display:flex;align-items:baseline;gap:8px;min-width:0}",
      ".wbsal-v2-title{margin:0;font-size:16px;font-weight:600;white-space:nowrap}",
      ".wbsal-v2-year{flex:none;min-height:40px;padding:0 8px;border:0;border-radius:8px;background:transparent;color:var(--wb-muted);font:inherit;font-size:13px;white-space:nowrap;cursor:pointer}",
      ".wbsal-v2-year:hover{color:var(--wb-text,inherit);background:var(--wb-surface)}",
      ".wbsal-v2-top-actions{display:flex;align-items:center;gap:8px;flex:none}",
      ".wbsal-v2-filter{position:relative;min-height:40px;padding:0 13px;border:1px solid var(--wb-line);border-radius:999px;background:var(--wb-card);color:inherit;font:inherit;font-size:13px;cursor:pointer}",
      ".wbsal-v2-filter.is-on{border-color:var(--wb-accent);color:var(--wb-accent)}",
      ".wbsal-v2-filter-n{display:inline-flex;align-items:center;justify-content:center;min-width:18px;height:18px;margin-left:5px;padding:0 5px;border-radius:999px;background:var(--wb-accent);color:var(--wb-card);font-size:11px;font-variant-numeric:tabular-nums}",
      ".wbsal-v2-create{flex:none}",
      ".wbsal-v2-months{display:flex;align-items:center;gap:2px;min-width:0}",
      ".wbsal-v2-step{flex:none;width:40px;height:40px;border:0;border-radius:10px;background:transparent;color:var(--wb-muted);font-size:18px;line-height:1;cursor:pointer}",
      ".wbsal-v2-step:hover{background:var(--wb-surface);color:var(--wb-text,inherit)}",
      ".wbsal-v2-step:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:1px}",
      ".wbsal-v2-months-strip{flex:1;min-width:0}",
      ".wbsal-v2-month{display:inline-flex;align-items:center;gap:4px;min-height:40px;padding:0 12px;border:1px solid transparent;border-radius:999px;background:transparent;color:var(--wb-muted);font:inherit;font-size:13px;white-space:nowrap;cursor:pointer;font-variant-numeric:tabular-nums}",
      ".wbsal-v2-month:hover{background:var(--wb-surface);color:var(--wb-text,inherit)}",
      ".wbsal-v2-month.is-active{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted,var(--wb-card))}",
      ".wbsal-v2-month.is-empty{opacity:.55}",
      ".wbsal-v2-month-n{font-size:11px;opacity:.75}",
      ".wbsal-series-strip{display:block;min-width:0}",
      ".wbsal-series-strip button{min-height:40px}",
      ".wbsal-shell-narrow .wbsal-topbar-more{width:auto;min-width:40px;padding:0 10px;font-size:13px;white-space:nowrap}",
      ".wbsal-v2-sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;padding:12px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);min-width:0}",
      ".wbsal-v2-sum-cell{display:flex;flex-direction:column;gap:3px;min-width:0;text-align:right}",
      ".wbsal-v2-sum-label{font-size:12px;color:var(--wb-muted);line-height:1.3}",
      ".wbsal-v2-sum-value{font-size:16px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.01em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbsal-v2-sum-net .wbsal-v2-sum-value{font-size:18px}",
      "@container wbsal (max-width:360px){.wbsal-v2-sum-value{font-size:13px}.wbsal-v2-sum-net .wbsal-v2-sum-value{font-size:15px}.wbsal-v2-sum{padding:10px 8px;gap:4px}.wbsal-pay-sum-net{font-size:21px}.wbsal-pay-tags{font-size:11px}.wbsal-kpi strong{font-size:16px}.wbsal-kpi em{font-size:11px}}",
      ".wbsal-v2-brief{display:flex;flex-direction:column;gap:10px;min-width:0}",
      /* 年台账：年度汇总（窄档竖排、紧凑档一行）+ 发薪月分节（月名/笔数/实发小计 + 一行一笔） */
      ".wbsal-pay-sum{display:flex;flex-direction:column;gap:6px;padding:12px 14px;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);min-width:0}",
      ".wbsal-pay-sum-head{display:flex;align-items:baseline;justify-content:space-between;gap:8px;font-size:12px;color:var(--wb-muted)}",
      ".wbsal-pay-sum-line{display:flex;align-items:baseline;justify-content:space-between;gap:10px;min-width:0}",
      ".wbsal-pay-sum-label{flex:none;font-size:13px;color:var(--wb-muted);white-space:nowrap}",
      ".wbsal-pay-sum-net{font-size:26px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.02em;line-height:1.15;white-space:nowrap}",
      ".wbsal-pay-sum-sub{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap;font-size:12px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
      ".wbsal-pay-sum-sub b{font-weight:600;color:var(--wb-text,inherit)}",
      ".wbsal-pay-sum.is-inline{flex-direction:row;align-items:baseline;flex-wrap:wrap;gap:4px 14px;padding:10px 12px}",
      ".wbsal-pay-sum.is-inline .wbsal-pay-sum-net{font-size:20px}",
      ".wbsal-pay-months{display:flex;flex-direction:column;gap:14px;min-width:0}",
      ".wbsal-pay-month{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbsal-pay-month-head{display:flex;align-items:baseline;gap:8px;padding:0 2px;font-size:12px;color:var(--wb-muted);min-width:0}",
      ".wbsal-pay-month-name{font-size:13px;font-weight:600;color:var(--wb-text,inherit);white-space:nowrap}",
      ".wbsal-pay-month-count{white-space:nowrap}",
      ".wbsal-pay-month-total{margin-left:auto;white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".wbsal-pay-month-total b{font-weight:600;color:var(--wb-text,inherit)}",
      ".wbsal-pay-rows{display:flex;flex-direction:column;border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);overflow:hidden;min-width:0}",
      ".wbsal-pay-row+.wbsal-pay-row{border-top:1px solid var(--wb-line)}",
      ".wbsal-pay-head{display:flex;align-items:center;gap:10px;width:100%;min-height:56px;padding:8px 12px;border:0;background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
      ".wbsal-pay-head:hover{background:var(--wb-surface)}",
      ".wbsal-pay-head:focus-visible{outline:2px solid color-mix(in oklab,var(--wb-accent) 55%,transparent);outline-offset:-2px}",
      ".wbsal-pay-row.is-open .wbsal-pay-head{background:var(--wb-surface)}",
      ".wbsal-pay-day{display:flex;flex-direction:column;align-items:center;flex:none;width:42px}",
      ".wbsal-pay-day b{font-size:17px;font-weight:600;line-height:1.1;font-variant-numeric:tabular-nums}",
      ".wbsal-pay-day em{font-style:normal;font-size:11px;color:var(--wb-muted)}",
      ".wbsal-pay-tags{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:12px;color:var(--wb-muted)}",
      ".wbsal-pay-amount{flex:none;font-size:17px;font-weight:600;font-variant-numeric:tabular-nums;letter-spacing:-.01em;white-space:nowrap;text-align:right}",
      ".wbsal-pay-caret{flex:none;width:16px;text-align:center;color:var(--wb-muted);font-size:11px}",
      /* 条目展开区：日期/结算/用工/所属期 + 备注全文 + 实发直编 + 编辑/删除 */
      ".wbsal-rec-body{display:flex;flex-direction:column;gap:10px;padding:10px 12px 12px;border-top:1px solid var(--wb-line);background:color-mix(in oklab,var(--wb-surface) 55%,transparent)}",
      ".wbsal-rec-facts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 12px;margin:0}",
      ".wbsal-rec-fact{display:flex;align-items:baseline;justify-content:space-between;gap:8px;min-width:0;font-size:13px}",
      ".wbsal-rec-fact dt{color:var(--wb-muted);white-space:nowrap}",
      ".wbsal-rec-fact dd{margin:0;min-width:0;text-align:right;overflow-wrap:anywhere}",
      ".wbsal-rec-note{margin:0;font-size:13px;line-height:1.5;color:var(--wb-text,inherit);overflow-wrap:anywhere}",
      ".wbsal-rec-edit{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbsal-rec-edit-label{font-size:12px;color:var(--wb-muted)}",
      ".wbsal-rec-edit-field{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbsal-rec-edit .wbctl-num{width:100%}",
      ".wbsal-rec-edit .wbctl-num-input{width:100%;font-size:16px;min-height:40px}",
      ".wbsal-rec-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbsal-rec-confirm{display:inline-flex;align-items:center;gap:6px}",
      ".wbsal-danger{color:var(--wb-danger);font-size:13px}",
      /* 表格档：表头吸顶、备注截断、行点开就地展开 */
      ".wbsal-v2-table-wrap{border:1px solid var(--wb-line);border-radius:12px;background:var(--wb-card);overflow:hidden}",
      ".wbsal-v2-table{width:100%;border-collapse:collapse}",
      ".wbsal-v2-table thead th{position:sticky;top:0;z-index:1;background:var(--wb-card);font-weight:600;font-size:12px;color:var(--wb-muted);text-align:left;padding:8px 10px;border-bottom:1px solid var(--wb-line)}",
      ".wbsal-v2-table thead th.wbsal-c-net{text-align:right}",
      ".wbsal-v2-table td{padding:0 10px;height:44px;border-bottom:1px solid var(--wb-line);vertical-align:middle}",
      ".wbsal-v2-table tr:last-child td{border-bottom:0}",
      ".wbsal-v2-table .wbsal-record-row{cursor:pointer}",
      ".wbsal-v2-table .wbsal-record-row:hover td{background:var(--wb-surface)}",
      ".wbsal-v2-table .wbsal-c-net{text-align:right}",
      ".wbsal-v2-table .wbsal-net{font-variant-numeric:tabular-nums;font-weight:600}",
      ".wbsal-v2-col-note{max-width:260px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbsal-v2-table .wbsal-detail-cell{padding:0;height:auto}",
      ".wbsal-v2-table .wbsal-rec-body{border-top:0;background:color-mix(in oklab,var(--wb-surface) 60%,transparent);padding:10px 12px}",
      ".wbsal-v2-table .wbsal-rec-facts{grid-template-columns:repeat(4,minmax(0,1fr))}",
      /* 快捷记一笔底条：金额优先 + 结算分段 + 保存 */
      ".wbsal-v2-quick{display:flex;align-items:center;gap:8px;width:100%;min-width:0}",
      ".wbsal-v2-quick-amount{flex:1;min-width:0}",
      ".wbsal-v2-quick .wbctl-num{width:100%}",
      ".wbsal-v2-quick .wbctl-num-input{width:100%;font-size:16px;min-height:40px}",
      ".wbsal-v2-quick .wbctl-num-hint{display:none}",
      ".wbsal-v2-quick .wbctl-num-err{white-space:nowrap}",
      ".wbsal-v2-seg{display:inline-flex;flex:none;border:1px solid var(--wb-line);border-radius:10px;overflow:hidden;background:var(--wb-card)}",
      ".wbsal-v2-seg button{min-height:40px;padding:0 10px;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:13px;cursor:pointer}",
      ".wbsal-v2-seg button.on{background:color-mix(in oklab,var(--wb-accent) 16%,transparent);color:var(--wb-accent);font-weight:600}",
      ".wbsal-v2-quick-save{flex:none}",
      ".wbsal-v2-quick .wbbar{position:static;box-shadow:none;border-top:0}",
      /* 筛选面板里的发薪月区间 */
      ".wbsal-sheet-range{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-top:8px}",
      ".wbsal-sheet-range-tip{font-size:12px;color:var(--wb-muted)}",
      ".wbsal-sheet-range .wbsal-dp{margin:0}",
      /* 四档真实分化：宽度/高度只压缩形态，不换结构 */
      ".wbsal-shell-narrow .wbsal-page{padding:10px 12px;gap:12px}",
      ".wbsal-shell-narrow .wbsal-v2-title{font-size:16px}",
      ".wbsal-shell-compact .wbsal-page{padding:12px 16px;gap:14px}",
      ".wbsal-shell-mid .wbsal-page{padding:14px 18px;gap:14px}",
      ".wbsal-shell-mid .wbsal-v2-brief{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,auto);align-items:center;gap:12px}",
      ".wbsal-shell-mid .wbsal-v2-sum{padding:10px 12px}",
      ".wbsal-shell-short .wbsal-page{padding:8px 14px;gap:8px}",
      ".wbsal-shell-short .wbsal-v2-top{min-height:36px}",
      ".wbsal-shell-short .wbsal-v2-title{font-size:14px}",
      ".wbsal-shell-short .wbsal-v2-head{gap:6px}",
      ".wbsal-shell-short .wbsal-v2-brief{display:grid;grid-template-columns:minmax(0,1fr) minmax(300px,auto);align-items:center;gap:10px}",
      ".wbsal-shell-short .wbsal-v2-sum{padding:6px 10px}",
      ".wbsal-shell-short .wbsal-v2-sum-value{font-size:14px}",
      ".wbsal-shell-short .wbsal-v2-sum-net .wbsal-v2-sum-value{font-size:15px}",
      ".wbsal-shell-short .wbsal-v2-table td{height:34px}",
      ".wbsal-shell-short .wbsal-v2-table thead th{padding:5px 10px}",
      ".wbsal-shell-short .wbsal-v2-col-emp{display:none}",
      ".wbsal-shell-narrow .wbsal-pay-sum{padding:10px 12px}",
      ".wbsal-shell-narrow .wbsal-pay-sum-net{font-size:24px}",
      /* 统计窄档：单列可展开的构成排行 */
      ".wbsal-v2-rank{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:7px}",
      ".wbsal-v2-rank-row{display:grid;grid-template-columns:minmax(64px,auto) minmax(0,1fr) auto minmax(34px,auto);align-items:center;gap:8px;font-size:13px;min-width:0}",
      ".wbsal-v2-rank-name{color:var(--wb-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}",
      ".wbsal-v2-rank-track{height:6px;border-radius:999px;background:var(--wb-surface);overflow:hidden}",
      ".wbsal-v2-rank-fill{display:block;height:100%;border-radius:999px;background:var(--wb-accent)}",
      ".wbsal-v2-rank-fill.is-deduction{background:var(--wb-warn)}",
      ".wbsal-v2-rank-value{font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbsal-v2-rank-pct{font-style:normal;font-size:12px;color:var(--wb-muted);text-align:right}",
      ".wbsal-v2-rank-card .wb-disc{margin-top:4px}",
      ".wbsal-v2-rank-card .wb-disc-body{padding:8px 2px 2px}"
    ].concat(
      require_scroll_strip().styles,
      require_sticky_bar().styles,
      DISCLOSURE_CSS
    );
    module2.exports = STYLES.join("\n");
  }
});

// packages/addons/salary/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/salary/client/ui/styles.cjs"(exports2, module2) {
    "use strict";
    var BASE = require_client_base_styles()("wbsal");
    var PAGE = [
      /* 页面骨架：外层壳只做容器查询的容器与裁切，页面自己是唯一的滚动叶子。
         容器查询不能选中容器自身，所以 @container 写在 .wbsal-shell 上、规则作用于 .wbsal-page 及其子节点。 */
      ".wbsal-shell{container-type:inline-size;container-name:wbsal;display:flex;flex-direction:column;width:100%;height:100%;min-width:0;min-height:0;overflow:hidden}",
      ".wbsal-page{display:flex;flex-direction:column;gap:18px;padding:22px 24px calc(48px + var(--wb-safe-bottom,0px));box-sizing:border-box;width:100%;flex:1 1 auto;min-height:0;overflow:auto;overscroll-behavior:contain}",
      ".wbsal-head{display:flex;align-items:flex-start;justify-content:space-between;gap:16px;flex-wrap:wrap}",
      ".wbsal-head-main{display:flex;flex-direction:column;gap:4px;min-width:0}",
      ".wbsal-eyebrow{font-size:10.5px;font-weight:600;letter-spacing:.14em;text-transform:uppercase;color:var(--wb-muted)}",
      ".wbsal-head h2,.wbsal-page h2{font-size:21px;font-weight:650;margin:0;letter-spacing:-.01em;color:var(--wb-text,inherit)}",
      ".wbsal-sub{margin:0;font-size:12.5px;color:var(--wb-muted)}",
      ".wbsal-head-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbsal-toolbar{display:flex;align-items:flex-end;gap:14px;flex-wrap:wrap;padding:12px 14px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-surface)}",
      ".wbsal-toolbar .wbsal-field{gap:5px}",
      ".wbsal-toolbar-count{margin-left:auto;font-size:12px;color:var(--wb-muted)}",
      ".wbsal-toolbar-count b{font-variant-numeric:tabular-nums;color:var(--wb-text,inherit)}",
      ".wbsal-toolbar-plain{background:transparent;border:0;padding:0;justify-content:flex-end}",
      ".wbsal-toolbar-end{margin-left:auto;display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      ".wbsal-toolbar-end .wbsal-toolbar-count{margin-left:0}",
      /* 窄档工具条：年度常驻 + 筛选按钮（带角标）+ 记账一行；两个筛选下拉在宽档直接露出。 */
      ".wbsal-filter-count{font-variant-numeric:tabular-nums;font-weight:600}",
      ".wbsal-year{width:96px;flex:0 0 auto}",
      ".wbsal-year .wbsal-field{width:100%}",
      ".wbsal-year .wbsal-input{width:100%;min-width:0}",
      ".wbsal-chips{display:flex;align-items:center;gap:6px;flex-wrap:wrap;padding:0 2px}",
      ".wbsal-chip{display:inline-flex;align-items:center;gap:4px;padding:2px 4px 2px 9px;border:1px solid var(--wb-border);border-radius:999px;background:var(--wb-surface);font-size:11.5px;line-height:1.6;color:inherit}",
      ".wbsal-chip-x{appearance:none;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:13px;line-height:1;padding:2px 5px;border-radius:999px;cursor:pointer}",
      ".wbsal-chip-x:hover{background:color-mix(in srgb,var(--wb-danger) 12%,transparent);color:var(--wb-danger)}",
      ".wbsal-chip-x:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      /* KPI */
      ".wbsal-kpis{display:grid;grid-template-columns:repeat(auto-fit,minmax(186px,1fr));gap:12px}",
      // 金额型 KPI 在 compact/narrow 固定两列：档级由宿主变体给出（.wbsal-kpis-2），不再靠容器查询改列数。
      ".wbsal-kpis-2{grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}",
      // 中档三列：列数由壳类名决定，不写进容器查询。
      ".wbsal-kpis-3{grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}",
      ".wbsal-card{border:1px solid var(--wb-border);border-radius:12px;padding:14px 16px;background:var(--wb-card);box-sizing:border-box;min-width:0}",
      ".wbsal-kpi{display:flex;flex-direction:column;gap:2px}",
      ".wbsal-kpi-head{display:flex;align-items:center;gap:7px;margin-bottom:6px}",
      ".wbsal-kpi-icon{display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;border-radius:8px;background:color-mix(in srgb,var(--wb-accent) 12%,transparent);color:var(--wb-accent);flex:0 0 auto}",
      ".wbsal-kpi span{display:block;font-size:12px;color:var(--wb-muted)}",
      ".wbsal-kpi strong{display:block;font-size:24px;font-weight:680;font-variant-numeric:tabular-nums;line-height:1.15;letter-spacing:-.01em;color:var(--wb-text,inherit)}",
      ".wbsal-kpi em{display:block;font-size:11.5px;font-style:normal;color:var(--wb-muted);margin-top:4px}",
      ".wbsal-kpi em b{font-weight:600;color:var(--wb-ok);font-variant-numeric:tabular-nums}",
      ".wbsal-kpi em b.neg{color:var(--wb-danger)}",
      /* 按钮与输入 */
      ".wbsal-btn{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--wb-border);background:var(--wb-surface);color:var(--wb-text,inherit);border-radius:9px;padding:6px 12px;font-size:12.5px;line-height:1.4;cursor:pointer;transition:border-color .12s,background .12s,color .12s}",
      ".wbsal-btn:hover:not(:disabled){border-color:var(--wb-accent);color:var(--wb-accent)}",
      ".wbsal-btn:disabled{opacity:.5;cursor:default}",
      ".wbsal-btn.primary{background:var(--wb-accent);border-color:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
      ".wbsal-btn.primary:hover:not(:disabled){filter:brightness(1.06);color:var(--dsw-alias-label-primary-inverted)}",
      ".wbsal-btn.danger{color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 35%,transparent)}",
      ".wbsal-btn.danger:hover:not(:disabled){background:color-mix(in srgb,var(--wb-danger) 10%,transparent);color:var(--wb-danger)}",
      ".wbsal-btn.ghost{border-color:transparent;background:color-mix(in srgb,var(--wb-muted) 11%,transparent);color:var(--wb-text,inherit)}",
      ".wbsal-btn.ghost:hover:not(:disabled){background:color-mix(in srgb,var(--wb-accent) 12%,transparent);color:var(--wb-accent)}",
      ".wbsal-input{border:1px solid var(--wb-border);border-radius:8px;padding:7px 9px;font:inherit;font-size:12.5px;background:var(--wb-surface);color:var(--wb-text,inherit);min-width:88px;box-sizing:border-box}",
      ".wbsal-input:focus-visible{outline:2px solid color-mix(in srgb,var(--wb-accent) 45%,transparent);outline-offset:1px;border-color:var(--wb-accent)}",
      ".wbsal-field{display:flex;flex-direction:column;gap:4px;font-size:12px;min-width:0}",
      ".wbsal-label{font-size:11.5px;font-weight:600;color:var(--wb-muted)}",
      ".wbsal-hint{font-size:11px;color:var(--wb-muted)}",
      ".wbsal-muted{font-size:12px;color:var(--wb-muted);min-width:0;overflow-wrap:anywhere}",
      ".wbsal-danger{color:var(--wb-danger);font-size:12px}",
      /* 月份分组 + 记录表 */
      ".wbsal-months{display:flex;flex-direction:column;gap:10px}",
      ".wbsal-month{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:2px 2px 0}",
      ".wbsal-month-title{display:flex;align-items:baseline;gap:8px}",
      ".wbsal-month-title strong{font-size:13.5px;font-weight:650;color:var(--wb-text,inherit)}",
      ".wbsal-month-title span{font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-month-total{font-size:12px;color:var(--wb-muted)}",
      ".wbsal-month-total b{font-size:13px;color:var(--wb-text,inherit);font-variant-numeric:tabular-nums;margin-left:4px}",
      ".wbsal-table-wrap{border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);overflow:hidden}",
      ".wbsal-table{width:100%;border-collapse:collapse;font-size:12.5px}",
      ".wbsal-table th,.wbsal-table td{padding:10px 14px;text-align:right;border-bottom:1px solid var(--wb-line);font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbsal-table th{font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--wb-muted);background:var(--wb-surface);padding-top:9px;padding-bottom:9px}",
      ".wbsal-table th:first-child,.wbsal-table td:first-child,.wbsal-table th.left,.wbsal-table td.left{text-align:left}",
      ".wbsal-table tbody tr:last-child td{border-bottom:0}",
      ".wbsal-record td{height:44px}",
      ".wbsal-record-row{cursor:pointer;transition:background .12s}",
      ".wbsal-record-row:hover td{background:color-mix(in srgb,var(--wb-accent) 5%,transparent)}",
      ".wbsal-record-row.open td{background:color-mix(in srgb,var(--wb-accent) 7%,transparent)}",
      ".wbsal-date{display:flex;align-items:baseline;gap:7px}",
      ".wbsal-date b{font-weight:600;font-variant-numeric:tabular-nums}",
      ".wbsal-date span{font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-net{font-weight:680;font-size:13px;color:var(--wb-text,inherit)}",
      ".wbsal-opt{color:var(--wb-muted)}",
      ".wbsal-caret{display:inline-block;width:14px;color:var(--wb-muted);transition:transform .15s}",
      ".wbsal-record-row.open .wbsal-caret{transform:rotate(90deg)}",
      ".wbsal-detail-cell{padding:0 14px 16px !important;background:color-mix(in srgb,var(--wb-accent) 4%,transparent)}",
      ".wbsal-detail{display:grid;gap:16px 24px}",
      // 详情列数同样按壳给类名：宽档四列、中/矮档两列、抽屉单列。
      ".wbsal-detail-2{grid-template-columns:repeat(2,minmax(0,1fr))}",
      ".wbsal-detail-4{grid-template-columns:repeat(4,minmax(0,1fr))}",
      ".wbsal-detail-block{display:flex;flex-direction:column;gap:6px;min-width:0}",
      ".wbsal-group-title{font-size:11px;font-weight:600;letter-spacing:.04em;color:var(--wb-muted);text-transform:uppercase}",
      ".wbsal-fields{display:flex;flex-direction:column;gap:5px;font-size:12px}",
      ".wbsal-fields div{display:flex;align-items:baseline;justify-content:space-between;gap:10px;padding-bottom:4px;border-bottom:1px dashed var(--wb-line)}",
      ".wbsal-fields div:last-child{border-bottom:0}",
      ".wbsal-fields span{color:var(--wb-muted)}",
      ".wbsal-fields b{font-weight:600;font-variant-numeric:tabular-nums}",
      ".wbsal-field-sum b{font-size:13.5px}",
      ".wbsal-detail-foot{grid-column:1/-1;display:flex;align-items:center;gap:10px;flex-wrap:wrap;justify-content:space-between;border-top:1px solid var(--wb-line);padding-top:10px}",
      ".wbsal-detail-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbsal-confirm{display:inline-flex;align-items:center;gap:8px;padding:3px 8px 3px 10px;border-radius:999px;background:color-mix(in srgb,var(--wb-danger) 10%,transparent)}",
      /* 表单 */
      ".wbsal-form{display:flex;flex-direction:column;gap:16px}",
      // 遮罩不滚：对话框高度由共享外壳限制、内层 .wbctl-dialog-body 是唯一滚动区，
      // 这里再 overflow:auto 就会出现「遮罩滚 + 卡片滚 + body 滚」三层互相卷走底栏。
      ".wbsal-mask{position:fixed;inset:0;z-index:60;display:flex;align-items:flex-start;justify-content:center;padding:38px 18px;overflow:hidden;overscroll-behavior:contain;background:transparent;backdrop-filter:brightness(.62) blur(3px);-webkit-backdrop-filter:brightness(.62) blur(3px)}",
      "@supports not ((backdrop-filter:blur(1px)) or (-webkit-backdrop-filter:blur(1px))){.wbsal-mask{background:color-mix(in oklab,currentColor 34%,transparent)}}",
      ".wbsal-modal{width:min(960px,100%);margin:auto 0;animation:wbsal-pop .16s ease-out}",
      "@keyframes wbsal-pop{from{opacity:0;transform:translateY(10px) scale(.99)}to{opacity:1;transform:none}}",
      // 高度与滚动交给共享外壳：.wbctl-dialog 是 flex 列、.wbctl-dialog-body 是唯一滚动区、
      // .wbctl-dialog-foot 在 body 之外。插件再写 max-height/overflow/sticky 头就会变成三层滚动打架。
      ".wbsal-form-modal{margin-top:0;box-shadow:0 24px 64px color-mix(in oklab,currentColor 22%,transparent)}",
      ".wbsal-form-modal .wbsal-form-head{padding:14px 16px 10px}",
      ".wbsal-form-modal .wbctl-step-list{margin:0 16px 12px}",
      ".wbsal-form-modal .wbctl-dialog-body{padding:0 16px 12px}",
      ".wbsal-form-modal .wbctl-dialog-foot{padding:10px 16px 6px;background:var(--wb-card);border-top:1px solid var(--wb-line)}",
      ".wbsal-close-confirm{font-size:12px;padding:6px 10px}",
      ".wbsal-close-confirm .wbsal-confirm-text{color:var(--wb-danger);font-weight:600}",
      ".wbsal-form-head{display:flex;align-items:center;justify-content:space-between;gap:10px}",
      ".wbsal-form-head h3{font-size:14px;font-weight:650;margin:0}",
      ".wbsal-form-meta{display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:12px}",
      ".wbsal-form-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px 12px}",
      ".wbsal-form-group{display:flex;flex-direction:column;gap:8px;padding-top:12px;border-top:1px solid var(--wb-line)}",
      ".wbsal-form-group:first-of-type{border-top:0;padding-top:0}",
      ".wbsal-group-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}",
      ".wbsal-group-head span{font-size:11px;color:var(--wb-muted)}",
      ".wbsal-summary{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:12px;padding:14px;border:1px solid var(--wb-border);border-radius:12px;background:color-mix(in srgb,var(--wb-accent) 5%,transparent)}",
      ".wbsal-summary div span{display:block;font-size:11px;color:var(--wb-muted);margin-bottom:3px}",
      ".wbsal-summary div b{font-size:15px;font-variant-numeric:tabular-nums;font-weight:650}",
      ".wbsal-summary .wbsal-lock{grid-column:1/-1;display:flex;align-items:center;gap:8px;flex-wrap:wrap}",
      ".wbsal-form-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}",
      /* 统计 */
      ".wbsal-seg{display:inline-flex;align-items:center;gap:6px;padding:4px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-surface)}",
      ".wbsal-seg .wbsal-btn{border-color:transparent;background:transparent}",
      ".wbsal-seg .wbsal-btn.primary{background:var(--wb-accent);color:var(--dsw-alias-label-primary-inverted)}",
      ".wbsal-seg-year{font-size:13px;font-weight:650;font-variant-numeric:tabular-nums;min-width:64px;text-align:center}",
      ".wbsal-section{display:flex;flex-direction:column;gap:12px}",
      ".wbsal-section-head{display:flex;align-items:baseline;justify-content:space-between;gap:10px}",
      ".wbsal-section-head h3{font-size:13.5px;font-weight:650;margin:0}",
      ".wbsal-section-head span{font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-section-tools{display:flex;align-items:center;gap:12px;flex-wrap:wrap}",
      // 图表口径切换：与任务插件统计页一致的分段式小控件，选中态用 aria-pressed 表达。
      ".wbsal-metric{display:inline-flex;align-items:center;gap:2px;padding:2px;border:1px solid var(--wb-border);border-radius:8px;background:var(--wb-surface)}",
      ".wbsal-metric button{appearance:none;border:0;background:transparent;color:var(--wb-muted);font:inherit;font-size:11.5px;padding:4px 8px;border-radius:6px;cursor:pointer;white-space:nowrap}",
      ".wbsal-metric button:hover{background:color-mix(in srgb,var(--wb-muted) 12%,transparent);color:var(--wb-text)}",
      ".wbsal-metric button.on,.wbsal-metric button[aria-pressed=true]{background:var(--wb-accent);color:var(--wb-on-accent);font-weight:600}",
      ".wbsal-metric button:focus-visible{outline:2px solid var(--wb-accent);outline-offset:1px}",
      ".wbsal-chart{display:flex;align-items:flex-end;gap:8px;height:210px;padding:8px 2px 0;border-bottom:1px solid var(--wb-line)}",
      ".wbsal-bar{flex:1 1 0;min-width:14px;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;gap:5px;height:100%}",
      ".wbsal-bar-value{font-size:10.5px;line-height:1;color:var(--wb-muted);font-variant-numeric:tabular-nums;white-space:nowrap}",
      ".wbsal-bar-fill{width:72%;max-width:42px;border-radius:6px 6px 2px 2px;background:color-mix(in srgb,var(--wb-accent) 38%,transparent);transition:background .12s}",
      ".wbsal-bar-fill.top{background:var(--wb-accent)}",
      ".wbsal-bar:hover .wbsal-bar-fill{background:color-mix(in srgb,var(--wb-accent) 70%,transparent)}",
      ".wbsal-axis{display:flex;gap:8px;padding-top:7px}",
      ".wbsal-axis span{flex:1 1 0;text-align:center;font-size:10.5px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
      ".wbsal-chart-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-legend{display:inline-flex;align-items:center;gap:6px}",
      ".wbsal-legend i{width:8px;height:8px;border-radius:2px;background:var(--wb-accent);display:inline-block}",
      ".wbsal-legend i.soft{background:color-mix(in srgb,var(--wb-accent) 38%,transparent)}",
      ".wbsal-series{display:flex;align-items:center;gap:6px;flex-wrap:wrap}",
      ".wbsal-series button{display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border:1px solid var(--wb-border);border-radius:999px;background:var(--wb-surface);color:var(--wb-fg,inherit);font-size:12px;line-height:1;cursor:pointer;transition:opacity .12s,border-color .12s,background .12s}",
      ".wbsal-series button:hover{border-color:color-mix(in srgb,var(--wb-accent) 45%,var(--wb-border))}",
      ".wbsal-series button.off{opacity:.45;color:var(--wb-muted)}",
      ".wbsal-series button.off i{filter:grayscale(1)}",
      ".wbsal-series i{width:14px;height:3px;border-radius:2px;display:inline-block;background:var(--wb-muted)}",
      ".wbsal-series i.s1,.wbsal-line-dot.s1{background:var(--wb-accent)}",
      ".wbsal-series i.s2,.wbsal-line-dot.s2{background:var(--wb-ok)}",
      ".wbsal-series i.s3,.wbsal-line-dot.s3{background:var(--wb-warn)}",
      ".wbsal-series i.s4,.wbsal-line-dot.s4{background:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-danger))}",
      ".wbsal-series i.s5,.wbsal-line-dot.s5{background:color-mix(in oklab,var(--wb-ok) 55%,var(--wb-accent))}",
      ".wbsal-series i.s6,.wbsal-line-dot.s6{background:color-mix(in oklab,var(--wb-warn) 60%,var(--wb-danger))}",
      ".wbsal-series i.sum,.wbsal-line-dot.sum{background:color-mix(in oklab,var(--wb-muted) 45%,var(--wb-accent))}",
      ".wbsal-line.sum{stroke:color-mix(in oklab,var(--wb-muted) 45%,var(--wb-accent));stroke-dasharray:7 4}",
      ".wbsal-line-dot.sum{fill:color-mix(in oklab,var(--wb-muted) 45%,var(--wb-accent))}",
      ".wbsal-linechart{width:100%;padding:10px 2px 0;position:relative}",
      ".wbsal-hit{fill:transparent;cursor:crosshair}",
      ".wbsal-hit-area{fill:transparent}",
      ".wbsal-crosshair{stroke:color-mix(in srgb,var(--wb-accent) 55%,transparent);stroke-width:1;stroke-dasharray:3 3;vector-effect:non-scaling-stroke}",
      ".wbsal-line-dot.is-hot{stroke:var(--wb-card);stroke-width:2}",
      ".wbsal-tip{position:absolute;top:6px;transform:translateX(-50%);z-index:3;pointer-events:none;min-width:170px;padding:9px 11px;border:1px solid var(--wb-border);border-radius:10px;background:var(--wb-card);box-shadow:0 8px 22px rgba(15,23,42,.16)}",
      ".wbsal-tip.is-right{transform:translateX(-100%)}",
      ".wbsal-tip.is-left{transform:none}",
      ".wbsal-tip strong{display:block;font-size:12px;color:var(--wb-muted);font-weight:600;margin-bottom:6px}",
      ".wbsal-tip-row{display:flex;align-items:center;gap:7px;font-size:12px;line-height:1.7}",
      ".wbsal-tip-row i{width:14px;height:3px;border-radius:2px;background:var(--wb-muted);flex:0 0 auto}",
      ".wbsal-tip-row span{color:var(--wb-muted)}",
      ".wbsal-tip-row b{margin-left:auto;font-variant-numeric:tabular-nums;font-weight:650}",
      ".wbsal-tip-row i.s1{background:var(--wb-accent)}",
      ".wbsal-tip-row i.s2{background:var(--wb-ok)}",
      ".wbsal-tip-row i.s3{background:var(--wb-warn)}",
      ".wbsal-tip-row i.s4{background:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-danger))}",
      ".wbsal-tip-row i.s5{background:color-mix(in oklab,var(--wb-ok) 55%,var(--wb-accent))}",
      ".wbsal-tip-row i.s6{background:color-mix(in oklab,var(--wb-warn) 60%,var(--wb-danger))}",
      ".wbsal-tip-row i.sum{background:color-mix(in oklab,var(--wb-muted) 45%,var(--wb-accent))}",
      ".wbsal-tip em{display:block;margin-top:5px;font-size:11px;font-style:normal;color:var(--wb-muted)}",
      ".wbsal-stack{display:flex;flex-direction:column;gap:16px}",
      ".wbsal-section-note{font-size:11.5px;color:var(--wb-muted);font-variant-numeric:tabular-nums}",
      ".wbsal-linechart .wbsalc-trend-wrap{width:100%}",
      ".wbsal-chart-hint{margin-top:8px;padding:10px 12px;border-radius:8px;background:color-mix(in srgb,var(--wb-muted) 10%,transparent);color:var(--wb-muted);font-size:12px}",
      ".wbsal-social-foot{display:flex;align-items:center;justify-content:flex-end;gap:10px;margin-top:14px;flex-wrap:wrap}",
      ".wbsal-linechart svg{display:block;width:100%;height:auto;overflow:visible}",
      ".wbsal-linechart text{fill:var(--wb-muted);font-size:11px;font-variant-numeric:tabular-nums}",
      ".wbsal-line-gridline{stroke:var(--wb-line);stroke-width:1;vector-effect:non-scaling-stroke}",
      ".wbsal-line{fill:none;stroke-width:2;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}",
      ".wbsal-line.s1{stroke:var(--wb-accent)}",
      ".wbsal-line.s2{stroke:var(--wb-ok)}",
      ".wbsal-line.s3{stroke:var(--wb-warn)}",
      ".wbsal-line.s4{stroke:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-danger))}",
      ".wbsal-line.s5{stroke:color-mix(in oklab,var(--wb-ok) 55%,var(--wb-accent))}",
      ".wbsal-line.s6{stroke:color-mix(in oklab,var(--wb-warn) 60%,var(--wb-danger))}",
      ".wbsal-line-dot{stroke:none}",
      ".wbsal-line-dot.s1{fill:var(--wb-accent)}",
      ".wbsal-line-dot.s2{fill:var(--wb-ok)}",
      ".wbsal-line-dot.s3{fill:var(--wb-warn)}",
      ".wbsal-line-dot.s4{fill:color-mix(in oklab,var(--wb-accent) 45%,var(--wb-danger))}",
      ".wbsal-line-dot.s5{fill:color-mix(in oklab,var(--wb-ok) 55%,var(--wb-accent))}",
      ".wbsal-line-dot.s6{fill:color-mix(in oklab,var(--wb-warn) 60%,var(--wb-danger))}",
      ".wbsal-comp{display:flex;flex-direction:column;gap:7px}",
      ".wbsal-comp-row{display:grid;grid-template-columns:92px minmax(60px,1fr) 132px;gap:10px;align-items:center;font-size:12px}",
      ".wbsal-comp-row span:first-child{color:var(--wb-text,inherit)}",
      ".wbsal-comp-track{height:7px;border-radius:999px;background:var(--wb-line);overflow:hidden}",
      ".wbsal-comp-fill{height:100%;border-radius:999px;background:var(--wb-accent)}",
      ".wbsal-comp-fill.deduction{background:var(--wb-warn)}",
      ".wbsal-comp-value{text-align:right;font-variant-numeric:tabular-nums;color:var(--wb-muted)}",
      ".wbsal-comp-value b{color:var(--wb-text,inherit);font-weight:600}",
      ".wbsal-comp-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px}",
      ".wbsal-table th.num,.wbsal-table td.num{text-align:right}",
      ".wbsal-table tbody tr:hover td{background:color-mix(in srgb,var(--wb-accent) 4%,transparent)}",
      ".wbsal-inline-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}",
      /* 五险一金 */
      ".wbsal-social{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px 14px}",
      ".wbsal-social-item{border:1px solid var(--wb-line);border-radius:10px;padding:10px 12px;display:flex;flex-direction:column;gap:3px;background:color-mix(in srgb,var(--wb-muted) 5%,transparent)}",
      ".wbsal-social-item span{font-size:11px;color:var(--wb-muted)}",
      ".wbsal-social-item b{font-size:15px;font-weight:650;font-variant-numeric:tabular-nums}",
      ".wbsal-social-item em{font-size:11px;font-style:normal;color:var(--wb-muted)}",
      /* 共享组件在深色主题下的覆盖：base 里 notice/pill/json 写死了浅色，这里改成 token */
      ".wbsal-notice{padding:9px 11px;border-radius:9px;font-size:12px;background:color-mix(in srgb,var(--wb-accent) 10%,transparent);color:var(--wb-text,inherit);border:1px solid color-mix(in srgb,var(--wb-accent) 18%,transparent)}",
      ".wbsal-notice.ok{background:color-mix(in srgb,var(--wb-ok) 12%,transparent);color:var(--wb-ok);border-color:color-mix(in srgb,var(--wb-ok) 22%,transparent)}",
      ".wbsal-notice.error{background:color-mix(in srgb,var(--wb-danger) 12%,transparent);color:var(--wb-danger);border-color:color-mix(in srgb,var(--wb-danger) 22%,transparent)}",
      ".wbsal-pill{display:inline-flex;align-items:center;padding:1px 7px;border-radius:999px;font-size:11px;font-weight:600;line-height:1.7;background:color-mix(in srgb,var(--wb-muted) 14%,transparent);color:var(--wb-muted)}",
      ".wbsal-pill.ok{background:color-mix(in srgb,var(--wb-ok) 13%,transparent);color:var(--wb-ok)}",
      ".wbsal-pill.warn{background:color-mix(in srgb,var(--wb-warn) 15%,transparent);color:var(--wb-warn)}",
      ".wbsal-pill.error{background:color-mix(in srgb,var(--wb-danger) 13%,transparent);color:var(--wb-danger)}",
      ".wbsal-json{margin:0;padding:10px;border-radius:9px;background:color-mix(in srgb,var(--wb-muted) 8%,transparent);font-size:11.5px;line-height:1.6;max-height:240px;overflow:auto;color:var(--wb-text,inherit)}",
      /* 说明页 */
      ".wbsal-card h3{margin:0 0 10px;font-size:14px;font-weight:600;letter-spacing:-0.01em}",
      ".wbsal-page > .wbsal-card + .wbsal-card{margin-top:14px}",
      ".wbsal-row{display:flex;flex-wrap:wrap;gap:12px;align-items:flex-end}",
      /* 筛选 sheet：底部抽屉外壳来自 lib/sheet.cjs，这里只做遮罩、分组与底栏。 */
      ".wbsal-sheet-mask{position:fixed;inset:0;z-index:70;display:flex;align-items:flex-end;justify-content:center;background:color-mix(in oklab,var(--wb-muted) 52%,transparent);backdrop-filter:blur(2px)}",
      ".wbsal-sheet-mask .wbsheet{width:100%;max-width:560px}",
      ".wbsal-sheet-group{display:flex;flex-direction:column;gap:8px;margin-bottom:14px}",
      ".wbsal-sheet-label{font-size:11.5px;font-weight:600;color:var(--wb-muted)}",
      ".wbsal-sheet-note{margin:0;font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-metric-wrap{flex-wrap:wrap;gap:4px;max-width:100%}",
      ".wbsal-sheet-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%}",
      ".wbsal-sheet-foot .wbsal-btn{min-height:40px}",
      ".wbsal-sheet-foot .wbsal-btn.primary{flex:1}",
      /* 窄档顶栏：一行只放「标题 + 年度入口 + ⋯」，搜索/筛选/口径都进抽屉。 */
      ".wbsal-topbar{display:flex;align-items:center;gap:8px;padding:10px 12px 4px}",
      ".wbsal-topbar-title{flex:1;min-width:0;font-size:15px;font-weight:650;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
      ".wbsal-topbar-year{white-space:nowrap;font-variant-numeric:tabular-nums}",
      ".wbsal-topbar-more{flex:none;width:34px;height:34px;justify-content:center;font-size:16px;line-height:1}",
      /* 卡片流：一张卡只讲一件事（这一笔实发多少），点整张卡进抽屉看全部字段。 */
      ".wbsal-cards-wrap{display:flex;flex-direction:column;gap:12px;padding:6px 12px 0}",
      ".wbsal-cards{display:flex;flex-direction:column;gap:8px}",
      // 紧凑档两列卡片：结构差异挂在壳类名下，容器查询不再改列数。
      ".wbsal-shell-compact .wbsal-cards-2 .wbsal-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}",
      ".wbsal-card-item{display:flex;align-items:center;gap:12px;width:100%;min-height:56px;padding:10px 14px;border:1px solid var(--wb-border);border-radius:12px;background:var(--wb-card);color:inherit;font:inherit;text-align:left;cursor:pointer}",
      ".wbsal-card-item:hover{background:var(--wb-surface)}",
      ".wbsal-card-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:2px}",
      ".wbsal-card-main{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px;align-items:flex-end;text-align:right}",
      ".wbsal-card-net{font-size:16px;font-weight:680;font-variant-numeric:tabular-nums;color:var(--wb-text,inherit)}",
      ".wbsal-card-sub{font-size:11.5px;color:var(--wb-muted)}",
      ".wbsal-card-arrow{flex:none;color:var(--wb-muted);font-size:16px;line-height:1}",
      /* 抽屉里的单列选项列表（年度、口径）。 */
      ".wbsal-pick-list{display:flex;flex-direction:column}",
      ".wbsal-pick-item{display:flex;align-items:center;gap:10px;width:100%;min-height:46px;padding:0 16px;border:0;border-bottom:1px solid var(--wb-line);background:transparent;color:inherit;font:inherit;text-align:left;cursor:pointer}",
      ".wbsal-pick-item:last-child{border-bottom:0}",
      ".wbsal-pick-item:hover{background:var(--wb-surface)}",
      ".wbsal-pick-item:focus-visible{outline:2px solid var(--wb-accent);outline-offset:-2px}",
      ".wbsal-pick-item.on{color:var(--wb-accent);font-weight:600}",
      ".wbsal-pick-flag{margin-left:auto;font-size:12px;color:var(--wb-muted)}",
      /* 整屏明细抽屉：单列、一次只看一条记录，动作条固定在 footer。 */
      ".wbsal-drawer-body{display:flex;flex-direction:column;gap:14px;padding:14px 16px}",
      ".wbsal-drawer-info{font-size:12px;line-height:1.6;color:var(--wb-muted)}",
      ".wbsal-drawer-actions{display:flex;align-items:center;gap:10px;padding:10px 12px calc(10px + var(--wb-safe-bottom,0px))}",
      ".wbsal-drawer-actions .wbsal-btn{flex:1;min-height:44px;justify-content:center}",
      /* 结构差异按壳落地：渲染哪棵树只看宿主解析出的 views[].display 变体（client.src.cjs），
         这里只给命中同一个壳的类名补结构规则。@container 里只留像素差异——留白、字号、
         间距、图表高度、点击区与弹窗铺满方式，不再改列数、主轴、折行或显隐。 */
      ".wbsal-shell-narrow .wbsal-section-head,.wbsal-shell-compact .wbsal-section-head{flex-wrap:wrap}",
      ".wbsal-shell-narrow .wbsal-detail-foot,.wbsal-shell-compact .wbsal-detail-foot{flex-direction:column;align-items:flex-start}",
      ".wbsal-shell-narrow .wbsal-chips,.wbsal-shell-compact .wbsal-chips{flex-wrap:wrap}",
      ".wbsal-shell-narrow .wbsal-comp-row,.wbsal-shell-compact .wbsal-comp-row{grid-template-columns:80px minmax(40px,1fr) 108px}",
      "@container wbsal (max-width:759px){.wbsal-page{padding:0 0 calc(32px + var(--wb-safe-bottom,0px));gap:12px}.wbsal-chart{height:170px}.wbsal-mask{padding:0;overflow:hidden;align-items:center}.wbsal-modal.wbsal-modal{width:100%;max-width:none;margin:0}.wbsal-form-modal .wbctl-dialog-foot{padding-bottom:calc(6px + var(--wb-safe-bottom,0px))}}",
      // ≤519：提示卡收窄并做左右钳制；卡片金额保持 tabular-nums 右对齐。
      "@container wbsal (max-width:519px){.wbsal-card{padding:12px 14px}.wbsal-kpi strong{font-size:20px}.wbsal-section-head h3{font-size:13px}.wbsal-tip{min-width:148px}.wbsal-tip.is-left{transform:none}.wbsal-card-net{font-size:17px}}"
    ];
    var DATE = require_date_picker_styles()("wbsal");
    var AMOUNT = [
      ".wbsal-form-grid .wbctl-num{width:100%}",
      ".wbsal-form-grid .wbctl-num-box{width:100%}",
      ".wbsal-form-grid .wbctl-num-input{width:100%;box-sizing:border-box;text-align:right}",
      // 分阶段表单：每组金额之间留出间距，步骤内容区不再被外层卡片裁切。
      ".wbsal-steps-groups{display:flex;flex-direction:column;gap:16px}"
    ];
    module2.exports = BASE.concat(
      PAGE,
      [DATE],
      AMOUNT,
      require_stepper().styles,
      require_staged_dialog().styles,
      require_number_field().styles,
      // 窄档整屏弹窗（overlay 的 sheet 模式）与筛选面板底部抽屉的共享样式，必须一并注入，
      // 否则「铺满整屏」只剩九成高度、抽屉抓手与安全区也丢失。
      [require_overlay().sheetStyles, require_sheet().styles, require_panel_host().styles],
      // 列表内空/错误/骨架走共享空态件，样式随共享层一起注入。
      require_state_panel().styles,
      // 窄屏 v2 的形态类（月份条/三数汇总/账单就地展开/快捷记账底条）与它们用到的共享件样式。
      require_v2_styles()
    ).join("\n");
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

// packages/addons/salary/client/views/store.cjs
var require_store = __commonJS({
  "packages/addons/salary/client/views/store.cjs"(exports2, module2) {
    "use strict";
    function create(initial) {
      var state = initial;
      var listeners = [];
      function get() {
        return state;
      }
      function set(patch) {
        var next = typeof patch === "function" ? Object.assign({}, state, patch(state)) : Object.assign({}, state, patch);
        if (next === state) return;
        state = next;
        var list = listeners.slice();
        for (var i = 0; i < list.length; i += 1) {
          try {
            list[i]();
          } catch (error) {
            if (typeof console !== "undefined") console.error("[salary-store] 订阅者抛错", error);
          }
        }
      }
      function subscribe(fn) {
        listeners.push(fn);
        return function() {
          var index = listeners.indexOf(fn);
          if (index >= 0) listeners.splice(index, 1);
        };
      }
      return { get, set, subscribe };
    }
    function useSnapshot(React, store) {
      var pair = React.useState(0);
      var bump = pair[1];
      React.useEffect(function() {
        return store.subscribe(function() {
          bump(function(n) {
            return n + 1;
          });
        });
      }, []);
      return store.get();
    }
    module2.exports = { create, useSnapshot };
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

// packages/addons/salary/client/ui/common.cjs
var require_common = __commonJS({
  "packages/addons/salary/client/ui/common.cjs"(exports2, module2) {
    "use strict";
    var base = require_client_common()("wbsal");
    function levelOf(variant) {
      if (variant === "narrow") return "narrow";
      if (variant === "compact") return "compact";
      if (variant === "mid") return "mid";
      if (variant === "short") return "short";
      return "wide";
    }
    module2.exports = Object.assign({}, base, { levelOf });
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

// packages/addons/salary/client/views/stats/store.cjs
var require_store2 = __commonJS({
  "packages/addons/salary/client/views/stats/store.cjs"(exports2, module2) {
    "use strict";
    var storeLib = require_store();
    var panelHost = require_panel_host();
    var C = require_common();
    var configClient = require_config_client();
    var DEFAULT_VISIBLE = { netPay: true, grossPay: true, basePay: true, performancePay: true, allowance: true, performanceBonus: true };
    var DEFAULT_SOCIAL = { pension: true, medical: true, unemployment: true, housingFund: true, incomeTax: true, deductTotal: true };
    function seedKeyOf(props) {
      props = props || {};
      return JSON.stringify([
        props.initialYear,
        props.initialBasis,
        props.initialAmount,
        props.initialMetric,
        props.initialVisible,
        props.initialSocialVisible,
        props.initialHover,
        props.initialSocialHover
      ]);
    }
    function seed(api, props) {
      props = props || {};
      return {
        seedKey: seedKeyOf(props),
        api: api || null,
        loaded: false,
        year: props.initialYear || (/* @__PURE__ */ new Date()).getFullYear(),
        basis: props.initialBasis || "arrival",
        // 用户手动切过口径就不再跟随宿主配置的默认值。
        basisTouched: !!props.initialBasis,
        amount: props.initialAmount || "net",
        metric: props.initialMetric || "netPay",
        visible: Object.assign({}, DEFAULT_VISIBLE, props.initialVisible || {}),
        socialVisible: Object.assign({}, DEFAULT_SOCIAL, props.initialSocialVisible || {}),
        yearVisible: { total: true, max: true, avg: true },
        quarterVisible: { total: true, max: true, avg: true },
        yoyVisible: { now: true, prior: true },
        // 月度六线用「月份号」，社保与个税也用月份号；年度/季度/同比用行下标。
        hover: typeof props.initialHover === "number" ? props.initialHover : null,
        socialHover: typeof props.initialSocialHover === "number" ? props.initialSocialHover : null,
        yearHover: null,
        quarterHover: null,
        yoyHover: null,
        autoNarrow: false,
        data: { loading: true, payload: null, error: "", key: "" }
      };
    }
    var bus = storeLib.create(seed(null, null));
    var panels = panelHost.createStore();
    var seq = 0;
    function get() {
      return bus.get();
    }
    function set(patch) {
      if (patch && typeof patch === "object" && Object.keys(patch).length === 0) return;
      bus.set(patch);
    }
    function load() {
      var state = get();
      if (!state.api) return;
      var key = state.year + "|" + state.basis;
      var my = ++seq;
      set({ data: { loading: true, payload: state.data.payload, error: "", key: state.data.key } });
      C.call(state.api, "salary.stats", { year: state.year, basis: state.basis }).then(function(payload) {
        if (my !== seq) return;
        set({ data: { loading: false, payload, error: "", key } });
      }).catch(function(e) {
        if (my !== seq) return;
        set({ data: { loading: false, payload: null, error: C.errText(e), key: "" } });
      });
    }
    function ensure(api, props) {
      var state = get();
      if (state.api !== api || state.seedKey !== seedKeyOf(props)) {
        panels.closeAll();
        bus.set(seed(api, props));
        state = get();
      }
      if (state.loaded) return;
      set({ loaded: true });
      load();
      syncDefaultBasis(api, props);
    }
    function syncDefaultBasis(api, props) {
      if (props.initialBasis) return;
      var seedAt = seedKeyOf(props);
      configClient.readConfig(api, "salary", { "salary.defaultBasis": "arrival" }).then(function(values) {
        var state = get();
        if (!state || state.api !== api || state.seedKey !== seedAt || state.basisTouched) return;
        var want = values["salary.defaultBasis"] === "income" ? "income" : "arrival";
        if (want === state.basis) return;
        set({ basis: want });
        load();
      });
    }
    function refresh() {
      load();
    }
    function clearHovers() {
      set({ hover: null, socialHover: null, yearHover: null, quarterHover: null, yoyHover: null });
    }
    function setYear(year) {
      set({ year });
      clearHovers();
      load();
    }
    function setBasis(basis) {
      set({ basis, basisTouched: true });
      clearHovers();
      load();
    }
    function setAmount(amount) {
      set({ amount });
    }
    function setMetric(metric) {
      set({ metric });
    }
    function toggle(key, series, prop) {
      set(function(state) {
        var current = state[prop];
        var next = {};
        series.forEach(function(item) {
          next[item.key] = current[item.key] !== false;
        });
        next[key] = !next[key];
        var patch = {};
        patch[prop] = next;
        return patch;
      });
    }
    function setHover(value, which) {
      var key = which === "social" ? "socialHover" : which === "year" ? "yearHover" : which === "quarter" ? "quarterHover" : which === "yoy" ? "yoyHover" : "hover";
      var patch = {};
      patch[key] = value;
      set(patch);
    }
    function autoNarrowLines(props) {
      if (props.initialVisible) return;
      set(function(state) {
        if (state.autoNarrow) return {};
        return {
          autoNarrow: true,
          visible: { netPay: true, grossPay: true, basePay: false, performancePay: false, allowance: false, performanceBonus: false }
        };
      });
    }
    function reset() {
      seq = 0;
      panels.closeAll();
      bus.set(seed(null, null));
    }
    module2.exports = {
      bus,
      panels,
      get,
      set,
      ensure,
      refresh,
      setYear,
      setBasis,
      setAmount,
      setMetric,
      toggle,
      setHover,
      autoNarrowLines,
      reset
    };
  }
});

// packages/addons/salary/client/views/stats/controller.cjs
var require_controller = __commonJS({
  "packages/addons/salary/client/views/stats/controller.cjs"(exports2, module2) {
    "use strict";
    var storeLib = require_store();
    var store = require_store2();
    function useStats(React, props, opts) {
      var snapshot = storeLib.useSnapshot(React, store.bus);
      var api = props.api;
      var narrow = !!(opts && opts.narrow);
      React.useEffect(function() {
        store.ensure(api, props);
      }, [api]);
      React.useEffect(function() {
        if (narrow) store.autoNarrowLines(props);
      }, [narrow, api]);
      var payload = snapshot.data.payload;
      var recordedMonths = (payload && payload.monthly || []).filter(function(bucket) {
        return bucket.records > 0;
      });
      function monthIndexOf(value) {
        if (typeof value !== "number") return null;
        for (var i = 0; i < recordedMonths.length; i += 1) {
          if (recordedMonths[i].month === value) return i;
        }
        return null;
      }
      function monthOfIndex(index) {
        if (index === null || index === void 0 || !recordedMonths[index]) return null;
        return recordedMonths[index].month;
      }
      function hoverBind(which) {
        if (which === "month") {
          return {
            hover: monthIndexOf(snapshot.hover),
            onHover: function(index) {
              store.setHover(monthOfIndex(index), "month");
            }
          };
        }
        var key = which === "year" ? "yearHover" : which === "quarter" ? "quarterHover" : "yoyHover";
        return {
          hover: snapshot[key],
          onHover: function(index) {
            store.setHover(index, which);
          }
        };
      }
      var actions = {
        refresh: store.refresh,
        setYear: store.setYear,
        setBasis: store.setBasis,
        setAmount: store.setAmount,
        setMetric: store.setMetric,
        toggle: store.toggle,
        setHover: store.setHover,
        autoNarrowLines: store.autoNarrowLines
      };
      return {
        state: snapshot,
        actions,
        panels: store.panels,
        recordedMonths,
        monthIndexOf,
        monthOfIndex,
        hoverBind
      };
    }
    module2.exports = { useStats };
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

// packages/addons/salary/client/views/stats/sections.cjs
var require_sections = __commonJS({
  "packages/addons/salary/client/views/stats/sections.cjs"(exports2, module2) {
    "use strict";
    var chartsLib = require_stats_charts();
    var disclosureLib = require_disclosure();
    var SP = require_state_panel();
    var DisclosureCache = null;
    function disclosureOf(React) {
      if (!DisclosureCache) DisclosureCache = disclosureLib.createDisclosure(React).Disclosure;
      return DisclosureCache;
    }
    function build(h, C, F, P, props, ctrl, opts) {
      var st = ctrl.state;
      var actions = ctrl.actions;
      var React = props.React;
      var ch = React.useMemo(function() {
        return chartsLib.makeCharts("wbsalc");
      }, []);
      var data = st.data.payload;
      var year = st.year;
      var basis = st.basis;
      var amount = st.amount;
      var basisLabel = basis === "income" ? "按所属月" : "按到账月";
      var amountLabel = amount === "gross" ? "应发" : "实发";
      var left = opts.left;
      var kpiClass = "wbsal-kpis" + (opts.kpiClass ? " " + opts.kpiClass : "");
      var METRICS = [
        { key: "netPay", label: "实发" },
        { key: "basePay", label: "基本" },
        { key: "performancePay", label: "绩效" },
        { key: "allowance", label: "补贴" },
        { key: "performanceBonus", label: "绩效奖惩" },
        { key: "grossPay", label: "应发" }
      ];
      var metricLabel = "实发";
      METRICS.forEach(function(m) {
        if (m.key === st.metric) metricLabel = m.label;
      });
      var monthly = data && data.monthly || [];
      var recordedMonths = monthly.filter(function(bucket) {
        return bucket.records > 0;
      });
      var LINE_SERIES = [
        { key: "netPay", label: "实发", tone: "s1" },
        { key: "grossPay", label: "应发", tone: "s2" },
        { key: "basePay", label: "基本", tone: "s3" },
        { key: "performancePay", label: "绩效", tone: "s4" },
        { key: "allowance", label: "补贴", tone: "s5" },
        { key: "performanceBonus", label: "绩效奖惩", tone: "s6" }
      ];
      function round2(value) {
        return Math.round((Number(value) || 0) * 100) / 100;
      }
      function deductOf(bucket) {
        return round2((Number(bucket.pension) || 0) + (Number(bucket.medical) || 0) + (Number(bucket.unemployment) || 0) + (Number(bucket.housingFund) || 0) + (Number(bucket.incomeTax) || 0));
      }
      function seriesValue(m, bucket) {
        if (typeof m.get === "function") return m.get(bucket);
        return Number(bucket[m.key]) || 0;
      }
      var DEDUCT_TOTAL_ALL = round2((data && data.socialTotal || 0) + (data && data.incomeTaxTotal || 0));
      var DEDUCT_SERIES = F.SOCIAL_KEYS.map(function(key, index) {
        return { key, label: F.LABELS[key], tone: "s" + (index + 1) };
      }).concat([
        { key: "incomeTax", label: "个税", tone: "s5" },
        { key: "deductTotal", label: "合计", tone: "sum", get: deductOf }
      ]);
      function monthIndexOf(value) {
        if (typeof value !== "number") return null;
        for (var i2 = 0; i2 < recordedMonths.length; i2 += 1) {
          if (recordedMonths[i2].month === value) return i2;
        }
        return null;
      }
      function monthOfIndex(index) {
        if (index === null || index === void 0 || !recordedMonths[index]) return null;
        return recordedMonths[index].month;
      }
      function pointerPick(rows, onHover) {
        return function(event) {
          if (event.pointerType === "mouse" || !onHover || !rows.length) return;
          var host = event.currentTarget.getBoundingClientRect();
          var usable = host.width - left - 12;
          if (usable <= 0) return;
          var ratio = (event.clientX - host.left - left) / usable;
          if (ratio < -0.05 || ratio > 1.05) {
            onHover(null);
            return;
          }
          onHover(Math.round(Math.max(0, Math.min(1, ratio)) * (rows.length - 1)));
        };
      }
      var SUM_SERIES = [
        { key: "total", label: "合计", tone: "s1" },
        { key: "max", label: "单笔最高", tone: "s3" },
        { key: "avg", label: "单笔均值", tone: "s2" }
      ];
      var YOY_SERIES = [
        { key: "now", label: year + " 年", tone: "s1" },
        { key: "prior", label: year - 1 + " 年", tone: "s2" }
      ];
      function flatten(list, suffix) {
        return (list || []).map(function(item) {
          return {
            bucket: item.bucket,
            count: item.count || 0,
            total: Number(item[amount + "Total"] !== void 0 ? item[amount + "Total"] : 0) || 0,
            max: Number(item[amount + "Max"] !== void 0 ? item[amount + "Max"] : 0) || 0,
            avg: Number(item[amount + "Avg"] !== void 0 ? item[amount + "Avg"] : 0) || 0,
            suffix
          };
        });
      }
      var yearlyRows = flatten(data && data.yearly, "年");
      var quarterRows = flatten(data && data.quarterly, "");
      var priorByMonth = {};
      (data && data.priorMonthly || []).forEach(function(item) {
        priorByMonth[item.month] = item;
      });
      var yoyRows = (data && data.monthly || []).map(function(bucket) {
        var prior = priorByMonth[bucket.month] || {};
        return {
          bucket: bucket.period || year + "-" + String(bucket.month).padStart(2, "0"),
          month: bucket.month,
          count: bucket.records || 0,
          now: amount === "gross" ? Number(bucket.grossPay) || 0 : Number(bucket.netPay) || 0,
          prior: amount === "gross" ? Number(prior.grossPay) || 0 : Number(prior.netPay) || 0,
          priorRecords: prior.records || 0
        };
      }).filter(function(row) {
        return row.count > 0 || row.prior > 0;
      });
      function money(v) {
        return F.money(v);
      }
      function axisFmt(v) {
        var n = Number(v) || 0;
        if (Math.abs(n) >= 1e4) return Number((n / 1e4).toFixed(1)) + "万";
        return String(Math.round(n));
      }
      function quarterLabel(bucket) {
        return String(bucket).replace("-Q", " Q");
      }
      var yearNet = Number(data && data.netTotal) || 0;
      var yearGross = Number(data && data.grossTotal) || 0;
      var yearTax = Number(data && data.incomeTaxTotal) || 0;
      var yearSocial = Number(data && data.socialTotal) || 0;
      var yearMax = 0, yearMin = null;
      recordedMonths.forEach(function(bucket) {
        var value = Number(bucket.netPay) || 0;
        if (value > yearMax) yearMax = value;
        if (value > 0 && (yearMin === null || value < yearMin)) yearMin = value;
      });
      var mom = data && data.mom;
      var momText = mom && mom.percent !== null && mom.percent !== void 0 ? (mom.percent >= 0 ? "+" : "") + mom.percent + "%" : "—";
      if (st.data.loading || data && (data.year !== year || data.basis !== basis)) {
        return h("div", { className: "wbsal-card" }, h(ch.Skeleton, { text: "加载中…" }));
      }
      if (!data) {
        return h("div", { className: "wbsal-card" }, h(SP.StatePanel, {
          h,
          kind: "error",
          inline: true,
          title: "统计加载失败",
          description: st.data.error || "请稍后重试",
          onRetry: actions.refresh,
          retryLabel: "重试"
        }));
      }
      function toggleIn(prop, series) {
        return function(key) {
          actions.toggle(key, series, prop);
        };
      }
      var hasYear = data.records > 0;
      var latest = data.latestMonth;
      var latestBreakdown = latest && latest.breakdown ? latest.breakdown : null;
      var deductionTotal = Number(data.deductionTotal) || 0;
      var sections = [];
      if (!hasYear) {
        sections.push(h("div", { key: "empty", className: "wbsal-card" }, h(SP.StatePanel, {
          h,
          kind: "empty",
          inline: true,
          title: year + " 年还没有工资记录",
          description: "上面两张跨年度趋势仍按全部历史数据展示；换一个年份或先记一笔工资。"
        })));
        return h("div", { className: "wbsal-stack" }, sections);
      }
      sections.push(h(
        "div",
        { key: "kpi", className: kpiClass },
        P.kpi(h, "年度实发合计", money(yearNet), data.records + " 笔 · 覆盖 " + data.months + " 个月"),
        P.kpi(h, "年度应发合计", money(yearGross), "个税 " + money(yearTax) + " · 五险一金 " + money(yearSocial)),
        P.kpi(h, "月均实发", money(data.avgNetPay), "单笔最高 " + money(yearMax)),
        P.kpi(h, "社保与个税", money(DEDUCT_TOTAL_ALL), yearGross ? "占应发 " + Math.round(DEDUCT_TOTAL_ALL / yearGross * 100) + "%" : "无应发记录"),
        P.kpi(h, "环比上月", momText, data.previousMonth ? F.monthLabel(data.previousMonth.period) + " → " + F.monthLabel((data.latestMonth || {}).period || "") : "暂无上月数据"),
        P.kpi(h, "最高 / 最低单月", money(yearMax) + " / " + money(yearMin === null ? 0 : yearMin), data.peakMonth ? "峰值 " + F.monthLabel(data.peakMonth.period) : "暂无记录")
      ));
      sections.push(h(
        "div",
        { key: "bar", className: "wbsal-card wbsal-section" },
        h(
          "div",
          { className: "wbsal-section-head" },
          h("h3", null, "月度" + metricLabel + "分布"),
          h(
            "div",
            { className: "wbsal-section-tools" },
            h("span", { className: "wbsal-section-note" }, "最高 " + (data.peakMonth ? F.monthLabel(data.peakMonth.period) : "—")),
            P.segGroup(h, METRICS.map(function(m) {
              return [m.key, m.label];
            }), st.metric, actions.setMetric, "柱状图口径")
          )
        ),
        P.barChart({
          h,
          F,
          rows: monthly,
          value: function(bucket) {
            return Number(bucket[st.metric]) || 0;
          },
          metricLabel,
          basisLabel: basisLabel + " · " + year + " 年"
        })
      ));
      sections.push(P.trendCard(Object.assign({
        h,
        React,
        CH: ch,
        lang: props.lang,
        left,
        strip: !!opts.seriesStrip,
        title: "月度趋势对比",
        note: "六条口径线",
        series: LINE_SERIES,
        rows: recordedMonths,
        visible: st.visible,
        onToggle: toggleIn("visible", LINE_SERIES),
        fmt: money,
        label: function(row) {
          return F.monthLabel(row.period || year + "-" + String(row.month).padStart(2, "0"));
        },
        tipTitle: function(row) {
          return F.monthLabel(row.period || year + "-" + String(row.month).padStart(2, "0")) + " 收入面";
        },
        tipRows: function(row) {
          return LINE_SERIES.map(function(m) {
            return { key: m.key, label: m.label, tone: m.tone, value: seriesValue(m, row) };
          });
        },
        tipNote: function(row) {
          return "共 " + row.records + " 笔";
        },
        ariaLabel: "月度实发/应发/基本/绩效/补贴/绩效奖惩折线图",
        emptyText: year + " 年还没有工资记录",
        allOffHint: "六条线都关掉了，点上方的「实发 / 应发 / 基本 / 绩效 / 补贴 / 绩效奖惩」任意一个恢复显示",
        footLeft: "六条线可单独开关 · 鼠标移到某个月份看该月全部维度",
        footRight: "单位：元 · 仅连接有记录的月份",
        height: 220
      }, ctrl.hoverBind("month"))));
      sections.push(h(
        "div",
        { key: "social", className: "wbsal-card wbsal-section" },
        h(
          "div",
          { className: "wbsal-section-head" },
          h("h3", null, "社保与个税"),
          h(
            "div",
            { className: "wbsal-section-tools" },
            h("span", { className: "wbsal-section-note" }, "年度合计 " + money(DEDUCT_TOTAL_ALL)),
            P.seriesSwitch(h, DEDUCT_SERIES, st.socialVisible, toggleIn("socialVisible", DEDUCT_SERIES), "社保与个税折线显示开关")
          )
        ),
        h("div", { className: "wbsal-social" }, F.SOCIAL_KEYS.concat(["incomeTax"]).map(function(key) {
          var value = key === "incomeTax" ? yearTax : Number((data.social || {})[key]) || 0;
          var share = DEDUCT_TOTAL_ALL ? Math.round(value / DEDUCT_TOTAL_ALL * 100) : 0;
          return h(
            "div",
            { key, className: "wbsal-social-item" },
            h("span", null, F.LABELS[key]),
            h("b", null, money(value)),
            h("em", null, "占社保与个税 " + share + "%")
          );
        })),
        h("div", { className: "wbsal-linechart", onPointerDown: pointerPick(recordedMonths, function(index) {
          actions.setHover(monthOfIndex(index), "social");
        }) }, h(ch.Trend, {
          data: recordedMonths,
          series: DEDUCT_SERIES.map(function(m) {
            return { key: m.key, label: m.label, className: m.tone, color: P.TONE_COLOR[m.tone] };
          }),
          lang: props.lang,
          height: 200,
          left,
          showLegend: false,
          visible: st.socialVisible,
          active: monthIndexOf(st.socialHover),
          onHover: function(index) {
            actions.setHover(monthOfIndex(index), "social");
          },
          format: money,
          label: function(row) {
            return F.monthLabel(row.period || year + "-" + String(row.month).padStart(2, "0"));
          },
          note: function(row) {
            return row.records + " 笔";
          },
          aria: "月度养老/医疗/失业/公积金/个税折线图",
          emptyText: "还没有社保与个税记录"
        })),
        P.anyShown(DEDUCT_SERIES, st.socialVisible) ? null : h("div", { className: "wbsal-chart-hint" }, "所有线都关掉了，点上方「养老 / 医疗 / 失业 / 公积金 / 个税 / 合计」任意一个恢复显示"),
        h(
          "div",
          { className: "wbsal-chart-foot" },
          h("span", null, "五条分项线 + 合计线可单独开关 · 合计为五项之和"),
          h("span", null, "单位：元 · " + basisLabel)
        )
      ));
      sections.push(P.trendCard(Object.assign({
        h,
        React,
        CH: ch,
        lang: props.lang,
        left,
        strip: !!opts.seriesStrip,
        title: "同比对照",
        note: year + " 年 vs " + (year - 1) + " 年",
        series: YOY_SERIES,
        rows: yoyRows,
        visible: st.yoyVisible,
        onToggle: toggleIn("yoyVisible", YOY_SERIES),
        fmt: money,
        label: function(row) {
          return row.month + " 月";
        },
        tipTitle: function(row) {
          return row.month + " 月 · " + amountLabel + "同比";
        },
        tipRows: function(row) {
          return [
            { key: "now", label: year + " 年", tone: "s1", value: row.now },
            { key: "prior", label: year - 1 + " 年", tone: "s2", value: row.prior }
          ];
        },
        tipNote: function(row) {
          return "今年 " + row.count + " 笔 · 去年 " + row.priorRecords + " 笔";
        },
        ariaLabel: "今年与去年同月实发对照折线图",
        emptyText: "这两年都还没有工资记录",
        allOffHint: "两条线都关掉了，点上方年份标签恢复显示",
        footLeft: "去年同月按同口径汇总 · 只画两年里至少有一笔的月份",
        footRight: "单位：元 · " + amountLabel,
        height: 200
      }, ctrl.hoverBind("yoy"))));
      sections.push(P.trendCard(Object.assign({
        h,
        React,
        CH: ch,
        lang: props.lang,
        left,
        strip: !!opts.seriesStrip,
        title: "年度趋势",
        note: "全部年份 · 三条线均按" + amountLabel,
        series: SUM_SERIES,
        rows: yearlyRows,
        visible: st.yearVisible,
        onToggle: toggleIn("yearVisible", SUM_SERIES),
        hover: null,
        onHover: null,
        fmt: money,
        label: function(row) {
          return row.bucket + " 年";
        },
        tipTitle: function(row) {
          return row.bucket + " 年 · " + amountLabel;
        },
        tipRows: function(row) {
          return [
            { key: "total", label: "合计", tone: "s1", value: row.total },
            { key: "max", label: "单笔最高", tone: "s3", value: row.max },
            { key: "avg", label: "单笔均值", tone: "s2", value: row.avg }
          ];
        },
        tipNote: function(row) {
          return "共 " + row.count + " 笔";
        },
        ariaLabel: "年度合计、单笔最高与单笔均值折线图",
        emptyText: "还没有跨年度的工资记录",
        allOffHint: "三条线都关掉了，点上方「合计 / 单笔最高 / 单笔均值」任意一个恢复显示",
        footLeft: "每条线可点上方标签单独开关 · 鼠标移到某一年看合计、最高与均值",
        footRight: "单位：元 · " + basisLabel,
        height: 200
      }, ctrl.hoverBind("year"))));
      sections.push(P.trendCard(Object.assign({
        h,
        React,
        CH: ch,
        lang: props.lang,
        left,
        strip: !!opts.seriesStrip,
        title: "季度趋势",
        note: "最近 8 个有记录的季度",
        series: SUM_SERIES,
        rows: quarterRows,
        visible: st.quarterVisible,
        onToggle: toggleIn("quarterVisible", SUM_SERIES),
        hover: null,
        onHover: null,
        fmt: money,
        label: function(row) {
          return quarterLabel(row.bucket);
        },
        tipTitle: function(row) {
          return quarterLabel(row.bucket) + " · " + amountLabel;
        },
        tipRows: function(row) {
          return [
            { key: "total", label: "合计", tone: "s1", value: row.total },
            { key: "max", label: "单笔最高", tone: "s3", value: row.max },
            { key: "avg", label: "单笔均值", tone: "s2", value: row.avg }
          ];
        },
        tipNote: function(row) {
          return "共 " + row.count + " 笔";
        },
        ariaLabel: "季度合计、单笔最高与单笔均值折线图",
        emptyText: "还没有带日期的工资记录",
        allOffHint: "三条线都关掉了，点上方「合计 / 单笔最高 / 单笔均值」任意一个恢复显示",
        footLeft: "季度按" + (basis === "income" ? "工资所属期" : "到账日期") + "归集 · 未来季度不画 0",
        footRight: "单位：元 · " + amountLabel,
        height: 200
      }, ctrl.hoverBind("quarter"))));
      
      sections.push(h(
        "div",
        { key: "dist", className: "wbsal-card wbsal-section" },
        h(
          "div",
          { className: "wbsal-section-head" },
          h("h3", null, "单笔实发分布"),
          h("span", { className: "wbsal-section-note" }, "共 " + data.records + " 笔")
        ),
        h(ch.Histogram, {
          data: (data.distribution || []).map(function(item) {
            return { key: item.key, label: item.label, count: item.count || 0 };
          }),
          lang: props.lang,
          aria: "单笔实发金额分布直方图"
        }),
        h(
          "div",
          { className: "wbsal-chart-foot" },
          h("span", null, "按单笔实发金额分五档，档位固定便于跨年对比"),
          h("span", null, "计数单位：笔")
        )
      ));
      if (latest && latestBreakdown) {
        if (opts.ranking) {
          let rankRows = function(keys, total) {
            return keys.map(function(key) {
              return { key, label: F.LABELS[key], amount: Number(latestBreakdown.fields[key]) || 0 };
            }).filter(function(row) {
              return row.amount !== 0;
            }).sort(function(a, b) {
              return Math.abs(b.amount) - Math.abs(a.amount);
            });
          }, rankBody = function(rows, total, deduction) {
            return h("ul", { className: "wbsal-v2-rank" }, rows.map(function(row) {
              var percent = total ? Math.max(2, Math.min(100, Math.round(Math.abs(row.amount) / total * 100))) : 0;
              return h(
                "li",
                { key: row.key, className: "wbsal-v2-rank-row" },
                h("span", { className: "wbsal-v2-rank-name" }, row.label),
                h("span", { className: "wbsal-v2-rank-track" }, h("i", {
                  className: "wbsal-v2-rank-fill" + (deduction ? " is-deduction" : ""),
                  style: { width: percent + "%" }
                })),
                h("b", { className: "wbsal-v2-rank-value" }, money(row.amount)),
                h("em", { className: "wbsal-v2-rank-pct" }, percent + "%")
              );
            }));
          };
          var Disc = disclosureOf(React);
          sections.push(h(
            "div",
            { key: "comp", className: "wbsal-card wbsal-section wbsal-v2-rank-card" },
            h(
              "div",
              { className: "wbsal-section-head" },
              h("h3", null, F.monthLabel(latest.period) + " 构成排行"),
              h("span", { className: "wbsal-section-note" }, "共 " + latest.records + " 笔")
            ),
            h(
              Disc,
              { title: "收入项", meta: "合计 " + money(latestBreakdown.income), defaultOpen: true },
              rankBody(rankRows(F.INCOME_KEYS, latestBreakdown.income), latestBreakdown.income, false)
            ),
            h(
              Disc,
              { title: "扣款项", meta: "合计 " + money(deductionTotal) },
              rankBody(rankRows(F.PRETAX_KEYS.concat(F.SOCIAL_KEYS, F.TAX_KEYS), deductionTotal), deductionTotal, true)
            )
          ));
        } else {
          sections.push(h(
            "div",
            { key: "comp", className: "wbsal-card wbsal-section" },
            h(
              "div",
              { className: "wbsal-section-head" },
              h("h3", null, F.monthLabel(latest.period) + " 收入与扣款构成"),
              h("span", { className: "wbsal-section-note" }, "共 " + latest.records + " 笔")
            ),
            h(
              "div",
              { className: "wbsal-comp-grid" },
              h(
                "div",
                null,
                h("div", { className: "wbsal-group-title" }, "收入项 · 合计 " + money(latestBreakdown.income)),
                P.compRows(h, F, latestBreakdown.fields, F.INCOME_KEYS, latestBreakdown.income, false)
              ),
              h(
                "div",
                null,
                h("div", { className: "wbsal-group-title" }, "扣款项 · 合计 " + money(deductionTotal)),
                P.compRows(h, F, latestBreakdown.fields, F.PRETAX_KEYS.concat(F.SOCIAL_KEYS, F.TAX_KEYS), deductionTotal, true)
              )
            )
          ));
        }
      }
      if (opts.leadKpi) {
        for (var i = 0; i < sections.length; i += 1) {
          if (sections[i] && sections[i].props && /^wbsal-kpis/.test(String(sections[i].props.className || "")) && i > 0) {
            sections.unshift(sections.splice(i, 1)[0]);
            break;
          }
        }
      }
      return h("div", { className: "wbsal-stack" }, sections);
    }
    module2.exports = { build };
  }
});

// packages/addons/salary/client/views/stats/toolbar.cjs
var require_toolbar = __commonJS({
  "packages/addons/salary/client/views/stats/toolbar.cjs"(exports2, module2) {
    "use strict";
    function render(h, C, P, ctrl) {
      var st = ctrl.state;
      var year = st.year;
      function setBasis(value) {
        ctrl.actions.setBasis(value);
      }
      function setYear(value) {
        ctrl.actions.setYear(value);
      }
      return h(
        "div",
        { className: "wbsal-toolbar wbsal-toolbar-plain" },
        h(
          "div",
          { className: "wbsal-toolbar-end" },
          h(
            "div",
            { className: "wbsal-metric", role: "group", "aria-label": "工资归月口径" },
            [["arrival", "按到账月"], ["income", "按所属月"]].map(function(option) {
              return h("button", {
                key: option[0],
                type: "button",
                "aria-pressed": st.basis === option[0],
                className: st.basis === option[0] ? "on" : "",
                onClick: function() {
                  setBasis(option[0]);
                }
              }, option[1]);
            })
          ),
          P.segGroup(h, [["net", "实发"], ["gross", "应发"]], st.amount, ctrl.actions.setAmount, "趋势金额口径"),
          h(
            "div",
            { className: "wbsal-seg" },
            h(C.Btn, { h, kind: "ghost", onClick: function() {
              setYear(Math.max(2e3, year - 1));
            } }, "‹"),
            h("span", { className: "wbsal-seg-year" }, year + " 年"),
            h(C.Btn, { h, kind: "ghost", onClick: function() {
              setYear(Math.min(2100, year + 1));
            } }, "›")
          )
        )
      );
    }
    function topbar(h, C, ctrl, drawers) {
      var year = ctrl.state.year;
      return h(
        "div",
        { className: "wbsal-topbar" },
        h("div", { className: "wbsal-topbar-title" }, "工资统计"),
        h(C.Btn, { h, className: "wbsal-topbar-year", onClick: drawers.openYearPanel, "aria-label": "选择年份" }, year + " 年 ▾"),
        h(C.Btn, { h, className: "wbsal-topbar-more", onClick: drawers.openCaliberPanel, "aria-label": "统计口径" }, "口径")
      );
    }
    module2.exports = { render, topbar };
  }
});

// packages/addons/salary/client/views/stats/frame.cjs
var require_frame = __commonJS({
  "packages/addons/salary/client/views/stats/frame.cjs"(exports2, module2) {
    "use strict";
    var panelHost = require_panel_host();
    function render(h, React, C, ctrl, opts) {
      var st = ctrl.state;
      var data = st.data.payload;
      var fresh = data && data.year === st.year && data.basis === st.basis;
      return h(
        "div",
        { className: "wbsal-shell" + (opts.shellClass ? " " + opts.shellClass : "") },
        h(
          panelHost.PanelHost,
          { h, React, store: ctrl.panels },
          h(
            "div",
            { className: "wbsal-page" },
            opts.toolbar,
            st.basis === "income" && fresh && data.unassignedRecords > 0 ? h(C.Notice, { h, text: "全部年份共 " + data.unassignedRecords + " 笔工资未填写所属期，未计入所属月统计。" }) : null,
            fresh ? opts.body : null,
            st.data.error ? h(C.Notice, { h, kind: "error", text: st.data.error }) : null
          )
        )
      );
    }
    module2.exports = { render };
  }
});

// packages/addons/salary/client/views/stats-parts.cjs
var require_stats_parts = __commonJS({
  "packages/addons/salary/client/views/stats-parts.cjs"(exports2, module2) {
    "use strict";
    var SS = require_scroll_strip();
    var TONE_COLOR = {
      s1: "var(--wb-accent)",
      s2: "var(--wb-ok)",
      s3: "var(--wb-warn)",
      s4: "color-mix(in oklab,var(--wb-accent) 45%,var(--wb-danger))",
      s5: "color-mix(in oklab,var(--wb-ok) 55%,var(--wb-accent))",
      s6: "color-mix(in oklab,var(--wb-warn) 60%,var(--wb-danger))",
      sum: "color-mix(in oklab,var(--wb-muted) 45%,var(--wb-accent))",
      t1: "var(--wb-accent)",
      t2: "color-mix(in oklab,var(--wb-ok) 60%,var(--wb-muted))",
      t3: "color-mix(in oklab,var(--wb-warn) 55%,var(--wb-muted))"
    };
    function segGroup(h, options, value, onPick, ariaLabel) {
      return h("div", { className: "wbsal-metric", role: "group", "aria-label": ariaLabel }, options.map(function(option) {
        return h("button", {
          key: option[0],
          type: "button",
          className: value === option[0] ? "on" : "",
          "aria-pressed": value === option[0],
          onClick: function() {
            onPick(option[0]);
          }
        }, option[1]);
      }));
    }
    function seriesSwitch(h, series, shown, onToggle, ariaLabel, opts) {
      var buttons = series.map(function(m) {
        return h("button", {
          key: m.key,
          type: "button",
          className: shown[m.key] === false ? "off" : "",
          "aria-pressed": shown[m.key] !== false,
          title: (shown[m.key] === false ? "显示" : "隐藏") + m.label,
          onClick: function() {
            onToggle(m.key);
          }
        }, h("i", { className: m.tone }), m.label);
      });
      if (opts && opts.strip) {
        return h(
          "div",
          { className: "wbsal-series wbsal-series-strip" },
          h(SS.ScrollStrip, { h, React: opts.React, label: ariaLabel, role: "group" }, buttons)
        );
      }
      return h("div", { className: "wbsal-series", role: "group", "aria-label": ariaLabel }, buttons);
    }
    function anyShown(series, shown) {
      return series.some(function(m) {
        return shown[m.key] !== false;
      });
    }
    function tipCard(h, ctx) {
      if (ctx.index === null || ctx.index === void 0) return null;
      var kids = [h("strong", { key: "t" }, ctx.title)];
      (ctx.rows || []).forEach(function(row) {
        kids.push(h(
          "div",
          { key: row.key, className: "wbsal-tip-row" },
          h("i", { className: row.tone }),
          h("span", null, row.label),
          h("b", null, ctx.fmt(row.value))
        ));
      });
      if (ctx.note) kids.push(h("em", { key: "n" }, ctx.note));
      var length = ctx.length || 1;
      var ratio = length > 1 ? ctx.index / (length - 1) : 0;
      var side = ratio > 0.62 ? " is-right" : ratio < 0.14 ? " is-left" : "";
      return h("div", {
        className: "wbsal-tip" + side,
        style: { left: ratio * 100 + "%" }
      }, kids);
    }
    function trendCard(opts) {
      var h = opts.h, CH = opts.CH;
      var rows = opts.rows || [];
      var series = (opts.series || []).map(function(s) {
        return { key: s.key, label: s.label, className: s.tone, color: s.color || TONE_COLOR[s.tone] || void 0 };
      });
      var shown = opts.visible || {};
      var empty = rows.length === 0;
      var idx = typeof opts.hover === "number" && opts.hover >= 0 && opts.hover < rows.length ? opts.hover : null;
      var row = idx === null ? null : rows[idx];
      function pickByPointer(event) {
        if (!opts.onHover || !rows.length) return;
        if (event.pointerType === "mouse") return;
        var host = event.currentTarget.getBoundingClientRect();
        var left = opts.left || 60;
        var usable = host.width - left - 12;
        if (usable <= 0) return;
        var ratio = (event.clientX - host.left - left) / usable;
        if (ratio < -0.05 || ratio > 1.05) {
          opts.onHover(null);
          return;
        }
        opts.onHover(Math.round(Math.max(0, Math.min(1, ratio)) * (rows.length - 1)));
      }
      return h(
        "div",
        { className: "wbsal-card wbsal-section" },
        h(
          "div",
          { className: "wbsal-section-head" },
          h("h3", null, opts.title),
          h(
            "div",
            { className: "wbsal-section-tools" },
            opts.note ? h("span", { className: "wbsal-section-note" }, opts.note) : null,
            seriesSwitch(h, opts.series || [], shown, opts.onToggle, (opts.title || "折线") + "显示开关", { strip: opts.strip, React: opts.React })
          )
        ),
        empty ? h(CH.Empty, { text: opts.emptyText || "还没有可画的记录" }) : h(
          "div",
          { className: "wbsal-linechart", onPointerDown: pickByPointer },
          h(CH.Trend, {
            data: rows.map(function(row2) {
              return row2;
            }),
            series,
            lang: opts.lang,
            height: opts.height || 210,
            // 窄档左右留白各留 44/12，画布不会被刻度吃掉一半。
            left: opts.left || 60,
            right: 12,
            showLegend: false,
            visible: shown,
            active: idx,
            onHover: opts.onHover,
            format: opts.fmt,
            label: opts.label,
            note: opts.noteOf,
            aria: opts.ariaLabel,
            emptyText: opts.emptyText
          }),
          empty || idx === null ? null : tipCard(h, {
            index: idx,
            length: rows.length,
            title: opts.tipTitle ? opts.tipTitle(row) : "",
            rows: opts.tipRows ? opts.tipRows(row) : [],
            note: opts.tipNote ? opts.tipNote(row) : "",
            fmt: opts.fmt
          })
        ),
        !empty && anyShown(opts.series || [], shown) ? null : h("div", { className: "wbsal-chart-hint" }, opts.allOffHint || "所有线都关掉了，点上方的标签任意一个恢复显示"),
        h(
          "div",
          { className: "wbsal-chart-foot" },
          h("span", null, opts.footLeft || ""),
          h("span", null, opts.footRight || "")
        )
      );
    }
    function barChart(opts) {
      var h = opts.h, F = opts.F;
      var rows = opts.rows || [];
      var values = rows.map(function(b) {
        return opts.value(b);
      });
      var max = Math.max(1, Math.max.apply(null, values));
      var topIndex = -1;
      values.forEach(function(v, i) {
        if (v > 0 && (topIndex < 0 || v > values[topIndex])) topIndex = i;
      });
      var top = rows[topIndex];
      return h(
        "div",
        null,
        h("div", { className: "wbsal-chart" }, rows.map(function(bucket, i) {
          var value = values[i];
          var ratio = value > 0 ? value / max : 0;
          var height = Math.round(Math.max(ratio * 150, value > 0 ? 6 : 0));
          return h(
            "div",
            {
              key: bucket.month,
              className: "wbsal-bar",
              title: bucket.month + " 月 · 基本 " + F.money(bucket.basePay) + " / 绩效 " + F.money(bucket.performancePay) + " / 补贴 " + F.money(bucket.allowance) + " / 绩效奖惩 " + F.money(bucket.performanceBonus) + " / 应发 " + F.money(bucket.grossPay) + " / 实发 " + F.money(bucket.netPay)
            },
            h("div", { className: "wbsal-bar-value" }, value > 0 ? Math.round(value).toLocaleString("zh-CN") : ""),
            h("div", { className: "wbsal-bar-fill" + (i === topIndex ? " top" : ""), style: { height: height + "px" } }),
            h("div", { className: "wbsal-bar-label" }, "")
          );
        })),
        h("div", { className: "wbsal-axis" }, rows.map(function(bucket) {
          return h("span", { key: bucket.month }, bucket.month);
        })),
        h(
          "div",
          { className: "wbsal-chart-foot" },
          h("span", { className: "wbsal-legend" }, h("i", null), "最高月", h("i", { className: "soft" }), "其他月份"),
          h("span", null, top ? "最高 " + F.monthLabel(top.period) + " · " + F.money(Math.max(0, values[topIndex] || 0)) : "")
        ),
        h(
          "div",
          { className: "wbsal-chart-foot" },
          h("span", null, "柱高按" + opts.metricLabel + "取值，悬停看该月全部维度"),
          h("span", null, "单位：元 · " + opts.basisLabel)
        )
      );
    }
    function kpi(h, label, value, sub) {
      return h("div", { className: "wbsal-card wbsal-kpi" }, h("span", null, label), h("strong", null, value), h("em", null, sub));
    }
    function compRows(h, F, fields, keys, total, deduction) {
      var rows = keys.filter(function(key) {
        return (fields[key] || 0) !== 0;
      });
      if (rows.length === 0) return null;
      return h("div", { className: "wbsal-comp" }, rows.map(function(key) {
        var amount = fields[key] || 0;
        var percent = total ? Math.max(2, Math.min(100, Math.round(Math.abs(amount) / total * 100))) : 0;
        return h(
          "div",
          { key, className: "wbsal-comp-row" },
          h("span", null, F.LABELS[key]),
          h("div", { className: "wbsal-comp-track" }, h("div", { className: "wbsal-comp-fill" + (deduction ? " deduction" : ""), style: { width: percent + "%" } })),
          h("span", { className: "wbsal-comp-value" }, h("b", null, F.money(amount)), " · " + percent + "%")
        );
      }));
    }
    module2.exports = {
      TONE_COLOR,
      segGroup,
      seriesSwitch,
      anyShown,
      trendCard,
      barChart,
      kpi,
      compRows
    };
  }
});

// packages/addons/salary/client/ui/fields.cjs
var require_fields = __commonJS({
  "packages/addons/salary/client/ui/fields.cjs"(exports2, module2) {
    "use strict";
    var GROUPS = [
      { id: "income", title: "收入项", hint: "计入应发税前工资", keys: ["basePay", "performancePay", "positionPay", "allowance", "performanceBonus", "otherPay", "holidayOvertime"] },
      { id: "pretax", title: "税前扣款", hint: "先从收入中扣除", keys: ["sickDeduction", "personalDeduction", "otherDeduction"] },
      { id: "social", title: "社保与个税", hint: "再从应发中扣除", keys: ["pension", "medical", "unemployment", "housingFund", "incomeTax", "postTaxDeduction"] }
    ];
    var EMPLOYMENT_TYPES = [
      { value: "", label: "未设置" },
      { value: "temp", label: "临时" },
      { value: "parttime", label: "兼职" },
      { value: "side", label: "外快" },
      { value: "intern", label: "实习" },
      { value: "probation", label: "试用" },
      { value: "regular", label: "正式" }
    ];
    function employmentLabel(value) {
      for (var i = 0; i < EMPLOYMENT_TYPES.length; i += 1) {
        if (EMPLOYMENT_TYPES[i].value === value) return EMPLOYMENT_TYPES[i].label;
      }
      return "未设置";
    }
    var LABELS = {
      basePay: "基本工资",
      performancePay: "绩效工资",
      positionPay: "岗位工资",
      allowance: "补贴",
      performanceBonus: "绩效奖惩",
      otherPay: "其他收入",
      holidayOvertime: "法定假期加班工资",
      sickDeduction: "病假扣款",
      personalDeduction: "事假扣款",
      otherDeduction: "其他扣款",
      grossPay: "应发税前工资",
      pension: "养老",
      medical: "医疗",
      unemployment: "失业",
      housingFund: "公积金",
      incomeTax: "个税",
      postTaxDeduction: "税后扣除",
      netPay: "实发工资"
    };
    var KEYS = ["basePay", "performancePay", "positionPay", "allowance", "performanceBonus", "otherPay", "holidayOvertime", "sickDeduction", "personalDeduction", "otherDeduction", "grossPay", "pension", "medical", "unemployment", "housingFund", "incomeTax", "postTaxDeduction", "netPay"];
    var INCOME_KEYS = GROUPS[0].keys;
    var PRETAX_KEYS = GROUPS[1].keys;
    var SOCIAL_KEYS = ["pension", "medical", "unemployment", "housingFund"];
    var TAX_KEYS = ["incomeTax", "postTaxDeduction"];
    function num(value) {
      var n = Number(String(value === void 0 || value === null ? "" : value).replace(/,/g, "").trim());
      return Number.isFinite(n) ? n : 0;
    }
    function fmtAmount(n) {
      return (Math.round((Number(n) || 0) * 100) / 100).toFixed(2);
    }
    function money(n) {
      if (n === null || n === void 0 || n === "" || !Number.isFinite(Number(n))) return "—";
      return Number(n).toLocaleString("zh-CN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    }
    function sumValues(values, keys) {
      var total = 0;
      for (var i = 0; i < keys.length; i += 1) total += num(values[keys[i]]);
      return Math.round((total + Number.EPSILON) * 100) / 100;
    }
    function totals(values) {
      var income = sumValues(values, INCOME_KEYS);
      var preTax = sumValues(values, PRETAX_KEYS);
      var social = sumValues(values, SOCIAL_KEYS);
      var tax = sumValues(values, TAX_KEYS);
      var gross = Math.max(Math.round((income - preTax) * 100) / 100, 0);
      var net = Math.max(Math.round((gross - social - tax) * 100) / 100, 0);
      return { income, preTax, social, tax, gross, net };
    }
    function blankValues() {
      var values = {};
      for (var i = 0; i < KEYS.length; i += 1) values[KEYS[i]] = "";
      return values;
    }
    var WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    function weekday(dateStr) {
      var parts = String(dateStr || "").split("-").map(Number);
      if (parts.length !== 3 || !parts[0]) return "";
      return WEEKDAYS[new Date(Date.UTC(parts[0], parts[1] - 1, parts[2])).getUTCDay()] || "";
    }
    function monthLabel(period) {
      var parts = String(period || "").split("-");
      return parts.length === 2 ? parts[0] + "年" + Number(parts[1]) + "月" : period;
    }
    function incomePeriod(payDate) {
      var parts = String(payDate || "").split("-").map(Number);
      if (parts.length !== 3 || !parts[0] || !parts[1]) return "";
      var year = parts[0];
      var month = parts[1] - 1;
      if (month === 0) {
        month = 12;
        year -= 1;
      }
      return year + "-" + String(month).padStart(2, "0");
    }
    function incomeLabel(payDate) {
      return monthLabel(incomePeriod(payDate));
    }
    function defaultNote(payDate, cycle) {
      if (!payDate || cycle === "daily") return "";
      var label = incomeLabel(payDate);
      return label ? label + "工资" : "";
    }
    module2.exports = {
      GROUPS,
      KEYS,
      LABELS,
      EMPLOYMENT_TYPES,
      employmentLabel,
      INCOME_KEYS,
      PRETAX_KEYS,
      SOCIAL_KEYS,
      TAX_KEYS,
      num,
      money,
      fmtAmount,
      sumValues,
      totals,
      blankValues,
      weekday,
      monthLabel,
      incomePeriod,
      incomeLabel,
      defaultNote
    };
  }
});

// packages/addons/salary/client/views/stats.cjs
var require_stats = __commonJS({
  "packages/addons/salary/client/views/stats.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller();
    var sections = require_sections();
    var toolbar = require_toolbar();
    var frame = require_frame();
    var P = require_stats_parts();
    module2.exports = function StatsWide(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useStats(React, props);
      return frame.render(h, React, C, ctrl, {
        toolbar: toolbar.render(h, C, P, ctrl),
        body: sections.build(h, C, F, P, props, ctrl, { left: 60, kpiClass: "" }),
        shellClass: "wbsal-shell-wide"
      });
    };
  }
});

// packages/addons/salary/client/views/stats/mid.cjs
var require_mid = __commonJS({
  "packages/addons/salary/client/views/stats/mid.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller();
    var sections = require_sections();
    var toolbar = require_toolbar();
    var frame = require_frame();
    var P = require_stats_parts();
    module2.exports = function StatsMid(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useStats(React, props);
      return frame.render(h, React, C, ctrl, {
        toolbar: toolbar.render(h, C, P, ctrl),
        body: sections.build(h, C, F, P, props, ctrl, { left: 60, kpiClass: "wbsal-kpis-3" }),
        shellClass: "wbsal-shell-mid"
      });
    };
  }
});

// packages/addons/salary/client/views/stats/compact.cjs
var require_compact = __commonJS({
  "packages/addons/salary/client/views/stats/compact.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller();
    var sections = require_sections();
    var toolbar = require_toolbar();
    var frame = require_frame();
    var P = require_stats_parts();
    module2.exports = function StatsCompact(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useStats(React, props);
      return frame.render(h, React, C, ctrl, {
        toolbar: toolbar.render(h, C, P, ctrl),
        body: sections.build(h, C, F, P, props, ctrl, { left: 60, kpiClass: "wbsal-kpis-2" }),
        shellClass: "wbsal-shell-compact"
      });
    };
  }
});

// packages/addons/salary/client/views/stats/panels.cjs
var require_panels = __commonJS({
  "packages/addons/salary/client/views/stats/panels.cjs"(exports2, module2) {
    "use strict";
    function createPanels(h, C, ctrl) {
      var actions = ctrl.actions;
      function openYearPanel() {
        var year = ctrl.state.year;
        var choices = [year - 2, year - 1, year, year + 1];
        ctrl.panels.push({
          id: "stats-year",
          kind: "bottom",
          title: "年份",
          render: function(ctx) {
            return h("div", { className: "wbsal-pick-list" }, choices.map(function(value) {
              return h("button", {
                key: value,
                type: "button",
                className: "wbsal-pick-item" + (value === year ? " on" : ""),
                onClick: function() {
                  actions.setYear(value);
                  ctx.close();
                }
              }, value + " 年", value === year ? h("span", { className: "wbsal-pick-flag" }, "当前") : null);
            }));
          }
        });
      }
      function basisRow(current) {
        return h("div", { className: "wbsal-pick-list" }, [
          ["arrival", "按到账月"],
          ["income", "按所属月"]
        ].map(function(option) {
          return h("button", {
            key: option[0],
            type: "button",
            className: "wbsal-pick-item" + (option[0] === current ? " on" : ""),
            onClick: function() {
              actions.setBasis(option[0]);
            }
          }, option[1], option[0] === current ? h("span", { className: "wbsal-pick-flag" }, "当前") : null);
        }));
      }
      function amountRow(current) {
        return h("div", { className: "wbsal-pick-list" }, [
          ["net", "实发"],
          ["gross", "应发"]
        ].map(function(option) {
          return h("button", {
            key: option[0],
            type: "button",
            className: "wbsal-pick-item" + (option[0] === current ? " on" : ""),
            onClick: function() {
              actions.setAmount(option[0]);
            }
          }, option[1], option[0] === current ? h("span", { className: "wbsal-pick-flag" }, "当前") : null);
        }));
      }
      function openCaliberPanel() {
        ctrl.panels.push({
          id: "stats-caliber",
          kind: "bottom",
          title: "统计口径",
          render: function() {
            return h(
              "div",
              { className: "wbsal-drawer-body" },
              h("div", { className: "wbsal-sheet-label" }, "工资归月"),
              basisRow(ctrl.state.basis),
              h("div", { className: "wbsal-sheet-label" }, "趋势金额"),
              amountRow(ctrl.state.amount)
            );
          },
          footer: function(ctx) {
            return h(
              "div",
              { className: "wbsal-drawer-actions" },
              h(C.Btn, { h, kind: "primary", onClick: function() {
                ctx.close();
              } }, "完成")
            );
          }
        });
      }
      return { openYearPanel, openCaliberPanel };
    }
    module2.exports = { createPanels };
  }
});

// packages/addons/salary/client/views/stats/narrow.cjs
var require_narrow = __commonJS({
  "packages/addons/salary/client/views/stats/narrow.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller();
    var sections = require_sections();
    var toolbar = require_toolbar();
    var frame = require_frame();
    var panels = require_panels();
    var P = require_stats_parts();
    module2.exports = function StatsNarrow(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useStats(React, props, { narrow: true });
      var drawers = panels.createPanels(h, C, ctrl);
      return frame.render(h, React, C, ctrl, {
        toolbar: toolbar.topbar(h, C, ctrl, drawers),
        body: sections.build(h, C, F, P, props, ctrl, {
          left: 40,
          kpiClass: "wbsal-kpis-2",
          // 窄档先看钱：KPI 提到两张趋势图前面。
          leadKpi: true,
          // 窄档：六线开关横滑、构成改成单列可展开排行；九段顺序不变。
          seriesStrip: true,
          ranking: true
        }),
        shellClass: "wbsal-shell-narrow"
      });
    };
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

// packages/addons/salary/client/views/records/store.cjs
var require_store3 = __commonJS({
  "packages/addons/salary/client/views/records/store.cjs"(exports2, module2) {
    "use strict";
    var storeLib = require_store();
    var panelHost = require_panel_host();
    var C = require_common();
    var F = require_fields();
    var NF = require_number_field();
    function seed(api, props) {
      props = props || {};
      return {
        api: api || null,
        loaded: false,
        filter: { year: String((/* @__PURE__ */ new Date()).getFullYear()), cycle: "", employmentType: "", from: "", to: "" },
        month: "",
        openId: String(props.initialOpenId || ""),
        confirmId: "",
        form: props.initialForm || null,
        formStep: props.initialStep || 1,
        msg: null,
        saving: false,
        badKeys: {},
        closeAsk: false,
        filterOpen: false,
        draftFilter: { cycle: "", employmentType: "", from: "", to: "" },
        quick: { amount: "", cycle: "monthly" },
        savingQuick: false,
        savingId: "",
        status: { loading: true, data: null, error: "" },
        list: { loading: true, data: null, error: "" }
      };
    }
    var bus = storeLib.create(seed(null, null));
    var panels = panelHost.createStore();
    var listSeq = 0;
    var statusSeq = 0;
    var scrollMemory = 0;
    function get() {
      return bus.get();
    }
    function set(patch) {
      if (patch && typeof patch === "object" && Object.keys(patch).length === 0) return;
      bus.set(patch);
    }
    function loadStatus() {
      var state = get();
      var api = state.api;
      if (!api) return;
      var my = ++statusSeq;
      set({ status: { loading: true, data: state.status.data, error: "" } });
      C.call(api, "salary.status", {}).then(function(data) {
        if (my !== statusSeq) return;
        set({ status: { loading: false, data, error: "" } });
      }).catch(function(e) {
        if (my !== statusSeq) return;
        set({ status: { loading: false, data: null, error: C.errText(e) } });
      });
    }
    function listArgs(filter) {
      return {
        year: filter.year ? Number(filter.year) : void 0,
        cycle: filter.cycle || void 0,
        employmentType: filter.employmentType || void 0,
        from: filter.from ? filter.from + "-01" : void 0,
        to: filter.to ? filter.to + "-31" : void 0,
        limit: 400
      };
    }
    function loadList() {
      var state = get();
      var api = state.api;
      if (!api) return;
      var my = ++listSeq;
      set({ list: { loading: true, data: null, error: "" } });
      C.call(api, "salary.recordList", listArgs(state.filter)).then(function(data) {
        if (my !== listSeq) return;
        set({ list: { loading: false, data, error: "" } });
      }).catch(function(e) {
        if (my !== listSeq) return;
        set({ list: { loading: false, data: null, error: C.errText(e) } });
      });
    }
    function ensure(api, props) {
      var state = get();
      if (state.api !== api) {
        panels.closeAll();
        bus.set(seed(api, props));
        state = get();
      }
      if (state.loaded) return;
      set({ loaded: true });
      loadStatus();
      loadList();
    }
    function refreshAll() {
      loadStatus();
      loadList();
    }
    var FILTER_KEYS = ["year", "cycle", "employmentType", "from", "to"];
    function sameFilter(a, b) {
      return FILTER_KEYS.every(function(key) {
        return (a[key] || "") === (b[key] || "");
      });
    }
    function setFilter(next) {
      var state = get();
      var filter = Object.assign({}, state.filter, next);
      if (sameFilter(filter, state.filter)) return;
      set({ filter, month: "", openId: "", confirmId: "" });
      loadList();
    }
    function currentMonthKey() {
      var now = /* @__PURE__ */ new Date();
      return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    }
    function fallbackMonth() {
      var items = get().list.data && get().list.data.items || [];
      var latest = "";
      items.forEach(function(item) {
        var key = String(item.payDate || "").slice(0, 7);
        if (key > latest) latest = key;
      });
      return latest || currentMonthKey();
    }
    function activeMonth() {
      return get().month || fallbackMonth();
    }
    function shiftMonth(key, delta) {
      var parts = String(key || "").split("-");
      var year = Number(parts[0]) || (/* @__PURE__ */ new Date()).getFullYear();
      var month = (Number(parts[1]) || 1) - 1 + delta;
      year += Math.floor(month / 12);
      month = (month % 12 + 12) % 12;
      return year + "-" + String(month + 1).padStart(2, "0");
    }
    function selectMonth(key) {
      set({ month: String(key || ""), openId: "", confirmId: "" });
    }
    function stepMonth(delta) {
      selectMonth(shiftMonth(activeMonth(), delta));
    }
    function setQuick(patch) {
      set(function(state) {
        return { quick: Object.assign({}, state.quick, typeof patch === "function" ? patch(state.quick) : patch) };
      });
    }
    function quickPayDate(cycle) {
      return pickDate(cycle === "daily" ? "daily" : "monthly");
    }
    function submitQuick(lang, done) {
      var state = get();
      if (!state.api || state.savingQuick) return;
      var check = NF.validateNumber(state.quick.amount, { min: 0, step: 0.01, allowEmpty: false, lang });
      if (!check.ok) {
        set({ msg: { kind: "error", text: "金额：" + check.error } });
        return;
      }
      var cycle = state.quick.cycle || "monthly";
      var amount = check.value;
      var payDate = quickPayDate(cycle);
      set({ savingQuick: true, msg: null });
      C.call(state.api, "salary.recordCreate", {
        payDate,
        cycle,
        grossPay: amount,
        netPay: amount
      }).then(function() {
        set({
          savingQuick: false,
          // 中/矮档的月份条跟着跳到刚记的那一笔所在的月。
          month: payDate.slice(0, 7),
          quick: { amount: "", cycle },
          msg: { kind: "ok", text: "已记一笔" }
        });
        refreshAll();
        if (done) done();
      }).catch(function(e) {
        set({ savingQuick: false, msg: { kind: "error", text: C.errText(e) } });
      });
    }
    function inlineAmount(id, raw, lang) {
      var state = get();
      var check = NF.validateNumber(raw, { min: 0, step: 0.01, allowEmpty: false, lang });
      if (!check.ok) return check;
      if (!state.api) return { ok: false, value: null, error: "离线，无法保存" };
      set({ savingId: id, msg: null });
      C.call(state.api, "salary.recordUpdate", { id, netPay: check.value }).then(function() {
        set(function(prev) {
          var data = prev.list.data;
          if (!data || !data.items) return { savingId: "", msg: { kind: "ok", text: "实发已更新" } };
          var items = data.items.map(function(item) {
            return item.id === id ? Object.assign({}, item, { netPay: check.value }) : item;
          });
          return { savingId: "", list: Object.assign({}, prev.list, { data: Object.assign({}, data, { items }) }), msg: { kind: "ok", text: "实发已更新" } };
        });
      }).catch(function(e) {
        set({ savingId: "", msg: { kind: "error", text: C.errText(e) } });
      });
      return check;
    }
    function pickDate(cycle) {
      var now = /* @__PURE__ */ new Date();
      var year = now.getFullYear();
      var month = String(now.getMonth() + 1).padStart(2, "0");
      return cycle === "monthly" ? year + "-" + month + "-15" : year + "-" + month + "-" + String(now.getDate()).padStart(2, "0");
    }
    function defaultPeriod(payDate, cycle) {
      if (cycle === "daily") return payDate;
      if (payDate === "" || payDate.startsWith("2000-01-")) return "";
      return F.incomePeriod(payDate);
    }
    function formSignature(form) {
      var values = F.KEYS.map(function(key) {
        return F.num(form.values[key]) || 0;
      }).join(",");
      return [form.payDate, form.cycle, form.employmentType, form.incomePeriod, form.note, values].join("|");
    }
    function formDirty() {
      var form = get().form;
      return !!(form && form.baseline && form.baseline !== formSignature(form));
    }
    function openCreate() {
      set({ confirmId: "", openId: "", msg: null, badKeys: {}, closeAsk: false });
      var payDate = pickDate("monthly");
      var next = {
        mode: "create",
        id: "",
        payDate,
        incomePeriod: defaultPeriod(payDate, "monthly"),
        cycle: "monthly",
        employmentType: "",
        note: F.defaultNote(payDate, "monthly"),
        values: F.blankValues(),
        lockGross: false
      };
      next.baseline = formSignature(next);
      set({ form: next, formStep: 1 });
    }
    function openEdit(item) {
      var values = F.blankValues();
      F.KEYS.forEach(function(key) {
        values[key] = key === "grossPay" || key === "netPay" ? F.fmtAmount(item[key]) : item[key] ? F.fmtAmount(item[key]) : "";
      });
      var incomeZero = F.INCOME_KEYS.every(function(key) {
        return !F.num(item[key]);
      });
      set({ badKeys: {}, confirmId: "", openId: "", msg: null, closeAsk: false });
      var next = {
        mode: "edit",
        id: item.id,
        payDate: item.payDate,
        incomePeriod: item.incomePeriod || "",
        cycle: item.cycle || "monthly",
        employmentType: item.employmentType || "",
        note: item.note || "",
        values,
        original: item,
        lockGross: incomeZero && F.num(item.grossPay) > 0
      };
      next.baseline = formSignature(next);
      set({ form: next, formStep: 1 });
    }
    function closeForm(force) {
      if (force !== true && formDirty()) {
        set({ closeAsk: true });
        return;
      }
      set({ closeAsk: false, form: null, msg: null, badKeys: {}, formStep: 1 });
    }
    function setFilterOpen(value) {
      set({ filterOpen: !!value });
    }
    function openFilters() {
      var filter = get().filter;
      set({ draftFilter: { cycle: filter.cycle, employmentType: filter.employmentType, from: filter.from, to: filter.to }, filterOpen: true });
    }
    function applyFilters() {
      var state = get();
      var next = Object.assign({}, state.filter, state.draftFilter);
      var changed = !sameFilter(next, state.filter);
      set({ filter: next, filterOpen: false, month: "", openId: "", confirmId: "" });
      if (changed) loadList();
    }
    function clearFilter(key) {
      var patch = {};
      patch[key] = "";
      setFilter(patch);
    }
    function setDraftFilter(patch) {
      set(function(state) {
        return { draftFilter: Object.assign({}, state.draftFilter, typeof patch === "function" ? patch(state.draftFilter) : patch) };
      });
    }
    function setField(key, value) {
      set(function(state) {
        var prev = state.form;
        if (!prev) return {};
        var next = Object.assign({}, prev);
        next[key] = value;
        if (key === "incomePeriod") next.periodTouched = true;
        if (key === "note") next.noteTouched = true;
        if (prev.mode === "create" && (key === "payDate" || key === "cycle")) {
          if (!prev.periodTouched) next.incomePeriod = defaultPeriod(next.payDate, next.cycle);
          else if (key === "cycle" && next.cycle !== prev.cycle && prev.incomePeriod) {
            next.incomePeriod = next.cycle === "monthly" ? prev.incomePeriod.slice(0, 7) : "";
          }
        }
        if (prev.mode === "create" && !next.noteTouched) {
          next.note = next.cycle === "monthly" && next.incomePeriod ? F.monthLabel(next.incomePeriod.slice(0, 7)) + "工资" : "";
        }
        return { form: next };
      });
    }
    function setValue(key, value) {
      set(function(state) {
        var prev = state.form;
        if (!prev) return {};
        var values = Object.assign({}, prev.values);
        values[key] = value;
        return { form: Object.assign({}, prev, { values }) };
      });
    }
    function markAmount(key, ok) {
      set(function(state) {
        var known = !!state.badKeys[key];
        if (known === !ok) return {};
        var next = Object.assign({}, state.badKeys);
        if (ok) delete next[key];
        else next[key] = true;
        return { badKeys: next };
      });
    }
    function amountRules(key, lang) {
      return { min: key === "performanceBonus" ? void 0 : 0, step: 0.01, allowEmpty: true, lang };
    }
    function firstBadAmount(lang) {
      var form = get().form;
      if (!form) return null;
      var keys = F.KEYS;
      for (var i = 0; i < keys.length; i += 1) {
        var check = NF.validateNumber(form.values[keys[i]], amountRules(keys[i], lang));
        if (!check.ok) return { key: keys[i], error: check.error };
      }
      return null;
    }
    function recalcFromDetail() {
      set(function(state) {
        var prev = state.form;
        if (!prev) return {};
        var computed = F.totals(prev.values);
        var values = Object.assign({}, prev.values, { grossPay: F.fmtAmount(computed.gross), netPay: F.fmtAmount(computed.net) });
        return { form: Object.assign({}, prev, { values, lockGross: false }) };
      });
    }
    function submit(lang, done) {
      var state = get();
      var form = state.form;
      if (!form || state.saving) return;
      var bad = firstBadAmount(lang);
      if (bad) {
        set({ msg: { kind: "error", text: F.LABELS[bad.key] + "：" + bad.error } });
        return;
      }
      var computed = F.totals(form.values);
      var payload = {
        payDate: form.payDate,
        cycle: form.cycle,
        incomePeriod: form.incomePeriod || "",
        employmentType: form.employmentType || "",
        note: form.note || ""
      };
      var moneyChanged = !form.original || F.KEYS.some(function(key) {
        return F.num(form.values[key]) !== F.num(form.original[key]);
      });
      if (moneyChanged) F.KEYS.forEach(function(key) {
        if (key === "grossPay" && form.lockGross) {
          payload.grossPay = F.num(form.values.grossPay);
          return;
        }
        if (key === "grossPay" || key === "netPay") {
          payload[key] = F.num(form.values[key]) || computed[key === "grossPay" ? "gross" : "net"];
          return;
        }
        payload[key] = F.num(form.values[key]);
      });
      set({ saving: true });
      var request = form.mode === "edit" ? C.call(state.api, "salary.recordUpdate", Object.assign({ id: form.id }, payload)) : C.call(state.api, "salary.recordCreate", payload);
      request.then(function() {
        set({ saving: false });
        closeForm(true);
        refreshAll();
        set({ msg: { kind: "ok", text: "已保存" } });
        if (done) done();
      }).catch(function(e) {
        set({ saving: false, msg: { kind: "error", text: C.errText(e) } });
      });
    }
    function remove(id) {
      var state = get();
      C.call(state.api, "salary.recordDelete", { id }).then(function() {
        set({ confirmId: "", msg: { kind: "ok", text: "已删除" } });
        refreshAll();
        panels.pop("detail-" + id);
      }).catch(function(e) {
        set({ msg: { kind: "error", text: C.errText(e) } });
      });
    }
    function toggleOpen(id) {
      set(function(state) {
        return { openId: state.openId === id ? "" : id, confirmId: "" };
      });
    }
    function setConfirm(id) {
      set({ confirmId: id });
    }
    function setScroll(top) {
      if (typeof top === "number") scrollMemory = top;
    }
    function getScroll() {
      return scrollMemory;
    }
    function reset() {
      listSeq = 0;
      statusSeq = 0;
      scrollMemory = 0;
      panels.closeAll();
      bus.set(seed(null, null));
    }
    module2.exports = {
      bus,
      panels,
      get,
      set,
      ensure,
      refreshAll,
      loadList,
      setFilter,
      setDraftFilter,
      openCreate,
      openEdit,
      closeForm,
      setFilterOpen,
      openFilters,
      applyFilters,
      clearFilter,
      setField,
      setValue,
      markAmount,
      amountRules,
      recalcFromDetail,
      submit,
      remove,
      toggleOpen,
      setConfirm,
      setScroll,
      getScroll,
      activeMonth,
      selectMonth,
      stepMonth,
      setQuick,
      submitQuick,
      inlineAmount,
      reset,
      defaultPeriod,
      pickDate
    };
  }
});

// packages/addons/salary/client/views/records/parts.cjs
var require_parts = __commonJS({
  "packages/addons/salary/client/views/records/parts.cjs"(exports2, module2) {
    "use strict";
    var NF = require_number_field();
    var SS = require_scroll_strip();
    var SB = require_sticky_bar();
    var SP = require_state_panel();
    function monthGroups(items) {
      var groups = {};
      items.forEach(function(item) {
        var period = String(item.payDate).slice(0, 7);
        (groups[period] = groups[period] || []).push(item);
      });
      return { groups, periods: Object.keys(groups).sort().reverse() };
    }
    var COLUMNS = {
      full: [
        { key: "payDate", label: "发薪日", className: "left", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate)));
        } },
        { key: "cycle", label: "结算", className: "left wbsal-c-cycle", render: function(h, C, F, item) {
          return h("span", null, h(C.Pill, { h, kind: item.cycle === "daily" ? "warn" : "ok" }, item.cycle === "daily" ? "日结" : "月结"), h("div", { className: "wbsal-muted" }, item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属"));
        } },
        { key: "employmentType", label: "用工类型", className: "left wbsal-c-emp", render: function(h, C, F, item) {
          return h(C.Pill, { h, kind: item.employmentType === "regular" ? "ok" : item.employmentType === "probation" ? "warn" : "" }, F.employmentLabel(item.employmentType));
        } },
        { key: "netPay", label: "实发", className: "wbsal-c-net", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-net" }, F.money(item.netPay));
        } },
        { key: "grossPay", label: "应发", className: "wbsal-opt", render: function(h, C, F, item) {
          return F.money(item.grossPay);
        } },
        { key: "social", label: "社保公积金", className: "wbsal-opt hide-md", render: function(h, C, F, item) {
          return F.money(F.sumValues(item, F.SOCIAL_KEYS));
        } },
        { key: "incomeTax", label: "个税", className: "hide-md", render: function(h, C, F, item) {
          return F.money(item.incomeTax);
        } },
        { key: "caret", label: "", className: "", render: function(h) {
          return h("span", { className: "wbsal-caret" }, "›");
        } }
      ],
      mid: [
        { key: "payDate", label: "发薪日", className: "left", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate)));
        } },
        { key: "cycle", label: "结算", className: "left wbsal-c-cycle", render: function(h, C, F, item) {
          return h("span", null, h(C.Pill, { h, kind: item.cycle === "daily" ? "warn" : "ok" }, item.cycle === "daily" ? "日结" : "月结"), h("div", { className: "wbsal-muted" }, item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属"));
        } },
        { key: "employmentType", label: "用工类型", className: "left wbsal-c-emp", render: function(h, C, F, item) {
          return h(C.Pill, { h, kind: item.employmentType === "regular" ? "ok" : item.employmentType === "probation" ? "warn" : "" }, F.employmentLabel(item.employmentType));
        } },
        { key: "netPay", label: "实发", className: "wbsal-c-net", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-net" }, F.money(item.netPay));
        } },
        { key: "grossPay", label: "应发", className: "wbsal-opt", render: function(h, C, F, item) {
          return F.money(item.grossPay);
        } },
        { key: "caret", label: "", className: "", render: function(h) {
          return h("span", { className: "wbsal-caret" }, "›");
        } }
      ],
      short: [
        { key: "payDate", label: "发薪日", className: "left", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-date" }, h("b", null, String(item.payDate).slice(5)), h("span", null, F.weekday(item.payDate)));
        } },
        { key: "netPay", label: "实发", className: "wbsal-c-net", render: function(h, C, F, item) {
          return h("span", { className: "wbsal-net" }, F.money(item.netPay));
        } },
        { key: "grossPay", label: "应发", className: "wbsal-opt", render: function(h, C, F, item) {
          return F.money(item.grossPay);
        } },
        { key: "incomeTax", label: "个税", className: "wbsal-opt", render: function(h, C, F, item) {
          return F.money(item.incomeTax);
        } },
        { key: "caret", label: "", className: "", render: function(h) {
          return h("span", { className: "wbsal-caret" }, "›");
        } }
      ]
    };
    function table(h, C, F, opts) {
      var cols = COLUMNS[opts.columns] || COLUMNS.full;
      return h("div", { className: "wbsal-months" }, opts.periods.map(function(period) {
        var rows = opts.groups[period];
        var sum = rows.reduce(function(acc, item) {
          return acc + (Number(item.netPay) || 0);
        }, 0);
        return h(
          "section",
          { key: period },
          h(
            "div",
            { className: "wbsal-month" },
            h(
              "div",
              { className: "wbsal-month-title" },
              h("strong", null, F.monthLabel(period)),
              h("span", null, "发薪月 · " + rows.length + " 笔")
            ),
            h("div", { className: "wbsal-month-total" }, "实发合计", h("b", null, F.money(sum)))
          ),
          h(
            "div",
            { className: "wbsal-table-wrap" },
            h(
              "table",
              { className: "wbsal-table" },
              h("thead", null, h("tr", null, cols.map(function(col) {
                return h("th", { key: col.key, className: col.className }, col.label);
              }))),
              h("tbody", null, rows.map(function(item) {
                var expanded = opts.openId === item.id;
                return [
                  h("tr", {
                    key: item.id,
                    className: "wbsal-record-row" + (expanded ? " open" : ""),
                    onClick: function() {
                      opts.onToggle(item.id);
                    }
                  }, cols.map(function(col) {
                    return h("td", { key: col.key, className: col.className }, col.render(h, C, F, item));
                  })),
                  expanded ? h("tr", { key: item.id + "-detail" }, h("td", { className: "wbsal-detail-cell", colSpan: cols.length }, detail(h, C, F, item, opts))) : null
                ];
              }))
            )
          )
        );
      }));
    }
    function cards(h, C, F, opts) {
      return h("div", { className: "wbsal-cards-wrap" + (opts.className ? " " + opts.className : "") }, opts.periods.map(function(period) {
        var rows = opts.groups[period];
        var sum = rows.reduce(function(acc, item) {
          return acc + (Number(item.netPay) || 0);
        }, 0);
        return h(
          "section",
          { key: period, className: "wbsal-card-section" },
          h(
            "div",
            { className: "wbsal-month" },
            h(
              "div",
              { className: "wbsal-month-title" },
              h("strong", null, F.monthLabel(period)),
              h("span", null, "发薪月 · " + rows.length + " 笔")
            ),
            h("div", { className: "wbsal-month-total" }, "实发合计", h("b", null, F.money(sum)))
          ),
          h("div", { className: "wbsal-cards" }, rows.map(function(item) {
            return h(
              "button",
              {
                key: item.id,
                type: "button",
                className: "wbsal-card-item",
                onClick: function() {
                  opts.onOpen(item);
                },
                "aria-label": item.payDate + " " + F.money(item.netPay) + "，查看明细"
              },
              h(
                "span",
                { className: "wbsal-card-main" },
                h("span", { className: "wbsal-card-net" }, F.money(item.netPay)),
                h("span", { className: "wbsal-card-sub" }, (item.cycle === "daily" ? "日结" : "月结") + " · " + F.employmentLabel(item.employmentType))
              ),
              h("span", { className: "wbsal-card-arrow" }, "›")
            );
          }))
        );
      }));
    }
    function wideToolbar(h, C, F, DS, opts) {
      var filter = opts.filter;
      function set(key, value) {
        var patch = {};
        patch[key] = value;
        opts.onFilter(patch);
      }
      return h(
        "div",
        { className: "wbsal-toolbar" },
        h("div", { className: "wbsal-year" }, h(C.Field, { h, label: "年份" }, h(
          DS.Select,
          { className: "wbsal-input", value: filter.year, onChange: function(e) {
            set("year", e.target.value);
          } },
          opts.yearOptions.map(function(value) {
            return h("option", { key: value || "all", value }, value ? value + " 年" : "全部年份");
          })
        ))),
        h("div", { className: "wbsal-filter-field" }, h(C.Field, { h, label: "结算方式" }, h(
          DS.Select,
          { className: "wbsal-input", value: filter.cycle, onChange: function(e) {
            set("cycle", e.target.value);
          } },
          h("option", { value: "" }, "全部"),
          h("option", { value: "monthly" }, "月结"),
          h("option", { value: "daily" }, "日结")
        ))),
        h("div", { className: "wbsal-filter-field" }, h(C.Field, { h, label: "用工类型" }, h(
          DS.Select,
          { className: "wbsal-input", value: filter.employmentType, onChange: function(e) {
            set("employmentType", e.target.value);
          } },
          h("option", { value: "" }, "全部"),
          F.EMPLOYMENT_TYPES.slice(1).map(function(t) {
            return h("option", { key: t.value, value: t.value }, t.label);
          })
        ))),
        h(
          "div",
          { className: "wbsal-toolbar-end" },
          h("span", { className: "wbsal-toolbar-count" }, "共 ", h("b", null, opts.total), " 笔"),
          h(C.Btn, { h, kind: "primary", onClick: opts.onCreate }, opts.createLabel || "记一笔")
        )
      );
    }
    function topbar(h, C, opts) {
      return h(
        "div",
        { className: "wbsal-topbar" },
        h("div", { className: "wbsal-topbar-title" }, opts.title),
        h(C.Btn, {
          h,
          className: "wbsal-topbar-year",
          onClick: opts.onYear,
          "aria-label": opts.yearAria || "选择年份"
        }, (opts.yearLabel || "全部年份") + " ▾"),
        h(C.Btn, {
          h,
          className: "wbsal-topbar-more",
          onClick: opts.onMore,
          "aria-label": "更多操作"
        }, "⋯")
      );
    }
    function detail(h, C, F, item, opts) {
      var blocks = F.GROUPS.map(function(group) {
        return h(
          "div",
          { key: group.id, className: "wbsal-detail-block" },
          h("div", { className: "wbsal-group-title" }, group.title),
          h("div", { className: "wbsal-fields" }, group.keys.map(function(key) {
            return h("div", { key }, h("span", null, F.LABELS[key]), h("b", null, F.money(item[key])));
          }))
        );
      });
      blocks.push(h(
        "div",
        { key: "sum", className: "wbsal-detail-block" },
        h("div", { className: "wbsal-group-title" }, "汇总"),
        h(
          "div",
          { className: "wbsal-fields" },
          h("div", { className: "wbsal-field-sum" }, h("span", null, "应发税前"), h("b", null, F.money(item.grossPay))),
          h("div", { className: "wbsal-field-sum" }, h("span", null, "社保公积金"), h("b", null, F.money(F.sumValues(item, F.SOCIAL_KEYS)))),
          h("div", { className: "wbsal-field-sum" }, h("span", null, "个税+税后"), h("b", null, F.money(F.sumValues(item, F.TAX_KEYS)))),
          h("div", { className: "wbsal-field-sum" }, h("span", null, "实发工资"), h("b", null, F.money(item.netPay)))
        )
      ));
      return h(
        "div",
        { className: "wbsal-detail" + (opts && opts.detailClass ? " " + opts.detailClass : "") },
        blocks,
        h(
          "div",
          { className: "wbsal-detail-foot" },
          h(
            "div",
            { className: "wbsal-muted" },
            "用工类型：" + F.employmentLabel(item.employmentType) + " · 结算方式：" + (item.cycle === "daily" ? "日结" : "月结") + " · 工资所属期：" + (item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属") + " · " + (item.note ? "备注：" + item.note + " · " : "") + "更新于 " + C.fmtTime(item.updatedAt, opts && opts.lang)
          ),
          h(
            "div",
            { className: "wbsal-detail-actions" },
            h(C.Btn, { h, onClick: function() {
              opts.onEdit(item);
            } }, "编辑"),
            opts.confirmId === item.id ? h(
              "span",
              { className: "wbsal-confirm" },
              h("span", { className: "wbsal-danger" }, "确认删除？"),
              h(C.Btn, { h, kind: "danger", onClick: function() {
                opts.onRemove(item.id);
              } }, "删除"),
              h(C.Btn, { h, kind: "ghost", onClick: function() {
                opts.onCancelConfirm();
              } }, "取消")
            ) : h(C.Btn, { h, kind: "danger", onClick: function() {
              opts.onConfirm(item.id);
            } }, "删除")
          )
        )
      );
    }
    function skeleton(h) {
      return h(SP.StatePanel, { h, kind: "skeleton", inline: true, prefix: "wbsal" });
    }
    function errorBlock(h, error, onRetry) {
      return h(SP.StatePanel, {
        h,
        kind: "error",
        inline: true,
        title: "记录加载失败",
        description: String(error || ""),
        onRetry,
        retryLabel: "重试"
      });
    }
    function emptyBlock(h, C, icons, opts) {
      var actions = [];
      if (opts.hasFilter) actions.push(h(C.Btn, { h, key: "clear", onClick: opts.onClear }, "清除筛选"));
      actions.push(h(C.Btn, { h, key: "create", kind: "primary", onClick: opts.onCreate }, icons.label("plus", "记账", { short: true })));
      return h(SP.StatePanel, {
        h,
        kind: "empty",
        inline: true,
        title: opts.hasFilter ? "这个筛选条件下没有记录" : "还没有工资记录",
        description: opts.hasFilter ? "换个条件或清除筛选再看看。" : "先记一笔，之后每个月都能对比。",
        actions
      });
    }
    function monthKeyOf(value) {
      return String(value || "").slice(0, 7);
    }
    function latestMonthKey(items) {
      var latest = "";
      (items || []).forEach(function(item) {
        var key = monthKeyOf(item.payDate);
        if (key > latest) latest = key;
      });
      return latest;
    }
    function monthRows(items, year, F) {
      var rows = [];
      var index = {};
      for (var m = 1; m <= 12; m += 1) {
        var key = String(year) + "-" + (m < 10 ? "0" + m : String(m));
        var row = { key, label: m + "月", count: 0, gross: 0, deduct: 0, net: 0 };
        rows.push(row);
        index[key] = row;
      }
      (items || []).forEach(function(item) {
        var row2 = index[monthKeyOf(item.payDate)];
        if (!row2) return;
        row2.count += 1;
        row2.gross += F.num(item.grossPay);
        row2.deduct += deductOf(item, F);
        row2.net += F.num(item.netPay);
      });
      rows.forEach(function(row2) {
        row2.gross = Math.round(row2.gross * 100) / 100;
        row2.deduct = Math.round(row2.deduct * 100) / 100;
        row2.net = Math.round(row2.net * 100) / 100;
      });
      return rows;
    }
    function deductOf(item, F) {
      return F.sumValues(item, F.SOCIAL_KEYS.concat(F.TAX_KEYS));
    }
    function summaryOf(items, F) {
      var sum = { count: 0, gross: 0, deduct: 0, net: 0 };
      (items || []).forEach(function(item) {
        sum.count += 1;
        sum.gross += F.num(item.grossPay);
        sum.deduct += deductOf(item, F);
        sum.net += F.num(item.netPay);
      });
      sum.gross = Math.round(sum.gross * 100) / 100;
      sum.deduct = Math.round(sum.deduct * 100) / 100;
      sum.net = Math.round(sum.net * 100) / 100;
      return sum;
    }
    function payGroups(items, F) {
      var map = {};
      (items || []).forEach(function(item) {
        var key = monthKeyOf(item.payDate);
        if (!map[key]) map[key] = { key, count: 0, net: 0, items: [] };
        map[key].count += 1;
        map[key].net += F.num(item.netPay);
        map[key].items.push(item);
      });
      var keys = Object.keys(map).sort().reverse();
      return keys.map(function(key) {
        var group = map[key];
        group.net = Math.round(group.net * 100) / 100;
        group.items.sort(function(a, b) {
          return String(b.payDate) < String(a.payDate) ? -1 : String(b.payDate) > String(a.payDate) ? 1 : 0;
        });
        return group;
      });
    }
    function monthStrip(h, React, C, F, opts) {
      var hostRef = React.useRef ? React.useRef(null) : { current: null };
      React.useEffect(function() {
        var host = hostRef.current;
        if (!host || !host.querySelector) return;
        var active = host.querySelector("[data-active='1']");
        if (!active) return;
        var next = typeof requestAnimationFrame === "function" ? requestAnimationFrame : function(fn) {
          fn();
        };
        next(function() {
          var inner = host.querySelector(".wbstrip-inner");
          if (!inner) return;
          var left = active.offsetLeft - (inner.clientWidth - active.offsetWidth) / 2;
          if (typeof inner.scrollLeft === "number") inner.scrollLeft = Math.max(0, left);
        });
      }, [opts.month]);
      return h(
        "div",
        { className: "wbsal-v2-months" },
        h("button", {
          type: "button",
          className: "wbsal-v2-step",
          onClick: function() {
            opts.onStep(-1);
          },
          "aria-label": "上一月"
        }, "‹"),
        h(
          "div",
          { className: "wbsal-v2-months-strip", ref: hostRef },
          h(
            SS.ScrollStrip,
            { h, React, label: "按发薪月切换" },
            (opts.months || []).map(function(row) {
              var active = row.key === opts.month;
              return h("button", {
                key: row.key,
                type: "button",
                className: "wbstrip-chip wbsal-v2-month" + (active ? " is-active" : "") + (row.count ? "" : " is-empty"),
                "data-month": row.key,
                "data-active": active ? "1" : void 0,
                "aria-pressed": active ? "true" : "false",
                onClick: function() {
                  opts.onPick(row.key);
                }
              }, row.label, row.count ? h("em", { className: "wbsal-v2-month-n" }, String(row.count)) : null);
            })
          )
        ),
        h("button", {
          type: "button",
          className: "wbsal-v2-step",
          onClick: function() {
            opts.onStep(1);
          },
          "aria-label": "下一月"
        }, "›")
      );
    }
    function summaryBar(h, C, F, opts) {
      var sum = opts.summary || { gross: 0, deduct: 0, net: 0 };
      function cell(kind, label, value) {
        return h(
          "div",
          { className: "wbsal-v2-sum-cell wbsal-v2-sum-" + kind, "data-kind": kind },
          h("span", { className: "wbsal-v2-sum-label" }, label),
          h("b", { className: "wbsal-v2-sum-value" }, F.money(value))
        );
      }
      return h(
        "div",
        { className: "wbsal-v2-sum", role: "group", "aria-label": (opts.monthLabel || "") + "金额汇总" },
        cell("gross", "应发", sum.gross),
        cell("deduct", "代扣", sum.deduct),
        cell("net", "实发", sum.net)
      );
    }
    function v2Topbar(h, C, opts) {
      return h(
        "div",
        { className: "wbsal-v2-top" },
        h(
          "div",
          { className: "wbsal-v2-top-main" },
          h("h2", { className: "wbsal-v2-title" }, opts.title || "工资记录"),
          h("button", {
            type: "button",
            className: "wbsal-v2-year",
            onClick: opts.onYear,
            "aria-label": "选择年份"
          }, (opts.yearLabel || "全部年份") + " ▾")
        ),
        h(
          "div",
          { className: "wbsal-v2-top-actions" },
          h("button", {
            type: "button",
            className: "wbsal-v2-filter" + (opts.filterCount ? " is-on" : ""),
            onClick: opts.onFilter,
            "aria-label": opts.filterCount ? "筛选，已生效 " + opts.filterCount + " 项" : "筛选",
            "aria-expanded": opts.filterOpen ? "true" : "false"
          }, "筛选", opts.filterCount ? h("span", { className: "wbsal-v2-filter-n" }, String(opts.filterCount)) : null),
          opts.onCreate ? h(C.Btn, { h, kind: "primary", className: "wbsal-v2-create", onClick: opts.onCreate }, "记一笔") : null
        )
      );
    }
    function recordBody(h, C, F, item, opts) {
      var facts = [
        ["发薪日期", item.payDate],
        ["结算方式", item.cycle === "daily" ? "日结" : "月结"],
        ["用工类型", F.employmentLabel(item.employmentType)],
        ["工资所属期", item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属"]
      ];
      return h(
        "div",
        { className: "wbsal-rec-body" },
        h("dl", { className: "wbsal-rec-facts" }, facts.map(function(pair) {
          return h(
            "div",
            { key: pair[0], className: "wbsal-rec-fact" },
            h("dt", null, pair[0]),
            h("dd", null, pair[1])
          );
        })),
        item.note ? h("p", { className: "wbsal-rec-note" }, "备注：" + item.note) : null,
        h(
          "div",
          { className: "wbsal-rec-edit" },
          h("span", { className: "wbsal-rec-edit-label" }, "实发金额"),
          h(NF.NumberField, {
            h,
            lang: opts.lang,
            value: F.fmtAmount(item.netPay),
            min: 0,
            step: 0.01,
            allowEmpty: false,
            unit: "元",
            wide: true,
            className: "wbsal-rec-edit-field",
            ariaLabel: "实发金额，按回车或移开焦点保存",
            hint: "非法金额会红字提示且不提交；应发与社保明细用「编辑明细」",
            onCommit: function(raw) {
              opts.onAmount(item.id, raw);
            },
            disabled: !!opts.saving
          })
        ),
        h(
          "div",
          { className: "wbsal-rec-actions" },
          h(C.Btn, { h, onClick: function() {
            opts.onEdit(item);
          } }, "编辑明细"),
          opts.confirmId === item.id ? h(
            "span",
            { className: "wbsal-rec-confirm" },
            h("span", { className: "wbsal-danger" }, "确认删除？"),
            h(C.Btn, { h, kind: "danger", onClick: function() {
              opts.onRemove(item.id);
            } }, "删除"),
            h(C.Btn, { h, kind: "ghost", onClick: function() {
              opts.onCancelConfirm();
            } }, "取消")
          ) : h(C.Btn, { h, kind: "danger", onClick: function() {
            opts.onConfirm(item.id);
          } }, "删除")
        )
      );
    }
    function paySummary(h, C, F, opts) {
      var sum = opts.summary || { count: 0, gross: 0, deduct: 0, net: 0 };
      return h(
        "div",
        { className: "wbsal-pay-sum" + (opts.inline ? " is-inline" : ""), role: "group", "aria-label": (opts.scope || "全部") + "工资汇总" },
        h(
          "div",
          { className: "wbsal-pay-sum-head" },
          h("span", null, opts.scope || "全部年份"),
          h("span", null, sum.count + " 笔")
        ),
        h(
          "div",
          { className: "wbsal-pay-sum-line" },
          h("span", { className: "wbsal-pay-sum-label" }, "实发合计"),
          h("b", { className: "wbsal-pay-sum-net" }, F.money(sum.net))
        ),
        h(
          "div",
          { className: "wbsal-pay-sum-sub" },
          h("span", null, "应发 ", h("b", null, F.money(sum.gross))),
          h("span", null, "代扣 ", h("b", null, F.money(sum.deduct)))
        )
      );
    }
    function payList(h, C, F, opts) {
      return h("div", { className: "wbsal-pay-months" }, (opts.months || []).map(function(month) {
        var label = opts.multiYear ? F.monthLabel(month.key) : F.monthLabel(month.key).slice(5);
        var multi = month.count > 1;
        return h(
          "section",
          { key: month.key, className: "wbsal-pay-month" },
          h(
            "div",
            { className: "wbsal-pay-month-head" },
            h("span", { className: "wbsal-pay-month-name" }, label),
            multi ? h("span", { className: "wbsal-pay-month-count" }, month.count + " 笔") : null,
            multi ? h("span", { className: "wbsal-pay-month-total" }, "实发 ", h("b", null, F.money(month.net))) : null
          ),
          h("div", { className: "wbsal-pay-rows" }, month.items.map(function(item) {
            return payRow(h, C, F, item, opts);
          }))
        );
      }));
    }
    function payRow(h, C, F, item, opts) {
      var expanded = opts.openId === item.id;
      return h(
        "article",
        { key: item.id, className: "wbsal-pay-row" + (expanded ? " is-open" : "") },
        h(
          "button",
          {
            type: "button",
            className: "wbsal-pay-head",
            onClick: function() {
              opts.onToggle(item.id);
            },
            "aria-expanded": expanded ? "true" : "false",
            "aria-label": item.payDate + " 实发 " + F.money(item.netPay) + " 元，点开看明细"
          },
          h(
            "span",
            { className: "wbsal-pay-day" },
            h("b", null, String(Number(String(item.payDate).slice(8)))),
            h("em", null, F.weekday(item.payDate))
          ),
          h(
            "span",
            { className: "wbsal-pay-tags" },
            (item.cycle === "daily" ? "日结" : "月结") + " · " + F.employmentLabel(item.employmentType)
          ),
          h("span", { className: "wbsal-pay-amount" }, F.money(item.netPay)),
          h("span", { className: "wbsal-pay-caret", "aria-hidden": "true" }, expanded ? "▴" : "▾")
        ),
        expanded ? recordBody(h, C, F, item, opts) : null
      );
    }
    function v2Table(h, C, F, opts) {
      var items = opts.items || [];
      return h(
        "div",
        { className: "wbsal-table-wrap wbsal-v2-table-wrap" },
        h(
          "table",
          { className: "wbsal-table wbsal-v2-table" },
          h("thead", null, h(
            "tr",
            null,
            h("th", { className: "left" }, "发薪日"),
            h("th", { className: "left" }, "结算"),
            h("th", { className: "left wbsal-v2-col-emp" }, "用工"),
            h("th", { className: "wbsal-c-net" }, "实发"),
            h("th", { className: "left wbsal-v2-col-note" }, "备注")
          )),
          h("tbody", null, items.map(function(item) {
            var expanded = opts.openId === item.id;
            return [
              h(
                "tr",
                {
                  key: item.id,
                  className: "wbsal-record-row" + (expanded ? " open" : ""),
                  onClick: function() {
                    opts.onToggle(item.id);
                  }
                },
                h("td", { className: "left" }, h(
                  "span",
                  { className: "wbsal-date" },
                  h("b", null, String(item.payDate).slice(5)),
                  h("span", null, F.weekday(item.payDate))
                )),
                h("td", { className: "left" }, h(C.Pill, { h, kind: item.cycle === "daily" ? "warn" : "ok" }, item.cycle === "daily" ? "日结" : "月结")),
                h("td", { className: "left wbsal-v2-col-emp" }, F.employmentLabel(item.employmentType)),
                h("td", { className: "wbsal-c-net" }, h("span", { className: "wbsal-net" }, F.money(item.netPay))),
                h("td", { className: "left wbsal-v2-col-note" }, item.note || "")
              ),
              expanded ? h(
                "tr",
                { key: item.id + "-body" },
                h("td", { className: "wbsal-detail-cell", colSpan: 5 }, recordBody(h, C, F, item, opts))
              ) : null
            ];
          }))
        )
      );
    }
    function quickAdd(h, React, C, F, opts) {
      return h(
        SB.StickyBar,
        { h, React, flow: opts.flow || "fixed", tone: "accent", label: "快捷记一笔" },
        h(
          "div",
          { className: "wbsal-v2-quick" },
          h(NF.NumberField, {
            h,
            lang: opts.lang,
            value: opts.amount,
            min: 0,
            step: 0.01,
            allowEmpty: true,
            wide: true,
            unit: "元",
            className: "wbsal-v2-quick-amount",
            ariaLabel: "到账金额",
            hint: opts.hint || "记到账金额；明细之后再补",
            onDraft: function(raw) {
              opts.onDraft(raw);
            }
          }),
          h(
            "div",
            { className: "wbsal-v2-seg", role: "group", "aria-label": "结算方式" },
            [["monthly", "月结"], ["daily", "日结"]].map(function(option) {
              var on = (opts.cycle || "monthly") === option[0];
              return h("button", {
                key: option[0],
                type: "button",
                "aria-pressed": on ? "true" : "false",
                className: on ? "on" : "",
                onClick: function() {
                  opts.onCycle(option[0]);
                }
              }, option[1]);
            })
          ),
          h(C.Btn, { h, kind: "primary", className: "wbsal-v2-quick-save", onClick: opts.onSubmit, disabled: !!opts.saving }, opts.saving ? "保存中…" : "记一笔")
        )
      );
    }
    module2.exports = {
      COLUMNS,
      monthGroups,
      table,
      cards,
      wideToolbar,
      topbar,
      detail,
      skeleton,
      errorBlock,
      emptyBlock,
      monthKeyOf,
      latestMonthKey,
      monthRows,
      summaryOf,
      payGroups,
      monthStrip,
      summaryBar,
      v2Topbar,
      recordBody,
      paySummary,
      payList,
      v2Table,
      quickAdd
    };
  }
});

// packages/addons/salary/client/views/records/controller.cjs
var require_controller2 = __commonJS({
  "packages/addons/salary/client/views/records/controller.cjs"(exports2, module2) {
    "use strict";
    var storeLib = require_store();
    var store = require_store3();
    var parts = require_parts();
    var F = require_fields();
    function useRecords(React, props) {
      var state = storeLib.useSnapshot(React, store.bus);
      React.useEffect(function() {
        store.ensure(props.api, props);
      }, [props.api]);
      var items = state.list.data && state.list.data.items || [];
      var grouped = {};
      items.forEach(function(item) {
        var period = String(item.payDate).slice(0, 7);
        (grouped[period] = grouped[period] || []).push(item);
      });
      var periods = Object.keys(grouped).sort().reverse();
      var total = Number(state.list.data && state.list.data.total) || items.length;
      var currentYear = (/* @__PURE__ */ new Date()).getFullYear();
      var yearOptions = ["", String(currentYear + 1), String(currentYear), String(currentYear - 1), String(currentYear - 2)];
      var activeFilters = [];
      if (state.filter.cycle) activeFilters.push({ key: "cycle", label: state.filter.cycle === "daily" ? "日结" : "月结" });
      if (state.filter.employmentType) activeFilters.push({ key: "employmentType", label: F.employmentLabel(state.filter.employmentType) });
      if (state.filter.from) activeFilters.push({ key: "from", label: "从 " + F.monthLabel(state.filter.from) });
      if (state.filter.to) activeFilters.push({ key: "to", label: "到 " + F.monthLabel(state.filter.to) });
      var filterChanged = ["cycle", "employmentType", "from", "to"].some(function(key) {
        return (state.draftFilter[key] || "") !== (state.filter[key] || "");
      });
      var month = state.month || parts.latestMonthKey(items) || currentMonthKey();
      var monthItems = items.filter(function(item) {
        return parts.monthKeyOf(item.payDate) === month;
      });
      var year = String(month).slice(0, 4);
      var months = parts.monthRows(items, year, F);
      var summary = parts.summaryOf(monthItems, F);
      var payGroups = parts.payGroups(items, F);
      var paySum = parts.summaryOf(items, F);
      var payScope = state.filter.year ? state.filter.year + " 年" : "全部年份";
      var actions = {
        ensure: store.ensure,
        selectMonth: store.selectMonth,
        stepMonth: store.stepMonth,
        setQuick: store.setQuick,
        submitQuick: store.submitQuick,
        inlineAmount: store.inlineAmount,
        refreshAll: store.refreshAll,
        loadList: store.loadList,
        setFilter: store.setFilter,
        setDraftFilter: store.setDraftFilter,
        openCreate: store.openCreate,
        openEdit: store.openEdit,
        closeForm: store.closeForm,
        setCloseAsk: function(value) {
          store.set({ closeAsk: !!value });
        },
        setFilterOpen: store.setFilterOpen,
        openFilters: store.openFilters,
        applyFilters: store.applyFilters,
        clearFilter: store.clearFilter,
        setField: store.setField,
        setValue: store.setValue,
        markAmount: store.markAmount,
        amountRules: store.amountRules,
        recalcFromDetail: store.recalcFromDetail,
        submit: store.submit,
        remove: store.remove,
        toggleOpen: store.toggleOpen,
        setConfirm: store.setConfirm,
        setScroll: store.setScroll,
        getScroll: store.getScroll
      };
      return {
        state,
        actions,
        panels: store.panels,
        items,
        total,
        groups: grouped,
        periods,
        yearOptions,
        activeFilters,
        filterChanged,
        hasFilter: !!(state.filter.year || state.filter.cycle || state.filter.employmentType || state.filter.from || state.filter.to),
        month,
        monthItems,
        months,
        summary,
        payGroups,
        paySum,
        payScope,
        multiYear: !state.filter.year,
        quick: state.quick,
        savingQuick: state.savingQuick,
        savingId: state.savingId
      };
    }
    function currentMonthKey() {
      var now = /* @__PURE__ */ new Date();
      return now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0");
    }
    function detailOptions(ctrl, lang, extra) {
      return Object.assign({
        lang,
        confirmId: ctrl.state.confirmId,
        onEdit: ctrl.actions.openEdit,
        onRemove: ctrl.actions.remove,
        onConfirm: ctrl.actions.setConfirm,
        onCancelConfirm: function() {
          ctrl.actions.setConfirm("");
        }
      }, extra || {});
    }
    module2.exports = { useRecords, detailOptions };
  }
});

// wb-shared:date-picker
var require_date_picker = __commonJS({
  "wb-shared:date-picker"(exports2, module2) {
    var t = window.__WB_SHARED__;
    if (!t || !t.modules) throw new Error("[wb-shared] 宿主没有提供共享层 window.__WB_SHARED__：date-picker 无法加载");
    if (t.version !== 6) {
      throw new Error("[wb-shared] 共享表版本不匹配：插件需要 v6，宿主是 v" + t.version);
    }
    if (!Object.prototype.hasOwnProperty.call(t.modules, "date-picker")) {
      throw new Error("[wb-shared] 宿主共享表缺少模块 date-picker，表版本 " + (t.version || "?"));
    }
    if (!t.firstUseAt) t.firstUseAt = typeof performance !== "undefined" && performance.now ? performance.now() : Date.now();
    module2.exports = t.modules["date-picker"];
  }
});

// packages/addons/salary/client/views/records/filter.cjs
var require_filter = __commonJS({
  "packages/addons/salary/client/views/records/filter.cjs"(exports2, module2) {
    "use strict";
    var sheet = require_sheet();
    var DP = require_date_picker();
    var F = require_fields();
    var CYCLE_OPTIONS = [
      { value: "", label: "全部" },
      { value: "monthly", label: "月结" },
      { value: "daily", label: "日结" }
    ];
    var EMPLOYMENT_OPTIONS = [{ value: "", label: "全部" }].concat(
      F.EMPLOYMENT_TYPES.slice(1).map(function(item) {
        return { value: item.value, label: item.label };
      })
    );
    function pad2(n) {
      return n < 10 ? "0" + n : String(n);
    }
    function monthKeyOf(year, month) {
      return year + "-" + pad2(month);
    }
    function shiftMonthKey(delta) {
      var now = /* @__PURE__ */ new Date();
      var month = now.getMonth() + delta;
      var year = now.getFullYear() + Math.floor(month / 12);
      month = (month % 12 + 12) % 12;
      return monthKeyOf(year, month + 1);
    }
    var RANGE_PRESETS = [
      { key: "all", label: "全部", from: function() {
        return "";
      }, to: function() {
        return "";
      } },
      { key: "this", label: "本月", from: function() {
        return shiftMonthKey(0);
      }, to: function() {
        return shiftMonthKey(0);
      } },
      { key: "prev", label: "上月", from: function() {
        return shiftMonthKey(-1);
      }, to: function() {
        return shiftMonthKey(-1);
      } },
      { key: "quarter", label: "近三月", from: function() {
        return shiftMonthKey(-2);
      }, to: function() {
        return shiftMonthKey(0);
      } }
    ];
    function optionRow(h, label, options, value, onPick) {
      return h(
        "div",
        { className: "wbsal-sheet-group" },
        h("div", { className: "wbsal-sheet-label" }, label),
        h(
          "div",
          { className: "wbsal-metric wbsal-metric-wrap", role: "group", "aria-label": label },
          options.map(function(option) {
            return h("button", {
              key: option.value || "all",
              type: "button",
              className: value === option.value ? "on" : "",
              "aria-pressed": value === option.value,
              onClick: function() {
                onPick(option.value);
              }
            }, option.label);
          })
        )
      );
    }
    function renderFilterSheet(ctx) {
      if (!ctx.open) return null;
      var h = ctx.h;
      var C = ctx.C;
      var draft = ctx.draft;
      var applyText = ctx.changed ? "应用筛选" : "看 " + ctx.total + " 笔";
      var setDraft = ctx.setDraft;
      function patchDraft(patch) {
        setDraft(function(prev) {
          return Object.assign({}, prev, patch);
        });
      }
      function presetOn(preset) {
        return draft.from === preset.from() && draft.to === preset.to();
      }
      return h(
        "div",
        {
          className: "wbsal-sheet-mask",
          // 点遮罩空白处关闭；抽屉内部的按下事件不会冒泡到同一点（target 不同）。
          onMouseDown: function(event) {
            if (event.target === event.currentTarget) ctx.onClose();
          }
        },
        h(
          sheet.SheetSurface,
          {
            h,
            React: ctx.React,
            title: "筛选",
            onClose: ctx.onClose,
            footer: h(
              "div",
              { className: "wbsal-sheet-foot" },
              h(C.Btn, {
                h,
                onClick: function() {
                  setDraft({ cycle: "", employmentType: "", from: "", to: "" });
                }
              }, "清空"),
              h(C.Btn, { h, kind: "primary", onClick: ctx.onApply }, applyText)
            )
          },
          optionRow(h, "结算方式", CYCLE_OPTIONS, draft.cycle, function(value) {
            ctx.setDraft(function(prev) {
              return Object.assign({}, prev, { cycle: value });
            });
          }),
          optionRow(h, "用工类型", EMPLOYMENT_OPTIONS, draft.employmentType, function(value) {
            setDraft(function(prev) {
              return Object.assign({}, prev, { employmentType: value });
            });
          }),
          h(
            "div",
            { className: "wbsal-sheet-group" },
            h("div", { className: "wbsal-sheet-label" }, "发薪月区间"),
            h(
              "div",
              { className: "wbsal-metric wbsal-metric-wrap", role: "group", "aria-label": "发薪月区间预设" },
              RANGE_PRESETS.map(function(preset) {
                return h("button", {
                  key: preset.key,
                  type: "button",
                  className: presetOn(preset) ? "on" : "",
                  "aria-pressed": presetOn(preset),
                  onClick: function() {
                    patchDraft({ from: preset.from(), to: preset.to() });
                  }
                }, preset.label);
              })
            ),
            h(
              "div",
              { className: "wbsal-sheet-range" },
              h("span", { className: "wbsal-sheet-range-tip" }, "从"),
              h(DP.MonthPicker, {
                h,
                React: ctx.React,
                prefix: "wbsal",
                lang: ctx.lang,
                value: draft.from,
                max: draft.to,
                label: "起始月",
                onChange: function(value) {
                  patchDraft({ from: value });
                }
              }),
              h("span", { className: "wbsal-sheet-range-tip" }, "到"),
              h(DP.MonthPicker, {
                h,
                React: ctx.React,
                prefix: "wbsal",
                lang: ctx.lang,
                value: draft.to,
                label: "结束月",
                onChange: function(value) {
                  patchDraft({ to: value });
                }
              })
            )
          ),
          h("p", { className: "wbsal-sheet-note" }, "年度在顶栏常驻；区间与年度叠加生效，点「应用筛选」才发请求。")
        )
      );
    }
    module2.exports = { renderFilterSheet, CYCLE_OPTIONS, EMPLOYMENT_OPTIONS };
  }
});

// packages/addons/salary/client/views/records/form.cjs
var require_form = __commonJS({
  "packages/addons/salary/client/views/records/form.cjs"(exports2, module2) {
    "use strict";
    var staged = require_staged_dialog();
    var DS = require_dropdown_select();
    var DP = require_date_picker();
    var NF = require_number_field();
    var FormDialog = staged.createStagedDialog({
      maskClass: "wbsal-mask",
      dialogClass: "wbsal-modal",
      displayName: "SalaryFormDialog",
      ariaLabelOf: function(props) {
        return props["aria-label"] || props.title;
      },
      header: function(props) {
        var h = props.h;
        var C = props.C;
        return h(
          "div",
          { className: "wbsal-form-head" },
          h(
            "div",
            null,
            h("div", { className: "wbsal-eyebrow" }, props.eyebrow || ""),
            h("h3", null, props.title)
          ),
          h(
            C.Btn,
            { h, kind: "ghost", onClick: props.onClose, disabled: !!props.submitting },
            "关闭"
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
    function renderModal(h, React, C, F, props, state, actions, opts) {
      var form = state.form;
      if (!form) return null;
      var lang = props.lang;
      var computed = F.totals(form.values);
      var lockedGross = form.lockGross;
      var items = opts.items || [];
      var sameDayCount = items.filter(function(item) {
        return item.payDate === form.payDate && item.id !== form.id;
      }).length;
      function amountRules(key) {
        return actions.amountRules(key, lang);
      }
      function amountInput(key, disabled) {
        return h(NF.NumberField, {
          h,
          lang,
          wide: true,
          className: "wbsal-amount",
          value: form.values[key],
          disabled,
          hint: false,
          min: amountRules(key).min,
          step: 0.01,
          allowEmpty: true,
          ariaLabel: F.LABELS[key],
          onDraft: function(raw) {
            actions.setValue(key, raw);
            actions.markAmount(key, NF.validateNumber(raw, amountRules(key)).ok);
          },
          onCommit: function(next) {
            actions.setValue(key, next === null ? "" : String(next));
            actions.markAmount(key, true);
          }
        });
      }
      function groupsBlock(hh, groups) {
        return hh("div", { className: "wbsal-steps-groups" }, groups.map(function(group) {
          return hh(
            "div",
            { key: group.id, className: "wbsal-form-group" },
            hh(
              "div",
              { className: "wbsal-group-head" },
              hh("div", { className: "wbsal-group-title" }, group.title),
              hh("span", null, group.hint)
            ),
            hh("div", { className: "wbsal-form-grid" }, group.keys.map(function(key) {
              return hh(C.Field, { key, h: hh, label: F.LABELS[key] }, amountInput(key, false));
            }))
          );
        }));
      }
      function firstBadAmount() {
        var keys = F.KEYS;
        for (var i = 0; i < keys.length; i += 1) {
          var check = NF.validateNumber(form.values[keys[i]], amountRules(keys[i]));
          if (!check.ok) return { key: keys[i], error: check.error };
        }
        return null;
      }
      return h(FormDialog, {
        h,
        React,
        C,
        title: form.mode === "edit" ? "编辑工资" : "记一笔工资",
        eyebrow: form.mode === "edit" ? "EDIT RECORD" : "NEW RECORD",
        initialStep: props.initialStep,
        submitting: state.saving,
        error: state.msg && state.msg.kind === "error" ? state.msg.text : "",
        // 紧凑/窄档铺整屏：遮罩变背景、头固定、body 唯一滚动、底栏常驻。
        sheet: !!opts.sheet,
        footerExtra: state.closeAsk ? h(
          "div",
          { className: "wbsal-close-confirm" },
          h("span", { className: "wbsal-confirm-text" }, "还有未保存的改动"),
          h(C.Btn, { h, onClick: function() {
            actions.setCloseAsk(false);
          } }, "继续编辑"),
          h(C.Btn, { h, kind: "danger", onClick: function() {
            actions.closeForm(true);
          } }, "放弃改动")
        ) : null,
        onClose: state.saving ? null : actions.closeForm,
        onSubmit: function() {
          actions.submit(lang);
        },
        submitText: form.mode === "edit" ? "保存修改" : "保存",
        cancelText: "取消",
        nextText: "下一步",
        backText: "上一步",
        steps: [
          {
            key: "basic",
            label: "基础信息",
            hint: "日期与归属",
            render: function(hh) {
              return hh(
                "div",
                { className: "wbsal-form-meta" },
                hh(
                  C.Field,
                  { h: hh, label: "到账日" },
                  hh(DP.DatePicker, { React, h: hh, prefix: "wbsal", lang, label: "到账日", value: form.payDate, onChange: function(next) {
                    actions.setField("payDate", next);
                  } })
                ),
                hh(
                  C.Field,
                  { h: hh, label: "结算方式" },
                  hh(
                    DS.Select,
                    { className: "wbsal-input", value: form.cycle, onChange: function(e) {
                      actions.setField("cycle", e.target.value);
                    } },
                    hh("option", { value: "monthly" }, "月结"),
                    hh("option", { value: "daily" }, "日结")
                  )
                ),
                hh(
                  C.Field,
                  { h: hh, label: "用工类型" },
                  hh(
                    DS.Select,
                    { className: "wbsal-input", value: form.employmentType, onChange: function(e) {
                      actions.setField("employmentType", e.target.value);
                    } },
                    F.EMPLOYMENT_TYPES.map(function(t) {
                      return hh("option", { key: t.value || "none", value: t.value }, t.label);
                    })
                  )
                ),
                hh(
                  C.Field,
                  { h: hh, label: "工资所属期" },
                  hh((form.incomePeriod ? form.incomePeriod.length === 10 : form.cycle === "daily") ? DP.DatePicker : DP.MonthPicker, {
                    React,
                    h: hh,
                    prefix: "wbsal",
                    lang,
                    label: "工资所属期",
                    placeholder: "未归属",
                    value: form.incomePeriod || "",
                    onChange: function(next) {
                      actions.setField("incomePeriod", next);
                    }
                  })
                ),
                hh(
                  C.Field,
                  { h: hh, label: "备注" },
                  hh("input", { className: "wbsal-input", value: form.note, onChange: function(e) {
                    actions.setField("note", e.target.value);
                  } })
                )
              );
            }
          },
          {
            key: "amount",
            label: "金额明细",
            hint: "按分组填收入与扣款",
            render: function(hh) {
              return groupsBlock(hh, F.GROUPS);
            },
            validate: function() {
              var bad = firstBadAmount();
              return bad ? F.LABELS[bad.key] + "：" + bad.error : "";
            }
          },
          {
            key: "summary",
            label: "汇总确认",
            hint: "默认按明细实时计算",
            render: function(hh) {
              return hh(
                "div",
                { className: "wbsal-steps-groups" },
                hh(
                  "div",
                  { className: "wbsal-form-group" },
                  hh(
                    "div",
                    { className: "wbsal-group-head" },
                    hh("div", { className: "wbsal-group-title" }, "汇总"),
                    hh("span", null, "默认按明细实时计算，也可以直接改")
                  ),
                  hh(
                    "div",
                    { className: "wbsal-form-grid" },
                    hh(C.Field, { h: hh, label: "应发税前工资" }, amountInput("grossPay", lockedGross)),
                    hh(C.Field, { h: hh, label: "实发工资" }, amountInput("netPay", false))
                  )
                ),
                sameDayCount > 0 ? hh(C.Notice, { h: hh, text: "该日已有 " + sameDayCount + " 笔记录；保存会新增一条，不会覆盖。" }) : null,
                hh(
                  "div",
                  { className: "wbsal-summary" },
                  hh("div", null, hh("span", null, "收入合计"), hh("b", null, F.money(computed.income))),
                  hh("div", null, hh("span", null, "税前扣款"), hh("b", null, F.money(computed.preTax))),
                  hh("div", null, hh("span", null, "社保公积金"), hh("b", null, F.money(computed.social))),
                  hh("div", null, hh("span", null, "个税+税后"), hh("b", null, F.money(computed.tax))),
                  hh("div", null, hh("span", null, "应发"), hh("b", null, F.money(F.num(form.values.grossPay)))),
                  hh("div", null, hh("span", null, "实发"), hh("b", null, F.money(F.num(form.values.netPay)))),
                  lockedGross ? hh(
                    "div",
                    { className: "wbsal-lock" },
                    hh("span", { className: "wbsal-muted" }, "这条历史记录只有汇总值，应发已锁定，避免被明细重算清零。"),
                    hh(C.Btn, { h: hh, onClick: actions.recalcFromDetail }, "按明细重算")
                  ) : null
                )
              );
            }
          }
        ]
      });
    }
    module2.exports = { renderModal };
  }
});

// packages/addons/salary/client/views/records/frame.cjs
var require_frame2 = __commonJS({
  "packages/addons/salary/client/views/records/frame.cjs"(exports2, module2) {
    "use strict";
    var panelHost = require_panel_host();
    var filterSheet = require_filter();
    var form = require_form();
    var SB = require_sticky_bar();
    function frame(h, React, C, F, opts) {
      var ctrl = opts.ctrl;
      var props = opts.props;
      var state = ctrl.state;
      var actions = ctrl.actions;
      var pageRef = React.useRef ? React.useRef(null) : { current: null };
      React.useEffect(function() {
        if (pageRef.current) pageRef.current.scrollTop = actions.getScroll();
      }, []);
      function onScroll(event) {
        actions.setScroll(event.currentTarget.scrollTop);
      }
      var chips = opts.chips && ctrl.activeFilters.length ? h("div", { className: "wbsal-chips" }, ctrl.activeFilters.map(function(item) {
        return h(
          "span",
          { key: item.key, className: "wbsal-chip" },
          item.label,
          h("button", {
            type: "button",
            className: "wbsal-chip-x",
            "aria-label": "移除筛选：" + item.label,
            onClick: function() {
              actions.clearFilter(item.key);
            }
          }, "×")
        );
      })) : null;
      var fixed = !!opts.bottomBar && opts.placeBottom !== "inline";
      var page = h(
        "div",
        {
          className: "wbsal-page",
          ref: pageRef,
          onScroll,
          // 贴底底条会盖住最后一张卡：给滚动区补一段安全留白。
          style: fixed ? SB.spacerStyle() : void 0
        },
        opts.toolbar,
        chips,
        h(C.Notice, { h, kind: state.msg && state.msg.kind, text: state.msg && !state.form ? state.msg.text : "" }),
        opts.body,
        fixed ? null : opts.bottomBar,
        form.renderModal(h, React, C, F, props, state, actions, {
          items: ctrl.items,
          sheet: !!opts.sheetForm
        })
      );
      return h(
        "div",
        { className: "wbsal-shell" + (opts.shellClass ? " " + opts.shellClass : "") },
        h(panelHost.PanelHost, { h, React, store: ctrl.panels }, page),
        fixed ? opts.bottomBar : null,
        filterSheet.renderFilterSheet({
          h,
          React,
          C,
          open: state.filterOpen,
          draft: state.draftFilter,
          changed: ctrl.filterChanged,
          total: ctrl.total,
          lang: opts.lang,
          setDraft: actions.setDraftFilter,
          onClose: function() {
            actions.setFilterOpen(false);
          },
          onApply: actions.applyFilters
        })
      );
    }
    module2.exports = { frame };
  }
});

// packages/addons/salary/client/views/records.cjs
var require_records = __commonJS({
  "packages/addons/salary/client/views/records.cjs"(exports2, module2) {
    "use strict";
    var DS = require_dropdown_select();
    var controller = require_controller2();
    var parts = require_parts();
    var frame = require_frame2();
    var icons = require_icons2();
    module2.exports = function RecordsWide(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useRecords(React, props);
      var state = ctrl.state;
      var actions = ctrl.actions;
      var toolbar = parts.wideToolbar(h, C, F, DS, {
        filter: state.filter,
        yearOptions: ctrl.yearOptions,
        total: ctrl.total,
        onFilter: actions.setFilter,
        onCreate: actions.openCreate
      });
      var body;
      if (state.list.loading) body = parts.skeleton(h);
      else if (state.list.error) body = parts.errorBlock(h, state.list.error, actions.loadList);
      else if (!ctrl.items.length) {
        body = parts.emptyBlock(h, C, icons, {
          hasFilter: ctrl.hasFilter,
          onClear: function() {
            actions.setFilter({ year: "", cycle: "", employmentType: "" });
          },
          onCreate: actions.openCreate
        });
      } else {
        body = parts.table(h, C, F, Object.assign({
          columns: "full",
          groups: ctrl.groups,
          periods: ctrl.periods,
          openId: state.openId,
          onToggle: actions.toggleOpen
        }, controller.detailOptions(ctrl, props.lang, { detailClass: "wbsal-detail-4" })));
      }
      return frame.frame(h, React, C, F, {
        ctrl,
        props,
        toolbar,
        body,
        shellClass: "wbsal-shell-wide"
      });
    };
  }
});

// packages/addons/salary/client/views/records/drawers.cjs
var require_drawers = __commonJS({
  "packages/addons/salary/client/views/records/drawers.cjs"(exports2, module2) {
    "use strict";
    var parts = require_parts();
    function pickList(h, C, items, current, onPick) {
      return h("div", { className: "wbsal-pick-list" }, items.map(function(item) {
        return h("button", {
          key: item.value || "all",
          type: "button",
          className: "wbsal-pick-item" + (item.value === current ? " on" : ""),
          "aria-pressed": item.value === current,
          onClick: function() {
            onPick(item.value);
          }
        }, item.label);
      }));
    }
    function createDrawers(h, C, F, panels, opts) {
      var state = opts.state;
      var actions = opts.actions;
      var yearOptions = opts.yearOptions;
      function openYearPanel() {
        panels.push({
          id: "year",
          kind: "bottom",
          title: "年份",
          render: function(ctx) {
            return pickList(h, C, yearOptions.map(function(value) {
              return { value, label: value ? value + " 年" : "全部年份" };
            }), state.filter.year, function(value) {
              actions.setFilter({ year: value });
              ctx.close();
            });
          }
        });
      }
      function openMorePanel() {
        panels.push({
          id: "more",
          kind: "bottom",
          title: "更多操作",
          render: function(ctx) {
            return h(
              "div",
              { className: "wbsal-pick-list" },
              h("button", { type: "button", className: "wbsal-pick-item", onClick: function() {
                ctx.close();
                actions.openFilters();
              } }, "筛选"),
              h("button", {
                type: "button",
                className: "wbsal-pick-item",
                disabled: !state.filter.cycle && !state.filter.employmentType,
                onClick: function() {
                  actions.setFilter({ cycle: "", employmentType: "" });
                  ctx.close();
                }
              }, "清除筛选"),
              h("button", { type: "button", className: "wbsal-pick-item", onClick: function() {
                ctx.close();
                actions.openCreate();
              } }, "记一笔")
            );
          }
        });
      }
      function drawerInfo(item) {
        return h(
          "div",
          { className: "wbsal-drawer-info" },
          h("div", null, h("span", { className: "wbsal-muted" }, "到账日"), h("b", null, item.payDate + " · " + F.weekday(item.payDate))),
          h("div", null, h("span", { className: "wbsal-muted" }, "结算方式"), h("b", null, item.cycle === "daily" ? "日结" : "月结")),
          h("div", null, h("span", { className: "wbsal-muted" }, "用工类型"), h("b", null, F.employmentLabel(item.employmentType))),
          h("div", null, h("span", { className: "wbsal-muted" }, "工资所属期"), h("b", null, item.incomePeriod ? F.monthLabel(item.incomePeriod) : "未归属")),
          item.note ? h("div", null, h("span", { className: "wbsal-muted" }, "备注"), h("b", null, item.note)) : null
        );
      }
      function openDetailPanel(item) {
        panels.push({
          id: "detail-" + item.id,
          kind: opts.detailKind || "full",
          title: F.monthLabel(item.payDate) + " · " + F.money(item.netPay),
          render: function() {
            return h(
              "div",
              { className: "wbsal-drawer-body" },
              drawerInfo(item),
              parts.detail(h, C, F, item, {
                lang: opts.lang,
                confirmId: state.confirmId,
                detailClass: opts.detailClass,
                onEdit: function(target) {
                  panels.pop("detail-" + target.id);
                  actions.openEdit(target);
                },
                onRemove: actions.remove,
                onConfirm: actions.setConfirm,
                onCancelConfirm: function() {
                  actions.setConfirm("");
                }
              })
            );
          },
          footer: function(ctx) {
            return h(C.Btn, { h, kind: "ghost", onClick: ctx.close }, "关闭");
          }
        });
      }
      return { openYearPanel, openMorePanel, openDetailPanel };
    }
    module2.exports = { createDrawers };
  }
});

// packages/addons/salary/client/views/records/mid.cjs
var require_mid2 = __commonJS({
  "packages/addons/salary/client/views/records/mid.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller2();
    var parts = require_parts();
    var frame = require_frame2();
    var drawers = require_drawers();
    var icons = require_icons2();
    var SP = require_state_panel();
    module2.exports = function RecordsMid(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useRecords(React, props);
      var state = ctrl.state;
      var actions = ctrl.actions;
      var drawer = drawers.createDrawers(h, C, F, ctrl.panels, {
        state,
        actions,
        yearOptions: ctrl.yearOptions,
        detailKind: "bottom",
        lang: props.lang
      });
      var toolbar = h(
        "div",
        { className: "wbsal-v2-head" },
        parts.v2Topbar(h, C, {
          title: "工资记录",
          yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
          onYear: drawer.openYearPanel,
          onFilter: actions.openFilters,
          filterOpen: state.filterOpen,
          filterCount: ctrl.activeFilters.length,
          onCreate: actions.openCreate
        }),
        h(
          "div",
          { className: "wbsal-v2-brief" },
          parts.monthStrip(h, React, C, F, {
            months: ctrl.months,
            month: ctrl.month,
            onPick: actions.selectMonth,
            onStep: actions.stepMonth
          }),
          parts.summaryBar(h, C, F, { summary: ctrl.summary, monthLabel: F.monthLabel(ctrl.month) })
        )
      );
      var body;
      if (state.list.loading) body = parts.skeleton(h);
      else if (state.list.error) body = parts.errorBlock(h, state.list.error, actions.loadList);
      else if (!ctrl.items.length) {
        body = parts.emptyBlock(h, C, icons, {
          hasFilter: ctrl.hasFilter,
          onClear: function() {
            actions.setFilter({ year: "", cycle: "", employmentType: "", from: "", to: "" });
          },
          onCreate: actions.openCreate
        });
      } else if (!ctrl.monthItems.length) {
        body = h(SP.StatePanel, {
          h,
          kind: "empty",
          inline: true,
          title: F.monthLabel(ctrl.month) + "还没有记录",
          description: "用月份条换一个月，或点右上角记一笔。"
        });
      } else {
        body = parts.v2Table(h, C, F, {
          items: ctrl.monthItems,
          lang: props.lang,
          openId: state.openId,
          savingId: ctrl.savingId,
          confirmId: state.confirmId,
          onToggle: actions.toggleOpen,
          onEdit: actions.openEdit,
          onRemove: actions.remove,
          onConfirm: actions.setConfirm,
          onCancelConfirm: function() {
            actions.setConfirm("");
          },
          onAmount: function(id, raw) {
            actions.inlineAmount(id, raw, props.lang);
          }
        });
      }
      return frame.frame(h, React, C, F, {
        ctrl,
        props,
        toolbar,
        body,
        shellClass: "wbsal-shell-mid",
        sheetForm: true,
        lang: props.lang
      });
    };
  }
});

// packages/addons/salary/client/views/records/compact.cjs
var require_compact2 = __commonJS({
  "packages/addons/salary/client/views/records/compact.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller2();
    var parts = require_parts();
    var frame = require_frame2();
    var drawers = require_drawers();
    var icons = require_icons2();
    module2.exports = function RecordsCompact(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useRecords(React, props);
      var state = ctrl.state;
      var actions = ctrl.actions;
      var drawer = drawers.createDrawers(h, C, F, ctrl.panels, {
        state,
        actions,
        yearOptions: ctrl.yearOptions,
        detailKind: "bottom",
        lang: props.lang
      });
      var toolbar = h(
        "div",
        { className: "wbsal-v2-head" },
        parts.v2Topbar(h, C, {
          title: "工资记录",
          yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
          onYear: drawer.openYearPanel,
          onFilter: actions.openFilters,
          filterOpen: state.filterOpen,
          filterCount: ctrl.activeFilters.length
        }),
        parts.paySummary(h, C, F, { summary: ctrl.paySum, scope: ctrl.payScope, inline: true })
      );
      var body;
      if (state.list.loading) body = parts.skeleton(h);
      else if (state.list.error) body = parts.errorBlock(h, state.list.error, actions.loadList);
      else if (!ctrl.items.length) {
        body = parts.emptyBlock(h, C, icons, {
          hasFilter: ctrl.hasFilter,
          onClear: function() {
            actions.setFilter({ year: "", cycle: "", employmentType: "", from: "", to: "" });
          },
          onCreate: actions.openCreate
        });
      } else {
        body = parts.payList(h, C, F, {
          months: ctrl.payGroups,
          multiYear: ctrl.multiYear,
          lang: props.lang,
          openId: state.openId,
          savingId: ctrl.savingId,
          confirmId: state.confirmId,
          onToggle: actions.toggleOpen,
          onEdit: actions.openEdit,
          onRemove: actions.remove,
          onConfirm: actions.setConfirm,
          onCancelConfirm: function() {
            actions.setConfirm("");
          },
          onAmount: function(id, raw) {
            actions.inlineAmount(id, raw, props.lang);
          }
        });
      }
      var bottom = parts.quickAdd(h, React, C, F, {
        flow: "inline",
        lang: props.lang,
        amount: ctrl.quick.amount,
        cycle: ctrl.quick.cycle,
        saving: ctrl.savingQuick,
        onDraft: function(raw) {
          actions.setQuick({ amount: raw });
        },
        onCycle: function(cycle) {
          actions.setQuick({ cycle });
        },
        onSubmit: function() {
          actions.submitQuick(props.lang);
        }
      });
      return frame.frame(h, React, C, F, {
        ctrl,
        props,
        toolbar,
        body,
        shellClass: "wbsal-shell-compact",
        sheetForm: true,
        lang: props.lang,
        bottomBar: bottom,
        placeBottom: "inline"
      });
    };
  }
});

// packages/addons/salary/client/views/records/narrow.cjs
var require_narrow2 = __commonJS({
  "packages/addons/salary/client/views/records/narrow.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller2();
    var parts = require_parts();
    var frame = require_frame2();
    var drawers = require_drawers();
    var icons = require_icons2();
    module2.exports = function RecordsNarrow(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useRecords(React, props);
      var state = ctrl.state;
      var actions = ctrl.actions;
      var drawer = drawers.createDrawers(h, C, F, ctrl.panels, {
        state,
        actions,
        yearOptions: ctrl.yearOptions,
        detailKind: "bottom",
        lang: props.lang
      });
      var toolbar = h(
        "div",
        { className: "wbsal-v2-head" },
        parts.v2Topbar(h, C, {
          title: "工资记录",
          yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
          onYear: drawer.openYearPanel,
          onFilter: actions.openFilters,
          filterOpen: state.filterOpen,
          filterCount: ctrl.activeFilters.length
        }),
        parts.paySummary(h, C, F, { summary: ctrl.paySum, scope: ctrl.payScope })
      );
      var body;
      if (state.list.loading) body = parts.skeleton(h);
      else if (state.list.error) body = parts.errorBlock(h, state.list.error, actions.loadList);
      else if (!ctrl.items.length) {
        body = parts.emptyBlock(h, C, icons, {
          hasFilter: ctrl.hasFilter,
          onClear: function() {
            actions.setFilter({ year: "", cycle: "", employmentType: "", from: "", to: "" });
          },
          onCreate: actions.openCreate
        });
      } else {
        body = parts.payList(h, C, F, {
          months: ctrl.payGroups,
          multiYear: ctrl.multiYear,
          lang: props.lang,
          openId: state.openId,
          savingId: ctrl.savingId,
          confirmId: state.confirmId,
          onToggle: actions.toggleOpen,
          onEdit: actions.openEdit,
          onRemove: actions.remove,
          onConfirm: actions.setConfirm,
          onCancelConfirm: function() {
            actions.setConfirm("");
          },
          onAmount: function(id, raw) {
            actions.inlineAmount(id, raw, props.lang);
          }
        });
      }
      var bottom = parts.quickAdd(h, React, C, F, {
        flow: "fixed",
        lang: props.lang,
        amount: ctrl.quick.amount,
        cycle: ctrl.quick.cycle,
        saving: ctrl.savingQuick,
        onDraft: function(raw) {
          actions.setQuick({ amount: raw });
        },
        onCycle: function(cycle) {
          actions.setQuick({ cycle });
        },
        onSubmit: function() {
          actions.submitQuick(props.lang);
        }
      });
      return frame.frame(h, React, C, F, {
        ctrl,
        props,
        toolbar,
        body,
        shellClass: "wbsal-shell-narrow",
        sheetForm: true,
        lang: props.lang,
        bottomBar: bottom,
        placeBottom: "fixed"
      });
    };
  }
});

// packages/addons/salary/client/views/records/short.cjs
var require_short = __commonJS({
  "packages/addons/salary/client/views/records/short.cjs"(exports2, module2) {
    "use strict";
    var controller = require_controller2();
    var parts = require_parts();
    var frame = require_frame2();
    var drawers = require_drawers();
    var icons = require_icons2();
    var SP = require_state_panel();
    module2.exports = function RecordsShort(props) {
      var h = props.h;
      var React = props.React;
      var C = require_common();
      var F = require_fields();
      var ctrl = controller.useRecords(React, props);
      var state = ctrl.state;
      var actions = ctrl.actions;
      var drawer = drawers.createDrawers(h, C, F, ctrl.panels, {
        state,
        actions,
        yearOptions: ctrl.yearOptions,
        detailKind: "bottom",
        lang: props.lang
      });
      var toolbar = h(
        "div",
        { className: "wbsal-v2-head wbsal-v2-head-short" },
        parts.v2Topbar(h, C, {
          title: "工资记录",
          yearLabel: state.filter.year ? state.filter.year + " 年" : "全部年份",
          onYear: drawer.openYearPanel,
          onFilter: actions.openFilters,
          filterOpen: state.filterOpen,
          filterCount: ctrl.activeFilters.length,
          onCreate: actions.openCreate
        }),
        h(
          "div",
          { className: "wbsal-v2-brief" },
          parts.monthStrip(h, React, C, F, {
            months: ctrl.months,
            month: ctrl.month,
            onPick: actions.selectMonth,
            onStep: actions.stepMonth
          }),
          parts.summaryBar(h, C, F, { summary: ctrl.summary, monthLabel: F.monthLabel(ctrl.month) })
        )
      );
      var body;
      if (state.list.loading) body = parts.skeleton(h);
      else if (state.list.error) body = parts.errorBlock(h, state.list.error, actions.loadList);
      else if (!ctrl.items.length) {
        body = parts.emptyBlock(h, C, icons, {
          hasFilter: ctrl.hasFilter,
          onClear: function() {
            actions.setFilter({ year: "", cycle: "", employmentType: "", from: "", to: "" });
          },
          onCreate: actions.openCreate
        });
      } else if (!ctrl.monthItems.length) {
        body = h(SP.StatePanel, {
          h,
          kind: "empty",
          inline: true,
          title: F.monthLabel(ctrl.month) + "还没有记录",
          description: "用月份条换一个月，或点右上角记一笔。"
        });
      } else {
        body = parts.v2Table(h, C, F, {
          items: ctrl.monthItems,
          lang: props.lang,
          openId: state.openId,
          savingId: ctrl.savingId,
          confirmId: state.confirmId,
          onToggle: actions.toggleOpen,
          onEdit: actions.openEdit,
          onRemove: actions.remove,
          onConfirm: actions.setConfirm,
          onCancelConfirm: function() {
            actions.setConfirm("");
          },
          onAmount: function(id, raw) {
            actions.inlineAmount(id, raw, props.lang);
          }
        });
      }
      return frame.frame(h, React, C, F, {
        ctrl,
        props,
        toolbar,
        body,
        shellClass: "wbsal-shell-short",
        sheetForm: true,
        lang: props.lang
      });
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

// packages/addons/salary/client/client.src.cjs
var L = require_density_layout().createLadder({ short: { maxHeight: 560 } });
var GLYPHS = require_icons2().ICONS;
(function() {
  var root = typeof window !== "undefined" ? window : null;
  var host = root && root.__WB_HOST__;
  if (!host) {
    if (typeof console !== "undefined") console.error("[dsh-workbench-salary] 宿主前端未就绪");
    module.exports = { name: "dsh-workbench-salary", inject: [], apply: function() {
    } };
    return;
  }
  var React = require("react");
  var h = React.createElement;
  var CSS = require_styles();
  var ICONS = {
    records: GLYPHS["wallet"],
    stats: GLYPHS["chart-column"],
    actions: GLYPHS["list"]
  };
  function Icon2(props) {
    var C = ICONS[props.name] || ICONS.records;
    return h(C, { size: props.size || 14, strokeWidth: 2, "aria-hidden": "true", className: "wbsal-svg" });
  }
  function tabIcon(name) {
    return function() {
      return h(Icon2, { name, size: 14 });
    };
  }
  var withProps = require_view_props()(h, React, host.Slot);
  var StatsWide = withProps(require_stats(), "统计");
  var StatsMid = withProps(require_mid(), "统计");
  var StatsCompact = withProps(require_compact(), "统计");
  var StatsNarrow = withProps(require_narrow(), "统计");
  var RecordsWide = withProps(require_records(), "记录");
  var RecordsMid = withProps(require_mid2(), "记录");
  var RecordsCompact = withProps(require_compact2(), "记录");
  var RecordsNarrow = withProps(require_narrow2(), "记录");
  var RecordsShort = withProps(require_short(), "记录");
  var injectStyles = require_inject_styles();
  function ensureStyles() {
    injectStyles({ id: "wb-salary-style", css: CSS, addon: "wb-addon-salary" });
  }
  ensureStyles();
  host.registerAddon({
    id: "wb-addon-salary",
    version: "0.9.0",
    icon: GLYPHS["wallet"],
    views: [
      {
        id: "stats",
        icon: tabIcon("stats"),
        title: { zh: "统计", en: "Stats" },
        component: StatsWide,
        // 宽度三档：谓词都是单叶 maxWidth，具体度相同，引擎同分取后写者。
        // 因此从宽到窄依次书写，≤519 才会落到 narrow。
        display: [
          { id: "mid", when: L.when("pad"), component: StatsMid },
          { id: "compact", when: L.when("compact"), component: StatsCompact },
          { id: "narrow", when: L.when("narrow"), component: StatsNarrow }
        ]
      },
      {
        id: "records",
        icon: tabIcon("records"),
        title: { zh: "记录", en: "Records" },
        component: RecordsWide,
        // short 是「矮屏」而不是「窄屏」：手机横屏 844×390 与矮窗 1280×520 宽度都不小，
        // 但高度只剩三百来像素，表格连同月头只能露出两行。用 maxHeight+minWidth 两叶拿到 2 分，
        // 同分时压过宽度档；宽度不足 760 时 short 不命中，让位给 compact/narrow 的卡片流。
        // 宽度档仍按从宽到窄书写，窄档最后写，保证 ≤519 命中 narrow。
        display: [
          { id: "short", when: Object.assign(L.when("short"), { minWidth: 760 }), component: RecordsShort },
          { id: "mid", when: L.when("pad"), component: RecordsMid },
          { id: "compact", when: L.when("compact"), component: RecordsCompact },
          { id: "narrow", when: L.when("narrow"), component: RecordsNarrow }
        ]
      }
    ]
  });
  module.exports = { name: "dsh-workbench-salary", inject: [], apply: function() {
  } };
})();
    return module.exports;
  },
});
