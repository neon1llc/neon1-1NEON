// apps/web/src/components/ui.tsx - Small shared pieces: avatars, health, the 1NEON rings mark,
// toasts, the are-you-sure dialog, conflict dialog.


// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { Health as HealthT, Layer, MetricFields, Step } from "@1neon/domain";
import { withUnit } from "../lib/withunit.ts";
import { LAYER_NAMES } from "@1neon/domain/src/defaults.ts";
import { betterWhen, RECORD_KINDS, stepOf } from "@1neon/domain/src/plain.ts";
import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import type * as React from "react";
import { X } from "lucide-react";
import { askedAbove } from "../lib/confirm-words.ts";
import { firstControl, needsInitialFocus } from "../lib/dialogfocus.ts";
import "../lib/page-index-a11y.ts";


// Avatar colors: brand greens and calm accents, all readable with white initials
const PALETTE = ["#035704", "#1E6B8A", "#7A4FA0", "#A0522D", "#2E7D6B", "#8A6D1E", "#3D5AA8", "#9C3D54"];


/** A stable color per person, from their ID */
function colorFor(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return PALETTE[h % PALETTE.length]!;
}


/** Up to two initials from a name or an email's local part */
export function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}


/** A person's initials; a ring marks someone editing right now. Never under 24px, the least that holds two
 * initials at the smallest text step; a small one takes a thinner edge (.av.sm) */
export function Avatar({ id, name, editing, size = 26 }: { id: string; name: string; editing?: boolean; size?: number }) {
  const px = Math.max(24, size);
  return (
    <span className={`av${px < 26 ? " sm" : ""}${editing ? " editing" : ""}`} style={{ background: colorFor(id), width: `calc(${px / 16}rem * var(--k, 1))`, height: `calc(${px / 16}rem * var(--k, 1))` }} title={editing ? `${name} is editing` : name} aria-label={editing ? `${name}, editing` : name} role="img">
      {initials(name)}
    </span>
  );
}


// Project health, as a colored dot plus words (never color alone). The stored "not_started" reads as
// Not assessed: health is the team's call, and starting work doesn't make a project on track
export const HEALTH_LABEL: Record<HealthT, string> = { on_track: "On track", at_risk: "At risk", off_track: "Off track", not_started: "Not assessed" };


/** Health as a colored dot plus its label */
/** The shared drawn arrow (shared/neon1.css .arr): left by default, turned to point right, down, up, or to a
 * corner. Decorative; the control around it carries the name */
export function Arr({ dir = "left", className }: { dir?: "left" | "right" | "down" | "up" | "ne" | "sw"; className?: string }) {
  return <span className={`arr${dir === "left" ? "" : ` arr-${dir}`}${className ? ` ${className}` : ""}`} aria-hidden="true" />;
}

// A project's health: a dot and its label
/** True for a client's people: health neon1 hasn't assessed yet isn't shown to them (Shell sets it from the session) */
export const ClientView = createContext(false);

export function Health({ value, late = 0 }: { value: HealthT; late?: number }) {
  // A project with late work never reads "On track", whatever was last set
  if (value === "on_track" && late > 0) value = "at_risk";
  // An unassessed project says nothing to a client until neon1 sets its health
  if (useContext(ClientView) && value === "not_started") return null;
  return (
    <span className={`health h-${value}`}>
      <i aria-hidden="true" />
      {HEALTH_LABEL[value]}
    </span>
  );
}


// The four layers in order, each with its shade of green
export const LAYERS: Layer[] = ["needs", "execution", "observation", "next"];
// Each layer's word in addresses is the name people see (/execute, /normalize); the stored keys
// (execution, next) still resolve, so older links and emails keep working
const SLUG: Record<Layer, string> = { needs: "needs", execution: "execute", observation: "observe", next: "normalize" };
/** The address word for a layer */
export const layerSlug = (l: Layer) => SLUG[l];
/** The layer an address word names, by its word or its stored key */
export const layerFromSlug = (s?: string): Layer | undefined => LAYERS.find((l) => SLUG[l] === s || l === s);
export const LAYER_COLOR: Record<Layer, string> = { needs: "var(--l1)", execution: "var(--l2)", observation: "var(--l3)", next: "var(--l4)" };


