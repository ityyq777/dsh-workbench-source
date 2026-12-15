/**
 * 保险箱的结构探测与修复：解锁后的数据迁移、旧口令包裹重封、一次性密文 AAD 转换，
 * 以及「明明有凭据却读不出明文」时的原因归因。
 *
 * 这些动作都要先有 DEK，解锁守卫（requireUnlocked）由 createVault 以闭包注入；
 * 本模块不 require vault.js，也不关心解锁流程本身。
 */
import { deriveKey, open, seal, secretAad } from "../infra/crypto.js";
import {
  SCHEMA_VERSION,
  headerGet,
  legacyClear,
  legacyGet,
  migrateV7,
  migrateV8,
  migrateV9,
  migrateV10,
  now,
  tx,
} from "../db/db.js";
import { migrateAccountsToV5, migrateToV3, migrateToV6 } from "./migrate.js";
import { repairSecretAad } from "./repair.js";
import { parseKdf } from "./vault-lock.js";

/**
 * 结构探测与修复。
 *
 * deps：db 数据层句柄、log 日志出口、state 共享内存态（只读 DEK 与指纹）、
 * requireUnlocked 解锁守卫（由锁模块提供）。
 */
export function createVaultRepair({ db, log = () => {}, state, requireUnlocked }) {
  /** 分组存在性：空 groupId 视为「不挂分组」，直接放行。 */
  function groupExists(groupId) {
    if (!groupId) return true;
    return Boolean(db.prepare("SELECT 1 FROM vault_group WHERE id = ? AND deleted_at IS NULL").get(String(groupId)));
  }

  /**
   * 解锁后检查 schema_version：2 → 3 搬家、4 → 5 加密集合账号、5 → 6 类型拆表
   * 并把集合账号转成凭据；失败回滚停在原版本。
   */
  function runMigration() {
    const head = headerGet(db);
    if (!head || Number(head.schema_version || 0) >= SCHEMA_VERSION) return "";
    try {
      const notes = [];
      if (Number(head.schema_version || 0) < 3) {
        const result = migrateToV3({ db, dek: state.dek, log });
        if (result.migrated) notes.push("集合与账号");
      }
      const accounts = migrateAccountsToV5({ db, dek: state.dek, log });
      if (accounts.migrated) notes.push("账号加密");
      const kinds = migrateToV6({ db, dek: state.dek, log });
      if (kinds.migrated) notes.push("凭据类型拆表");
      migrateV7(db);
      migrateV8(db);
      migrateV9(db);
      migrateV10(db);
      return notes.length ? "保险箱已升级（schema " + SCHEMA_VERSION + "）：" + notes.join("、") + "。" : "";
    } catch (error) {
      log("保险箱迁移失败，已回滚", String(error && error.message));
      return "保险箱升级失败，已回滚；下次解锁会重试。";
    }
  }

  /** 当前钥匙能不能读出任何一条内容：留着旧凭据但换了钥匙时，用这个决定要不要提示。 */
  function canReadAnySecret(dek) {
    const row = db.prepare("SELECT * FROM vault_secret WHERE deleted_at IS NULL LIMIT 1").get();
    if (!row) return true;
    try {
      open(dek, row.ciphertext, secretAad(row.id, row.name));
      return true;
    } catch {
      return false;
    }
  }

  /**
   * 用主口令把「重建前保留、当时读不出」的旧密文重新加密成当前钥匙能解的形状。
   *
   * 场景：用户以为口令改了，其实输入的是原口令——早先的重建无论如何都换了一把新 DEK，
   * 于是明明同一个口令也解不开。旧包裹已经留在本机（vault_header_legacy），这里用同一串
   * 口令再去解旧包裹，解得开就把每条旧密文解出来、用当前 DEK 重新封一遍。
   * 解不开（真忘了原口令）就什么都不做，留给用户自己决定。
   */
  function healLegacy(passphrase) {
    const old = legacyGet(db);
    if (!old || !state.dek) return 0;
    let dekOld;
    try {
      dekOld = open(deriveKey(passphrase, old.salt, parseKdf(old.kdf)), old.wrapped_dek, "vault:dek");
    } catch {
      return 0;
    }
    const rows = db.prepare("SELECT * FROM vault_secret WHERE deleted_at IS NULL").all();
    const ts = now();
    const rewrapped = [];
    for (const row of rows) {
      try {
        const plain = open(dekOld, row.ciphertext, secretAad(row.id, row.name));
        rewrapped.push({ id: row.id, ciphertext: seal(state.dek, plain, secretAad(row.id, row.name)) });
      } catch {
        // 已经是当前钥匙加密的行（重建后新录的）会落到这里：跳过。
      }
    }
    if (!rewrapped.length) return 0;
    tx(db, () => {
      for (const item of rewrapped) {
        db.prepare("UPDATE vault_secret SET ciphertext = ?, updated_at = ?, rev = rev + 1 WHERE id = ?").run(
          item.ciphertext,
          ts,
          item.id,
        );
      }
      legacyClear(db);
    });
    return rewrapped.length;
  }

  /**
   * 一次性密文迁移入口（不是读路径）：把旧 AAD 封的密文换成 secretAad 可解的形态。
   * 默认干跑只出报告；dryRun=false 时先留整库快照再写回。幂等：已是新格式的行原样跳过。
   */
  function repairAad(args = {}) {
    const dek = requireUnlocked({ fresh: true });
    return repairSecretAad({ db, dek, dryRun: args.dryRun !== false, log });
  }

  /**
   * 把「GCM 校验失败」翻译成用户能照着做的中文，并区分两类原因：
   * 1) 解锁之后 header 又被别的设备换过（指纹变了）：内存里的 DEK 已过期，属于「钥匙/口令不匹配」，
   *    动作是重新解锁；
   * 2) 否则就是这行密文还是旧格式（回灌是直接写库，绕过了 migrateToV6）：属于「密文未完成转换」，
   *    动作是跑一次性迁移（repairSecretAad 干跑 → 落库）。
   *
   * 这里只读表里已有的结构信息，**绝不**在读路径上试旧 AAD——读路径只保留一条 AAD。
   * 其它错误（例如 `密文格式不支持`）已经是中文，原样抛出。
   */
  function explainOpenFailure(error) {
    // 重建时选择「保留旧凭据」才会出现：旧密文由旧主口令的 DEK 加密，当前钥匙读不出来。
    if (legacyGet(db)) {
      return new Error(
        "这条凭据是重建前用旧主口令加密的，当前主口令解不开；要读它得在重建时输入当时的主口令，或者重新录一条。",
      );
    }
    const message = String((error && error.message) || error || "");
    if (!/unable to authenticate|Unsupported state|bad decrypt/i.test(message)) return error;
    const head = headerGet(db);
    const current = String((head && head.passphrase_fp) || "");
    if (state.fingerprint && current && current !== state.fingerprint) {
      return new Error(
        "保险箱的主口令在解锁后被其它设备改过，本机内存里的钥匙已经过期，所以这条解不开；请先锁定（或重启应用）再重新解锁一次，然后用新主口令查看。",
      );
    }
    return new Error(
      "这条凭据的密文还是旧版格式（0.5.x 回灌时写进来的），当前读路径只认新格式，所以解不开。" +
        "请先执行一次性密文迁移的干跑报告，确认这条可转换后再落库；报告显示旧格式也解不开的，只能重新录一条。",
    );
  }

  return { groupExists, runMigration, canReadAnySecret, healLegacy, repairAad, explainOpenFailure };
}
