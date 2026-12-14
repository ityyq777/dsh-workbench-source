"use strict";
// 图标表：lucide 图标按需引入，渲染统一走共享工厂 lib/icons.cjs（不在插件里再写一份 svg 渲染）。
var icons = require("../../../../addons/lib/icons.cjs");

var set = icons.create("wbrs", {
  folder: require("lucide-react/icons/folder").default,
  file: require("lucide-react/icons/file").default,
  image: require("lucide-react/icons/image").default,
  audio: require("lucide-react/icons/music").default,
  video: require("lucide-react/icons/film").default,
  archive: require("lucide-react/icons/archive").default,
  sync: require("lucide-react/icons/refresh-cw").default,
  list: require("lucide-react/icons/list").default,
  grid: require("lucide-react/icons/layout-grid").default,
  "chevron-left": require("lucide-react/icons/chevron-left").default,
  select: require("lucide-react/icons/square-check-big").default,
}, { fallback: "file", classNameAppend: true, tabIcon: true });

module.exports = { Icon: set.Icon, ICONS: set.ICONS, tabIcon: set.tabIcon };
