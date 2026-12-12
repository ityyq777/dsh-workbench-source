/**
 * 通用插件页面预览：把真实构建产物（packages/addons/<插件>/lib/client.js）挂进假宿主，
 * 用假 api 数据渲染任意插件的任意视图，供窄屏（320/390/618…）截图核对。
 *
 * 为什么不用各插件自己的预览脚本：那些只覆盖少数页面，没写预览的插件（contacts/tags/
 * connector/calendar/mail…）就无从核对。构建产物是 window.__ModuleLoader__ 的工厂模块，
 * 只要给出 __WB_HOST__ 与 require 垫片就能直接跑起来。
 *
 * 用法：
 *   node scripts/preview/host/addon-page-preview.mjs <插件> [--view <视图 id>] [--port 4700]
 *   node scripts/preview/host/addon-page-preview.mjs contacts --view contacts --port 4700
 * 页面参数：?theme=light|dark&lang=zh|en&w=<iframes 宽度>（w 省略时整页铺满）。
 */
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const plugin = process.argv[2];
if (!plugin) {
  console.error("用法：node scripts/preview/host/addon-page-preview.mjs <插件> [--view <id>] [--port <port>]");
  process.exit(2);
}
const viewArg = (() => {
  const i = process.argv.indexOf("--view");
  return i > -1 ? process.argv[i + 1] : "";
})();
const portArg = (() => {
  const i = process.argv.indexOf("--port");
  return i > -1 ? Number(process.argv[i + 1]) : 4700;
})();

const bundlePath = path.join(ROOT, "packages/addons", plugin, "lib/client.js");
let bundle;
try {
  bundle = readFileSync(bundlePath, "utf8");
} catch {
  console.error(`找不到构建产物 ${path.relative(ROOT, bundlePath)}，先跑 pnpm build`);
  process.exit(2);
}

/** 日期按「今天±n 天」算：写死日期会随系统时间漂移，倒计时与逾期永远对不上真实观感。 */
function dayOffset(n) {
  const d = new Date();
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
}

/** 日历事件的开始时间：按「今天±n 天 + 时:分」算，避免写死日期在预览里永远过期。 */
function msAt(dayOff, hour, minute) {
  const d = new Date();
  d.setHours(hour || 9, minute || 0, 0, 0);
  d.setDate(d.getDate() + dayOff);
  return d.getTime();
}

/** tasks 的列表行：后端返回的字段很多，这里只给窄屏卡片与详情真正会读的那些。 */
function taskRow(over) {
  var row = {
    id: "t0", title: "", status: "0", priority: 1, difficulty: 0,
    publishDate: dayOffset(-12), targetDate: "", doneDate: "", shutdownDate: "", claimDate: "",
    description: "", review: "", tags: [], workspaces: [], path: [],
  };
  Object.keys(over || {}).forEach(function (key) { row[key] = over[key]; });
  row.workspaces = row.workspaces.length ? row.workspaces : [{ id: "w1", title: "客户 A 方案", dir: "~/code/client-a" }];
  return row;
}

// 预览用的任务行；tasks.list 的假实现按参数在其上过滤与分页。
const TASK_ROWS = [

        taskRow({ id: "t1", title: "修好登录超时", status: "0", priority: 8, difficulty: 4, publishDate: dayOffset(-9), targetDate: dayOffset(3),
          description: "线上偶发登录超时，先看网关 504 的比例，再确认是不是连接池泄漏。\n\n- 抓 3 次失败样本\n- 对齐网关日志时间戳",
          tags: [{ id: "g1", name: "bug" }, { id: "g2", name: "客户" }] }),
        taskRow({ id: "t2", title: "接口联调：订单列表分页与筛选", status: "4", priority: 5, difficulty: 3, publishDate: dayOffset(-6), targetDate: dayOffset(0),
          tags: [{ id: "g2", name: "客户" }] }),
        taskRow({ id: "t3", title: "文档整理", status: "0", priority: 2, difficulty: 1, publishDate: dayOffset(-2), targetDate: "",
          tags: [] }),
        taskRow({ id: "t4", title: "支付迁移回归", status: "2", priority: 6, difficulty: 4.5, publishDate: dayOffset(-20), doneDate: dayOffset(-1),
          tags: [{ id: "g3", name: "重构" }] }),
        taskRow({ id: "t5", title: "周报模板改成可折叠", status: "1", priority: 3, difficulty: 2, publishDate: dayOffset(-30), shutdownDate: dayOffset(-4),
          tags: [] }),
        taskRow({ id: "t6", title: "把消息推送的重试策略写清楚", status: "0", priority: 7, difficulty: 5, publishDate: dayOffset(-1), targetDate: dayOffset(-2),
          tags: [{ id: "g4", name: "稳定性" }, { id: "g5", name: "文档" }, { id: "g6", name: "后端" }, { id: "g7", name: "排期" }] }),
        taskRow({ id: "t7", title: "补齐月度对账脚本的空值分支", status: "0", priority: 6, difficulty: 3, publishDate: dayOffset(-5), targetDate: dayOffset(5),
          tags: [{ id: "g8", name: "数据" }] }),
        taskRow({ id: "t8", title: "把首页首屏的图片改成惰性加载", status: "4", priority: 4, difficulty: 2, publishDate: dayOffset(-3), targetDate: dayOffset(9),
          tags: [{ id: "g9", name: "性能" }, { id: "g2", name: "客户" }] }),
        taskRow({ id: "t9", title: "梳理退订流程里的三处重复判断", status: "3", priority: 5, difficulty: 3, publishDate: dayOffset(-8),
          tags: [{ id: "g3", name: "重构" }] }),
        taskRow({ id: "t10", title: "给定时任务加上失败重跑的看板", status: "2", priority: 7, difficulty: 4, publishDate: dayOffset(-15), doneDate: dayOffset(-3),
          tags: [{ id: "g4", name: "稳定性" }] }),
        taskRow({ id: "t11", title: "整理客户拜访纪要的模板", status: "0", priority: 3, difficulty: 1, publishDate: dayOffset(-1), targetDate: dayOffset(12),
          tags: [{ id: "g2", name: "客户" }, { id: "g1", name: "bug" }] }),
        taskRow({ id: "t12", title: "把权限校验抽到统一入口", status: "0", priority: 9, difficulty: 5, publishDate: dayOffset(-2), targetDate: dayOffset(-1),
          tags: [{ id: "g6", name: "后端" }] })
];

/**
 * sites 的目录树与站点行。
 *
 * 与 tasks 同一个理由：函数过不了 JSON.stringify（会被静默丢掉），所以数据结构放这里，
 * 「按目录过滤 / 按标签筛 / 排序 / 分页」的模拟写在页面侧。`parent` 与 `nodeIds` 是预览
 * 内部字段（真后端用 site_node_mapping），导航与筛选用，页面不会读它们。
 */
const SITE_NODES = [
  { id: "1", parent: "0", name: "设计资源" },
  { id: "2", parent: "0", name: "团队协作" },
  { id: "3", parent: "1", name: "配色" },
  { id: "4", parent: "1", name: "字体" },
  { id: "5", parent: "2", name: "项目管理" },
  { id: "6", parent: "2", name: "例会纪要" },
];

const SITE_TAGS = [
  { id: "g1", name: "设计", count: 4 },
  { id: "g2", name: "参考", count: 4 },
  { id: "g3", name: "工作", count: 2 },
  { id: "g4", name: "长期收藏", count: 1 },
];

/** 站点行：窄屏卡片读的字段就是这些，缺一个都会让截图上看不出对应形态。 */
function siteRow(over) {
  var row = {
    id: "s0", siteName: "", description: "", defaultLink: "",
    siteLinks: [], dirs: [], tags: [], nodeIds: [],
    createTime: dayOffset(-30), updateTime: dayOffset(-2),
  };
  Object.keys(over || {}).forEach(function (key) { row[key] = over[key]; });
  if (!row.defaultLink && row.siteLinks.length) {
    var def = row.siteLinks.filter(function (l) { return l.isDefault; })[0] || row.siteLinks[0];
    row.defaultLink = def.link;
  }
  return row;
}

