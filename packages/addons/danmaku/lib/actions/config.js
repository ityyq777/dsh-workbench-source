"use strict";
// 配置 action 的兼容层（deprecated，保留一个版本）：真正读写由宿主统一配置中心负责
// （wb.configCenter*，按 domain 隔离），这里只保留旧 action 名转调宿主，并把快照翻译成
// 旧形状，旧客户端与旧提示词因此继续可用。
// 新代码请直接用 wb.configCenterGet / wb.configCenterSet / wb.configCenterScheme*。

import { DOMAIN, GROUPS, ITEMS, SCHEMA_VERSION, callConfigCenter, configValues, loadConfig, publicItem } from "../config.js";

/** 兼容 action 的 description 前缀：agent 看到就能改用宿主同名能力。 */
const DEPRECATED = "（已由宿主配置中心接管，保留一个版本）";

function schemeOf(snapshot) {
  const id = snapshot && snapshot.activeSchemeId;
  if (!id) return null;
  const found = (snapshot.schemes || []).filter((scheme) => scheme.id === id)[0];
  return found ? { id: found.id, name: found.name, rev: found.rev, updatedAt: found.updatedAt } : { id: id };
}

/** 宿主快照 → 旧 configGet 形状（groups/items/warnings 用旧字段名，值取本插件缓存）。 */
function legacyState(snapshot) {
  const state = loadConfig();
  return Object.assign({}, snapshot || {}, {
    domain: DOMAIN,
    schemaVersion: SCHEMA_VERSION,
    host: true,
    groups: GROUPS,
    items: ITEMS.map(publicItem),
    values: state.values,
    overrides: (snapshot && snapshot.overrides) || {},
    warnings: state.warnings.map((warning) => (typeof warning === "string" ? warning : warning.message || warning.code || "")),
    scheme: schemeOf(snapshot),
    schemes: (snapshot && snapshot.schemes) || [],
  });
}

function hostGet() {
  return callConfigCenter("wb.configCenterGet");
}

