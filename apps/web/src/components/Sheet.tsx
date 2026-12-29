// apps/web/src/components/Sheet.tsx - The one sheet neon1's printed documents are drawn on: the proposal, quote, invoice, status report,
// and closeout record. A letterhead (the approved logo and the kind of document), who it is for, the title, and one muted line; then
// the document's parts; then a quiet line with the address. On paper it also carries a running footer on every page. The look is the
// Knowledge Center's Field Guide (neon1-site docs/design/documents.md): screen and paper are the same sheet.


import { bindNumbers, withUnit } from "../lib/reportText.ts";
import { useEffect, type ReactNode } from "react";
import logo from "../assets/neon1-logo-v6-horizontal.svg?raw";
import { cssText, usePageRule } from "../lib/pagerule.ts";
import "../styles/sheet.css";


/** A date in the project's local calendar, without shifting date-only values */
export const longDate = (iso: string) => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: iso.length === 10 ? "UTC" : undefined });

/** A short date used beside a line of a report */
export const shortDate = (iso?: string) => iso ? new Date(`${iso.slice(0, 10)}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" }) : undefined;

// The site's horizontal logo, as the Knowledge Center's letterhead draws it: its green becomes the sheet's color
const LOGO = logo.replace(/<title>[^<]*<\/title>/, "").replace(/#246F38/gi, "currentColor").replace("<svg ", '<svg role="img" aria-label="neon1" ');

// The corner sweep, drawn from the mark's own geometry: quarter circles that straighten into lines, nested (doc-page.mjs sweep())
const SWEEP = (() => {
  const n = 6, step = 9, h = 96, R = n * step;
  let d = "";
  for (let k = 1; k <= n; k++) d += `M1 ${R - k * step + 1}a${k * step} ${k * step} 0 0 1 ${k * step} ${k * step}V${h}`;
  return { box: `0 0 ${R + 2} ${h}`, d };
})();


/** What the running footer says: the kind and ID over the title, the date over the page of how many */
export interface Foot { kind: string; id?: string; title: string; date: string; note?: string }

// The footer's type: the document's own fonts, which are in the page, so they are embedded in the PDF
const MONO = `500 7.5pt "JetBrains Mono", ui-monospace, Menlo, monospace`;
const WORDS = `italic 600 8.5pt Figtree, "Segoe UI", system-ui, sans-serif`;
const BOX = "vertical-align: top; padding-top: 0.12in;";
// The slogan's type is larger, so it starts 0.75pt higher to stand on the same line
const MID = "vertical-align: top; padding-top: calc(0.12in - 0.75pt);";

/** The page rule for a sheet's pages: Letter, the margins of the Knowledge Center's PDFs, and a footer in the bottom margin */
function pageRule({ kind, id, title, date, note }: Foot) {
  const left = `${kind}${id ? ` ${id}` : ""}${note ? ` · ${note}` : ""}`;
  const name = title.length > 46 ? `${title.slice(0, 45)}…` : title;
  return `size: letter; margin: 0.65in 0.75in 0.85in;
    @bottom-left { content: ${cssText(left)} "\\A" ${cssText(name)}; white-space: pre; width: 33%; font: ${MONO}; color: #59625c; ${BOX} }
    @bottom-center { content: "1 is glad to be of service."; white-space: nowrap; text-align: center; width: 34%; font: ${WORDS}; color: #246F38; ${MID} }
    @bottom-right { content: ${cssText(date)} "\\A" counter(page) " / " counter(pages); white-space: pre; text-align: right; width: 33%; font: ${MONO}; color: #59625c; ${BOX} }`;
}


/**
 * The sheet. `kind` is the word at the top right (Proposal, Quote, Invoice, Credit, Status report, Closeout record); `who` says whom
 * it is for; `amount` sits beside an invoice's title at the same size; `sweep` is the corner mark of the reading documents. `address`
 * puts neon1's address at the end (an invoice keeps it under From instead)
 */
export function Sheet({ kind, who, title, amount, line, sweep = false, foot, address = true, end, className = "", children }: {
  kind: string; who: string; title: string; amount?: ReactNode; line?: ReactNode[][]; sweep?: boolean; foot: Foot; address?: boolean; end?: ReactNode; className?: string; children: ReactNode;
}) {
  usePageRule(pageRule(foot));
  // The footer's faces are only drawn in the page margin, which does not start their download: ask for them while the sheet is open
  useEffect(() => { void document.fonts?.load(`500 8pt "JetBrains Mono"`); void document.fonts?.load(`italic 600 9pt Figtree`); }, []);
  return (
    <article className={`doc-sheet ${className}`.trim()} aria-labelledby="sheet-h1">
      <header className="sh-head">
        <div className="sh-top">
          <span className="sh-logo" dangerouslySetInnerHTML={{ __html: LOGO }} />
          <p className="sh-kind">{kind}</p>
        </div>
        <div className="sh-titles">
          <p className="sh-for">{who}</p>
          <div className="sh-title-row">
            <h1 id="sheet-h1">{bindNumbers(title)}</h1>
            {amount}
          </div>
          {line && <div className="sh-line">{line.map((parts, i) => <p key={i}>{parts.filter(Boolean).map((x, j) => <span key={j}>{x}</span>)}</p>)}</div>}
        </div>
        {sweep && <svg className="sh-sweep" viewBox={SWEEP.box} aria-hidden="true" focusable="false"><path d={SWEEP.d} fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" /></svg>}
      </header>
      {children}
      {(address || end) && (
        <footer className="sh-end">
          {end}
          {address && <p>neon1 LLC · 418 Broadway, Ste R, Albany, NY 12207 · hello@neon1.tech · +1 424-326-3661</p>}
        </footer>
      )}
    </article>
  );
}


/** A row of figures on mist: a value over its label, then a note under the label for the few that have one, so the labels share a line */
export function Figures({ items, label }: { items: { label: string; value: ReactNode; note?: ReactNode }[]; label?: string }) {
  if (!items.length) return null;
  return (
    <dl className="sh-figs" aria-label={label}>
      {items.map((f) => <div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd>{f.note && <dd className="sh-fig-note">{f.note}</dd>}</div>)}
    </dl>
  );
}


/** A part of a document: a heavy ink head, then what it says. Its head never ends a page */
export const Part = ({ title, children, id }: { title: string; children: ReactNode; id?: string }) => (
  <section className="sh-part" aria-labelledby={id}>
    <h2 id={id} className="sh-h2">{title}</h2>
    {children}
  </section>
);

/** A subhead inside a part */
export const Sub = ({ children }: { children: ReactNode }) => <h3 className="sh-sub">{children}</h3>;

/** Points, each marked by one stroke of the mark */
export const Points = ({ children }: { children: ReactNode }) => <ul className="sh-list">{children}</ul>;

/** The mono label above a boxed or mist thing */
export const Label = ({ children }: { children: ReactNode }) => <p className="sh-label">{children}</p>;


/** A list of rows with an optional small line at the right (a date, a person) that drops under the words when the row runs out of room */
export function Rows({ rows }: { rows: { text: ReactNode; meta?: string }[] }) {
  return <ul className="sh-rows">{rows.map((r, i) => <li key={i}><span>{r.text}</span>{r.meta && <small>{r.meta}</small>}</li>)}</ul>;
}


/** A panel in the mist, for what the reader has to do */
export const Panel = ({ children }: { children: ReactNode }) => <div className="sh-panel">{children}</div>;


/** A measure's number with its unit, or a dash */
const figure = withUnit;

/**
 * Measures as an open table: where each started, where it is, its target, and a pair of bars drawn to one scale when the two values
 * compare (both known, in one unit, from zero), as the Field Guide's before and after tables do. A row that cannot compare gets no bars
 */
export function MeasureTable({ rows }: { rows: { title: string; unit: string; baseline?: number; latest?: number; target?: number; reached?: boolean }[] }) {
  const bars = rows.some((m) => m.baseline !== undefined && m.latest !== undefined);
  return (
    <table className="sh-table cards">
      <thead>
        <tr><th>Measure</th><th className="sh-num">Started</th><th className="sh-num">Now</th><th className="sh-num">Target</th>{bars && <th className="sh-pair-head"><span>Started and</span> now</th>}</tr>
      </thead>
      <tbody>
        {rows.map((m) => {
          const comparable = m.baseline !== undefined && m.latest !== undefined && m.baseline >= 0 && m.latest >= 0 && (m.target === undefined || m.target >= 0);
          const top = Math.max(m.baseline ?? 0, m.latest ?? 0, m.target ?? 0) || 1;
          const pct = (n: number) => `${Math.max(2, Math.round((n / top) * 100))}%`;
          return (
            <tr key={m.title}>
              <td data-label="Measure">{m.title}</td>
              <td className="sh-num" data-label="Started">{figure(m.baseline, m.unit)}</td>
              <td className="sh-num" data-label="Now">{figure(m.latest, m.unit)}</td>
              <td className="sh-num" data-label="Target">{m.reached ? <span className="sh-hit">{figure(m.target, m.unit)}, reached</span> : figure(m.target, m.unit)}</td>
              {bars && (
                <td className="sh-pair-cell" data-label="Started and now">
                  {comparable && (
                    <span className="sh-pair" aria-hidden="true">
                      <i className="was" style={{ width: pct(m.baseline!) }} />
                      <i className="now" style={{ width: pct(m.latest!) }} />
                      {m.target !== undefined && <b className="goal" style={{ left: pct(m.target) }} />}
                    </span>
                  )}
                </td>
              )}
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
