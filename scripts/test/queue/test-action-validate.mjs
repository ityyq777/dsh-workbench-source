// 入参运行时校验：schema 子集校验器 + 分发器接线。
// 关键断言：① 各关键字能定位到具体路径；② 非法入参默认只告警不拦截；
// ③ WB_ACTION_VALIDATE=enforce 时抛 INVALID_ARGS，且「插件 execute 从未被调用」；
// ④ 没声明 input schema 的 action 行为与现状一致。
import assert from "node:assert/strict";
import { createActions } from "../../../packages/shell/lib/actions/actions.js";
import { INVALID_ARGS, formatIssues, validateArgs } from "../../../packages/shell/lib/actions/validate-args.js";

const schema = {
  type: "object",
  properties: {
    title: { type: "string", minLength: 1 },
    priority: { type: "number", minimum: 0, maximum: 10 },
    tags: { type: "array", items: { type: "string" } },
    meta: {
      type: "object",
      properties: { due: { type: "string", pattern: "^\\d{4}-\\d{2}-\\d{2}$" } },
      required: ["due"],
      additionalProperties: false,
    },
    kind: { type: "string", enum: ["a", "b"] },
    mode: { oneOf: [{ const: "fast" }, { const: "slow" }] },
  },
  required: ["title"],
  additionalProperties: false,
};

// 1) 合法入参
assert.deepEqual(validateArgs(schema, { title: "x", priority: 3, tags: ["t"], meta: { due: "2026-12-06" }, kind: "a", mode: "fast" }, "t.a"), []);

// 2) 类型错误定位到字段
// 整数值按 integer 报告，便于区分「传了小数」与「传了整数」。
assert.deepEqual(validateArgs(schema, { title: 1 }, "t.a"), [{ path: "args.title", message: "expected string, got integer" }]);
assert.deepEqual(validateArgs(schema, { title: 1.5 }, "t.a"), [{ path: "args.title", message: "expected string, got number" }]);

// 3) 必填缺失
assert.deepEqual(validateArgs(schema, {}, "t.a"), [{ path: "args.title", message: "required" }]);

// 4) 嵌套对象：多一层路径
assert.deepEqual(validateArgs(schema, { title: "x", meta: {} }, "t.a"), [{ path: "args.meta.due", message: "required" }]);
assert.deepEqual(validateArgs(schema, { title: "x", meta: { due: "2026/12/06" } }, "t.a"), [
  { path: "args.meta.due", message: "expected to match ^\\d{4}-\\d{2}-\\d{2}$" },
]);

// 5) 数组元素路径
assert.deepEqual(validateArgs(schema, { title: "x", tags: ["ok", 2] }, "t.a"), [{ path: "args.tags[1]", message: "expected string, got integer" }]);

// 6) additionalProperties:false：多传与嵌套多传都要报
assert.deepEqual(validateArgs(schema, { title: "x", extra: 1 }, "t.a"), [{ path: "args.extra", message: "unexpected property" }]);
assert.deepEqual(validateArgs(schema, { title: "x", meta: { due: "2026-12-06", extra: 1 } }, "t.a"), [
  { path: "args.meta.extra", message: "unexpected property" },
]);

// 7) oneOf：必须恰好命中一个
assert.equal(validateArgs(schema, { title: "x", mode: "fast" }, "t.a").length, 0);
assert.deepEqual(validateArgs(schema, { title: "x", mode: "mid" }, "t.a"), [{ path: "args.mode", message: "matched 0 of oneOf (expected exactly 1)" }]);

// 8) 数值上下限与 enum
assert.deepEqual(validateArgs(schema, { title: "x", priority: 11 }, "t.a"), [{ path: "args.priority", message: "expected <= 10, got 11" }]);
assert.deepEqual(validateArgs(schema, { title: "x", kind: "c" }, "t.a"), [{ path: "args.kind", message: 'expected one of ["a","b"]' }]);

// 9) 未声明 schema：一律通过（与现状一致）
assert.deepEqual(validateArgs(undefined, { anything: true }, "t.a"), []);

// 10) 错误文本可读：域.action + 首个失败路径
assert.equal(
  formatIssues("tasks.create", [{ path: "args.due_at", message: "expected string, got number" }]),
  "tasks.create 入参不合法 → args.due_at: expected string, got number",
);

// ── 分发器接线 ───────────────────────────────────────────────
function build() {
  const executed = [];
  const audited = [];
  const def = (id) => ({ id, title: id, version: "1.0.0", tables: [], sync: { enabled: false } });
  const create = {
    description: "创建任务",
    input: {
      type: "object",
      properties: { title: { type: "string" } },
      required: ["title"],
      additionalProperties: false,
    },
    execute: (args) => {
      executed.push(args);
      return { ok: true };
    },
  };
  const loose = { description: "没有 schema", execute: (args) => ({ args }) };
  const domains = new Map([
    ["wb-addon-tasks", { def: def("wb-addon-tasks"), actions: new Map([["tasks.create", create], ["tasks.loose", loose]]), error: null }],
  ]);
  const api = createActions({
    domains,
    SHELL_VERSION: "0.0.0-test",
    publicInfo: () => ({}),
    audit: { record: (rec) => { audited.push(rec); return audited.length; }, list: () => ({}), get: () => null, stats: () => ({}) },
    clock: { now: () => 0 },
    emit: () => {},
    db: null,
  });
  return { api, executed, audited };
}

// 11) 默认告警模式：调用放行、execute 真的执行、审计里留一条「入参告警」
{
  delete process.env.WB_ACTION_VALIDATE;
  const { api, executed, audited } = build();
  const out = await api.invoke("tasks.create", { title: 42 }, "ui");
  assert.equal(out.result.ok, true, "告警模式不拦截");
  assert.equal(executed.length, 1, "execute 被执行");
  const warn = audited.find((rec) => rec.error && rec.error.includes("入参告警"));
  assert.ok(warn, "告警要写进审计");
  assert.match(warn.error, /tasks\.create 入参不合法 → args\.title: expected string, got integer/);
  assert.equal(warn.action, "tasks.create");
}

// 12) 硬失败模式：抛 INVALID_ARGS，且 execute 从未被调用
{
  process.env.WB_ACTION_VALIDATE = "enforce";
  const { api, executed } = build();
  await assert.rejects(
    () => api.invoke("tasks.create", { title: 42 }, "ui"),
    (error) => {
      assert.equal(error.code, INVALID_ARGS);
      assert.match(error.message, /args\.title: expected string, got integer/);
      return true;
    },
  );
  assert.equal(executed.length, 0, "非法入参绝不该进插件业务");
  // 13) 合法入参在硬失败模式下照常通过
  const ok = await api.invoke("tasks.create", { title: "写周报" }, "ui");
  assert.equal(ok.result.ok, true);
  assert.equal(executed.length, 1);
  // 14) 没声明 schema 的 action 行为不变
  const loose = await api.invoke("tasks.loose", { whatever: 1 }, "ui");
  assert.deepEqual(loose.result, { args: { whatever: 1 } });
  delete process.env.WB_ACTION_VALIDATE;
}

console.log("ACTION VALIDATE TEST PASS：类型/必填/嵌套/数组/枚举/oneOf/额外字段定位、告警不拦截、enforce 拦在 execute 之前、无 schema 行为不变");
