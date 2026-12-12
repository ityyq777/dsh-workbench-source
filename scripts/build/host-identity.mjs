/**
 * 宿主身份改写：源码包名是 dsh-workbench，对外发布名是 dsh-workbench-host。
 *
 * dist:shell 与 stage-release 共用这一份幂等实现，保证「包名 = patch 行名 =
 * 客户端模块 id」三处始终一致。任一处掉队，DSH 的 client-modules 按 loader 行名
 * 解析模块时就会拿到名字不匹配的 manifest，然后静默丢弃宿主客户端——profile 里
 * 只有一个宿主 bundle、服务端全正常，前端却整块不渲染，一条报错都没有。
 * 机制与事故见 docs/AGENTS规范/03-安装与交付.md。
 */
import { readFileSync, writeFileSync } from "node:fs";

/** 源码里的内部包名（npm 上被无关项目占用，不能对外发布）。 */
export const LEGACY_HOST_NAME = "dsh-workbench";
/** 对外发布名，也是各子插件 dsh.client.inject 引用的模块 id。 */
export const PUBLISHED_HOST_NAME = "dsh-workbench-host";

/**
 * 把 patch 里的宿主行名改成 hostName。
 *
 * 块式（`name: 'dsh-workbench'` 独占一行）与流式（`{ id: workbench, name: 'dsh-workbench' }`）
 * 两种写法都要改：子插件的宿主行故意写成流式（插件市场那套逐行正则会误判冲突）。
 * 已经改好的文件原样返回，重复执行不会报错。
 */
export function rewriteHostPatch(file, hostName = PUBLISHED_HOST_NAME) {
  const src = readFileSync(file, "utf8");
  // 源码里的内部名与上一次改写过的发布名都要归一到 hostName（NPM_HOST_NAME 可换发布名）。
  const pattern = /(\bname:\s*)(['"]?)(?:dsh-workbench|dsh-workbench-host)\2(?=\s*(?:[,}#]|$))/gm;
  const next = src.replace(
    pattern,
    (_match, key, quote) => `${key}${quote}${hostName}${quote}`,
  );
  if (/name:\s*['"]?dsh-workbench(?![-.\w])/u.test(next)) {
    throw new Error(`patch 里的宿主名没有全部改写：${file}`);
  }
  if (next !== src) writeFileSync(file, next);
}

/**
 * 把客户端 bundle 的模块 id 改成 hostName。
 *
 * 与 patch 同理：id 必须等于子插件 inject 的名字，否则模块注册上了也没人找得到。
 * 已经是 hostName 的文件原样返回。
 */
export function rewriteHostClient(file, hostName = PUBLISHED_HOST_NAME) {
  const src = readFileSync(file, "utf8");
  for (const name of [LEGACY_HOST_NAME, PUBLISHED_HOST_NAME]) {
    if (name === hostName) continue;
    const token = `id: "${name}"`;
    if (!src.includes(token)) continue;
    writeFileSync(file, src.replace(token, `id: "${hostName}"`));
    return;
  }
  if (!src.includes(`id: "${hostName}"`)) {
    throw new Error(`客户端 bundle 里没有可改写的宿主模块 id：${file}`);
  }
}
