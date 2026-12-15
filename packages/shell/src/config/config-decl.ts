/**
 * 配置声明的纯声明处理：树展开、注册期校验、单值强制。
 *
 * 负责什么：
 * - 把作者写的 `nodes` 树深度优先展开成扁平索引（分组、配置项，以及推导出的
 *   parent / group / order），运行期只认扁平索引；
 * - 注册阶段校验声明本身（key 唯一、层级不成环、默认值合法、条件声明合法）；
 * - 按 valueType 与控件约束强制单个值，写入口与默认值共用同一套口径。
 *
 * 不负责什么：不碰数据库、不持有运行期状态、不读写配置方案表、不发变更通知。
 * 方案存储、当前方案指针、变更广播都在 config-center.ts。这里全是纯函数，
 * 不依赖闭包，可以脱离宿主单独单测。
 */
import type { DomainConfigDecl, DomainConfigGroupDecl, DomainConfigItemDecl, DomainConfigNodeDecl } from "@wb/sdk";
import { validateConfigConditions } from "./config-condition.js";

export function fail(message: string): never {
  throw new Error(message);
}

/** 归一化后的声明：扁平索引（配置值、方案表、页面渲染都用它）+ 作者写的树（快照给 agent 看）。 */
export interface NormalizedConfigDecl {
  groups: DomainConfigGroupDecl[];
  items: DomainConfigItemDecl[];
  /** 作者写的配置树，快照原样回带 */
  nodes: DomainConfigNodeDecl[];
  defaultScheme?: DomainConfigDecl["defaultScheme"];
  localOnly?: boolean;
}

/**
 * 把配置树展开成扁平索引，并推导 parent / group / order。
 *
 * 声明只有一种写法：分组带 `children`，子分组与配置项按作者顺序混排，深度不限。
 * 宿主只在这里做一次深度优先展开：访问序号写进 order（同一父级下分组卡片与配置行据此交错），
 * 上级分组写进子分组的 `parent` 与配置项的 `group`。展开后运行期只认扁平索引，
 * 读值、方案表、页面渲染都不再碰这棵树。
 */
export function normalizeConfigDecl(
  domain: string,
  decl: DomainConfigDecl,
): NormalizedConfigDecl {
  if (!decl || typeof decl !== "object") fail("配置声明必须是对象：" + domain);
  if ((decl as { groups?: unknown }).groups !== undefined || (decl as { items?: unknown }).items !== undefined) {
    fail("配置声明不再支持 groups / items，请改用 nodes 树形结构：" + domain);
  }
  if (!Array.isArray(decl.nodes)) fail("配置声明缺少 nodes（配置树）：" + domain);
  const groups: DomainConfigGroupDecl[] = [];
  const items: DomainConfigItemDecl[] = [];
  let order = 0;
  const walk = (list: DomainConfigNodeDecl[], parentKey: string, trail: string) => {
    if (!Array.isArray(list)) fail("配置节点的 children 必须是数组：" + domain + " / " + (parentKey || "根"));
    list.forEach((node, index) => {
      const at = trail + "[" + index + "]";
      if (!node || typeof node !== "object") fail("配置节点必须是对象：" + domain + " / " + at);
      const kind = String((node as { kind?: unknown }).kind ?? "");
      const rest = { ...(node as any) };
      delete rest.kind;
      if (Object.prototype.hasOwnProperty.call(rest, "children")) {
        if (kind !== "group") fail("配置项不能有 children：" + domain + " / " + at);
        delete rest.children;
      }
      if (kind === "group") {
        if (Object.prototype.hasOwnProperty.call(rest, "parent")) fail("配置分组不要写 parent，层级由 children 决定：" + domain + " / " + at);
        if (Object.prototype.hasOwnProperty.call(rest, "order")) fail("配置分组不要写 order，顺序由声明位置决定：" + domain + " / " + at);
        const key = String(rest.key ?? "");
        groups.push({ ...rest, parent: parentKey || undefined, order: order++ });
        walk((node as { children?: DomainConfigNodeDecl[] }).children ?? [], key, at);
        return;
      }
      if (kind === "item") {
        if (Object.prototype.hasOwnProperty.call(rest, "group")) fail("配置项不要写 group，归属由 children 位置决定：" + domain + " / " + at);
        if (Object.prototype.hasOwnProperty.call(rest, "order")) fail("配置项不要写 order，顺序由声明位置决定：" + domain + " / " + at);
        items.push({ ...rest, group: parentKey || undefined, order: order++ });
        return;
      }
      fail("配置节点缺少 kind（group 或 item）：" + domain + " / " + at);
    });
  };
  walk(decl.nodes, "", "");
  return { groups, items, nodes: decl.nodes, defaultScheme: decl.defaultScheme, localOnly: decl.localOnly };
}

