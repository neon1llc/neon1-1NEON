// apps/api/src/routes/nudges.ts - Outline tips by email: when a project's outline is unfinished and nothing
// is waiting to go to neon1, its people get that project's top tips about 3 days after the last change, and
// once more about 7 days after it, then nothing until something changes again. On by default in a free
// account and off in a client's, under Outline tips in the profile's Notifications (notify.ts).


import { atEnd, isClosed, isProspect, outlineOf, outlineTip, OUTLINE_PARTS, readinessOf, suspensionOf, wantsOutlineTips, type Project, type Tenant, stagesFor } from "@1neon/domain";
import type { Kit } from "../lib/kit.ts";
import { takePass, type PassOpts } from "../lib/pass.ts";
import { offNow } from "../lib/off.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import type { SenderKind } from "../mail.ts";
import { activePause } from "../lib/pause.ts";


// One day in milliseconds
const DAY_MS = 24 * 60 * 60 * 1000;

/** Days after the last change that each tip email goes, in order; none after the last */
const NUDGE_DAYS = [3, 7] as const;

// A free account's own check-in (routes/prospects.ts) that went within this long holds the tips a day
const QUIET_GAP_MS = 36 * 60 * 60 * 1000;

// The most projects one email names
const NUDGE_PROJECTS = 3;

/** Where an organization stands: how many tip emails went since its last change, and when that change was */
interface NudgeRow { count?: number; since?: string; at?: string }

// A project that could use tips: how much of its outline it has, what's missing, and its last change
type Unfinished = { p: Project; have: number; missing: ReturnType<typeof outlineOf>["missing"]; last: string };


/** The projects that could use tips: open, not past assessing, never sent to neon1, and not fully outlined */
async function unfinished(repo: Kit["repo"], t: Tenant, sent: Record<string, string>): Promise<Unfinished[]> {
  const first = (p: Project) => { const lanes = stagesFor(t, p); return (lanes.find((x) => !x.hidden) ?? lanes[0])?.id; };
  const live = (await repo.listProjects(t.id)).filter((p) => !p.archived && !isClosed(stagesFor(t, p), p.stageId) && !sent[p.key]);
  const out: Unfinished[] = [];
  for (const p of live) {
    if (!isProspect(t) && p.stageId !== first(p)) continue;
    const items = await repo.listItems(t.id, p.id);
    if (readinessOf(p, items).steps.options) continue;
    const o = outlineOf(p, items);
    if (o.level === "complete") continue;
    const last = [p.updatedAt, p.createdAt, ...items.map((i) => i.updatedAt)].filter(Boolean).map(String).sort().at(-1)!;
    out.push({ p, have: o.have.length, missing: o.missing, last });
  }
  // The most recently worked on first
  return out.sort((a, b) => b.last.localeCompare(a.last));
}


/** The tip email for one organization */
export function outlineEmail(t: Tenant, list: Unfinished[], step: number, portal: string) {
  const free = isProspect(t);
  const shown = list.slice(0, NUDGE_PROJECTS);
  const one = shown.length === 1 ? shown[0]! : undefined;
  const base = `${portal}o/${t.slug}/projects`;
  const last = step === NUDGE_DAYS.length - 1;
  const parts = OUTLINE_PARTS.length;
  const tip = (x: Unfinished) => `${outlineTip(x.missing)[0]!.toUpperCase()}${outlineTip(x.missing).slice(1)}.`;
  const mail = factMail({
    kicker: free ? "free account tip" : "outline tip",
    title: one ? `Finish the ${one.p.key} outline` : `${shown.length} outlines to finish`,
    sub: one ? one.p.name : t.name,
    preheader: one ? `${one.p.key}: ${outlineTip(one.missing)}.` : `${shown.length} outlines to finish in ${atEnd(t.name)}`,
    intro: ["A few words on what's missing sharpen the first read and our call."],
    figure: one
      ? { kind: "progress", done: one.have, of: parts, note: `${one.have} of ${parts} parts written` }
      : { kind: "list", rows: shown.map((x) => ({ tag: `${x.have} of ${parts}`, v: `${x.p.key} ${x.p.name}`, href: `${base}/${x.p.key}`, note: tip(x) })) },
    ...(one ? { blocks: [["Next", tip(one)] as [string, string]] } : {}),
    facts: [],
    action: { label: one ? `Open ${one.p.key}` : "Open your projects", url: one ? `${base}/${one.p.key}` : base },
    why: `You're a member of ${t.name}${free ? "'s free account" : ""} on 1NEON, and an outline there isn't finished yet.`,
    settingsUrl: `${portal}me#notifications`,
    more: [...(last ? ["This is the last reminder."] : []), "Reply to this email to reach neon1."],
  });
  return { subject: subjectOf("Outline tips", one ? `${one.p.key} ${one.p.name}` : t.name), ...mail, as: (free ? "trial" : "portal") as SenderKind, replyTo: "hello@neon1.tech" };
}


