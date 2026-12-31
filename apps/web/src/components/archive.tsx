// apps/web/src/components/archive.tsx - super's Delete and Reset dialogs, the legal hold, and the Archived
// list in Clients (routes/archive.ts). Both actions archive first for the days super picks, so either can be
// restored until its purge date. A fresh passkey or code check comes from the API's fresh_auth_required.

import { shownArchives } from "../lib/archives.ts";
import { ARCHIVE_DEFAULT_DAYS, archiveMaxDays, keepText, type ArchiveSummary, type ResetKeep } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ago, dateLabel, Dialog, useAsk, useToast } from "./ui.tsx";
import { api, HttpError } from "../lib/api.ts";
import { longStep } from "../lib/jobs.ts";
import { problem } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { Problem } from "./reads.tsx";


// The organization a Delete or Reset acts on
interface EndTarget {
  id: string;
  name: string;
  test?: boolean;
}

// What a Reset can keep, as its checkboxes name them
const KEEPS: { key: keyof ResetKeep; label: string }[] = [
  { key: "people", label: "People" },
  { key: "settings", label: "Settings and workflows" },
  { key: "files", label: "Shared files" },
];

/** Refresh everything an archive, reset, restore, or hold changes */
function useRefresh() {
  const qc = useQueryClient();
  return () => Promise.all(["org", "members", "projects", "clients", "prospects", "archives", "me", "chat"].map((k) => qc.invalidateQueries({ queryKey: [k] })));
}


/** Delete or Reset one organization: days, who asked, and its name typed to confirm */
export function EndDialog({ mode, org, open, onClose, onDone }: { mode: "delete" | "reset"; org: EndTarget; open: boolean; onClose: () => void; onDone?: () => void }) {
  const toast = useToast();
  const refresh = useRefresh();
  const max = archiveMaxDays(org);
  const [days, setDays] = useState(String(ARCHIVE_DEFAULT_DAYS));
  const [request, setRequest] = useState("");
  const [confirm, setConfirm] = useState("");
  const [keep, setKeep] = useState<ResetKeep>({ people: false, settings: false, files: false });
  const [busy, setBusy] = useState(false);
  const n = Number(days);
  const okDays = days.trim() !== "" && Number.isInteger(n) && n >= 0 && n <= max;
  const until = okDays ? dateLabel(new Date(Date.now() + n * 86_400_000).toISOString()) : "";
  const ready = okDays && confirm.trim() === org.name && (org.test || request.trim().length >= 5) && !busy;
  const close = () => {
    setRequest("");
    setConfirm("");
    onClose();
  };
  const go = async () => {
    setBusy(true);
    try {
      const input = { confirm: confirm.trim(), days: n, ...(request.trim() ? { request: request.trim() } : {}), ...(mode === "reset" ? { keep } : {}) };
      if (mode === "delete") await api(`/orgs/${org.id}/archive`, { method: "POST", body: input });
      else await longStep(org.id, `/orgs/${org.id}/reset`, input);
      toast(mode === "delete" ? `${org.name} is archived until ${until}` : `${org.name} is reset`);
      close();
      await refresh();
      onDone?.();
    } catch (e) {
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  };
  const verb = mode === "delete" ? "Delete" : "Reset";
  return (
    <Dialog open={open} onClose={close} label={`${verb} ${org.name}`}>
      <h2>{verb} {org.name}</h2>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (ready) void go(); }}>
        {mode === "delete"
          ? <p>Its people lose access now. Restorable until {until || "the date you set"}, then deleted. Signed, billed, and paid records stay locked for seven years.</p>
          : <p>Clears its work now. Restorable until {until || "the date you set"}. Its name, client ID, and agreements stay.</p>}
        {mode === "reset" && (
          <fieldset className="check-row">
            <legend className="small" style={{ marginBottom: "var(--sp-1)" }}>Keep</legend>
            {KEEPS.map((x) => (
              <label key={x.key} className="check"><input type="checkbox" checked={keep[x.key]} onChange={(e) => setKeep({ ...keep, [x.key]: e.target.checked })} /> {x.label}</label>
            ))}
          </fieldset>
        )}
        <div><label htmlFor="end-days">Days in the archive</label><input id="end-days" type="number" inputMode="numeric" min={0} max={max} value={days} onChange={(e) => setDays(e.target.value)} style={{ maxWidth: "7.5rem" }} /><span className="helper">0 to {max}</span></div>
        <div><label htmlFor="end-who">{org.test ? "Note" : mode === "reset" ? "Their written request: who, when, where" : "Who asked, and when"}</label><textarea id="end-who" rows={2} maxLength={400} value={request} onChange={(e) => setRequest(e.target.value)} /></div>
        <div><label htmlFor="end-name">Type {org.name} to confirm</label><input id="end-name" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
        <div className="actions"><button type="button" className="btn btn-ghost" onClick={close}>Cancel</button><button className="btn btn-danger" disabled={!ready}>{verb}</button></div>
      </form>
    </Dialog>
  );
}


