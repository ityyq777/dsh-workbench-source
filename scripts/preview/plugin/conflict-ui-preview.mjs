// 冲突面板的隔离预览：用真 React 服务端渲染 ConflictRow，用来实机核对浅色/深色与窄屏。
// 只服务于本地核对（node scripts/preview/plugin/conflict-ui-preview.mjs 4640），不参与打包。
import { createServer } from "node:http";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const React = require("react");
const { renderToString } = require("react-dom/server");
const createSystemTabs = require("../../../packages/shell/client/chrome/system-tabs.cjs");
const theme = require("../../../packages/shell/client/styles/styles.cjs");
const locale = require("../../../packages/shell/client/locale/locale.cjs");

const jsx = {
  jsx: (type, props) => React.createElement(type, props || {}),
  jsxs: (type, props) => React.createElement(type, props || {}),
};
const react = { useState: React.useState };
const { ConflictRow } = createSystemTabs(react, jsx, () => ({}));
const t = (key) => locale.zh[key] || key;

function payload(row, extra) {
  return JSON.stringify(Object.assign({
    id: row, title: "整理插件市场的安装顺序", status: "0", owner: "lead",
    priority: 3, difficulty: 2, updated_at: 1796108485813, rev: 2,
  }, extra || {}));
}

const CONFLICTS = [
  {
    id: 1, table_name: "task", row_id: "01a2307f-2d5d-7584-a197-0617bc0206f6", kind: "push",
    local_payload: payload("01a2307f", { title: "整理插件市场的安装顺序", owner: "lead", claimed_at: 1796054400000 }),
    server_payload: payload("01a2307f", { title: "整理插件市场安装顺序（云端改过）", owner: null }),
    local_updated_at: 1796108485813, server_updated_at: 1796108000000, resolved_at: 1796108490000,
  },
  {
    id: 2, table_name: "tag_mapping", row_id: "01a1ba75-2963-704b-8b8d-3cde23e37f99", kind: "pull",
    local_payload: JSON.stringify({ id: "01a1ba75", tag_id: "01a1b592", item_id: "01a1c04b", item_type: "task", created_at: 1794047651327, updated_at: 1794143146427, deleted_at: null, rev: 1 }),
    server_payload: JSON.stringify({ id: "01a1ba75", tag_id: "01a1b592", item_id: "01a1c04b", item_type: "task", created_at: 1794047651327, updated_at: 1794143146427, deleted_at: 1794143146427, rev: 12 }),
    local_updated_at: 1794143146427, server_updated_at: 1794143146427, resolved_at: 1796176310552,
  },
  {
    id: 3, table_name: "vault_header", row_id: "01a1c139-3adc-7003-9f9f-77c2b5e19d1e", kind: "push",
    local_payload: null,
    server_payload: JSON.stringify({ id: "01a1c139", name: "工作台保险箱", created_at: 1794000000000, updated_at: 1796000000000, rev: 3 }),
    local_updated_at: null, server_updated_at: 1796000000000, resolved_at: 1796000100000,
  },
];

const LIGHT = {
  "--wb-card": "#ffffff", "--wb-surface": "rgba(15,23,42,.04)", "--wb-line": "rgba(15,23,42,.1)",
  "--wb-border": "rgba(15,23,42,.14)", "--wb-accent": "#3b6ef6", "--wb-muted": "#64748b",
  "--wb-ok": "#15803d", "--wb-warn": "#b45309", "--wb-danger": "#b91c1c", "--wb-text": "#0f172a",
};
const DARK = {
  "--wb-card": "#161b26", "--wb-surface": "rgba(255,255,255,.06)", "--wb-line": "rgba(255,255,255,.12)",
  "--wb-border": "rgba(255,255,255,.18)", "--wb-accent": "#7aa2ff", "--wb-muted": "#9aa4b2",
  "--wb-ok": "#4ade80", "--wb-warn": "#fbbf24", "--wb-danger": "#f87171", "--wb-text": "#e6e9ef",
};

const page = (themeName) => {
  const tokens = Object.entries(themeName === "dark" ? DARK : LIGHT).map(([k, v]) => `${k}:${v}`).join(";");
  // 第一条收起、第二条展开：一张截图同时看到两种形态。
  const body = CONFLICTS.map((conflict) =>
    renderToString(React.createElement(ConflictRow, { conflict, t, lang: "zh", onResolve: () => {}, defaultOpen: conflict.id !== 3 }, conflict.id)),
  ).join("");
  return `<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>冲突面板预览</title>
<style>:root{${tokens}}${theme}
body{margin:0;padding:28px;background:var(--wb-card);color:var(--wb-text);font:13px/1.5 system-ui,-apple-system,"PingFang SC",sans-serif}
.wb-preview{max-width:980px;margin:0 auto}
.wb-card{border:1px solid var(--wb-line);border-radius:12px;padding:16px}
.wb-sec{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:6px}
.wb-sec h3{margin:0;font-size:14px}
.wb-hint{color:var(--wb-muted);font-size:12px}
</style></head><body><div class="wb-preview"><div class="wb-card">
<div class="wb-sec"><h3>冲突 (3)</h3><span class="wb-hint">冲突留档：这些行曾被云端版本覆盖（已自动按云端处置）。展开可逐字段对照，也可以改回本地</span></div>
${body}
</div></div></body></html>`;
};

const port = Number(process.argv[2] || 4640);
createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const themeName = url.searchParams.get("theme") === "dark" ? "dark" : "light";
  const width = Number(url.searchParams.get("width") || 0);
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  if (width > 0) {
    // 窄屏核对：用固定宽度的 iframe 承载同一页，媒体查询与换行才按真实宽度生效。
    res.end(`<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;background:#0b0e14}iframe{border:0;display:block}</style></head>
<body><iframe src="/?theme=${themeName}&bare=1" width="${width}" height="1500"></iframe></body></html>`);
    return;
  }
  res.end(page(themeName));
}).listen(port, "127.0.0.1", () => console.log(`冲突面板预览：http://127.0.0.1:${port}/?theme=light|dark`));
