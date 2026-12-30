// apps/web/src/components/board.tsx - The workflow board: one column per stage, projects as cards,
// ordered by rank. A card is picked up by holding it, as on Home (half a second, mouse or finger), and the
// slot it will land in shows as a solid outline; the card's "..." menu (Move to), as on the Work board, and Alt with the
// left and right arrows serve keyboards and screen readers.


import { BUILT_IN_WORKFLOWS, CORE, isBench, isClosed, placeIn, type Layer, type Project, type Stage } from "@1neon/domain";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { RowMenu } from "./row-menu.tsx";
import { byRank } from "../lib/hooks.ts";
import { edgePan } from "../lib/edge-pan.ts";
import { projectZoom } from "../lib/zoom.ts";
import { dateLabel, daysLate, daysSince, LAYERS, Standing, stageAge } from "./ui.tsx";


/** A requested move: target stage and the ranks of the neighbours it lands between */
export interface MoveRequest {
  project: Project;
  stageId: string;
  after?: string;
  before?: string;
}


/** Keep visible stages in phase order and count only cards in those stages */
export function groupBoardStages(stages: readonly Pick<Stage, "id" | "name" | "layer" | "hidden" | "exit" | "wipLimit">[], projects: readonly Pick<Project, "stageId">[], phaseFilter?: Layer) {
  const visible = stages.filter((s) => !s.hidden || projects.some((p) => p.stageId === s.id));
  return LAYERS
    .filter((layer) => !phaseFilter || layer === phaseFilter)
    .map((layer) => {
      const grouped = visible.filter((s) => s.layer === layer);
      const ids = new Set(grouped.map((s) => s.id));
      return { layer, stages: grouped, count: projects.filter((p) => ids.has(p.stageId)).length };
    })
    .filter((group) => group.stages.length > 0);
}


/** How a board with more than one workflow shows: every card under its NEON phase, or each workflow's own lanes */
export type BoardBy = "phases" | "lanes";

/** The four phases as lanes, with Closed (Core's lanes), and each project placed in its phase */
export const PHASE_LANES: Stage[] = BUILT_IN_WORKFLOWS.find((w) => w.id === CORE)!.stages;
export const inPhases = <P extends Project>(projects: P[], laneOf: (p: P) => Stage | undefined): P[] => projects.map((p) => ({ ...p, stageId: placeIn(PHASE_LANES, laneOf(p)).id }));


// Each board's scroll place at 100%, by its name, for this visit to the portal
const PLACE = new Map<string, { x: number; y: number }>();

// The page's scroller: the body when the shell says so, else the document
const pageEl = () => (document.documentElement.classList.contains("body-scrolls") ? document.body : (document.scrollingElement ?? document.documentElement));
const pageTop = () => pageEl().scrollTop;

// Bring the first column that has cards to the board's left edge
const toCards = (el: HTMLElement) => {
  const col = el.querySelector(".col:not(.empty)");
  if (col) el.scrollLeft += col.getBoundingClientRect().left - el.getBoundingClientRect().left;
};

