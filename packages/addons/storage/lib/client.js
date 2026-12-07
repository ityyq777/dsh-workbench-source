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

// packages/addons/lib/markdown.cjs
var require_markdown = __commonJS({
  "packages/addons/lib/markdown.cjs"(exports2, module2) {
    "use strict";
    var cache = /* @__PURE__ */ new Map();
    var cacheChars = 0;
    function node(tag, children, props) {
      return { tag, children, props: props || {} };
    }
    function inline(text, depth) {
      if ((depth || 0) > 8) return [text];
      var out = [], re = /(\\[\\\x60*\[\]#!_>+-]|!?\[[^\[\]\n]+\]\([^\s)\[\]]*\)|\x60[^\x60\n]+\x60|\*\*[^*\n]+\*\*|\*[^*\n]+\*)/g, at = 0, m;
      while (m = re.exec(text)) {
        if (m.index > at) out.push(text.slice(at, m.index));
        var s = m[0], link = /^\[([^\]]+)\]\(([^)]*)\)$/.exec(s);
        if (s[0] === "\\") out.push(s.slice(1));
        else if (link && /^(https?:\/\/|mailto:)[^\s\u0000-\u001f\u007f]+$/i.test(link[2]))
          out.push(node("a", inline(link[1], (depth || 0) + 1), { href: link[2], target: "_blank", rel: "noopener noreferrer nofollow" }));
        else if (s[0] === "[" || s[0] === "!") out.push(s);
        else if (s[0] === "`") out.push(node("code", [s.slice(1, -1)]));
        else if (s.slice(0, 2) === "**") out.push(node("strong", inline(s.slice(2, -2), (depth || 0) + 1)));
        else out.push(node("em", inline(s.slice(1, -1), (depth || 0) + 1)));
        at = re.lastIndex;
      }
      if (at < text.length) out.push(text.slice(at));
      return out;
    }
    function blocks(lines, depth) {
      var out = [], i = 0;
      function listMatch(s) {
        return /^( *)([-+*]|\d+\.) +(.+)$/.exec(s);
      }
      function special(s) {
        return /^\s*$|^\x60\x60\x60|^#{1,6} +|^> ?|^\s*(?:---+|\*\*\*+|___+)\s*$/.test(s) || listMatch(s);
      }
      while (i < lines.length) {
        var line = lines[i], m;
        if (!line.trim()) {
          i++;
          continue;
        }
        if (/^\x60\x60\x60/.test(line)) {
          var end = i + 1;
          while (end < lines.length && !/^\x60\x60\x60\s*$/.test(lines[end])) end++;
          if (end === lines.length) {
            out.push(node("p", [lines.slice(i).join("\n")]));
            break;
          }
          out.push(node("pre", [node("code", [lines.slice(i + 1, end).join("\n")])]));
          i = end + 1;
          continue;
        }
        if (m = /^(#{1,6}) +(.+)$/.exec(line)) {
          out.push(node("h" + m[1].length, inline(m[2])));
          i++;
          continue;
        }
        if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
          out.push(node("hr", []));
          i++;
          continue;
        }
        if (/^> ?/.test(line) && depth < 2) {
          var quote = [];
          while (i < lines.length && /^> ?/.test(lines[i])) quote.push(lines[i++].replace(/^> ?/, ""));
          out.push(node("blockquote", blocks(quote, depth + 1)));
          continue;
        }
        if ((m = listMatch(line)) && depth < 2) {
          var base = m[1].length, ordered = /\d/.test(m[2]), items = [], start = parseInt(m[2], 10);
          while (i < lines.length) {
            m = listMatch(lines[i]);
            if (!m || m[1].length !== base || /\d/.test(m[2]) !== ordered) break;
            var children = inline(m[3]), nested = [];
            i++;
            while (i < lines.length && (m = listMatch(lines[i])) && m[1].length > base) nested.push(lines[i++].slice(base + 2));
            if (nested.length) children = children.concat(blocks(nested, depth + 1));
            items.push(node("li", children));
          }
          out.push(node(ordered ? "ol" : "ul", items, ordered ? { start } : {}));
          continue;
        }
        var paragraph = [line];
        i++;
        while (i < lines.length && !special(lines[i])) paragraph.push(lines[i++]);
        var parts = [];
        paragraph.forEach(function(s, j) {
          if (j) parts.push(node("br", []));
          var children2 = inline(s);
          for (var k = 0; k < children2.length; k++) parts.push(children2[k]);
        });
        out.push(node("p", parts));
      }
      return out;
    }
    function parse(text, mode) {
      text = String(text == null ? "" : text);
      mode = mode === "text" ? "text" : "markdown";
      var key = mode + ":" + text;
      if (cache.has(key)) return cache.get(key);
      var ast = mode === "text" ? [text] : blocks(text.replace(/\r\n?/g, "\n").split("\n"), 0);
      if (text.length <= 1e5) {
        while (cache.size >= 100 || cacheChars + key.length > 1e6) {
          var first = cache.keys().next().value;
          cacheChars -= first.length;
          cache.delete(first);
        }
        cache.set(key, ast);
        cacheChars += key.length;
      }
      return ast;
    }
    function createBody(React, Highlight) {
      var h2 = React.createElement;
      return function Body(props) {
        function render(items, path) {
          return items.map(function(item, i) {
            var key = path + "-" + i;
            if (typeof item === "string") return Highlight ? h2(Highlight, { key, text: item, keyword: props.keyword }) : item;
            var attrs = Object.assign({ key }, item.props);
            if (item.tag === "br" || item.tag === "hr") return h2(item.tag, attrs);
            return h2(item.tag, attrs, render(item.children, key));
          });
        }
        return h2("div", { className: props.mode === "text" ? "wb-body-text" : "wb-markdown" }, render(parse(props.text, props.mode), "md"));
      };
    }
    module2.exports = { parse, createBody };
  }
});

