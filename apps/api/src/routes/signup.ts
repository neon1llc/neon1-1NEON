// apps/api/src/routes/signup.ts - Sign-up for prospects: someone from the site makes their own account
// and a limited prospect organization (packages/domain/src/prospect.ts). Distrust before trust: the
// form passes a bot check, a hidden field, a minimum fill time, and counters per address, per email,
// and per day before anything happens. Then only a pending row and a sign-in account exist; the
// organization is made when the emailed code proves the address (claimSignup, called from sign-in), or, for
// someone already invited somewhere, when they ask for it once signed in (claimOwnSignup).
// The answer never says whether an email already has an account.


import { cleanName, orgNameProblem, DESCRIBES_KEYS, FOUND_KEYS, PORTAL_TERMS_EDITION, PublicFace, MIN_TEXT, afterPauses } from "@1neon/domain";
import { emailProblem, failFields, linkProblem, nameProblem, placeCheck, textProblem, type FieldProblems } from "../lib/vet.ts";
import type { Vetting } from "../vetting/types.ts";
import { z } from "zod";
import { APPEAL_NOT_SAVED, MESSAGES, SECURITY_EMAIL } from "@neon1llc/signup-guard";
import { isDev, neon1Only } from "../dev-guard.ts";
import { senderOf, viewerIp, viewerSeen } from "../lib/edge.ts";
import { keyedHash } from "../lib/hash.ts";
import { body, fail } from "../lib/http.ts";
import { settling } from "../charges.ts";
import type { App, Kit } from "../lib/kit.ts";
import { hasJoined, PENDING_MS, SIGNUP_PK, waiting } from "../lib/claim-signup.ts";
import type { Row } from "../store/types.ts";


// --- Limits ----------------------------------------------------------------

export const SIGNUP_LIMITS = {
  // From one address (hashed): an hour, and a day
  perAddressHourly: 3,
  perAddressDaily: 10,
  // To one email in a day, so the form can't be used to flood someone's inbox with codes
  perEmailDaily: 3,
  // Everyone, in a day; past it sign-up pauses until tomorrow (UTC)
  daily: 25,
  // A person takes longer than this to fill in the form; a script usually doesn't
  minFillMs: 3000,
} as const;
// Counters only need to outlive the day they count
const COUNTER_KEEP_S = 2 * 24 * 60 * 60;

// neon1's switch for sign-up, kept in the table so Pradeep can pause it from the portal
import { activePause, pauseSpans } from "../lib/pause.ts";
export const SIGNUP_SWITCH = { PK: "CONFIG", SK: "SIGNUP" } as const;


// What the form sends. Who they are ("Which describes you best?") is required, and every answer but an
// individual names its organization ("Something else" may leave it out: their own words say what it is). Where the business is based and a link to it are optional, so
// someone who'd rather stay private can still start. The fields' own checks (vet.ts) run after the bot
// check and answer field by field
export const SignUpBody = z.object({
  email: z.string().trim().toLowerCase().max(254),
  name: z.string().trim().max(80),
  // They said they go by one name, so a last name isn't asked for
  oneName: z.boolean().default(false),
  kind: z.enum(DESCRIBES_KEYS),
  // Their own words when "Something else" is picked
  kindOther: z.string().trim().max(80).default(""),
  org: z.string().trim().max(80).default(""),
  // Accepting the portal terms is required, and recorded with the edition shown
  terms: z.literal(true),
  // Cloudflare Turnstile's token
  check: z.string().max(2048).default(""),
  // Hidden from people; a bot that fills every field fills this one too
  website: z.string().max(200).default(""),
  // How long the form was open, in milliseconds, as the page measured it
  elapsed: z.number().int().nonnegative().max(7 * 24 * 3600 * 1000).default(0),
  remember: z.boolean().default(true),
  // "How did you find neon1?": optional, one of FOUND_VIA's keys, with their words for "Somewhere else"
  found: z.enum(FOUND_KEYS).optional(),
  foundOther: z.string().trim().max(80).default(""),
}).and(PublicFace);


// What the request for another look sends
const AppealBody = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(80),
  email: z.string().trim().toLowerCase().email("Enter a full email address.").max(254),
  note: z.string().trim().max(500).default(""),
  check: z.string().max(2048).default(""),
  website: z.string().max(200).default(""),
});


/** Every field's own check, run together: the person sees each problem beside its field at once.
 * Returns the place in its proper spelling */
