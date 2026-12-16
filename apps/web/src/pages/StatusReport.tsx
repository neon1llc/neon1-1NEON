// apps/web/src/pages/StatusReport.tsx - A client-readable status report with print and Word output.

import { todayIn, stagesFor } from "@1neon/domain";
import { Link, useParams } from "react-router";
import { gate } from "../components/Reads.tsx";
import { useOrg, Trail, useTopBar } from "../components/Shell.tsx";
import { Empty } from "../components/ui.tsx";
import { downloadStatusReportDocx } from "../lib/docx.ts";
import { useMembers, useProject, useProjects } from "../lib/hooks.ts";
import { statusReport } from "../lib/statusReport.ts";
import { longDate, ReportFrame } from "../components/ReportFrame.tsx";
import "../styles/status-report.css";


/** A short date used beside work and measures */
const dateLabel = (iso?: string) => iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : undefined;

/** One report list, with an empty line where there is nothing to show */
function WorkList({ rows, empty }: { rows: { title: string; dueDate?: string; owner?: string }[]; empty: string }) {
  return rows.length ? (
    <ul className="sr-list">{rows.map((row, index) => <li key={`${row.title}-${index}`}>
      <span>{row.title}</span>
      {(row.dueDate || row.owner) && <small>{[dateLabel(row.dueDate), row.owner].filter(Boolean).join(" · ")}</small>}
    </li>)}</ul>
  ) : <p className="sr-empty">{empty}</p>;
}

/** One heading and short list for a kind of client action */
function NeedList({ title, rows }: { title: string; rows: string[] }) {
  if (!rows.length) return null;
  return <div className="sr-need"><h3>{title}</h3><ul>{rows.map((row, index) => <li key={`${row}-${index}`}>{row}</li>)}</ul></div>;
}


