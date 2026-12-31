// apps/api/src/routes/archive.ts - Archive before purge, for super on any organization but neon1's own
// (packages/domain/src/archive.ts). Delete archives the whole organization: status "archived", hidden from
// every list, its people shut out, restorable until its purge date, then deleted by the two-step purge in
// routes/prospects.ts. Reset clears the organization's work now and keeps a copy of every row it cleared,
// so it can be restored until the same kind of date, when the copy and the cleared files go. A legal hold
// stops both, and refuses new ones. Every change needs a confirmed session and a fresh check (Kit.approving).
//
// Rows kept by an archive live outside the organization's partitions, so a purge of the organization never
// reaches them by accident: ARCHIVE / <tid>#<stamp> is the summary, ARCHIVE#<tid>#<stamp> holds the rows.
// ARCHIVE#CLAIM / <tid>#<stamp> says whether a restore or a purge has it, so the two never overlap


import { NEVER_QUIET, longDay, ArchiveInput, DEFAULT_STAGES, ResetInput, archiveMaxDays, can, todayIn, type Item, isOwnOrg, keepText, purgeOnOf, type ArchiveSummary, type ResetKeep, type Tenant, afterPauses } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { alertNeon1 } from "../lib/alert.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import { body, check, fail, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { keys } from "../store/repo.ts";
import { ConflictError, type Row, type WriteOp } from "../store/types.ts";
import { freeHold, cardHold, nothingLost, nothingMoving, settling } from "../charges.ts";
import { storedKeys } from "../files.ts";
import { callOff, copyRecords, startPurge, uncountedJob } from "./prospects.ts";
import { writeQuietly } from "../lib/transactions.ts";
import { jobState, notRunning, runJob, startJob, type Job } from "../lib/jobs.ts";
import { activePause, pauseSpans } from "../lib/pause.ts";
import { TEST_ORG_DAYS, testUntilFrom } from "../lib/time.ts";


// Archive records share one partition; each archive's copied rows get their own
const ARCHIVE_PK = "ARCHIVE";
const rowsPk = (tid: string, stamp: string) => `ARCHIVE#${tid}#${stamp}`;
const CLAIM_PK = "ARCHIVE#CLAIM";
/** The settings a reset clears unless they're kept: the organization's workflows and what hangs off them */
const SETTINGS = ["stages", "workflows", "scheme", "blueprints"] as const;
type ArchiveKit = Pick<Kit, "repo" | "d" | "cfg">;

// The archive record: what was archived, by whom, until when, and the rows and files it kept
interface ArchiveRow {
  PK: string;
  SK: string;
  tenantId: string;
  stamp: string;
  kind: "delete" | "reset";
  name: string;
  clientId: string;
  at: string;
  by: string;
  purgeOn: string;
  request?: string;
  keep?: ResetKeep;
  // A reset's progress: copying, then cleared once its rows are copied and removed
  alerted?: boolean;
  // When a reset last started running, and the row's version, so a late write can't undo a newer one
  ranAt?: string;
  version?: number;
  state?: "copying" | "cleared";
  rows: number;
  // Stored files whose records the reset cleared; removed at the purge unless restored
  files: string[];
  test: boolean;
  // Who a reset shut out, and when it finished: its notice is sent after their memberships are gone (outbox.ts)
  people?: { userId: string; access: string; off?: unknown }[];
  clearedAt?: string;
  // The organization's own record as it was, for putting its settings back
  meta?: Row;
  // A restore has begun, and once every row is back, what it counted: a restore cut short goes on from here
  restoring?: boolean;
  tally?: { restored: number; skipped: number };
}


// One write holds 4 MB in all, and a long page is up to 0.4 of it
const BATCH = 25, BATCH_BYTES = 3_000_000;

/** `list` in runs small enough for one write each */
export function batches<T>(list: T[]): T[][] {
  const out: T[][] = [];
  let room = 0;
  for (const x of list) {
    const size = new TextEncoder().encode(JSON.stringify(x)).length, last = out.at(-1);
    if (last && last.length < BATCH && size <= room) { last.push(x); room -= size; } else { out.push([x]); room = BATCH_BYTES - size; }
  }
  return out;
}

// Quiet writes queue no notices
async function writeAll(k: ArchiveKit, ops: WriteOp[], quiet = false) {
  for (const part of batches(ops)) await (quiet ? writeQuietly(k.repo.table, part) : k.repo.table.write(part));
}

// Take an archive for a restore or a purge: the first keeps it, and can come back to finish what it began
async function claim(k: ArchiveKit, sk: string, by: "restore" | "purge"): Promise<"taken" | "held" | undefined> {
  try {
    await k.repo.table.write([{ put: { PK: CLAIM_PK, SK: sk, by }, guard: { create: true } }]);
    return "taken";
  } catch (e) {
    if (!(e instanceof ConflictError)) throw e;
    return (await k.repo.table.get(CLAIM_PK, sk))?.by === by ? "held" : undefined;
  }
}
const unclaim = (sk: string): WriteOp => ({ delete: { PK: CLAIM_PK, SK: sk } });

