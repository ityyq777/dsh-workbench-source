"use strict";
/**
 * Mermaid 渲染器懒加载 chunk。
 *
 * 为什么单独拆一个 chunk：mermaid 11 打包后约 3MB，直接进 lib/client.js 会顶爆
 * 主包体积预算；DSH 的模块加载器支持 `require.async("./client.xxx.js")`，
 * 只有打开 Mermaid 工具时才下载、解析这份运行时。
 *
 * 这里只做「把库交出去」，不掺业务逻辑：初始化参数、主题、导出都在
 * client/units/text/mermaid.cjs 里，改渲染行为不用重建这个 chunk。
 */
var mermaidModule = require("mermaid");

module.exports = {
  // mermaid 的 ESM 默认导出经 esbuild 转成 CJS 后可能挂在 default 上。
  mermaid: mermaidModule.default || mermaidModule,
};
