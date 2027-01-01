// apps/api/src/routes/requests.ts - Asking neon1 for the next step from inside 1NEON: a first read of
// the projects outlined here, or a call to talk it through. Any member who can write may ask, a new
// (prospect) account included.
//
// A first read request is a saved draft, not a one-shot email. Saving it (one to three projects and a
// note in the person's own words) locks it on Home and starts a 30-minute clock; Edit unlocks it, and each
// save starts the clock again. When 30 minutes pass with no change, the scheduled pass (sweepRequests)
// emails neon1 what's there, with the person as Reply-To, never within an hour of the last email. So an
// organization sends at most one email an hour however often it edits, and what it last wrote arrives. Editing after it was sent
// works the same way and sends it again, marked as updated. Withdraw cancels a request not yet sent.
// A call can still be asked once a week, and goes at once. It claims its week with a create-only row that
// expires when the week ends, so two presses or two tabs send one email; a press carrying a key already
// used gets the first answer back, and a send that fails gives the week back.


import { testRun } from "../dev-guard.ts";
import { CALL_RESEND_DAYS, isOver, isProspect, MIN_ASSESSMENT_NOTE, requestAgainAt, assessmentNoteProblem, OUTLINE_PARTS, outlineOf, readinessOf, type Outline, type Project, type Tenant, stagesFor } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { actorId, body, fail, need, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { ConflictError, type Row, type WriteOp } from "../store/types.ts";
import { requestEmail } from "../emails.ts";
import { alertNeon1 } from "../lib/alert.ts";
import { CONTACT_TO } from "./contact.ts";
import { replayExempt } from "../replay.ts";


// What can be asked for, as the email and the activity name it
const REQUEST_KINDS = { assessment: "a first read", call: "a call" } as const;
/** How long a first read request waits after its last change before it's emailed: long enough to come
 * back and add the thing just remembered. Zero (the in-browser demo) sends on save */
const SEND_AFTER_MS = 30 * 60 * 1000;
/** The least time between two emails to neon1 from one organization's assessment request */
const EMAIL_GAP_MS = 60 * 60 * 1000;
// A claim to send whose pass never finished (cut off, or its writes failed) is another pass's after this long
const CLAIM_MS = 10 * 60 * 1000;
// The same for a call, sent inside its request, which ends within half a minute
const CALL_CLAIM_MS = 60 * 1000;
// Saves per organization per hour: plenty for real editing, not a way to hammer the table
const SAVES_HOURLY = 30;
// The most projects one assessment request names
const REQUEST_PROJECTS = 3;
// Requests waiting for their hour, one row per organization, read by the scheduled pass
const PENDING = "REQUEST#PENDING";

// A first read request: the client's note and the projects it covers
const AssessmentBody = z.object({
  // Their own words: what to keep in mind as neon1 looks
  note: z.string().trim().max(2000),
  // The project keys it's for
  projects: z.array(z.string().max(20)).min(1).max(REQUEST_PROJECTS),
});
// The older one-call shape: a first read saves the same way; a call goes at once
const RequestBody = z.object({
  kind: z.enum(["assessment", "call"]),
  note: z.string().trim().max(2000).default(""),
  // One per press of the button: the same key again is the same request (a retry after a lost reply)
  key: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional(),
  projects: z.array(z.string().max(20)).max(REQUEST_PROJECTS).default([]),
});

/** One project as Next step shows it: its outline, when it was last sent for a first read, and whether it's
 * past assessing (it has options, or a client's project neon1 has moved on) */
export interface RequestProject { key: string; name: string; outline: Outline; sentAt?: string; decided?: boolean }

/** The organization's assessment request as stored: what's written now, whether it's waiting for its hour
 * or sent, and per project when it was last emailed */
interface Assessment {
  note?: string;
  projects?: string[];
  by?: string;
  editedAt?: string;
  state?: "waiting" | "sent";
  dueAt?: string;
  sentAt?: string;
  // When each project was last emailed to neon1
  history?: Record<string, string>;
  version?: number;
}
type Call = { at?: string; by?: string };

// When it goes: half an hour after this change, and never within an hour of the last email
const dueFrom = (edited: Date, lastSent: string | undefined, wait: number) =>
  new Date(Math.max(edited.getTime() + wait, lastSent && wait ? Date.parse(lastSent) + EMAIL_GAP_MS : 0)).toISOString();

// A race lost to a newer save: that save's own row and clock carry on
const ignoreConflict = (e: unknown) => { if (!(e instanceof ConflictError)) throw e; };

// A write that expects the row as it was read: its version, create-only when there's no row, and over a
// row from before versions existed (it has fields but no version, so neither of the others can match it)
const sameAs = (a: Assessment) => (a.version ? { version: a.version } : Object.keys(a).length ? { always: true as const } : { create: true as const });

// A stored row without the table's keys or anything undefined, ready to write back under new values
const rowOf = (tid: string, a: Assessment) => {
  const clean = Object.fromEntries(Object.entries(a).filter(([key, v]) => v !== undefined && key !== "PK" && key !== "SK"));
  return { PK: `T#${tid}`, SK: "REQUEST#assessment", ...clean };
};


/** Past a first read: it has options (or an agreed one), or, for a client, neon1 has already moved it on
 * from the first stage */
export function pastAssessing(t: Tenant, p: Project, items: Parameters<typeof readinessOf>[1]): boolean {
  const lanes = stagesFor(t, p);
  const first = (lanes.find((x) => !x.hidden) ?? lanes[0])?.id;
  return readinessOf(p, items).steps.options || (!isProspect(t) && p.stageId !== first);
}

/** Every open project with its outline, newest first, and when each was last sent for a first read */
async function projectsOf(repo: Kit["repo"], t: Tenant, history: Record<string, string>): Promise<{ list: RequestProject[]; byKey: Map<string, Project> }> {
  const live = (await repo.listProjects(t.id)).filter((p) => !p.archived && !isOver(p, stagesFor(t, p)));
  live.sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)));
  const list = await Promise.all(live.slice(0, 20).map(async (p) => {
    const items = await repo.listItems(t.id, p.id);
    // Next step leaves out what is past assessing
    const decided = pastAssessing(t, p, items);
    return { key: p.key, name: p.name, outline: outlineOf(p, items), ...(history[p.key] ? { sentAt: history[p.key] } : {}), ...(decided ? { decided } : {}) };
  }));
  return { list, byKey: new Map(live.map((p) => [p.key, p])) };
}

