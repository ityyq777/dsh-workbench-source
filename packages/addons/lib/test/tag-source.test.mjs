/**
 * 标签来源写入的共享实现回归测试。
 *
 * 三份逐字重复的 ensureTagSource（tasks / sites / storage）收敛到
 * `packages/addons/lib/backend/tag-source.js` 后，这里锁住三种场景：
 *  1. 标签域已安装：登记幂等、恰好 1 条 ready、未注册/重复注册给出可读错误、触发器错误被翻译；
 *  2. 标签域未安装 + 默认策略：跳过门禁，写入照常（任务/储物口径）；
 *  3. 标签域未安装 + `throw` 策略：抛 TAG_DOMAIN_MISSING，但启动登记仍不抛（站点口径）。
 * 另含一条静态断言：三个插件的 source.js 不再自带实现，只声明差异。
 *
 * 运行：pnpm test:tag-source（node --test）。
 */

import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { createTagSource } from "../backend/tag-source.js";

/** 计数器式助手，避免依赖真实时间与随机 id。 */
function makeHelpers() {
  let seq = 0;
  return {
    now: () => 1700000000000 + seq,
    newId: () => "id" + ++seq,
    tableExists(db, table) {
      return db
        .prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?")
        .get(table) !== undefined;
    },
  };
}

function makeSource(extra) {
  return createTagSource({
    source: "task",
    owner: "wb-addon-tasks",
    title: "任务",
    ...makeHelpers(),
    ...extra,
  });
}

function openDb(withTagSource = true) {
  const db = new DatabaseSync(":memory:");
  if (withTagSource) {
    db.exec(`CREATE TABLE tag_source (
      id TEXT PRIMARY KEY, source TEXT NOT NULL, owner TEXT NOT NULL, title TEXT NOT NULL DEFAULT '',
      created_at INTEGER NOT NULL, updated_at INTEGER NOT NULL, deleted_at INTEGER,
      rev INTEGER NOT NULL DEFAULT 1)`);
    db.exec("CREATE TABLE tag_mapping (id TEXT PRIMARY KEY, item_type TEXT NOT NULL, tag_id TEXT NOT NULL)");
  }
  return db;
}

test("标签域已安装：登记幂等，第二次不再插入", () => {
  const db = openDb();
  const tag = makeSource();
  const first = tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, tag.TAG_SOURCE_TITLE);
  assert.equal(first.created, true);
  const second = tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, tag.TAG_SOURCE_TITLE);
  assert.equal(second.created, false);
  assert.equal(second.id, first.id);
  const rows = tag.tagSourceRows(db, tag.TAG_SOURCE);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].owner, "wb-addon-tasks");
  assert.deepEqual(tag.tagSourceReady(db, tag.TAG_SOURCE), {
    ok: true, missing: false, count: 1, owners: ["wb-addon-tasks"],
  });
});

test("标签域已安装：未注册时写入被拦，错误码与文案可读", () => {
  const db = openDb();
  const tag = makeSource();
  assert.throws(
    () => tag.withTagSource(db, tag.TAG_SOURCE, () => "ok"),
    (e) => e.code === "TAG_SOURCE_UNREGISTERED" && /标签来源未注册/.test(e.message),
  );
});

test("标签域已安装：重复注册给出 TAG_SOURCE_DUPLICATED 与归属清单", () => {
  const db = openDb();
  const tag = makeSource();
  tag.ensureTagSource(db, tag.TAG_SOURCE, "wb-addon-tasks", "任务");
  tag.ensureTagSource(db, tag.TAG_SOURCE, "wb-addon-other", "另一个");
  assert.throws(
    () => tag.withTagSource(db, tag.TAG_SOURCE, () => "ok"),
    (e) => e.code === "TAG_SOURCE_DUPLICATED" && /wb-addon-tasks、wb-addon-other/.test(e.message),
  );
});

