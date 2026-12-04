/**
 * 配置项条件展示的客户端判定：宿主偏好页与插件配置区块共用这一份，
 * 语义与服务端校验（packages/shell/src/config/config-condition.ts）保持一致：
 * - 严格相等比较；
 * - condition_value 为数组表示「任一命中」；
 * - 依赖值本身是数组（如 stats.sections）时按「包含任一条件值」匹配；
 * - 上下文键（如 cloud.mode）优先取渲染上下文，未就绪按「不满足」处理，避免闪一下再消失。
 */
function conditionsOf(item) {
  var raw = item && item.condition;
  if (raw === undefined || raw === null) return [];
  return Array.isArray(raw) ? raw : [raw];
}

function matches(actual, expected) {
  var list = Array.isArray(expected) ? expected : [expected];
  if (Array.isArray(actual)) {
    return list.some(function (value) { return actual.indexOf(value) >= 0; });
  }
  return list.some(function (value) { return actual === value; });
}

function valueOf(key, values, context) {
  if (context && Object.prototype.hasOwnProperty.call(context, key)) return context[key];
  return values ? values[key] : undefined;
}

function visible(item, values, context) {
  var list = conditionsOf(item);
  if (!list.length) return true;
  return list.every(function (condition) {
    var key = condition && condition.dependent_config_key;
    if (!key) return false;
    var actual = valueOf(key, values, context);
    if (actual === undefined) return false;
    return matches(actual, condition.condition_value);
  });
}

module.exports = { visible: visible, conditionsOf: conditionsOf, matches: matches };
