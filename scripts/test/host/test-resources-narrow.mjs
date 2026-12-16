// 资源页窄档（≤519）与紧凑档（520–759）两壳的形态自检：用共享 React 垫片真挂载
// `narrow.cjs` / `compact.cjs`，断言「看得见的东西」——根节点、顶栏、行内 ⋯、贴底条主操作、
// 六态文案，以及两档确实是两个组件。设计稿见 docs/specs/narrow/resources.md。
//
// 为什么不断言源码结构：壳里面怎么排、写了几行都会随重构漂移；唯一要守的代码形态是
// 「壳内不许读宽度」——那条用源码扫描兜住（读宽度不会在渲染结果里留下痕迹）。
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createReact, loadCjs } from "../../shared/data-ui-harness.mjs";

const ROOT = fileURLToPath(new URL("../../..", import.meta.url));
const DIR = resolve(ROOT, "packages/shell/client/pages/resources");

const ITEMS = [
  { id: "d1", name: "一个特别长的目录名字用来验证省略号", kind: "dir", parentId: "0", updatedAt: 1766000000000 },
  { id: "f1", name: "截图.png", kind: "file", ext: "png", size: 2048, parentId: "0", updatedAt: 1766000000000, blobState: "local" },
  { id: "f2", name: "报告.pdf", kind: "file", ext: "pdf", size: 4096, parentId: "0", updatedAt: 1766000000000, blobState: "remote" },
];

/** 资源页只用这几个 action：库状态、当前层条目、打开方式偏好，其余当成功空返回。 */
function makeApi(overrides = {}) {
  return {
    call(name) {
      if (overrides[name]) return overrides[name]();
      if (name === "resources.storeStatus")
        return Promise.resolve({ state: "ready", rootPath: "/tmp/wb-res", usedBytes: 72, quotaBytes: 10 * 1024 * 1024 * 1024 });
      if (name === "resources.tree") return Promise.resolve({ items: ITEMS, total: ITEMS.length });
      if (name === "resources.openOptions") return Promise.resolve({ prefs: {}, apps: [] });
      if (name === "wb.configGet") return Promise.resolve({ values: {} });
      return Promise.resolve({ ok: true });
    },
  };
}

/**
 * 渲染一个壳并跑满异步轮次。`head` 故意回调计数：任务书的契约是两档都自绘顶栏，
 * 不调用宿主页头工厂——计数为 0 才说明没有偷偷复用宽档页头。
 */
async function paint(moduleFile, exportName, options = {}) {
  const rt = createReact();
  const mod = loadCjs(resolve(DIR, moduleFile), { react: rt.React });
  const Shell = mod[exportName];
  const calls = { head: 0 };
  const props = Object.assign(
    {
      h: rt.React.createElement,
      React: rt.React,
      api: makeApi(options.api),
      lang: "zh",
      onBack() {},
      tab: "files",
      setTab() {},
      head() {
        calls.head += 1;
        return rt.React.createElement("div", { className: "wb-head-sentinel" }, "资源");
      },
    },
    options.props || {},
  );
  const step = async () => {
    await new Promise((done) => setTimeout(done, 0));
    return rt.rerender();
  };
  let tree = rt.mount(Shell, props);
  for (let round = 0; round < 4; round += 1) tree = await step();
  return {
    rt,
    mod,
    props,
    calls,
    tree: () => tree,
    async refresh() {
      tree = await step();
      return tree;
    },
  };
}

// 垫片不摊平数组 children（真 React 会），遍历前先拍平。
const flat = (list) => (Array.isArray(list) ? list.reduce((acc, item) => acc.concat(flat(item)), []) : [list]);
const kidsOf = (node) =>
  flat(Array.isArray(node?.children) ? node.children : node?.props?.children != null ? [node.props.children] : []);
const walk = (node, out = []) => {
  if (Array.isArray(node)) {
    node.forEach((child) => walk(child, out));
    return out;
  }
  if (typeof node === "object" && node) {
    out.push(node);
    kidsOf(node).forEach((child) => walk(child, out));
  }
  return out;
};
// 按类名 token 精确匹配：wbrs-item 不能把 wbrs-item-more 也算进来。
const byClass = (tree, cls) =>
  walk(tree).filter((node) => String(node.props?.className || "").split(/\s+/).includes(cls));
const textOf = (node) =>
  typeof node === "string" || typeof node === "number" ? String(node) : kidsOf(node).map(textOf).join("");
const byLabel = (tree, label) => walk(tree).find((node) => node.type === "button" && node.props?.["aria-label"] === label);

