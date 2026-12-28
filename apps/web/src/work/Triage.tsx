// apps/web/src/work/Triage.tsx - Request triage: an inbox of the requests nobody has decided yet, and
// the four decisions on each. After Plane's intake (accept, decline, snooze, mark a duplicate) and Linear's
// triage inbox. It sits in the Work view as the first tab, with the count waiting; decided requests stay in
// the list under the Triage filter. The person who asked reads the decision as a quiet line on the request.


import { canTriage, isOwnOrg, type Item, type Project, type TriageState } from "@1neon/domain";
import { useState, type ReactNode } from "react";
import { statusWord } from "../components/ItemPanel.tsx";
import { useOrg, useSession } from "../components/Shell.tsx";
import { ago, dateLabel, useToast } from "../components/ui.tsx";
import { dayAfter, pendingRequests, triageWords, useItemWrites } from "../lib/work.ts";
import { Pop } from "./Pop.tsx";
import { useReport } from "./report.ts";


// Triage answers
type Ask = "accept" | "snooze" | "duplicate" | "decline";

/** The decision as the person who asked reads it, or nothing while it is pending */
export function triageLine(item: Item, items: readonly Item[], today: string) {
  return triageWords(item, today, { item: (id) => items.find((i) => i.id === id)?.title, date: dateLabel });
}


/** Whether to show the decisions, by the route's own rule (canTriage) */
export function useMayTriage(project: Pick<Project, "people"> | undefined) {
  const { org, access } = useOrg();
  const me = useSession();
  return Boolean(project) && canTriage({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project!.people, isOwnOrg(org.slug)).ok;
}


/** Accept, Snooze, Duplicate, Decline for one request. Each saves at once and says what it did */
export function TriageActions({ item, items, tid, pid, today }: { item: Item; items: readonly Item[]; tid: string; pid: string; today: string }) {
  const writes = useItemWrites(tid, pid);
  const report = useReport(tid);
  const toast = useToast();
  const [ask, setAsk] = useState<Ask>();
  const [until, setUntil] = useState("");
  const [why, setWhy] = useState("");
  const [q, setQ] = useState("");
  // Closing keeps a half-written note for reopening; sending it clears it
  const close = () => { setAsk(undefined); setUntil(""); setQ(""); };
  // The original a duplicate points to must stand on its own (triageProblem)
  const text = q.trim().toLowerCase();
  const originals = items.filter((i) => i.kind === "request" && i.id !== item.id && !i.archivedAt && i.triage?.state !== "duplicate" && i.title.toLowerCase().includes(text)).slice(0, 8);

  const send = async (input: { state: TriageState; until?: string; duplicateOf?: string; note?: string }, said: string) => {
    try {
      await writes.triage.mutateAsync({ id: item.id, version: item.version, ...input });
      toast(`${said}: ${item.title}`);
      close();
      setWhy("");
    } catch (e) {
      report(e, `“${item.title}”`);
    }
  };
  const busy = writes.triage.isPending;
  const pop = (id: Ask, label: string, body: ReactNode) => (
    <Pop open={ask === id} onClose={close} label={label} className="pl-pop" trigger={
      <button type="button" className={`btn ${id === "accept" ? "btn-primary" : "btn-ghost"} btn-sm`} aria-haspopup="true" aria-expanded={ask === id} disabled={busy} onClick={() => (ask === id ? close() : setAsk(id))}>{label}</button>
    }>{body}</Pop>
  );
  return (
    <div className="pl-acts" role="group" aria-label={`Triage: ${item.title}`}>
      {pop("accept", "Accept", (
        <form className="pl-pick" onSubmit={(e) => { e.preventDefault(); void send({ state: "accepted", note: why.trim() }, "Accepted"); }}>
          <label>Acceptance note (optional)<textarea value={why} maxLength={500} onChange={(e) => setWhy(e.target.value)} /></label>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>Accept request</button>
        </form>
      ))}
      {pop("snooze", "Snooze", (
        <form className="pl-pick" onSubmit={(e) => { e.preventDefault(); if (until) void send({ state: "snoozed", until }, "Snoozed"); }}>
          <label>Back on<input type="date" min={dayAfter(today)} value={until} onChange={(e) => setUntil(e.target.value)} /></label>
          <button type="submit" className="btn btn-primary btn-sm" disabled={!until || busy}>Snooze</button>
        </form>
      ))}
      {pop("duplicate", "Duplicate", (
        <div className="pl-pick">
          <input type="search" aria-label="Find the original" placeholder="Find the original" value={q} maxLength={80} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && originals[0] && !busy) { e.preventDefault(); void send({ state: "duplicate", duplicateOf: originals[0].id }, "Duplicate"); } }} />
          <ul className="wk-menu pl-found">
            {originals.map((o) => <li key={o.id}><button type="button" disabled={busy} onClick={() => void send({ state: "duplicate", duplicateOf: o.id }, "Duplicate")}><span>{o.title}</span><small className="muted">{statusWord(o.kind, o.status)}</small></button></li>)}
            {originals.length === 0 && <li className="helper">No match.</li>}
          </ul>
        </div>
      ))}
      {pop("decline", "Decline", (
        <form className="pl-pick" onSubmit={(e) => { e.preventDefault(); if (why.trim()) void send({ state: "declined", note: why.trim() }, "Declined"); }}>
          <label>Reason<textarea value={why} maxLength={500} rows={3} onChange={(e) => setWhy(e.target.value)} /></label>
          <button type="submit" className="btn btn-danger btn-sm" disabled={!why.trim() || busy}>Decline</button>
        </form>
      ))}
    </div>
  );
}


/** The inbox: requests waiting on a decision, oldest first, each with its four decisions */
export function TriageInbox({ items, tid, pid, today, onOpen }: { items: readonly Item[]; tid: string; pid: string; today: string; onOpen: (item: Item) => void }) {
  const waiting = pendingRequests(items, today).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  if (!waiting.length) return <p className="helper wk-empty">Nothing waiting.</p>;
  return (
    <ul className="pl-inbox" aria-label="Requests to triage">
      {waiting.map((i) => (
        <li key={i.id} className="pl-req">
          <div className="pl-req-main">
            <button data-content="" type="button" className="item-open" data-wk-row onClick={() => onOpen(i)}>{i.title}</button>
            <p className="small muted">{[ago(i.createdAt), i.requestedTiming && `wants it ${i.requestedTiming}`, i.triage?.state === "snoozed" && "back from snooze"].filter(Boolean).join(" · ")}</p>
            {i.body && <p className="small pl-req-body">{i.body}</p>}
          </div>
          <TriageActions item={i} items={items} tid={tid} pid={pid} today={today} />
        </li>
      ))}
    </ul>
  );
}
