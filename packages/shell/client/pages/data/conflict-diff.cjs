// 同步冲突的「本地 vs 云端」字段级对照：纯函数，便于单独回归。
// 冲突记录里 local_payload / server_payload 是整行 JSON 字符串，直接铺给用户看等于没给信息，
// 这里只挑出真正不同的字段，并把时间戳、状态这类值翻译成人能读的形式。

// 常见业务列的显示名；表里有、这里没有的键回落到原始列名，不隐藏。
var FIELD_LABELS = {
  id: { zh: "ID", en: "ID" },
  title: { zh: "标题", en: "Title" },
  name: { zh: "名称", en: "Name" },
  description: { zh: "说明", en: "Description" },
  status: { zh: "状态", en: "Status" },
  priority: { zh: "优先级", en: "Priority" },
  difficulty: { zh: "难度", en: "Difficulty" },
  owner: { zh: "负责人", en: "Owner" },
  tags: { zh: "标签", en: "Tags" },
  target_date: { zh: "目标日期", en: "Target date" },
  publish_date: { zh: "发布日期", en: "Published" },
  done_date: { zh: "完成日期", en: "Done date" },
  shutdown_date: { zh: "关闭日期", en: "Closed date" },
  created_at: { zh: "创建时间", en: "Created" },
  updated_at: { zh: "更新时间", en: "Updated" },
  deleted_at: { zh: "删除时间", en: "Deleted" },
  claimed_at: { zh: "接取时间", en: "Claimed" },
  claim_token: { zh: "接取令牌", en: "Claim token" },
  rev: { zh: "版本号", en: "Rev" },
  table_id: { zh: "任务表", en: "Table" },
  timeline_key: { zh: "时间线", en: "Timeline" },
  path: { zh: "路径", en: "Path" },
  parent_id: { zh: "上级节点", en: "Parent" },
  sort: { zh: "排序", en: "Sort" },
  item_type: { zh: "对象类型", en: "Item type" },
  item_id: { zh: "对象 ID", en: "Item ID" },
  tag_id: { zh: "标签 ID", en: "Tag ID" },
};

// 值可能是 null（墓碑/未设置），也可能是对象；统一转成可比较的文本。
function stringify(value) {
  if (value === undefined || value === null) return "";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch (e) {
    return String(value);
  }
}

function parsePayload(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value === "object") return value;
  try {
    var parsed = JSON.parse(String(value));
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch (e) {
    return null;
  }
}

function isTimestampKey(key) {
  return /(^|_)(at|time)$/i.test(key);
}

// 毫秒戳按本地时间显示；其它值原样（对象序列化），空值显示破折号。
function formatValue(key, value, lang) {
  if (value === undefined || value === null || value === "") return "—";
  if (isTimestampKey(key) && typeof value === "number" && value > 0) {
    var date = new Date(value);
    if (!isNaN(date.getTime())) return date.toLocaleString(lang === "en" ? "en-US" : "zh-CN");
  }
  if (typeof value === "boolean") return lang === "en" ? (value ? "yes" : "no") : (value ? "是" : "否");
  return stringify(value);
}

// 返回 { fields, changed, same, localMissing, serverMissing }：
// fields 是按列名稳定排序的全部字段，changed 只含值不同的那些。
function diffPayload(localRaw, serverRaw, lang) {
  var local = parsePayload(localRaw);
  var server = parsePayload(serverRaw);
  var keys = {};
  Object.keys(local || {}).forEach(function (key) { keys[key] = true; });
  Object.keys(server || {}).forEach(function (key) { keys[key] = true; });
  var fields = Object.keys(keys).sort().map(function (key) {
    var left = local ? local[key] : undefined;
    var right = server ? server[key] : undefined;
    return {
      key: key,
      label: FIELD_LABELS[key] ? (lang === "en" ? FIELD_LABELS[key].en : FIELD_LABELS[key].zh) : key,
      localText: local ? formatValue(key, left, lang) : "—",
      serverText: server ? formatValue(key, right, lang) : "—",
      same: stringify(left) === stringify(right),
    };
  });
  var changed = fields.filter(function (field) { return !field.same; });
  return {
    fields: fields,
    changed: changed,
    same: fields.length - changed.length,
    localMissing: !local,
    serverMissing: !server,
  };
}

// 冲突来源：push 是「本机推上去被云端拒」，pull 是「拉下来时发现本机也改过」。
function kindLabel(kind, lang) {
  var en = lang === "en";
  if (kind === "push") return en ? "local push rejected" : "本机推送被拒";
  if (kind === "pull") return en ? "cloud newer on pull" : "拉取时发现本机也改过";
  if (!kind) return en ? "unknown" : "未知来源";
  return String(kind);
}

module.exports = {
  FIELD_LABELS: FIELD_LABELS,
  parsePayload: parsePayload,
  formatValue: formatValue,
  diffPayload: diffPayload,
  kindLabel: kindLabel,
};
