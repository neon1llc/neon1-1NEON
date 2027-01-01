// apps/web/src/pages/documents.tsx - Documents hub: every file in the organization, filed by layer
// and project, with one place to upload from a phone or a browser.


import { atEnd, fileState, money, PROSPECT_LIMITS, priceCheckDue, todayIn, type DocumentRecord, type Layer } from "@1neon/domain";
import { RotateCw } from "lucide-react";
import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { DropZone, FileList } from "../components/files.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { LAYERS, layerName } from "../components/ui.tsx";
import { NEW_TAB } from "../lib/api.ts";
import { dots } from "../lib/dots.ts";
import { STATE_WORDS, type InvoiceState } from "../lib/invoice-words.ts";
import { read } from "../lib/reads.ts";
import { Act } from "../components/act.tsx";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// What the hub reads: the finished uploads, and project names to show beside them
interface DocsResponse {
  docs: DocumentRecord[];
  projects: { id: string; key: string; name: string; archived?: boolean }[];
  // Every issued proposal revision, newest first (older APIs don't send it)
  // Every issued invoice, newest first (older APIs don't send it)
  invoices?: { id: string; projectId: string; key: string; number: string; state: InvoiceState; cents: number; held: number; balance: number; issuedAt: string; dueDate?: string; later?: { cents: number; due: string }; stillLater?: { cents: number; due: string }[] }[];
  proposals?: { id: string; projectId: string; key: string; title: string; rev: number; status: string; issuedAt: string; issuerName?: string; note: string; checkBy: string; decided: string[] }[];
}


/** A day as "Jan 5, 2027". A bare date is read at noon, so no time zone moves it */
const day = (iso: string) => new Date(iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });


/** Megabytes in words, one decimal under 10 */
const mbText = (bytes: number) => { const m = bytes / 1024 / 1024; return `${m < 10 ? Math.round(m * 10) / 10 : Math.round(m)} MB`; };

