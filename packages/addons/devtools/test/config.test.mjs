/**
 * 开发者工具配置：宿主配置中心声明，以及时间戳单元对「强制单位」的处理。
 *
 * 本插件纯前端，声明本身没有服务端读取点，因此这里只校验声明的形状与默认值；
 * 生效值由客户端 useConfig 读取，强制单位的行为由 ts.parse 的第二个参数承担。
 */
import test from "node:test";
import assert from "node:assert/strict";
import { CONFIG_NODES, DOMAIN, configDecl } from "../lib/infra/config.js";

test("声明：分组与时间戳单位都在，默认自动识别", () => {
  assert.equal(DOMAIN, "devtools");
  const groups = CONFIG_NODES.filter((node) => node.kind === "group").map((node) => node.id);
  assert.deepEqual(groups, ["timestamp"]);
  const items = CONFIG_NODES.filter((node) => node.kind === "item");
  assert.deepEqual(items.map((node) => node.id), ["devtools.timestampUnit"]);
  const unit = items[0];
  assert.equal(unit.default, "auto");
  assert.equal(unit.surface, "ui");
  assert.deepEqual(unit.values.map((option) => option.value), ["auto", "s", "ms"]);
});

test("configDecl：enum 映射成 string/select，options 与声明一致", () => {
  const decl = configDecl();
  const item = decl.nodes.find((node) => node.kind === "item");
  assert.equal(item.key, "devtools.timestampUnit");
  assert.equal(item.valueType, "string");
  assert.equal(item.uiType, "select");
  assert.equal(item.default, "auto");
  assert.deepEqual(item.options.map((option) => option.value), ["auto", "s", "ms"]);
});
