/**
 * 连接器配置：宿主配置中心声明与读取缓存。
 *
 * 默认值必须等于改动前的硬编码常量（5000 条 / 6 小时 / 256KB），
 * 否则升级后会悄悄改变抓取截断、退避上限与 Webhook 体积限制。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG_NODES, DOMAIN, bindHostConfig, configDecl, configValues } from "../lib/infra/config.js";

const DEFAULTS = {
  "connector.maxItems": 5000,
  "connector.maxBackoffHours": 6,
  "connector.webhookMaxBodyKb": 256,
};

test("声明：域、分组与三项配置都在，默认值等于旧常量", () => {
  assert.equal(DOMAIN, "connector");
  // 声明是树：顶层是分组，配置项在 children 里。
  const groups = CONFIG_NODES.map((node) => node.id);
  const allItems = CONFIG_NODES.flatMap((node) => node.children || []);
  assert.deepEqual(groups, ["fetch", "schedule", "webhook"]);
  const items = allItems;
  assert.deepEqual(items.map((node) => node.id), Object.keys(DEFAULTS));
  for (const item of items) {
    assert.equal(item.default, DEFAULTS[item.id]);
    assert.equal(item.type, "int");
    assert.ok(Number.isInteger(item.min) && Number.isInteger(item.max), item.id + " 必须带整型范围");
    assert.ok(item.default >= item.min && item.default <= item.max, item.id + " 默认值必须落在范围内");
    assert.ok(item.zh && item.en, item.id + " 缺少中英文名称");
  }
});

test("configDecl：int 映射成 number/slider，分组排在条目前", () => {
  const decl = configDecl();
  assert.equal(decl.nodes[0].kind, "group");
  const items = [];
  (function walk(list) {
    for (const node of list) {
      if (node.kind === "group") walk(node.children || []);
      else items.push(node);
    }
  })(decl.nodes);
  assert.equal(items.length, 3);
  for (const item of items) {
    assert.equal(item.valueType, "number");
    assert.equal(item.uiType, "slider");
    assert.equal(item.step, 1);
    assert.equal(typeof item.min, "number");
    assert.equal(typeof item.max, "number");
  }
});

test("读取：绑定宿主后取覆盖值，onChange 后缓存失效", () => {
  let values = { "connector.maxItems": 9000, "connector.maxBackoffHours": 2 };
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
  const first = configValues();
  assert.equal(first["connector.maxItems"], 9000);
  assert.equal(first["connector.maxBackoffHours"], 2);
  // 未声明的键不参与，声明但宿主没给的键回退到默认值。
  assert.equal(first["connector.webhookMaxBodyKb"], 256);

  values = { "connector.maxItems": 12000 };
  assert.equal(configValues()["connector.maxItems"], 9000, "宿主没推送变更前应命中缓存");
  listener();
  assert.equal(configValues()["connector.maxItems"], 12000);

  // 复位：未绑定宿主时退回声明默认值，避免影响同进程的后续用例。
  bindHostConfig({});
  assert.equal(configValues()["connector.maxItems"], 5000);
});
