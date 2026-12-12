// 资源页状态与动作：宽窄两档共用一个容器，换壳不丢数据。
var React = require("react");

function useStore(api) {
  var [state, setState] = React.useState({
    loading: true,
    store: null,
    parentId: "0",
    trail: [],
    items: [],
    total: 0,
    query: "",
    selected: {},
    transfers: [],
    message: null,
    error: null,
  });

  var call = React.useCallback(
    function (name, args) {
      return api.call(name, args || {});
    },
    [api],
  );

  var loadStore = React.useCallback(
    function () {
      return call("resources.storeStatus").then(function (store) {
        setState(function (s) {
          return Object.assign({}, s, { store: store, loading: false });
        });
        return store;
      });
    },
    [call],
  );

  var loadTree = React.useCallback(
    function (parentId, trail) {
      return call("resources.tree", { parentId: parentId }).then(function (r) {
        setState(function (s) {
          return Object.assign({}, s, {
            parentId: parentId,
            trail: trail || s.trail,
            items: r.items,
            total: r.total,
            loading: false,
            error: null,
          });
        });
        return r;
      });
    },
    [call],
  );

  var search = React.useCallback(
    function (q) {
      if (!q) return loadTree(state.parentId, state.trail);
      return call("resources.list", { q: q, size: 100 }).then(function (r) {
        setState(function (s) {
          return Object.assign({}, s, { query: q, items: r.items, total: r.total, loading: false });
        });
      });
    },
    [call, loadTree, state.parentId, state.trail],
  );

  var open = React.useCallback(
    function (item) {
      if (item.kind === "dir") {
        setState(function (s) {
          return Object.assign({}, s, { trail: s.trail.concat([{ id: item.id, name: item.name }]) });
        });
        return loadTree(item.id);
      }
      if (item.blobState !== "local") {
        return call("resources.cloud", { action: "toLocal", ids: [item.id] }).then(function () {
          setState(function (s) {
            return Object.assign({}, s, { message: "已加入下载队列，完成后可打开" });
          });
        });
      }
      window.open("/workbench/hooks/wb-addon-resource/content?id=" + encodeURIComponent(item.id), "_blank");
      return Promise.resolve();
    },
    [call, loadTree],
  );

  var toggle = React.useCallback(function (id) {
    setState(function (s) {
      var next = Object.assign({}, s.selected);
      if (next[id]) delete next[id];
      else next[id] = true;
      return Object.assign({}, s, { selected: next });
    });
  }, []);

  var clearSelection = React.useCallback(function () {
    setState(function (s) {
      return Object.assign({}, s, { selected: {} });
    });
  }, []);

  var selectedIds = Object.keys(state.selected);

  var run = React.useCallback(
    function (name, args, after) {
      return call(name, args).then(function (r) {
        if (after) after();
        return loadTree(state.parentId, state.trail).then(function () {
          return r;
        });
      });
    },
    [call, loadTree, state.parentId, state.trail],
  );

  var setMessage = React.useCallback(function (message) {
    setState(function (s) {
      return Object.assign({}, s, { message: message, error: null });
    });
  }, []);

  var setError = React.useCallback(function (error) {
    setState(function (s) {
      return Object.assign({}, s, { error: error, message: null });
    });
  }, []);

  return { state: state, setState: setState, call: call, loadStore: loadStore, loadTree: loadTree, search: search, open: open, toggle: toggle, clearSelection: clearSelection, selectedIds: selectedIds, run: run, setMessage: setMessage, setError: setError };
}

module.exports = { useStore: useStore };
