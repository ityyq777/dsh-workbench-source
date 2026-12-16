/**
 * 资源插件配置声明。方案由宿主配置中心保存（host_config_scheme），
 * 整份 localOnly：根路径与配额都描述这台机器上的库，不跟着账号同步。
 *
 * 声明写成树：分组用 children 直接带配置项，顺序就是配置页顺序；
 * parent / group / order 都由宿主按位置推导。
 */
const CONFIG_NODES = [
  {
    kind: "group", key: "store", title: "对象库", description: "Object store",
    children: [
      {
        kind: "item", key: "store.rootPath", name: "对象库根路径", valueType: "string", uiType: "input", default: "",
        description: "这台机器上存放对象的目录；不同设备可以不同，根下内容按 sha 对齐。",
      },
      {
        kind: "item", key: "store.quotaGB", name: "本机配额（GB）", valueType: "number", uiType: "slider", default: 10,
        min: 1, max: 1000, step: 1,
        description: "本机对象总大小上限，超出后拒绝导入",
      },
      {
        kind: "item", key: "store.trashDays", name: "回收站保留天数", valueType: "number", uiType: "slider", default: 0,
        min: 0, max: 365, step: 1,
        description: "0 表示不自动清空回收站，由用户手动清理",
      },
      {
        kind: "item", key: "store.stagingDays", name: "临时文件保留天数", valueType: "number", uiType: "slider", default: 7,
        min: 1, max: 30, step: 1,
        description: "导入/下载中断留下的 .part 超过这个天数会被清理",
      },
      {
        kind: "item", key: "store.blobGraceDays", name: "无引用对象宽限期", valueType: "number", uiType: "slider", default: 7,
        min: 1, max: 90, step: 1,
        description: "没有资源引用后，对象在这段时间内仍保留，便于恢复",
      },
      {
        kind: "item", key: "store.autoScan", name: "打开时巡检", valueType: "boolean", uiType: "switch", default: true,
        description: "进入资源页时检查根、对象与行是否对得上",
      },
    ],
  },
  {
    kind: "group", key: "cloud", title: "云端同步", description: "Cloud sync",
    children: [
      {
        kind: "item", key: "cloud.uploadOnImport", name: "导入后上传到云端", valueType: "boolean", uiType: "switch", default: true,
        description: "关闭后导入只留在本机；缺云补传也不再执行",
      },
      {
        kind: "item", key: "cloud.pullAllBytes", name: "全量拉取字节", valueType: "boolean", uiType: "switch", default: false,
        description: "开启后会把云端有、本机没有的字节全部下载；只影响字节，不影响元数据对账",
      },
      {
        kind: "item", key: "cloud.uploadChunked", name: "分片上传", valueType: "boolean", uiType: "switch", default: true,
        description: "大文件按分片上传，可断点续传；关闭则整文件 PUT",
      },
      {
        kind: "item", key: "cloud.chunkMB", name: "分片大小（MB）", valueType: "number", uiType: "slider", default: 8,
        min: 5, max: 64, step: 1,
        description: "S3 后端下限 5MB；200MB 的文件在 8MB 分片下约 25 片",
      },
      {
        kind: "item", key: "cloud.maxConcurrent", name: "同时传输数", valueType: "number", uiType: "slider", default: 2,
        min: 1, max: 4, step: 1,
        description: "同一时间最多跑几个上传/下载",
      },
    ],
  },
  {
    kind: "group", key: "ui", title: "界面", description: "Interface",
    children: [
      {
        kind: "item", key: "ui.pageSize", name: "列表每页条数", valueType: "number", uiType: "slider", default: 50,
        min: 20, max: 200, step: 1,
        description: "资源列表默认每页显示多少项",
      },
      {
        kind: "item", key: "ui.autoDownloadOnOpen", name: "双击打开时自动下载", valueType: "boolean", uiType: "switch", default: false,
        description: "关闭时双击尚未下载到本机的文件会先询问是否下载；开启后直接加入下载队列",
      },
    ],
  },
];

/** 深度优先收集配置项 key，界面与校验都用它。 */
function collectKeys(list: any[]): string[] {
  const keys: string[] = [];
  for (const node of list) {
    if (node.kind === "group") keys.push(...collectKeys(node.children || []));
    else keys.push(node.key);
  }
  return keys;
}

export function configDecl() {
  // 根路径与配额都是本机事实，整份方案只存本机。
  return { nodes: CONFIG_NODES, localOnly: true };
}

export const CONFIG_KEYS = collectKeys(CONFIG_NODES);
