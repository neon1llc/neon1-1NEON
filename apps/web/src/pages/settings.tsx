// apps/web/src/pages/settings.tsx - Settings: the organization's details and its workflow stages.


import { BillDetailsCard } from "../components/bill-details.tsx";
import { plural } from "../lib/plural.ts";
import { Pencil } from "lucide-react";
import { INACTIVE_DAYS, UNCHOSEN, choiceLabel, isOwnOrg, isProspect, suspendText, suspensionOf } from "@1neon/domain";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { EndDialog, HoldDialog } from "../components/archive.tsx";
import { FaceFacts, FaceForm } from "../components/org-face.tsx";
import { SettingsWorkflows } from "./settings-workflows.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { useSuperAct } from "../components/suspend.tsx";
import { NoteDialog } from "../components/suspend-note.tsx";
import { ReportBug } from "../components/bug-report.tsx";
import { useAsk, useToast } from "../components/ui.tsx";
import { ExportCancelled, exportOrganization, type ExportResult } from "../lib/export.ts";
import { clearStaleExports } from "../lib/export-disk.ts";
import { size, verdict } from "../lib/export-plan.ts";
import { problem } from "../lib/hooks.ts";
import { Act } from "../components/act.tsx";
import { PayMethodCard } from "../components/pay-method.tsx";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/settings.css";


