// apps/web/src/pages/Closeout.tsx - The record a client keeps when a project ends, to print or download.
//
// References: PMI's closing process (acceptance, transition, what stays open, lessons); OpenProject and
// Redmine project exports (an index of the work and files rather than a copy of them); the status
// report beside it, whose page and print layout this shares.

import { todayIn, stagesFor } from "@1neon/domain";
import { Link, useParams } from "react-router";
import { gate } from "../components/Reads.tsx";
import { longDate, ReportFrame, shortDate } from "../components/ReportFrame.tsx";
import { useOrg, Trail, useTopBar } from "../components/Shell.tsx";
import { Empty } from "../components/ui.tsx";
import { closeout, type CloseoutLine } from "../lib/closeout.ts";
import { budgetLine, downloadCloseoutDocx, measureLine } from "../lib/docx.ts";
import { useMembers, useProject, useProjects } from "../lib/hooks.ts";


/** One section's lines, or one plain sentence when it has none */
function Lines({ rows, empty }: { rows: CloseoutLine[]; empty: string }) {
  return rows.length ? (
    <ul className="sr-list">{rows.map((row, index) => <li key={`${row.title}-${index}`}>
      <span>{row.title}{row.note && <>: {row.note}</>}</span>
      {(row.at || row.by) && <small>{[row.by, shortDate(row.at)].filter(Boolean).join(" · ")}</small>}
    </li>)}</ul>
  ) : <p className="sr-empty">{empty}</p>;
}


/** One project's closeout record, from the same reads as its project page */
export function CloseoutPage() {
  const { org, summary } = useOrg();
  const { key } = useParams();
  const projects = useProjects(org.id);
  const pid = projects.data?.find((project) => project.key === key)?.id;
  const detail = useProject(org.id, pid);
  const members = useMembers(org.id);
  const today = todayIn(org.timeZone);
  const base = `/o/${summary.slug}/projects/${key}`;
  useTopBar(<Trail full={<><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / <Link to={base}>{key}</Link> / Closeout</>} up={{ label: key ?? "Project", to: base }} />, [key, summary.slug]);
  const waiting = gate([projects, detail, members], { out: { to: base, label: "Back to the project" } });
  if (waiting) return waiting;
  if (!pid || !detail.data) return <Empty text={`There's no project ${key} in ${org.name}.`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const record = closeout(detail.data.project, detail.data.items, detail.data.docs, members.data ?? [], stagesFor(org, detail.data.project), today);
  return (
    <ReportFrame label="Closeout record actions" back={base} org={org.name} title="Closeout record" lines={[`${record.project.key} · ${record.project.name}`, longDate(today)]} onDownload={() => void downloadCloseoutDocx(record, org.name)}>
      <section className="sr-overview" aria-label="Where the project stands">
        <div><span>Lane</span><b>{record.project.stage}</b></div>
        <div><span>Handed over</span><b>{record.handover ? shortDate(record.handover.at) : "Not yet"}</b></div>
        <div><span>Accepted</span><b>{record.accepted.length} of {record.accepted.length + record.notAccepted.length} steps</b></div>
        {record.ended && <div><span>Ended</span><b>{shortDate(record.ended.at)}</b></div>}
      </section>
      {record.project.summary && <p className="sr-summary">{record.project.summary}</p>}
      {record.project.outcome && <p className="sr-outcome"><b>Done when:</b> {record.project.outcome}</p>}
      {record.handover?.note && <p className="sr-outcome"><b>Handover:</b> {record.handover.note}</p>}
      <section className="sr-section"><h2>What was agreed</h2><Lines rows={record.decisions} empty="No option was approved." /></section>
      <section className="sr-section"><h2>Approved changes</h2><Lines rows={record.changes} empty="No change to the agreed time or cost." /></section>
      <section className="sr-section">
        <h2>Accepted</h2>
        <Lines rows={record.accepted} empty="No handover step has been accepted yet." />
        {record.notAccepted.length > 0 && <div className="sr-need"><h3>Not yet accepted</h3><ul>{record.notAccepted.map((title) => <li key={title}>{title}</li>)}</ul></div>}
      </section>
      <section className="sr-section">
        <h2>Results</h2>
        {record.measures.length ? <ul className="sr-list">{record.measures.map((measure) => <li key={measure.title}><span>{measureLine(measure)}</span></li>)}</ul> : <p className="sr-empty">No measures recorded.</p>}
      </section>
      <section className="sr-section">
        <h2>Files</h2>
        {record.files.length ? <ul className="sr-list">{record.files.map((file, index) => <li key={`${file.name}-${index}`}><span>{file.name}</span><small>{file.phase}</small></li>)}</ul> : <p className="sr-empty">No files on this project.</p>}
      </section>
      <section className="sr-section"><h2>Still open</h2><Lines rows={record.open} empty="Nothing is left open." /></section>
      <section className="sr-section"><h2>Care from here</h2><Lines rows={record.care} empty="No care plan." /></section>
      <section className="sr-section"><h2>Hours and approved price</h2><p className={record.budget ? undefined : "sr-empty"}>{record.budget ? budgetLine(record.budget) : "No approved price recorded."}</p></section>
      {record.lessons.length > 0 && <section className="sr-section"><h2>What we learned</h2><Lines rows={record.lessons} empty="" /></section>}
    </ReportFrame>
  );
}
