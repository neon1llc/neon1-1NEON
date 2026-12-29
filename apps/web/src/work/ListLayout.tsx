// apps/web/src/work/ListLayout.tsx - The list layout: collapsible sections, one row for each item (state,
// title, labels, priority, assignee, due date, deliverable, part, sub-item progress), and a quick add under
// its name. After Linear's grouped issue list and Plane's list layout. Arrow keys move between rows,
// Enter opens one. On a phone a row takes two lines and never scrolls sideways.


import { Ban, Circle, CircleAlert, CircleCheck, CircleDashed, CircleDot } from "lucide-react";
import { useRef, useState, type KeyboardEvent } from "react";
import { Arr, Avatar, dateLabel, daysLate } from "../components/ui.tsx";
import { useOrg } from "../components/Shell.tsx";
import { statusWord } from "../components/ItemPanel.tsx";
import { isFinished, isOverdue, priorityOf, settableStatus, stateRefusal, type Item } from "@1neon/domain";
import type { WorkLayoutProps } from "./types.ts";
import { PRIORITY_WORDS } from "../lib/work.ts";
import { QuickAdd } from "./cards.tsx";
import { LABEL_COLOR } from "./Labels.tsx";
import { useArchive } from "./Archive.tsx";
import { triageLine } from "./Triage.tsx";
import { DoneFold, keepRowFocus } from "./DoneFold.tsx";
import { addIn, nestedIds } from "./viewState.ts";


// The icon for each state; a status with none of its own reads as an open circle
const ICONS = { backlog: CircleDashed, open: Circle, doing: CircleDot, blocked: CircleAlert, done: CircleCheck, cancelled: Ban } as const;

// Plain work statuses toggle; an unusual one (a purchase's) is left to the item's panel
const isPlannableStatus = (s: string) => s in ICONS;

// Priority in words (lib/work.ts holds them, for the panel too); "none" shows nothing
export { PRIORITY_WORDS };


/** A put-away row's way back, for neon1 */
function Unarchive({ item, pid }: { item: Item; pid: string }) {
  const { org } = useOrg();
  const { restore } = useArchive(org.id, pid);
  return <button type="button" className="btn btn-ghost btn-sm" aria-label={`Unarchive ${item.title}`} onClick={() => void restore(item)}>Unarchive</button>;
}


/** One item as a row */
function Row({ item, p, child }: { item: Item; p: WorkLayoutProps; child: boolean }) {
  const { view, rollups, today, labelsById, membersById, deliverablesById, partsById } = p;
  const shows = (k: (typeof view.props)[number]) => view.props.includes(k);
  const closed = isFinished(item.status);
  const late = isOverdue(item, today) ? daysLate(item.dueDate, false, today) : 0;
  const Icon = ICONS[item.status as keyof typeof ICONS] ?? Circle;
  const owner = item.assigneeId ? membersById.get(item.assigneeId) : undefined;
  const labels = (item.labelIds ?? []).map((id) => labelsById.get(id)).filter((l) => l !== undefined);
  const roll = rollups.get(item.id);
  const prio = priorityOf(item);
  const deliverable = item.deliverableId ? deliverablesById.get(item.deliverableId) : undefined;
  const part = item.partId ? partsById.get(item.partId) : undefined;
  // Done and to do toggle on the icon, for anyone who may change work
  // A request's decision, as the person who asked reads it
  const decision = triageLine(item, p.items, today);
  const toggle = p.editable && !item.archivedAt && settableStatus(item.kind, "done") && settableStatus(item.kind, "open") && isPlannableStatus(item.status) && !stateRefusal(item);
  // One press at a time, and a second press goes on the version the first one made
  const [sending, setSending] = useState(false);
  const made = useRef(0);
  const flip = async () => {
    setSending(true);
    made.current = (await p.patch({ ...item, version: Math.max(item.version, made.current) }, { status: item.status === "done" ? "open" : "done" })) ?? made.current;
    setSending(false);
  };
  return (
    <li ref={keepRowFocus} className={`wk-row${closed ? " is-done" : ""}${child ? " is-child" : ""}${item.archivedAt ? " is-archived" : ""}`} data-state={item.status}>
      {shows("status") && (toggle
        ? <button type="button" className="wk-state" aria-label={item.status === "done" ? `Reopen ${item.title}` : `Mark done: ${item.title}`} disabled={sending} onClick={() => void flip()}><Icon size={16} aria-hidden="true" /></button>
        : <span className="wk-state" title={statusWord(item.kind, item.status)}><Icon size={16} aria-hidden="true" /><span className="sr">{statusWord(item.kind, item.status)}</span></span>)}
      <span className="wk-main">
        <button data-content="" type="button" className="item-open wk-title" data-wk-row onClick={() => p.onOpen(item)}>{item.title}</button>
        {item.archivedAt && <span className="tag">Archived</span>}
        {item.archivedAt && p.operator && <Unarchive item={item} pid={p.project.id} />}
        {decision && <span className="tag pl-decision" title={decision}>{decision}</span>}
        {shows("kind") && item.kind !== "task" && <span className="tag">{p.kindLabel(item.kind)}</span>}
        {shows("labels") && labels.length > 0 && (
          <span className="wk-labels">{labels.map((l) => <span key={l.id} className="wk-label"><i style={{ background: LABEL_COLOR[l.color] }} aria-hidden="true" />{l.name}</span>)}</span>
        )}
      </span>
      <span className="wk-meta">
        {shows("progress") && <span className="small muted wk-c wk-c-prog" title={roll?.percent !== undefined ? "Sub-items done" : undefined}>{roll?.percent !== undefined && `${roll.done}/${roll.total}`}</span>}
        {shows("deliverable") && <span className="small muted wk-c wk-c-deliv" title={deliverable?.name}>{deliverable?.name}</span>}
        {shows("part") && <span className="small muted wk-c wk-c-part" title={part?.name}>{part?.name}</span>}
        {shows("priority") && <span className={`small wk-c wk-c-prio${prio !== "none" ? ` wk-prio wk-prio-${prio}` : ""}`}>{prio !== "none" && PRIORITY_WORDS[prio]}</span>}
        {shows("due") && <span className={`small wk-c wk-c-due ${late ? "due-late" : "muted"}`}>{item.dueDate && <>{dateLabel(item.dueDate)}{late > 0 && ` · ${late}d late`}</>}</span>}
        {shows("assignee") && <span className="wk-c wk-c-who">{owner && <Avatar id={owner.userId} name={owner.name || owner.email} size={24} />}</span>}
      </span>
    </li>
  );
}