// packages/addons/lib/body-toggle.cjs
var require_body_toggle = __commonJS({
  "packages/addons/lib/body-toggle.cjs"(exports2, module2) {
    module2.exports = function(React) {
      var h2 = React.createElement;
      return function BodyMode(props) {
        var plain = props.mode === "text", t = props.t;
        var label = t.bodyModeToggle.replace("{field}", props.label).replace("{current}", t[plain ? "plainText" : "markdown"]).replace("{target}", t[plain ? "markdown" : "plainText"]);
        return h2("button", {
          type: "button",
          className: "wb-body-toggle" + (props.className ? " " + props.className : ""),
          title: label,
          "aria-label": label,
          "aria-pressed": !plain,
          onClick: function(e) {
            e.stopPropagation();
            props.onChange(plain ? "markdown" : "text");
          }
        }, h2("span", { key: props.mode, className: "wb-body-toggle-icon", "aria-hidden": true }, h2(props.Icon, { name: plain ? "pilcrow" : "code-2", size: 14 })));
      };
    };
  }
});

// packages/addons/lib/body-copy.cjs
var require_body_copy = __commonJS({
  "packages/addons/lib/body-copy.cjs"(exports2, module2) {
    module2.exports = {
      zh: { desc: "\u63CF\u8FF0", markdown: "Markdown \u6E32\u67D3", plainText: "\u7EAF\u6587\u672C", bodyModeToggle: "{field} \xB7 \u5F53\u524D\uFF1A{current}\uFF1B\u5207\u6362\u4E3A{target}" },
      en: { desc: "Description", markdown: "Rendered Markdown", plainText: "Plain text", bodyModeToggle: "{field} \xB7 Current: {current}; switch to {target}" }
    };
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs
var code_xml_exports = {};
__export(code_xml_exports, {
  __iconData: () => __iconData,
  default: () => CodeXml
});
var __iconData, CodeXml;
var init_code_xml = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-xml.mjs"() {
    init_createLucideIcon();
    __iconData = {
      name: "code-xml",
      size: 24,
      node: [
        ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
        ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
        ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
      ],
      aliases: ["code-2"]
    };
    __iconData.node;
    CodeXml = createLucideIcon(__iconData);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-2.mjs
var code_2_exports = {};
__export(code_2_exports, {
  default: () => CodeXml
});
var init_code_2 = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/code-2.mjs"() {
    init_code_xml();
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pilcrow.mjs
var pilcrow_exports = {};
__export(pilcrow_exports, {
  __iconData: () => __iconData2,
  default: () => Pilcrow
});
var __iconData2, Pilcrow;
var init_pilcrow = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pilcrow.mjs"() {
    init_createLucideIcon();
    __iconData2 = {
      name: "pilcrow",
      size: 24,
      node: [
        ["path", { d: "M13 4v16", key: "8vvj80" }],
        ["path", { d: "M17 4v16", key: "7dpous" }],
        ["path", { d: "M19 4H9.5a4.5 4.5 0 0 0 0 9H13", key: "sh4n9v" }]
      ]
    };
    __iconData2.node;
    Pilcrow = createLucideIcon(__iconData2);
  }
});