/** The 1NEON mark: four rings, an onion from above, Needs at the core and each layer one ring out; the current layer is lit */
export function Rings({ active, title }: { active?: Layer; title?: string }) {
  const r = [4, 12, 20, 28];
  return (
    <svg className="rings" viewBox="0 0 64 64" fill="none" role={title ? "img" : undefined} aria-label={title} aria-hidden={title ? undefined : true}>
      {LAYERS.map((l, i) => (
        <circle key={l} cx="32" cy="32" r={r[i]} stroke={active === l ? "var(--accent)" : `var(--l${i + 1})`} strokeOpacity={active && active !== l ? 0.3 : 1} strokeWidth={active === l ? 6 : 4} />
      ))}
    </svg>
  );
}


/**
 * How far along each layer is: [done, total] per layer, counting only what can be finished, so every
 * layer can reach full. Each work item counts once, done when checked off. A project's options count
 * together as one need, the choice, done once one is approved (the others are alternatives, not
 * leftovers). Decisions and status updates are records, so they don't count
 */
export function layerProgress(items: { kind: string; status: string }[], layerOf: (kind: string) => Layer | undefined): Record<Layer, [number, number]> {
  const out = { needs: [0, 0], execution: [0, 0], observation: [0, 0], next: [0, 0] } as Record<Layer, [number, number]>;
  const options = items.filter((i) => i.kind === "option");
  for (const i of items) {
    const l = layerOf(i.kind);
    // Records (decisions, updates, revisions, constraints, invoices, payments, hours) aren't work to
    // finish; options count once below
    if (!l || i.kind === "option" || RECORD_KINDS.has(i.kind)) continue;
    // Cancelled work is dropped on purpose, so it is neither left to do nor counted
    if (i.status === "cancelled") continue;
    out[l][1]++;
    if (i.status === "done" || (i.kind === "purchase" && i.status === "returned")) out[l][0]++;
  }
  const ol = layerOf("option");
  if (options.length && ol) {
    out[ol][1]++;
    if (options.some((o) => o.status === "approved")) out[ol][0]++;
  }
  return out;
}


/** A measure over time: readings as a line from the baseline, with the target as a dashed line */
export function Trend({ baseline, target, readings, unit }: { baseline?: number; target?: number; readings: { at: string; value: number }[]; unit?: string }) {
  const values = [...(baseline !== undefined ? [baseline] : []), ...readings.map((r) => r.value)];
  if (values.length < 2 && target === undefined) return null;
  const all = [...values, ...(target !== undefined ? [target] : [])];
  const lo = Math.min(...all), hi = Math.max(...all);
  const span = hi - lo || 1;
  const W = 200, H = 48, pad = 4;
  const x = (i: number) => pad + (values.length > 1 ? (i / (values.length - 1)) * (W - pad * 2) : W / 2);
  const y = (v: number) => H - pad - ((v - lo) / span) * (H - pad * 2);
  const line = values.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(" ");
  const last = values.at(-1);
  const label = `From ${values[0]} to ${last}${unit ? ` ${unit}` : ""}${target !== undefined ? `, target ${target}` : ""}`;
  return (
    <svg className="trend" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label={label}>
      {target !== undefined && <line x1={0} x2={W} y1={y(target)} y2={y(target)} stroke="var(--accent)" strokeDasharray="4 4" strokeWidth="1.5" opacity=".6" />}
      {values.length > 1 && <path d={line} fill="none" stroke="var(--text)" strokeWidth="2" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />}
      {/* The latest point: a zero-length round-capped stroke stays round when the chart stretches */}
      {last !== undefined && <path d={`M${x(values.length - 1).toFixed(1)},${y(last).toFixed(1)} l0.01,0`} stroke="var(--accent)" strokeWidth="8" strokeLinecap="round" vectorEffect="non-scaling-stroke" />}
    </svg>
  );
}


