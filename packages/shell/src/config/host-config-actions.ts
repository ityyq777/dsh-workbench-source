/**
 * 统一配置中心的 action：宿主配置页与 agent 共用这一组入口。
 *
 * 与 `host-data.ts` 里 `wb.configGet/configSet/configReset` 的分工：
 * - `wb.config*` 只读写宿主自己的平台配置（审计、备份与云端显示偏好）；
 * - `wb.configCenter*` 读写各业务域声明的配置（本文件），按 domain 严格隔离。
 *
 * 方案本身按 domain 归属，跨域调用一律报错——宿主不做「顺手帮你改别人配置」。
 */
import type { ConfigCenter } from "./config-center.js";

const DOMAIN_KEY = {
  type: "string",
  minLength: 1,
  maxLength: 64,
  description: "业务域 id，如 wb-addon-tasks；必须是已在宿主登记配置声明的域",
};

const SCHEME_ID = { type: "string", minLength: 1, description: "配置方案 id，来自 wb.configCenterGet 的 schemes" };

/** 把配置中心的当前状态整理成配置页/agent 都够用的一份快照。 */
function snapshot(center: ConfigCenter, domain: string) {
  const decl = center.decl(domain);
  if (!decl) throw new Error("域 " + domain + " 没有声明配置：先用 registerDomain 提供 config");
  const active = center.activeScheme(domain);
  return {
    domain,
    declared: {
      groups: decl.groups,
      items: decl.items.map((item) => ({
        key: item.key,
        name: item.name,
        description: item.description ?? "",
        group: item.group,
        uiType: item.uiType,
        valueType: item.valueType,
        order: item.order ?? 0,
        default: item.default === undefined ? null : item.default,
        min: item.min ?? null,
        max: item.max ?? null,
        step: item.step ?? null,
        minLength: item.minLength ?? null,
        maxLength: item.maxLength ?? null,
        pattern: item.pattern ?? null,
        options: item.options ?? null,
        condition: item.condition ?? null,
      })),
      // 树形声明原样回带：agent 与配置页能直接读出作者写的层级与相对顺序；
      // 扁平声明（老插件、宿主偏好）为 null，按 groups/items + parent 读。
      nodes: decl.nodes ?? null,
      localOnly: decl.localOnly === true,
    },
    values: center.values(domain),
    defaults: center.defaults(domain),
    overrides: center.overrides(domain),
    activeSchemeId: active ? active.id : null,
    schemes: center.listSchemes(domain).map((scheme) => ({
      id: scheme.id,
      name: scheme.name,
      rev: scheme.rev,
      updatedAt: scheme.updatedAt,
      overrides: Object.keys(scheme.data),
      active: !!active && active.id === scheme.id,
    })),
  };
}

function brief(domain: string, center: ConfigCenter) {
  const decl = center.decl(domain)!;
  const active = center.activeScheme(domain);
  const overrides = center.overrides(domain);
  return {
    domain,
    itemCount: decl.items.length,
    groupCount: decl.groups.length,
    schemeCount: center.listSchemes(domain).length,
    activeSchemeId: active ? active.id : null,
    activeSchemeName: active ? active.name : null,
    overrideCount: Object.keys(overrides).length,
    localOnly: decl.localOnly === true,
  };
}

