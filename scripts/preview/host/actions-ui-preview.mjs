#!/usr/bin/env node
/**
 * 宿主「Action 权限」页的浏览器预览：无头启动宿主 + 六个业务插件，取运行时注册的
 * actions.list（与页面同一份数据源），再用 esbuild 把共享视图的多域模式打成一个静态页面
 * 起在本机，供人工/截图核对版面与交互（左侧域勾选、右侧 action 清单与来源开关）。
 *
 * 用法：node scripts/preview/host/actions-ui-preview.mjs [端口]
 */
import { mkdtempSync, writeFileSync, mkdirSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "node:http";
import { build } from "esbuild";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const PORT = Number(process.argv[2] || 4610);

process.env.WB_HOME = mkdtempSync(join(tmpdir(), "wb-actions-ui-"));
let host = null;
const fakeCtx = {
  webServer: { register: () => () => {} },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => () => {} },
  agents: { get: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { fn(); },
};
const shell = await import(pathToFileURL(join(ROOT, "packages/shell/lib/index.js")).href);
shell.apply(fakeCtx);
for (const name of ["tasks", "tags", "sites", "storage", "message", "vault"]) {
  const mod = await import(pathToFileURL(join(ROOT, "packages/addons", name, "lib/index.js")).href);
  mod.apply({ workbench: host, effect: fakeCtx.effect });
}
// 多域页只认 actions.list：一次拿到全部已注册域与全量 schema，和页面里的调用完全一致。
const listed = await host.invoke("actions.list", { detail: true }, "ui");
const snap = (listed && listed.result) || listed;
const payload = {
  ok: true,
  shellVersion: snap.shellVersion,
  domains: snap.domains || [],
  actions: snap.actions || [],
};
// 可选：用一份真实 actions.list(detail=true) 快照替换某个域的数据（例如保险箱未解锁时预览真实清单）。
// 用法：WB_ACTION_FIXTURE=/tmp/vault-action-schema.json node scripts/preview/host/actions-ui-preview.mjs
if (process.env.WB_ACTION_FIXTURE) {
  const fixture = JSON.parse(readFileSync(process.env.WB_ACTION_FIXTURE, "utf8"));
  const def = fixture && fixture.domains && fixture.domains[0];
  if (def) {
    payload.domains = payload.domains.filter((d) => d.id !== def.id).concat([def]);
    payload.actions = payload.actions.filter((a) => a.domain !== def.id).concat(fixture.actions || []);
  }
}

const outDir = join(ROOT, ".tmp-actions-preview");
mkdirSync(outDir, { recursive: true });
const entry = join(outDir, "entry.jsx");
writeFileSync(entry, `import React from "react";
import { createRoot } from "react-dom/client";
import factory from ${JSON.stringify(join(ROOT, "packages/addons/lib/action-schema-view.cjs"))};

var api = {
  schema: function () { return Promise.resolve(window.__WB_PAYLOAD__); },
  call: function (name, args) {
    if (name === 'actions.setActionOrigins') {
      var entry = (window.__WB_PAYLOAD__.actions || []).find(x => x.name === args.action);
      if (!entry || !Array.isArray(args.origins)) return Promise.reject(new Error('Invalid preview action'));
      entry.origins = args.origins;
      entry.originsSource = 'meta';
      return Promise.resolve({ result: { action: entry.name, origins: entry.origins, source: 'meta' } });
    }
    if (name === 'actions.list') return Promise.resolve({ result: window.__WB_PAYLOAD__ });
    return Promise.reject(new Error('Unexpected preview action: ' + name));
  }
};
// 与宿主页一致：多域模式、域参数固定 wb-shell、不带 domain 取全部域。
var view = factory({ domain: "wb-shell", source: "actions.list", multiDomain: true, prefix: "wbt" });
window.__WB_VIEW__ = view;
var root = document.getElementById("root");
function App() {
  var lang = window.__WB_LANG__ || "zh";
  return React.createElement(view.ActionSchemaView, { api: api, lang: lang });
}
window.__WB_RENDER__ = function (lang) { window.__WB_LANG__ = lang; createRoot(root).render(React.createElement(App)); };
window.__WB_RENDER__("zh");
`);
await build({
  entryPoints: [entry],
  bundle: true,
  outfile: join(outDir, "bundle.js"),
  platform: "browser",
  format: "iife",
  loader: { ".jsx": "jsx" },
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "error",
});
const html = `<!doctype html>
<html lang="zh"><head><meta charset="utf-8" /><title>Action 权限预览</title>
<style>
html{--wb-card:#fffdf8;--wb-surface:#fffdf8;--wb-border:#e3e5e9;--wb-line:#eee7db;--wb-accent:#0f8f84;--wb-muted:#8a8377;--dsw-alias-label-secondary:#6b655c;--wb-ok:#2f9e6f;--wb-warn:#b57a15;--wb-danger:#c0453b;--dsw-alias-bg-skeleton:#f2f3f5}
html[data-theme=dark]{--wb-card:#1d1c19;--wb-surface:#151412;--wb-border:#38352f;--wb-line:#2a2824;--wb-accent:#4fd1c0;--wb-muted:#9a938a;--dsw-alias-label-secondary:#a9a299;--wb-ok:#5cc08c;--wb-warn:#e0a94a;--wb-danger:#e57b70;--dsw-alias-bg-skeleton:#26241f}
body{margin:0;font:14px/1.6 -apple-system,system-ui,"PingFang SC",sans-serif;background:var(--wb-surface,#f7f4ee);color:var(--dsw-alias-label-secondary,#2a241c)}
#root{padding:18px}</style></head>
<body><div id="root"></div>
<script>window.__SET_THEME__ = function (t) { document.documentElement.setAttribute("data-theme", t || "light"); return t; };</script>
<script>window.__WB_PAYLOAD__ = ${JSON.stringify(payload)};</script>
<script src="/bundle.js"></script></body></html>`;

const bundle = readFileSync(join(outDir, "bundle.js"));
createServer((req, res) => {
  if (req.url === "/bundle.js") {
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(bundle);
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(html);
}).listen(PORT, "127.0.0.1", () => {
  console.log("actions preview:", `http://127.0.0.1:${PORT}/`);
  console.log("domains:", payload.domains.length, "actions:", payload.actions.length);
});