export async function checkSignUp(v: Vetting | undefined, b: z.infer<typeof SignUpBody>, ours: boolean): Promise<{ place: string }> {
  const problems: FieldProblems = {};
  const [email, link, place] = await Promise.all([emailProblem(v, b.email), linkProblem(v, b.link), placeCheck(v, b.place)]);
  if (email) problems.email = email;
  const name = nameProblem(b.name, { neon1: ours });
  if (name) problems.name = name;
  if (b.kind === "other" && !b.kindOther) problems.kindOther = "Say what describes you.";
  else if (b.kind === "other") { const t = textProblem(b.kindOther, "what describes you"); if (t) problems.kindOther = t; }
  if (b.kind !== "individual") {
    if (!b.org) { if (b.kind !== "other") problems.org = "Enter your organization's name."; }
    else { const t = ours ? textProblem(b.org, "your organization's name", MIN_TEXT) : orgNameProblem(b.org); if (t) problems.org = t; }
  }
  if (link) problems.link = link;
  if ("problem" in place) problems.place = place.problem;
  if (b.found === "other" && !b.foundOther) problems.foundOther = "Say where you found neon1.";
  else if (b.found === "other") { const t = textProblem(b.foundOther, "where you found neon1"); if (t) problems.foundOther = t; }
  if (Object.keys(problems).length) failFields(problems);
  return { place: "place" in place ? place.place : "" };
}


/** Whether sign-up is open right now: on in configuration, and not paused by neon1 */
export async function signupOpen(k: Pick<Kit, "repo" | "cfg">) {
  if (!k.cfg.signup) return false;
  const row = await k.repo.table.get(SIGNUP_SWITCH.PK, SIGNUP_SWITCH.SK);
  // 1NEON paused as a whole closes sign-up too (lib/pause.ts)
  return !row?.paused && !(await activePause(k));
}


// Self-serve sign-up routes for a free account
export function signupRoutes(app: App, k: Kit) {
  const { d, repo, cfg } = k;

  // What the form needs before it shows: open or not, Turnstile's site key, and the terms edition
  app.get("/auth/signup", async (c) => {
    return c.json({ open: await signupOpen(k), siteKey: cfg.turnstileSiteKey, terms: PORTAL_TERMS_EDITION });
  });

  // A refused person asks for another look. Kept only for a refused address, within the daily caps
  app.post("/auth/appeal", async (c) => {
    const b = await body(c, AppealBody);
    if (b.website) return c.json({ ok: true });
    const ip = viewerIp(c);
    if (d.humanCheck) {
      if (!(await d.humanCheck.verify(b.check, ip))) fail(400, "bot_check", "The check that you're a person didn't pass. Reload the page and try again.");
    } else if (cfg.env !== "local") fail(503, "appeal_closed", `Email ${SECURITY_EMAIL} instead.`);
    const day = new Date().toISOString().slice(0, 10);
    if ((await repo.table.increment("COUNTER", `APPEAL#IP#${await senderOf(c, cfg)}#${day}`, 1, Math.floor(Date.now() / 1000) + COUNTER_KEEP_S)) > SIGNUP_LIMITS.perAddressHourly) {
      fail(429, "too_many", `That's a lot of requests from one place. Email ${SECURITY_EMAIL} instead.`);
    }
    if (!(await d.guard?.appeal(b, "1NEON"))) fail(409, "appeal_not_saved", APPEAL_NOT_SAVED);
    return c.json({ ok: true });
  });

  app.post("/auth/signup", async (c) => {
    if (!(await signupOpen(k))) fail(503, "signup_closed", "Sign-up is paused right now. Email hello@neon1.tech to get set up.");
    const b = await body(c, SignUpBody);
    // A filled hidden field, or a form filled faster than a person can, looks like success and does nothing
    if (b.website || b.elapsed < SIGNUP_LIMITS.minFillMs) return c.json({ step: "code" });

    // The bot check. Without a configured check only local runs and tests go on; deployed, it's refused
    const ip = viewerIp(c);
    if (d.humanCheck) {
      if (!(await d.humanCheck.verify(b.check, ip))) fail(400, "bot_check", "The check that you're a person didn't pass. Reload the page and try again.");
    } else if (cfg.env !== "local") {
      fail(503, "signup_closed", "Sign-up is paused right now. Email hello@neon1.tech to get set up.");
    }

    // Blocked addresses and flagged domains are refused with their reason, before anything is kept or counted
    const refused = await d.guard?.check(b.email);
    if (refused) fail(403, "email_refused", MESSAGES[refused]);

    // The fields, each checked on its own (a real mail domain, a website that answers, a real place),
    // before any counter moves, so fixing a typo never uses up a try
    const { place } = await checkSignUp(d.vetting, b, cfg.operatorEmails.includes(b.email));
    // Stored in one spelling, whatever was typed (forms.ts)
    b.name = cleanName(b.name);
    // An individual's account is named for them, and so is "Something else" without an organization's name
    const org = b.kind === "individual" || !b.org ? b.name : b.org;

    // Counters: per address each hour and day, per email each day, and everyone each day
    const who = await senderOf(c, cfg);
    const mail = await keyedHash(b.email, cfg.sessionKey ?? cfg.originSecret);
    const hour = new Date().toISOString().slice(0, 13);
    const day = hour.slice(0, 10);
    const until = Math.floor(Date.now() / 1000) + COUNTER_KEEP_S;
    const count = (sk: string) => repo.table.increment("COUNTER", sk, 1, until);
    if ((await count(`SIGNUP#IP#${who}#${hour}`)) > SIGNUP_LIMITS.perAddressHourly || (await count(`SIGNUP#IP#${who}#${day}`)) > SIGNUP_LIMITS.perAddressDaily) {
      fail(429, "too_many", "That's a lot of sign-ups from one place. Try again later, or email hello@neon1.tech.");
    }
    if ((await count(`SIGNUP#EMAIL#${mail}#${day}`)) > SIGNUP_LIMITS.perEmailDaily) fail(429, "too_many", "That email has had a few codes today. Try again tomorrow, or email hello@neon1.tech.");
    if ((await count(`SIGNUP#${day}`)) > SIGNUP_LIMITS.daily) fail(503, "signup_full", "Sign-up is full for today. Try again tomorrow, or email hello@neon1.tech.");

    // Dev is a private test site: only neon1's own addresses may sign up there
    if (isDev(cfg) && !neon1Only(cfg, b.email)) fail(403, "dev_only", "Dev takes neon1.tech addresses only.");

    // Someone who already joined an organization just signs in; nothing new is made for them
    await pend(k, b, org, place, who, { seen: viewerSeen(c) });

    // The same email-code sign-in everyone uses; the code proves the address
    if (!d.auth) return c.json({ step: "code" });
    const r = await d.auth.start(c, b.email, b.remember);
    return c.json(r.next);
  });
}


