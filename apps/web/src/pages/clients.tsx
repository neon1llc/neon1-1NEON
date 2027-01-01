// apps/web/src/pages/clients.tsx - All clients' Clients, super only (docs/clients.md): every organization as one
// row with its kind, tags, access, alert counts, people, age, and last activity; filters kept in the address; a
// keyword search inside every organization's data with the matching line under its name; selection, including
// "select all shown" inside a filtered list, with bulk actions; and each row's own actions, free accounts' among
// them (Potentials folded in here, Pradeep 2026-12-18). References: Stripe's customer list and GitHub Primer's
// DataTable with its selection bar (dense rows, filters over the list, act on a selection from one bar), GitLab's
// admin user list (block, deactivate, and ban as row actions with a reason).


import { ACCESS_LABEL, FOUND_VIA, KIND_LABEL, cleanTags, type AccessState, type ClientHit, type ClientKind, type ClientRow, type FoundVia, type Recommission, type Suspension } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router";
import { FilterBar } from "../components/filter-bar.tsx";
import { ArchivedList, EndDialog } from "../components/archive.tsx";
import { RowMenu, type RowAction } from "../components/row-menu.tsx";
import { useTopBar } from "../components/shell.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { Arr, Changes, ago, dateLabel, Dialog, Empty, SelectTitle, useAsk, useToast } from "../components/ui.tsx";
import { api, apiOnce } from "../lib/api.ts";
import { problem, useSubmit } from "../lib/hooks.ts";
import type { ProspectsResponse } from "../lib/prospect.ts";
import { read } from "../lib/reads.ts";
import { tomorrow } from "../lib/tomorrow.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// The client list and suspension records, as the API returns them
interface ClientsResponse { clients: ClientRow[]; tags: string[] }
interface SuspensionsResponse { requests: Recommission[]; accounts: { tenantId: string; userId: string; suspended: Suspension }[] }

// The client list's query key
const KEY = ["clients"];

/** Whole days since a date, as "3 d", "5 mo", or "2 yr" */
function age(iso: string) {
  const d = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86_400_000));
  return d < 60 ? `${d} d` : d < 730 ? `${Math.floor(d / 30.4)} mo` : `${Math.floor(d / 365)} yr`;
}

/** A date for an "until" field's value: noon Eastern on the chosen day, so it reads as that day anywhere */
const dayToIso = (day: string) => (day ? new Date(`${day}T12:00:00-05:00`).toISOString() : undefined);


/** What's open for a client, each count in words as well as color; with the client's address, a count opens what it counts */
function Alerts({ a, slug }: { a: ClientRow["alerts"]; slug: string }) {
  const parts = [["red", a.red, "behind", "off track or past target", "projects"], ["amber", a.amber, "at risk", "at risk", "projects?health=at_risk"], ["neon1", a.neon1, "asking", "asking neon1", "workspace"]] as const;
  const shown = parts.filter(([, n]) => n > 0);
  if (!shown.length) return <span className="muted small off-phone">None</span>;
  return (
    <span className="alert-dots">
      {shown.map(([k, n, word, what, to]) => <Link key={k} to={`/o/${slug}/${to}`} className={`alert-dot ${k}`} title={`${n} ${what}`}>{n} {word}</Link>)}
    </span>
  );
}