// packages/addons/lib/body-styles.cjs
var require_body_styles = __commonJS({
  "packages/addons/lib/body-styles.cjs"(exports2, module2) {
    module2.exports = `
.wb-body-label{float:left;position:relative;z-index:1;margin:1px 6px 0 0;padding:1px 4px;border-radius:4px;font-size:11px;font-weight:600;letter-spacing:.06em;line-height:1.6;color:color-mix(in srgb,var(--dsw-alias-brand-primary) 56%,var(--wb-text));background:color-mix(in srgb,var(--dsw-alias-brand-primary) 10%,var(--wb-card));white-space:nowrap}
.wb-body-label.wb-review-label{color:color-mix(in srgb,var(--wb-ok) 58%,var(--wb-text));background:color-mix(in srgb,var(--wb-ok) 10%,var(--wb-card))}
.wb-markdown{white-space:normal;min-width:0;overflow-wrap:anywhere}.wb-markdown:after{content:'';display:table;clear:both}
.wb-markdown p{margin:0 0 6px;white-space:pre-wrap}.wb-markdown>:last-child{margin-bottom:0}
.wb-markdown h1,.wb-markdown h2,.wb-markdown h3,.wb-markdown h4,.wb-markdown h5,.wb-markdown h6{margin:6px 0;font-weight:650;line-height:1.6}
.wb-markdown>:first-child{margin-top:0}.wb-markdown h1{font-size:16px}.wb-markdown h2{font-size:15px}.wb-markdown h3{font-size:14px}.wb-markdown h4,.wb-markdown h5,.wb-markdown h6{font-size:13px}
.wb-markdown ul,.wb-markdown ol{margin:4px 0;padding-left:24px;display:flow-root}.wb-markdown li{margin:1px 0}
.wb-markdown blockquote{border-left:2px solid currentColor;padding-left:9px;margin:4px 0;display:flow-root}
.wb-markdown pre{white-space:pre-wrap;overflow-wrap:anywhere;padding:8px;border-radius:6px;background:color-mix(in srgb,currentColor 7%,transparent);display:flow-root;margin:5px 0}
.wb-markdown code,.wb-body-text{font-family:ui-monospace,SFMono-Regular,Menlo,monospace}.wb-markdown code{background:color-mix(in srgb,currentColor 7%,transparent);border-radius:3px;padding:1px 3px}.wb-markdown pre code{padding:0;background:none}
.wb-markdown a{color:inherit;text-decoration:underline}.wb-markdown hr{border:0;border-top:1px solid currentColor;opacity:.3;clear:both}
.wb-body-text{white-space:pre-wrap;overflow-wrap:anywhere}.wb-body-text:after{content:'';display:table;clear:both}
.wb-body-section{min-width:0;overflow-anchor:none}
.wb-body-heading{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:4px;padding-left:12px;min-height:24px}
.wb-body-heading .wb-body-label{float:none;margin:0;padding:0;border-radius:0;background:none;color:inherit;font-size:11.5px;font-weight:600;letter-spacing:.06em;opacity:.72}
.wb-body-toggle{display:inline-flex;align-items:center;justify-content:center;flex:none;width:24px;height:24px;border:0;background:transparent;color:inherit;padding:0;border-radius:4px;cursor:pointer;opacity:.7}
.wb-body-toggle:hover{opacity:1;background:color-mix(in srgb,currentColor 5%,transparent)}
.wb-body-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.wb-body-toggle-icon{display:flex;animation:wb-body-icon-in 140ms ease-out}
@keyframes wb-body-icon-in{from{opacity:0}to{opacity:1}}
@media(prefers-reduced-motion:reduce){.wb-body-toggle-icon{animation:none}}
.wbt-item.closed:has(.wb-body-label){opacity:1}
`;
  }
});

// packages/addons/lib/body-id.cjs
var require_body_id = __commonJS({
  "packages/addons/lib/body-id.cjs"(exports2, module2) {
    var nextId = 0;
    module2.exports = function useBodyId(React) {
      return typeof React.useId === "function" ? React.useId() : React.useState("wb-body-" + ++nextId)[0];
    };
  }
});