/** The pending sign-up: what they typed, which terms they accepted, and whether this sign-up made the sign-in
 * account (only then may the sweep remove it). Nothing for someone who already joined an organization. It expires on
 * its own after three days; the code, or dev's machine sign-in (machine.ts), turns it into the prospect */
// `test` (dev machine sign-ups only) makes the organization a test one when it is claimed
export async function pend(k: Pick<Kit, "repo" | "d">, b: z.infer<typeof SignUpBody>, org: string, place: string, who: string, opts: { test?: boolean; seen?: boolean } = {}) {
  const { repo, d } = k;
  const uid = await repo.userIdForEmail(b.email);
  if (uid && hasJoined(await repo.membershipsOf(uid))) return;
  const made = (await d.directory.ensureUser(b.email)) === true;
  // Two sent at once: the second reads the first's row again and keeps its answers too
  await settling(async () => {
    const before = await repo.table.get(SIGNUP_PK, b.email);
    // Answers sent from another network for the same address are kept beside these. The form takes three a day for one
    // address, so there are never many
    const { others, ...first } = (before ?? {}) as { others?: Row[] } & Partial<Row>;
    const kept = [...(before ? [first as Row] : []), ...(others ?? [])].filter((r) => r.from !== who && waiting(r));
    await repo.table.write([{
      put: {
        PK: SIGNUP_PK, SK: b.email, email: b.email, name: b.name, org, kind: b.kind, kindOther: b.kind === "other" ? b.kindOther : undefined, place, link: b.link, found: b.found, foundOther: b.found === "other" ? b.foundOther : undefined, terms: PORTAL_TERMS_EDITION, from: who, ...(opts.seen ? { seen: true } : {}), ...(opts.test ? { test: true } : {}),
        ...(kept.length ? { others: kept } : {}),
        version: Number(before?.version ?? 0) + 1, made: made || Boolean(before?.made), at: new Date().toISOString(), ttl: Math.floor(Date.now() / 1000) + 3 * 24 * 3600,
      },
      // A row from before versions were kept is replaced as it stands
      guard: !before ? { create: true } : before.version === undefined ? { always: true } : { version: Number(before.version) },
    }]);
  });
  // Again now that it is saved: bright may have ended this sign-in in between (lib/bright-erased.ts)
  await d.directory.ensureUser(b.email);
}


/**
 * The scheduled tidy-up: a sign-up never confirmed within a day loses the sign-in account it made (an
 * account that existed before, or that someone has since been invited to, is left alone)
 */
export async function sweepSignups(k: Pick<Kit, "repo" | "d">, opts: { deadline?: number } = {}) {
  const { repo, d } = k;
  let removed = 0;
  if (await activePause(k)) return { removed };
  const now = new Date().toISOString();
  const pauses = await pauseSpans(k, now);
  for (const r of await repo.table.query(SIGNUP_PK)) {
    if (opts.deadline !== undefined && Date.now() >= opts.deadline) break;
    if (Date.now() - Date.parse(afterPauses(pauses, String(r.at), now)) <= PENDING_MS) continue;
    const email = String(r.SK);
    // Signed up again since the list was read: that try has its own day
    if ((await repo.table.get(SIGNUP_PK, email))?.at !== r.at) continue;
    const joined = r.made ? await repo.userIdForEmail(email) : undefined;
    // A pause begun during these reads stops the clock before anything is removed
    if (await activePause(k)) break;
    if (r.made && !joined && d.directory.removeUser) {
      const gone = await d.directory.removeUser(email).catch((e) => {
        console.error(JSON.stringify({ level: "error", message: "sign-up account not removed", error: (e as Error).name }));
      });
      // Not known to be gone or kept: the next run tries this one again, and the rest still get their turn
      if (!gone) continue;
      if (gone === "deleted") removed++;
    }
    await repo.table.write([{ delete: { PK: SIGNUP_PK, SK: email } }]);
  }
  return { removed };
}
