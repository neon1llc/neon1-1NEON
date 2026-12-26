// apps/api/src/lib/signins.ts - What follows a sign-in or a "that wasn't me": note the browser, warn
// about a new one, pass it to the human check, and shut everything when asked.


import type { User } from "@1neon/domain";
import { newId } from "@1neon/domain";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import type { Method } from "../auth.ts";
import { newDeviceEmail } from "../emails.ts";
import { bounded } from "../outbox.ts";
import { PASS_COOKIE, noteDevice, notMeToken, signOutAll } from "./devices.ts";
import type { Kit } from "./kit.ts";


// Sign-ins are kept briefly; changes to the account keep the audit period
export const SIGNIN_KEEP_DAYS = 90;

const HOW: Record<Method, string> = { passkey: "a passkey", code: "an emailed code", totp: "an authenticator code", hosted: "Google", machine: "automation" };

// A failure here never blocks or undoes the sign-in itself; only the error's name is logged
const quietly = async (what: string, run: () => Promise<unknown>) => {
  try { await run(); } catch (e) { console.error(JSON.stringify({ level: "error", message: `${what} failed`, name: (e as Error).name })); }
};


/** The "This wasn't me" link for an email; the token rides in the fragment, which no server sees */
export async function notMeLink(k: Kit, uid: string) {
  return `${k.cfg.publicUrl}/1NEON/not-me#${await notMeToken(k.repo, uid)}`;
}


export async function afterSignIn(k: Kit, c: Context, user: User, jti: string | undefined, method: Method) {
  await quietly("sign-in record", async () => {
    const { device, unfamiliar } = await noteDevice(k.repo, c, k.cfg, user.id, jti);
    await k.repo.securityEvent(user.id, "signin", `Signed in with ${HOW[method]} on ${device.name}${device.place ? `, near ${device.place}` : ""}`, SIGNIN_KEEP_DAYS);
    if (unfamiliar && method !== "machine") {
      const mail = newDeviceEmail({ email: user.email, device: device.name, place: device.place, zone: user.timeZone, notMe: await notMeLink(k, user.id) });
      await bounded((signal) => k.d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as), 8_000);
    }
  });
  if (k.d.pass) await quietly("pass", async () => {
    const value = await k.d.pass!.remember(user.email, jti && /^[A-Za-z0-9_-]{16,128}$/.test(jti) ? jti : newId("si").padEnd(16, "0"), getCookie(c, PASS_COOKIE));
    if (value) setCookie(c, PASS_COOKIE, value, { httpOnly: true, secure: true, sameSite: "Lax", path: "/", maxAge: 90 * 24 * 3600 });
  });
}


/** Every device out, every pass gone, Cognito's refresh tokens revoked */
export async function shutEverything(k: Kit, user: User, what: string, summary: string) {
  await signOutAll(k.repo, user.id);
  await quietly("cognito sign-out", async () => k.d.directory.signOut?.(user.email));
  await quietly("pass forget", async () => k.d.pass?.forget(user.email));
  await k.repo.securityEvent(user.id, what, summary);
}
