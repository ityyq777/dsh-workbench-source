/**
 * 消息插件回归测试（不启动 DSH）：
 * 域注册契约（sync 为空、不参与备份、配置声明交给宿主）、发送与校验、幂等去重、
 * 收件箱过滤与分页、标记已读、未读计数、统计口径、数据页只读查询、
 * 宿主统一配置中心的声明与兼容 action、Action 清单自证、保留期清理。
 */
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const home = mkdtempSync(join(tmpdir(), "wb-message-"));
process.env.WB_HOME = home;
const cleanups = [];
let host = null;

const fakeCtx = {
  webServer: { register: () => () => {} },
  tools: { register: () => {} },
  connection: { requestRejection: () => undefined },
  systemPrompt: { section: () => () => {}, getSectionOrder: () => 500 },
  commands: { register: () => () => {} },
  agents: { get: () => undefined },
  provide: (name, value) => { if (name === "workbench") host = value; },
  effect: (fn) => { const d = fn(); if (typeof d === "function") cleanups.push(d); },
};

function assert(cond, message) {
  if (!cond) throw new Error("断言失败：" + message);
}

async function call(action, args) {
  return host.invoke(action, args || {}, "agent");
}

async function expectFail(action, args, needle) {
  let error = null;
  try {
    await call(action, args);
  } catch (e) {
    error = e;
  }
  assert(error, action + " 应该报错");
  assert(String(error.message).includes(needle), action + " 报错文案应含「" + needle + "」，实际：" + error.message);
}

