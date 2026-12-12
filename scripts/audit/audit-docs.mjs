#!/usr/bin/env node
/**
 * 文档版本漂移自检：`pnpm audit:docs`。
 *
 * 真值来源（只读，不改任何文件）：
 *   packages/shell/package.json            宿主版本
 *   packages/shell/src/index.ts            SHELL_VERSION（必须与上一行相等）
 *   packages/sdk/package.json              SDK 版本
 *   packages/addons/<插件>/package.json    各插件 version、wb.addon.version 与 wb.addon.minShell
 *
 * 只认显式锚点，避免把历史叙述当成当前版本：
 *   1. 「本文对应宿主 x.y.z、SDK a.b.c」
 *   2. 「适用版本：宿主 `dsh-workbench` x.y.z；任务 v；……」（逐项核对，并检查插件是否漏列）
 *   3. 「| 插件 | 包名 | 版本 | minShell | ……」表格（逐行核对，并检查插件是否漏列）
 *   4. 「minShell 分布在 `a`–`b`」/「装全套……≥ `b`」/「minShell 基线 `a`」
 *
 * 忽略标记：行尾加 `<!-- audit-docs:ignore 原因 -->` 时整行跳过，用于「自 0.8.0 起」
 * 这类历史叙述；原因必填，方便后来者判断是否仍在豁免。
 *
 * 退出码：0 零漂移；1 文档漂移；2 真值不一致（如 SHELL_VERSION 与 package.json 不同）。
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DOCS = join(ROOT, 'docs');
const IGNORE = /<!--\s*audit-docs:ignore\s+\S[^>]*-->\s*$/;
const SEMVER = /^\d+\.\d+\.\d+$/;
const JSON_MODE = process.argv.includes('--json');
const ALIASES = new Map([['保险箱', 'vault'], ['自动化', 'automation']]);
const COMPAT_LABELS = new Map([['automation', '自动化']]);

const slash = (path) => path.split('\\').join('/');
const strip = (text) => String(text ?? '').replace(/[`*\s]/g, '').trim();
const lineOf = (text, needle) => text.slice(0, text.indexOf(needle)).split('\n').length;

function readJson(path) {
  return JSON.parse(readFileSync(path, 'utf8'));
}

function loadTruth() {
  const issues = [];
  const drift = [];
  const shell = readJson(join(ROOT, 'packages/shell/package.json'));
  const sdk = readJson(join(ROOT, 'packages/sdk/package.json'));
  const shellSrc = readFileSync(join(ROOT, 'packages/shell/src/index.ts'), 'utf8');
  const shellVersionMatch = shellSrc.match(/SHELL_VERSION\s*=\s*"([^"]+)"/);
  if (!shellVersionMatch) {
    issues.push({ file: 'packages/shell/src/index.ts', line: 0, message: '找不到 SHELL_VERSION 常量' });
  } else if (shellVersionMatch[1] !== shell.version) {
    issues.push({
      file: 'packages/shell/src/index.ts',
      line: lineOf(shellSrc, 'SHELL_VERSION'),
      message: `SHELL_VERSION 为 ${shellVersionMatch[1]}，与 packages/shell/package.json 的 ${shell.version} 不一致`,
    });
  }
  const addons = [];
  const addonRoot = join(ROOT, 'packages/addons');
  for (const entry of readdirSync(addonRoot, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    if (!entry.isDirectory() || entry.name === 'lib') continue;
    const pkgPath = join(addonRoot, entry.name, 'package.json');
    if (!existsSync(pkgPath)) continue;
    const pkg = readJson(pkgPath);
    const addon = pkg.wb?.addon ?? null;
    if (addon && addon.version !== pkg.version) {
      drift.push({
        file: slash(relative(ROOT, pkgPath)),
        line: lineOf(readFileSync(pkgPath, 'utf8'), '"wb"'),
        message: `wb.addon.version 为 ${addon.version}，与 version ${pkg.version} 不一致`,
      });
    }
    addons.push({
      dir: entry.name,
      name: pkg.name,
      version: pkg.version,
      minShell: addon?.minShell ?? null,
      title: addon?.title ?? COMPAT_LABELS.get(entry.name) ?? null,
      hasAddon: Boolean(addon),
    });
  }
  const minShells = addons.filter((addon) => addon.minShell).map((addon) => addon.minShell);
  const sortVersion = (list) => [...list].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return {
    shell,
    sdk,
    addons,
    shellVersion: shellVersionMatch?.[1] ?? null,
    minShell: sortVersion(minShells)[0] ?? null,
    maxShell: sortVersion(minShells).at(-1) ?? null,
    issues,
    drift,
  };
}

function resolveLabel(truth, label) {
  const name = strip(label).replace(/^宿主.*?`([^`]+)`$/, '$1');
  if (name === '宿主' || name === 'dsh-workbench' || name === 'dsh-workbench-host') {
    return { label: '宿主', version: truth.shell.version, minShell: null, source: 'packages/shell/package.json' };
  }
  const alias = ALIASES.get(name) ?? name;
  const addon = truth.addons.find((item) => item.title === name || item.name === name || item.dir === alias || item.dir === name);
  if (!addon) return null;
  return {
    label: addon.title ?? addon.dir,
    version: addon.version,
    minShell: addon.minShell,
    source: `packages/addons/${addon.dir}/package.json`,
  };
}

function compareVersion(out, file, line, label, actual, expected, source) {
  const got = strip(actual);
  if (!SEMVER.test(got)) {
    out.push({ file, line, message: `${label} 的版本写法不是 x.y.z：${actual}` });
    return;
  }
  if (got !== expected) {
    out.push({ file, line, message: `${label} 版本写 ${got}，真值 ${expected}（${source}）` });
  }
}

function checkHeaderLine(truth, out, file, line, text) {
  const match = text.match(/本文对应宿主\s*`?(\d+\.\d+\.\d+)`?\s*[、,，]\s*SDK\s*`?(\d+\.\d+\.\d+)`?/);
  if (!match) return false;
  compareVersion(out, file, line, '宿主', match[1], truth.shell.version, 'packages/shell/package.json');
  compareVersion(out, file, line, 'SDK', match[2], truth.sdk.version, 'packages/sdk/package.json');
  return true;
}

function checkApplicableLine(truth, out, file, line, text) {
  const match = text.replace(/^>\s*/, '').match(/适用版本[:：]\s*(.+)$/);
  if (!match) return false;
  const seen = new Set();
  for (const segment of match[1].split(/[；;]/)) {
    const item = segment.trim().replace(/。$/, '');
    if (!item) continue;
    let label = item;
    let version = null;
    const host = item.match(/^宿主\s+`?([^`\s]+)`?\s+(\d+\.\d+\.\d+)$/);
    if (host) {
      label = '宿主';
      version = host[2];
    } else {
      const pair = item.match(/^(.+?)\s+(\d+\.\d+\.\d+)$/);
      if (!pair) {
        out.push({ file, line, message: `无法解析「适用版本」片段：${item}` });
        continue;
      }
      label = pair[1];
      version = pair[2];
    }
    const truthItem = resolveLabel(truth, label);
    if (!truthItem) {
      out.push({ file, line, message: `「适用版本」列出未知插件：${label}` });
      continue;
    }
    seen.add(truthItem.label);
    compareVersion(out, file, line, truthItem.label, version, truthItem.version, truthItem.source);
  }
  for (const addon of truth.addons.filter((item) => item.hasAddon)) {
    const label = addon.title ?? addon.dir;
    if (!seen.has(label)) {
      out.push({ file, line, message: `「适用版本」漏列插件 ${label}（真值 ${addon.version}）` });
    }
  }
  return true;
}

function checkBaseline(truth, out, file, line, text) {
  if (!/minShell/i.test(text)) return false;
  let checked = false;
  const range = text.match(/分布在\s*`(\d+\.\d+\.\d+)`\s*[–—~-]\s*`(\d+\.\d+\.\d+)`/);
  if (range) {
    checked = true;
    if (range[1] !== truth.minShell) {
      out.push({ file, line, message: `minShell 下限写 ${range[1]}，真值 ${truth.minShell}` });
    }
    if (range[2] !== truth.maxShell) {
      out.push({ file, line, message: `minShell 上限写 ${range[2]}，真值 ${truth.maxShell}` });
    }
  }
  const required = text.match(/装全套[^。\n]*?≥\s*`(\d+\.\d+\.\d+)`/);
  if (required) {
    checked = true;
    if (required[1] !== truth.maxShell) {
      out.push({ file, line, message: `装全套要求的宿主版本写 ${required[1]}，真值 ${truth.maxShell}` });
    }
  }
  const baseline = text.match(/minShell`?\s*基线[^。\n]*?`(\d+\.\d+\.\d+)`/);
  if (baseline) {
    checked = true;
    if (baseline[1] !== truth.minShell) {
      out.push({ file, line, message: `minShell 基线写 ${baseline[1]}，真值 ${truth.minShell}` });
    }
  }
  return checked;
}

