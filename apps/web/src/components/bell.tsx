// apps/web/src/components/bell.tsx - Notifications: a bell in the top bar that breathes when
// something new arrives and stays tinted while it is unread, and one list, newest first, of what others did lately (and copies of what you
// signed), each a link to exactly what it's about and tagged with its kind (Files, Billing, Comments). Unread ones are bold with a filled dot. Opening one
// reads that one only; "Mark all read" reads the rest. Choices for email and text live in the profile.


import { BellIcon, CheckCheck, Receipt } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { AuditEvent, Layer, Level } from "@1neon/domain";
import { NOTIFY_GROUPS } from "@1neon/domain/src/notify.ts";
import { DEFAULT_TIME_ZONE, todayIn } from "@1neon/domain/src/timing.ts";
import { api } from "../lib/api.ts";
import { notesRead } from "../lib/home-reads.ts";
import { gate, Stale } from "./reads.tsx";
import { qk, useMembers } from "../lib/hooks.ts";
import { Avatar, dateLabel, layerSlug } from "./ui.tsx";
import { Act } from "./act.tsx";
import { useOrg, useSession } from "../lib/context.ts";


/** Where one leads, as the API says it (apps/api/src/lib/links.ts) */
type NoteLink = { page?: string; project?: string; layer?: Layer; item?: string; invoice?: string; proposal?: number; anchor?: string; day?: string };
/** One notification as the API returns it, with where it leads when the thing still exists */
type Note = AuditEvent & { group: string; level: Level; unread: boolean; link?: NoteLink };


/** The address a notification opens: a page and a spot on it, an invoice, a project, or one item on its layer's tab */
function hrefOf(slug: string, link: NoteLink | undefined) {
  if (!link) return undefined;
  const hash = link.anchor ? `#${link.anchor}` : "";
  if (link.page === "prospects") return `/all/clients?kind=free${hash}`;
  if (link.page) return `/o/${slug}/${link.page}${link.day ? `?day=${link.day}` : ""}${hash}`;
  if (!link.project) return undefined;
  if (link.proposal) return `/o/${slug}/projects/${link.project}/proposal?r=${link.proposal}`;
  if (link.invoice) return `/o/${slug}/projects/${link.project}/invoices/${link.invoice}`;
  return `/o/${slug}/projects/${link.project}${link.layer ? `/${layerSlug(link.layer)}` : ""}${link.item ? `#item-${link.item}` : hash}`;
}
/** board: the newest change to any project here, which open boards follow */
interface Notes { unread: number; events: Note[]; board?: string }
// Each row says what kind of change it is, the kind you chose to hear about (GitHub names a notification's reason the
// same way), in a word; the profile's Notifications rows carry the full names
const SHORT: Record<string, string> = { files: "Files", access: "People", decisions: "Decisions", billing: "Billing", workflow: "Projects", messages: "Messages", assigned: "Assigned", comments: "Comments", updates: "Updates" };
const GROUP_LABEL = new Map(NOTIFY_GROUPS.map((g) => [g.id, SHORT[g.id] ?? g.label]));

/** The day a moment falls on in the organization's time zone, as 2026-12-16 */
const dayIn = (tz: string, iso: string) => todayIn(tz, new Date(iso));
/** The notifications under one heading: Today, Yesterday, then the weekday within the week, else the date (GitHub's and Linear's inbox) */
function dayHeading(tz: string, day: string, now = new Date()) {
  const today = todayIn(tz, now);
  if (day === today) return "Today";
  const days = Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${day}T00:00:00Z`)) / 86_400_000);
  if (days === 1) return "Yesterday";
  return days < 7 ? new Date(`${day}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" }) : dateLabel(day);
}
/** The clock time of a moment in the organization's time zone */
const clock = (tz: string, iso: string) => new Date(iso).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit", timeZone: tz });