let failed = false;
try {
  const shell = await import("../../../packages/shell/lib/index.js");
  shell.apply(fakeCtx);
  if (!host) throw new Error("workbench service not provided");
  const message = await import("../../../packages/addons/message/lib/index.js");
  message.apply({ workbench: host, effect: fakeCtx.effect });

  // 1. 域注册契约：只有一张表、不参与同步与备份；配置声明交给宿主统一配置中心。
  const domains = host.listDomains();
  const domain = domains.find((d) => d.id === "wb-addon-message");
  assert(domain, "消息域应已注册");
  const pkg = JSON.parse(readFileSync(new URL("../../../packages/addons/message/package.json", import.meta.url), "utf8"));
  assert(domain.version === pkg.version, "域版本应与插件清单一致：" + pkg.version);
  assert(domain.tables.length === 1 && domain.tables[0] === "message", "只声明 message 一张表");
  assert(Array.isArray(domain.sync?.tables), "sync.tables 必须显式声明");
  assert(domain.sync.tables.length === 0, "配置由宿主负责同步，插件不再同步任何表");
  // 配置方案随宿主 wb-shell-config 伪域进备份，插件自身不再提供导入导出。
  assert(domain.backup.export === false && domain.backup.import === false, "插件不再自带导入导出");
  const hostConfig = domain.hostConfig;
  assert(hostConfig && hostConfig.declared === true, "配置声明应已登记到宿主配置中心");
  assert(hostConfig.groups === 10 && hostConfig.items === 15, "声明应含 10 组 15 项（含两个容器组下的子组与两组第三层），实际 " + hostConfig.groups + "/" + hostConfig.items);
  // 数据浏览已收敛到宿主统一「数据」页；配置页也已收敛到宿主设置里的「插件配置」。
  assert(domain.views.map((v) => v.id).join(",") === "stats,inbox", "视图顺序固定，配置页由宿主渲染");

  // 2. 发送：默认值、返回体与清单字段。
  const sent = (await call("message.send", { title: "备份完成", body: "导出 18 个域", level: "success", source: "host" })).result;
  assert(sent.deduped === false, "首次发送不应去重");
  assert(sent.message.title === "备份完成" && sent.message.level === "success", "标题/级别写入");
  assert(sent.message.audience === "all", "audience 默认 all");
  assert(sent.message.read === false && sent.message.readAt === null, "新消息未读");
  const firstId = sent.message.id;

  // 3. 校验：必填、枚举、长度。
  await expectFail("message.send", {}, "title 必填");
  await expectFail("message.send", { title: "   " }, "title 不能为空");
  await expectFail("message.send", { title: "x", level: "fatal" }, "level 只接受");
  await expectFail("message.send", { title: "x".repeat(121) }, "不能超过 120");
  await expectFail("message.send", { title: "x", audience: "nobody" }, "audience 只接受");
  await expectFail("message.send", { title: "x", meta: "y".repeat(2001) }, "不能超过 2000 字节");

  // 4. 幂等去重：同 dedupeKey 只保留一条。
  const d1 = (await call("message.send", { title: "同步失败", level: "error", dedupeKey: "sync-1" })).result;
  const d2 = (await call("message.send", { title: "同步失败（重试）", level: "error", dedupeKey: "sync-1" })).result;
  assert(d2.deduped === true, "同 dedupeKey 应命中已有");
  assert(d2.message.id === d1.message.id, "去重返回同一条");
  assert(d2.message.title === "同步失败", "去重不覆盖原标题");

  // 5. 收件箱：分页、未读过滤、级别/关键词/来源过滤。
  await call("message.send", { title: "磁盘告警", body: "剩余 5%", level: "warning", source: "sites" });
  await call("message.send", { title: "给 agent 的提示", level: "info", audience: "agent" });
  const all = (await call("message.list", { pageSize: 2 })).result;
  assert(all.total === 4, "应有 4 条消息，实际 " + all.total);
  assert(all.records.length === 2 && all.pageNumber === 1, "第一页取 2 条");
  assert(all.records[0].title === "给 agent 的提示", "按创建时间倒序");
  const page2 = (await call("message.list", { pageSize: 2, pageNumber: 2 })).result;
  assert(page2.records.length === 2 && page2.records[0].id !== all.records[0].id, "第二页不重复");
  assert((await call("message.list", { level: "warning" })).result.total === 1, "按级别过滤");
  assert((await call("message.list", { source: "sites" })).result.total === 1, "按来源过滤");
  assert((await call("message.list", { audience: "agent" })).result.total === 1, "按收件人过滤");
  assert((await call("message.list", { text: "磁盘" })).result.total === 1, "关键词命中标题");
  assert((await call("message.list", { text: "导出" })).result.total === 1, "关键词命中正文");

  // 6. 未读计数与标记已读。
  const unread0 = (await call("message.unreadCount", {})).result;
  assert(unread0.unread === 4, "初始 4 条未读，实际 " + unread0.unread);
  assert(unread0.latest && unread0.latest.title === "给 agent 的提示", "最新未读为最后一条");
  const marked = (await call("message.markRead", { ids: [firstId] })).result;
  assert(marked.updated === 1 && marked.unread === 3, "标记单条已读");
  const listed = (await call("message.list", { unreadOnly: true })).result;
  assert(listed.total === 3, "未读过滤应为 3 条");
  const markedAll = (await call("message.markRead", { all: true })).result;
  assert(markedAll.updated === 3 && markedAll.unread === 0, "全部标记已读");
  await expectFail("message.markRead", {}, "需要 ids、all:true 或 before");

  // 7. 统计口径：总量 = 未读 + 已读，趋势覆盖 days 天。
  const stats = (await call("message.stats", { days: 7 })).result;
  assert(stats.totals.total === 4, "统计总量 4");
  assert(stats.totals.unread === 0 && stats.totals.read === 4, "统计未读/已读");
  assert(stats.trend.length === 7, "趋势 7 天");
  assert(stats.trend[stats.trend.length - 1].count === 4, "今天桶应有 4 条");
  assert(stats.byLevel.find((x) => x.level === "error").total === 1, "级别分布含 error 1 条");
  assert(stats.bySource.find((x) => x.source === "sites").total === 1, "来源分布含 sites");
  assert(stats.oldestUnread === null, "全部已读后没有最早未读");

  // 8. 配置：声明交给宿主，旧 action 仍是可用兼容层。
  // 8.1 声明本身必须合法（宿主 register 在 setup 之前就校验过一遍，这里再自证一次）。
  const { configDecl } = await import("../../../packages/addons/message/lib/infra/config.js");
  const { normalizeConfigDecl } = await import("../../../packages/shell/lib/config/config-center.js");
  // 声明是一条 nodes 序列，宿主的注册与校验都会先归一化成 groups/items。
  const decl = normalizeConfigDecl("wb-addon-message", configDecl());
  assert(decl.groups.length === 10, "配置分组 10 个（提醒/显示两个容器下各带子组，另有「免打扰时段」「贴边与收起」两组第三层），实际 " + decl.groups.length);
  assert(decl.groups.filter((g) => !g.parent).length === 3, "顶层分组 3 个，实际 " + decl.groups.filter((g) => !g.parent).length);
  assert(decl.items.length === 15, "配置项 15 条，实际 " + decl.items.length);
  // 分组树逐组锁定：id、上级、直属项数。容器组只做导航，直属项一律 ≤3，第三层只有两组。
  const EXPECTED_GROUPS = [
    ["alert", "", 0],
    ["sound", "alert", 3],
    ["quiet", "alert", 2],
    ["quiet.window", "quiet", 2],
    ["display", "", 0],
    ["display.page", "display", 1],
    ["list", "display", 1],
    ["float", "display", 3],
    ["float.behavior", "float", 2],
    ["retention", "", 1],
  ];
  const actualGroups = decl.groups.map((g) => [g.key, g.parent || "", decl.items.filter((i) => i.group === g.key).length]);
  assert(JSON.stringify(actualGroups) === JSON.stringify(EXPECTED_GROUPS), "分组树不符：实际 " + JSON.stringify(actualGroups));
  const depthOf = (g) => (g.parent ? depthOf(decl.groups.find((x) => x.key === g.parent)) + 1 : 1);
  assert(Math.max(...decl.groups.map(depthOf)) === 3, "最深分层应为 3 层");
  const groupKeys = decl.groups.map((g) => g.key);
  const UI_TYPES = ["switch", "slider", "input", "textarea", "select", "multiselect", "modules"];
  const VALUE_TYPES = ["boolean", "number", "string", "string[]"];
  for (const item of decl.items) {
    assert(item.key && item.name, "配置项必须有 key/name：" + item.key);
    assert(groupKeys.indexOf(item.group) >= 0, "配置项分组必须已声明：" + item.key + " → " + item.group);
    assert(UI_TYPES.indexOf(item.uiType) >= 0, "uiType 非法：" + item.key + " → " + item.uiType);
    assert(VALUE_TYPES.indexOf(item.valueType) >= 0, "valueType 非法：" + item.key + " → " + item.valueType);
    if (item.uiType === "switch") {
      assert(item.valueType === "boolean" && typeof item.default === "boolean", "switch 必须是 boolean：" + item.key);
    }
    if (item.uiType === "slider") {
      assert(item.valueType === "number" && Number.isInteger(item.default), "slider 必须是整数 number：" + item.key);
    }
    if (item.uiType === "select") {
      assert(Array.isArray(item.options) && item.options.length > 0, "枚举项必须有 options：" + item.key);
      const hasDefault = item.options.some((o) => JSON.stringify(o.value) === JSON.stringify(item.default));
      assert(hasDefault, "默认值必须落在 options 里：" + item.key);
    }
    if (item.uiType === "multiselect") {
      assert(Array.isArray(item.options) && item.options.length > 0, "多选项必须有 options：" + item.key);
      for (const picked of item.default) {
        const known = item.options.some((o) => JSON.stringify(o.value) === JSON.stringify(picked));
        assert(known, "多选默认值必须落在 options 里：" + item.key + " → " + picked);
      }
    }
    if (item.valueType === "number") {
      assert(typeof item.default === "number" && Number.isFinite(item.default), "数值项默认值必须是数字：" + item.key);
    }
    if (item.valueType === "string[]") {
      assert(Array.isArray(item.default), "字符串数组项默认值必须是数组：" + item.key);
    }
  }
  // 宿主对 slider 一律取整，音量 0.4 只能声明成 input + step 0.1。
  const volumeDecl = decl.items.find((i) => i.key === "sound.volume");
  assert(volumeDecl.valueType === "number" && volumeDecl.uiType !== "slider", "音量不能被声明成 slider（会被取整）");
  assert(volumeDecl.default === 0.4 && volumeDecl.step === 0.1, "音量应保留 0.4 与 0.1 步长");

  // 8.2 不再建旧表：方案表由宿主 host_config_scheme 承载。
  const legacyTable = host.db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='message_config_scheme'").get();
  assert(!legacyTable, "不应再创建 message_config_scheme");

  // 8.3 配置读写直接走宿主 wb.configCenter*（插件侧 message.config* 兼容 action 已下线）。
  const cfg = (await call("wb.configCenterGet", { domain: "wb-addon-message" })).result;
  assert(cfg.domain === "wb-addon-message", "宿主应返回完整域 id，实际 " + cfg.domain);
  assert(cfg.declared.items.length === 15, "宿主持有的声明应含 15 项");
  assert(cfg.declared.groups.length === 10, "宿主持有的声明应含 10 组");
  assert(cfg.declared.groups.some((g) => g.key === "sound" && g.parent === "alert"), "宿主持有的声明应保留子组层级");
  assert(cfg.declared.groups.some((g) => g.key === "float.behavior" && g.parent === "float"), "宿主持有的声明应保留第三层子组");
  assert(cfg.values["sound.enabled"] === true, "提示音默认开");
  assert(cfg.values["retention.readDays"] === 30, "已读保留默认 30 天");
  assert(cfg.values["float.enabled"] === true, "悬浮入口默认开");
  assert(cfg.values["float.position"] === "bottom-right", "悬浮入口默认右下角");
  assert(cfg.values["float.customPos"] === "", "自定义位置默认空（走默认角）");
  assert(cfg.values["float.idleSeconds"] === 3, "空闲收起默认 3 秒");
  assert(cfg.values["float.edgeSnap"] === true, "贴边收起默认开");
  assert(cfg.activeSchemeId === null && cfg.schemes.length === 0, "初始没有配置方案");

  // 8.4 写入：没有方案时宿主自动建「本机配置」并激活。
  const set = (await call("wb.configCenterSet", { domain: "wb-addon-message", values: { "sound.enabled": false } })).result;
  assert(set.values["sound.enabled"] === false, "写入后回读为 false");
  assert(set.overrides["sound.enabled"] === false, "overrides 记录覆盖项");
  assert(Array.isArray(set.changed) && set.changed.some((c) => c.key === "sound.enabled"), "changed 报告改动项");
  assert(set.activeSchemeId && set.schemes.length === 1, "首次写入自动建「本机配置」");
  await expectFail("wb.configCenterSet", { domain: "wb-addon-message", values: { "quiet.from": "25:99" } }, "quiet.from");
  await expectFail("wb.configCenterSet", { domain: "wb-addon-message", values: { "sound.volume": 2 } }, "sound.volume");
  await expectFail("wb.configCenterSet", { domain: "wb-addon-message", values: { "nope.x": 1 } }, "未知配置项");
  await expectFail("wb.configCenterSet", { domain: "wb-addon-message", values: {} }, "没有要保存的配置项");

  // 8.5 方案管理仍是同一套语义（全部在宿主配置中心完成）。
  const created = (await call("wb.configCenterSchemeCreate", { domain: "wb-addon-message", name: "测试方案", from: "current" })).result;
  assert(created.activeSchemeId && created.schemes.length === 2, "新建方案后共 2 个方案");
  const createdId = created.activeSchemeId;
  const renamed = (await call("wb.configCenterSchemeRename", { domain: "wb-addon-message", id: createdId, name: "改名方案" })).result;
  assert(renamed.schemes.find((s) => s.id === createdId).name === "改名方案", "方案改名生效");
  await call("wb.configCenterSet", { domain: "wb-addon-message", values: { "float.position": "bottom-left" } });
  const reset = (await call("wb.configCenterReset", { domain: "wb-addon-message" })).result;
  assert(reset.values["float.position"] === "bottom-right", "恢复默认后回到右下角");
  assert(!("float.position" in reset.overrides), "恢复默认后不再有覆盖项");
  const backToDefault = (await call("wb.configCenterSchemeActivate", { domain: "wb-addon-message", id: "" })).result;
  assert(backToDefault.activeSchemeId === null, "id 传空回到默认配置");
  const deleted = (await call("wb.configCenterSchemeDelete", { domain: "wb-addon-message", id: createdId })).result;
  assert(deleted.schemes.every((s) => s.id !== createdId), "删除后方案不再出现");
  assert(deleted.schemes.length === 1, "只剩自动创建的「本机配置」");

  // 9. 保留期清理：已读且早于 readDays 的消息在下次发送时被物理删除。
  await call("wb.configCenterSet", { domain: "wb-addon-message", values: { "retention.readDays": 7 } });
  const db = host.db;
  const old = (await call("message.send", { title: "很久以前的已读" })).result.message;
  await call("message.markRead", { ids: [old.id] });
  db.prepare("UPDATE message SET read_at=? WHERE id=?").run(Date.now() - 8 * 86400000, old.id);
  const afterSend = (await call("message.send", { title: "触发清理" })).result;
  assert(afterSend.pruned >= 1, "应清理至少 1 条过期已读，实际 " + afterSend.pruned);
  const ids = (await call("message.list", { pageSize: 100 })).result.records.map((m) => m.id);
  assert(ids.indexOf(old.id) < 0, "过期已读消息应被物理删除");
  assert(ids.indexOf(firstId) >= 0, "未过期已读消息保留");

  // 10. 插件自带数据页已下线：数据浏览走宿主统一「数据」页（白名单来自 message 的表声明）。
  await expectFail("message.dataTables", {}, "没有业务插件注册 action");
  await expectFail("message.dataQuery", { table: "message" }, "没有业务插件注册 action");

  // 11. Action 清单来自宿主注册表（插件不再自带 actionSchema 副本）；旧配置 action 已下线。
  const schema = (await host.invoke("actions.list", { detail: true, domain: "wb-addon-message" }, "ui")).result;
  const names = (schema.actions || []).map((a) => a.name);
  for (const name of ["message.send", "message.list", "message.unreadCount", "message.markRead", "message.stats"]) {
    assert(names.indexOf(name) >= 0, "actions.list 应包含 " + name);
  }
  assert(names.indexOf("message.actionSchema") < 0, "插件不应再注册 actionSchema 副本");
  for (const name of ["message.configGet", "message.configSet", "message.configReset", "message.configSchemeCreate", "message.configSchemeRename", "message.configSchemeDelete", "message.configSchemeActivate"]) {
    assert(names.indexOf(name) < 0, "旧配置兼容 action 应已下线：" + name);
  }

  // 12. 子插件调用路径：host.invoke 与 UI 来源同样可用（解耦只靠 action 契约）。
  const viaUi = await host.invoke("message.send", { title: "来自子插件", source: "tasks" }, "ui");
  assert(viaUi.result.message.source === "tasks", "跨插件调用可写入来源");

  console.log("MESSAGE TEST PASS");
  console.log(JSON.stringify({ total: (await call("message.list", {})).result.total, domains: domains.length }, null, 2));
} catch (e) {
  failed = true;
  console.error("MESSAGE TEST FAIL:", e && e.message);
  if (e && e.stack) console.error(e.stack);
} finally {
  for (const fn of cleanups) {
    try {
      fn();
    } catch {
      /* ignore */
    }
  }
  rmSync(home, { recursive: true, force: true });
}
if (failed) process.exit(1);