test("标签域已安装：门禁通过时不再把触发器错误误翻成重复注册", () => {
  const db = openDb();
  const tag = makeSource();
  tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, tag.TAG_SOURCE_TITLE);
  // 登记恰好 1 条，门禁判定通过；此时触发器报错多半是别的写入约束，原样抛出便于定位。
  assert.throws(
    () =>
      tag.withTagSource(db, tag.TAG_SOURCE, () => {
        throw new Error("标签来源未注册（触发器）");
      }),
    (e) => e.code === undefined && /触发器/.test(e.message),
  );
  // 无关错误原样抛出，不被吞掉。
  assert.throws(
    () =>
      tag.withTagSource(db, tag.TAG_SOURCE, () => {
        throw new Error("SQLITE_BUSY");
      }),
    (e) => e.code === undefined && e.message === "SQLITE_BUSY",
  );
});

test("标签域已安装：正常写入返回结果，且只调用一次门禁查询", () => {
  const db = openDb();
  const tag = makeSource();
  tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, tag.TAG_SOURCE_TITLE);
  let calls = 0;
  const value = tag.withTagSource(db, tag.TAG_SOURCE, () => {
    calls += 1;
    return "written";
  });
  assert.equal(value, "written");
  assert.equal(calls, 1);
});

test("标签域未安装 + skip：启动登记不抛，写入照常放行", () => {
  const db = openDb(false);
  const tag = makeSource({ onMissingDomain: "skip" });
  assert.equal(tag.ON_MISSING_DOMAIN, "skip");
  assert.deepEqual(tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, "任务"), {
    ok: false, missing: true, created: false,
  });
  assert.deepEqual(tag.tagSourceReady(db, tag.TAG_SOURCE), { ok: false, missing: true, count: 0, owners: [] });
  assert.equal(tag.withTagSource(db, tag.TAG_SOURCE, () => "written"), "written");
});

test("标签域未安装 + throw：启动登记仍不抛，写入抛 TAG_DOMAIN_MISSING", () => {
  const db = openDb(false);
  const tag = makeSource({ source: "site", owner: "wb-addon-sites", title: "站点", onMissingDomain: "throw" });
  assert.equal(tag.ON_MISSING_DOMAIN, "throw");
  assert.doesNotThrow(() => tag.ensureTagSource(db, tag.TAG_SOURCE, tag.TAG_SOURCE_OWNER, "站点"));
  assert.throws(
    () => tag.withTagSource(db, tag.TAG_SOURCE, () => "written"),
    (e) => e.code === "TAG_DOMAIN_MISSING" && /wb-addon-tags/.test(e.message) && /标签域未安装/.test(e.message),
  );
});

test("缺参保护：source/owner/助手缺失直接报错，非法策略回落 skip", () => {
  assert.throws(() => createTagSource({ ...makeHelpers() }), /source 与 owner/);
  assert.throws(() => createTagSource({ source: "task", owner: "x", now: () => 1 }), /now\/newId\/tableExists/);
  const tag = makeSource({ onMissingDomain: "whatever" });
  assert.equal(tag.ON_MISSING_DOMAIN, "skip");
});

test("三份重复实现已删除：插件只声明差异", () => {
  const files = {
    tasks: new URL("../../tasks/lib/tagging/source.js", import.meta.url),
    sites: new URL("../../sites/lib/tagging/source.js", import.meta.url),
    storage: new URL("../../storage/lib/tagging/source.js", import.meta.url),
  };
  for (const [name, file] of Object.entries(files)) {
    const src = readFileSync(file, "utf8");
    assert.doesNotMatch(src, /function\s+ensureTagSource\s*\(/, `${name} 不应保留本地 ensureTagSource`);
    assert.doesNotMatch(src, /function\s+withTagSource\s*\(/, `${name} 不应保留本地 withTagSource`);
    assert.match(src, /\.\.\/\.\.\/\.\.\/lib\/backend\/tag-source\.js/, `${name} 应引用共享实现`);
  }
  // 降级语义显式抬明：三个域都声明 skip；站点的「传了 tagIds 却无标签域」由入口校验负责。
  assert.match(readFileSync(files.tasks, "utf8"), /onMissingDomain: "skip"/);
  assert.match(readFileSync(files.storage, "utf8"), /onMissingDomain: "skip"/);
  assert.match(readFileSync(files.sites, "utf8"), /onMissingDomain: "skip"/);
});