/** The bell and its list for one organization; checks every 20 seconds and when the tab returns */
export function Bell({ tid, slug }: { tid: string; slug: string }) {
  const qc = useQueryClient();
  const members = useMembers(tid);
  const names = new Map(members.data?.map((m) => [m.userId, m.name || m.email]) ?? []);
  // The caller's own signed records come back too, marked as theirs
  const myId = useSession().user.id;
  const tz = useOrg()?.org.timeZone ?? DEFAULT_TIME_ZONE;
  const q = useQuery({ ...notesRead<Notes>(tid), refetchInterval: 20_000 });
  // Boards and lists of projects follow the same check: they are read again only when a project has changed since the last one
  const board = q.data?.board;
  const answered = q.data !== undefined;
  const last = useRef<{ tid: string; board?: string }>(undefined);
  useEffect(() => {
    if (!answered) return;
    if (board && last.current?.tid === tid && last.current.board !== board) void qc.invalidateQueries({ queryKey: qk.projects(tid) });
    last.current = { tid, board };
  }, [answered, board, tid, qc]);
  // Undefined until first opened. After that the list stays on the page, hidden, so it can fade out
  const [open, setOpen] = useState<boolean>();
  const box = useRef<HTMLDivElement>(null);
  const unread = q.data?.unread ?? 0;
  // Loading or failed with nothing to show: the list says which instead of "Nothing yet"
  const wait = gate([q], { compact: true });

  // Show it read at once, tell the API, then take the API's answer (which puts it back if that failed)
  const mark = async (path: string, which: (e: Note) => boolean) => {
    await qc.cancelQueries({ queryKey: ["notes", tid] });
    qc.setQueryData<Notes>(["notes", tid], (n) => {
      if (!n) return n;
      const events = n.events.map((e) => (e.unread && which(e) ? { ...e, unread: false } : e));
      return { ...n, events, unread: events.filter((e) => e.unread).length };
    });
    await api(`/t/${tid}/notifications/${path}`, { method: "POST" }).catch(() => undefined);
    void qc.invalidateQueries({ queryKey: ["notes", tid] });
  };
  const readOne = (e: Note) => { if (e.unread) void mark(`${e.id}/read`, (x) => x.id === e.id); };
  const readAll = () => {
    const upTo = q.data?.events.reduce((m, e) => (e.at > m ? e.at : m), "") ?? "";
    // The button goes once nothing is unread, so focus moves to the list rather than the page
    box.current?.querySelector<HTMLElement>(".bell-list")?.focus();
    void mark(`read-all?upTo=${encodeURIComponent(upTo)}`, (e) => e.at <= upTo);
  };
  // A click outside or Escape closes the list
  useEffect(() => {
    if (!open) return;
    // The walkthrough's own controls (pause, speed, Back) aren't "outside": pausing leaves the list open
    const away = (e: Event) => { if (!box.current?.contains(e.target as Node) && !(e.target as Element).closest?.(".live-bar, .live-list")) setOpen(false); };
    // Escape from inside the list gives focus back to the bell; a click outside leaves focus where it went (AP-04)
    const esc = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      const inside = box.current?.contains(document.activeElement);
      setOpen(false);
      if (inside) box.current?.querySelector<HTMLButtonElement>(".bell-btn")?.focus();
    };
    addEventListener("pointerdown", away);
    addEventListener("keydown", esc);
    return () => { removeEventListener("pointerdown", away); removeEventListener("keydown", esc); };
  }, [open]);

  return (
    // Tabbing past the list closes it, so it never covers what has focus
    <div className="bell" ref={box} onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && e.relatedTarget && setOpen(false)}>
      <button className="icon-btn bell-btn" onClick={() => setOpen(!open)} aria-expanded={!!open} aria-haspopup="true"
        aria-label={unread ? `Notifications, ${unread > 9 ? `9+ (${unread})` : unread} unread` : "Notifications"} title="Notifications" data-tour="notifications">
        {/* Keyed by the newest note, so each arrival breathes again and reading one doesn't */}
        {unread > 0 && <span key={q.data?.events[0]?.id} className="bell-glow" aria-hidden="true" />}
        <BellIcon size={18} aria-hidden="true" />
        {unread > 0 && <span className="bell-count" aria-hidden="true">{unread > 9 ? "9+" : unread}</span>}
      </button>
      {open !== undefined && (
        <div className="bell-list" hidden={!open} role="dialog" aria-label="Notifications" tabIndex={-1}>
          <div className="bell-head">
            <b>Notifications{unread > 0 && <small className="bell-new"> {unread} unread</small>}</b>
            {unread > 0 && <Act icon={CheckCheck} label="Mark all read" confirm={{ title: "Mark everything read?" }} run={readAll} />}
          </div>
          {/* "Nothing yet" only when the list really answered empty; a failure says so instead */}
          <Stale reads={[q]} />
          {wait ?? (!q.data?.events.length && <p className="muted small bell-empty">Nothing yet. Others' changes appear here.</p>)}
          {!wait && (() => {
            // Newest first already, so a day's notes are one run
            const days: { day: string; notes: Note[] }[] = [];
            for (const e of q.data?.events ?? []) {
              const day = dayIn(tz, e.at);
              const last = days[days.length - 1];
              if (last?.day === day) last.notes.push(e); else days.push({ day, notes: [e] });
            }
            return days.map(({ day, notes }) => {
              const heading = dayHeading(tz, day);
              const timed = heading === "Today" || heading === "Yesterday";
              return (
                <section key={day} aria-label={heading}>
                  <h3 className="bell-day">{heading}</h3>
                  <ul>
                    {notes.map((e) => {
                      const href = hrefOf(slug, e.link);
                      // Anyone who isn't a member is neon1, as on Home and the status report
                      const name = names.get(e.actorId) ?? (members.data ? "neon1" : "Someone");
                      const who = e.actorId === "stripe" ? "The payment page" : e.actorId === myId ? "Your copy" : name;
                      const body = (
                        <>
                          {e.actorId === "stripe" ? <span className="bell-pay" aria-hidden="true"><Receipt size={14} /></span> : <Avatar id={e.actorId} name={name} size={24} />}
                          <span className="what">
                            <span className="sum">{e.unread && <span className="sr-only">Unread: </span>}{e.summary}</span>
                            <span className="muted small">{[!e.summary.includes(who) && who, timed && clock(tz, e.at)].filter(Boolean).join(" · ")}<span className={`tag why${e.level === "critical" ? " imp" : ""}`} title="Why it reached you: you follow this kind of change under Notifications on your profile">{GROUP_LABEL.get(e.group) ?? "Update"}</span></span>
                          </span>
                          <span className="dot" aria-hidden="true" />
                        </>
                      );
                      // Each one opens what it's about; with nowhere left to go, an unread one can still be marked read
                      return (
                        <li key={e.id} className={`lvl-${e.level}${e.unread ? " new" : ""}`}>
                          {href ? <Link to={href} className="note" data-ctl="" onClick={() => { readOne(e); setOpen(false); }} onAuxClick={() => readOne(e)}>{body}</Link>
                            : e.unread ? <button type="button" className="note" onClick={() => readOne(e)}>{body}</button> : <span className="note" data-ctl="">{body}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              );
            });
          })()}
          <p className="bell-foot small"><Link to="/me#notifications" onClick={() => setOpen(false)}>Choose what reaches you</Link></p>
        </div>
      )}
    </div>
  );
}