/** Put on a legal hold with its reason, or lift it */
export function HoldDialog({ org, held, open, onClose }: { org: EndTarget; held: boolean; open: boolean; onClose: () => void }) {
  const toast = useToast();
  const refresh = useRefresh();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const go = async () => {
    setBusy(true);
    try {
      await api(`/orgs/${org.id}/hold`, { method: "POST", body: held ? { on: false } : { on: true, note: note.trim() } });
      toast(held ? `${org.name}'s hold is lifted` : `${org.name} is on legal hold`);
      setNote("");
      onClose();
      await refresh();
    } catch (e) {
      toast(problem(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} label={held ? "Lift legal hold" : "Legal hold"} className="ask">
      <h2>{held ? `Lift ${org.name}'s legal hold?` : `Put ${org.name} on legal hold`}</h2>
      <form className="form" onSubmit={(e) => { e.preventDefault(); void go(); }}>
        <p>{held ? "Archives and deletions due for it go ahead." : "Nothing of it is purged, and it can't be reset or deleted, until the hold is lifted."}</p>
        {!held && <div><label htmlFor="hold-why">What it's for</label><textarea id="hold-why" rows={2} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} /></div>}
        <div className="actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={busy || (!held && note.trim().length < 5)}>{held ? "Lift hold" : "Hold"}</button></div>
      </form>
    </Dialog>
  );
}


/** Clients' Archived card: what is archived, when each goes, and Restore */
export function ArchivedList({ test = false }: { test?: boolean }) {
  const ask = useAsk();
  const toast = useToast();
  const refresh = useRefresh();
  const q = useQuery({ queryKey: ["archives"], queryFn: () => read<{ archives: ArchiveSummary[] }>("/archives", { archives: "array" }) });
  const rows = shownArchives(q.data?.archives ?? [], test);
  // A failed load must not read as nothing archived: this card is the way back for a deleted or reset organization
  // Needs the confirmed session: say so and offer the check, not "Not available"
  if (q.isError && !q.data && q.error instanceof HttpError && q.error.body?.error === "strong_auth_required") return <section className="card clients-asks" aria-label="Archived"><h2 className="card-h">Archived</h2><p className="muted">Confirm it's you to see archived organizations.</p><button type="button" className="btn btn-ghost" onClick={() => dispatchEvent(new CustomEvent("1neon:confirm"))}>Confirm it's you</button> <button type="button" className="btn btn-ghost" onClick={() => void q.refetch()}>Try again</button></section>;
  if (q.isError && !q.data) return <section className="card clients-asks" aria-label="Archived"><h2 className="card-h">Archived</h2><Problem error={q.error} reads={[q]} compact /></section>;
  if (!rows.length) return null;
  const restore = async (a: ArchiveSummary) => {
    const what = a.kind === "delete" ? `Restore ${a.name}?` : `Undo ${a.name}'s reset?`;
    if (!(await ask({ title: what, body: a.kind === "delete" ? "It reopens to its people as it was." : "Cleared records come back where nothing has replaced them.", yes: "Restore" }))) return;
    try {
      await longStep(a.tenantId, `/archives/${a.tenantId}/${a.stamp}/restore`, {});
      toast(a.kind === "delete" ? `${a.name} is restored` : `${a.name}'s reset is undone`);
      await refresh();
    } catch (e) {
      toast(problem(e));
    }
  };
  // Running the reset again finishes it from its own archive, with what it was keeping
  const resume = async (a: ArchiveSummary) => {
    if (!(await ask({ title: `Finish ${a.name}'s reset?`, body: "It picks up where it stopped.", yes: "Resume" }))) return;
    try {
      await longStep(a.tenantId, `/orgs/${a.tenantId}/reset`, { confirm: a.name, days: 1, resume: a.stamp, keep: a.keep, ...(a.request ? { request: a.request } : {}) });
      toast(`${a.name}'s reset is finished`);
      await refresh();
    } catch (e) {
      toast(problem(e));
    }
  };
  return (
    <section className="card clients-asks" aria-label="Archived">
      <h2 className="card-h">Archived</h2>
      <ul>
        {rows.map((a) => (
          <li key={`${a.tenantId}${a.stamp}`}>
            <span>
              <b>{a.name}</b>
              <span className="muted small">{a.kind === "delete" ? "Deleted" : "Reset"} {ago(a.at)}{a.kind === "reset" ? `, ${keepText(a.keep ?? { people: false, settings: false, files: false })}` : ""}{a.test ? " · test" : ""}</span>
              <span className="small">{a.unfinished ? "Unfinished: it takes no changes" : a.held ? "On legal hold" : `Restorable until ${dateLabel(a.purgeOn)}`}{a.request ? ` · ${a.request}` : ""}</span>
            </span>
            <span className="clients-ask-acts">{a.unfinished && <button type="button" className="btn btn-sm" onClick={() => void resume(a)}>Resume</button>}<button type="button" className="btn btn-ghost btn-sm" onClick={() => void restore(a)}>Restore</button></span>
          </li>
        ))}
      </ul>
    </section>
  );
}