// 9 条站点：覆盖「无描述 / 多标签 / 9 条链接（触发 T6 降级）/ 无链接 / 多目录」。
const SITE_ROWS = [
  siteRow({
    id: "s1", siteName: "Figma 设计系统社区", updateTime: dayOffset(-3), createTime: dayOffset(-42),
    description: "做组件规范时查资料，顺带收藏高质量的设计系统案例；每周扫一次新上架的团队库。",
    siteLinks: [{ description: "社区首页", link: "https://www.figma.com/community", isDefault: true }],
    dirs: [{ id: "3", path: [{ id: "1", name: "设计资源" }, { id: "3", name: "配色" }] }],
    tags: [SITE_TAGS[0], SITE_TAGS[1]], nodeIds: ["3", "4"],
  }),
  siteRow({
    id: "s2", siteName: "Notion 模板库", updateTime: dayOffset(-10),
    siteLinks: [{ description: "模板市场", link: "https://www.notion.com/templates", isDefault: true }],
    dirs: [{ id: "5", path: [{ id: "2", name: "团队协作" }, { id: "5", name: "项目管理" }] }],
    tags: [SITE_TAGS[2]], nodeIds: ["5"],
  }),
  siteRow({
    id: "s3", siteName: "Type Scale 与字号换算", updateTime: dayOffset(-1),
    description: "字号阶梯、行高与栅格换算，一套能直接抄进项目的对照表。",
    siteLinks: [
      { description: "Type Scale 生成器", link: "https://typescale.com", isDefault: true },
      { description: "Modular Scale", link: "https://www.modularscale.com" },
      { description: "Fluid 字号", link: "https://utopia.fyi" },
      { description: "行高参考", link: "https://practicaltypography.com" },
      { description: "字号阶梯笔记", link: "https://example.com/type-scale-note" },
      { description: "栅格换算", link: "https://example.com/grid" },
      { description: "中文排版", link: "https://example.com/cn-type" },
      { description: "字重对照", link: "https://example.com/weights" },
      { description: "阅读体验", link: "https://example.com/reading" },
    ],
    dirs: [{ id: "4", path: [{ id: "1", name: "设计资源" }, { id: "4", name: "字体" }] }],
    tags: [SITE_TAGS[0], SITE_TAGS[1], SITE_TAGS[3]], nodeIds: ["4"],
  }),
  siteRow({
    id: "s4", siteName: "Lottie 动效库", updateTime: dayOffset(-6),
    description: "常用微交互动效，导出 json 直接给前端。",
    siteLinks: [
      { description: "LottieFiles", link: "https://lottiefiles.com", isDefault: true },
      { description: "动效参考", link: "https://example.com/motion" },
      { description: "缓动曲线", link: "https://cubic-bezier.com" },
    ],
    dirs: [
      { id: "3", path: [{ id: "1", name: "设计资源" }, { id: "3", name: "配色" }] },
      { id: "4", path: [{ id: "1", name: "设计资源" }, { id: "4", name: "字体" }] },
    ],
    tags: [SITE_TAGS[0]], nodeIds: ["3", "4"],
  }),
  siteRow({
    id: "s5", siteName: "团队周报看板", updateTime: dayOffset(-2),
    description: "每周五同步进度用，历史归档在飞书。",
    siteLinks: [
      { description: "看板", link: "https://example.com/board", isDefault: true },
      { description: "历史归档", link: "https://example.com/board/archive" },
    ],
    dirs: [{ id: "5", path: [{ id: "2", name: "团队协作" }, { id: "5", name: "项目管理" }] }],
    tags: [SITE_TAGS[2]], nodeIds: ["5"],
  }),
  siteRow({
    id: "s6", siteName: "GitHub Trending", updateTime: dayOffset(-4),
    siteLinks: [{ description: "每日趋势", link: "https://github.com/trending", isDefault: true }],
    dirs: [{ id: "6", path: [{ id: "2", name: "团队协作" }, { id: "6", name: "例会纪要" }] }],
    tags: [SITE_TAGS[1], SITE_TAGS[3]], nodeIds: ["6"],
  }),
  siteRow({
    id: "s7", siteName: "Dribbble 灵感墙", updateTime: dayOffset(-8), createTime: dayOffset(-60),
    siteLinks: [{ description: "首页", link: "https://dribbble.com", isDefault: true }],
    tags: [SITE_TAGS[1]], nodeIds: ["3"],
  }),
  siteRow({
    id: "s8", siteName: "MDN Web Docs", updateTime: dayOffset(-9),
    description: "查 API 兼容性与示例代码。",
    siteLinks: [{ description: "文档", link: "https://developer.mozilla.org", isDefault: true }],
    tags: [SITE_TAGS[1]], nodeIds: ["4"],
  }),
  siteRow({
    id: "s9", siteName: "自建书签服务（待补链接）", updateTime: dayOffset(-20), createTime: dayOffset(-5),
    description: "想自己搭一个，先把部署方案记下来，链接还没填。",
    tags: [], nodeIds: [],
  }),
];

/** 站点统计：形状与 sites.statsReport 一致，缺字段的区块会直接空掉，所以给全。 */
const SITE_STATS = {
  generatedAt: Date.now(),
  totals: { sites: 9, bindable: 8, tagged: 7, noLink: 1, multiLink: 3, nodes: 6, newSites: 2 },
  rates: { tagCoverage: 0.78, bindableRatio: 0.89, linkCoverage: 0.89 },
  breakdowns: {
    links: [
      { key: "none", label: "0 个", count: 1 },
      { key: "one", label: "1 个", count: 4 },
      { key: "few", label: "2-3 个", count: 3 },
      { key: "many", label: "4 个以上", count: 1 },
    ],
    freshness: [
      { key: "7d", label: "7 天内", count: 4 },
      { key: "30d", label: "30 天内", count: 3 },
      { key: "90d", label: "90 天内", count: 1 },
      { key: "old", label: "更久", count: 1 },
    ],
  },
  trend: [
    { bucket: dayOffset(-21), sites: 1, nodes: 0 },
    { bucket: dayOffset(-18), sites: 0, nodes: 1 },
    { bucket: dayOffset(-15), sites: 2, nodes: 0 },
    { bucket: dayOffset(-12), sites: 1, nodes: 2 },
    { bucket: dayOffset(-9), sites: 0, nodes: 0 },
    { bucket: dayOffset(-6), sites: 2, nodes: 1 },
    { bucket: dayOffset(-3), sites: 1, nodes: 0 },
    { bucket: dayOffset(0), sites: 2, nodes: 1 },
  ],
  rankings: {
    topNodes: [
      { id: "1", name: "设计资源", subtree: 3 },
      { id: "2", name: "团队协作", subtree: 3 },
      { id: "3", name: "配色", subtree: 2 },
      { id: "4", name: "字体", subtree: 3 },
      { id: "5", name: "项目管理", subtree: 2 },
    ],
    topTags: [
      { id: "g1", name: "设计", count: 3 },
      { id: "g2", name: "参考", count: 4 },
      { id: "g3", name: "工作", count: 2 },
      { id: "g4", name: "长期收藏", count: 1 },
    ],
  },
  lists: {
    stale: [
      { id: "s9", name: "自建书签服务（待补链接）", ageDays: 20, updatedAt: dayOffset(-20) },
      { id: "s2", name: "Notion 模板库", ageDays: 10, updatedAt: dayOffset(-10) },
      { id: "s8", name: "MDN Web Docs", ageDays: 9, updatedAt: dayOffset(-9) },
    ],
    duplicates: [
      { url: "https://example.com/board", sites: [{ name: "团队周报看板" }, { name: "团队周报看板（旧）" }] },
    ],
    orphanSites: [{ id: "s9", name: "自建书签服务（待补链接）" }],
    emptyNodes: [{ id: "6", name: "例会纪要", depth: 2 }],
  },
  warnings: [],
};

/** message 预览数据：按查询参数过滤与分页的逻辑写在页面侧（rows 走 JSON 通道）。 */
const MESSAGE_ROWS = [
  { id: "m1", title: "构建完成：dsh-workbench 0.6.0", body: "全部 12 个插件的客户端产物已重新打包，共享层校验通过。详情见构建日志与 stage-release 输出。", level: "success", source: "host", audience: "user", read: true, createdAt: msAt(0, 8, 0), attachments: [] },
  { id: "m2", title: "备份失败：vault.db 被占用", body: "备份任务在 03:00 触发时发现目标文件被另一个进程占用，未写入任何字节。请检查是否有旧的备份进程未退出，然后手动重跑一次备份。", level: "error", source: "vault", audience: "user", read: false, createdAt: msAt(0, 7, 0), attachments: [{ id: "a1", name: "backup-2026-12-09.log", size: 18400 }] },
  { id: "m3", title: "站点巡检：3 个来源超时", body: "sites 巡检发现 3 个来源在 5 秒内未返回，已按重试策略再试一轮，其中 1 个恢复、2 个仍失败，请在站点页查看详情。", level: "warning", source: "sites", audience: "user", read: false, createdAt: msAt(0, 6, 0), attachments: [] },
  { id: "m4", title: "日报已生成", body: "12 月 8 日的工作日报已生成，共 8 条记录、4 条完成，用时 5.2 小时，可在统计页查看明细。", level: "info", source: "sites", audience: "user", read: true, createdAt: msAt(-1, 18, 30), attachments: [] },
  { id: "m5", title: "周报已生成", body: "本周周报已生成：新任务 12 条、完成 9 条、逾期 2 条，较上周完成率提升 6 个百分点。", level: "info", source: "sites", audience: "user", read: false, createdAt: msAt(-1, 18, 0), attachments: [] },
  { id: "m6", title: "新版本可用：0.13.2", body: "DSH 检测到新版本 0.13.2，本次更新修复了托盘菜单在 Windows 上的闪烁问题，建议空闲时重启升级。", level: "info", source: "host", audience: "user", read: true, createdAt: msAt(-1, 10, 0), attachments: [] },
  { id: "m7", title: "任务提醒：接口联调明天截止", body: "任务「接口联调：订单列表分页与筛选」明天到期，当前还差 2 个用例未跑完。", level: "warning", source: "tasks", audience: "user", read: true, createdAt: msAt(-1, 9, 0), attachments: [] },
  { id: "m8", title: "标签同步完成", body: "标签云同步完成，共 27 条引用、0 冲突。", level: "success", source: "tasks", audience: "user", read: true, createdAt: msAt(-2, 16, 0), attachments: [] },
  { id: "m9", title: "长文通知：窄屏重构评审纪要", body: "本次评审主要围绕三件事展开：\n\n一、展开即已读。收件箱不再提供「列表→详情」的必经路径，点开就地展开正文，展开这一次交互同时完成阅读标记；读全文面板只留给长文与带附件的例外。\n\n二、筛选进底面板。来源、级别与只看未读三个筛选项统一收进 bottom 面板，页面上不再保留第二行常驻工具条；顶栏只留图标入口，当前筛选生效时图标高亮。\n\n三、三档真实分化。≤519 单列通知流加常驻底条；520–759 组内放 4 条；760–899 恢复桌面双栏（列表列加阅读列）。四档壳互不相同，状态全部放在壳之上，换壳不重发请求。\n\n补充：stats 页同步收掉了常驻口径工具条，口径入口改为顶栏按钮加底面板，宽档保留分段控件。", level: "info", source: "host", audience: "user", read: false, createdAt: msAt(-2, 2, 0), attachments: [{ id: "a2", name: "评审纪要.md", size: 8210 }] },
];

