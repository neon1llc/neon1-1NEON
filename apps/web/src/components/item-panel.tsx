// apps/web/src/components/item-panel.tsx - One item in a side panel (a bottom sheet on phones): its
// details, status, owner, and due date, then the conversation and history. The pattern Plane, Huly,
// and Linear use, so a list stays short and every detail is one tap away.


import { type CalEntry, calendarPath, isFinished, phases, latestPhase, isVendor, endsApproval, isQuickFix, isRelatable, priceTextProblem, BasisLine, itemRefusal, mayEditItem, DEFAULT_DEPOSIT_PERCENT, MetricFields, OptionFields, PRIORITY_ORDER, PurchaseFields, PurchaseLine, datesProblem, itemFields, hoursRange, hoursText, paymentPlan, priceLine, priceOf, todayIn, type AuditEvent, type Item, type ItemKind, type Price, looksSecret, SECRET_HINT } from "@1neon/domain";
import { numberProblem, optionalNumber } from "../lib/measures.ts";
import { useQuery } from "@tanstack/react-query";
import { Ban, Circle, CircleAlert, CircleCheck, CircleDashed, CircleDot, RotateCcw, Trash2 } from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { api, DEMO, HttpError, clashed, apiOnce } from "../lib/api.ts";
import { problem, useMembers, useProject, useRefresh, useSubmit } from "../lib/hooks.ts";
import { useOpenItem } from "../lib/item-route.ts";
import { read } from "../lib/reads.ts";
import { PRIORITY_WORDS, archiveChoice, isWorkKind, statusChoices, useDeliverables, useLabels, useParts } from "../lib/work.ts";
import { useArchive } from "../work/archive.tsx";
import { useMoveItem } from "../work/move-item.tsx";
import { Labels } from "../work/labels.tsx";
import { LabelsManager } from "../work/labels-manager.tsx";
import { BlockedLine, Relations } from "../work/relations.tsx";
import { SubItems } from "../work/sub-items.tsx";
import { TriageActions, triageLine, useMayTriage } from "../work/triage.tsx";
import { RowMenu } from "./row-menu.tsx";
import "../work/planning.css";
import { gate } from "./reads.tsx";
import { useDeleteItem } from "./delete-item.ts";
import { ago, Avatar, ConflictDialog, dateLabel, DateInput, Dialog, Money, useAsk, useToast } from "./ui.tsx";
import { History } from "./history.tsx";
import { Act } from "./act.tsx";
export { useDeleteItem };
import { useWrite } from "./write.tsx";
import { statusWord } from "../lib/statuswords.ts";
import { useOrg, useSession } from "../lib/context.ts";
import { useToCalendar } from "./to-calendar.tsx";


// Plain words for every status a person can pick
// An option's expected purchases edit as lines: "name | estimate | client or neon1 | why | example"
const linesOf = (list: PurchaseLine[]) => list.map((x) => [x.name, x.estimate, x.buyer, x.why, x.example].join(" | ").replace(/( \| )+$/, "")).join("\n");
function parseLines(text: string): PurchaseLine[] {
  return text.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0]).map(([name, estimate = "", buyer = "", why = "", example = ""]) =>
    PurchaseLine.parse({ name: name!.slice(0, 120), estimate: estimate.slice(0, 80), buyer: /^neon1$/i.test(buyer) ? "neon1" : "client", why: why.slice(0, 300), example: example.slice(0, 300) }));
}


// An option's hours by piece of work edit as lines: "work | hours"
const basisOf = (list: BasisLine[] = []) => list.map((x) => `${x.work} | ${x.hours}`).join("\n");
function parseBasis(text: string): BasisLine[] {
  return text.split("\n").map((l) => l.split("|").map((x) => x.trim())).filter((x) => x[0] && Number.isFinite(Number(x[1]))).map(([work, hours]) => BasisLine.parse({ work: work!.slice(0, 160), hours: Number(hours) }));
}


// A comment as the API returns it
interface Comment {
  id: string;
  at: string;
  authorId: string;
  authorName: string;
  body: string;
}


// --- Editing draft ----------------------------------------------------------------


/** The fields the panel edits, as form values (no owner, date, deliverable, or part is an empty string). `f` holds a
 * kind's own fields as text: an option's cost, timeline, hours, outside costs, result, scores, and recommendation; a measure's unit,
 * starting point, and target */
type Draft = { title: string; body: string; status: string; assigneeId: string; requestedBy: string; dueDate: string; priority: string; startDate: string; labelIds: string[]; deliverableId: string; partId: string; f: Record<string, string> };
const draftOf = (i: Item): Draft => ({
  title: i.title, body: i.body, status: i.status, assigneeId: i.assigneeId ?? "", requestedBy: i.requestedBy ?? "", dueDate: i.dueDate ?? "", priority: i.priority ?? "none", startDate: i.startDate ?? "", labelIds: i.labelIds ?? [],
  deliverableId: i.deliverableId ?? "", partId: i.partId ?? "", f: kindFields(i),
});

/** What a blocked item waits on, in the words its owner wrote, for the card face and lists. Only work kinds
 * with free-form fields keep it (a kind with its own schema would drop the key) */
const takesWait = (kind: ItemKind) => !itemFields[kind];
export function waitsOn(i: Item) {
  const w = i.status === "blocked" && takesWait(i.kind) ? i.fields.waitingOn : undefined;
  return typeof w === "string" && w.trim() ? w.trim() : undefined;
}

/** A kind's own editable fields as text, so they edit like the rest */
function kindFields(i: Item): Record<string, string> {
  if (i.kind === "option") {
    const o = OptionFields.parse(i.fields);
    return { cost: o.cost, timeline: o.timeline, hours: o.hours, outsideCosts: o.outsideCosts, result: o.result, ifEndedEarly: o.ifEndedEarly ?? "", costScore: String(o.costScore), qualityScore: String(o.qualityScore), effortScore: String(o.effortScore), recommended: o.recommended ? "yes" : "", adds: o.adds ?? "", purchases: linesOf(o.purchases),
      // How it's priced: an hourly estimate with its rate and range of hours (the default for a new option), fixed for a small job, or as written
      pricing: o.pricing ?? (o.cost ? "" : "estimate"), rateCents: o.rateCents === undefined ? "" : String(o.rateCents / 100), hoursLow: o.hoursLow === undefined ? "" : String(o.hoursLow), hoursHigh: o.hoursHigh === undefined ? "" : String(o.hoursHigh), depositPercent: o.depositPercent === undefined ? "" : String(o.depositPercent), basis: basisOf(o.basis), why: o.why };
  }
  if (i.kind === "purchase") {
    const x = PurchaseFields.parse(i.fields);
    return { estimate: x.estimate, amount: x.amount === undefined ? "" : String(x.amount), actual: x.actual, vendor: x.vendor, buyer: x.buyer, why: x.why, example: x.example };
  }
  if (i.kind === "metric") {
    const m = MetricFields.parse(i.fields);
    return { unit: m.unit, baseline: m.baseline === undefined ? "" : String(m.baseline), target: m.target === undefined ? "" : String(m.target), limit: m.limit ?? "" };
  }
  if (i.kind === "change") return { time: String(i.fields.time ?? ""), cost: String(i.fields.cost ?? ""), amount: i.fields.amount === undefined ? "" : String(i.fields.amount), phase: String(i.fields.phase ?? "") };
  if (i.kind === "care") return { hours: i.fields.hours === undefined ? "" : String(i.fields.hours), renews: String(i.fields.renews ?? "") };
  if (i.kind === "risk") {
    const r = i.fields as Record<string, unknown>;
    return { likelihood: String(r.likelihood ?? "medium"), impact: String(r.impact ?? "medium"), mitigation: String(r.mitigation ?? "") };
  }
  if (takesWait(i.kind)) return { waitingOn: typeof i.fields.waitingOn === "string" ? i.fields.waitingOn : "", ...(i.kind === "asset" ? { heldBy: String(i.fields.heldBy ?? ""), vendor: isVendor(i) ? "yes" : "" } : {}) };
  return {};
}