// What the archive list shows of a row: counts instead of the rows and files
// A reset counts as stopped once it has had far longer than a run takes
const RESET_STALLED_MS = 15 * 60_000;
const stalled = (a: ArchiveRow, at: number) => a.kind === "reset" && a.state === "copying" && at - Date.parse(a.ranAt ?? a.at) > RESET_STALLED_MS;
const summary = (a: ArchiveRow, held: boolean): ArchiveSummary => ({
  tenantId: a.tenantId, stamp: a.stamp, name: a.name, clientId: a.clientId, kind: a.kind, at: a.at, by: a.by, purgeOn: a.purgeOn,
  ...(a.request ? { request: a.request } : {}), ...(a.keep ? { keep: a.keep } : {}), rows: a.rows, files: a.files.length, test: a.test, held, ...(stalled(a, Date.now()) ? { unfinished: true } : {}),
});


/** Days and request checked against the organization: a real one needs who asked, and at most 30 days */
function checked(t: Tenant, input: { confirm: string; request?: string; days: number }) {
  if (isOwnOrg(t.slug)) fail(409, "own_org", "neon1's own organization can't be archived.");
  if (t.hold) fail(409, "held", `${t.name} is on legal hold. Lift the hold first.`);
  if (t.standing) fail(409, "standing", `${t.name} is a showcase organization and is kept.`);
  if (t.deletingAt || t.prospect?.deletingAt) fail(409, "deleting", `${t.name} is being deleted.`);
  if (input.confirm.trim() !== t.name) fail(400, "confirm", "Type the organization's name exactly to confirm.");
  const max = archiveMaxDays(t);
  if (input.days > max) fail(400, "days", `Keep it at most ${max} days.`);
  if (!t.test && (input.request ?? "").trim().length < 5) fail(400, "request", "Say who asked, and when.");
}


/** What has to hold for a reset to start, or to go on */
async function resettable(k: ArchiveKit, t: Tenant, input: { confirm: string; request?: string; days: number; resume?: string }) {
  if (t.archive) fail(409, "archived", `${t.name} is archived. Restore it first.`);
  checked(t, input);
  // Resume finishes that very reset, never starts another
  if (input.resume) {
    const a = await k.repo.table.get(ARCHIVE_PK, `${t.id}#${input.resume}`) as ArchiveRow | undefined;
    if (t.resetting !== input.resume || a?.state !== "copying") fail(409, "finished", "That reset is already finished. Refresh the page.");
  }
}


/** Money on its way would arrive with no invoice to record it on. A test organization's isn't real */
async function noMoneyMoving(k: ArchiveKit, t: Tenant, projects: { id: string; deletedAt?: string | undefined }[], at: Date) {
  if (!t.test) for (const p of projects) {
    const items: Item[] = await k.repo.listItems(t.id, p.id);
    for (const i of items) if (i.kind === "invoice") {
      // Nobody can open a deleted project to let go of a card, so it's let go here (a hold Stripe can't be asked about lapses by itself),
      // unless Stripe may have charged it with the answer lost, which stops the archive as in any project
      const today = todayIn(t.timeZone, at);
      if (!p.deletedAt || !cardHold(i)) { await nothingMoving(k, i, items, today); continue; }
      if (i.status === "issued") await nothingLost(k, i, today, true);
      const freed = await freeHold(k, i);
      await nothingMoving(k, { ...freed, fields: { ...freed.fields, hold: undefined } }, items, today);
    }
  }
}


/** Delete, first step: archive the whole organization. Its people are shut out at once */
export async function archiveOrg(k: ArchiveKit, t: Tenant, by: string, input: { request?: string; days: number }, at = new Date()) {
  await noMoneyMoving(k, t, await k.repo.listProjectsWithTrash(t.id), at);
  const ts = at.toISOString();
  const stamp = ts.replace(/[-:.]/g, "");
  const purgeOn = purgeOnOf(ts, input.days);
  const request = input.request?.trim() || undefined;
  const next: Tenant = { ...t, status: "archived", archive: { at: ts, by, stamp, purgeOn, ...(request ? { request } : {}) }, version: t.version + 1, updatedAt: ts, updatedBy: by };
  const row: ArchiveRow = { PK: ARCHIVE_PK, SK: `${t.id}#${stamp}`, tenantId: t.id, stamp, kind: "delete", name: t.name, clientId: t.clientId, at: ts, by, purgeOn, ...(request ? { request } : {}), rows: 0, files: [], test: Boolean(t.test) };
  await k.repo.table.write([
    k.repo.tenantOp(next, { version: t.version }),
    { put: { ...row }, guard: { create: true } },
    k.repo.auditOp({ tenantId: t.id, actorId: by, action: "org.archived", target: t.id, summary: `${t.name} was archived, to be deleted ${longDay(todayIn(t.timeZone, new Date(purgeOn)))}` }, ts),
  ]);
  return summary(row, false);
}