// packages/addons/lib/description.cjs
var require_description = __commonJS({
  "packages/addons/lib/description.cjs"(exports2, module2) {
    var React = require("react");
    var h2 = React.createElement;
    var Body = require_markdown().createBody(React);
    var bodies = typeof WeakMap === "function" ? /* @__PURE__ */ new WeakMap() : null;
    function bodyFor(Highlight) {
      if (!Highlight) return Body;
      if (!bodies) return require_markdown().createBody(React, Highlight);
      if (!bodies.has(Highlight)) bodies.set(Highlight, require_markdown().createBody(React, Highlight));
      return bodies.get(Highlight);
    }
    var BodyMode = require_body_toggle()(React);
    var copy = require_body_copy();
    var Code = (init_code_2(), __toCommonJS(code_2_exports)).default;
    var Pilcrow2 = (init_pilcrow(), __toCommonJS(pilcrow_exports)).default;
    function BodyIcon(props) {
      return h2(props.name === "pilcrow" ? Pilcrow2 : Code, { size: props.size, "aria-hidden": true, focusable: false });
    }
    var css = require_body_styles() + `
.wb-desc{margin-top:4px;font-size:12.5px;line-height:1.6;white-space:pre-wrap;word-break:break-word;overflow-wrap:anywhere;max-width:100%;min-width:0;box-sizing:border-box;padding:6px 10px;border-radius:0 8px 8px 0;border-left:2px solid color-mix(in oklab,#5b7fd6 34%,transparent);background:color-mix(in oklab,#5b7fd6 7%,transparent);color:inherit}
.wb-description{margin-top:10px}.wb-description>.wb-desc{margin-top:0}
.wb-desc-text{display:block}.wb-desc-clamped{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:3;overflow:hidden}
.wb-desc-toggle{display:block;border:1px solid transparent;background:transparent;color:inherit;font:inherit;font-size:12px;min-width:32px;min-height:32px;padding:3px 6px;border-radius:6px;cursor:pointer;white-space:normal}
.wb-desc-toggle:hover{background:color-mix(in oklab,currentColor 8%,transparent)}.wb-desc-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
`;
    function Description(props) {
      var mode = React.useState(props.bodyMode === "text" ? "text" : "markdown");
      var labelId = require_body_id()(React) + "-desc", t = copy[props.lang === "en" ? "en" : "zh"];
      var text = props.text == null ? "" : String(props.text);
      var DescBody = bodyFor(props.Highlight);
      var expanded = React.useState(false), overflow = React.useState(false), ref = React.useRef(null);
      React.useEffect(function() {
        expanded[1](false);
      }, [text]);
      React.useEffect(function() {
        var node = ref.current;
        if (!node) return;
        function measure() {
          if (!expanded[0]) overflow[1](node.scrollHeight > node.clientHeight + 1);
        }
        measure();
        var observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(measure) : null;
        if (observer) observer.observe(node);
        return function() {
          if (observer) observer.disconnect();
        };
      }, [text, expanded[0], mode[0]]);
      if (!text.trim()) return null;
      return h2(
        "section",
        { className: "wb-body-section wb-description", "aria-labelledby": labelId },
        h2(
          "div",
          { className: "wb-body-heading" },
          h2("span", { id: labelId, className: "wb-body-label" }, t.desc),
          h2(BodyMode, { label: t.desc, mode: mode[0], onChange: mode[1], t, Icon: props.Icon || BodyIcon })
        ),
        h2(
          "div",
          { className: "wb-desc" },
          h2(
            "div",
            { ref, className: "wb-desc-text" + (expanded[0] ? "" : " wb-desc-clamped") },
            h2(DescBody, { text, mode: mode[0], keyword: props.keyword })
          ),
          overflow[0] || expanded[0] ? h2("button", {
            type: "button",
            className: "wb-desc-toggle",
            "aria-expanded": expanded[0],
            onClick: function() {
              expanded[1](!expanded[0]);
            }
          }, props.lang === "en" ? expanded[0] ? "Collapse" : "Expand" : expanded[0] ? "\u6536\u8D77" : "\u5C55\u5F00") : null
        )
      );
    }
    module2.exports = { css, Description };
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

// packages/addons/lib/visual-tokens.cjs
var require_visual_tokens = __commonJS({
  "packages/addons/lib/visual-tokens.cjs"(exports2, module2) {
    module2.exports = require_density_tokens() + `
:where(.wbt-root,.wbi-root,.wbi-cfg,.wbt-data,.wbs-data,.wbg-data,.wbi-data,.wb-desc){--wb-radius-sm:8px;--wb-radius-card:12px;--wb-space-sm:8px;--wb-space-md:14px;--wb-border:var(--dsw-alias-border-l2,color-mix(in oklab,currentColor 16%,transparent));--wb-description-bg:color-mix(in oklab,var(--dsw-alias-brand-primary,#5b7fd6) 7%,transparent);--wb-description-line:color-mix(in oklab,var(--dsw-alias-brand-primary,#5b7fd6) 34%,transparent);--wb-motion:140ms;--wb-btn-bg:transparent;--wb-btn-hover-bg:color-mix(in oklab,currentColor 6%,transparent);--wb-btn-active-bg:color-mix(in oklab,currentColor 11%,transparent);--wb-btn-primary-bg:var(--dsw-alias-brand-primary,#2563eb);--wb-btn-primary-fg:var(--dsw-alias-label-primary-inverted,#fff);--wb-btn-danger-fg:var(--dsw-alias-state-error-primary,#b91c1c);--wb-btn-size-sm:32px;--wb-btn-focus:2px solid var(--dsw-alias-brand-primary,#2563eb);--wb-btn-focus-offset:2px}
.wb-desc{background:var(--wb-description-bg);border-left-color:var(--wb-description-line);border-radius:0 var(--wb-radius-sm) var(--wb-radius-sm) 0}
`;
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
      var h2 = props.h;
      var steps = props.steps || [];
      var current = props.current || 0;
      var maxVisited = props.maxVisited === void 0 ? current : props.maxVisited;
      var invalid = props.invalid || {};
      var disabled = !!props.disabled;
      var label = props.label || "\u6B65\u9AA4";
      return h2(
        "nav",
        { className: "wbctl-steps" + (props.className ? " " + props.className : ""), "aria-label": label },
        h2(
          "ol",
          { className: "wbctl-step-list" },
          steps.map(function(step, index) {
            var state = stepState(index, current, maxVisited);
            var canJump = !disabled && typeof props.onJump === "function" && state !== "current" && state !== "todo";
            var isInvalid = !!invalid[index] || !!invalid[step.key];
            return h2(
              "li",
              { key: step.key || index, className: "wbctl-step-item" },
              h2(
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
                h2("span", { className: "wbctl-step-index", "aria-hidden": "true" }, state === "done" ? "\u2713" : String(index + 1)),
                h2("span", { className: "wbctl-step-label" }, step.label),
                step.hint ? h2("span", { className: "wbctl-step-hint" }, step.hint) : null,
                step.optional ? h2("span", { className: "wbctl-step-opt" }, "\u53EF\u9009") : null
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
      var h2 = React.createElement;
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
        return h2(
          "div",
          {
            className: maskClass + (sheet ? " is-sheet" : ""),
            onMouseDown: function(e) {
              var allowed = props.closeOnMask !== void 0 ? props.closeOnMask : closeOnMask(props);
              if (e.target === e.currentTarget && props.onClose && allowed) props.onClose();
            }
          },
          h2(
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
      var h2 = React.createElement;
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
        return h2(
          Overlay,
          props,
          count > 1 ? h2(stepper.Steps, {
            h: h2,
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
          h2(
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
            current ? current.render(h2, props) : null
          ),
          props.footerExtra || null,
          shownError ? h2("div", { className: "wbctl-dialog-err", role: "alert" }, shownError) : null,
          h2(
            "div",
            { className: "wbctl-dialog-foot" },
            count > 1 ? h2("span", { className: "wbctl-dialog-progress" }, index + 1 + " / " + count) : null,
            props.footerNote ? h2("span", { className: "wbctl-dialog-note" }, props.footerNote) : null,
            h2("span", { className: "wbctl-dialog-spacer" }),
            index > 0 ? h2(
              "button",
              { type: "button", className: "wbctl-btn", onClick: back, disabled: busy },
              props.backText || "\u4E0A\u4E00\u6B65"
            ) : null,
            h2("button", { type: "button", className: "wbctl-btn", onClick: cancel, disabled: busy }, props.cancelText || "\u53D6\u6D88"),
            h2(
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

// packages/addons/storage/client/ui/styles.cjs
var require_styles = __commonJS({
  "packages/addons/storage/client/ui/styles.cjs"(exports2, module2) {
    module2.exports = require_description().css + require_visual_tokens() + `
.wbi-root{--wbi-hit-bg:color-mix(in oklab,var(--wb-hit-bg-base,var(--dsw-alias-brand-primary)) 18%,transparent);--wbi-hit-fg:inherit;--line:var(--wb-line,var(--dsw-alias-border-l2));--surface:var(--wb-surface,var(--dsw-alias-bg-layer-1));--muted:var(--dsw-alias-label-secondary);--accent:var(--dsw-alias-brand-primary);font-size:13px;color:inherit;min-width:0;container-type:inline-size;container-name:storage}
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

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/box.mjs
var box_exports = {};
__export(box_exports, {
  __iconData: () => __iconData3,
  default: () => Box
});
var __iconData3, Box;
var init_box = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/box.mjs"() {
    init_createLucideIcon();
    __iconData3 = {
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
    __iconData3.node;
    Box = createLucideIcon(__iconData3);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs
var plus_exports = {};
__export(plus_exports, {
  __iconData: () => __iconData4,
  default: () => Plus
});
var __iconData4, Plus;
var init_plus = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/plus.mjs"() {
    init_createLucideIcon();
    __iconData4 = {
      name: "plus",
      size: 24,
      node: [
        ["path", { d: "M5 12h14", key: "1ays0h" }],
        ["path", { d: "M12 5v14", key: "s699le" }]
      ]
    };
    __iconData4.node;
    Plus = createLucideIcon(__iconData4);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs
var search_exports = {};
__export(search_exports, {
  __iconData: () => __iconData5,
  default: () => Search
});
var __iconData5, Search;
var init_search = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/search.mjs"() {
    init_createLucideIcon();
    __iconData5 = {
      name: "search",
      size: 24,
      node: [
        ["path", { d: "m21 21-4.34-4.34", key: "14j7rj" }],
        ["circle", { cx: "11", cy: "11", r: "8", key: "4ej97u" }]
      ]
    };
    __iconData5.node;
    Search = createLucideIcon(__iconData5);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs
var refresh_cw_exports = {};
__export(refresh_cw_exports, {
  __iconData: () => __iconData6,
  default: () => RefreshCw
});
var __iconData6, RefreshCw;
var init_refresh_cw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/refresh-cw.mjs"() {
    init_createLucideIcon();
    __iconData6 = {
      name: "refresh-cw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8", key: "v9h5vc" }],
        ["path", { d: "M21 3v5h-5", key: "1q7to0" }],
        ["path", { d: "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16", key: "3uifl3" }],
        ["path", { d: "M8 16H3v5", key: "1cv678" }]
      ]
    };
    __iconData6.node;
    RefreshCw = createLucideIcon(__iconData6);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs
var pencil_exports = {};
__export(pencil_exports, {
  __iconData: () => __iconData7,
  default: () => Pencil
});
var __iconData7, Pencil;
var init_pencil = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/pencil.mjs"() {
    init_createLucideIcon();
    __iconData7 = {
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
    __iconData7.node;
    Pencil = createLucideIcon(__iconData7);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs
var __iconData8, Trash;
var init_trash = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/trash.mjs"() {
    init_createLucideIcon();
    __iconData8 = {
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
    __iconData8.node;
    Trash = createLucideIcon(__iconData8);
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
  __iconData: () => __iconData9,
  default: () => ArrowUpDown
});
var __iconData9, ArrowUpDown;
var init_arrow_up_down = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/arrow-up-down.mjs"() {
    init_createLucideIcon();
    __iconData9 = {
      name: "arrow-up-down",
      size: 24,
      node: [
        ["path", { d: "m21 16-4 4-4-4", key: "f6ql7i" }],
        ["path", { d: "M17 20V4", key: "1ejh1v" }],
        ["path", { d: "m3 8 4-4 4 4", key: "11wl7u" }],
        ["path", { d: "M7 4v16", key: "1glfcx" }]
      ]
    };
    __iconData9.node;
    ArrowUpDown = createLucideIcon(__iconData9);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/image.mjs
var image_exports = {};
__export(image_exports, {
  __iconData: () => __iconData10,
  default: () => Image
});
var __iconData10, Image;
var init_image = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/image.mjs"() {
    init_createLucideIcon();
    __iconData10 = {
      name: "image",
      size: 24,
      node: [
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", ry: "2", key: "1m3agn" }],
        ["circle", { cx: "9", cy: "9", r: "2", key: "af1f0g" }],
        ["path", { d: "m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21", key: "1xmnt7" }]
      ]
    };
    __iconData10.node;
    Image = createLucideIcon(__iconData10);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs
var clock_exports = {};
__export(clock_exports, {
  __iconData: () => __iconData11,
  default: () => Clock
});
var __iconData11, Clock;
var init_clock = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/clock.mjs"() {
    init_createLucideIcon();
    __iconData11 = {
      name: "clock",
      size: 24,
      node: [
        ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }],
        ["path", { d: "M12 6v6l4 2", key: "mmk7yg" }]
      ]
    };
    __iconData11.node;
    Clock = createLucideIcon(__iconData11);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs
var tag_exports = {};
__export(tag_exports, {
  __iconData: () => __iconData12,
  default: () => Tag
});
var __iconData12, Tag;
var init_tag = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/tag.mjs"() {
    init_createLucideIcon();
    __iconData12 = {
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
    __iconData12.node;
    Tag = createLucideIcon(__iconData12);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package.mjs
var package_exports = {};
__export(package_exports, {
  __iconData: () => __iconData13,
  default: () => Package
});
var __iconData13, Package;
var init_package = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package.mjs"() {
    init_createLucideIcon();
    __iconData13 = {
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
    __iconData13.node;
    Package = createLucideIcon(__iconData13);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs
var chart_column_exports = {};
__export(chart_column_exports, {
  __iconData: () => __iconData14,
  default: () => ChartColumn
});
var __iconData14, ChartColumn;
var init_chart_column = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/chart-column.mjs"() {
    init_createLucideIcon();
    __iconData14 = {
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
    __iconData14.node;
    ChartColumn = createLucideIcon(__iconData14);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs
var list_exports = {};
__export(list_exports, {
  __iconData: () => __iconData15,
  default: () => List
});
var __iconData15, List;
var init_list = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/list.mjs"() {
    init_createLucideIcon();
    __iconData15 = {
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
    __iconData15.node;
    List = createLucideIcon(__iconData15);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs
var settings_exports = {};
__export(settings_exports, {
  __iconData: () => __iconData16,
  default: () => Settings
});
var __iconData16, Settings;
var init_settings = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/settings.mjs"() {
    init_createLucideIcon();
    __iconData16 = {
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
    __iconData16.node;
    Settings = createLucideIcon(__iconData16);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs
var database_exports = {};
__export(database_exports, {
  __iconData: () => __iconData17,
  default: () => Database
});
var __iconData17, Database;
var init_database = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/database.mjs"() {
    init_createLucideIcon();
    __iconData17 = {
      name: "database",
      size: 24,
      node: [
        ["ellipse", { cx: "12", cy: "5", rx: "9", ry: "3", key: "msslwz" }],
        ["path", { d: "M3 5V19A9 3 0 0 0 21 19V5", key: "1wlel7" }],
        ["path", { d: "M3 12A9 3 0 0 0 21 12", key: "mv7ke4" }]
      ]
    };
    __iconData17.node;
    Database = createLucideIcon(__iconData17);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs
var download_exports = {};
__export(download_exports, {
  __iconData: () => __iconData18,
  default: () => Download
});
var __iconData18, Download;
var init_download = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/download.mjs"() {
    init_createLucideIcon();
    __iconData18 = {
      name: "download",
      size: 24,
      node: [
        ["path", { d: "M12 15V3", key: "m9g1x1" }],
        ["path", { d: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4", key: "ih7n3h" }],
        ["path", { d: "m7 10 5 5 5-5", key: "brsn70" }]
      ]
    };
    __iconData18.node;
    Download = createLucideIcon(__iconData18);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package-open.mjs
var package_open_exports = {};
__export(package_open_exports, {
  __iconData: () => __iconData19,
  default: () => PackageOpen
});
var __iconData19, PackageOpen;
var init_package_open = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/package-open.mjs"() {
    init_createLucideIcon();
    __iconData19 = {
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
    __iconData19.node;
    PackageOpen = createLucideIcon(__iconData19);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/factory.mjs
var factory_exports = {};
__export(factory_exports, {
  __iconData: () => __iconData20,
  default: () => Factory
});
var __iconData20, Factory;
var init_factory = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/factory.mjs"() {
    init_createLucideIcon();
    __iconData20 = {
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
    __iconData20.node;
    Factory = createLucideIcon(__iconData20);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ruler.mjs
var ruler_exports = {};
__export(ruler_exports, {
  __iconData: () => __iconData21,
  default: () => Ruler
});
var __iconData21, Ruler;
var init_ruler = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/ruler.mjs"() {
    init_createLucideIcon();
    __iconData21 = {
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
    __iconData21.node;
    Ruler = createLucideIcon(__iconData21);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs
var map_pin_exports = {};
__export(map_pin_exports, {
  __iconData: () => __iconData22,
  default: () => MapPin
});
var __iconData22, MapPin;
var init_map_pin = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/map-pin.mjs"() {
    init_createLucideIcon();
    __iconData22 = {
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
    __iconData22.node;
    MapPin = createLucideIcon(__iconData22);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs
var __iconData23, SquareCheckBig;
var init_square_check_big = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/square-check-big.mjs"() {
    init_createLucideIcon();
    __iconData23 = {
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
    __iconData23.node;
    SquareCheckBig = createLucideIcon(__iconData23);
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
  __iconData: () => __iconData24,
  default: () => X
});
var __iconData24, X;
var init_x = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/x.mjs"() {
    init_createLucideIcon();
    __iconData24 = {
      name: "x",
      size: 24,
      node: [
        ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
        ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
      ]
    };
    __iconData24.node;
    X = createLucideIcon(__iconData24);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table.mjs
var table_exports = {};
__export(table_exports, {
  __iconData: () => __iconData25,
  default: () => Table
});
var __iconData25, Table;
var init_table = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/table.mjs"() {
    init_createLucideIcon();
    __iconData25 = {
      name: "table",
      size: 24,
      node: [
        ["path", { d: "M12 3v18", key: "108xh3" }],
        ["rect", { width: "18", height: "18", x: "3", y: "3", rx: "2", key: "afitv7" }],
        ["path", { d: "M3 9h18", key: "1pudct" }],
        ["path", { d: "M3 15h18", key: "5xshup" }]
      ]
    };
    __iconData25.node;
    Table = createLucideIcon(__iconData25);
  }
});

// node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs
var rotate_ccw_exports = {};
__export(rotate_ccw_exports, {
  __iconData: () => __iconData26,
  default: () => RotateCcw
});
var __iconData26, RotateCcw;
var init_rotate_ccw = __esm({
  "node_modules/.pnpm/lucide-react@1.70.0_react@18.3.1/node_modules/lucide-react/dist/esm/icons/rotate-ccw.mjs"() {
    init_createLucideIcon();
    __iconData26 = {
      name: "rotate-ccw",
      size: 24,
      node: [
        ["path", { d: "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8", key: "1357e3" }],
        ["path", { d: "M3 3v5h5", key: "1xhq8a" }]
      ]
    };
    __iconData26.node;
    RotateCcw = createLucideIcon(__iconData26);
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

// packages/addons/lib/button.cjs
var require_button = __commonJS({
  "packages/addons/lib/button.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
    module2.exports = function createButton(options) {
      var opts = options || {};
      var prefix = opts.prefix;
      var Icon3 = opts.Icon;
      function Button(props) {
        var attrs = Object.assign({}, props, { type: props.type || "button" });
        var classes = [prefix + "-btn"];
        if (props.kind) classes.push(props.kind);
        if (props.className) classes.push(props.className);
        if (props.icon) classes.push(props.iconOnly ? prefix + "-icon-only" : prefix + "-icon-text");
        attrs.className = classes.filter(Boolean).join(" ");
        delete attrs.icon;
        delete attrs.iconOnly;
        delete attrs.kind;
        if (props.icon) {
          attrs["aria-label"] = props["aria-label"] || (typeof props.children === "string" ? props.children : void 0);
          attrs.title = props.title || attrs["aria-label"];
        }
        return h2(
          "button",
          attrs,
          props.icon ? h2(Icon3, { name: props.icon }) : null,
          props.iconOnly ? null : props.icon ? h2("span", { className: prefix + "-btn-label" }, props.children) : props.children
        );
      }
      return Button;
    };
  }
});

// packages/addons/lib/skeleton.cjs
var require_skeleton = __commonJS({
  "packages/addons/lib/skeleton.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
    module2.exports = function createSkeleton(options) {
      var opts = options || {};
      var prefix = opts.prefix;
      var text = opts.text || function(lang) {
        return lang === "en" ? "Loading\u2026" : "\u8BFB\u53D6\u4E2D\u2026";
      };
      return function Skeleton(props) {
        var label = props.label || text(props.lang);
        return h2(
          "div",
          { className: prefix + "-root " + prefix + "-grid " + prefix + "-skeleton", role: "status", "aria-label": label, "aria-busy": true },
          h2("span", { className: prefix + "-sr" }, label),
          [0, 1, 2].map(function(i) {
            return h2(
              "div",
              { key: i, className: prefix + "-card " + prefix + "-skeleton-card", "aria-hidden": true },
              h2("div", { className: prefix + "-sk" }),
              h2("div", { className: prefix + "-sk" }),
              h2("div", { className: prefix + "-sk" })
            );
          })
        );
      };
    };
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

// packages/addons/lib/dropdown-select.cjs
var require_dropdown_select = __commonJS({
  "packages/addons/lib/dropdown-select.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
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
      return h2(
        "span",
        { className: "wbdd" },
        h2(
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
          h2("span", { className: "wbdd-chev", "aria-hidden": "true" })
        ),
        open ? h2(
          "div",
          {
            ref: menuRef,
            className: "wbdd-menu",
            role: "listbox",
            id: idRef.current + "-list",
            "aria-label": props.ariaLabel || props.label || void 0,
            style: menuStyle
          },
          options.length === 0 ? h2("div", { className: "wbdd-empty" }, props.emptyText || "\u6CA1\u6709\u53EF\u9009\u9879") : options.map(function(option, index) {
            return h2(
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

// packages/addons/lib/filter-checklist.cjs
var require_filter_checklist = __commonJS({
  "packages/addons/lib/filter-checklist.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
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
      var head = h2(
        "div",
        { className: "wbck-head" },
        h2("span", { className: "wbck-grow" }, title + (total ? " \xB7 " + total : "")),
        !single && selected.length ? h2("span", { className: "wbck-sel" }, selectedText + " " + selected.length + selectedSuffix) : null,
        !single && onSelectAll ? h2("button", {
          type: "button",
          className: "wbck-all",
          title: selectAllText,
          disabled,
          onClick: function() {
            if (disabled) return;
            onSelectAll();
          }
        }, selectAllText) : null,
        !single && !hideClear && (selected.length || query) ? h2("button", {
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
        body = h2("div", { className: "wbck-note", role: "status" }, loading ? loadingText : query ? noMatchText : emptyText);
      } else {
        body = items.map(function(x) {
          var on = selected.indexOf(String(x.id)) >= 0;
          if (single) {
            return h2(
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
              h2("span", { className: "wbck-nm", title: x.name }, x.name),
              x.meta ? h2("span", { className: "wbck-meta" }, x.meta) : null
            );
          }
          return h2(
            "label",
            { key: x.id, className: "wbck-opt" + (on ? " is-on" : "") },
            h2("input", {
              type: "checkbox",
              checked: on,
              disabled: rowDisabled(x.id),
              onChange: function() {
                toggle(x.id);
              }
            }),
            x.dot ? h2("span", {
              className: "wbck-dot",
              style: { background: x.dot },
              "aria-hidden": "true"
            }) : null,
            h2("span", { className: "wbck-nm", title: x.name }, x.name),
            x.meta ? h2("span", { className: "wbck-meta" }, x.meta) : null
          );
        });
        var more = loading ? loadingText : hasMore ? "" : noMoreText;
        if (more) body = body.concat([h2("div", { key: "__more", className: "wbck-more", role: "status" }, more)]);
      }
      return h2(
        "div",
        { className: "wbck", "data-role": "checklist" },
        h2(
          "div",
          { className: "wbck-search" },
          h2("input", {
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
        h2("div", {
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

// packages/addons/lib/search-picker.cjs
var require_search_picker = __commonJS({
  "packages/addons/lib/search-picker.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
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
      return h2(
        "div",
        { className: classes.root, ref: boxRef },
        h2(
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
        open ? h2(
          "div",
          {
            className: classes.menu,
            role: props.menuRole,
            style: props.menuStyle,
            onClick: props.stopPropagation ? function(e) {
              e.stopPropagation();
            } : void 0
          },
          h2(FilterChecklist, {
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

// packages/addons/lib/tag-filter.cjs
var require_tag_filter = __commonJS({
  "packages/addons/lib/tag-filter.cjs"(exports2, module2) {
    "use strict";
    var React = require("react");
    var h2 = React.createElement;
    var SearchPicker = require_search_picker();
    module2.exports = function createTagFilter(options) {
      var conf = options || {};
      var classes = conf.classes || {};
      var pageSize = conf.pageSize || 20;
      var debounce = conf.debounce === void 0 ? 200 : conf.debounce;
      var dedupe = conf.dedupe !== false;
      var mapPage = conf.mapPage || function(out, pageNumber) {
        return {
          rows: out.records || [],
          total: out.total || 0,
          page: out.current || pageNumber,
          hasMore: !!out.hasNext
        };
      };
      var items = conf.items || function(rows) {
        return rows.map(function(x) {
          return { id: x.id, name: x.name };
        });
      };
      var text = conf.text || function() {
        return {};
      };
      var icon = conf.icon || function() {
        return null;
      };
      var caret = conf.caret === void 0 ? "\u25BE" : conf.caret;
      var enabled = conf.enabled || function() {
        return true;
      };
      var renderSelected = conf.renderSelected || null;
      return function TagFilter(props) {
        var api = props.api;
        var ids = props.ids || [];
        var onChange = props.onChange || function() {
        };
        var tx = text(props);
        var namesS = React.useState({});
        var names = namesS[0];
        function mergeNames(rows) {
          if (!rows || !rows.length) return;
          namesS[1](function(prev) {
            var next = Object.assign({}, prev);
            var changed = false;
            rows.forEach(function(x) {
              if (next[String(x.id)] !== x.name) {
                next[String(x.id)] = x.name;
                changed = true;
              }
            });
            return changed ? next : prev;
          });
        }
        React.useEffect(
          function() {
            if (!ids.length || !conf.names) return;
            var wanted = ids.filter(function(id) {
              return !names[String(id)];
            });
            if (!wanted.length) return;
            var args = conf.names.args ? conf.names.args(wanted) : { ids: wanted };
            api.call(conf.names.action, args).then(function(r) {
              if (!r || !r.ok) return;
              mergeNames(r.result && r.result.records || []);
            }).catch(function() {
            });
          },
          [ids.join(",")]
        );
        function fetchPage(q, pageNumber) {
          return api.call(conf.action, { text: q || "", pageNumber, pageSize }).then(function(r) {
            if (!r || !r.ok) return { rows: [], total: 0, page: pageNumber, hasMore: false };
            var next = mapPage(r.result || {}, pageNumber);
            mergeNames(next.rows);
            return { rows: items(next.rows), total: next.total, page: next.page, hasMore: next.hasMore };
          });
        }
        function nameOf(id) {
          return names[String(id)] || String(id).slice(0, 6);
        }
        if (!enabled(props)) return null;
        return h2(SearchPicker, {
          h: h2,
          React,
          mode: "multi",
          label: tx.label,
          title: tx.all,
          fetchPage,
          pageSize,
          debounce,
          dedupe,
          classes,
          menuRole: conf.menuRole,
          menuStyle: conf.menuStyle,
          stopPropagation: conf.stopPropagation,
          reloadKey: props.reloadKey,
          texts: {
            all: tx.all,
            selected: tx.selected,
            clear: tx.clear,
            searchPlaceholder: tx.searchPlaceholder,
            empty: tx.empty,
            noMatch: tx.noMatch,
            loading: tx.loading,
            noMore: tx.noMore
          },
          icon: icon(props, "tag", 13),
          caret: typeof caret === "function" ? caret(props) : caret,
          selected: ids,
          onChange,
          nameOf,
          renderSelected: renderSelected ? function(ctx) {
            return renderSelected({
              ids: ctx.ids,
              names,
              toggle: ctx.toggle,
              text: tx,
              classes,
              h: h2
            });
          } : null
        });
      };
    };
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
    version: "1.7.9",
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