/** Suspend or turn off, for one organization, one person, or a selection: the banner's words and an optional end */
function AccessDialog({ open, onClose, what, mode, go }: { open: boolean; onClose: () => void; what: string; mode: "suspend" | "off"; go: (note: string, until?: string) => Promise<void> }) {
  const [note, setNote] = useState("");
  const [day, setDay] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) { setNote(""); setDay(""); } }, [open]);
  const verb = mode === "off" ? "Turn off" : "Suspend";
  return (
    <Dialog open={open} onClose={onClose} label={`${verb} ${what}`} className="ask">
      <h2>{verb} {what}?</h2>
      <p className="small muted">{mode === "off" ? "Nobody but neon1 can open it. Nothing is deleted." : "Everyone can sign in and read, and nobody can change anything."}</p>
      <form onSubmit={(e) => { e.preventDefault(); setBusy(true); void go(note.trim(), dayToIso(day)).then(onClose, () => undefined).finally(() => setBusy(false)); }}>
        <label className="field">
          <span>Message they see <small className="muted">(optional)</small></span>
          <textarea rows={3} maxLength={400} value={note} onChange={(e) => setNote(e.target.value)} autoFocus />
        </label>
        <label className="field">
          <span>Ends on <small className="muted">(optional)</small></span>
          <input type="date" min={tomorrow()} value={day} onChange={(e) => setDay(e.target.value)} />
        </label>
        <div className="actions">
          <button className="btn btn-danger" disabled={busy}>{verb}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


/** Add or remove tags, with the ones already in use offered */
function TagDialog({ open, onClose, what, remove, known, go }: { open: boolean; onClose: () => void; what: string; remove?: boolean; known: string[]; go: (tags: string[]) => Promise<void> }) {
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { if (open) setText(""); }, [open]);
  const tags = cleanTags(text.split(","));
  return (
    <Dialog open={open} onClose={onClose} label={remove ? "Remove tag" : "Add tag"} className="ask">
      <h2>{remove ? "Remove tag from" : "Tag"} {what}</h2>
      <form onSubmit={(e) => { e.preventDefault(); if (!tags.length) return; setBusy(true); void go(tags).then(onClose, () => undefined).finally(() => setBusy(false)); }}>
        <label className="field">
          <span>Tags <small className="muted">separated by commas</small></span>
          <input list="known-tags" value={text} onChange={(e) => setText(e.target.value)} autoComplete="off" autoFocus />
          <datalist id="known-tags">{known.map((t) => <option key={t} value={t} />)}</datalist>
        </label>
        {tags.length > 0 && <p className="tags-line">{tags.map((t) => <span key={t} className="tag">{t}</span>)}</p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={busy || !tags.length}>{remove ? "Remove" : "Add"}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


/** One person's activity in one organization: what they did and what was done to their account */
function PersonActivity({ who, onClose }: { who?: { tid: string; userId: string; name: string; org: string }; onClose: () => void }) {
  const q = useQuery({ queryKey: ["person-activity", who?.tid, who?.userId], queryFn: () => read<{ id: string; at: string; summary: string; details?: string[] }[]>(`/t/${who!.tid}/activity?user=${who!.userId}`, "array"), enabled: Boolean(who) });
  return (
    <Dialog open={Boolean(who)} onClose={onClose} label={`${who?.name ?? ""} activity`} className="ask wide">
      <h2>{who?.name}</h2>
      <p className="small muted">{who?.org}</p>
      {gate([q]) ?? (q.data?.length
        ? <ul className="person-activity">{q.data.map((e) => <li key={e.id}><span>{e.summary}<Changes e={e} /></span><time className="small muted" dateTime={e.at}>{ago(e.at)}</time></li>)}</ul>
        : <p className="muted">Nothing yet.</p>)}
      <div className="actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Close</button></div>
    </Dialog>
  );
}


/** A new organization with neon1 as its only person. The address follows from its name. Nobody is emailed:
 * People is where invitations go out. References: Linear's and GitHub's create dialogs (one field, the rest later) */
function NewOrg({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [test, setTest] = useState(false);
  const [error, setError] = useState("");
  const [pending, run] = useSubmit();
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      setError("");
      try {
        const t = await apiOnce<{ slug: string }>("/orgs", { name: name.trim(), ...(test ? { test: true } : {}) });
        await Promise.all([qc.invalidateQueries({ queryKey: ["me"] }), qc.invalidateQueries({ queryKey: KEY }), qc.invalidateQueries({ queryKey: ["all-projects"] })]);
        setName("");
        setTest(false);
        onClose();
        nav(`/o/${t.slug}/workspace`);
      } catch (x) {
        setError(problem(x));
      }
    });
  };
  return (
    <Dialog open={open} onClose={onClose} label="New organization" className="ask">
      <h2>New organization</h2>
      <form onSubmit={create}>
        <label htmlFor="org-name">Name</label>
        <input id="org-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required autoComplete="off" autoFocus />
        <div className="check-row">
          <label className="check"><input type="checkbox" checked={test} onChange={(e) => setTest(e.target.checked)} /> Test organization</label>
        </div>
        {error && <p className="warn" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={pending || !name.trim()}>{pending ? "Creating…" : "Create"}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


// An action waiting on its confirm dialog
type Pending =
  | { kind: "access"; mode: "suspend" | "off"; ids: string[]; what: string; person?: { tid: string; userId: string } }
  | { kind: "tag"; remove?: boolean; ids: string[]; what: string };


// neon1's list of every organization, with bulk actions
export function Clients() {
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const [params, setParams] = useSearchParams();
  const test = params.get("test") === "1";
  const kind = (["client", "free"] as const).find((k) => k === params.get("kind"));
  const access = (["open", "suspended", "off"] as const).find((k) => k === params.get("access"));
  const tag = params.get("tag") ?? "";
  const [q, setQ] = useState(params.get("q") ?? "");
  const [words, setWords] = useState(q.trim());
  // The search runs once typing pauses, and stays in the address. The address is written only for a change:
  // writing it drops the #org- link the page was opened with
  const written = useRef(q.trim());
  useEffect(() => {
    const id = setTimeout(() => {
      setWords(q.trim());
      if (written.current === q.trim()) return;
      written.current = q.trim();
      setParams((now) => { const next = new URLSearchParams(now); if (q.trim()) next.set("q", q.trim()); else next.delete("q"); return next; }, { replace: true });
    }, 300);
    return () => clearTimeout(id);
  }, [q, setParams]);
  const setParam = (k: string, v?: string) => setParams((now) => { const next = new URLSearchParams(now); if (v) next.set(k, v); else next.delete(k); return next; }, { replace: true });

  const list = useQuery({ queryKey: [...KEY, test], queryFn: () => read<ClientsResponse>(`/clients${test ? "?test=1" : ""}`, { clients: "array", tags: "array" }), refetchInterval: 30_000 });
  const free = useQuery({ queryKey: ["prospects"], queryFn: () => read<ProspectsResponse>("/prospects", { prospects: "array", signup: "object" }) });
  const sus = useQuery({ queryKey: ["suspensions"], queryFn: () => read<SuspensionsResponse>("/suspensions", { requests: "array", accounts: "array" }) });
  const found = useQuery({ queryKey: ["clients-search", words, test], queryFn: () => read<{ hits: Record<string, ClientHit[]> }>(`/clients/search?q=${encodeURIComponent(words)}${test ? "&test=1" : ""}`, { hits: "object" }), enabled: words.length >= 2 });
  useTopBar(<span>Clients</span>, []);

  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<Pending>();
  const [ending, setEnding] = useState<{ mode: "delete" | "reset"; row: ClientRow }>();
  const [person, setPerson] = useState<{ tid: string; userId: string; name: string; org: string }>();
  const [busy, run] = useSubmit();

  const freeBy = useMemo(() => new Map((free.data?.prospects ?? []).map((p) => [p.id, p])), [free.data]);
  const hits = words.length >= 2 ? found.data?.hits : undefined;
  const rows = (list.data?.clients ?? [])
    .filter((r) => !kind || r.kind === kind)
    .filter((r) => !access || r.access === access)
    .filter((r) => !tag || r.tags.includes(tag))
    .filter((r) => !hits || hits[r.id]);
  // A link from a notice ends in "#org-<id>": once the rows are in, bring that one into view
  const spot = useLocation().hash.slice(1);
  const landed = useRef("");
  useEffect(() => {
    if (!spot || landed.current === spot || !rows.some((r) => `org-${r.id}` === spot)) return;
    landed.current = spot;
    document.getElementById(spot)?.scrollIntoView({ block: "center" });
  });
  const shown = new Set(rows.map((r) => r.id));
  // Until the search answers for what is typed, the list shows more than was asked for, so nothing is picked in bulk
  const searching = q.trim().length >= 2 && (words !== q.trim() || !found.data);
  const chosen = searching ? [] : [...picked].filter((id) => shown.has(id));
  const allShown = rows.length > 0 && rows.every((r) => picked.has(r.id));
  const filtered = Boolean(kind || access || tag || words);
  const clear = filtered ? () => { setQ(""); setWords(""); setParams((now) => { const next = new URLSearchParams(now); for (const k of ["kind", "access", "tag", "q"]) next.delete(k); return next; }, { replace: true }); } : undefined;
  const open1 = (id: string) => setOpen((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const pick = (id: string, on: boolean) => setPicked((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });
  const nameOf = (ids: string[]) => (ids.length === 1 ? list.data?.clients.find((r) => r.id === ids[0])?.name ?? "1 organization" : `${ids.length} organizations`);

  const refresh = () => Promise.all([KEY, ["prospects"], ["suspensions"], ["me"], ["all-projects"], ["org"], ["clients-search"]].map((k) => qc.invalidateQueries({ queryKey: k })));
  /** One call: say what happened, then read everything again. A refusal (or "Confirm it's you") is said in the API's words */
  const call = async (done: string | ((r: unknown) => string), path: string, body: unknown = {}, method = "POST") => {
    try {
      const r = await api(path, { method, body });
      toast(typeof done === "string" ? done : done(r));
      await refresh();
    } catch (e) {
      toast(problem(e));
      throw e;
    }
  };
  /** A bulk call, saying how many changed and why any didn't */
  const bulk = (action: string, ids: string[], extra: object = {}) => call((r) => {
    const { done, skipped } = r as { done: string[]; skipped: { name: string; why: string }[] };
    const head = `${done.length} changed`;
    return skipped.length ? `${head}. ${skipped.slice(0, 3).map((x) => `${x.name} ${x.why}`).join("; ")}${skipped.length > 3 ? `; ${skipped.length - 3} more` : ""}.` : `${head}.`;
  }, "/clients/bulk", { ids, action, ...extra }).then(() => setPicked(new Set()));

  const accessGo = async (p: Extract<Pending, { kind: "access" }>, note: string, until?: string) => {
    const body = { ...(note ? { note } : {}), ...(until ? { until } : {}) };
    if (p.person) await call(`${p.what} is ${p.mode === "off" ? "off" : "suspended"}`, `/orgs/${p.person.tid}/members/${p.person.userId}/${p.mode}`, body);
    else if (p.ids.length === 1) await call(`${p.what} is ${p.mode === "off" ? "off" : "suspended"}`, `/orgs/${p.ids[0]}/${p.mode}`, body);
    else await bulk(p.mode, p.ids, body);
  };
  const tagGo = async (p: Extract<Pending, { kind: "tag" }>, tags: string[]) => {
    // The API adds and removes tags on the current list, so no one else's change is written over
    await bulk(p.remove ? "untag" : "tag", p.ids, { tags });
  };

  /** Lift whatever holds an organization: turn it back on, or recommission it */
  const reopen = async (r: ClientRow) => {
    const how = r.access === "off" ? "Turn on" : "Recommission";
    if (!(await ask({ title: `${how} ${r.name}?`, body: r.access === "off" ? "Its people can open it again." : "Its people can make changes again, and any open request to come back closes as done.", yes: how }))) return;
    await call(`${r.name} is open`, r.access === "off" ? `/orgs/${r.id}/on` : `/orgs/${r.id}/recommission`).catch(() => undefined);
  };
  const promote = async (r: ClientRow) => {
    if (await ask({ title: `Make ${r.name} a client?`, body: "It gets the next client ID and every limit lifts. Nothing in its work changes.", yes: "Promote" })) await call(`${r.name} is a client`, `/prospects/${r.id}/promote`).catch(() => undefined);
  };
  const downgrade = async (r: ClientRow) => {
    if (await ask({ title: `Make ${r.name} a potential?`, body: "It keeps its work and client ID, with free-account limits, until it's promoted again.", yes: "Make potential" })) await call(`${r.name} is a potential`, `/orgs/${r.id}/downgrade`).catch(() => undefined);
  };

  const actionsFor = (r: ClientRow): RowAction[] => {
    const p = freeBy.get(r.id);
    const deleting = Boolean(p?.prospect.deletingAt);
    const acts: RowAction[] = [
      { label: "Tag", run: () => setPending({ kind: "tag", ids: [r.id], what: r.name }) },
      ...(r.tags.length ? [{ label: "Remove tag", run: () => setPending({ kind: "tag", remove: true, ids: [r.id], what: r.name }) }] : []),
      r.access === "open"
        ? { label: "Suspend", run: () => setPending({ kind: "access", mode: "suspend", ids: [r.id], what: r.name }), reason: deleting ? "Being deleted" : undefined }
        : { label: r.access === "off" ? "Turn on" : "Recommission", run: () => void reopen(r) },
      ...(r.access !== "off" ? [{ label: "Turn off", run: () => setPending({ kind: "access", mode: "off", ids: [r.id], what: r.name }), danger: true }] : []),
      { label: r.kind === "test" ? "Not a test" : "Mark as test", run: () => void call(r.kind === "test" ? `${r.name} is no longer a test` : `${r.name} is a test`, `/orgs/${r.id}/meta`, { test: r.kind !== "test" }, "PATCH").catch(() => undefined) },
    ];
    if (r.kind === "free" && p) {
      acts.push(
        { label: "Promote to client", run: () => void promote(r), reason: deleting ? "Being deleted" : undefined },
        p.prospect.heldAt
          ? { label: "Stop keeping", run: () => void call(`Stopped keeping ${r.name}`, `/prospects/${r.id}/release`).catch(() => undefined) }
          : { label: "Keep", run: () => void call(`Keeping ${r.name}`, `/prospects/${r.id}/hold`).catch(() => undefined) },
      );
    } else if (r.kind === "client") {
      acts.push(
        { label: r.kept ? "Back on the inactivity clock" : "Keep off the inactivity clock", run: () => void call(r.kept ? `${r.name} is back on the clock` : `${r.name} is kept`, `/orgs/${r.id}/keep`, { keep: !r.kept }).catch(() => undefined) },
        { label: "Make potential", run: () => void downgrade(r) },
      );
    }
    acts.push(
      { label: "Reset", run: () => setEnding({ mode: "reset", row: r }), danger: true, reason: deleting ? "Being deleted" : undefined },
      { label: "Delete", run: () => setEnding({ mode: "delete", row: r }), danger: true, reason: deleting ? "Being deleted" : undefined },
    );
    return acts;
  };

  const requests = (sus.data?.requests ?? []).filter((r) => r.state === "open");
  const wait = gate([list]);
  return (
    <>
      <div className="page-head">
        <h1 className="page-title">Clients</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdding(true)}>New organization</button>
      </div>
      <FilterBar search={{ label: "Search inside every organization", value: q, set: setQ }} clear={clear}>
        <select aria-label="Kind" data-on={kind || undefined} value={kind ?? ""} onChange={(e) => setParam("kind", e.target.value)}>
          {!kind && <SelectTitle>Kind</SelectTitle>}
          <option value="">Any kind</option>
          <option value="client">Clients</option>
          <option value="free">Free</option>
        </select>
        <select aria-label="Access" data-on={access || undefined} value={access ?? ""} onChange={(e) => setParam("access", e.target.value)}>
          {!access && <SelectTitle>Access</SelectTitle>}
          <option value="">Any access</option>
          {(["open", "suspended", "off"] as AccessState[]).map((a) => <option key={a} value={a}>{ACCESS_LABEL[a]}</option>)}
        </select>
        {(list.data?.tags.length ?? 0) > 0 && (
          <select aria-label="Tag" data-on={tag || undefined} value={tag} onChange={(e) => setParam("tag", e.target.value)}>
            {!tag && <SelectTitle>Tag</SelectTitle>}
            <option value="">Any tag</option>
            {list.data!.tags.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
        )}
        <button type="button" className="chip" aria-pressed={test} onClick={() => setParam("test", test ? undefined : "1")}>Show test</button>
      </FilterBar>

      {requests.length > 0 && (
        <section className="card clients-asks" aria-label="Requests">
          <h2 className="card-h">Asked to recommission</h2>
          <ul>
            {requests.map((r) => (
              <li key={r.id}>
                <span><b>{r.scope === "org" ? r.orgName : `${r.userName} at ${r.orgName}`}</b><span className="muted small">{r.scope === "account" && r.byName === r.userName ? `Asked ${ago(r.at)}` : `${r.byName} asked ${ago(r.at)}`}</span><span className="small">{r.reason}</span></span>
                <span className="clients-ask-acts">
                  <button type="button" className="btn btn-primary btn-sm" disabled={busy} onClick={() => void run(() => call("Recommissioned", r.scope === "org" ? `/orgs/${r.tenantId}/recommission` : `/orgs/${r.tenantId}/members/${r.userId}/recommission`).catch(() => undefined))}>Recommission</button>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(() => call("Set aside", `/recommissions/${r.tenantId}/${r.id}/dismiss`).catch(() => undefined))}>Dismiss</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {chosen.length > 0 && (
        <div className="select-bar" role="toolbar" aria-label="Selected organizations">
          <b>{chosen.length} selected</b>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPending({ kind: "tag", ids: chosen, what: nameOf(chosen) })}>Tag</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPending({ kind: "tag", remove: true, ids: chosen, what: nameOf(chosen) })}>Remove tag</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPending({ kind: "access", mode: "suspend", ids: chosen, what: nameOf(chosen) })}>Suspend</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPending({ kind: "access", mode: "off", ids: chosen, what: nameOf(chosen) })}>Turn off</button>
          <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void run(async () => { if (await ask({ title: `Open ${nameOf(chosen)}?`, body: "Lifts every suspension and turn-off on them.", yes: "Open" })) await bulk("open", chosen).catch(() => undefined); })}>Open</button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setPicked(new Set())}>Clear</button>
        </div>
      )}

      <Stale reads={[list]} />
      {wait}
      {(sus.isError || free.isError) && <p className="small warn-text" role="alert">Requests and account states didn't load, so some actions are missing. <button data-content="" type="button" className="linkish" onClick={() => { void sus.refetch(); void free.refetch(); }}>Try again</button></p>}
      {found.isError && words.length >= 2 && <p className="muted small" role="alert">Couldn't search, so everyone shows. <button data-content="" type="button" className="linkish" onClick={() => void found.refetch()}>Try again</button></p>}
      {list.data && rows.length === 0 && <Empty text={filtered ? (words && found.isFetching ? "Searching…" : "No organization matches.") : "No organizations yet."} action={clear && <button type="button" className="btn btn-ghost" onClick={clear}>Clear filters</button>} />}
      {list.data && rows.length > 0 && (
        <div className="ctable" role="table" aria-label="Organizations">
          <div className="ctr head" role="row">
            <span role="columnheader" className="ct-pick"><label><input type="checkbox" id="pick-all" aria-label={allShown ? "Select none" : "Select all shown"} checked={allShown} disabled={searching} onChange={(e) => setPicked((s) => { const n = new Set(s); for (const r of rows) { if (e.target.checked) n.add(r.id); else n.delete(r.id); } return n; })} /></label></span>
            <label className="on-phone ct-all" htmlFor="pick-all" aria-hidden="true">{rows.length} {rows.length === 1 ? "organization" : "organizations"}</label>
            <span role="columnheader">Organization</span>
            <span role="columnheader">Alerts</span>
            <span role="columnheader">Access</span>
            <span role="columnheader">People</span>
            <span role="columnheader">Age</span>
            <span role="columnheader">Last active</span>
            <span role="columnheader"><span className="sr-only">Actions</span></span>
          </div>
          {rows.map((r) => {
            const p = freeBy.get(r.id);
            const expanded = open.has(r.id);
            return (
              <div key={r.id} id={`org-${r.id}`} className={`ctr${picked.has(r.id) ? " picked" : ""}`} role="row">
                <span role="cell" className="ct-pick" data-off-line="centered on its row, which can hold two lines"><label><input type="checkbox" aria-label={`Select ${r.name}`} checked={picked.has(r.id)} onChange={(e) => pick(r.id, e.target.checked)} /></label></span>
                <span role="cell" className="ct-org">
                  <span className="ct-name">
                    <button type="button" className="ct-fold" aria-expanded={expanded} aria-controls={`org-more-${r.id}`} aria-label={`${expanded ? "Hide" : "Show"} ${r.name} details`} onClick={() => open1(r.id)}><Arr dir={expanded ? "down" : "right"} mixed /></button>
                    <span className="ct-rest">
                      <Link to={`/o/${r.slug}/workspace`}>{r.name}</Link>
                      <span className="tag">{r.clientId}</span>
                      {r.kind !== "client" && <span className={`tag${r.kind === "test" ? " warn" : ""}`}>{KIND_LABEL[r.kind as ClientKind]}</span>}
                      {r.showcase && <span className="tag client">Showcase</span>}
                      {r.tags.filter((t) => t !== "test").map((t) => <button key={t} type="button" className="tag tag-btn" onClick={() => setParam("tag", t)} title={`Only ${t}`}>{t}</button>)}
                      {r.alerts.red + r.alerts.amber + r.alerts.neon1 > 0 && <span className="on-phone"><Alerts a={r.alerts} slug={r.slug} /></span>}
                    </span>
                  </span>
                  {hits?.[r.id]?.map((h) => (
                    <span key={h.id} className="ct-hit small"><span className="muted">{h.where}</span> {h.href ? <Link to={h.href}>{h.text}</Link> : h.text}</span>
                  ))}
                </span>
                <span role="cell"><Alerts a={r.alerts} slug={r.slug} /></span>
                <span role="cell" className={`small ct-access ${r.access}`}>{ACCESS_LABEL[r.access]}{r.accessUntil && <span className="muted"> until {dateLabel(r.accessUntil.slice(0, 10))}</span>}</span>
                <span role="cell" className="small">{r.people.length}<span className="on-phone"> {r.people.length === 1 ? "person" : "people"}</span></span>
                <span role="cell" className="small" title={dateLabel(r.createdAt)}>{age(r.createdAt)}</span>
                <span role="cell" className="small"><span className="on-phone">active </span>{r.lastActive ? ago(r.lastActive) : "never"}</span>
                <span role="cell" className="ct-more"><RowMenu label={`More for ${r.name}`} actions={actionsFor(r)} /></span>
                {expanded && (
                  <div className="ct-detail" id={`org-more-${r.id}`} role="cell">
                    <dl className="ct-facts small">
                      <div><dt>Created</dt><dd>{dateLabel(r.createdAt)}</dd></div>
                      {r.freeSince && <div><dt>Signed up free</dt><dd>{dateLabel(r.freeSince)}</dd></div>}
                      {r.clientSince && <div><dt>Client since</dt><dd>{dateLabel(r.clientSince)}</dd></div>}
                      {r.firstJoinedAt && <div><dt>First joined</dt><dd>{dateLabel(r.firstJoinedAt)}</dd></div>}
                      <div><dt>Projects</dt><dd>{r.projects}</dd></div>
                      {p?.prospect.found && <div><dt>Found neon1 through</dt><dd>{FOUND_VIA[p.prospect.found as FoundVia] ?? p.prospect.found}</dd></div>}
                      {p?.deleteOn && <div><dt>Deleted if quiet</dt><dd>{dateLabel(p.deleteOn)}</dd></div>}
                      {p && <div><dt>Files</dt><dd>{p.files}</dd></div>}
                      {r.accessNote && <div className="wide"><dt>{ACCESS_LABEL[r.access]} message</dt><dd>{r.accessNote}</dd></div>}
                    </dl>
                    {r.people.length > 0 && (
                      <ul className="ct-people">
                        {r.people.map((m) => (
                          <li key={m.userId}>
                            <span><b>{m.name || m.email}</b> <span className="muted small">{m.email} · {m.access}{m.status === "invited" ? `, invited ${ago(m.invitedAt)}` : m.joinedAt ? `, joined ${dateLabel(m.joinedAt)}` : ""}{m.lastSeenAt ? `, seen ${ago(m.lastSeenAt)}` : ""}</span>{m.state !== "open" && <span className={`small ct-access ${m.state}`}> {ACCESS_LABEL[m.state]}{m.until ? ` until ${dateLabel(m.until.slice(0, 10))}` : ""}</span>}</span>
                            <RowMenu label={`More for ${m.name || m.email}`} actions={[
                              { label: "Activity", run: () => setPerson({ tid: r.id, userId: m.userId, name: m.name || m.email, org: r.name }) },
                              m.state === "open"
                                ? { label: "Suspend", run: () => setPending({ kind: "access", mode: "suspend", ids: [r.id], what: m.name || m.email, person: { tid: r.id, userId: m.userId } }) }
                                : { label: m.state === "off" ? "Turn on" : "Recommission", run: () => void call(`${m.name || m.email} is open`, `/orgs/${r.id}/members/${m.userId}/${m.state === "off" ? "on" : "recommission"}`).catch(() => undefined) },
                              ...(m.state !== "off" ? [{ label: "Turn off", danger: true, run: () => setPending({ kind: "access", mode: "off", ids: [r.id], what: m.name || m.email, person: { tid: r.id, userId: m.userId } }) }] : []),
                            ]} />
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* What was deleted or reset waits under the list, as an archive does in Linear and Stripe: the requests and the
          organizations come first, and test archives show only with Show test */}
      <ArchivedList test={test} />

      <NewOrg open={adding} onClose={() => setAdding(false)} />
      <AccessDialog open={pending?.kind === "access"} onClose={() => setPending(undefined)} what={pending?.kind === "access" ? pending.what : ""} mode={pending?.kind === "access" ? pending.mode : "suspend"} go={(note, until) => accessGo(pending as Extract<Pending, { kind: "access" }>, note, until)} />
      <TagDialog open={pending?.kind === "tag"} onClose={() => setPending(undefined)} what={pending?.kind === "tag" ? pending.what : ""} remove={pending?.kind === "tag" && pending.remove} known={list.data?.tags ?? []} go={(tags) => tagGo(pending as Extract<Pending, { kind: "tag" }>, tags)} />
      <PersonActivity who={person} onClose={() => setPerson(undefined)} />
      {ending && <EndDialog mode={ending.mode} org={{ id: ending.row.id, name: ending.row.name, test: ending.row.kind === "test" }} open onClose={() => setEnding(undefined)} />}
    </>
  );
}