export function registerConfigActions(api, deps) {
  api.action("danmaku.configGet", {
    description:
      DEPRECATED + "读取弹幕配置；等价 wb.configCenterGet（声明、当前生效值、默认值、覆盖项与方案列表），这里额外保留旧形状的 groups/items/warnings",
    input: { type: "object", properties: {}, additionalProperties: false },
    execute: async () => legacyState(await hostGet()),
    render: (r) => `弹幕配置 ${Object.keys(r.values).length} 项，覆盖 ${Object.keys(r.overrides).length} 项`,
  });

  api.action("danmaku.configSet", {
    description: DEPRECATED + "保存一项或多项弹幕配置；等价 wb.configCenterSet（整批原子，按声明校验），写入后立即影响调度节奏与显示层",
    input: {
      type: "object",
      properties: {
        values: { type: "object", description: '要写入的配置项，如 {"intervalMs": 1200, "surface": "both"}' },
      },
      required: ["values"],
      additionalProperties: false,
    },
    execute: async (args) => {
      const snapshot = await callConfigCenter("wb.configCenterSet", { values: (args && args.values) || {} });
      const state = loadConfig();
      return {
        changed: (snapshot.changed || []).map((entry) => entry.key),
        values: state.values,
        overrides: state.overrides,
      };
    },
    render: (r) => (r.changed.length ? `已更新配置：${r.changed.join("、")}` : "配置没有变化"),
  });

  api.action("danmaku.configReset", {
    description: DEPRECATED + "删除配置覆盖项、回到声明默认值；等价 wb.configCenterReset（keys 对应旧参数 ids，为空表示全部重置）",
    input: {
      type: "object",
      properties: {
        ids: { type: "array", items: { type: "string" }, description: "要恢复默认的配置项 id 列表" },
      },
      additionalProperties: false,
    },
    execute: async (args) => {
      const keys = Array.isArray(args && args.ids) && args.ids.length ? args.ids : undefined;
      await callConfigCenter("wb.configCenterReset", keys ? { keys: keys } : {});
      const state = loadConfig();
      return { values: state.values, overrides: state.overrides };
    },
    render: () => "弹幕配置已恢复默认",
  });

  api.action("danmaku.configSchemeCreate", {
    description: DEPRECATED + "新建配置方案并立即启用；等价 wb.configCenterSchemeCreate（from=current 复制当前值，from=default 从声明默认值开始）",
    input: {
      type: "object",
      properties: { name: { type: "string", description: "方案名称，1–64 个字符" }, from: { type: "string", enum: ["current", "default"] } },
      required: ["name"],
      additionalProperties: false,
    },
    execute: async (args) => {
      const snapshot = await callConfigCenter("wb.configCenterSchemeCreate", { name: args.name, from: args.from });
      return { state: legacyState(snapshot) };
    },
    render: (r) => `已新建并启用配置方案：${r.state.scheme ? r.state.scheme.name : ""}`,
  });

  api.action("danmaku.configSchemeRename", {
    description: DEPRECATED + "重命名配置方案；等价 wb.configCenterSchemeRename",
    input: {
      type: "object",
      properties: { id: { type: "string" }, name: { type: "string" } },
      required: ["id", "name"],
      additionalProperties: false,
    },
    execute: async (args) => {
      const snapshot = await callConfigCenter("wb.configCenterSchemeRename", { id: args.id, name: args.name });
      return { state: legacyState(snapshot) };
    },
    render: (r) => `配置方案已改名：${r.state.scheme ? r.state.scheme.name : ""}`,
  });

  api.action("danmaku.configSchemeDelete", {
    description: DEPRECATED + "删除配置方案；等价 wb.configCenterSchemeDelete（删掉当前方案后回到声明默认值）",
    input: { type: "object", properties: { id: { type: "string" } }, required: ["id"], additionalProperties: false },
    execute: async (args) => {
      const snapshot = await callConfigCenter("wb.configCenterSchemeDelete", { id: args.id });
      return { state: legacyState(snapshot) };
    },
    render: () => "配置方案已删除",
  });

  api.action("danmaku.configSchemeActivate", {
    description: DEPRECATED + "切换当前生效的配置方案；等价 wb.configCenterSchemeActivate（id 传空表示不使用方案、回到声明默认值）",
    input: { type: "object", properties: { id: { type: "string" } }, additionalProperties: false },
    execute: async (args) => {
      const id = args && args.id ? String(args.id) : null;
      const snapshot = await callConfigCenter("wb.configCenterSchemeActivate", { id: id });
      return { state: legacyState(snapshot), id: snapshot.activeSchemeId };
    },
    render: (r) => (r.id ? "已切换配置方案" : "已改为不使用方案（插件默认配置）"),
  });

  api.action("danmaku.theme", {
    description: "由界面层上报当前 DSH 主题色，桌面透明窗据此换色；不写库",
    input: {
      type: "object",
      properties: {
        colors: {
          type: "object",
          description: "形如 {fg,bg,border,accent,ok,warn,danger,dark} 的 CSS 颜色",
          additionalProperties: true,
        },
      },
      required: ["colors"],
      additionalProperties: false,
    },
    execute: (args) => {
      const colors = args.colors && typeof args.colors === "object" ? args.colors : {};
      deps.desktop.theme(colors);
      return { synced: deps.desktop.status().themeSynced };
    },
    render: (r) => (r.synced ? "桌面主题已同步" : "桌面层尚未启动，主题已缓存"),
  });

  api.action("danmaku.desktop", {
    description: "桌面弹幕层控制：status 查询状态，restart 重启，stop 本次停止，resume 恢复",
    input: {
      type: "object",
      properties: {
        op: {
          type: "string",
          enum: ["status", "restart", "stop", "resume"],
          description: "操作；默认 status",
        },
      },
      additionalProperties: false,
    },
    execute: (args) => {
      const op = args.op || "status";
      if (op === "restart") deps.desktop.restart();
      else if (op === "stop") deps.desktop.suppress();
      else if (op === "resume") deps.desktop.resume();
      return deps.desktop.status();
    },
    render: (r) => `桌面弹幕：${r.phase}`,
  });

  api.action("danmaku.status", {
    description: "弹幕运行状态：调度器节奏、下一个播放时间、启用条数与当前显示端",
    input: { type: "object", properties: {}, additionalProperties: false },
    execute: () => {
      const values = configValues();
      return Object.assign({ config: values }, deps.player.status(), { desktop: deps.desktop.status() });
    },
    render: (r) => `弹幕运行中 ${r.enabled} 条，间隔 ${r.intervalMs}ms`,
  });
}