/** message.list 的页面侧实现：与真接口一致地按未读/级别/来源/文本过滤并分页。 */
function filterMessageRows(args) {
  const a = args || {};
  const pageSize = a.pageSize || 20;
  const pageNumber = a.pageNumber || 1;
  let rows = MESSAGE_ROWS.slice();
  if (a.unreadOnly) rows = rows.filter((r) => !r.read);
  if (a.level) rows = rows.filter((r) => r.level === a.level);
  if (a.source) rows = rows.filter((r) => r.source === a.source);
  if (a.text) {
    const q = String(a.text).toLowerCase();
    rows = rows.filter((r) => (r.title + "\n" + r.body).toLowerCase().includes(q));
  }
  const start = (pageNumber - 1) * pageSize;
  return { records: rows.slice(start, start + pageSize), total: rows.length, unread: MESSAGE_ROWS.filter((r) => !r.read).length, pageNumber, pageSize };
}

/** 各插件的假数据：key 为 action 名，值是返回数据或函数。 */
/** 任务统计：形状与 tasks.statsReport 一致，缺字段的区块会直接空掉，所以给全。 */
const TASK_STATS = {
  generatedAt: Date.now(),
  range: { from: dayOffset(-29), to: dayOffset(0) },
  today: { date: dayOffset(0), published: 3, claimed: 2, done: 4, shutdown: 1, avgDifficultyDone: 4.6, avgSample: 4 },
  totals: { total: 24, active: 18, done: 6, overdue: 3, dueToday: 2, dueNext7: 5, newInRange: 8 },
  rates: { overdue: 0.17, completion: 0.25, avgCycleDays: 5.4 },
  breakdowns: {
    status: [{ key: "0", count: 13 }, { key: "4", count: 4 }, { key: "1", count: 1 }, { key: "2", count: 6 }],
    priority: [
      { key: "1", label: "P1", count: 3 }, { key: "2", label: "P2", count: 2 },
      { key: "4", label: "P4", count: 5 }, { key: "6", label: "P6", count: 4 },
      { key: "8", label: "P8", count: 3 }, { key: "9", label: "P9", count: 2 },
    ],
    difficulty: [
      { key: "1", label: "1", count: 4 }, { key: "3", label: "3", count: 7 },
      { key: "5", label: "5", count: 6 }, { key: "8", label: "8", count: 3 },
      { key: "unset", label: "未设置", count: 4 },
    ],
    aging: [
      { key: "1-3", label: "1-3 天", count: 2 }, { key: "4-7", label: "4-7 天", count: 1 },
      { key: "8-30", label: "8-30 天", count: 0 }, { key: "30+", label: "30 天以上", count: 0 },
    ],
  },
  eventTrend: [0, 1, 2, 3, 4, 5, 6].map(function (i) {
    return { bucket: dayOffset(-24 + i * 4), publish: 2 + (i % 3), target: 1 + (i % 2), claimed: 2, shutdown: i % 2, done: 1 + (i % 3) };
  }),
  overdue: [
    { id: "t1", title: "把消息推送的重试策略写清楚", targetDate: dayOffset(-2), daysOverdue: 2, tableTitle: "客户端" },
    { id: "t2", title: "把权限校验抽到统一入口", targetDate: dayOffset(-1), daysOverdue: 1, tableTitle: "客户端" },
    { id: "t3", title: "接口联调：订单列表分页与筛选", targetDate: dayOffset(-3), daysOverdue: 3, tableTitle: "订单" },
  ],
  rankings: {
    tables: [
      { id: "b1", title: "客户端", total: 10, open: 7, overdue: 2, completion: 0.3 },
      { id: "b2", title: "订单", total: 8, open: 6, overdue: 1, completion: 0.25 },
      { id: "b3", title: "平台", total: 6, open: 5, overdue: 0, completion: 0.17 },
    ],
    groups: [
      { id: "g1", title: "工作", total: 16, open: 12, overdue: 3, completion: 0.25 },
      { id: "g2", title: "个人", total: 8, open: 6, overdue: 0, completion: 0.25 },
    ],
    workspaces: [{ id: "w1", title: "客户 A 方案", total: 5, open: 4, overdue: 1, completion: 0.2 }],
    noWorkspace: { total: 19, open: 14, overdue: 2, completion: 0.26 },
  },
  recentPublish: [
    { id: "r1", title: "支付迁移回归", status: "0", targetDate: dayOffset(2), publishDate: dayOffset(-1) },
    { id: "r2", title: "周报模板改成可折叠", status: "0", targetDate: "", publishDate: dayOffset(-2) },
  ],
  recentDone: [{ id: "r3", title: "整理客户拜访纪要的模板", status: "2", doneDate: dayOffset(-1) }],
  recentShutdown: [{ id: "r4", title: "旧版导出脚本下线", status: "1", shutdownDate: dayOffset(-3) }],
  recentClaimed: [{ id: "r5", title: "接口联调：订单列表分页与筛选", status: "4", claimDate: dayOffset(-1) }],
  warnings: [],
};
const FIXTURES = {
  // 弹幕库：四条覆盖颜色、卡片/纯文字、字号、前缀与超长文本，窄屏卡片与预览区都有内容可看。
  danmaku: {
    "danmaku.list": {
      items: [
        { id: "d1", body: "今晚八点开播，记得来", tone: "accent", enabled: true, card: true, fontSize: 24, speed: 150, opacity: 0.92, fontWeight: 600, fontFamily: "rounded", band: "full", prefix: "", chance: 1, sortOrder: 1, createdAt: "2026-12-01 10:00:00" },
        { id: "d2", body: "下单立减 20 元，仅限今日", tone: "danger", enabled: true, card: true, fontSize: 30, speed: 220, opacity: 1, fontWeight: 700, fontFamily: "", band: "upper", prefix: "【限时】", chance: 2, sortOrder: 2, createdAt: "2026-12-02 09:30:00" },
        { id: "d3", body: "这条是纯文字，没有卡片背景，长一点用来核对窄屏截断：周报已经更新到第三版，有空的同学帮忙看一眼。", tone: "normal", enabled: true, card: false, fontSize: null, speed: null, opacity: null, fontWeight: null, fontFamily: null, band: "", prefix: "", chance: 1, sortOrder: 3, createdAt: "2026-12-03 14:20:00" },
        { id: "d4", body: "静音提醒：直播已结束，回放稍后上传", tone: "success", enabled: false, card: true, fontSize: 18, speed: 120, opacity: 0.8, fontWeight: 400, fontFamily: "mono", band: "lower", prefix: "", chance: 1, sortOrder: 4, createdAt: "2026-12-04 21:00:00" },
      ],
      total: 4,
      paused: false,
      enabled: 3,
    },
  },
  contacts: {
    "contacts.status": { contacts: 3, groups: 2, fields: 5 },
    "contacts.list": {
      items: [
        { id: "c1", name: "张伟", org: "海图科技", title: "产品经理", birthday: "1990-04-12", note: "同学", groups: ["g1"], fields: [{ kind: "phone", value: "13800000001" }, { kind: "email", value: "zhangwei@example.com" }] },
        { id: "c2", name: "李娜", org: "独立设计", title: "设计师", birthday: "", note: "合作过两次项目，偏好邮件沟通，回复较慢", groups: ["g2"], fields: [{ kind: "email", value: "lina@example.com" }] },
        { id: "c3", name: "王强", org: "", title: "", birthday: "", note: "", groups: [], fields: [{ kind: "phone", value: "13900000003" }] },
      ],
    },
    "contacts.groupList": { items: [{ id: "g1", name: "同学", color: "#2563eb", contactCount: 1 }, { id: "g2", name: "合作方", color: "#0f9d8f", contactCount: 1 }] },
    "contacts.fieldList": { items: [{ id: "f1", kind: "phone", label: "手机" }, { id: "f2", kind: "email", label: "邮箱" }] },
  },
  tags: {
    "tags.status": { tags: 9, links: 27 },
    // 记录页：三个分组 + 未分组各若干条，颜色给调色板下标（0–7），count 是引用数。
    "tags.list": {
      records: [
        { id: "t1", name: "重要", color: 3, group: "工作", count: 12, createTime: "2026-11-02" },
        { id: "t2", name: "季度复盘", color: 0, group: "工作", count: 7, createTime: "2026-11-04" },
        { id: "t3", name: "等排期", color: 2, group: "工作", count: 4, createTime: "2026-11-06" },
        { id: "t4", name: "设计稿", color: 5, group: "生活", count: 9, createTime: "2026-11-08" },
        { id: "t5", name: "旅行计划", color: 1, group: "生活", count: 3, createTime: "2026-11-10" },
        { id: "t6", name: "待整理", color: 6, group: "学习", count: 6, createTime: "2026-11-12" },
        { id: "t7", name: "长文精读", color: 4, group: "学习", count: 2, createTime: "2026-11-14" },
        { id: "t8", name: "临时", color: "", group: "", count: 1, createTime: "2026-11-16" },
        { id: "t9", name: "稍后读", color: 7, group: "", count: 5, createTime: "2026-11-18" },
      ],
      total: 9, pages: 1, current: 1, size: 18,
      groups: [{ name: "工作", count: 3 }, { name: "生活", count: 2 }, { name: "学习", count: 2 }],
      text: "", sort: "updated", group: "",
    },
    "tags.references": {
      records: [
        { id: "m1", itemId: "site-1", itemType: "site", createTime: "2026-11-02" },
        { id: "m2", itemId: "task-7", itemType: "task", createTime: "2026-11-03" },
        { id: "m3", itemId: "site-9", itemType: "site", createTime: "2026-11-05" },
      ],
      total: 3, pages: 1, current: 1, itemType: "",
      counts: [{ itemType: "site", count: 2 }, { itemType: "task", count: 1 }],
    },
    "tags.statsReport": {
      totals: { tags: 9, used: 7, mappings: 27, items: 14, avgPerItem: 1.9, newTags: 3, newMappings: 8 },
      rates: { usedRatio: 0.78 },
      breakdowns: {
        usage: [{ key: "0", label: "0", count: 2 }, { key: "1-2", label: "1–2", count: 3 }, { key: "3-5", label: "3–5", count: 2 }, { key: "6-10", label: "6–10", count: 2 }, { key: "10+", label: "10+", count: 1 }],
        itemTypes: [{ key: "site", mappings: 18, items: 9 }, { key: "task", mappings: 9, items: 5 }],
      },
      rankings: { topTags: [
        { id: "t1", name: "重要", count: 12 },
        { id: "t4", name: "设计稿", count: 9 },
        { id: "t2", name: "季度复盘", count: 7 },
        { id: "t6", name: "待整理", count: 6 },
        { id: "t9", name: "稍后读", count: 5 },
        { id: "t3", name: "等排期", count: 4 },
        { id: "t5", name: "旅行计划", count: 3 },
        { id: "t7", name: "长文精读", count: 2 },
        { id: "t8", name: "临时", count: 1 },
      ] },
      lists: {
        stale: [{ id: "t7", name: "长文精读", count: 2, lastUsedAt: 0, idleDays: 41 }],
        recent: [{ id: "t1", name: "重要", count: 12, lastUsedAt: 1795300000000 }, { id: "t4", name: "设计稿", count: 9, lastUsedAt: 1795200000000 }],
      },
      trend: Array.from({ length: 14 }, (_, i) => ({ date: "2026-11-" + String(i + 1).padStart(2, "0"), tags: 1 + (i % 3), mappings: 2 + ((i * 3) % 7) })),
      warnings: [],
      generatedAt: "2026-12-09 10:24",
    },
  },
  connector: {
    // 窄屏 v2 预览数据：形状对齐 client/shared 各视图真正会读的字段（失败卡置顶、时间线、卡流）。
    "connector.status": {
      ready: true,
      drivers: ["rss", "webhook"],
      due: 1,
      stats: { sources: 2, enabled: 2, items: 3, errorSources: 1, lastRun: { id: "r2", sourceId: "s1", status: "error", startedAt: 1795288000000, finishedAt: 1795288012000, durationMs: 12000, fetched: 0, inserted: 0 } },
    },
    "connector.sourceList": {
      drivers: ["rss", "webhook"],
      sources: [
        { id: "s1", name: "行业日报 RSS", driver: "rss", enabled: true, schedule: "0 8 * * *", config: JSON.stringify({ feedUrl: "https://example.com/daily.xml", maxItems: 50 }),
          state: { lastStatus: "error", lastError: "HTTP 502 Bad Gateway：订阅源暂时不可用", lastRunAt: 1795288000000, lastNew: 0, failCount: 3 } },
        { id: "s2", name: "产品周报推送", driver: "webhook", enabled: true, schedule: "", config: JSON.stringify({ maxItems: 100 }),
          state: { lastStatus: "ok", lastError: "", lastRunAt: 1795295000000, lastNew: 2, failCount: 0 } },
      ],
    },
    "connector.itemList": {
      total: 3,
      items: [
        { id: "i1", sourceId: "s2", sourceName: "产品周报推送", title: "v2.4 发布说明：同步与离线", publishedAt: 1795295000000, fetchedAt: 1795295000000, url: "https://example.com/release-24", summary: "本次发布覆盖同步与离线两块能力，重点改动与迁移注意事项见正文。" },
        { id: "i2", sourceId: "s2", sourceName: "产品周报推送", title: "移动端窄屏适配已完成", publishedAt: 1795210000000, fetchedAt: 1795210000000, url: "", summary: "无原文链接的纯摘要条目，用于核对「仅摘要」徽标。" },
        { id: "i3", sourceId: "s1", sourceName: "行业日报 RSS", title: "行业早报 2026-11-21", publishedAt: 1795288000000, fetchedAt: 1795288000000, url: "https://example.com/daily-1121", summary: "抓取失败前的最后一批条目，重新运行成功后会被新内容取代。" },
      ],
    },
    "connector.runList": {
      runs: [
        { id: "r2", sourceId: "s1", status: "error", startedAt: 1795288000000, finishedAt: 1795288012000, durationMs: 12000, fetched: 0, inserted: 0, error: "HTTP 502 Bad Gateway：订阅源暂时不可用（连续第 3 次）" },
        { id: "r1", sourceId: "s2", status: "ok", startedAt: 1795295000000, finishedAt: 1795295018000, durationMs: 18000, fetched: 40, inserted: 2, error: "" },
      ],
    },
    "connector.stats": { sources: 2, enabled: 2, items: 3, errorSources: 1, lastRun: { id: "r2", sourceId: "s1", status: "error", startedAt: 1795288000000 } },
  },
  vault: {
    // 只关心布局，给一个已解锁状态与三条凭据即可。
    "vault.status": { locked: false, initialized: true },
    "vault.setList": { items: [{ id: "set1", name: "生产环境" }, { id: "set2", name: "个人" }] },
    "vault.secretList": { items: [
      { id: "k1", name: "GitHub Token", kind: "token", setIds: ["set1"], meta: JSON.stringify({ note: "CI 拉取私有仓库" }), lastUsedAt: 1795300000000 },
      { id: "k2", name: "数据库密码", kind: "password", setIds: ["set1", "set2"], meta: JSON.stringify({ note: "只读账号，季度轮换" }) },
      { id: "k3", name: "个人 API Key", kind: "apikey", setIds: [], meta: "{}" },
    ] },
  },
  salary: {
    "salary.status": {},
    "salary.recordList": { items: [
      { id: "r1", payDate: "2026-11-15", incomePeriod: "2026-11", cycle: "monthly", employmentType: "regular", netPay: 12800, grossPay: 16000, incomeTax: 320, note: "" },
      { id: "r2", payDate: "2026-10-15", incomePeriod: "2026-10", cycle: "monthly", employmentType: "regular", netPay: 12400, grossPay: 16000, incomeTax: 300, note: "含季度奖金" },
      { id: "r3", payDate: "2026-09-20", incomePeriod: "2026-09", cycle: "daily", employmentType: "probation", netPay: 5200, grossPay: 6800, incomeTax: 90, note: "试用期按日结" },
    ], total: 3 },
  },
  mail: {
    "wb.configCenterGet": { values: {} },
    "mail.accountList": { items: [{ id: "a1", name: "工作邮箱", address: "me@example.com", email: "me@example.com" }] },
    "mail.draftList": { items: [] },
    "mail.draftGet": { draft: null },
    "mail.deliveryList": { items: [] },
    "mail.mailboxList": { items: [
      { name: "INBOX", label: "收件箱", total: 3, unread: 1 },
      { name: "Sent", label: "已发送", total: 2, unread: 0 },
    ] },
    "mail.messageList": { items: [
      { id: "m1", accountId: "a1", mailbox: "INBOX", uid: 1, subject: "周会纪要：Q4 排期与人力分配", from: "li.na@example.com", fromName: "李娜", date: "2026-11-20", dateAt: "2026-11-20T09:12:00+08:00", unread: true, snippet: "附件是本周排期，麻烦周四前确认。" },
      { id: "m2", accountId: "a1", mailbox: "INBOX", uid: 2, subject: "Design review notes for the narrow layout pass", from: "wang.qiang@example.com", fromName: "王强", date: "2026-11-19", dateAt: "2026-11-19T16:40:00+08:00", unread: false, snippet: "See the attached screenshots for 320px behaviour." },
      { id: "m3", accountId: "a1", mailbox: "INBOX", uid: 3, subject: "账单：十一月云服务费用", from: "billing@example.com", fromName: "云服务账单", date: "2026-11-18", dateAt: "2026-11-18T08:00:00+08:00", unread: false, snippet: "共计 ¥128.40，将在 11-25 自动扣款。" },
    ], nextCursor: null },
    "mail.messageGet": { message: { id: "m1", accountId: "a1", mailbox: "INBOX", uid: 1, subject: "周会纪要：Q4 排期与人力分配", from: "li.na@example.com", fromName: "李娜", dateAt: "2026-11-20T09:12:00+08:00", unread: true, to: ["me@example.com"], cc: ["team@example.com"], attachments: [] } },
    "mail.messageBody": { body: "附件是本周排期，麻烦周四前确认。\n\n周四评审，周五定稿。", preview: "附件是本周排期，麻烦周四前确认。", attachments: [] },
  },
  storage: {
    // 新客户端口径：list 走 records/total/pages 分页；stats 带 countedStock/lowStock/locations；
    // 行卡字段是 location/brand/unit，低库存角标按 ui.lowStockThreshold 判断。
    "storage.stats": { total: 3, tagged: 1, countedStock: 505, lowStock: 2, lowStockThreshold: 3, locations: [
      { name: "书房抽屉", count: 1 },
      { name: "客厅柜子", count: 2 },
    ], recent: [
      { id: "i1", name: "螺丝刀套装", stock: "2", unit: "套" },
      { id: "i2", name: "A4 打印纸", stock: "500", unit: "张" },
      { id: "i3", name: "Type-C 数据线", stock: "3", unit: "根" },
    ] },
    "storage.list": { records: [
      { id: "i1", name: "螺丝刀套装", stock: "2", unit: "套", location: "书房抽屉", brand: "得力", remark: "梅花头齐", imgList: [], tagIds: [], tags: [], createTime: "2026-11-01 09:00", updateTime: "2026-11-05 09:00" },
      { id: "i2", name: "A4 打印纸", stock: "500", unit: "张", location: "客厅柜子", brand: "", remark: "", imgList: [], tagIds: [], tags: [], createTime: "2026-11-05 09:00", updateTime: "2026-11-05 09:00" },
      { id: "i3", name: "Type-C 数据线", stock: "0", unit: "根", location: "客厅柜子", brand: "", remark: "用完了，待补", imgList: [], tagIds: [], tags: [], createTime: "2026-11-10 09:00", updateTime: "2026-11-10 09:00" },
    ], total: 3, pages: 1, current: 1, pageSize: 16 },
    "storage.capabilities": { tags: true },
    "storageTags.search": { records: [], total: 0, pages: 1, current: 1, pageable: true },
    "storageTags.byIds": { records: [] },
    "wb.configCenterGet": { values: { "list.pageSize": 16, "ui.lowStockThreshold": 3, "ui.confirmDelete": true } },
  },
  // tasks 是窄屏样板（docs/specs/62-tasks-窄屏UI设计.md）：目录树 + 多级筛选 + 卡片列表
  // 三样都在同一个视图里，假数据要给全，否则窄档的「作用域行 / chips / 底条」没有内容可看。
  tasks: {
    // 行数据单独放一个键：函数没法经 JSON.stringify 传到页面里（会被直接丢掉，
    // 结果就是「筛选后 0 条」而看不出原因），所以过滤逻辑写在页面侧，这里只给数据。
    "__tasks.rows": TASK_ROWS,
    "taskNodes.tree": [
      { id: "1", parent: "0", type: "0", name: "全部", description: "", children: [
        { id: "2", parent: "1", type: "0", name: "工作", description: "工作日历里的任务", children: [
          { id: "3", parent: "2", type: "0", name: "客户", description: "", children: [
            { id: "11", parent: "3", type: "1", name: "本周任务", description: "本周要交付的客户需求", children: [] },
            { id: "12", parent: "3", type: "1", name: "下周计划", description: "", children: [] },
          ] },
          { id: "4", parent: "2", type: "0", name: "内部", description: "", children: [
            { id: "13", parent: "4", type: "1", name: "重构", description: "", children: [] },
          ] },
        ] },
        { id: "5", parent: "1", type: "0", name: "个人", description: "", children: [
          { id: "14", parent: "5", type: "1", name: "生活", description: "", children: [] },
        ] },
      ] },
    ],
    "taskNodes.path": [
      { id: "1", type: "0", name: "全部" },
      { id: "2", type: "0", name: "工作" },
      { id: "3", type: "0", name: "客户" },
      { id: "11", type: "1", name: "本周任务" },
    ],
    "tasks.tagOptions": {
      available: true,
      records: [{ id: "g1", name: "bug", count: 4 }, { id: "g2", name: "客户", count: 9 }, { id: "g3", name: "重构", count: 2 }],
      total: 3, current: 1, hasNext: false,
    },
    "taskWorkspaces.list": {
      records: [{ id: "w1", title: "客户 A 方案", dir: "~/code/client-a" }, { id: "w2", title: "内部工具", dir: "~/code/tools" }],
      total: 2, pageNumber: 1,
    },
    "tasks.status": { total: 6 },
    // 时间线窄档要看到「时间线列表 + 成员」的真实版式，否则只能截到空态。
    "tasks.timelines": {
      records: [
        { timelineKey: "t1", title: "客户 A 交付排期", taskCount: 6, openCount: 3, doneCount: 3, lastActivityDate: "2026-12-08" },
        { timelineKey: "t2", title: "重试与幂等重构", taskCount: 4, openCount: 2, doneCount: 2, lastActivityDate: "2026-12-05" },
      ],
      total: 2, pageNumber: 1,
    },
    "tasks.timeline": [
      { id: "101", title: "把消息推送的重试策略写清楚", status: "0", publishDate: "2026-12-07" },
      { id: "102", title: "接口联调：订单列表分页与筛选", status: "0", publishDate: "2026-12-09" },
      { id: "103", title: "修好登录超时", status: "2", publishDate: "2026-12-02" },
    ],
    "tasks.statsReport": TASK_STATS,
  },
  // sites 是窄屏二期的对象（docs/specs/65-sites-窄屏UI设计.md）：目录树、卡片列表、
  // 更多面板、筛选面板与统计页全靠上面那几组数据，页面侧只做过滤与分页的模拟。
  sites: {
    "__sites.nodes": SITE_NODES,
    "__sites.rows": SITE_ROWS,
    "__sites.tags": SITE_TAGS,
    "sites.capabilities": { tags: true },
    "sites.statsReport": SITE_STATS,
    "wb.configCenterGet": { values: {} },
  },
  // 日历：真实 action 名与真实字段。窗口过滤由页面自己按天做，这里给一段
  // 「今天前后各有事件」的固定样本，够核对日期条计数、当日议程、重叠折叠与周/月形态。
  calendar: {
    "calendar.stats": { version: 3, calendars: 2, events: 7, upcoming: 4, next7d: 6 },
    "calendar.calendarList": {
      items: [
        { id: "c1", name: "工作", color: "#11a89b", tz: "Asia/Shanghai" },
        { id: "c2", name: "个人", color: "#7c5cff", tz: "Asia/Shanghai" },
      ],
    },
    "calendar.eventsBetween": {
      items: [
        { id: "e1", calendarId: "c1", title: "晨会", startAt: msAt(0, 9, 0), endAt: msAt(0, 9, 30), allDay: false, location: "会议室 A", description: "" },
        { id: "e2", calendarId: "c1", title: "需求评审：日历窄屏", startAt: msAt(0, 14, 0), endAt: msAt(0, 15, 0), allDay: false, location: "线上", description: "过一遍日期条与当日议程。" },
        { id: "e3", calendarId: "c2", title: "健身房", startAt: msAt(0, 19, 0), endAt: msAt(0, 20, 0), allDay: false, location: "楼下", description: "" },
        { id: "e4", calendarId: "c2", title: "体检", startAt: msAt(0, 0, 0), endAt: msAt(0, 0, 0), allDay: true, location: "", description: "" },
        { id: "e5", calendarId: "c1", title: "客户电话", startAt: msAt(1, 10, 0), endAt: msAt(1, 11, 0), allDay: false, location: "电话", description: "" },
        { id: "e6", calendarId: "c1", title: "周会", startAt: msAt(2, 15, 0), endAt: msAt(2, 16, 0), allDay: false, location: "会议室 B", description: "" },
        { id: "e7", calendarId: "c2", title: "看牙", startAt: msAt(10, 9, 0), endAt: msAt(10, 10, 0), allDay: false, location: "牙科", description: "" },
      ],
      from: msAt(-21, 0, 0),
      to: msAt(40, 0, 0),
    },
    "calendar.eventGet": {
      id: "e2",
      calendarId: "c1",
      title: "需求评审：日历窄屏",
      startAt: msAt(0, 14, 0),
      endAt: msAt(0, 15, 0),
      allDay: false,
      location: "线上",
      description: "过一遍日期条与当日议程。",
      attendees: [{ id: "a1", name: "张伟", email: "zhangwei@example.com", role: "req", status: "accepted" }],
      reminders: [{ id: "r1", minutesBefore: 10, channel: "message", enabled: true }],
    },
    "calendar.eventCreate": { id: "e-new" },
    "calendar.eventUpdate": { id: "e2" },
    "calendar.eventDelete": { ok: true },
    "calendar.calendarCreate": { id: "c3", name: "新日历" },
    "calendar.calendarUpdate": { id: "c1" },
    "calendar.calendarDelete": { ok: true },
  },
  // message 窄屏 v2（docs/specs/narrow/message.md）：通知流一屏要看到未读色点、
  // 两行摘要、同来源组、级别徽标与底条；统计页要看到 KPI、趋势与分布，假数据给全。
  message: {
    "__message.rows": MESSAGE_ROWS,
    "message.stats": {
      totals: { total: 24, unread: 3, read: 21 },
      oldestUnread: { id: "m9", title: "备份失败：vault.db 被占用", createdAt: msAt(-2, 7, 0) },
      byLevel: [
        { level: "info", total: 14, unread: 1 },
        { level: "success", total: 6, unread: 0 },
        { level: "warning", total: 3, unread: 1 },
        { level: "error", total: 1, unread: 1 },
      ],
      bySource: [
        { source: "host", total: 9 },
        { source: "sites", total: 6 },
        { source: "vault", total: 5 },
        { source: "tasks", total: 4 },
      ],
      trend: Array.from({ length: 14 }, (_, i) => ({ date: dayOffset(-13 + i), count: 1 + ((i * 5) % 7) })),
    },
    "wb.configCenterGet": { values: {} },
  },
};
// 邮件等页面会先查保险箱状态；默认给“已解锁”，各插件自带同名 fixture 时以自带为准。
const fixtures = Object.assign({ "vault.status": { locked: false, initialized: true } }, FIXTURES[plugin] || {});
// storage / tasks / sites 的 ui.call 走 {ok, result} 信封，预览按插件名决定是否补外壳。
const envelope = new Set(["storage", "tasks", "sites", "message"]).has(plugin);