/** 统一配置中心的 action 表（宿主 wb 域）。 */
export function createHostConfigActions(center: ConfigCenter): Map<string, any> {
  function requireDomain(raw: unknown): string {
    const domain = String(raw ?? "").trim();
    if (!domain) throw new Error("缺少 domain");
    if (!center.has(domain)) {
      const known = center.domains();
      throw new Error("域 " + domain + " 没有声明配置" + (known.length ? "（已声明：" + known.join("、") + "）" : ""));
    }
    return domain;
  }

  const origins = ["ui", "plugin", "agent"];

  return new Map<string, any>([
    [
      "wb.configCenterDomains",
      {
        description:
          "列出所有在宿主登记了配置声明的业务域，以及各自的配置项数量、方案数量与当前生效方案。查看或修改某个域的配置前先用它确认域 id。",
        origins,
        input: { type: "object", properties: {} },
        examples: [{}],
        execute: () => ({ domains: center.domains().map((domain) => brief(domain, center)) }),
        render: (r: any) =>
          r.domains.length
            ? r.domains.map((d: any) => d.domain + "（" + d.itemCount + " 项、" + d.schemeCount + " 方案）").join("；")
            : "没有任何域声明配置",
      },
    ],
    [
      "wb.configCenterGet",
      {
        description:
          "读取某个业务域的配置：声明（分组与配置项、控件类型与取值范围、条件展示依赖 condition）、当前生效值、声明默认值、当前方案的覆盖项，以及该域的全部方案。条件不满足的项只是不展示，值仍在。只读。",
        origins,
        input: { type: "object", properties: { domain: DOMAIN_KEY }, required: ["domain"], additionalProperties: false },
        examples: [{ domain: "wb-addon-tasks" }],
        execute: (args: any) => snapshot(center, requireDomain(args && args.domain)),
        render: (r: any) =>
          r.domain + "：当前方案 " + (r.activeSchemeId ? r.activeSchemeId : "默认") + "，覆盖 " + Object.keys(r.overrides).length + " 项",
      },
    ],
    [
      "wb.configCenterSet",
      {
        description:
          "保存某个业务域的一项或多项配置（整批原子）。值会按声明里的控件类型与约束校验；没有当前方案时自动创建「本机配置」并激活。保存后只向该域推送一次配置变更事件。",
        origins,
        input: {
          type: "object",
          properties: {
            domain: DOMAIN_KEY,
            values: { type: "object", description: "配置项 key → 新值", additionalProperties: true },
          },
          required: ["domain", "values"],
          additionalProperties: false,
        },
        examples: [{ domain: "wb-addon-tasks", values: { listPageSize: 20 } }],
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          const result = center.set(domain, args && args.values);
          return { ...snapshot(center, domain), changed: result.changed };
        },
        render: (r: any) => "已保存 " + r.domain + "：" + r.changed.map((c: any) => c.key + "=" + JSON.stringify(c.value)).join("、"),
      },
    ],
    [
      "wb.configCenterReset",
      {
        description: "删除某个业务域当前方案里的配置覆盖项，回到声明默认值；不传 keys 时重置该域全部配置项。",
        origins,
        input: {
          type: "object",
          properties: { domain: DOMAIN_KEY, keys: { type: "array", items: { type: "string" }, description: "要重置的配置项 key" } },
          required: ["domain"],
          additionalProperties: false,
        },
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          const result = center.reset(domain, args && args.keys);
          return { ...snapshot(center, domain), reset: result.reset };
        },
        render: (r: any) => "已恢复 " + r.domain + " 默认：" + r.reset.join("、"),
      },
    ],
    [
      "wb.configCenterSchemeCreate",
      {
        description: "为某个业务域新建配置方案并激活。from=current 复制当前生效的覆盖项，default 从声明默认值开始。",
        origins,
        input: {
          type: "object",
          properties: {
            domain: DOMAIN_KEY,
            name: { type: "string", minLength: 1, maxLength: 100 },
            from: { type: "string", enum: ["current", "default"] },
          },
          required: ["domain", "name"],
          additionalProperties: false,
        },
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          const from = args && args.from === "default" ? "default" : "current";
          center.createScheme(domain, args && args.name, from as "current" | "default");
          return snapshot(center, domain);
        },
        render: (r: any) => r.domain + " 已新建并激活方案 " + r.activeSchemeId,
      },
    ],
    [
      "wb.configCenterSchemeRename",
      {
        description: "重命名某个业务域的配置方案。",
        origins,
        input: {
          type: "object",
          properties: { domain: DOMAIN_KEY, id: SCHEME_ID, name: { type: "string", minLength: 1, maxLength: 100 } },
          required: ["domain", "id", "name"],
          additionalProperties: false,
        },
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          center.renameScheme(domain, String(args.id), args.name);
          return snapshot(center, domain);
        },
        render: (r: any) => r.domain + " 方案已重命名",
      },
    ],
    [
      "wb.configCenterSchemeDelete",
      {
        description: "删除某个业务域的配置方案；删掉当前方案后该域回到声明默认值（不影响其他域）。",
        origins,
        input: {
          type: "object",
          properties: { domain: DOMAIN_KEY, id: SCHEME_ID },
          required: ["domain", "id"],
          additionalProperties: false,
        },
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          center.deleteScheme(domain, String(args.id));
          return snapshot(center, domain);
        },
        render: (r: any) => r.domain + " 方案已删除，当前方案 " + (r.activeSchemeId ?? "默认"),
      },
    ],
    [
      "wb.configCenterSchemeActivate",
      {
        description: "切换某个业务域当前生效的配置方案；id 传 null 或省略表示回到声明默认值。激活后只通知该域刷新。",
        origins,
        input: {
          type: "object",
          properties: { domain: DOMAIN_KEY, id: { type: ["string", "null"], description: "方案 id；null 表示回默认" } },
          required: ["domain"],
          additionalProperties: false,
        },
        execute: (args: any) => {
          const domain = requireDomain(args && args.domain);
          const id = args && args.id != null && args.id !== "" ? String(args.id) : null;
          center.activateScheme(domain, id);
          return snapshot(center, domain);
        },
        render: (r: any) => r.domain + " 已切换到方案 " + (r.activeSchemeId ?? "默认"),
      },
    ],
  ]);
}
