/**
 * 任务域的同步声明：task 行级，task_node 树表整表收敛。
 *
 * reconcile 只做数据结构收敛（合并版本、修孤儿、重排 sort、重算 path/depth），
 * 不写数据库；宿主拿到 rows 后整表替换并 full push。
 */

import { ownershipError } from '../task/model/task-ownership-path.js';
import { normalizeTimelineTask, normalizeTimelineLink, afterTimelineTask, afterTimelineLink, afterTimelineEntity } from '../timeline/timeline-sync.js';
import { reconcileTree } from '../../../lib/backend/lww.js';

// 多设备同名不同 id 不自动合并；阻断同步收敛并交给用户用 id 消歧。
function checkSiblingConflicts(rows) {
  const names = new Map();
  for (const row of rows) {
    const key = JSON.stringify([String(row.parent_id || '0'),String(row.name)]);
    if (!names.has(key)) names.set(key, []);
    names.get(key).push(row);
  }
  for (const group of names.values()) if (group.length > 1) {
    throw ownershipError('PATH_AMBIGUOUS', '同步发现同级同名节点，未自动合并或改名，请先确认节点归属', {
      candidates:group.map(row=>({id:String(row.id),type:String(row.type),path:String(row.path || ''),name:String(row.name)})),
      nextActions:['使用 taskNodes.overview 检查冲突 id，明确确认后通过 taskNodes.rename 或 taskNodes.move 消歧，再重试同步'],
    });
  }
}

/** 树表收敛的根哨兵：task_node 的 parent_id 顶层是 "0"，业务虚拟根是 "1"。 */
const TREE_ROOT_ID = "0";
const TASK_ROOT_ID = "1";

/** 多个顶层行里挑根：sort → id（不含 created_at，保持历史口径）。 */
function compareRoots(a, b) {
  return Number(a.sort || 0) - Number(b.sort || 0) || String(a.id).localeCompare(String(b.id));
}

/** 没有顶层行时补一个虚拟根「任务」，否则空库同步会把整棵树挂丢。 */
function makeVirtualRoot({ baseTs }) {
  return {
    id: TASK_ROOT_ID,
    name: "任务",
    type: "0",
    parent_id: TREE_ROOT_ID,
    path: "/" + TASK_ROOT_ID + "/",
    sort: 0,
    depth: 0,
    created_at: baseTs,
    updated_at: baseTs,
    deleted_at: null,
    rev: 1,
  };
}

export function reconcileTaskTree(remoteRows, localRows) {
  // 收敛骨架在共享层：任务域只声明单一根（虚拟根「任务」）、根选择比较器与同级同名冲突钩子。
  return reconcileTree(remoteRows, localRows, {
    rootId: TREE_ROOT_ID,
    hooks: { checkSiblingConflicts },
    compareRoots,
    ensureRoot: makeVirtualRoot,
  });
}

/**
 * 工作区关联的行级同步：id 由 workspace_id + ":" + task_id 决定，
 * 校验不通过直接阻断本轮同步，避免多设备合并出找不到父行的半行。
 *
 * 宿主 normalizeIncoming 的入参是上下文 `{db,row,local}`，不是行本身
 * （见 packages/shell/src/sync/sync-incoming.ts:58-59），必须解构出 row，
 * 否则 workspace_id / task_id 永远是 undefined，整表关联会被全量拒绝。
 */
function normalizeWorkspaceLink({ row }) {
  const workspaceId = String(row.workspace_id || row.workspaceId || '').trim();
  const taskId = String(row.task_id || row.taskId || '').trim();
  if (!workspaceId || !taskId) {
    throw ownershipError('WORKSPACE_LINK_INVALID', '工作区关联缺少 workspace_id 或 task_id，已拒绝本次同步', {
      id: row && row.id !== undefined && row.id !== null ? String(row.id) : null,
    });
  }
  const expected = workspaceId + ':' + taskId;
  const cur = row.id === undefined || row.id === null ? '' : String(row.id);
  if (cur && cur !== expected) {
    throw ownershipError('WORKSPACE_LINK_ID_MISMATCH', '工作区关联 id 必须是 workspace_id + ":" + task_id', { id: cur, expected });
  }
  return Object.assign({}, row, { id: expected, workspace_id: workspaceId, task_id: taskId });
}

export const taskSync = {
  tables: [
    { name: "task", normalizeIncoming: normalizeTimelineTask, afterApply: afterTimelineTask },
    { name: "task_timeline", afterApply: afterTimelineEntity },
    { name: "task_timeline_link", normalizeIncoming: normalizeTimelineLink, afterApply: afterTimelineLink },
    { name: "task_workspace" },
    { name: "task_workspace_link", normalizeIncoming: normalizeWorkspaceLink },
    { name: "task_node", strategy: "whole", reconcile: reconcileTaskTree },
    // 配置方案已交给宿主统一配置中心（host_config_scheme），由宿主自己决定同步策略，本域不再声明。
  ],
};