const css = path.join(ROOT, "packages/shell/client/styles/styles.cjs");
const shellCss = (() => {
  try {
    const req = createRequire(import.meta.url);
    const val = req(css);
    return Array.isArray(val) ? val.join("\n") : String(val || "");
  } catch (e) {
    console.warn("宿主样式加载失败：", e && e.message);
    return "";
  }
})();

// 深色主题的 token 取值：宿主把 --wb-* 派生自 --dsw-alias-*，预览里没有 DSH 主题引擎，
// 必须显式给出深色一套，否则「深色截图」只是浅色截图的副本（曾因 data-theme 写在 body 上
// 与 html 选择器不匹配，两档截图 md5 完全相同）。
const DARK_TOKENS =
  "--wb-bg:#0b1020;--wb-card:#1a1e2a;--wb-surface:#141826;--wb-border:#2f3646;--wb-line:#262c3a;" +
  "--wb-accent:#5b9cff;--wb-muted:#8a93a6;--wb-ok:#4ec98b;--wb-warn:#e0a94a;--wb-danger:#f07b72;" +
  "--dsw-alias-label-primary:#e8ecf4;--dsw-alias-label-secondary:#aab3c5;--dsw-alias-label-tertiary:#8a93a6;" +
  "--dsw-alias-bg-base:#0b1020;--dsw-alias-bg-layer-1:#1a1e2a;--dsw-alias-bg-layer-2:#141826;" +
  "--dsw-alias-border-l1:#262c3a;--dsw-alias-border-l2:#2f3646;--dsw-alias-brand-primary:#5b9cff;" +
  "--dsw-alias-label-primary-inverted:#0b1020;--dsw-alias-state-success-primary:#4ec98b;" +
  "--dsw-alias-state-warn-primary:#e0a94a;--dsw-alias-state-error-primary:#f07b72;color-scheme:dark";

