/**
 * 保险箱的钥匙层：主口令经 KDF 派生出 KEK，KEK 只负责包裹内存里的 DEK；
 * 口令校验、空闲自动锁定、改口令与「忘记主口令后重建」都在这里。
 *
 * 边界：内存 state 里的 DEK、指纹、盐与失败计数归本模块独占；凭据条目读写归
 * vault-secrets.js，结构探测与修复归 vault-repair.js。解锁后要跑的数据迁移与旧包裹重封
 * 属于修复，本模块只通过注入的 runMigration / healLegacy 回调调用，不 require 那个模块，
 * 避免两个模块互相 require 形成环。
 */
import { randomBytes } from "node:crypto";
import { KDF_DEFAULT, deriveKey, open, passphraseFingerprint, removeLegacyDeviceKey, seal } from "../infra/crypto.js";
import {
  SCHEMA_VERSION,
  deviceGet,
  deviceSet,
  headerGet,
  headerSet,
  legacyClear,
  legacySet,
  now,
  tombstoneVaultRows,
  tx,
} from "../db/db.js";
import { DEFAULT_IDLE_MINUTES, configValues } from "../infra/config.js";
import { RESET_PHRASE } from "./secret-input.js";

/** 状态、初始化与重建的返回值共用同一句同步说明，只在这里维护一份。 */
export const SYNC_NOTE =
  "vault_header（主口令包裹与指纹）与 vault_secret/vault_group/vault_binding 的结构和密文会随云同步上传；" +
  "last_used_at 与空闲超时只留本机。主口令本身永不落库、永不上云。";

/** header 的 kdf 列是 JSON 字符串；脏数据一律按默认参数处理，不阻塞解锁判定。 */
export function parseKdf(raw) {
  try {
    const value = JSON.parse(String(raw || "{}"));
    return { ...KDF_DEFAULT, ...value };
  } catch {
    return { ...KDF_DEFAULT };
  }
}

/** 主口令下限：空值与过短口令直接拒绝，避免把口令设成一行空格。 */
function assertPassphrase(passphrase) {
  const value = String(passphrase || "");
  if (value.length < 12) throw new Error("口令至少 12 个字符");
  return value;
}

/**
 * 加解锁与口令操作。
 *
 * deps 全部由 createVault 注入：state 是三个子模块共享的同一份内存态；
 * runMigration / healLegacy 是修复模块的能力，解锁成功后按顺序调用；
 * countSecrets 只用于重建日志里的条数说明。
 */
