# 资源插件 CHANGELOG

> 包名：`dsh-workbench-resources`；当前版本：0.1.0（以 `package.json` 为准）。
> 源码入口 `lib/index.js` 只保留用途与当前版本，版本历史统一记录在这里。

## 0.1.0 — 2026-12-12

- 首个版本：本地对象库（内容寻址 `objects/aa/bb/<sha256>`）、目录树（`parent_id`/`path`/`sort`/`depth`）、
  迁移/复制导入、软删与按批恢复、巡检与 GC、内容读取 hook。
- 云端字节面：分片上传（默认）与整文件切换、按资源手动拉取、`cloud.pullAllBytes` 全量拉取、
  缺云补传、配额预检、断点续传。
- 客户端两个视图：资源（目录树 + 列表 + 详情 + 导入向导）与库健康（根状态、回收站、GC、传输）。