/** Upload with a project and layer chosen up front; browse by layer below */
export function Documents() {
  const { org, prospect } = useOrg();
  useTopBar(<Trail full={<>{org.name} · Files</>} short={org.name} />, [org.name]);
  // While any file is still being received or checked, ask again on a backoff (3s, growing to 30s) so a
  // file turns ready without a reload; it stops once every file has settled (AUTH-P02). The download
  // gate stays on the server: polling only shows the state it already decided
  const polls = useRef(0);
  const q = useQuery({
    queryKey: ["project", org.id, "docs"],
    queryFn: () => read<DocsResponse>(`/t/${org.id}/docs`, { docs: "array", projects: "array" }),
    refetchInterval: (query) => {
      const pending = (query.state.data?.docs ?? []).some((d) => fileState(d) === "checking" || fileState(d) === "receiving");
      if (!pending) { polls.current = 0; return false; }
      return Math.min(30_000, 3_000 * 1.5 ** polls.current++);
    },
    refetchIntervalInBackground: false,
  });
  const checking = (q.data?.docs ?? []).filter((d) => fileState(d) === "checking").length;
  // Where the next upload is filed, and which layer the list shows
  const [projectId, setProjectId] = useState("");
  // "" is the project as a whole (project level); a layer files under it
  const [layer, setLayer] = useState<Layer | "">("");
  const [show, setShow] = useState<Layer | "all" | "org" | "project">("all");
  const docs = q.data?.docs ?? [];
  const projectName = (id?: string) => q.data?.projects.find((p) => p.id === id)?.key;
  // Counts only once the list has answered; a zero while it loads or fails would be a false claim
  const count = (n: number) => (q.data ? <span className="muted">{n}</span> : null);
  // A kind of file that holds none isn't offered (the one in view stays, so it can be left); All is always there
  const chips = ([
    { key: "all", label: "All", n: docs.length },
    { key: "org", label: "Organization", n: docs.filter((d) => !d.projectId).length },
    { key: "project", label: "Projects", n: docs.filter((d) => d.projectId).length },
    ...LAYERS.map((l) => ({ key: l, label: layerName(l), n: docs.filter((d) => d.projectId && d.layer === l).length })),
  ] as { key: Layer | "all" | "org" | "project"; label: string; n: number }[]).filter((c) => !q.data || c.n > 0 || c.key === "all" || c.key === show);
  // Proposals waiting on a decision come first (newest first within each group, as the API sends them)
  const proposals = (q.data?.proposals ?? []).map((r) => {
    const stale = !r.decided.length && r.status === "issued" && priceCheckDue(r, todayIn(org.timeZone));
    return { r, stale, waits: !r.decided.length && r.status === "issued" && !stale };
  }).sort((a, b) => Number(b.waits) - Number(a.waits));
  // What's still to pay comes first (newest first within each group, as the API sends them)
  const owed = (s: InvoiceState) => s === "open" || s === "overdue" || s === "partly_paid";
  const invoices = [...(q.data?.invoices ?? [])].sort((a, b) => Number(owed(b.state)) - Number(owed(a.state)));
  const due = invoices.filter((i) => owed(i.state) && i.balance > 0);
  const shown = docs.filter((d) => show === "all" || (show === "org" ? !d.projectId : show === "project" ? !!d.projectId : d.projectId && d.layer === show));
  return (
    <>
      <h1 className="page-title">Files</h1>
      <p className="lead">Private to {atEnd(org.name)} Every file is checked for viruses before anyone can download it.</p>
      {/* Three lists on one page: each is a press away, with its count */}
      {invoices.length + proposals.length > 0 && (
        <nav className="chips files-jump" aria-label="On this page">
          {invoices.length > 0 && <Link className="chip" to="#files-invoices">Invoices {invoices.length}</Link>}
          {proposals.length > 0 && <Link className="chip" to="#files-proposals">Proposals {proposals.length}</Link>}
          <Link className="chip" to="#files-uploads">Uploaded files {docs.length}</Link>
        </nav>
      )}
      {/* Invoices: every bill and what became of it, so nobody has to know its project */}
      {invoices.length > 0 && (
        <section className="kind-group" aria-labelledby="files-invoices">
          <h2 className="section-h" id="files-invoices">Invoices <small>{invoices.length}</small></h2>
          {/* What a bookkeeper opens this list for: how much is owed now, across every project */}
          {due.length > 0 && <p className="small muted">{money(due.reduce((n, i) => n + i.balance, 0))} owed on {due.length === 1 ? "1 invoice" : `${due.length} invoices`}</p>}
          <div className="rows">
            {invoices.map((i) => (
              <div className={`revision${i.state === "void" ? " faded" : ""}`} key={i.id}>
                <div>
                  <div className="rev-line">
                    <Link to={`/o/${org.slug}/projects/${i.key}/invoices/${i.id}`} {...NEW_TAB}><b>{i.number}</b></Link>
                    <span className={`tag${i.state === "overdue" ? " warn" : i.state === "paid" ? " client" : ""}`}>{STATE_WORDS[i.state]}</span>
                    <span className="small muted">{dots(...(i.held > 0 ? [`${money(i.cents)} total`, `${money(i.held)} in dispute, held`, ...(i.balance > 0 ? [`${money(i.balance)} balance due`] : [])] : [money(i.cents)]), i.key, owed(i.state) && i.dueDate && !(i.held > 0 && i.balance === 0) ? `due ${day(i.dueDate)}${[...(i.later ? [i.later] : []), ...(i.stillLater ?? [])].map((x) => `, ${money(x.cents)} of it ${day(x.due)}`).join("")}` : `issued ${day(i.issuedAt)}`)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* Proposals: each issued revision, what was decided on it, and the markups filed with it */}
      {proposals.length > 0 && (
        <section className="kind-group" aria-labelledby="files-proposals">
          <h2 className="section-h" id="files-proposals">Proposals <small>{proposals.length}</small></h2>
          <div className="rows">
            {proposals.map(({ r, stale }) => {
              const markups = docs.filter((d) => d.itemId === r.id);
              return (
                <div className={`revision${r.status !== "issued" || stale ? " faded" : ""}`} key={r.id}>
                  <div>
                    {/* Pieces on a line are spaced by a gap, never by typed spaces */}
                    <div className="rev-line">
                    <Link to={`/o/${org.slug}/projects/${r.key}/proposal?r=${r.rev}`} {...NEW_TAB}><b>{r.title}</b></Link>
                    {r.decided.length ? <span className="tag client">approved {r.decided.join(", ")}</span> : r.status === "superseded" ? <span className="tag">replaced by a later revision</span> : stale ? <span className="tag warn">prices may have changed</span> : <span className="tag">waiting on a decision</span>}
                    <span className="small muted">{dots(r.key, `issued ${new Date(r.issuedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}${r.issuerName ? ` by ${r.issuerName}` : ""}`)}</span>
                    </div>
                    {r.note && <div className="small muted">{r.note}</div>}
                    {markups.length > 0 && <FileList docs={markups} empty="" />}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
      {/* What people uploaded, after the bills and proposals, under its own heading so the filters' counts read as theirs and nothing else's */}
      <section className="kind-group" aria-labelledby="files-uploads">
        <h2 className="section-h" id="files-uploads">Uploaded files{q.data && <> <small>{docs.length}</small></>}</h2>
        {/* A free account's room, before an upload is refused: how much is used, and what it takes */}
        {prospect && q.data && <p className="small muted" data-testid="file-room">{docs.length} of {PROSPECT_LIMITS.files} files, {mbText(docs.reduce((n, d) => n + (d.size ?? 0), 0))} of {PROSPECT_LIMITS.totalBytes / 1024 / 1024} MB used. PDFs, pictures, text, CSV, and Office files, up to {PROSPECT_LIMITS.fileBytes / 1024 / 1024} MB each.</p>}
        {/* One strip: drop or choose, and where the files go ("into" the project, and its phase once one is chosen) */}
        <DropZone target={{ layer: projectId && layer ? layer : undefined, projectId: projectId || undefined }} into={
          <span className="drop-into">
            <span>into</span>
            <select aria-label="Project" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
              <option value="">Organization level</option>
              {/* Archived projects keep their files for browsing but take no new uploads (the API refuses
                  them too), so they're shown and disabled rather than offered (AUTH-P05) */}
              {q.data?.projects.map((p) => <option key={p.id} value={p.id} disabled={p.archived}>{p.key} · {p.name}{p.archived ? " (archived)" : ""}</option>)}
            </select>
            {/* Organization level is the catch-all: no layer to pick. A project adds "in" and its layers */}
            {projectId && <>
              <span>in</span>
              <select aria-label="Phase" value={layer} onChange={(e) => setLayer(e.target.value as Layer | "")}>
                <option value="">Project level</option>
                {LAYERS.map((l) => <option key={l} value={l}>{layerName(l)}</option>)}
              </select>
            </>}
          </span>
        }>
          Files a project asks for can also be sent from its Needs tab.
        </DropZone>
        {/* Filter by where a file is kept, then by phase in words (phase is quiet metadata: no letter badges outside the NEON view) */}
        {chips.length > 1 && (
          <div className="chips" role="group" aria-label="Show files from">
            {chips.map((c) => (
              <button key={c.key} className={`chip${show === c.key ? " on" : ""}`} aria-pressed={show === c.key} onClick={() => setShow(c.key)}>{c.label} {count(c.n)}</button>
            ))}
          </div>
        )}
        <Stale reads={[q]} />
        {/* Files still being checked say so, with a way to look again now */}
        {checking > 0 && (
          <p className="small muted" role="status">
            {checking} {checking === 1 ? "file is" : "files are"} still being checked for viruses; {checking === 1 ? "it opens" : "they open"} when the check finishes.{" "}
            <Act icon={RotateCw} label="Check again" run={() => { polls.current = 0; void q.refetch(); }} />
          </p>
        )}
        {gate([q]) ?? <FileList docs={shown} projectName={projectName} empty={show === "all" ? "No uploads yet." : "No files here yet."} />}
      </section>
    </>
  );
}