export function createVaultLock({ db, log = () => {}, state, countSecrets, runMigration, healLegacy }) {
  function initialized() {
    return Boolean(headerGet(db));
  }

  /** 记一次活动时间；超过空闲上限就先锁定再报错。 */
  function touch() {
    if (!state.dek) return;
    const idle = idleTimeoutSec();
    if (idle > 0 && state.lastActivity && now() - state.lastActivity > idle * 1000) {
      lock();
      throw new Error("保险箱已因空闲锁定");
    }
    state.lastActivity = now();
  }

  /**
   * 空闲锁定时长（秒）：以宿主配置中心的「空闲自动锁定（分钟）」为准。
   * 配置不可用（宿主未就绪、值非法）时回落到声明默认值。
   */
  function idleTimeoutSec() {
    const values = configValues();
    const minutes = Number(values["vault.idleMinutes"]);
    const use = Number.isInteger(minutes) && minutes > 0 ? minutes : DEFAULT_IDLE_MINUTES;
    return use * 60;
  }

  /** 清空内存里的钥匙；header 与密文都不动，下次解锁重新派生 KEK 解包裹。 */
  function lock() {
    state.dek = null;
    state.lastActivity = 0;
    state.fingerprint = "";
    state.salt = "";
  }

  // 写新密文前的守卫：header 的 salt 变了说明钥匙在本进程外被换过，
  // 此时继续用内存里的旧 DEK 加密，写出来的就是「谁也解不开」的密文。
  function assertHeaderFresh() {
    const head = headerGet(db);
    if (!head || !state.salt) return;
    if (String(head.salt) === String(state.salt)) return;
    throw new Error(
      "保险箱的钥匙在本进程外被换过（当前还握着旧钥匙）。为避免把新密文封进旧钥匙，请先锁定再重新解锁，或重启应用后重试。",
    );
  }

  /** 取 DEK；options.fresh 为真时顺带核对 header 有没有被别的设备换过钥匙。 */
  function requireUnlocked(options = {}) {
    touch();
    if (!state.dek) throw new Error("保险箱已锁定，请先解锁");
    if (options.fresh) assertHeaderFresh();
    return state.dek;
  }

  /** 只验口令、不改解锁状态：能解开 header 的包裹即视为正确，失败统一报「口令错误」。 */
  function checkPassphrase(passphrase) {
    const head = headerGet(db);
    if (!head) throw new Error("保险箱未初始化");
    try {
      const kek = deriveKey(String(passphrase || ""), head.salt, parseKdf(head.kdf));
      open(kek, head.wrapped_dek, "vault:dek");
      return true;
    } catch {
      throw new Error("口令错误");
    }
  }

  /** 首次设置主口令：生成盐与 DEK，把 DEK 封进 header 单行，随即进入已解锁态。 */
  function setup(args = {}) {
    if (initialized()) throw new Error("保险箱已初始化");
    const passphrase = assertPassphrase(args.passphrase);
    const salt = randomBytes(16);
    const dek = randomBytes(32);
    const kdf = { ...KDF_DEFAULT };
    const kek = deriveKey(passphrase, salt.toString("base64"), kdf);
    const wrapped = seal(kek, dek, "vault:dek");
    const ts = now();

    tx(db, () => {
      headerSet(db, {
        schema_version: SCHEMA_VERSION,
        salt: salt.toString("base64"),
        kdf: JSON.stringify(kdf),
        wrapped_dek: wrapped,
        passphrase_fp: passphraseFingerprint(passphrase),
        passphrase_rev: 1,
        created_at: ts,
      });
      deviceSet(db, {
        idle_timeout_sec: idleTimeoutSec(),
        last_unlock_at: ts,
        passphrase_rev_seen: 1,
        created_at: ts,
      });
    });
    state.dek = dek;
    state.lastActivity = ts;
    state.fingerprint = passphraseFingerprint(passphrase);
    state.salt = String(headerGet(db).salt || "");
    return { ok: true, passphraseHint: passphraseFingerprint(passphrase), cloudSync: true, syncNote: SYNC_NOTE };
  }

  /** 主口令解锁：解不开就累计失败次数，连续 5 次锁 5 分钟。 */
  function unlock(args = {}) {
    if (!initialized()) throw new Error("保险箱未初始化");
    if (state.dek) {
      state.lastActivity = now();
      return { ok: true };
    }
    if (state.lockUntil > now()) {
      const left = Math.ceil((state.lockUntil - now()) / 1000);
      throw new Error("口令错误次数过多，请 " + left + " 秒后重试");
    }
    const passphrase = String(args.passphrase || "");
    const head = headerGet(db);
    const device = deviceGet(db) || { passphrase_rev_seen: head.passphrase_rev };
    try {
      const kek = deriveKey(passphrase, head.salt, parseKdf(head.kdf));
      state.dek = open(kek, head.wrapped_dek, "vault:dek");
      state.salt = String(head.salt || "");
      state.failures = 0;
      state.lastActivity = now();
      // 指纹只用于核对各设备是否同一个主口令，不参与任何解密判断。
      // 早先的指纹按「KEK + salt」算，同一个口令在重建后会变样；解锁时顺手改成与 salt 无关的算法。
      const fingerprint = passphraseFingerprint(passphrase);
      state.fingerprint = fingerprint;
      if (head.passphrase_fp !== fingerprint) headerSet(db, { passphrase_fp: fingerprint });
      if (removeLegacyDeviceKey()) log("已删除不再使用的 vault-device.key（0.7.0 起只用主口令）");
      deviceSet(db, { last_unlock_at: now(), passphrase_rev_seen: head.passphrase_rev });
      const migrated = runMigration();
      // 同一个口令能解开重建前留下的旧包裹时，顺手把旧密文重封成当前钥匙可解的形态。
      let healed = 0;
      try {
        healed = healLegacy(passphrase);
      } catch (error) {
        log("旧包裹重封失败，保持原样：" + (error && error.message));
      }
      const changed = Number(head.passphrase_rev) > Number(device.passphrase_rev_seen || 0);
      const notice = [
        changed ? "主口令已在其它设备修改，本机已按云端的口令包裹重新解锁。" : "",
        healed ? "已用当前主口令把重建前保留的 " + healed + " 条凭据重新加密，现在可以正常查看。" : "",
        migrated,
      ]
        .filter(Boolean)
        .join(" ");
      return notice ? { ok: true, notice } : { ok: true };
    } catch (error) {
      state.failures += 1;
      if (state.failures >= 5) {
        state.failures = 0;
        state.lockUntil = now() + 5 * 60 * 1000;
      }
      if (Number(head.passphrase_rev) > Number(device.passphrase_rev_seen || 0)) {
        throw new Error("主口令已在其它设备修改，请使用新口令");
      }
      throw new Error("口令错误");
    }
  }

  /** 改主口令：只换包裹 DEK 的 KEK 与盐，DEK 本身不变，因此已有密文不用重加密。 */
  function changePassphrase(args = {}) {
    requireUnlocked({ fresh: true });
    const oldPassphrase = String(args.oldPassphrase || "");
    checkPassphrase(oldPassphrase);
    const next = assertPassphrase(args.newPassphrase);
    const head = headerGet(db);
    const salt = randomBytes(16);
    const kek = deriveKey(next, salt.toString("base64"), KDF_DEFAULT);
    const wrapped = seal(kek, state.dek, "vault:dek");
    const passphraseRev = Number(head.passphrase_rev || 1) + 1;
    tx(db, () => {
      headerSet(db, {
        schema_version: SCHEMA_VERSION,
        salt: salt.toString("base64"),
        kdf: JSON.stringify(KDF_DEFAULT),
        wrapped_dek: wrapped,
        passphrase_fp: passphraseFingerprint(next),
        passphrase_rev: passphraseRev,
      });
      deviceSet(db, { passphrase_rev_seen: passphraseRev });
    });
    state.fingerprint = passphraseFingerprint(next);
    state.salt = salt.toString("base64");
    return { ok: true, passphraseRev };
  }

  /**
   * 忘记主口令时的重建：不碰已存密文的可解性，而是换一把新钥匙 + 把旧内容软删。
   *
   * 为什么不是「删掉 vault_header 回到未初始化」：宿主同步是状态对账，本机没有的行会被
   * 当成云端新增拉回来；vault_header 的同步策略是 row/lww（单行幂等），没有墓碑语义，
   * 删了它下一轮同步就会把旧口令包裹原样写回来——用户会看到「清了又变回旧锁」。
   * 所以这里重写同一行（新 salt、新包裹、passphrase_rev 加一），旧密文全部软删，
   * 云端看到的是「头表更新 + 一堆墓碑」，最终态是空保险箱 + 新主口令。
   * 其它设备下次解锁会因 passphrase_rev 变大而收到「主口令已在其它设备修改」。
   */
  function reset(args = {}) {
    if (!initialized()) throw new Error("保险箱还没有初始化，直接设置主口令即可");
    if (String(args.confirm || "").trim() !== RESET_PHRASE) {
      throw new Error("确认短语不正确：请在输入框里手输「" + RESET_PHRASE + "」");
    }
    const passphrase = assertPassphrase(args.passphrase);
    const head = headerGet(db);
    // 更旧的库（schema < 6）内容表还没迁移过，保留下来也读不出、迁不动，只能清空；
    // 这类库真正可能踩的坑是结构没补齐（见 db.js 的 upgradeStructure），不是保留与否。
    const legacySchema = Number(head.schema_version || 0) < 6;
    // 默认清空（破坏性操作宁可少留东西）；只有显式要保留才快照旧包裹、保留旧内容。
    const keep = args.keepSecrets === true && !legacySchema;
    // 先试一下这串新口令能不能解开现有的钥匙：能解开说明根本没忘，只是要从重建入口改口令。
    // 这种情况下不能换钥匙，否则把本来读得出来的数据变成读不出来——用户会当场炸。
    let reusedDek = null;
    try {
      reusedDek = open(deriveKey(passphrase, head.salt, parseKdf(head.kdf)), head.wrapped_dek, "vault:dek");
    } catch {
      reusedDek = null;
    }
    const ts = now();
    const salt = randomBytes(16);
    const dek = reusedDek || randomBytes(32);
    const kek = deriveKey(passphrase, salt.toString("base64"), KDF_DEFAULT);
    const wrapped = seal(kek, dek, "vault:dek");
    const passphraseRev = Number(head.passphrase_rev || 1) + 1;
    const keeping = keep || Boolean(reusedDek);
    let cleared = 0;
    tx(db, () => {
      if (reusedDek) {
        // 新口令能解开旧钥匙：等于只改口令，内容一行不动，也不该留旧包裹（没有旧钥匙这回事了）。
        legacyClear(db);
      } else if (keep) {
        // 只换钥匙：旧密文一行不动，旧口令包裹快照到本机，留给以后想起旧主口令时恢复。
        legacySet(db, head, ts);
      } else {
        cleared = tombstoneVaultRows(db, ts);
        legacyClear(db);
      }
      headerSet(db, {
        schema_version: SCHEMA_VERSION,
        salt: salt.toString("base64"),
        kdf: JSON.stringify(KDF_DEFAULT),
        wrapped_dek: wrapped,
        passphrase_fp: passphraseFingerprint(passphrase),
        passphrase_rev: passphraseRev,
      });
      deviceSet(db, { last_unlock_at: ts, passphrase_rev_seen: passphraseRev });
    });
    // 内存态跟着换新：重建后立刻处于「已解锁的空保险箱」，不必再输一次新口令。
    state.dek = dek;
    state.lastActivity = ts;
    state.fingerprint = passphraseFingerprint(passphrase);
    state.salt = String(headerGet(db).salt || "");
    state.failures = 0;
    state.lockUntil = 0;
    log(
      reusedDek
        ? "保险箱主口令已更换：新口令能解开原有钥匙，内容全部保留可读，rev " + passphraseRev
        : keeping
          ? "保险箱已重建：保留 " + countSecrets() + " 行旧内容，旧口令包裹留在本机，主口令 rev " + passphraseRev
          : "保险箱已重建：清掉 " + cleared + " 行旧内容，主口令 rev " + passphraseRev,
    );
    return {
      ok: true,
      kept: keeping,
      reused: Boolean(reusedDek),
      cleared,
      passphraseRev,
      passphraseHint: passphraseFingerprint(passphrase),
      cloudSync: true,
      syncNote: SYNC_NOTE,
    };
  }

  return {
    initialized,
    touch,
    idleTimeoutSec,
    lock,
    requireUnlocked,
    checkPassphrase,
    setup,
    unlock,
    changePassphrase,
    reset,
  };
}