/** Every row a reset clears, with what decides it: what is kept, and whether it's a test organization */
async function clearable(k: ArchiveKit, t: Tenant, keep: ResetKeep, projectIds: string[]) {
  const { repo, cfg } = k;
  const tid = t.id;
  const out: Row[] = [];
  const own = (r: Row) => typeof r.email === "string" && cfg.operatorEmails.includes(r.email.toLowerCase());
  for (const r of await repo.table.query(`T#${tid}`)) {
    const sk = r.SK;
    if (sk === "META") continue;
    // A real organization's project and invoice numbers go on from where they were, so none is ever given twice
    if (!t.test && sk.startsWith("COUNTER#")) continue;
    if (sk.startsWith("MEMBER#") && own(r)) continue;
    if (keep.people && /^(MEMBER#|MEMBERSHIP#REV|VIEW#|BELL#)/.test(sk)) continue;
    out.push(r);
  }
  // The audit trail and access log are a real organization's record; a test organization's go too
  if (t.test) for (const pk of [keys.audit(tid), keys.access(tid), keys.refusals(tid)]) out.push(...(await repo.table.query(pk)));
  for (const r of await repo.table.query(`T#${tid}#P#_`)) if (!(keep.files && r.SK.startsWith("DOC#"))) out.push(r);
  for (const pk of [`T#${tid}#TRIN`, keys.chat(tid).PK, ...projectIds.map((id) => `T#${tid}#P#${id}`)]) out.push(...(await repo.table.query(pk)));
  // Rows elsewhere that point into what goes: reply-by-email tokens, a waiting request, recommission asks
  for (const r of out.filter((x) => x.PK === `T#${tid}` && x.SK.startsWith("REPLY#"))) {
    const g = keys.replyToken(r.SK.slice("REPLY#".length));
    const found = await repo.table.get(g.PK, g.SK);
    if (found) out.push(found);
  }
  const waiting = await repo.table.get("REQUEST#PENDING", tid);
  if (waiting) out.push(waiting);
  if (!keep.people) out.push(...(await repo.table.query("RECOMMISSION", `${tid}#`)));
  return out;
}


// A row's own key, to find its copy
const keyOf = (r: Row) => `${r.PK}\u0000${r.SK}`;
// The copy of one cleared row, by its place in the archive
const copyOp = (t: Tenant, stamp: string, i: number, row: Row): WriteOp => ({ put: { PK: rowsPk(t.id, stamp), SK: String(i).padStart(6, "0"), row }, guard: { always: true } });
// The same row, whatever order its fields come back in
const written = (v: unknown): string => JSON.stringify(v, (_, x: unknown) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => (a < b ? -1 : 1))) : x));
// Remove a row only as it was copied; a row that keeps no version is never edited
const clearOp = (r: Row): WriteOp => ({ delete: { PK: r.PK, SK: r.SK }, ...(typeof r.version === "number" ? { guard: { version: r.version } } : {}) });
const isMoney = (r: Row) => r.SK.startsWith("ITEM#") && (r.kind === "invoice" || r.kind === "payment");
const filesOf = (rows: Row[]) => rows.filter((r) => r.SK.startsWith("DOC#")).flatMap(storedKeys);

/**
 * Remove copied rows, a chunk at a time. One saved since its copy was made is copied again as it is now, so the archive
 * always holds what was removed. `rows` is updated in place; `places` is where each one's copy sits
 */
async function clearRows(k: ArchiveKit, t: Tenant, stamp: string, rows: Row[], places: Map<string, number>) {
  let at = 0;
  for (const { length } of batches(rows)) {
    await settling(async () => {
      const part = rows.slice(at, at + length);
      try { await k.repo.table.write(part.map(clearOp)); } catch (e) {
        const again: WriteOp[] = [];
        for (const [n, r] of part.entries()) {
          const now = await k.repo.table.get(r.PK, r.SK);
          if (now?.version === r.version) continue;
          // One removed meanwhile keeps its last copy, and has nothing left to guard
          rows[at + n] = now ?? { ...r, version: undefined };
          if (now) again.push(copyOp(t, stamp, places.get(keyOf(r))!, now));
        }
        await writeAll(k, again);
        throw e;
      }
    });
    at += length;
  }
}


