// apps/web/src/pages/status-report.tsx - A client-readable status report with print and Word output. Someone who was not in the room reads
// it in ten seconds: the standing in a row of figures, what is needed from them, then what moved. A part with nothing to say is left
// out, and one closing line names the empty ones together.

import { todayIn, stagesFor } from "@1neon/domain";
import { useEffect } from "react";
import { Link, useParams } from "react-router";
import { gate } from "../components/reads.tsx";
import { Figures, longDate, MeasureTable, Panel, Part, Points, Rows, Sheet, shortDate, Sub } from "../components/sheet.tsx";
import { DocTools } from "../components/doc-tools.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { Empty, useToast } from "../components/ui.tsx";
import { budgetLine, downloadStatusReportDocx } from "../lib/docx.ts";
import { useMembers, useProject, useProjects } from "../lib/hooks.ts";
import { daysFrom, distance, doneHead, dueWords, nothingAsked, standingOf, statusClosing, waitingCount } from "../lib/report-text.ts";
import { statusReport } from "../lib/status-report.ts";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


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
  // The browser tab and a saved PDF are named for the report
  useEffect(() => {
    const was = document.title;
    document.title = `${key} status report · ${org.name} · 1NEON`;
    return () => { document.title = was; };
  }, [key, org.name]);
  const out = { to: base, label: "Back to the project" };
  const toast = useToast();
  const waiting = gate([projects, detail, members], { out });
  if (waiting) return waiting;
  if (!pid || !detail.data) return <Empty text={`There's no project ${key} in ${org.name}.`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const report = statusReport(detail.data.project, detail.data.items, detail.data.docs, members.data ?? [], stagesFor(org, detail.data.project), today, org.timeZone);
  const { needs, project } = report;
  const download = () => void downloadStatusReportDocx(report, org.name, today).catch(() => toast("The Word file couldn't be made. Try again."));
  const count = waitingCount(needs);
  const target = project.targetDate;
  const work = (rows: { title: string; dueDate?: string; doneAt?: string; owner?: string }[]) => <Rows rows={rows.map((r) => ({ text: r.title, meta: [shortDate(r.doneAt ?? r.dueDate), r.owner].filter(Boolean).join(" · ") }))} />;
  const price = report.budget;
  return (
    <>
      <DocTools label="Status report actions" back={{ to: base, label: "Back to the project" }} onWord={download} />
      <Sheet
        kind="Status report" who={`For ${org.name}`} title={project.name} sweep
        line={[[project.key, `As of ${longDate(today)}`]]}
        foot={{ kind: "Status report", id: project.key, title: project.name, date: longDate(today) }}
      >
        <Figures label="Project standing" items={[
          standingOf(report, (iso) => shortDate(iso)!),
          { label: "Phase", value: project.phase, note: `${project.stage}, ${project.daysInStage} ${project.daysInStage === 1 ? "day" : "days"}` },
          ...(target ? [{ label: "Target date", value: shortDate(target), note: report.over ? undefined : distance(daysFrom(today, target)) }] : []),
          { label: "Needed from you", value: String(count) },
        ]} />
        {project.summary && <p>{project.summary}</p>}
        {project.outcome && <p><b>Done when:</b> {project.outcome}</p>}

        <Part title="Needed from you">
          {count || needs.waitingOnYou ? (
            <Panel>
              {needs.waitingOnYou && <p>{needs.waitingOnYou}</p>}
              {needs.invoices.length > 0 && <div className="sh-need"><Sub>Invoices due</Sub><Rows rows={needs.invoices.map((i) => ({ text: `${i.title}: ${i.amount}`, meta: `due ${shortDate(i.dueDate)}, ${i.state}` }))} /></div>}
              {needs.options.length > 0 && <div className="sh-need"><Sub>Decisions</Sub><Points>{needs.options.map((t, i) => <li key={i}>Choose an option: {t}</li>)}</Points></div>}
              {needs.files.length > 0 && <div className="sh-need"><Sub>Files</Sub><Points>{needs.files.map((t, i) => <li key={i}>Send: {t}</li>)}</Points></div>}
              {needs.signoffs.length > 0 && <div className="sh-need"><Sub>Sign-offs</Sub><Points>{needs.signoffs.map((t, i) => <li key={i}>{t}</li>)}</Points></div>}
              {needs.changes.length > 0 && <div className="sh-need"><Sub>Changes</Sub><Points>{needs.changes.map((t, i) => <li key={i}>Approve the change: {t}</li>)}</Points></div>}
              {needs.purchases.length > 0 && <div className="sh-need"><Sub>Purchases</Sub><Points>{needs.purchases.map((t, i) => <li key={i}>Initial approval: {t}</li>)}</Points></div>}
            </Panel>
          ) : <p>{nothingAsked}</p>}
        </Part>

        {report.latestUpdate && (
          <Part title="Latest update">
            <div className="sh-update">
              <p><b>{report.latestUpdate.title}</b><span>{shortDate(report.latestUpdate.at)}</span></p>
              {report.latestUpdate.body && <p>{report.latestUpdate.body}</p>}
            </div>
          </Part>
        )}
        {report.done.length > 0 && <Part title={doneHead(report)}>{work(report.done)}</Part>}
        {report.pastDue.length > 0 && <Part title="Past due"><Rows rows={report.pastDue.map((r) => ({ text: r.title, meta: [`Was due ${shortDate(r.dueDate)}`, r.owner, "no new date yet"].filter(Boolean).join(" · ") }))} /></Part>}
        {report.next.length > 0 && <Part title="Next up">{work(report.next)}</Part>}
        {report.blocked.length > 0 && <Part title="Blocked work"><Rows rows={report.blocked.map((r) => ({ text: r.title, meta: [dueWords(r, today, shortDate), r.owner].filter(Boolean).join(" · ") }))} /></Part>}
        {report.risks.length > 0 && (
          <Part title="Risks">
            <Rows rows={report.risks.map((r) => ({ text: <><b>{r.rating}:</b> {r.title}. {r.mitigation}</>, meta: [shortDate(r.dueDate), r.owner].filter(Boolean).join(" · ") }))} />
          </Part>
        )}
        {report.changes.length > 0 && <Part title="Open changes">{work(report.changes)}</Part>}
        {report.measures.length > 0 && <Part title="Measures"><MeasureTable rows={report.measures} /></Part>}
        {price && (
          <Part title="Hours and approved price">
            {price.kind === "estimate" && (
              <div className="sh-meter">
                <div className={`sh-meter-bar ${price.burn?.state ?? "ok"}`} role="img" aria-label={`${price.loggedHours} of ${price.highHours} hours`}><i style={{ width: `${Math.min(100, Math.round((price.loggedHours / (price.highHours || 1)) * 100))}%` }} /></div>
              </div>
            )}
            {price.kind === "estimate" && price.burn?.line && <p className={`sh-burn ${price.burn.state}`}><b>{price.burn.line}</b></p>}
            <p>{budgetLine(price)}</p>
          </Part>
        )}
        {statusClosing(report) && <p className="sh-closing">{statusClosing(report)}</p>}
      </Sheet>
    </>
  );
}
