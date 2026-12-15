#!/usr/bin/env node
/**
 * 依赖循环审计自身的回归测试（`scripts/audit/audit-cycles.mjs`）。
 *
 * 为什么专门测审计脚本：它容易「假 PASS」。宿主源码是 TypeScript，相对说明符写 `.js`，
 * 只认 `.js` 的解析器会把 184 条边全部解析失败，输出仍是「0 循环、PASS」——
 * 把 packages/shell/src 纳入范围时踩过这个坑。另外 `import type` 编译后被擦除，
 * 不跳过就会把 host-types.ts ↔ cloud-config.ts 这种纯类型环报成运行期失败。
 */
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { collect, findCycles, localTarget, runtimeImports, report } from '../../audit/audit-cycles.mjs';

const PACKAGES = fileURLToPath(new URL('../../../packages', import.meta.url));

// 1. `.js` 说明符必须落到 `.ts`：宿主源码全仓都是这种写法，解析不出边就等于没审计。
const shellSrc = join(PACKAGES, 'shell', 'src');
assert.equal(localTarget(join(shellSrc, 'index.ts'), './infra/network.js'), join(shellSrc, 'infra', 'network.ts'),
  '· .js 说明符应解析到同名 .ts');
assert.equal(localTarget(join(shellSrc, 'index.ts'), './types/host-types.js'), join(shellSrc, 'types', 'host-types.ts'));
assert.equal(localTarget(join(shellSrc, 'index.ts'), './config/config-center.js'), join(shellSrc, 'config', 'config-center.ts'));

// 2. 纯类型导入不算运行期边，值导入仍要算。
const typeOnly = runtimeImports('probe.ts', [
  'import type { CloudConfig } from "../infra/cloud-config.js";',
  'import { type Foo, bar } from "./value.js";',
  'export type { Baz } from "./baz.js";',
  'import { createDbCore } from "../../../lib/backend/db-core.js";',
].join('\n'));
assert.deepEqual(typeOnly, ['./value.js', '../../../lib/backend/db-core.js'],
  '· import type / export type / 全为 type 的具名子句必须被跳过，值导入必须保留');

// 3. 真环要被抓到，且同一个环只报一次。
const scratch = mkdtempSync(join(tmpdir(), 'wb-cycles-'));
try {
  const a = join(scratch, 'a.js');
  const b = join(scratch, 'b.js');
  const c = join(scratch, 'c.js');
  writeFileSync(a, 'import "./b.js";\nexport const a = 1;\n');
  writeFileSync(b, 'import { a } from "./a.js";\nexport const b = 2;\n');
  writeFileSync(c, 'export const c = 3;\n');
  const cycles = findCycles([a, b, c]);
  assert.equal(cycles.length, 1, '· 环应被检出且去重');
  assert.deepEqual(cycles[0].map(path => path.split('/').pop()), ['a.js', 'b.js', 'a.js']);

  // 只有类型导入的「环」不是环。
  writeFileSync(a, 'import type { B } from "./b.js";\nexport const a = 1;\n');
  writeFileSync(b, 'import type { A } from "./a.js";\nexport type { A };\nexport const b = 2;\n');
  assert.equal(findCycles([a, b]).length, 0, '· 纯类型互引不应判成运行期循环');
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

// 4. 真仓：宿主源码与共享后端都必须在范围内，且当前 0 环。
const { perUnit, files } = collect();
assert.ok(perUnit.get('shell/src') > 50, '· 宿主源码必须纳入扫描：实际 ' + perUnit.get('shell/src'));
assert.ok(perUnit.get('addons/lib') > 0, '· 共享后端必须纳入扫描');
for (const addon of ['tasks', 'tags', 'sites', 'storage', 'message', 'vault', 'connector', 'contacts', 'calendar', 'mail', 'salary', 'danmaku']) {
  assert.ok(perUnit.get(addon) > 0, '· ' + addon + ' 的 lib 必须纳入扫描');
}
const result = report();
assert.equal(result.pass, true, '· 真仓应 0 循环：' + result.cycles.map(cycle => cycle.join(' -> ')).join('; '));

console.log('CYCLE AUDIT TEST PASS：宿主源码与共享后端纳入扫描，.js→.ts 解析、type-only 过滤、环检出均生效（' + files.length + ' 个文件）');
