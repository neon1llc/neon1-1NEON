// apps/web/src/components/day-panel.tsx - One day of Home's calendar (coming-up.tsx): what's on it, a copy of any of it for
// a calendar app, and, for editors, the form that adds, changes, or removes the organization's own events. Loaded when
// a day is first opened, and ahead of that once the browser is idle (lib/warm.ts).


import type { CalEvent } from "@1neon/domain";
import { useQueryClient } from "@tanstack/react-query";
import { CalendarPlus, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { api, apiOnce } from "../lib/api.ts";
import { dayName, itemLink, KIND_WORD, REPEAT_WORD, short, useAt } from "../lib/calendar-words.ts";
import { problem, useMembers, useProjects, useRefresh, useSubmit } from "../lib/hooks.ts";
import { lessMotion } from "../lib/motion.ts";
import type { CalEntry } from "../lib/types.ts";
import { Act, Acts } from "./act.tsx";
import { useToCalendar } from "./to-calendar.tsx";
import { useAsk, useToast } from "./ui.tsx";


// The organization's own kinds, in the order the form offers them
const EVENT_KINDS = [["leave", "Leave or time off"], ["office", "Office closure or event"], ["meeting", "Meeting or call"], ["care", "Care plan date (check-in, retro, re-check)"], ["other", "Something else"]] as const;


/** One day: its dated things, and (for editors) adding, changing, or removing the organization's own */
export function DayPanel({ tid, base, day, entries, events, canWrite, close }: { tid: string; base: string; day: string; entries: CalEntry[]; events: CalEvent[]; canWrite: boolean; close: () => void }) {
  const at = useAt();
  const [editing, setEditing] = useState<CalEvent | "new" | undefined>(entries.length ? undefined : canWrite ? "new" : undefined);
  const ask = useAsk();
  const toast = useToast();
  const refresh = useRefresh(tid);
  const qc = useQueryClient();
  useEffect(() => setEditing(entries.length ? undefined : canWrite ? "new" : undefined), [day]); // eslint-disable-line react-hooks/exhaustive-deps
  // The day opens under the month, which can be past the card's own end or the window's: bring it into view, no further than needed
  const box = useRef<HTMLDivElement>(null);
  const show = (glide = !lessMotion()) => box.current?.scrollIntoView({ block: "nearest", behavior: glide ? "smooth" : "auto" });
  useEffect(() => { show(); }, [day]); // eslint-disable-line react-hooks/exhaustive-deps
  // A form that closes leaves the card scrolled past the day, so bring the day back to show what was added or changed
  const hadForm = useRef(false);
  useEffect(() => {
    if (hadForm.current && editing === undefined) show(false);
    hadForm.current = editing !== undefined;
  }, [editing]); // eslint-disable-line react-hooks/exhaustive-deps
  const remove = async (ev: CalEvent) => {
    const many = ev.repeat !== "none";
    if (!(await ask({ title: `Delete "${ev.title}"?`, body: many ? "It leaves the calendar on every day it repeats." : "It comes off the calendar.", yes: "Delete", danger: true }))) return;
    try {
      await api(`/t/${tid}/events/${ev.id}?version=${ev.version}`, { method: "DELETE" });
      toast(`Deleted "${ev.title}".`);
      void qc.invalidateQueries({ queryKey: ["calendar", tid] });
      refresh();
    } catch (e) { toast(problem(e)); }
  };
  const toCalendar = useToCalendar();
  return (
    <div ref={box} className="cal-day" role="region" aria-label={dayName(day)}>
      <div className="cal-day-head">
        <b>{dayName(day)}</b>
        <span className="spacer" />
        {canWrite && editing === undefined && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing("new")}>Add to this day</button>}
        <button type="button" className="icon-act" onClick={close} aria-label="Close this day" title="Close"><X size={18} aria-hidden="true" /></button>
      </div>
      {entries.length > 0 && (
        <ul className="cal-day-list">
          {entries.map((e, i) => {
            const ev = e.eventId ? events.find((x) => x.id === e.eventId) : undefined;
            const to = e.itemId ? itemLink(base, e) : e.projectKey && e.source !== "event" ? `${base}/projects/${e.projectKey}` : undefined;
            return (
              <li key={i}>
                <i className={`mark k-${e.kind}`} aria-hidden="true" />
                <span className="t">{to ? <Link to={to}>{e.title}</Link> : e.title}<small>{KIND_WORD[e.kind] ?? "Item"}{e.time ? ` · ${at(e.time)}` : " · all day"}{e.endDate ? ` · until ${short(e.endDate)}` : ""}{e.projectKey ? ` · ${e.projectKey}` : ""}{e.repeat && e.repeat !== "none" ? ` · ${REPEAT_WORD[e.repeat]!.toLowerCase()}` : ""}</small></span>
                <Acts>
                  <Act icon={CalendarPlus} label="Add to calendar" title={`Add "${e.title}" to your calendar`} run={() => void toCalendar(e, to ?? `${base}?day=${e.date}`)} />
                  {ev && canWrite && <>
                    <Act icon={Pencil} label="Change" title={`Change "${ev.title}"`} run={() => setEditing(ev)} />
                    <Act icon={Trash2} label="Delete" tone="danger" title={`Delete "${ev.title}"`} run={() => void remove(ev)} />
                  </>}
                </Acts>
              </li>
            );
          })}
        </ul>
      )}
      {entries.length === 0 && !canWrite && <p className="muted small">Nothing on this day.</p>}
      {editing !== undefined && <EventForm key={editing === "new" ? `new ${day}` : editing.id} tid={tid} day={day} ev={editing === "new" ? undefined : editing} done={() => setEditing(undefined)} />}
    </div>
  );
}


