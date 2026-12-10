/**
 * 最小 ustar + gzip 打包器（只写普通文件，mode 0644、mtime 0，保证可复现）。
 * 与 packages/shell/src/tar.ts 的读取端严格对应：name/prefix + ustar magic + checksum。
 */
import { gzipSync } from "node:zlib";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";

const BLOCK = 512;
const SKIP = new Set(["node_modules", ".git", ".DS_Store", "dist"]);

function octal(n, len) {
  return n.toString(8).padStart(len - 1, "0") + "\0";
}

function put(buf, str, offset, len) {
  Buffer.from(str, "utf8").copy(buf, offset, 0, len);
}

function header(name, size, mode = 0o644) {
  const h = Buffer.alloc(BLOCK, 0);
  let prefix = "";
  let short = name;
  if (Buffer.byteLength(name) > 100) {
    // 从右往左找切分点：suffix<=100 且 prefix<=155
    let cut = -1;
    for (let i = name.length - 1; i > 0; i--) {
      if (name[i] !== "/") continue;
      const suffix = name.slice(i + 1);
      const head = name.slice(0, i);
      if (Buffer.byteLength(suffix) <= 100 && Buffer.byteLength(head) <= 155) {
        cut = i;
        break;
      }
    }
    if (cut < 0) throw new Error("路径过长，无法写入 ustar：" + name);
    prefix = name.slice(0, cut);
    short = name.slice(cut + 1);
  }
  put(h, short, 0, 100);
  put(h, octal(mode, 8), 100, 8);
  put(h, octal(0, 8), 108, 8); // uid
  put(h, octal(0, 8), 116, 8); // gid
  put(h, octal(size, 12), 124, 12);
  put(h, octal(0, 12), 136, 12); // mtime = 0
  put(h, "        ", 148, 8); // checksum 先按空格算
  put(h, "0", 156, 1); // regular file
  put(h, "ustar\0", 257, 6);
  put(h, "00", 263, 2);
  put(h, "root", 265, 32);
  put(h, "root", 297, 32);
  put(h, octal(0, 8), 329, 8);
  put(h, octal(0, 8), 337, 8);
  put(h, prefix, 345, 155);
  let sum = 0;
  for (let i = 0; i < BLOCK; i++) sum += h[i];
  put(h, sum.toString(8).padStart(6, "0") + "\0 ", 148, 8);
  return h;
}

function walk(root, dir, out) {
  for (const name of readdirSync(dir ? join(root, dir) : root).sort()) {
    if (SKIP.has(name) || name.endsWith(".tgz")) continue;
    const rel = dir ? dir + "/" + name : name;
    const abs = join(root, rel);
    const st = statSync(abs);
    if (st.isDirectory()) walk(root, rel, out);
    else if (st.isFile()) out.push(rel);
  }
}

/** 打包目录为 .tgz Buffer。 */
export function packAddonDir(dir) {
  const files = [];
  walk(dir, "", files);
  if (!files.length) throw new Error("目录为空：" + dir);
  const chunks = [];
  for (const rel of files) {
    const data = readFileSync(join(dir, rel.split("/").join(sep)));
    chunks.push(header(rel, data.length), data);
    const pad = (BLOCK - (data.length % BLOCK)) % BLOCK;
    if (pad) chunks.push(Buffer.alloc(pad, 0));
  }
  chunks.push(Buffer.alloc(BLOCK * 2, 0));
  return gzipSync(Buffer.concat(chunks), { level: 9 });
}