/** Display name for a layer */
export function layerName(l: Layer) {
  return LAYER_NAMES[l];
}


// The plain meaning beside each branded layer name, wherever layers are a way to navigate
const LAYER_HINTS: Record<Layer, string> = { needs: "What you need", execution: "Work in progress", observation: "Results", next: "The normal way you work" };

/** A layer's plain subtitle: Needs is "What you need", Normalize is "The normal way you work".
 * `over`: the project closed or ended, so nothing is in progress */
export function layerHint(l: Layer, over = false) {
  return over && l === "execution" ? "The work" : LAYER_HINTS[l];
}


/** "just now", "5m ago", "yesterday": relative times for activity and presence */
/** The first line of a text, cut at a word with an ellipsis when it is longer than `max` */
export function gist(text: string, max: number) {
  const line = (text.split("\n")[0] ?? "").trim();
  if (line.length <= max) return line;
  const cut = line.slice(0, max);
  return `${cut.slice(0, Math.max(cut.lastIndexOf(" "), max / 2))}…`;
}

// How long ago, in a few words: "never" without a time
export function ago(iso?: string) {
  if (!iso) return "never";
  const s = Math.max(0, (Date.now() - Date.parse(iso)) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  const d = Math.floor(s / 86400);
  return d === 1 ? "yesterday" : `${d} days ago`;
}


/** A calendar date for people: "Dec 9", with the year when it isn't this year ("Jan 4, 2027").
 * Date-only strings are read as UTC, so they never shift a day by time zone. A time's year is the reader's own, like its day */
export function dateLabel(iso?: string) {
  if (!iso) return "";
  const day = iso.length === 10, d = new Date(day ? `${iso}T00:00:00Z` : iso);
  const sameYear = (day ? d.getUTCFullYear() : d.getFullYear()) === new Date().getFullYear();
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", ...(sameYear ? {} : { year: "numeric" }), timeZone: day ? "UTC" : undefined });
}


/** Whole days since a date, for "days in stage" */
export function daysSince(iso: string) {
  return Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 86_400_000));
}

/** How long a project has been in its stage, in words: "since today", "for 1 day", "for 12 days" */
export function inStageFor(iso: string) {
  const n = daysSince(iso);
  return n === 0 ? "since today" : `for ${n} day${n === 1 ? "" : "s"}`;
}
/** The same on the stage chip: nothing on the day it started, else "since Dec 3" */
export function stageSince(iso: string) {
  return daysSince(iso) === 0 ? "" : `since ${dateLabel(iso)}`;
}

/**
 * The lane a project is in, read from the lanes it uses now. A project whose stage isn't among them
 * (it changed workflow and the id has no twin) sits in the lane that stage stood for: the same step, else
 * the first lane of the same phase, looked up among `known` (every workflow's stages). Only when nothing
 * matches does it sit in the first shown lane. The path, the stage chip and Next step all read this
 */
export function currentLane<S extends { id: string; hidden?: boolean; layer?: Layer; step?: Step }>(lanes: readonly S[], stageId: string, known: readonly { id: string; layer: Layer; step?: Step }[] = []): S | undefined {
  const exact = lanes.find((s) => s.id === stageId);
  if (exact) return exact;
  const shown = lanes.filter((s) => !s.hidden);
  const pool = shown.length ? shown : lanes;
  const was = known.find((s) => s.id === stageId);
  if (was) {
    const step = stepOf(was);
    const byStep = step ? pool.find((s) => stepOf(s) === step) : undefined;
    if (byStep) return byStep;
    const byLayer = pool.find((s) => s.layer === was.layer && stepOf(s) !== "closed") ?? pool.find((s) => s.layer === was.layer);
    if (byLayer) return byLayer;
  }
  return pool[0];
}

