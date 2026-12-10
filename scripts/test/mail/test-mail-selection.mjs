#!/usr/bin/env node
// 邮件批量选择：跨页勾选、筛选变化清空、一次选中全部筛选结果的自测。
//
// 用与 packages/addons/mail/test/bulk-ui.test.mjs 相同的轻量 React 桩直接跑 useBulk，
// 不启动浏览器；断言落在「勾选集合是否跨页保留」「筛选变化是否清空并提示」
// 「全部选中的分页拉取与上限」三件事上。
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const bulk = require("../../../packages/addons/mail/client/views/bulk.cjs");

function message(id, overrides = {}) {
  return { id, uid: 1, uidValidity: 9, accountId: id, mailbox: "INBOX", subject: "主题" + id, flags: "", ...overrides };
}

function harness(extra = {}) {
  const slots = [], calls = [];
  let index = 0;
  const React = {
    useState(v) { const i = index++; if (!(i in slots)) slots[i] = v; return [slots[i], (f) => { slots[i] = typeof f === "function" ? f(slots[i]) : f; }]; },
    useRef(v) { return (slots[index++] ||= { current: v }); },
    useEffect() {},
  };
  const h = (type, props, ...children) => ({ type, props: props || {}, children });
  const kidsOf = (n) => {
    const own = n && n.children;
    const c = n && (own && own.length ? own : n.props && n.props.children);
    return c == null ? [] : Array.isArray(c) ? c : [c];
  };
  const text = (n) => (typeof n === "string" ? n : Array.isArray(n) ? n.map(text).join("") : kidsOf(n).map(text).join(""));
  const walk = (n) => (Array.isArray(n) ? n.flatMap(walk) : n && typeof n === "object" ? [n, ...kidsOf(n).flatMap(walk)] : []);
  const api = {
    call(action, args) {
      calls.push([action, args]);
      if (action === "mail.messageGet") return message(args.id);
      if (action === "mail.messageDelete") return { trashed: true };
      if (action === "mail.messageMarkRead") return { updated: 1 };
      throw new Error("未预期的 action：" + action);
    },
    ...(extra.api || {}),
  };
  function render(props) {
    index = 0;
    return bulk.useBulk({
      React, h, api, accounts: [], refresh: () => {},
      blocked: false, items: props.items || [], scope: props.scope,
      filterArgs: props.filterArgs, fetchAll: props.fetchAll,
      canSelectAll: props.canSelectAll, selectAllReason: props.selectAllReason,
    });
  }
  const btn = (ui, label) => {
    for (const root of [ui.tools, ui.toolbar]) {
      const hit = walk(root).find((n) => n.props && typeof n.props.onClick === "function" && text(n).includes(label));
      if (hit) return hit.props;
    }
    throw new Error("找不到按钮：" + label + "；现有：" + [ui.tools, ui.toolbar].map((r) => walk(r).map(text).join("|")).join(" / "));
  };
  const hasText = (ui, label) => [ui.tools, ui.toolbar].some((r) => walk(r).map(text).join("|").includes(label));
  return { React, h, calls, render, btn, hasText };
}

const page1 = [message("a"), message("b"), message("c")];
const page2 = [message("d"), message("e"), message("f", { flags: "\\Seen" })];

// 1) 翻页保留：第 1 页勾 2 封，翻到第 2 页仍带着，再勾 1 封 → 3 封，其中 2 封在其他页。
{
  const t = harness();
  let ui = t.render({ items: page1, scope: "filter-1" });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "filter-1" });
  ui.wrapRow(page1[0], {}).children[0].props.onChange({ target: { checked: true } });
  ui.wrapRow(page1[1], {}).children[0].props.onChange({ target: { checked: true } });
  ui = t.render({ items: page2, scope: "filter-1" });
  assert.ok(t.hasText(ui, "已选 2 封（其中 2 封在其他页）"), "第 2 页应仍显示第 1 页勾的 2 封");
  ui.wrapRow(page2[0], {}).children[0].props.onChange({ target: { checked: true } });
  ui = t.render({ items: page2, scope: "filter-1" });
  assert.ok(t.hasText(ui, "已选 3 封（其中 2 封在其他页）"));
  assert.ok(t.btn(ui, "移入废纸篓（3）"), "批量按钮按总数计数");
  // 跨页执行：确认后两页各封都要真的各发一次 delete。
  t.btn(ui, "移入废纸篓（3）").onClick(); ui = t.render({ items: page2, scope: "filter-1" });
  assert.ok(t.hasText(ui, "确认将 3 封邮件移入废纸篓"), "确认范围写的是总数");
  const go = t.btn(ui, "确认移入废纸篓");
  await go.onClick();
  const deleted = t.calls.filter(([n]) => n === "mail.messageDelete").map(([, a]) => a.id).sort();
  assert.deepEqual(deleted, ["a", "b", "d"]);
  console.log("跨页保留与跨页执行：通过");
}