/** The text values back as the API's types: scores and numbers as numbers, the recommendation as yes or no */
function typed(key: string, v: string): unknown {
  if (key.endsWith("Score")) return Number(v);
  if (key === "recommended") return v === "yes";
  if (key === "vendor") return v === "yes" || null;
  if (key === "purchases") return parseLines(v);
  if (key === "basis") return parseBasis(v);
  // A blank kind of price or number clears it (the API takes null as "remove this field")
  if (key === "pricing" || key === "adds" || key === "phase") return v || null;
  if (key === "rateCents") { const n = optionalNumber(v); return n.ok && n.value !== undefined ? Math.round(n.value * 100) : null; }
  if (key === "hoursLow" || key === "hoursHigh") { const n = optionalNumber(v); return n.ok && n.value !== undefined ? n.value : null; }
  // The deposit share: a whole percent from 0 to 100; blank goes back to the usual 30
  if (key === "depositPercent") { const n = optionalNumber(v.replace("%", "")); return n.ok && n.value !== undefined ? Math.min(100, Math.max(0, Math.round(n.value))) : null; }
  // Only called once the panel has checked the text (numberProblem); blank leaves the value unset
  // A care plan's hours and renewal day: blank removes them
  if (key === "hours") { const n = optionalNumber(v); return n.ok && n.value !== undefined && n.value > 0 ? n.value : null; }
  if (key === "renews") return v || null;
  if (key === "waitingOn" || key === "heldBy") return v.trim() || null;
  if (key === "baseline" || key === "target") { const n = optionalNumber(v); return n.ok ? n.value : undefined; }
  // The added cost in whole dollars, so someone with an approval limit can approve it; blank clears it
  if (key === "amount") { const n = optionalNumber(v.replace(/[$,]/g, "")); return n.ok && n.value !== undefined && n.value > 0 ? Math.round(n.value) : null; }
  if (key === "limit") return v || null;
  return v;
}

const NUMBER_FIELDS = ["rateCents", "hoursLow", "hoursHigh", "depositPercent", "hours", "amount", "baseline", "target"];
/** Why a changed field can't be saved as typed, if it can't */
function fieldsProblem(f: Record<string, string>, was: Record<string, string>, kind: ItemKind): string | undefined {
  // Only a price this save writes: one already stored never blocks another edit
  if (kind === "option" && (f.cost !== was.cost || f.pricing !== was.pricing)) {
    const bad = priceTextProblem({ pricing: (f.pricing || undefined) as "fixed" | "estimate" | undefined, cost: f.cost });
    if (bad) return bad;
  }
  for (const k of NUMBER_FIELDS) {
    if (k === "hours" && kind !== "care") continue;
    const v = f[k];
    if (v === undefined || v === was[k]) continue;
    const bad = numberProblem(k === "depositPercent" ? v.replace("%", "") : k === "amount" ? v.replace(/[$,]/g, "") : v);
    if (bad) return bad;
  }
  if (f.basis !== undefined && f.basis !== was.basis) {
    const line = f.basis.split("\n").find((l) => { const [work, hours] = l.split("|").map((x) => x.trim()); return work && !(hours && Number.isFinite(Number(hours))); });
    if (line) return `Add the hours after "|" in: ${line.trim().slice(0, 40)}`;
  }
  return undefined;
}

/** The PATCH fields for what the draft changed from `from`; empty owner and due date clear them */
function changesFrom(draft: Draft, from: Item): Record<string, unknown> {
  const was = draftOf(from);
  const out: Record<string, unknown> = {};
  if (draft.title !== was.title) out.title = draft.title;
  if (draft.body !== was.body) out.body = draft.body;
  if (draft.status !== was.status) out.status = draft.status;
  if (draft.assigneeId !== was.assigneeId) out.assigneeId = draft.assigneeId || null;
  if (draft.requestedBy !== was.requestedBy) out.requestedBy = draft.requestedBy || null;
  if (draft.dueDate !== was.dueDate) out.dueDate = draft.dueDate || null;
  if (draft.priority !== was.priority) out.priority = draft.priority;
  if (draft.startDate !== was.startDate) out.startDate = draft.startDate || null;
  if (draft.labelIds.join() !== was.labelIds.join()) out.labelIds = draft.labelIds;
  if (draft.deliverableId !== was.deliverableId) out.deliverableId = draft.deliverableId || null;
  if (draft.partId !== was.partId) out.partId = draft.partId || null;
  // Only the kind's fields that changed are sent; the API merges them into the rest
  const fields = Object.fromEntries(Object.keys(draft.f).filter((k) => draft.f[k] !== was.f[k]).map((k) => [k, typed(k, draft.f[k]!)]));
  if (Object.keys(fields).length) out.fields = fields;
  return out;
}


/** Who may delete an item: writers, minus what the API refuses by kind (itemRefusal: records, options,
 * invoices, payments, hours) */
export function useMayDelete(item: Item) {
  const { canWrite } = useOrg();
  const me = useSession();
  return canWrite && !itemRefusal(item, me.operator, "delete");
}

/** Who may change an item's fields or state: writers, minus what the API refuses by kind, and put-away work */
function useMayEdit(item: Item) {
  const { canWrite } = useOrg();
  const me = useSession();
  return mayEditItem(item, canWrite, me.operator);
}


// The round mark a state carries in the Work list (work/list-layout.tsx), so a status reads the same here; one with none reads as an open circle
const STATE_ICONS = { backlog: CircleDashed, open: Circle, doing: CircleDot, blocked: CircleAlert, done: CircleCheck, cancelled: Ban } as const;