/**
 * What a measure card says under its title. With no reading it says so once, with where it starts and
 * its target or limit only when they are set, so there is never a lone baseline or a row of dashes
 */
export function measureLines(m: ReturnType<typeof MetricFields.parse>): { head: string; detail: string } {
  const latest = m.readings.at(-1);
  const way = betterWhen(m) === "down" ? "lower is better" : "higher is better";
  if (m.limit) {
    const limit = m.target !== undefined ? `Limit: ${m.limit === "max" ? "at most" : "at least"} ${withUnit(m.target, m.unit)}` : "";
    return { head: latest ? `Latest, ${dateLabel(latest.at)}` : "No readings yet", detail: limit || (latest ? "No limit set yet" : "") };
  }
  const from = m.baseline !== undefined ? `${latest ? "From" : "Starts at"} ${withUnit(m.baseline, m.unit)}` : "";
  const target = m.target !== undefined ? `Target ${withUnit(m.target, m.unit)}` : latest ? "No target yet" : "";
  const parts = [from, target].filter(Boolean);
  return { head: latest ? `Latest, ${dateLabel(latest.at)}` : "No readings yet", detail: parts.length || latest ? [...parts, way].join(" · ") : "" };
}


/** Who set a project's health, for a client: a member by name, else neon1 (who is no member of their organization) */
export function assessorName(by: string | undefined, names: Map<string, string>): string {
  return by ? names.get(by) ?? "neon1" : "someone";
}


/** The same, short enough for lists and cards, still in words: "new today", "1 day", "12 days" */
export function stageAge(iso: string) {
  const n = daysSince(iso);
  return n === 0 ? "new today" : `${n} day${n === 1 ? "" : "s"}`;
}


/** Whole days an open project is past its target date; 0 when it isn't, or has none. `today` (YYYY-MM-DD, the
 * organization's own day) counts from that day, as the overdue checks do; without it, the device's day */
export function daysLate(target: string | undefined, closed = false, today?: string) {
  if (!target || closed) return 0;
  const from = today ? Date.parse(`${today}T00:00`) : new Date(new Date().toDateString()).getTime();
  return Math.max(0, Math.round((from - Date.parse(`${target}T00:00`)) / 86_400_000));
}

/** A due date, the same wherever one is listed: the date, and in red how far past it open work is, in words not color alone */
export function Due({ date, late, className = "" }: { date?: string; late: number; className?: string }) {
  if (!date) return null;
  return <span className={`small ${className} ${late ? "due-late" : "muted"}`}>{dateLabel(date)}{late > 0 && ` · ${late}d\u00a0late`}</span>;
}

/** A project's target date for lists */
export function Target({ date, closed, today }: { date?: string; closed: boolean; today?: string }) {
  // No date leaves the cell empty to the eye and says "None" to a screen reader
  return date ? <Due date={date} late={daysLate(date, closed, today)} /> : <span className="sr">None</span>;
}

/** Whose move a project is and what the move is, for lists. A phone hides the column names, so the cell says "Waiting on" itself there */
export function WaitingOn({ who, paused, note, next }: { who?: string; paused?: boolean; note?: string; next?: string }) {
  if (paused) return <span title={note}>Paused</span>;
  // "You" under the column name, "Waiting on you" where the words run on
  return who ? <><span className="on-phone">Waiting on {who === "You" ? "you" : who}</span><span className="off-phone">{who}</span>{next && <span className="move muted">{next}</span>}</> : <span className="sr">None</span>;
}

// Worst first: off track, then at risk, not assessed, on track
const HEALTH_RANK: Record<HealthT, number> = { off_track: 0, at_risk: 1, not_started: 2, on_track: 3 };
/** Orders open projects by what needs attention: health, then the longest past its target; closed work last */
export function worstFirst<P extends { health: HealthT; targetDate?: string }>(closed: (p: P) => boolean) {
  return (a: P, b: P) => Number(closed(a)) - Number(closed(b)) || HEALTH_RANK[a.health] - HEALTH_RANK[b.health] || daysLate(b.targetDate, closed(b)) - daysLate(a.targetDate, closed(a));
}


