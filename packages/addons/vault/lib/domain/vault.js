/**
 * 保险箱域装配：把「钥匙」「修复」「凭据」三块拼成一个 vault 实例，并提供状态视图。
 *
 * 三条不变量：
 * - DEK 只存在内存 state 里，永不落库；state 由这里创建，三个子模块拿到的是同一份。
 * - 子模块之间不互相 require：锁要调用修复模块的迁移与重封，修复与凭据要调用锁的
 *   解锁守卫，全部由这里以闭包注入，避免循环依赖。
 * - 返回对象的 20 个键与拆分前逐一对齐，键名、顺序与行为都不变。
 */
import { deviceGet, headerGet, legacyGet } from "../db/db.js";
import { createSets } from "./sets.js";
import { SYNC_NOTE, createVaultLock } from "./vault-lock.js";
import { createVaultRepair } from "./vault-repair.js";
import { createVaultSecrets } from "./vault-secrets.js";

export function createVault({ db, log = () => {} }) {
  const state = {
    dek: null,
    lastActivity: 0,
    failures: 0,
    lockUntil: 0,
    // 解锁时主口令的指纹：用来判断「解锁后 header 又被别的设备换过」，是错误分类的依据之一。
    fingerprint: "",
    // 解锁时 header 的 salt：写新密文前要核对。别的进程/设备在我们解锁后换过钥匙时，
    // 进程里这把 DEK 已经不是库里的钥匙了，再封新密文等于把数据封进一把马上会丢的钥匙里。
    salt: "",
  };
  // 集合账号的加解密要 DEK：解锁前返回空，锁定态读不到账号明文。
  const sets = createSets({ db, getDek: () => state.dek });

  /** 现存凭据条数：未初始化时恒为 0；状态视图与重建日志共用。 */
  function countSecrets() {
    if (!headerGet(db)) return 0;
    return Number(db.prepare("SELECT COUNT(*) AS n FROM vault_secret WHERE deleted_at IS NULL").get()?.n || 0);
  }

  // 晚绑定修复模块：锁要调用它的迁移与旧包裹重封，它又要用锁的解锁守卫，
  // 两边都不 require 对方，由这里用闭包把引用串起来（创建时还没赋值，调用时已就绪）。
  let repairApi = null;
  const lockApi = createVaultLock({
    db,
    log,
    state,
    countSecrets,
    runMigration: () => repairApi.runMigration(),
    healLegacy: (passphrase) => repairApi.healLegacy(passphrase),
  });
  repairApi = createVaultRepair({ db, log, state, requireUnlocked: lockApi.requireUnlocked });
  const secretsApi = createVaultSecrets({
    db,
    requireUnlocked: lockApi.requireUnlocked,
    groupExists: repairApi.groupExists,
    explainOpenFailure: repairApi.explainOpenFailure,
    sets,
  });

  function status() {
    if (lockApi.initialized()) {
      if (state.dek) {
        try {
          lockApi.touch();
        } catch {
          /* 空闲锁定由 touch 处理，status 只回报 */
        }
      }
    }
    const head = headerGet(db);
    const device = deviceGet(db) || {};
    const count = countSecrets();
    const groupCount = lockApi.initialized()
      ? Number(db.prepare("SELECT COUNT(*) AS n FROM vault_group WHERE deleted_at IS NULL").get()?.n || 0)
      : 0;
    return {
      initialized: lockApi.initialized(),
      locked: !state.dek,
      passphraseHint: head ? String(head.passphrase_fp || "") : "",
      idleTimeoutSec: lockApi.idleTimeoutSec(),
      secretCount: count,
      groupCount,
      lastUnlockAt: Number(device.last_unlock_at || 0) || null,
      passphraseRev: head ? Number(head.passphrase_rev || 1) : 0,
      schemaVersion: head ? Number(head.schema_version || 2) : 0,
      // 重建时选择保留旧内容才会有：UI 用它解释「为什么有凭据却看不见明文」。
      legacy: (() => {
        const old = legacyGet(db);
        if (!old) return null;
        // 解不开才算问题：重建时如果新口令本来就能解开旧钥匙，数据是读得出来的，不该吓人。
        const unreadable = state.dek ? !repairApi.canReadAnySecret(state.dek) : null;
        return {
          passphraseHint: String(old.passphrase_fp || ""),
          passphraseRev: Number(old.passphrase_rev || 1),
          keptAt: Number(old.updated_at || 0),
          unreadable,
        };
      })(),
      cloudSync: true,
      syncNote: SYNC_NOTE,
    };
  }

  return {
    status,
    // 集合实例带 DEK 访问器：action 层必须复用这一份，不能另建 createSets（否则拿不到 DEK）。
    sets,
    dek: () => state.dek,
    setup: lockApi.setup,
    unlock: lockApi.unlock,
    lock: lockApi.lock,
    listSecrets: secretsApi.listSecrets,
    createSecret: secretsApi.createSecret,
    updateSecret: secretsApi.updateSecret,
    deleteSecret: secretsApi.deleteSecret,
    writeSecretToSet: secretsApi.writeSecretToSet,
    detachSecretFromSet: secretsApi.detachSecretFromSet,
    reveal: secretsApi.reveal,
    lease: secretsApi.lease,
    repairAad: repairApi.repairAad,
    changePassphrase: lockApi.changePassphrase,
    reset: lockApi.reset,
    exportData: secretsApi.exportData,
    importData: secretsApi.importData,
    initialized: lockApi.initialized,
  };
}
