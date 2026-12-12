// 健康视图：显示对象库根、占用、对象数、传输队列；数据只来自本插件 action。
var React = require("react");
var fmt = require("../ui/format.cjs");

var h = React.createElement;

function Health(props) {
  var api = props.api;
  var [data, setData] = React.useState(null);
  var [error, setError] = React.useState(null);

  React.useEffect(function () {
    Promise.all([api.call("resources.storeStatus", {}), api.call("resources.stats", {}), api.call("resources.transfers", { limit: 20 })])
      .then(function (r) {
        setData({ store: r[0], stats: r[1], transfers: r[2] });
      })
      .catch(function (e) { setError(e.message); });
  }, [api]);

  if (error) return h("div", { className: "wbr-wrap" }, h("div", { className: "wbr-note is-danger" }, error));
  if (!data) return h("div", { className: "wbr-wrap" }, h("div", { className: "wbr-blank" }, "读取中…"));

  var store = data.store || {};
  var stats = data.stats || {};
  var items = (data.transfers && data.transfers.items) || [];
  return h("div", { className: "wbr-wrap" },
    h("div", { className: "wbr-bar" }, h("strong", null, "对象库状态")),
    h("div", { className: "wbr-health" },
      h("div", { className: "wbr-kv" }, h("b", null, "根路径"), h("span", null, store.rootPath || "未初始化")),
      h("div", { className: "wbr-kv" }, h("b", null, "布局"), h("span", null, store.layout || "-")),
      h("div", { className: "wbr-kv" }, h("b", null, "本机占用"), h("span", null, fmt.bytes(store.usedBytes) + " / " + fmt.bytes(store.quotaBytes))),
      h("div", { className: "wbr-kv" }, h("b", null, "文件 / 目录"), h("span", null, String(stats.files || 0) + " / " + String(stats.dirs || 0))),
      h("div", { className: "wbr-kv" }, h("b", null, "本机字节"), h("span", null, String(stats.localBlobs || 0) + " 份 · " + fmt.bytes(stats.bytes))),
      h("div", { className: "wbr-kv" }, h("b", null, "回收站"), h("span", null, String((stats.trash || []).length || stats.trash || 0))),
    ),
    h("div", { className: "wbr-bar" }, h("strong", null, "最近传输")),
    h("div", { className: "wbr-table" },
      items.length === 0
        ? h("div", { className: "wbr-blank" }, "队列为空")
        : items.map(function (t) {
            return h("div", { className: "wbr-row", key: t.id, style: { gridTemplateColumns: "minmax(120px,1fr) 80px 120px 90px" } },
              h("span", null, t.sha256.slice(0, 12) + "…"),
              h("span", { className: "wbr-meta" }, t.direction === "up" ? "上传" : "下载"),
              h("span", { className: "wbr-meta" }, fmt.bytes(t.bytesDone) + " / " + fmt.bytes(t.bytesTotal)),
              h("span", { className: "wbr-meta" }, t.state),
            );
          }),
    ),
  );
}

module.exports = { Health: Health };
