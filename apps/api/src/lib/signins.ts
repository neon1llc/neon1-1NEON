// apps/api/src/lib/signins.ts - What follows a sign-in or a "that wasn't me": note the browser, warn
// about a new one, pass it to the human check, and shut everything when asked.


import { keepsSessions } from "./session-choice.ts";
import type { User } from "@1neon/domain";
import { newId } from "@1neon/domain";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { Method } from "../auth.ts";
import { newDeviceEmail } from "../emails.ts";
import { keys } from "../store/repo.ts";
import { bounded } from "../outbox.ts";
import { alerted, endSessions, noteDevice, notMeToken, notMeUrl, signOutAll, unseal, type Device, type Revoke } from "./devices.ts";
import type { Kit } from "./kit.ts";
import { dropPhone } from "../sms.ts";
import { owePasses } from "./passforget.ts";
import { PASS_COOKIE } from "./verify.ts";
import { RECENT_MS } from "./hold.ts";
import { endFeeds } from "./calfeed.ts";
import { passkeysToKeep, revokeRecentPasskeys } from "./passkeys.ts";


// Sign-ins are kept briefly; changes to the account keep the audit period
const SIGNIN_KEEP_DAYS = 90;

const HOW: Record<Method, string> = { passkey: "a passkey", code: "an emailed code", totp: "an authenticator code", hosted: "Google", machine: "automation" };

// A failure here never blocks or undoes the sign-in itself; only the error's name is logged
export const quietly = async (what: string, run: () => Promise<unknown>) => {
  try { await run(); } catch (e) { console.error(JSON.stringify({ level: "error", message: `${what} failed`, name: (e as Error).name })); }
};


/** The "This wasn't me" link for an email */
export async function notMeLink(k: Kit, uid: string) {
  return notMeUrl(k.cfg.publicUrl, await notMeToken(k.repo, uid));
}


/** Add a sign-in or sign-out to the trail of each organization the person has joined. One that fails doesn't cost the others theirs */
async function noteInOrgs(repo: Kit["repo"], user: User, event: { action: "member.signedin" | "member.signedout" }, did: string) {
  const joined = (await repo.membershipsOf(user.id)).filter((m) => m.status === "joined");
  await Promise.all(joined.map((m) => quietly(`${event.action} record`, () =>
    repo.table.write([repo.auditOp({ tenantId: m.tenantId, actorId: user.id, ...event, target: user.id, summary: `${user.name || user.email} ${did}` })]))));
}

/** Organizations hear of a real sign-in only, never of someone coming back on a session they already had */
export const noteSignIn = (repo: Kit["repo"], user: User) => noteInOrgs(repo, user, { action: "member.signedin" }, "signed in");

// How long a sign-out waits for its record
const NOTE_MS = 3_000;

/** Someone signed out: on their own account, and in their organizations. A session that ends by itself, unused or expired,
 * isn't a sign-out. It waits this long at most, and never fails the sign-out */
export async function noteSignOut(k: Kit, uid: string, what = "signout", summary = "Signed out", did = "signed out") {
  await quietly("sign-out record", () => bounded(() => Promise.all([
    quietly("sign-out account record", () => k.repo.securityEvent(uid, what, summary, SIGNIN_KEEP_DAYS)),
    quietly("sign-out organization records", async () => {
      const user = await k.repo.getUser(uid);
      if (user) await noteInOrgs(k.repo, user, { action: "member.signedout" }, did);
    }),
  ]), NOTE_MS));
}


/** Email the person about a browser that is new to their account */
async function tellNewDevice(k: Kit, user: User, device: Device) {
  // Three an hour, so a burst can't bury the one that matters; the next says how many were left out
  const key = keys.alert(user.id);
  const last = await k.repo.table.get(key.PK, key.SK);
  const hour = last && Date.now() - Date.parse(String(last.since)) < 3600_000;
  if (hour && Number(last.sent) >= 3) {
    await k.repo.table.write([{ put: { ...last, held: Number(last.held ?? 0) + 1 }, guard: { always: true } }]);
  } else {
    const mail = newDeviceEmail({ email: user.email, device: device.name, place: device.place, zone: user.timeZone, notMe: await notMeLink(k, user.id), others: Number(last?.held ?? 0) });
    await bounded((signal) => k.d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as), 8_000);
    await k.repo.table.write([{ put: { ...key, since: hour ? last.since : new Date().toISOString(), sent: hour ? Number(last.sent) + 1 : 1, held: 0 }, guard: { always: true } }]);
  }
}