// 浅色主题同样要显式给一套 DSH alias token：插件样式只写 var(--dsw-alias-*)，
// 预览里没有主题引擎，缺变量会让弹窗底、输入框边框直接变透明（深色能用、浅色「看不见」）。
const LIGHT_TOKENS =
  "--wb-bg:#f5f7fa;--wb-card:#ffffff;--wb-surface:#fbfcfe;--wb-border:#e5e7eb;--wb-line:#e8eaef;" +
  "--wb-accent:#0a8f7d;--wb-muted:#6b7280;--wb-ok:#1a9c62;--wb-warn:#b7791f;--wb-danger:#bd3b32;" +
  "--dsw-alias-label-primary:#1f2328;--dsw-alias-label-secondary:#5b6472;--dsw-alias-label-tertiary:#8a93a6;" +
  "--dsw-alias-bg-base:#f5f7fa;--dsw-alias-bg-layer-1:#ffffff;--dsw-alias-bg-layer-2:#f7f8fa;" +
  "--dsw-alias-border-l1:#e8eaef;--dsw-alias-border-l2:#e5e7eb;--dsw-alias-brand-primary:#0a8f7d;" +
  "--dsw-alias-label-primary-inverted:#ffffff;--dsw-alias-state-success-primary:#1a9c62;" +
  "--dsw-alias-state-warn-primary:#b7791f;--dsw-alias-state-error-primary:#bd3b32;--dsw-alias-interactive-bg-hover:rgba(15,23,42,.045);color-scheme:light";

