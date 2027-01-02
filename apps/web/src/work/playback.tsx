// apps/web/src/work/playback.tsx - Play it back: a date line under a project's board. Dragging it redraws the board as
// it stood at the end of that day, read from the activity record (domain playback.ts); Play moves the day forward by
// itself. After tldraw's timeline scrubber (one slider, a counter, dated differences) and Linear's project graphs (marks
// where something happened). The board is read-only while a past day shows. One slider: arrows move a day, Page keys a week.
// On a phone it is the day, the slider, and one line of what changed, about a quarter of the screen; Play stays on computers,
// where the whole board is in view to watch.


import { boardOn, longDay, onDay, plusDays, nothingToPlay, type Layer, type MomentKind, type Playback, type Stage } from "@1neon/domain";
import { ChevronUp, Pause, Play, SkipBack, SkipForward } from "lucide-react";
import { flushSync } from "react-dom";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore, type CSSProperties } from "react";
import { isPhone, phone } from "../components/filter-bar.tsx";
import { layerName } from "../components/ui.tsx";
import { canSlide, lessMotion } from "../lib/motion.ts";
import "./playback.css";


// CSS variables as a style, as the timeline sets its places
const vars = (v: Record<string, number | string>) => v as unknown as CSSProperties;


// A week in three seconds, as the brief asks: "a few seconds a week"
const DAY_MS = 430;
// With less motion asked for, the line steps a week at a time and nothing slides
const WEEK_MS = 2400;
const KIND: Record<MomentKind, string> = { decision: "Decision", approval: "Approval", delivery: "Delivery", date: "Date moved", phase: "Phase" };

const root = () => document.documentElement;
const boardCards = () => document.querySelectorAll<HTMLElement>(".wk-bd [data-card]");
const scrolled = () => scrollY || document.body.scrollTop;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/** "about 40 seconds", "about 2 minutes" */
function lengthWords(ms: number) {
  const s = Math.max(5, Math.round(ms / 5000) * 5);
  if (s < 90) return `about ${s} seconds`;
  const m = Math.round(s / 60);
  return `about ${m} minutes`;
}

/** The view's reach to the window's bottom goes as the line does, so the page moves up once and smoothly */
function giveBack(wk: HTMLElement) {
  const from = wk.offsetHeight, css = getComputedStyle(wk);
  wk.style.minHeight = "";
  // No height: the whole page went with the line. With less motion the length is nothing, so it is there at once
  if (from) wk.animate({ minHeight: [`${from}px`, `${wk.offsetHeight}px`] }, { duration: parseFloat(css.getPropertyValue("--t-base")) * 850, easing: css.getPropertyValue("--ease") });
}

/** The line's phases: one stretch for each lane the project stood in, as a share of the whole line */
function stretches(pb: Playback, lanes: readonly Stage[]) {
  const total = Math.max(1, daysBetween(pb.from, pb.to));
  const layerOf = (id: string): Layer => lanes.find((s) => s.id === id)?.layer ?? "needs";
  const marks = [{ day: pb.from, stageId: boardOn(pb, pb.from).stageId }, ...pb.lanes.filter((l) => l.day > pb.from && l.day <= pb.to)];
  const out: { layer: Layer; from: number; to: number }[] = [];
  marks.forEach((m, n) => {
    const from = daysBetween(pb.from, m.day) / total, to = daysBetween(pb.from, marks[n + 1]?.day ?? pb.to) / total, layer = layerOf(m.stageId);
    const last = out.at(-1);
    if (last?.layer === layer) last.to = to;
    else if (to > from) out.push({ layer, from, to });
  });
  return out;
}

/**
 * The date line. `day` is the day shown (the last day is today), `go` shows another, `close` returns to today's board.
 * `names` gives each card's title today, for the day's list
 */