/** Add an event on a day, or change one: what, who, when, and whether it repeats */
function EventForm({ tid, day, ev, done }: { tid: string; day: string; ev?: CalEvent; done: () => void }) {
  const members = useMembers(tid);
  const projects = useProjects(tid);
  const toast = useToast();
  const refresh = useRefresh(tid);
  const qc = useQueryClient();
  const [pending, run] = useSubmit();
  const [f, setF] = useState(() => ({
    title: ev?.title ?? "", kind: ev?.kind ?? "meeting", date: ev?.date ?? day, endDate: ev?.endDate ?? "", time: ev?.time ?? "",
    repeat: ev?.repeat ?? "none", until: ev?.until ?? "", personId: ev?.personId ?? "", projectId: ev?.projectId ?? "", notes: ev?.notes ?? "",
  }));
  const people = useMemo(() => (members.data ?? []).filter((m) => m.status !== "deactivated").sort((a, b) => (a.name || a.email).localeCompare(b.name || b.email)), [members.data]);
  const live = (projects.data ?? []).filter((p) => !p.archived);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  // Leave is about someone; a title can follow from who it is
  const title = f.title.trim() || (f.kind === "leave" && f.personId ? `${people.find((m) => m.userId === f.personId)?.name || "Someone"} away` : "");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!title) return;
    void run(async () => {
      const opt = (v: string) => (v ? v : ev ? null : undefined);
      const payload = { title, kind: f.kind, date: f.date, endDate: opt(f.endDate), time: opt(f.time), repeat: f.repeat, until: f.repeat !== "none" ? opt(f.until) : ev ? null : undefined, personId: opt(f.personId), projectId: opt(f.projectId), notes: f.notes };
      try {
        if (ev) await api(`/t/${tid}/events/${ev.id}`, { method: "PATCH", body: { version: ev.version, ...payload } });
        else await apiOnce(`/t/${tid}/events`, payload);
        toast(ev ? `Saved "${title}".` : `Added "${title}" on ${short(f.date)}.`);
        void qc.invalidateQueries({ queryKey: ["calendar", tid] });
        refresh();
        done();
      } catch (err) { toast(problem(err)); }
    });
  };
  return (
    <form className="form cal-form" onSubmit={submit}>
      <div className="row2">
        <div><label htmlFor="ce-kind">What kind</label>
          <select id="ce-kind" value={f.kind} onChange={set("kind")}>{EVENT_KINDS.map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></div>
        <div><label htmlFor="ce-who">{f.kind === "leave" ? "Who's away" : "Who it's for"} <small className="muted">(optional)</small></label>
          <select id="ce-who" value={f.personId} onChange={set("personId")}><option value="">Nobody in particular</option>{people.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}</select></div>
      </div>
      <div><label htmlFor="ce-title">Title</label>
        <input id="ce-title" value={f.title} onChange={set("title")} maxLength={120} placeholder={f.kind === "leave" ? "e.g. Tomas on vacation" : f.kind === "care" ? "e.g. Monthly check-in call" : f.kind === "office" ? "e.g. Office closed for the holiday" : "e.g. Quarterly review"} required={!title} /></div>
      <div className="row3">
        <div><label htmlFor="ce-date">First day</label><input id="ce-date" type="date" value={f.date} onChange={set("date")} required /></div>
        <div><label htmlFor="ce-end">Last day <small className="muted">(optional)</small></label><input id="ce-end" type="date" value={f.endDate} min={f.date} onChange={set("endDate")} /></div>
        <div><label htmlFor="ce-time">Time <small className="muted">blank is all day</small></label><input id="ce-time" type="time" value={f.time} onChange={set("time")} /></div>
      </div>
      <div className="row3">
        <div><label htmlFor="ce-rep">Repeats</label>
          <select id="ce-rep" value={f.repeat} onChange={set("repeat")}>{Object.entries(REPEAT_WORD).map(([k, w]) => <option key={k} value={k}>{w}</option>)}</select></div>
        {f.repeat !== "none" && <div><label htmlFor="ce-until">Until <small className="muted">(optional)</small></label><input id="ce-until" type="date" value={f.until} min={f.date} onChange={set("until")} /></div>}
        <div><label htmlFor="ce-proj">Project <small className="muted">(optional)</small></label>
          <select id="ce-proj" value={f.projectId} onChange={set("projectId")}><option value="">None</option>{live.map((p) => <option key={p.id} value={p.id}>{p.key} {p.name}</option>)}</select></div>
      </div>
      <div className="form-acts">
        <button className="btn btn-primary btn-sm" disabled={pending || !title}>{pending ? "Saving…" : ev ? "Save" : "Add"}</button>
        <button type="button" className="btn btn-ghost btn-sm" onClick={done}>Cancel</button>
      </div>
    </form>
  );
}
