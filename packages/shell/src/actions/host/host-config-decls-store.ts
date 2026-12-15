/**
 * 存储域的宿主配置项声明：本机存储与云端传输。
 *
 * 这两组整体搬进资源页的「库设置」弹层渲染（节点上的 `view: "store"`），
 * 但声明仍然留在宿主配置树里，读写与展示都走同一份声明。
 * 顶层树与扁平导出在 `host-config-items.ts` 里装配。
 */
import type { HostConfigItemDecl, HostConfigNode } from "./host-config-types.js";

export const STORE_LOCAL_ITEMS: HostConfigItemDecl[] = [

  {
    id: "store.quotaGB",
    type: "number",
    uiType: "slider",
    defaultValue: 10,
    min: 1,
    max: 1000,
    step: 1,
    label: "本机配额（GB）",
    description: "资源库在本机允许占用的对象总大小，范围 1–1000 GB，默认 10 GB。导入文件或压缩包前会先算已用加本次是否超过配额，超了就整批拒绝并提示超过配额。只统计对象字节，不含数据库与临时文件，磁盘剩余空间另有独立检查。",
  },

  {
    id: "store.trashDays",
    type: "number",
    uiType: "slider",
    defaultValue: 30,
    min: 0,
    max: 365,
    step: 1,
    label: "回收站保留天数",
    description: "回收站里的内容保留多少天后永久删除，范围 0–365 天，默认 30 天。大于 0 时每次巡检会把超过天数的批次整批删掉；设为 0 就不再自动清空，只能手动删。删掉的是资源行，对象文件要等「清理无引用」按宽限期回收。",
  },

  {
    id: "store.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    label: "临时文件保留天数",
    description: "导入或下载中断后留在 staging 目录的临时文件保留多少天，范围 1–30 天，默认 7 天。每次巡检按文件修改时间删掉超期文件；天数短能尽快回收磁盘，但中断的下载也就失去断点续传的余地。",
  },

  {
    id: "store.blobGraceDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 90,
    step: 1,
    label: "无引用对象宽限期（天）",
    description: "资源失去最后一个引用后，对象字节再保留多少天，范围 1–90 天，默认 7 天。点「清理无引用」时，只有超过宽限期且没有任何未删除文件引用的对象才删行删文件，隔离区里的超期文件也按同一宽限期清掉。调大给误删留出更长的恢复窗口，占盘也更久。",
  },

  {
    id: "store.autoScan",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "打开资源页时巡检",
    description: "开关型，默认打开。当前版本进入资源页不会读取这个键，巡检仍由宿主启动时与资源页「巡检一致性」按钮触发；改开或改关都不会改变巡检的时机与范围。",
  },

  {
    id: "ui.autoDownloadOnOpen",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "双击打开时自动下载",
    description: "开关型，默认关闭。双击尚未下载到本机的文件时，关闭会先弹窗询问是否下载，确认后才加入下载队列；开启则直接加入下载队列。不影响已在本机的文件与目录。",
  },
];

export const STORE_CLOUD_ITEMS: HostConfigItemDecl[] = [

  {
    id: "cloud.uploadOnImport",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "导入后上传字节",
    description: "导入资源后是否把新字节传到云端，默认打开。开启时导入完成即入队上传，对账时还会补传本机有、云端缺的对象；关闭后资源库退回纯本地，缺的字节不会被自动补上。",
  },

  {
    id: "cloud.pullAllBytes",
    type: "boolean",
    uiType: "switch",
    defaultValue: false,
    min: 0,
    max: 0,
    step: 0,
    label: "全量拉取字节（仅字节）",
    description: "是否把云端有、本机缺的字节整批下载到本机，默认关闭。打开后每次对账都会为缺字节的未删除文件排队下载，只补对象字节、不动元数据；关闭时这些文件只保留引用，不会自动补齐。",
  },

  {
    id: "cloud.uploadChunked",
    type: "boolean",
    uiType: "switch",
    defaultValue: true,
    min: 0,
    max: 0,
    step: 0,
    label: "分片上传",
    description: "上传大文件时是否分片，默认打开。打开时分片发送并在库里记下已完成的分片，中断后重传只补没完成的那几片；关闭后整文件一次 PUT，实现简单，但中断只能从头再来。",
  },

  {
    id: "cloud.chunkMB",
    type: "number",
    uiType: "slider",
    defaultValue: 8,
    min: 5,
    max: 64,
    step: 1,
    label: "分片大小（MB）",
    description: "分片上传时每片的字节数，范围 5–64 MB，默认 8 MB。S3 兼容后端要求每片至少 5 MB，配置低于下限也按 5 MB 发；片数按文件大小除以片长向上取整，200 MB 的文件用 8 MB 约 25 片，片越小重传代价越低、请求越多。",
  },

  {
    id: "cloud.maxConcurrent",
    type: "number",
    uiType: "slider",
    defaultValue: 2,
    min: 1,
    max: 4,
    step: 1,
    label: "并发传输数",
    description: "同一时刻允许跑几个传输任务，范围 1–4，默认 2。当前实现里传输队列一次只处理一个任务，改大改小都不会改变实际的并发数，也不会加快导入或云端同步。",
  },

  {
    id: "cloud.stagingDays",
    type: "number",
    uiType: "slider",
    defaultValue: 7,
    min: 1,
    max: 30,
    step: 1,
    label: "未完成传输保留天数",
    description: "未完成上传或下载留下的临时文件保留多少天，范围 1–30 天，默认 7 天。实际清理读的是「临时文件保留天数」（store.stagingDays），这个键目前不参与 staging 清理，改它不会让临时文件提前或延后删除。",
  },
];

/** 本机存储分组节点：客户端按 `view: "store"` 把它渲染进资源页的「库设置」弹层。 */
const STORE_LOCAL_GROUP: HostConfigNode = {
  kind: "group",
  id: "store.local",
  view: "store",
  title: { zh: "本机存储", en: "Local storage" },
  children: STORE_LOCAL_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 云端传输分组节点，同样进「库设置」弹层。 */
const STORE_CLOUD_GROUP: HostConfigNode = {
  kind: "group",
  id: "store.cloud",
  view: "store",
  title: { zh: "云端传输", en: "Cloud transfer" },
  children: STORE_CLOUD_ITEMS.map((item) => ({ kind: "item", item })),
};

/** 「数据与存储」顶层分组下的两个叶子分组。 */
export const STORAGE_GROUPS: HostConfigNode[] = [STORE_LOCAL_GROUP, STORE_CLOUD_GROUP];
