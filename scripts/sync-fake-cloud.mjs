// 同步协议 v3 的假云端：只有「当前状态」，没有变更日志、表版本与游标。
// 供 scripts/test/sync/test-sync-*.mjs 复用，行为对齐 cloud-private/src/sync.js 的端点语义。
export function createFakeCloud() {
  /** table -> Map(rowId -> payload) */
  const tables = new Map();
  const calls = { summary: 0, rows: 0, push: 0, full: 0 };
  let sessionSeq = 0;

  const bucket = (table) => {
    let map = tables.get(table);
    if (!map) {
      map = new Map();
      tables.set(table, map);
    }
    return map;
  };

  const canonical = (value) => {
    const walk = (v) => {
      if (v === null || typeof v !== "object") return v === undefined ? null : v;
      if (Array.isArray(v)) return v.map(walk);
      const out = {};
      for (const key of Object.keys(v).sort()) out[key] = walk(v[key]);
      return out;
    };
    return JSON.stringify(walk(value));
  };

  const transport = {
    async open(protocol) {
      if (protocol !== 3) {
        const err = new Error("protocol_required");
        err.code = "protocol_required";
        throw err;
      }
      sessionSeq += 1;
      return { session_id: "session-" + sessionSeq, server_time: Date.now(), expires_at: Date.now() + 60000 };
    },
    async summary(body) {
      calls.summary += 1;
      const map = bucket(body.table);
      const after = body.after ?? null;
      const limit = Math.min(Math.max(Number(body.limit) || 2000, 1), 5000);
      const ids = [...map.keys()].sort().filter((id) => !after || id > after);
      const slice = ids.slice(0, limit);
      const hasMore = ids.length > slice.length;
      return {
        ok: true,
        table: body.table,
        rows: slice.map((id) => {
          const payload = map.get(id);
          return { id, deleted: payload.deleted_at !== null && payload.deleted_at !== undefined, updated_at: Number(payload.updated_at) || 0 };
        }),
        next: hasMore ? slice[slice.length - 1] : null,
        has_more: hasMore,
        count: slice.length,
        server_time: Date.now(),
      };
    },
    async rows(body) {
      calls.rows += 1;
      const map = bucket(body.table);
      const rows = (body.ids ?? []).filter((id) => map.has(id)).map((id) => ({ ...map.get(id) }));
      return { ok: true, table: body.table, rows, server_time: Date.now() };
    },
    async push(body) {
      calls.push += 1;
      const results = [];
      let accepted = 0;
      for (const change of body.changes ?? []) {
        const map = bucket(change.table_name);
        const cur = map.get(change.row_id);
        const ts = Number(change.updated_at) || 0;
        if (!cur) {
          map.set(change.row_id, { ...change.payload });
          results.push({ table_name: change.table_name, row_id: change.row_id, status: "accepted" });
          accepted += 1;
          continue;
        }
        const curTs = Number(cur.updated_at) || 0;
        if (curTs > ts) {
          results.push({ table_name: change.table_name, row_id: change.row_id, status: "stale", current: { ...cur } });
          continue;
        }
        if (curTs === ts) {
          if (canonical(cur) === canonical(change.payload)) {
            results.push({ table_name: change.table_name, row_id: change.row_id, status: "equal" });
          } else {
            results.push({ table_name: change.table_name, row_id: change.row_id, status: "stale", current: { ...cur } });
          }
          continue;
        }
        map.set(change.row_id, { ...change.payload });
        results.push({ table_name: change.table_name, row_id: change.row_id, status: "accepted" });
        accepted += 1;
      }
      return { ok: true, accepted, results, server_time: Date.now() };
    },
    async full(body) {
      calls.full += 1;
      const map = new Map();
      for (const row of body.rows ?? []) map.set(String(row.id), { ...row });
      tables.set(body.table, map);
      return { ok: true, table: body.table, count: map.size, server_time: Date.now() };
    },
    async close() {
      return { ok: true };
    },
  };

  return {
    transport,
    calls,
    bucket,
    row: (table, id) => bucket(table).get(String(id)) ?? null,
    rowsOf: (table) => [...bucket(table).values()],
    count: (table) => bucket(table).size,
    /** 模拟「云端被清空」：所有表的数据一起消失。 */
    clear() {
      tables.clear();
    },
    /** 直接往云端写一行（模拟别的设备推上来的数据）。 */
    put(table, payload) {
      bucket(table).set(String(payload.id), { ...payload });
    },
  };
}