/** The page was opened with a sign-in made on another browser: say so in the account's activity, and email the person */
export async function sessionElsewhere(k: Kit, user: User, device: Device) {
  await quietly("copied sign-in alert", async () => {
    // Recorded once, however often its email has to be tried
    if (device.firstSeen === device.lastSeen) await k.repo.securityEvent(user.id, "signin", `A sign-in made on another browser was used on ${device.name}${device.place ? `, near ${device.place}` : ""}`, SIGNIN_KEEP_DAYS);
    await tellNewDevice(k, user, device);
    await alerted(k.repo, user.id, device.id);
  });
}


/** `confirmed`: someone already signed in proved it's them again. That is said on their own account, and an organization isn't told of a sign-in */
export async function afterSignIn(k: Kit, c: Context, user: User, jti: string | undefined, method: Method, refresh?: string, confirmed = false) {
  await quietly("sign-in record", async () => {
    const { device, unfamiliar } = await noteDevice(k.repo, c, k.cfg, user.id, jti, refresh);
    await k.repo.securityEvent(user.id, confirmed ? "confirmed" : "signin", `${confirmed ? "Confirmed it was you" : "Signed in"} with ${HOW[method]} on ${device.name}${device.place ? `, near ${device.place}` : ""}`, SIGNIN_KEEP_DAYS);
    if (unfamiliar && method !== "machine") {
      await tellNewDevice(k, user, device);
    }
    if (unfamiliar) await alerted(k.repo, user.id, device.id);
  });
  if (!confirmed) await quietly("sign-in notice", () => noteSignIn(k.repo, user));
  if (k.d.pass && keepsSessions(c)) await quietly("pass", async () => {
    const value = await k.d.pass!.remember(user.email, jti && /^[A-Za-z0-9_-]{16,128}$/.test(jti) ? jti : newId("si").padEnd(16, "0"), getCookie(c, PASS_COOKIE));
    if (value) setCookie(c, PASS_COOKIE, value, { httpOnly: true, secure: true, sameSite: "Lax", path: "/", maxAge: 90 * 24 * 3600 });
  });
}


/** Revoke a sealed refresh token at Cognito */
export const revoker = (k: Kit): Revoke => async (sealed) => {
  // One saved before the session key existed was sealed with the origin secret. Those rows are gone 31 days after the change
  let token: string | undefined;
  for (const key of [k.cfg.sessionKey, k.cfg.originSecret]) token ??= key ? await unseal(key, sealed) : undefined;
  if (token) await k.d.auth?.revoke(token);
  // Sealed under a session key this copy doesn't have (replaced, or read_secrets turned off). 1NEON's own session
  // still ends; only Cognito's token outlives it, until it expires
  else if (k.cfg.sessionKey || k.cfg.originSecret) console.error(JSON.stringify({ level: "error", message: "stored sign-in not opened, so not revoked at Cognito" }));
};

/** The account's ids at Cognito: from the rows written at sign-in, and the older links from Cognito identity to person */
export async function subsOf(k: Kit, uid: string) {
  const rows = [...(await k.repo.table.query(`USER#${uid}`, "COGNITO#")), ...(await k.repo.table.query(`USER#${uid}`, "SUBJECTREF#"))];
  return [...new Set(rows.map((r) => String(r.SK).slice(String(r.SK).indexOf("#") + 1)))];
}

/**
 * Every device out, every pass gone, Cognito's refresh tokens revoked. Cognito goes first and a
 * failure is thrown, so nobody is told they're signed out when they may not be
 */
export async function shutEverything(k: Kit, user: User, what: string, summary: string) {
  // A private calendar address reads without a sign-in, so it would outlive every session. First, so a failure
  // further down can't leave one behind, and again at the end for one made while this ran
  // A failure of this first pass must not stop the sign-outs; the last pass still throws
  await endFeeds(k.repo, user.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "calendar addresses not ended at first", name: (e as Error).name })));
  const forget = await owePasses(k, user);
  const subs = await subsOf(k, user.id);
  // 1NEON's own sessions end whether or not Cognito answers, and before it is asked, since it may take longer than the
  // request has. They end again after it, for any made meanwhile, and only that second time can fail the whole
  await endSessions(k.repo, user.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "sessions not ended at first", name: (e as Error).name })));
  const [atCognito] = await Promise.allSettled([(async () => { for (const name of [user.email, ...subs]) await k.d.directory.signOut?.(name); })()]);
  await signOutAll(k.repo, user.id, revoker(k));
  await endFeeds(k.repo, user.id);
  await forget();
  if (atCognito.status === "rejected") throw atCognito.reason;
  await noteSignOut(k, user.id, what, summary, "was signed out everywhere");
}