/**
 * Where a project stands, for cards and lists. An open project shows its health, the team's current
 * assessment. A closed project is finished, so it shows that and when instead: its last health was
 * about work that has ended, and showing it would read as a current status ("On track" on closed work)
 */
export function Standing({ health, closed, since, ended }: { health: HealthT; closed: boolean; since: string; ended?: { at: string } }) {
  // A project ended before its work finished has no health left to report
  if (ended && !closed) {
    return (
      <span className="health h-closed">
        <i aria-hidden="true" />
        Ended {dateLabel(ended.at)}
      </span>
    );
  }
  if (!closed) return <Health value={health} />;
  return (
    <span className="health h-closed" title={`Closed on ${dateLabel(since)}. The project page has the handover.`}>
      <i aria-hidden="true" />
      Closed {dateLabel(since)}
    </span>
  );
}


// --- Toasts ----------------------------------------------------------------


// One toast at a time; also announced to screen readers through a polite live region
const ToastCtx = createContext<(msg: string) => void>(() => undefined);
// Show a short message; outside the provider it does nothing
export const useToast = () => useContext(ToastCtx);


// Lift the toast above any open dialog; a browser without popovers keeps it in the page as before
const raise = (el: HTMLElement | null) => { try { el?.showPopover?.(); } catch { /* already shown */ } };

/** Provides `useToast()`; a toast clears itself after about three seconds */
export function ToastProvider({ children }: { children: ReactNode }) {
  // A new toast replaces the current one and restarts its timer
  const [msg, setMsg] = useState<string>();
  const timer = useRef<number>(undefined);
  const show = useCallback((m: string) => {
    if (askedAbove(m)) return;
    setMsg(m);
    window.clearTimeout(timer.current);
    // Longer messages (a partial upload, a retry note) stay long enough to read: 3.2s, plus a little per
    // word, up to 10s
    timer.current = window.setTimeout(() => setMsg(undefined), Math.min(10_000, 3200 + m.length * 45));
  }, []);
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {/* One announcement source: the live region speaks, and the visible toast is the same words for the
          eye, hidden from assistive technology so nothing is read twice (AP-09) */}
      <div aria-live="polite" className="sr">{msg}</div>
      {/* Shown in the top layer, so words said from inside an open panel or dialog are not drawn behind it */}
      {msg && <div className="toast" aria-hidden="true" popover="manual" ref={raise}>{msg}</div>}
    </ToastCtx.Provider>
  );
}


// --- Are you sure? ----------------------------------------------------------


/** What an "are you sure" step says: the question, what happens, and the two buttons' words */
export interface Ask {
  title: string;
  body?: string;
  yes: string;
  no?: string;
  // A destructive yes (delete, remove, turn off) shows in red
  danger?: boolean;
}
const AskCtx = createContext<(a: Ask) => Promise<boolean>>(async () => false);
/** Ask before something that can't be undone; resolves true only on the yes button */
export const useAsk = () => useContext(AskCtx);


/** Provides `useAsk()`: one in-page dialog for every confirmation, in place of the browser's own */
export function AskProvider({ children }: { children: ReactNode }) {
  const [asking, setAsking] = useState<Ask & { answer: (yes: boolean) => void }>();
  const ask = useCallback((a: Ask) => new Promise<boolean>((answer) => setAsking({ ...a, answer })), []);
  // Any way out but the yes button (No, Escape, the backdrop) is a no
  const close = (yes: boolean) => {
    asking?.answer(yes);
    setAsking(undefined);
  };
  return (
    <AskCtx.Provider value={ask}>
      {children}
      <Dialog open={Boolean(asking)} onClose={() => close(false)} label={asking?.title ?? "Are you sure?"} className="ask">
        <h2>{asking?.title}</h2>
        {asking?.body && <p className="muted small">{asking.body}</p>}
        {/* The safe answer takes focus, so Enter never deletes by accident */}
        <div className="actions">
          <button className={`btn ${asking?.danger ? "btn-danger" : "btn-primary"}`} onClick={() => close(true)}>{asking?.yes}</button>
          <button className="btn btn-ghost" onClick={() => close(false)} autoFocus>{asking?.no ?? "Cancel"}</button>
        </div>
      </Dialog>
    </AskCtx.Provider>
  );
}