// Organization details for everyone; stage editing for admins
export function Settings() {
  const { org, summary, canAdmin: admin, access, prospect } = useOrg();
  const me = useSession();
  // A new account reads its settings; stages change once neon1 and it are working together
  const canAdmin = admin && !prospect;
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
          <section className="card" id="organization">
          <h2 className="card-h">Organization</h2>
          <dl className="facts">
            <div><dt>Name</dt><dd>{org.name}</dd></div>
            <div><dt>Client ID</dt><dd className="mono">{org.clientId}</dd></div>
            <div><dt>Address</dt><dd className="mono">neon1.tech/1NEON/o/{org.slug}</dd></div>
            {/* Where the business can be seen from outside; any admin may change it */}
            <div id="where"><dt>Where</dt><dd className="where-line"><span><FaceFacts place={org.place} link={org.link} linkedin={org.linkedin} /></span>{admin && !editFace && <><Act icon={Pencil} label="Change" run={() => setEditFace(true)} /></>}{editFace && <FaceForm onDone={() => setEditFace(false)} />}</dd></div>
            <div><dt>Your access</dt><dd><span className="tag">{me.operator ? "super" : access}</span></dd></div>
            {/* neon1's service agreement: who signed it, or a way to read and sign it */}
            <div><dt>Service agreement</dt><dd>{org.agreements?.length ? <>Signed by {org.agreements.at(-1)?.typedName} (edition {org.agreements.at(-1)?.ref}). {me.operator ? "Their" : "Your"} choices: case studies, {choiceLabel("caseStudies", (org.choices?.at(-1) ?? UNCHOSEN).caseStudies).toLowerCase()}; client list, {choiceLabel("naming", (org.choices?.at(-1) ?? UNCHOSEN).naming).toLowerCase()}. </> : "Not signed yet. "}<Link to={`/o/${summary.slug}/agreement`}>{org.agreements?.length ? "Read it" : "Read and sign"}</Link></dd></div>
          </dl>
          </section>
        </div>
        <div className="stack">
          {/* The card or bank account invoices are charged to (a client's, not neon1's own or a prospect's) */}
          {!prospect && <PayMethodCard />}
          {!prospect && org.slug !== "neon1" && <BillDetailsCard />}
          {/* The organization's own copy of everything, any time, without asking neon1 */}
          <ExportData />
          {/* Same entry as the menu and the profile, where people look for it */}
          <div className="card stack-tight" id="report-problem">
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


/** Download everything in the organization as one zip: records, comments, the chat, and the activity history as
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
        <p className="small">A copy of everything in {org.name}, as one zip file: every project's records, decisions and signatures, proposals, invoices and payments, and handover steps as JSON and CSV (spreadsheets open the CSV files), every comment, the chat with neon1, the activity history, every uploaded file as it was uploaded, and projects in Trash. manifest.json in the zip lists every file with its size and checksum, and README.txt says what each file holds and what isn't included.</p>
      </details>
      <div className="actions">
        {/* Not `disabled` while it works: that would drop the keyboard's place on the page */}
        <button type="button" className="btn btn-primary" aria-disabled={busy || undefined} onClick={() => { if (!busy) void run(); }}>{busy ? "Preparing…" : "Download everything"}</button>
        {/* The count is live words, so each one shows at once; its box keeps its width meanwhile */}
        {said && <span className="small muted" role="status" style={{ flex: "1 1 auto" }}><span data-motion-ok="a count, as it runs">{said}</span></span>}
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
          {m.complete && <span className="muted">{plural(m.counts.projects, "project")}{m.counts.trashedProjects ? ` and ${m.counts.trashedProjects} in Trash` : ""}, {m.counts.members} people, {plural(m.counts.comments ?? 0, "comment")}, {plural(m.counts.chat ?? 0, "chat message")}, {plural(m.counts.activity ?? 0, "activity record")}, and {plural(m.counts.files.included, "file")} ({size(m.counts.bytes.included)}).</span>}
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
function SuperControls() {
  const me = useSession();
  const { org } = useOrg();
  const act = useSuperAct();
  const ask = useAsk();
  const [suspending, setSuspending] = useState(false);
  const [ending, setEnding] = useState<"delete" | "reset">();
  const [holding, setHolding] = useState(false);
  const navigate = useNavigate();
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
        {org.standing && <div><dt>Showcase</dt><dd><span className="tag client">Showcase</span> <span className="helper">Kept for good: never expires, and the timed passes leave it alone</span></dd></div>}
        <div><dt>Standing</dt><dd>{s ? <>Suspended {s.why === "super" ? "" : `(${s.why === "inactive" ? "inactivity" : "abuse"}) `}<span className="helper">{suspendText(s)}</span></> : potential ? "Potential" : "Client"}</dd></div>
        <div><dt>Inactivity</dt><dd>{org.test ? "A test organization: never suspended for inactivity" : org.keptAt ? "Kept: never suspended for inactivity" : potential && !org.prospect?.fromClient ? "Free-account clock" : org.dormant ? `${plural(org.dormant.notices, "reminder")} sent` : `Suspended after ${INACTIVE_DAYS} quiet days`}</dd></div>
        <div><dt className="sr">Organization actions</dt><dd><div className="actions">
          {s
            ? <button className="btn btn-ghost btn-sm" onClick={() => void act(`/orgs/${org.id}/recommission`, `${org.name} is recommissioned`).catch(() => undefined)}>Recommission</button>
            : <button className="btn btn-ghost btn-sm" onClick={() => setSuspending(true)}>Suspend</button>}
          {!potential && <button className="btn btn-ghost btn-sm" onClick={() => void downgrade()}>Make potential</button>}
          {(!potential || org.prospect?.fromClient) && <button className="btn btn-ghost btn-sm" data-once onClick={() => void act(`/orgs/${org.id}/keep`, org.keptAt ? `${org.name} is back on the inactivity clock` : `${org.name} is kept`, { keep: !org.keptAt }).catch(() => undefined)}>{org.keptAt ? "Stop keeping" : "Keep active"}</button>}
        </div></dd></div>
        <div><dt>Legal hold</dt><dd>{org.hold ? <>On <span className="helper">{org.hold.note}</span></> : "None"}</dd></div>
        <div><dt className="sr">Archive actions</dt><dd><div className="actions">
          <button className="btn btn-ghost btn-sm" onClick={() => setHolding(true)}>{org.hold ? "Lift legal hold" : "Legal hold"}</button>
          {!org.deletingAt && !org.hold && <button className="btn btn-danger btn-sm" onClick={() => setEnding("reset")}>Reset</button>}
          {!org.deletingAt && !org.hold && <button className="btn btn-danger btn-sm" onClick={() => setEnding("delete")}>Delete</button>}
        </div></dd></div>
      </dl>
      </section>
      <EndDialog mode={ending ?? "delete"} org={org} open={Boolean(ending)} onClose={() => setEnding(undefined)} onDone={() => { if (ending === "delete") void navigate("/clients"); }} />
      <HoldDialog org={org} held={Boolean(org.hold)} open={holding} onClose={() => setHolding(false)} />
      <NoteDialog scope="org" open={suspending} onClose={() => setSuspending(false)} title={`Suspend ${org.name}`} go={(note) => act(`/orgs/${org.id}/suspend`, `${org.name} is suspended`, note ? { note } : {})} />
    </>
  );
}
