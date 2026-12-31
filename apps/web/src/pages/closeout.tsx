// apps/web/src/pages/closeout.tsx - The record a client keeps when a project ends, to print or download.
//
// References: PMI's closing process (acceptance, transition, what stays open, lessons); OpenProject and
// Redmine project exports (an index of the work and files rather than a copy of them); the status
// report beside it, whose sheet and print layout this shares. A part with nothing to say is folded into one closing line.

import { todayIn, stagesFor } from "@1neon/domain";
import { useEffect } from "react";
import { History } from "lucide-react";
import { Link, useParams } from "react-router";
import { gate } from "../components/reads.tsx";
import { Figures, longDate, MeasureTable, Part, Points, Rows, Sheet, shortDate, Sub } from "../components/sheet.tsx";
import { DocTools } from "../components/doc-tools.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { Empty } from "../components/ui.tsx";
import { closeout, type CloseoutLine } from "../lib/closeout.ts";
import { downloadCloseoutDocx } from "../lib/docx.ts";
import { useMembers, useProject, useProjects } from "../lib/hooks.ts";
import { closeoutClosing, usd } from "../lib/report-text.ts";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** A closeout line: the words, with who and when at the right */
const lines = (rows: CloseoutLine[]) => <Rows rows={rows.map((r) => ({ text: <>{r.title}{r.note && <>: {r.note}</>}</>, meta: [r.by, shortDate(r.at)].filter(Boolean).join(" · ") }))} />;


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
  // The browser tab and a saved PDF are named for the record
  useEffect(() => {
    const was = document.title;
    document.title = `${key} closeout record · ${org.name} · 1NEON`;
    return () => { document.title = was; };
  }, [key, org.name]);
  const waiting = gate([projects, detail, members], { out: { to: base, label: "Back to the project" } });
  if (waiting) return waiting;
  if (!pid || !detail.data) return <Empty text={`There's no project ${key} in ${org.name}.`} action={<Link className="btn btn-ghost" to={`/o/${summary.slug}/projects`}>All projects</Link>} />;
  const record = closeout(detail.data.project, detail.data.items, detail.data.docs, members.data ?? [], stagesFor(org, detail.data.project), today);
  const steps = record.accepted.length + record.notAccepted.length;
  const budget = record.budget;
  const price = budget && usd(budget.finalCents);
  return (
    <>
      <DocTools label="Closeout record actions" back={{ to: base, label: "Back to the project" }} onWord={() => void downloadCloseoutDocx(record, org.name, org.timeZone)}>
        {/* The work as it went: the project's board from its first day (work/playback.tsx) */}
        <Link className="btn btn-sm" to={`${base}/work?layout=board&past=first`} aria-label="Play it back" title="Play it back"><History size={16} aria-hidden="true" /><span className="doc-word">Play it back</span></Link>
      </DocTools>
      <Sheet
        kind="Closeout record" who={`For ${org.name}`} title={record.project.name} sweep
        line={[[record.project.key, `Record of ${longDate(today)}`]]}
        foot={{ kind: "Closeout record", id: record.project.key, title: record.project.name, date: longDate(today) }}
      >
        <Figures label="Where the project stands" items={[
          { label: "Handed over", value: record.handover ? shortDate(record.handover.at) : "Not yet" },
          ...(steps > 0 ? [{ label: "Accepted", value: `${record.accepted.length} of ${steps}`, note: "handover steps" }] : []),
          ...(record.ended ? [{ label: "Ended", value: shortDate(record.ended.at) }] : []),
          ...(price ? [{ label: record.priceLabel, value: price, note: record.priceNotes.join(". ") || undefined }] : []),
        ]} />
        {record.project.summary && <p>{record.project.summary}</p>}
        {record.project.outcome && <p><b>Done when:</b> {record.project.outcome}</p>}
        {record.handover?.note && <p><b>Handover:</b> {record.handover.note}</p>}

        {record.decisions.length > 0 && <Part title="What was agreed">{lines(record.decisions)}</Part>}
        {record.changes.length > 0 && <Part title="Approved changes">{lines(record.changes)}</Part>}
        {(record.accepted.length > 0 || record.notAccepted.length > 0) && (
          <Part title="Accepted">
            {record.accepted.length > 0 ? lines(record.accepted) : <p>No handover step has been accepted yet.</p>}
            {record.acceptedNote && <p>{record.acceptedNote}</p>}
            {record.notAccepted.length > 0 && <div className="sh-need"><Sub>Not yet accepted</Sub><Points>{record.notAccepted.map((t) => <li key={t}>{t}</li>)}</Points></div>}
          </Part>
        )}
        {record.measures.length > 0 && <Part title="Results"><MeasureTable rows={record.measures} /></Part>}
        {record.open.length > 0 && <Part title="Still open">{lines(record.open)}</Part>}
        {record.care.length > 0 && <Part title="Care from here">{lines(record.care)}</Part>}
        {record.files.length > 0 && <Part title="Files"><Rows rows={record.files.map((f) => ({ text: f.name, meta: f.phase }))} /></Part>}
        {record.lessons.length > 0 && <Part title="What we learned">{lines(record.lessons)}</Part>}
        {closeoutClosing(record) && <p className="sh-closing">{closeoutClosing(record)}</p>}
      </Sheet>
    </>
  );
}