// 2) 筛选变化清空：scope 变了 → 勾选清零并有提示；同一 scope 内翻页不清。
{
  const t = harness();
  let ui = t.render({ items: page1, scope: "filter-1" });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "filter-1" });
  t.btn(ui, "本页全选").onClick(); ui = t.render({ items: page1, scope: "filter-1" });
  assert.ok(t.hasText(ui, "已选 3 封"));
  ui = t.render({ items: page2, scope: "filter-2" });
  assert.ok(t.hasText(ui, "筛选条件已变化，已清空之前的勾选"), "换筛选应提示已清空");
  assert.ok(!t.hasText(ui, "已选"), "换筛选后不应再有已选计数");
  assert.ok(t.btn(ui, "选择邮件"), "换筛选退出选择模式，避免带着旧勾选误操作");
  console.log("筛选变化清空并提示：通过");
}

// 3) 选中全部筛选结果：分页拉取直到 hasMore=false，汇总成完整集合。
{
  const pages = [
    { items: page1, hasMore: true, nextCursor: "c1" },
    { items: page2, hasMore: false },
  ];
  const asked = [];
  const t = harness();
  const fetchAll = (cursor) => { asked.push(cursor); return pages[cursor ? 1 : 0]; };
  let ui = t.render({ items: page1, scope: "s1", filterArgs: { q: "发票" }, fetchAll });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "s1", filterArgs: { q: "发票" }, fetchAll });
  await t.btn(ui, "选中全部筛选结果").onClick();
  ui = t.render({ items: page1, scope: "s1", filterArgs: { q: "发票" }, fetchAll });
  assert.deepEqual(asked, [undefined, "c1"]);
  assert.ok(t.hasText(ui, "已选 6 封（其中 3 封在其他页）"), "两页 6 封应全部选中");
  console.log("选中全部筛选结果（分页拉取）：通过");
}

// 4) 上限：达到 2000 封要明说「已选中前 N 封」，不静默少选。
{
  const many = Array.from({ length: bulk.SELECT_ALL_CAP + 50 }, (_, i) => message("m" + i, { accountId: "acc" }));
  const fetchAll = () => ({ items: many, hasMore: true, nextCursor: "next" });
  const t = harness();
  let ui = t.render({ items: page1, scope: "cap", fetchAll });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "cap", fetchAll });
  await t.btn(ui, "选中全部筛选结果").onClick();
  ui = t.render({ items: page1, scope: "cap", fetchAll });
  assert.ok(t.hasText(ui, `已选中前 ${bulk.SELECT_ALL_CAP} 封`), "到上限应有明确提示");
  console.log("上限提示：通过");
}

// 5) 服务器搜索结果（fetchAll=null）：没有「选中全部」按钮，并说明原因。
{
  const t = harness();
  const reason = "服务器搜索结果可能被截断，请先清除服务器搜索再用本地筛选全选";
  let ui = t.render({ items: page1, scope: "server", fetchAll: null, canSelectAll: false, selectAllReason: reason });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "server", fetchAll: null, canSelectAll: false, selectAllReason: reason });
  assert.throws(() => t.btn(ui, "选中全部筛选结果"), /找不到按钮/);
  assert.ok(t.hasText(ui, reason), "禁用原因要写出来");
  console.log("服务器搜索结果禁用全选：通过");
}

// 6) 退出选择模式立即清空勾选并收起选择条。
{
  const t = harness();
  let ui = t.render({ items: page1, scope: "x" });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "x" });
  t.btn(ui, "本页全选").onClick(); ui = t.render({ items: page1, scope: "x" });
  assert.ok(t.hasText(ui, "已选 3 封"));
  t.btn(ui, "退出选择").onClick(); ui = t.render({ items: page1, scope: "x" });
  assert.ok(!t.hasText(ui, "已选"), "退出后不应残留计数");
  assert.equal(ui.wrapRow(page1[0], "row"), "row", "退出后不再包勾选框");
  console.log("退出选择清空：通过");
}

// 7) 未读维度：跨页选中里已读的邮件不计入「标为已读」。
{
  const t = harness();
  let ui = t.render({ items: page1, scope: "u" });
  t.btn(ui, "选择邮件").onClick(); ui = t.render({ items: page1, scope: "u" });
  ui.wrapRow(page1[0], {}).children[0].props.onChange({ target: { checked: true } });
  ui.wrapRow(page2[2], {}).children[0].props.onChange({ target: { checked: true } });
  ui = t.render({ items: page2, scope: "u" });
  assert.ok(t.btn(ui, "标为已读（1）"), "已读的勾选项不重复标记");
  t.btn(ui, "标为已读（1）").onClick(); ui = t.render({ items: page2, scope: "u" });
  const go = t.btn(ui, "确认标为已读");
  await go.onClick();
  assert.deepEqual(t.calls.filter(([n]) => n === "mail.messageMarkRead").map(([, a]) => a.id), ["a"]);
  console.log("未读维度：通过");
}

console.log("MAIL SELECTION TEST PASS");