// --- Dialog ------------------------------------------------------------------

// What Tab may land on inside a dialog
const DIALOG_FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/** Whether the close control must preserve an edited dialog until someone chooses to discard it */
export function shouldConfirmDraftClose(protectDraft: boolean, draftTouched: boolean) {
  return protectDraft && draftTouched;
}

// The way a dialog leaves (the shared portal's), fetched as the first one opens so no page waits for it
let leave: typeof import("@neon1llc/portal/leave").leave = () => {};
const readyLeave = () => void import("@neon1llc/portal/leave").then((m) => { leave = m.leave; }, () => {});

/** A native modal dialog with an explicit Tab boundary for browser support; content mounts while open so `autoFocus` works */
export function Dialog({ open, onClose, children, label, className, ownClose, settingsHeader, protectDraft, title, headActions }: { open: boolean; onClose: () => void; children: ReactNode; label: string; className?: string; ownClose?: boolean; settingsHeader?: boolean; protectDraft?: boolean; title?: string; headActions?: ReactNode }) {
  const pressedOut = useRef<boolean>(undefined);
  const ref = useRef<HTMLDialogElement>(null);
  const keepEditing = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef<HTMLElement | null>(null);
  const discardId = useId();
  const [shown, setShown] = useState(false);
  const [confirmClose, setConfirmClose] = useState(false);
  // Before paint, so the empty dialog is never seen
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) { d.showModal(); readyLeave(); }
    if (!open && d.open) { leave(d); d.close(); }
    setShown(open);
  }, [open]);
  // Many panels are removed by their page instead of closed: they leave the same way, and closing them first gives the focus back
  useLayoutEffect(() => { const d = ref.current; return () => { if (!d?.querySelector(":scope > .dlg")) return; leave(d); d.close(); }; }, []);
  // What it held stays for the one draw its way out is copied from; a page often empties it as it closes
  const held = useRef(children);
  if (open) held.current = children;
  // The content is in: if focus isn't inside it, it goes to the first control
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d || !open || !shown) return;
    if (needsInitialFocus(d, document.activeElement)) (d.querySelector<HTMLElement>(".n1-settings-acts ~ .n1-settings-x") ?? firstControl<HTMLElement>(d))?.focus();
  }, [open, shown]);
  useEffect(() => {
    if (open) return;
    setConfirmClose(false);
    draftTouched.current = false;
    returnFocus.current = null;
  }, [open]);
  useEffect(() => {
    if (!confirmClose) return;
    keepEditing.current?.focus();
  }, [confirmClose]);
  const requestClose = () => {
    if (ownClose) { onClose(); return; }
    if (shouldConfirmDraftClose(Boolean(protectDraft), draftTouched.current)) {
      returnFocus.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      setConfirmClose(true);
      return;
    }
    onClose();
  };
  const draftTouched = useRef(false);
  return (
    // A tap on the backdrop (the dialog element itself, outside its content) closes it. React passes a
    // nested dialog's close and cancel up to this one, so only this dialog's own events count
    <dialog
      ref={ref}
      aria-label={label}
      className={`${className ?? ""}${settingsHeader ? " settings-dialog" : ""}`.trim() || undefined}
      onInputCapture={() => { draftTouched.current = true; }}
      onChangeCapture={() => { draftTouched.current = true; }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && confirmClose) {
          e.preventDefault();
          setConfirmClose(false);
          requestAnimationFrame(() => returnFocus.current?.focus());
          return;
        }
        // A nested dialog keeps its own Tab
        if (e.key !== "Tab" || (e.target as Element).closest("dialog") !== e.currentTarget) return;
        const dialog = ref.current;
        if (!dialog) return;
        const controls = [...dialog.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE)].filter((el) => {
          const style = getComputedStyle(el);
          return el.getClientRects().length > 0 && style.visibility !== "hidden" && style.display !== "none" && !el.closest("[inert]");
        });
        const first = controls[0];
        const last = controls.at(-1);
        if (!first || !last) {
          e.preventDefault();
          dialog.focus();
        } else if (!dialog.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      onCancel={(e) => { if (e.target !== e.currentTarget) return; e.preventDefault(); requestClose(); }}
      // Chrome closes on a second Escape without asking. A dialog that must be asked comes back and is asked
      onClose={(e) => {
        const d = ref.current;
        if (e.target !== e.currentTarget || !open || !d || d.open) return;
        if (ownClose || shouldConfirmDraftClose(Boolean(protectDraft), draftTouched.current)) d.showModal();
        if (!confirmClose) requestClose();
      }}
      // Only a press that both starts and ends on the backdrop closes: a text selection dragged out of the box doesn't
      onPointerDown={(e) => { pressedOut.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && pressedOut.current !== false) requestClose(); pressedOut.current = undefined; }}
    >
      {shown && <div className={`dlg${settingsHeader ? " settings-dialog-body" : ""}`}>
        {settingsHeader && <div className="n1-settings-head ink-row"><h2>{title ?? label}</h2>{headActions && <span className="n1-settings-acts">{headActions}</span>}<button type="button" className="n1-settings-x ink-tap" aria-label="Close dialog" onClick={requestClose}><X className="ink-x" aria-hidden="true" /></button></div>}
        {settingsHeader ? <div className="panel-body">{held.current}</div> : held.current}
        {confirmClose && <div className="dlg-discard" role="alertdialog" aria-labelledby={`${discardId}-title`}>
          <h2 id={`${discardId}-title`}>Discard your changes?</h2>
          <div className="actions"><button ref={keepEditing} type="button" className="btn btn-ghost" onClick={() => { setConfirmClose(false); requestAnimationFrame(() => returnFocus.current?.focus()); }}>Keep editing</button><button type="button" className="btn btn-danger" onClick={onClose}>Discard</button></div>
        </div>}
      </div>}
    </dialog>
  );
}