/** The board. Without `onMove` it's read only (viewers and the All clients view) */
export function Board({
  stages,
  projects,
  hrefFor,
  onMove,
  orgName,
  note,
  waits,
  phaseFilter,
  place,
}: {
  stages: Stage[];
  projects: Project[];
  hrefFor: (p: Project) => string;
  onMove?: (m: MoveRequest) => void;
  orgName?: (p: Project) => string | undefined;
  /** Whose move an open project is, in the list's own words, so the board says what the list says */
  waits?: (p: Project) => ReactNode;
  /** One quiet line under a card's name, such as what the client calls its lane */
  note?: (p: Project) => string | undefined;
  phaseFilter?: Layer;
  /** Names this board's place in the page, to keep where it was scrolled to */
  place: string;
}) {
  // The card held, how far it has moved, and the slot under the pointer (column, index, height)
  const [dragging, setDragging] = useState<string>();
  const [over, setOver] = useState<string>();
  const [slot, setSlot] = useState<{ stageId: string; index: number; h: number }>();
  const [shift, setShift] = useState({ x: 0, y: 0 });
  // moved: the pointer has carried the card somewhere since pickup; until then the board stays put under it, or a long
  // press near an edge would slide other lanes under the card and drop the project into one of them.
  // scroll: where the board and the page stood at pickup, so the card stays under the pointer as they move; max: the board's end then
  const held = useRef<{ id: string; x: number; y: number; h: number; board: HTMLElement; mouse: boolean; moved: boolean; at: { x: number; y: number }; scroll: { left: number; top: number }; max: { x: number; y: number } } | null>(null);
  const pending = useRef<{ id: string; x: number; y: number; timer: number } | null>(null);
  // A drop is not also a click on the card's link
  const justDropped = useRef(0);
  // Cards in one column, in rank order
  const byStage = (sid: string) => projects.filter((p) => p.stageId === sid).sort(byRank);
  // Hidden stages drop off the board, except while projects are still in them, so no project goes missing
  const groups = groupBoardStages(stages, projects, phaseFilter);
  const shown = groups.flatMap((g) => g.stages);
  const board = useRef<HTMLDivElement>(null);
  // The latest follow of the held card, for the edge pan to call as the board moves under a still pointer
  const follow = useRef(() => {});
  const join = useCallback((el: HTMLDivElement) => {
    board.current = el;
    const leave = projectZoom.join(el);
    const stop = edgePan(el, { dragging: () => Boolean(held.current?.mouse && held.current.moved && held.current.board === el), limit: () => held.current?.max, onPan: () => flushSync(follow.current) });
    return () => { stop(); leave(); board.current = null; };
  }, []);
  // Where the board was left, kept for this page while the portal stays open, so Back returns to the same place
  useLayoutEffect(() => {
    const el = board.current;
    if (!el) return;
    const kept = PLACE.get(place);
    if (kept) { el.scrollLeft = kept.x * projectZoom.get(); el.scrollTop = kept.y * projectZoom.get(); }
    // A phone shows a column and a bit of the next: open on the first column that has cards, not on empty strips
    else if (el.scrollWidth > el.clientWidth) toCards(el);
    const keep = () => PLACE.set(place, { x: el.scrollLeft / projectZoom.get(), y: el.scrollTop / projectZoom.get() });
    el.addEventListener("scrollend", keep);
    el.addEventListener("scroll", keep, { passive: true });
    return () => { el.removeEventListener("scrollend", keep); el.removeEventListener("scroll", keep); };
  }, [place]);
  // A filter can leave every card it kept off screen. Only then does the board move, to the first of them
  const kept = projects.map((p) => p.id).join() + (phaseFilter ?? "");
  const last = useRef(kept);
  useLayoutEffect(() => {
    const el = board.current;
    if (!el || last.current === kept) return;
    last.current = kept;
    const box = el.getBoundingClientRect();
    const seen = [...el.querySelectorAll(".pcard")].some((c) => { const r = c.getBoundingClientRect(); return Math.min(r.right, box.right) - Math.max(r.left, box.left) > r.width / 2 && r.top < box.bottom && r.bottom > box.top; });
    if (!seen) { toCards(el); el.scrollTop = 0; }
  }, [kept]);

  // A card moved from the keyboard or its menu lands in another column and is drawn again there, so it takes its focus back
  const back = useRef<{ id: string; until: number } | undefined>(undefined);
  useEffect(() => {
    const b = back.current;
    if (!b) return;
    if (Date.now() > b.until) { back.current = undefined; return; }
    if (document.activeElement && document.activeElement !== document.body) return;
    document.querySelector<HTMLElement>(`.pcard[data-id="${b.id}"] a.name`)?.focus();
  }, [projects]);
  // The same moves as dragging. Up and down reorder within the column (AP-06); another stage takes the card at its end
  const shiftTo = (p: Project, from: string, to: string) => {
    if (!onMove) return;
    back.current = { id: p.id, until: Date.now() + 2000 };
    if (to === "__up" || to === "__down") {
      const rest = byStage(from).filter((x) => x.id !== p.id);
      const idx = byStage(from).findIndex((x) => x.id === p.id) + (to === "__up" ? -1 : 1);
      onMove({ project: p, stageId: from, after: rest[idx - 1]?.rank, before: rest[idx]?.rank });
      return;
    }
    onMove({ project: p, stageId: to, after: byStage(to).filter((x) => x.id !== p.id).at(-1)?.rank });
  };
  // The lanes a card may go to: every shown one but its own
  const lanes = stages.filter((x) => !x.hidden);
  const menuFor = (p: Project, s: Stage, cards: Project[]) => {
    const at = cards.findIndex((x) => x.id === p.id);
    return [
      ...(at > 0 ? [{ label: `Up one in ${s.name}`, run: () => shiftTo(p, s.id, "__up") }] : []),
      ...(at < cards.length - 1 ? [{ label: `Down one in ${s.name}`, run: () => shiftTo(p, s.id, "__down") }] : []),
      ...lanes.filter((x) => x.id !== s.id).map((x) => ({ label: `Move to ${x.name}`, run: () => shiftTo(p, s.id, x.id) })),
    ];
  };
  // Alt with the left or right arrow moves the focused card to the nearest shown lane that way
  const nudge = (e: React.KeyboardEvent, p: Project, s: Stage) => {
    if (!onMove || !e.altKey || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    const order = groups.flatMap((g) => g.stages);
    const to = order[order.findIndex((x) => x.id === s.id) + (e.key === "ArrowLeft" ? -1 : 1)];
    e.preventDefault();
    if (to) shiftTo(p, s.id, to.id);
  };

  // Drop at `idx` among the column's other cards; a drop onto the card's own place is ignored
  const drop = (id: string, stageId: string, idx: number) => {
    const p = projects.find((x) => x.id === id);
    if (!p || !onMove) return;
    const list = byStage(stageId).filter((x) => x.id !== p.id);
    if (p.stageId === stageId && byStage(stageId).findIndex((x) => x.id === p.id) === idx) return;
    onMove({ project: p, stageId, after: list[idx - 1]?.rank, before: list[idx]?.rank });
  };

  // Where the pointer would drop: the column under it, and the first other card whose middle is below it
  const slotAt = (x: number, y: number, id: string) => {
    const col = document.elementsFromPoint(x, y).find((e): e is HTMLElement => e instanceof HTMLElement && Boolean(e.dataset.stage));
    if (!col) return undefined;
    const others = [...col.querySelectorAll<HTMLElement>(".pcard[data-id]")].filter((c) => c.dataset.id !== id);
    const index = others.findIndex((c) => { const r = c.getBoundingClientRect(); return y < r.top + r.height / 2; });
    return { stageId: col.dataset.stage!, index: index < 0 ? others.length : index };
  };

  const press = (e: React.PointerEvent, id: string) => {
    // A second finger is a pinch, not a hold
    if (!e.isPrimary) { if (pending.current) clearTimeout(pending.current.timer); pending.current = null; return; }
    if (!onMove || e.button !== 0 || (e.target as HTMLElement).closest(".row-menu")) return;
    const card = e.currentTarget as HTMLElement;
    const p = { id, x: e.clientX, y: e.clientY, timer: 0 };
    const mouse = e.pointerType === "mouse";
    p.timer = window.setTimeout(() => {
      pending.current = null;
      const el = card.closest<HTMLElement>(".board")!;
      held.current = { id, x: p.x, y: p.y, h: card.offsetHeight, board: el, mouse, moved: false, at: { x: p.x, y: p.y }, scroll: { left: el.scrollLeft, top: el.scrollTop + pageTop() }, max: { x: el.scrollWidth - el.clientWidth, y: el.scrollHeight - el.clientHeight } };
      setDragging(id);
      setShift({ x: 0, y: 0 });
      const s0 = slotAt(p.x, p.y, id);
      if (s0) setSlot({ ...s0, h: card.offsetHeight });
      navigator.vibrate?.(8);
    }, 500);
    pending.current = p;
  };

  // Moving and letting go are followed on the window; until the hold starts, moving is scrolling
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const p = pending.current;
      if (p) {
        if (Math.hypot(e.clientX - p.x, e.clientY - p.y) > 8) { clearTimeout(p.timer); pending.current = null; }
        return;
      }
      const h = held.current;
      if (!h) return;
      h.at = { x: e.clientX, y: e.clientY };
      if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) h.moved = true;
      // A finger or pen near an edge moves the page or the board a step as it moves; a mouse is panned by lib/edge-pan.ts
      if (!h.mouse) {
        const sc = pageEl(), board = h.board, r = board.getBoundingClientRect();
        if (e.clientY > innerHeight - 56) sc.scrollTop += 12; else if (e.clientY < 110) sc.scrollTop -= 12;
        if (e.clientX > r.right - 40) board.scrollLeft += 14; else if (e.clientX < r.left + 40) board.scrollLeft -= 14;
        // On a phone the board pans both ways inside itself, so near its top or bottom it scrolls too
        if (board.scrollHeight > board.clientHeight) { if (e.clientY > r.bottom - 40) board.scrollTop += 12; else if (e.clientY < r.top + 40) board.scrollTop -= 12; }
      }
      follow.current();
    };
    // The held card and its slot, where the pointer is now
    follow.current = () => {
      const h = held.current;
      if (!h) return;
      setShift({ x: h.at.x - h.x + h.board.scrollLeft - h.scroll.left, y: h.at.y - h.y + h.board.scrollTop + pageTop() - h.scroll.top });
      const s1 = slotAt(h.at.x, h.at.y, h.id);
      setSlot(s1 ? { ...s1, h: h.h } : undefined);
      setOver(s1?.stageId);
    };
    const up = (e: PointerEvent) => {
      const p = pending.current;
      if (p) { clearTimeout(p.timer); pending.current = null; }
      const h = held.current;
      if (!h) return;
      held.current = null;
      const s1 = slotAt(e.clientX, e.clientY, h.id);
      setDragging(undefined); setOver(undefined); setSlot(undefined); setShift({ x: 0, y: 0 });
      justDropped.current = Date.now();
      if (s1 && e.type === "pointerup") drop(h.id, s1.stageId, s1.index);
    };
    // A held finger must not scroll the page instead
    const stop = (e: TouchEvent) => { if (held.current) e.preventDefault(); };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    addEventListener("touchmove", stop, { passive: false });
    return () => { removeEventListener("pointermove", move); removeEventListener("pointerup", up); removeEventListener("pointercancel", up); removeEventListener("touchmove", stop); };
  });

  // The landing slot, drawn where the card would go
  const ghost = (stageId: string, index: number) => (slot && slot.stageId === stageId && slot.index === index ? <div className="pcard-slot" aria-hidden="true" style={{ height: slot.h }} /> : null);

  return (
    <>
    {/* One row of stages in workflow order; the phase a stage belongs to stays out of sight */}
    <h2 className="sr">Lanes</h2>
    <div ref={join} className={`board${dragging ? " holding" : ""}`}>
    <div className="board-in" role="list" aria-label="Lanes" style={{ gridTemplateColumns: shown.map((s) => (byStage(s.id).length ? "var(--board-col)" : "var(--sp-7)")).join(" ") }}>
            {shown.map((s) => {
        const cards = byStage(s.id);
        // Work-in-progress limits are advice: the count turns amber, nothing is blocked
        // Work in progress counts only projects still running: an ended one waits to be moved, it takes no capacity
        const active = cards.filter((p) => !p.ended).length;
        const overLimit = s.wipLimit !== undefined && active > s.wipLimit;
        // The column's cards other than the one held, which is where the slot's index counts
        const rest = cards.filter((x) => x.id !== dragging);
        return (
          <div
            key={s.id}
            role="listitem"
            data-tour="board-column"
            className={`col${cards.length || slot?.stageId === s.id ? "" : " empty"}${over === s.id ? " over" : ""}`}
            data-stage={s.id}
            aria-label={`${s.name}, ${cards.length} ${cards.length === 1 ? "project" : "projects"}`}
            title={cards.length ? undefined : `${s.name}: no projects${s.exit ? `. Move on when: ${s.exit}` : ""}`}
          >
            {/* Column header: name and count against its limit */}
            <header>
              <h3><span className="nm">{s.name}</span></h3>
              <span className={`n${overLimit ? " over" : ""}`}>{s.wipLimit ? `${active} · limit ${s.wipLimit}` : cards.length}</span>
            </header>
            {/* Always there, so every column has the same head rows to share */}
            <div className="exit">{s.exit && `Move on when: ${s.exit}`}</div>
            {/* Cards are held to move when the board is editable; the held one follows the pointer */}
            <div className="cards">
            {cards.map((p) => (
              <div key={p.id} className="pcard-at">
              {p.id !== dragging && ghost(s.id, rest.indexOf(p))}
              <article
                data-tour="board-card"
                data-id={p.id}
                className={`pcard${dragging === p.id ? " dragging" : ""}${onMove ? " movable" : ""}`}
                // `translate`, not `transform`: the lift's scale would stretch the distance, and a far move would leave the pointer behind
                style={dragging === p.id ? { translate: `${shift.x / projectZoom.get()}px ${shift.y / projectZoom.get()}px` } : undefined}
                onPointerDown={(e) => press(e, p.id)}
                onContextMenu={(e) => { if (onMove) e.preventDefault(); }}
                // Or Firefox drags the card's link as its own, which cancels the held card
                onDragStart={(e) => { if (onMove) e.preventDefault(); }}
                onKeyDown={(e) => nudge(e, p, s)}
                onClickCapture={(e) => { if (Date.now() - justDropped.current < 400) { e.preventDefault(); e.stopPropagation(); } }}
              >
                {/* Project key, its organization on All clients, name, then where it stands: health and days in
                    stage while open; for a closed or ended project, that it's closed or ended and when, never a health or an age */}
                <div className="k">
                  <span>{p.key}</span>
                  {orgName?.(p) && <span className="tag client">{orgName(p)}</span>}
                  {isBench(p) && <span className="tag">Workbench</span>}
                  {onMove && <RowMenu label={`More for ${p.key}`} actions={menuFor(p, s, cards)} />}
                </div>
                <Link className="name" to={hrefFor(p)}>{p.name}</Link>
                {note?.(p) && <div className="note">{note(p)}</div>}
                {/* Whose move it is, and a target that has passed, ahead of how long it has sat */}
                {!isClosed(stages, s.id) && !p.ended && <div className="meta">
                  {waits?.(p)}
                  {daysLate(p.targetDate, false) > 0 && <span className="due-late">Target {dateLabel(p.targetDate!)}, {daysLate(p.targetDate, false)}d late</span>}
                </div>}
                {/* The column already names the lane, so the card says only how long */}
                <div className="meta">
                  <Standing health={p.health} closed={isClosed(stages, s.id)} since={p.stageEnteredAt} ended={p.ended} />
                  {!isClosed(stages, s.id) && !p.ended && <span title={`Time in ${s.name}`}>{stageAge(p.stageEnteredAt)}{daysSince(p.stageEnteredAt) > 0 && " in lane"}</span>}
                </div>
              </article>
              </div>
            ))}
            {ghost(s.id, rest.length)}
            {cards.length === 0 && slot?.stageId !== s.id && <p className="muted small none" style={{ padding: "var(--sp-1)" }}>No projects here.</p>}
            </div>
          </div>
        );
            })}
    </div>
    </div>
    </>
  );
}
