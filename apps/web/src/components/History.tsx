// apps/web/src/components/History.tsx - What happened to something and who did it, newest first,
// folded under it: items, invoices, and pages.


import { useMembers } from "../lib/hooks.ts";
import { useOrg } from "./Shell.tsx";
import { ago, Changes } from "./ui.tsx";


export interface HistoryEvent {
  id: string;
  at: string;
  actorId: string;
  summary: string;
  details?: string[];
}


export function History({ events, onOpen }: { events: HistoryEvent[] | undefined; onOpen?: () => void }) {
  const { org } = useOrg();
  const members = useMembers(org.id);
  return (
    <details className="history n1-fold n1-more" onToggle={(e) => { if (e.currentTarget.open) onOpen?.(); }}>
      <summary>History</summary>
      {events?.length ? <ul className="feed">{events.map((h) => <li key={h.id}><span>{h.summary} <small className="by">{h.actorId === "stripe" ? "Stripe" : h.actorId === "system" ? "neon1" : members.data?.find((m) => m.userId === h.actorId)?.name || "Someone"}</small><Changes e={h} /></span><time>{ago(h.at)}</time></li>)}</ul>
        : events && <p className="helper">Nothing has changed yet.</p>}
    </details>
  );
}
