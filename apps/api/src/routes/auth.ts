// apps/api/src/routes/auth.ts - Sign-in through Cognito: the Google redirect, the on-page sign-in
// steps, and logout. Public routes; createApp registers them before the identity middleware.


import type { Context } from "hono";
import type { User } from "@1neon/domain";
import { z } from "zod";
import { unknownPasskeyEmail } from "../emails.ts";
import { bounded } from "../outbox.ts";
import type { Verified } from "../auth.ts";
import { factorInventory } from "../factors.ts";
import { assurance } from "../lib/assurance.ts";
import { deviceEndsWithBrowser, peekNotMe } from "../lib/devices.ts";
import { keepsSessions, restateKeep } from "../lib/session-choice.ts";
import { forgetChecks } from "../lib/verify.ts";
import { afterSignIn, noteSignOut, notMeLink, quietly, shutReported, subsOf } from "../lib/signins.ts";
import { body, fail } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { expired, lastUsed, noteUse } from "../lib/idle.ts";
import { limitSignIn } from "../lib/signinlimit.ts";
import { isDev, neon1Only } from "../dev-guard.ts";
import { refusals } from "../lib/refusals.ts";
import { hold, tellAdmins } from "../lib/hold.ts";
import { knownPasskey, listKnown, refusedSignIn, reportedAt, sweepPasskeys } from "../lib/passkeys.ts";
import { keys } from "../store/repo.ts";
import { claimSignup } from "../lib/claim-signup.ts";
import { senderOf } from "../lib/edge.ts";
import { machineRoutes } from "../machine.ts";


// The API has 28 seconds for a request. A report still going by now may not finish in them
const REPORT_MS = 20_000;


