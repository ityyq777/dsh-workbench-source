/**
 * 数据层共享内核：单调时钟、主键、事务、行映射与几处 SQL 形状探测。
 *
 * 这些助手此前在 12 个 `lib/db/db.js` 里各写一份：`now()` 有三种实现（纯 wall clock、
 * 单调自增、注入时钟原样返回），`newId()` 有四种格式，`tx()` 有一份会踩「事务里再 BEGIN」。
 * 而 `lww.js` 的合并约定是「胜负只看 updated_at，时间戳相等时远端胜出」——非单调时钟在
 * 同一毫秒内的两次本机写入会拿到相同时间戳，同步时本机改动静默输给远端。所以这里统一成
 * 单调时钟，并且**每个域各持一个实例**：注入的时钟只影响本域，不会串到别的域。
 *
 * 不 import 任何业务域；需要域差异时用参数与 hooks 注入。
 */
import { tableColumns } from "./schema.js";

/**
 * 单调时钟：同一毫秒内的第二次取值 +1，保证 `updated_at` 严格递增。
 *
 * 宿主注入的时钟（跨设备同步用的那个）原样返回，不做自增——它是所有设备比较时间的基准，
 * 本机再加一毫秒反而会破坏跨设备可比性。
 */
export function createClock() {
  let source = null;
  let lastTs = 0;
  return {
    /** 注入时钟；传非函数即解除注入、退回本地单调时钟。 */
    bindClock(fn) {
      source = typeof fn === "function" ? fn : null;
    },
    now() {
      if (source) return source();
      const wall = Date.now();
      lastTs = wall > lastTs ? wall : lastTs + 1;
      return lastTs;
    },
  };
}

function ts36(ms) {
  return Math.floor(Number(ms) || 0).toString(36);
}

function randomTail(length) {
  let tail = "";
  for (let i = 0; i < length; i += 1) tail += Math.floor(Math.random() * 36).toString(36);
  return tail;
}

/** UUIDv7：前 48 位是毫秒时间戳，同一设备上按时间有序，云端合并时可直接当排序键。 */
export function newUuidV7() {
  const bytes = new Uint8Array(16);
  globalThis.crypto.getRandomValues(bytes);
  let ms = Date.now();
  for (let i = 5; i >= 0; i -= 1) {
    bytes[i] = ms % 256;
    ms = Math.floor(ms / 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0, 8) + "-" + hex.slice(8, 12) + "-" + hex.slice(12, 16) + "-" + hex.slice(16, 20) + "-" + hex.slice(20);
}

/**
 * 一个域的数据层内核：时钟 + 主键。
 *
 * - `idKind: "prefixed"`（默认）——主键形如 `evt_mc3k9x_a1b2c3`，时间戳来自本域时钟；
 * - `idKind: "uuidv7"`——主键是 UUIDv7，忽略前缀。
 */
export function createDbCore(options = {}) {
  const clock = createClock();
  const idKind = options.idKind || "prefixed";
  return {
    bindClock: clock.bindClock,
    now: clock.now,
    newId(prefix, tailLength = 6) {
      if (idKind === "uuidv7") return newUuidV7();
      const head = String(prefix || options.prefix || "id");
      return head + "_" + ts36(clock.now()) + "_" + randomTail(tailLength);
    },
  };
}

/** 表在不在（老库升级与结构探测都要问）。 */
export function tableExists(db, name) {
  try {
    return !!db.prepare("SELECT 1 FROM sqlite_master WHERE type='table' AND name=?").get(String(name));
  } catch {
    return false;
  }
}

/** 表的列名（按建表顺序）。表不存在返回空数组。 */
export function columnNames(db, table) {
  try {
    return tableColumns(db, table).map((item) => item.name);
  } catch {
    return [];
  }
}

/** 外部传入的 id：只做去空白与字符串化，空值统一成空串。 */
export function idOf(value) {
  if (value === undefined || value === null || value === "") return "";
  return String(value);
}

/** 毫秒时间戳 → 本地时间文本；非法值返回空串。 */
export function formatTime(ms, options = {}) {
  const n = Number(ms);
  if (!Number.isFinite(n) || n <= 0) return "";
  const d = new Date(n);
  const pad = (x) => String(x).padStart(2, "0");
  const head = d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()) + " " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  return options.seconds === false ? head : head + ":" + pad(d.getSeconds());
}

let savepointSeq = 0;

/**
 * 事务：顶层用 BEGIN IMMEDIATE；已经在事务里时退到 SAVEPOINT。
 *
 * 迁移期宿主的 setup 会把整段包在一个事务里，内层再 BEGIN 直接报
 * 「cannot start a transaction within a transaction」，而运行期 action 又需要真事务。
 */
export function tx(db, fn) {
  if (db.isTransaction) {
    const name = "wb_tx_" + ++savepointSeq;
    db.exec("SAVEPOINT " + name);
    try {
      const value = fn();
      db.exec("RELEASE " + name);
      return value;
    } catch (error) {
      try {
        db.exec("ROLLBACK TO " + name + "; RELEASE " + name);
      } catch {
        /* 事务可能已经结束 */
      }
      throw error;
    }
  }
  db.exec("BEGIN IMMEDIATE");
  try {
    const value = fn();
    db.exec("COMMIT");
    return value;
  } catch (error) {
    try {
      db.exec("ROLLBACK");
    } catch {
      /* 事务可能已经结束 */
    }
    throw error;
  }
}

/** 宽松 JSON 解析：坏数据退回 fallback，不让一条脏行炸掉整个查询。 */
export function parseJson(raw, fallback) {
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
}

function camel(name) {
  return String(name).replace(/_([a-z0-9])/g, (_, ch) => ch.toUpperCase());
}

/**
 * 由表声明生成「行 → 对外对象」映射：列名 snake_case → 字段 camelCase。
 *
 * 列声明已经是 DDL 的单一事实来源（`defineTable`），映射再从同一份声明生成，改列不用改两处。
 * 域内确有差异时用参数表达：`omit` 不对外暴露的列、`booleans` 需要转布尔的列、
 * `renames` 字段名对不上的列（`from_addr` → `from`）、`defaults` 空值兜底。
 */
export function makeRowMapper(tableDef, options = {}) {
  const omit = new Set(options.omit || []);
  const booleans = new Set(options.booleans || []);
  const renames = options.renames || {};
  const defaults = options.defaults || {};
  const fields = (tableDef.columns || [])
    .map((column) => column.name)
    .filter((name) => !omit.has(name))
    .map((name) => ({ column: name, key: renames[name] || camel(name) }));
  return function mapRow(row) {
    if (!row) return null;
    const out = {};
    for (const field of fields) {
      const value = row[field.column];
      if (booleans.has(field.column)) {
        out[field.key] = !!value;
        continue;
      }
      if (value === undefined || value === null) {
        out[field.key] = Object.prototype.hasOwnProperty.call(defaults, field.column) ? defaults[field.column] : null;
        continue;
      }
      out[field.key] = value;
    }
    return out;
  };
}