// A project's line in the email: its key, name, how far it's outlined, and what it still lacks
const projectLine = (p: RequestProject) =>
  `${p.key} ${p.name} (${p.outline.level === "complete" ? "fully outlined" : p.outline.level === "outlined" ? "outlined" : "started"}${p.outline.missing.length ? `; not yet: ${p.outline.missing.map((m) => OUTLINE_PARTS.find((x) => x.id === m)!.label.toLowerCase()).join(", ")}` : ""})`;


/** Email one organization's waiting assessment request, as it stands now. Projects deleted or moved on
 * since are left out; with none left, nothing is sent and the request is cancelled */
async function sendAssessment(k: Pick<Kit, "repo" | "d" | "cfg">, tid: string, at: Date, pending?: number): Promise<"sent" | "cancelled" | "skipped"> {
  const { repo, d, cfg } = k;
  const t = await repo.getTenant(tid);
  const row = (await repo.table.get(`T#${tid}`, "REQUEST#assessment")) as Assessment | undefined;
  // The waiting row goes only if no save replaced it meanwhile (each save writes it with its version)
  const done = { delete: { PK: PENDING, SK: tid }, ...(pending ? { guard: { version: pending } } : {}) };
  if (!t || !row || row.state !== "waiting") {
    await repo.table.write([done]).catch(ignoreConflict);
    return "skipped";
  }
  // The pass's list may be a moment old: a save since then has its own half hour to wait out
  if (row.dueAt && Date.parse(row.dueAt) > at.getTime()) return "skipped";
  const history = { ...(row.history ?? {}) };
  const { list } = await projectsOf(repo, t, history);
  const chosen = (row.projects ?? []).map((key) => list.find((p) => p.key === key && !p.decided)).filter((p): p is RequestProject => Boolean(p));
  const user = row.by ? await repo.getUser(row.by) : undefined;
  if (!chosen.length || !user) {
    await repo.table.write([
      done,
      { put: rowOf(tid, { ...row, state: row.sentAt ? "sent" : undefined, dueAt: undefined, version: (row.version ?? 0) + 1 }), guard: sameAs(row) },
      repo.auditOp({ tenantId: tid, actorId: "system", action: "request.cancelled", target: tid, summary: "A first read request wasn't sent: its projects are gone or past assessing" }),
    ]).catch(ignoreConflict);
    return "cancelled";
  }
  // One pass sends one version: two passes that overlap claim it, and only the first sends. A claim whose pass was cut
  // off is taken over after CLAIM_MS; one whose email went but couldn't be recorded is only recorded
  const sending = { PK: `T#${tid}`, SK: `REQSEND#${row.version ?? 0}#${row.editedAt ?? ""}` };
  const was = await repo.table.get(sending.PK, sending.SK);
  const went = was?.sent ? String(was.sent) : undefined;
  if (was && !went && !(was.at && at.getTime() - Date.parse(String(was.at)) > CLAIM_MS)) return "skipped";
  const claim = { ...sending, at: at.toISOString(), version: Number(was?.version ?? 0) + 1, ttl: Math.floor(at.getTime() / 1000) + 86_400 };
  if (!went) try {
    await repo.table.write([{ put: claim, guard: was ? { version: Number(was.version) } : { create: true } }]);
  } catch (e) {
    if (e instanceof ConflictError) return "skipped";
    throw e;
  }
  const updated = Boolean(row.sentAt);
  const mail = requestEmail({ kind: "assessment", what: REQUEST_KINDS.assessment, updated, note: row.note ?? "", who: user.name, email: user.email, org: t.name, ref: t.clientId, free: isProspect(t), place: t.place, link: t.link, projects: chosen.map(projectLine).join("\n"), url: `${cfg.publicUrl}/1NEON/o/${t.slug}/workspace`, at: new Date(row.editedAt ?? at) });
  if (!went) await alertNeon1(d, { testRun: testRun(cfg, t, user.email), severity: "important", title: `First read request: ${t.name}`, text: `${user.name || "Someone"} ${updated ? "updated a request for a first read of" : "asked for a first read of"} ${chosen.map((p) => `${p.key} ${p.name}`).join(", ")}.`, url: `${cfg.publicUrl}/1NEON/o/${t.slug}/workspace#activity`, source: "request-assessment", to: [CONTACT_TO], mail: { subject: t.test ? `[TEST] ${mail.subject}` : mail.subject, text: mail.text, html: mail.html, replyTo: user.email, as: mail.as } }).catch(async (e) => {
    // Nothing went, so the next pass may try again
    await repo.table.write([{ delete: sending }]);
    throw e;
  });
  const iso = went ?? at.toISOString();
  if (!went) await repo.table.write([{ put: { ...claim, sent: iso }, guard: { always: true } }]).catch((e) => console.error(JSON.stringify({ level: "error", message: "assessment request's send not marked", tenant: tid, error: String(e).slice(0, 200) })));
  for (const p of chosen) history[p.key] = iso;
  const audit = repo.auditOp({ tenantId: tid, actorId: row.by ?? "system", action: "request.assessment", target: tid, summary: `${updated ? "Updated the first read request" : "Asked neon1 for a first read"} (${chosen.map((p) => p.key).join(", ")})${row.note ? `: ${row.note.slice(0, 140)}` : ""}` });
  try {
    await repo.table.write([done, { put: rowOf(tid, { ...row, state: "sent", sentAt: iso, dueAt: undefined, history, version: (row.version ?? 0) + 1 }), guard: sameAs(row) }, audit]);
  } catch (e) {
    if (!(e instanceof ConflictError)) throw e;
    // Edited or withdrawn while the email went: what was sent is recorded, and a newer version waits its own turn,
    // an hour after this email at the soonest. Another save at the same moment makes this look again
    for (let tries = 0; ; tries++) {
      const now = (await repo.table.get(`T#${tid}`, "REQUEST#assessment")) as Assessment | undefined;
      // Gone, or an overlapping pass recorded this same email first
      if (!now || now.sentAt === iso) break;
      const dueAt = now.state === "waiting" ? new Date(Math.max(Date.parse(now.dueAt ?? iso), Date.parse(iso) + EMAIL_GAP_MS)).toISOString() : undefined;
      const saved = await repo.table.write([
        { put: rowOf(tid, { ...now, state: now.state ?? "sent", sentAt: iso, history: { ...(now.history ?? {}), ...history }, ...(dueAt ? { dueAt } : {}), version: (now.version ?? 0) + 1 }), guard: sameAs(now) },
        ...(dueAt ? [{ put: { PK: PENDING, SK: tid, dueAt }, guard: { always: true as const } }] : [{ delete: { PK: PENDING, SK: tid } }]),
        audit,
      ]).then(() => true, (x) => { if (!(x instanceof ConflictError) || tries >= 4) throw x; return false; });
      if (saved) break;
    }
  }
  return "sent";
}