/** One fact: its name in a fixed column, its value beside it. The control inside is the field itself, with no box at rest */
function Fact({ label, mark, empty, children }: { label: string; mark?: ReactNode; empty?: boolean; children: ReactNode }) {
  return (
    <label className={`pfact${empty ? " is-empty" : ""}`}>
      <span className="pfact-k">{label}</span>
      <span className="pfact-v">{mark}{children}</span>
    </label>
  );
}

/** A fact nobody here can change: plain text, no box */
function FactText({ label, mark, empty, children }: { label: string; mark?: ReactNode; empty?: boolean; children: ReactNode }) {
  return (
    <div className={`pfact${empty ? " is-empty" : ""}`}>
      <span className="pfact-k">{label}</span>
      <span className="pfact-v">{mark}<span className="pfact-t">{children}</span></span>
    </div>
  );
}

/** A date as a fact. An empty one says "No date" over the same control: iPhone paints today's date in pale digits otherwise,
 * which reads as a date someone set. Pressing it opens the picker */
function DateFact({ label, value, max, editable, onChange }: { label: string; value: string; max?: string; editable: boolean; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  if (!editable) return <FactText label={label} empty={!value}>{value ? dateLabel(value) : "No date"}</FactText>;
  return (
    <label className={`pfact pfact-date${value ? "" : " is-empty"}`}>
      <span className="pfact-k">{label}</span>
      <span className="pfact-v">
        <DateInput ref={input} value={value} max={max} onCommit={onChange} onClick={() => { try { input.current?.showPicker?.(); } catch { /* the browser has no picker to open, or one is open */ } }} />
        {!value && <span className="pfact-none" aria-hidden="true">No date</span>}
      </span>
    </label>
  );
}


/**
 * The panel for one item; closes on Escape, a backdrop tap, or the X. Typed text that is not saved asks first.
 *
 * Editing works against the version the panel opened with (`base`), not whatever the 15-second
 * refresh last brought in. A clean draft follows newer versions; a dirty one is never replaced, the
 * panel says a newer version exists, and Save sends the base version so the API's 409 opens the
 * yours-or-theirs choice instead of silently writing over the other person's change
 */
export function ItemPanel({ item, label, path, open, onClose }: { item: Item; label: string; path: string; open: boolean; onClose: () => void }) {
  const { org, mayOn } = useOrg();
  const me = useSession();
  // Options are neon1's proposals: the client reads, comments on, and approves them, but doesn't edit
  // them. An approved option is part of its decision's record, so nobody edits it
  // Put-away work reads only, until neon1 restores it
  const canWrite = useMayEdit(item);
  const mayDelete = useMayDelete(item);
  const deleteItem = useDeleteItem(path);
  const toast = useToast();
  const toCalendar = useToCalendar(", on Home,");
  const ask = useAsk();
  const refresh = useRefresh(org.id);
  const members = useMembers(org.id);
  const write = useWrite();
  // Planning: the project's items, labels, parts, and deliverables, read while the panel is open on work
  const planned = isWorkKind(item.kind);
  // A change is the client's ask and neon1's answer: who owns it, its priority, and its dates are neon1's planning
  const askOnly = item.kind === "change" && !me.operator;
  const pid = item.projectId;
  const project = useProject(org.id, open ? pid : undefined);
  const labels = useLabels(org.id, open && planned ? pid : undefined).data;
  const parts = useParts(org.id, open && planned ? pid : undefined).data;
  const deliverables = useDeliverables(org.id, open && planned ? pid : undefined).data;
  const projectItems = project.data?.items;
  const mayTriage = useMayTriage(project.data?.project);
  const openItem = useOpenItem();
  const archive = useArchive(org.id, pid);
  // Moving to another project closes the panel: the item is no longer in this one
  const mover = useMoveItem(pid, onClose);
  const [managing, setManaging] = useState(false);
  const today = todayIn(org.timeZone);
  const [base, setBase] = useState(item);
  const [draft, setDraft] = useState(() => draftOf(item));
  // The newer record from a 409, shown beside the draft until the person chooses
  const [conflict, setConflict] = useState<Item>();
  const [note, setNote] = useState("");
  const [saving, runSave] = useSubmit();
  const [posting, runPost] = useSubmit();
  // Opening (or reopening) starts from the newest record; only the open/close change resets the draft
  useEffect(() => {
    if (!open) return;
    setBase(item);
    setDraft(draftOf(item));
    setConflict(undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const dirty = Object.keys(changesFrom(draft, base)).length > 0;
  const draftNow = useRef(draft);
  draftNow.current = draft;
  // The saved record the next write is made against, and the writes waiting their turn: a second change made while
  // one is saving goes after it, on the version that save returns
  const baseNow = useRef(base);
  baseNow.current = base;
  const queue = useRef(Promise.resolve());
  // A newer record while open: a clean draft moves to it; a dirty draft stays and the notice shows
  useEffect(() => {
    if (open && !dirty && item.version > base.version) {
      setBase(item);
      setDraft(draftOf(item));
    }
  }, [open, dirty, item, base.version]);
  const newer = item.version > base.version ? item : undefined;
  // Typed text that isn't saved is never dropped silently: closing (the X, Escape, the backdrop) asks first. Status, owner, and the
  // other facts save as they change, so only typing counts. A close after a save, a delete, or an archive has nothing to lose
  const leave = async () => !((canWrite && dirty) || note.trim()) || ask({ title: "Discard your changes?", yes: "Discard", danger: true });
  const requestClose = async () => { if (open && await leave()) onClose(); };
  const nameOf = (uid?: string) => members.data?.find((m) => m.userId === uid)?.name || "Someone";
  // Drop the local edit and continue from the newest record the panel knows of
  const takeTheirs = (theirs: Item) => {
    const latest = theirs.version >= item.version ? theirs : item;
    setBase(latest);
    setDraft(draftOf(latest));
    setConflict(undefined);
  };
  // Comments and history load only while the panel is open
  const thread = useQuery({ queryKey: ["comments", item.id], queryFn: () => read<{ comments: Comment[]; history: AuditEvent[] }>(`${path}/items/${item.id}/comments`, { comments: "array", history: "array" }), enabled: open });

  // While open for editing, show others that this item is being edited; the marker expires on its own
  useEffect(() => {
    if (!open || !canWrite) return;
    const mark = () => void api(`${path}/edits`, { method: "POST", body: { recordId: item.id } }).catch(() => undefined);
    mark();
    const beat = window.setInterval(mark, 45_000);
    return () => {
      window.clearInterval(beat);
      void api(`${path}/edits/${item.id}`, { method: "DELETE" }).catch(() => undefined);
    };
  }, [open, canWrite, item.id, path]);

  // The statuses this kind allows, keeping an approved option's status as it is
  const choices = statusChoices(base.kind, base.status);

  // Save only what the person changed since the base, guarded by `version`: the base on a first save,
  // the newer record after "Keep mine", so only the fields they edited overwrite the other person's
  // A slow save that finishes after the person kept editing doesn't close the panel or clear their newer
  // text: the saved version becomes the base, and what they typed since stays as the draft (EP-06)
  const save = (version: number) => runSave(async () => {
    await queue.current;
    const sent = draftNow.current;
    // New numbers on something already approved end that approval: say so before saving, never after
    // After "Keep mine" the approval in force is the newer record's, which the other person may have just given
    const ends = endsApproval(conflict && conflict.version === version ? conflict : baseNow.current, (changesFrom(sent, baseNow.current).fields ?? {}) as Record<string, unknown>);
    if (ends && !await ask({ title: `This ends ${ends.name}'s approval`, body: `${ends.name} approved the numbers as they were on ${dateLabel(ends.at)}. That approval stays on record. The new numbers need new initials.`, yes: "Save and ask again" })) return;
    try {
      const saved = await api<Item>(`${path}/items/${item.id}`, { method: "PATCH", body: { version: Math.max(version, baseNow.current.version), ...changesFrom(sent, baseNow.current) } });
      setConflict(undefined);
      if (draftNow.current !== sent && saved && typeof saved === "object" && "version" in saved) {
        setBase(saved);
        toast("Saved. Your newer edits are still here.");
      } else if (note.trim()) {
        if (saved && typeof saved === "object" && "version" in saved) setBase(saved);
        toast("Saved. Your comment isn't sent yet.");
      } else {
        toast("Saved");
        onClose();
      }
    } catch (e) {
      // A 409 carries the newer record for items; without it, keep the draft and say what happened
      const theirs = e instanceof HttpError && e.status === 409 ? (e.body.current as Item | undefined) : undefined;
      if (theirs?.id === item.id) setConflict(theirs);
      else toast(clashed(e) ? "Someone changed this first. Your text is still here. Check the newer version, then save again." : problem(e));
    }
    refresh();
  });
  // Status, owner, and due date save the moment they change, as Linear's properties do: only that field, from
  // the saved record, so a half-typed title or details stays a draft for Save
  // A start date after the due date is refused here, before anything is sent
  const setNow = (patch: Partial<Draft>) => {
    const next = { ...draftNow.current, ...patch };
    const clash = ("startDate" in patch || "dueDate" in patch) ? datesProblem(next.startDate, next.dueDate) : undefined;
    if (clash) { toast(clash); return; }
    setDraft((d) => ({ ...d, ...patch }));
    queue.current = queue.current.then(async () => {
      const from = baseNow.current;
      const body = changesFrom({ ...draftOf(from), ...patch }, from);
      if (!Object.keys(body).length) return;
      try {
        const saved = await api<Item>(`${path}/items/${item.id}`, { method: "PATCH", body: { version: from.version, ...body } });
        if (saved && typeof saved === "object" && "version" in saved) { baseNow.current = saved; setBase(saved); }
        toast("Saved");
      } catch (e) {
        const theirs = e instanceof HttpError && e.status === 409 ? (e.body.current as Item | undefined) : undefined;
        if (theirs?.id === item.id) setConflict(theirs);
        else toast(problem(e));
      }
      refresh();
    });
  };
  const setProp = (field: "status" | "assigneeId" | "requestedBy" | "dueDate" | "priority" | "startDate" | "deliverableId" | "partId", value: string) => setNow({ [field]: value });
  // Delete after the are-you-sure, against the version the panel opened with
  const remove = async () => {
    if (await deleteItem(base, label)) onClose();
  };
  // Add a comment, then reload the thread; one at a time, so a double click posts once
  const comment = () => runPost(async () => {
    const sent = note;
    try {
      await apiOnce(`${path}/items/${item.id}/comments`, { body: note });
      // Cleared only if the box still holds what was posted (EP-06)
      setNote((now) => (now === sent ? "" : now));
      void thread.refetch();
    } catch (e) {
      toast(problem(e));
    }
  });
  // Deleting a comment asks first, like every delete
  const deleteComment = async (id: string) => {
    if (!(await ask({ title: "Delete this comment?", body: "It's deleted for everyone on this project.", yes: "Delete", danger: true }))) return;
    try {
      await api(`${path}/items/${item.id}/comments/${id}`, { method: "DELETE" });
      void thread.refetch();
    } catch (e) {
      toast(problem(e));
    }
  };
  const active = members.data?.filter((m) => m.status !== "deactivated") ?? [];
  const owner = draft.assigneeId ? members.data?.find((m) => m.userId === draft.assigneeId) : undefined;
  const editStatus = canWrite && base.status !== "approved";
  // Text that isn't a number, or an hours line without its hours, would be saved as nothing
  const unreadable = fieldsProblem(draft.f, draftOf(base).f, base.kind);
  const StateIcon = STATE_ICONS[draft.status as keyof typeof STATE_ICONS] ?? Circle;
  const stateMark = <StateIcon className="pfact-mark" data-state={draft.status} size={16} aria-hidden="true" />;
  // Folded by what's saved, so choosing a value doesn't move the field out from under the person
  const kept = draftOf(base);
  const planning = kept.priority !== "none" || kept.startDate || kept.partId || kept.deliverableId;
  const scheduling = planned && !askOnly && (
    <>
      {canWrite ? (
        <Fact label="Priority" empty={draft.priority === "none"}>
          <select value={draft.priority} onChange={(e) => setProp("priority", e.target.value)}>
            {PRIORITY_ORDER.map((p) => <option key={p} value={p}>{PRIORITY_WORDS[p]}</option>)}
          </select>
        </Fact>
      ) : <FactText label="Priority" empty={draft.priority === "none"}>{PRIORITY_WORDS[draft.priority] ?? draft.priority}</FactText>}
      <DateFact label="Start" value={draft.startDate} max={draft.dueDate || undefined} editable={canWrite} onChange={(v) => setProp("startDate", v)} />
      {(me.operator || draft.partId) && (canWrite && me.operator ? (
        <Fact label="Part" empty={!draft.partId}>
          <select value={draft.partId} onChange={(e) => setProp("partId", e.target.value)}>
            <option value="">None</option>
            {(parts ?? []).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </Fact>
      ) : <FactText label="Part" empty={!draft.partId}>{(parts ?? []).find((s) => s.id === draft.partId)?.name ?? "None"}</FactText>)}
      {(me.operator || draft.deliverableId) && (canWrite && me.operator ? (
        <Fact label="Deliverable" empty={!draft.deliverableId}>
          <select value={draft.deliverableId} onChange={(e) => setProp("deliverableId", e.target.value)}>
            <option value="">None</option>
            {(deliverables ?? []).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </Fact>
      ) : <FactText label="Deliverable" empty={!draft.deliverableId}>{(deliverables ?? []).find((d) => d.id === draft.deliverableId)?.name ?? "None"}</FactText>)}
    </>
  );
  // Put finished work away, or bring it back (neon1's), and delete. A refusal shows its reason in the menu
  const choice = archiveChoice(item);
  // Typed text that isn't saved asks first, as closing does
  const go = canWrite ? mover.action(item, projectItems) : undefined;
  const copy = canWrite ? mover.duplicate(item, projectItems) : undefined;
  const actions = [
    ...(go ? [{ ...go, run: () => void leave().then((ok) => ok && go.run()) }] : []),
    ...(copy ? [{ ...copy, run: () => void leave().then((ok) => ok && copy.run()) }] : []),
    ...(me.operator && planned ? [{ label: choice.label, reason: choice.reason, run: () => void (choice.label === "Archive" ? leave().then((ok) => ok && archive.put(item).then((put) => put && onClose())) : archive.restore(item)) }] : []),
    ...(mayDelete ? [{ label: "Delete", danger: true, run: () => void remove() }] : []),
  ];
  // Only a saved date, so the file never holds a day that a half-made edit shows
  const projectKey = project.data?.project.key;
  const calEntry: CalEntry | undefined = item.dueDate && item.dueDate === draft.dueDate && projectKey && !item.archivedAt
    ? { date: item.dueDate, title: item.title, kind: item.kind, source: "work", projectKey, itemId: item.id, done: isFinished(item.status), overdue: false, mine: false } : undefined;
  return (
    <Dialog open={open} onClose={() => void requestClose()} ownClose label={`${label}: ${item.title}`} title={label} headActions={actions.length ? <RowMenu label="More" actions={actions} /> : undefined} settingsHeader className="sheet item-panel">
      {/* The close button takes first focus, so the title isn't selected on open */}
      {/* Whose request it is, or that it's put away. What kind of thing it is stands in the head */}
      {(item.kind === "request" || item.archivedAt) && <p className="eyebrow panel-whose">{item.kind === "request" && <span className="pl-whose">{org.name}{project.data && ` · ${project.data.project.key} ${project.data.project.name}`}{thread.data?.history.at(-1)?.action === "request.created" ? ` · from ${nameOf(thread.data.history.at(-1)!.actorId)}` : ""}</span>}{item.archivedAt && <> <span className="tag">Archived</span></>}</p>}
      {/* Someone saved while this draft was dirty: the draft stays, and the person decides */}
      {canWrite && dirty && newer && (
        <div className="notice newer" role="status">
          <span>{nameOf(newer.updatedBy)} saved a newer version while you were editing. Your changes are kept; Save asks which version to keep.</span>
          <Act icon={RotateCcw} label="Discard mine and load theirs" tone="danger" confirm={{ title: "Discard your changes?", body: "Your edits here are dropped and the newer version loads.", yes: "Discard mine" }} run={() => takeTheirs(newer)} />
        </div>
      )}
      {canWrite ? (
        <textarea className="title-input" aria-label="Title" rows={1} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value.replace(/\n/g, " ") })} maxLength={160} />
      ) : <h2>{item.title}</h2>}
      {/* Made with "Make a to-do" in a page (components/page-items.tsx): back to the words it came from */}
      {typeof item.fields.page === "string" && (
        <p className="helper"><button data-content="" type="button" className="linkish" onClick={() => void leave().then((ok) => { if (ok) { onClose(); write.open({ pid: item.projectId, id: String(item.fields.page) }); } })}>Made from a page</button></p>
      )}
      {/* Status, owner, and due date as facts (Linear's issue page): the name on the left, the field on the right, no box until it is pointed at */}
      {/* A posted status update is words to read: it has no status, owner, or due date */}
      {item.kind !== "update" && <div className="panel-facts">
        {editStatus ? (
          <Fact label="Status" mark={stateMark}>
            <select value={draft.status} onChange={(e) => setProp("status", e.target.value)}>
              {[...new Set([draft.status, ...choices])].map((s) => <option key={s} value={s}>{statusWord(base.kind, s)}</option>)}
            </select>
          </Fact>
        ) : <FactText label="Status" mark={stateMark}>{statusWord(base.kind, draft.status)}</FactText>}
        {askOnly ? null : canWrite ? (
          <Fact label="Owner" mark={owner ? <Avatar id={owner.userId} name={owner.name || owner.email} size={24} /> : undefined} empty={!draft.assigneeId}>
            <select value={draft.assigneeId} onChange={(e) => setProp("assigneeId", e.target.value)}>
              <option value="">No one yet</option>
              {active.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}
            </select>
          </Fact>
        ) : <FactText label="Owner" mark={owner ? <Avatar id={owner.userId} name={owner.name || owner.email} size={24} /> : undefined} empty={!draft.assigneeId}>{owner ? owner.name || owner.email : "No one yet"}</FactText>}
        {/* Who the request came from, whose name the proposal is prepared for: neon1 sets it on one it wrote down for them */}
        {item.kind === "request" && (canWrite && me.operator && (!item.requestedBy || item.requestNamedBy) ? (
          <Fact label="Asked by" empty={!draft.requestedBy}>
            <select value={draft.requestedBy} onChange={(e) => setProp("requestedBy", e.target.value)}>
              <option value="">Not named</option>
              {active.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}
            </select>
          </Fact>
        ) : draft.requestedBy ? <FactText label="Asked by">{members.data?.find((m) => m.userId === draft.requestedBy)?.name || "Former member"}</FactText> : null)}
        {(!askOnly || draft.dueDate) && <DateFact label="Due" value={draft.dueDate} editable={canWrite && !askOnly} onChange={(v) => setProp("dueDate", v)} />}
        {/* The saved due date in the person's own calendar: a file with that one date (to-calendar.tsx) */}
        {calEntry && <button type="button" className="linkish small pfact-cal" onClick={() => void toCalendar(calEntry, `/o/${org.slug}${calendarPath(calEntry)}`)}>Add to calendar</button>}
        {planned && !askOnly && (item.kind === "request" && !planning ? (
          <details className="n1-fold n1-more pl-sched"><summary>Scheduling</summary>{scheduling}</details>
        ) : scheduling)}
      </div>}
      {/* Priority, dates, and where the work sits in the plan. Deliverable and part are neon1's to set */}
      {planned && (
        <>
          {labels && <Labels tid={org.id} pid={pid} labels={labels} selected={draft.labelIds} onChange={(ids) => setNow({ labelIds: ids })} editable={canWrite} onManage={canWrite ? () => setManaging(true) : undefined} />}
          {projectItems && <BlockedLine item={item} items={projectItems} tid={org.id} pid={pid} />}
        </>
      )}
      {/* Why a blocked card is stuck, shown on its face (Jira's and Linear's blocked reason) */}
      {"waitingOn" in draft.f && draft.status === "blocked" && (canWrite
        ? <label className="field">Waiting on<input value={draft.f.waitingOn} maxLength={120} placeholder="Who or what" onChange={(e) => setDraft({ ...draft, f: { ...draft.f, waitingOn: e.target.value } })} /></label>
        : waitsOn(item) ? <p className="small">Waiting on {waitsOn(item)}</p> : null)}
      {canWrite ? (
        <>
          <textarea aria-label="Details" placeholder="Details" value={draft.body} onChange={(e) => setDraft({ ...draft, body: e.target.value })} rows={4} />
          {looksSecret(draft.body) && <p className="small warn-text" role="status">{SECRET_HINT}</p>}
        </>
      ) : item.body ? <p className="pre">{item.body}</p> : null}
      {/* A request's decision, quietly; who may triage decides here as in the inbox */}
      {item.kind === "request" && (() => {
        const said = triageLine(item, projectItems ?? [], today);
        return (said || (mayTriage && !item.archivedAt)) ? (
          <div className="pl-triage">
            {said && <span className="tag">{said}</span>}
            {mayTriage && !item.archivedAt && projectItems && <TriageActions item={item} items={projectItems} tid={org.id} pid={pid} today={today} />}
          </div>
        ) : null;
      })()}
      {/* An option's terms and scores, and a measure's unit and range, edit here too */}
      {canWrite && <KindFields kind={item.kind} f={draft.f} onChange={(f) => setDraft({ ...draft, f })} approved={item.fields.revises || !project.data || isQuickFix(project.data.project) ? undefined : latestPhase(project.data.items)} phases={item.kind === "change" && me.operator && project.data ? phases(project.data.items).map((x) => ({ id: x.items.some((i) => i.id === item.id) ? String(item.fields.phase ?? "") : x.decision.id, title: x.decision.title.replace(/^Approved: /, "") })) : []} />}
      {item.status === "approved" && <p className="small muted">Approved, so its terms are locked in the decision record. A different plan is a new option.</p>}
      {planned && projectItems && (
        <>
          <SubItems item={item} items={projectItems} tid={org.id} path={path} editable={canWrite} onOpen={openItem} />
        </>
      )}
      {isRelatable(item.kind) && projectItems && <Relations item={item} items={projectItems} tid={org.id} pid={pid} editable={canWrite} onOpen={openItem} />}
      {/* The conversation: newest at the bottom, like a chat */}
      <h3 className="section-h">Comments</h3>
      {/* A failure says so with Try again; with no comments yet, only the box shows */}
      {gate([thread], { compact: true, what: "Loading comments…" })}
      {(thread.data?.comments.length ?? 0) > 0 && <ul className="comments">
        {thread.data?.comments.map((cm) => (
          <li key={cm.id}>
            <Avatar id={cm.authorId} name={cm.authorName} size={24} />
            <div>
              <b>{cm.authorName}</b> <time className="muted small">{ago(cm.at)}</time>
              <p className="pre">{cm.body}</p>
            </div>
            {mayOn(cm.authorId, "delete", "read") && <Act icon={Trash2} label="Delete" tone="danger" title="Delete comment" run={() => void deleteComment(cm.id)} />}
          </li>
        ))}
      </ul>}
      <form className="comment-box" onSubmit={(e) => { e.preventDefault(); if (note.trim()) void comment(); }}>
        <textarea aria-label="Write a comment" placeholder="Write a comment" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={4000} />
        <button className={`btn btn-sm ${note.trim() ? "btn-primary" : "btn-ghost"}`} disabled={!note.trim() || posting}>{posting ? "Sending…" : "Send"}</button>
      </form>
      {looksSecret(note) && <p className="small warn-text" role="status">{SECRET_HINT}</p>}
      {/* What happened to it and who did it, newest first, worded like Home's recent activity */}
      {(thread.data?.history.length ?? 0) > 0 && (
        <History events={thread.data!.history} />
      )}
      {mover.picker}
      {labels && projectItems && <LabelsManager open={managing} onClose={() => setManaging(false)} tid={org.id} pid={pid} labels={labels} items={projectItems} />}
      {/* Yours beside theirs for each field the person changed; Keep mine saves those fields over theirs */}
      <ConflictDialog
        open={Boolean(conflict)}
        who={nameOf(conflict?.updatedBy)}
        fields={conflict ? conflictRows(draft, base, conflict, (uid) => (uid ? members.data?.find((m) => m.userId === uid)?.name || "Someone" : "No one yet"), (id) => (id ? [...(parts ?? []), ...(deliverables ?? [])].find((x) => x.id === id)?.name ?? "Another" : "")) : []}
        onKeepMine={() => conflict && void save(conflict.version)}
        onTakeTheirs={() => conflict && takeTheirs(conflict)}
        onClose={() => setConflict(undefined)}
      />
      {/* Typed and not yet saved: the bar holds to the panel's foot, so Save is never scrolled away */}
      {canWrite && dirty && (
        <div className="save-bar">
          <button className="btn btn-primary" disabled={!draft.title.trim() || saving || Boolean(unreadable)} onClick={() => void save(base.version)}>{saving ? "Saving…" : "Save"}</button>
          <button className="btn btn-ghost" onClick={() => setDraft(draftOf(base))}>Discard</button>
          {unreadable && <span className="small warn-text" role="status">{unreadable}</span>}
        </div>
      )}
    </Dialog>
  );
}


/** One row per field the person changed: their value beside the newer record's, in plain words */
function conflictRows(draft: Draft, base: Item, theirs: Item, person: (uid: string) => string, name: (id: string) => string) {
  const mine = changesFrom(draft, base);
  const t = draftOf(theirs);
  const rows: { label: string; mine: string; theirs: string }[] = [];
  if ("title" in mine) rows.push({ label: "Title", mine: draft.title, theirs: t.title });
  if ("body" in mine) rows.push({ label: "Details", mine: draft.body, theirs: t.body });
  if ("status" in mine) rows.push({ label: "Status", mine: statusWord(base.kind, draft.status), theirs: statusWord(base.kind, t.status) });
  if ("assigneeId" in mine) rows.push({ label: "Owner", mine: person(draft.assigneeId), theirs: person(t.assigneeId) });
  if ("requestedBy" in mine) rows.push({ label: "Asked by", mine: person(draft.requestedBy), theirs: person(t.requestedBy) });
  if ("dueDate" in mine) rows.push({ label: "Due", mine: draft.dueDate, theirs: t.dueDate });
  if ("priority" in mine) rows.push({ label: "Priority", mine: PRIORITY_WORDS[draft.priority] ?? draft.priority, theirs: PRIORITY_WORDS[t.priority] ?? t.priority });
  if ("startDate" in mine) rows.push({ label: "Start", mine: draft.startDate, theirs: t.startDate });
  const count = (ids: string[]) => (ids.length === 1 ? "1 label" : `${ids.length} labels`);
  if ("labelIds" in mine) rows.push({ label: "Labels", mine: draft.labelIds.length ? count(draft.labelIds) : "", theirs: t.labelIds.length ? count(t.labelIds) : "" });
  if ("partId" in mine) rows.push({ label: "Part", mine: name(draft.partId), theirs: name(t.partId) });
  if ("deliverableId" in mine) rows.push({ label: "Deliverable", mine: name(draft.deliverableId), theirs: name(t.deliverableId) });
  // A kind's own fields (cost, scores, unit, and so on), one row each
  for (const k of Object.keys((mine.fields as Record<string, unknown> | undefined) ?? {})) rows.push({ label: k, mine: draft.f[k] ?? "", theirs: t.f[k] ?? "" });
  return rows;
}


// Scores run 1 to 5 where 5 is always the better end, so the words match the option card's meters
const SCORE_CHOICES: Record<string, string[]> = {
  costScore: ["Highest", "High", "Medium", "Low", "Lowest"],
  qualityScore: ["Basic", "Fair", "Good", "Very good", "Best"],
  effortScore: ["Heaviest", "Heavy", "Medium", "Light", "Lightest"],
};


/** The editors for a kind's own fields; kinds without any show nothing */
function KindFields({ kind, f, onChange, approved, phases: inForce = [] }: { kind: ItemKind; f: Record<string, string>; onChange: (f: Record<string, string>) => void; approved?: Item; phases?: { id: string; title: string }[] }) {
  const set = (k: string, v: string) => onChange({ ...f, [k]: v });
  const me = useSession();
  // neon1 bills what it buys at the actual cost, so only neon1 types it
  const costByNeon1 = f.buyer === "neon1" && !me.operator;
  // An estimate's numbers as they stand in the form, to preview the line the client will read
  const estimate = f.pricing === "estimate";
  const num = (v?: string) => { const n = optionalNumber(v ?? ""); return n.ok ? n.value : undefined; };
  const rate = num(f.rateCents);
  const price = estimate ? priceOf({ pricing: "estimate", rateCents: rate === undefined ? undefined : Math.round(rate * 100), hoursLow: num(f.hoursLow), hoursHigh: num(f.hoursHigh) }) : undefined;
  // Any price in numbers (an estimate, or a fixed price written as one), for the deposit's preview
  const pct = num((f.depositPercent ?? "").replace("%", ""));
  const priced = priceOf({ pricing: (f.pricing || undefined) as "fixed" | "estimate" | undefined, cost: f.cost, rateCents: rate === undefined ? undefined : Math.round(rate * 100), hoursLow: num(f.hoursLow), hoursHigh: num(f.hoursHigh), depositPercent: pct ?? DEFAULT_DEPOSIT_PERCENT });
  if (kind === "option") return (
    <div className="props">
      {/* How the price works. An estimate is hours at a rate: its cost and hours lines are worked out
          from the numbers, so they can't disagree with what gets invoiced */}
      <label>Kind of price
        <select value={f.pricing ?? ""} onChange={(e) => set("pricing", e.target.value)}>
          <option value="estimate">Estimate: hours at a rate, with a range</option>
          <option value="fixed">Fixed price, for a small, well-defined job</option>
          <option value="">As written below</option>
        </select>
      </label>
      {estimate ? (
        <>
          {!DEMO && <label>Rate an hour<Money value={f.rateCents ?? ""} onChange={(v) => set("rateCents", v)} placeholder="e.g. 100" /></label>}
          <label>Hours, low end<input inputMode="decimal" value={f.hoursLow ?? ""} onChange={(e) => set("hoursLow", e.target.value)} placeholder="e.g. 20" /></label>
          <label>Hours, high end<input inputMode="decimal" value={f.hoursHigh ?? ""} onChange={(e) => set("hoursHigh", e.target.value)} placeholder="e.g. 24" /></label>
          <p className="small muted" style={{ gridColumn: "1 / -1", margin: 0 }}>{price ? `Shown as “${priceLine(price)}”, ${hoursRange(price as Extract<Price, { kind: "estimate" }>)}. Billed for the hours logged, never past the high end.` : "Add the rate and the high end of the hours to price this option."}</p>
        </>
      ) : (
        <>
          <label>Cost<input value={f.cost ?? ""} onChange={(e) => set("cost", e.target.value)} placeholder="e.g. $4,800 fixed" maxLength={80} /></label>
          {/* neon1's own working time */}
          <label>Hours<input value={f.hours ?? ""} onChange={(e) => set("hours", e.target.value)} placeholder="e.g. about 10 hours" maxLength={80} /></label>
          <label style={{ gridColumn: "1 / -1" }}>If it ends early<textarea rows={2} value={f.ifEndedEarly ?? ""} onChange={(e) => set("ifEndedEarly", e.target.value)} maxLength={600} placeholder="Milestone or partial-work values, e.g. assessment $600, build $2,400, handover $400" /></label>
        </>
      )}
      <label>Timeline<input value={f.timeline ?? ""} onChange={(e) => set("timeline", e.target.value)} placeholder="e.g. 3 weeks" maxLength={80} /></label>
      {/* The share asked up front: the usual 30%, or what the client agreed (50%, or 0 for none) */}
      {priced && (
        <>
          <label>Deposit up front<span className="affix"><input inputMode="numeric" value={f.depositPercent ?? ""} onChange={(e) => set("depositPercent", e.target.value)} placeholder="30" aria-describedby="deposit-say" /><span className="affix-after" aria-hidden="true">%</span></span></label>
          <p id="deposit-say" className="small muted" style={{ gridColumn: "1 / -1", margin: 0 }}>{paymentPlan(priced).join("; ")}.{pct === undefined ? " Leave it blank for the usual 30%." : ""}</p>
        </>
      )}
      {/* Where the hours go, so the price can be checked against the work */}
      <label style={{ gridColumn: "1 / -1" }}>How the hours add up
        <textarea rows={4} value={f.basis ?? ""} onChange={(e) => set("basis", e.target.value)} placeholder="One per line: piece of work | hours" />
        <span className="small muted">One per line: piece of work | hours.{f.basis?.trim() ? ` ${hoursText(parseBasis(f.basis).reduce((n, x) => n + x.hours, 0))} in all.` : ""}</span>
      </label>
      {/* What the client pays vendors directly, and the checkable result */}
      <label>Outside costs<input value={f.outsideCosts ?? ""} onChange={(e) => set("outsideCosts", e.target.value)} placeholder="e.g. none. Runs in your existing AWS account" maxLength={160} /></label>
      <label>Result<input value={f.result ?? ""} onChange={(e) => set("result", e.target.value)} placeholder="e.g. exception list by 7 am (today: 2 hours by hand)" maxLength={300} /></label>
      {/* What the option expects to be bought; the client buys unless a line says neon1 */}
      <label style={{ gridColumn: "1 / -1" }}>Expected purchases
        <textarea rows={3} value={f.purchases ?? ""} onChange={(e) => set("purchases", e.target.value)} />
        <span className="small muted">One per line: name | estimate | client or neon1 | why | example. neon1 buys only with the client's initials, paid back at cost.</span>
      </label>
      <label className="check"><input type="checkbox" checked={f.recommended === "yes"} onChange={(e) => set("recommended", e.target.checked ? "yes" : "")} /> Recommended</label>
      {/* Work already approved: this is either instead of it, or its next phase */}
      {(approved || f.adds) && <label className="check" style={{ gridColumn: "1 / -1" }}><input type="checkbox" checked={Boolean(f.adds)} onChange={(e) => set("adds", e.target.checked ? approved?.id ?? "" : "")} /> Adds to what's approved, as its own piece of work. Left off, approving it replaces the current decision.</label>}
      <label style={{ gridColumn: "1 / -1" }}>Why this one, or when to pick it<textarea rows={2} value={f.why ?? ""} onChange={(e) => set("why", e.target.value)} maxLength={400} placeholder="e.g. It fixes the cause without changing how your team works day to day." /></label>
      {/* The three ratings read as one group, on one line at every width */}
      <fieldset className="ratings">
        <legend>Ratings</legend>
        {(["costScore", "qualityScore", "effortScore"] as const).map((k) => (
          <label key={k}>{{ costScore: "Cost", qualityScore: "Quality", effortScore: "Effort" }[k]}
            <select value={f[k]} onChange={(e) => set(k, e.target.value)}>
              {SCORE_CHOICES[k]!.map((w, i) => <option key={w} value={String(i + 1)}>{w}</option>)}
            </select>
          </label>
        ))}
      </fieldset>
    </div>
  );
  if (kind === "purchase") return (
    <div className="props">
      <label>Estimate<input value={f.estimate ?? ""} onChange={(e) => set("estimate", e.target.value)} placeholder="e.g. $400-$500" maxLength={80} /></label>
      <label>Estimate in dollars<input value={f.amount ?? ""} onChange={(e) => set("amount", e.target.value)} inputMode="numeric" placeholder="e.g. 450" /></label>
      {(!costByNeon1 || f.actual) && <label>Actual cost<input value={f.actual ?? ""} readOnly={costByNeon1} onChange={(e) => set("actual", e.target.value)} placeholder="e.g. $439.99" maxLength={80} /></label>}
      <label>Bought from<input value={f.vendor ?? ""} onChange={(e) => set("vendor", e.target.value)} placeholder="e.g. B&H Photo" maxLength={120} /></label>
      <label>Who buys
        <select value={f.buyer ?? "client"} disabled={costByNeon1 && Boolean(f.actual)} onChange={(e) => set("buyer", e.target.value)}>
          <option value="client">The client</option>
          <option value="neon1">neon1, paid back at cost</option>
        </select>
      </label>
      <label>Why<input value={f.why ?? ""} onChange={(e) => set("why", e.target.value)} maxLength={300} /></label>
      <label>Example<input value={f.example ?? ""} onChange={(e) => set("example", e.target.value)} placeholder="a model or a link" maxLength={300} /></label>
    </div>
  );
  if (kind === "asset") return (
    <div className="props">
      <label style={{ gridColumn: "1 / -1" }}>Kind
        <select value={f.vendor ?? ""} onChange={(e) => set("vendor", e.target.value)}>
          <option value="">System or account</option>
          <option value="yes">Vendor</option>
        </select>
      </label>
      <label style={{ gridColumn: "1 / -1" }}>Held by<input value={f.heldBy ?? ""} onChange={(e) => set("heldBy", e.target.value)} placeholder="Someone outside the list, a role, or a shared address" maxLength={120} /></label>
    </div>
  );
  if (kind === "change") return (
    <div className="props">
      <label>Effect on time<input value={f.time ?? ""} onChange={(e) => set("time", e.target.value)} placeholder="e.g. one more week" maxLength={120} /></label>
      <label>Effect on cost<input value={f.cost ?? ""} onChange={(e) => set("cost", e.target.value)} placeholder="e.g. about 6 hours" maxLength={120} /></label>
      <label>Added cost in dollars<input value={f.amount ?? ""} onChange={(e) => set("amount", e.target.value)} inputMode="numeric" placeholder="e.g. 3000" /></label>
      {/* Which approved phase's price it is added to */}
      {inForce.length > 1 && <label style={{ gridColumn: "1 / -1" }}>Piece of work<select value={f.phase} onChange={(e) => set("phase", e.target.value)}>{inForce.map((x) => <option key={x.id} value={x.id}>{x.title}</option>)}</select></label>}
    </div>
  );
  if (kind === "care") return (
    <div className="props">
      <label>Hours included each month<input value={f.hours ?? ""} onChange={(e) => set("hours", e.target.value)} inputMode="decimal" /></label>
      <label>Renews<input type="date" value={f.renews ?? ""} onChange={(e) => set("renews", e.target.value)} /></label>
    </div>
  );
  if (kind === "risk") return (
    <div className="props">
      {(["likelihood", "impact"] as const).map((k) => (
        <label key={k}>{k === "likelihood" ? "Likelihood" : "Impact"}
          <select value={f[k] ?? "medium"} onChange={(e) => set(k, e.target.value)}>
            <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
          </select>
        </label>
      ))}
      <label style={{ gridColumn: "1 / -1" }}>Mitigation<textarea value={f.mitigation ?? ""} onChange={(e) => set("mitigation", e.target.value)} rows={2} maxLength={2000} required /></label>
    </div>
  );
  if (kind === "metric") return (
    <div className="props">
      <label>Unit<input value={f.unit ?? ""} onChange={(e) => set("unit", e.target.value)} placeholder="e.g. hours" maxLength={24} /></label>
      {/* Typed text stays as typed; a problem shows under the field and holds Save (EP-08) */}
      {(["baseline", "target"] as const).map((k) => {
        const bad = numberProblem(f[k] ?? "");
        return (
          <label key={k}>{k === "baseline" ? "Starts at" : "Target"}
            <input inputMode="decimal" value={f[k] ?? ""} onChange={(e) => set(k, e.target.value)} aria-invalid={bad ? true : undefined} aria-describedby={bad ? `num-${k}` : undefined} />
            {bad && <span id={`num-${k}`} className="small late">{bad}</span>}
          </label>
        );
      })}
      <label>The target is
        <select value={f.limit ?? ""} onChange={(e) => set("limit", e.target.value)}>
          <option value="">A goal to reach</option>
          <option value="max">A limit to stay under</option>
          <option value="min">A limit to stay above</option>
        </select>
      </label>
    </div>
  );
  return null;
}