/** Reset: copy what goes into an archive, then clear it. The organization stays open with what was kept */
export async function resetOrg(k: ArchiveKit, t: Tenant, by: string, input: { request?: string; days: number; keep: ResetKeep }, at = new Date()) {
  const { repo } = k;
  const ts = at.toISOString();
  // A reset cut short is finished from its own archive: its stamp, its date, and what it was keeping
  const found = t.resetting ? await repo.table.get(ARCHIVE_PK, `${t.id}#${t.resetting}`) as ArchiveRow | undefined : undefined;
  const open = found?.state === "copying" ? found : undefined;
  if (open) input = { ...input, keep: open.keep!, request: open.request };
  const stamp = open?.stamp ?? ts.replace(/[-:.]/g, "");
  const purgeOn = open?.purgeOn ?? purgeOnOf(ts, input.days);
  const request = input.request?.trim() || undefined;
  const projects = await repo.listProjectsWithTrash(t.id);
  await noMoneyMoving(k, t, projects, at);
  // A reset cut short may have cleared a project's own row before its contents: its copy still names it
  const copies = open ? await repo.table.query(rowsPk(t.id, stamp)) : [];
  const projectIds = [...new Set([...projects.map((p) => p.id), ...copies.map((c) => (c.row as Row).SK).filter((sk) => sk.startsWith("PROJ#")).map((sk) => sk.slice("PROJ#".length))])];
  // Invoices and payments first: if one changes before anything is cleared, the reset stops there. Projects' own rows
  // last, so a reset cut short still finds what is under them
  const all = await clearable(k, t, input.keep, projectIds);
  const isProject = (r: Row) => r.SK.startsWith("PROJ#");
  const money = all.filter(isMoney), rows = [...money, ...all.filter((r) => !isMoney(r) && !isProject(r)), ...all.filter(isProject)];
  const meta = await repo.table.get(`T#${t.id}`, "META");
  // Where each row already sits in the archive, so a resumed reset writes a newer copy over the old one
  const at0 = new Map<string, number>(copies.map((c) => [keyOf(c.row as Row), Number(c.SK)]));
  let next = Math.max(-1, ...at0.values()) + 1;
  const keep = (rs: Row[]) => rs.map((r) => {
    const i = at0.get(keyOf(r)) ?? next++;
    at0.set(keyOf(r), i);
    return copyOp(t, stamp, i, r);
  });
  // A real organization's signed, billed, and paid records go to the locked store first, as a deletion's do
  if (!t.test && !open) await copyRecords(k, t, at, `reset/${t.id}/${stamp}/records.json`);
  const head: ArchiveRow = open ?? { PK: ARCHIVE_PK, SK: `${t.id}#${stamp}`, tenantId: t.id, stamp, kind: "reset", name: t.name, clientId: t.clientId, at: ts, by, purgeOn, ...(request ? { request } : {}), keep: input.keep, state: "copying", ranAt: ts, version: 1, rows: rows.length, files: filesOf(rows), test: Boolean(t.test), ...(meta ? { meta } : {}) };
  // The organization takes no writes from here until the reset finishes
  if (!open) await repo.table.write([{ put: { ...head }, guard: { create: true } }, repo.tenantOp({ ...t, resetting: stamp, version: t.version + 1, updatedAt: ts, updatedBy: by }, { version: t.version })]);
  if (open) await repo.table.write([{ put: { ...open, ranAt: ts, alerted: false, version: (open.version ?? 0) + 1 }, guard: { always: true } }]);
  // The copy, then the clearing: a reset cut short leaves an archive marked copying, and Reset again finishes it
  const places = keep(rows);
  await writeAll(k, places);
  // As many as one write holds go together, all or none
  const first = money.slice(0, 90);
  if (first.length) try { await repo.table.write(first.map(clearOp)); } catch (e) {
    if (!(e instanceof ConflictError)) throw e;
    // A resumed reset keeps its archive: it holds rows already cleared. So does one whose rows aren't all there to be read,
    // since its copies may be all that is left of them
    if (!open) {
      const there = await repo.table.batchGet(first.map(({ PK, SK }) => ({ PK, SK })));
      if (there.length < first.length) fail(409, "conflict", "The reset stopped partway, and what it cleared is kept. Reset again to finish it.");
      await writeAll(k, places.map((_, i): WriteOp => ({ delete: { PK: rowsPk(t.id, stamp), SK: String(i).padStart(6, "0") } })));
      const held = (await repo.getTenant(t.id))!;
      await repo.table.write([{ delete: { PK: ARCHIVE_PK, SK: head.SK } }, repo.tenantOp({ ...held, resetting: undefined, version: held.version + 1, updatedAt: ts, updatedBy: by }, { version: held.version })]);
    }
    fail(409, "conflict", "An invoice or payment changed as the reset began, so nothing was cleared. Check it, then try again.");
  }
  const others = rows.slice(first.length);
  await clearRows(k, t, stamp, others, at0);
  // What reached a project between its copy and its clearing goes into the archive too
  const late: Row[] = [];
  for (const id of projectIds) late.push(...(await repo.table.query(`T#${t.id}#P#${id}`)));
  if (late.length) {
    await writeAll(k, keep(late));
    await clearRows(k, t, stamp, late, at0);
  }
  // Every copy, those of rows cleared before an interruption too
  const gone = (await repo.table.query(rowsPk(t.id, stamp))).map((c) => c.row as Row);
  const done: ArchiveRow = { ...head, state: "cleared", version: (head.version ?? 0) + 2, rows: gone.length, files: [...new Set([...filesOf(gone)])], clearedAt: ts, people: t.test ? [] : gone.filter((r) => r.SK.startsWith("MEMBER#") && r.status === "joined").map((r) => ({ userId: String(r.userId), access: String(r.access), ...(r.off ? { off: r.off } : {}) })) };
  await settling(async () => {
    const fresh = (await repo.getTenant(t.id))!;
    const next: Tenant = {
      ...fresh,
      resetting: undefined,
      ...(input.keep.settings ? {} : { stages: DEFAULT_STAGES, workflows: undefined, scheme: undefined, blueprints: undefined }),
      // A test organization starts clean: no standing, no reminders
      ...(t.test ? { suspended: undefined, off: undefined, dormant: undefined, neon1Out: undefined, ...(fresh.prospect ? { prospect: { ...fresh.prospect, notices: undefined, noticeAt: undefined, warnedAt: undefined, suspendedAt: undefined } } : {}) } : { dormant: undefined }),
      version: fresh.version + 1, updatedAt: ts, updatedBy: by,
    };
    await repo.table.write([
      repo.tenantOp(next, { version: fresh.version }),
      { put: { ...done }, guard: { always: true } },
      { put: { PK: `T#${t.id}`, SK: "ACTIVE", at: ts }, guard: { always: true } },
      repo.auditOp({ tenantId: t.id, actorId: by, action: "org.reset", target: t.id, summary: `${t.name} was reset (${keepText(input.keep)}); restorable until ${longDay(todayIn(t.timeZone, new Date(purgeOn)))}` }, ts),
    ]);
  });
  return summary(done, false);
}


