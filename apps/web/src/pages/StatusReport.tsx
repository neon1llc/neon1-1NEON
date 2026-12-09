// apps/web/src/pages/StatusReport.tsx - A client-readable status report with print and Word output.

import { FileText, Printer } from "lucide-react";
import { todayIn } from "@1neon/domain";
import { Link, useParams } from "react-router";
import { gate } from "../components/Reads.tsx";
import { useOrg, useTopBar } from "../components/Shell.tsx";
import { Empty } from "../components/ui.tsx";
import { downloadStatusReportDocx } from "../lib/docx.ts";
import { useMembers, useProject, useProjects } from "../lib/hooks.ts";
import { statusReport } from "../lib/statusReport.ts";
import { Wm } from "../components/Wordmark.tsx";
import "../styles/status-report.css";


/** A date in the project's local calendar, without shifting date-only values */
const longDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: iso.length === 10 ? "UTC" : undefined });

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
  useTopBar(<span><Link to={`/o/${summary.slug}/projects`}>Projects</Link> / <Link to={base}>{key}</Link> / Status report</span>, [key, summary.slug]);
  const out = { to: base, label: "Back to the project" };
  const waiting = gate([projects, detail, members], { out });
  if (waiting) return waiting;
  if (!pid || !detail.data) return <Empty text={`There's no project ${key} in ${org.name}.`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const report = statusReport(detail.data.project, detail.data.items, detail.data.docs, members.data ?? [], org.stages, today);
  const print = () => window.print();
  const download = () => void downloadStatusReportDocx(report, org.name);
  const clientNeeds = [
    ...report.needs.options.map((title) => `Choose an option: ${title}`),
    ...report.needs.files.map((title) => `Send: ${title}`),
    ...report.needs.signoffs,
    ...report.needs.purchases.map((title) => `Initial approval: ${title}`),
    ...report.needs.invoices.map((invoice) => `${invoice.title}: ${invoice.amount}, due ${dateLabel(invoice.dueDate)} (${invoice.state})`),
    ...(report.needs.waitingOnYou ? [`${report.needs.waitingOnYou}`] : []),
  ];
  return (
    <>
      <div className="sr-tools" aria-label="Status report actions">
        <button type="button" className="btn btn-ghost btn-sm" onClick={print}><Printer size={15} aria-hidden="true" /> Print</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={download}><FileText size={15} aria-hidden="true" /> Download as Word</button>
      </div>
      <article className="status-report" aria-labelledby="sr-title">
        <header className="sr-head">
          <div className="sr-mark">
            <svg viewBox="0 0 64 64" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
              <path d="M6 6a24 24 0 0 1 24 24v30M6 12a18 18 0 0 1 18 18v30M6 18a12 12 0 0 1 12 12v30M6 24a6 6 0 0 1 6 6v30" />
              <path d="M34 6a24 24 0 0 1 24 24v30M34 12a18 18 0 0 1 18 18v30M34 18a12 12 0 0 1 12 12v30M34 24a6 6 0 0 1 6 6v30" />
            </svg>
            <div><b><Wm sans /></b><span>418 Broadway, Ste R, Albany, NY 12207</span><span>hello@neon1.tech · +1 424-326-3661</span></div>
          </div>
          <div className="sr-title">
            <b>{org.name}</b>
            <h1 id="sr-title">Project status</h1>
            <span>{report.project.key} · {report.project.name}</span>
            <span>{longDate(today)}</span>
          </div>
        </header>
        <section className="sr-overview" aria-label="Project standing">
          <div><span>Phase</span><b>{report.project.phase}</b></div>
          <div><span>Stage</span><b>{report.project.stage} · {report.project.daysInStage} {report.project.daysInStage === 1 ? "day" : "days"}</b></div>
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
          {report.measures.length ? <table className="sr-measures"><thead><tr><th>Measure</th><th>Baseline</th><th>Latest</th><th>Target</th></tr></thead><tbody>{report.measures.map((measure) => <tr key={measure.title}><th scope="row">{measure.title}</th><td>{measure.baseline === undefined ? "—" : `${measure.baseline} ${measure.unit}`}</td><td>{measure.latest === undefined ? "—" : `${measure.latest} ${measure.unit}`}</td><td>{measure.target === undefined ? "—" : `${measure.target} ${measure.unit}`}</td></tr>)}</tbody></table> : <p className="sr-empty">No measures recorded.</p>}
        </section>
        <section className="sr-section">
          <h2>Hours and approved price</h2>
          {report.budget?.kind === "estimate" ? <p>{report.budget.loggedHours} hours logged of {report.budget.highHours}; {report.budget.lowHours} to {report.budget.highHours} hours approved. Earned {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.earnedCents / 100)} of {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.highCents / 100)} high end.</p>
            : report.budget?.kind === "fixed" ? <p>{report.budget.loggedHours} hours logged. Approved price {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.totalCents / 100)}; {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.invoicedCents / 100)} invoiced and {new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(report.budget.paidCents / 100)} paid.</p>
              : <p className="sr-empty">No approved price recorded.</p>}
        </section>
        <footer className="sr-foot"><span><Wm sans /> · Pradeep Tathineni</span><span>hello@neon1.tech · +1 424-326-3661</span></footer>
      </article>
    </>
  );
}
