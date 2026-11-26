/**
 * 宿主自身的事件声明清单。
 *
 * 宿主的发布方不是业务域，`registerDomain` 走不到，所以它和插件一样要有
 * 一份「声明即授权」的单一事实源：队列页的宿主卡片、发布前的声明校验、
 * 测试都读这里，避免出现「宿主偷偷发了事件、页面清单里却看不到」。
 *
 * 新增宿主事件时只改本文件——`host.events.push` 会按这份清单校验，
 * 清单外的类型推不出去（与插件 `api.events.push` 的规则一致）。
 */
import type { DomainEventDecl } from "@wb/sdk";

/** 宿主在事件里的「来源」标识，也是队列页宿主卡片的 domain。 */
export const HOST_DOMAIN = "host";

/** 系统就绪：所有已注册域（含异步 setup）落定后广播一次。 */
export const HOST_READY_TYPE = "host.ready";

/** `host.ready` 的载荷：发的那一刻谁已经注册好了。 */
export interface HostReadyPayload {
  /** 已注册的业务域 id（按字典序），不含 host 自己。 */
  domains: string[];
  /** 宿主版本，便于对照「就绪时跑的是哪一版」。 */
  version: string;
  /** 发出时间（毫秒时间戳）。 */
  at: number;
}

export const HOST_EVENT_DECLS: DomainEventDecl[] = [
  {
    type: HOST_READY_TYPE,
    description:
      "系统就绪：已安装的业务域全部注册完毕、异步基础流程也落定后由宿主广播一次（一个进程只有一次）；载荷带已注册域 id、宿主版本与发出时间。",
    mode: "broadcast",
  },
];
