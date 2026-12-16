/**
 * 保险箱的凭据条目层：列表、增删改、查看明文/租用，以及按集合幂等写入与摘出。
 * 备份导出/导入只占位返回（密文与 KDF 参数不进备份）。
 *
 * 这里的每个写路径都先过解锁守卫拿 DEK；读失败的中文归因由修复模块提供，
 * 集合关系复用 createVault 里那一份带 DEK 访问器的 createSets 实例。
 */
import { open, seal, secretAad } from "../infra/crypto.js";
import { newId, now, secretRow, touchUsage, usageMap } from "../db/db.js";
import { attachKinds, kindsMap, kindsOf, replaceKinds } from "./kinds.js";
import { assertKinds, assertMeta, assertSecretName } from "./secret-input.js";

/** meta 列是 JSON 字符串；坏数据按空对象返回，列表不至于整页失败。 */
function parseJson(raw, fallback) {
  try {
    return JSON.parse(String(raw));
  } catch {
    return fallback;
  }
}

/**
 * 凭据条目与集合挂载。
 *
 * deps：db 数据层句柄、requireUnlocked 解锁守卫（由锁模块提供）、groupExists 与
 * explainOpenFailure（由修复模块提供）、sets 共享的集合实例。
 */
export function createVaultSecrets({ db, requireUnlocked, groupExists, explainOpenFailure, sets }) {
  function listSecrets(args = {}) {
    const q = String(args.q || "").trim();
    const kind = String(args.kind || "").trim();
    const groupId = args.groupId == null ? "" : String(args.groupId);
    // 谓词自带表别名前缀：历史实现事后给每个谓词拼 "s."，带括号的 OR 条件会被拼成
    // "s.(name LIKE ? OR meta LIKE ?)" 而报 SQLite 语法错误（搜索框一输入就失败）。
    const where = ["s.deleted_at IS NULL"];
    const params = [];
    if (q) {
      where.push("(s.name LIKE ? OR s.meta LIKE ?)");
      params.push("%" + q + "%", "%" + q + "%");
    }
    if (kind) {
      where.push(
        "EXISTS (SELECT 1 FROM vault_secret_kind sk WHERE sk.secret_id = s.id AND sk.kind = ? AND sk.deleted_at IS NULL)",
      );
      params.push(kind);
    }
    const setId = args.setId == null ? "" : String(args.setId);
    let join = "";
    if (groupId) {
      join =
        "JOIN vault_set_secret ss_g ON ss_g.secret_id = s.id AND ss_g.deleted_at IS NULL " +
        "JOIN vault_group_set gs_g ON gs_g.set_id = ss_g.set_id AND gs_g.deleted_at IS NULL AND gs_g.group_id = ? ";
      params.unshift(groupId);
    } else if (setId) {
      join =
        "JOIN vault_set_secret ss_s ON ss_s.secret_id = s.id AND ss_s.deleted_at IS NULL AND ss_s.set_id = ? ";
      params.unshift(setId);
    }
    const rows = db
      .prepare(
        "SELECT DISTINCT s.* FROM vault_secret s " +
          join +
          "WHERE " +
          where.join(" AND ") +
          " ORDER BY s.updated_at DESC",
      )
      .all(...params);
    const usage = usageMap(db);
    const kindIndex = kindsMap(
      db,
      rows.map((row) => row.id),
    );
    return {
      items: rows.map((row) => ({
        ...secretRow(row, usage),
        kinds: kindIndex.get(String(row.id)) || [],
        meta: parseJson(row.meta, {}),
        setIds: sets.setIdsOfSecret(row.id),
      })),
    };
  }

  function createSecret(args = {}) {
    const dek = requireUnlocked({ fresh: true });
    const name = assertSecretName(args.name);
    const kinds = assertKinds(args.kinds != null ? args.kinds : args.kind);
    const secret = String(args.secret ?? "");
    if (!secret) throw new Error("secret 不能为空");
    const meta = assertMeta(args.meta);
    const groupId = args.groupId == null || args.groupId === "" ? null : String(args.groupId);
    if (!groupExists(groupId)) throw new Error("分组不存在：" + groupId);
    const id = newId("sec");
    const ts = now();
    const ciphertext = seal(dek, secret, secretAad(id, name));
    let setRow = null;
    if (args.setId) {
      const wanted = db.prepare("SELECT * FROM vault_set WHERE id = ? AND deleted_at IS NULL").get(String(args.setId));
      if (!wanted) throw new Error("集合不存在：" + args.setId);
      setRow = wanted;
    } else if (groupId) {
      setRow = sets.ensureDefaultSet(groupId);
    }
    try {
      db.prepare(
        "INSERT INTO vault_secret(id, name, meta, ciphertext, created_at, updated_at, rev) " +
          "VALUES(?, ?, ?, ?, ?, ?, 1)",
      ).run(id, name, meta, ciphertext, ts, ts);
      attachKinds(db, id, kinds, ts);
    } catch (error) {
      const msg = String(error && error.message);
      if (msg.includes("UNIQUE")) throw new Error("已有同名 secret：" + name);
      throw error;
    }
    if (setRow) sets.linkSecret(setRow.id, id);
    return { id, ok: true, kinds: kindsOf(db, id), setId: setRow ? setRow.id : null };
  }

  function updateSecret(args = {}) {
    const dek = requireUnlocked({ fresh: true });
    const id = String(args.id || "");
    const row = db.prepare("SELECT * FROM vault_secret WHERE id = ? AND deleted_at IS NULL").get(id);
    if (!row) throw new Error("secret 不存在：" + id);
    const name = args.name == null ? row.name : assertSecretName(args.name);
    const kinds =
      args.kinds == null && args.kind == null
        ? kindsOf(db, id)
        : assertKinds(args.kinds != null ? args.kinds : args.kind);
    const meta = args.meta == null ? row.meta : assertMeta(args.meta);
    let ciphertext = row.ciphertext;
    if (args.secret != null && String(args.secret) !== "") {
      ciphertext = seal(dek, String(args.secret), secretAad(id, name));
    } else if (name !== row.name) {
      // 类型不参与 AAD：改名要重加密，改类型只重写 vault_secret_kind。
      const plain = open(dek, row.ciphertext, secretAad(id, row.name));
      ciphertext = seal(dek, plain, secretAad(id, name));
    }
    const ts = now();
    try {
      db.prepare(
        "UPDATE vault_secret SET name = ?, meta = ?, ciphertext = ?, updated_at = ?, rev = rev + 1 " + "WHERE id = ?",
      ).run(name, meta, ciphertext, ts, id);
      replaceKinds(db, id, kinds, ts);
    } catch (error) {
      const msg = String(error && error.message);
      if (msg.includes("UNIQUE")) throw new Error("已有同名 secret：" + name);
      throw error;
    }
    if (args.groupId) {
      const target = sets.ensureDefaultSet(String(args.groupId));
      sets.linkSecret(target.id, id);
      return { ok: true, setId: target.id };
    }
    return { ok: true };
  }

  function deleteSecret(args = {}) {
    requireUnlocked();
    const id = String(args.id || "");
    const ts = now();
    const info = db
      .prepare(
        "UPDATE vault_secret SET deleted_at = ?, updated_at = ?, rev = rev + 1 WHERE id = ? AND deleted_at IS NULL",
      )
      .run(ts, ts, id);
    if (!info.changes) throw new Error("secret 不存在：" + id);
    sets.detachSecretEverywhere(id);
    return { ok: true };
  }

  function reveal(args = {}) {
    // 只有主口令一种解锁因子：能解锁就代表握有主口令，查看明文不再二次验证。
    const dek = requireUnlocked();
    const id = String(args.id || "");
    const row = db.prepare("SELECT * FROM vault_secret WHERE id = ? AND deleted_at IS NULL").get(id);
    if (!row) throw new Error("secret 不存在：" + id);
    let secret;
    try {
      secret = open(dek, row.ciphertext, secretAad(row.id, row.name)).toString("utf8");
    } catch (error) {
      throw explainOpenFailure(error);
    }
    touchUsage(db, id);
    return { secret, id: row.id, name: row.name, kinds: kindsOf(db, row.id) };
  }

  function lease(args = {}) {
    const dek = requireUnlocked();
    const id = String(args.id || "");
    const subjectType = String(args.subjectType || "");
    const subjectId = String(args.subjectId || "");
    if (subjectType && subjectId) {
      const bound = db
        .prepare("SELECT 1 FROM vault_binding WHERE subject_type = ? AND subject_id = ? AND deleted_at IS NULL LIMIT 1")
        .get(subjectType, subjectId);
      if (!bound) throw new Error("该对象未绑定任何凭据组，无法租用：" + subjectType + "/" + subjectId);
    }
    const ttl = Math.max(30, Math.min(300, Number(args.ttlSeconds) || 60));
    const row = db.prepare("SELECT * FROM vault_secret WHERE id = ? AND deleted_at IS NULL").get(id);
    if (!row) throw new Error("secret 不存在：" + id);
    let secret;
    try {
      secret = open(dek, row.ciphertext, secretAad(row.id, row.name)).toString("utf8");
    } catch (error) {
      throw explainOpenFailure(error);
    }
    touchUsage(db, id);
    return {
      secret,
      id: row.id,
      name: row.name,
      kinds: kindsOf(db, row.id),
      setId: sets.setIdsOfSecret(row.id)[0] || null,
      expiresAt: now() + ttl * 1000,
      purpose: String(args.purpose || ""),
    };
  }

  /** 往指定集合幂等写一条凭据（全局按 name 去重）；调用方负责先校验归属权限。 */
  function writeSecretToSet(args = {}) {
    const dek = requireUnlocked();
    const name = assertSecretName(args.name);
    const kinds = assertKinds(args.kinds != null ? args.kinds : args.kind || "other");
    const secret = String(args.secret ?? "");
    if (!secret) throw new Error("secret 不能为空");
    const meta = assertMeta(args.meta);
    const setId = String(args.setId || "");
    if (!setId) throw new Error("setId 必填");

    const setRow = db.prepare("SELECT * FROM vault_set WHERE id = ? AND deleted_at IS NULL").get(setId);
    if (!setRow) throw new Error("集合不存在：" + setId);
    const row = db.prepare("SELECT * FROM vault_secret WHERE name = ? AND deleted_at IS NULL").get(name);
    const ts = now();
    if (row) {
      const ciphertext = seal(dek, secret, secretAad(row.id, name));
      db.prepare(
        "UPDATE vault_secret SET meta = ?, ciphertext = ?, updated_at = ?, rev = rev + 1 WHERE id = ?",
      ).run(meta, ciphertext, ts, row.id);
      replaceKinds(db, row.id, kinds, ts);
      sets.linkSecret(setId, row.id);
      return { id: row.id, setId, created: false, updated: true };
    }
    const id = newId("sec");
    const ciphertext = seal(dek, secret, secretAad(id, name));
    db.prepare(
      "INSERT INTO vault_secret(id, name, meta, ciphertext, created_at, updated_at, rev) " + "VALUES(?, ?, ?, ?, ?, ?, 1)",
    ).run(id, name, meta, ciphertext, ts, ts);
    attachKinds(db, id, kinds, ts);
    sets.linkSecret(setId, id);
    return { id, setId, created: true, updated: false };
  }

  /** 把集合里的某条凭据摘出来；不再属于任何集合时才软删，避免误删别处还在用的凭据。 */
  function detachSecretFromSet(args = {}) {
    requireUnlocked();
    const setId = String(args.setId || "");
    if (!setId) throw new Error("setId 必填");
    const name = assertSecretName(args.name);
    const row = db.prepare("SELECT * FROM vault_secret WHERE name = ? AND deleted_at IS NULL").get(name);
    if (!row) return { ok: true, removed: false };
    sets.unlinkSecret(setId, row.id);
    if (!sets.setIdsOfSecret(row.id).length) {
      const ts = now();
      db.prepare("UPDATE vault_secret SET deleted_at = ?, updated_at = ?, rev = rev + 1 WHERE id = ?").run(
        ts,
        ts,
        row.id,
      );
      return { ok: true, removed: true, deleted: true };
    }
    return { ok: true, removed: true, deleted: false };
  }

  function exportData() {
    return {
      formatVersion: 1,
      exportedAt: new Date(now()).toISOString(),
      secrets: [],
      groups: [],
      bindings: [],
      note: "保险箱密文与 KDF 参数不进入备份；换机请重新输入口令（或等云同步），不要靠备份还原密文。",
    };
  }

  function importData() {
    return { ok: true, imported: 0, skipped: 0, failed: 0, message: "保险箱不导入密文" };
  }

  return {
    listSecrets,
    createSecret,
    updateSecret,
    deleteSecret,
    reveal,
    lease,
    writeSecretToSet,
    detachSecretFromSet,
    exportData,
    importData,
  };
}
