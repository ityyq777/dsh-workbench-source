/**
 * 工资配置：宿主配置中心声明与读取缓存。
 *
 * 默认值必须等于改动前的写死口径（2 位小数 / 按到账月 / 最近 8 个季度），
 * 否则升级后同一批记录的金额与统计图会变样。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG_NODES, DOMAIN, bindHostConfig, configDecl, configValues } from "../lib/infra/config.js";
import { round2 } from "../lib/domain/model.js";

const DEFAULTS = {
  "salary.roundDigits": 2,
  "salary.defaultBasis": "arrival",
  "salary.quarterWindow": 8,
};

test("声明：域、分组与三项配置都在，默认值等于旧口径", () => {
  assert.equal(DOMAIN, "salary");
  // 声明是树：顶层是分组，配置项在 children 里。
  const groups = CONFIG_NODES.map((node) => node.id);
  const allItems = CONFIG_NODES.flatMap((node) => node.children || []);
  assert.deepEqual(groups, ["calc", "stats"]);
  const items = allItems;
  assert.deepEqual(items.map((node) => node.id), Object.keys(DEFAULTS));
  for (const item of items) {
    assert.equal(item.default, DEFAULTS[item.id]);
    assert.ok(item.zh && item.en, item.id + " 缺少中英文名称");
  }
  const basis = items.find((item) => item.id === "salary.defaultBasis");
  assert.deepEqual(basis.values.map((option) => option.value), ["arrival", "income"]);
});

test("configDecl：int 走滑块、enum 走下拉且带 options", () => {
  const decl = configDecl();
  const items = [];
  (function walk(list) {
    for (const node of list) {
      if (node.kind === "group") walk(node.children || []);
      else items.push(node);
    }
  })(decl.nodes);
  const digits = items.find((item) => item.key === "salary.roundDigits");
  assert.equal(digits.valueType, "number");
  assert.equal(digits.uiType, "slider");
  assert.equal(digits.default, 2);
  const basis = items.find((item) => item.key === "salary.defaultBasis");
  assert.equal(basis.valueType, "string");
  assert.equal(basis.uiType, "select");
  assert.deepEqual(basis.options.map((option) => option.value), ["arrival", "income"]);
  const window = items.find((item) => item.key === "salary.quarterWindow");
  assert.equal(window.min, 2);
  assert.equal(window.max, 40);
});

test("读取：绑定宿主后 round2 按配置位数取整，onChange 后缓存失效", () => {
  let values = { "salary.roundDigits": 0 };
  let listener = null;
  const api = {
    config: {
      values: () => Object.assign({}, values),
      onChange: (cb) => {
        listener = cb;
        return () => {
          listener = null;
        };
      },
    },
  };
  bindHostConfig(api);
  assert.equal(round2(12.6), 13, "0 位小数按四舍五入");
  assert.equal(configValues()["salary.defaultBasis"], "arrival");

  values = { "salary.roundDigits": 1 };
  listener();
  assert.equal(round2(12.34), 12.3);

  // 复位：未绑定宿主时退回 2 位小数与默认口径。
  bindHostConfig({});
  assert.equal(round2(12.345), 12.35);
  assert.equal(configValues()["salary.roundDigits"], 2);
});