/** Shown when a save hits a newer version: nothing is lost, the person chooses */
export function ConflictDialog({
  open,
  who,
  fields,
  onKeepMine,
  onTakeTheirs,
  onClose,
}: {
  open: boolean;
  who: string;
  fields: { label: string; mine: string; theirs: string }[];
  onKeepMine: () => void;
  onTakeTheirs: () => void;
  onClose: () => void;
}) {
  return (
    <Dialog open={open} onClose={onClose} label="Someone else changed this">
      {/* Side by side, field by field, so the person can compare before choosing */}
      <h2>{who} changed this while you were editing</h2>
      <p className="muted small">Your text is kept. Choose which version to save.</p>
      {fields.map((f) => (
        <div className="diff" key={f.label}>
          <div>
            <b>Yours · {f.label}</b>
            {f.mine || <span className="muted">(empty)</span>}
          </div>
          <div>
            <b>Theirs · {f.label}</b>
            {f.theirs || <span className="muted">(empty)</span>}
          </div>
        </div>
      ))}
      {/* Keep mine saves again over the newer version; take theirs drops the local edit */}
      <div className="actions">
        <button className="btn btn-primary" onClick={onKeepMine}>Keep mine</button>
        <button className="btn btn-ghost" onClick={onTakeTheirs}>Take theirs</button>
      </div>
    </Dialog>
  );
}


/** What a closed dropdown says while that is a title or a prompt and not a choice: "Health", "Sort: Target". The list
    then holds only choices, so its mark is always on one. Browsers that draw their own dropdowns show the choice itself */
export function SelectTitle({ children }: { children: ReactNode }) {
  return <button type="button">{children}</button>;
}


