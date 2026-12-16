/**
 * 宿主配置在「云端同步」与「数据备份」里的归属声明。
 *
 * 统一方案表 host_config_scheme 是宿主的平台表，不属于任何业务域，所以没有插件会替它
 * 声明同步/导出；这里补一个宿主内置的伪域，让方案跟着同步走、跟着备份走（用户已确认）。
 *
 * 边界：
 * - 同步走行级 LWW，按 id 冲突；「哪个方案是当前」只存本机 meta，落在**该插件自己的域**下
 *   （domain=插件 id，key=configScheme.active），不参与同步——换机不该把别人设备上激活的方案顶掉；
 * - 备份只搬方案行，激活指针同样不入包；
 * - 两条路径落库后都让受影响的域重新广播一次，插件据此刷新内存缓存。
 */
import type { DomainDef } from "@wb/sdk";
import { CONFIG_TABLE, type ConfigCenter } from "./config-center.js";

/** 宿主内置的配置伪域 id：只出现在同步/备份清单里，不是可注册的业务域。 */
export const HOST_CONFIG_DOMAIN_ID = "wb-shell-config";

/** 同步引擎按「域 → 表」收集，宿主把这张表挂在自己名下。 */
export function hostConfigSyncDomain(center: ConfigCenter) {
  return {
    id: HOST_CONFIG_DOMAIN_ID,
    // 方案表随同步与备份走，性质必须是 persistent（未声明的表一律不进同步）。
    tables: [{ name: CONFIG_TABLE, persistence: "persistent" as const, label: "配置方案" }],
    sync: {
      tables: [
        {
          name: CONFIG_TABLE,
          // 远端应用完一行就让该域刷新：否则插件内存里还是旧值，要等重启才对。
          afterApply: (context: { row: Record<string, unknown> }) => {
            const domain = String(context?.row?.domain ?? "").trim();
            if (domain) center.poke(domain, "scheme");
          },
        },
      ],
    },
  };
}

/** 备份导出：整表搬（含软删行，墓碑也要跟着走），不导出激活指针。 */
export function hostConfigBackupDomain(db: any, center: ConfigCenter): DomainDef {
  return {
    id: HOST_CONFIG_DOMAIN_ID,
    title: "宿主配置",
    description: "各业务域在宿主登记的配置方案；当前启用哪个方案只存本机，不进备份",
    version: "1",
    category: "auto",
    tables: [{ name: CONFIG_TABLE, persistence: "persistent" as const, label: "配置方案" }],
    sync: { tables: [] },
    exportData: () => {
      const rows = db.prepare("SELECT * FROM " + CONFIG_TABLE + " ORDER BY domain ASC, created_at ASC").all() as any[];
      return {
        formatVersion: 1,
        table: CONFIG_TABLE,
        schemes: rows.map((row) => ({
          id: String(row.id),
          domain: String(row.domain),
          name: String(row.name),
          data: String(row.data),
          created_at: Number(row.created_at),
          updated_at: Number(row.updated_at),
          deleted_at: row.deleted_at === null || row.deleted_at === undefined ? null : Number(row.deleted_at),
          rev: Number(row.rev ?? 1),
        })),
        note: "只含配置方案本体；当前激活的方案指针存在本机 meta，不随备份迁移。",
      };
    },
    importData: (raw: unknown) => {
      let payload: any = raw;
      if (typeof raw === "string") {
        try {
          payload = JSON.parse(raw);
        } catch {
          return { ok: false, imported: 0, failed: 0, skipped: 0, message: "备份内容不是合法 JSON" } as any;
        }
      }
      const schemes = Array.isArray(payload?.schemes) ? payload.schemes : [];
      const touched = new Set<string>();
      let imported = 0;
      let skipped = 0;
      // 老备份缺时间戳时用配置中心那一个单调时钟补齐，不在这里另取墙钟。
      const fallbackTs = center.now();
      const insert = db.prepare(
        "INSERT INTO " + CONFIG_TABLE + " (id,domain,name,data,created_at,updated_at,deleted_at,rev) VALUES (?,?,?,?,?,?,?,?) " +
          "ON CONFLICT(id) DO UPDATE SET domain=excluded.domain, name=excluded.name, data=excluded.data, " +
          "updated_at=excluded.updated_at, deleted_at=excluded.deleted_at, rev=excluded.rev",
      );
      for (const row of schemes) {
        const id = String(row?.id ?? "").trim();
        const domain = String(row?.domain ?? "").trim();
        if (!id || !domain) {
          skipped += 1;
          continue;
        }
        try {
          insert.run(
            id,
            domain,
            String(row.name ?? "本机配置"),
            typeof row.data === "string" ? row.data : JSON.stringify(row.data ?? {}),
            Number(row.created_at ?? fallbackTs),
            Number(row.updated_at ?? fallbackTs),
            row.deleted_at == null ? null : Number(row.deleted_at),
            Number(row.rev ?? 1),
          );
          imported += 1;
          touched.add(domain);
        } catch {
          skipped += 1;
        }
      }
      for (const domain of touched) center.poke(domain, "scheme");
      return {
        ok: skipped === 0,
        imported,
        failed: 0,
        skipped,
        message: "导入配置方案 " + imported + " 条" + (skipped ? "，跳过 " + skipped + " 条" : ""),
      } as any;
    },
  } as unknown as DomainDef;
}

/**
 * 旧库升级：把某个域自己维护的 `<short>_config_scheme` 表搬进统一表。
 *
 * 旧插件把「当前方案」写在 meta 的 `configScheme.<short>.active`（落在 wb-shell 或插件域里），
 * 与现在的位置（domain=插件 id, key=configScheme.active）不同，所以迁移时读旧键并按新位置重写，
 * 保证「升级前选中的是哪个方案，升级后还是哪个」。表名按域短名匹配（tasks ↔ task_*），
 * 避免在宿主里硬编码每张旧表名。
 */
export function migrateLegacyForDomain(center: ConfigCenter, db: any, domainId: string): string | null {
  const short = String(domainId).replace(/^wb-addon-/, "");
  const names = new Set([short, short.replace(/s$/, ""), short + "s"]);
  const suffix = "_config_scheme";
  let tables: string[] = [];
  try {
    tables = (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name LIKE '%" + suffix + "'").all() as any[])
      .map((row) => String(row.name));
  } catch {
    return null;
  }
  const table = tables.find((name) => names.has(name.slice(0, -suffix.length)));
  if (!table) return null;
  center.migrateLegacy(
    [{ domain: domainId, table, legacyPointer: "configScheme." + short + ".active" }],
    db,
  );
  return table;
}