const GONE = "That archive doesn't exist, or was purged.";
const PURGING = "That archive is being purged and can't be restored.";
const UNFINISHED = "That reset hasn't finished. Wait for it to finish, or choose Resume if it has stopped, then restore.";

/** The refusals a restore can give at once, without taking the archive. Undefined when nothing is in its way */
async function restorable(k: ArchiveKit, tid: string, stamp: string) {
  const sk = `${tid}#${stamp}`;
  const a = (await k.repo.table.get(ARCHIVE_PK, sk)) as ArchiveRow | undefined;
  if (!a) fail(404, "not_found", GONE);
  const claimed = await k.repo.table.get(CLAIM_PK, sk);
  if (claimed && claimed.by !== "restore") fail(409, "purging", PURGING);
  const t = await k.repo.getTenant(tid);
  if (!t) fail(404, "not_found", "That organization was deleted.");
  if (t.deletingAt || t.prospect?.deletingAt) fail(409, "deleting", `${t.name} is already being deleted.`);
  if (a.kind === "reset" && a.state !== "cleared") fail(409, "unfinished", UNFINISHED);
  return a;
}


/** Put an archive back. A deleted organization reopens as it was; a reset's rows return where nothing has
 * taken their place since (counters take the larger count), and its settings return if the reset cleared them */
export async function restoreArchive(k: ArchiveKit, tid: string, stamp: string, by: string, at = new Date()) {
  const { repo } = k;
  const sk = `${tid}#${stamp}`;
  if (!(await repo.table.get(ARCHIVE_PK, sk))) fail(404, "not_found", GONE);
  const mine = await claim(k, sk, "restore");
  if (!mine) fail(409, "purging", PURGING);
  // A claim taken by this try is given back if nothing was restored, so the purge date still holds
  let began = false;
  try {
    // Read again under the claim: a purge may have finished in between
    const a = (await repo.table.get(ARCHIVE_PK, sk)) as ArchiveRow | undefined;
    if (!a) {
      await repo.table.write([unclaim(sk)]);
      fail(404, "not_found", GONE);
    }
    const t = await repo.getTenant(tid);
    if (!t) fail(404, "not_found", "That organization was deleted.");
    if (t.deletingAt || t.prospect?.deletingAt) fail(409, "deleting", `${t.name} is already being deleted.`);
    const ts = at.toISOString();
    if (a.kind === "delete") {
      // A test organization past its time gets a new one, or the next pass would archive it again
      const next: Tenant = { ...t, status: "active", archive: undefined, reopenedAt: ts, ...(t.testUntil && t.testUntil <= ts ? { testUntil: testUntilFrom(ts) } : {}), version: t.version + 1, updatedAt: ts, updatedBy: by };
      await repo.table.write([
        repo.tenantOp(next, { version: t.version }),
        { delete: { PK: ARCHIVE_PK, SK: a.SK } },
        unclaim(a.SK),
        { put: { PK: `T#${tid}`, SK: "ACTIVE", at: ts }, guard: { always: true } },
        repo.auditOp({ tenantId: tid, actorId: by, action: "org.restored", target: tid, summary: `${t.name} was restored from the archive` }, ts),
      ]);
      return { restored: 0, skipped: 0 };
    }
    // A reset still running, or cut short, needs its copies: they are all that's left of what it clears
    if (a.state !== "cleared") fail(409, "unfinished", UNFINISHED);
    const copies = await repo.table.query(rowsPk(tid, stamp));
    let tally = a.tally;
    // A tally means every row is back already, and some copies may be gone
    if (!tally) {
      let restored = 0, skipped = 0;
      const ops: WriteOp[] = [];
      const rows = copies.map((c) => c.row as Row);
      for (let i = 0; i < rows.length; i += 100) {
        const part = rows.slice(i, i + 100);
        const found = new Map((await repo.table.batchGet(part.map(({ PK, SK }) => ({ PK, SK })))).map((r) => [keyOf(r), r]));
        for (const r of part) {
          const now = found.get(keyOf(r));
          // Put back by a try that was cut short
          if (now && a.restoring && written(now) === written(r)) { restored++; continue; }
          if (now && r.SK.startsWith("COUNTER#")) {
            if (Number(r.n ?? 0) > Number(now.n ?? 0)) ops.push({ put: { ...now, n: r.n }, guard: { always: true } });
            continue;
          }
          if (now) { skipped++; continue; }
          ops.push({ put: r, guard: { create: true } });
          restored++;
        }
      }
      await repo.table.write([{ put: { ...a, restoring: true }, guard: { always: true } }]);
      // Restored activity records already sent their notices, so none are queued again
      began = true;
      await writeAll(k, ops, true);
      tally = { restored, skipped };
      await repo.table.write([{ put: { ...a, restoring: true, tally }, guard: { always: true } }]);
    }
    const { restored, skipped } = tally;
    const fresh = (await repo.getTenant(tid))!;
    const old = a.meta as Partial<Tenant> | undefined;
    const settings = !a.keep?.settings && old ? Object.fromEntries(SETTINGS.map((f) => [f, old[f]])) : {};
    await writeAll(k, copies.map((c): WriteOp => ({ delete: { PK: String(c.PK), SK: String(c.SK) } })));
    await repo.table.write([
      repo.tenantOp({ ...fresh, ...settings, resetting: undefined, reopenedAt: ts, version: fresh.version + 1, updatedAt: ts, updatedBy: by }, { version: fresh.version }),
      { delete: { PK: ARCHIVE_PK, SK: a.SK } },
      unclaim(a.SK),
      repo.auditOp({ tenantId: tid, actorId: by, action: "org.restored", target: tid, summary: `${t.name}'s reset was undone: ${restored} records back${skipped ? `, ${skipped} left as they are now` : ""}` }, ts),
    ]);
    return { restored, skipped };
  } catch (e) {
    if (mine === "taken" && !began) await repo.table.write([unclaim(sk)]);
    throw e;
  }
}


