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

/** 配置变更：宿主统一推送，只投给被改动的那一个域。 */
export const CONFIG_CHANGED_TYPE = "host.config-changed";

/** `host.config-changed` 的载荷：插件据此知道自己要刷新哪些项。 */
export interface ConfigChangedPayload {
  /** 被改动的域 id（与收件域相同，便于插件按事件体自证）。 */
  domain: string;
  /** 触发原因：改值 / 恢复默认 / 换方案。 */
  reason: "set" | "reset" | "scheme";
  /** 生效值真的变了的配置项 key（改名、切换参数相同的方案不会出现在这里）。 */
  itemKeys: string[];
  /** 变更后当前方案；null 表示回到声明默认值。 */
  activeSchemeId: string | null;
  activeSchemeName: string | null;
  at: number;
}

/**
 * 配置变更事件的定向声明：收件人白名单 = 当前所有声明了配置的域。
 *
 * 队列的 `validateTargets` 只做静态白名单子集校验（不支持通配），所以宿主每登记一份
 * 新的配置声明就重新 declare 一次，白名单跟着已注册的域走，不在代码里硬编码插件 id。
 */
export function configChangedDecl(targets: string[]): DomainEventDecl {
  return {
    type: CONFIG_CHANGED_TYPE,
    description:
      "配置变更：宿主统一配置中心保存了某个域的配置、恢复了默认值或切换了方案后，只向该域推送一次；载荷带原因、真正变化了的项和当前方案。插件用它刷新内存缓存。",
    mode: "targeted",
    targets: [...new Set(targets.map(String))],
  };
}
