/**
 * 宿主配置项声明：宿主自己维护、且允许从界面改的 meta 键白名单。
 *
 * 独立成文件的原因：配置项从 3 组 8 项扩到 6 组 14 项后，声明 + 默认值 + 校验
 * 会把 host-data.ts 顶过 600 行红线；这里只放「有哪些项、什么类型、默认多少、怎么校验」，
 * 读写 meta、拼 action 回执仍留在 host-data.ts。
 *
 * 拆开后本文件只做装配门面：类型在 `host-config-types.ts`，按域的数据数组在
 * `host-config-decls-pages.ts` / `host-config-decls-store.ts` / `host-config-decls-cloud.ts`，
 * 取值与写入在 `host-config-values.ts`。这里把各域的树节点片段拼成 `HOST_CONFIG_NODES`、
 * 深度优先扁平出 `HOST_CONFIG_GROUPS` / `HOST_CONFIG_ITEMS`，并原样再导出取值函数，
 * 因此 `host-data.ts` 与测试仍然只认这个文件的导出面。
 *
 * 约定：
 * - `id` 同时是 meta 的键（domain=wb-shell），改 id 等于丢用户设置，别改；
 * - `type` 是值类型（boolean / number / string / string[]），`uiType` 是控件类型
 *   （switch / slider / select / multiselect / input），客户端 config-form.cjs 只认 uiType；
 * - `options` 的 value 统一用字符串或数字，展示文案放 label；
 * - `condition` 与服务端 config-condition.ts、客户端 config-condition.cjs 同一语义。
 */
import { preferenceItems } from "../backup-schemes.js";
import { AUTOMATION_GROUP, CLOUD_CONNECTION_GROUP } from "./host-config-decls-cloud.js";
import { PAGES_GROUPS } from "./host-config-decls-pages.js";
import { STORAGE_GROUPS } from "./host-config-decls-store.js";
import type { HostConfigGroup, HostConfigItem, HostConfigNode } from "./host-config-types.js";
import { optionValues } from "./host-config-values.js";

export type {
  HostConfigCondition,
  HostConfigGroup,
  HostConfigItem,
  HostConfigItemDecl,
  HostConfigNode,
  HostConfigOption,
  HostConfigValue,
} from "./host-config-types.js";

/** 宿主配置树：顶层按功能分区，叶分组一张页面，配置项按作者顺序挂在自己的叶子下。 */
export const HOST_CONFIG_NODES: HostConfigNode[] = [
  {
    kind: "group",
    id: "pages",
    title: { zh: "页面", en: "Pages" },
    children: PAGES_GROUPS,
  },
  {
    kind: "group",
    id: "storage",
    title: { zh: "数据与存储", en: "Data & storage" },
    children: STORAGE_GROUPS,
  },
  {
    kind: "group",
    id: "backup",
    title: { zh: "备份与同步", en: "Backup & sync" },
    children: [
      {
        kind: "group",
        id: "backup.local",
        title: { zh: "备份页", en: "Backup" },
        children: preferenceItems.map((item) => ({ kind: "pref", item })),
      },
      CLOUD_CONNECTION_GROUP,
      {
        kind: "group",
        id: "backup.cloud",
        title: { zh: "云端同步", en: "Cloud sync" },
        children: preferenceItems.map((item) => ({ kind: "pref", item })),
      },
    ],
  },
  AUTOMATION_GROUP,
];

const FLAT_GROUPS: HostConfigGroup[] = [];
const FLAT_ITEMS: HostConfigItem[] = [];

function flatten(nodes: HostConfigNode[], parentId: string): void {
  for (const node of nodes) {
    if (node.kind === "group") {
      FLAT_GROUPS.push({ id: node.id, title: node.title, parent: parentId || undefined, view: node.view });
      flatten(node.children, node.id);
    } else if (node.kind === "item") {
      FLAT_ITEMS.push({ ...node.item, group: parentId });
    }
  }
}

flatten(HOST_CONFIG_NODES, "");

/** 分组（含父分组），顺序即树上的深度优先顺序。 */
export const HOST_CONFIG_GROUPS: HostConfigGroup[] = FLAT_GROUPS;
/** 宿主自有配置项（不含备份与同步偏好）。 */
export const HOST_CONFIG_ITEMS: HostConfigItem[] = FLAT_ITEMS;

export const HOST_CONFIG_BY_ID: Map<string, HostConfigItem> = new Map(HOST_CONFIG_ITEMS.map((item) => [item.id, item]));

export {
  coerceHostConfigValue,
  describeHostConfigItem,
  hostConfigText,
  readHostConfigValue,
  resetHostConfigValue,
  writeHostConfigValue,
} from "./host-config-values.js";

/**
 * configSet 的 input 片段：逐项枚举键并 additionalProperties:false，
 * 漏一个键界面就保存失败，所以只能从同一份声明生成。
 *
 * 留在门面而不是 values.ts：它要读这里扁平出来的 `HOST_CONFIG_ITEMS`，
 * 搬过去会形成门面与 values 的 import 环。
 */
export function hostConfigSchemaProperties(): Record<string, any> {
  const props: Record<string, any> = {};
  for (const item of HOST_CONFIG_ITEMS) {
    const values = optionValues(item);
    if (item.type === "boolean") {
      props[item.id] = { type: "boolean", description: item.label };
    } else if (item.type === "string[]") {
      props[item.id] = {
        type: "array",
        maxItems: 200,
        items: { type: "string", pattern: "^[a-zA-Z0-9][a-zA-Z0-9._:-]{0,127}$" },
        description: item.label + "：空数组表示不额外限制",
      };
    } else if (item.type === "string" && values.length) {
      props[item.id] = { type: "string", enum: values.map(String), description: item.label };
    } else if (item.type === "string") {
      props[item.id] = { type: "string", maxLength: 512, description: item.label };
    } else if (values.length) {
      props[item.id] = { type: "integer", enum: values, description: item.label };
    } else {
      props[item.id] = { type: "integer", minimum: item.min, maximum: item.max, description: item.label };
    }
  }
  return props;
}