export function DateLine({ pb, day, go, close, lanes, names }: { pb: Playback; day: string; go: (day: string) => void; close: () => void; lanes: readonly Stage[]; names: ReadonlyMap<string, string> }) {
  const total = daysBetween(pb.from, pb.to), at = daysBetween(pb.from, day);
  const [playing, setPlaying] = useState(false);
  const slider = useRef<HTMLInputElement>(null);
  const here = useRef(day);
  here.current = day;
  const board = useMemo(() => boardOn(pb, day), [pb, day]);
  const today = useMemo(() => onDay(pb, day), [pb, day]);
  const bands = useMemo(() => stretches(pb, lanes), [pb, lanes]);
  const momentDays = useMemo(() => [...new Set(pb.moments.map((m) => m.day))].sort(), [pb]);
  const lane = lanes.find((s) => s.id === board.stageId);
  const calm = lessMotion();
  const length = lengthWords(calm ? Math.ceil(total / 7) * WEEK_MS : total * DAY_MS);

  // One day to the next: while playing, the cards that changed slide to their new place
  const show = useCallback((next: string, slide: boolean) => {
    const to = next < pb.from ? pb.from : next > pb.to ? pb.to : next;
    if (to === here.current) return;
    const moved = slide && canSlide() ? new Set(onDay(pb, to).steps.map((s) => s.id)) : undefined;
    if (!moved?.size) return go(to);
    const name = () => boardCards().forEach((el) => { el.style.viewTransitionName = moved.has(el.dataset.card ?? "") ? `pb-${el.dataset.card}` : ""; });
    name();
    root().dataset.fade = "";
    const t = document.startViewTransition(() => { flushSync(() => go(to)); name(); });
    const done = () => { delete root().dataset.fade; boardCards().forEach((el) => { el.style.viewTransitionName = ""; }); };
    t.finished.then(done, done);
  }, [pb, go]);

  // Play: forward a day at a time (a week with less motion) until today, Escape, or any press
  useEffect(() => {
    if (!playing) return;
    const tick = window.setInterval(() => {
      if (here.current >= pb.to) return setPlaying(false);
      show(plusDays(here.current, calm ? 7 : 1), !calm);
    }, calm ? WEEK_MS : DAY_MS);
    const stop = (e: Event) => { if (!(e.target as HTMLElement | null)?.closest?.(".pb-play")) setPlaying(false); };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.stopPropagation(); setPlaying(false); } else stop(e); };
    document.addEventListener("pointerdown", stop, true);
    document.addEventListener("keydown", key, true);
    return () => { window.clearInterval(tick); document.removeEventListener("pointerdown", stop, true); document.removeEventListener("keydown", key, true); };
  }, [playing, pb, show, calm]);

  // Its height, for whatever floats at the window's bottom to stand clear of it
  const dock = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = dock.current, wk = el?.parentElement;
    if (!wk) return;
    const fit = () => {
      // In a short window, or where larger text pushes the bar over the board down to it, the line scrolls with the page
      // instead of covering them. The list a phone opens on a tap doesn't count: the line mustn't move from under the finger
      const list = isPhone() ? el.querySelector<HTMLElement>(".pb-day")?.offsetHeight ?? 0 : 0, line = el.offsetHeight - list, css = getComputedStyle(root());
      const bar = wk.querySelector(".wk-bar")?.getBoundingClientRect().bottom ?? 0, big = ["--ctl-user", "--content-user"].some((k) => Number(css.getPropertyValue(k)) > 1.2);
      const tall = line > innerHeight * 0.4 || (big && bar + scrolled() + el.offsetHeight + (document.querySelector<HTMLElement>(".tabbar")?.offsetHeight ?? 0) > innerHeight);
      el.toggleAttribute("data-tall", tall);
      root().style.setProperty("--pb-h", tall ? "0px" : `${el.offsetHeight}px`);
    };
    const seen = new ResizeObserver(fit);
    seen.observe(el);
    // The line keeps its place while the board above it grows and shrinks from day to day: the Work view reaches the
    // window's bottom, so the line stands there on a short day as it does on a long one
    const reach = () => {
      wk.style.minHeight = "";
      const top = wk.getBoundingClientRect().top + scrolled();
      // Below the window's end this is less than nothing, which the browser leaves out
      wk.style.minHeight = `${innerHeight - top}px`;
    };
    const turn = () => { reach(); fit(); };
    // Fitted at once, not on the observer's first word: until then the line could stand over the filters in a short window
    turn();
    window.addEventListener("resize", turn);
    return () => { seen.disconnect(); root().style.removeProperty("--pb-h"); window.removeEventListener("resize", turn); giveBack(wk); };
  }, []);

  const play = () => {
    if (playing) return setPlaying(false);
    // From the end, it starts over
    if (day >= pb.to) go(pb.from);
    setPlaying(true);
  };
  const earlier = momentDays.filter((d) => d < day).at(-1), later = momentDays.find((d) => d > day);
  const said = `${longDay(day)}: ${board.cards.length} ${board.cards.length === 1 ? "card" : "cards"}${lane ? `, in ${lane.name}` : ""}${today.moments.length ? `. ${today.moments.map((m) => m.line).join(". ")}` : ""}`;
  const start = pb.why === "began" ? `The line starts on the project's first day, ${longDay(pb.from)}.`
    : pb.why === "cut" ? `The line starts ${longDay(pb.from)}. The record before then is too long to replay.`
    : `The line starts ${longDay(pb.from)}. Edits before then didn't record what they changed.`;
  const past = day < pb.to;
  // A record with no change after its first day has nothing to play, and the line says so instead of playing nothing
  const still = useMemo(() => nothingToPlay(pb), [pb]);
  // An edit already named as a moment isn't said twice
  const steps = today.steps.filter((s) => !s.inferred && s.lines.length > 0 && !today.moments.some((m) => m.at === s.at && m.target === s.id && s.lines.length === 1));

  // A phone shows one line of the day and opens the rest on a tap; another day closes it, so the slider keeps its place
  const small = useSyncExternalStore(phone, isPhone, () => false);
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [day]);
  const first = today.moments[0] ? `${KIND[today.moments[0].kind]}: ${today.moments[0].line}` : steps[0] ? `${steps[0].set.title ?? names.get(steps[0].id) ?? "A card"}: ${steps[0].lines.join("; ")}` : undefined;
  const more = today.moments.length + steps.length - 1;

  return (
    <section ref={dock} className="pb" aria-label="Play it back" data-playing={playing || undefined}>
      <div className="pb-bar">
        <p className="pb-now" role="status">
          <strong>{past ? <><span className="pb-show">Showing </span>{longDay(day)}.</> : "Showing today."}</strong>{" "}
          {lane && <span className={`pb-lane ink-before lb-${lane.layer}`}>{layerName(lane.layer)} · {lane.name}</span>}{" "}
          <span className="small muted pb-count">Day {at + 1} of {total + 1}</span>
        </p>
        {past ? <button type="button" className="btn btn-sm" onClick={() => { setPlaying(false); go(pb.to); }}>Back to today</button>
          : <button type="button" className="btn btn-sm btn-ghost" onClick={close}>Close</button>}
      </div>
      <div className="pb-line">
        <button type="button" className="icon-act pb-play" aria-label={playing ? "Pause" : still ? "Play" : `Play, ${length}`} title={playing ? "Pause" : still ? "Nothing to play yet" : `Play, ${length}`} disabled={still} onClick={play}>
          {playing ? <Pause size={18} aria-hidden="true" /> : <Play size={18} aria-hidden="true" />}
        </button>
        <button type="button" className="icon-act" aria-label="Earlier moment" title="Earlier moment" disabled={!earlier} onClick={() => earlier && show(earlier, false)}><SkipBack size={18} aria-hidden="true" /></button>
        <div className="pb-track">
          <div className="pb-bands" aria-hidden="true">
            {bands.map((b) => <span key={b.from} className={`lb-${b.layer}`} style={vars({ "--at": `${b.from * 100}%`, "--n": `${(b.to - b.from) * 100}%` })} />)}
          </div>
          <div className="pb-marks" aria-hidden="true">
            {momentDays.map((d) => <span key={d} style={vars({ "--at": `${(daysBetween(pb.from, d) / Math.max(1, total)) * 100}%` })} />)}
          </div>
          <input ref={slider} type="range" className="pb-range" aria-label="Day shown" min={0} max={total} step={1} value={at} aria-valuetext={said}
            onChange={(e) => show(plusDays(pb.from, Number(e.target.value)), false)}
            onKeyDown={(e) => {
              // A week at a time; the arrows keep their day
              if (e.key !== "PageUp" && e.key !== "PageDown") return;
              e.preventDefault();
              show(plusDays(day, e.key === "PageUp" ? 7 : -7), false);
            }} />
        </div>
        <button type="button" className="icon-act" aria-label="Later moment" title="Later moment" disabled={!later} onClick={() => later && show(later, false)}><SkipForward size={18} aria-hidden="true" /></button>
      </div>
      <p className="small muted pb-ends"><span>{longDay(pb.from)}</span><span className="pb-length">{playing ? "Any press or Escape stops it" : still ? "Nothing to play yet" : `Play runs ${length}`}</span><span>Today</span></p>
      {/* What changed that day and who did it, in the record's own words; read aloud as it passes while playing */}
      {first && (
        <button type="button" className="pb-one" aria-expanded={open} aria-controls="pb-day" onClick={() => setOpen(!open)}>
          <span className="pb-one-t">{first}</span>{more > 0 && <span className="pb-one-n">+{more} more</span>}<ChevronUp size={16} aria-hidden="true" />
        </button>
      )}
      {(!small || open || !first) && <ul id="pb-day" className="pb-day" aria-live={playing ? "polite" : "off"} aria-label={`Changes on ${longDay(day)}`}>
        {today.moments.map((m) => <li key={`${m.at}${m.target}${m.kind}`}><span className="tag">{KIND[m.kind]}</span> {m.line}{m.by && <span className="muted"> · {m.by}</span>}</li>)}
        {steps.map((s) => <li key={`${s.at}${s.id}`}><span className="pb-card">{s.set.title ?? names.get(s.id) ?? "A card"}</span>: {s.lines.join("; ")}{s.by && <span className="muted"> · {s.by}</span>}</li>)}
        {!today.moments.length && !steps.length && <li className="muted">{still ? `Nothing on this board has changed since ${longDay(pb.from)}. The line fills in as the work moves.` : day === pb.from ? start : "Nothing was recorded on this day."}</li>}
      </ul>}
    </section>
  );
}