/** The worker's side of a long step (handlers/api.ts) */
export async function runArchiveJob(k: ArchiveKit, id: string) {
  return runJob(k.repo, id, async ({ tenantId, kind, by, input }) => {
    if (kind === "undo") {
      if (!input) throw new Error("An undo job has no input");
      return restoreArchive(k, tenantId, String(input.stamp), by);
    }
    const t = await k.repo.getTenant(tenantId);
    if (!t) fail(404, "not_found", "That organization doesn't exist.");
    const asked = { ...(input as { request?: string; days: number; keep: ResetKeep; resume?: string }), confirm: t.name };
    await resettable(k, t, asked);
    return { stamp: (await resetOrg(k, t, by, asked)).stamp };
  });
}


/** Tell neon1, once, about a reset that stopped partway */
async function tellStalled(k: ArchiveKit, t: Tenant, a: ArchiveRow) {
  const url = `${k.cfg.publicUrl}/1NEON/clients`;
  const title = `Reset unfinished: ${t.name}`;
  const text = `${t.name}'s reset stopped partway, and it takes no changes until the reset is finished. Choose Resume in Clients, under Archived.`;
  const mail = factMail({ kicker: "follow up", title: "A reset is unfinished", sub: t.name, preheader: text, intro: [text], facts: [], action: { label: "Open Clients", url }, why: "You run 1NEON." });
  const told = () => k.repo.table.write([{ put: { ...a, alerted: true, version: (a.version ?? 0) + 1 }, guard: { version: a.version ?? 0 } }]);
  try {
    await alertNeon1(k.d, { dedupeKey: `reset-stalled:${a.SK}`, testRun: Boolean(t.test), severity: "important", title, text, source: "reset", url, to: k.cfg.operatorEmails, mail: { subject: subjectOf("Reset unfinished", t.name), text: mail.text, html: mail.html, as: "alerts" } });
    await told();
  } catch (e) {
    // The service took it but the email failed: it has been said, so don't repeat it each minute
    if ((e as Error).name === "NotifyError") await told().catch(() => undefined);
    console.error(JSON.stringify({ level: "error", message: "unfinished reset alert failed", tenant: t.id, error: String(e).slice(0, 200) }));
  }
}


/** Archives whose days are up: a deleted organization starts its purge, and a reset's copy and cleared
 * files go. Anything on legal hold, and a showcase organization, waits. Runs with the once-a-minute pass */
