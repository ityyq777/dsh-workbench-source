/**
 * 弹幕批量 action 用例：danmaku.bulkCreate / bulkUpdate / bulkRemove。
 *
 * 守的是批量语义本身：全部成功才落库、任一条失败整批回滚并带逐条原因、
 * dryRun 不写库、批内查重、已删 id 再删报错、rev 每批最多 +1、
 * 事件只在成功后发一次。校验细节（取值范围、空白折叠）属于单条 action，这里只取代表。
 */
import { DatabaseSync } from "node:sqlite";

const { ensureSchema, liveRows } = await import("../../../packages/addons/danmaku/lib/db/db.js");
const { registerManageActions } = await import("../../../packages/addons/danmaku/lib/actions/manage.js");
const { registerBulkActions } = await import("../../../packages/addons/danmaku/lib/actions/bulk.js");

function assert(cond, msg) {
  if (!cond) throw new Error("ASSERT: " + msg);
}

function assertThrows(fn, expect, label) {
  try {
    fn();
  } catch (error) {
    const message = String((error && error.message) || error);
    assert(message.includes(expect), `${label}：期望错误包含「${expect}」，实际「${message}」`);
    return error;
  }
  throw new Error(`ASSERT: ${label} 期望抛错但没有抛`);
}

const db = new DatabaseSync(":memory:");
ensureSchema(db);

const defs = {};
const events = [];
const api = {
  db,
  log: () => {},
  action(name, def) {
    defs[name] = def;
  },
};
const deps = {
  db,
  player: { preview: () => null },
  desktop: {},
  log: () => {},
  changed: (reason, id) => events.push({ reason, id }),
};
registerManageActions(api, deps);
registerBulkActions(api, deps);

function call(name, args) {
  return defs[name].execute(args, { origin: "ui" });
}

function bodies() {
  return liveRows(db).map((row) => row.body);
}

// ── 1. 三个 action 都注册了，且带 dryRun 与逐条回执说明 ──
for (const name of ["danmaku.bulkCreate", "danmaku.bulkUpdate", "danmaku.bulkRemove"]) {
  assert(typeof defs[name] === "object" && typeof defs[name].execute === "function", `注册了 ${name}`);
  assert(defs[name].input.properties.dryRun, `${name} 声明 dryRun`);
  assert(defs[name].description.includes("第 N 条") || defs[name].description.includes("逐条回执"), `${name} 说明批量语义`);
}
assert(defs["danmaku.bulkCreate"].input.properties.records.items.required[0] === "body", "bulkCreate 记录必填 body");

// ── 2. 全合法：四条一次写入，事件只发一次，回执按顺序带 id ──
const created = call("danmaku.bulkCreate", {
  records: [
    { body: "先喝水再继续", tone: "accent" },
    { body: "记得备份", card: false },
    { body: "  多余   空白   " },
    { body: "今天早点睡", chance: 3 },
  ],
});
assert(created.created === 4 && created.ids.length === 4, "四条全部写入：" + JSON.stringify(created));
assert(
  created.results.every((item, i) => item.index === i + 1 && item.ok === true && item.id),
  "回执 index 从 1 递增且带 id",
);
assert(bodies().length === 4 && bodies().includes("多余 空白"), "空白折叠后入库");
assert(events.length === 1 && events[0].reason === "bulkCreate", "成功后只发一次 changed：" + JSON.stringify(events));

// ── 3. 第 2 条非法：整批回滚，零写入，错误带「第 2 条」 ──
const before = bodies().length;
const rolled = assertThrows(
  () => call("danmaku.bulkCreate", { records: [{ body: "合法一" }, { body: "   " }, { body: "合法二" }] }),
  "第 2 条",
  "第 2 条 body 为空",
);
assert(/body 不能为空/.test(rolled.message), "错误带原始原因：" + rolled.message);
assert(Array.isArray(rolled.results) && rolled.results[1].ok === false, "错误上挂逐条回执");
assert(!bodies().includes("合法一") && !bodies().includes("合法二"), "整批回滚，前一条也没落库");
assert(bodies().length === before, "库内条数未变");
assert(events.length === 1, "失败不发 changed");

// ── 4. 批内重复内容：第 2 条命中查重，整批回滚 ──
const dup = assertThrows(
  () => call("danmaku.bulkCreate", { records: [{ body: "重复内容" }, { body: "重复内容" }] }),
  "第 2 条",
  "批内重复",
);
assert(/已在库里/.test(dup.message), "查重错误沿用单条文案：" + dup.message);
assert(!bodies().includes("重复内容"), "重复批次零写入");

