/**
 * 备份导入导出的共享骨架。
 *
 * 四个业务域（tasks / sites / tags / storage）的备份格式、列映射与特有校验由插件
 * 声明，这里只负责共同部分：表读取、版本与结构校验、行转换与重复 ID 检测、
 * 按 updated_at 的幂等 UPSERT（newest / skip / overwrite）、错误聚合与结果骨架。
 *
 * 约定：
 *  - 本模块不 import 任何业务域；域差异全部经 spec.tables 的 hooks 接入；
 *  - 不直接落库导出，导入的写操作由调用方提供的 transaction 包裹；
 *  - 输入行只读，转换结果写入新的 row 对象；
 *  - 本模块不 emit：事件由 spec.emit 在导入成功后触发。
 */

/** 受支持的导入策略；非法值统一回退 newest（storage 由 spec.validate 另做严格校验）。 */
export function normalizePolicy(options) {
  const policy = options && options.policy;
  return policy === "skip" || policy === "overwrite" ? policy : "newest";
}

export function hasTable(db, name) {
  if (!db || !name) return false;
  const row = db.prepare("SELECT name FROM sqlite_master WHERE type IN ('table','view') AND name=?").get(String(name));
  return !!row;
}

/** 表存在时按声明排序读取；表不存在返回空数组（老库/未安装插件都能导出）。 */
export function readTable(db, table) {
  if (!hasTable(db, table.table)) return [];
  const where = table.where ? " WHERE " + table.where : "";
  const order = table.orderBy ? " ORDER BY " + table.orderBy : "";
  return db.prepare("SELECT * FROM " + table.table + where + order).all();
}

/** 生成按主键幂等 UPSERT的语句；列顺序与 select * 的列序无关，只影响写入。 */
export function upsertStatement(db, table) {
  const columns = table.columns;
  const holders = columns.map(() => "?").join(",");
  const updates = columns
    .slice(1)
    .map((column) => column + "=excluded." + column)
    .join(",");
  return db.prepare(
    "INSERT INTO " + table.table + " (" + columns.join(",") + ") VALUES(" + holders + ") ON CONFLICT(id) DO UPDATE SET " + updates,
  );
}

/** 列值数组 → 行对象，按声明列序装配（转换函数保持旧实现的数组写法）。 */
export function rowFrom(columns, values) {
  const row = {};
  for (let i = 0; i < columns.length; i += 1) row[columns[i]] = values[i];
  return row;
}

/** 行转换的通用类型助手：保持旧实现「宽松转换、缺省回退」的语义。 */
export function text(value, fallback) {
  if (value === undefined || value === null) return fallback === undefined ? "" : fallback;
  return String(value);
}

