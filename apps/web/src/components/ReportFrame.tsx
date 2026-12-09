// apps/web/src/components/ReportFrame.tsx - The printed page a project report sits in: the tools above
// it, neon1's letterhead, the report's title, and the footer. The status report and the closeout record
// share it, so both print and read as one family.


import { FileText, Printer } from "lucide-react";
import type { ReactNode } from "react";
import { Wm } from "./Wordmark.tsx";
import "../styles/status-report.css";


/** A date in the project's local calendar, without shifting date-only values */
export const longDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: iso.length === 10 ? "UTC" : undefined });

/** A short date used beside a line of a report */
export const shortDate = (iso?: string) => iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : undefined;


/** Print and Word above the page; the letterhead, title lines, the report's sections, and the footer in it */
export function ReportFrame({ label, org, title, lines, onDownload, children }: { label: string; org: string; title: string; lines: string[]; onDownload: () => void; children: ReactNode }) {
  return (
    <>
      <div className="sr-tools" aria-label={label}>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => window.print()}><Printer size={15} aria-hidden="true" /> Print</button>
        <button type="button" className="btn btn-primary btn-sm" onClick={onDownload}><FileText size={15} aria-hidden="true" /> Download as Word</button>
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
            <b>{org}</b>
            <h1 id="sr-title">{title}</h1>
            {lines.map((line) => <span key={line}>{line}</span>)}
          </div>
        </header>
        {children}
        <footer className="sr-foot"><span><Wm sans /> · Pradeep Tathineni</span><span>hello@neon1.tech · +1 424-326-3661</span></footer>
      </article>
    </>
  );
}