/** The scheduled pass: email each assessment request whose quiet half hour has passed */
// `only` (a tenant id) runs it for one organization: dev's test clock (clock.ts)
export async function sweepRequests(k: Pick<Kit, "repo" | "d" | "cfg">, opts: { at?: Date; deadline?: number; only?: string } = {}): Promise<{ waiting: number; sent: number }> {
  const at = opts.at ?? new Date();
  // One organization reads only its own row, so dev's test clock doesn't read every organization's on each day it crosses
  const rows = (await k.repo.table.query(PENDING, opts.only, { eventual: true })).filter((r) => !opts.only || String(r.SK) === opts.only);
  let sent = 0;
  for (const r of rows) {
    if (opts.deadline !== undefined && Date.now() >= opts.deadline) break;
    if (Date.parse(String(r.dueAt)) > at.getTime()) continue;
    // One organization's failure never holds up the others
    try {
      if ((await sendAssessment(k, String(r.SK), at, typeof r.version === "number" ? r.version : undefined)) === "sent") sent++;
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "assessment request not sent", tenant: r.SK, error: String(e).slice(0, 200) }));
    }
  }
  return { waiting: rows.length, sent };
}


// Request routes: what was sent to neon1, sending one, and the first read request
export function requestRoutes(app: App, k: Kit) {
  const { repo, d, cfg } = k;
  const wait = cfg.requestDelayMs ?? SEND_AFTER_MS;
  const assessmentOf = async (tid: string) => ((await repo.table.get(`T#${tid}`, "REQUEST#assessment")) ?? {}) as Assessment;

  // What Next step needs: the first read request as it stands, when a call was last asked, and every
  // open project with its outline
  app.get("/t/:tid/requests", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const [a, call] = await Promise.all([assessmentOf(t.id), repo.table.get(`T#${t.id}`, "REQUEST#call") as Promise<Call | undefined>]);
    const { list } = await projectsOf(repo, t, a.history ?? {});
    return c.json({
      ...(a.state ? { assessment: { state: a.state, note: a.note ?? "", projects: a.projects ?? [], editedAt: a.editedAt, ...(a.dueAt ? { dueAt: a.dueAt } : {}), ...(a.sentAt ? { sentAt: a.sentAt } : {}) } } : {}),
      ...(call?.at ? { call: { at: call.at, by: call.by ?? "", again: requestAgainAt(call.at, "call") } } : {}),
      projects: list,
      limit: REQUEST_PROJECTS,
      minNote: MIN_ASSESSMENT_NOTE,
      sendAfterMinutes: Math.round(wait / 60_000),
    });
  });

  // Save the first read request: lock it and start (or restart) its hour
  const save = async (c: Context, input: z.infer<typeof AssessmentBody>) => {
    const t = c.get("tenant") as Tenant;
    const { user } = who(c as never);
    const at = new Date();
    const problem = assessmentNoteProblem(input.note);
    if (problem) fail(400, "note", problem);
    const keys = [...new Set(input.projects.map((x) => x.trim().toUpperCase()))];
    const prior = await assessmentOf(t.id);
    const { list } = await projectsOf(repo, t, prior.history ?? {});
    for (const key of keys) if (!list.some((p) => p.key === key && !p.decided)) fail(400, "projects", `${key} isn't a project waiting for a first read here.`);
    const hour = Math.floor(at.getTime() / 3_600_000);
    if (!(process.env.MACHINE_SIGNIN === "1" && (await replayExempt(k, c, t))) && (await repo.table.increment("COUNTER", `REQSAVE#${t.id}#${hour}`, 1, hour * 3600 + 7200)) > SAVES_HOURLY) {
      fail(429, "too_many", "That's a lot of changes this hour. What's saved is kept. Try again soon.");
    }
    // Written over the row as read, so a save never undoes an email the pass recorded meanwhile; a save
    // that loses that race reads again and goes on top
    let dueAt = "";
    for (let tries = 0, row = prior; ; tries++) {
      dueAt = dueFrom(at, row.sentAt, wait);
      const next: Assessment = { ...row, note: input.note, projects: keys, by: user.id, editedAt: at.toISOString(), state: "waiting", dueAt, version: (row.version ?? 0) + 1 };
      try {
        await repo.table.write([
          { put: rowOf(t.id, next), guard: sameAs(row) },
          { put: { PK: PENDING, SK: t.id, dueAt, version: next.version }, guard: { always: true as const } },
          repo.auditOp({ tenantId: t.id, actorId: actorId(c as never), action: "request.saved", target: t.id, summary: `Saved a first read request (${keys.join(", ")}). It goes to neon1 30 minutes after the last change` }),
        ]);
        break;
      } catch (e) {
        if (!(e instanceof ConflictError)) throw e;
        if (tries >= 9) fail(409, "busy", "Another change landed at the same moment. Try again.");
        row = await assessmentOf(t.id);
      }
    }
    // The in-browser demo has no scheduled pass: with no wait, it goes now
    if (wait === 0) await sendAssessment(k, t.id, at);
    return { ok: true, state: wait === 0 ? "sent" : "waiting", dueAt, projects: keys };
  };

  app.put("/t/:tid/requests/assessment", async (c) => {
    need(c, "write");
    return c.json(await save(c, await body(c, AssessmentBody)));
  });

  // Withdraw a request still waiting for its hour; one already sent stays sent
  app.delete("/t/:tid/requests/assessment", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const prior = await assessmentOf(t.id);
    if (prior.state !== "waiting") fail(409, "not_waiting", "There's no request waiting to go.");
    const next: Assessment = { ...prior, state: prior.sentAt ? "sent" : undefined, dueAt: undefined, version: (prior.version ?? 0) + 1 };
    await repo.table.write([
      { put: rowOf(t.id, next), guard: sameAs(prior) },
      { delete: { PK: PENDING, SK: t.id } },
      repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "request.withdrawn", target: t.id, summary: "Withdrew a first read request before it went to neon1" }),
    ]);
    return c.json({ ok: true });
  });

  // A call goes at once, once a week; a first read sent this way saves like the PUT above
  app.post("/t/:tid/requests", async (c) => {
    need(c, "write");
    const input = await body(c, RequestBody);
    if (input.kind === "assessment") {
      if (!input.projects.length) fail(400, "projects", "Choose at least one project for the first read.");
      return c.json(await save(c, { note: input.note, projects: input.projects }));
    }
    const t = c.get("tenant");
    const { user } = who(c);
    const at = new Date();
    const iso = at.toISOString();
    const again = requestAgainAt(iso, "call");
    const keyRow = input.key ? { PK: `T#${t.id}`, SK: `REQKEY#${input.key}` } : undefined;
    // A claim whose request ended before its email went no longer holds anyone back
    const cutOff = (r: Row) => Boolean(r.pending) && at.getTime() - Date.parse(String(r.at)) > CALL_CLAIM_MS;
    // A press carrying a key already used is that request again: the first answer, and no second email
    const replay = async () => {
      const was = keyRow ? await repo.table.get(keyRow.PK, keyRow.SK) : undefined;
      if (!was || cutOff(was)) return undefined;
      // Its email hasn't gone yet, and may still fail
      if (was.pending) fail(409, "still_sending", "Your request is still being sent. Try again in a moment.");
      return c.json({ ok: true, at: String(was.at), again: String(was.again), repeated: true });
    };
    const first = await replay();
    if (first) return first;
    const prior = (await repo.table.get(`T#${t.id}`, "REQUEST#call")) as Call | undefined;
    if (prior?.at && at.getTime() - Date.parse(prior.at) < CALL_RESEND_DAYS * 86_400_000) fail(409, "already_asked", "You asked for a call this week. The reply comes by email.");
    // The claim, all or nothing: whoever creates it is the one request that goes out
    const lock = { PK: `T#${t.id}`, SK: "REQLOCK#call" };
    const rows: Row[] = [
      { ...lock, at: iso, again, by: user.id, ttl: Math.ceil(Date.parse(again) / 1000) },
      ...(keyRow ? [{ ...keyRow, at: iso, again, ttl: Math.ceil(at.getTime() / 1000) + 86_400 }] : []),
    ];
    try {
      await repo.table.write(await Promise.all(rows.map(async (r): Promise<WriteOp> => {
        const had = await repo.table.get(r.PK, r.SK);
        return { put: { ...r, pending: true, version: Number(had?.version ?? 0) + 1 }, guard: had && cutOff(had) ? { version: Number(had.version) } : { create: true } };
      })));
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e;
      const later = await replay();
      if (later) return later;
      fail(409, "already_asked", "You asked for a call this week. The reply comes by email.");
    }
    const mail = requestEmail({ kind: "call", what: REQUEST_KINDS.call, note: input.note, who: user.name, email: user.email, org: t.name, ref: t.clientId, free: isProspect(t), place: t.place, link: t.link, url: `${cfg.publicUrl}/1NEON/o/${t.slug}/workspace`, at });
    try {
      await alertNeon1(d, { testRun: testRun(cfg, t, user.email), severity: "important", title: `Call request: ${t.name}`, text: `${user.name || "Someone"} asked for a call.`, url: `${cfg.publicUrl}/1NEON/o/${t.slug}/workspace#activity`, source: "request-call", to: [CONTACT_TO], mail: { subject: t.test ? `[TEST] ${mail.subject}` : mail.subject, text: mail.text, html: mail.html, replyTo: user.email, as: mail.as } });
    } catch (e) {
      // A request that never left doesn't cost the person their week
      await repo.table.write([{ delete: lock }, ...(keyRow ? [{ delete: keyRow }] : [])]).catch(() => undefined);
      throw e;
    }
    await repo.table.write([
      ...rows.map((put) => ({ put, guard: { always: true as const } })),
      { put: { PK: `T#${t.id}`, SK: "REQUEST#call", at: iso, by: user.id }, guard: { always: true as const } },
      repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "request.call", target: t.id, summary: `Asked neon1 for a call${input.note ? `: ${input.note.slice(0, 140)}` : ""}` }),
    ]);
    return c.json({ ok: true, at: iso, again });
  });
}