/** One project's printable status, from the same read endpoints as its project page */
export function StatusReportPage() {
  const { org, summary } = useOrg();
  const { key } = useParams();
  const projects = useProjects(org.id);
  const pid = projects.data?.find((project) => project.key === key)?.id;
  const detail = useProject(org.id, pid);
  const members = useMembers(org.id);
  const today = todayIn(org.timeZone);
  const base = `/o/${summary.slug}/projects/${key}`;
  useTopBar(<Trail full={<><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / <Link to={base}>{key}</Link> / Status report</>} up={{ label: key ?? "Project", to: base }} />, [key, summary.slug]);
  const out = { to: base, label: "Back to the project" };
  const waiting = gate([projects, detail, members], { out });
  if (waiting) return waiting;
  if (!pid || !detail.data) return <Empty text={`There's no project ${key} in ${org.name}.`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const report = statusReport(detail.data.project, detail.data.items, detail.data.docs, members.data ?? [], stagesFor(org, detail.data.project), today);
  const download = () => void downloadStatusReportDocx(report, org.name);
  const clientNeeds = [
    ...report.needs.options.map((title) => `Choose an option: ${title}`),
    ...report.needs.files.map((title) => `Send: ${title}`),
    ...report.needs.signoffs,
    ...report.needs.changes,
    ...report.needs.purchases.map((title) => `Initial approval: ${title}`),
    ...report.needs.invoices.map((invoice) => `${invoice.title}: ${invoice.amount}, due ${dateLabel(invoice.dueDate)} (${invoice.state})`),
    ...(report.needs.waitingOnYou ? [`${report.needs.waitingOnYou}`] : []),
  ];
  return (
    <ReportFrame label="Status report actions" back={base} org={org.name} title="Project status" lines={[`${report.project.key} · ${report.project.name}`, longDate(today)]} onDownload={download}>
        <section className="sr-overview" aria-label="Project standing">
          <div><span>Phase</span><b>{report.project.phase}</b></div>
          <div><span>Lane</span><b>{report.project.stage} · {report.project.daysInStage} {report.project.daysInStage === 1 ? "day" : "days"}</b></div>
          <div><span>Health</span><b>{report.health.value}</b><small>{report.health.assessedBy}{report.health.assessedAt ? ` · ${dateLabel(report.health.assessedAt)}` : ""}</small></div>
          {report.project.targetDate && <div><span>Target date</span><b>{dateLabel(report.project.targetDate)}</b></div>}
        </section>
        {report.project.summary && <p className="sr-summary">{report.project.summary}</p>}
        {report.project.outcome && <p className="sr-outcome"><b>Done when:</b> {report.project.outcome}</p>}
        <section className="sr-section">
          <h2>Latest update</h2>
          {report.latestUpdate ? <div className="sr-update"><p><b>{report.latestUpdate.title}</b><span>{dateLabel(report.latestUpdate.at)}</span></p>{report.latestUpdate.body && <p>{report.latestUpdate.body}</p>}</div> : <p className="sr-empty">No status update yet.</p>}
        </section>
        <section className="sr-section">
          <h2>Done since {report.latestUpdate ? "the last update" : "the last 7 days"}</h2>
          <WorkList rows={report.done} empty="No work completed in this period." />
        </section>
        <section className="sr-section">
          <h2>Next up</h2>
          <WorkList rows={report.next} empty="No open work is scheduled." />
        </section>
        <section className="sr-section">
          <h2>Needed from you</h2>
          {report.needs.waitingOnYou && <p>{report.needs.waitingOnYou}</p>}
          {report.needs.invoices.length > 0 && <div className="sr-need"><h3>Invoices due</h3><ul>{report.needs.invoices.map((invoice) => <li key={invoice.title}>{invoice.title}: {invoice.amount}, due {dateLabel(invoice.dueDate)} ({invoice.state})</li>)}</ul></div>}
          <NeedList title="Decisions" rows={report.needs.options.map((title) => `Choose an option: ${title}`)} />
          <NeedList title="Files" rows={report.needs.files.map((title) => `Send: ${title}`)} />
          <NeedList title="Sign-offs" rows={report.needs.signoffs} />
          <NeedList title="Changes" rows={report.needs.changes.map((title) => `Approve the change: ${title}`)} />
          <NeedList title="Purchases" rows={report.needs.purchases.map((title) => `Initial approval: ${title}`)} />
          {!clientNeeds.length && <p className="sr-empty">Nothing is waiting on you.</p>}
        </section>
        <section className="sr-section">
          <h2>Blocked work</h2>
          <WorkList rows={report.blocked} empty="No work is blocked." />
        </section>
        <section className="sr-section">
          <h2>Open changes</h2>
          <WorkList rows={report.changes} empty="No changes are awaiting work." />
        </section>
        <section className="sr-section">
          <h2>Risks</h2>
          {report.risks.length ? (
            <ul className="sr-list">{report.risks.map((risk, index) => <li key={`${risk.title}-${index}`}>
              <span><b>{risk.rating}:</b> {risk.title}. {risk.mitigation}</span>
              {(risk.dueDate || risk.owner) && <small>{[dateLabel(risk.dueDate), risk.owner].filter(Boolean).join(" · ")}</small>}
            </li>)}</ul>
          ) : <p className="sr-empty">No open risks.</p>}
        </section>
        <section className="sr-section">
          <h2>Measures</h2>
          {report.measures.length ? <table className="sr-measures" tabIndex={0} aria-label="Measures"><thead><tr><th>Measure</th><th>Baseline</th><th>Latest</th><th>Target</th></tr></thead><tbody>{report.measures.map((measure) => <tr key={measure.title}><th scope="row">{measure.title}</th><td>{measure.baseline === undefined ? "—" : `${measure.baseline} ${measure.unit}`}</td><td>{measure.latest === undefined ? "—" : `${measure.latest} ${measure.unit}`}</td><td>{measure.target === undefined ? "—" : `${measure.target} ${measure.unit}`}</td></tr>)}</tbody></table> : <p className="sr-empty">No measures recorded.</p>}
        </section>
        <section className="sr-section">
          <h2>Hours and approved price</h2>
          {report.budget?.kind === "estimate" ? <p>{report.budget.loggedHours} hours logged of {report.budget.highHours}; {report.budget.lowHours} to {report.budget.highHours} hours approved. Earned {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.earnedCents / 100)} of {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.highCents / 100)} high end.</p>
            : report.budget?.kind === "fixed" ? <p>{report.budget.loggedHours} hours logged. Approved price {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.totalCents / 100)}; {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.invoicedCents / 100)} invoiced and {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.paidCents / 100)} paid.</p>
              : <p className="sr-empty">No approved price recorded.</p>}
        </section>
    </ReportFrame>
  );
}
