/**
 * 对账：把「声明的发布清单」和「运行时订阅查询的最近结果」摆在一起。
 *
 * 订阅只有一个来源：DomainDef.events.subscriptionAction。查询结果以本轮快照为准，
 * 本轮还没查过就回退到落库快照；没声明查询入口的域不展示订阅。
 */
import type { DomainEventDecl, DomainEventsInfo, EventDeliveryMode } from "@wb/sdk";
import { readProbe } from "./subscriptions.js";
import type { QueueState, QuerySnapshot } from "./types.js";

function latestSnapshot(state: QueueState, domain: string, action: string): QuerySnapshot {
  const round = state.round?.get(domain);
  if (round) return round;
  const probe = readProbe(state, domain);
  if (probe) return probe;
  return { action, types: [], queriedAt: 0, durationMs: 0, error: null };
}

export function describeDomain(
  state: QueueState,
  domain: string,
  events?: { publishes?: DomainEventDecl[]; subscriptionAction?: string },
): DomainEventsInfo {
  const publishes = (events?.publishes || []).map((decl) => {
    const mode: EventDeliveryMode = decl.mode === "targeted" ? "targeted" : "broadcast";
    const row = state.db
      .prepare("SELECT COUNT(*) AS n, MAX(created_at) AS lastAt FROM host_event WHERE source = ? AND type = ?")
      .get(domain, decl.type) as { n: number; lastAt: number | null } | undefined;
    const latest = state.db
      .prepare("SELECT status FROM host_event WHERE source = ? AND type = ? ORDER BY created_at DESC LIMIT 1")
      .get(domain, decl.type) as { status: string } | undefined;
    return {
      type: decl.type,
      description: decl.description,
      mode,
      targets: mode === "targeted" ? (decl.targets || []).map(String) : undefined,
      sent: row?.n ?? 0,
      lastAt: row?.lastAt ?? undefined,
      lastStatus: latest?.status,
    };
  });
  // 定向收件对账：别人按白名单点名发给我的事件，与「我订阅的广播」分开展示。
  const receives = (
    state.db
      .prepare(
        "SELECT e.type AS type, e.source AS source, COUNT(*) AS n, MAX(e.created_at) AS lastAt FROM host_event_delivery d JOIN host_event e ON e.id = d.event_id WHERE d.domain = ? AND e.mode = 'targeted' GROUP BY e.type, e.source ORDER BY lastAt DESC LIMIT 50",
      )
      .all(domain) as { type: string; source: string; n: number; lastAt: number | null }[]
  ).map((row) => ({ type: row.type, from: row.source, delivered: row.n, lastAt: row.lastAt ?? undefined }));

  const queryAction = state.queryDomains.get(domain);
  if (!queryAction) return { domain, publishes, receives, listens: [], subscriptions: [] };

  const snap = latestSnapshot(state, domain, queryAction);
  const counts: Record<string, number> = {};
  for (const hit of state.db
    .prepare(
      "SELECT d.status AS status, COUNT(*) AS n FROM host_event_delivery d JOIN host_event e ON e.id = d.event_id WHERE d.domain = ? AND d.action = ? AND e.mode = 'broadcast' GROUP BY d.status",
    )
    .all(domain, queryAction) as { status: string; n: number }[]) {
    counts[hit.status] = hit.n;
  }
  const err = state.db
    .prepare(
      "SELECT d.last_error AS last_error FROM host_event_delivery d JOIN host_event e ON e.id = d.event_id WHERE d.domain = ? AND d.action = ? AND e.mode = 'broadcast' AND d.last_error <> '' ORDER BY d.updated_at DESC LIMIT 1",
    )
    .get(domain, queryAction) as { last_error: string } | undefined;
  const subscriptions = snap.types.map((type) => ({
    type,
    action: queryAction,
    mode: "broadcast" as EventDeliveryMode,
    createdAt: snap.queriedAt,
    done: counts.done ?? 0,
    dead: counts.dead ?? 0,
    pending: counts.pending ?? 0,
    lastError: err?.last_error || undefined,
  }));
  const listens = snap.types.map((type) => ({
    type,
    registered: true,
    actions: [queryAction],
  }));
  return {
    domain,
    publishes,
    receives,
    listens,
    subscriptions,
    query: {
      action: queryAction,
      types: snap.types,
      queriedAt: snap.queriedAt || null,
      durationMs: snap.durationMs,
      error: snap.error,
      degraded: !!snap.error,
    },
  };
}