/** Empty state with an optional next step */
export function Empty({ text, action }: { text: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <p>{text}</p>
      {action}
    </div>
  );
}


// Line icons for the menu, drawn on one 24px grid with one stroke so they line up
const ICONS = {
  workspace: "M4 11 12 4l8 7M6 9.5V20h12V9.5",
  workflow: "M4 5h4v14H4zM10 5h4v9h-4zM16 5h4v6h-4z",
  projects: "M3 7h7l2 2h9v10H3z",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M16 4.5a3.5 3.5 0 0 1 0 6.5M21 20c0-2.6-1.6-4.9-4-5.7",
  documents: "M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6",
  // A cog, for an organization's settings; sliders are a person's preferences (preferences-button.tsx)
  settings: "M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z",
  insights: "M4 20V10M10 20V4M16 20v-7M22 20H2",
  // An envelope, for Contact
  contact: "M3 6h18v12H3zM3 7l9 6 9-6",
  // neon1's mark: two arches of nested arcs falling into columns, on its own 64px grid
  site: "M6 6a24 24 0 0 1 24 24v30M6 18a12 12 0 0 1 12 12v30M34 6a24 24 0 0 1 24 24v30M34 18a12 12 0 0 1 12 12v30",
} as const;
type IconName = keyof typeof ICONS;


/** A menu icon in its rounded box, the same size as the layer badges */
export function Icon({ name }: { name: IconName }) {
  return (
    <span className="ico" aria-hidden="true">
      <svg viewBox={name === "site" ? "0 0 64 64" : "0 0 24 24"} strokeWidth={name === "site" ? 5 : undefined}><path d={ICONS[name]} /></svg>
    </span>
  );
}


/** An activity entry's changes, one per line, when its summary couldn't carry them all (a long edit
 * says "and 3 more"); short edits already read in full in the summary, so nothing repeats */
export function Changes({ e }: { e: { summary: string; details?: string[] } }) {
  const all = e.details ?? [];
  if (!all.length || all.every((d) => e.summary.includes(d))) return null;
  return <ul className="changes">{all.map((d, i) => <li key={i}>{d}</li>)}</ul>;
}


/** A dollar amount: the box shows a $ before the number and opens the number keypad on a phone */
export function Money({ value, onChange, id, placeholder, label, required, style, invalid }: { value: string; onChange: (v: string) => void; id?: string; placeholder?: string; label?: string; required?: boolean; style?: CSSProperties; invalid?: boolean }) {
  return (
    <span className="affix" style={style}>
      <span className="affix-before" aria-hidden="true">$</span>
      <input id={id} inputMode="decimal" autoComplete="off" value={value} onChange={(e) => onChange(e.target.value.replace(/^\s*\$\s*/, ""))} placeholder={placeholder} aria-label={label} required={required} aria-invalid={invalid ? true : undefined} />
    </span>
  );
}


/** A date that saves only once it is whole: typing a year passes through 0002, 0020 and 0202 on its way, and an emptied box saves as it is left */
export function DateInput({ value, onCommit, ref, ...props }: Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "onBlur" | "type"> & { value: string; onCommit: (v: string) => unknown; ref?: React.Ref<HTMLInputElement> }) {
  const [v, setV] = useState(value);
  // The value last handed on, so leaving the field before the save comes back doesn't save it a second time and
  // read as someone else's change
  const sent = useRef(value);
  useEffect(() => { setV(value); sent.current = value; }, [value]);
  // A save that says it failed is tried again on leaving the field
  const commit = (x: string) => { sent.current = x; void Promise.resolve(onCommit(x)).then((ok) => { if (ok === false && sent.current === x) sent.current = value; }); };
  return <input {...props} ref={ref} type="date" value={v} onChange={(e) => { const x = e.target.value; setV(x); if (x >= "2000") commit(x); }} onBlur={() => { if (v !== sent.current && (v === "" || v >= "2000")) commit(v); }} />;
}
