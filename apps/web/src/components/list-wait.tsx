// apps/web/src/components/list-wait.tsx - What a list of projects shows while its read answers: the table's own head and a few
// still, pale rows built from the same parts as a real row, so each is its real height and nothing moves when the list arrives.
// No shimmer, as Home's wait (home-wait.tsx). Aria-busy tells a screen reader it is loading; the empty rows stay out of its way.


// Varied bar widths so the pale rows don't look like a grid
const WIDTHS = ["62%", "48%", "70%", "55%", "66%", "44%"];

/** The head's column names and `rows` pale rows; `all` is the All clients table, which has no menu column */
export function ListWait({ heads, all, rows = 6 }: { heads: string[]; all?: boolean; rows?: number }) {
  return (
    <div className={`ptable wait${all ? " all" : ""}`} role="table" aria-busy="true" aria-label="Loading projects">
      <div className="ptr head" role="row">
        {heads.map((h) => <span key={h} role="columnheader">{h}</span>)}
        {!all && <span role="columnheader"><span className="sr">Actions</span></span>}
      </div>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="ptr" role="row" aria-hidden="true">
          <span role="cell"><span className="s">&nbsp;</span><span className="t"><i className="wait-bar" style={{ width: WIDTHS[i % WIDTHS.length] }} /></span></span>
          <span className="ptr-facts">{heads.slice(1).map((h, j) => <span key={h} role="cell"><i className="wait-bar" style={{ width: `calc(${WIDTHS[(i + j + 1) % WIDTHS.length]} * .7)` }} /></span>)}</span>
          {!all && <span className="ptr-more" role="cell" />}
        </div>
      ))}
    </div>
  );
}
