// apps/web/src/pages/Settings.tsx - Settings: the organization's details and its workflow stages.


import { plural } from "../lib/plural.ts";
import { Pencil } from "lucide-react";
import { INACTIVE_DAYS, UNCHOSEN, choiceLabel, isOwnOrg, isProspect, suspendText, suspensionOf, type Layer, type Stage, type Tenant } from "@1neon/domain";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { FaceFacts, FaceForm } from "../components/OrgFace.tsx";
import { SettingsWorkflows } from "./SettingsWorkflows.tsx";
import { useOrg, useSession, Trail, useTopBar } from "../components/Shell.tsx";
import { NoteDialog, useSuperAct } from "../components/Suspend.tsx";
import { ReportBug } from "../components/BugReport.tsx";
import { Dialog, LAYERS, layerName, useAsk, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { ExportCancelled, exportOrganization, type ExportResult } from "../lib/export.ts";
import { clearStaleExports } from "../lib/export-disk.ts";
import { size, verdict } from "../lib/export-plan.ts";
import { problem } from "../lib/hooks.ts";
import { useQueryClient } from "@tanstack/react-query";
import { Act } from "../components/Act.tsx";


// Organization details for everyone; stage editing for admins
export function Settings() {
  const { org, summary, canAdmin: admin, access, prospect } = useOrg();
  const me = useSession();
  // A new account reads its settings; stages change once neon1 and it are working together
  const canAdmin = admin && !prospect;
  const qc = useQueryClient();
  const toast = useToast();
  // The place-and-link form, opened from the details card (any admin, prospects too)
  const [editFace, setEditFace] = useState(false);
  useTopBar(<Trail full={<>{org.name} · Settings</>} short={org.name} />, [org.name]);
  return (
    <>
      <h1 className="page-title">Settings</h1>
      {/* Two columns on a wide screen: who the organization is beside its data and the way to report a bug;
          the stages need the full width, so they follow below. Every group is a titled section, in the order people look for them */}
      <div className="cols2">
        <div className="stack">
          <section className="card">
          <h2 className="card-h">Organization</h2>
          <dl className="facts">
            <div><dt>Name</dt><dd>{org.name}</dd></div>
            <div><dt>Client ID</dt><dd className="mono">{org.clientId}</dd></div>
            <div><dt>Address</dt><dd className="mono">neon1.tech/1NEON/o/{org.slug}</dd></div>
            {/* Where the business can be seen from outside; any admin may change it */}
            <div id="where"><dt>Where</dt><dd className="where-line"><span><FaceFacts place={org.place} link={org.link} linkedin={org.linkedin} /></span>{admin && !editFace && <><Act icon={Pencil} label="Change" run={() => setEditFace(true)} /></>}{editFace && <FaceForm onDone={() => setEditFace(false)} />}</dd></div>
            <div><dt>Your access</dt><dd><span className="tag">{me.operator ? "super" : access}</span></dd></div>
            {/* neon1's service agreement: who signed it, or a way to read and sign it */}
            <div hidden={prospect}><dt>Service agreement</dt><dd>{org.agreements?.length ? <>Signed by {org.agreements.at(-1)!.typedName}, edition {org.agreements.at(-1)!.ref}. Case studies: {choiceLabel("caseStudies", (org.choices?.at(-1) ?? UNCHOSEN).caseStudies)}. Client list: {choiceLabel("naming", (org.choices?.at(-1) ?? UNCHOSEN).naming)}. </> : "Not signed yet. "}<Link to={`/o/${summary.slug}/agreement`}>{org.agreements?.length ? "Read it" : "Read and sign"}</Link></dd></div>
          </dl>
          </section>
        </div>
        <div className="stack">
          {/* The organization's own copy of everything, any time, without asking neon1 */}
          <ExportData />
          {/* Same entry as the menu and the profile, where people look for it */}
          <div className="card stack-tight">
            <header className="card-top"><h2 className="card-h">Something not working?</h2><p>Say what happened, or what you think, on a page that opens in a new tab.</p></header>
            <ReportBug kind="buttons" />
          </div>
          <SuperControls />
        </div>
      </div>
      <SettingsWorkflows canAdmin={canAdmin} prospect={prospect} />
    </>
  );
}


/** Download everything in the organization as one zip: records, comments, and the activity history as
 * JSON and CSV, files as uploaded, Trash included, and manifest.json listing every file. Admins only,
 * since it holds every project and every person. Ends with a line saying whether the export is
 * complete, and what's missing if not */
function ExportData() {
  const { org, canAdmin } = useOrg();
  const toast = useToast();
  const [said, setSaid] = useState("");
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<ExportResult>();
  // A large in-memory export waits here for the admin's go-ahead
  const [ask, setAsk] = useState<{ warning: string; answer: (go: boolean) => void }>();
  // A zip left in the browser's storage by an earlier export (a closed tab, a crash) is removed here
  useEffect(() => void clearStaleExports(), []);
  if (!canAdmin) return <section className="card"><header className="card-top"><h2 className="card-h" id="your-data">Your data</h2><p>An admin of {org.name} can download a copy of everything here at any time.</p></header></section>;
  const confirmLarge = (warning: string) => new Promise<boolean>((answer) => setAsk({ warning, answer: (go) => { setAsk(undefined); answer(go); } }));
  const run = async () => {
    setBusy(true);
    setResult(undefined);
    try {
      setResult(await exportOrganization(org, setSaid, confirmLarge));
      setSaid("");
    } catch (e) {
      if (e instanceof ExportCancelled) setSaid("The export didn't start.");
      else {
        setSaid("The export stopped and nothing was saved.");
        toast(`The export stopped: ${problem(e)}`);
      }
    }
    setBusy(false);
  };
  const m = result?.manifest;
  const missed = m?.files.filter((f) => f.status === "omitted") ?? [];
  const SHOWN = 20;
  return (
    <div className="card stack-tight" style={{ justifyItems: "stretch" }}>
      <h2 className="card-h" id="your-data">Your data</h2>
      <p className="small">Everything in {org.name}, in one zip file.</p>
      <details className="n1-fold n1-more">
        <summary>What's inside</summary>
        <p className="small">A copy of everything in {org.name}, as one zip file: every project's records, decisions and signatures, proposals, invoices and payments, and handover steps as JSON and CSV (spreadsheets open the CSV files), every comment, the activity history, every uploaded file as it was uploaded, and projects in Trash. manifest.json in the zip lists every file with its size and checksum, and README.txt says what each file holds and what isn't included.</p>
      </details>
      <div className="actions">
        <button type="button" className="btn btn-primary" disabled={busy} onClick={() => void run()}>{busy ? "Preparing…" : "Download everything"}</button>
        {said && <span className="small muted" role="status">{said}</span>}
      </div>
      {/* Before a large export this browser would build in memory: go on, or stop and switch browsers */}
      {ask && (
        <div className="notice" role="alert" style={{ display: "grid", gap: "var(--sp-2)" }}>
          <span className="small">{ask.warning}</span>
          <div className="actions">
            <button type="button" className="btn btn-primary" onClick={() => ask.answer(true)}>Export anyway</button>
            <button type="button" className="btn btn-ghost" onClick={() => ask.answer(false)}>Don't start</button>
          </div>
        </div>
      )}
      {/* How it ended: complete, or partial with what's missing and what to do */}
      {result && m && (
        <div className="small" role="status" style={{ display: "grid", gap: "var(--sp-1)" }}>
          <span>Saved <b>{result.name}</b>. {verdict(m)}</span>
          {m.complete && <span className="muted">{plural(m.counts.projects, "project")}{m.counts.trashedProjects ? ` and ${m.counts.trashedProjects} in Trash` : ""}, {m.counts.members} people, {plural(m.counts.comments ?? 0, "comment")}, {plural(m.counts.activity ?? 0, "activity record")}, and {plural(m.counts.files.included, "file")} ({size(m.counts.bytes.included)}).</span>}
          {missed.length > 0 && (
            <>
              <span>Not included:</span>
              <ul style={{ margin: 0, paddingLeft: "var(--sp-4)" }}>
                {missed.slice(0, SHOWN).map((f) => <li key={f.id}>{f.path}: {f.reason}</li>)}
                {missed.length > SHOWN && <li>and {missed.length - SHOWN} more, listed in manifest.json and README.txt</li>}
              </ul>
              <span className="muted">Download {missed.length === 1 ? "it" : "these"} from Files, then try again.{missed.some((f) => f.reason === "the upload never finished") ? " An upload that never finished needs uploading again." : ""}{missed.some((f) => f.trashed) ? " Files in Trash don't show in Files. Ask neon1 for those." : ""}</span>
            </>
          )}
        </div>
      )}
    </div>
  );
}


/** super's controls for this organization: downgrade a client to a potential, suspend or recommission it, and
 * keep it off the inactivity clock (routes/suspensions.ts). Hidden from everyone else and in neon1's own */
function DeleteOrgDialog({ open, onClose, name, go }: { open: boolean; onClose: () => void; name: string; go: (body: { confirm: string; request: string }) => Promise<void> }) {
  const [request, setRequest] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const ready = request.trim().length >= 5 && confirm.trim() === name && !busy;
  return (
    <Dialog open={open} onClose={onClose} label={`Delete ${name}`}>
      <h2>Delete {name}</h2>
      <form className="form" onSubmit={(e) => { e.preventDefault(); if (!ready) return; setBusy(true); void go({ confirm, request }).then(onClose, () => undefined).finally(() => setBusy(false)); }}>
        <p>Removes its work, files, and the sign-ins of people who belong nowhere else. Copies of signatures, invoices, and payments stay locked for seven years. This can't be undone.</p>
        <div><label htmlFor="del-who">Who asked, and when</label><textarea id="del-who" rows={2} maxLength={400} value={request} onChange={(e) => setRequest(e.target.value)} /></div>
        <div><label htmlFor="del-name">Type {name} to confirm</label><input id="del-name" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
        <div className="actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button><button className="btn btn-primary" disabled={!ready}>Delete organization</button></div>
      </form>
    </Dialog>
  );
}


function SuperControls() {
  const me = useSession();
  const { org } = useOrg();
  const act = useSuperAct();
  const ask = useAsk();
  const [suspending, setSuspending] = useState(false);
  const [deleting, setDeleting] = useState(false);
  if (!me.operator || isOwnOrg(org.slug)) return null;
  const s = suspensionOf(org);
  const potential = isProspect(org);
  const downgrade = async () => {
    if (await ask({ title: `Make ${org.name} a potential?`, body: "Its people get free-account limits and it shows as Free in Clients. Its work and client ID stay, and promoting it brings both back.", yes: "Make potential", danger: true })) await act(`/orgs/${org.id}/downgrade`, `${org.name} is a potential`).catch(() => undefined);
  };
  return (
    <>
      <section className="card">
      <h2 className="card-h" id="super">super</h2>
      <dl className="facts">
        <div><dt>Standing</dt><dd>{s ? <>Suspended {s.why === "super" ? "" : `(${s.why === "inactive" ? "inactivity" : "abuse"}) `}<span className="helper">{suspendText(s)}</span></> : potential ? "Potential" : "Client"}</dd></div>
        <div><dt>Inactivity</dt><dd>{org.test ? "A test organization: never suspended for inactivity" : org.keptAt ? "Kept: never suspended for inactivity" : potential && !org.prospect?.fromClient ? "Free-account clock" : org.dormant ? `${plural(org.dormant.notices, "reminder")} sent` : `Suspended after ${INACTIVE_DAYS} quiet days`}</dd></div>
        <div><dt className="sr">Organization actions</dt><dd><div className="actions">
          {s
            ? <button className="btn btn-ghost btn-sm" onClick={() => void act(`/orgs/${org.id}/recommission`, `${org.name} is recommissioned`).catch(() => undefined)}>Recommission</button>
            : <button className="btn btn-ghost btn-sm" onClick={() => setSuspending(true)}>Suspend</button>}
          {!potential && <button className="btn btn-ghost btn-sm" onClick={() => void downgrade()}>Make potential</button>}
          {!potential && !org.deletingAt && <button className="btn btn-danger btn-sm" onClick={() => setDeleting(true)}>Delete organization</button>}
          {(!potential || org.prospect?.fromClient) && <button className="btn btn-ghost btn-sm" onClick={() => void act(`/orgs/${org.id}/keep`, org.keptAt ? `${org.name} is back on the inactivity clock` : `${org.name} is kept`, { keep: !org.keptAt }).catch(() => undefined)}>{org.keptAt ? "Stop keeping" : "Keep active"}</button>}
        </div></dd></div>
      </dl>
      </section>
      <DeleteOrgDialog open={deleting} onClose={() => setDeleting(false)} name={org.name} go={(body) => act(`/orgs/${org.id}/delete`, `${org.name} is being deleted`, body)} />
      <NoteDialog scope="org" open={suspending} onClose={() => setSuspending(false)} title={`Suspend ${org.name}`} go={(note) => act(`/orgs/${org.id}/suspend`, `${org.name} is suspended`, note ? { note } : {})} />
    </>
  );
}
