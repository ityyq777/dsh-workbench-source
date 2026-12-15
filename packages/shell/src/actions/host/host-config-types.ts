/**
 * 宿主配置项的类型声明。
 *
 * 只放类型：配置项的声明形状（`HostConfigItemDecl`）、扁平后的配置项（`HostConfigItem`）、
 * 分组（`HostConfigGroup`）与配置树节点（`HostConfigNode`），以及取值类型 `HostConfigValue`。
 * 数据在按域拆开的 `host-config-decls-pages.ts` / `host-config-decls-store.ts` /
 * `host-config-decls-cloud.ts`，取值与写入在 `host-config-values.ts`，
 * 树的装配与对外导出面在 `host-config-items.ts`。
 */
import { preferenceItems } from "../backup-schemes.js";

/** 备份与同步偏好的声明形状（由 backup-schemes.ts 提供，存在方案表里）。 */
type PreferenceItem = (typeof preferenceItems)[number];

export type HostConfigValue = boolean | number | string | string[];

export interface HostConfigOption {
  value: string | number;
  label: string;
}

export interface HostConfigCondition {
  dependent_config_key: string;
  condition_value: unknown;
}

export interface HostConfigItemDecl {
  id: string;
  type: "boolean" | "number" | "string" | "string[]";
  uiType: "switch" | "slider" | "select" | "multiselect" | "input";
  defaultValue: HostConfigValue;
  min: number;
  max: number;
  step: number;
  label: string;
  description: string;
  options?: HostConfigOption[];
  condition?: HostConfigCondition;
  /** 值存储位置：缺省写本机 meta；`cloud` 写 cloud-config.json（云端连接三项与设备名） */
  storage?: "cloud";
}

/** 扁平后的配置项：`group` 由树上的位置推导，声明里不写。 */
export interface HostConfigItem extends HostConfigItemDecl {
  group: string;
}

export interface HostConfigGroup {
  /** 稳定分组键：配置项用它归属，客户端也用它定位节点，改 id 等于改契约，别改 */
  id: string;
  title: { zh: string; en: string };
  /** 上级分组 id；不写即顶层。层级只影响展示，配置项仍挂在叶子分组上 */
  parent?: string;
  /** 该组整体搬去别的界面渲染：`store` 进资源页「库设置」弹层，缺省按配置行渲染 */
  view?: "store";
}

/**
 * 配置树节点，与插件配置声明（`DomainConfigDecl.nodes`）同一套写法：
 * 分组用 `kind: "group"` 带 `children`，配置项是叶子。宿主配置没有第二份归属表，
 * `HOST_CONFIG_GROUPS` / `HOST_CONFIG_ITEMS` 都是这棵树深度优先展开的结果。
 *
 * `kind: "pref"` 是备份与同步偏好的节点：这七项存在备份方案里（`backup-schemes.ts`），
 * 归属由树决定、也照常出现在导航里，但读写走方案存储，不进 meta 白名单。
 */
export type HostConfigNode =
  | { kind: "group"; id: string; title: { zh: string; en: string }; view?: "store"; children: HostConfigNode[] }
  | { kind: "item"; item: HostConfigItemDecl }
  | { kind: "pref"; item: PreferenceItem };
