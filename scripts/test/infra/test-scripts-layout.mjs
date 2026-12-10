import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { auditScriptLayout, LAYOUT, ROOT } from '../../audit/audit-structure.mjs';

const layout = LAYOUT;
const spec = layout.scriptsLayout;
assert(spec, 'structure-map.json 必须声明 scriptsLayout，否则 scripts/ 不受规模审计约束');

// 真实仓库：scripts/ 必须已经满足目录形状约束。
assert.deepEqual(auditScriptLayout({ root: ROOT }).issues, [], 'scripts/ 目录形状应满足约束');
assert(auditScriptLayout({ root: ROOT }).files > 0, 'scripts/ 应能数出脚本文件');

const root = mkdtempSync(join(tmpdir(), 'wb-scripts-layout-'));
const put = (path) => { const file = join(root, path); mkdirSync(dirname(file), { recursive: true }); writeFileSync(file, 'export {};\n'); return file; };
const audit = () => auditScriptLayout({ root }).issues;
const codes = () => audit().map((issue) => issue.code);

try {
  // 合规基线：白名单文件 + 登记目录内的文件不报错。
  for (const name of spec.rootFiles) put('scripts/' + name);
  for (const name of spec.rootDirectories) put('scripts/' + name + '/kept.mjs');
  assert.deepEqual(audit(), [], '合规目录不应报错：' + JSON.stringify(audit()));

  // 根目录多一个脚本：必须被拦住，并允许放回登记目录后消失。
  const stray = put('scripts/one-off.mjs');
  assert(codes().includes('ROOT_FILE'), 'scripts/ 根目录非白名单文件应报 ROOT_FILE');
  rmSync(stray);
  assert.deepEqual(audit(), []);

  // 未登记的目录同样算违反分层约定。
  const unknown = put('scripts/misc/one.mjs');
  assert(codes().includes('UNKNOWN_DIR'), '未登记的脚本分类目录应报 UNKNOWN_DIR');
  rmSync(dirname(unknown), { recursive: true });

  // 单目录文件数超过 12。
  const many = [];
  for (let i = 0; i < spec.maxFilesPerDirectory + 1; i++) many.push(put('scripts/audit/many/f' + i + '.mjs'));
  assert(codes().includes('FILE_COUNT'), '单目录超过 ' + spec.maxFilesPerDirectory + ' 个文件应报 FILE_COUNT');
  for (const file of many) rmSync(file);
  rmSync(join(root, 'scripts/audit/many'), { recursive: true });
  assert.deepEqual(audit(), []);

  // 深度超过 maxDirectoryDepth（scripts 根 = 1）。
  put('scripts/preview/host/ui/deep.mjs');
  assert(codes().includes('DEPTH'), '目录深度超过 ' + spec.maxDirectoryDepth + ' 应报 DEPTH');
  rmSync(join(root, 'scripts/preview'), { recursive: true });
  assert.deepEqual(audit(), []);

  // 缺 scripts 根时给出明确错误，而不是静默通过。
  rmSync(join(root, 'scripts'), { recursive: true });
  assert(codes().includes('MISSING_ROOT'), '缺 scripts 根应报 MISSING_ROOT');
} finally {
  rmSync(root, { recursive: true, force: true });
}

// 默认全量闸门必须把 scripts/ 一起审计，输出里要能看到脚本文件数。
const cli = spawnSync(process.execPath, [join(ROOT, 'scripts/audit/audit-structure.mjs')], { encoding: 'utf8' });
assert.equal(cli.status, 0, 'scripts/audit/audit-structure.mjs 在真实仓库应通过：' + cli.stderr);
assert.match(cli.stdout, /scripts\/\d+ 个脚本文件/, '结构审计输出应包含 scripts/ 脚本文件数');
