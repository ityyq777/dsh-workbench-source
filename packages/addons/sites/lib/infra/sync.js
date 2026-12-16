/**
 * 站点域的同步声明：site / site_node_mapping 行级（tag_mapping 归标签域），
 * site_node 树表整表收敛（虚拟根 0，不落库），描述随快照完整保留。
 * 旧端需先升级并迁移 description 列再接收新快照：旧宿主按快照列写入，缺列会失败。
 * 1.13.0 起站点不再维护账号实体：账号与外联表下线，账号、登录名与凭据统一放在凭据保险箱，
 * 站点与保险箱分组的映射（vault_binding）由 vault 域自己同步。
 */

import { reconcileTree } from "../../../lib/backend/lww.js";

// 缺列保护：旧端不认识 description 列，整行省略该列；远端胜出时沿用本地全文，
// 否则一次旧端推送就会把所有已升级端的描述清空，且本地再也无法恢复。
function keepDescription(row, local) {
  return { ...row, description: row.description === undefined ? local?.description ?? "" : row.description };
}

// 行归一：快照列结构固定为字符串，null/缺列统一成空串（含只在本地存在的行）。
function normalizeDescription(row) {
  return { ...row, description: row.description == null ? "" : String(row.description) };
}

export const siteMergeHooks = { missingColumn: keepDescription, normalizeRow: normalizeDescription };

export function reconcileSiteTree(remoteRows, localRows) {
  // 收敛骨架在共享层，站点域只声明合并钩子（缺列保护 + 行归一）与森林语义（多棵顶层树都合法）。
  return reconcileTree(remoteRows, localRows, { hooks: siteMergeHooks });
}

export const siteSync = {
  tables: [
    { name: "site" },
    // 配置方案已移交宿主统一配置中心（host_config_scheme，按域隔离），插件同步不再声明这张表。
    {
      name: "site_node_mapping",
      uniqueKeys: [["site_id", "node_id"]],
      uniquePolicy: "lww-tombstone",
    },
    // tag_mapping 归标签域同步（packages/addons/tags/lib/infra/sync.js 整表行级同步，不区分 item_type）：
    // 站点域重复声明同一张表会让两处手写同一套唯一键/墓碑策略，一处改了另一处没跟上就会分叉。
    { name: "site_node", strategy: "whole", reconcile: reconcileSiteTree },
  ],
};