const page = (theme, lang, width, height, variant) => `<!doctype html><html lang="${lang}" data-theme="${theme}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${plugin} preview</title>
<style>${shellCss}
html,body{margin:0;padding:0}
body{margin:0;background:var(--wb-bg,#f5f7fa);color:var(--wb-text,#0f172a)}
html{${LIGHT_TOKENS}}
html[data-theme="dark"]{${DARK_TOKENS}}
html[data-theme="dark"] body{background:#0b1020;color:#e8ecf4}
#stage{min-height:100vh}
${width ? `#stage{width:${width}px;margin:0 auto;border-left:1px solid var(--wb-line,#e5e7eb);border-right:1px solid var(--wb-line,#e5e7eb)}` : ""}
/* 画一圈设备外框：窄档面板铺满的是这块 stage（= 真机的一整屏），外面的白底是预览页的
   画布，不属于界面——没有边框时容易被误读成「面板左边留了空档」。 */
/* 宿主外壳是 position:fixed + inset:0，直接放进窄 stage 会撑成视口宽；指定尺寸时改成
   跟着 stage 的绝对定位，窄档的 390×844 才是真的 390×844。 */
${width && height ? `#stage{position:relative;height:${height}px;min-height:0;overflow:hidden;margin:24px auto;border-radius:16px;border:1px solid var(--wb-line);box-shadow:0 12px 36px rgba(15,23,42,.16);transform:translateZ(0)}
.wb-immersive{position:absolute;inset:0;width:${width}px;height:${height}px;min-height:0}
.wb-root{height:100%;box-sizing:border-box}
/* 真宿主的纵向布局靠 .wb-immersive 的 flex 列 + .wb-immersive-main 的 flex:1 撑满，
   假外壳若不补这两条，main 只有内容高（约 500px），整屏面板按它量出来会缩成半屏。 */
.wb-immersive{display:flex;flex-direction:column}
.wb-immersive-main{flex:1;min-height:0;display:flex;flex-direction:column}
.wb-immersive-main>.wb-inner{flex:1;min-height:0;height:100%;display:flex;flex-direction:column;gap:0;padding:0;overflow:hidden}
.wb-immersive-main>.wb-inner>*{flex:1;min-height:0}` : ""}
</style></head>
<body><div id="stage"></div>
<script>
// ?bare=1：去掉画布边距与设备外框，让舞台从 (0,0) 起铺满，便于无头截图按 w×h 精确裁切。
if (new URLSearchParams(location.search).get("bare") === "1") {
  var st = document.getElementById("stage");
  st.style.margin = "0"; st.style.border = "0"; st.style.borderRadius = "0"; st.style.boxShadow = "none";
  document.documentElement.style.overflow = "hidden";
}
</script>
<script src="/react.js"></script>
<script src="/shared.js"></script>
<script>
// 假宿主：插件 bundle 只找 registerAddon / Slot / addons；React 由下面的 require("react") 桩提供。
window.__WB_HOST__ = {
  registerAddon: function (cfg) { window.__ADDON__ = cfg; },
  addons: {},
  Slot: function () { return null; },
  on: function () {},
  emit: function () {},
};
</script>
<script src="/plugin.js"></script>
<script>
(async function () {
  var hostApi = ${JSON.stringify(fixtures)};
  function filterTaskRows(rows, args) {
    var a = args || {};
    var statuses = Array.isArray(a.statuses) ? a.statuses.map(Number) : [];
    var hit = (rows || []).filter(function (r) {
      if (statuses.length && statuses.indexOf(Number(r.status)) < 0) return false;
      if (a.priorityMin != null && Number(r.priority) < Number(a.priorityMin)) return false;
      if (a.priorityMax != null && Number(r.priority) > Number(a.priorityMax)) return false;
      if (a.difficultyMin != null && Number(r.difficulty) < Number(a.difficultyMin)) return false;
      if (a.difficultyMax != null && Number(r.difficulty) > Number(a.difficultyMax)) return false;
      if (Array.isArray(a.tagIds) && a.tagIds.length) {
        var tagged = (r.tags || []).some(function (g) { return a.tagIds.indexOf(g.id) >= 0; });
        if (!tagged) return false;
      }
      if (a.titleKey && String(r.title).indexOf(a.titleKey) < 0) return false;
      return true;
    });
    var size = Number(a.pageSize) || 12, cur = Number(a.pageNumber) || 1;
    return {
      records: hit.slice((cur - 1) * size, cur * size),
      total: hit.length, current: cur, size: size, pageable: hit.length > size,
    };
  }
  // message 的收件箱：与真接口一致地按未读/级别/来源/文本过滤并分页（函数过不了 JSON，
  // 与 tasks.rows 的绕法相同，数据走 __message.rows）。
  function filterMessageRows(rows, args) {
    var a = args || {};
    var size = Number(a.pageSize) || 20, cur = Number(a.pageNumber) || 1;
    var hit = (rows || []).filter(function (r) {
      if (a.unreadOnly && r.read) return false;
      if (a.level && r.level !== a.level) return false;
      if (a.source && r.source !== a.source) return false;
      if (a.text && (String(r.title) + "\\n" + String(r.body)).toLowerCase().indexOf(String(a.text).toLowerCase()) < 0) return false;
      return true;
    });
    var unread = (rows || []).filter(function (r) { return !r.read; }).length;
    return {
      records: hit.slice((cur - 1) * size, cur * size),
      total: hit.length, unread: unread, pageNumber: cur, pageSize: size,
    };
  }
  // sites 的目录树：children 只返回直接子节点，tree 返回整棵（表单里的目录勾选要用）。
  function siteNodesOf() { return hostApi["__sites.nodes"] || []; }
  function siteChildrenOf(id) {
    return siteNodesOf().filter(function (n) { return String(n.parent) === String(id); })
      .map(function (n) { return { id: n.id, parent: n.parent, type: "0", name: n.name }; });
  }
  function siteTreeOf(parent) {
    return siteNodesOf().filter(function (n) { return String(n.parent) === String(parent || "0"); })
      .map(function (n) {
        return { id: n.id, parent: n.parent, type: "0", name: n.name, children: siteTreeOf(n.id) };
      });
  }
  // 面包屑：从当前目录沿 parent 往上爬，返回根 → 当前的顺序。
  function sitePathOf(id) {
    var byId = {};
    siteNodesOf().forEach(function (n) { byId[String(n.id)] = n; });
    var out = [], cur = byId[String(id || "0")], guard = 0;
    while (cur && guard < 32) {
      out.unshift({ id: cur.id, type: "0", name: cur.name });
      cur = byId[String(cur.parent)];
      guard += 1;
    }
    return out;
  }
  // 站点列表：目录（含子树）/ 文本 / 标签三种过滤 + 三种排序 + 分页，与后端参数同名。
  function filterSiteRows(rows, args) {
    var a = args || {};
    var nodeId = String(a.nodeId || "0");
    var key = String(a.text || "").trim().toLowerCase();
    var tagIds = Array.isArray(a.tagIds) ? a.tagIds.map(String) : [];
    var subtree = {};
    (function collect(id) {
      subtree[String(id)] = true;
      siteChildrenOf(id).forEach(function (child) { collect(child.id); });
    })(nodeId);
    var hit = (rows || []).filter(function (r) {
      if (nodeId !== "0") {
        var own = (r.nodeIds || []).some(function (id) { return subtree[String(id)]; });
        if (!own) return false;
      }
      if (key && (String(r.siteName).toLowerCase().indexOf(key) < 0 && String(r.description || "").toLowerCase().indexOf(key) < 0)) return false;
      if (tagIds.length && !(r.tags || []).some(function (g) { return tagIds.indexOf(String(g.id)) >= 0; })) return false;
      return true;
    });
    var col = a.sortColumn === "create_time" || a.sortColumn === "site_name" ? a.sortColumn : "update_time";
    var dir = a.sortOrder === "asc" ? 1 : -1;
    hit = hit.slice().sort(function (x, y) {
      var xv = col === "site_name" ? String(x.siteName) : String(x[col] || "");
      var yv = col === "site_name" ? String(y.siteName) : String(y[col] || "");
      return xv === yv ? 0 : (xv > yv ? 1 : -1) * dir;
    });
    var size = Number(a.pageSize) || 16, cur = Number(a.pageNumber) || 1;
    return {
      records: hit.slice((cur - 1) * size, cur * size),
      total: hit.length, pageNumber: cur, pageSize: size,
    };
  }
  // 标签候选：与 siteTags.search 同形（records / total / current / hasNext）。
  function filterSiteTags(list, args) {
    var a = args || {};
    var key = String(a.text || "").trim().toLowerCase();
    var hit = (list || []).filter(function (t) { return !key || String(t.name).toLowerCase().indexOf(key) >= 0; });
    var size = Number(a.pageSize) || 20, cur = Number(a.pageNumber) || 1;
    return {
      records: hit.slice((cur - 1) * size, cur * size),
      total: hit.length, current: cur, hasNext: cur * size < hit.length,
    };
  }
  // 预览的 ui.call 信封：插件统一读 { ok:true, result }，缺了外壳就变成「加载失败」。
  function envelope(action, args) {
    var v;
    if (action === "siteNodes.children") v = siteChildrenOf(args && args.id);
    else if (action === "siteNodes.tree") v = siteTreeOf("0");
    else if (action === "siteNodes.path") v = sitePathOf(args && args.id);
    else if (action === "sites.list" && hostApi["__sites.rows"]) v = filterSiteRows(hostApi["__sites.rows"], args);
    else if (action === "siteTags.search" && hostApi["__sites.tags"]) v = filterSiteTags(hostApi["__sites.tags"], args);
    else {
      v = hostApi[action];
      if (typeof v === "function") v = v(args);
      if (v === undefined) {
        // 预览缺数据时记一行日志，便于用 err.mjs 查出这个视图到底要哪些 action。
        console.log("[fixture-missing] " + action + " " + JSON.stringify(args || null));
        v = {};
      }
    }
    return wrap(v);
  }
  var wrap = function (v) { return envelopeFlag ? { ok: true, result: v } : v; };
  // 少数插件的 ui.call 走 {ok, result} 信封（如 storage 的 wbi），预览按插件名补齐外壳。
  var envelopeFlag = ${JSON.stringify(envelope)};
  var api = {
    // 有的视图会订阅宿主事件（api.subscribe），预览里给个不触发的空实现。
    subscribe: function () { return function () {}; },
    unsubscribe: function () {},
    on: function () { return function () {}; },
    emit: function () {},
    call: function (action, args) {
      // 记最近的调用，排查「筛选/搜索参数到底传没传」时直接读 window.__previewCalls。
      (window.__previewCalls = window.__previewCalls || []).push({ action: action, args: args || null });
      if (window.__previewCalls.length > 20) window.__previewCalls.shift();
      // 列表按参数真过滤 + 真分页，否则筛选/搜索/翻页在预览里永远「没反应」。
      if (action === "tasks.list" && hostApi["__tasks.rows"]) {
        return Promise.resolve(envelopeFlag ? { ok: true, result: filterTaskRows(hostApi["__tasks.rows"], args) } : filterTaskRows(hostApi["__tasks.rows"], args));
      }
      if (action === "message.list" && hostApi["__message.rows"]) {
        return Promise.resolve(envelopeFlag ? { ok: true, result: filterMessageRows(hostApi["__message.rows"], args) } : filterMessageRows(hostApi["__message.rows"], args));
      }
      // sites 的目录树 / 列表 / 标签候选都由页面侧按参数现算（同属「函数过不了 JSON」的绕法）。
      if (hostApi["__sites.nodes"] && (action === "siteNodes.children" || action === "siteNodes.tree" || action === "siteNodes.path")) return Promise.resolve(envelope(action, args));
      if (hostApi["__sites.rows"] && action === "sites.list") return Promise.resolve(envelope(action, args));
      if (hostApi["__sites.tags"] && action === "siteTags.search") return Promise.resolve(envelope(action, args));
      var v = hostApi[action];
      if (typeof v === "function") v = v(args);
      if (v === undefined) {
        // 预览缺数据时记一行日志，便于用 err.mjs 查出这个视图到底要哪些 action。
        console.log("[fixture-missing] " + action + " " + JSON.stringify(args || null));
        v = {};
      }
      return Promise.resolve(envelopeFlag ? { ok: true, result: v } : v);
    },
  };
  var loader = window.__ModuleLoader__;
  var factory = loader && loader.modules && loader.modules[${JSON.stringify("dsh-workbench-" + plugin)}] ||
    (loader && loader.modules && Object.values(loader.modules)[0]);
  if (!factory) { document.getElementById("stage").textContent = "模块没有注册：找不到 loader 工厂"; return; }
  factory(function (name) {
    if (name === "react") return React;
    if (name === "react-dom") return ReactDOM;
    if (name.indexOf("lucide-react") === 0) return { default: function I() { return null; } };
    throw new Error("预览未提供模块：" + name);
  });
  var addon = window.__ADDON__;
  if (!addon) { document.getElementById("stage").textContent = "registerAddon 没有被调用"; return; }
  var viewId = ${JSON.stringify(viewArg)};
  var view = (addon.views || []).filter(function (v) { return !viewId || v.id === viewId; })[0];
  if (!view) { document.getElementById("stage").textContent = "没有这个视图：" + viewId + "，可选 " + (addon.views || []).map(function (v) { return v.id; }).join(","); return; }
  // 形态：预览按宿主 view-outlet 的同一套规则裁决变体——width/height 参数就是「窗口尺寸」，
  // 谓词命中数（specificity）高者胜、同分后写者胜；插件只读 props.variant / props.display，
  // 不再自己监听尺寸（规则见 docs/specs/61 与 packages/addons/lib/display-variants.cjs）。
  var variant = ${JSON.stringify(variant || "")};
  var forced = variant === "narrow" || variant === "compact" || variant === "mid" ? variant : "";
  var display = {
    width: ${width || 0} || window.innerWidth,
    height: ${height || 0} || window.innerHeight,
    aspect: 0, orientation: "portrait",
    pointer: forced === "narrow" || forced === "compact" ? "coarse" : "fine",
    hover: forced !== "narrow" && forced !== "compact", platform: "web",
    safe: { top: 0, right: 0, bottom: 0, left: 0 },
  };
  display.aspect = Math.round((display.width / (display.height || 1)) * 100) / 100;
  display.orientation = display.width > display.height ? "landscape" : display.width < display.height ? "portrait" : "square";
  function hitLeaf(when, box) {
    var keys = Object.keys(when || {});
    var score = 0;
    for (var i = 0; i < keys.length; i += 1) {
      var k = keys[i];
      var v = when[k];
      if (k === "all" || k === "any") {
        var sub = (Array.isArray(v) ? v : []).map(function (x) { return hitLeaf(x, box); });
        if (k === "all") {
          if (sub.some(function (x) { return x < 0; })) return -1;
          score += sub.reduce(function (a, b) { return a + b; }, 0);
        } else {
          var best = sub.reduce(function (a, b) { return b > a ? b : a; }, -1);
          if (best < 0) return -1;
          score += best;
        }
        continue;
      }
      var ok = true;
      if (k === "minWidth") ok = box.width >= v;
      else if (k === "maxWidth") ok = box.width <= v;
      else if (k === "minHeight") ok = box.height >= v;
      else if (k === "maxHeight") ok = box.height <= v;
      else if (k === "minAspect") ok = box.aspect >= v;
      else if (k === "maxAspect") ok = box.aspect <= v;
      else if (k === "orientation" || k === "pointer" || k === "hover" || k === "platform") ok = box[k] === v;
      else ok = false;
      if (!ok) return -1;
      score += 1;
    }
    return score;
  }
  function pickVariant(v, box) {
    var list = v.display || [];
    var best = null;
    for (var i = 0; i < list.length; i += 1) {
      var when = list[i].when;
      if (!when) continue;
      if (forced && list[i].id !== forced && list[i].variant !== forced) continue;
      var score = hitLeaf(when, box);
      if (score < 0) continue;
      if (!best || score >= best.score) best = { score: score, item: list[i] };
    }
    if (forced && !best) {
      for (var j = 0; j < list.length; j += 1) if (list[j].id === forced || list[j].variant === forced) best = { score: 0, item: list[j] };
    }
    return best ? best.item : null;
  }
  // 宽度阶梯：宿主把 data-wb-lt600 这类「存在即窄」的属性写到 <html> 与视图根上，
  // 插件的窄档 CSS 全靠它们。预览也要写同一份，否则窄档样式在预览里整个不生效。
  var LT_BREAKS = [420, 480, 600, 640, 720, 760, 860, 900, 1024, 1100, 1180, 1440];
  function writeFacts(node) {
    if (!node || !node.dataset) return;
    if (!display) return;
    node.dataset.wbPointer = display.pointer;
    node.dataset.wbHover = display.hover ? "hover" : "none";
    node.dataset.wbW = String(display.width);
    node.dataset.wbOrient = display.orientation;
    if (display.width < 760) node.dataset.wbCompact = ""; else delete node.dataset.wbCompact;
    LT_BREAKS.forEach(function (br) {
      if (display.width < br) node.dataset["wbLt" + br] = ""; else delete node.dataset["wbLt" + br];
    });
  }
  writeFacts(document.documentElement);
  var props = {
    React: React, ReactDOM: ReactDOM, h: React.createElement, api: api, lang: ${JSON.stringify(lang)},
    active: true, theme: ${JSON.stringify(theme)},
  };
  var picked = pickVariant(view, display);
  var Component = picked && picked.component ? picked.component : view.component;
  props.variant = picked ? picked.variant || picked.id : "";
  props.display = display;
  // 套一层宿主外壳（.wb-root > .wb-immersive > .wb-immersive-main > .wb-inner），
  // 这样截到的是带页面内边距的真实效果，而不是贴边渲染的假象。
  var frame = React.createElement(
    "div",
    { className: "wb-root" },
    React.createElement(
      "div",
      { className: "wb-immersive" },
      // 顶栏带宿主「返回首页」按钮：窄屏应只留箭头（.wb-back-label 隐藏），用来截图核对。
      React.createElement(
        "div",
        { className: "wb-immersive-bar" },
        React.createElement(
          "button",
          { type: "button", className: "wb-back", "aria-label": "返回首页", title: "返回首页" },
          React.createElement("span", { className: "wb-back-icon", "aria-hidden": "true" }, "←"),
          React.createElement("span", { className: "wb-back-label" }, "返回首页"),
        ),
      ),
      React.createElement(
        "div",
        { className: "wb-immersive-main" },
        React.createElement("div", { className: "wb-inner wb-wide" }, React.createElement(Component, props)),
      ),
    ),
  );
  var root = ReactDOM.createRoot(document.getElementById("stage"));
  root.render(frame);
  // 视图根也要带同一份事实：弹层之外的选择器常写到 .wb-root 上。
  writeFacts(document.querySelector(".wb-root"));
  // ?click=<按钮文字>：挂载后自动点一次，方便无头截图核对弹窗/展开态（Chrome --screenshot 不能交互）。
  var wants = new URLSearchParams(location.search).get("click");
  if (wants) {
    // 数据是异步来的：600ms 时列表往往还没挂上，这里轮询到出现或超时（10s）为止，
    // 否则无头截图只能拍到首屏，详情/新建这类「点一下才出现」的形态永远截不到。
    var tries = 0;
    var timer = setInterval(function () {
      tries += 1;
      var nodes = Array.prototype.slice.call(document.querySelectorAll("button,[role=button],a"));
      var hit = nodes.filter(function (n) { return (n.textContent || "").trim().indexOf(wants) >= 0; })[0];
      if (hit) { clearInterval(timer); hit.click(); return; }
      if (tries >= 25) { clearInterval(timer); console.log("[preview] 没找到要点击的按钮：" + wants); }
    }, 400);
  }
})();
</script>
</body></html>`;

const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname === "/plugin.js") {
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(bundle);
    return;
  }
  if (url.pathname === "/shared.js") {
    // 共享层垫片：真宿主的 window.__WB_SHARED__ 由 packages/shell/client/host/shared-runtime.cjs 挂，
    // 预览这里直接把它 bundle 成 IIFE 跑一遍——两边同一份清单，不会出现「预览能跑真宿主缺模块」。
    const out = await build({
      stdin: {
        contents: 'import runtime from "./packages/shell/client/host/shared-runtime.cjs"; runtime.install();',
        resolveDir: ROOT,
        loader: "js",
      },
      bundle: true,
      write: false,
      format: "iife",
      platform: "browser",
      define: { "process.env.NODE_ENV": '"development"' },
      // 共享控件里的 require("react") 必须落到预览页那份 React 上：真宿主走 DSH 共享模块表，
      // 预览页把 react 放在 window 上。这里不能让它各自打包一份，否则共享组件与插件视图
      // 拿到两个 React 实例，hooks 直接抛错、页面空白。
      plugins: [{
        name: "preview-react-global",
        setup(b) {
          b.onResolve({ filter: /^react(-dom)?(\/.*)?$/ }, (a) => ({ path: a.path, namespace: "preview-react" }));
          b.onLoad({ filter: /.*/, namespace: "preview-react" }, (a) => {
            const src =
              a.path === "react" ? "module.exports = window.React;"
              : a.path === "react-dom" ? "module.exports = window.ReactDOM;"
              : a.path === "react-dom/client" ? "module.exports = window.ReactDOMClient || window.ReactDOM;"
              : a.path === "react/jsx-runtime" ? "module.exports = { jsx: window.React.createElement, jsxs: window.React.createElement, Fragment: window.React.Fragment };"
              : "module.exports = {};";
            return { contents: src, loader: "js" };
          });
        },
      }],
    });
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(out.outputFiles[0].text);
    return;
  }
  if (url.pathname === "/react.js") {
    const out = await build({
      stdin: {
        contents: `import React from "react"; import ReactDOM from "react-dom/client"; window.React = React; window.ReactDOM = ReactDOM;`,
        resolveDir: ROOT,
        loader: "js",
      },
      bundle: true,
      write: false,
      format: "iife",
      platform: "browser",
      define: { "process.env.NODE_ENV": '"development"' },
    });
    res.writeHead(200, { "content-type": "text/javascript; charset=utf-8" });
    res.end(out.outputFiles[0].text);
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  const w = Number(url.searchParams.get("w")) || 0;
  const h = Number(url.searchParams.get("h")) || 0;
  // ?variant=<变体 id> 强制指定形态（用于单独核对某一档）；不给就按 w/h 走宿主同一套变体裁决。
  const asked = String(url.searchParams.get("variant") || "");
  const variant = asked === "default" ? "" : asked;
  res.end(page(url.searchParams.get("theme") === "dark" ? "dark" : "light", url.searchParams.get("lang") === "en" ? "en" : "zh", w, h, variant));
});

server.listen(portArg, () => {
  console.log(`preview http://127.0.0.1:${portArg}/?theme=light  view=${viewArg || "全部"}`);
});