/** 校验一份声明；非法声明在注册阶段就失败，而不是等到配置页渲染时。 */
export function validateConfigDecl(domain: string, decl: DomainConfigDecl): void {
  if (!decl || typeof decl !== "object") fail("配置声明必须是对象：" + domain);
  const normalized = normalizeConfigDecl(domain, decl);
  const groups = normalized.groups;
  const items = normalized.items;
  if (!items.length) fail("配置声明没有任何配置项：" + domain);
  const groupKeys = new Set<string>();
  for (const group of groups) {
    const key = String(group?.key ?? "").trim();
    if (!key) fail("配置分组缺少 key：" + domain);
    if (groupKeys.has(key)) fail("配置分组 key 重复：" + domain + " / " + key);
    groupKeys.add(key);
  }
  // 层级：parent 必须指向本域另一个分组，且不能被自身或后代指回来。深度不设上限，
  // 但环会让配置页的树构建与面包屑在渲染期打转，所以必须在注册阶段就拒绝。
  const parentOf = new Map<string, string>();
  for (const group of groups) {
    const key = String(group?.key ?? "").trim();
    const parent = String(group?.parent ?? "").trim();
    if (!parent) continue;
    if (parent === key) fail("配置分组的上级不能是自身：" + domain + " / " + key);
    if (!groupKeys.has(parent)) fail("配置分组的上级不存在：" + domain + " / " + key + " -> " + parent);
    parentOf.set(key, parent);
  }
  for (const key of groupKeys) {
    const trail = new Set<string>();
    let cursor: string | undefined = key;
    while (cursor) {
      if (trail.has(cursor)) fail("配置分组出现环：" + domain + " / " + key);
      trail.add(cursor);
      cursor = parentOf.get(cursor);
    }
  }
  const seen = new Set<string>();
  for (const item of items) {
    const key = String(item?.key ?? "").trim();
    if (!key) fail("配置项缺少 key：" + domain);
    if (seen.has(key)) fail("配置项 key 重复：" + domain + " / " + key);
    seen.add(key);
    if (!String(item.name ?? "").trim()) fail("配置项缺少名称：" + domain + " / " + key);
    // 根层配置项没有归属：页面收进合成叶「其它」，这里不当作非法。
    if (item.group !== undefined && groupKeys.size && !groupKeys.has(String(item.group))) {
      fail("配置项分组不存在：" + domain + " / " + key + " -> " + String(item.group ?? ""));
    }
    checkItemShape(domain, item);
  }
  validateConfigConditions(domain, items as DomainConfigItemDecl[]);
  if (normalized.defaultScheme && normalized.defaultScheme.data) {
    for (const key of Object.keys(normalized.defaultScheme.data)) {
      if (!seen.has(key)) fail("默认方案引用了未声明的配置项：" + domain + " / " + key);
    }
  }
}

/** 按 valueType 与控件约束校验一个值；写入口与默认值都走这里，避免两套口径。 */
export function coerceItemValue(domain: string, item: DomainConfigItemDecl, raw: unknown): unknown {
  const label = "配置项 " + domain + " / " + item.key;
  switch (item.valueType) {
    case "boolean": {
      if (typeof raw === "boolean") return raw;
      const text = String(raw === undefined || raw === null ? "" : raw).trim().toLowerCase();
      if (["1", "true", "yes", "on"].includes(text)) return true;
      if (["0", "false", "no", "off"].includes(text)) return false;
      fail(label + " 只能是 true/false");
    }
    case "number": {
      const num = Number(raw);
      if (!Number.isFinite(num)) fail(label + " 必须是数字");
      const value = item.uiType === "slider" || item.step === undefined || item.step === 1 ? Math.round(num) : num;
      if (item.min !== undefined && value < item.min) fail(label + " 不能小于 " + item.min);
      if (item.max !== undefined && value > item.max) fail(label + " 不能大于 " + item.max);
      return value;
    }
    case "string[]": {
      if (!Array.isArray(raw)) fail(label + " 必须是字符串数组");
      const list = raw.map((v) => String(v));
      if (item.options && item.options.length) {
        const allowed = new Set(item.options.map((o) => String(o.value)));
        const outside = list.filter((v) => !allowed.has(v));
        if (outside.length) fail(label + " 含非法取值：" + outside.join("、"));
      }
      if (item.maxLength !== undefined && list.length > item.maxLength) fail(label + " 最多 " + item.maxLength + " 项");
      return [...new Set(list)];
    }
    default: {
      const text = String(raw ?? "");
      if (item.minLength !== undefined && text.length < item.minLength) fail(label + " 至少 " + item.minLength + " 个字符");
      if (item.maxLength !== undefined && text.length > item.maxLength) fail(label + " 最多 " + item.maxLength + " 个字符");
      if (item.pattern) {
        let re: RegExp;
        try {
          re = new RegExp(item.pattern);
        } catch {
          fail(label + " 的 pattern 不是合法正则：" + item.pattern);
        }
        if (!re.test(text)) fail(label + " 不匹配 " + item.pattern);
      }
      if (item.options && item.options.length) {
        const allowed = new Set(item.options.map((o) => String(o.value)));
        if (!allowed.has(text)) fail(label + " 含非法取值：" + text);
      }
      return text;
    }
  }
}

function checkItemShape(domain: string, item: DomainConfigItemDecl): void {
  const ui = String(item.uiType ?? "");
  if (!["switch", "slider", "input", "textarea", "select", "multiselect", "modules"].includes(ui)) {
    fail("未知配置控件类型：" + domain + " / " + item.key + " -> " + ui);
  }
  if (!["boolean", "number", "string", "string[]"].includes(String(item.valueType ?? ""))) {
    fail("未知配置值类型：" + domain + " / " + item.key + " -> " + String(item.valueType ?? ""));
  }
  if ((ui === "select" || ui === "multiselect") && !(Array.isArray(item.options) && item.options.length)) {
    fail("枚举类配置项必须声明 options：" + domain + " / " + item.key);
  }
  if (ui === "switch" && item.valueType !== "boolean") fail("switch 控件的值类型必须是 boolean：" + domain + " / " + item.key);
  if ((ui === "slider") && item.valueType !== "number") fail("slider 控件的值类型必须是 number：" + domain + " / " + item.key);
  // 默认值必须合法：声明写错了在注册阶段就暴露，而不是等用户打开配置页才炸。
  // 未声明默认值时由 values() 按 valueType 给零值（false / 0 / "" / []），不走这里的校验。
  if (item.default !== undefined) coerceItemValue(domain, item, item.default);
}