/** "Sign out everywhere": here and in bright, which has its own sign-ins on the same account, and whose access tokens outlast
 * Cognito's sign-out. Each is done whether or not the other can be, and a failure of either is thrown */
export async function signOutEverywhere(k: Kit, user: User) {
  const subs = await subsOf(k, user.id);
  const ends = await Promise.allSettled([shutEverything(k, user, "signout.all", "Signed out everywhere"), k.d.afterReport?.endInBright(subs, false, Date.now())]);
  for (const end of ends) if (end.status === "rejected") throw end.reason;
}

/**
 * "This wasn't me". Every part is tried, whichever fails, and then the first failure is thrown: the link stays usable, and
 * all of it can be repeated. bright is told twice: at once, so it takes no passkey while the rest goes on, and at the end with
 * the passkeys that are still the person's, and any account of theirs 1NEON had no id for
 */
export async function shutReported(k: Kit, user: User) {
  const subs = await subsOf(k, user.id), failed: unknown[] = [];
  const attempt = async <T>(what: string, run: () => Promise<T>, counts = true) => {
    try { return await run(); } catch (e) {
      console.error(JSON.stringify({ level: "error", message: `after a report: ${what} failed`, name: (e as Error).name }));
      if (counts) failed.push(e);
      return undefined;
    }
  };
  const after = k.d.afterReport;
  await attempt("ending sessions at first", () => endSessions(k.repo, user.id), false);
  const told = attempt("bright at first", async () => after?.endInBright(subs, true, Date.now()), false);
  // Removed before the sign-out, so a failure there still leaves them gone, and again after it, for anything added meanwhile.
  // A failure the first time doesn't keep anyone signed in
  await attempt("removing factors at first", () => removeRecentFactors(k, user), false);
  await attempt("signing out", () => shutEverything(k, user, "signin.disowned", "Reported a sign-in as not yours, and signed out everywhere"));
  await attempt("removing factors", () => removeRecentFactors(k, user));
  // Before the list is read, so a passkey added while it is in use isn't taken for one that was left out
  const at = Date.now();
  const cleaned = after && await attempt("cleaning the account", async () => {
    const { own, ...go } = await passkeysToKeep(k.repo, user.id);
    const done = await after.clean({ names: [user.email, ...subs], ...go });
    // Couldn't be reached: go by 1NEON's own list, as its sign-in does
    return { subs: done.subs, kept: done.later ? own : done.kept };
  });
  await told;
  if (after) await attempt("bright", () => after.endInBright([...new Set([...subs, ...(cleaned?.subs ?? [])])], true, at, cleaned?.kept));
  if (failed.length) throw failed[0];
}

/**
 * After "This wasn't me": whatever second step or phone number was added in the last seven days stops counting, since it
 * may be the intruder's. Older ones, and the person's emailed codes, carry on. Cognito's own authenticator is
 * never set up by 1NEON, so it is always switched off: left on, it would stand in the owner's way
 */
export async function removeRecentFactors(k: Kit, { id: uid, email }: User) {
  const { repo } = k;
  const recent = (at: string | undefined) => Boolean(at) && Date.parse(at!) > Date.now() - RECENT_MS;
  await revokeRecentPasskeys(repo, uid);
  const totp = await repo.getTotp(uid);
  // One proved before its date was kept is dated by the account's activity record
  const added = totp && (totp.addedAt ?? (await repo.listSecurityEvents(uid)).filter((e) => e.action === "totp.added" || e.action === "totp.replaced").map((e) => e.at).sort().at(-1));
  if (recent(added)) await repo.deleteTotp(uid);
  const user = await repo.getUser(uid);
  // A number added in that time gets no more texts, and one still waiting for its YES can't be confirmed
  if (user && recent(user.smsVerifiedAt ?? user.smsConsentAt)) await dropPhone(repo, user);
  else if (user && recent(user.smsFactorAt)) await repo.saveUser({ ...user, smsFactorAt: undefined, version: user.version + 1, updatedAt: new Date().toISOString(), updatedBy: uid }, user.version);
  // Last, so a failure here can't keep the others from being removed; the link then stays usable
  await k.d.directory.dropTotp?.(email);
}
