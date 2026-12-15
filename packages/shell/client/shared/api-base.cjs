"use strict";

/**
 * 工作台 HTTP API 的挂载前缀。
 *
 * 宿主客户端桥、宿主内建页与插件统一从这里取（插件侧通过 api.basePath / host.basePath），
 * 换挂载前缀只改这一处，不再散落写死 /workbench/api。
 */
var API_BASE = "/workbench/api";

module.exports = { API_BASE: API_BASE };
