"use strict";
/**
 * 宿主信封解码：/workbench/api 的返回形态只有一种（{ok, result, error}）。
 *
 * 以前每个插件各写一份 unwrap / payloadOf / asEnvelope / errText，规则还互相漂移：
 * 有的只判 ok === true（老宿主返回裸结果就直接判失败），有的空错误给「请求失败」、
 * 有的给「未知错误」。这里只留一份，插件一律从这里取。
 */

var DEFAULT_ERROR = "操作失败";

/**
 * 拆信封并抛错。
 *
 * ok:false 必须抛：服务端拒绝（锁定、权限、schema、重名）就是 HTTP 500 + {ok:false,error}，
 * 原样返回会让调用方的 .catch 全成死代码，界面「保存成功」却什么都没发生。
 * ⚠️ 只判顶层 ok，业务结果自己的 ok 字段嵌在 result 里，不受影响。
 */
function unwrap(reply) {
  if (reply && reply.ok === false) {
    var error = new Error(reply.error || reply.message || DEFAULT_ERROR);
    if (reply.code !== undefined) error.code = reply.code;
    error.payload = reply;
    throw error;
  }
  return reply && reply.result !== undefined ? reply.result : reply;
}

/**
 * 拆信封但不抛错：把任意返回值归一成 {ok, result, error}。
 *
 * 给「状态层拿信封办事、自己决定怎么提示」的 store 用；它们要把失败原因留在
 * state 里渲染，不能让异常打断 loading 收尾。
 */
function asEnvelope(reply) {
  if (reply && typeof reply.ok === "boolean") return reply;
  return { ok: true, result: reply };
}

/** 调宿主 action 并拆信封：envelope.call(api, "sites.list", args)。 */
function call(api, action, args) {
  return Promise.resolve(api.call(action, args || {})).then(unwrap);
}

/** 异常转界面文案：字符串原样，Error 取 message/error，空值归一到 fallback。 */
function errText(error, fallback) {
  if (!error) return fallback || DEFAULT_ERROR;
  if (typeof error === "string") return error;
  return error.message || error.error || String(error);
}

module.exports = {
  unwrap: unwrap,
  call: call,
  asEnvelope: asEnvelope,
  errText: errText,
  DEFAULT_ERROR: DEFAULT_ERROR,
};