function tableCells(line) {
  return line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
}

function checkTable(truth, out, lines, headerIndex, file) {
  const header = tableCells(lines[headerIndex]).map(strip);
  if (header[0] !== '插件' || header[1] !== '包名' || header[2] !== '版本' || header[3] !== 'minShell') return false;
  const seen = new Set();
  for (let index = headerIndex + 2; index < lines.length; index += 1) {
    const line = lines[index];
    if (!line.trim().startsWith('|')) break;
    if (IGNORE.test(line)) continue;
    const cells = tableCells(line);
    if (cells.length < 4) continue;
    const [display, packageName, version, minShell] = cells.map(strip);
    if (/^-+$/.test(display) || packageName.startsWith('---')) continue;
    const truthItem = resolveLabel(truth, packageName) ?? resolveLabel(truth, display);
    if (!truthItem) {
      out.push({ file, line: index + 1, message: `表格列出未知插件：${display || packageName}` });
      continue;
    }
    seen.add(truthItem.label);
    compareVersion(out, file, index + 1, truthItem.label, version, truthItem.version, truthItem.source);
    if (truthItem.minShell) {
      if (minShell !== truthItem.minShell) {
        out.push({
          file,
          line: index + 1,
          message: `${truthItem.label} 的 minShell 写 ${minShell}，真值 ${truthItem.minShell}`,
        });
      }
    } else if (minShell !== '—' && minShell !== '-') {
      out.push({ file, line: index + 1, message: `${truthItem.label} 没有 minShell，表格却写 ${minShell}` });
    }
  }
  for (const addon of truth.addons.filter((item) => item.hasAddon)) {
    const label = addon.title ?? addon.dir;
    if (!seen.has(label)) {
      out.push({ file, line: headerIndex + 1, message: `版本表漏列插件 ${label}（真值 ${addon.version} / minShell ${addon.minShell ?? '—'}）` });
    }
  }
  return true;
}

function docFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...docFiles(path));
    else if (entry.isFile() && entry.name.endsWith('.md')) files.push(path);
  }
  return files;
}

function scan(truth) {
  const drift = [...truth.drift];
  const report = { files: 0, lines: 0, ignored: 0, anchors: 0 };
  // 根 README 的安装章节也带版本对照表与 minShell 说明，一并纳入自检。
  const targets = [...docFiles(DOCS), join(ROOT, 'README.md')].filter((file) => existsSync(file));
  for (const file of targets) {
    const rel = slash(relative(ROOT, file));
    const lines = readFileSync(file, 'utf8').split(/\r?\n/);
    report.files += 1;
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      report.lines += 1;
      if (IGNORE.test(line)) {
        report.ignored += 1;
        continue;
      }
      const isTableHeader = tableCells(line).map(strip)[0] === '插件' && /minShell/i.test(line);
      if (isTableHeader) {
        const found = checkTable(truth, drift, lines, index, rel);
        if (found) {
          report.anchors += 1;
          while (index + 1 < lines.length && lines[index + 1].trim().startsWith('|')) index += 1;
          continue;
        }
      }
      if (checkHeaderLine(truth, drift, rel, index + 1, line)) {
        report.anchors += 1;
        continue;
      }
      if (checkApplicableLine(truth, drift, rel, index + 1, line)) {
        report.anchors += 1;
        continue;
      }
      if (checkBaseline(truth, drift, rel, index + 1, line)) report.anchors += 1;
    }
  }
  drift.sort((a, b) => a.file.localeCompare(b.file) || a.line - b.line);
  return { drift, report };
}

function main() {
  const truth = loadTruth();
  const { drift, report } = scan(truth);
  const failed = drift.length + truth.issues.length > 0;
  if (JSON_MODE) {
    console.log(JSON.stringify({
      ok: !failed,
      shellVersion: truth.shellVersion,
      sdkVersion: truth.sdk.version,
      minShell: { min: truth.minShell, max: truth.maxShell },
      addons: truth.addons.length,
      report,
      issues: truth.issues,
      drift,
    }, null, 2));
    process.exit(failed ? (truth.issues.length ? 2 : 1) : 0);
  }
  console.log('[audit-docs] 文档版本自检');
  console.log(`  真值：宿主 ${truth.shell.version} / SHELL_VERSION ${truth.shellVersion ?? '缺失'}；SDK ${truth.sdk.version}；插件 ${truth.addons.length} 个（minShell ${truth.minShell}–${truth.maxShell}）`);
  console.log(`  扫描：docs/**/*.md 与根 README.md 共 ${report.files} 个文件；命中锚点 ${report.anchors} 处；忽略标记 ${report.ignored} 行`);
  for (const issue of truth.issues) {
    console.log(`[真值] ${issue.file}${issue.line ? `:${issue.line}` : ''} ${issue.message}`);
  }
  for (const item of drift) {
    console.log(`[漂移] ${item.file}:${item.line} ${item.message}`);
  }
  if (failed) {
    console.log(`[audit-docs] 失败：${drift.length} 处文档漂移、${truth.issues.length} 处真值问题。修完再交付；历史叙述可加 <!-- audit-docs:ignore 原因 -->。`);
    process.exit(truth.issues.length ? 2 : 1);
  }
  console.log('[audit-docs] 通过：文档版本与源码真值一致（0 漂移）。');
}

main();