export function integer(value, fallback) {
  const n = Number(value);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

export function numberOrNull(value) {
  if (value === undefined || value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function textOrNull(value) {
  if (value === undefined || value === null) return null;
  const s = String(value);
  return s === "" ? null : s;
}

/** 严格标识：不 trim、不数值化，001 与 1 是不同实体。 */
export function identity(value, field) {
  if (typeof value !== "string" || !value.length) throw new Error(field + " 必须为非空字符串");
  return value;
}

/** 严格时间戳：物品域使用；nullable 只接受显式 null，undefined 仍算非法。 */
export function timestamp(value, field, nullable) {
  if (nullable && value === null) return null;
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0 || value > 8640000000000000) {
    throw new Error(field + " 必须是非负整数时间戳");
  }
  return value;
}

/**
 * 导出。
 * spec = {
 *   schemaVersion,
 *   transaction?(db, fn),            // 需要整体快照时提供（tasks 用）
 *   extras?(ctx),                    // 在表字段之前追加的标量字段
 *   tables: [{ table, key, where?, orderBy?, read?(ctx), ...导入侧字段 }]
 * }
 */
export function exportBackup(api, spec) {
  const ctx = { api, db: api.db };
  const read = () => {
    const data = { schemaVersion: spec.schemaVersion };
    if (spec.extras) Object.assign(data, spec.extras(ctx));
    for (const table of spec.tables) {
      data[table.key] = table.read ? table.read(ctx) : readTable(ctx.db, table);
    }
    return data;
  };
  return spec.transaction ? spec.transaction(ctx.db, read) : read();
}

/**
 * 导入。
 * spec.fail(ctx, message, stage) 决定失败回执形状（各域互不相同）；
 * spec.success(ctx) 决定成功回执形状。
 * mode="atomic"（tasks/storage）：先整体转换，再在一个事务里写入，出错整批回滚；
 * mode="rows"（sites/tags）：逐行转换与写入，单行失败只累加 failed。
 */
export function importBackup(api, raw, options, spec) {
  const ctx = {
    api,
    db: api.db,
    options: options || {},
    policy: normalizePolicy(options),
    data: null,
    imported: 0,
    skipped: 0,
    failed: 0,
    errors: [],
    counts: {},
    changed: [],
    merged: 0,
  };
  ctx.spec = spec;
  try {
    spec.checkOptions?.(ctx.options);
    ctx.data = (spec.parse || defaultParse)(raw);
    if (!ctx.data || typeof ctx.data !== "object" || Array.isArray(ctx.data)) throw new Error(spec.invalidMessage || "备份内容不是对象");
    spec.validate?.(ctx);
  } catch (error) {
    return spec.fail(ctx, messageOf(error), "validate");
  }
  try {
    spec.prepare?.(ctx);
    if (spec.guard) {
      const early = spec.guard(ctx);
      if (early) return early;
    }
    if (spec.mode === "rows") {
      for (const table of spec.tables) applyRows(ctx, table);
      return finish(ctx, spec);
    }
    let plans;
    try {
      plans = spec.tables.map((table) => planTable(ctx, table));
      spec.beforeTx?.(ctx);
    } catch (error) {
      return spec.fail(ctx, messageOf(error), "validate");
    }
    try {
      const write = () => {
        for (const plan of plans) writePlan(ctx, plan);
        spec.afterWrite?.(ctx);
      };
      if (spec.transaction) spec.transaction(ctx.db, write);
      else write();
    } catch (error) {
      return spec.fail(ctx, messageOf(error), "write", { rolledBack: true });
    }
    return finish(ctx, spec);
  } catch (error) {
    return spec.fail(ctx, messageOf(error), "prepare");
  }
}

function defaultParse(raw) {
  return JSON.parse(String(raw || "{}"));
}

function messageOf(error) {
  return String((error && error.message) || error);
}

/** 读取数据里的表数组，并完成结构校验（调用方未自定义结构错误时使用）。 */
function rowsOf(ctx, table) {
  const data = ctx.data;
  if (table.skipWhen && table.skipWhen(ctx)) return [];
  let rows = data[table.key];
  if (rows === undefined && table.optional) rows = [];
  if (!Array.isArray(rows)) {
    throw new Error(ctx.spec.structureMessage ? ctx.spec.structureMessage(table.key) : "备份结构不完整：" + table.key);
  }
  return rows;
}

function planTable(ctx, table) {
  const rows = rowsOf(ctx, table);
  const seen = table.unique ? new Set() : null;
  const out = [];
  for (const original of rows) {
    if (table.skipIf && table.skipIf(original, ctx)) {
      ctx.skipped += 1;
      continue;
    }
    if (!original || typeof original !== "object" || Array.isArray(original)) {
      throw new Error(table.rowMessage || "非法备份行：" + table.table);
    }
    const row = table.convert(original, ctx);
    const id = row[table.idColumn || table.columns[0]];
    if (seen) {
      if (seen.has(id)) throw new Error(table.duplicateMessage ? table.duplicateMessage(id) : "备份行 ID 重复：" + table.table + "/" + id);
      seen.add(id);
    }
    out.push({ row, original });
  }
  table.validateRows?.(ctx, out.map((entry) => entry.row));
  return { table, rows: out };
}

function writePlan(ctx, plan) {
  const { table, rows } = plan;
  // 旧版本没有的表不写、也不出现在 tables 计数里（保持旧回执形状）。
  if (table.skipWhen && table.skipWhen(ctx)) return;
  const counts = (ctx.counts[table.table] = { imported: 0, skipped: 0 });
  if (!rows.length) return;
  const select = ctx.db.prepare("SELECT * FROM " + table.table + " WHERE id=?");
  const upsert = upsertStatement(ctx.db, table);
  const idColumn = table.idColumn || table.columns[0];
  for (const entry of rows) {
    const { row, original } = entry;
    const existing = select.get(row[idColumn]);
    table.resolve?.(ctx, row, existing);
    table.conflict?.(existing, row);
    if (table.preWrite && table.preWrite(ctx, row, existing) === "skip") {
      counts.skipped += 1;
      ctx.skipped += 1;
      continue;
    }
    if (shouldSkip(ctx, table, existing, row)) {
      counts.skipped += 1;
      ctx.skipped += 1;
      continue;
    }
    upsert.run(...table.columns.map((column) => row[column]));
    counts.imported += 1;
    ctx.imported += 1;
    ctx.changed.push({ table: table.table, row, original, existing, columns: table.columns });
  }
}

function applyRows(ctx, table) {
  const rows = rowsOf(ctx, table);
  const enabled = table.enabled ? table.enabled(ctx) : true;
  const select = enabled ? ctx.db.prepare("SELECT * FROM " + table.table + " WHERE id=?") : null;
  const upsert = enabled ? upsertStatement(ctx.db, table) : null;
  const idColumn = table.idColumn || table.columns[0];
  const seen = table.unique ? new Set() : null;
  for (const original of rows) {
    if (table.skipIf && table.skipIf(original, ctx)) {
      ctx.skipped += 1;
      continue;
    }
    if (!enabled) {
      ctx.skipped += 1;
      continue;
    }
    try {
      if (!original || typeof original !== "object" || Array.isArray(original)) {
        throw new Error(table.rowMessage || "非法备份行：" + table.table);
      }
      const row = table.convert(original, ctx);
      const id = row[idColumn];
      if (seen) {
        if (seen.has(id)) throw new Error(table.duplicateMessage ? table.duplicateMessage(id) : "备份行 ID 重复：" + table.table + "/" + id);
        seen.add(id);
      }
      table.resolve?.(ctx, row);
      const existing = select.get(id);
      table.conflict?.(existing, row);
      if (table.preWrite && table.preWrite(ctx, row, existing) === "skip") {
        ctx.skipped += 1;
        continue;
      }
      if (shouldSkip(ctx, table, existing, row)) {
        ctx.skipped += 1;
        continue;
      }
      upsert.run(...table.columns.map((column) => row[column]));
      ctx.imported += 1;
    } catch (error) {
      ctx.failed += 1;
      if (ctx.errors.length < 5) ctx.errors.push(messageOf(error));
    }
  }
}

/** LWW 跳过：已有行在 skip 下必跳过；newest 下本地更新或同时间戳跳过；任务额外跳过全列相同。 */
function shouldSkip(ctx, table, existing, row) {
  if (!existing) return false;
  if (ctx.policy === "skip") return true;
  if (table.skipIdentical && table.columns.every((column) => existing[column] === row[column])) return true;
  return ctx.policy === "newest" && Number(existing.updated_at) >= Number(row.updated_at);
}

function finish(ctx, spec) {
  if (ctx.imported > 0 && spec.emit) spec.emit(ctx.api, ctx);
  return spec.success(ctx);
}
