/**
 * 云端与自动化域的宿主配置项声明：自动化页、云端连接。
 *
 * 「云端连接」四项的值不在本机 meta，而是 cloud-config.json（`storage: "cloud"`），
 * 声明仍留在同一棵树里，配置页因此不需要「整组换成云端卡」的特殊渲染。
 * 顶层树与扁平导出在 `host-config-items.ts` 里装配。
 */
import type { HostConfigItemDecl, HostConfigNode } from "./host-config-types.js";

export const AUTOMATION_ITEMS: HostConfigItemDecl[] = [

  {
    id: "automation.maxRules",
    type: "number",
    uiType: "slider",
    defaultValue: 50,
    min: 1,
    max: 500,
    step: 1,
    label: "规则数量上限",
    description: "自动化规则总数的上限，范围 1–500 条，默认 50 条。达到上限后再新建会被拒绝并提示规则数量已达上限，已有规则照常运行；调到 500 等于基本不设限，但规则越多调度开销越大。",
  },

  {
    id: "automation.perHour",
    type: "number",
    uiType: "slider",
    defaultValue: 60,
    min: 1,
    max: 600,
    step: 1,
    label: "每规则每小时上限",
    description: "同一条规则一小时内最多运行几次，范围 1–600 次，默认 60 次。统计窗口是最近 60 分钟，被跳过（条件不满足、并发已满等）的运行不计入；超过上限的触发会记一条超出上限的跳过记录，定时规则仍会排下一次。",
  },

  {
    id: "automation.pollInTimeline",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "排期包含秒级轮询",
    description: "默认关闭。连接器抓取、邮件自动同步这类「每 30 秒检查一次到期项」的常驻轮询只计数、不进入「排期」时间线；打开后按实际秒级时刻展开，仍受单规则 48 条上限约束。",
  },
];

/**
 * 云端连接的四项：值不在本机 meta，而是 cloud-config.json（`storage: "cloud"`）。
 * 声明放在同一棵树里，配置页因此不再需要「整组换成云端卡」的特殊渲染——这四项与
 * 同步策略行一样是普通配置行，条件也只依赖 `cloud.mode` 这个真配置项。
 */
export const CLOUD_CONNECTION_ITEMS: HostConfigItemDecl[] = [
  {
    id: "cloud.mode",
    type: "string",
    uiType: "select",
    storage: "cloud",
    defaultValue: "none",
    min: 0,
    max: 0,
    step: 0,
    label: "云端类型",
    description: "云端连接的类型：仅本机不连云端，数据只留在本机；私人云端连自己部署的服务端，填服务端地址与访问密钥；共享云端走多用户账号登录。切换类型会清空本机同步游标并重新全量同步，业务数据不受影响；选仅本机后与云端相关的同步策略行不再显示。",
    options: [
      { value: "none", label: "仅本机" },
      { value: "private", label: "私人云端" },
      { value: "shared", label: "共享云端" },
    ],
  },
  {
    id: "cloud.privateUrl",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "私人云端地址",
    description: "私人云端的服务端地址，例如 http://192.168.1.10:8792，可省略协议（默认按 http 处理）。只支持 http 与 https，结尾多余的斜杠会被去掉；改动地址后会按新地址重建同步凭据，并把本机同步游标清空、重新全量同步一次。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
  {
    id: "cloud.privateSecret",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "访问密钥",
    description: "私人云端的访问密钥，必须与服务端配置的密钥一致才能同步。输入框始终为空，留空保存表示沿用已保存的密钥；换密钥时填入新值，保存后立即用新密钥重建凭据，失败会保留旧值并提示。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
  {
    id: "cloud.deviceName",
    type: "string",
    uiType: "input",
    storage: "cloud",
    defaultValue: "",
    min: 0,
    max: 0,
    step: 0,
    label: "本机设备名",
    description: "本机在私人云端上显示的设备名，方便同一服务端的多台设备之间区分。留空表示沿用 DSH Web；改名只影响后续同步请求里的展示名，不会改设备 id，也不会让已有数据重新归属。",
    condition: { dependent_config_key: "cloud.mode", condition_value: "private" },
  },
];

/** 自动化页分组节点。 */
export const AUTOMATION_GROUP: HostConfigNode = {
  kind: "group",
  id: "automation",
  title: { zh: "自动化页", en: "Automation" },
  children: AUTOMATION_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 云端连接分组节点，挂在「备份与同步」下。 */
export const CLOUD_CONNECTION_GROUP: HostConfigNode = {
  kind: "group",
  id: "cloud.connection",
  title: { zh: "云端连接", en: "Cloud connection" },
  children: CLOUD_CONNECTION_ITEMS.map((item) => ({ kind: "item", item })),
};