/** 样式断言用：把 narrow-styles.cjs 的 CSS 数组拼起来，按选择器找规则体。 */
function ruleBody(selectorPiece) {
  const css = [].concat(loadCjs(resolve(DIR, "narrow-styles.cjs"))).join("\n");
  const hit = css
    .split("}")
    .map((block) => block.split("{"))
    .find((parts) => parts.length === 2 && parts[0].includes(selectorPiece));
  return hit ? hit[1] : "";
}

test("窄档：根节点是独立壳，带 data-wb-variant，且不借用宿主页头", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow", { props: { variant: "resources.narrow" } });
  const root = env.tree();
  assert.deepEqual(String(root.props.className).split(/\s+/), ["wb-root", "wbrs-page", "wbrs-narrow"]);
  assert.equal(root.props["data-wb-variant"], "resources.narrow");
  assert.equal(env.calls.head, 0, "窄档必须自绘顶栏，不调用 props.head");
  assert.equal(byClass(root, "wb-head-sentinel").length, 0, "渲染结果里不该出现宽档页头");
  const top = byClass(root, "wbrs-top");
  assert.equal(top.length, 1, "顶栏只渲染一条");
  assert.ok(textOf(top[0]).includes("资源"), "库根标题是「资源」");
  assert.ok(textOf(top[0]).includes("3 项"), "副标题给配额摘要");
  assert.ok(textOf(top[0]).includes("本机 72 B"), "副标题带本机占用");
  assert.ok(byLabel(root, "搜索"), "顶栏有搜索按钮");
  assert.ok(byLabel(root, "更多操作"), "顶栏有 ⋯ 按钮");
});

test("窄档：贴底条主操作是上传/导入，选择与设置收进 ⋯", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow");
  const bar = byClass(env.tree(), "wbbar");
  assert.equal(bar.length, 1, "永久贴底条存在");
  const primary = byClass(bar[0], "wbbar-act").filter((node) => node.props["data-primary"] === "1");
  assert.equal(primary.length, 1, "底条只有一个主操作");
  assert.equal(textOf(primary[0]), "上传/导入");
  const visible = byClass(bar[0], "wbbar-act").map(textOf);
  assert.ok(visible.includes("新建目录"), "次操作是新建目录");
  assert.ok(!visible.includes("设置"), "设置不占底条常显位");
  const more = byClass(bar[0], "wbbar-more");
  assert.equal(more.length, 1, "其余动作进底条的 ⋯");
  // 点格子：选择、刷新、设置都在「⋯」弹出的菜单里，触屏不用右键也能到。
  more[0].props.onClick({
    currentTarget: { getBoundingClientRect: () => ({ left: 12, top: 700, bottom: 740, width: 40 }) },
  });
  const menu = byClass(await env.refresh(), "wbqm");
  assert.equal(menu.length, 1, "底条 ⋯ 弹出菜单");
  const overflow = byClass(menu[0], "wbqm-item").map(textOf);
  ["选择", "刷新", "设置"].forEach((label) => {
    assert.ok(overflow.includes(label), "底条 ⋯ 里能找到「" + label + "」");
  });
});

test("窄档：每行都有 40×40 的 ⋯ 按钮，样式里确有命中尺寸", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow");
  const rows = byClass(env.tree(), "wbrs-item");
  assert.equal(rows.length, ITEMS.length, "每个条目一行");
  const labels = walk(env.tree())
    .filter((node) => node.type === "button" && String(node.props?.["aria-label"] || "").startsWith("更多操作："))
    .map((node) => node.props["aria-label"]);
  assert.equal(labels.length, ITEMS.length, "每行都有独立的 ⋯ 命中区");
  assert.ok(labels.some((label) => label.includes("截图.png")), "aria-label 带条目名，读屏能分辨");
  const body = ruleBody(".wbrs-item-more");
  assert.ok(/width:\s*40px/.test(body), "⋯ 按钮宽 40px");
  assert.ok(/height:\s*40px/.test(body), "⋯ 按钮高 40px");
  assert.ok(/height:\s*40px/.test(ruleBody(".wbrs-nicon")), "顶栏图标按钮同样 40px");
  // 同一行里「打开」热区与「⋯」之间要留间隔，不然拇指会点串。
  assert.ok(/gap:\s*8px/.test(ruleBody(".wbrs-item")), "行内两个命中区间距 8px");
  // 超长名称靠 ellipsis，不许把行撑宽。
  const nameRule = ruleBody(".wbrs-item-name");
  assert.ok(/text-overflow:\s*ellipsis/.test(nameRule), "长名称省略号收尾");
  assert.ok(/min-width:\s*0/.test(nameRule), "名称列允许收缩");
});