// ── 5. dryRun：真校验、真查重，但不写库、不发事件 ──
const preview = call("danmaku.bulkCreate", {
  dryRun: true,
  records: [{ body: "预演甲" }, { body: "预演乙" }],
});
assert(preview.dryRun === true && preview.created === 0 && preview.wouldCreate === 2, "dryRun 回执：" + JSON.stringify(preview));
assert(preview.ids.length === 2, "dryRun 也给临时 id（真写入时的 id）");
assert(!bodies().includes("预演甲"), "dryRun 不写库");
assert(events.length === 1, "dryRun 不发事件");
assertThrows(
  () => call("danmaku.bulkCreate", { dryRun: true, records: [{ body: "预演丙" }, { body: "" }] }),
  "第 2 条",
  "dryRun 也要报校验失败",
);
assert(!bodies().includes("预演丙"), "dryRun 失败同样零写入");

// ── 6. 上限：201 条直接拒绝 ──
const tooMany = Array.from({ length: 201 }, (_, i) => ({ body: `上限 ${i}` }));
assertThrows(() => call("danmaku.bulkCreate", { records: tooMany }), "单批最多 200 条", "超过单批上限");
assertThrows(() => call("danmaku.bulkCreate", { records: [] }), "records 必填", "空数组");

// ── 7. bulkUpdate：两条改外观，rev 各 +1；rev 只加一次是「同 id 只出现一次」换来的 ──
const idA = created.ids[0];
const idB = created.ids[1];
const revBefore = new Map(liveRows(db).map((row) => [row.id, row.rev]));
const updated = call("danmaku.bulkUpdate", {
  updates: [
    { id: idA, tone: "danger", fontSize: 24 },
    { id: idB, enabled: false },
  ],
});
assert(updated.updated === 2 && updated.results.every((item) => item.ok), "两条更新成功：" + JSON.stringify(updated));
const rowA = liveRows(db).find((row) => row.id === idA);
const rowB = liveRows(db).find((row) => row.id === idB);
assert(rowA.tone === "danger" && rowA.font_size === 24, "更新写入生效");
assert(rowB.enabled === 0, "启停写入生效");
assert(rowA.rev === revBefore.get(idA) + 1 && rowB.rev === revBefore.get(idB) + 1, "每条 rev 只 +1");

// 同批重复 id 直接拒绝（否则 rev 会被连续加多次）
assertThrows(
  () => call("danmaku.bulkUpdate", { updates: [{ id: idA, tone: "normal" }, { id: idA, tone: "accent" }] }),
  "重复指向",
  "同批重复 id",
);
// 只带 id 的空更新要说清楚
assertThrows(() => call("danmaku.bulkUpdate", { updates: [{ id: idA }] }), "没有要修改的字段", "空更新");
// 未知 id 沿用单条文案，且整批回滚
assertThrows(
  () => call("danmaku.bulkUpdate", { updates: [{ id: idA, tone: "warn" }, { id: "dm_missing", tone: "warn" }] }),
  "弹幕不存在或已删除",
  "未知 id",
);
assert(liveRows(db).find((row) => row.id === idA).tone === "danger", "失败批次未改动任何一行");

// ── 8. bulkRemove：软删；已删 id 再删明确报错；失败批次零改动 ──
const removed = call("danmaku.bulkRemove", { ids: [created.ids[2], created.ids[3]] });
assert(removed.removed === 2, "两条软删除：" + JSON.stringify(removed));
assert(!bodies().includes("多余 空白"), "删除后不再出现在未删列表");
const softDeleted = db.prepare("SELECT deleted_at FROM danmaku WHERE id = ?").get(created.ids[2]);
assert(Number(softDeleted.deleted_at) > 0, "软删写了 deleted_at，未物理删除");
assertThrows(() => call("danmaku.bulkRemove", { ids: [created.ids[2]] }), "弹幕不存在或已删除", "已删 id 再删");
assertThrows(
  () => call("danmaku.bulkRemove", { ids: [created.ids[0], created.ids[3]] }),
  "弹幕不存在或已删除",
  "批内含已删 id 时整批失败",
);
assert(bodies().includes("先喝水再继续"), "失败批次里的合法记录未被删掉");
assertThrows(() => call("danmaku.bulkRemove", { ids: [created.ids[0], created.ids[0]] }), "重复", "同批重复 id");

// ── 9. dryRun 删除：不写 deleted_at ──
const removePreview = call("danmaku.bulkRemove", { dryRun: true, ids: [created.ids[0]] });
assert(removePreview.dryRun === true && removePreview.removed === 0 && removePreview.wouldRemove === 1, "删除 dryRun 回执");
assert(bodies().includes("先喝水再继续"), "删除 dryRun 不写库");

// 事件总数：只有第 2、7、8 步的成功批次发过 changed
const reasons = events.map((event) => event.reason);
assert(reasons.filter((r) => r === "bulkCreate").length === 1, "bulkCreate 只发一次：" + JSON.stringify(reasons));
assert(reasons.filter((r) => r === "bulkUpdate").length === 1, "bulkUpdate 只发一次");
assert(reasons.filter((r) => r === "bulkRemove").length === 1, "bulkRemove 只发一次");

console.log("DANMAKU BULK ACTION TEST PASS");
