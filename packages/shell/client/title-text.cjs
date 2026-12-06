// 本地化标题取值：插件可以声明 `title: "任务"` 或 `title: { zh: "工资记录", en: "Records" }`，
// 宿主渲染前必须过这一层。直接把对象塞进 React children 会抛
// 「Minified React error #31: object with keys {zh, en}」，整块槽位 crash（2026-12-06 事故）。
"use strict";

/**
 * @param {string | { zh?: string, en?: string } | null | undefined} title 标题（字符串或本地化对象）
 * @param {string} lang 当前语言（`zh` / `en`）
 * @returns {string} 可直接渲染的字符串，取不到返回空串
 */
function pickTitle(title, lang) {
  if (!title) return "";
  if (typeof title === "string") return title;
  if (typeof title !== "object") return "";
  return title[lang] || title.zh || title.en || "";
}

module.exports = { pickTitle: pickTitle };