// Sign-in routes: the Google redirect and callback, on-page sign-in steps, and logout
export function authRoutes(app: App, k: Kit) {
  const { d, repo, cfg } = k;
  const { refreshEnrolled } = assurance(k);
  const refused = refusals(k);
  // An address nobody proved is counted, and held against no account
  const proved = (v: Verified | undefined) => (v?.emailVerified ? v.email : undefined);

  /** Tell the person, in case it isn't theirs. A failed email never fails the sign-in */
  async function notLinked(user: User) {
    try {
      const mail = unknownPasskeyEmail({ zone: user.timeZone, email: user.email, url: `${cfg.publicUrl}/1NEON/me#security`, notMe: await notMeLink(k, user.id) });
      await bounded((signal) => d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as), 8_000);
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "passkey notice failed", name: (e as Error).name }));
    }
  }

  /** Is this the same person, still signed in here on an earlier session? Then a new proof only confirms them */
  async function stillIn(jti: string | undefined, uid: string) {
    if (!jti) return false;
    const state = await repo.sessionState(jti, uid);
    return state.known && !state.ended && !expired(await lastUsed(repo, jti));
  }

  /** After any sign-in: invite check, link the Cognito identity, refresh strong sign-in. `from` is the session the browser already had */
  async function admit(c: Context, r: Verified | undefined, from?: string): Promise<"ok" | "unknown_passkey" | "failed" | "removed" | "not_invited"> {
    const at = Date.now();
    if (!r || !r.emailVerified) return "failed";
    // Dev is a private test site on sample data: only neon1's own people may sign in there
    if (isDev(cfg) && !neon1Only(cfg, r.email)) return "not_invited";
    // A verified email must already belong to an invited person, or have a sign-up waiting, which the
    // code just proved: then the prospect is made now (signup.ts)
    const uid = (await repo.userIdForEmail(r.email)) ?? (await claimSignup(k, r.email, await senderOf(c, cfg)));
    if (!uid) return "not_invited";
    // Remember which Cognito identity (email code, passkey, or Google) maps to this person
    await repo.linkSubject(r.sub, uid);
    await repo.table.write([{ put: { ...keys.cognito(uid, r.sub), sub: r.sub }, guard: { always: true } }]);
    // Admin actions trust this session only if it signed in with a passkey, and only for a while
    // A machine sign-in (dev only) proved a 256-bit key, at least as strong as a passkey
    await listKnown(repo, d.directory, uid, r.accessToken).catch(() => undefined);
    if (await refusedSignIn(repo, uid, r.method, r.credentialId, r.google)) {
      // Nothing is saved for it, so the API never accepts it; its tokens are revoked too
      if (r.jti) await repo.endSession(r.jti);
      if (r.refreshToken) await d.auth?.revoke(r.refreshToken).catch(() => undefined);
      // Its own answer: "try again" would never work
      return "removed";
    }
    await sweepPasskeys(repo, d.directory, uid, r.accessToken).catch((e) => console.error(JSON.stringify({ level: "error", message: "passkey sweep failed", name: (e as Error).name })));
    const again = await stillIn(from, uid).catch(() => false);
    const keyAt = r.method === "passkey" ? await knownPasskey(repo, uid, r.credentialId) : undefined;
    const unknownKey = r.method === "passkey" && !keyAt;
    if (r.jti) await repo.saveSession(r.jti, uid, Boolean(keyAt) || r.method === "machine", { keyAt, unknownKey });
    if (r.jti) await noteUse(repo, r.jti, r.remembered !== false);
    const user = await repo.getUser(uid);
    // Refresh the profile's display hint of enrolled factors. An unknown lookup keeps what we knew,
    // and the app's own authenticator always counts, so an email sign-in can't erase enrollment
    if (user) await refreshEnrolled(user, await factorInventory(repo, d.directory, user, r.accessToken, d.cfg.smsAllowedDestinations)).catch(() => undefined);
    if (user) await afterSignIn(k, c, user, r.jti, r.method, r.refreshToken, again);
    if (user && unknownKey) await notLinked(user);
    // bright may have missed that this one is still theirs, when a report stopped partway. It never holds up the sign-in for long
    const { credentialId } = r, { afterReport } = d;
    if (keyAt && credentialId && afterReport) await quietly("trusting a passkey in bright", async () => {
      if (await reportedAt(repo, uid)) await bounded(async () => afterReport.trustInBright(await subsOf(k, uid), credentialId, at), 2_000);
    });
    return unknownKey ? "unknown_passkey" : "ok";
  }

  // Google only. Cognito's own page also offers a password, which 1NEON doesn't, so nothing leads there
  app.get("/auth/login", async (c) => {
    // Local dev has no Cognito; the demo account buttons stand in for sign-in
    if (!d.auth) return c.redirect("/1NEON/");
    if (c.req.query("provider") !== "google") return c.redirect("/1NEON/");
    return d.auth.login(c, c.req.query("email"));
  });

  app.get("/auth/callback", async (c) => {
    if (!d.auth) return c.redirect("/1NEON/");
    const verified = await d.auth.callback(c);
    // Cognito's own page can be opened without us, so an account that didn't come from Google is refused here
    if (verified && !verified.google) {
      if (verified.jti) await repo.endSession(verified.jti);
      if (verified.refreshToken) await d.auth.revoke(verified.refreshToken).catch(() => undefined);
      await d.auth.logout(c);
      await refused.signIn(proved(verified));
      return c.redirect("/1NEON/?signin=failed");
    }
    const result = await admit(c, verified);
    // Without a proved address it's an old, cancelled, or made-up link, which anyone can open at will
    if (verified && result !== "ok" && result !== "unknown_passkey") await refused.signIn(proved(verified));
    return c.redirect(result === "ok" || result === "unknown_passkey" ? "/1NEON/" : `/1NEON/?signin=${result}`);
  });

  // On-page sign-in: each call returns the next step; "done" means the cookies are set
  const SignInBody = z.discriminatedUnion("op", [
    z.object({ op: z.literal("start"), email: z.string().trim().toLowerCase().email().max(254), remember: z.boolean().optional(), prefer: z.enum(["passkey"]).optional() }),
    z.object({ op: z.literal("choose"), method: z.enum(["code", "passkey"]) }),
    z.object({ op: z.literal("answer"), kind: z.enum(["code", "totp", "passkey"]), value: z.string().min(1).max(20000) }),
  ]);
  app.post("/auth/step", async (c) => {
    if (!d.auth) fail(404, "not_found", "Sign-in runs through the demo accounts locally.");
    const b = await body(c, SignInBody);
    // A passkey asked for by name mails nothing, so it counts only as a start
    if (b.op === "start") await limitSignIn(repo, cfg, c, b.prefer ? ["start"] : ["start", "code"], b.email);
    else if (b.op === "answer") await limitSignIn(repo, cfg, c, ["answer"], await d.auth.stepEmail(c));
    else if (b.method === "code") await limitSignIn(repo, cfg, c, ["start", "code"], await d.auth.stepEmail(c));
    if (b.op === "start") await Promise.resolve(d.pass?.warm?.()).catch(() => undefined);
    // Confirming with a passkey signs in again, and says nothing of Remember me: it stays as this sign-in had it
    // Its answer comes from someone still signed in, which is how it's told from a new sign-in
    const mine = (b.op === "start" && b.remember === undefined) || (b.op === "answer" && b.kind === "passkey") ? await d.auth.identify(c).catch(() => undefined) : undefined;
    const kept = b.op === "start" && mine?.jti ? (await lastUsed(repo, mine.jti))?.remembered : undefined;
    const r = b.op === "start" ? await d.auth.start(c, b.email, b.remember ?? kept ?? true, b.prefer) : b.op === "choose" ? await d.auth.choose(c, b.method) : await d.auth.answer(c, b.kind, b.value);
    if ("refused" in r && r.refused !== undefined) await refused.signIn(r.refused ?? undefined);
    if (r.next.step !== "done") return c.json({ ...r.next, wrong: "wrong" in r ? r.wrong : undefined });
    const verified = "verified" in r ? r.verified : undefined;
    const result = await admit(c, verified, mine?.jti);
    // Not invited: drop the cookies Cognito's tokens just set
    if (result === "unknown_passkey") return c.json({ step: "done", unknownPasskey: true });
    if (result !== "ok") {
      await refused.signIn(proved(verified));
      await d.auth.logout(c);
    }
    return c.json(result === "ok" ? { step: "done" } : { step: result });
  });

  // Dev automation's sign-in. The build writes MACHINE_SIGNIN in as a literal (build.mjs, vite.config.ts), so
  // every build but dev's folds this to false and drops machine.ts (scripts/check-prod-build.mjs checks)
  if (process.env.MACHINE_SIGNIN === "1" && isDev(cfg) && d.auth) machineRoutes(app, k, d.auth, admit);

  // "This wasn't me" from a security email. Public, and it can only take access away: the token signs
  // the account out everywhere, once. A POST from the confirm page, so a mail scanner opening the link does nothing
  app.post("/auth/not-me", async (c) => {
    const { token } = await body(c, z.object({ token: z.string().regex(/^[A-Za-z0-9_-]{43}$/) }));
    const link = await peekNotMe(repo, token);
    const user = link ? await repo.getUser(link.userId) : undefined;
    if (!link || !user) fail(410, "link_used", "This link has been used or has expired.");
    await hold(repo, user.id);
    // They hear of a report at once, not only when a later press gets through, and then that it did. Not after a press beside
    // this one has finished it: the link is spent by then
    let told: Promise<void> | undefined;
    const unfinished = () => told ??= quietly("admin notice", async () => {
      const now = await peekNotMe(repo, token);
      if (!now || now.toldFailed) return;
      await tellAdmins(k, user, false);
      await now.failureTold();
    });
    // Nothing is cut short for it: a slow report goes on, and the notice has gone out if the request dies with it
    const slow = setTimeout(unfinished, REPORT_MS);
    try {
      await shutReported(k, user);
      // The next new browser is told at once, whatever was sent in the last hour
      await repo.table.write([{ delete: keys.alert(user.id) }]);
      await link.use();
    } catch (e) {
      await unfinished();
      throw e;
    } finally {
      clearTimeout(slow);
      await told;
    }
    await quietly("admin notice", () => tellAdmins(k, user));
    return c.json({ ok: true });
  });

  // Revoke the refresh token, clear cookies, and send the browser to Cognito's logout
  // neon1.tech's privacy panel, after a switch and on later visits while one is off. The choice is re-set from here
  // because Safari drops a cookie a script wrote after a week. With "sessions" off, what this browser already keeps
  // about signing in now ends with it, so a call can only ever shorten what's kept
  app.post("/auth/keep", async (c) => {
    restateKeep(c, d.cfg.publicUrl);
    if (!keepsSessions(c)) {
      const jti = (await d.auth?.identify(c).catch(() => undefined))?.jti;
      d.auth?.endWithBrowser(c); deviceEndsWithBrowser(c); forgetChecks(c);
      // The shorter idle limit from here on, as if Remember me had been off. One already past its limit isn't revived
      if (jti) try {
        const seen = await lastUsed(repo, jti);
        if (seen?.remembered !== false && !expired(seen)) await noteUse(repo, jti, false);
      } catch (e) {
        console.error(JSON.stringify({ level: "error", message: "idle limit not shortened", name: (e as Error).name }));
      }
    }
    return c.json({ ok: true });
  });

  app.post("/auth/logout", async (c) => {
    // End the session first; its last access token would otherwise stay valid for minutes
    const ident = d.auth ? await d.auth.identify(c).catch(() => undefined) : undefined;
    // Whose it was, if this is what ended it: signing out of one twice isn't news
    const uid = ident?.jti ? await repo.signOut(ident.jti).catch((e: unknown) => {
      console.error(JSON.stringify({ level: "error", message: "session not ended at sign-out", name: (e as Error).name }));
      return undefined;
    }) : undefined;
    const url = d.auth ? await d.auth.logout(c) : "/1NEON/";
    if (uid) await noteSignOut(k, uid);
    return c.json({ redirect: url });
  });
}