export async function sweepArchives(k: ArchiveKit, opts: { at?: Date; deadline?: number; only?: string } = {}) {
  const at = opts.at ?? new Date();
  let purged = 0, held = 0, failed = 0;
  // Nothing is deleted while 1NEON is paused, and each date moves back by the pauses since the archive
  if (await activePause(k)) return { purged, held, failed, paused: true };
  const pauses = await pauseSpans(k, at.toISOString());
  // One organization reads only its own archive rows (their SK starts with its id), so dev's test clock doesn't read
  // every organization's archives on each day it crosses
  for (const row of await k.repo.table.query(ARCHIVE_PK, opts.only ? `${opts.only}#` : undefined, { eventual: true })) {
    if (opts.deadline && Date.now() > opts.deadline) break;
    const listed = row as unknown as ArchiveRow;
    if (opts.only && listed.tenantId !== opts.only) continue;
    try {
      // An unfinished reset keeps its organization closed to writes, so neon1 is told; one whose organization is gone
      // goes with it, whatever its date
      let orphan = false;
      if (listed.kind === "reset" && listed.state === "copying") {
        const t = await k.repo.getTenant(listed.tenantId);
        orphan = !t || Boolean(t.deletingAt);
        if (t && !orphan && !listed.alerted && stalled(listed, at.getTime())) await tellStalled(k, t, listed);
      }
      if (!orphan && afterPauses(pauses, listed.purgeOn, at.toISOString(), listed.at) > at.toISOString()) continue;
      const kept = await k.repo.getTenant(listed.tenantId);
      if (kept?.hold || kept?.standing) { held++; continue; }
      // The list may be a moment old: claim the archive, then read it and its organization as they are now.
      // A restore under way, or one cut short, keeps it
      if (!(await claim(k, listed.SK, "purge"))) {
        console.warn(JSON.stringify({ level: "warn", message: "archive purge waits on an unfinished restore", tenant: listed.tenantId }));
        continue;
      }
      const a = (await k.repo.table.get(ARCHIVE_PK, listed.SK)) as ArchiveRow | undefined;
      if (!a) {
        await k.repo.table.write([unclaim(listed.SK)]);
        continue;
      }
      const t = await k.repo.getTenant(a.tenantId);
      if (t?.hold || t?.standing || await activePause(k)) {
        await k.repo.table.write([unclaim(a.SK)]);
        held++;
        continue;
      }
      if (a.kind === "delete") {
        // Restored since, or already gone: the archive row is all that's left
        // It marks the organization in one write, so a failure has removed nothing and leaves it restorable
        if (t?.archive?.stamp === a.stamp) {
          try {
            const result = await startPurge(k, a.tenantId, { at, request: { note: a.request ?? "test organization", by: a.by }, archiveStamp: a.stamp });
            if (!result.started) { await k.repo.table.write([unclaim(a.SK)]); continue; }
          } catch (e) {
            await k.repo.table.write([unclaim(a.SK)]);
            throw e;
          }
        }
        await k.repo.table.write([{ delete: { PK: ARCHIVE_PK, SK: a.SK } }, unclaim(a.SK)]);
      } else {
        const tenant0 = await k.repo.getTenant(a.tenantId);
        // A copy interrupted before every source row was cleared still needs operator reconciliation
        if (a.state !== "cleared" && tenant0 && !tenant0.deletingAt) {
          await k.repo.table.write([unclaim(a.SK)]);
          continue;
        }
        const copies = await k.repo.table.query(rowsPk(a.tenantId, a.stamp));
        const tenant = tenant0;
        const projects = tenant ? await k.repo.listProjectsWithTrash(a.tenantId) : [];
        const live = new Set<string>();
        for (const pk of [`T#${a.tenantId}#P#_`, ...projects.map((p) => `T#${a.tenantId}#P#${p.id}`)]) {
          for (const r of await k.repo.table.query(pk, "DOC#")) for (const key of storedKeys(r)) live.add(key);
        }
        const files = a.files.filter((key) => !live.has(key));
        for (const key of files) await k.d.storage.remove(key);
        await writeAll(k, copies.map((c): WriteOp => ({ delete: { PK: String(c.PK), SK: String(c.SK) } })));
        await k.repo.table.write([
          { delete: { PK: ARCHIVE_PK, SK: a.SK } },
          unclaim(a.SK),
          { put: { PK: "DELETED", SK: `${a.tenantId}#reset#${a.stamp}`, at: at.toISOString(), rows: a.rows, files: files.length, reason: "reset", ...(a.request ? { request: { note: a.request, by: a.by } } : {}) }, guard: { always: true } },
        ]);
      }
      purged++;
    } catch (e) {
      failed++;
      console.error(JSON.stringify({ level: "error", message: "archive purge failed", tenant: listed.tenantId, error: (e as Error).message.slice(0, 200) }));
    }
  }
  return { purged, held, failed };
}


/** Test organizations past their time are archived, a few a pass, so replays' leftovers stop being read by every
 * timed pass (403 of them cost about $20 in reads on 2026-12-22). Real time, not the organization's test clock */
export async function sweepTestOrgs(k: ArchiveKit, opts: { at?: Date; deadline?: number; max?: number } = {}) {
  const at = (opts.at ?? new Date()).toISOString();
  let archived = 0;
  if (await activePause(k)) return { archived };
  for (const t of await k.repo.listTenants()) {
    if (archived >= (opts.max ?? 50) || (opts.deadline && Date.now() > opts.deadline)) break;
    if (t.test !== true || !t.testUntil || t.testUntil > at || t.standing || t.archive || t.hold || t.deletingAt || t.prospect?.deletingAt) continue;
    await archiveOrg(k, t, "system", { days: TEST_ORG_DAYS }).then(() => archived++, () => undefined);
  }
  return { archived };
}


