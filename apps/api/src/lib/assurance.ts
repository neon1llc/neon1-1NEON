// apps/api/src/lib/assurance.ts - Second-step helpers shared by sign-in, profile, and factor routes:
// the factor-change rule, enrollment hints, security notices, and counted code checks.


import type { User } from "@1neon/domain";
import type { Context } from "hono";
import { factorInventory, type FactorInventory } from "../factors.ts";
import { checkTotp } from "../totp.ts";
import { approveCodeEmail } from "../emails.ts";
import { newId } from "@1neon/domain";
import type { SenderKind } from "../mail.ts";
import { FRESH_MS, keys } from "../store/repo.ts";
import { ConflictError, type Row, type WriteOp } from "../store/types.ts";
import { bounded } from "../outbox.ts";
import { heldUntil, heldWords } from "./hold.ts";
import { smsSendAllowed, isOptOut, CODE_MS, CODE_TRIES, CODES_PER_HOUR, CODES_PER_HOUR_PERSON, newCode } from "../sms.ts";
import { fail, now, who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";


/** One code text in the person's send history */
interface SmsSend {
  at: string;
  to: string;
  purpose: "confirm" | "verify";
}


// Five wrong authenticator codes stop the session they were typed in for 15 minutes, so someone else's guesses don't
// shut out the person themselves. Twenty across every session stop them all, so guesses can't be spread over sessions
const TOTP_TRIES = 5, TOTP_TRIES_ALL = 20, TOTP_LOCK_MS = 15 * 60_000;


/** Bind the helpers to one app's services; stateless, so each route module may build its own */
export function assurance(k: Kit) {
  const { d, repo } = k;

  // --- Factor changes ---------------------------------------------------------
  // Rule for every add, replace, or remove: nothing while a reported sign-in holds the account; and an
  // account that already has a passkey, authenticator, or text codes (or whose methods we can't check
  // right now) needs this session to have proved one in the last ten minutes. Only a genuinely
  // unenrolled account, such as a new invitee, may add its first from an email session

  /** The access token Cognito lookups use; "local" in dev and tests */
  const tokenOf = (c: Context<Env>) => d.auth?.accessToken(c) ?? "local";

  /** Whether this session proved a second step within FRESH_MS. Local runs without a session use the seeded flag */
  async function provedJustNow(c: Context<Env>) {
    const { user, actor, jti } = who(c);
    if (!actor.strongSession) return false;
    if (d.cfg.devAuth && !jti) return true;
    const { provedAt } = await repo.sessionState(jti, user.id);
    return Boolean(provedAt) && Date.now() - Date.parse(provedAt!) < FRESH_MS;
  }

  async function notHeld(c: Context<Env>) {
    const { user, jti } = who(c);
    const until = await heldUntil(repo, user.id, jti);
    if (until) fail(403, "held", heldWords(until, user.timeZone));
  }

  /** Refuse a removal the rule above doesn't allow */
  async function mayRemoveFactors(c: Context<Env>) {
    await notHeld(c);
    if (!(await provedJustNow(c))) fail(403, "strong_auth_required", "Confirm it's you first.");
  }

  /** Refuse an add or replace the rule above doesn't allow; returns the inventory it read */
  async function mayChangeFactors(c: Context<Env>): Promise<FactorInventory> {
    const { user } = who(c);
    await notHeld(c);
    const inv = await factorInventory(repo, d.directory, user, tokenOf(c), d.cfg.smsAllowedDestinations);
    if (inv.any !== false && !(await provedJustNow(c))) {
      if (inv.any === "unknown") fail(503, "factors_unknown", "We couldn't check your sign-in methods just now. Confirm it's you, or try again in a minute.");
      fail(403, "strong_auth_required", "Confirm it's you with a passkey, authenticator app, or text code you already have, then try again.");
    }
    return inv;
  }

  /** Keep the profile's display hints in step with a known inventory (never with an unknown one) */
  async function refreshEnrolled(user: User, inv: FactorInventory) {
    if (inv.any === "unknown") return;
    const passkey = inv.passkey === "unknown" ? user.passkey : inv.passkey;
    if (inv.any === user.strongAuth && Boolean(passkey) === Boolean(user.passkey)) return;
    await repo.saveUser({ ...user, strongAuth: inv.any, passkey, version: user.version + 1, updatedAt: now() }, user.version);
  }

  /**
   * After a factor is removed or replaced: every other session's earlier proof stops counting, this
   * session keeps its own (it just made the change), and the event is recorded and emailed
   */
  async function factorChanged(c: Context<Env>, action: string, summary: string) {
    const { user, jti } = who(c);
    const at = now();
    await repo.raiseAssuranceFloor(user.id, at);
    const mine = jti ? await repo.getSession(jti) : undefined;
    if (jti && mine?.strong) await repo.saveSession(jti, user.id, true, { strongAt: new Date(Date.parse(at) + 1).toISOString(), strongUntil: mine.strongUntil, live: true });
    await repo.securityEvent(user.id, action, summary);
  }

  /** Mail a security notice; a mail failure never undoes the change, but it is logged */
  async function notice(user: User, mail: { subject: string; text: string; html: string; as?: SenderKind; replyTo?: string }) {
    await d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, undefined, undefined, mail.as).catch((e) => console.error(JSON.stringify({ level: "error", message: `security notice: ${String(e)}` })));
  }

  // --- Counted codes ------------------------------------------------------------

  /**
   * Text one code to a number and keep only its hash under this person's key. The code is bound to
   * its purpose, the session that asked, and the number it went to. The send is recorded in a
   * separate history row in the same transaction that stores the code, so the hourly limits (per
   * purpose and number, and per person) still count it after the code is used or replaced. The
   * account's daily budget is counted once per send. Shared by number checks and confirming it's you
   */
  async function textCode(user: User, purpose: "confirm" | "verify", jti: string | undefined, to: string, words: (code: string) => string) {
    const texter = d.texter;
    if (!texter) fail(503, "texts_unavailable", "Texts aren't available yet. Email notices still work.");
    const k = keys.smsChallenge(user.id, purpose);
    const h = keys.smsSent(user.id);
    let counted = false;
    let code: string | undefined;
    for (let tries = 0; tries < 5 && code === undefined; tries++) {
      const [prev, hist] = await Promise.all([repo.table.get(k.PK, k.SK), repo.table.get(h.PK, h.SK)]);
      const fresh = (t: string) => Date.now() - Date.parse(t) < 3600_000;
      const sends = ((hist?.sends as SmsSend[] | undefined) ?? []).filter((x) => fresh(x.at));
      // Code rows written before the history row existed carried their own send times; they still count
      const legacy = ((prev?.sentAt as string[] | undefined) ?? []).filter(fresh).length;
      const same = sends.filter((x) => x.to === to && x.purpose === purpose).length + legacy;
      if (same >= CODES_PER_HOUR || sends.length + legacy >= CODES_PER_HOUR_PERSON) fail(429, "too_many_codes", "Too many codes this hour. Try again later.");
      if (!counted) {
        if (!(await smsSendAllowed(repo, user.id, to, d.cfg.smsAllowedDestinations))) fail(429, "texts_busy", "This number has reached its text limit. Try again later.");
        counted = true;
      }
      const next = await newCode(user.id);
      const at = now();
      const ttl = Math.floor(Date.now() / 1000) + 3600;
      const challenge = { ...k, id: newId("sms"), purpose, jti: jti ?? "dev", hash: next.hash, phone: to, expiresAt: new Date(Date.now() + CODE_MS).toISOString(), attempts: 0, version: Number(prev?.version ?? 0) + 1, ttl };
      const history = { ...h, sends: [...sends, { at, to, purpose }], version: Number(hist?.version ?? 0) + 1, ttl };
      try {
        await repo.table.write([
          { put: history, guard: hist ? { version: Number(hist.version) } : { create: true } },
          { put: challenge, guard: prev ? { version: Number(prev.version) } : { create: true } },
        ]);
        code = next.code;
      } catch (e) {
        // Another request for a code landed first: read both rows again and count afresh
        if (!(e instanceof ConflictError)) throw e;
      }
    }
    if (code === undefined) fail(429, "busy", "Too many requests at once. Wait a moment and try again.");
    // The person waits for this one, so it gets the same time limit as queued sends
    try {
      await bounded((signal) => texter.send(to, words(code), signal), 5_000);
    } catch (e) {
      if (isOptOut(e)) fail(409, "carrier_opted_out", "This number replied STOP earlier. Text START to the number 1NEON texts come from, then ask for a code again.");
      throw e;
    }
  }

  /**
   * Email a code that confirms it's you for one approval, kept like a texted code: only its hash, bound to
   * the session that asked, ten minutes, five tries. At most five a person an hour, counted on a history row
   * of its own, so using a code (which deletes the code row) doesn't start the count again
   */
  async function emailCode(user: User, jti: string | undefined) {
    const k = keys.smsChallenge(user.id, "approve");
    let code: string | undefined;
    for (let tries = 0; tries < 5 && code === undefined; tries++) {
      const h = { PK: k.PK, SK: `${k.SK}#SENT` };
      const [prev, hist] = await Promise.all([repo.table.get(k.PK, k.SK), repo.table.get(h.PK, h.SK)]);
      // Code rows written before the history row carried their own send times
      const sentAt = ((hist?.sentAt ?? prev?.sentAt ?? []) as string[]).filter((t) => Date.now() - Date.parse(t) < 3600_000);
      if (sentAt.length >= 5) fail(429, "too_many_codes", "Too many codes this hour. Try again later.");
      const next = await newCode(user.id);
      const ttl = Math.floor(Date.now() / 1000) + 3600;
      const row = { ...k, id: newId("em"), purpose: "approve", jti: jti ?? "dev", hash: next.hash, phone: user.email, expiresAt: new Date(Date.now() + CODE_MS).toISOString(), attempts: 0, version: Number(prev?.version ?? 0) + 1, ttl };
      try {
        await repo.table.write([
          { put: { ...h, sentAt: [...sentAt, now()], version: Number(hist?.version ?? 0) + 1, ttl }, guard: hist ? { version: Number(hist.version) } : { create: true } },
          { put: row, guard: prev ? { version: Number(prev.version) } : { create: true } },
        ]);
        code = next.code;
      } catch (e) {
        if (!(e instanceof ConflictError)) throw e;
      }
    }
    if (code === undefined) fail(429, "busy", "Too many requests at once. Wait a moment and try again.");
    const mail = approveCodeEmail({ code, portal: `${d.cfg.publicUrl}/1NEON/`, zone: user.timeZone });
    await bounded((signal) => d.mailer.send(user.email, mail.subject, mail.text, mail.html, undefined, signal, undefined, mail.as), 8_000);
  }

  /**
   * Count one try at a texted code before any verdict, and return the row as it now stands (its live
   * version). Only the session that asked for the code, for this purpose, may try it; anything else
   * reads as no code. A write that loses a race is read again and counted afresh, so parallel guesses
   * can't slip past the limit; still contended after five reads is answered as busy
   */
  async function countPhoneTry(uid: string, purpose: "confirm" | "verify" | "approve", jti: string | undefined): Promise<Row> {
    const k = keys.smsChallenge(uid, purpose);
    for (let tries = 0; tries < 5; tries++) {
      const row = await repo.table.get(k.PK, k.SK);
      if (!row?.hash || Date.parse(String(row.expiresAt)) < Date.now()) fail(409, "no_code", "Ask for a new code.");
      // Rows from before codes were bound have no purpose or session and fail closed here
      if (row.purpose !== purpose || row.jti !== (jti ?? "dev")) fail(409, "no_code", "Ask for a new code.");
      if (Number(row.attempts) >= CODE_TRIES) fail(429, "locked", "Too many wrong codes. Ask for a new one.");
      const live = { ...row, attempts: Number(row.attempts) + 1, version: Number(row.version) + 1 };
      try {
        await repo.table.write([{ put: live, guard: { version: Number(row.version), id: String(row.id) } }]);
        return live;
      } catch (e) {
        if (!(e instanceof ConflictError)) throw e;
      }
    }
    fail(429, "busy", "Too many tries at once. Wait a moment and try again.");
  }

  /**
   * Use up a matched code: delete exactly the version that was counted, in the same transaction as
   * what the code proves (`also`). A concurrent use, a newer code, or another try in between changes
   * the row, so at most one use succeeds and an old answer can never remove a newer code
   */
  async function consumeCode(live: Row, also: WriteOp[]) {
    try {
      await repo.table.write([{ delete: { PK: live.PK, SK: live.SK }, guard: { version: Number(live.version), id: String(live.id) } }, ...also]);
    } catch (e) {
      if (e instanceof ConflictError) fail(409, "no_code", "That code was just used or replaced. Ask for a new one.");
      throw e;
    }
  }

  /**
   * Check one code against the active authenticator. A verdict is returned only after the write that
   * counts it (a wrong try, or the used time step) has landed; a write that loses a race is read
   * again and decided afresh, so concurrent tries can't skip the count or reuse a code. Tries are counted by session
   */
  async function useTotpCode(uid: string, code: string, session = ""): Promise<"ok" | "wrong" | "used" | "locked" | "none" | "busy"> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const t = await repo.getTotp(uid);
      if (!t?.confirmed) return "none";
      const recent = Object.fromEntries(Object.entries(t.tries ?? {}).filter(([, x]) => Date.now() - Date.parse(x.at) < TOTP_LOCK_MS));
      const { [session]: mine, ...others } = recent;
      const all = Object.values(recent).reduce((n, x) => n + x.n, 0);
      if ((mine?.n ?? 0) >= TOTP_TRIES || all >= TOTP_TRIES_ALL) return "locked";
      const step = checkTotp(await repo.totpSecret(uid, t), code);
      const ok = step !== undefined && step > t.lastCounter;
      const next = { ...t, ...(ok ? { lastCounter: step, tries: others } : { tries: { ...others, [session]: { n: (mine?.n ?? 0) + 1, at: now() } } }), version: t.version + 1 };
      try {
        await repo.saveTotp(uid, next, { version: t.version });
      } catch (e) {
        if (e instanceof ConflictError) continue;
        throw e;
      }
      return ok ? "ok" : step === undefined ? "wrong" : "used";
    }
    return "busy";
  }

  return { tokenOf, mayChangeFactors, mayRemoveFactors, refreshEnrolled, factorChanged, notice, textCode, emailCode, countPhoneTry, consumeCode, useTotpCode };
}