/** Grouped, collapsible rows. A section folds to its title and count */
export function ListLayout(p: WorkLayoutProps) {
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const root = useRef<HTMLDivElement>(null);
  const grouped = p.view.group !== "none";
  // Quick adds are neon1's, and a kind's section can't say what to make
  const mayAdd = p.editable && p.operator && p.view.group !== "kind";

  // Arrows move between rows; Home and End go to the first and last
  const move = (e: KeyboardEvent) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key) || !(e.target as HTMLElement).matches("[data-wk-row]")) return;
    const rows = [...root.current!.querySelectorAll<HTMLElement>("[data-wk-row]")];
    const at = rows.indexOf(e.target as HTMLElement);
    const to = e.key === "Home" ? 0 : e.key === "End" ? rows.length - 1 : at + (e.key === "ArrowDown" ? 1 : -1);
    if (rows[to]) { e.preventDefault(); rows[to]!.focus(); }
  };

  if (!p.groups.some((g) => g.items.length) && !mayAdd) return <p className="helper wk-empty">Nothing here.</p>;
  return (
    <div className="wk-list" ref={root} onKeyDown={move}>
      {p.groups.map((g) => {
        const finished = !grouped && g.key === "finished";
        const shut = finished ? !p.fold.open : folded.has(g.key);
        const nested = nestedIds(g.items);
        if (!finished && !mayAdd && !grouped && !g.items.length) return null;
        return (
          <section key={g.key} className="wk-group" aria-label={grouped ? g.label : undefined}>
            {finished && <h2 className="section-h wk-group-h"><DoneFold count={g.items.length} fold={p.fold} /></h2>}
            {grouped && (
              <h2 className="section-h wk-group-h">
                <button type="button" aria-expanded={!shut} onClick={() => setFolded(new Set(shut ? [...folded].filter((k) => k !== g.key) : [...folded, g.key]))}>
                  <Arr dir={shut ? "right" : "down"} />{g.label} <small>{g.items.length}</small>
                </button>
              </h2>
            )}
            {!shut && (
              <>
                {mayAdd && !finished && <QuickAdd label={grouped ? `Add to ${g.label}` : "Add a task"} onAdd={(title) => p.add(title, addIn(p.view.group, g.key))} />}
                {g.items.length > 0 && <ul className="wk-rows">{g.items.map((i) => <Row key={i.id} item={i} p={p} child={nested.has(i.id)} />)}</ul>}
              </>
            )}
          </section>
        );
      })}
    </div>
  );
}