// Super's archive routes: list, delete, reset, restore and hold
export function archiveRoutes(app: App, k: Kit) {
  const { repo } = k;
  const sure = "Confirm it's you first, with your passkey or a code by email.";

  /** The organization named by :tid, for super in a confirmed session who has just confirmed again */
  async function target(c: Context<Env>) {
    check(can(who(c).actor, "manage_orgs", undefined));
    await k.approving(c, sure);
    const t = await repo.getTenant(c.req.param("tid")!);
    if (!t) fail(404, "not_found", "That organization doesn't exist.");
    return t;
  }

  // Every archive, soonest purge first, for super's list in Clients
  app.get("/archives", async (c) => {
    check(can(who(c).actor, "manage_orgs", undefined));
    const rows = (await repo.table.query(ARCHIVE_PK)) as unknown as ArchiveRow[];
    const held = new Map<string, boolean>();
    for (const a of rows) if (!held.has(a.tenantId)) held.set(a.tenantId, Boolean((await repo.getTenant(a.tenantId))?.hold));
    // The date shown is the one the purge keeps to: moved back by the pauses since the archive
    const ts = now(), pauses = await pauseSpans(k, ts);
    return c.json({ archives: rows.map((a) => summary({ ...a, purgeOn: afterPauses(pauses, a.purgeOn, ts, a.at) }, held.get(a.tenantId)!)).sort((x, y) => x.purgeOn.localeCompare(y.purgeOn)) });
  });

  // Delete: archive the whole organization for the days chosen, then purge it
  app.post("/orgs/:tid/archive", async (c) => {
    const t = await target(c);
    if (t.archive) fail(409, "archived", `${t.name} is already archived.`);
    const input = await body(c, ArchiveInput);
    checked(t, input);
    return c.json(await archiveOrg(k, t, who(c).user.id, input), 201);
  });

  /** A long step goes to the worker when there is one and the page says it can follow a job; otherwise it's done here,
   * as before, though never beside a job still running */
  async function long(c: Context<Env>, job: Job, here: () => Promise<Response>) {
    const { worker } = k.d;
    if (!worker) return here();
    if (c.req.query("job") === undefined) await notRunning(repo, job.tenantId);
    else {
      const id = await startJob(repo, worker, job);
      if (id) return c.json({ job: id }, 202);
    }
    return here();
  }

  // Reset: clear its work now, keeping what super picked, with the cleared rows archived for the days chosen
  app.post("/orgs/:tid/reset", async (c) => {
    const t = await target(c);
    const input = await body(c, ResetInput);
    await resettable(k, t, input);
    const by = who(c).user.id;
    // The name typed to confirm isn't kept with the job
    const { confirm: _confirm, ...kept } = input;
    return long(c, { tenantId: t.id, kind: "reset", by, input: kept }, async () => c.json(await resetOrg(k, t, by, input), 201));
  });

  app.post("/archives/:tid/:stamp/restore", async (c) => {
    check(can(who(c).actor, "manage_orgs", undefined));
    await k.approving(c, sure);
    const { tid, stamp } = c.req.param(), by = who(c).user.id;
    const here = async () => c.json(await restoreArchive(k, tid, stamp, by));
    // Reopening a deleted organization is one write: only an undo takes long
    if (!k.d.worker || (await restorable(k, tid, stamp)).kind !== "reset") return here();
    return long(c, { tenantId: tid, kind: "undo", by, input: { stamp } }, here);
  });

  // How a job went, with what the request would have answered
  app.get("/orgs/:tid/jobs/:id", async (c) => {
    check(can(who(c).actor, "manage_orgs", undefined));
    const tid = c.req.param("tid");
    const { kind, ...job } = await jobState(repo, tid, c.req.param("id"));
    if (kind !== "reset" || job.state !== "done") return c.json(job);
    const a = await repo.table.get(ARCHIVE_PK, `${tid}#${(job.result as { stamp: string }).stamp}`) as ArchiveRow | undefined;
    return c.json({ state: job.state, result: a && summary(a, false) });
  });

  // Legal hold: on with a reason, or lifted. While on, nothing of the organization is purged
  app.post("/orgs/:tid/hold", async (c) => {
    const t = await target(c);
    const input = await body(c, z.object({ on: z.boolean(), note: z.string().trim().max(400).optional() }));
    if (input.on && (input.note ?? "").length < 5) fail(400, "note", "Say what the hold is for.");
    const by = who(c).user.id, ts = now();
    // A free account on hold also carries the keep date, for a rollback to a version that ignores holds
    // Lifting it gives back the keep date from before, an extension included
    const kept = t.hold ? t.hold.kept : t.prospect?.keptUntil;
    const free = t.prospect && { ...t.prospect, keptUntil: input.on ? NEVER_QUIET : t.prospect.fromClient ? NEVER_QUIET : kept, notices: undefined, noticeAt: undefined, warnedAt: undefined };
    // A quiet deletion that has begun and removed nothing is called off, so lifting the hold can't finish it
    const job = input.on ? await uncountedJob(k, t) : undefined;
    if (job && free) free.deletingAt = undefined;
    const next: Tenant = { ...t, ...(!input.on && t.hold ? { reopenedAt: ts } : {}), ...(free ? { prospect: free } : {}), hold: input.on ? { at: ts, by, note: input.note!, ...(kept ? { kept } : {}) } : undefined, version: t.version + 1, updatedAt: ts, updatedBy: by };
    await repo.table.write([...(job ? [callOff(job)] : []), repo.tenantOp(next, { version: t.version }), repo.auditOp({ tenantId: t.id, actorId: by, action: input.on ? "org.held" : "org.unheld", target: t.id, summary: input.on ? `${t.name} is on legal hold` : `${t.name}'s legal hold was lifted` }, ts)]);
    return c.json({ ok: true, hold: next.hold ?? null });
  });
}
