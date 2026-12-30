// apps/web/src/plan/dates-held.tsx - Have the dates held? On a project's Overview: the finish and each deliverable on a line drawn to
// scale, from its date when the work was approved to its date now, with who moved it. The rules are in packages/domain/src/dates-held.ts.


import { FINISH, dayWords, doneWords, heldSpan, heldWords, type DatesHeld as Held, type HeldDate, type Item, type Project } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import type { CSSProperties } from "react";
import { Link } from "react-router";
import { read } from "../lib/reads.ts";
import { useOrg } from "../lib/context.ts";
import "./dates-held.css";


const SHOWN = 6;
const time = (day: string) => Date.parse(`${day}T00:00:00Z`);
// The year only where it isn't this one
const short = (day: string, today: string) => dayWords(day).replace(`, ${today.slice(0, 4)}`, "");

function sentence(h: Held, today: string) {
  const n = h.of;
  const since = h.approved ? `since the work was approved on ${short(h.from, today)}` : `since ${short(h.from, today)}`;
  if (!n) return null;
  if (h.held === n) return n === 1 ? <>The date has held {since}.</> : <>All <b>{n}</b> dates have held {since}.</>;
  if (n === 1) return <>The date hasn't held {since}.</>;
  return <><b>{h.held} of {n}</b> dates {h.held === 1 ? "has" : "have"} held {since}.</>;
}

/** What happened to one date, in words: how far it moved or that it was done, then who moved it last */
function story(d: HeldDate, today: string) {
  const last = d.moves.at(-1);
  const what = [doneWords(d) ?? heldWords(d), d.late ? `${d.late} ${d.late === 1 ? "day" : "days"} past due` : ""].filter(Boolean).join(", ");
  if (!last || d.unsure) return what;
  return `${what}. ${d.moves.length > 1 ? `Moved ${d.moves.length === 2 ? "twice" : `${d.moves.length} times`}, last on` : "Moved"} ${short(last.on, today)}${last.by ? ` by ${last.by}` : ""}`;
}

export function DatesHeld({ project: p, items, today, base }: { project: Project; items: Item[]; today: string; base: string }) {
  const { org } = useOrg();
  // Under "project", so any change to the project reads it again. Kept here, not in lib/work.ts, which every page loads first
  const h = useQuery({ queryKey: ["project", org.id, p.id, "dates"], queryFn: () => read<Held>(`/t/${org.id}/projects/${p.id}/dates`, { dates: "array" }) }).data;
  // Before the work is approved a date is a plan, and there is nothing to hold it to unless it has moved
  if (!h?.dates.length || !(items.some((i) => i.kind === "decision") || h.dates.some((d) => d.moves.length))) return null;
  const span = heldSpan(h, today), wide = time(span.to) - time(span.from);
  const at = (day: string) => (time(day) - time(span.from)) / wide;
  const row = (d: HeldDate) => (
    <li key={d.id}>
      <span className="held-text">
        <span className="held-top"><b>{d.title}</b>
          <span className="held-day">{short(d.now, today)}{d.days !== 0 && <span className="muted">, was {short(d.first, today)}</span>}</span></span>
        <span className="small muted">{story(d, today)}</span>
      </span>
      <span className="held-line" aria-hidden="true" style={{ "--today": at(today) } as CSSProperties}>
        {d.days !== 0 && <><i data-move style={{ "--from": Math.min(at(d.first), at(d.now)), "--to": Math.max(at(d.first), at(d.now)) } as CSSProperties} /><i data-first style={{ "--at": at(d.first) } as CSSProperties} /></>}
        <i data-now style={{ "--at": at(d.now) } as CSSProperties} />
      </span>
    </li>
  );
  const rest = h.dates.slice(SHOWN);
  return (
    <section className="card held" id="card-dates" aria-labelledby="held-h">
      <h2 className="card-h" id="held-h">Have the dates held?</h2>
      {h.of > 0 && <p className="held-sum">{sentence(h, today)}</p>}
      <ul className="held-key small muted" aria-hidden="true"><li><i data-now />Date now</li>{h.dates.some((d) => d.days !== 0) && <li><i data-first />First date</li>}<li><i data-today />Today</li></ul>
      <ul className="held-list">{h.dates.slice(0, SHOWN).map(row)}</ul>
      {rest.length > 0 && <details className="held-more n1-fold n1-more"><summary>{rest.length} more</summary><ul className="held-list">{rest.map(row)}</ul></details>}
      {h.dates.some((d) => d.id !== FINISH) && <Link className="small tap-link" to={`${base}/plan`}>Full plan</Link>}
    </section>
  );
}