/** The outline-tips pass, at most once a day */
// `only` runs the pass for one organization, test ones included, outside the daily claim: dev's test clock (clock.ts)
export async function sweepOutlineNudges(k: Pick<Kit, "repo" | "d" | "cfg">, at = new Date(), opts: PassOpts = {}) {
  const { repo, d, cfg } = k;
  // Clients can't act while 1NEON is paused, so nothing asks them to
  if (await activePause(k)) return { sent: 0, paused: true };
  const pass = await takePass(repo, `NUDGE#${at.toISOString().slice(0, 10)}`, at, opts, { mails: true, keepDays: 3 });
  if (!pass) return { sent: 0, skipped: true };
  let sent = 0;
  const portal = `${cfg.publicUrl}/1NEON/`;
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    // One organization's failure never holds up the others
    try {
      const q = t.prospect;
      // A suspended organization or person reads only, so nothing asks them to write more
      if ((t.test && !opts.only) || t.archive || offNow(t.off) || suspensionOf(t)) continue;
      if (q && (q.deletingAt || q.heldAt || q.suspendedAt)) continue;
      // Something waiting to go to neon1 already: no tips. Projects already sent are left out below
      const req = await repo.table.get(`T#${t.id}`, "REQUEST#assessment");
      if (req?.state === "waiting") continue;
      const list = await unfinished(repo, t, (req?.history as Record<string, string> | undefined) ?? {});
      if (!list.length) continue;
      // The last change: in a free account any change counts (guards.ts), in a client's the projects' own
      const active = q ? await repo.table.get(`T#${t.id}`, "ACTIVE") : undefined;
      const last = [list[0]!.last, active?.at ? String(active.at) : ""].sort().at(-1)!;
      const row = ((await repo.table.get(`T#${t.id}`, "NUDGE#outline")) ?? {}) as NudgeRow;
      // A change since the last tip email starts the count again
      const count = row.since && last > row.since ? 0 : row.count ?? 0;
      const step = NUDGE_DAYS[count];
      if (step === undefined || at.getTime() - Date.parse(last) < step * DAY_MS) continue;
      if (q?.noticeAt && at.getTime() - Date.parse(q.noticeAt) < QUIET_GAP_MS) continue;
      const mail = outlineEmail(t, list, count, portal);
      const free = isProspect(t);
      let to = 0, tried = 0;
      for (const m of await repo.listMembers(t.id)) {
        if (m.status !== "joined" || m.suspended || offNow(m.off) || cfg.operatorEmails.includes(m.email.toLowerCase())) continue;
        const u = await repo.getUser(m.userId);
        if (!wantsOutlineTips(u?.notify, free)) continue;
        tried++;
        try {
          await d.mailer.send(m.email, mail.subject, mail.text, mail.html, mail.replyTo, undefined, undefined, mail.as);
          to++;
        } catch (e) {
          console.error(JSON.stringify({ level: "error", message: "outline tips email refused", tenant: t.id, error: String(e).slice(0, 200) }));
        }
      }
      // The mail service took none: the same email is tried on the next pass
      if (tried && !to) continue;
      // Counted whether or not anyone wanted it, so a person who turns tips back on isn't sent an old one
      await repo.table.write([{ put: { PK: `T#${t.id}`, SK: "NUDGE#outline", count: count + 1, since: last, at: at.toISOString() }, guard: { always: true as const } }]);
      if (to) sent++;
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "outline tips failed", tenant: t.id, error: String(e).slice(0, 200) }));
    }
  }
  return { sent };
}
