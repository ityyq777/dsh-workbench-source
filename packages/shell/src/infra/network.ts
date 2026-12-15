/**
 * 兼容壳：`packages/shell/src/index.ts` 按 `./infra/network.js` 引这个入口。
 *
 * 宿主包是 ESM（package.json type=module）+ NodeNext，`network.js` 不会解析到
 * `network/index.ts` 的目录索引（实测 tsc 报 TS2307、Node 报 ERR_MODULE_NOT_FOUND），
 * 所以这里只做再导出；实现按职责拆在 `infra/network/` 子目录，各文件头写明自己管
 * 哪几条路由/哪一段职责。
 */
export { installNetwork } from "./network/index.js";
export type { NetworkContext, NetworkPorts, ResourceContentResult } from "../types/host-ports.js";