test("窄档：行内 ⋯ 弹出单条动作菜单（改名/移动到/删除对触屏可达）", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow");
  const more = walk(env.tree())
    .filter((node) => node.type === "button" && String(node.props?.["aria-label"] || "").startsWith("更多操作："))
    .find((node) => node.props["aria-label"].includes("截图.png"));
  assert.ok(more, "找到文件行的 ⋯");
  more.props.onClick({ preventDefault() {}, stopPropagation() {}, clientX: 12, clientY: 24 });
  const menu = byClass(await env.refresh(), "wbqm");
  assert.equal(menu.length, 1, "点 ⋯ 就地弹出行内菜单");
  const labels = byClass(menu[0], "wbqm-item").map(textOf);
  assert.ok(labels.includes("打开方式"), "文件能换打开方式");
  assert.ok(labels.includes("改名"), "改名不用右键");
  assert.ok(labels.includes("移动到"), "移动到不用右键");
  assert.ok(labels.includes("删除"), "删除不用右键");
});

test("窄档：库未就绪给「重新检测」「查看设置」两个动作", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow", {
    api: { "resources.storeStatus": () => Promise.resolve({ state: "missing", rootPath: "/tmp/gone" }) },
  });
  const panel = byClass(env.tree(), "wbstate");
  assert.equal(panel.length, 1, "库未就绪用共享状态面板");
  const text = textOf(panel[0]);
  assert.ok(text.includes("对象库未就绪"), "标题说清是库的问题");
  assert.ok(text.includes("重新检测"), "一个按钮重新检测");
  assert.ok(text.includes("查看设置"), "另一个按钮跳到设置");
});

test("窄档：页签只横滑放页签，选中态沿用 .wb-tab.on", async () => {
  const env = await paint("narrow.cjs", "resourcesNarrow");
  const strip = byClass(env.tree(), "wbrs-tabs")[0];
  assert.ok(strip, "页签在横滑条里");
  assert.equal(byClass(strip, "wbstrip").length, 1, "用的是共享 ScrollStrip，不是自绘滚动");
  const on = byClass(strip, "on").map(textOf);
  assert.deepEqual(on, ["资源"], "当前页签标 on");
  assert.equal(byClass(strip, "wb-tab").length, 4, "四个页签都在");
});

test("紧凑档：独立壳，行内多两列小字，不做成桌面表格", async () => {
  const env = await paint("compact.cjs", "resourcesCompact", { props: { variant: "resources.compact" } });
  const root = env.tree();
  assert.deepEqual(String(root.props.className).split(/\s+/), ["wb-root", "wbrs-page", "wbrs-compact"]);
  assert.equal(root.props["data-wb-variant"], "resources.compact");
  assert.equal(env.calls.head, 0, "紧凑档也自绘顶栏");
  assert.equal(byClass(root, "wbrs-narrow").length, 0, "紧凑档不能复用窄档根类");
  assert.equal(byClass(root, "wbrs-table").length, 0, "不是桌面表格");
  const rows = byClass(root, "wbrs-item");
  assert.equal(rows.length, ITEMS.length, "每个条目一行");
  rows.forEach((row) => {
    assert.equal(byClass(row, "wbrs-item-cols").length, 1, "每行有一组「大小 / 时间」小字");
    assert.equal(byClass(row, "wbrs-item-more").length, 1, "每行有独立 ⋯ 命中区");
  });
  assert.ok(textOf(rows[1]).includes("2.0 KB"), "大小列是人读的字节数");
  assert.ok(textOf(rows[1]).includes("本机"), "本机徽标跟着行");
});

test("两档是两个不同的组件函数，不是别名", async () => {
  const narrow = loadCjs(resolve(DIR, "narrow.cjs"), { react: createReact().React }).resourcesNarrow;
  const compact = loadCjs(resolve(DIR, "compact.cjs"), { react: createReact().React }).resourcesCompact;
  assert.equal(typeof narrow, "function");
  assert.equal(typeof compact, "function");
  assert.notEqual(narrow, compact, "紧凑档不能 alias 到窄档");
  assert.equal(narrow.name, "resourcesNarrow");
  assert.equal(compact.name, "resourcesCompact");
});

test("壳内不许读宽度：形态差异只能靠「用哪个壳」", () => {
  const forbidden = /innerWidth|display\.width|useShellWidth/;
  ["narrow.cjs", "compact.cjs"].forEach((file) => {
    const source = readFileSync(resolve(DIR, file), "utf8");
    assert.ok(!forbidden.test(source), file + " 不许在壳里判断宽度");
  });
  // 补充样式也只写形态类，不带任何宽度媒体查询。
  const css = [].concat(loadCjs(resolve(DIR, "narrow-styles.cjs"))).join("\n");
  assert.ok(!/@media[^{]*width/.test(css), "窄档样式不许用 @media (max-width) 改写布局");
});
