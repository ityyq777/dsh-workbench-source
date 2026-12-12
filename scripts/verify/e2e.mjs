#!/usr/bin/env node
/**
 * 端到端测试入口：按顺序运行原生插件、客户端模块、标签、站点、备份测试。
 *
 * 运行前先构建：pnpm build && node scripts/build/dist-shell.mjs
 * 运行：node scripts/verify/e2e.mjs
 */
import { spawnSync } from "node:child_process";
import { join } from "node:path";

const root = join(import.meta.dirname, "..", "..");
const tests = [
  "scripts/test/infra/test-structure.mjs",
  "scripts/audit/audit-structure.mjs",
  "scripts/audit/ui/audit-display-variants.mjs",
  "scripts/test/infra/test-native.mjs",
  "scripts/test/infra/test-meta-domains.mjs",
  "scripts/test/config/test-config-compat-removed.mjs",
  "scripts/test/config/test-config-client.mjs",
  "scripts/test/tasks-view/test-task-sort-removal.mjs",
  "scripts/test/audit/test-audit-ui.mjs",
  "scripts/test/infra/test-node-limits.mjs",
  "scripts/test/tasks-data/test-task-multi-filter-backend.mjs",
  "scripts/test/tasks-data/test-task-ownership-backend.mjs",
  "scripts/test/tasks-data/test-task-ownership-concurrency.mjs",
  "scripts/test/tasks-data/test-task-ownership-ui.mjs",
  "scripts/test/tasks-view/test-task-table-picker.mjs",
  "scripts/test/tasks-timeline/test-task-timelines.mjs",
  "scripts/test/tasks-timeline/test-timeline-ui.mjs",
  "scripts/test/tasks-timeline/test-timeline-page-layout.mjs",
  "scripts/test/tasks-timeline/test-timeline-members.mjs",
  "scripts/test/tasks-timeline/test-timeline-entities.mjs",
  "scripts/test/tasks-timeline/test-task-timeline-data-sync.mjs",
  "scripts/test/shell/test-ownership-host.mjs",
  "scripts/test/tasks-form/test-tasks-review.mjs",
  "scripts/test/tasks-data/test-task-difficulty-backend.mjs",
  "scripts/test/tasks-data/test-task-recent-backend.mjs",
  "scripts/test/tasks-view/test-task-activity-calendar.mjs",
  "scripts/test/tasks-view/test-tasks-activity-ui.mjs",
  "scripts/test/tasks-stats/test-tasks-today-ui.mjs",
  "scripts/test/tasks-stats/test-task-status-chart.mjs",
  "scripts/test/tasks-view/test-task-filter-bar-ui.mjs",
  "scripts/test/tasks-stats/test-task-today-stats-backend.mjs",
  "scripts/test/tasks-view/test-task-recent-ui.mjs",
  "scripts/test/tasks-claim/test-task-claim-lifecycle.mjs",
  "scripts/test/tasks-claim/test-claimed-at-backfill.mjs",
  "scripts/test/tasks-stats/test-task-stats-node-scope.mjs",
  "scripts/test/tasks-stats/test-task-stats-node-scope-ui.mjs",
  "scripts/test/tasks-view/test-task-ranking-ui.mjs",
  "scripts/test/tasks-form/test-tasks-difficulty-ui.mjs",
  "scripts/test/tasks-form/test-tasks-search.mjs",
  "scripts/test/tasks-form/test-tasks-date-ui.mjs",
  "scripts/test/tasks-data/test-task-publish-range-backend.mjs",
  "scripts/test/tasks-view/test-task-body.mjs",
  "scripts/test/tasks-view/test-task-body-react.mjs",
  "scripts/test/client/test-markdown-performance.mjs",
  "scripts/test/tasks-form/test-tasks-restart.mjs",
  "scripts/test/tasks-form/test-tasks-restart-client.mjs",
  "scripts/test/storage/test-storage-visual.mjs",
  "scripts/test/client/test-clients.mjs",
  "packages/shell/client/chrome/view-tabs.test.mjs",
  ["packages/shell/client/chrome/view-tabs.test.mjs", "--bundle"],
  "scripts/test/data/test-data.mjs",
  "scripts/test/data/test-data-ui.mjs",
  "scripts/test/tags/test-tags.mjs",
  "scripts/test/tags/test-tags-ui.mjs",
  "scripts/test/tags/test-tags-records-variants.mjs",
  "scripts/test/tags/test-tags-stats-narrow.mjs",
  "scripts/test/sites/test-sites.mjs",
  "scripts/test/infra/test-node-overview.mjs",
  "scripts/test/sites/test-site-node-description.mjs",
  "scripts/test/storage/test-storage.mjs",
  "scripts/test/storage/test-storage-cards.mjs",
  "scripts/test/storage/test-storage-bulk.mjs",
  "scripts/test/storage/test-storage-selection.mjs",
  "scripts/test/backup/test-backup.mjs",
  "scripts/test/host/test-host-account-offline.mjs",
  "scripts/test/sync/test-sync-cloud-reset.mjs",
  "scripts/test/sync/test-sync-compare.mjs",
  "scripts/test/sync/test-sync-partial-row.mjs",
  "scripts/test/sync/test-sync-conflict-list.mjs",
  "scripts/test/host/test-host-conflict-ui.mjs",
];

for (const test of tests) {
  console.log("\n=== " + test + " ===");
  const [file, ...args] = Array.isArray(test) ? test : [test];
  const result = spawnSync(process.execPath, [join(root, file), ...args], {
    cwd: root,
    stdio: "inherit",
    env: { ...process.env },
  });
  if (result.error) {
    console.error(result.error.message);
    process.exit(1);
  }
  if (result.status !== 0) {
    console.error("E2E FAIL: " + test + " (exit " + result.status + ")");
    process.exit(result.status || 1);
  }
}

console.log("\nE2E PASS");